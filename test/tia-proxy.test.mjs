import { checkoutDestination } from "../src/routes/course-tia-checkout.js";
import assert from "node:assert/strict";
import test from "node:test";
import { configure } from "../api/tia.js";
import { httpAdapter } from "../server/tia/service.js";
import { zeroLevel, zeroOfferEnd } from "../shared/tia-prices.js";

const env = {
  TIA_MODE: "test", VERCEL_ENV: "preview", TIA_ORIGIN: "https://preview.example.org",
  TIA_WORKER_ORIGIN: "https://boj-qa.test.workers.dev", TIA_PROXY_SECRET: "x".repeat(32),
};
const production = {
  ...env, TIA_MODE: "live", VERCEL_ENV: "production",
  TIA_ORIGIN: "https://www.bojautomatizacion.com", TIA_WORKER_ORIGIN: "https://descargas.bojautomatizacion.com",
};
const id = "ff242db6-7685-4668-b8b0-91b08fa7e5fb";
const destination = "https://www.mercadopago.com.ar/checkout/v1/redirect?order_id=ORDTST01KS5AJ6HTK2HRQ3XJ3C2JCKP9";
const buyer = { level: 2, language: "es", name: "Alumno de prueba", email: "alumno@example.invalid" };
const get = action => ({ method: "GET", query: new URLSearchParams("action=" + action), ip: "192.0.2.25", headers: {} });
const post = (action, origin = env.TIA_ORIGIN) => ({
  ...get(action), method: "POST", headers: { origin, "content-type": "application/json; charset=utf-8" }, body: buyer,
});

test("TIA · la pasarela exige HTTPS, origen fijo del Worker, credencial y modo de despliegue coherente", () => {
  const offline = async () => { throw new Error("Sin conexión"); };
  for (const current of [env, production]) assert.equal(typeof configure(current, offline), "function");
  for (const current of [
    {}, { ...env, TIA_MODE: "demo" }, { ...env, TIA_MODE: "off" }, { ...env, TIA_MODE: "live" },
    { ...env, VERCEL_ENV: "production" }, { ...production, VERCEL_ENV: "preview" },
    { ...env, TIA_ORIGIN: production.TIA_ORIGIN }, { ...production, TIA_ORIGIN: env.TIA_ORIGIN },
    { ...env, TIA_PROXY_SECRET: "s".repeat(31) }, { ...env, TIA_PROXY_SECRET: " ".repeat(32) },
    { ...env, TIA_PROXY_SECRET: env.TIA_PROXY_SECRET + "\r\n" }, { ...env, TIA_PROXY_SECRET: undefined },
  ]) assert.equal(configure(current, offline), null);
  for (const key of ["TIA_ORIGIN", "TIA_WORKER_ORIGIN"]) {
    for (const value of [
      undefined, "http://qa.test.workers.dev", "https://test@qa.test.workers.dev", "https://qa.test.workers.dev/",
      "https://qa.test.workers.dev/api", "https://qa.test.workers.dev?a=b", "https://qa.test.workers.dev#x",
      "https://qa.test.workers.dev:8080", "https://falso..workers.dev", "https://127.0.0.1",
    ]) assert.equal(configure({ ...env, [key]: value }, offline), null);
  }
  for (const value of ["https://workers.dev", "https://badworkers.dev", "https://qa.workers.dev.example.org",
    "https://descargas.bojautomatizacion.com.example.org", "https://www.bojautomatizacion.com"]) {
    assert.equal(configure({ ...env, TIA_WORKER_ORIGIN: value }, offline), null);
  }
});

