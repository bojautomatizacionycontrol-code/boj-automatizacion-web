import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { before, after, mock, test } from "node:test";
import { makeHandler as solidworksMail } from "../api/solidworks-delivery.js";
import { makeHandler as tiaMail } from "../api/tia-delivery.js";
import { download, ownerMessage, studentMessage, ticket } from "../server/tia/mail.js";
import { createRelayMailer } from "../server/tia/relay.js";
import { mac } from "../server/tia/mercadopago.js";

before(() => mock.method(globalThis, "fetch", () => assert.fail("Las pruebas de correo no pueden salir a la red")));
after(() => mock.restoreAll());

const secret = () => randomBytes(32).toString("hex");
const learner = "alumno@example.invalid";
const seller = "vendedora@example.invalid";
const testAddress = "prueba-sw@example.invalid";
const originalOwner = "tia@example.invalid";
const week = 7*86400000;

function fixture({mode="live", overrides={}, destination=solidworksMail, change, provider}={}) {
  const env = {
    VERCEL_ENV:mode==="live"?"production":"preview",
    CONTACT_FROM_EMAIL:"BOJ <cursos@example.invalid>", RESEND_API_KEY:secret(),
    SW_MODE:mode, SW_MAIL_SECRET:secret(), SW_SELLER_EMAIL:seller, SW_TEST_EMAIL:testAddress,
    SW_WORKER_ORIGIN:"https://sw.boj.workers.dev",
    TIA_MODE:mode, TIA_MAIL_SECRET:secret(), CONTACT_TO_EMAIL:originalOwner,
    TIA_TEST_EMAIL:"prueba-tia@example.invalid", TIA_WORKER_ORIGIN:"https://tia.boj.workers.dev",
  };
  const config = {product:"solidworks", mode, origin:"https://www.bojautomatizacion.com",
    secret:secret(), owner:"unused@example.invalid", downloadOrigin:env.SW_WORKER_ORIGIN};
  const order = {id:randomUUID(), name:"Ana Pérez", level:1, email:learner,
    status:"approved", payment_id:"PAY12345678", amount:47995};
  const deliveries = [], requests = [];
  const handler = destination({...env,...overrides},async (url,init)=>{
    assert.equal(url,"https://api.resend.com/emails");
    assert.equal(init.redirect,"manual");
    const outgoing = JSON.parse(init.body);
    deliveries.push({body:outgoing,key:init.headers["Idempotency-Key"]});
    return provider ? provider(deliveries.length) : Response.json({id:randomUUID()});
  });
  async function sendRequest(req) {
    const response = {setHeader(){},end(payload){this.body=payload;}};
    await handler(req,response);
    requests.push({code:response.statusCode,body:response.body});
    return new Response(response.body,{status:response.statusCode});
  }
  const relay = createRelayMailer({config, secret:env.SW_MAIL_SECRET, fetchImpl:async (url,init)=>{
    assert.equal(url,config.origin+"/api/solidworks-delivery");
    assert.equal(init.redirect,"manual");
    const req = {method:init.method, headers:init.headers, body:JSON.parse(init.body)};
    change?.(req,env);
    return sendRequest(req);
  }});
  const now = Date.now();
  function run(kind="purchase") {
    const time = kind==="owner" ? 0 : now;
    const prefix = "solidworks-"+mode+"-"+order.id+"-";
    const key = kind==="recover"
      ? "solidworks-recover-"+mac(config.secret,order.id+":"+time)
      : prefix+(kind==="owner"?"notified_at-0":"sent_at-0");
    const message = kind==="owner" ? ownerMessage(order,config) : studentMessage([order],config,time);
    // The provider renders the structured payload, not arbitrary mail passed by the caller.
    return relay(key,{...message,to:originalOwner,html:"texto ajeno"},{orders:[order],time});
  }
  return {order,config,env,now,run,requests,deliveries,sendRequest};
}

