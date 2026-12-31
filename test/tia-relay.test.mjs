import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { after, before, mock, test } from "node:test";
import { makeHandler } from "../api/tia-delivery.js";
import { createRelayMailer } from "../server/tia/relay.js";
import { ownerMessage, studentMessage, ticket } from "../server/tia/mail.js";
import { mac } from "../server/tia/mercadopago.js";
import { autocadName, prices, s7Name, zeroName } from "../shared/tia-prices.js";

// Both HTTP boundaries run in memory. Block accidental network calls in this test process.
before(() => mock.method(globalThis, "fetch", () => assert.fail("No se permite la red en esta prueba")));
after(() => mock.restoreAll());

const secret = () => randomBytes(32).toString("hex");
const student = "alumna@example.invalid";
const owner = "ventas@example.invalid";
const mailbox = "pruebas@example.invalid";
const day = 86400000;

function purchase(level, mode, time) {
  const ref = randomUUID().replaceAll("-", "").toUpperCase().slice(0, 26);
  return {
    id: randomUUID(), status: "approved", level, amount: prices[level],
    email: student, name: "Ana Núñez", paid_at: new Date(time).toISOString(),
    mp_order_id: (mode === "test" ? "ORDTST" : "ORD") + ref,
    payment_id: (mode === "test" ? "PAYTST" : "PAY") + ref,
    created_at: new Date(time - 60000).toISOString(), version: 2, sent_at: null, notified_at: null,
  };
}

function fixture({ mode = "live", changeEnv = {}, tamper, provider } = {}) {
  const config = {
    mode, owner, secret: secret(),
    origin: mode === "live" ? "https://www.bojautomatizacion.com" : "https://boj-tia-test.vercel.app",
    downloadOrigin: mode === "live" ? "https://boj-tia-prod.test.workers.dev" : "https://boj-tia-test.test.workers.dev",
  };
  const mailSecret = secret();
  const env = {
    TIA_MODE: mode, TIA_WORKER_ORIGIN: config.downloadOrigin,
    VERCEL_ENV: mode === "live" ? "production" : "preview",
    TIA_MAIL_SECRET: mailSecret, RESEND_API_KEY: secret(),
    CONTACT_TO_EMAIL: owner, CONTACT_FROM_EMAIL: "cursos@example.invalid",
    ...(mode === "test" ? { TIA_TEST_EMAIL: mailbox } : {}),
    ...changeEnv,
  };
  const posts = [];
  const sent = [];
  const handler = makeHandler(env, async (url, init) => {
    const payload = JSON.parse(init.body);
    sent.push({ url, method: init.method, headers: new Headers(init.headers), payload });
    return provider ? provider(sent.length) : Response.json({ id: randomUUID() });
  });
  async function fetchImpl(url, init) {
    const headers = Object.fromEntries(new Headers(init.headers));
    const req = { method: init.method, headers, body: JSON.parse(init.body) };
    const post = { url, method: req.method, body: init.body, headers, response: null };
    posts.push(post);
    tamper?.(req, mailSecret);
    const responseHeaders = new Headers();
    const res = {
      statusCode: 200,
      setHeader(name, value) { responseHeaders.set(name, value); },
      end(value) { post.response = value ?? ""; },
    };
    await handler(req, res);
    post.status = res.statusCode;
    return new Response(post.response, { status: res.statusCode, headers: responseHeaders });
  }
  const send = createRelayMailer({ config, secret: mailSecret, fetchImpl });
  function delivery(levels = [1], kind = "student") {
    const now = Date.now();
    const orders = levels.map(level => purchase(level, mode, now));
    const time = kind === "owner" ? 0 : kind === "recover" ? Math.floor(now / 60000) * 60000 : now;
    const key = kind === "recover"
      ? "tia-recover-" + mac(config.secret, orders.map(o => o.id).join(",") + ":" + time)
      : "tia-" + mode + "-" + orders[0].id + (kind === "owner" ? "-notified_at-0" : "-sent_at-0");
    const message = kind === "owner" ? ownerMessage(orders[0], config) : studentMessage(orders, config, time);
    return { key, orders, time, message, run: () => send(key, message, { orders, time }) };
  }
  return { config, env, mailSecret, posts, sent, delivery };
}