test("TIA · solo cuatro consultas JSON autenticadas llegan al Worker y solo se devuelven campos públicos", async () => {
  const calls = [];
  const status = { level: 2, status: "approved", delivery: "sent" };
  const answers = [{ mode: "test" }, status, { url: destination }, { ok: true }];
  const proxy = configure(env, async (url, options) => {
    const answer = answers[calls.length];
    calls.push([url, options]);
    return Response.json({ ...answer, email: buyer.email, inbox: "privado", token: "privado" });
  });
  const actions = ["config", "status&order=" + id, "checkout", "recover"];
  for (const [i, action] of actions.entries()) {
    const request = i < 2 ? get(action) : post(action);
    Object.assign(request.headers, { cookie: "sesion", authorization: "Bearer cliente", "x-boj-mode": "live",
      "x-boj-ip": "192.0.2.29", "x-forwarded-for": "192.0.2.28" });
    if (request.body) request.body = { ...buyer, amount: 1, status: "approved" };
    assert.deepEqual(await proxy(request), { code: 200, data: answers[i] });
    const [url, opts] = calls[i];
    assert.equal(url, env.TIA_WORKER_ORIGIN + "/api/tia?action=" + action);
    assert.deepEqual(opts.headers, {
      authorization: "Bearer " + env.TIA_PROXY_SECRET, origin: env.TIA_ORIGIN, "content-type": "application/json",
      "x-boj-mode": "test", "x-boj-ip": request.ip,
    });
    assert.equal(opts.method, request.method);
    assert.equal(opts.redirect, "error");
    assert.equal(opts.cache, "no-store");
    assert.ok(opts.signal instanceof AbortSignal);
    if (i < 2) assert.equal(opts.body, undefined);
    else assert.deepEqual(JSON.parse(opts.body), i === 2 ? buyer : { email: buyer.email });
  }
  assert.equal(calls.length, 4);
});

test("Nivel 0 · la pasarela comunica la hora, la oferta y la necesidad de confirmar un cambio sin exponer datos privados", async () => {
  for (const [zeroNow, zeroArs] of [[zeroOfferEnd-1,40796],[zeroOfferEnd,50995]]) {
    const config = {mode:"live",zero:true,zeroNow,zeroArs};
    const proxy = configure(production,async () => Response.json({...config,secret:"privado"}));
    assert.deepEqual((await proxy(get("config"))).data,config);
  }
  const calls = [];
  const proxy = configure(production,async (_url,opts) => {
    calls.push(JSON.parse(opts.body));
    return Response.json({error:"price_changed",secret:"privado"},{status:409});
  });
  const send = expectedAmount => proxy({...post("checkout",production.TIA_ORIGIN),body:{...buyer,level:zeroLevel,amount:1,expectedAmount}});
  for (const invalid of ["40796",null,1,0]) assert.equal((await send(invalid)).code,400);
  assert.equal(calls.length,0);
  for (const expectedAmount of [40796,50995]) {
    assert.deepEqual(await send(expectedAmount),{code:409,data:{error:"price_changed"}});
    assert.deepEqual(calls.at(-1),{...buyer,level:zeroLevel,expectedAmount});
  }
});

test("TIA · Vercel no publica descargas, notificaciones o reintentos y valida método, origen y cuerpo", async () => {
  let calls = 0;
  const proxy = configure(env, async () => { calls++; return Response.json({}); });
  for (const request of [
    get("download&t=privado"), post("webhook"), post("retry"), get("retry"), get(""), get("checkout"),
    post("status"), post("config"), get("recover"), get("config&action=checkout"), get("config&url=x"),
    get("status"), get("status&order=abcd"), get("status&order=" + id + "&order=" + id),
    post("recover", "https://otro.example"), post("checkout", "null"), { ...post("checkout"), headers: {} },
    { ...post("recover"), headers: { origin: env.TIA_ORIGIN, "content-type": "text/plain" } },
    { ...post("checkout"), headers: { origin: env.TIA_ORIGIN, "content-type": "application/jsonp" } },
    ...[undefined, null, [], "{}", { name: "a".repeat(2049) }].map(body => ({ ...post("checkout"), body })),
  ]) {
    const result = await proxy(request);
    assert.ok(result.code >= 400 && result.code < 500);
  }
  assert.equal(calls, 0);
});

