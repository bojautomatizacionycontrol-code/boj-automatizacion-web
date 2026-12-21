// This test is pinned to loopback and refuses to send data to real payment URLs.
import { readFileSync } from "node:fs";
import { createHash, randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import { s7Level, diagnosisLevel, prices } from "../shared/tia-prices.js";

const origin = "http://127.0.0.1:"+Number(process.argv[2] || 4187);
const manifest=JSON.parse(readFileSync(new URL("../.local-tia/manifest.json",import.meta.url),"utf8").replace(/^\uFEFF/,""));
const read=(path,opts={})=>{
  const url=new URL(path,origin);assert.equal(url.origin,origin);
  return fetch(url,{...opts,redirect:"manual"});
};
const post=(action,body)=>read("/api/tia?action="+action,{method:"POST",headers:{"Content-Type":"application/json",origin},body:JSON.stringify(body)});
const hash=bytes=>createHash("sha256").update(bytes).digest("hex");
const s7 = !!manifest[s7Level]?.zip;
const courses = s7 ? [1,2,3,s7Level] : [1,2,3];
assert.deepEqual(await (await read("/api/tia?action=config")).json(),{
  mode:"demo", ...(manifest[diagnosisLevel] ? {diagnosis:true} : {}), ...(s7 ? {s7:true} : {}),
});
const email=randomUUID()+"@example.invalid";
const hotmart=["U108831308S?off=583v5qlt","I108854592O?off=vsfxp7b5","G108954473V"];
const verifyFiles=async(inbox,level)=>{
  const message=await (await read(inbox)).text();
  const links=Array.from(message.split("<details>")[0].matchAll(/href="([^"]+action=download&amp;t=[^"]+)"/g),m=>m[1].replaceAll("&amp;","&"));
  assert.equal(links.length,level === s7Level ? 1 : 2);
  for (const link of links) {
    const kind=link.includes(".zip.")?"zip":"pdf";
    const signed=await read(link);
    assert.equal(signed.status,302);
    const file=await read(signed.headers.get("location"));
    assert.equal(file.status,200);
    assert.ok(file.headers.get("content-disposition").includes(level === s7Level ? "BOJ-S7-300-400-STEP7-Classic-ES-PT-BR.zip" : "Nivel-"+level));
    const bytes=Buffer.from(await file.arrayBuffer());
    assert.equal(hash(bytes),hash(readFileSync(manifest[level][kind])));
    console.log(level === s7Level ? "S7-300/400" : "Nivel "+level,kind,bytes.length,"bytes, SHA-256 OK");
    assert.equal((await read(link+"f")).status,410);
  }
};
for(const level of courses){
  const page=level === s7Level ? "/cursos/s7-300-400" : "/cursos/tia-portal"+(level===1?"":"-nivel-"+level);
  const response=await read(page);
  assert.equal(response.status,200);
  const content=await response.text();
  if (level === s7Level) assert.match(content,/https:\/\/pay\.hotmart\.com\/P106348963R/);
  else assert.ok(content.includes("https://pay.hotmart.com/"+hotmart[level-1]));
  const customer={level,email,name:"Prueba BOJ",amount:2,status:"approved",language:"es"};
  for(const status of ["pending","rejected","approved"]) {
    const {url}=await (await post("checkout",customer)).json();
    const dialog=await (await read(url)).text();
    assert.ok(dialog.includes(prices[level].toLocaleString("es-AR")));
    assert.equal((dialog.match(/name="cuotas"/g)||[]).length,3);
    assert.ok(dialog.includes(prices[level]===81095?"97.062,61":"57.445,22"));
    const result=await read(url,{method:"POST",headers:{origin},body:new URLSearchParams({estado:status,cuotas:String(Math.min(level,3))})});
    assert.equal(result.status,303);
    const go=new URL(result.headers.get("location"));
    assert.equal(go.pathname,page);
    const order=go.searchParams.get("pedido");
    const outcome=await (await read("/api/tia?action=status&order="+order+"&status=approved")).json();
    assert.equal(outcome.status,status);
    assert.deepEqual(await (await post("status",{order})).json(),outcome);
    assert.equal(outcome.level,level);
    if(status==="approved") {
      assert.equal(outcome.delivery,"sent");
      await verifyFiles(outcome.inbox,level);
    } else assert.ok(!outcome.inbox);
  }
}
const recovery=await (await post("recover",{email})).json();
const recovered=await (await read(recovery.inbox)).text();
assert.equal([...recovered.split("<details>")[0].matchAll(/action=download&amp;t=/g)].length,6+Number(s7));
assert.equal((await read("/.local-tia/manifest.json")).status,404);
assert.equal((await read("/.env.local")).status,404);
assert.equal((await read("/server/tia/d1.sql")).status,404);
assert.equal((await read("/api/tia?action=retry")).status,403);
console.log(courses.length*3, "flujos de pago,", 6+Number(s7), "descargas, Hotmart, recuperación, enlaces inválidos y aislamiento verificados.");