test("TIA · relay · ante una redirección de Vercel deja el correo pendiente sin reenviar los datos", async () => {
  const { config, mailSecret, delivery } = fixture();
  const request = delivery([1, 2, 3], "recover");
  let calls = 0;
  const relay = createRelayMailer({
    config, secret: mailSecret,
    fetchImpl: async (url, init) => {
      calls++;
      assert.equal(url, config.origin + "/api/tia-delivery");
      assert.equal(init.redirect, "manual");
      return Response.redirect("https://otro.example.invalid/", 307);
    },
  });
  await assert.rejects(relay(request.key, request.message, request), /Correo pendiente/);
  assert.equal(calls, 1);
});

function checkLinks(payload, delivery, config) {
  const links = [...payload.text.matchAll(/https:\/\/[^\s]+/g)].map(m => m[0]);
  const htmlLinks = [...payload.html.matchAll(/href="(https:\/\/[^"]+)"/g)].map(m => m[1].replaceAll("&amp;", "&"));
  assert.equal(links.length, 2 * delivery.orders.length - delivery.orders.filter(o => [5,7].includes(o.level)).length);
  assert.equal(new Set(links).size, links.length);
  assert.deepEqual(htmlLinks, links);
  const expected = delivery.orders.flatMap(order => ([5,7].includes(order.level) ? ["zip"] : ["zip", "pdf"]).map(kind =>
    config.downloadOrigin + "/api/tia?action=download&token=" + ticket(order, kind, delivery.time + 7 * day, config)
  ));
  assert.deepEqual(links, expected);
}

for (const levels of [[1], [2], [3], [1, 2, 3]]) {
  test("TIA · relay · entrega íntegra de los niveles " + levels.join(", "), async () => {
    const f = fixture();
    const delivery = f.delivery(levels, levels.length > 1 ? "recover" : "student");
    await delivery.run();
    assert.equal(f.posts.length, 1);
    assert.equal(f.sent.length, 1);
    const [post] = f.posts;
    const [sent] = f.sent;
    assert.equal(post.url, f.config.origin + "/api/tia-delivery");
    assert.equal(post.method, "POST");
    assert.equal(sent.url, "https://api.resend.com/emails");
    assert.equal(sent.method, "POST");
    assert.equal(sent.payload.from, f.env.CONTACT_FROM_EMAIL);
    assert.equal(sent.payload.to, student);
    assert.equal(sent.headers.get("Idempotency-Key"), delivery.key);
    if (levels.length > 1) assert.equal(sent.payload.subject, "Recuperación de acceso · TIA Portal");
    assert.equal(sent.headers.get("authorization"), "Bearer " + f.env.RESEND_API_KEY);
    checkLinks(sent.payload, delivery, f.config);
    for (const value of [f.env.RESEND_API_KEY, f.config.secret, f.mailSecret]) {
      assert.equal(JSON.stringify(post).includes(value), false);
      assert.equal(JSON.stringify(sent.payload).includes(value), false);
    }
    assert.ok(!post.response.includes(student) && !post.response.includes("token="));
  });
}

test("TIA · relay · el aviso de venta es para BOJ y no contiene enlaces de descarga", async () => {
  const f = fixture();
  const delivery = f.delivery([3], "owner");
  await delivery.run();
  assert.equal(f.sent.length, 1);
  const { payload } = f.sent[0];
  assert.equal(payload.to, owner);
  assert.match(payload.subject, /Nivel 3/);
  assert.ok(payload.text.includes(delivery.orders[0].id));
  assert.ok(!JSON.stringify(payload).includes("token="));
});

test("TIA · relay · pruebas solo al buzón configurado, incluso el aviso interno", async () => {
  const f = fixture({ mode: "test" });
  for (const kind of ["student", "owner", "recover"]) await f.delivery([2], kind).run();
  assert.equal(f.sent.length, 3);
  for (const { payload } of f.sent) {
    assert.equal(payload.to, mailbox);
    assert.equal(payload.cc, undefined);
    assert.equal(payload.bcc, undefined);
  }
});