test("TIA · la pasarela aísla errores, URLs ajenas y respuestas de otro ambiente", async () => {
  for (const [request, answer] of [
    [get("config"), { mode: "live" }], [get("config"), { mode: "demo" }], [post("recover"), { ok: false }],
    [get("status&order=" + id), { status: "approved", delivery: "sent" }],
    ...[destination.replace("ORDTST", "ORD"), destination.replace("www.", "sandbox."), "https://otro.example",
      "privado", destination + "&order_id=ORD", destination + "#privado"].map(url => [post("checkout"), { url }]),
  ]) {
    const proxy = configure(env, async () => Response.json(answer));
    const result = await proxy(request);
    assert.equal(result.code, 503);
    assert.ok(!JSON.stringify(result).includes("privado"));
  }
  for (const [status, fetchImpl] of [
    [429, async () => Response.json({ token: "privado" }, { status: 429 })],
    [503, async () => Response.redirect("https://otro.example/privado")],
    [503, async () => new Response("privado")],
    [503, async () => { throw new Error("privado"); }],
  ]) {
    const result = await configure(env, fetchImpl)(post("checkout"));
    assert.equal(result.code, status);
    assert.ok(!JSON.stringify(result).includes("privado"));
  }
});

test("TIA · httpAdapter preserva la IP de Vercel y los encabezados privados en producción", async () => {
  const url = destination.replace("ORDTST", "ORD");
  let forwarded;
  const handler = httpAdapter(configure(production, async (address, options) => {
    forwarded = { address, headers: options.headers };
    return Response.json({ url }, { headers: { "set-cookie": "privado=1" } });
  }));
  const request = post("checkout", production.TIA_ORIGIN);
  request.url = "/api/tia?action=checkout";
  request.headers["x-vercel-forwarded-for"] = "2001:db8::1";
  request.headers["x-real-ip"] = "192.0.2.99";
  const headers = new Headers();
  const response = { setHeader: (k, v) => headers.set(k, v), end(data) { this.data = JSON.parse(data); } };
  await handler(request, response);
  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.data, { url });
  assert.equal(forwarded.address, production.TIA_WORKER_ORIGIN + "/api/tia?action=checkout");
  assert.equal(forwarded.headers["x-boj-ip"], "2001:db8::1");
  assert.equal(forwarded.headers["x-boj-mode"], "live");
  assert.equal(headers.get("cache-control"), "private, no-store");
  assert.equal(headers.get("referrer-policy"), "no-referrer");
  assert.equal(headers.get("set-cookie"), null);
});

test("TIA · el navegador consulta por POST sin filtrar parámetros de retorno",async()=>{
  let requests=0;
  const result={status:"approved",delivery:"sent",level:2};
  const proxy=configure(env,async(target,init)=>{
    requests++;
    assert.equal(target,env.TIA_WORKER_ORIGIN+"/api/tia?action=status");
    assert.equal(init.method,"POST");
    assert.deepEqual(JSON.parse(init.body),{order:id});
    return Response.json(result);
  });
  const lookup={...post("status"),body:{order:id,status:"rejected",price:0}};
  assert.deepEqual(await proxy(lookup),{code:200,data:result});
  assert.equal((await proxy({...lookup,headers:{...lookup.headers,origin:"https://other.invalid"}})).code,403);
  assert.equal((await proxy({...lookup,query:new URLSearchParams({action:"status",order:id})})).code,400);
  assert.equal(requests,1);
});

test("TIA · la API y el navegador conservan la preferencia de Mercado Pago junto con la orden real", async () => {
  const live = destination.replace("ORDTST", "ORD");
  const pref = "12345678-33e32c31-a51f-46ba-9e8c-8d557bf8919d";
  const expected = live + "&pref_id=" + pref;
  for (const url of [expected, live.replace("?", "?pref_id=" + pref + "&")]) {
    const proxy = configure(production, async () => Response.json({url}));
    const result = await proxy(post("checkout", production.TIA_ORIGIN));
    assert.equal(result.code, 200);
    assert.equal(result.data.url, expected);
    assert.equal(checkoutDestination(result.data.url, "live", production.TIA_ORIGIN), expected);
  }
  for (const url of [expected + "&pref_id=" + pref, expected + "&order_id=ORD123456789123",
    live + "&pref_id=", live + "&pref_id=https%3A%2F%2Fejemplo.com", expected + "&email=usuario",
    expected + "#extra", expected.replace("ORD", "ORDTST"), live + "&pref_id=" + "a".repeat(129)]) {
    const proxy = configure(production, async () => Response.json({url}));
    assert.equal((await proxy(post("checkout", production.TIA_ORIGIN))).code, 503);
    assert.equal(checkoutDestination(url, "live", production.TIA_ORIGIN), null);
  }
});
