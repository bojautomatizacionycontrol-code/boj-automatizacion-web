import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { configure } from "../api/tia.js";
import { createD1Store } from "../server/tia/d1.js";
import { createFunnelStore, readSampleOpen } from "../server/tia/funnel.js";
import { createService } from "../server/tia/service.js";

const sqlite = process.getBuiltinModule?.("node:sqlite");
const sql = name => readFileSync(new URL("../server/tia/" + name + ".sql", import.meta.url), "utf8");
const origin = "https://preview.example.org";
const apertura = () => ({
  sample: "nivel-0", visit: randomUUID(), hito: "apertura", canal: "impultienda",
  fuente: "fb", medio: "paid_social", campana: "nivel0_lanzamiento", pieza: "reel",
});

// Recorrido completo en memoria. El proxy solo llama al servicio local y no hay pasarela ni correo.
function fixture(t) {
  const db = new sqlite.DatabaseSync(":memory:");
  t.after(() => db.close());
  db.exec(["d1", "zero", "funnel", "zero-funnel", "zero-funnel"].map(sql).join("\n"));
  const binding = {
    prepare(query) {
      const statement = db.prepare(query);
      return { bind: (...args) => ({
        run: () => statement.run(...args),
        first: () => statement.get(...args) ?? null,
      }) };
    },
  };
  const service = createService({
    store: createD1Store(binding), funnel: createFunnelStore(binding),
    config: { mode: "test", zero: true, origin, secret: "s".repeat(40) },
  });
  const proxy = configure({
    TIA_MODE: "test", VERCEL_ENV: "preview", TIA_ORIGIN: origin,
    TIA_WORKER_ORIGIN: "https://boj-trial.test.workers.dev", TIA_PROXY_SECRET: "p".repeat(40),
  }, async (url, { method, headers, body }) => {
    const result = await service({ method, headers, query: new URL(url).searchParams,
      body: JSON.parse(body), ip: headers["x-boj-ip"] });
    return Response.json(result.data, { status: result.code });
  });
  const post = (body, from = origin, action = "sample-open") => proxy({
    method: "POST", query: new URLSearchParams({ action }), body, ip: "192.0.2.12",
    headers: { origin: from, "content-type": "application/json" },
  });
  const send = async body => assert.deepEqual(await post(body), { code: 200, data: { ok: true } });
  const report = () => db.prepare(sql("zero-funnel-report")).all();
  return { db, post, send, report };
}

test("Nivel 0 · el contrato restringe lecciones, atribución y datos admitidos", () => {
  const first = apertura();
  for (const hito of ["apertura", "modulo", "precio"]) {
    const event = { ...first, hito };
    assert.deepEqual(readSampleOpen(event), event);
  }
  for (const hito of ["inicio", "completa", "precio"]) {
    for (const leccion of [1, 8]) {
      const event = { ...first, hito, leccion };
      assert.deepEqual(readSampleOpen(event), event);
    }
    for (const leccion of [0, -1, 9, 1.5, null, "1", true]) {
      assert.equal(readSampleOpen({ ...first, hito, leccion }), null);
    }
  }
  for (const key of Object.keys(first)) {
    const event = { ...first };
    delete event[key];
    assert.equal(readSampleOpen(event), null, key);
  }
  for (const patch of [
    { visit: "invalida" }, { hito: "pago" }, { hito: "inicio" }, { hito: "completa" },
    { desde: 1 }, { hito: "precio", desde: 9 }, { hito: "precio", desde: "3" },
    { leccion: 1 }, { hito: "modulo", leccion: 1 }, { fuente: "facebook" }, { canal: "hotmart" },
    { medio: "email" }, { campana: "texto libre" }, { pieza: ["reel"] }, { utm_source: "fb" },
    { email: "alumno@example.invalid" }, { fbclid: "ejemplo" }, { status: "approved" },
  ]) assert.equal(readSampleOpen({ ...first, ...patch }), null, JSON.stringify(patch));
});

test("Nivel 0 · una visita mantiene su origen aunque se repitan o reordenen los hitos", { skip: !sqlite }, async t => {
  const { db, send, report } = fixture(t);
  const first = apertura();
  await send(first);
  await send({ ...first, hito: "completa", leccion: 8 });
  await send({ ...first, hito: "inicio", leccion: 8 });
  await send({ ...first, hito: "completa", leccion: 8 });
  await send({ ...first, hito: "inicio", leccion: 4 });
  await send({ ...first, fuente: "ig", pieza: "imagen" });
  await send({ ...first, hito: "precio", leccion: 8 });
  await send({ ...first, hito: "precio" });
  const stored = db.prepare("SELECT * FROM tia_n0_visits").get();
  assert.match(stored.visit_hash, /^[a-f0-9]{64}$/);
  assert.ok(!JSON.stringify(stored).includes(first.visit));
  assert.equal(stored.started_mask, 0b10001000);
  assert.equal(stored.completed_mask, 0b10000000);
  assert.equal(stored.price_mask, 0b10000000);
  assert.equal(report().length, 1);
  const row = report()[0];
  assert.deepEqual([row.fuente, row.pieza, row.aperturas, row.iniciaron, row.completaron_una,
    row.iniciaron_4, row.completaron_8, row.ver_precio], ["fb", "reel", 1, 1, 1, 1, 0, 1]);
  assert.ok(!JSON.stringify(row).includes(stored.visit_hash));
  for (let leccion = 1; leccion <= 7; leccion++) await send({ ...first, hito: "completa", leccion });
  assert.equal(report()[0].completaron_8, 1);
  await send({ ...first, hito: "modulo" });
  assert.equal(report()[0].completaron_8, 1);
  for (const table of ["zero_orders", "tia_orders", "tia_n1_visits"]) {
    assert.equal(db.prepare("SELECT count(*) AS n FROM " + table).get().n, 0);
  }
});

