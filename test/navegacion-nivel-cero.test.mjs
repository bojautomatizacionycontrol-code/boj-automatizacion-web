import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { test } from "node:test";
import assert from "node:assert/strict";

const base = "/muestras/automatizacion-desde-cero/modulo-1", origin = "https://www.bojautomatizacion.com";
const fuente = ext => readFileSync("public" + base + ext, "utf8");
const code = readFileSync("public/muestras/automatizacion-desde-cero/medicion.js","utf8");
const pauta = "?origen=impultienda&utm_medium=paid_social&utm_campaign=nivel0_lanzamiento&utm_source=fb&utm_content=";
function abrir(search = "", { sitio = origin, privacidad = {}, tabla = new Map(), oculta = false } = {}) {
  const scripts = [], vistas = [], handlers = {};
  const document = {
    visibilityState: oculta ? "hidden" : "visible",
    createElement: () => ({dataset:{}}), head:{append: s => scripts.push(s)},
    addEventListener: (ev,fn) => { handlers[ev]=fn; }
  };
  let filtrar;
  const window = {
    va: (tipo, arg) => {
      if(tipo === "beforeSend") { filtrar=arg; return; }
      assert.equal(tipo,"pageview");
      assert.equal(arg.route,arg.path);
      const vista=filtrar({type:tipo,url:origin+arg.path+search+"#1.8"});
      if(vista) vistas.push(new URL(vista.url));
    }
  };
  runInNewContext(code, {
    location:{origin:sitio,search},navigator:privacidad,window,document,URL,URLSearchParams,
    sessionStorage:{getItem:k=>tabla.get(k),setItem:(k,v)=>tabla.set(k,v)}
  });
  return {scripts, vistas, ver:window.bojVistaN0, tabla, document, handlers};
}

test("Nivel 0 · seguimiento cargado sólo en la muestra gratuita y conectado con pantallas reales",()=>{
  assert.match(fuente(".html"),/\/medicion\.js"><\/script><script src="\/muestras\/automatizacion-desde-cero\/modulo-1\.js"/);
  const js=fuente(".js");
  assert.match(js,/BOJ\.vista\(page===0\?'bienvenida'/);
  assert.match(js,/vista\(i>prueba\(\)\?'logro'/);
  assert.match(js,/vista\('curso-completo'\)/);
  assert.match(js,/anteriores\.add\(u\.id\)/);
  assert.doesNotMatch(code,/fbq\(|InitiateCheckout|Purchase|sendBeacon|fetch\(/);
});
test("Nivel 0 · identifica seis enlaces por red sin remitir datos personales ni códigos de clic",()=>{
  for(const red of ["fb","ig"])for(const contenido of ["reel","primer_paso_industria","carrusel_1","carrusel_2","carrusel_3","carrusel_4"]) {
    const {scripts,ver,vistas}=abrir(pauta.replace("=fb","="+red)+contenido+"&fbclid=privado&email=a@b.com&utm_term=privado");
    ver(1,"bienvenida");ver(1,"bienvenida");ver(1,"recorrido");
    assert.equal(scripts.length,1);
    assert.equal(scripts[0].dataset.disableAutoTrack,"1");
    assert.equal(scripts[0].src,"/_vercel/insights/script.js");
    assert.equal(vistas.length,2);
    for(const u of vistas){
      assert.equal(u.searchParams.get("utm_source"),red);
      assert.equal(u.searchParams.get("utm_content"),contenido);
      assert.equal(u.searchParams.get("utm_medium"),"paid_social");
      assert.equal(u.searchParams.get("utm_campaign"),"nivel0_lanzamiento");
      assert.match(u.pathname,/\/impultienda\/leccion-1\//);
      assert.doesNotMatch(u.href,/privado|email|term|fbclid|#/);
    }
  }
});
test("Nivel 0 · las ocho lecciones, la cuarta, el último logro en distinto orden y el cuadro del curso se distinguen",()=>{
  const {ver,vistas,tabla}=abrir();
  for(const n of [1,2,3,5,6,7,8,4]){
    ver(n,n===1?"bienvenida":"inicio");
    ver(n,"recorrido");ver(n,"recorrido");
    ver(n,"desafio");ver(n,"logro",n===4,false);
  }
  // Volver al logro de otra lección con el módulo completo no debe sumar otro final.
  ver(1,"logro",true,false);
  ver(4,"logro",true,false);
  ver(4,"curso-completo");
  assert.equal(vistas.length,33);
  assert.equal(vistas.filter(v=>v.pathname.endsWith("/logro")).length,7);
  assert.equal(vistas.at(-2).pathname,base+"/boj/leccion-4/modulo-completo");
  assert.equal(vistas.at(-1).pathname,base+"/boj/leccion-4/curso-completo");
  const otra=abrir("",{tabla});
  otra.ver(4,"inicio"); otra.ver(4,"logro",true,true);
  assert.deepEqual(otra.vistas.map(v=>v.pathname),[base+"/boj/leccion-4/repaso"]);
});
test("Nivel 0 · descarta QA, pestañas en segundo plano, DNT, GPC, vistas previas y parámetros arbitrarios",()=>{
  for(const query of ["?utm_source=boj_qa","?utm_source=qa_boj","?utm_medium=prueba","?utm_source=fb&utm_source=test"]){
    assert.equal(abrir(query).ver,undefined);
  }
  for(const datos of [{sitio:"http://localhost"},{privacidad:{doNotTrack:"1"}},{privacidad:{globalPrivacyControl:true}}])assert.equal(abrir("",datos).ver,undefined);
  const a=abrir("?utm_content=privado&utm_source={{site_source_name}}",{oculta:true,tabla:null});
  a.ver(8,"inicio");assert.equal(a.scripts.length,0);
  a.document.visibilityState="visible";a.handlers.visibilitychange();
  assert.equal(a.vistas[0].search,"");
  a.ver(3,"checkout");a.ver(10,"inicio");a.ver(8,"inicio");
  assert.equal(a.vistas.length,1);
});
