import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { configure } from "../api/tia.js";
import { arsPerUsd, autocadLevel, autocadName, autocadUsd, prices, s7Level, s7Name, s7Usd, zeroLevel, zeroName, zeroUsd, zeroBaseArs, zeroLaunchArs, zeroOfferEnd } from "../shared/tia-prices.js";
import { createDemo } from "../scripts/demo-tia.mjs";
import { createGateway,mac,signedId,paymentState,checkoutOrder,buyerFinanced } from "../server/tia/mercadopago.js";
import { createService } from "../server/tia/service.js";
import { createMailer, ticket, studentMessage, ownerMessage } from "../server/tia/mail.js";

const origin="http://127.0.0.1:4187";
function call(action,body,params={}) {
  return {method:body?"POST":"GET",query:new URLSearchParams({action,...params}),headers:{origin,"content-type":"application/json"},body, ip:"127.0.0.1"};
}
const checkout = level => call("checkout",{level,email:"Alumno@test.invalid", name:"Alumno BOJ",amount:1,language:"es"});
async function fixture(level=1,d=createDemo(origin,{})) {
  const start=await d.service(checkout(level));
  const pref=start.data.url.split("/").pop();
  const body=d.prefs.get(pref);
  return {d,pref,body,id:body.external_reference};
}
function downloads(d) {
  return [...d.outbox.values()].filter(m=>m.html).flatMap(m=>Array.from(m.text.matchAll(/&t=([\w.-]+)/g),r=>r[1]));
}