test("Nivel 0 · distingue consultar el precio antes y después de practicar", { skip: !sqlite }, async t => {
  const { send, report } = fixture(t);
  const first = apertura();
  const counts = () => {
    const [row] = report();
    return [row.aperturas, row.iniciaron_1, row.completaron_1, row.ver_precio, row.precio_tras_practica];
  };
  await send({ ...first, hito: "precio" });
  await send(first);
  assert.deepEqual(counts(), [1, 0, 0, 1, 0]);
  await send({ ...first, hito: "inicio", leccion: 1 });
  assert.deepEqual(counts(), [1, 1, 0, 1, 0]);
  await send({ ...first, hito: "completa", leccion: 1 });
  await send({ ...first, hito: "precio", leccion: 1 });
  assert.deepEqual(counts(), [1, 1, 1, 1, 1]);
});

test("Nivel 0 · precio antes y después de un ejercicio con red lenta y envíos desordenados", {skip:!sqlite}, async t => {
  const { send, report } = fixture(t);
  const a = apertura(), b = apertura();
  await send({ ...a, hito:"precio", leccion:2, desde:3 });
  await send({ ...b, hito:"inicio", leccion:6 });
  await send({ ...b, hito:"precio", leccion:4, desde:0 });
  await send({ ...a, hito:"inicio", leccion:3 });
  const [r] = report();
  assert.deepEqual([r.aperturas, r.iniciaron_3, r.iniciaron_6, r.ver_precio, r.precio_tras_practica],[2,1,1,2,1]);
});

test("Nivel 0 · el agregado separa orígenes, excluye pruebas y conserva la fecha argentina", { skip: !sqlite }, async t => {
  const { db, send, report } = fixture(t);
  await send(apertura());
  await send({ ...apertura(), hito: "inicio", leccion: 1 });
  await send({ ...apertura(), hito: "modulo", fuente: "ig", pieza: "carrusel" });
  await send({ ...apertura(), canal: "boj", fuente: "directo", medio: "otro", campana: "directo", pieza: "otra" });
  for (const qa of [{ fuente: "qa" }, { medio: "prueba" }, { campana: "prueba" }, { pieza: "prueba" }]) {
    await send({ ...apertura(), ...qa });
  }
  db.exec("UPDATE tia_n0_visits SET opened_at = unixepoch('now','start of day','+1 hour','-1 day')");
  const day = db.prepare("SELECT date('now','-2 days') AS dia").get().dia;
  const rows = report();
  assert.equal(rows.length, 3);
  assert.ok(rows.every(row => row.dia_arg === day));
  const fb = rows.find(row => row.fuente === "fb");
  const ig = rows.find(row => row.fuente === "ig");
  assert.deepEqual([fb.aperturas, fb.iniciaron, fb.completaron_una, fb.ver_precio], [2, 1, 0, 0]);
  assert.deepEqual([ig.aperturas, ig.iniciaron, ig.completaron_una, ig.completaron_8], [1, 0, 0, 1]);
  assert.equal(rows.find(row => row.canal === "boj").aperturas, 1);
  db.exec("UPDATE tia_n0_visits SET opened_at = unixepoch() - 31 * 86400");
  assert.deepEqual(report(), []);
});

test("Nivel 0 · la API rechaza datos ajenos y no comparte cuota con Nivel 1", { skip: !sqlite }, async t => {
  const { post, send, report } = fixture(t);
  assert.equal((await post(apertura(), "https://otro.example.org")).code, 403);
  assert.equal((await post({ ...apertura(), hito: "inicio", leccion: 9 })).code, 400);
  assert.equal((await post({ ...apertura(), email: "alumno@example.invalid" })).code, 400);
  assert.equal((await post({}, origin, "zero-funnel-report")).code, 404);
  assert.deepEqual(report(), []);
  const first = apertura();
  for (let i = 0; i < 120; i++) await send(first);
  assert.equal((await post(apertura())).code, 429);
  await send({ visit: randomUUID(), sample: "enclavamiento" });
  assert.equal(report()[0].aperturas, 1);
});
