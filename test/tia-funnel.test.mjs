import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { configure } from "../api/tia.js";
import { createD1Store } from "../server/tia/d1.js";
import { createFunnelStore } from "../server/tia/funnel.js";
import { mac } from "../server/tia/mercadopago.js";
import { createService } from "../server/tia/service.js";
import { prices } from "../shared/tia-prices.js";

const sqlite = process.getBuiltinModule?.("node:sqlite");
const sql = name => readFileSync(new URL("../server/tia/" + name, import.meta.url), "utf8");
const campaign = { utm_source: "facebook", utm_medium: "organic", utm_campaign: "n1_ladder" };
const buyer = { level: 1, language: "es", name: "Prueba local", email: "alumno@example.invalid" };
const origin = "https://preview.example.org";
const worker = "https://boj-trial.test.workers.dev";

function fixture(t) {
  const db = new sqlite.DatabaseSync(":memory:");
  t.after(() => db.close());
  db.exec(sql("d1.sql") + sql("funnel.sql"));
  const binding = {
    prepare(query) {
      const statement = db.prepare(query);
      return {
        bind(...args) {
          return {
            run: () => statement.run(...args),
            first: () => statement.get(...args) ?? null,
          };
        },
      };
    },
  };
  const store = { ...createD1Store(binding), check: async () => {} };
  const funnel = createFunnelStore(binding);
  const remoteOrders = new Map();
  const mail = [];
  const idempotencyKeys = new Set();
  const gateway = {
    async start(request) {
      const id = "ORDTST" + String(remoteOrders.size + 1).padStart(26, "0");
      const url = "https://www.mercadopago.com.ar/checkout/v1/redirect?order_id=" + id;
      remoteOrders.set(id, { ...request, id, user_id: 200, currency: "ARS", country_code: "ARG",
        status: "created", live_mode: false, integration_data: { application_id: 100 } });
      assert.ok(!Object.hasOwn(request, "visit") && !Object.keys(request).some(key => key.startsWith("utm_")));
      return { id, url };
    },
    async read(id) { return remoteOrders.get(id); },
  };
  const config = { mode: "test", origin, appId: "100", collector: "200", owner: "boletin@example.invalid",
    secret: "f".repeat(40), webhook: "w".repeat(40) };
  const service = createService({ store, gateway, funnel, config, mail: async (key, message) => {
    assert.ok(!idempotencyKeys.has(key), "Comprobante repetido");
    idempotencyKeys.add(key);
    mail.push(message);
  } });
  const env = { TIA_MODE: "test", VERCEL_ENV: "preview", TIA_ORIGIN: origin, TIA_WORKER_ORIGIN: worker,
    TIA_PROXY_SECRET: "p".repeat(40) };
  const proxy = configure(env, async (url, options) => {
    const target = new URL(url);
    assert.equal(target.origin, worker);
    assert.equal(options.headers.authorization, "Bearer " + env.TIA_PROXY_SECRET);
    const outcome = await service({ query: target.searchParams, method: options.method, headers: options.headers,
      body: options.body && JSON.parse(options.body), ip: options.headers["x-boj-ip"] });
    return Response.json({ ...outcome.data, privateExtra: "hidden" }, { status: outcome.code });
  });
  const post = (action, body, referrer = origin) => proxy({
    method: "POST", query: new URLSearchParams({ action }), body, ip: "192.0.2.12",
    headers: { origin: referrer, "content-type": "application/json" },
  });
  const send = async (id, secret = config.webhook) => {
    const request = randomUUID(), time = String(Date.now());
    const signature = mac(secret, "id:" + id.toLowerCase() + ";request-id:" + request + ";ts:" + time + ";");
    return service({ method: "POST", query: new URLSearchParams({ action: "webhook", "data.id": id, type: "order" }),
      headers: { "x-signature": "ts=" + time + ",v1=" + signature, "x-request-id": request },
      body: { type: "order", live_mode: false, data: { id } },
    });
  };
  const report = () => db.prepare(sql("funnel-report.sql")).all().map(row => ({ ...row }));
  return { db, gateway, mail, post, report, remoteOrders, send };
}

