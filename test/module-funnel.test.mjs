import assert from "node:assert/strict";
import test from "node:test";
import { moduleStep } from "../src/module-funnel.js";
import { firstModules } from "../src/first-modules.js";
import { readFile } from "node:fs/promises";

test("La atribución del módulo 1 nunca envía la identidad del alumno, un pedido ni un pago repetido", () => {
  const key = "boj-m1-out-tia-portal-nivel-2";
  const store = new Map([[key, JSON.stringify({time:100})]]);
  const data = [];
  const browser = {navigator:{},va:(event,item)=>data.push(item),sessionStorage:{
    getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k),
  }};
  const step=(name,mode="live",level=2,time=101)=>moduleStep(browser,"tia",level,mode,name,time);
  step("pago_aprobado");step("pago_inicio","demo");step("pago_inicio","live",1);
  browser.navigator.doNotTrack="1";step("pago_inicio");delete browser.navigator.doNotTrack;
  assert.equal(data.length,0);
  step("pago_inicio");step("pago_aprobado");step("pago_aprobado");
  assert.deepEqual(data,["m1_pago_inicio","m1_pago_aprobado"].map(name=>({name,data:{curso:"tia-portal-nivel-2",canal:"boj"}})));
  store.set(key, JSON.stringify({time:100}));step("pago_inicio","live",2,90000000);
  assert.equal(data.length,2);
});
test("Las siete muestras públicas contienen el primer módulo y excluyen generadores de certificados", async () => {
  const entries=Object.entries(firstModules);
  assert.deepEqual(entries.map(([,item])=>item.count),[7,4,2,2,3,4,3]);
  for (const [slug] of entries) {
    const sample = new URL("../public/muestras/"+slug+"/modulo-1.js", import.meta.url);
    const js=await readFile(sample,"utf8");
    assert.match(js,/window\.bojModulo/);
    assert.doesNotMatch(js,/window\.bojCertificado|window\.bojCurso|data:application\/zip/);
  }
});