for(const level of [1,2,3]) test("TIA · nivel "+level+" · importe congelado, firma, entrega única y revocación",async()=>{
  const {d,id,body,pref}=await fixture(level);
  assert.equal(body.items[0].unit_price,level===3?"81095.00":"47995.00");
  assert.equal(body.total_amount,body.items[0].unit_price);
  assert.equal(body.config.payment_method.max_installments,3);
  assert.deepEqual(body.config.payment_method.installments,{interest_free:{type:"none"}});
  assert.ok(body.config.online.success_url.endsWith("?pedido="+id));
  assert.equal((await d.service(call("status",null,{order:id,status:"approved"}))).data.status,"pending");
  await d.service(d.setPayment(pref,"pending"));
  assert.equal(d.outbox.size,0);
  const req=d.setPayment(pref,"approved");
  assert.equal((await d.service({...req,headers:{}})).code,401);
  assert.equal((await d.service({...req,body:{data:{id:"555"}}})).code,400);
  assert.equal(d.outbox.size,0);
  await Promise.all([d.service(req),d.service(req),d.service(req)]);
  assert.equal(d.outbox.size,2);
  const result=(await d.service(call("status",null,{order:id}))).data;
  assert.equal(result.level,level);
  assert.equal(result.status,"approved");
  assert.equal(result.delivery,"sent");
  assert.ok(!JSON.stringify(result).includes("@"));
  const tokens=downloads(d);
  assert.equal(tokens.length,2);
  for(const t of tokens) {
    const r=await d.service(call("download",null,{t}));
    assert.equal(r.code,302);
    assert.equal((await d.service(call("download",null,{t:t+"1"}))).code,410);
    assert.equal((await d.service(call("download",null,{t:t.replace(id,randomUUID())}))).code,410);
  }
  // Simulate a missing refund notification. Every download rechecks payment.
  d.setPayment(pref,"refunded");
  for (const t of tokens) assert.equal((await d.service(call("download",null,{t}))).code,410);
  assert.equal((await d.store.get(id)).status,"refunded");
  assert.equal((await d.service(call("recover",{email:"alumno@test.invalid"}))).code,200);
  assert.equal(d.outbox.size,2);
});
test("TIA · una recuperación, tres niveles y solo los de ese email",async()=>{
  const d=createDemo(origin,{});
  for(const level of [1,2,3]) {
    const {pref}=await fixture(level,d);
    await d.service(d.setPayment(pref,"approved"));
  }
  const other=await d.service(call("recover",{email:"nadie@test.invalid"}));
  assert.equal(other.data.ok,true);
  assert.equal(d.outbox.size,6);
  const recovered=await d.service(call("recover",{email:"ALUMNO@test.invalid"}));
  assert.equal(recovered.data.ok,true);
  assert.equal(d.outbox.size,7);
  assert.equal(downloads(d).length,12);
  assert.equal(new Set(downloads(d).slice(6).map(t=>t.split(".")[0])).size,3);
});
test("TIA · sin acceso por pago parcial, vendedor distinto, entorno, divisa o orden incorrecta",async()=>{
  for(const changes of [{total_amount:"1"},{user_id:88},{live_mode:true},{currency:"USD"},{country_code:"BRA"},
      {id:"ORDTST00000000000000000000000001"},{total_paid_amount:"1.00"},{transactions:{payments:[]}},
      {status_detail:"partially_refunded"},{external_reference:randomUUID()},{status:"failed"},{status:"processing"}]){
    const {d,pref}=await fixture();
    const req=d.setPayment(pref,"approved");
    Object.assign(d.payments.get(req.body.data.id),changes);
    await d.service(req);
    assert.equal(d.outbox.size,0);
  }
});
test("TIA · checkout y recuperación verifican origen, método y campos",async()=>{
  const d=createDemo(origin,{});
  for (const level of [0,4,5,6,null,"1",{},[]]) assert.equal((await d.service(checkout(level))).code,400);
  const r=checkout(1);
  r.headers.origin="https://example.org";
  assert.equal((await d.service(r)).code,403);
  assert.equal((await d.service(call("recover",{email:"a@b.test\nX-Copia: prueba"}))).code,400);
  assert.equal((await d.service(call("retry"))).code,403);
  assert.equal(d.prefs.size,0);
});
test("TIA · no enviar por payload manipulado, firma vencida o id ambiguo",()=>{
  const key="test-key";
  const ts=Math.floor(Date.now()/1000);
  const headers={"x-request-id":"req","x-signature":"ts="+ts+",v1="+mac(key,"id:ORDTST123456789123;request-id:req;ts:"+ts+";")};
  const query=new URLSearchParams("data.id=ORDTST123456789123");
  assert.equal(signedId(query,headers,key),"ORDTST123456789123");
  const lower={...headers,"x-signature":"ts="+ts+",v1="+mac(key,"id:ordtst123456789123;request-id:req;ts:"+ts+";")};
  assert.equal(signedId(query,lower,key),"ORDTST123456789123");
  assert.equal(signedId(query,{...lower,"x-request-id":"diferente"},key),null);
  assert.equal(signedId(query,headers,key,ts*1000+310000),null);
  assert.equal(signedId(query,headers,"otra"),null);
  query.append("data.id","124");
  assert.equal(signedId(query,headers,key),null);
});
test("TIA · conciliación y reintento tras caída de correo, sin duplicados",async()=>{
  const {d,pref,id}=await fixture();
  const req=d.setPayment(pref,"approved");
  let failed=false;
  const sendKeys=[];
  const gateway={read:async pid=>d.payments.get(pid),search:async()=>[req.body.data.id]};
  const svc=createService({store:d.store,gateway,config:d.config,mail:async key=>{
    sendKeys.push(key);
    if(!failed){failed=true;throw Error("Correo no disponible");}
  }});
  const run=call("retry");run.headers.authorization="Bearer "+d.config.cron;
  assert.equal((await svc(run)).code,503);
  assert.equal((await d.store.get(id)).sent_at,null);
  assert.equal((await svc(run)).code,200);
  assert.equal((await svc(req)).code,200);
  assert.equal(sendKeys[0],sendKeys[1]);
  assert.equal(sendKeys.length,3);
  assert.ok((await d.store.get(id)).notified_at);
});
test("TIA · sin un archivo privado no se crea la orden de cobro",async()=>{
  const demo=createDemo(origin,{});
  const requested=[];
  const service=createService({config:{...demo.config,mode:"test"}, store:{...demo.store,
    sign:async(level,kind)=>{requested.push([level,kind]);if(kind==="pdf") throw new Error("Falta PDF");return "descarga temporal";}
  },gateway:{start(){throw new Error("No se debe cobrar");}}});
  await assert.rejects(service(checkout(2)),/Falta PDF/);
  assert.deepEqual(requested,[[2,"zip"],[2,"pdf"]]);
});
test("TIA · aislamiento de modo demo, prueba y producción",async()=>{
  for(const mode of ["demo","live","test","off"]) assert.equal(configure({TIA_MODE:mode}),null);
  const calls=[];
  const {body}=await fixture();
  const id="ORDTST01KS5AJ6HTK2HRQ3XJ3C2JCKP9";
  const redirect="https://www.mercadopago.com.ar/checkout/v1/redirect?order_id="+id;
  const response={...body,config:{payment_method:{installments_cost:"buyer",max_installments:3}},id,status:"created",checkout_url:redirect,currency:"ARS",country_code:"ARG",user_id:"991",integration_data:{application_id:"12"}};
  const fake=async(url,opts)=>{calls.push([url,opts]);return Response.json(response);};
  const config={mode:"test",collector:"991",appId:"12",token:"test",fetchImpl:fake};
  const gateway=createGateway(config);
  assert.equal((await gateway.start(body)).url,redirect);
  assert.equal(calls[0][0],"https://api.mercadopago.com/v1/orders");
  assert.equal(calls[0][1].headers.Authorization,"Bearer test");
  assert.equal(calls[0][1].headers["X-Idempotency-Key"],body.external_reference);
  assert.equal((await gateway.read(id)).id,id);
  await assert.rejects(createGateway({...config,mode:"live"}).start(body));
  await assert.rejects(createGateway({...config,appId:"33"}).start(body));
  for(const changes of [{user_id:4},{currency:"USD"},{config:{}},{config:{payment_method:{installments_cost:"seller",max_installments:3}}},{config:{payment_method:{installments_cost:"buyer",max_installments:6}}},
     {checkout_url:redirect+"4"},{checkout_url:redirect+"&order_id=abc"},{checkout_url:"https://example.org"}]) {
    await assert.rejects(createGateway({...config,fetchImpl:async()=>Response.json({...response,...changes})}).start(body));
  }
  const send = createMailer({mode:"test",testEmail:"qa@test.invalid",from:"from@test.invalid",resend:"mock",fetchImpl:fake});
  await send("unique",{to:"alumno@test.invalid",subject:"Acceso"});
  const [url,request]=calls.at(-1);
  assert.equal(url,"https://api.resend.com/emails");
  assert.equal(request.headers["Idempotency-Key"],"unique");
  assert.equal(JSON.parse(request.body).to,"qa@test.invalid");
});

