import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { configure } from "../api/tia.js";
import swWorker, {swEnvironment} from "../server/solidworks/worker.js";
import { createDemo } from "../scripts/demo-tia.mjs";
import { matchesOrder } from "../server/tia/mercadopago.js";

const origin = "https://www.bojautomatizacion.com";
const site = "https://boj-sw-qa.example.workers.dev";
const env = {
  VERCEL_ENV:"production", SW_MODE:"live", SW_ORIGIN:origin, SW_WORKER_ORIGIN:site,
  SW_SELLER_EMAIL:"notice@example.invalid", SW_MP_ACCOUNT_EMAIL:"seller@example.invalid",
  SW_PROXY_SECRET:randomUUID(), SW_MAIL_SECRET:randomUUID(), SW_SIGNING_SECRET:randomUUID(),
  SW_MP_WEBHOOK_SECRET:randomUUID(), SW_MP_APPLICATION_ID:"47201", SW_MP_COLLECTOR_ID:"57105",
  SW_MP_ACCESS_TOKEN:randomUUID(), SW_FILES:{}, SW_ORDERS:{},
  RESEND_API_KEY:randomUUID(), CONTACT_FROM_EMAIL:"sender@example.invalid",
  TIA_WORKER_ORIGIN:"https://boj-tia-qa.example.workers.dev",
  TIA_PROXY_SECRET:randomUUID(), TIA_MAIL_SECRET:randomUUID(),
  MP_ACCESS_TOKEN:randomUUID(), MP_APPLICATION_ID:"2001", MP_COLLECTOR_ID:"3001",
};
const configRequest = e => swWorker.fetch(new Request(site+"/api/solidworks?action=config",{
  headers:{origin,authorization:"Bearer "+env.SW_PROXY_SECRET,"x-boj-mode":"live"},
}),e,{});
const proxy = (overrides={}, send=()=>assert.fail("Solicitud inesperada"))=>
  configure({...env,...overrides},send,"solidworks");

test("SolidWorks exige habilitación y configuración de cobro propias incluso si TIA está configurado", async()=>{
  assert.equal((await configRequest(env)).status,503);
  const active={...env,SW_ENABLED:"true"};
  assert.equal((await configRequest(active)).status,200);
  for (const key of ["SW_MP_ACCOUNT_EMAIL","SW_MP_ACCESS_TOKEN","SW_MP_COLLECTOR_ID","SW_MP_APPLICATION_ID",
    "SW_MP_WEBHOOK_SECRET","SW_SIGNING_SECRET","SW_MAIL_SECRET","SW_FILES","SW_ORDERS"]) {
    assert.equal((await configRequest({...active,[key]:undefined})).status,503,key);
  }
  const mapped=swEnvironment(active);
  for (const key of ["MP_ACCESS_TOKEN","MP_APPLICATION_ID","MP_COLLECTOR_ID"]) {
    assert.equal(mapped[key],active["SW_"+key]);
    assert.notEqual(mapped[key],active[key]);
  }
});

test("SolidWorks bloquea el uso de credenciales y servidores de TIA y el envío de pruebas sin buzón",()=>{
  for (const sw of ["SW_PROXY_SECRET","SW_MAIL_SECRET"]) {
    for (const tia of ["TIA_PROXY_SECRET","TIA_MAIL_SECRET"]) assert.equal(proxy({[sw]:env[tia]}),null);
  }
  assert.equal(proxy({SW_MAIL_SECRET:env.SW_PROXY_SECRET}),null);
  assert.equal(proxy({SW_WORKER_ORIGIN:env.TIA_WORKER_ORIGIN}),null);
  assert.equal(proxy({SW_SELLER_EMAIL:""}),null);
  const preview={VERCEL_ENV:"preview",SW_MODE:"test",SW_ORIGIN:"https://preview.example.invalid"};
  assert.equal(proxy(preview),null);
  assert.equal(typeof proxy({...preview,SW_TEST_EMAIL:"sink@example.invalid"}),"function");
});