test("TIA · relay · no admite firmas ajenas ni cambios en el cuerpo después de firmar", async () => {
  for (const options of [
    { changeEnv: { TIA_MAIL_SECRET: secret() } },
    { tamper(req) { req.body.payload += " "; } },
    { tamper(req) { req.body.payload = req.body.payload.replace(student, "otro@example.invalid"); } },
    { tamper(req) { delete req.headers["x-boj-signature"]; } },
    { tamper(req) { req.headers["content-type"] = "text/plain"; } },
    { tamper(req) { req.method = "GET"; } },
  ]) {
    const f = fixture(options);
    await assert.rejects(f.delivery().run());
    assert.equal(f.posts.length, 1);
    assert.ok(f.posts[0].status >= 400);
    assert.equal(f.sent.length, 0);
  }
});

test("TIA · relay · rechaza el cruce entre entornos y el buzón de prueba ausente", async () => {
  for (const options of [
    { mode: "test", changeEnv: { TIA_MODE: "live", VERCEL_ENV: "production" } },
    { mode: "test", changeEnv: { VERCEL_ENV: "production" } },
    { mode: "live", changeEnv: { VERCEL_ENV: "preview" } },
    { mode: "test", changeEnv: { TIA_TEST_EMAIL: "" } },
    { changeEnv: { TIA_WORKER_ORIGIN: "https://otro.test.workers.dev" } },
    { changeEnv: { TIA_WORKER_ORIGIN: "https://otro.test.workers.dev.example.invalid" } },
  ]) {
    const f = fixture(options);
    await assert.rejects(f.delivery().run());
    assert.equal(f.sent.length, 0);
  }
});

test("TIA · relay · los fallos no se confirman, el reintento usa la misma clave y contenido", async () => {
  for (const response of [
    () => Response.json({ message: "diagnóstico privado" }, { status: 503 }),
    () => Response.json({}),
    () => { throw Error("diagnóstico privado"); },
  ]) {
    const f = fixture({ provider: attempt => attempt === 1 ? response() : Response.json({ id: randomUUID() }) });
    const delivery = f.delivery([1]);
    await assert.rejects(delivery.run(), error => !error.message.includes("diagnóstico privado"));
    assert.ok(!String(f.posts[0].response).includes("diagnóstico privado"));
    await delivery.run();
    assert.equal(f.sent.length, 2);
    assert.ok(f.sent[0].headers.get("idempotency-key"));
    assert.equal(f.sent[0].headers.get("idempotency-key"), f.sent[1].headers.get("idempotency-key"));
    assert.deepEqual(f.sent[0].payload, f.sent[1].payload);
  }
});

test("TIA · relay · confirma un envío anterior con el mismo cuerpo y clave de Resend", async () => {
  const f = fixture({ provider: attempt => attempt === 1
    ? Response.json({ name: "invalid_idempotent_request" }, { status: 409 })
    : Response.json({ id: randomUUID() }) });
  const delivery = f.delivery([4]);
  await delivery.run();
  assert.equal(f.sent.length, 2);
  const [current, previous] = f.sent;
  assert.equal(current.headers.get("idempotency-key"), delivery.key);
  assert.equal(previous.headers.get("idempotency-key"), delivery.key);
  assert.match(current.payload.html, /MATERIAL DEL CURSO/);
  assert.match(previous.payload.html, /Tu material está listo/);
  assert.deepEqual({ ...current.payload, html: previous.payload.html }, previous.payload);
  for (const sent of f.sent) checkLinks(sent.payload, delivery, f.config);

  const busy = fixture({ provider: () => Response.json({ name: "concurrent_idempotent_requests" }, { status: 409 }) });
  await assert.rejects(busy.delivery([4]).run(), /Correo pendiente/);
  assert.equal(busy.sent.length, 1);
});