test("TIA · pagos combinados, interés del alumno, duplicados y devoluciones",()=>{
  const a={id:"PAY1",status:"processed",status_detail:"accredited",amount:"29000.00"};
  const b={...a,id:"PAY2",amount:"18995.00"};
  const order={status:"processed",status_detail:"accredited",total_amount:"47995.00",total_paid_amount:"50400",transactions:{payments:[a,b]}};
  assert.equal(paymentState(order),"approved");
  for (const payments of [[a],[a,{...b,id:a.id}],[a,{...b,status:"created"}],[a,{...b,amount:"18994.99"}]]) {
    assert.equal(paymentState({...order,transactions:{payments}}),"pending");
  }
  assert.equal(paymentState({...order,transactions:{payments:[a,b],refunds:[{status:"processed"}]}}),"refunded");
  assert.equal(paymentState({...order,transactions:{payments:[a,{...b,status:"charged_back"}]}}),"charged_back");
});

test("TIA · el webhook confirma tras persistir, antes de que responda el correo", async()=>{
  const {d,pref,id}=await fixture();
  const pending=[];
  let resume;
  const gate=new Promise(resolve=>{resume=resolve;});
  const service=createService({config:d.config,store:d.store,gateway:{read:async id=>d.payments.get(id)},
      mail:async()=>gate,defer:task=>pending.push(task)});
  assert.equal((await service(d.setPayment(pref,"approved"))).code,200);
  assert.equal((await d.store.get(id)).status,"approved");
  assert.equal((await d.store.get(id)).sent_at,null);
  assert.equal(pending.length,1);
  resume();
  await Promise.all(pending);
  assert.ok((await d.store.get(id)).notified_at);
});

