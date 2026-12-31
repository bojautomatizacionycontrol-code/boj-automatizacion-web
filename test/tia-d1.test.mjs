import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { createD1Store } from "../server/tia/d1.js";
import { createService } from "../server/tia/service.js";
import { createDemo } from "../scripts/demo-tia.mjs";

const sqlite = process.getBuiltinModule?.("node:sqlite");
const schema = readFileSync(new URL("../server/tia/d1.sql", import.meta.url), "utf8");
const minutesAgo = n => new Date(Date.now() - n * 60000).toISOString();
const order = (changes = {}) => ({
  id: randomUUID(), level: 1, name: "Ana", amount: 47995, email: "prueba@example.invalid",
  mp_order_id: "ORD" + randomUUID(), ...changes,
});
const paid = changes => order({ status: "approved", paid_at: minutesAgo(1), payment_id: randomUUID(), ...changes });

// Use the actual schema and SQL on Node 22.13+ without requiring a D1 account or any dependency.
function fixture(t, withS7 = false, withAutocad = false, withZero = false) {
  const db = new sqlite.DatabaseSync(":memory:");
  t.after(() => db.close());
  db.exec(schema);
  if (withS7) {
    db.exec(readFileSync(new URL("../server/tia/diagnosis.sql", import.meta.url), "utf8"));
    db.exec(readFileSync(new URL("../server/tia/s7.sql", import.meta.url), "utf8"));
  }
  if (withAutocad) db.exec(readFileSync(new URL("../server/tia/autocad.sql", import.meta.url), "utf8"));
  if (withZero) db.exec(readFileSync(new URL("../server/tia/zero.sql", import.meta.url), "utf8"));
  const store = createD1Store({
    prepare(sql) {
      const stmt = db.prepare(sql);
      let args = [];
      return {
        bind(...values) { args = values; return this; },
        first() { return stmt.get(...args) ?? null; },
        all() { return { results: stmt.all(...args) }; },
      };
    },
    batch(statements) {
      db.exec("BEGIN");
      try {
        const result = statements.map(stmt => stmt.all());
        db.exec("COMMIT");
        return result;
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    },
  }, "tia", withS7, withS7, withAutocad, withZero);
  return { db, store };
}

const local = (name, run) => test("TIA · D1 · " + name, { skip: !sqlite }, t => run(fixture(t)));

local("control de versión ante dos avisos simultáneos", async ({ store }) => {
  const seed = order({ mp_order_id: null });
  assert.equal(await store.get(seed.id), null);
  const created = await store.create(seed);
  assert.equal(created.version, 0);
  assert.equal(created.status, "pending");
  const linked = await store.update(seed.id, 0, { mp_order_id: "ORD123" });
  assert.equal(linked.version, 1);
  const approve = () => store.update(seed.id, 1, { status: "approved", payment_id: "ORD123", paid_at: minutesAgo(0) });
  const concurrent = await Promise.all([approve(), approve()]);
  assert.equal(concurrent.filter(Boolean).length, 1);
  const saved = await store.get(seed.id);
  assert.equal(saved.version, 2);
  assert.equal(saved.payment_id, linked.mp_order_id);
  await assert.rejects(store.update(seed.id, 2, { amount: 0 }), TypeError);
  await assert.rejects(store.update(seed.id, 2, { "sent_at=NULL, amount": 0 }), TypeError);
  await assert.rejects(store.get("' OR 1=1"), TypeError);
  assert.equal((await store.get(seed.id)).amount, seed.amount);
});

local("una orden y un pago no pueden autorizar dos compras", async ({ store }) => {
  const a = await store.create(paid());
  const b = await store.create(order());
  await assert.rejects(store.update(b.id, 0, { mp_order_id: a.mp_order_id }), { code: "payment_conflict" });
  await assert.rejects(store.update(b.id, 0, { status: "approved", payment_id: a.payment_id }), { code: "payment_conflict" });
  await assert.rejects(store.update(b.id, 0, { status: "approved" }));
  await assert.rejects(store.create(paid({ mp_order_id: null })));
  await assert.rejects(store.create(order({ level: 4 })));
  await assert.rejects(store.create(order({ level: 5 })));
  await assert.rejects(store.create(order({ amount: 0 })));
  assert.equal((await store.get(b.id)).version, 0);
});

local("recupera la última compra aprobada de cada nivel", async ({ store }) => {
  const first = await store.create(paid({ level: 2, created_at: minutesAgo(500) }));
  for (let i = 0; i < 22; i++) await store.create(paid({ created_at: minutesAgo(i + 5) }));
  const latest = await store.create(paid({ level: 2, created_at: minutesAgo(2) }));
  await store.create(order({ level: 3 }));
  await store.create(paid({ level: 3, email: "otro@example.invalid" }));
  const purchases = () => store.byEmail("  PRUEBA@EXAMPLE.INVALID  ");
  assert.deepEqual((await purchases()).map(o => o.level), [2, 1]);
  assert.equal((await purchases())[0].id, latest.id);
  await store.update(latest.id, 0, { status: "refunded" });
  assert.equal((await purchases())[1].id, first.id);
  assert.deepEqual(await store.byEmail("' OR 1=1"), []);
});

local("los límites son atómicos, caducan y no guardan el correo", async ({ store, db }) => {
  const attempt = () => store.limit("prueba@example.invalid", 3, 60);
  const results = await Promise.all(Array.from({ length: 8 }, attempt));
  assert.equal(results.filter(Boolean).length, 3);
  const row = db.prepare("SELECT * FROM tia_limits").get();
  assert.match(row.key_hash, /^[a-f0-9]{64}$/);
  assert.equal(row.attempts, 3);
  db.exec("UPDATE tia_limits SET expires_at = 0");
  assert.equal(await attempt(), true);
  assert.equal(await store.limit("otro", 0, 10), false);
  db.exec("UPDATE tia_limits SET expires_at = 0");
  await store.due();
  assert.equal(db.prepare("SELECT count(*) AS count FROM tia_limits").get().count, 0);
});

local("las reservas de dos ejecuciones no se pisan y los lotes se limitan", async ({ store, db }) => {
  for (let i = 0; i < 29; i++) await store.create(order());
  const batches = await Promise.all([store.due(4), store.due(4), store.due(), store.due()]);
  assert.deepEqual(batches.map(b => b.length), [4, 4, 20, 1]);
  assert.equal(new Set(batches.flat().map(o => o.id)).size, 29);
  assert.equal((await store.due()).length, 0);
  assert.ok(batches.flat().every(o => o.version === 0));
  db.exec("UPDATE tia_orders SET retry_at = unixepoch() - 1");
  assert.equal((await store.due(1)).length, 1);
  await assert.rejects(store.due(0), RangeError);
  await assert.rejects(store.due(21), RangeError);
});

local("prioriza envíos pendientes y espacia las consultas de órdenes abandonadas", async ({ store, db }) => {
  const sent_at = minutesAgo(3);
  const old = await store.create(order({ created_at: minutesAgo(900) }));
  const fresh = await store.create(order({ status: "cancelled" }));
  const unsent = await store.create(paid({ sent_at, created_at: minutesAgo(3000) }));
  await store.create(paid({ sent_at, notified_at: sent_at }));
  await store.create(order({ created_at: minutesAgo(3000) }));
  await store.create(order({ mp_order_id: null }));
  await store.create(order({ status: "refunded" }));
  await store.create(order({ status: "charged_back" }));
  const [first] = await store.due(1);
  assert.equal(first.id, unsent.id);
  assert.equal((await store.due()).length, 2);
  const lease = id => db.prepare("SELECT retry_at - unixepoch() AS remaining FROM tia_orders WHERE id=?").get(id).remaining;
  assert.ok(lease(old.id) >= 7190 && lease(old.id) <= 7200);
  assert.ok(lease(fresh.id) > 0 && lease(fresh.id) <= 60);
  await store.update(old.id, 0, { status: "approved", payment_id: "PAY-1", paid_at: minutesAgo(0) });
  assert.equal((await store.due(1))[0].id, old.id);
});

test("TIA · D1 · los errores no incluyen información del comprador", async () => {
  const store = createD1Store({ prepare: () => { throw new Error("prueba@example.invalid"); } });
  await assert.rejects(store.get(randomUUID()), { message: "Almacenamiento D1 no disponible" });
});

local("solo un remitente, incluso si falla o expira una reserva anterior", async ({ store, db }) => {
  const key = "purchase:" + randomUUID();
  const claims = await Promise.all([store.claimMail(key), store.claimMail(key)]);
  assert.equal(claims.filter(Boolean).length, 1);
  const release = claims.find(Boolean);
  await release();
  assert.ok(await store.claimMail(key));
  db.exec("UPDATE tia_limits SET expires_at = 0");
  assert.ok(await store.claimMail(key));
  assert.equal(await store.claimMail(key), null);
  assert.ok(await store.claimMail("recovery:" + key));
  assert.equal(db.prepare("SELECT count(*) AS n FROM tia_limits WHERE length(key_hash) = 64").get().n, 2);
});

local("los avisos con errores persistentes no bloquean la consulta de nuevas órdenes", async ({ store, db }) => {
  for (let i = 0; i < 4; i++) await store.create(paid());
  assert.equal((await store.due(4)).length, 4);
  db.exec("UPDATE tia_orders SET retry_at = unixepoch() - 1");
  const pending = await store.create(order());
  assert.ok((await store.due(4)).some(row => row.id === pending.id));
});

local("webhook y cron en Workers distintos llaman al correo una vez por destinatario", async ({ store }) => {
  const demo = createDemo("http://127.0.0.1:4187", {});
  const mpId = "ORDTST000000000000000000000001";
  const row = await store.create(order({ mp_order_id: mpId }));
  demo.prefs.set(mpId, { type:"online", processing_mode:"manual",
    total_amount:"47995.00", external_reference:row.id });
  const webhook = demo.setPayment(mpId, "approved");
  const retry = { method: "GET", query: new URLSearchParams("action=retry"),
    headers: { authorization: "Bearer " + demo.config.cron } };
  const attempts = [];
  let enter, resume;
  const entered = new Promise(resolve => { enter = resolve; });
  const gate = new Promise(resolve => { resume = resolve; });
  const worker = () => createService({ config: demo.config, store,
    gateway: { read: async id => demo.payments.get(id) },
    mail: async key => { attempts.push(key); enter(); await gate; },
  });
  const first = worker()(webhook);
  await entered;
  try {
    await Promise.all([worker()(retry), worker()(webhook), worker()(webhook)]);
    assert.equal(attempts.length, 1);
  } finally { resume(); }
  assert.equal((await first).code, 200);
  assert.equal(attempts.length, 2);
  assert.ok((await store.get(row.id)).notified_at);
  assert.equal((await store.due()).length, 0);
});

local("ante una caída de correo se libera la reserva para el primer reintento", async ({ store }) => {
  const demo = createDemo("http://127.0.0.1:4187", {});
  const mpId = "ORDTST000000000000000000000002";
  const row = await store.create(order({ mp_order_id: mpId }));
  demo.prefs.set(mpId, { type:"online", processing_mode:"manual",
    total_amount:"47995.00", external_reference:row.id });
  const req = demo.setPayment(mpId, "approved");
  const attempts = [];
  const make = () => createService({ config: demo.config, store,
    gateway: { read: async id => demo.payments.get(id) },
    mail: async (key, msg) => {
      attempts.push({ key, msg });
      if (attempts.length === 1) throw Error("caída temporal");
    },
  });
  await assert.rejects(make()(req), /temporal/);
  assert.equal((await store.get(row.id)).sent_at, null);
  assert.equal((await make()(req)).code, 200);
  assert.deepEqual(attempts[0], attempts[1]);
  assert.equal(attempts.length, 3);
  assert.ok((await store.get(row.id)).notified_at);
});

test("S7 · D1 · tabla independiente, recuperación conjunta y turnos de reintento", { skip: !sqlite }, async t => {
  const { db, store } = fixture(t, true);
  const s7 = await store.create(paid({ level: 5, amount: 81095 }));
  const diagnosis = await store.create(paid({ level: 4, amount: 81095 }));
  for (let i = 0; i < 7; i++) await store.create(paid());
  assert.equal(db.prepare("SELECT id FROM s7_orders").get().id, s7.id);
  assert.equal(db.prepare("SELECT id FROM tia_diagnosis_orders").get().id, diagnosis.id);
  assert.equal(db.prepare("SELECT count(*) AS n FROM tia_orders").get().n, 7);
  assert.deepEqual((await store.byEmail(" PRUEBA@EXAMPLE.INVALID ")).map(r => r.level), [1,4,5]);
  assert.deepEqual((await store.due(4)).map(r => r.level), [1,1,4,5]);
  await assert.rejects(store.create(paid({ level: 5, payment_id: s7.payment_id })), { code: "payment_conflict" });
  await assert.rejects(store.create(paid({ level: 5, mp_order_id: s7.mp_order_id })), { code: "payment_conflict" });
  await assert.rejects(store.create(paid({ level: 6 })));
  await store.update(s7.id, 0, { status: "refunded" });
  assert.equal((await store.get(s7.id)).status, "refunded");
  assert.equal((await store.get(diagnosis.id)).status, "approved");
  assert.deepEqual((await store.byEmail(s7.email)).map(r => r.level), [1,4]);
});

test("AutoCAD · D1 · la migración conserva pedidos y turnos de reintento", { skip: !sqlite }, async t => {
  const { db, store } = fixture(t, true, true);
  const orders = [];
  for (let level = 1; level <= 6; level++) orders.push(await store.create(paid({level})));
  db.exec(readFileSync(new URL("../server/tia/autocad.sql", import.meta.url), "utf8"));
  const ac = orders.at(-1);
  assert.equal(db.prepare("SELECT id FROM autocad_orders").get().id, ac.id);
  for (const row of orders) assert.deepEqual(await store.get(row.id), row);
  await assert.rejects(store.create(paid({ level: 6, payment_id: ac.payment_id })), { code: "payment_conflict" });
  await assert.rejects(store.create(paid({ level: 6, mp_order_id: ac.mp_order_id })), { code: "payment_conflict" });
  assert.throws(() => db.exec("UPDATE autocad_orders SET level = 1"), /CHECK/);
  assert.deepEqual((await store.byEmail(ac.email)).map(o => o.level).sort(), [1,2,3,4,5,6]);
  const batch = await store.due(4);
  assert.deepEqual(batch.slice(1).map(o => o.level), [4,5,6]);
  assert.equal((await store.due(4)).length, 2);
  await store.update(ac.id, 0, { status:"refunded" });
  assert.equal((await store.get(ac.id)).status, "refunded");
  assert.deepEqual((await store.byEmail(ac.email)).map(o => o.level).sort(), [1,2,3,4,5]);
});

test("Nivel 0 · D1 · migración repetible y aislamiento de pedidos, reintentos y recuperación", {skip: !sqlite}, async t => {
  const {db,store} = fixture(t,true,true,true);
  const previous = [];
  for (let level = 1; level <= 6; level++) previous.push(await store.create(paid({level})));
  const row = await store.create(paid({level:7, amount:40796}));
  db.exec(readFileSync(new URL("../server/tia/zero.sql", import.meta.url), "utf8"));
  assert.equal(db.prepare("SELECT id FROM zero_orders").get().id,row.id);
  assert.throws(() => db.exec("UPDATE zero_orders SET level = 1"), /CHECK/);
  await assert.rejects(store.create(paid({level:7, payment_id:row.payment_id})), {code:"payment_conflict"});
  await assert.rejects(store.create(paid({level:7, mp_order_id:row.mp_order_id})), {code:"payment_conflict"});
  for (const p of previous) assert.deepEqual(await store.get(p.id),p);
  assert.deepEqual((await store.byEmail(row.email)).map(o=>o.level).sort(),[1,2,3,4,5,6,7]);
  assert.deepEqual((await store.due(5)).slice(1).map(o=>o.level),[4,5,6,7]);
  await store.update(row.id,0,{status:"refunded"});
  assert.equal((await store.get(row.id)).status,"refunded");
  assert.deepEqual((await store.byEmail(row.email)).map(o=>o.level).sort(),[1,2,3,4,5,6]);
});