test("SolidWorks · compra y recuperación envían al alumno solo el ZIP con el taller y las prácticas y el manual", async ()=>{
  const f=fixture();
  await f.run();
  await f.run("recover");
  assert.equal(f.deliveries.length,2);
  const [purchase,recovery]=f.deliveries;
  assert.equal(purchase.body.subject,"Tu curso de SolidWorks · Nivel 1");
  assert.equal(recovery.body.subject,"Recuperación de acceso · SolidWorks");
  for (const {body,key} of f.deliveries) {
    assert.equal(body.to,learner);
    assert.equal(body.from,f.env.CONTACT_FROM_EMAIL);
    assert.match(key,/^solidworks-/);
    assert.match(body.html,/manual de 222 páginas/);
    assert.match(body.html,/Taller SolidWorks - Nivel 1\.html/);
    assert.match(body.html,/Ejercicios_NivelPrincipiante/);
    assert.match(body.html,/guías y los solucionarios/);
    assert.match(body.html,/Descargar taller y prácticas · ZIP/);
    assert.match(body.html,/Descargar manual · PDF/);
    assert.match(body.text,/Taller y prácticas \(ZIP\)/);
    assert.match(body.text,/Manual \(PDF\)/);
    assert.doesNotMatch(JSON.stringify(body),/TIA Portal|archivo HTML|texto ajeno|unused@example|tia@example/);
    const expected = ["zip","pdf"].map(kind => f.config.downloadOrigin+"/api/solidworks?action=download&token="+
      ticket(f.order,kind,f.now+week,f.config));
    assert.deepEqual(body.text.match(/https:\/\/\S+/g), expected);
    assert.deepEqual([...body.html.matchAll(/href="(https:\/\/[^"]+)"/g)].map(m=>m[1].replaceAll("&amp;","&")), expected);
    for (const k of [f.config.secret,f.env.SW_MAIL_SECRET,f.env.RESEND_API_KEY]) assert.ok(!JSON.stringify(body).includes(k));
  }
  assert.ok(f.requests.every(r=>r.code===200 && r.body==='{"ok":true}'));
});

test("SolidWorks · solo el correo del vendedor configurado recibe el aviso de venta", async ()=>{
  const f=fixture();
  await f.run("owner");
  const [{body}]=f.deliveries;
  assert.equal(body.to,seller);
  assert.equal(body.subject,"Venta confirmada · SolidWorks · Nivel 1");
  assert.ok(body.text.includes(f.order.payment_id));
  assert.ok(body.text.includes(f.order.id));
  assert.doesNotMatch(body.text,/token=|https:\/\//);
  assert.ok(!body.cc && !body.bcc);
});

test("SolidWorks · en pruebas toda la correspondencia va al único buzón de prueba de la vendedora", async ()=>{
  const f=fixture({mode:"test"});
  for (const kind of ["purchase","owner","recover"]) await f.run(kind);
  assert.equal(f.deliveries.length,3);
  for (const {body} of f.deliveries) {
    assert.equal(body.to,testAddress);
    assert.match(body.subject,/^\[PRUEBA\] /);
  }
});

test("SolidWorks · si faltan los datos de la vendedora no se usan los de TIA", async ()=>{
  for (const overrides of [
    {SW_SELLER_EMAIL:""}, {SW_SELLER_EMAIL:"a@example.invalid,b@example.invalid"},
    {SW_WORKER_ORIGIN:""}, {SW_WORKER_ORIGIN:"https://tia.boj.workers.dev"},
    {SW_MAIL_SECRET:""}, {SW_MODE:undefined}, {SW_TEST_EMAIL:""}, {VERCEL_ENV:"production"},
    {SW_WORKER_ORIGIN:"https://sw.boj.workers.dev.example.invalid"},
  ]) {
    const f=fixture({mode:"test",overrides});
    await assert.rejects(f.run("owner"));
    assert.equal(f.requests[0].code,404);
    assert.equal(f.deliveries.length,0);
  }
});

test("SolidWorks · rechaza firmas de TIA, cambios en tránsito y cuerpos dirigidos al otro producto", async ()=>{
  const signAsTia = (req,env) => {
    req.headers["x-boj-signature"]=mac(env.TIA_MAIL_SECRET,req.headers["x-boj-time"]+"."+req.body.payload);
  };
  for (const options of [
    {change:signAsTia}, {destination:tiaMail}, {destination:tiaMail,change:signAsTia},
    {change:req=>{ req.body.payload+=" "; }}, {change:req=>{req.headers["x-boj-time"]="1700000000000";}},
  ]) {
    const f=fixture(options);
    await assert.rejects(f.run());
    assert.ok([400,401].includes(f.requests[0].code));
    assert.equal(f.deliveries.length,0);
  }
});

test("SolidWorks · incluso con firma válida rechaza otros niveles, cursos y enlaces", async ()=>{
  for (const mutate of [
    o=>{o.product="tia";}, o=>{delete o.product;}, o=>{o.items[0].level=2;},
    o=>{o.items.push(o.items[0]);}, o=>{o.key=o.key.replace("solidworks-","tia-");},
    o=>{o.downloadOrigin="https://tia.boj.workers.dev";}, o=>{o.items[0].zip=o.items[0].pdf;},
    o=>{o.mode="test";}, o=>{o.email=learner+"\r\nCc: otro@example.invalid";},
  ]) {
    const f=fixture({change(req,env){
      const obj=JSON.parse(req.body.payload);
      mutate(obj);
      req.body.payload=JSON.stringify(obj);
      req.headers["x-boj-signature"]=mac(env.SW_MAIL_SECRET,req.headers["x-boj-time"]+"."+req.body.payload);
    }});
    await assert.rejects(f.run("recover"));
    assert.equal(f.requests[0].code,400);
    assert.equal(f.deliveries.length,0);
  }
});

test("SolidWorks · la firma del enlace impide mezclar ventas con TIA y mantiene enlaces anteriores",async ()=>{
  const {config,order,now}=fixture();
  const tia={...config,product:undefined};
  const before=ticket(order,"zip",now+week,tia);
  const legacy=mac(tia.secret,[tia.mode,order.id,order.payment_id,order.level,"zip",now+week].join("."));
  assert.ok(before.endsWith("."+legacy));
  const sw=ticket(order,"zip",now+week,config);
  const store={get:async()=>order,sign:async(level,kind)=>[level,kind]};
  const paid=async()=>true;
  assert.equal(await download(before,store,config,now,paid),null);
  assert.equal(await download(sw,store,tia,now,paid),null);
  assert.equal(await download(sw,store,config,now+week+1,paid),null);
  assert.deepEqual(await download(sw,store,config,now,paid),[1,"zip"]);
  assert.deepEqual(await download(before,store,tia,now,paid),[1,"zip"]);
  assert.throws(()=>ticket({...order,level:2},"pdf",now+week,config));
  assert.throws(()=>ticket(order,"pdf",now+week,{...config,product:"ajeno"}));
  const demo=studentMessage([order],{...config,downloadOrigin:undefined},now);
  assert.ok(demo.text.includes("/api/solidworks?action=download&t="));
});

test("SolidWorks · al reintentar un aviso se conservan key, importe, vendedor y pedido",async ()=>{
  const f=fixture({provider:n=>n===1?new Response("error privado",{status:503}):Response.json({id:randomUUID()})});
  await assert.rejects(f.run("owner"),/Correo pendiente/);
  assert.deepEqual(f.requests[0],{code:502,body:'{"ok":false}'});
  await f.run("owner");
  assert.equal(f.deliveries.length,2);
  assert.deepEqual(f.deliveries[0],f.deliveries[1]);
});

test("SolidWorks · el formato de TIA ya publicado sigue disponible únicamente en su ruta",async ()=>{
  for(const [destination,expected] of [[tiaMail,200],[solidworksMail,401]]) {
    const f = fixture({destination});
    const timestamp = String(Date.now());
    const payload = JSON.stringify({
      mode:"live", downloadOrigin:f.env.TIA_WORKER_ORIGIN, key:"tia-live-"+f.order.id+"-notified_at-0",
      email:f.order.email, time:0,
      items:[{id:f.order.id,level:f.order.level,payment_id:f.order.payment_id,amount:f.order.amount}],
    });
    const headers = {
      "content-type":"application/json", "x-boj-time":timestamp,
      "x-boj-signature":mac(f.env.TIA_MAIL_SECRET,timestamp+"."+payload),
    };
    const response=await f.sendRequest({method:"POST",headers,body:{payload}});
    assert.equal(response.status,expected);
    if (expected===200) {
      const [{body}]=f.deliveries;
      assert.equal(body.to,originalOwner);
      assert.equal(body.subject,"Venta confirmada · TIA Portal · Nivel 1");
    } else {
      assert.equal(f.deliveries.length,0);
    }
  }
});