test("TIA · el regreso no autoriza un pago. La conciliación consulta al proveedor",async()=>{
  const {d,pref,id}=await fixture();
  const pending=[];
  let count=0;
  const service=createService({config:{...d.config,mode:"test"},store:d.store,
    gateway:{read:async id=>d.payments.get(id)},mail:async()=>{count++;},defer:p=>pending.push(p)});
  d.setPayment(pref,"approved");
  const status=()=>service(call("status",null,{order:id,status:"approved"}));
  assert.equal((await status()).data.status,"pending");
  await Promise.all(pending);
  assert.equal((await status()).data.status,"approved");
  assert.equal(count,2);
});

test("TIA · en pruebas, el proveedor recibe únicamente el correo de prueba",async()=>{
  const row={id:randomUUID(),level:3,amount:81095,email:"alumno@example.net"};
  const body=checkoutOrder(row,"es","https://qa.example.net","test");
  assert.equal(body.payer.email,"test_boj_pago@testuser.com");
  assert.equal(JSON.stringify(body).includes(row.email),false);
  assert.equal(checkoutOrder(row,"es","https://www.bojautomatizacion.com","live").payer.email,row.email);
  const d=createDemo(origin,{});
  const input=checkout(2);
  input.body.email="a".repeat(120)+"@example.net";
  assert.equal((await d.service(input)).code,400);
  assert.equal(d.prefs.size,0);
});
test("TIA · si faltan datos de financiación, el GET confirma las condiciones antes de redirigir",async()=>{
  const {body}=await fixture();
  const id="ORDTST01KS5AJ6HTK2HRQ3XJ3C2JCKP9";
  const order={...body,id,status:"created",currency:"ARS",country_code:"ARG",user_id:"111",integration_data:{application_id:"44"}};
  const redirect="https://www.mercadopago.com.ar/checkout/v1/redirect?order_id="+id;
  const read={...order,config:{payment_method:{installments_cost:"buyer",max_installments:3}}};
  let gets=0;
  const api=createGateway({mode:"test",collector:"111",appId:"44",token:"fixture",fetchImpl:async (url,opts)=>{
    if (opts.method==="POST") return Response.json({...order,checkout_url:redirect});
    gets++;
    assert.ok(url.endsWith("/"+id));
    return Response.json(read);
  }});
  assert.equal((await api.start(body)).url,redirect);
  assert.equal(gets,1);
  read.config.payment_method.installments_cost="seller";
  await assert.rejects(api.start(body));
  read.config.payment_method.installments_cost="buyer";
  read.config.payment_method.installments={interest_free:{type:"range"}};
  await assert.rejects(api.start(body));
  delete read.config;
  await assert.rejects(api.start(body));
});

test("TIA · contrato de Orders Argentina sin campo installments_cost",()=>{
  const plan={max_installments:3,installments:{interest_free:{type:"none"}}};
  assert.ok(buyerFinanced(plan));
  assert.equal(buyerFinanced({...plan,installments_cost:"seller"}),false);
  assert.equal(buyerFinanced({...plan,installments_cost:"other"}),false);
  assert.equal(buyerFinanced({...plan,installments:{interest_free:{type:"none",values:[3]}}}),false);
  assert.equal(buyerFinanced({...plan,installments:{}}),false);
  assert.equal(buyerFinanced({...plan,max_installments:4}),false);
  assert.equal(buyerFinanced({max_installments:3}),false);
});