test("El navegador no elige vendedor, aplicación, precio ni cuenta de avisos",async()=>{
  const buyer={name:"Alumno",language:"es",level:1,email:"buyer@example.invalid"};
  const calls=[];
  const handler=proxy({},async (url,init)=>{
    calls.push([url,JSON.parse(init.body)]);
    return new Response(null,{status:400});
  });
  const post=body=>handler({method:"POST",query:new URLSearchParams({action:"checkout"}),
    headers:{origin,"content-type":"application/json"},body,ip:"127.0.0.1"});
  await post({...buyer,level:2});
  await post({...buyer,amount:1,product:"tia",collector:env.MP_COLLECTOR_ID,appId:env.MP_APPLICATION_ID,owner:buyer.email});
  assert.deepEqual(calls,[[site+"/api/solidworks?action=checkout",buyer]]);
});

test("Una orden de TIA al mismo precio no puede habilitar una descarga de SolidWorks",()=>{
  const local={id:randomUUID(),mp_order_id:"ORDSW0000000000123",amount:47995};
  const cfg={mode:"live",collector:env.SW_MP_COLLECTOR_ID,appId:env.SW_MP_APPLICATION_ID};
  const payment={id:local.mp_order_id,external_reference:local.id,user_id:cfg.collector,
    type:"online",processing_mode:"manual",live_mode:true,total_amount:"47995.00",currency:"ARS",
    country_code:"ARG",integration_data:{application_id:cfg.appId}};
  assert.equal(matchesOrder(local,payment,cfg),true);
  assert.equal(matchesOrder(local,{...payment,user_id:env.MP_COLLECTOR_ID},cfg),false);
  assert.equal(matchesOrder(local,{...payment,integration_data:{application_id:env.MP_APPLICATION_ID}},cfg),false);
});

test("SolidWorks conserva una sola entrega si un primer intento queda pendiente y el alumno paga en tres cuotas", async()=>{
  const origin="http://127.0.0.1:4189";
  const d=createDemo(origin,{},"solidworks");
  const buyer={name:"Alumno",email:"alumno@example.invalid",level:1,language:"es"};
  const post=(action,body)=>d.service({method:"POST",headers:{origin,"content-type":"application/json"},
    ip:"127.0.0.1",query:new URLSearchParams({action}),body});
  const created=await post("checkout",buyer);
  const id=created.data.url.split("/").pop();
  const order={...d.payments.get(id),status:"created",transactions:{payments:[]}};
  assert.equal(order.total_amount,"47995.00");
  await d.service(d.webhook(order));
  await post("recover",{email:buyer.email});
  assert.equal(d.outbox.size,0);
  assert.equal((await d.store.get(order.external_reference)).status,"pending");

  // In the sandbox, amount excludes card financing and paid_amount includes it.
  const payment={id:"PAY"+id,amount:"47995",paid_amount:"57445.22",
    payment_method:{installments:3},status:"processed",status_detail:"accredited"};
  const paid={...order,status:"processed",status_detail:"accredited",total_paid_amount:"57445.22",
    transactions:{payments:[payment]}};
  await d.service(d.webhook(paid));
  await d.service(d.webhook(paid));
  const messages=[...d.outbox.values()];
  assert.equal(messages.length,2);
  assert.match(messages.find(m=>m.to===d.config.owner).text,/ARS 47\.995/);
  const receipt=messages.find(m=>m.to===buyer.email);
  assert.equal(receipt.text.match(/\/api\/solidworks\?action=download/g)?.length,2);
  assert.doesNotMatch(receipt.text,/tia-portal/);
  await post("recover",{email:buyer.email});
  assert.equal(d.outbox.size,3);
  assert.equal([...d.outbox.values()].filter(m=>m.to===d.config.owner).length,1);
});
