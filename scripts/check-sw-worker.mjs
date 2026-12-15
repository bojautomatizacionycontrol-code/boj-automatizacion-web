// Exercise the production code path locally using synthetic identities and isolated,
// ephemeral D1/KV. All fetches are intercepted, including Mercado Pago and Resend.
import assert from "node:assert/strict";
import { createHash, createHmac, randomBytes, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { build } from "esbuild";
import { configure } from "../api/tia.js";
import { makeHandler } from "../api/solidworks-delivery.js";
import { swChunks } from "./sw-assets.mjs";
import assets from "../server/solidworks/assets.json" with {type:"json"};

const { Miniflare } = createRequire(resolve(process.argv[2] || ".", "package.json"))("miniflare");
const secret = () => randomBytes(24).toString("hex");
const env = {
  SW_MODE:"live", SW_ENABLED:"true", SW_ORIGIN:"https://www.bojautomatizacion.com",
  SW_WORKER_ORIGIN:"https://boj-sw-qa.test.workers.dev",
  SW_PROXY_SECRET:secret(), SW_SIGNING_SECRET:secret(), SW_MAIL_SECRET:secret(),
  SW_MP_ACCESS_TOKEN:secret(), SW_MP_WEBHOOK_SECRET:secret(), SW_MP_COLLECTOR_ID:"12345678",
  SW_MP_APPLICATION_ID:"87654321", SW_MP_ACCOUNT_EMAIL:"merchant@example.invalid",
};
const mailEnv = {
  VERCEL_ENV:"production", CONTACT_FROM_EMAIL:"course@example.invalid", RESEND_API_KEY:secret(),
  SW_SELLER_EMAIL:"notices@example.invalid",
};
const student = { name:"QA SolidWorks", email:"qa@example.invalid", language:"es", level:1 };
const orders = new Map(), outbox = new Map(), unexpected = [];
const url = env.SW_WORKER_ORIGIN + "/api/solidworks?action=";
let wrongAccount = true, failNextMail = true;
const relay = makeHandler({...env,...mailEnv}, async (target, init)=>{
  assert.equal(target, "https://api.resend.com/emails");
  const message=JSON.parse(init.body);
  const key=init.headers["Idempotency-Key"];
  if (failNextMail) { failNextMail=false; return new Response(null,{status:503}); }
  if (outbox.has(key) || !key.startsWith("solidworks-") || !message.subject.includes("SolidWorks")) unexpected.push("correo");
  outbox.set(key,message);
  return Response.json({id:randomUUID()});
});
async function outboundService(req) {
  const {origin,pathname} = new URL(req.url);
  if (req.headers.get("authorization")==="Bearer "+env.SW_MP_ACCESS_TOKEN) {
    if (req.url==="https://api.mercadolibre.com/users/me") {
      return Response.json({id:Number(env.SW_MP_COLLECTOR_ID),site_id:"MLA",tags:[],
        email:wrongAccount ? "other@example.invalid" : env.SW_MP_ACCOUNT_EMAIL});
    }
    if (origin==="https://api.mercadopago.com") {
      if (req.method==="POST" && pathname==="/v1/orders") {
        const body=await req.json(), id="ORDSW"+String(orders.size+1).padStart(24,"0");
        const remote={...body,id,status:"created",user_id:Number(env.SW_MP_COLLECTOR_ID),
          integration_data:{application_id:env.SW_MP_APPLICATION_ID},
          live_mode:true,currency:"ARS",country_code:"ARG",
          checkout_url:"https://www.mercadopago.com.ar/checkout/v1/redirect?order_id="+id};
        orders.set(id,remote);
        return Response.json(remote,{status:201});
      }
      const id=pathname.split("/").pop();
      if (req.method==="GET" && pathname==="/v1/orders/"+id && orders.has(id)) return Response.json(orders.get(id));
    }
  }
  if (req.method==="POST" && req.url===env.SW_ORIGIN+"/api/solidworks-delivery") {
    const res={setHeader(){},end(body){return new Response(body,{status:this.statusCode});}};
    return relay({method:"POST",body:await req.json(),headers:Object.fromEntries(req.headers)},res);
  }
  unexpected.push(req.method+" "+origin);
  return new Response(null,{status:403});
}
const bundle = await build({
  entryPoints: ["server/solidworks/worker.js"], bundle: true, write: false,
  format: "esm", platform: "neutral", target: "es2022", external: ["node:*"],
});
const options = {
  host: "127.0.0.1", compatibilityDate: "2026-07-01", compatibilityFlags: ["nodejs_compat"],
  modules: [{ type: "ESModule", path: "worker.js", contents: bundle.outputFiles[0].text }],
  bindings: env, kvNamespaces: ["SW_FILES"], d1Databases: ["SW_ORDERS"], outboundService,
};
const mf = new Miniflare(options);


function send(target, data, headers = {}) {
  assert.equal(new URL(target).origin, env.SW_WORKER_ORIGIN);
  return mf.dispatchFetch(target, {
    redirect: "manual", method: data ? "POST" : "GET",
    headers: { "content-type": "application/json", ...headers },
    body: data ? JSON.stringify(data) : undefined,
  });
}
function direct(action, data, overrides = {}) {
  return send(url + action, data, {
    authorization: "Bearer " + env.SW_PROXY_SECRET, "x-boj-mode": "live", "x-boj-ip": "192.0.2.1",
    origin: env.SW_ORIGIN, ...overrides,
  });
}
const api = configure({ ...env, ...mailEnv }, (target, init) => {
  assert.equal(new URL(target).origin, env.SW_WORKER_ORIGIN);
  return mf.dispatchFetch(target, { ...init, redirect: "manual" });
}, "solidworks");
async function proxy(action, data) {
  const response = await api({
    method: data ? "POST" : "GET", query: new URLSearchParams("action=" + action),
    headers: { origin: env.SW_ORIGIN, "content-type": "application/json" },
    ip: "192.0.2.1", body: data,
  });
  return Response.json(response.data, {status: response.code});
}
function webhook(id, valid = true) {
  const request = randomUUID();
  const ts = Date.now();
  const digest = createHmac("sha256", valid ? env.SW_MP_WEBHOOK_SECRET : secret())
    .update("id:" + id.toLowerCase() + ";request-id:" + request + ";ts:" + ts + ";").digest("hex");
  return send(url + "webhook&type=order&data.id=" + id, { type: "order", live_mode: true, data: {id} },
    { "x-request-id": request, "x-signature": "ts=" + ts + ",v1=" + digest });
}
async function json(response, label) {
  assert.equal(response.status, 200, label + " · HTTP " + response.status);
  return response.json();
}
function links(message) {
  const textLinks = message.text.match(/https:\/\/[^\s]+\/api\/solidworks\?action=download&[^\s]+/g) || [];
  for (const link of textLinks) {
    assert.equal(new URL(link).origin, env.SW_WORKER_ORIGIN);
    assert.ok(message.html.includes('href="' + link.replaceAll("&", "&amp;") + '"'));
  }
  return textLinks;
}
async function waitForMail(db, id) {
  const end = Date.now() + 5000;
  while (Date.now() < end) {
    const order = await db.prepare("SELECT * FROM sw_orders WHERE id = ?").bind(id).first();
    if (order?.sent_at && order.notified_at) return order;
    await sleep(25);
  }
  throw new Error("No se registró la entrega y el aviso en D1.");
}


try {
  let db = await mf.getD1Database("SW_ORDERS");
  const files = await mf.getKVNamespace("SW_FILES");
  const sql = readFileSync("server/solidworks/d1.sql","utf8");
  await db.batch(sql.split(";").map(s=>s.trim()).filter(Boolean).map(s=>db.prepare(s)));
  assert.deepEqual(await json(await proxy("config"),"config"),{mode:"live"});
  assert.equal((await send(url+"checkout",student)).status,403);
  assert.equal((await direct("checkout",student,{"x-boj-mode":"test"})).status,403);
  assert.equal((await send(url.replace("solidworks","tia")+"config")).status,404);
  assert.equal((await proxy("checkout",{...student,level:2})).status,400);
  assert.equal((await proxy("checkout",student)).status,503);
  let count=0;
  for await (const {key,value,metadata} of swChunks()) {
    await files.put(key,value,{metadata});
    count++;
  }
  console.log("KV local verificado ·",count,"fragmentos privados");
  assert.equal((await proxy("checkout",student)).status,503);
  assert.equal(orders.size,0,"La identidad incorrecta no debe crear pagos");
  wrongAccount=false;
  const {url:checkout}=await json(await proxy("checkout",{...student,amount:1,collector:"999999",product:"tia"}),"compra");
  const order=orders.get(new URL(checkout).searchParams.get("order_id"));
  assert.equal(order.total_amount,"47995.00");
  assert.equal(order.config.payment_method.max_installments,3);
  assert.equal(order.config.payment_method.installments.interest_free.type,"none");
  assert.match(order.config.online.success_url,/\/cursos\/solidworks\?pedido=/);
  assert.match(order.items[0].title,/SolidWorks/);
  const paid={status:"processed",status_detail:"accredited"};
  Object.assign(order,paid,{total_paid_amount:order.total_amount,transactions:{payments:[{...paid,id:"PAYQA1",amount:order.total_amount}]}});
  assert.equal((await webhook(order.id,false)).status,401);
  order.user_id=9988;
  assert.equal((await webhook(order.id)).status,200);
  assert.ok(failNextMail);
  order.user_id=Number(env.SW_MP_COLLECTOR_ID);
  assert.equal((await webhook(order.id)).status,200);
  for (let n=0;n<100 && failNextMail;n++) await sleep(25);
  assert.ok(!failNextMail && !outbox.size,"Fallo transitorio controlado del proveedor");
  // Keep existing orders accessible during maintenance, but reject new sales.
  await mf.setOptions({...options, bindings:{...env, SW_ENABLED:"false"}});
  assert.equal((await direct("config")).status,503);
  assert.equal((await direct("checkout",student)).status,503);
  assert.equal((await send(url+"retry",{})).status,404);
  assert.equal(orders.size,1);
  db=await mf.getD1Database("SW_ORDERS");
  const worker=await mf.getWorker();
  for(let n=0;n<3 && outbox.size<2;n++) {
    await sleep(100);
    await db.prepare("UPDATE sw_orders SET retry_at = 0").run();
    await worker.scheduled({cron:"*/5 * * * *"});
  }
  await waitForMail(db,order.external_reference);
  assert.equal((await webhook(order.id)).status,200);
  assert.equal(outbox.size,2);
  const [message,notice]=outbox.values();
  assert.equal(message.to,student.email);
  assert.equal(notice.to,mailEnv.SW_SELLER_EMAIL);
  assert.equal(links(message).length,2);
  for (const link of links(message)) {
    assert.equal((await send(link+"0")).status,410);
    const response=await send(link);
    assert.equal(response.status,200);
    const kind=response.headers.get("content-type").split("/")[1];
    const hash=createHash("sha256");
    let bytes=0;
    for await(const chunk of response.body) {hash.update(chunk);bytes+=chunk.byteLength;}
    assert.equal(bytes,assets[kind].bytes);
    assert.equal(hash.digest("hex"),assets[kind].sha256);
    console.log(kind,bytes,"bytes · SHA-256 íntegro");
  }
  failNextMail=true;
  assert.equal((await proxy("recover",{email:student.email})).status,200);
  for (let n=0;n<100 && failNextMail;n++) await sleep(25);
  assert.equal(failNextMail,false);
  assert.equal(outbox.size,2);
  await db.prepare("UPDATE sw_recoveries SET next_attempt=0").run();
  await worker.scheduled({cron:"*/5 * * * *"});
  assert.equal((await proxy("recover",{email:student.email})).status,200);
  assert.equal(outbox.size,3);
  const replacement=[...outbox.values()][2];
  assert.equal(replacement.to,student.email);
  assert.equal(links(replacement).length,2);
  order.status="refunded";
  for (const link of [...links(message),...links(replacement)]) assert.equal((await send(link)).status,410);
  assert.equal((await proxy("recover",{email:student.email})).status,200);
  assert.equal(outbox.size,3);
  assert.deepEqual(unexpected,[]);
  console.log("SolidWorks · vendedor, precio, financiación, firma, reintento, aviso, recuperación y reembolso correctos");
} finally {
  await mf.dispose();
}