test("TIA · recuperar detecta una devolución sin aviso y usa la compra anterior del mismo nivel", async()=>{
  const d=createDemo(origin,{});
  const previous=await fixture(1,d);
  const newest=await fixture(1,d);
  const other=await fixture(3,d);
  for(const item of [previous,newest,other]) await d.service(d.setPayment(item.pref,"approved"));
  d.setPayment(newest.pref,"refunded");
  const messages=[];
  const reads=[];
  const service=createService({config:d.config,store:{...d.store,
    // D1 returns the newest approved order for each level only.
    byEmail:async email=>(await d.store.byEmail(email)).filter((o,i,all)=>i===all.findIndex(row=>row.level===o.level)),
  },gateway:{read:async id=>{reads.push(id);return d.payments.get(id);}},
    mail:async(key,msg)=>messages.push({key,msg})});
  const result=await service(call("recover",{email:"ALUMNO@test.invalid"}));
  assert.equal(result.code,200);
  assert.equal(messages.length,1);
  assert.ok(messages[0].msg.text.includes(previous.id));
  assert.ok(messages[0].msg.text.includes(other.id));
  assert.ok(!messages[0].msg.text.includes(newest.id));
  assert.equal((await d.store.get(newest.id)).status,"refunded");
  assert.equal(reads.length,3);
});

test("TIA · un enlace vencido no llega al proveedor y la recuperación crea dos enlaces vigentes", async()=>{
  const {d,pref,id}=await fixture();
  await d.service(d.setPayment(pref,"approved"));
  const row=await d.store.get(id);
  const stale=ticket(row,"zip",Date.now()-1000,d.config);
  const offline=createService({config:d.config,store:d.store,gateway:{read(){assert.fail("enlace vencido");}}});
  assert.equal((await offline(call("download",null,{t:stale}))).code,410);
  assert.equal((await d.service(call("recover",{email:row.email}))).code,200);
  const refreshed=downloads(d).slice(2);
  assert.equal(refreshed.length,2);
  for(const t of refreshed) assert.equal((await d.service(call("download",null,{t}))).code,302);
});

test("TIA · una respuesta transitoria incompleta bloquea el acceso sin perder la aprobación anterior", async()=>{
  const {d,pref,id}=await fixture();
  await d.service(d.setPayment(pref,"approved"));
  const [t]=downloads(d);
  const approved=d.payments.get(pref);
  d.payments.set(pref,{...approved,transactions:{}});
  assert.equal((await d.service(call("download",null,{t}))).code,410);
  assert.equal((await d.store.get(id)).status,"approved");
  d.payments.set(pref,approved);
  assert.equal((await d.service(call("download",null,{t}))).code,302);
  assert.equal(d.outbox.size,2);
});

test("TIA · una devolución concurrente impide la descarga aunque la lectura antigua llegue tarde", async()=>{
  const {d,pref,id}=await fixture();
  await d.service(d.setPayment(pref,"approved"));
  const [t]=downloads(d);
  const older=d.payments.get(pref);
  const service=createService({config:d.config,store:d.store,gateway:{read:async()=>{
    await d.service(d.setPayment(pref,"charged_back"));
    return older;
  }}});
  assert.equal((await service(call("download",null,{t}))).code,410);
  assert.equal((await d.store.get(id)).status,"charged_back");
  await d.service(d.setPayment(pref,"approved"));
  assert.equal((await d.store.get(id)).status,"charged_back");
  assert.equal(d.outbox.size,2);
});

