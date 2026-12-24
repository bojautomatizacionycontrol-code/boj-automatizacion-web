// Run from the repository root with node scripts/check-tia-worker.mjs [directory containing node_modules/miniflare].
// No network passthrough, .env, real payment credentials, cloud account or persistent storage.
import assert from "node:assert/strict";
import { createHash, createHmac, randomBytes, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { build } from "esbuild";
import { configure } from "../api/tia.js";
import { assetSpec } from "../server/tia/kv.js";
import { autocadLevel, autocadName, diagnosisLevel, diagnosisName, s7Level, s7Name, prices } from "../shared/tia-prices.js";

const { Miniflare } = createRequire(resolve(process.argv[2] || ".", "package.json"))("miniflare");
const readJson = path => JSON.parse(readFileSync(path, "utf8").replace(/^\uFEFF/, ""));
const originals = readJson(".local-tia/manifest.json");
const assets = readJson("server/tia/assets.json");
const diagnosis = !!originals[diagnosisLevel];
const s7 = !!originals[s7Level];
const autocad = !!originals[autocadLevel];
const courses = [1, 2, 3, ...[diagnosisLevel, s7Level, autocadLevel].filter(level => originals[level])];
const sha256 = b => createHash("sha256").update(b).digest("hex");
const secret = () => randomBytes(24).toString("hex");
const env = {
  TIA_MODE: "test", TIA_ORIGIN: "https://boj-qa.vercel.app",
  TIA_WORKER_ORIGIN: "https://boj-qa.test.workers.dev",
  TIA_PROXY_SECRET: secret(), TIA_SIGNING_SECRET: secret(), TIA_TEST_EMAIL: "sink@example.invalid",
  MP_ACCESS_TOKEN: "TEST-" + secret(), MP_WEBHOOK_SECRET: secret(),
  MP_COLLECTOR_ID: "12345678", MP_APPLICATION_ID: "87654321",
  CONTACT_FROM_EMAIL: "course@example.invalid", CONTACT_TO_EMAIL: "owner@example.invalid",
  RESEND_API_KEY: "re_" + secret(),
  ...(diagnosis ? { TIA_DIAGNOSIS_ENABLED: "1" } : {}),
  ...(s7 ? { TIA_S7_ENABLED: "1" } : {}),
  ...(autocad ? { TIA_AUTOCAD_ENABLED: "1" } : {}),
};
const url = env.TIA_WORKER_ORIGIN + "/api/tia?action=";
const student = { name: "Alumno QA", email: "qa@example.invalid" };
const orders = new Map();
const outbox = new Map();
const unexpected = [];
let userChecks = 0;
let testUser = true;
let mailAttempts = 0;

// This function is the only outbound route available to workerd. Never forward unknown requests.
async function outboundService(req) {
  const { origin, pathname } = new URL(req.url);
  const auth = req.headers.get("authorization");
  if (auth === "Bearer " + env.MP_ACCESS_TOKEN) {
    if (req.method === "GET" && req.url === "https://api.mercadolibre.com/users/me") {
      userChecks++;
      return Response.json({ id: Number(env.MP_COLLECTOR_ID), site_id: "MLA", tags: testUser ? ["test_user"] : [] });
    }
    if (origin === "https://api.mercadopago.com") {
      if (req.method === "POST" && pathname === "/v1/orders") {
        const body = await req.json();
        if (req.headers.get("x-idempotency-key") !== body.external_reference) return new Response(null, {status: 400});
        const id = "ORDTST" + String(orders.size + 1).padStart(26, "0");
        const remote = {
          ...body, id, status: "created", user_id: Number(env.MP_COLLECTOR_ID),
          integration_data: { application_id: env.MP_APPLICATION_ID },
          live_mode: false, currency: "ARS", country_code: "ARG",
          checkout_url: "https://www.mercadopago.com.ar/checkout/v1/redirect?order_id=" + id,
        };
        orders.set(id, remote);
        return Response.json(remote, {status: 201});
      }
      const id = pathname.split("/").pop();
      if (req.method === "GET" && pathname === "/v1/orders/" + id && orders.has(id)) {
        return Response.json(orders.get(id));
      }
    }
  }
  if (req.method === "POST" && req.url === "https://api.resend.com/emails" &&
      auth === "Bearer " + env.RESEND_API_KEY && req.headers.get("idempotency-key")) {
    const key = req.headers.get("idempotency-key");
    const message = await req.json();
    mailAttempts++;
    if (message.to !== env.TIA_TEST_EMAIL || !message.subject.startsWith("[PRUEBA] ") ||
        (outbox.has(key) && JSON.stringify(outbox.get(key)) !== JSON.stringify(message))) {
      unexpected.push("correo");
      return new Response(null, {status: 400});
    }
    outbox.set(key, message);
    return Response.json({ id: randomUUID() });
  }
  unexpected.push(req.method + " " + origin);
  return new Response(null, {status: 403});
}

const bundle = await build({
  entryPoints: ["server/tia/worker.js"], bundle: true, write: false,
  format: "esm", platform: "neutral", target: "es2022", external: ["node:*"],
});
const mf = new Miniflare({
  host: "127.0.0.1",
  workers: [{
    name: "boj-tia-qa", compatibilityDate: "2026-07-01", compatibilityFlags: ["nodejs_compat"],
    modules: [{ type: "ESModule", path: "worker.js", contents: bundle.outputFiles[0].text }],
    bindings: env, kvNamespaces: ["FILES"], d1Databases: ["ORDERS"], outboundService,
  }],
});

function send(target, data, headers = {}) {
  assert.equal(new URL(target).origin, env.TIA_WORKER_ORIGIN);
  return mf.dispatchFetch(target, {
    redirect: "manual", method: data ? "POST" : "GET",
    headers: { "content-type": "application/json", ...headers },
    body: data ? JSON.stringify(data) : undefined,
  });
}
function direct(action, data, overrides = {}) {
  return send(url + action, data, {
    authorization: "Bearer " + env.TIA_PROXY_SECRET, "x-boj-mode": "test", "x-boj-ip": "192.0.2.1",
    origin: env.TIA_ORIGIN, ...overrides,
  });
}
const api = configure({ ...env, VERCEL_ENV: "preview" }, (target, init) => {
  assert.equal(new URL(target).origin, env.TIA_WORKER_ORIGIN);
  return mf.dispatchFetch(target, { ...init, redirect: "manual" });
});
async function proxy(action, data) {
  const response = await api({
    method: data ? "POST" : "GET", query: new URLSearchParams("action=" + action),
    headers: { origin: env.TIA_ORIGIN, "content-type": "application/json" },
    ip: "192.0.2.1", body: data,
  });
  return Response.json(response.data, {status: response.code});
}
function webhook(id, valid = true) {
  const request = randomUUID();
  const ts = Date.now();
  const digest = createHmac("sha256", valid ? env.MP_WEBHOOK_SECRET : secret())
    .update("id:" + id.toLowerCase() + ";request-id:" + request + ";ts:" + ts + ";").digest("hex");
  return send(url + "webhook&type=order&data.id=" + id, { type: "order", live_mode: false, data: {id} },
    { "x-request-id": request, "x-signature": "ts=" + ts + ",v1=" + digest });
}
async function json(response, label) {
  assert.equal(response.status, 200, label + " · HTTP " + response.status);
  return response.json();
}
function links(message) {
  const textLinks = message.text.match(/https:\/\/[^\s]+\/api\/tia\?action=download&[^\s]+/g) || [];
  for (const link of textLinks) {
    assert.equal(new URL(link).origin, env.TIA_WORKER_ORIGIN);
    assert.ok(message.html.includes('href="' + link.replaceAll("&", "&amp;") + '"'));
  }
  return textLinks;
}
async function waitForMail(db, id, level) {
  const end = Date.now() + 5000;
  const table = level === autocadLevel ? "autocad_orders" : level === s7Level ? "s7_orders" : level === diagnosisLevel ? "tia_diagnosis_orders" : "tia_orders";
  while (Date.now() < end) {
    const order = await db.prepare("SELECT * FROM " + table + " WHERE id = ?").bind(id).first();
    if (order?.sent_at && order.notified_at) return order;
    await sleep(25);
  }
  throw new Error("No se registró la entrega y el aviso en D1.");
}

try {
  const db = await mf.getD1Database("ORDERS", "boj-tia-qa");
  const files = await mf.getKVNamespace("FILES", "boj-tia-qa");
  const sql = readFileSync("server/tia/d1.sql", "utf8");
  await db.batch(sql.split(";").map(s => s.trim()).filter(Boolean).map(s => db.prepare(s)));
  const funnelSchema = readFileSync("server/tia/funnel.sql", "utf8");
  await db.batch(funnelSchema.split(";").map(s => s.trim()).filter(Boolean).map(s => db.prepare(s)));
  const reportSql = readFileSync("server/tia/funnel-report.sql", "utf8");
  const report = () => db.prepare(reportSql).first();
  for (const [enabled, schema] of [[diagnosis,"diagnosis"], [s7,"s7"], [autocad,"autocad"]]) {
    if (!enabled) continue;
    const sql = readFileSync("server/tia/" + schema + ".sql", "utf8");
    await db.batch(sql.split(";").map(s => s.trim()).filter(Boolean).map(s => db.prepare(s)));
  }

  const visit = randomUUID();
  const entry = { visit, sample: "enclavamiento", utm_source: "facebook", utm_medium: "organic", utm_campaign: "n1_piloto" };
  const motor = () => db.prepare(readFileSync("server/tia/motor-report.sql", "utf8")).first();
  for (const sample of ["motor-view", "motor-start", "motor-complete", "motor-start"]) {
    assert.deepEqual(await json(await proxy("sample-open", { ...entry, sample }), sample), { ok: true });
  }
  const progress = await motor();
  assert.deepEqual([progress.controles_visibles, progress.arranques, progress.arranque_y_paro], [1, 1, 1]);
  assert.equal(await report(), null);
  assert.equal((await send(url + "sample-open", entry)).status, 403);
  assert.deepEqual(await json(await proxy("sample-open", entry), "Apertura de muestra"), { ok: true });
  assert.deepEqual(await json(await proxy("sample-open", entry), "Recarga de muestra"), { ok: true });
  assert.deepEqual(await json(await proxy("sample-open", { ...entry, sample: "temporizador-ton" }), "Segunda muestra"), { ok: true });
  assert.equal((await report()).visits, 1);
  assert.equal((await report()).enclavamiento, 1);
  assert.equal((await report()).temporizador_ton, 1);

  const checkout = level => ({ ...student, level, language: "es", amount: 1, ...(level === 1 ? { visit } : {}) });
  assert.ok([401, 403, 404].includes((await send(url + "checkout", checkout(1))).status));
  assert.ok([401, 403, 404].includes((await direct("checkout", checkout(1), {"x-boj-mode": "live"})).status));
  assert.equal((await direct("checkout", checkout(1), {origin: "https://other.invalid"})).status, 403);
  assert.deepEqual(await json(await proxy("config"), "Configuración"), { mode: "test", ...(diagnosis ? {diagnosis:true} : {}), ...(s7 ? {s7:true} : {}), ...(autocad ? {autocad:true} : {}) });
  assert.equal((await proxy("download&token=unauthorized")).status, 404);
  assert.equal((await send(url + "retry")).status, 404);
  assert.ok((await proxy("checkout", checkout(1))).status >= 400, "No se debe vender sin ambos archivos");
  assert.equal(orders.size, 0);

  assert.equal((await proxy("checkout", checkout(s7Level))).status, s7 ? 503 : 400);
  assert.equal(orders.size, 0, "No se debe vender S7 sin el ZIP");

  assert.equal((await proxy("checkout", checkout(autocadLevel))).status, autocad ? 503 : 400);
  assert.equal(orders.size, 0, "No se debe vender AutoCAD sin manual y taller");

  let total = 0;
  const results = [];
  for (const [index, level] of courses.entries()) {
    const expectedKinds = level === s7Level ? ["zip"] : ["zip", "pdf"];
    const title = level === autocadLevel ? autocadName : level === s7Level ? s7Name : level === diagnosisLevel ? diagnosisName : "Nivel " + level;
    for (const kind of expectedKinds) {
      const { key, metadata } = assetSpec(level, kind, assets);
      const data = readFileSync(originals[level][kind]);
      assert.equal(data.length, metadata.bytes);
      assert.equal(sha256(data), metadata.sha256);
      await files.put(key, data, { metadata });
      assert.ok((await send(env.TIA_WORKER_ORIGIN + "/" + key)).status >= 400);
    }
    if (level === 1) {
      testUser = false;
      assert.equal((await proxy("checkout", checkout(level))).status, 503);
      assert.equal(orders.size, 0, "Se abrió el pago con una cuenta ajena al entorno de prueba");
      testUser = true;
    }
    const payment = await json(await proxy("checkout", checkout(level)), "Crear orden");
    if (level === 1) {
      assert.equal((await report()).checkout_orders, 1);
      assert.equal((await report()).paid_orders, 0);
    }
    const remote = orders.get(new URL(payment.url).searchParams.get("order_id"));
    assert.equal(payment.url, remote.checkout_url);
    assert.equal(remote.total_amount, prices[level].toFixed(2));
    assert.ok(remote.items[0].title.endsWith(title));
    if (level === diagnosisLevel || level === s7Level || level === autocadLevel) {
      const back = new URL(remote.config.online.success_url);
      assert.equal(back.pathname, level === autocadLevel ? "/cursos/autocad" : level === s7Level ? "/cursos/s7-300-400" : "/cursos/diagnostico-tia-portal");
      assert.equal(back.searchParams.get("pedido"),remote.external_reference);
    }
    assert.equal(remote.config.payment_method.max_installments, 3);
    assert.equal(remote.config.payment_method.installments.interest_free.type, "none");
    const id = remote.external_reference;
    const state = async () => json(await proxy("status", {order:id}), "Consultar estado");
    assert.equal((await proxy("status&order=" + id + "&status=approved")).status, 400);
    if (level !== 3) assert.equal((await state()).status, "pending");
    assert.equal((await webhook(remote.id)).status, 200);
    assert.equal(outbox.size, index * 2);
    const paid = {status: "processed", status_detail: "accredited"};
    const transaction = { ...paid, id: "PAYTST" + level, amount: remote.total_amount };
    Object.assign(remote, paid, { total_paid_amount: remote.total_amount, transactions: {payments: [transaction]} });
    assert.equal((await webhook(remote.id, false)).status, 401);
    if (level === 3) {
      // No approved webhook or return to the shop. Only the scheduled handler can deliver.
      const worker = await mf.getWorker("boj-tia-qa");
      const event = await worker.scheduled({ cron: "*/5 * * * *" });
      assert.equal(event.outcome, "ok");
    } else {
      assert.equal((await webhook(remote.id)).status, 200);
    }
    const row = await waitForMail(db, id, level);
    assert.equal(row.payment_id, transaction.id);
    assert.equal(row.mp_order_id, remote.id);
    assert.equal(row.email, student.email);
    assert.deepEqual(await state(), { level, status: "approved", delivery: "sent" });
    assert.equal((await webhook(remote.id)).status, 200);
    assert.equal(outbox.size, (index + 1) * 2);
    assert.equal(mailAttempts, (index + 1) * 2);
    if (level === 1) {
      assert.equal((await report()).paid_orders, 1);
      assert.equal((await report()).approved_ars, prices[1]);
    }
    const message = [...outbox.values()].find(m => m.html && m.subject.endsWith(title));
    const downloads = links(message);
    assert.equal(downloads.length, expectedKinds.length);
    const kinds = new Set();
    for (const link of downloads) {
      assert.equal((await send(link + "0")).status, 410);
      const response = await send(link);
      assert.equal(response.status, 200);
      const kind = response.headers.get("content-type").split("/")[1];
      assert.ok(expectedKinds.includes(kind));
      assert.match(response.headers.get("cache-control"), /no-store/);
      const filePrefix = level === autocadLevel ? "BOJ-AutoCAD-Nivel-1-" : level === s7Level ? "BOJ-S7-300-400-STEP7-Classic-ES-PT-BR.zip" : level === diagnosisLevel ? "BOJ-TIA-Diagnostico-" : "BOJ-TIA-Nivel-" + level + "-";
      assert.ok(response.headers.get("content-disposition").includes(filePrefix));
      const data = Buffer.from(await response.arrayBuffer());
      assert.equal(data.length, assets[level][kind].bytes);
      assert.equal(sha256(data), assets[level][kind].sha256);
      total += data.length;
      kinds.add(kind);
    }
    assert.equal(kinds.size, expectedKinds.length);
    results.push({ remote, downloads, state });
    console.log(title + " · ARS " + row.amount + " · " + expectedKinds.join(" y ").toUpperCase() + " con SHA-256 correcto");
  }

  assert.ok(userChecks > 0, "Debe validar la cuenta de prueba");
  assert.deepEqual(await json(await proxy("recover", { email: student.email }), "Recuperación"), { ok: true });
  assert.equal(outbox.size, courses.length * 2 + 1);
  const filesChecked = courses.length * 2 - Number(s7);
  assert.equal(links([...outbox.values()].at(-1)).length, filesChecked);
  for (const {remote, downloads, state} of results) {
    remote.status = "refunded";
    for (const link of downloads) assert.equal((await send(link)).status, 410);
    assert.equal((await state()).status, "refunded");
  }
  assert.equal((await report()).approved_orders, 0);
  assert.equal((await report()).refunds, 1);
  console.log("Piloto Nivel 1 · apertura, checkout y compra acreditada verificados en el Worker local");
  assert.deepEqual(unexpected, []);
  console.log("Proxy, Worker, D1 y KV locales · " + filesChecked + " archivos · " + total + " bytes · webhook, cron, recuperación y revocación correctas");
} finally {
  await mf.dispose();
}
