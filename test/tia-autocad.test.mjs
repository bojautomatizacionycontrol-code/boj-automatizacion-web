// All provider calls stay in process. Optional QA directories supply private
// originals for byte-for-byte verification, never required in CI.
import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import { configure } from "../api/tia.js";
import { makeHandler } from "../api/tia-delivery.js";
import { autocadLevel, autocadName, zeroLevel, zeroName, zeroOfferEnd } from "../shared/tia-prices.js";
import assets from "../server/tia/assets.json" with { type: "json" };
import { assetSpec } from "../server/tia/kv.js";
import { autocadFilenames, zeroFilename } from "../server/tia/materials.js";
import { mac } from "../server/tia/mercadopago.js";
import worker from "../server/tia/worker.js";

for (const {level, title, flag, directory, filenames, amount} of [
  {level:autocadLevel, title:autocadName, flag:"autocad", directory:process.env.BOJ_AUTOCAD_QA_DIR,
    filenames:autocadFilenames, amount:"47995.00"},
  {level:zeroLevel, title:zeroName, flag:"zero", directory:process.env.BOJ_ZERO_QA_DIR,
    filenames:{zip:zeroFilename}, amount:"40796.00"},
]) test(title + " · proxy, Worker, D1, KV y relay con aprobación y recuperación" +
  (directory ? " (originales verificados)" : " locales"),
  { skip: !process.getBuiltinModule?.("node:sqlite") }, async t => {
  if (level === zeroLevel) t.mock.timers.enable({apis:["Date"],now:zeroOfferEnd-1000});
  const enabled = "TIA_" + flag.toUpperCase() + "_ENABLED";
  const materials = Object.entries(filenames).map(([kind, name]) => {
    const {key, metadata} = assetSpec(level, kind, assets);
    const bytes = directory ? readFileSync(resolve(directory, name)) : Buffer.from("fixture-" + kind);
    if (directory) {
      assert.equal(bytes.length, metadata.bytes);
      assert.equal(createHash("sha256").update(bytes).digest("hex"), metadata.sha256);
    }
    return { kind, key, metadata, name, bytes };
  });
  const { createDemoFunnel } = await import("../scripts/demo-tia-funnel.mjs");
  const { binding, storage } = createDemoFunnel();
  const files = new Map();
  const env = {
    TIA_MODE:"test", VERCEL_ENV:"preview", TIA_ORIGIN:"https://prueba.example.invalid",
    TIA_WORKER_ORIGIN:"https://boj-tia-qa.example.workers.dev", TIA_PROXY_SECRET:randomUUID(),
    TIA_DIAGNOSIS_ENABLED:"1", TIA_S7_ENABLED:"1",
    TIA_SIGNING_SECRET:randomUUID(), TIA_MAIL_SECRET:randomUUID(), TIA_TEST_EMAIL:"prueba@example.invalid",
    MP_ACCESS_TOKEN:"TEST-" + randomUUID(), MP_WEBHOOK_SECRET:randomUUID(),
    MP_COLLECTOR_ID:"1234", MP_APPLICATION_ID:"5678",
    CONTACT_FROM_EMAIL:"cursos@example.invalid", CONTACT_TO_EMAIL:"ventas@example.invalid",
    RESEND_API_KEY:randomUUID(), ORDERS:binding,
    FILES:{ async getWithMetadata(key,type) {
      assert.equal(type,"stream");
      const file = files.get(key);
      return file ? { value:new Response(file.bytes).body, metadata:file.metadata } : null;
    } },
  };
  const outbox = [];
  const mail = makeHandler(env, async (url, init) => {
    assert.equal(url, "https://api.resend.com/emails");
    const message = JSON.parse(init.body);
    assert.equal(message.to, env.TIA_TEST_EMAIL);
    outbox.push(message);
    return Response.json({ id:randomUUID() });
  });

  let order;
  t.mock.method(globalThis,"fetch",async (url, init) => {
    if (url === env.TIA_ORIGIN + "/api/tia-delivery") {
      let reply;
      const res = { setHeader(){}, end(body){ reply = new Response(body, {status:this.statusCode}); } };
      await mail({ ...init, body:JSON.parse(init.body) }, res);
      return reply;
    }
    assert.equal(init.headers.Authorization, "Bearer " + env.MP_ACCESS_TOKEN);
    if (url === "https://api.mercadolibre.com/users/me") {
      return Response.json({ id:env.MP_COLLECTOR_ID, site_id:"MLA", tags:["test_user"] });
    }
    const orders = "https://api.mercadopago.com/v1/orders";
    if (url === orders && init.method === "POST") {
      assert.ok(!order);
      const id = "ORDTST12345678901234567890123456";
      order = { ...JSON.parse(init.body), id, status:"created", user_id:env.MP_COLLECTOR_ID,
        integration_data:{application_id:env.MP_APPLICATION_ID}, live_mode:false, currency:"ARS", country_code:"ARG",
        checkout_url:"https://www.mercadopago.com.ar/checkout/v1/redirect?order_id=" + id };
      return Response.json(order);
    }
    assert.equal(url, orders + "/" + order.id);
    return Response.json(order);
  });
  const pending = [];
  const run = async (url,init) => {
    const response = await worker.fetch(new Request(url,init), env, {waitUntil:job=>pending.push(job)});
    await Promise.all(pending.splice(0));
    return response;
  };
  const proxy = configure(env,run);
  const request = (action, body) => proxy({ method:body?"POST":"GET", query:new URLSearchParams({action}),
    headers:{origin:env.TIA_ORIGIN, "content-type":"application/json"}, body, ip:"192.0.2.6" });
  const webhook = () => {
    const stamp = Date.now(), id = randomUUID();
    const digest = mac(env.MP_WEBHOOK_SECRET,"id:"+order.id.toLowerCase()+";request-id:"+id+";ts:"+stamp+";");
    return run(env.TIA_WORKER_ORIGIN + "/api/tia?action=webhook&data.id=" + order.id, {
      method:"POST", headers:{"x-request-id":id,"x-signature":"ts="+stamp+",v1="+digest},
      body:JSON.stringify({type:"order",live_mode:false,data:{id:order.id}}),
    });
  };
  const email = "alumno@example.invalid";
  const checkout = () => request("checkout",{level,email,name:"Ana Pérez",language:"es",amount:1});
  assert.equal((await checkout()).code, 400);
  env[enabled] = "1";
  assert.deepEqual((await request("config")).data, { mode:"test", diagnosis:true, s7:true, [flag]:true });
  for (const missing of materials) {
    for (const file of materials) if (file !== missing) files.set(file.key,file);
    assert.equal((await checkout()).code,503);
    assert.equal(order,undefined);
    files.clear();
  }
  for (const file of materials) files.set(file.key,file);
  assert.equal((await checkout()).data.url,order.checkout_url);
  assert.equal(order.total_amount,amount);
  assert.equal(order.items[0].title, "BOJ · " + title);
  assert.equal(order.config.payment_method.max_installments,3);
  assert.equal(order.config.payment_method.installments.interest_free.type,"none");
  const lookup = {order:order.external_reference};
  if (level === zeroLevel) t.mock.timers.tick(2000); // La aprobación llega después de la suba.
  assert.equal((await webhook()).status,200);
  assert.equal(outbox.length,0);
  const paid = {status:"processed",status_detail:"accredited"};
  Object.assign(order,paid,{ total_paid_amount:order.total_amount,
    transactions:{payments:[{...paid,id:"PAYTST6",amount:order.total_amount}]} });
  order.user_id = "6789";
  assert.equal((await webhook()).status,200);
  assert.equal(outbox.length,0);
  order.user_id = env.MP_COLLECTOR_ID;
  order.total_paid_amount = "1.00";
  assert.equal((await webhook()).status,200);
  assert.equal(outbox.length,0);
  order.total_paid_amount = amount;
  assert.equal((await webhook()).status,200);
  assert.equal((await webhook()).status,200);
  assert.deepEqual((await request("status",lookup)).data,{level,status:"approved",delivery:"sent"});
  assert.equal(outbox.length,2);
  assert.ok(outbox[1].subject.includes("Venta confirmada · " + title));
  assert.doesNotMatch(outbox[1].text,/token=/);
  assert.equal((await storage.get(lookup.order)).payment_id,"PAYTST6");

  const links = [];
  async function downloads(message) {
    const urls = message.text.match(/https:\/\/[^\s]+/g) ?? [];
    assert.equal(urls.length,materials.length);
    for (const file of materials) {
      const url = urls.find(link => link.includes("." + file.kind + "."));
      assert.ok(message.html.includes(url.replaceAll("&","&amp;")));
      assert.equal(new URL(url).origin,env.TIA_WORKER_ORIGIN);
      assert.equal((await run(url+"0")).status,410);
      const response = await run(url);
      assert.equal(response.status,200);
      assert.equal(response.headers.get("content-disposition"),'attachment; filename="'+file.name+'"');
      assert.equal(response.headers.get("content-type"),"application/"+file.kind);
      assert.ok(Buffer.from(await response.arrayBuffer()).equals(file.bytes));
      links.push(url);
    }
  }
  await downloads(outbox[0]);
  env[enabled] = "delivery";
  assert.equal((await request("config")).data[flag],undefined);
  assert.equal((await checkout()).code,400);
  assert.deepEqual((await request("recover",{email:"inexistente@example.invalid"})).data,{ok:true});
  assert.equal(outbox.length,2);
  assert.deepEqual((await request("recover",{email})).data,{ok:true});
  assert.equal(outbox.length,3);
  assert.ok(outbox[2].subject.includes("Recuperación de acceso · " + title));
  await downloads(outbox[2]);
  order.status = "refunded";
  for (const url of links) assert.equal((await run(url)).status,410);
  assert.equal((await request("status",lookup)).data.status,"refunded");
  await request("recover",{email});
  assert.equal(outbox.length,3);
});