test("TIA · una falla del aviso interno no reenvía el correo del alumno", async()=>{
  const {d,pref,id}=await fixture();
  const attempts=[];
  const service=createService({config:d.config,store:d.store,gateway:{read:async id=>d.payments.get(id)},
    mail:async(key,msg)=>{
      attempts.push({key,msg});
      if(attempts.length===2) throw Error("aviso interrumpido");
    }});
  const req=d.setPayment(pref,"approved");
  await assert.rejects(service(req),/interrumpido/);
  assert.ok((await d.store.get(id)).sent_at);
  assert.equal((await d.store.get(id)).notified_at,null);
  await service(req);
  assert.equal(attempts.length,3);
  assert.deepEqual(attempts[1],attempts[2]);
  assert.ok((await d.store.get(id)).notified_at);
});

test("TIA · un correo atrasado más de una semana renueva el plazo de descarga", async()=>{
  const {d,pref,id}=await fixture();
  const old=new Date(Date.now()-8*86400000).toISOString();
  const current=await d.store.get(id);
  await d.store.update(id,current.version,{paid_at:old});
  await d.service(d.setPayment(pref,"approved"));
  assert.equal(downloads(d).length,2);
  for(const t of downloads(d)) {
    assert.ok(Number(t.split(".")[2])>Date.now());
    assert.equal((await d.service(call("download",null,{t}))).code,302);
  }
});

test("TIA · los datos de entrega permiten al relay reconstruir cada correo sin confiar en el HTML", async()=>{
  const d=createDemo(origin,{});
  const messages=[];
  const service=createService({config:d.config,store:d.store,gateway:{read:async id=>d.payments.get(id)},
    mail:async(key,message,{orders,time})=>{
      assert.ok(orders.every(o=>o.status==="approved" && o.payment_id && o.email==="alumno@test.invalid"));
      if(key.includes("-notified_at-")) {
        assert.equal(time,0);
        assert.equal(orders.length,1);
        assert.deepEqual(message,ownerMessage(orders[0],d.config));
      } else {
        assert.ok(Number.isSafeInteger(time) && time>0);
        assert.deepEqual(message,studentMessage(orders,d.config,time));
      }
      messages.push({key,orders,time});
    }});
  for(const level of [1,2,3]) {
    const {pref}=await fixture(level,d);
    await service(d.setPayment(pref,"approved"));
  }
  assert.equal(messages.length,6);
  await service(call("recover",{email:"alumno@test.invalid"}));
  assert.equal(messages.length,7);
  assert.ok(messages[6].key.startsWith("tia-recover-"));
  assert.deepEqual(messages[6].orders.map(o=>o.level),[1,2,3]);
});

test("AutoCAD · solo BOJ ofrece el taller completo a USD 29 con retorno a su página", async () => {
  assert.equal(autocadLevel, 6);
  assert.equal(autocadUsd, 29);
  assert.equal(prices[autocadLevel], autocadUsd * arsPerUsd);
  const files = { [autocadLevel]: { zip:"practicas.zip", pdf:"manual.pdf" } };
  for (const d of [createDemo(origin,{}), createDemo(origin,{6:{zip:"practicas.zip"}}),
    createDemo(origin,{6:{pdf:"manual.pdf"}}), createDemo(origin,files,"solidworks")]) {
    assert.equal((await d.service(call("config"))).data.autocad, undefined);
    assert.equal((await d.service(checkout(autocadLevel))).code, 400);
    assert.equal(d.prefs.size, 0);
  }
  const demo = createDemo(origin, files);
  assert.deepEqual((await demo.service(call("config"))).data,{mode:"demo",autocad:true});
  for (const [language,path] of [["es","/cursos/"],["en","/en/courses/"],["pt","/pt/cursos/"]]) {
    const request = checkout(autocadLevel);
    request.body.language = language;
    const result = await demo.service(request);
    const payment = demo.prefs.get(result.data.url.split("/").pop());
    assert.equal(payment.total_amount,"47995.00");
    assert.deepEqual(payment.items,[{title:"BOJ · "+autocadName,quantity:1,unit_price:payment.total_amount}]);
    assert.match(payment.description,/30 lecciones.*manual PDF.*DWG/);
    for (const key of ["success_url","pending_url","failure_url"]) {
      assert.equal(payment.config.online[key],origin+path+"autocad?pedido="+payment.external_reference+"#ac-compra");
    }
  }
});

