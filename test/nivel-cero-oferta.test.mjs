import test from "node:test";
import assert from "node:assert/strict";
import levelZeroOffer from "../api/nivel-cero-oferta.js";
import { zeroOfferEnd } from "../shared/tia-prices.js";

function response(method = "GET") {
  const result = {headers:{},setHeader(key,value){this.headers[key]=value;},end(body){this.body=body;}};
  levelZeroOffer({method,query:{now:"0",test:"1",price:"1"},url:"/?test=1&now=0"},result);
  return result;
}

const windowMs = 72 * 3600000;
test("Oferta de Nivel 0 · GET y HEAD sin caché ni parámetros de simulación",t=>{
  t.mock.timers.enable({apis:["Date"],now:zeroOfferEnd});
  assert.equal(zeroOfferEnd,Date.parse("2027-01-18T00:00:00-03:00"));
  for(const method of ["HEAD","GET"]) {
    const {statusCode,headers,body}=response(method);
    assert.equal(statusCode,200);
    assert.equal(headers["Cache-Control"],"no-store");
    assert.match(headers["Content-Type"],/^image\/svg\+xml/);
    if(method==="HEAD") assert.equal(body,undefined);
    else {
      assert.match(body,/Precio regular · Pago único/);
      assert.doesNotMatch(body,/ARS|lanzamiento|animate|<set|Finaliza/);
    }
  }
  const denied=response("POST");
  assert.equal(denied.statusCode,405);
  assert.equal(denied.headers.Allow,"GET, HEAD");
});

test("Oferta de Nivel 0 · anuncia el ahorro, muestra la fecha y permite pasar a la cuenta atrás en la misma página",t=>{
  t.mock.timers.enable({apis:["Date"],now:zeroOfferEnd-windowMs-1001});
  const svg=response().body;
  assert.match(svg,/width="350" height="100" viewBox="0 0 350 100"/);
  assert.match(svg,/20 % de lanzamiento/);
  assert.match(svg,/Ahorra ARS 10\.199/);
  assert.match(svg,/Desde el 18 de enero, ARS 50\.995/);
  assert.match(svg,/Hasta el 17\/01 inclusive<set [^>]*to="0" begin="1001ms"/);
  assert.match(svg,/to="1" begin="1001ms"/);
  assert.doesNotMatch(svg,/indefinite|<script|href=|style=/);
});

// Evaluate the actual SMIL offsets in the image, including fractional first ticks.
function readClock(svg,elapsed) {
  const columns=[...svg.matchAll(/<svg x="[^"]+" y="70"[^>]*><g>(.*?)<\/g><\/svg>/g)];
  assert.equal(columns.length,6);
  return columns.map(([,strip])=>{
    const values=[...strip.matchAll(/<text [^>]*>(\d)<\/text>/g)].map(m=>m[1]);
    const motion=strip.match(/values="([^"]+)" begin="(\d+)ms" dur="(\d+)ms" end="(\d+)ms" repeatCount="(\d+)"/);
    if(!motion || elapsed<Number(motion[2])) return values[0];
    const [,steps,first,duration,end,repeats]=motion;
    assert.ok(elapsed<Number(end) && elapsed<Number(first)+Number(duration)*Number(repeats));
    const offsets=steps.split(";");
    const phase=(elapsed-Number(first))%Number(duration);
    const i=Math.floor(phase/(Number(duration)/offsets.length));
    return values[Number(offsets[i].split(" ")[1])/-28];
  }).join("");
}

test("Oferta de Nivel 0 · HH:MM:SS desde las últimas 72 horas, con caducidad y sin reinicio",t=>{
  t.mock.timers.enable({apis:["Date"],now:zeroOfferEnd-windowMs});
  for(const ms of [windowMs,windowMs-1,43210009,3600001,60000,59001,1000,1]){
    t.mock.timers.setTime(zeroOfferEnd-ms);
    const svg=response().body;
    assert.ok(svg.includes('to="0" begin="'+ms+'ms" fill="freeze"'));
    assert.ok(svg.includes('to="1" begin="'+ms+'ms" fill="freeze"'));
    assert.ok(svg.includes('to="1" begin="0ms"'));
    for(const elapsed of [0,1,999,1000,1001,59999,60000,3600000,ms-1].filter(v=>v<ms)){
      const secs=Math.ceil((ms-elapsed)/1000);
      const expected=[Math.floor(secs/3600),Math.floor(secs/60)%60,secs%60].map(n=>String(n).padStart(2,"0")).join("");
      assert.equal(readClock(svg,elapsed),expected);
    }
  }
});