test("BOJ · Nivel 1 · muestra, checkout y pago confirmado se atribuyen y deduplican en D1", { skip: !sqlite }, async t => {
  const f = fixture(t), visit = randomUUID();
  const first = { visit, sample: "enclavamiento", ...campaign };
  assert.deepEqual(await f.post("sample-open", first), { code: 200, data: { ok: true } });
  await f.post("sample-open", first);
  await f.post("sample-open", { ...first, sample: "temporizador-ton", utm_source: "otro" });
  assert.deepEqual(f.report(), [{ ...campaign, visits: 1, enclavamiento: 1, temporizador_ton: 1, checkout_visits: 0,
    checkout_orders: 0, purchase_visits: 0, paid_orders: 0, approved_orders: 0, refunds: 0, approved_ars: 0 }]);
  const stored = f.db.prepare("SELECT visit_hash FROM tia_n1_visits").get().visit_hash;
  assert.match(stored, /^[a-f0-9]{64}$/);
  assert.notEqual(stored, visit);

  const checkout = await f.post("checkout", { ...buyer, visit, status: "approved", ...campaign });
  assert.equal(checkout.code, 200);
  const id = new URL(checkout.data.url).searchParams.get("order_id");
  const before = f.report()[0];
  assert.equal(before.checkout_visits, 1);
  assert.equal(before.checkout_orders, 1);
  assert.equal(before.paid_orders, 0);

  const remote = f.remoteOrders.get(id);
  Object.assign(remote, { status: "processed", status_detail: "accredited", total_paid_amount: remote.total_amount,
    transactions: { payments: [{ id: "PAY-1", amount: remote.total_amount, status: "processed", status_detail: "accredited" }] } });
  assert.equal((await f.send(id, "incorrecto")).code, 401);
  assert.equal(f.report()[0].paid_orders, 0);
  assert.equal((await f.send(id)).code, 200);
  assert.equal((await f.send(id)).code, 200);
  assert.equal(f.mail.length, 2);
  assert.deepEqual(f.report()[0], { ...before, purchase_visits: 1, paid_orders: 1,
    approved_orders: 1, refunds: 0, approved_ars: prices[1] });
  assert.ok(!JSON.stringify(f.report()).includes(buyer.email));
  remote.status = "refunded";
  await f.send(id);
  assert.deepEqual(f.report()[0], { ...before, purchase_visits: 1, paid_orders: 1,
    approved_orders: 0, refunds: 1, approved_ars: 0 });
});

test("El motor separa visibilidad, arranque y paro por campaña, aunque se repitan o lleguen desordenados", { skip: !sqlite }, async t => {
  const f = fixture(t), visit = randomUUID();
  const post = (sample, extra = {}) => f.post("sample-open", { ...campaign, visit, sample, ...extra });
  const report = () => f.db.prepare(sql("motor-report.sql")).all();
  assert.equal((await post("motor-reset")).code, 400);
  assert.equal((await post("motor-view", { email: buyer.email })).code, 400);
  assert.equal((await post("motor-view")).code, 200);
  assert.equal(report()[0].arranques, 0);
  assert.equal((await post("motor-start")).code, 200);
  assert.equal(report()[0].arranques, 1);
  assert.equal(report()[0].arranque_y_paro, 0);
  await post("motor-complete");
  await post("motor-start", { utm_source: "other" });
  await post("motor-view", { visit: randomUUID() });
  await post("motor-complete", { visit: randomUUID(), utm_source: "tiktok" });
  await post("motor-complete", { visit: randomUUID(), utm_source: "qa_boj" });
  assert.equal(report().length, 2);
  assert.deepEqual(f.report(), []);
  await post("enclavamiento");
  await post("temporizador-ton");
  const [fb, tt] = report();
  assert.deepEqual([fb.origen, fb.controles_visibles, fb.arranques, fb.arranque_y_paro, fb.porcentaje_que_prueba],
    ["facebook", 2, 1, 1, 50]);
  assert.deepEqual([fb.abren_leccion_8, fb.abren_leccion_14], [1, 1]);
  assert.deepEqual([tt.origen, tt.controles_visibles, tt.arranques, tt.arranque_y_paro], ["tiktok", 1, 1, 1]);
  assert.equal((await f.post("motor-report", {})).code, 404);
});

test("BOJ · Nivel 1 · sólo admite campañas válidas y conserva checkout sin atribución", { skip: !sqlite }, async t => {
  const f = fixture(t), visit = randomUUID();
  const first = { visit, sample: "enclavamiento" };
  assert.equal((await f.post("sample-open", first, "https://otro.example.org")).code, 403);
  assert.equal((await f.post("sample-open", { ...first, utm_source: "email" })).code, 400);
  assert.equal((await f.post("sample-open", { ...first, ...campaign, utm_campaign: buyer.email })).code, 400);
  assert.equal((await f.post("sample-open", { ...first, email: buyer.email })).code, 400);
  assert.equal((await f.post("sample-open", { ...first, sample: "nivel-3" })).code, 400);
  assert.equal((await f.post("sample-open", { ...first, visit: "xyz" })).code, 400);
  assert.equal((await f.post("sample-open", first)).code, 200);
  assert.equal(f.report()[0].utm_source, null);
  assert.equal((await f.post("checkout", { ...buyer, visit: randomUUID() })).code, 200);
  assert.equal((await f.post("checkout", { ...buyer, visit: "xyz" })).code, 200);
  assert.equal((await f.post("checkout", { ...buyer, visit, level: 2 })).code, 200);
  f.db.exec("UPDATE tia_n1_visits SET first_opened_at = unixepoch() - 691200");
  assert.equal((await f.post("checkout", { ...buyer, visit })).code, 200);
  assert.equal(f.report()[0].checkout_orders, 0);
  // Optional analytics cannot disable the ordinary sale if the schema is missing.
  f.db.exec("DROP TABLE tia_n1_checkout_visits");
  f.db.exec("UPDATE tia_n1_visits SET first_opened_at = unixepoch()");
  assert.equal((await f.post("checkout", { ...buyer, visit })).code, 200);
  assert.equal((await f.post("funnel-report", {})).code, 404);
});