test("Nivel 0 · lanzamiento de BOJ, retorno a la ficha y activación independiente", async t => {
  t.mock.timers.enable({apis:["Date"],now:zeroOfferEnd-1});
  assert.equal(zeroLevel,7);
  assert.equal(zeroUsd,29);
  assert.equal(zeroBaseArs,50995);
  assert.equal(zeroLaunchArs,40796);
  assert.equal(prices[zeroLevel],40796);
  const files = { [zeroLevel]:{zip:"curso.zip"} };
  for (const demo of [createDemo(origin,{}),createDemo(origin,{7:{pdf:"invalido.pdf"}}),createDemo(origin,files,"solidworks")]) {
    assert.equal((await demo.service(call("config"))).data.zero,undefined);
    assert.equal((await demo.service(checkout(zeroLevel))).code,400);
    assert.equal(demo.prefs.size,0);
  }
  const demo = createDemo(origin,files);
  assert.deepEqual((await demo.service(call("config"))).data,{mode:"demo",zero:true});
  for (const level of [0,4,5,6,"7",8,null]) assert.equal((await demo.service(checkout(level))).code,400);
  for (const language of ["es","en","pt"]) {
    const request = checkout(zeroLevel);
    request.body.language = language;
    const response = await demo.service(request);
    const payment = demo.prefs.get(response.data.url.split("/").pop());
    assert.equal(payment.total_amount,"40796.00");
    assert.deepEqual(payment.items,[{title:"BOJ · "+zeroName,quantity:1,unit_price:"40796.00"}]);
    assert.match(payment.description,/59 lecciones.*certificado/);
    assert.doesNotMatch(payment.description,/PDF|Nivel 7/);
    for (const key of ["success_url","pending_url","failure_url"]) {
      assert.equal(payment.config.online[key],origin+"/cursos/automatizacion-desde-cero?pedido="+payment.external_reference+"#precio");
    }
  }
});

test("Nivel 0 · Argentina cambia a medianoche, mantiene pedidos anteriores y exige confirmar el nuevo importe", async t => {
  const end = Date.parse("2027-01-18T00:00:00-03:00");
  assert.equal(zeroOfferEnd,end);
  t.mock.timers.enable({apis:["Date"],now:end-1});
  const demo = createDemo(origin,{7:{zip:"curso.zip"}});
  const service = createService({
    store:demo.store, config:{...demo.config,mode:"live"},
    gateway:{start:async()=>assert.fail("Un formulario desactualizado no debe abrir ningún pago")},
  });
  assert.deepEqual((await service(call("config"))).data,{mode:"live",zero:true,zeroNow:end-1,zeroArs:40796});
  const {pref,id}=await fixture(zeroLevel,demo);
  assert.equal((await demo.store.get(id)).created_at,"2027-01-18T02:59:59.999Z");
  t.mock.timers.tick(1);
  assert.equal(prices[zeroLevel],50995);
  assert.deepEqual((await service(call("config"))).data,{mode:"live",zero:true,zeroNow:end,zeroArs:50995});
  for (const expectedAmount of [undefined,40796,1,null,"50995"]) {
    const req = checkout(zeroLevel);
    if (expectedAmount !== undefined) req.body.expectedAmount=expectedAmount;
    assert.deepEqual(await service(req),{code:409,data:{error:"price_changed"}});
  }
  await demo.service(demo.setPayment(pref,"approved"));
  const old = await demo.store.get(id);
  assert.equal(old.amount,40796);
  assert.equal(old.status,"approved");
  assert.ok(old.sent_at);
  const current = checkout(zeroLevel);
  current.body.expectedAmount=50995;
  const response=await demo.service(current);
  const payment=demo.prefs.get(response.data.url.split("/").pop());
  assert.equal(payment.total_amount,"50995.00");
  assert.equal(payment.items[0].unit_price,"50995.00");
  assert.equal((await demo.store.get(payment.external_reference)).amount,50995);
  assert.equal(demo.prefs.size,2);
});

