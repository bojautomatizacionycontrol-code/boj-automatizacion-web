import assert from "node:assert/strict";
import { createHmac, randomUUID } from "node:crypto";
import { mkdtempSync, readFileSync, rmdirSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { makeHandler } from "../api/solidworks-delivery.js";
import { createD1Store } from "../server/tia/d1.js";
import { ticket } from "../server/tia/mail.js";
import { createGateway } from "../server/tia/mercadopago.js";
import { createRelayMailer } from "../server/tia/relay.js";
import { createService } from "../server/tia/service.js";
import { solidworksPrice } from "../shared/solidworks.js";

const sqlite = process.getBuiltinModule?.("node:sqlite");
const schema = readFileSync(new URL("../server/solidworks/d1.sql", import.meta.url), "utf8");
const week = 7 * 86400000;
const buyer = "alumno@example.invalid";
const seller = "vendedora@example.invalid";

// Adapt only the D1 interface. Run the real schema, SQL, leases and transactions on disk.
function openStore(db) {
  return createD1Store({
    prepare(sql) {
      const statement = db.prepare(sql);
      let args = [];
      return {
        bind(...values) { args = values; return this; },
        first() { return statement.get(...args) ?? null; },
        all() { return { results: statement.all(...args) }; },
      };
    },
    batch(statements) {
      db.exec("BEGIN");
      try {
        const result = statements.map(statement => statement.all());
        db.exec("COMMIT");
        return result;
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    },
  }, "solidworks");
}

function fixture(t, failOnceFor) {
  // Exercise the separate live recipient routes with fake addresses and no network.
  t.mock.method(globalThis, "fetch", () => assert.fail("Unexpected network request"));
  t.mock.timers.enable({apis:["Date"], now:Date.UTC(2026,0,1,12,0,15)});
  const directory = mkdtempSync(join(tmpdir(), "boj-sw-"));
  const path = join(directory, "orders.sqlite");
  let db = new sqlite.DatabaseSync(path);
  t.after(() => { db.close(); unlinkSync(path); rmdirSync(directory); });
  db.exec(schema);

  const config = {
    product:"solidworks", mode:"live", origin:"https://shop.example.invalid",
    downloadOrigin:"https://boj-sw-qa.example.workers.dev", owner:"unused@example.invalid",
    appId:"123456", collector:"7654321", secret:randomUUID(), webhook:randomUUID(), cron:randomUUID(),
  };
  const env = {
    VERCEL_ENV:"production", SW_MODE:config.mode, SW_SELLER_EMAIL:seller,
    SW_MAIL_SECRET:randomUUID(), SW_WORKER_ORIGIN:config.downloadOrigin,
    CONTACT_FROM_EMAIL:"cursos@example.invalid", RESEND_API_KEY:randomUUID(),
  };
  const order = {
    id:randomUUID(), mp_order_id:"ORD0123456789ABCDEF", level:1, name:"Ana", email:buyer, amount:solidworksPrice,
  };
  const paid = {status:"processed", status_detail:"accredited"};
  const remote = {
    ...paid, id:order.mp_order_id, external_reference:order.id, live_mode:true,
    type:"online", processing_mode:"manual", country_code:"ARG", currency:"ARS",
    user_id:config.collector, integration_data:{application_id:config.appId},
    total_amount:order.amount.toFixed(2), total_paid_amount:(order.amount*1.15).toFixed(2),
    transactions:{payments:[{...paid, id:"PAY123456", amount:order.amount.toFixed(2)}]},
  };
  const attempts = [], accepted = [], tasks = [];
  let mpOffline = false;
  const payments = new Map([[remote.id,remote]]);
  function start() {
    const store = openStore(db);
    const gateway = createGateway({...config, token:randomUUID(), fetchImpl:async (url, init) => {
      assert.equal(init.method, "GET");
      const payment = payments.get(url.split("/").at(-1));
      assert.ok(payment);
      assert.equal(url, "https://api.mercadopago.com/v1/orders/" + payment.id);
      return mpOffline ? Response.json({}, {status:503}) : Response.json(payment);
    }});
    const handler = makeHandler(env, async (url, init) => {
      assert.equal(url, "https://api.resend.com/emails");
      const message = JSON.parse(init.body);
      const attempt = {key:init.headers["Idempotency-Key"], message};
      attempts.push(attempt);
      if (message.to === failOnceFor) {
        failOnceFor = null;
        return Response.json({}, {status:503});
      }
      accepted.push(message);
      return Response.json({id:randomUUID()});
    });
    const mail = createRelayMailer({config, secret:env.SW_MAIL_SECRET, fetchImpl:async (url, init) => {
      assert.equal(url, config.origin + "/api/solidworks-delivery");
      const res = {setHeader(){}, end(body){this.body = body;}};
      await handler({method:init.method, headers:init.headers, body:JSON.parse(init.body)}, res);
      return new Response(res.body, {status:res.statusCode});
    }});
    const service = createService({config, store, gateway, mail, defer:task => tasks.push(task)});
    const post = (params, headers, body) => service({
      method:"POST", query:new URLSearchParams(params), headers, body, ip:"192.0.2.1",
    });
    return {
      store,
      async webhook(key = config.webhook) {
        const ts = Date.now(), request = randomUUID(), id = remote.id;
        const digest = createHmac("sha256", key)
          .update("id:" + id.toLowerCase() + ";request-id:" + request + ";ts:" + ts + ";").digest("hex");
        const result = await post({action:"webhook", type:"order", "data.id":id},
          {"x-request-id":request, "x-signature":"ts="+ts+",v1="+digest}, {type:"order", data:{id}, live_mode:true});
        await Promise.all(tasks.splice(0));
        return result.code;
      },
      async retry() {
        const result = await post({action:"retry"}, {authorization:"Bearer "+config.cron});
        assert.equal(result.code, 200);
      },
      async recover() {
        const result = await post({action:"recover"}, {origin:config.origin, "content-type":"application/json"},
          {email:buyer.toUpperCase()});
        await Promise.all(tasks.splice(0));
        return result;
      },
      download:url => service({method:"GET", query:url.searchParams, headers:{}}),
    };
  }
  return {config, order, remote, payments, attempts, accepted, ...start(),
    failMail() { failOnceFor = buyer; },
    setOffline(value) { mpOffline = value; },
    restart() {
    db.close();
    db = new sqlite.DatabaseSync(path);
    return start();
  }};
}

for (const [role, recipient] of [["al alumno", buyer], ["a la vendedora", seller]]) {
  test("SolidWorks · reanuda el envío " + role + " tras reiniciar y revoca el acceso reembolsado",
    {skip:!sqlite}, async t => {
      const f = fixture(t, recipient);
      await f.store.create(f.order);
      assert.equal(await f.webhook("invalid-key"), 401);
      assert.equal((await f.store.get(f.order.id)).status, "pending");
      assert.equal(f.attempts.length, 0);
      assert.equal(await f.webhook(), 200);

      // Rebuild the whole service and reopen the database before running the scheduled job.
      const afterFailure = f.restart();
      const row = await afterFailure.store.get(f.order.id);
      assert.equal(row.status, "approved");
      assert.equal(Boolean(row.sent_at), recipient === seller);
      assert.equal(row.notified_at, null);
      await afterFailure.retry();
      const delivered = await afterFailure.store.get(row.id);
      assert.ok(delivered.sent_at && delivered.notified_at);
      assert.equal(f.attempts.length, 3);
      const retried = f.attempts.filter(entry => entry.message.to === recipient);
      assert.equal(retried.length, 2);
      assert.ok(retried[0].key?.startsWith("solidworks-live-"));
      assert.deepEqual(retried[1], retried[0]);

      const active = f.restart();
      assert.equal(await active.webhook(), 200);
      await active.retry();
      assert.equal(f.attempts.length, 3);
      assert.deepEqual(f.accepted.map(m => m.to), [buyer, seller]);
      assert.equal(f.accepted[1].subject, "Venta confirmada · SolidWorks · Nivel 1");
      assert.doesNotMatch(f.accepted[1].text, /token=/);

      function links(message, issued) {
        const urls = [...message.text.matchAll(/https:\/\/\S+/g)].map(([href]) => new URL(href));
        assert.deepEqual(urls.map(u => u.href), ["zip","pdf"].map(file =>
          f.config.downloadOrigin + "/api/solidworks?action=download&token=" +
          ticket(delivered, file, issued + week, f.config)));
        return urls;
      }
      const original = links(f.accepted[0], Date.parse(delivered.paid_at));
      t.mock.timers.tick(week + 60000);
      for (const url of original) assert.equal((await active.download(url)).code, 410);
      const response = await active.recover();
      assert.deepEqual(response, {code:200, data:{ok:true}});
      assert.equal(f.accepted.length, 3);
      const recovered = f.accepted[2];
      assert.equal(recovered.to, buyer);
      assert.equal(recovered.subject, "Recuperación de acceso · SolidWorks");
      const fresh = links(recovered, Date.now());

      // The provider reports a refund before another webhook reaches us.
      f.remote.status = "refunded";
      for (const url of fresh) assert.equal((await active.download(url)).code, 410);
      const revoked = f.restart();
      assert.equal((await revoked.store.get(row.id)).status, "refunded");
      assert.equal(await revoked.webhook(), 200);
      await revoked.retry();
      assert.deepEqual(await revoked.recover(), response);
      assert.equal(f.attempts.length, 4);
    });
}

test("SolidWorks · una recuperación en espera sobrevive al reinicio y no consume más intentos",
  {skip:!sqlite}, async t => {
    const f = fixture(t);
    await f.store.create(f.order);
    assert.equal(await f.webhook(),200);
    t.mock.timers.tick(44999); // 59,999 s
    f.failMail();
    const ok = {code:200,data:{ok:true}};
    assert.deepEqual(await f.recover(),ok);
    assert.equal(f.attempts.length,3);
    const reopened = f.restart();
    t.mock.timers.tick(2); // el cambio de minuto no debe autorizar otro mensaje
    for (const result of await Promise.all([reopened.recover(),reopened.recover(),reopened.recover()])) {
      assert.deepEqual(result,ok);
    }
    assert.equal(f.attempts.length,3);
    t.mock.timers.tick(60000);
    await Promise.all([reopened.retry(),reopened.retry()]);
    assert.equal(f.attempts.length,4);
    assert.deepEqual(f.attempts[2],f.attempts[3]);
    assert.equal(f.accepted.length,3);
    assert.equal(f.accepted[2].to,buyer);
    for (let n=0; n<3; n++) {
      t.mock.timers.tick(61000);
      assert.deepEqual(await reopened.recover(),ok);
    }
    assert.equal(f.accepted.length,5,"máximo de tres recuperaciones por hora");
    t.mock.timers.tick(3600000);
    await reopened.recover();
    assert.equal(f.accepted.length,6);
  });

for (const event of ["approved","refunded","expired"]) {
  test("SolidWorks · valida de nuevo el pago antes de recuperar el acceso · "+event,
    {skip:!sqlite}, async t => {
      const f = fixture(t);
      await f.store.create(f.order);
      assert.equal(await f.webhook(),200);
      f.setOffline(true);
      assert.deepEqual(await f.recover(),{code:200,data:{ok:true}});
      assert.equal(f.attempts.length,2);
      const restarted = f.restart();
      f.setOffline(false);
      if(event==="refunded") f.remote.status="refunded";
      t.mock.timers.tick(event==="expired" ? 24*3600000 : 61000);
      await restarted.retry();
      assert.equal(f.accepted.length,event==="approved" ? 3 : 2);
      if(event==="refunded") assert.equal((await restarted.store.get(f.order.id)).status,"refunded");
    });
}

test("SolidWorks · ante una orden incompleta reintenta y exige la confirmación de Mercado Pago",
  {skip:!sqlite}, async t => {
    const f = fixture(t);
    await f.store.create(f.order);
    await f.webhook();
    const original = f.remote.transactions;
    f.remote.transactions = {};
    assert.deepEqual(await f.recover(),{code:200,data:{ok:true}});
    assert.equal(f.attempts.length,2);
    assert.equal((await f.store.get(f.order.id)).status,"approved");
    f.remote.transactions = original;
    t.mock.timers.tick(61000);
    await f.restart().retry();
    assert.equal(f.accepted.length,3);
  });

test("SolidWorks · si la última compra se reembolsó, recupera solo la compra anterior vigente",
  {skip:!sqlite}, async t => {
    const f = fixture(t);
    const date = new Date(Date.now()-86400000).toISOString();
    const prior = {...f.order,id:randomUUID(),mp_order_id:"ORD0123456789ABCD00",payment_id:"PAY234567",
      created_at:date,paid_at:date,sent_at:date,notified_at:date,status:"approved"};
    const remote = structuredClone(f.remote);
    remote.id = prior.mp_order_id;
    remote.external_reference = prior.id;
    remote.transactions.payments[0].id = prior.payment_id;
    f.payments.set(remote.id,remote);
    await f.store.create(prior);
    await f.store.create(f.order);
    await f.webhook();
    f.remote.status="refunded";
    await f.recover();
    assert.equal(f.accepted.length,3);
    assert.equal(f.accepted[2].to,buyer);
    assert.ok(f.accepted[2].text.includes(prior.id+".zip."));
    assert.ok(!f.accepted[2].text.includes(f.order.id));
    await f.restart().recover();
    assert.equal(f.accepted.length,3);
  });
