import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { randomUUID } from "node:crypto";
import { readSampleOpen } from "../server/tia/funnel.js";

const codigo = await readFile("public/muestras/automatizacion-desde-cero/recorrido.js","utf8");
const origen = "https://www.bojautomatizacion.com";
const pauta = "?origen=impultienda&utm_medium=paid_social&utm_campaign=nivel0_lanzamiento&utm_source=fb&utm_content=";
function carga(search, extra={}) {
  const tabla = extra.tabla || new Map(), enviados = [], handlers = {};
  const ctx = {
    window:{crypto:{randomUUID}}, location:{origin:origen,search}, navigator:{},
    document:{visibilityState:"visible",addEventListener:(k,f)=>handlers[k]=f,removeEventListener:k=>delete handlers[k]},
    URLSearchParams, sessionStorage:{getItem:k=>tabla.get(k),setItem:(k,v)=>tabla.set(k,v)},
    fetch: async (url, opts)=>{
      enviados.push({url,...opts,evento:JSON.parse(opts.body)});
      return {ok:true,json:async()=>({ok:true})};
    },
    ...extra,
  };
  runInNewContext(codigo,ctx);
  return {ctx, enviados, tabla, handlers, medir:ctx.window.bojNivel0};
}

test("Nivel 0 · las seis URLs de Meta conservan plataforma y pieza sin enviar URL, texto libre ni fbclid",async()=>{
  for(const red of ["fb","ig"]) for(const contenido of ["reel","primer_paso_industria","carrusel_1","carrusel_2","carrusel_3","carrusel_4"]){
    const {enviados,medir}=carga(pauta.replace("=fb","="+red)+contenido+"&fbclid=privado&utm_term=privado");
    await medir("apertura");
    const [envio]=enviados;
    assert.equal(envio.url,"/api/tia?action=sample-open");
    assert.equal(envio.credentials,"omit");
    assert.equal(envio.keepalive,true);
    assert.equal(envio.referrerPolicy,"origin");
    const e=envio.evento;
    assert.deepEqual(readSampleOpen(e),e);
    assert.equal(e.fuente,red);
    assert.equal(e.pieza,contenido.startsWith("carrusel")?"carrusel":contenido==="reel"?"reel":"imagen");
    assert.equal(e.canal,"impultienda");
    assert.equal(e.campana,"nivel0_lanzamiento");
    assert.doesNotMatch(envio.body,/privado|fbclid|utm_term|https/);
  }
});
test("Nivel 0 · un solo recorrido por sesión, separado por anuncio y con precio antes y después de practicar",async()=>{
  const {medir,enviados,tabla}=carga(pauta+"reel");
  await Promise.all([medir("apertura"),medir("apertura")]);
  await medir("precio",1);
  for(let i=1;i<=8;i++) {
    await medir("inicio",i);
    await medir("inicio",i);
    await medir("completa",i);
  }
  await medir("modulo");
  await medir("precio",8);
  await medir("precio",8);
  assert.equal(enviados.length,20);
  assert.equal(enviados[1].evento.desde,0);
  assert.equal(enviados.at(-1).evento.desde,1);
  await medir("precio",7);
  assert.equal(enviados.at(-1).evento.leccion,7);
  assert.equal(new Set(enviados.map(x=>x.evento.visit)).size,1);
  for(const envio of enviados)assert.deepEqual(readSampleOpen(envio.evento),envio.evento);
  const vuelta=carga(pauta+"reel",{tabla});
  await vuelta.medir("apertura");
  await vuelta.medir("precio",8);
  assert.equal(vuelta.enviados.length,0);
  const distinto=carga(pauta+"carrusel_1",{tabla});
  await distinto.medir("apertura");
  assert.notEqual(distinto.enviados[0].evento.visit,enviados[0].evento.visit);
});
test("Nivel 0 · no filtra datos de campaña, respeta privacidad y etiqueta QA y fuentes no resueltas",async()=>{
  for(const extra of [{navigator:{doNotTrack:"1"}},{navigator:{globalPrivacyControl:true}},{location:{origin:"http://localhost"}}]){
    assert.equal(carga("",extra).medir,undefined);
  }
  for(const search of ["?utm_source=qa_boj","?utm_source=boj_qa","?utm_medium=prueba","?utm_source=fb&utm_source=boj_qa"]){
    const qa=carga(search); await qa.medir("apertura"); assert.equal(qa.enviados[0].evento.fuente,"qa");
  }
  const desconocido=carga("?utm_source={{site_source_name}}&utm_content=privado&utm_campaign=correo%40ejemplo.com");
  await desconocido.medir("apertura");
  assert.equal(desconocido.enviados[0].evento.fuente,"otra");
  assert.doesNotMatch(desconocido.enviados[0].body,/site_source|privado|correo/);
  const normal=carga("");await normal.medir("apertura");
  assert.equal(normal.enviados[0].evento.canal,"boj");
  assert.equal(normal.enviados[0].evento.fuente,"directo");
});
test("Nivel 0 · limita la medición a pestañas visibles y tolera bloqueos de red y almacenamiento",async()=>{
  const {medir,ctx,handlers,enviados}=carga("",{sessionStorage:null});
  ctx.document.visibilityState="hidden";
  await medir("apertura");assert.equal(enviados.length,0);
  ctx.document.visibilityState="visible";handlers.visibilitychange();
  assert.equal(enviados.length,1);
  ctx.fetch=()=>{throw Error("offline")};
  await medir("inicio",1);
  await medir("inicio",0);
  await medir("inicio",9);
  await medir("checkout");
  assert.equal(enviados.length,1);
});
