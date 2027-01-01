import { randomUUID } from "node:crypto";
import { solidworksPrice } from "../../shared/solidworks.js";
import { materialKinds } from "./materials.js";
import { autocadLevel, diagnosisLevel, s7Level, zeroLevel, zeroLaunchArs, zeroPriceAt, prices } from "../../shared/tia-prices.js";
import { mac, same, signedId, checkoutOrder, matchesOrder, paymentState, validId } from "./mercadopago.js";
import { studentMessage, ownerMessage, download } from "./mail.js";
import { readSampleOpen } from "./funnel.js";

const normalizedEmail = email => typeof email === "string" ? email.trim().toLowerCase() : "";
const emailOK = email => email.length <= 254 && /^[^\s,;<>@"\\]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email);
const final = state => ["charged_back","refunded"].includes(state);
const iso = () => new Date().toISOString();
const ok = data => ({code:200, data});
const error = code => ({code, data:{error:"No fue posible completar la solicitud."}});

export function createService({store, gateway, mail, config, inbox, defer, funnel}) {
  const demo = config.mode === "demo";
  const sw = config.product === "solidworks";
  const namespace = sw ? "solidworks" : "tia";
  const localInbox = email => demo && inbox ? {inbox: inbox(email)} : {};
  const quota = (name, max, secs) => store.limit(mac(config.secret,name), max, secs);
  const visitHash = visit => mac(config.secret, "tia:n1:visit:" + visit);

  const sending = new Set();
  async function singleSender(key, send) {
    if (sending.has(key)) return;
    sending.add(key);
    try {
      const release = await store.claimMail?.(key);
      if (store.claimMail && !release) return;
      try {
        await send();
      } catch (cause) {
        await release?.();
        throw cause;
      }
    } finally {
      sending.delete(key);
    }
  }

  async function deliver(order) {
    if (order.sent_at && order.notified_at) return;
    return singleSender("purchase:" + order.id, async () => {
      // Another invocation may have already sent the mail or recorded a refund.
      const current = await store.get(order.id);
      if (current?.status === "approved" && current.payment_id === order.payment_id) {
        await sendReceipts(current);
      }
    });
  }

  async function sendReceipts(order) {
    // A stable key and body also cover concurrent webhook retries and a crash
    // between acceptance by Resend and persistence of the receipt.
    for (const field of ["sent_at","notified_at"]) {
      if (!order || order.status !== "approved") return;
      if (order[field]) continue;
      const notice = field === "notified_at";
      const paidAt = Date.parse(order.paid_at || order.created_at);
      if (!Number.isFinite(paidAt)) throw new Error("Fecha de entrega inválida");
      // Renew links after an extended outage, keeping retries deterministic within each period.
      const epoch = Math.max(0,Math.floor((Date.now() - paidAt) / (6 * 86400000)));
      const time = notice ? 0 : paidAt + epoch*6*86400000;
      const message = notice ? ownerMessage(order,config) : studentMessage([order],config,time);
      await mail(namespace + "-" + config.mode + "-" + order.id + "-" + field + "-" + (notice ? 0 : epoch),
        message, {orders:[order],time});
      order = await store.update(order.id,order.version,{[field]:iso()}) || await store.get(order.id);
      if (!order?.[field]) return;
    }
  }

  // With an approved order already persisted, the retry worker can resume either mail.
  // Never hold the webhook response open waiting for the email provider.
  async function processOrder(id, background = false, observed = null) {
    function dispatch(row) {
      if (background && defer) {
        defer(deliver(row).catch(()=>console.warn(namespace + ": entrega pendiente de reintento")));
        return;
      }
      return deliver(row);
    }
    // A valid webhook only identifies an order. Fetch all amounts and statuses from MP.
    for (let attempt=0; attempt<4; attempt++) {
      const remote = observed ?? await gateway.read(id);
      if (!validId(remote.external_reference)) return;
      const order = await store.get(remote.external_reference);
      if (!order || final(order.status) || !matchesOrder(order,remote,config)) return;
      const status = paymentState(remote);
      // Keep a confirmed reversal through concurrent mail updates. In other
      // conflicts re-read the payment, since the order may have changed.
      observed = final(status) ? remote : null;
      // An incomplete response must not strand a paid order outside the
      // 48-hour reconciliation window. Access still requires a live approval.
      if (order.status === "approved" && status === "pending") return;
      if (order.status === status) {
        if (status==="approved") await dispatch(order);
        return;
      }
      const changes = {status};
      if (status === "approved") {
        const paid=remote.transactions.payments.filter(p=>p.status==="processed" && p.status_detail==="accredited");
        changes.payment_id=paid.length===1 ? String(paid[0].id) : id;
        if (!order.paid_at) changes.paid_at=iso();
      }
      const updated=await store.update(order.id,order.version,changes);
      if (updated) {
        if (status==="approved") await dispatch(updated);
        return;
      }
    }
    throw new Error("Conflicto al actualizar pedido");
  }

  async function stillPaid(order) {
    const remote = await gateway.read(order.mp_order_id);
    if (!matchesOrder(order,remote,config)) return false;
    if (paymentState(remote)==="approved") {
      const latest = await store.get(order.id);
      return latest?.status==="approved" && latest.payment_id===order.payment_id;
    }
    // Persist a refund at first sight, even if the next provider call fails.
    await processOrder(order.mp_order_id, false, remote);
    return false;
  }

  async function recoverable(email) {
    const active = new Map();
    const checked = new Set();
    // D1 returns one approved purchase per level. If the newest was just
    // revoked, look up the previous purchase in this same request.
    for (let pass = 0; pass < 3; pass++) {
      const batch = new Map();
      for (const row of await store.byEmail(email)) {
        if (row.status !== "approved" || !row.payment_id || row.email !== email ||
            checked.has(row.id) || active.has(row.level) || batch.has(row.level)) continue;
        checked.add(row.id);
        batch.set(row.level, row);
      }
      if (!batch.size) break;
      const orders = [...batch.values()];
      const confirmed = await Promise.all(orders.map(stillPaid));
      orders.forEach((row, i) => { if (confirmed[i]) active.set(row.level, row); });
      if (confirmed.every(Boolean)) break;
    }
    return [...active.values()].sort((a,b) => a.level - b.level);
  }

  const recoveries = sw && !demo && store.recoveries;
  async function sendRecovery(active, time) {
    const key = namespace + "-recover-" + mac(config.secret,active.map(o=>o.id).join(",")+":"+time);
    const send = () => mail(key,studentMessage(active,config,time),{orders:active,time});
    // The persistent queue has its own atomic claim. A second, later lease
    // could hide an interrupted send and mark its retry as completed.
    return recoveries ? send() : singleSender(key,send);
  }

  async function reserveRecovery(email) {
    const [order] = await store.byEmail(email);
    if (order?.email === email && order.payment_id && order.status === "approved") {
      return recoveries.reserve(order.id);
    }
  }

  async function processRecovery(job) {
    // A refund can expose an earlier valid purchase of this same level.
    // Never reuse the refunded order's key, links or delivery quota.
    for (let pass = 0; job && pass < 3; pass++) {
      const order = await store.get(job.order_id);
      if (order?.status === "approved" && order.payment_id) {
        if (await stillPaid(order)) {
          await sendRecovery([order],job.requested_at);
          return recoveries.finish(job);
        }
        // An incomplete provider response does not prove a reversal. Leave
        // this job pending and check the payment again on the next retry.
        if ((await store.get(order.id))?.status === "approved") throw Error("Pago sin verificar");
      }
      const next = order && pass < 2 ? await reserveRecovery(order.email) : null;
      await recoveries.finish(job);
      job = next;
    }
  }

  async function retry() {
    const due = await store.due(4);
    const failures = [];
    const work = async () => {
      while (due.length) {
        const order = due.shift();
        try {
          if (order.mp_order_id) await processOrder(order.mp_order_id);
        } catch { failures.push(order.id); }
      }
    };
    await Promise.all(Array.from({length:4},work));
    if (recoveries) {
      const jobs = await recoveries.due();
      await Promise.all(jobs.map(job => processRecovery(job).catch(()=>failures.push(job.order_id))));
    }
    return failures.length ? error(503) : ok({ok:true});
  }

  return async function handle({method,query,headers,body,ip}) {
    const action = query.get("action");
    if (query.getAll("action").length !== 1) return error(400);
    if (method === "GET" && action === "config") {
      const zeroNow = Date.now();
      return ok({
        mode:config.mode, ...(config.diagnosis ? {diagnosis:true} : {}), ...(config.s7 ? {s7:true} : {}),
        ...(config.autocad ? {autocad:true} : {}),
        ...(config.zero ? {zero:true} : {}),
        ...(config.zero && config.mode === "live" ? {zeroNow,zeroArs:zeroPriceAt(zeroNow)} : {}),
      });
    }
    if ((method === "GET" || method === "POST") && action === "status") {
      const post = method === "POST";
      if (post && (headers.origin !== config.origin || !/^application\/json(?:\s*;|$)/i.test(headers["content-type"] || ""))) return error(403);
      if (query.getAll("order").length !== (post ? 0 : 1)) return error(400);
      const id = post ? body?.order : query.get("order");
      if (!validId(id)) return error(400);
      const order = await store.get(id);
      if (!order) return error(404);
      // On return, allow a throttled server-side check if the notification is late.
      if (!demo && defer && order.mp_order_id && order.status==="pending" &&
          Date.now()-Date.parse(order.created_at) < 48*3600000 &&
          await quota("status:"+id,1,12)) {
        defer(processOrder(order.mp_order_id).catch(()=>console.warn(namespace + ": verificación pendiente")));
      }
      return ok({level:order.level, status:order.status, delivery:order.sent_at ? "sent" : "pending",
        ...(order.status==="approved" && order.sent_at ? localInbox(order.email):{})});
    }
    if (method === "GET" && action === "download") {
      const key = config.downloadOrigin ? "token" : "t";
      if (query.getAll(key).length !== 1) return error(400);
      const redirect = await download(query.get(key),store,config,Date.now(),stillPaid);
      if (redirect instanceof Response) return {code:200,response:redirect};
      return redirect ? {code:302,redirect} : {code:410, text:"Este enlace venció o ya no está disponible. Solicita otro desde «Recuperar mi acceso» en la página del curso de BOJ."};
    }
    if (action === "retry" && ["GET","POST"].includes(method)) {
      if (!config.cron || !same(headers.authorization,"Bearer "+config.cron)) return error(403);
      return retry();
    }
    if (method !== "POST") return error(405);
    if (action === "webhook") {
      const id = signedId(query,headers,config.webhook);
      if (!id) return error(401);
      if ((query.has("type") && query.get("type") !== "order") || (body?.type && body.type!=="order")) return ok({ok:true});
      if (body?.data?.id != null && String(body.data.id)!==id) return error(400);
      if (body?.live_mode != null && body.live_mode !== (config.mode==="live")) return error(400);
      if (id.startsWith("ORDTST") !== (config.mode!=="live")) return error(400);
      await processOrder(id,true);
      return ok({ok:true});
    }
    if (!["checkout","recover","sample-open"].includes(action)) return error(404);
    if (headers.origin !== config.origin || !/^application\/json(?:\s*;|$)/i.test(headers["content-type"] || "")) return error(403);
    if (!body || typeof body !== "object" || Array.isArray(body) || JSON.stringify(body).length>2048) return error(400);
    if (action === "sample-open") {
      if (sw || !funnel) return error(404);
      const sampleOpen = readSampleOpen(body);
      if (!sampleOpen) return error(400);
      if (sampleOpen.sample === "nivel-0") {
        if (!funnel.openZero) return error(404);
        if (!await quota("sample-open:n0:ip:" + ip, 120, 600)) return error(429);
        const { visit, ...event } = sampleOpen;
        await funnel.openZero(mac(config.secret, "tia:n0:visit:" + visit), event);
        return ok({ok:true});
      }
      if (!await quota("sample-open:ip:" + ip, 30, 600)) return error(429);
      await funnel.open(visitHash(sampleOpen.visit), sampleOpen.sample, {
        source: sampleOpen.utm_source ?? null,
        medium: sampleOpen.utm_medium ?? null,
        campaign: sampleOpen.utm_campaign ?? null,
      });
      return ok({ok:true});
    }
    const email = normalizedEmail(body.email);
    if (!emailOK(email) || (action==="checkout" && email.length>128)) return error(400);
    if (!await quota(action+":ip:"+ip, demo ? 120 : 15,600)) return error(429);
    if (action === "recover") {
      const result = ok({ok:true, ...localInbox(email)});
      if (recoveries) {
        // Only SolidWorks has a single level and this dedicated persistent queue.
        // Reserve before contacting either provider so an outage never loses a request.
        const job = await reserveRecovery(email);
        if (job) {
          const work = processRecovery(job).catch(()=>console.warn("solidworks: recuperación pendiente"));
          if (defer) defer(work);
          else await work;
        }
        return result;
      }
      if (!await quota("recover:email:"+email,demo ? 30 : 3, 3600)) return result;
      const active = await recoverable(email);
      if (active.length) await sendRecovery(active,Math.floor(Date.now()/60000)*60000);
      return result;
    }
    const {level, language} = body;
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const saleAllowed = sw ? level === 1 : [1, 2, 3].includes(level) ||
      (config.diagnosis && level === diagnosisLevel) || (config.s7 && level === s7Level) ||
      (config.autocad && level === autocadLevel) || (config.zero && level === zeroLevel);
    if (!saleAllowed || name.length<2 || name.length>80 || /[<>\x00-\x1f\x7f]/.test(name)) return error(400);
    // Fail before opening Checkout if any required private object is missing.
    if (!demo) await Promise.all(materialKinds(level).map(kind=>store.check ? store.check(level,kind) : store.sign(level,kind)));
    const now = Date.now();
    const zero = !sw && level === zeroLevel;
    const amount = sw ? solidworksPrice : zero ? zeroPriceAt(now) : prices[level];
    // Las pestañas previas a esta versión solo mostraban el precio de lanzamiento.
    if (zero && config.mode === "live" && (body.expectedAmount === undefined ? zeroLaunchArs : body.expectedAmount) !== amount) {
      return {code:409,data:{error:"price_changed"}};
    }
    const order = {id:randomUUID(), name, email, level, amount, created_at:new Date(now).toISOString(), version:0,
      status:"pending",mp_order_id:null,payment_id:null,paid_at:null,sent_at:null,notified_at:null};
    await store.create(order);
    if (!sw && level === 1 && funnel && validId(body.visit)) {
      try {
        await funnel.link(order.id, visitHash(body.visit));
      } catch {
        // Course checkout remains available if optional attribution fails.
        console.warn("tia: atribución pendiente");
      }
    }
    const payment = await gateway.start(checkoutOrder(order,language,config.origin,config.mode,config.product));
    if (!await store.update(order.id,0,{mp_order_id:payment.id})) throw new Error("No se pudo registrar la orden");
    return ok({url:payment.url});
  };
}

export function httpAdapter(service) {
  return async (req,res) => {
    res.setHeader("Cache-Control","private, no-store");
    res.setHeader("X-Robots-Tag","noindex, nofollow");
    res.setHeader("Referrer-Policy","no-referrer");
    res.setHeader("X-Content-Type-Options","nosniff");
    try {
      const query = new URL(req.url,"https://local.invalid").searchParams;
      const result = service ? await service({method:req.method, headers:req.headers, query,
        body:req.body, ip:req.headers["x-vercel-forwarded-for"] || req.headers["x-real-ip"] || req.socket?.remoteAddress}) :
        (req.method==="GET" && query.get("action")==="config" ? ok({mode:"off"}) : error(503));
      res.statusCode = result.code;
      if (result.redirect) {
        res.setHeader("Location",result.redirect);
        return res.end();
      }
      res.setHeader("Content-Type",result.text ? "text/plain; charset=utf-8":"application/json; charset=utf-8");
      res.end(result.text || JSON.stringify(result.data));
    } catch {
      // Return non-2xx so Mercado Pago can retry. Keep customer data and secrets out of logs.
      res.statusCode = 503;
      res.setHeader("Content-Type","application/json");
      res.end('{"error":"Servicio temporalmente no disponible."}');
    }
  };
}