test("TIA · relay · una firma válida con más de cinco minutos se rechaza", async () => {
  const f = fixture({ tamper(req, key) {
    const ts = String(Date.now() - 301000);
    req.headers["x-boj-time"] = ts;
    req.headers["x-boj-signature"] = mac(key, ts + "." + req.body.payload);
  } });
  await assert.rejects(f.delivery().run());
  assert.equal(f.posts[0].status, 401);
  assert.equal(f.sent.length, 0);
});

test("TIA · relay · valida el aviso y los enlaces incluso cuando la firma del remitente es correcta", async () => {
  const cases = [
    ["owner", body => { body.time = Date.now(); }],
    ["owner", body => { body.items[0].amount = -1; }],
    ["owner", body => { body.items[0].payment_id = "pago incorrecto"; }],
    ["student", body => { body.time = Date.now() - 8 * day; }],
    ["student", body => { delete body.downloadOrigin; }],
    ["student", body => { body.downloadOrigin = "https://otro.test.workers.dev"; }],
    ["student", body => { body.items[0].pdf = body.items[0].zip; }],
    ["student", body => { body.items[0].zip = "https://otro.example.invalid/"; }],
    ["student", body => { body.name = "<iframe>"; }],
    ["student", body => { body.email = "destino@example.invalid\r\nCc: otro@example.invalid"; }],
    ["recover", body => { body.items[1].level = body.items[0].level; }],
    ["recover", body => { body.items[2].pdf = body.items[1].pdf; }],
  ];
  for (const [kind, change] of cases) {
    const f = fixture({ tamper(req, key) {
      const payload = JSON.parse(req.body.payload);
      change(payload);
      req.body.payload = JSON.stringify(payload);
      req.headers["x-boj-signature"] = mac(key, req.headers["x-boj-time"] + "." + req.body.payload);
    } });
    await assert.rejects(f.delivery(kind === "recover" ? [1, 2, 3] : [1], kind).run());
    assert.equal(f.posts[0].status, 400);
    assert.equal(f.sent.length, 0);
  }
});

test("TIA · relay · el contenido libre del Worker no controla los enlaces, el HTML ni el destinatario", async () => {
  const f = fixture();
  const delivery = f.delivery([2]);
  Object.assign(delivery.message, {
    to: "otro@example.invalid", subject: "Asunto inyectado", text: "Texto ajeno",
    html: '<a href="https://otro.example.invalid">Ver</a>',
  });
  await delivery.run();
  assert.equal(f.sent[0].payload.to, student);
  assert.ok(!f.posts[0].body.includes("otro@example.invalid"));
  assert.ok(!f.posts[0].body.includes("Asunto inyectado"));
  checkLinks(f.sent[0].payload, delivery, f.config);
});

test("S7 · el correo y el aviso de venta identifican el curso y solo hay una descarga", async () => {
  const f = fixture();
  for (const kind of ["student", "recover", "owner"]) {
    const delivery = f.delivery([5], kind);
    await delivery.run();
    const { payload } = f.sent.at(-1);
    assert.ok(payload.subject.endsWith(s7Name));
    assert.doesNotMatch(JSON.stringify(payload), /TIA Portal|Nivel 5|App PRO|\.pdf\.|undefined/);
    if (kind === "owner") {
      assert.equal(payload.to, owner);
      assert.doesNotMatch(payload.text, /token=/);
    } else {
      assert.equal(payload.to, student);
      checkLinks(payload, delivery, f.config);
      assert.match(payload.text, /dos manuales en PDF/);
      assert.match(payload.html, /simulador HTML/);
      const body = JSON.parse(JSON.parse(f.posts.at(-1).body).payload);
      assert.deepEqual(Object.keys(body.items[0]).sort(), ["id", "level", "zip"]);
    }
  }
  const all = f.delivery([1, 2, 3, 4, 5], "recover");
  await all.run();
  const { payload } = f.sent.at(-1);
  assert.equal(payload.subject, "Recuperación de acceso · BOJ");
  assert.ok(payload.html.includes(s7Name));
  assert.match(payload.html, /TIA Portal · Nivel 3/);
  checkLinks(payload, all, f.config);
});

