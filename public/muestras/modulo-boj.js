;(function(){
"use strict";
const catalog={"tia-portal":["Programación en TIA Portal","Nivel 1",23,7,"bojautomatizacion","tia-comprar","Fundamentos|Memoria y retención|Temporizadores|Contadores|Comparar y calcular|Proyectos integradores","Sigue las señales de un PLC, prueba los contactos y observa cómo cambia la salida en Ladder.","En el módulo 2 vas a mantener un motor en marcha después de soltar el pulsador.",["Marcha y paro","enclavamiento"],["Temporizador TON","temporizador-ton"]],"tia-portal-nivel-2":["Programación en TIA Portal","Nivel 2",22,4,"boj-tia-portal-nivel-2","tia-comprar","Datos y memoria|Matemática y lógica de palabras|Señales analógicas|Programación estructurada|Secuencias y operación de máquina|Herramientas y diagnóstico|Proyectos integradores","Organiza las variables de una máquina y comprueba qué datos se conservan al reiniciar.","En el módulo 2 vas a trabajar con cálculos, límites y rangos de valores.",["Entradas analógicas","entradas-analogicas"],["FB y DB de instancia","fb-db-instancia"]],"tia-portal-nivel-3":["Programación en TIA Portal","Nivel 3",22,2,"boj-tia-portal-nivel-3","tia-comprar","Arquitectura de planta|Programación en SCL|Secuencias en GRAPH|Regulación PID|Comunicación industrial|Avisos y diagnóstico|HMI con WinCC Unified|Proyecto final","Distingue órdenes, permisos y estados antes de programar una secuencia de máquina.","En el módulo 2 vas a pasar de Ladder a SCL para programar un motor.",["Primeros pasos en SCL","scl-intro"],["Secuencia en GRAPH","graph-intro"]],"diagnostico-tia-portal":["Diagnóstico en TIA Portal","PLC S7-1200 y S7-1500",20,2,"boj-diagnostico-tia-portal","tia-comprar","Método y seguridad|Lectura del hardware|Conexión con el PLC|Diagnóstico de la CPU|Seguimiento de señales|Red y variador|Reemplazo y recuperación","Investiga por qué se detuvo una cinta y distingue un síntoma de una causa comprobada.","En el módulo 2 vas a interpretar los LED de la CPU y seguir señales de campo.",["LED de la CPU","led-cpu"],["Falla en el turno de noche","bufer"]],"s7-300-400":["Diagnóstico de PLC S7-300 y S7-400","STEP 7 Classic",26,3,"boj-diagnostico-s7-300-400","curso-s7-compra","Método y seguridad|CPU y memoria|Conexión y respaldos|Diagnóstico de la CPU|Señales de campo|Redes industriales|Guardias de mantenimiento","Practica los primeros cinco minutos de una guardia y ordena las evidencias de la falla.","En el módulo 2 vas a identificar la CPU y explorar su memoria."],"autocad":["Dibujo en AutoCAD","Nivel 1",30,4,"boj-autocad-nivel-1","ac-compra","Introducción a AutoCAD|Dibujo de precisión|Edición de objetos|Capas, propiedades, sombreados y bloques|Textos, cotas y anotación|Presentación e impresión","Explora los comandos, aprende a organizar tus dibujos y practica el encuadre y la selección de objetos.","En el módulo 2 vas a situar cada punto con precisión mediante coordenadas y referencias.",["Coordenadas y distancias","taller#coordenadas"],["Brida con chavetero","taller#brida"]],"solidworks":["Diseño en SolidWorks","Nivel 1",30,3,"boj-solidworks-nivel-1","sw-compra","Introducción a SolidWorks|Bocetos y definición geométrica|Operaciones básicas y modelo 3D|Edición y resolución de errores|Ensamblajes básicos|Planos y documentación técnica","Explora una pieza en 3D, cambia una medida y comprueba cómo se actualiza el modelo.","En el módulo 2 vas a definir un croquis con cotas y relaciones geométricas."]};
function destinos(slug){
  const [,,,,tienda,compra]=catalog[slug];
  const query=new URLSearchParams(location.search);
  const origen=query.getAll("checkout");
  const imp=origen.length===1 && origen[0]==="impultienda";
  const tags=new URLSearchParams();
  for(const name of ["utm_source","utm_medium","utm_campaign","utm_content","utm_term","utm_id"]){
    const vals=query.getAll(name);
    if(vals.length===1&&/^[\p{L}\p{N}][\p{L}\p{N} _|.#()+-]{0,99}$/u.test(vals[0]))tags.set(name,vals[0]);
  }
  const page=new URL(imp?"https://"+tienda+".impultienda.ar/":"/cursos/"+slug,location.origin);
  page.search=tags.toString();
  const destino=new URL(page);
  destino.hash=imp?"inscripcion":compra;
  return {imp,tags,page,destino};
}

// Las prácticas adicionales se vuelven a dibujar al cambiar de lección.
function enlazarPractica(slug){
  const {imp,tags,destino}=destinos(slug);
  const main=document.getElementById("main");
  const nav=document.getElementById("nav");
  const base="/muestras/"+slug+"/";
  const alternas=new Set(catalog[slug].slice(9).map(([,path])=>base+path.split("#")[0]));
  const enlazar=()=>{
    const cierre=main.querySelector(".nx");
    if(cierre && !main.querySelector(".sample-price, .cad-offer")){
      const enlace=document.createElement("a");
      enlace.className="sample-price";
      enlace.href=destino.href;
      enlace.referrerPolicy="no-referrer";
      enlace.textContent="Ver precio y formas de pago →";
      cierre.before(enlace);
    }
    for(const a of document.querySelectorAll('a[href^="/muestras/"],a[href="/cursos/autocad#ac-compra"]')){
      const url=new URL(a.href);
      const path=url.pathname.replace(/\.html$/,"");
      if(slug==="autocad" && path==="/cursos/autocad" && url.hash==="#ac-compra"){
        a.href=destino.href;
        a.referrerPolicy="no-referrer";
      } else if(alternas.has(path)){
        url.pathname=path;
        url.search=tags.toString();
        if(imp)url.searchParams.set("checkout","impultienda");
        a.href=url.href;
      }
    }
  };
  const observer=new MutationObserver(enlazar);
  observer.observe(main,{childList:true});
  if(nav)observer.observe(nav,{childList:true});
  enlazar();
}

function mount(o){
  const {slug,total,ancla}=o;
  const info=catalog[slug];
  if(!info || total!==info[2] || document.getElementById("boj-advance"))return;
  const [titulo,subtitulo,,count,,,programa,,siguiente,...extras]=info;
  const publico=Array.isArray(o.lecciones);
  const limite=publico?count:total;
  const clases=publico?o.lecciones.map(x=>String(x.id)):[];
  const el=(tag,parent,cls,txt)=>{
    const n=document.createElement(tag);
    if(cls)n.className=cls;
    if(txt!=null)n.textContent=txt;
    if(parent)parent.append(n);
    return n;
  };
  const link=el("link",document.head);link.rel="stylesheet";link.href="/muestras/modulo-boj.css";
  const trigger=el("button",ancla||document.body,ancla?"":"boj-corner");
  trigger.id="boj-advance";
  trigger.type="button";
  trigger.setAttribute("aria-haspopup","dialog");
  trigger.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 11v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h8"/><path d="m9 11 3 3 9-10"/></svg>';
  const legend=el("span",trigger,"","Mi avance");
  const num=el("b",trigger);
  const d=el("dialog",document.body);
  d.id="boj-study";
  d.setAttribute("aria-labelledby","bs-title");
  const head=el("div",d,"bs-head");
  el("b",head,"",titulo+" · "+subtitulo);
  const close=el("button",head,"bs-close","×");
  close.type="button";
  close.setAttribute("aria-label","Volver al taller");
  close.onclick=()=>d.close();
  d.addEventListener("click",e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});
  const body=el("div",d,"bs-body");
  function action(txt,fn,cls="",parent=body){
    const a=el("button",parent,cls,txt);a.type="button";a.onclick=fn;return a;
  }
  const key="boj-m1-v1-"+slug;
  let track=()=>{},show;
  let vistos=false,antes=-1,ultima="",done=new Set();
  const leer=()=>new Set(o.completadas().map(String).filter(x=>x&&(!publico||clases.includes(x))));
  const intro=(heading,tag)=>{
    body.replaceChildren();
    el("p",body,"bs-kicker",tag);
    el("h2",body,"",heading).id="bs-title";
    const bar=el("progress",body);
    bar.max=limite;bar.value=done.size;bar.setAttribute("aria-label","Lecciones completadas");
  };
  const {imp,tags,page,destino}=destinos(slug);
  for(const a of document.querySelectorAll("a[data-volver-curso]"))a.href=page.href;
  const channel=imp?"impultienda":"boj";
  if(navigator.globalPrivacyControl!==true&&navigator.doNotTrack!=="1"&&location.hostname==="www.bojautomatizacion.com"){
    window.va=window.va||function(...args){(window.vaq=window.vaq||[]).push(args)};
    window.va("beforeSend",ev=>{if(ev.url)ev.url=location.origin+location.pathname;return ev});
    const js=el("script");js.defer=true;js.src="/_vercel/insights/script.js";document.head.append(js);
    track=(name,num)=>{
      const data={curso:slug,canal:channel};
      if(num)data.leccion=num;
      try{window.va("event",{name:"m1_"+name,data})}catch{}
    };
    track("inicio");
  }
  const save=()=>{
    const datos=o.exportar();
    const json=JSON.stringify({formato:"boj-modulo-1",version:1,curso:slug,datos});
    const url=URL.createObjectURL(new Blob([json],{type:"application/json"}));
    const a=el("a",document.body);a.href=url;a.download="BOJ-"+slug+"-avance.json";a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);track("exportar");
  };
  const buy=parent=>{
    const a=el("a",parent,"bs-primary","Ver precio y formas de pago →");
    a.href=destino.href;
    a.referrerPolicy="no-referrer";
    a.onclick=()=>{
      if(!imp&&navigator.globalPrivacyControl!==true&&navigator.doNotTrack!=="1")try{sessionStorage.setItem("boj-m1-out-"+slug,JSON.stringify({time:Date.now()}))}catch{}
      track("compra_clic");
    };
  };
  show=()=>{
    const completo=done.size===count;
    intro(completo?"¡Completaste el módulo 1!":"Tu primer módulo",count+" lecciones gratis · "+done.size+" completadas");
    if(completo){
      el("p",body,"",siguiente+" El curso completo incluye "+total+" lecciones.");
      buy(body);
    }
    const download=parent=>{
      action("Descargar mi avance",save,"",parent);
      el("p",parent,"bs-small",(slug==="solidworks"?"El avance se importa en el taller de 30 lecciones de Mercado Pago. La edición de Hotmart tiene 6 módulos sin taller. ":"Conserva el archivo. ")+"En el taller completo, abre «Mi avance», pulsa «Importar avance del módulo 1» y elige el archivo guardado.");
    };
    if(completo)download(body);
    const header=el("p",body,"bs-kicker","01 · "+programa.split("|")[0]);
    header.classList.add("bs-section");
    o.lecciones.forEach(({id,titulo},i)=>{
      const active=String(id)===String(o.activa());
      const ready=done.has(String(id));
      const b=action("",()=>{d.close();o.abrir(String(id))},"bs-lesson"+(active?" active":""));
      el("span",b,ready?"checked":"",ready?"✓":i+1);
      b.append(document.createTextNode(titulo));
      if(active)b.setAttribute("aria-current","step");
      if(ready)b.ariaLabel=titulo+" · completada";
    });
    if(extras.length){
      const more=el("details",body);
      el("summary",more,"","Otras prácticas gratuitas");
      for(const [label,path] of extras){
        const url=new URL("/muestras/"+slug+"/"+path,location.origin);
        url.search=tags.toString();if(imp)url.searchParams.set("checkout","impultienda");
        const a=el("a",more,"",label+" ↗");a.href=url.href;a.target="_blank";a.rel="noopener";
      }
    }
    const m=el("details",body);
    el("summary",m,"","Temario del curso completo · "+total+" lecciones");
    programa.split("|").slice(1).forEach((t,i)=>el("div",m,"bs-lock",String(i+2).padStart(2,"0")+" · "+t));
    const block=el("div",body,"bs-more");
    el("strong",block,"",completo?"Sigue aprendiendo":"Después del módulo gratuito");
    if(!completo)el("p",block,"",siguiente);
    else el("p",block,"",total-count+" lecciones más en el taller completo.");
    if(!completo)buy(block);
    if(!completo)download(body);
    const back=el("a",body,"","Volver a la página del curso");
    back.href=page.href;
  };
  function refresh(){
    if(document.hidden)return;
    const next=leer();
    const n=next.size;
    const now=publico?String(o.activa()??""):"";
    const change=antes!==n || ultima!==now || [...next].some(id=>!done.has(id));
    if(!change)return;
    const was=antes;
    const first=was===-1;
    if(publico){
      const ix=clases.indexOf(now);
      if(ix>=0&&now!==ultima)track("leccion_inicio",ix+1);
      for(const id of next)if(!first&&!done.has(id))track("leccion_completa",clases.indexOf(id)+1);
      try{localStorage.setItem(key,JSON.stringify({resueltas:n,total:limite,posicion:ix+1}))}catch{}
    }
    ultima=now;antes=n;done=next;
    const ready=n===limite;
    trigger.classList.toggle("boj-done",ready);
    legend.textContent=ready?(publico?"Continuar":"Certificado"):"Mi avance";
    num.textContent=n+"/"+limite;
    trigger.title=trigger.ariaLabel="Mi avance · "+n+" de "+limite+" lecciones. "+(publico?"Guardar avance y ver el curso completo":"Importar avance y ver certificado");
    if(!ready)vistos=false;
    if(!first&&ready&&was<limite&&!vistos){
      vistos=true;
      track("modulo_completo");
      setTimeout(()=>{
        if(antes===limite&&!d.open&&!document.querySelector("dialog[open]")&&!document.fullscreenElement)open();
      },1200);
    }
  }
  function open(){
    refresh();show();
    if(!d.open)d.showModal();
    d.scrollTop=0;
  }
  trigger.onclick=open;
  refresh();
  setInterval(refresh,850);
  document.addEventListener("visibilitychange",refresh);
  return {actualizar:refresh,mostrar:open};
}
window.bojModulo=mount;
const extra=document.body?.dataset.practicaBoj;
if(Object.hasOwn(catalog,extra))enlazarPractica(extra);
})();