test("S7 · la oferta se habilita por separado y usa 49 USD al tipo de cambio del sitio",async()=>{
  assert.equal(s7Level,5);
  assert.equal(s7Usd,49);
  assert.equal(prices[s7Level],49*arsPerUsd);
  const files = { [s7Level]: { zip:"curso.zip" } };
  for (const demo of [createDemo(origin,{}), createDemo(origin,{4:{}}), createDemo(origin,files,"solidworks")]) {
    assert.equal((await demo.service(call("config"))).data.s7,undefined);
    assert.equal((await demo.service(checkout(s7Level))).code,400);
    assert.equal(demo.prefs.size,0);
  }
  const demo=createDemo(origin,files);
  assert.deepEqual((await demo.service(call("config"))).data,{mode:"demo",s7:true});
  for (const level of [4,6,"5",null]) assert.equal((await demo.service(checkout(level))).code,400);
  for (const [language,path] of [["es","/cursos/"],["en","/en/courses/"],["pt","/pt/cursos/"]]) {
    const request=checkout(s7Level);
    request.body.language=language;
    const response=await demo.service(request);
    const payment=demo.prefs.get(response.data.url.split("/").pop());
    const id=payment.external_reference;
    assert.equal(payment.total_amount,(49*arsPerUsd).toFixed(2));
    assert.equal((await demo.store.get(id)).amount,prices[s7Level]);
    assert.deepEqual(payment.items,[{title:"BOJ · "+s7Name,quantity:1,unit_price:payment.total_amount}]);
    assert.match(payment.description,/STEP 7 Classic.*26 lecciones/);
    assert.doesNotMatch(payment.description,/PRO|TIA Portal/);
    for (const key of ["success_url","pending_url","failure_url"]) {
      assert.equal(payment.config.online[key],origin+path+"s7-300-400?pedido="+id);
    }
  }
});

test("S7 · el cobro confirmado habilita solo el ZIP y el reembolso revoca el acceso",async()=>{
  const demo=createDemo(origin,{[s7Level]:{zip:"curso.zip"}});
  const { d,pref,id }=await fixture(s7Level,demo);
  const partial=d.setPayment(pref,"approved");
  d.payments.get(pref).total_paid_amount="1.00";
  await d.service(partial);
  assert.equal(d.outbox.size,0);
  const approved=d.setPayment(pref,"approved");
  await Promise.all([d.service(approved),d.service(approved)]);
  assert.equal(d.outbox.size,2);
  const row=await d.store.get(id);
  assert.equal(row.status,"approved");
  assert.throws(()=>ticket(row,"pdf",Date.now()+60000,d.config),/Material inválido/);
  assert.throws(()=>ticket(row,"zip",Date.now()+60000,{...d.config,product:"solidworks"}));
  const tokens=downloads(d);
  assert.equal(tokens.length,1);
  const [t]=tokens;
  assert.match(t,/\.zip\./);
  assert.equal((await d.service(call("download",null,{t:t.replace(".zip.",".pdf.")}))).code,410);
  assert.equal((await d.service(call("download",null,{t}))).code,302);
  // Al pausar nuevas ventas, el acceso ya pagado debe seguir vigente.
  d.config.s7=false;
  assert.equal((await d.service(checkout(s7Level))).code,400);
  assert.equal((await d.service(call("recover",{email:row.email}))).code,200);
  assert.equal(downloads(d).length,2);
  const renewed=downloads(d)[1];
  assert.equal((await d.service(call("download",null,{t:renewed}))).code,302);
  d.setPayment(pref,"refunded");
  for (const token of [t,renewed]) assert.equal((await d.service(call("download",null,{t:token}))).code,410);
  assert.equal((await d.store.get(id)).status,"refunded");
});