test("AutoCAD · el relay de BOJ entrega taller y manual y admite recuperación con los demás cursos", async () => {
  const f = fixture();
  for (const kind of ["student", "recover", "owner"]) {
    const delivery = f.delivery([6], kind);
    await delivery.run();
    const { payload } = f.sent.at(-1);
    assert.ok(payload.subject.endsWith(autocadName));
    assert.doesNotMatch(JSON.stringify(payload), /TIA Portal|Nivel 6|SolidWorks|undefined/);
    if (kind === "owner") {
      assert.equal(payload.to, owner);
      assert.doesNotMatch(payload.text, /token=/);
      assert.ok(payload.text.includes(autocadName));
    } else {
      assert.equal(payload.to, student);
      checkLinks(payload, delivery, f.config);
      assert.match(payload.text, /Taller AutoCAD - Nivel 1\.html/);
      assert.match(payload.html, /Descargar taller y prácticas · ZIP/);
      assert.match(payload.html, /Descargar manual · PDF/);
    }
  }
  const all = f.delivery([1, 2, 3, 4, 5, 6], "recover");
  await all.run();
  const { payload } = f.sent.at(-1);
  assert.equal(payload.subject, "Recuperación de acceso · BOJ");
  assert.ok(payload.html.includes(autocadName));
  assert.ok(payload.html.includes(s7Name));
  assert.match(payload.html, /TIA Portal · Nivel 3/);
  assert.equal(payload.html.match(/Descargar manual · PDF/g).length, 1);
  assert.equal(payload.html.match(/Descargar guía · PDF/g).length, 4);
  checkLinks(payload, all, f.config);
});

test("Nivel 0 · entrega, conservación del progreso, certificado, aviso al vendedor y recuperación conjunta", async () => {
  const f = fixture();
  for (const kind of ["student","recover","owner"]) {
    const delivery = f.delivery([7],kind);
    await delivery.run();
    const {payload} = f.sent.at(-1);
    assert.ok(payload.subject.endsWith(zeroName));
    assert.doesNotMatch(JSON.stringify(payload), /Nivel 7|TIA Portal|PDF|undefined/);
    if (kind === "owner") {
      assert.equal(payload.to,owner);
      assert.doesNotMatch(payload.text,/token=/);
      assert.match(payload.text,/ARS 40\.796/);
    } else {
      assert.equal(payload.to,student);
      checkLinks(payload,delivery,f.config);
      for (const body of [payload.text,payload.html]) {
        assert.match(body,/Automatizacion-Nivel-0\.html/);
        assert.match(body,/Mi-avance-BOJ-Nivel-0\.json/);
        assert.match(body,/módulo 2/);
        assert.match(body,/certificado de capacitación de BOJ/);
      }
    }
  }
  const all = f.delivery([1,2,3,4,5,6,7],"recover");
  await all.run();
  const {payload} = f.sent.at(-1);
  assert.equal(payload.subject,"Recuperación de acceso · BOJ");
  assert.ok(payload.html.includes(zeroName));
  checkLinks(payload,all,f.config);
});

for (const level of [5,7]) test("Producto " + level + " · el relay rechaza un PDF separado, un ZIP ausente y un ZIP de otro pedido", async () => {
  for (const change of [
    item => { item.pdf = item.zip.replace(".zip.", ".pdf."); },
    item => { delete item.zip; },
    item => { item.zip = item.zip.replace(item.id, randomUUID()); },
  ]) {
    const f = fixture({ tamper(req, key) {
      const payload = JSON.parse(req.body.payload);
      change(payload.items[0]);
      req.body.payload = JSON.stringify(payload);
      req.headers["x-boj-signature"] = mac(key, req.headers["x-boj-time"] + "." + req.body.payload);
    } });
    await assert.rejects(f.delivery([level]).run());
    assert.equal(f.posts[0].status, 400);
    assert.equal(f.sent.length, 0);
  }
});
