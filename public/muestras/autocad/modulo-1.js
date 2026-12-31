(()=>{
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let VISORS=[];
class WebGLUnavailable extends Error{}   // el núcleo compartido con SolidWorks la espera; aquí no se usa WebGL
const G=[['I · Introducción a AutoCAD',null]];
const LS=[];
/* ---------- iconos (SVG en línea) ---------- */
const svg=(b,v=20)=>`<svg viewBox="0 0 ${v} ${v}" aria-hidden="true">${b}</svg>`;
const S1='fill="none" stroke="currentColor" stroke-width="1.5"',S2='fill="none" stroke="#4db7ea" stroke-width="1.6"';
const IC={
 pol:svg(`<path d="M3 16V9h6a4 4 0 004-5" ${S1}/><path d="M1.500 14.500h3v3h-3zM11.500 2.500h3v3h-3z" ${S2}/>`),
 arco:svg(`<path d="M3 16A13 13 0 0116 3" ${S1}/><path d="M1.500 14.500h3v3h-3zM14.500 1.500h3v3h-3zM5.800 5.800h3v3h-3z" ${S2}/>`),
 poligono:svg(`<path d="M10 2.500l7 5-2.700 8.500H5.700L3 7.500z" ${S1}/><circle cx="10" cy="10" r="1.300" fill="#4db7ea"/>`),
 elipse:svg(`<ellipse cx="10" cy="10" rx="8" ry="4.500" ${S1}/><path d="M10 10h8M10 10V5.500" ${S2}/>`),
 desplaza:svg(`<path d="M10 2v16M2 10h16" ${S1}/><path d="M10 2L7.500 5M10 2l2.500 3M10 18l-2.500-3M10 18l2.500-3M2 10l3-2.500M2 10l3 2.500M18 10l-3-2.500M18 10l-3 2.500" ${S2}/>`),
 copia:svg(`<circle cx="7.500" cy="12" r="4.500" ${S1}/><circle cx="12.500" cy="8" r="4.500" ${S2}/>`),
 gira:svg(`<path d="M3 17h12" ${S1}/><path d="M15 12A8 8 0 007 5" ${S2}/><path d="M9.500 2.500L6.500 5 9.500 7.500" ${S2}/>`),
 simetria:svg(`<path d="M10 2v16" stroke="#4db7ea" stroke-width="1.500" stroke-dasharray="3 2"/><path d="M8 5v10H2zM12 5v10h6z" ${S1}/>`),
 escala:svg(`<path d="M3 17V10h7v7z" ${S1}/><path d="M3 10V3h14v14h-7M11 9l4-4M12 5h3v3" ${S2}/>`),
 estira:svg(`<path d="M2 6h9v8H2z" ${S1}/><path d="M11 6h7v8h-7M12.500 10H17M15 8l2 2-2 2" ${S2}/>`),
 recorta:svg(`<path d="M10 2v16M2 10h6" ${S1}/><path d="M12 10h6" stroke="#ff8d7a" stroke-width="1.600" stroke-dasharray="2 1.500"/>`),
 alarga:svg(`<path d="M16 2v16M2 10h6" ${S1}/><path d="M8 10h8M13 7.500l3 2.500-3 2.500" ${S2}/>`),
 empalme:svg(`<path d="M3 17V10M10 3h7" ${S1}/><path d="M3 10a7 7 0 017-7" ${S2}/>`),
 chaflan:svg(`<path d="M3 17V10M10 3h7" ${S1}/><path d="M3 10l7-7" ${S2}/>`),
 desfase:svg(`<path d="M3 17V7a4 4 0 014-4h10" ${S1}/><path d="M8 17v-7a2 2 0 012-2h7" ${S2}/>`),
 matriz:svg(`<path d="M3 3h4v4H3zM13 3h4v4h-4zM3 13h4v4H3z" ${S1}/><path d="M13 13h4v4h-4z" ${S2}/>`),
 mpolar:svg(`<circle cx="10" cy="4" r="2.200" ${S1}/><circle cx="15.500" cy="13.500" r="2.200" ${S1}/><circle cx="4.500" cy="13.500" r="2.200" ${S1}/><circle cx="10" cy="10.500" r="1.300" fill="#4db7ea"/>`),
 descomp:svg(`<path d="M8 8h4v4H8z" ${S1}/><path d="M6 6L2.500 2.500M14 6l3.500-3.500M6 14l-3.500 3.500M14 14l3.500 3.500" ${S2}/>`),
 unir:svg(`<path d="M2 10h6M12 10h6" ${S1}/><path d="M7 7l3 3-3 3M13 7l-3 3 3 3" ${S2}/>`),
 capa:svg(`<path d="M10 2l8 4-8 4-8-4z" ${S1}/><path d="M2 10l8 4 8-4M2 14l8 4 8-4" ${S2}/>`),
 sombrea:svg(`<path d="M3 3h14v14H3z" ${S1}/><path d="M3 9l6-6M3 15L15 3M5 17L17 5M11 17l6-6" ${S2}/>`),
 insert:svg(`<path d="M3 8h9v9H3z" ${S1}/><path d="M17 3l-7 7M10 6v4h4" ${S2}/>`),
 bloque:svg(`<path d="M3 5h11v11H3z" ${S1}/><path d="M16 2v6M13 5h6" ${S2}/>`),
 igualar:svg(`<path d="M4 3h9v5H4zM8.500 8v3h-2v6h4v-6h-2" ${S1}/><path d="M15 5h2v5h-3" ${S2}/>`),
 propied:svg(`<path d="M3 3h14v14H3z" ${S1}/><path d="M6 7h3M11 7h3M6 10.500h3M11 10.500h3M6 14h3M11 14h3" ${S2}/>`),
 textom:svg(`<path d="M3 16L7 4l4 12M4.500 12h5" ${S1}/><path d="M13 6h5M13 10h5M13 14h5" ${S2}/>`),
 texto:svg(`<path d="M5 16l5-12 5 12M6.800 12h6.400" ${S1}/><path d="M3 18h14" ${S2}/>`),
 estilot:svg(`<path d="M2 14L6 4l4 10M3.300 11h5.400" ${S1}/><path d="M12 17l5-9M12 17v-3" ${S2}/>`),
 acolin:svg(`<path d="M3 4v9M17 4v9" ${S1}/><path d="M3 10h14M5.500 8L3 10l2.500 2M14.500 8l2.500 2-2.500 2" ${S2}/>`),
 acoali:svg(`<path d="M3 11l4 5M12 3l4 5" ${S1}/><path d="M5 13.500l9-8M8 13l-3 .5.500-3M11 6l3-.5-.500 3" ${S2}/>`),
 acoang:svg(`<path d="M3 16h14M3 16L13 3" ${S1}/><path d="M13 16a10 10 0 00-3.800-7.800" ${S2}/>`),
 acorad:svg(`<circle cx="9" cy="11" r="6.500" ${S1}/><path d="M9 11l8-8M9 11l1-3.500M9 11l3.500-1" ${S2}/>`),
 acodia:svg(`<circle cx="10" cy="10" r="7" ${S1}/><path d="M5 15L15 5M5 15l.5-3.500M5 15l3.500-.5" ${S2}/>`),
 acocon:svg(`<path d="M2 5v9M10 5v9M18 5v9" ${S1}/><path d="M2 10h16M4 8.500L2 10l2 1.500M16 8.500l2 1.500-2 1.500" ${S2}/>`),
 acobas:svg(`<path d="M3 3v14M10 9v8M17 3v14" ${S1}/><path d="M3 6h14M3 12h7" ${S2}/>`),
 estiloc:svg(`<path d="M2 4v7M13 4v7" ${S1}/><path d="M2 7h11M12 17l5-6M12 17v-3" ${S2}/>`),
 directriz:svg(`<path d="M3 17l7-9h7" ${S1}/><path d="M3 17l1-4M3 17l3.700-1.500" ${S2}/>`),
 tabla:svg(`<path d="M2.500 4h15v12h-15z" ${S1}/><path d="M2.500 8h15M2.500 12h15M7.500 8v8M12.500 8v8" ${S2}/>`),
 vgraf:svg(`<path d="M2 3h16v14H2z" ${S1}/><path d="M5 6h7v8H5z" ${S2}/>`),
 espm:svg(`<path d="M2 3h16v14H2z" ${S1}/><path d="M5 6h10v8H5z" fill="#4db7ea55" stroke="#4db7ea" stroke-width="2"/>`),
 espp:svg(`<path d="M2 3h16v14H2z" fill="#4db7ea55" stroke="currentColor" stroke-width="1.500"/><path d="M6 7h8v6H6z" ${S1}/>`),
 pagina:svg(`<path d="M4 2h8l4 4v12H4z" ${S1}/><path d="M7 10h6M7 13h6" ${S2}/>`),
 trazar:svg(`<path d="M5 8V3h10v5M3 8h14v6H3z" ${S1}/><path d="M5 12h10v6H5z" ${S2}/>`),
 area:svg(`<path d="M3 5l6-2 8 5-3 9H5z" ${S1}/><path d="M7 12l6-5M7 8v4h4" ${S2}/>`),
 refent:svg(`<path d="M4 4v5a6 6 0 0012 0V4M4 7h3.500M12.500 7H16" ${S1}/><path d="M7.500 4v5a2.500 2.500 0 005 0V4M4 4h3.500M12.500 4H16" ${S2}/>`),
 linea:svg(`<path d="M4 16L16 4" ${S1}/><path d="M2.5 14.5h3v3h-3zM14.5 2.5h3v3h-3z" ${S2}/>`),
 circulo:svg(`<circle cx="10" cy="10" r="7" ${S1}/><path d="M10 10l5-5" ${S2}/><circle cx="10" cy="10" r="1.3" fill="#4db7ea"/>`),
 rectang:svg(`<path d="M3 5h14v10H3z" ${S1}/><path d="M1.6 13.6h2.8v2.8H1.6zM15.6 3.6h2.8v2.8h-2.8z" ${S2}/>`),
 borra:svg(`<path d="M3 14L12 4l5 4-8 9H5z" ${S1}/><path d="M7.5 9l5 4.4" ${S2}/>`),
 dist:svg(`<path d="M2 7h16v6H2z" ${S1}/><path d="M5 7v3M8 7v3M11 7v3M14 7v3" ${S2}/>`),
 unid:svg(`<path d="M3 3v14h14z" ${S1}/><path d="M6 10v4h4z" ${S2}/>`),
 nuevo:svg(`<path d="M5 2h7l4 4v12H5z" ${S1}/><path d="M12 2v4h4" ${S1}/>`),
 guardar:svg(`<path d="M3 3h11l3 3v11H3z" ${S1}/><path d="M6 3h7v4H6zM6 11h8v6H6z" ${S2}/>`),
 deshacer:svg(`<path d="M4 8h8a4 4 0 010 8H8" ${S1}/><path d="M7 4.5L3.5 8 7 11.5" ${S1}/>`),
 rehacer:svg(`<path d="M16 8H8a4 4 0 000 8h4" ${S1}/><path d="M13 4.5L16.500 8 13 11.500" ${S1}/>`),
 mano:svg(`<path d="M10 2v16M2 10h16M10 2L8 4.500M10 2l2 2.500M10 18l-2-2.500M10 18l2-2.500M2 10l2.500-2M2 10l2.500 2M18 10l-2.500-2M18 10l-2.500 2" ${S1}/>`),
 ext:svg(`<circle cx="8.500" cy="8.500" r="5.500" ${S1}/><path d="M12.500 12.500L18 18" ${S1}/><path d="M6 8V6h2M11 9v2H9" ${S2}/>`),
 vent:svg(`<circle cx="8.500" cy="8.500" r="5.500" ${S1}/><path d="M12.500 12.500L18 18" ${S1}/><path d="M6 6.500h5v4H6z" ${S2}/>`),
 prev:svg(`<circle cx="8.500" cy="8.500" r="5.500" ${S1}/><path d="M12.500 12.500L18 18" ${S1}/><path d="M11 8.500H6M8 6.500l-2 2 2 2" ${S2}/>`),
 regen:svg(`<path d="M16 10a6 6 0 11-2-4.500" ${S1}/><path d="M14.500 2v4h-4" ${S2}/>`)
};

/* ======================================================================
   Simulador didáctico de AutoCAD 2026: geometría 2D, línea de comandos, selección y vista.
   Los mensajes siguen los textos de la versión en español.
   Los comandos son generadores: cada «yield» es una solicitud de la línea de comandos.
   ====================================================================== */
const D2=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const ALIAS={L:'LINEA',C:'CIRCULO',REC:'RECTANG',B:'BORRA',Z:'ZOOM',E:'ENCUADRE',RG:'REGEN',DI:'DIST',UNS:'UNIDADES',H:'H',RE:'REDIBUJA',
 _LINE:'LINEA',_CIRCLE:'CIRCULO',_RECTANG:'RECTANG',_ERASE:'BORRA',_ZOOM:'ZOOM',_PAN:'ENCUADRE',_REGEN:'REGEN',_DIST:'DIST',_UNITS:'UNIDADES',_U:'H',_REDO:'REHACER',_NEW:'NUEVO',_QSAVE:'GUARDARR',_SAVEAS:'GUARDARCOMO',DELETE:'BORRA',RECTANGLE:'RECTANG',DDUNITS:'UNIDADES'};
const CMDS=['LINEA','CIRCULO','RECTANG','BORRA','ZOOM','ENCUADRE','REGEN','REDIBUJA','DIST','UNIDADES','H','REHACER','NUEVO','GUARDARR','GUARDARCOMO'];
const LUN=['Milímetros','Centímetros','Metros','Pulgadas','Sin unidad'];
const PREC=['0','0.0','0.00','0.000','0.0000'];
const TPL=['acad.dwt','acad3D.dwt','acadiso.dwt','acadiso3D.dwt'];

/* ---- comparaciones ---- */
function segDist(p,[a,b]){const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l)):0;return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)}
function segInBox([a,b],[x0,y0,x1,y1]){ // Liang-Barsky
  let t0=0,t1=1;const d=[b[0]-a[0],b[1]-a[1]];
  for(const[p,q]of[[-d[0],a[0]-x0],[d[0],x1-a[0]],[-d[1],a[1]-y0],[d[1],y1-a[1]]]){
    if(p===0){if(q<0)return false}else{const r=q/p;if(p<0){if(r>t1)return false;if(r>t0)t0=r}else{if(r<t0)return false;if(r<t1)t1=r}}}
  return true}
const near=(a,b,t=.01)=>Math.abs(a-b)<=t;
const nearP=(p,x,y,t=.01)=>near(p[0],x,t)&&near(p[1],y,t);
const hasSeg=(E,a,b)=>E.some(e=>entSegs(e.t==='circle'?{t:''}:e).some(s=>nearP(s[0],...a)&&nearP(s[1],...b)||nearP(s[1],...a)&&nearP(s[0],...b)));

/* ---- ventana ---- */
const rb=(c,ic,t)=>`<button type="button" data-ac="${c}" title="${t} · ${c}">${IC[ic]}<span>${t}</span></button>`;
const PNL={
 dib:['Dibujo',[['LINEA','linea','Línea'],['CIRCULO','circulo','Círculo'],['RECTANG','rectang','Rectángulo']]],
 dib2:['Dibujo',[['LINEA','linea','Línea'],['POL','pol','Polilínea'],['CIRCULO','circulo','Círculo'],['ARCO','arco','Arco'],['RECTANG','rectang','Rectángulo'],['POLIGONO','poligono','Polígono'],['ELIPSE','elipse','Elipse']]],
 borra:['Modificar',[['BORRA','borra','Borrar']]],
 mod:['Modificar',[['DESPLAZA','desplaza','Desplazar'],['COPIA','copia','Copiar'],['GIRA','gira','Girar'],['SIMETRIA','simetria','Simetría'],['ESCALA','escala','Escala'],['ESTIRA','estira','Estirar'],['RECORTA','recorta','Recortar'],['ALARGA','alarga','Alargar'],['EMPALME','empalme','Empalme'],['CHAFLAN','chaflan','Chaflán'],['DESFASE','desfase','Desfase'],['MATRIZRECTANG','matriz','Matriz rect.'],['MATRIZPOLAR','mpolar','Matriz polar'],['DESCOMP','descomp','Descomponer'],['UNIR','unir','Unir'],['BORRA','borra','Borrar']]],
 mod2:['Modificar',[['DESPLAZA','desplaza','Desplazar'],['COPIA','copia','Copiar'],['RECORTA','recorta','Recortar'],['ESTIRA','estira','Estirar'],['DESCOMP','descomp','Descomponer'],['BORRA','borra','Borrar']]],
 som:['Dibujo',[['SOMBREA','sombrea','Sombreado']]],
 blq:['Bloque',[['INSERT','insert','Insertar'],['BLOQUE','bloque','Crear']]],
 prop:['Propiedades',[['IGUALARPROP','igualar','Igualar prop.'],['PROPIEDADES','propied','Propiedades']]],
 tx:['Texto',[['TEXTOM','textom','Texto múlt.'],['TEXTO','texto','Texto línea'],['ESTILO','estilot','Estilo texto']]],
 cot:['Cotas',[['ACOLINEAL','acolin','Lineal'],['ACOALINEADA','acoali','Alineada'],['ACOANGULAR','acoang','Angular'],['ACORADIO','acorad','Radio'],['ACODIAMETRO','acodia','Diámetro'],['ACOCONTINUA','acocon','Continua'],['ACOLINEABASE','acobas','Línea base'],['ACOESTIL','estiloc','Estilo cota']]],
 dir:['Directrices y tablas',[['DIRECTRIZM','directriz','Directriz'],['TABLA','tabla','Tabla']]],
 pre:['Presentación',[['VMULT','vgraf','Ventana rect.'],['ESPACIOM','espm','Espacio modelo'],['ESPACIOP','espp','Espacio papel'],['PREPPAGINA','pagina','Config. página'],['TRAZAR','trazar','Trazar']]],
 util:['Utilidades',[['DIST','dist','Distancia'],['UNIDADES','unid','Unidades']]],
 util2:['Utilidades',[['DIST','dist','Distancia'],['AREA','area','Área'],['REFENT','refent','Refent']]],
 nav:['Navegar',[['ZOOM _E','ext','Extensión'],['ZOOM _W','vent','Ventana'],['ZOOM _P','prev','Previo'],['REGEN','regen','Regenerar']]],
 nav2:['Navegar',[['ZOOM _E','ext','Extensión'],['ZOOM _W','vent','Ventana']]]};
const SELR=(id,t,o)=>`<label class="sr">${t}<select id="${id}" aria-label="${t}">${o}</select></label>`;
const pan=k=>k==='cap'?`<div class="rp"><div>${rb('CAPA','capa','Prop. de capa')}<span class="lsel"><i id="acsw"></i>${SELR('aclay','Capa','')}</span></div><small>Capas</small></div>`:k==='col'?`<div class="rp"><div>${SELR('accol','Color',['PorCapa',...Object.keys(COL)].map(c=>`<option>${c}</option>`).join(''))}</div><small>Propiedades</small></div>`:`<div class="rp"><div${PNL[k][1].length>6?' class="cmp"':''}>${PNL[k][1].map(b=>rb(...b)).join('')}</div><small>${PNL[k][0]}</small></div>`;
function acWin(o={}){
  const T=['Inicio','Inserción','Anotar','Vista','Administrar','Salida',...(o.lay?['Presentación']:[])],tb=o.tab||'Inicio',pn=o.pn||['dib','borra','util','nav'],
   tg=[['grid','REJILLA','F7','Rejilla'],['orto','ORTO','F8','Modo Orto'],...(o.pol?[['polar','POLAR','F10','Rastreo polar'],['otrack','RASTREO','F11','Rastreo de referencia a objetos']]:[]),['osnap','REFENT','F3','Referencia a objetos'],['dyn','DIN','F12','Entrada dinámica'],...(o.lwt?[['lwt','GROSOR','','Mostrar grosor de línea']]:[]),...(o.esc?[['auto','ESC+','','Agregar escalas a los objetos anotativos al cambiar la escala de anotación']]:[])];
  return `<div class="sw acw" id="swwin">
  <div class="tit actit" data-zn="qat"><span class="lg">A</span>
   <span class="qat"><button type="button" data-ac="NUEVO" title="Nuevo (Ctrl+N)" aria-label="Nuevo">${IC.nuevo}</button><button type="button" data-ac="GUARDARR" title="Guardar (Ctrl+S)" aria-label="Guardar">${IC.guardar}</button><button type="button" data-ac="H" title="Deshacer (Ctrl+Z)" aria-label="Deshacer">${IC.deshacer}</button><button type="button" data-ac="REHACER" title="Rehacer (Ctrl+Y)" aria-label="Rehacer">${IC.rehacer}</button></span>
   <span class="doc" id="acdoc"></span></div>
  <div class="ribbon" data-zn="cinta"><div class="rtabs" aria-hidden="true">${T.map(t=>t===tb?`<b>${t}</b>`:`<span>${t}</span>`).join('')}</div>
   <div class="rpans">${pn.map(pan).join('')}</div><div class="acctx" id="acctx" hidden></div></div>
  <div class="ftabsa" data-zn="fichas"><span>Inicio</span><b id="acfile"></b><button type="button" data-ac="NUEVO" aria-label="Nuevo dibujo">+</button></div>
  <div class="gv acgv" id="gv" tabindex="0" role="application" aria-label="Área de dibujo de AutoCAD" data-zn="area"><canvas id="accv"></canvas>
   <span class="vpl">[−][Superior][Estructura alámbrica 2D]</span>
   <div class="vcube" data-zn="cubo" aria-hidden="true"><i>N</i><i>O</i><b>SUPERIOR</b><i>E</i><i>S</i></div>
   <div class="nbar" data-zn="nav"><button type="button" data-ac="ENCUADRE" title="Encuadre" aria-label="Encuadre">${IC.mano}</button><button type="button" data-ac="ZOOM _E" title="Zoom extensión" aria-label="Zoom extensión">${IC.ext}</button></div>
   <div class="dyn" id="acdyn" hidden></div></div>
  <div class="cli" data-zn="cli"><div class="clih" id="aclog" aria-live="polite"></div><label class="clir"><span id="acpr">Comando:</span><input id="accli" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Línea de comandos" placeholder="Escriba un comando"></label></div>
  <div class="mobile-keys" role="group" aria-label="Atajos del taller">
  <button type="button" data-cadkey="cancel">Esc</button>
  ${L.id==='navegar'?'<button type="button" data-cadkey="in" aria-label="Acercar">＋</button><button type="button" data-cadkey="out" aria-label="Alejar">−</button>':''}
  ${L.id==='seleccion'?'<button type="button" data-cadkey="shift" aria-pressed="false">Mayús</button><button type="button" data-cadkey="del">Supr</button>':''}

  <button type="button" data-cadkey="enter">Intro ↵</button>
  </div><div class="acsb" data-zn="estado"><span class="mt">${o.lay?'<button type="button" data-sp="M">Modelo</button><button type="button" data-sp="P">Presentación1</button>':'<b>Modelo</b><span>Presentación1</span>'}</span>${o.lay?'<span id="acmp" class="mp" hidden>PAPEL</span>':''}<span class="co" id="acco">0.00, 0.00</span>${o.lay||o.esc?`<span class="esl"><small>Escala</small><select id="acesc" aria-label="Escala">${ESCS.map(e=>`<option value="${e[1]}">${e[0]}</option>`).join('')}</select><button type="button" id="acvlk" hidden></button></span>`:''}<span class="tg">${tg.map(t=>`<button type="button" data-tg="${t[0]}" title="${t[3]}${t[2]?` (${t[2]})`:''}">${t[1]}</button>`).join('')}</span></div></div>`}
class Acad{
  constructor(o={}){
    this.o=o;this.on=o.on||(()=>{});this.gv=$('#gv');this.cv=$('#accv');this.cx=this.cv.getContext('2d');this.inp=$('#accli');
    this.DB={M:structuredClone(o.ents||[]),P:[]};this.sp='M';this.av=null;this.n=1;this.E.forEach(e=>e.id=this.n++);this.sel=new Set();
    this.name=o.name||'Dibujo1.dwg';this.dirty=false;this.saved=!!o.saved;
    this.un={type:'Decimales',prec:4,ins:'Milímetros',ang:'Grados decimales',...o.units};
    this.tg={grid:true,orto:false,osnap:true,dyn:true,polar:false,otrack:false,lwt:false,auto:false,...o.tg};this.setup(o);
    this.v={x:0,y:0,k:3};this.views=[];this.regK=3;this.U=[];this.Rd=[];this.log=[];
    this.gen=null;this.req=null;this.last='';this.cur=null;this.mouse=null;this.win=null;this.pan=null;this.typed=false;
    this.ac=new AbortController();const S={signal:this.ac.signal};
    this.bind(S);this.ro=new ResizeObserver(()=>this.size());this.ro.observe(this.gv);this.size();
    if(o.view)this.setView(...o.view);else this.extents(.8);
    this.views=[];this.regK=o.regK||this.v.k;this.sync();this.write(o.msg||'');this.draw();
    L.st.undoAction=()=>this.run('H')}
  get E(){return this.sp==='P'&&!this.av?this.DB.P:this.DB.M}
  set E(v){this.DB[this.sp==='P'&&!this.av?'P':'M']=v}
  dispose(){clearTimeout(this.ht);this.ac.abort();this.ro.disconnect();cancelAnimationFrame(this.raf)}
  /* vista */
  size(){const r=this.gv.getBoundingClientRect(),d=devicePixelRatio||1;this.W=Math.max(1,r.width);this.H=Math.max(1,r.height);this.cv.width=this.W*d;this.cv.height=this.H*d;this.dpr=d;
    if(this.fit){const f=this.fit;this.setView(...f);this.fit=f}this.draw()}
  S0(p){return[(p[0]-this.v.x)*this.v.k+this.W/2,this.H/2-(p[1]-this.v.y)*this.v.k]}
  M0(x,y){return[(x-this.W/2)/this.v.k+this.v.x,(this.H/2-y)/this.v.k+this.v.y]}
  S(p){const v=this.av&&this.vpA();return this.S0(v?[v.x+v.w/2+(p[0]-v.cx)*v.sc,v.y+v.h/2+(p[1]-v.cy)*v.sc]:p)}
  M(x,y){const p=this.M0(x,y),v=this.av&&this.vpA();return v?[(p[0]-v.x-v.w/2)/v.sc+v.cx,(p[1]-v.y-v.h/2)/v.sc+v.cy]:p}
  setView(x0,y0,x1,y1){const w=Math.max(x1-x0,1e-6),h=Math.max(y1-y0,1e-6),v=this.av&&this.vpA();if(v){if(!v.lk){v.cx=(x0+x1)/2;v.cy=(y0+y1)/2;v.sc=Math.min(v.w/w,v.h/h);this.uiProps()}this.draw();return}
    this.v={x:(x0+x1)/2,y:(y0+y1)/2,k:Math.min(this.W/w,this.H/h)};this.fit=[x0,y0,x1,y1];if(this.sp==='M')this.mv=this.v;this.draw()}
  push(){this.views.push({...this.v});if(this.views.length>30)this.views.shift()}
  extents(m=.95){const b=entBox(this.sp==='P'&&!this.av?[...this.E,{t:'pl',z:1,p:[[0,0],[this.pg.w,this.pg.h]]}]:this.E.filter(e=>this.vis(e)))||[0,0,420,297],w=(b[2]-b[0])*(1/m-1)/2,h=(b[3]-b[1])*(1/m-1)/2;this.setView(b[0]-w,b[1]-h,b[2]+w,b[3]+h)}
  zoomAt(x,y,f){const q=this.av&&this.vpA();if(q&&!q.lk){const a=this.M(x,y);q.sc*=f;const b=this.M(x,y);q.cx+=a[0]-b[0];q.cy+=a[1]-b[1];this.uiProps();this.draw();return}const a=this.M0(x,y);this.v.k=Math.min(5e3,Math.max(.002,this.v.k*f));const b=this.M0(x,y);if(this.sp==='M')this.mv=this.v;this.v.x+=a[0]-b[0];this.v.y+=a[1]-b[1];this.fit=null;this.draw()}
  /* registro */
  write(t){if(t){this.log.push(...String(t).split('\n'));this.log=this.log.slice(-60)}const e=$('#aclog');e.innerHTML=this.log.slice(-3).map(l=>`<div>${esc(l)}</div>`).join('')}
  prompt(){$('#acpr').textContent=this.req?`${this.cmd} ${this.req.p}`:'Comando:';this.inp.placeholder=this.req?'':'Escriba un comando';this.gv.classList.toggle('panm',this.cmd==='ENCUADRE');this.dynBox()}
  fmt(v){return v.toFixed(this.un.prec)}
  sync(){const n=this.name+(this.dirty?'*':'');$('#acfile').textContent=n.replace('.dwg','');$('#acdoc').textContent='Autodesk AutoCAD 2026   '+this.name;
    document.querySelectorAll('[data-tg]').forEach(b=>{b.classList.toggle('cur',this.tg[b.dataset.tg]);b.setAttribute('aria-pressed',this.tg[b.dataset.tg])})}
  /* historial del dibujo */
  historySnapshot(){
    const {DB,LY,cl,ltl,B,un}=this;
    return structuredClone({DB,LY,cl,ltl,B,un})
  }
  snap(state=this.historySnapshot()){this.U.push(state);if(this.U.length>80)this.U.shift();this.Rd=[]}
  moveHistory(from,to,event){
    if(!from.length)return;
    to.push(this.historySnapshot());
    Object.assign(this,from.pop());
    if(this.av&&!this.DB.P.some(e=>e.id===this.av))this.av=null;
    this.sel.clear();this.touch(event);this.coords()
  }
  add(e){this.snap();e.id=this.n++;e.ly??=this.cl;if(this.ccol!=='PorCapa')e.col=this.ccol;this.E.push(e);this.touch('add',e);return e}
  touch(w,i){this.dirty=true;this.sync();this.uiProps();this.draw();this.on(w,i)}
  /* comandos */
  run(txt){
    if(this.gv.querySelector('.acdlg'))return;
    const[c0,...ar]=txt.trim().toUpperCase().split(/\s+/),raw=c0.replace(/^'/,''),name=ALIAS[raw]||(CMDS.includes(raw)?raw:'');
    if(this.gen)this.cancel(true);
    this.write('Comando: '+txt.trim().toUpperCase());
    if(!name){this.write(`Comando "${raw}" desconocido. Pulse F1 para obtener ayuda.`);this.on('unknown',raw);this.prompt();return}
    this.cmd=name;if(name!=='H'&&name!=='REHACER')this.last=txt.trim();this.on('start',name);
    this.gen=this['c'+name]();this.step(undefined);
    for(const a of ar)if(this.gen)this.answer({txt:a.replace(/^_/,'')})}
  step(v){let r;try{r=this.gen.next(v)}catch(e){this.gen=null;throw e}
    if(r.done){const c=this.cmd;this.fin();this.gen=null;this.req=null;this.cmd='';this.win=null;this.on('end',c)}else this.req=r.value;
    this.prompt();this.draw()}
  fin(){this.ovr=null;this.acq=[];this.fen=null;this.trk=[];this.bar()}
  answer(a){const q=this.req;if(!q)return;this.ovr=null;this.acq=[];this.fen=null;if(a.pt)this.lastP=a.pt;this.step(a)}
  cancel(silent){const was=!!this.gen;if(was){this.gen.return();this.fin();this.gen=null;this.req=null;const c=this.cmd;this.cmd='';this.write('*Cancelar*');if(!silent)this.on('cancel',c)}
    this.win=null;this.inp.value='';this.typed=false;if(!silent)this.sel.clear();this.uiProps();this.prompt();this.draw();return was}
  submit(){ // texto o Intro vacío en la línea de comandos
    const t=this.req?.str?this.inp.value:this.inp.value.trim(),dyn=this.typed&&this.tg.dyn;this.inp.value='';this.typed=false;
    if(!this.gen){if(t)this.run(t);else if(this.last){this.on('repeat',this.last);this.run(this.last)}return}
    this.write(`${this.req.p} ${t}`);
    if(this.req.str&&t.trim()){this.answer({str:t});return}
    if(!t.trim()){this.answer({enter:1});return}
    const ov=OVR[t.toUpperCase().replace(/^_/,'')];if(ov&&this.req.k==='pt'){this.ovr=ov;this.on('ovr',ov);this.prompt();return}
    const p=this.parse(t,dyn);
    if(p&&(this.req.k==='ent'||this.req.k==='sel')){const s=this.S(p),h=this.pick(...s);if(this.req.k==='ent')this.answer({ent:h,at:p});else if(h)this.select([h],0,'clic');else this.write('0 encontrados')}
    else if(p){if(t[0]==='#')this.on('abs',p);this.answer({pt:p,typed:t})}
    else if(/^[+-]?[\d.]+$/.test(t)){const v=+t,b=this.req.base;
      if(this.req.num)this.answer({val:v});
      else if(b&&this.mouse){const m=this.aim(),d=D2(m,b)||1;this.on('direct',v);this.answer({pt:[b[0]+(m[0]-b[0])/d*v,b[1]+(m[1]-b[1])/d*v],typed:t})} // distancia directa
      else{this.write('Punto no válido.');this.prompt()}}
    else this.answer({txt:t.toUpperCase()})}
  parse(t,dyn){const b=this.lastP||[0,0];let m,rel=t[0]==='@'||(dyn&&this.req.base&&t[0]!=='#');t=t.replace(/^[@#]/,'');
    const n='([+-]?\\d*\\.?\\d+)',o=rel?b:[0,0];
    if(m=t.match(new RegExp(`^${n},${n}$`)))return[o[0]+ +m[1],o[1]+ +m[2]];
    if(m=t.match(new RegExp(`^${n}<${n}$`))){const a=m[2]*Math.PI/180;return[o[0]+m[1]*Math.cos(a),o[1]+m[1]*Math.sin(a)]}
    return null}
  *cLINEA(){const id=[];let a=yield{p:'Precise primer punto:',k:'pt'};if(!a.pt)return;const P=[a.pt];
    for(;;){a=yield{p:P.length>2?'Precise siguiente punto o [Cerrar/desHacer]:':'Precise punto siguiente o [desHacer]:',k:'pt',base:P.at(-1),pv:'line'};
      if(a.enter)return;
      if(a.pt){this.add({t:'line',a:P.at(-1),b:a.pt});id.push(this.E.at(-1).id);P.push(a.pt)}
      else if(a.txt==='C'&&P.length>2){this.add({t:'line',a:P.at(-1),b:P[0]});this.on('close');return}
      else if((a.txt==='H'||a.txt==='U')&&id.length){const k=id.pop();this.snap();this.E=this.E.filter(e=>e.id!==k);P.pop();this.lastP=P.at(-1);this.touch('undo')}
      else this.write('Punto no válido.')}}
  *cBORRA(){if(!this.sel.size)for(;;){const a=yield{p:'Designe objetos:',k:'sel'};if(a.enter)break}
    if(!this.sel.size)return;this.snap();const s=this.E.filter(e=>this.sel.has(e.id));this.E=this.E.filter(e=>!this.sel.has(e.id));this.sel.clear();this.touch('erase',s)}
  *cZOOM(){const a=yield{p:'Precise esquina de ventana, indique un factor de escala (nX o nXP), o [Todo/Centro/Dinámico/Extensión/Previo/EScala/Ventana/Objeto] <tiempo real>:',k:'raw'};
    let t=a.txt||'',p=a.raw||a.pt;if(a.enter){this.write('Usa la rueda del ratón para el zoom en tiempo real.');return}
    if(t==='V'||t==='W'){p=(yield{p:'Precise primera esquina:',k:'raw'});p=p.raw||p.pt;if(!p)return}
    if(p){let q=yield{p:'Precise esquina opuesta:',k:'raw',base:p,pv:'zwin'};q=q.raw||q.pt;if(!q||q[0]===p[0]||q[1]===p[1])return;this.push();this.setView(Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1]));this.on('zoom','V');return}
    let m;if(t==='E'||t==='T'||t==='A'){this.push();this.extents(.97);this.regen();this.on('zoom',t==='E'?'E':'T')}
    else if(t==='P'){const v=this.views.pop();if(v){this.v=v;this.fit=null;this.on('zoom','P')}else this.write('No hay ninguna vista anterior guardada.')}
    else if(t==='O'){const s=this.E.filter(e=>this.sel.has(e.id));if(!s.length){this.write('Selecciona antes un objeto.');return}const b=entBox(s),g=Math.max(b[2]-b[0],b[3]-b[1])*.05;this.push();this.setView(b[0]-g,b[1]-g,b[2]+g,b[3]+g);this.on('zoom','O')}
    else if(m=t.match(/^([\d.]+)X$/)){this.push();this.v.k*=+m[1]||1;this.fit=null;this.on('zoom','S')}
    else this.write('Opción no disponible en el simulador: usa Extensión, Previo, Ventana u Objeto.')}
  *cENCUADRE(){this.push();for(;;){const a=yield{p:'Pulse Esc o Intro para salir. Arrastre para encuadrar.',k:'pan'};if(a.enter)return}}
  *cREGEN(){this.regen();this.write('Regenerando modelo.');this.on('regen')}
  *cREDIBUJA(){this.draw()}
  *cDIST(){let a=yield{p:'Precise primer punto:',k:'pt'};if(!a.pt)return;const p=a.pt;a=yield{p:'Especifique segundo punto o [puntos Múltiples]:',k:'pt',base:p,pv:'line'};if(!a.pt)return;const q=a.pt,d=D2(p,q);let g=Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI;if(g<0)g+=360;
    this.write(`Distancia = ${this.fmt(d)}, Ángulo en el plano XY = ${Math.round(g)}, Ángulo a partir del plano XY = 0\nIncremento X = ${this.fmt(q[0]-p[0])}, Incremento Y = ${this.fmt(q[1]-p[1])}, Incremento Z = ${this.fmt(0)}`);this.on('dist',{p,q,d})}
  *cH(){if(!this.U.length){this.write('No hay nada que deshacer.');return}this.moveHistory(this.U,this.Rd,'undo')}
  *cREHACER(){if(!this.Rd.length){this.write('No hay nada que rehacer.');return}this.moveHistory(this.Rd,this.U,'redo')}
  regen(){this.regK=this.v.k;this.draw()}
  /* cuadros de diálogo */
  dialog(t,html,ok,okl='Aceptar',op={}){if(!op.over)this.gv.querySelectorAll('.acdlg').forEach(x=>x.remove());const d=document.createElement('form');d.className='acdlg '+(op.cls||'');d.setAttribute('role','dialog');d.setAttribute('aria-label',t);
    d.innerHTML=`<div class="dh"><span>${t}</span><button type="button" data-dx aria-label="Cerrar">✕</button></div><div class="db">${html}</div><div class="df"><button type="submit" class="pri">${okl}</button>${op.nc?'':'<button type="button" data-dx>Cancelar</button>'}</div>`;
    const close=()=>{d.remove();this.gv.focus({preventScroll:true});this.prompt()};
    d.addEventListener('submit',e=>{e.preventDefault();if(ok(new FormData(d))!==false)close()});
    d.addEventListener('click',e=>{e.stopPropagation();if(e.target.closest('[data-dx]')){if(!op.nc)this.write('*Cancelar*');close()}});
    for(const ev of['pointerdown','pointermove','pointerup','wheel','dblclick'])d.addEventListener(ev,e=>e.stopPropagation());
    d.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){this.write('*Cancelar*');close()}});
    this.gv.append(d);(d.querySelector('.db input[type=text]:not([readonly]),.db select,.db input')||d.querySelector('.pri')).focus({preventScroll:true});return d}
  *cNUEVO(){this.dialog('Seleccionar plantilla',`<p>Buscar en: <b>Template</b></p><div class="tl">${TPL.map(t=>`<label><input type="radio" name="t" value="${t}"${t==='acad.dwt'?' checked':''}> ${t}</label>`).join('')}</div><p class="small">Tipo de archivos: Plantilla de dibujo (*.dwt)</p>`,f=>{
      const t=f.get('t'),iso=/iso/.test(t);this.DB={M:[],P:[]};this.sp='M';this.av=null;this.U=[];this.Rd=[];this.sel.clear();this.name='Dibujo2.dwg';this.saved=false;this.dirty=false;this.tpl=t;
      this.un={type:'Decimales',prec:4,ins:iso?'Milímetros':'Pulgadas',ang:'Grados decimales'};this.setView(...(iso?[0,0,420,297]:[0,0,12,9]));this.regen();this.sync();this.write(`Dibujo nuevo a partir de ${t}`);this.on('new',t)},'Abrir')}
  *cUNIDADES(){const u=this.un,op=(l,v)=>l.map(x=>`<option${x===v?' selected':''}>${x}</option>`).join('');
    this.dialog('Unidades de dibujo',`<div class="ug"><fieldset><legend>Longitud</legend><label>Tipo:<select name="type">${op(['Arquitectura','Científico','Decimales','Fraccionario','Ingeniería'],u.type)}</select></label><label>Precisión:<select name="prec">${op(PREC,PREC[u.prec])}</select></label></fieldset><fieldset><legend>Ángulo</legend><label>Tipo:<select name="ang">${op(['Grados decimales','Grad/min/seg','Radianes'],u.ang)}</select></label></fieldset></div><fieldset><legend>Escala de inserción</legend><label>Unidades de escala del contenido insertado:<select name="ins">${op(LUN,u.ins)}</select></label></fieldset>`,f=>{
      this.snap();this.un={type:f.get('type'),prec:PREC.indexOf(f.get('prec')),ang:f.get('ang'),ins:f.get('ins')};this.touch('units',this.un);this.coords()})}
  *cGUARDARR(){if(this.saved){this.dirty=false;this.sync();this.write('Guardado simulado de '+this.name+'. El taller no crea archivos en tu equipo.');this.on('save',this.name)}else yield*this.cGUARDARCOMO()}
  *cGUARDARCOMO(){this.dialog('Guardar dibujo como',`<p class="small">Práctica de guardado. Para crear el archivo real, usa AutoCAD.</p><label class="fl">Nombre de archivo:<input type="text" name="n" value="${esc(this.name)}"></label><label class="fl">Tipo de archivos:<select name="t"><option value="dwg">AutoCAD 2018 Dibujo (*.dwg)</option><option value="dwg13">AutoCAD 2013/LT2013 Dibujo (*.dwg)</option><option value="dwt">Plantilla de dibujo de AutoCAD (*.dwt)</option><option value="dxf">AutoCAD 2018 DXF (*.dxf)</option></select></label>`,f=>{
      const n=f.get('n').trim().replace(/\.(dwg|dwt|dxf)$/i,''),x=f.get('t').slice(0,3);if(!n||/[\\/:*?"<>|]/.test(n)){toast('Escribe un nombre sin los símbolos \\ / : * ? " < > |');return false}
      this.name=n+'.'+x;this.saved=true;this.dirty=false;this.sync();this.write('Guardado simulado de '+this.name+'. El taller no crea archivos en tu equipo.');this.on('save',this.name)},'Guardar')}
  /* selección */
  pick(x,y){const p=this.M(x,y),t=7/this.Kx();let b=null,d=t;for(const e of this.E)if(this.free(e))for(const s of entSegs(e)){const q=segDist(p,s);if(q<=d){d=q;b=e}}
    if(!b)for(const e of this.E)if(this.free(e)&&(e.t==='text'&&inPoly(p,txtBox(e))||e.t==='dim'&&inPoly(p,txtBox({t:'text',...dimGeo(e).T}))||e.t==='ldr'&&inPoly(p,txtBox({t:'text',...ldrGeo(e).T}))||e.t==='tab'&&inPoly(p,entSegs(e).map(s=>s[0]))))b=e;
    if(!b&&(this.req?.k==='sel'||this.req?.k==='ent'&&!this.req.fence||!this.req))for(const e of this.E)if(e.t==='hatch'&&this.free(e)&&inPoly(p,e.lp[0])&&!e.lp.slice(1).some(l=>inPoly(p,l)))b=e;return b}
  select(list,sub,how){const n0=this.sel.size;for(const e of list)sub?this.sel.delete(e.id):this.sel.add(e.id);
    if(this.req?.k==='sel'){this.write(`Designe objetos: ${list.length} encontrado${list.length===1?'':'s'}${n0&&!sub?`, ${this.sel.size} total`:''}`)}
    this.on('select',{list,sub,how,all:this.E.filter(e=>this.sel.has(e.id))});this.uiProps();if(this.req?.now&&list.length)this.answer({sel:1});this.draw()}
  endWin(b,sub){const a=this.win.a,cr=b[0]<a[0],R=[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])];this.win=null;this.cap=cr?R:null;
    const inB=p=>p[0]>=R[0]&&p[0]<=R[2]&&p[1]>=R[1]&&p[1]<=R[3];
    this.select(this.E.filter(e=>{if(!this.free(e))return false;const s=entSegs(e);return !s.length?false:cr?s.some(q=>segInBox(q,R)):s.every(q=>inB(q[0])&&inB(q[1]))}),sub,cr?'captura':'ventana')}
  coords(){const p=this.cur||[0,0];$('#acco').textContent=`${this.fmt(p[0])}, ${this.fmt(p[1])}`}
  dynBox(){const d=$('#acdyn'),show=this.tg.dyn&&this.mouse&&(this.req||this.typed)&&this.req?.k!=='pan';d.hidden=!show;if(!show)return;
    const b=this.req?.base,t=this.typed?this.inp.value:b&&this.cur&&this.req.k==='pt'?this.fmt(D2(this.cur,b)):'';
    d.innerHTML=`<span>${esc(this.req?this.req.p.length>62?this.req.p.slice(0,46)+'…':this.req.p:'Comando:')}</span>${t?`<b>${esc(t)}</b>`:''}`;
    d.style.left=Math.max(4,Math.min(this.mouse[0]+18,this.W-d.offsetWidth-6))+'px';d.style.top=Math.max(4,Math.min(this.mouse[1]+20,this.H-d.offsetHeight-6))+'px'}
  toggle(k){this.tg[k]=!this.tg[k];if(this.tg[k]&&k==='orto')this.tg.polar=false;if(this.tg[k]&&k==='polar')this.tg.orto=false;this.sync();this.write(`<${{grid:'Rejilla',orto:'Orto',osnap:'Refent',dyn:'Entrada dinámica',polar:'Rastreo polar',otrack:'Rastreo de referencia a objetos',lwt:'Grosor de línea',auto:'Escalas automáticas'}[k]} ${this.tg[k]?'activada':'desactivada'}>`);this.on('toggle',k);this.draw()}
  bind(S){const g=this.gv,pos=e=>{const r=g.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};let mid=0,wh=0;
    g.addEventListener('wheel',e=>{e.preventDefault();if(e.timeStamp-wh>600)this.push();wh=e.timeStamp;const f=e.deltaY<0?1.2:1/1.2;this.zoomAt(...pos(e),f);this.on('wheel',f>1?1:-1)},{...S,passive:false});
    g.addEventListener('contextmenu',e=>{e.preventDefault();if(this.gen)this.submit()},S);
    g.addEventListener('pointerdown',e=>{if(e.target.closest('button,.acdlg'))return;if(g.querySelector('.acdlg'))return;const p=pos(e);g.focus({preventScroll:true});this.mouse=p;
      if(e.button===1||e.button===0&&this.req?.k==='pan'){e.preventDefault();if(e.button===1){if(e.timeStamp-mid<450){mid=0;this.push();this.extents(.97);this.regen();this.on('zoom','E');return}mid=e.timeStamp;this.push()}
        const vp=this.av&&this.vpA();this.pan={p,v:{...this.v},m:0,vp:vp&&!vp.lk?{v:vp,cx:vp.cx,cy:vp.cy}:null};g.setPointerCapture(e.pointerId);return}
      if(e.button!==0)return;const q=this.cur=this.aim(),k=this.req?.k;
      if(k==='pt'){this.write(this.req.p);this.answer({pt:q});return}
      if(k==='raw'){this.answer({raw:this.M(...p)});return}
      if(k==='str')return;
      if(k==='ent'){const h=this.pick(...p),at=this.M(...p);if(h||!this.req.fence){this.answer({ent:h,at,shift:(e.shiftKey||this.touchShift)});return}if(this.fen){const f=[this.fen,at];this.fen=null;this.answer({fence:f})}else this.fen=at;this.draw();return}
      if(!this.gen&&this.sel.size&&!(e.shiftKey||this.touchShift))for(const o of this.selE()){const i=gripPts(o).findIndex(g=>{const s=this.S(g);return Math.hypot(s[0]-p[0],s[1]-p[1])<7});if(i>=0&&!['hatch','tab'].includes(o.t)){this.gr={e:structuredClone(o),i,p:gripPts(o)[i]};this.sel.clear();this.cmd='';this.gen=this.cGRIP();this.step(undefined);return}}
      if(this.win){this.endWin(this.M(...p),(e.shiftKey||this.touchShift));return}
      const h=this.pick(...p);if(h){this.select([h],(e.shiftKey||this.touchShift),'clic');return}
      this.win={a:this.M(...p),p};g.setPointerCapture(e.pointerId);this.draw()},S);
    g.addEventListener('pointermove',e=>{const p=pos(e);this.mouse=p;
      if(this.pan?.vp){const o=this.pan.vp,K=this.v.k*o.v.sc;o.v.cx=o.cx-(p[0]-this.pan.p[0])/K;o.v.cy=o.cy+(p[1]-this.pan.p[1])/K;this.pan.m=99}else if(this.pan){this.v.x=this.pan.v.x-(p[0]-this.pan.p[0])/this.v.k;this.v.y=this.pan.v.y+(p[1]-this.pan.p[1])/this.v.k;this.fit=null;this.pan.m=Math.max(this.pan.m,Math.hypot(p[0]-this.pan.p[0],p[1]-this.pan.p[1]))}
      this.cur=this.aim();this.hover();this.coords();this.dynBox();this.draw()},S);
    g.addEventListener('pointerup',e=>{if(this.pan){if(this.pan.m>12)this.on('pan');this.pan=null;return}
      if(this.win&&e.button===0){const p=pos(e);if(Math.hypot(p[0]-this.win.p[0],p[1]-this.win.p[1])>8)this.endWin(this.M(...p),(e.shiftKey||this.touchShift))}},S);
    g.addEventListener('pointercancel',()=>{this.pan=null;this.win=null;this.draw()},S);
    g.addEventListener('pointerleave',()=>{if(!this.pan&&!this.win){this.mouse=null;this.dynBox();this.draw()}},S);
    g.addEventListener('dblclick',e=>{if(g.querySelector('.acdlg')||this.gen||e.target.closest('button'))return;const p=pos(e);this.win=null;const h=this.pick(...p);if(h&&(['text','ldr','dim','tab'].includes(h.t)||h.t==='grp'&&h.at)){this.sel.clear();this.editT(h);return}
      if(this.sp==='P'){const q=this.M0(...p),v=this.DB.P.find(v=>v.t==='vp'&&q[0]>v.x&&q[0]<v.x+v.w&&q[1]>v.y&&q[1]<v.y+v.h);if(v?v.id!==this.av:this.av)this.goVp(v||null)}this.draw()},S);
    const sw=$('#swwin');
    sw.addEventListener('click',e=>{
      const button=e.target.closest('[data-cadkey]'),key=button?.dataset.cadkey;
      if(!key || L.st.mode==='z' || this.gv.querySelector('.acdlg'))return;
      if(key==='cancel'){
        this.cancel();this.on('esc');
        this.touchShift=false;
        sw.querySelector('[data-cadkey=shift]')?.setAttribute('aria-pressed','false');
      }
      if(key==='shift'){this.touchShift=!this.touchShift;button.setAttribute('aria-pressed',String(this.touchShift))}
      if(key==='del'&&this.sel.size)this.run('BORRA');
      if(key==='in'||key==='out'){
        const f=key==='in'?1.45:1/1.45;
        this.push();this.zoomAt(this.W/2,this.H/2,f);this.on('wheel',key==='in'?1:-1);
      }
      if(key==='enter')this.submit();
      checkMs();
    },S);
    sw.addEventListener('change' ,e=>{const t=e.target,i=t.id,L=this.selE();if(i==='aclay'){if(L.length)this.setProp(L,'ly',t.value);else{const l=this.layer(t.value);if(l.fr){toast('Una capa inutilizada no puede ser la actual.');this.uiProps();return}if(this.cl!==t.value){this.snap();this.cl=t.value;this.touch('clayer',this.cl)}else this.uiProps()}}else if(i==='accol'){if(L.length)this.setProp(L,'col',t.value);else this.ccol=t.value}else if(i==='acesc'){if(this.sp==='P')this.setVs(+t.value);else this.setEsc(+t.value)}else return;g.focus({preventScroll:true})},S);
    sw.addEventListener('keydown',e=>{if(e.target.closest('#acctx')&&e.key==='Enter'){e.preventDefault();if(this.gen)this.answer({enter:1});g.focus({preventScroll:true})}},S);
    sw.addEventListener('click',e=>{const b=e.target.closest('[data-sp],[data-bok],#acvlk');if(!b)return;if(b.dataset.sp){if(b.dataset.sp!==this.sp)this.setSp(b.dataset.sp)}else if(b.id==='acvlk'){const v=this.vpA();if(v){this.snap();v.lk=v.lk?0:1;this.touch('vplock',!!v.lk)}}else if(this.gen)this.answer({enter:1});g.focus({preventScroll:true})},S);
    const F={F7:'grid',F8:'orto',F3:'osnap',F12:'dyn',F10:'polar',F11:'otrack'};
    const key=e=>{const c=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();
      if(F[e.key]){e.preventDefault();this.toggle(F[e.key]);return true}
      if(e.key==='Escape'){e.preventDefault();this.cancel();this.on('esc');return true}
      if(c&&'zysn'.includes(k)&&k.length===1){e.preventDefault();this.run({z:'H',y:'REHACER',s:'GUARDARR',n:'NUEVO'}[k]);return true}
      if(c&&k==='1'){e.preventDefault();this.run('PROPIEDADES');return true}
      if(c&&k==='a'){e.preventDefault();this.select(this.E.filter(e=>this.free(e)),0,'todo');return true}
      if(e.key==='Enter'||e.key===' '&&!this.req?.str){e.preventDefault();this.submit();return true}
      return c||e.altKey};
    g.addEventListener('keydown',e=>{if(e.target.closest('button,.acdlg')&&e.key!=='Escape')return;if(key(e))return;
      if(e.key==='Delete'){e.preventDefault();if(this.sel.size)this.run('BORRA');return}
      if(e.key.length===1){e.preventDefault();this.typed=true;this.inp.value+=e.key;this.dynBox()}
      else if(e.key==='Backspace'){e.preventDefault();this.inp.value=this.inp.value.slice(0,-1);this.typed=!!this.inp.value;this.dynBox()}},S);
    this.inp.addEventListener('keydown',e=>{if(e.key!=='Escape'&&this.typed&&e.key.length===1&&e.key!==' ')this.typed=false;if(key(e)&&e.defaultPrevented)e.stopPropagation()},S);
    $('#swwin').addEventListener('click',e=>{const b=e.target.closest('[data-ac],[data-tg]');if(!b)return;if(b.dataset.tg)this.toggle(b.dataset.tg);else{this.on('button',b.dataset.ac);this.run(b.dataset.ac)}if(!g.querySelector('.acdlg'))g.focus({preventScroll:true})},S)}
  /* dibujo en pantalla */
  draw(){cancelAnimationFrame(this.raf);this.raf=requestAnimationFrame(()=>this.paint())}
}
/* ayuda para las lecciones: crea el simulador y lo registra para que se libere al salir */
function acStart(o){const A=new Acad(o);VISORS.push(A);L.st.A=A;return A}

/* ======================================================================
   Geometría del simulador: tramos, intersecciones, transformaciones, cotas y contornos.
   Un objeto se descompone en tramos: recta {a,b} o arco {c,r,s,w} (ángulo inicial y barrido con signo).
   ====================================================================== */
const TAU=Math.PI*2,RAD=Math.PI/180,nrm=a=>((a%TAU)+TAU)%TAU;
const V={add:(a,b)=>[a[0]+b[0],a[1]+b[1]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1]],mul:(a,k)=>[a[0]*k,a[1]*k],len:a=>Math.hypot(a[0],a[1]),uni:a=>{const l=Math.hypot(a[0],a[1])||1;return[a[0]/l,a[1]/l]},mid:(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],pol:(c,r,t)=>[c[0]+r*Math.cos(t),c[1]+r*Math.sin(t)],ang:(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]),dot:(a,b)=>a[0]*b[0]+a[1]*b[1],crs:(a,b)=>a[0]*b[1]-a[1]*b[0]};
const same=(a,b,t=1e-4)=>D2(a,b)<=t;
function bulgeArc(a,b,k){const w=4*Math.atan(k),d=D2(a,b),h=d/2/Math.tan(w/2),n=[-(b[1]-a[1])/d,(b[0]-a[0])/d],c=V.add(V.mid(a,b),V.mul(n,h));return{c,r:D2(a,c),s:V.ang(c,a),w}}
function pieces(e){
  switch(e.t){
    case'line':return[{a:e.a,b:e.b}];
    case'circle':return[{c:e.c,r:e.r,s:0,w:TAU}];
    case'arc':return[{c:e.c,r:e.r,s:e.s,w:e.w}];
    case'pl':{const n=e.p.length,o=[];for(let i=0;i<(e.z?n:n-1);i++){const a=e.p[i],b=e.p[(i+1)%n],k=e.b?.[i]||0;if(same(a,b,1e-9))continue;o.push(k?bulgeArc(a,b,k):{a,b})}return o}
    case'ell':{const o=[],f=i=>{const t=i/72*TAU,x=e.rx*Math.cos(t),y=e.ry*Math.sin(t),q=e.rot||0;return[e.c[0]+x*Math.cos(q)-y*Math.sin(q),e.c[1]+x*Math.sin(q)+y*Math.cos(q)]};for(let i=0;i<72;i++)o.push({a:f(i),b:f(i+1)});return o}
    case'grp':return e.es.flatMap(pieces);
    case'vp':return pieces({t:'pl',z:1,p:[[e.x,e.y],[e.x+e.w,e.y],[e.x+e.w,e.y+e.h],[e.x,e.y+e.h]]});
    default:return[]}}
const pAt=(q,t)=>q.c?V.pol(q.c,q.r,q.s+q.w*t):[q.a[0]+(q.b[0]-q.a[0])*t,q.a[1]+(q.b[1]-q.a[1])*t];
const pTan=(q,t)=>q.c?V.mul([-Math.sin(q.s+q.w*t),Math.cos(q.s+q.w*t)],Math.sign(q.w)):V.uni(V.sub(q.b,q.a));
/* parámetro (0 a 1) del punto p sobre el tramo, sin recortar en las rectas */
function pPar(q,p){if(!q.c){const d=V.sub(q.b,q.a);return V.dot(V.sub(p,q.a),d)/(V.dot(d,d)||1)}
  let d=nrm((V.ang(q.c,p)-q.s)*Math.sign(q.w))/Math.abs(q.w);if(d>1&&d*Math.abs(q.w)>(TAU+Math.abs(q.w))/2)d-=TAU/Math.abs(q.w);return d}
const pFoot=(q,p)=>pAt(q,Math.max(0,Math.min(1,pPar(q,p))));
/* puntos comunes de dos tramos; xa/xb prolongan el tramo correspondiente */
function inters(A,B,xa=false,xb=false){const o=[];
  if(!A.c&&!B.c){const u=V.sub(A.b,A.a),v=V.sub(B.b,B.a),d=V.crs(u,v);if(Math.abs(d)<1e-9*V.len(u)*V.len(v))return o;o.push(V.add(A.a,V.mul(u,V.crs(V.sub(B.a,A.a),v)/d)))}
  else if(A.c&&B.c){const d=D2(A.c,B.c);if(d<1e-9||d>A.r+B.r+1e-7||d<Math.abs(A.r-B.r)-1e-7)return o;const a=(A.r**2-B.r**2+d*d)/2/d,h=Math.sqrt(Math.max(0,A.r**2-a*a)),u=V.uni(V.sub(B.c,A.c)),m=V.add(A.c,V.mul(u,a));o.push([m[0]-u[1]*h,m[1]+u[0]*h]);if(h>1e-6)o.push([m[0]+u[1]*h,m[1]-u[0]*h])}
  else{const L=A.c?B:A,C=A.c?A:B,u=V.uni(V.sub(L.b,L.a)),f=V.add(L.a,V.mul(u,V.dot(V.sub(C.c,L.a),u))),d=D2(f,C.c);if(d>C.r+1e-7)return o;const h=Math.sqrt(Math.max(0,C.r**2-d*d));o.push(V.add(f,V.mul(u,h)));if(h>1e-6)o.push(V.add(f,V.mul(u,-h)))}
  const ok=(q,p)=>{const t=pPar(q,p),e=1e-6;return t>=-e&&t<=1+e};
  return o.filter(p=>(xa&&!A.c||ok(A,p)||xa&&A.c)&&(xb||ok(B,p)))}
/* segmentos para dibujar y seleccionar; n: segmentos de un círculo completo */
function entSegs(e,n=48){
  if(e.t==='text'){const q=txtBox(e);return entSegs({t:'pl',z:1,p:q})}
  if(e.t==='dim'){const g=dimGeo(e);return[...g.L,...entSegs({t:'text',...g.T})]}
  if(e.t==='ldr'){const g=ldrGeo(e);return[...g.L,...entSegs({t:'text',...g.T})]}
  if(e.t==='tab'){const[x,y]=e.p,w=e.cw.reduce((a,b)=>a+b,0),h=e.rh*e.d.length;return entSegs({t:'pl',z:1,p:[[x,y],[x+w,y],[x+w,y-h],[x,y-h]]})}
  if(e.t==='hatch')return(e.lp||[]).flatMap(l=>l.map((p,i)=>[p,l[(i+1)%l.length]]));
  if(e.t==='grp')return e.es.flatMap(x=>entSegs(x,n));
  if(e.t==='pt')return[[e.p,e.p]];
  const o=[];for(const q of pieces(e))if(!q.c)o.push([q.a,q.b]);else{const m=Math.max(2,Math.ceil(n*Math.abs(q.w)/TAU));let p=pAt(q,0);for(let i=1;i<=m;i++){const r=pAt(q,i/m);o.push([p,r]);p=r}}
  return o}
function entBox(L){let b=[1/0,1/0,-1/0,-1/0];for(const e of L)for(const s of e.t==='circle'?[[[e.c[0]-e.r,e.c[1]-e.r],[e.c[0]+e.r,e.c[1]+e.r]]]:entSegs(e))for(const p of s){b[0]=Math.min(b[0],p[0]);b[1]=Math.min(b[1],p[1]);b[2]=Math.max(b[2],p[0]);b[3]=Math.max(b[3],p[1])}return b[0]===1/0?null:b}
function gripPts(e){switch(e.t){case'line':return[e.a,V.mid(e.a,e.b),e.b];case'circle':return[e.c,...[0,1,2,3].map(i=>V.pol(e.c,e.r,i*TAU/4))];case'arc':return[0,.5,1].map(t=>pAt(e,t)).concat([e.c]);case'pl':return e.p;case'ell':return[e.c];case'dim':return e.k==='r'||e.k==='d'?[e.q]:e.k==='g'?[e.v,e.q]:[e.a,e.b,e.q];case'ldr':return e.p;case'vp':return[[e.x,e.y],[e.x+e.w,e.y],[e.x+e.w,e.y+e.h],[e.x,e.y+e.h]];case'hatch':return[polyC(e.lp?.[0]||[[0,0]])];default:return[e.p||[0,0]]}}
/* ---- textos ---- */
const TST={Standard:{f:'Consolas,monospace',h:0,w:.62,fn:'txt.shx'}}; // estilos de texto del dibujo abierto
const txtH=e=>e.an?e.h/ACT.esc:e.h;
function txtBox(e){const h=txtH(e),L=String(e.s).split('\n'),w=Math.max(...L.map(l=>l.length))*h*(TST[e.st]?.w||.62),H=e.m?h*(1+1.66*(L.length-1)):h,j=e.j||'I',x0=j==='C'?-w/2:j==='M'?-w/2:0,y0=e.m?-H:j==='M'?-h/2:0,q=(e.rot||0),f=(x,y)=>[e.p[0]+x*Math.cos(q)-y*Math.sin(q),e.p[1]+x*Math.sin(q)+y*Math.cos(q)];return[f(x0,y0),f(x0+w,y0),f(x0+w,y0+H),f(x0,y0+H)]}
/* ---- cotas ---- */
const DST={}; // estilos de cota del dibujo abierto
const DEF_D={h:2.5,fl:2.5,off:.625,exo:.625,exe:1.25,dli:3.75,dec:2,sep:',',esc:1,an:0};
let ACT={esc:1};
const numF=(v,D)=>String(+v.toFixed(D.dec)).replace('.',D.sep);
function dimVal(e){return e.k==='h'?Math.abs(e.a[0]-e.b[0]):e.k==='v'?Math.abs(e.a[1]-e.b[1]):e.k==='a'?D2(e.a,e.b):e.k==='r'?e.r:e.k==='d'?2*e.r:dimAng(e)[1]/RAD}
function dimAng(e){let s=V.ang(e.v,e.a),t=V.ang(e.v,e.b),w=nrm(t-s);const q=nrm(V.ang(e.v,e.q)-s);if(q>w){s=t;w=TAU-w}return[s,w]}
function dimGeo(e){const D=DST[e.st]||DEF_D,k=D.an?1/ACT.esc:D.esc,h=D.h*k,f=D.fl*k,o=D.off*k,L=[],A=[];let v=numF(dimVal(e),D),T;
  v=e.k==='r'?'R'+v:e.k==='d'?'Ø'+v:e.k==='g'?v+'°':v;if(e.tx)v=e.tx.replace('<>',v);const tw=v.length*h*.6;
  if('hva'.includes(e.k)){const u=e.k==='h'?[1,0]:e.k==='v'?[0,1]:V.uni(V.sub(e.b,e.a)),n=[-u[1],u[0]],pr=p=>V.add(p,V.mul(n,V.dot(V.sub(e.q,p),n)));let a=pr(e.a),b=pr(e.b);
    for(const[p,q]of[[e.a,a],[e.b,b]]){const d=V.uni(V.sub(q,p));if(D2(p,q)>D.exo*k)L.push([V.add(p,V.mul(d,D.exo*k)),V.add(q,V.mul(d,D.exe*k))])}
    if(V.dot(V.sub(b,a),u)<0)[a,b]=[b,a];const l=D2(a,b),out=l<2*f+tw+o*2;let r=V.ang([0,0],u);
    if(l<2.6*f){L.push([V.add(a,V.mul(u,-2*f)),V.add(b,V.mul(u,2*f+(l<tw?tw:0)))]);A.push([a,V.mul(u,1)],[b,V.mul(u,-1)])}else{L.push([a,b]);A.push([a,V.mul(u,-1)],[b,u])}
    if(r>Math.PI/2+1e-6)r-=Math.PI;if(r<=-Math.PI/2+1e-6)r+=Math.PI;const up=[-Math.sin(r),Math.cos(r)],m=l<2.6*f&&l<tw?V.add(b,V.mul(u,2*f+tw/2)):V.mid(a,b);T={p:V.add(m,V.mul(up,o)),h,s:v,rot:r,j:'C',st:D.ts}}
  else if(e.k==='g'){const[s,w]=dimAng(e),R=D2(e.v,e.q),n=24;for(let i=0;i<n;i++)L.push([V.pol(e.v,R,s+w*i/n),V.pol(e.v,R,s+w*(i+1)/n)]);A.push([V.pol(e.v,R,s),[Math.sin(s),-Math.cos(s)]],[V.pol(e.v,R,s+w),[-Math.sin(s+w),Math.cos(s+w)]]);
    for(const[p,t]of[[e.a,s],[e.b,s+w]]){for(const x of[e.a,e.b])if(Math.abs(nrm(V.ang(e.v,x)-t+.01)-.01)<.02&&D2(e.v,x)<R)L.push([V.pol(e.v,D2(e.v,x)+D.exo*k,t),V.pol(e.v,R+D.exe*k,t)])}
    T={p:V.pol(e.v,R+o+h*.5,s+w/2),h,s:v,rot:0,j:'M',st:D.ts}}
  else{const u=V.uni(V.sub(e.q,e.c)),p=V.add(e.c,V.mul(u,e.r)),sd=u[0]<0?-1:1;const land=[e.q[0]+sd*f,e.q[1]];if(D2(e.q,e.c)>e.r){L.push([p,e.q],[e.q,land]);A.push([p,V.mul(u,-1)])}else{L.push([e.q,p],[e.q,land]);A.push([p,u])}
    if(e.k==='d'&&D2(e.q,e.c)<=e.r){L.push([p,V.add(e.c,V.mul(u,-e.r))]);A.push([V.add(e.c,V.mul(u,-e.r)),V.mul(u,-1)])}
    T={p:[land[0]+sd*(o+tw/2),land[1]-h/2],h,s:v,rot:0,j:'C',st:D.ts}}
  return{L,A,T,f}}
function ldrGeo(e){const k=e.an?1/ACT.esc:1,h=(e.h||2.5)*k,f=h*1.2,P=e.p,L=[];for(let i=1;i<P.length;i++)L.push([P[i-1],P[i]]);const l=P.at(-1),sd=l[0]<P[0][0]?-1:1,q=[l[0]+sd*h*2,l[1]];L.push([l,q]);const n=Math.max(...String(e.s).split('\n').map(s=>s.length))*h*.62;
  return{L,A:[[P[0],V.uni(V.sub(P[0],P[1]))]],T:{p:[q[0]+(sd>0?h*.5:-h*.5-n),l[1]+h/2],h,s:e.s,m:1,st:e.st},f}}
/* ---- transformaciones: M=[a,b,c,d,tx,ty] ---- */
const TM={mov:d=>[1,0,0,1,d[0],d[1]],rot:(c,t)=>{const k=Math.cos(t),s=Math.sin(t);return[k,-s,s,k,c[0]-k*c[0]+s*c[1],c[1]-s*c[0]-k*c[1]]},esc:(c,f)=>[f,0,0,f,c[0]*(1-f),c[1]*(1-f)],sim:(a,b)=>{const t=2*V.ang(a,b),k=Math.cos(t),s=Math.sin(t);return[k,s,s,-k,a[0]-k*a[0]-s*a[1],a[1]-s*a[0]+k*a[1]]}};
const ap=(M,p)=>[M[0]*p[0]+M[1]*p[1]+M[4],M[2]*p[0]+M[3]*p[1]+M[5]];
function xf(e0,M){const e=structuredClone(e0),det=M[0]*M[3]-M[1]*M[2],k=Math.sqrt(Math.abs(det)),A=p=>ap(M,p),dr=t=>Math.atan2(M[2]*Math.cos(t)+M[3]*Math.sin(t),M[0]*Math.cos(t)+M[1]*Math.sin(t));
  switch(e.t){case'line':e.a=A(e.a);e.b=A(e.b);break;case'circle':e.c=A(e.c);e.r*=k;break;
    case'arc':{const q=pAt(e,0),z=pAt(e,1);e.c=A(e.c);e.r*=k;e.s=nrm(V.ang(e.c,A(det<0?z:q)));break}
    case'pl':e.p=e.p.map(A);if(e.b&&det<0)e.b=e.b.map(b=>-b);break;
    case'ell':e.c=A(e.c);e.rx*=k;e.ry*=k;e.rot=dr(e.rot||0);break;
    case'text':{if(det<0){const b=txtBox(e),m=A(V.mid(b[0],b[2])),o=V.mid(b[0],b[2]);e.p=V.add(e.p,V.sub(m,o))}else{e.p=A(e.p);e.rot=dr(e.rot||0)}e.h*=k;break}
    case'dim':for(const x of['a','b','q','c','v'])if(e[x])e[x]=A(e[x]);if(e.r)e.r*=k;if(e.k==='h'||e.k==='v'){const t=Math.abs(Math.sin(dr(0)));if(t>.5)e.k=e.k==='h'?'v':'h';if(t>.02&&t<.98)e.k='a'}break;
    case'ldr':e.p=e.p.map(A);break;case'hatch':e.lp=e.lp.map(l=>l.map(A));e.sc*=k;e.ang=(e.ang||0)+(det>0?dr(0)/RAD:0);break;
    case'grp':e.es=e.es.map(x=>xf(x,M));if(e.p)e.p=A(e.p);break;case'tab':case'pt':e.p=A(e.p);break;case'vp':[e.x,e.y]=A([e.x,e.y]);e.w*=k;e.h*=k;break}
  return e}
/* ---- recortar, alargar, desfasar ---- */
const isClosed=e=>e.t==='circle'||e.t==='pl'&&!!e.z||e.t==='ell';
function uAt(e,p){const P=pieces(e);let b=0,d=1/0;P.forEach((q,i)=>{const f=pFoot(q,p),x=D2(f,p);if(x<d-1e-9){d=x;b=i+Math.max(0,Math.min(1,pPar(q,f)))}});return b}
function cuts(e,others){const P=pieces(e),N=P.length,o=[],S=others.flatMap(pieces);P.forEach((q,i)=>S.forEach(s=>inters(q,s).forEach(p=>o.push(i+Math.max(0,Math.min(1,pPar(q,p)))))));
  o.sort((a,b)=>a-b);return o.filter((u,i)=>(!i||u-o[i-1]>1e-6)&&(isClosed(e)||u>1e-6&&u<N-1e-6))}
function subEnt(e,u0,u1){if(e.t==='circle')return{t:'arc',ly:e.ly,col:e.col,lt:e.lt,lw:e.lw,k:e.k,c:e.c,r:e.r,s:nrm(TAU*u0),w:TAU*(u1-u0)};const P=pieces(e),N=P.length,o=[];for(let i=Math.floor(u0+1e-9);i<u1-1e-9;i++){const q=P[((i%N)+N)%N],a=Math.max(0,u0-i),b=Math.min(1,u1-i);if(b-a<1e-9)continue;o.push(q.c?{c:q.c,r:q.r,s:q.s+q.w*a,w:q.w*(b-a)}:{a:pAt(q,a),b:pAt(q,b)})}
  if(!o.length)return null;const pr={ly:e.ly,col:e.col,lt:e.lt,lw:e.lw,k:e.k};
  if(e.t==='pl')return{t:'pl',...pr,p:[pAt(o[0],0),...o.map(q=>pAt(q,1))],b:o.map(q=>q.c?Math.tan(q.w/4):0)};
  const q=o[0];return q.c?{t:'arc',...pr,c:q.c,r:q.r,s:nrm(q.s),w:q.w}:{t:'line',...pr,...q}}
function trimEnt(e,p,others){const N=pieces(e).length,u=uAt(e,p),C=cuts(e,others);if(!C.length||isClosed(e)&&C.length<2)return null;
  if(isClosed(e)){let hi=C.find(c=>c>u),lo=C.filter(c=>c<=u).at(-1);if(hi===undefined)hi=C[0]+N;if(lo===undefined)lo=C.at(-1)-N;return[subEnt(e,hi,lo+N)].filter(Boolean)}
  const lo=C.filter(c=>c<=u).at(-1),hi=C.find(c=>c>u);return[lo!==undefined&&subEnt(e,0,lo),hi!==undefined&&subEnt(e,hi,N)].filter(Boolean)}
function extEnt(e,p,others){if(isClosed(e)||!['line','arc','pl'].includes(e.t))return null;const P=pieces(e),N=P.length,end=uAt(e,p)>N/2,q=P[end?N-1:0],S=others.flatMap(pieces);let b=null,bd=1/0;
  for(const s of S)for(const x of inters(q,s,true)){let d;if(q.c){const t=nrm((V.ang(q.c,x)-q.s)*Math.sign(q.w))/Math.abs(q.w);d=end?t-1:TAU/Math.abs(q.w)-t;if(t<=1+1e-6)continue}else{const t=pPar(q,x);d=end?t-1:-t}if(d>1e-6&&d<bd){bd=d;b=x}}
  if(!b)return null;const n=structuredClone(e);if(e.t==='line')n[end?'b':'a']=b;else if(e.t==='arc'){const t=nrm(V.ang(e.c,b)-(end?e.s:V.ang(e.c,pAt(e,1))));if(end)n.w=t;else{n.w=TAU-t;n.s=nrm(V.ang(e.c,b))}}else if(!q.c)n.p[end?n.p.length-1:0]=b;else return null;return n}
function offEnt(e,d,p){ // desfase hacia el lado de p
  if(!['line','circle','arc','pl'].includes(e.t))return null;const P=pieces(e);let b=null,bd=1/0;for(const q of P){const f=pFoot(q,p),x=D2(f,p);if(x<bd-1e-9){bd=x;b=[q,f]}}
  const[q,f]=b,t=pTan(q,Math.max(0,Math.min(1,pPar(q,f)))),sg=Math.sign(V.crs(t,V.sub(p,f)))||1; // +1: a la izquierda del recorrido
  const mv=q=>{if(q.c){const r=q.r-sg*Math.sign(q.w)*d;return r>1e-6?{...q,r}:null}const n=V.mul([-pTan(q,0)[1],pTan(q,0)[0]],sg*d);return{a:V.add(q.a,n),b:V.add(q.b,n)}};
  const O=P.map(mv);if(e.t==='circle')return O[0]&&{...structuredClone(e),r:O[0].r};if(e.t==='arc')return O[0]&&{...structuredClone(e),r:O[0].r};if(e.t==='line')return{...structuredClone(e),...O[0]};
  const K=O.filter(Boolean);if(!K.length)return null;const n=K.length,J=(A,B)=>{const x=pAt(A,1),y=pAt(B,0);if(same(x,y,1e-3))return x;const c=inters(A,B,true,true);return c.length?c.sort((g,h)=>D2(g,x)-D2(h,x))[0]:V.mid(x,y)};
  const pts=[];if(!e.z)pts.push(pAt(K[0],0));for(let i=0;i<(e.z?n:n-1);i++)pts.push(J(K[i],K[(i+1)%n]));if(!e.z)pts.push(pAt(K[n-1],1));if(e.z)pts.unshift(pts.pop());
  const o={...structuredClone(e),p:pts,b:K.map((k,i)=>{if(!k.c)return 0;const a=pts[i],z=pts[(i+1)%pts.length],w=Math.sign(k.w)*nrm((V.ang(k.c,z)-V.ang(k.c,a))*Math.sign(k.w));return Math.tan(w/4)})};
  // si el lado se invierte, la distancia es mayor que el espacio disponible
  for(let i=0;i<K.length;i++)if(!K[i].c){const a=o.p[i],z=o.p[(i+1)%o.p.length];if(V.dot(V.sub(z,a),V.sub(K[i].b,K[i].a))<=0)return null}
  return o}
/* esquina entre dos rectas: r redondea; [d1,d2] achaflana. Devuelve los puntos de contacto */
function corner(A,pa,B,pb,r,ch){const P=inters(A,B,true,true)[0];if(!P)return null;const dir=(L,p)=>{const u=V.uni(V.sub(L.b,L.a)),f=V.add(L.a,V.mul(u,V.dot(V.sub(p,L.a),u)));return V.uni(V.sub(f,P))},u=dir(A,pa),v=dir(B,pb),far=(L,w)=>V.dot(V.sub(L.a,P),w)>V.dot(V.sub(L.b,P),w)?L.a:L.b;
  const f1=far(A,u),f2=far(B,v),ph=Math.acos(Math.max(-1,Math.min(1,V.dot(u,v))));let d1,d2,arc=null;if(ch)[d1,d2]=ch;else d1=d2=r?r/Math.tan(ph/2):0;
  if(d1>V.dot(V.sub(f1,P),u)+1e-6||d2>V.dot(V.sub(f2,P),v)+1e-6)return null;const t1=V.add(P,V.mul(u,d1)),t2=V.add(P,V.mul(v,d2));
  if(!ch&&r){const c=V.add(P,V.mul(V.uni(V.add(u,v)),r/Math.sin(ph/2))),a=V.ang(c,t1),b=V.ang(c,t2),w=nrm(b-a);arc=w<Math.PI?{c,r,s:nrm(a),w}:{c,r,s:nrm(b),w:TAU-w}}
  return{P,t1,t2,f1,f2,arc,w:Math.PI-ph,sg:Math.sign(V.crs(V.mul(u,-1),v))}}
function cornerPl(e,i,j,r,ch){ // vértice común de dos lados rectos consecutivos
  const n=e.p.length,k=j===(i+1)%n&&(e.z||j>i)?j:i===(j+1)%n?i:-1;if(k<0)return null;const a=e.p[(k-1+n)%n],v=e.p[k],b=e.p[(k+1)%n];if(e.b?.[(k-1+n)%n]||e.b?.[k])return null;
  const c=corner({a,b:v},V.mid(a,v),{a:v,b},V.mid(v,b),r,ch);if(!c)return null;const o=structuredClone(e),B=o.b||Array(n).fill(0);o.p.splice(k,1,c.t1,c.t2);B.splice(k,0,!ch&&r?c.sg*Math.tan(c.w/4):0);o.b=B;return o}
/* ---- contornos cerrados para sombrear y unir ---- */
const polyA=p=>p.reduce((s,a,i)=>s+V.crs(a,p[(i+1)%p.length]),0)/2;
const polyC=p=>p.reduce((s,a)=>[s[0]+a[0]/p.length,s[1]+a[1]/p.length],[0,0]);
function inPoly(p,P){let k=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if(a[1]>p[1]!==b[1]>p[1]&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])k=!k}return k}
const segPoly=S=>S.map(s=>s[0]);
function chain(L){ // encadena líneas, arcos y polilíneas abiertas; devuelve los tramos en orden y si cierra
  const R=L.map(e=>({e,P:pieces(e)})),rev=P=>[...P].reverse().map(q=>q.c?{c:q.c,r:q.r,s:q.s+q.w,w:-q.w}:{a:q.b,b:q.a});let C=[...R[0].P],us=[R[0].e];R.shift();
  for(let k=1;k&&R.length;){k=0;const s=pAt(C[0],0),z=pAt(C.at(-1),1);if(C.length>1&&same(s,z))break;for(let i=0;i<R.length;i++){const P=R[i].P,a=pAt(P[0],0),b=pAt(P.at(-1),1);if(same(z,a))C.push(...P);else if(same(z,b))C.push(...rev(P));else if(same(s,b))C.unshift(...P);else if(same(s,a))C.unshift(...rev(P));else continue;us.push(R[i].e);R.splice(i,1);k=1;break}}
  return{C,us,z:same(pAt(C[0],0),pAt(C.at(-1),1))}}
const chSegs=C=>C.flatMap(q=>{if(!q.c)return[[q.a,q.b]];const m=Math.max(2,Math.ceil(64*Math.abs(q.w)/TAU)),o=[];for(let i=0;i<m;i++)o.push([pAt(q,i/m),pAt(q,(i+1)/m)]);return o});
function rings(E){const o=[];let op=[];for(const e of E.flatMap(e=>e.t==='grp'?e.es.map(x=>({...x,id:e.id})):[e])){if(!['line','arc','circle','pl','ell'].includes(e.t))continue;if(isClosed(e)){const p=segPoly(entSegs(e,64));o.push({ids:[e.id],p,A:Math.abs(polyA(p))})}else op.push(e)}
  while(op.length){const c=chain(op),us=new Set(c.us);op=op.filter(e=>!us.has(e));if(c.z&&c.C.length>1){const p=segPoly(chSegs(c.C));o.push({ids:c.us.map(e=>e.id),p,A:Math.abs(polyA(p))})}}
  return o}

/* ======================================================================
   Simulador: dibujo de precisión, edición, capas, bloques, anotación y presentación.
   Nombres, alias y solicitudes tomados de AutoCAD 2026 en español.
   ====================================================================== */
Object.assign(ALIAS,{A:'ARCO',PG:'POLIGONO',EL:'ELIPSE',PL:'POL',D:'DESPLAZA',CP:'COPIA',DUP:'COPIA',GI:'GIRA',ES:'ESCALA',SI:'SIMETRIA',EQ:'DESFASE',DF:'DESFASE',RR:'RECORTA',AL:'ALARGA',EI:'ESTIRA',MP:'EMPALME',CH:'CHAFLAN',MA:'MATRIZ',DP:'DESCOMP',U:'UNIR',CA:'CAPA',TL:'TIPOLIN',EC:'ESCALATL',PR:'PROPIEDADES',IP:'IGUALARPROP',SB:'SOMBREA',BQ:'BLOQUE',IN:'INSERT',EST:'ESTILO',T:'TEXTO',TXM:'TEXTOM',ED:'EDITARTEXTO',AES:'ACOESTIL',ACOLIN:'ACOLINEAL',ACOALI:'ACOALINEADA',ACORAD:'ACORADIO',ACODIA:'ACODIAMETRO',ACOANG:'ACOANGULAR',DM:'DIRECTRIZM',TAB:'TABLA',VM:'VMULT',EM:'ESPACIOM',EP:'ESPACIOP',IMPR:'TRAZAR',PLOT:'TRAZAR',REF:'REFENT',LT:'LIST',LS:'LIST'});
CMDS.push('ARCO','POLIGONO','ELIPSE','POL','DESPLAZA','COPIA','GIRA','ESCALA','SIMETRIA','DESFASE','RECORTA','ALARGA','ESTIRA','EMPALME','CHAFLAN','MATRIZ','MATRIZRECTANG','MATRIZPOLAR','DESCOMP','UNIR','CAPA','TIPOLIN','ESCALATL','PROPIEDADES','IGUALARPROP','SOMBREA','BLOQUE','INSERT','ESTILO','TEXTO','TEXTOM','EDITARTEXTO','ACOESTIL','ACOLINEAL','ACOALINEADA','ACORADIO','ACODIAMETRO','ACOANGULAR','ACOCONTINUA','ACOLINEABASE','DIRECTRIZM','TABLA','VMULT','ESPACIOM','ESPACIOP','PREPPAGINA','TRAZAR','REFENT','AREA','LIST');
const COL={Rojo:'#ff5a52',Amarillo:'#ffe14d',Verde:'#4dff6e',Cian:'#4de9ff',Azul:'#6f8dff',Magenta:'#ff6bf5',Blanco:'#f2f4f6',Gris:'#9aa3ad'},COLP={Rojo:'#d32018',Amarillo:'#a98600',Verde:'#0f8a2c',Cian:'#008a9c',Azul:'#1f3fd0',Magenta:'#b31aa8',Blanco:'#111',Gris:'#6b7480'};
const LTP={Continuous:null,CENTRO:[31.75,6.35,6.35,6.35],CENTRO2:[19.05,3.175,3.175,3.175],'LÍNEAS_OCULTAS':[6.35,3.175],'LÍNEAS_OCULTAS2':[3.175,1.5875],TRAZO_Y_PUNTO:[12.7,6.35,.3,6.35]};
const LWS=['Por defecto','0.13','0.18','0.25','0.35','0.50','0.70'];
const HAT={ANSI31:[[45,3.175]],ANSI37:[[45,3.175],[135,3.175]],SOLID:0,ANGLE:[[0,6.985],[90,6.985]]};
const OSN={fin:'Punto final',med:'Punto medio',cen:'Centro',cua:'Cuadrante',int:'Intersección',per:'Perpendicular',tan:'Tangente',ins:'Inserción'};
const OVR={FIN:'fin',MED:'med',CEN:'cen',CUA:'cua',INTER:'int',PER:'per',TAN:'tan',INS:'ins'};
const ESCS=[['1:1',1],['1:2',.5],['1:5',.2],['1:10',.1],['1:20',.05],['1:50',.02],['2:1',2],['5:1',5]];
const escN=v=>ESCS.find(e=>near(e[1],v,1e-6))?.[0]||'Personalizada';
const PAPEL=[['ISO A4 (297.00 x 210.00 mm)',297,210],['ISO A4 (210.00 x 297.00 mm)',210,297],['ISO A3 (420.00 x 297.00 mm)',420,297],['ISO A2 (594.00 x 420.00 mm)',594,420]];
const opts=(l,v)=>l.map(x=>Array.isArray(x)?`<option value="${esc(x[1])}"${x[1]===v?' selected':''}>${esc(x[0])}</option>`:`<option${x===v?' selected':''}>${esc(x)}</option>`).join('');
const rad3=(a,b,c)=>{const d=2*(a[0]*(b[1]-c[1])+b[0]*(c[1]-a[1])+c[0]*(a[1]-b[1]));if(Math.abs(d)<1e-9)return null;const s=p=>p[0]**2+p[1]**2,k=[(s(a)*(b[1]-c[1])+s(b)*(c[1]-a[1])+s(c)*(a[1]-b[1]))/d,(s(a)*(c[0]-b[0])+s(b)*(a[0]-c[0])+s(c)*(b[0]-a[0]))/d];return{c:k,r:D2(k,a)}};
const arc3=(a,b,c)=>{const k=rad3(a,b,c);if(!k)return null;const s=V.ang(k.c,a),z=V.ang(k.c,c),m=V.ang(k.c,b),w=nrm(z-s);return nrm(m-s)<w?{t:'arc',...k,s:nrm(s),w}:{t:'arc',...k,s:nrm(z),w:TAU-w}};
const plRect=(p,q,r=0,ch=null)=>{const x0=Math.min(p[0],q[0]),x1=Math.max(p[0],q[0]),y0=Math.min(p[1],q[1]),y1=Math.max(p[1],q[1]);let e={t:'pl',z:1,p:[p,[q[0],p[1]],q,[p[0],q[1]]]};if(r||ch){e.p=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];return filletAll(e,r,ch)}return e};
function filletAll(e,r,ch){let o=structuredClone(e),k=0;const n=e.p.length;for(let i=0;i<n;i++){if(!e.z&&(i===0||i===n-1)){k++;continue}const v=e.p[i],j=o.p.findIndex(p=>same(p,v)),m=o.p.length;if(j<0)continue;const q=cornerPl(o,(j-1+m)%m,j,r,ch);if(q)o=q}return o}
const poligono=(c,n,p)=>{const r=D2(c,p),a=V.ang(c,p);return{t:'pl',z:1,p:[...Array(n)].map((_,i)=>V.pol(c,r,a+i*TAU/n))}};
const dedupe=l=>[...new Map(l.map(e=>[e.id,e])).values()];

Object.assign(Acad.prototype,{
  setup(o){Object.assign(this,{os:{fin:1,cen:1,int:1,...o.os},pinc:o.pinc||90,acq:[],esc:o.esc||1,lts:o.lts||1,cl:o.cl||'0',ccol:'PorCapa',cts:o.cts||'Standard',cds:o.cds||'ISO-25',B:structuredClone(o.blocks||{}),
      LY:[{n:'0',col:'Blanco',lt:'Continuous',lw:'Por defecto',on:1,fr:0,lk:0,pl:1},...(o.layers||[]).map(l=>({col:'Blanco',lt:'Continuous',lw:'Por defecto',on:1,fr:0,lk:0,pl:1,...l}))],ltl:new Set(['Continuous',...(o.ltl||[])]),mem:{r:0,d:[0,0],off:0,rot:0,rr:0,rc:0,n:4}});
    for(const k in TST)delete TST[k];Object.assign(TST,{Standard:{f:'Consolas,monospace',h:0,w:.62,fn:'txt.shx'},...structuredClone(o.tst||{})});for(const k in DST)delete DST[k];Object.assign(DST,{'ISO-25':{...DEF_D},...structuredClone(o.dst||{})});
    this.pg={name:PAPEL[0][0],w:297,h:210,dev:'Ninguno',ctb:'Ninguno',area:'Presentación',sc:'1:1',ori:'Horizontal',...o.pg};this.DB.P=(o.paper||[]).map(e=>({...structuredClone(e),id:this.n++}));this.hasL=!!o.paper;ACT=this;this.uiProps()},
  /* ---- interfaz añadida ---- */
  uiProps(){this.gv?.classList.toggle('pap',this.sp==='P');const s=$('#aclay');if(s){s.innerHTML=this.LY.map(l=>`<option value="${esc(l.n)}">${l.on?'':'(desactivada) '}${l.fr?'(inutilizada) ':''}${l.lk?'(bloqueada) ':''}${esc(l.n)}</option>`).join('');const z=this.selE(),n=new Set(z.map(e=>e.ly||'0'));s.value=z.length?(n.size===1?[...n][0]:''):this.cl;$('#acsw').style.background=COL[this.layer(s.value||this.cl)?.col]||'none';
      const c=$('#accol'),cs=new Set(z.map(e=>e.col&&COL[e.col]?e.col:'PorCapa'));if(c)c.value=z.length?(cs.size===1?[...cs][0]:''):this.ccol}
    const a=$('#acesc');if(a){const P=this.sp==='P',v=P?this.vpA():null;a.parentElement.hidden=P&&!v;a.value=P?(v?String(v.sc):''):String(this.esc);if(P&&v&&a.selectedIndex<0){a.value=''}a.previousElementSibling.textContent=P?'Escala de ventana':'Escala de anotación';const b=$('#acvlk');b.hidden=!v;if(v){b.textContent=v.lk?'Ventana bloqueada':'Ventana desbloqueada';b.classList.toggle('cur',!!v.lk)}}
    document.querySelectorAll('[data-sp]').forEach(b=>b.classList.toggle('cur',b.dataset.sp===this.sp));const m=$('#acmp');if(m){m.hidden=this.sp==='M';m.textContent=this.av?'MODELO':'PAPEL'}},
  layer(n){return this.LY.find(l=>l.n===n)},
  selE(){return this.E.filter(e=>this.sel.has(e.id))},
  vis(e){const l=this.layer(e.ly||'0');return!l||l.on&&!l.fr},
  free(e){const l=this.layer(e.ly||'0');return this.vis(e)&&!l?.lk},
  colOf(e,X,up){let n=e.col&&e.col!=='PorCapa'?e.col:null;if(n&&!COL[n])return X.mono?'#111':n;const ly=e.ly&&e.ly!=='0'||!up?e.ly||'0':up.ly||'0';if(!n&&up?.col&&COL[up.col]&&(!e.ly||e.ly==='0'))n=up.col;n=n||this.layer(ly)?.col||'Blanco';return X.mono?'#111':X.pap?COLP[n]:COL[n]},
  ltOf(e,up){const l=e.lt&&e.lt!=='PorCapa'?e.lt:this.layer((!e.ly||e.ly==='0')&&up?up.ly||'0':e.ly||'0')?.lt;return LTP[l]||null},
  lwOf(e,up){const l=e.lw&&e.lw!=='PorCapa'?e.lw:this.layer((!e.ly||e.ly==='0')&&up?up.ly||'0':e.ly||'0')?.lw;return l&&l!=='Por defecto'?+l:.25},
  /* ---- presentación y ventanas gráficas ---- */
  vpA(){return this.DB.P.find(e=>e.id===(this.av||[...this.sel][0])&&e.t==='vp')},
  setSp(s){if(this.gen)this.cancel(true);this.sel.clear();this.av=null;this.sp=s;this.views=[];if(s==='P')this.setView(-8,-8,this.pg.w+8,this.pg.h+8);else if(this.mv){this.v={...this.mv};this.fit=null}else this.extents(.8);this.regK=this.v.k;this.uiProps();this.draw();this.on('space',s)},
  Kx(){return this.v.k*(this.av?this.vpA().sc:1)},
  /* ---- referencia a objetos ---- */
  cand(modes,base){const o=[],m=this.mouse,T=14/this.Kx(),p=this.M(...m),add=(q,k,b=0)=>{const s=this.S(q),d=Math.hypot(s[0]-m[0],s[1]-m[1]);if(d<13+b)o.push({q,k,d:b?Math.min(d,12.5):d})};const N=[];
    const E=this.E.filter(e=>this.vis(e));for(const e of E)for(const q of pieces(e)){const f=pFoot(q,p),dn=D2(f,p);if(dn<T)N.push(q);
        if(modes.fin&&!(q.c&&Math.abs(q.w)>TAU-1e-6)&&e.t!=='ell'){add(pAt(q,0),'fin');add(pAt(q,1),'fin')}if(modes.med&&!(q.c&&Math.abs(q.w)>TAU-1e-6)&&e.t!=='ell')add(pAt(q,.5),'med');
        if(q.c){if(modes.cen){add(q.c,'cen');if(dn<T*.6)add(q.c,'cen',1e6)}if(modes.cua)for(let i=0;i<4;i++){const c=V.pol(q.c,q.r,i*TAU/4);if(D2(pFoot(q,c),c)<1e-6)add(c,'cua')}}
        if(base&&dn<T){if(modes.per){if(!q.c){const t=pPar(q,base);if(t>=0&&t<=1)o.push({q:pAt(q,t),k:'per',d:11})}else for(const s of[1,-1]){const c=V.pol(q.c,q.r,V.ang(q.c,base)+(s<0?Math.PI:0));if(D2(pFoot(q,c),c)<1e-6&&D2(c,p)<T*3)o.push({q:c,k:'per',d:11})}}
          if(modes.tan&&q.c){const d=D2(base,q.c);if(d>q.r){const a=Math.acos(q.r/d),b=V.ang(q.c,base),l=[b+a,b-a].map(t=>V.pol(q.c,q.r,t)).sort((x,y)=>D2(x,p)-D2(y,p));o.push({q:l[0],k:'tan',d:10})}}}}
    if(modes.ins)for(const e of E)if((e.t==='grp'||e.t==='text')&&e.p)add(e.p,'ins');
    if(modes.cen)for(const e of E)if(e.t==='ell')add(e.c,'cen');
    if(modes.int)for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++)for(const q of inters(N[i],N[j]))add(q,'int');
    return o.sort((a,b)=>a.d-b.d)[0]},
  aim(){let p=this.mouse?this.M(...this.mouse):[0,0];this.snapP=null;this.trk=[];const r=this.req,b=r?.base;if(!this.mouse||r?.k!=='pt')return p;
    const md=this.ovr?{[this.ovr]:1}:this.tg.osnap&&!r.noos?this.os:null;if(md){const c=this.cand(md,b);if(c){this.snapP={q:c.q,k:OSN[c.k]};return c.q}}
    if(this.tg.orto&&b)return Math.abs(p[0]-b[0])>Math.abs(p[1]-b[1])?[p[0],b[1]]:[b[0],p[1]];
    const K=this.Kx();if(this.tg.otrack&&this.acq.length){let h=null,v=null;for(const a of this.acq){const dx=Math.abs(a[0]-p[0])*K,dy=Math.abs(a[1]-p[1])*K;if(dy<7&&(!h||dy<h.d))h={a,d:dy};if(dx<7&&(!v||dx<v.d))v={a,d:dx}}if(h||v){const q=[v?v.a[0]:p[0],h?h.a[1]:p[1]];if(h)this.trk.push(h.a);if(v)this.trk.push(v.a);if(h&&!v&&b&&this.tg.polar&&Math.abs(b[0]-p[0])*K<7){q[0]=b[0];this.trk.push(b)}if(v&&!h&&b&&this.tg.polar&&Math.abs(b[1]-p[1])*K<7){q[1]=b[1];this.trk.push(b)}return q}}
    if(this.tg.polar&&b){const i=this.pinc*RAD,a=V.ang(b,p),n=Math.round(a/i)*i,d=D2(b,p);if(d>0&&Math.abs(Math.sin(a-n))*d*K<8){this.trk.push(b);this.pol=nrm(n);return V.pol(b,V.dot(V.sub(p,b),[Math.cos(n),Math.sin(n)]),n)}}
    return p},
  hover(){clearTimeout(this.ht);if(this.tg.otrack&&this.snapP&&this.req?.k==='pt'){const q=this.snapP.q;this.ht=setTimeout(()=>{if(this.snapP&&same(this.snapP.q,q)&&!this.acq.some(a=>same(a,q))){this.acq.push(q);if(this.acq.length>4)this.acq.shift();this.on('acq',q);this.draw()}},280)}},
  /* ---- ayudas para escribir comandos ---- */
  *sele(m='Designe objetos:',o={}){if(!this.sel.size||o.fresh){if(o.fresh)this.sel.clear();for(;;){const a=yield{p:m,k:'sel'};if(a.enter)break;const t=a.txt;if(t==='T'||t==='ALL')this.select(this.E.filter(e=>this.free(e)),0,'todo');else if(t==='U'||t==='L')this.select(this.E.slice(-1),0,'ultimo');else if(t==='P')this.select(this.E.filter(e=>(this.pv||[]).includes(e.id)),0,'previo');else if(t)this.write('*Designación no válida*')}}
    const l=this.selE();this.pv=l.map(e=>e.id);return l},
  *pt(p,o={}){for(;;){const a=yield{p,k:'pt',...o};if(a.enter||a.pt||a.val!==undefined)return a;if(a.txt&&(o.op||[]).includes(a.txt))return a;this.write('Se requiere un punto o una opción.')}},
  *num(p,d,o={}){for(;;){const a=yield{p,k:'pt',num:1,...o};if(a.enter)return d===undefined?undefined:d;if(a.val!==undefined)return a.val;if(a.pt&&o.base)return D2(a.pt,o.base);if((o.op||[]).includes(a.txt))return a;this.write('Requiere distancia numérica o un punto.')}},
  *ang(p,d,base,o={}){const a=yield{p,k:'pt',num:1,base,...o};if(a.enter)return d;if(a.val!==undefined)return a.val*RAD;if(a.pt)return V.ang(base,a.pt);return a},
  edit(ids,fn,w='edit',detalle=this.cmd){this.snap();const s=new Set(ids);this.E=this.E.flatMap(e=>s.has(e.id)?[].concat(fn(e)).filter(Boolean).map((x,i)=>({...x,id:i?this.n++:e.id})):[e]);this.refr();this.sel.clear();this.touch(w,detalle)},
  adds(L,w='add'){this.snap();for(const e of L){e.id=this.n++;e.ly??=this.cl;this.E.push(e)}this.sel.clear();this.touch(w,L.at(-1))},
  refr(){for(const h of this.E)if(h.t==='hatch'&&h.bi){const lp=h.bi.map(ids=>{const L=this.E.filter(e=>ids.includes(e.id));if(!L.length)return null;const r=rings(L).sort((a,b)=>b.A-a.A)[0];return r?.p});if(lp[0]){h.lp=lp.filter(Boolean)}else h.bi=null}},
  gh(L,f){return p=>{const M=f(p);return M?L.map(e=>xf(e,M)):[]}},
  /* ================= dibujo ================= */
  *cARCO(){let a=yield*this.pt('Precise punto inicial del arco o [Centro]:',{op:['C']});if(a.enter)return;
    if(a.txt==='C'){a=yield*this.pt('Precise punto central del arco:');if(!a.pt)return;const c=a.pt;a=yield*this.pt('Precise punto inicial del arco:',{base:c,pv:'line'});if(!a.pt)return;const p=a.pt,mk=q=>({t:'arc',c,r:D2(c,p),s:nrm(V.ang(c,p)),w:nrm(V.ang(c,q)-V.ang(c,p))||TAU});a=yield*this.pt('Precise punto final de arco (mantenga pulsada la tecla Ctrl para cambiar de dirección) o [ángUlo/Longitud de cuerda]:',{base:c,op:['U'],gh:q=>[mk(q)]});
      if(a.txt==='U'){const g=yield*this.ang('Precise ángulo incluido:',undefined,c);if(typeof g==='number')this.add({t:'arc',c,r:D2(c,p),s:nrm(V.ang(c,p)+(g<0?g:0)),w:Math.abs(g)});return}if(a.pt)this.add(mk(a.pt));return}
    const p=a.pt;a=yield*this.pt('Precise segundo punto de arco o [Centro/Final]:',{base:p,pv:'line',op:['C','F']});if(a.txt){this.write('En el simulador usa tres puntos, o la opción Centro al comenzar.');return}if(!a.pt)return;const q=a.pt;
    a=yield*this.pt('Precise punto final del arco:',{base:q,gh:r=>[arc3(p,q,r)].filter(Boolean)});if(!a.pt)return;const e=arc3(p,q,a.pt);if(e)this.add(e);else this.write('Los puntos están alineados.')},
  *cCIRCULO(){let a=yield*this.pt('Precise punto central para círculo o [3P/2P/Ttr (Tangente tangente radio)]:',{op:['3P','2P','T','TTR']});if(a.enter)return;
    if(a.txt==='2P'){a=yield*this.pt('Precise primer punto final del diámetro del círculo:');if(!a.pt)return;const p=a.pt,mk=q=>({t:'circle',c:V.mid(p,q),r:D2(p,q)/2});a=yield*this.pt('Precise segundo punto final del diámetro del círculo:',{base:p,gh:q=>[mk(q)]});if(a.pt)this.add({...mk(a.pt),by:'2P'});return}
    if(a.txt==='3P'){const P=[];for(const n of['primer','segundo','tercer']){a=yield*this.pt(`Precise ${n} punto del círculo:`,{base:P.at(-1),gh:q=>{const k=P.length===2&&rad3(...P,q);return k?[{t:'circle',...k}]:[]}});if(!a.pt)return;P.push(a.pt)}const k=rad3(...P);if(k)this.add({t:'circle',...k,by:'3P'});return}
    if(a.txt){const S=[];for(const n of['primera','segunda'])for(;;){a=yield{p:`Precise punto en objeto para la ${n} tangente del círculo:`,k:'ent'};if(a.enter)return;const q=a.ent&&pieces(a.ent).map(q=>({q,d:D2(pFoot(q,a.at),a.at)})).sort((x,y)=>x.d-y.d)[0]?.q;if(q){S.push({q,at:a.at});break}this.write('Requiere una REFENT TAN y la designación de un círculo, arco o línea.')}
      const r=yield*this.num(`Precise radio de círculo${this.mem.rc?` <${this.fmt(this.mem.rc)}>`:''}:`,this.mem.rc||undefined);if(!(r>0))return;this.mem.rc=r;const lo=q=>q.c?[{c:q.c,r:q.r+r,s:0,w:TAU},...(Math.abs(q.r-r)>1e-6?[{c:q.c,r:Math.abs(q.r-r),s:0,w:TAU}]:[])]:[1,-1].map(k=>{const n=V.mul([-pTan(q,0)[1],pTan(q,0)[0]],k*r);return{a:V.add(q.a,n),b:V.add(q.b,n)}});let b=null,bd=1/0;const ft=(q,c)=>q.c?V.add(q.c,V.mul(V.uni(V.sub(c,q.c)),D2(c,q.c)<q.r&&0?-q.r:q.r)):pAt(q,pPar(q,c));
      for(const x of lo(S[0].q))for(const y of lo(S[1].q))for(const c of inters(x,y,true,true)){const d=S.reduce((s,k)=>s+D2(ft(k.q,c),k.at),0);if(d<bd){bd=d;b=c}}if(b)this.add({t:'circle',c:b,r,by:'TTR'});else this.write('El círculo no existe.');return}
    const c=a.pt;let f=1;for(;;){a=yield{p:f===1?'Precise radio de círculo o [Diámetro]:':'Precise diámetro de círculo:',k:'pt',num:1,base:c,pv:'circle'};if(a.enter)return;if(a.txt==='D'&&f===1){f=.5;continue}const r=(a.val??(a.pt?D2(a.pt,c):0))*f;if(r>0){this.add({t:'circle',c,r,by:f===1?'R':'D'});return}this.write('El valor debe ser positivo y distinto de cero.')}},
  *cRECTANG(){let r=0,ch=null,a;for(;;){a=yield*this.pt('Precise primer punto de esquina o [Chaflán/Elevación/eMpalme/Alt-objeto/Grosor]:',{op:['C','M']});if(a.enter)return;if(a.txt==='M'){r=(yield*this.num(`Precise radio de empalme para rectángulos <${this.fmt(this.mem.rr)}>:`,this.mem.rr));this.mem.rr=r;ch=null;continue}
      if(a.txt==='C'){const d=yield*this.num('Precise primera distancia de chaflán para rectángulos <0.00>:',0);ch=[d,yield*this.num(`Precise segunda distancia de chaflán para rectángulos <${this.fmt(d)}>:`,d)];r=0;continue}break}
    const p=a.pt;for(;;){a=yield*this.pt('Precise esquina opuesta o [áRea/Cotas/rOtación]:',{base:p,op:['C'],gh:q=>q[0]!==p[0]&&q[1]!==p[1]?[plRect(p,q,r,ch)]:[]});if(a.enter)return;
      if(a.txt==='C'){const w=yield*this.num('Precise longitud para rectángulos <10.00>:',10),h=yield*this.num('Precise anchura para rectángulos <10.00>:',10),f=q=>plRect(p,[p[0]+(q[0]<p[0]?-w:w),p[1]+(q[1]<p[1]?-h:h)],r,ch);a=yield*this.pt('Precise esquina opuesta o [áRea/Cotas/rOtación]:',{base:p,gh:q=>[f(q)]});if(a.pt)this.add(f(a.pt));return}
      const q=a.pt;if(q[0]!==p[0]&&q[1]!==p[1]){this.add(plRect(p,q,r,ch));return}this.write('Punto no válido.')}},
  *cPOLIGONO(){const n=yield*this.num(`Indique número de lados <${this.mem.n}>:`,this.mem.n);if(!Number.isInteger(n)||n<3||n>1024){this.write('Requiere un número entero entre 3 y 1024.');return}this.mem.n=n;let a=yield*this.pt('Precise centro de polígono o [Lado]:',{op:['L']});
    if(a.txt==='L'){a=yield*this.pt('Precise primer punto final de lado:');if(!a.pt)return;const p=a.pt,mk=q=>{const l=D2(p,q),r=l/2/Math.sin(Math.PI/n),t=V.ang(p,q),c=V.add(V.mid(p,q),V.pol([0,0],r*Math.cos(Math.PI/n),t+Math.PI/2));return poligono(c,n,p)};a=yield*this.pt('Precise segundo punto final de lado:',{base:p,gh:q=>same(p,q)?[]:[mk(q)]});if(a.pt)this.add({...mk(a.pt),by:'L'});return}
    if(!a.pt)return;const c=a.pt;a=yield{p:`Indique una opción [Inscrito en el círculo/Circunscrito alrededor del círculo] <${this.mem.ic||'I'}>:`,k:'raw'};const ic=a.txt||this.mem.ic||'I';if(!'IC'.includes(ic)){this.write('Opción no válida.');return}this.mem.ic=ic;
    const mk=p=>ic==='I'?poligono(c,n,p):poligono(c,n,V.pol(c,D2(c,p)/Math.cos(Math.PI/n),V.ang(c,p)+Math.PI/n));a=yield{p:'Precise radio de círculo:',k:'pt',num:1,base:c,gh:q=>same(c,q)?[]:[mk(q)]};if(a.enter)return;const p=a.pt||(a.val>0&&V.pol(c,ic==='I'?a.val:a.val,ic==='I'?(n%2?90:n%4?0:45)*RAD:-90*RAD));if(p)this.add({...mk(p),by:ic})},
  *cELIPSE(){let a=yield*this.pt('Precise punto final de eje de elipse o [Arco/Centro]:',{op:['C']});if(a.enter)return;let c,p;if(a.txt==='C'){a=yield*this.pt('Precise centro de elipse:');if(!a.pt)return;c=a.pt;a=yield*this.pt('Precise punto final de eje:',{base:c,pv:'line'});if(!a.pt)return;p=a.pt}else{const q=a.pt;a=yield*this.pt('Precise otro punto final de eje:',{base:q,pv:'line'});if(!a.pt)return;p=a.pt;c=V.mid(p,q)}
    const mk=r=>({t:'ell',c,rx:D2(c,p),ry:r,rot:V.ang(c,p)}),r=yield*this.num('Precise distancia de otro eje o [Rotación]:',undefined,{base:c,gh:q=>[mk(D2(q,c))]});if(r>0)this.add(mk(r))},
  *cPOL(){let a=yield*this.pt('Precise punto inicial:');if(!a.pt)return;this.write(`El grosor de la línea actual es ${this.fmt(0)}`);const P=[a.pt],B=[];let arc=0;const tn=()=>{if(!B.length)return[1,0];const q=pieces({t:'pl',p:P.slice(-2),b:[B.at(-1)]})[0];return pTan(q,1)},bl=q=>{const t=tn(),d=V.sub(q,P.at(-1));return Math.tan(Math.atan2(V.crs(t,d),V.dot(t,d))/2)};const end=z=>{if(P.length>1)this.add({t:'pl',z:z?1:0,p:[...P],b:[...B]})};
    for(;;){const c=P.length>2?'Cerrar/':'';a=yield{p:arc?`Precise punto final del arco (mantenga pulsada la tecla Ctrl para cambiar de dirección) o [ángUlo/cEntro/${c}Dirección/Mitad grosor/líNea/Radio/Segundo pto./desHacer/Grosor]:`:`Precise punto siguiente o [Arco/${c}Mitad grosor/Longitud/desHacer/Grosor]:`,k:'pt',base:P.at(-1),gh:q=>[{t:'pl',p:[...P,q],b:[...B,arc?bl(q):0]}]};
      if(a.enter){end(0);return}if(a.pt){if(same(a.pt,P.at(-1)))continue;B.push(arc?bl(a.pt):0);P.push(a.pt)}else if(a.txt==='A'&&!arc)arc=1;else if(a.txt==='N'&&arc)arc=0;else if(a.txt==='C'&&P.length>2){B.push(arc?bl(P[0]):0);end(1);return}else if(a.txt==='H'&&B.length){P.pop();B.pop();this.lastP=P.at(-1)}else this.write('Se requiere un punto 2D o una opción.')}},
  /* ================= edición ================= */
  *cDESPLAZA(){const L=yield*this.sele();if(!L.length)return;let a=yield*this.pt('Precise punto base o [Desplazamiento] <Desplazamiento>:');if(!a.pt){this.write('Indica un punto base.');return}const b=a.pt;a=yield*this.pt('Precise segundo punto o <usar primer punto como desplazamiento>:',{base:b,pv:'line',gh:this.gh(L,p=>TM.mov(V.sub(p,b)))});const d=a.pt?V.sub(a.pt,b):b;this.edit(L.map(e=>e.id),e=>xf(e,TM.mov(d)),'move')},
  *cCOPIA(){const L=yield*this.sele();if(!L.length)return;let a=yield*this.pt('Precise punto base o [Desplazamiento/mOdo] <Desplazamiento>:');if(!a.pt)return;const b=a.pt;let n=0;for(;;){a=yield*this.pt(n?'Precise segundo punto o [Matriz/Salir/desHacer] <Salir>:':'Precise segundo punto o [Matriz] <usar primer punto como desplazamiento>:',{base:b,pv:'line',op:['S','H'],gh:this.gh(L,p=>TM.mov(V.sub(p,b)))});this.lastP=b;if(!a.pt)break;this.adds(L.map(e=>xf(e,TM.mov(V.sub(a.pt,b)))),'copy');n++}this.sel.clear()},
  *cGIRA(){this.write('Ángulo actual positivo en SCP:  ANGDIR=en sentido horario inverso ANGBASE=0');const L=yield*this.sele();if(!L.length)return;let a=yield*this.pt('Precise punto base:');if(!a.pt)return;const b=a.pt;let cp=0,ref=0;for(;;){a=yield*this.ang(`Precise ángulo de rotación o [Copiar/Referencia] <${Math.round(this.mem.rot/RAD)}>:`,this.mem.rot,b,{gh:this.gh(L,p=>TM.rot(b,V.ang(b,p)-ref))});if(typeof a==='number'){const t=a-ref;this.mem.rot=a;if(cp)this.adds(L.map(e=>xf(e,TM.rot(b,t))),'copy');else this.edit(L.map(e=>e.id),e=>xf(e,TM.rot(b,t)),'rotate');return}
      if(a.txt==='C'){cp=1;this.write('Girando una copia de los objetos seleccionados.')}else if(a.txt==='R'){a=yield{p:'Precise ángulo de referencia <0>:',k:'pt',num:1};if(a.pt){const p=a.pt,q=yield*this.pt('Designe segundo punto:',{base:p,pv:'line'});if(!q.pt)return;ref=V.ang(p,q.pt)}else ref=(a.val||0)*RAD;a=yield*this.ang('Precise el nuevo ángulo o [Puntos] <0>:',0,b,{gh:this.gh(L,p=>TM.rot(b,V.ang(b,p)-ref))});if(typeof a!=='number')return;this.mode='ref';this.edit(L.map(e=>e.id),e=>xf(e,TM.rot(b,a-ref)),'rotate');return}else this.write('Requiere ángulo numérico, segundo punto o una opción.')}},
  *cESCALA(){const L=yield*this.sele();if(!L.length)return;let a=yield*this.pt('Precise punto base:');if(!a.pt)return;const b=a.pt;let cp=0;for(;;){a=yield*this.num('Precise factor de escala o [Copiar/Referencia]:',undefined,{base:b,op:['C','R'],gh:this.gh(L,p=>TM.esc(b,D2(b,p)||1))});if(a===undefined)return;if(a.txt==='C'){cp=1;this.write('Escalando una copia de los objetos seleccionados.');continue}let f=a,w='scale';if(a.txt==='R'){const l=yield*this.num2('Precise longitud de referencia <1.00>:',1),n=yield*this.num('Precise nueva longitud o [Puntos] <1.00>:',1,{base:b});f=n/l;w='scaleref'}if(!(f>0)){this.write('El valor debe ser positivo y distinto de cero.');return}if(cp)this.adds(L.map(e=>xf(e,TM.esc(b,f))),'copy');else this.edit(L.map(e=>e.id),e=>xf(e,TM.esc(b,f)),w);return}},
  *num2(p,d){const a=yield{p,k:'pt',num:1};if(a.enter)return d;if(a.val!==undefined)return a.val;const q=yield*this.pt('Designe segundo punto:',{base:a.pt,pv:'line'});return q.pt?D2(a.pt,q.pt):d},
  *cSIMETRIA(){const L=yield*this.sele();if(!L.length)return;let a=yield*this.pt('Precise primer punto de línea de simetría:');if(!a.pt)return;const p=a.pt;a=yield*this.pt('Especifique segundo punto de línea de simetría:',{base:p,pv:'line',gh:this.gh(L,q=>same(p,q)?null:TM.sim(p,q))});if(!a.pt||same(a.pt,p))return;const M=TM.sim(p,a.pt);a=yield{p:'¿Borrar objetos de origen? [Sí/No] <No>:',k:'raw'};if(a.txt?.[0]==='S')this.edit(L.map(e=>e.id),e=>xf(e,M),'mirror');else this.adds(L.map(e=>xf(e,M)),'mirror')},
  *cDESFASE(){this.write('Parámetros actuales: Borrar origen=No  Capa=Origen  OFFSETGAPTYPE=0');let d=yield*this.num(`Precise distancia de desfase o [punto a Atravesar/Borrar/Capa] <${this.mem.off?this.fmt(this.mem.off):'punto a Atravesar'}>:`,this.mem.off,{op:['A','P']});if(d?.txt)d=0;this.mem.off=d;
    for(;;){let a=yield{p:'Designe objeto a desplazar o [Salir/Deshacer] <Salir>:',k:'ent'};if(a.enter||a.txt==='S')return;if(!a.ent){this.write('*Designación no válida*');continue}const e=a.ent;if(!['line','circle','arc','pl'].includes(e.t)){this.write('No se puede desfasar ese objeto.');continue}this.sel=new Set([e.id]);const f=p=>offEnt(e,d||Math.min(...pieces(e).map(q=>D2(pFoot(q,p),p))),p);
      a=yield*this.pt(d?'Precise punto en lado de desplazamiento o [Salir/Múltiple/Deshacer] <Salir>:':'Precise punto a atravesar o [Salir/Múltiple/Deshacer] <Salir>:',{gh:p=>[f(p)].filter(Boolean),noos:d?1:0});this.sel.clear();if(!a.pt)return;const n=f(a.pt);if(n)this.adds([n],'offset');else this.write('No se puede desfasar ese objeto.')}},
  *cRECORTA(){yield*this.cut(1)},*cALARGA(){yield*this.cut(0)},
  *cut(rec){this.write(`Parámetros actuales: Proyección=SCP, Arista=Ninguno, Modo=Rápido`);let n=0;const one=(e,p,r)=>{const O=this.E.filter(x=>x.id!==e.id&&this.vis(x)&&x.t!=='hatch'&&x.t!=='dim'&&x.t!=='text');if(r){const q=trimEnt(e,p,O);if(q){this.edit([e.id],()=>q,'trim');return}if(!cuts(e,O).length){this.edit([e.id],()=>[],'trim');this.write('El objeto no cruza ninguna arista: se ha borrado.');return}this.write('El objeto debe cruzarse dos veces.')}else{const q=extEnt(e,p,O);if(q)this.edit([e.id],()=>q,'extend');else this.write('No hay límite en esta dirección.')}};
    for(;;){const a=yield{p:rec?`Seleccione un objeto que recortar o use la tecla Mayús y seleccione para alargar, o [aristas de COrte/Captura/MOdo/Proyección/bOrrar${n?'/desHacer':''}]:`:`Seleccione un objeto que alargar o use la tecla Mayús y seleccione para recortar, o [aristas de COrte/Captura/MOdo/Proyección${n?'/desHacer':''}]:`,k:'ent',fence:1};if(a.enter)return;if(a.txt==='H'&&n){this.undo1();n--;continue}
      if(a.fence){const s={a:a.fence[0],b:a.fence[1]};for(const id of this.E.filter(e=>this.free(e)&&pieces(e).some(q=>inters(q,s).length)).map(e=>e.id)){const e=this.E.find(x=>x.id===id);if(!e)continue;const q=pieces(e).flatMap(q=>inters(q,s))[0];one(e,q,rec);n++}continue}
      if(!a.ent){this.write('*Designación no válida*');continue}if(!['line','arc','circle','pl'].includes(a.ent.t)){this.write('Ese objeto no se puede recortar. Un bloque o una matriz se descomponen antes.');continue}one(a.ent,a.at,a.shift?!rec:rec);n++}},
  undo1(){this.moveHistory(this.U,this.Rd,'undo')},
  *cESTIRA(){this.write('Designe objetos que estirar mediante ventana o polígono...');this.cap=null;const L=yield*this.sele('Designe objetos:',{fresh:1});if(!L.length)return;const R=this.cap;let a=yield*this.pt('Precise punto base o [Desplazamiento] <Desplazamiento>:');if(!a.pt)return;const b=a.pt,ins=p=>R&&p&&p[0]>=R[0]&&p[0]<=R[2]&&p[1]>=R[1]&&p[1]<=R[3];
    const f=(e,d)=>{const m=p=>!R||ins(p)?V.add(p,d):p,n=structuredClone(e);if(!R)return xf(e,TM.mov(d));switch(e.t){case'line':n.a=m(e.a);n.b=m(e.b);return n;case'pl':n.p=e.p.map(m);return n;case'dim':for(const k of['a','b','q','c','v'])if(e[k])n[k]=k==='q'&&'hv'.includes(e.k)?(ins(e.a)&&ins(e.b)?V.add(e.q,d):e.q):m(e[k]);return n;case'arc':{const p=pAt(e,0),q=pAt(e,1),h=pAt(e,.5);if(ins(p)&&ins(q))return xf(e,TM.mov(d));return e}case'hatch':return e;
      case'vp':{
        const x0=e.x,y0=e.y,x1=x0+e.w,y1=y0+e.h;
        const sl=R[0]<=x0&&x0<=R[2],sr=R[0]<=x1&&x1<=R[2],sb=R[1]<=y0&&y0<=R[3],st=R[1]<=y1&&y1<=R[3];
        const left=x0+(sl?d[0]:0),right=x1+(sr?d[0]:0),bottom=y0+(sb?d[1]:0),top=y1+(st?d[1]:0);
        if(right-left<5||top-bottom<5)return e;
        return {...n,x:left,y:bottom,w:right-left,h:top-bottom}
      }
      default:{const c=e.c||(e.t==='grp'?e.p||polyC(entSegs(e).map(s=>s[0])):e.t==='ldr'?e.p[0]:e.p);return ins(c)?xf(e,TM.mov(d)):e}}};
    a=yield*this.pt('Precise segundo punto o <usar primer punto como desplazamiento>:',{base:b,pv:'line',gh:p=>L.map(e=>f(e,V.sub(p,b)))});if(!a.pt)return;const d=V.sub(a.pt,b);this.edit(L.map(e=>e.id),e=>f(e,d),'stretch')},
  *cEMPALME(){yield*this.fil(0)},*cCHAFLAN(){yield*this.fil(1)},
  *fil(ch){const M=this.mem;let mul=0;this.write(ch?`(Modo Recortar) Primera distancia de chaflán actual = ${this.fmt(M.d[0])}, Segunda distancia = ${this.fmt(M.d[1])}`:`Parámetros actuales: Modo = Recortar, Radio = ${this.fmt(M.r)}`);
    const pc=(e,p)=>{const P=pieces(e);let b=0,d=1/0;P.forEach((q,i)=>{const x=D2(pFoot(q,p),p);if(x<d){d=x;b=i}});return{q:P[b],i:b}};
    for(;;){let a=yield{p:ch?'Designe la primera línea o [desHacer/Polilínea/Distancia/ángUlo/Recortar/Método/múLtiple]:':'Designe el primer objeto o [Deshacer/Polilínea/RAdio/Recortar/múLtiple]:',k:'ent'};if(a.enter)return;
      if(!ch&&(a.txt==='RA'||a.txt==='R')){M.r=yield*this.num(`Precise radio de empalme <${this.fmt(M.r)}>:`,M.r);continue}if(ch&&a.txt==='D'){const d=yield*this.num(`Precise primera distancia de chaflán <${this.fmt(M.d[0])}>:`,M.d[0]);M.d=[d,yield*this.num(`Precise segunda distancia de chaflán <${this.fmt(d)}>:`,d)];continue}
      if(a.txt==='L'){mul=1;continue}
      if(a.txt==='P'){a=yield{p:'Designe polilínea 2D:',k:'ent'};if(a.ent?.t==='pl'){const n=filletAll(a.ent,M.r,ch?M.d:null);this.edit([a.ent.id],()=>n,ch?'chamfer':'fillet');this.write(`${a.ent.p.length} líneas se han ${ch?'achaflanado':'empalmado'}`)}else this.write('No es una polilínea 2D.');return}
      if(!a.ent||!['line','pl'].includes(a.ent.t)){this.write('En el simulador se empalman líneas y lados de polilíneas.');continue}const e1=a.ent,p1=a.at;this.sel=new Set([e1.id]);
      a=yield{p:ch?'Designe la segunda línea o use la tecla Mayús para aplicar esquina o [Distancia/ángUlo/Método]:':'Designe el segundo objeto o use la tecla Mayús para aplicar esquina o [Radio]:',k:'ent'};this.sel.clear();if(!a.ent)return;const e2=a.ent,p2=a.at,r=a.shift?0:M.r,D=a.shift?[0,0]:M.d,w=ch?'chamfer':'fillet';
      if(!['line','pl'].includes(e2.t)){this.write('En el simulador se empalman líneas y lados de polilíneas.');return}
      if(e1.id===e2.id){const x=pc(e1,p1),y=pc(e1,p2),n=e1.t==='pl'&&cornerPl(e1,x.i,y.i,r,ch?D:null);if(n)this.edit([e1.id],()=>n,w);else this.write(ch?'Las distancias son demasiado grandes o los lados no son consecutivos.':'El radio es demasiado grande o los lados no son consecutivos.')}
      else if(e1.t==='line'&&e2.t==='line'){const c=corner(e1,p1,e2,p2,r,ch?D:null);if(!c){this.write('No se puede: las líneas son paralelas o el valor es demasiado grande.')}else{this.snap();const g=(e,t,f)=>{const o=this.E.find(x=>x.id===e.id);if(same(f,e.a))o.b=t;else o.a=t};g(e1,c.t1,c.f1);g(e2,c.t2,c.f2);const ly=e1.ly===e2.ly?e1.ly:this.cl;if(c.arc)this.E.push({t:'arc',...c.arc,id:this.n++,ly});if(ch&&!same(c.t1,c.t2))this.E.push({t:'line',a:c.t1,b:c.t2,id:this.n++,ly});this.refr();this.touch(w,c)}}
      else this.write('Une antes los objetos en una sola polilínea, o usa dos líneas.');
      if(!mul)return}},
  *cMATRIZ(){const L=yield*this.sele();if(!L.length)return;const a=yield{p:'Indique el tipo de matriz [Rectangular/Camino/Polar] <Rectangular>:',k:'raw'};if(a.txt==='P')yield*this.cMATRIZPOLAR(L);else yield*this.cMATRIZRECTANG(L)},
  *cMATRIZRECTANG(L){L=L||(yield*this.sele());if(!L.length)return;const b=entBox(L),w=b[2]-b[0],h=b[3]-b[1];this.write('Tipo = Rectangular  Asociativa = Sí');this.bar(`<b>Creación de matriz</b><label>Columnas <input name="c" value="4"></label><label>Entre <input name="dx" value="${+(w*1.5).toFixed(2)}"></label><label>Filas <input name="f" value="3"></label><label>Entre <input name="dy" value="${+(h*1.5).toFixed(2)}"></label><label class="ck"><input type="checkbox" name="as" checked> Asociativa</label><button type="button" data-bok>Cerrar matriz</button>`);
    const mk=()=>{const g=this.barv(),o=[];for(let j=0;j<Math.max(1,Math.min(60,g.f|0));j++)for(let i=0;i<Math.max(1,Math.min(60,g.c|0));i++)o.push(L.map(e=>xf(e,TM.mov([i*g.dx,j*g.dy]))));return{g,o}};
    for(;;){const a=yield{p:'Seleccione un pinzamiento para editar la matriz o [Asociativa/punto Base/Filas/Columnas/Niveles/Salir]<Salir>:',k:'raw',gh:()=>mk().o.slice(1).flat()};if(a.txt==='C'||a.txt==='COL'){const n=yield*this.num('Indique número de columnas <4>:',4),d=yield*this.num('Precise la distancia entre columnas:',undefined);this.barset({c:n,dx:d??this.barv().dx});continue}if(a.txt==='F'){const n=yield*this.num('Indique el número de filas o [Expresión] <3>:',3),d=yield*this.num('Especifique la distancia entre filas o [Total/Expresión]:',undefined);this.barset({f:n,dy:d??this.barv().dy});continue}if(a.txt==='A'){this.barset({as:!this.barv().as});continue}break}
    const{g,o}=mk();this.arr(L,o,g.as,{tp:'R',c:g.c|0,f:g.f|0,dx:+g.dx,dy:+g.dy})},
  *cMATRIZPOLAR(L){L=L||(yield*this.sele());if(!L.length)return;this.write('Tipo = Polar  Asociativa = Sí');let a=yield*this.pt('Especifique el punto central de la matriz o [punto Base/Eje de rotación]:');if(!a.pt)return;const c=a.pt;this.bar(`<b>Creación de matriz</b><label>Elementos <input name="n" value="6"></label><label>Relleno <input name="r" value="360"></label><label class="ck"><input type="checkbox" name="as" checked> Asociativa</label><label class="ck"><input type="checkbox" name="g" checked> Girar objetos</label><button type="button" data-bok>Cerrar matriz</button>`);
    const bc=V.mid(...(b=>[[b[0],b[1]],[b[2],b[3]]])(entBox(L))),mk=()=>{const g=this.barv(),n=Math.max(1,Math.min(200,g.n|0)),R=+g.r||360,st=(Math.abs(R)>=360?R/n:R/Math.max(1,n-1))*RAD,o=[];for(let i=0;i<n;i++){const M=TM.rot(c,i*st);o.push(L.map(e=>xf(e,g.g?M:TM.mov(V.sub(ap(M,bc),bc)))))}return{g,o}};
    for(;;){a=yield{p:'Seleccione un pinzamiento para editar la matriz o [Asociativa/punto Base/Elementos/ángUlo entre/ángulo de Relleno/Filas/Niveles/Girar objetos/Salir] <Salir>:',k:'raw',gh:()=>mk().o.slice(1).flat()};if(a.txt==='E'){this.barset({n:yield*this.num('Indique el número de elementos o [ángUlo entre/Expresión] <6>:',6)});continue}if(a.txt==='R'){this.barset({r:yield*this.num('Precise el ángulo que se debe rellenar (+ =antihorario, -=horario) o [Expresión] <360>:',360)});continue}if(a.txt==='G'){this.barset({g:!this.barv().g});continue}if(a.txt==='A'){this.barset({as:!this.barv().as});continue}break}
    const{g,o}=mk();this.arr(L,o,g.as,{tp:'P',n:g.n|0,r:+g.r,c0:c,gi:!!g.g})},
  arr(L,o,as,inf){this.bar();this.snap();const s=new Set(L.map(e=>e.id));const f=o.flat().map(e=>({...e,id:this.n++}));this.E=this.E.filter(e=>!s.has(e.id));if(as)this.E.push({t:'grp',kd:'Matriz',es:f,id:this.n++,ly:L[0].ly,p:null,inf});else this.E.push(...f);this.sel.clear();this.touch('array',{...inf,as})},
  *cDESCOMP(){const L=(yield*this.sele()).filter(e=>['grp','pl','dim'].includes(e.t));
    if(!L.length){this.sel.clear();this.write('El objeto no se ha podido descomponer.');return}
    this.edit(L.map(e=>e.id),e=>{if(e.t==='grp'){return e.es.map(x=>({...structuredClone(x),ly:!x.ly||x.ly==='0'?(e.kd==='Bloque'?'0':x.ly||e.ly):x.ly}))}if(e.t==='pl'){return pieces(e).map(q=>q.c?{t:'arc',c:q.c,r:q.r,s:nrm(q.w<0?q.s+q.w:q.s),w:Math.abs(q.w),ly:e.ly,col:e.col}:{t:'line',...q,ly:e.ly,col:e.col})}if(e.t==='dim'){const g=dimGeo(e);return[...g.L.map(s=>({t:'line',a:s[0],b:s[1],ly:e.ly})),{t:'text',...g.T,ly:e.ly}]}return e},'explode',L)},
  *cUNIR(){const L=(yield*this.sele('Designe objeto de origen o varios objetos para unir a la vez:')).filter(e=>['line','arc','pl'].includes(e.t)&&!e.z);if(L.length<2){this.write('Se necesitan al menos dos líneas, arcos o polilíneas abiertas.');this.sel.clear();return}const c=chain(L);if(c.us.length<2){this.write('0 objetos unidos: los extremos no coinciden.');this.sel.clear();return}const z=c.z?1:0,P=c.C.map(q=>pAt(q,0));if(!z)P.push(pAt(c.C.at(-1),1));this.snap();const s=new Set(c.us.map(e=>e.id));this.E=this.E.filter(e=>!s.has(e.id));this.E.push({t:'pl',z,p:P,b:c.C.map(q=>q.c?Math.tan(q.w/4):0),id:this.n++,ly:L[0].ly});this.sel.clear();this.write(`${s.size} objetos convertidos en 1 polilínea`);this.touch('join',{n:s.size,z})},
  /* ---- edición con pinzamientos ---- */
  *cGRIP(){const{e,i,p}=this.gr,f=q=>{const n=structuredClone(e),d=V.sub(q,p);switch(e.t){case'line':if(i===1)return xf(e,TM.mov(d));n[i?'b':'a']=q;return n;case'circle':if(!i)return xf(e,TM.mov(d));n.r=D2(e.c,q)||e.r;return n;case'pl':n.p[i]=q;return n;case'dim':n[{0:e.k==='g'?'v':'hva'.includes(e.k)?'a':'q',1:e.k==='g'?'q':'b',2:'q'}[i]]=q;return n;case'ldr':n.p[i]=q;return n;case'vp':{const o=[[e.x,e.y],[e.x+e.w,e.y+e.h]],x=[i===0||i===3?q[0]:o[0][0],i===1||i===2?q[0]:o[1][0]],y=[i<2?q[1]:o[0][1],i>1?q[1]:o[1][1]];Object.assign(n,{x:Math.min(...x),y:Math.min(...y),w:Math.abs(x[1]-x[0]),h:Math.abs(y[1]-y[0])});return n}default:return xf(e,TM.mov(d))}};
    this.write('** ESTIRAR **');const a=yield*this.pt('Precise punto de estiramiento o [punto Base/Copiar/desHacer/Salir]:',{base:p,pv:'line',gh:q=>[f(q)]});if(!a.pt)return;const n=f(a.pt);if(e.t==='vp'&&(n.w<5||n.h<5))return;this.edit([e.id],()=>n,'grip');this.sel=new Set([e.id])},
  /* ================= consulta ================= */
  *cAREA(){let a=yield{p:'Precise primer punto de esquina o [Objeto/Añadir área/Sustraer área] <Objeto>:',k:'raw'};if(a.enter||a.txt==='O'){a=yield{p:'Designe objetos:',k:'ent'};const e=a.ent;if(!e)return;let A,P;if(e.t==='circle'){A=Math.PI*e.r**2;P=TAU*e.r;this.write(`Área = ${this.fmt(A)}, Circunferencia = ${this.fmt(P)}`)}else if(e.t==='pl'){const q=pieces(e);A=Math.abs(polyA(segPoly(chSegs(q)))+0);let c=polyA(e.p);q.forEach(k=>{if(k.c)c+=k.r**2/2*(k.w-Math.sin(k.w))});A=Math.abs(c);P=q.reduce((s,k)=>s+(k.c?Math.abs(k.w)*k.r:D2(k.a,k.b)),0);this.write(`Área = ${this.fmt(A)}, Perímetro = ${this.fmt(P)}`)}else{this.write('El objeto designado no tiene área.');return}this.on('area',{e,A,P})}else this.write('En el simulador usa la opción Objeto sobre un círculo o una polilínea cerrada.')},
  *cLIST(){const L=yield*this.sele();if(!L.length)return;for(const e of L)this.write(`${kind(e)}   Capa: "${e.ly||'0'}"`+(e.r?`   radio ${this.fmt(e.r)}`:e.t==='line'?`   Longitud = ${this.fmt(D2(e.a,e.b))}`:''));this.on('list',L);this.sel.clear()},
  /* barra contextual (equivale a la ficha temporal de la cinta) */
  bar(h){const b=$('#acctx');if(!b)return;b.hidden=!h;b.innerHTML=h||'';if(h)b.oninput=()=>this.draw()},
  barv(){const o={};$('#acctx').querySelectorAll('[name]').forEach(i=>o[i.name]=i.type==='checkbox'?i.checked:i.tagName==='SELECT'||isNaN(i.value.replace(',','.'))?i.value:+i.value.replace(',','.'));return o},
  barset(o){for(const k in o){const i=$(`#acctx [name=${k}]`);if(i){if(i.type==='checkbox')i.checked=o[k];else i.value=o[k]}}this.draw()}
});
const kind=e=>e.t==='grp'?(e.kd==='Matriz'?'Matriz':'Referencia a bloque'):{line:'LÍNEA',circle:'CÍRCULO',arc:'ARCO',pl:'Polilínea',ell:'ELIPSE',text:e.m?'TEXTOM':'TEXTO',dim:'COTA',ldr:'DIRECTRIZ MÚLTIPLE',hatch:'SOMBREADO',tab:'TABLA',vp:'VENTANA GRÁFICA'}[e.t]||e.t;

/* ======================================================================
   Simulador: capas, propiedades, sombreados, bloques, textos, cotas, presentaciones, trazado y dibujo en pantalla.
   ====================================================================== */
const simb=s=>String(s).replace(/%%c/gi,'Ø').replace(/%%d/gi,'°').replace(/%%p/gi,'±');
Object.assign(Acad.prototype,{
  /* ================= capas y propiedades ================= */
  *cCAPA(){let cur=this.cl;const row=l=>`<tr data-ln="${esc(l.n)}" class="${l.n===cur?'cur':''}"><td>${l.n===this.cl?'✔':''}</td><td><input type="text" data-lf="n" value="${esc(l.n)}" ${l.n==='0'?'readonly':''} aria-label="Nombre"></td>${[['on','Act.'],['fr','Inut.'],['lk','Bloq.']].map(([k,t])=>`<td><input type="checkbox" data-lf="${k}" ${l[k]?'checked':''} aria-label="${t} ${esc(l.n)}"></td>`).join('')}<td><i class="sq" data-swatch="${esc(l.col)}"></i><select data-lf="col" aria-label="Color">${opts(Object.keys(COL),l.col)}</select></td><td><select data-lf="lt" aria-label="Tipo de línea">${opts([...this.ltl],l.lt)}<option value="+">Cargar…</option></select></td><td><select data-lf="lw" aria-label="Grosor de línea">${opts(LWS,l.lw)}</select></td><td><input type="checkbox" data-lf="pl" ${l.pl?'checked':''} aria-label="Trazar"></td></tr>`;
    const html=()=>`<div class="lbt"><button type="button" data-lb="n">Nueva capa</button><button type="button" data-lb="s">Suprimir capa</button><button type="button" data-lb="c">Establecer actual</button><span>Capa actual: <b>${esc(this.cl)}</b></span></div><div class="lts"><table><tr><th></th><th>Nombre</th><th title="Activada">Act.</th><th title="Inutilizada">Inut.</th><th title="Bloqueada">Bloq.</th><th>Color</th><th>Tipo de línea</th><th>Grosor</th><th>Trazar</th></tr>${this.LY.map(row).join('')}</table></div>`;
    // Todas las ediciones del administrador forman una sola operación de Deshacer.
    let before=this.historySnapshot();
    const d=this.dialog('Administrador de propiedades de capas',html(),()=>{},'Cerrar',{cls:'wide',nc:1}),b=d.querySelector('.db'),re=()=>{if(before){this.snap(before);before=null}b.innerHTML=html();this.touch('layers',this.LY)};
    b.addEventListener('click',e=>{const r=e.target.closest('[data-ln]');if(r&&cur!==r.dataset.ln){cur=r.dataset.ln;b.querySelectorAll('tr.cur').forEach(x=>x.classList.remove('cur'));r.classList.add('cur')}const k=e.target.dataset.lb;if(!k)return;
      if(k==='n'){let i=1;while(this.layer('Capa'+i))i++;const s=this.layer(cur)||this.LY[0];this.LY.push({...s,n:'Capa'+i,on:1,fr:0,lk:0});cur='Capa'+i;re();const n=b.querySelector('tr.cur [data-lf=n]');n.focus();n.select();return}
      if(k==='c'){if(this.cl===cur)return;const l=this.layer(cur);if(l.fr){toast('Una capa inutilizada no puede ser la actual.');return}this.cl=cur;this.on('clayer',cur);re()}
      if(k==='s'){if(cur==='0'||cur===this.cl||this.DB.M.concat(this.DB.P).some(e=>(e.ly||'0')===cur)){toast('No se puede suprimir: es la capa 0, la actual o contiene objetos.');return}this.LY=this.LY.filter(l=>l.n!==cur);cur=this.cl;re()}});
    b.addEventListener('change',e=>{const f=e.target.dataset.lf,r=e.target.closest('[data-ln]');if(!f||!r)return;const l=this.layer(r.dataset.ln);if(f==='n'){const n=e.target.value.trim();if(n===l.n)return;if(!n||/[<>\/\\":;?*|=`,]/.test(n)||this.layer(n)&&n!==l.n){toast('Nombre repetido o con símbolos no permitidos.');e.target.value=l.n;return}for(const x of this.DB.M.concat(this.DB.P))if((x.ly||'0')===l.n)x.ly=n;if(this.cl===l.n)this.cl=n;l.n=n;cur=n}
      else if(e.target.type==='checkbox'){if(f==='fr'&&l.n===this.cl&&e.target.checked){toast('La capa actual no se puede inutilizar.');e.target.checked=false;return}l[f]=e.target.checked?1:0}else if(f==='lt'&&e.target.value==='+'){this.loadLt(re);return}else l[f]=e.target.value;re()})},
  loadLt(cb){const d=this.dialog('Cargar o volver a cargar tipos de línea',`<p>Archivo: <b>acadiso.lin</b></p><div class="tl">${Object.keys(LTP).slice(1).map(k=>`<label><input type="checkbox" name="l" value="${k}" ${this.ltl.has(k)?'checked':''}> ${k}</label>`).join('')}</div>`,f=>{f.getAll('l').forEach(k=>this.ltl.add(k));this.on('ltload',this.ltl);cb&&cb()},'Aceptar',{over:1});return d},
  *cTIPOLIN(){this.loadLt(()=>this.uiProps())},
  *cESCALATL(){const v=yield*this.num(`Indique nuevo factor de escala de tipo de línea <${this.fmt(this.lts)}>:`,this.lts);if(v>0){this.lts=v;this.write('Regenerando modelo.');this.draw();this.on('lts',v)}},
  setProp(L,k,v){this.snap();const s=new Set(L.map(e=>e.id));this.E.forEach(e=>{if(s.has(e.id))e[k]=v});this.uiProps();this.touch('prop',{k,v,L})},
  *cPROPIEDADES(){const L=this.selE();if(!L.length){this.write('Selecciona antes los objetos.');return}const one=k=>{const s=new Set(L.map(e=>e[k]||(k==='ly'?'0':'PorCapa')));return s.size===1?[...s][0]:'*VARIAS*'},e=L[0],g=L.length===1?(e.t==='circle'?[['Radio','r',e.r],['Diámetro','dd',2*e.r],['Centro X','cx',e.c[0]],['Centro Y','cy',e.c[1]]]:e.t==='text'?[['Contenido','s',e.s],['Altura','h',e.h]]:e.t==='line'?[['Longitud','',D2(e.a,e.b)]]:[]):[];const v0=L.length>1?['*VARIAS*']:[];
    this.dialog('Propiedades',`<p><b>${L.length===1?kind(e):'Todo'} (${L.length})</b></p><fieldset><legend>General</legend><label>Capa<select name="ly">${opts([...(one('ly')==='*VARIAS*'?v0:[]),...this.LY.map(l=>l.n)],one('ly'))}</select></label><label>Color<select name="col">${opts([...(one('col')==='*VARIAS*'?v0:[]),'PorCapa',...Object.keys(COL)],one('col'))}</select></label><label>Tipo de línea<select name="lt">${opts([...(one('lt')==='*VARIAS*'?v0:[]),'PorCapa',...this.ltl],one('lt'))}</select></label><label>Escala de tipo de línea<input type="text" name="ls" value="${e.ls||1}"></label></fieldset>${g.length?`<fieldset><legend>Geometría y texto</legend>${g.map(x=>`<label>${x[0]}<input type="text" ${x[1]?`name="g_${x[1]}"`:'readonly'} value="${esc(typeof x[2]==='number'?this.fmt(x[2]):x[2])}"></label>`).join('')}</fieldset>`:''}`,f=>{this.snap();const s=new Set(L.map(x=>x.id));for(const x of this.E)if(s.has(x.id)){for(const k of['ly','col','lt'])if(f.get(k)!=='*VARIAS*')x[k]=f.get(k);const n=+f.get('ls');if(n>0)x.ls=n;const G=k=>+String(f.get('g_'+k)).replace(',','.');if(L.length===1){if(x.t==='circle'){const r=G('r'),dd=G('dd');if(r>0&&!near(r,x.r,.005))x.r=r;else if(dd>0&&!near(dd,2*x.r,.005))x.r=dd/2;x.c=[near(G('cx'),x.c[0],.005)?x.c[0]:G('cx'),near(G('cy'),x.c[1],.005)?x.c[1]:G('cy')]}if(x.t==='text'){x.s=simb(f.get('g_s'));if(G('h')>0)x.h=G('h')}}}this.refr();this.uiProps();this.touch('prop',{k:'pal',L})})},
  *cIGUALARPROP(){const s=this.selE();let o=s.length===1?s[0]:null;while(!o){const a=yield{p:'Designe objeto de origen:',k:'ent'};if(a.enter)return;o=a.ent}this.sel.clear();this.write('Parámetros activos actuales:  Color Capa Tlínea Escalatl Grosorl Transparencia Grosor Texto Cota Sombreado');let n=0;for(;;){const a=yield{p:'Designe objeto(s) de destino o [Parámetros]:',k:'sel',now:1};if(a.enter)break;const L=this.selE().filter(e=>e.id!==o.id);if(L.length){this.snap();const ids=new Set(L.map(e=>e.id));this.E.forEach(e=>{if(ids.has(e.id)){for(const k of['ly','col','lt','lw','ls'])if(o[k]===undefined)delete e[k];else e[k]=o[k];if(e.t==='dim'&&o.t==='dim')e.st=o.st;if(e.t==='hatch'&&o.t==='hatch')Object.assign(e,{pat:o.pat,sc:o.sc,ang:o.ang});if(e.t==='text'&&o.t==='text')Object.assign(e,{h:o.h,st:o.st})}});n+=L.length;this.sel.clear();this.touch('match',{o,L})}}},
  /* ================= sombreado y bloques ================= */
  *cSOMBREA(){const h=this.mem.hat||{pat:'ANGLE',sc:1,ang:0};this.bar(`<b>Creación de sombreado</b><label>Patrón <select name="pat">${opts(Object.keys(HAT),h.pat)}</select></label><label>Ángulo <input name="ang" value="${h.ang}"></label><label>Escala <input name="sc" value="${h.sc}"></label><span>Asociativo</span><button type="button" data-bok>Cerrar creación de sombreado</button>`);
    for(;;){const a=yield{p:'Precise punto interno o [Designar objetos/desHacer/cOnfiguración]:',k:'raw'};if(a.enter)break;if(a.txt==='H'){this.undo1();continue}const p=a.raw||a.pt;if(!p){this.write('Haz clic dentro del contorno.');continue}
      const R=rings(this.E.filter(e=>this.vis(e))),o=R.filter(r=>inPoly(p,r.p)).sort((x,y)=>x.A-y.A)[0];if(!o){this.write('No se ha encontrado un contorno válido.');toast('No hay un contorno cerrado alrededor de ese punto.');this.on('hatchfail',p);continue}
      const inn=R.filter(r=>r!==o&&r.A<o.A&&inPoly(r.p[0],o.p)),is=inn.filter(r=>!inn.some(q=>q!==r&&q.A>r.A&&inPoly(r.p[0],q.p))),g=this.barv();this.mem.hat={pat:g.pat,sc:+g.sc||1,ang:+g.ang||0};this.adds([{t:'hatch',pat:g.pat,sc:+g.sc||1,ang:+g.ang||0,bi:[o.ids,...is.map(r=>r.ids)],lp:[o.p,...is.map(r=>r.p)]}],'hatch')}this.bar()},
  *cBLOQUE(){let nm=null;const pre=[...this.sel];this.dialog('Definición de bloque',`<label class="fl">Nombre:<input type="text" name="n" value=""></label><p class="small">Al aceptar, indica el punto base y después los objetos.</p><fieldset><legend>Objetos</legend><label><input type="radio" name="m" value="R"> Retener</label><label><input type="radio" name="m" value="C" checked> Convertir en bloque</label><label><input type="radio" name="m" value="S"> Suprimir</label></fieldset>`,f=>{const n=f.get('n').trim();if(!n){toast('Escribe un nombre para el bloque.');return false}nm={n,m:f.get('m')};setTimeout(()=>{this.cmd='BLOQUE';this.sel=new Set(pre);this.gen=this.blq(nm);this.step(undefined)})})},
  *blq({n,m}){const a=yield*this.pt('Precise punto base de inserción:');if(!a.pt)return;const L=yield*this.sele();if(!L.length)return;const M=TM.mov(V.mul(a.pt,-1));this.snap();this.B[n]={es:L.map(e=>{const o=xf(e,M);delete o.id;return o})};if(m!=='R'){const s=new Set(L.map(e=>e.id));this.E=this.E.filter(e=>!s.has(e.id));if(m==='C')this.E.push(this.mkIns(n,a.pt,1,0));this.sel.clear();this.touch('edit','BLOQUE')}this.sel.clear();this.write(`Bloque "${n}" definido.`);this.on('block',{n,p:a.pt,L})},
  mkIns(n,p,s,r,at){const M=TM.mov(p),b=this.B[n],f=e=>xf(xf(xf(e,TM.esc([0,0],s)),TM.rot([0,0],r)),M);return{t:'grp',kd:'Bloque',n,p,s,r,at,ly:b.ly||this.cl,id:this.n++,es:b.es.map(e=>{const o=f(e);if(o.tag&&at)o.s=at[o.tag]??'';return o})}},
  *cINSERT(){const N=Object.keys(this.B);if(!N.length){this.write('El dibujo no contiene bloques.');return}this.dialog('Bloques',`<p>Dibujo actual</p><div class="tl">${N.map((n,i)=>`<label><input type="radio" name="n" value="${esc(n)}" ${i?'':'checked'}> ${esc(n)}</label>`).join('')}</div><div class="ug"><label>Escala<input type="text" name="s" value="1"></label><label>Rotación<input type="text" name="r" value="0"></label></div><label><input type="checkbox" name="rep"> Repetir ubicación</label>`,f=>{const o={n:f.get('n'),s:+f.get('s')||1,r:(+f.get('r')||0)*RAD,rep:f.get('rep')};setTimeout(()=>{this.cmd='INSERT';this.gen=this.ins(o);this.step(undefined)})},'Insertar')},
  *ins({n,s,r,rep}){do{const a=yield*this.pt('Especifique un punto de inserción o [Puntobase/Escala/X/Y/Z/Girar/Descomponer/Repetir]:',{gh:p=>this.mkIns(n,p,s,r).es});if(!a.pt)return;const b=this.B[n];const at=b.at&&Object.fromEntries(b.at.map(t=>[t[0],t[2]||'']));this.adds([this.mkIns(n,a.pt,s,r,at)],'insert');if(b.at)this.attE(this.E.at(-1))}while(rep)},
  attE(e){const b=this.B[e.n];this.dialog('Editar atributos',`<p>Nombre de bloque: <b>${esc(e.n)}</b></p>${b.at.map(t=>`<label class="fl">${esc(t[1])}<input type="text" name="${t[0]}" value="${esc(e.at?.[t[0]]||'')}"></label>`).join('')}`,f=>{this.snap();const x=this.E.find(q=>q.id===e.id);x.at=Object.fromEntries(b.at.map(t=>[t[0],f.get(t[0]).trim()]));x.es.forEach(s=>{if(s.tag)s.s=x.at[s.tag]});this.touch('attr',x)})},
  /* ================= textos ================= */
  *cESTILO(){this.styleD(TST,'Estilo de texto','cts',s=>`<label>Tipo de letra<select name="fn">${opts(['txt.shx','Arial','Romans'],s.fn)}</select></label><label>Altura<input type="text" name="h" value="${s.h||0}"></label><label class="ck"><input type="checkbox" name="an" ${s.an?'checked':''}> Anotativo</label>`,(s,f)=>{s.fn=f.get('fn');s.f=s.fn==='Arial'?'Arial,sans-serif':s.fn==='Romans'?'Montserrat,sans-serif':'Consolas,monospace';s.h=+f.get('h').replace(',','.')||0;s.an=f.get('an')?1:0;s.w=s.fn==='txt.shx'?.62:.56},'tstyle')},
  styleD(T,ti,cur,fields,apply,ev){let k=this[cur];const html=()=>`<div class="sty"><div class="tl" role="listbox">${Object.keys(T).map(n=>`<label><input type="radio" name="sel" value="${esc(n)}" ${n===k?'checked':''}> ${esc(n)}${n===this[cur]?' <b>(actual)</b>':''}</label>`).join('')}</div><div class="lbt"><button type="button" data-sb="n">Nuevo…</button><button type="button" data-sb="c">Definir actual</button></div></div><fieldset class="sf"><legend>${esc(k)}</legend>${fields(T[k])}</fieldset>`;
    const d=this.dialog(ti,html(),f=>{apply(T[k],f);this.draw();this.on(ev,{n:k,s:T[k]})},'Aplicar y cerrar'),b=d.querySelector('.db'),keep=()=>apply(T[k],new FormData(d));
    b.addEventListener('change',e=>{if(e.target.name==='sel'){const v=e.target.value;d.querySelectorAll('[name=sel]').forEach(r=>r.checked=r.value===k);keep();k=v;b.innerHTML=html()}});
    b.addEventListener('click',e=>{const a=e.target.dataset.sb;if(!a)return;if(a==='c'){keep();this[cur]=k;this.on(ev+'cur',k);b.innerHTML=html();return}keep();const w=document.createElement('div');w.className='nst';w.innerHTML=`<label>Nombre de estilo nuevo<input type="text" name="nn" value="${ev==='tstyle'?'estilo1':'Copia de '+esc(k)}"></label><button type="button" data-sb2>Continuar</button>`;b.querySelector('.sty').after(w);const i=w.querySelector('input');i.focus();i.select();const go=()=>{const n=i.value.trim();if(!n||T[n]){toast('Nombre vacío o repetido.');return}T[n]={...structuredClone(T[k])};k=n;this[cur]=n;this.on(ev+'cur',n);b.innerHTML=html()};w.querySelector('button').onclick=go;i.onkeydown=q=>{if(q.key==='Enter'){q.preventDefault();go()}}})},
  *cTEXTO(){const S=TST[this.cts];this.write(`Estilo de texto actual:  "${this.cts}"  Altura de texto:  ${this.fmt(S.h||this.mem.th||2.5)}  Anotativo:  ${S.an?'Sí':'No'}  Justificar:  Izquierda`);let j='I',a;for(;;){a=yield*this.pt(j==='C'?'Precise punto central de texto:':j==='M'?'Precise punto medio de texto:':'Precise punto inicial de texto o [jUstificar/Estilo]:',{op:['U','C','M']});if(a.enter)return;if(a.txt==='U'){const o=yield{p:'Indique una opción [Izquierda/Centro/Derecha/aLinear/Medio/aJustar/SIZ/SC/SD/MI/MC/MD/II/IC/ID]:',k:'raw'};j=o.txt==='C'?'C':o.txt==='M'||o.txt==='MC'?'M':'I';continue}break}
    const p=a.pt;let h=S.h;if(!h){h=yield*this.num(`Precise ${S.an?'altura de texto en papel':'altura'} <${this.fmt(this.mem.th||2.5)}>:`,this.mem.th||2.5,{base:p,pv:'line'});this.mem.th=h}const r=yield*this.ang('Precise ángulo de rotación de texto <0>:',0,p);let q=p;for(;;){a=yield{p:'Escriba el texto:',k:'str',str:1,gh:()=>this.inp.value?[{t:'text',p:q,h,s:simb(this.inp.value),rot:r,j,st:this.cts,an:S.an}]:[]};if(!a.str)return;this.adds([{t:'text',p:q,h,s:simb(a.str),rot:r,j,st:this.cts,...(S.an?{an:1,scs:[this.esc]}:{})}],'text');const H=S.an?h/this.esc:h;q=V.add(q,V.pol([0,0],1.66*H,r-Math.PI/2))}},
  *cTEXTOM(){const S=TST[this.cts];this.write(`Estilo de texto actual:  "${this.cts}"  Altura del texto:  ${S.h||this.mem.th||2.5}  Anotativo:  ${S.an?'Sí':'No'}`);let a=yield*this.pt('Precise la primera esquina:');if(!a.pt)return;const p=a.pt;a=yield*this.pt('Indique la esquina opuesta o [Altura/Justificar/Interlineado/Rotación/Estilo/aNchura/Columnas]:',{base:p,pv:'rect',op:['A']});let h=S.h||this.mem.th||2.5;if(a.txt==='A'){h=yield*this.num('Indique la altura <2.5>:',h);this.mem.th=h;a=yield*this.pt('Indique la esquina opuesta o [Altura/Justificar/Interlineado/Rotación/Estilo/aNchura/Columnas]:',{base:p,pv:'rect'})}if(!a.pt)return;const q=[Math.min(p[0],a.pt[0]),Math.max(p[1],a.pt[1])];this.txtD('Editor de texto','',h,(s,H)=>this.adds([{t:'text',m:1,p:q,h:H,s,st:this.cts,...(S.an?{an:1,scs:[this.esc]}:{})}],'mtext'))},
  txtD(t,s,h,cb){this.dialog(t,`<label>Altura<input type="text" name="h" value="${h}"></label><label>Texto<textarea name="s" rows="5">${esc(s)}</textarea></label><p class="small">%%c = Ø · %%d = ° · %%p = ±</p>`,f=>{const v=simb(f.get('s')).trim();if(v)cb(v,+f.get('h').replace(',','.')||h)},'Cerrar editor de texto').querySelector('textarea').focus()},
  *cEDITARTEXTO(){const a=yield{p:'Designe un objeto de anotación o [desHacer/Modo]:',k:'ent'};if(a.ent)setTimeout(()=>this.editT(a.ent))},
  editT(e){if(e.t==='grp'&&e.at){this.attE(e);return}if(e.t==='tab'){this.tabD(e);return}if(e.t==='text'||e.t==='ldr')this.txtD('Editor de texto',e.s,e.h,(s,h)=>{this.edit([e.id],x=>({...x,s,h}),'tedit')});else if(e.t==='dim')this.dialog('Editar texto de cota',`<label>Texto (&lt;&gt; es el valor medido)<input type="text" name="s" value="${esc(e.tx||'<>')}"></label>`,f=>{const s=simb(f.get('s')).trim();this.edit([e.id],x=>({...x,tx:s==='<>'?'':s}),'tedit')})},
  /* ================= cotas ================= */
  *cACOESTIL(){this.styleD(DST,'Administrador de estilos de cota','cds',s=>`<div class="ug"><label>Altura del texto<input type="text" name="h" value="${s.h}"></label><label>Tamaño de flecha<input type="text" name="fl" value="${s.fl}"></label><label>Desfase del texto<input type="text" name="off" value="${s.off}"></label><label>Precisión<select name="dec">${opts([['0',0],['0.0',1],['0.00',2],['0.000',3]],s.dec)}</select></label><label>Separador decimal<select name="sep">${opts([["',' (Coma)",','],["'.' (Punto)",'.']],s.sep)}</select></label><label>Escala general<input type="text" name="esc" value="${s.esc}"></label><label>Estilo de texto<select name="ts">${opts(Object.keys(TST),s.ts||'Standard')}</select></label><label class="ck"><input type="checkbox" name="an" ${s.an?'checked':''}> Anotativo</label></div>`,(s,f)=>{for(const k of['h','fl','off','esc']){const v=+String(f.get(k)).replace(',','.');if(v>0||k==='off'&&v>=0)s[k]=v}s.dec=+f.get('dec');s.sep=f.get('sep');s.ts=f.get('ts');s.an=f.get('an')?1:0},'dstyle')},
  dm(o){const S=DST[this.cds];return{t:'dim',st:this.cds,...o,...(S.an?{an:1,scs:[this.esc]}:{})}},
  dimR(e){this.write(`Texto de cota = ${numF(dimVal(e),DST[e.st]).replace(',','.')}`)},
  *lin(al){let a=yield*this.pt('Especifique el origen de la primera línea de referencia o <designar objeto>:');let p,q;if(a.enter){a=yield{p:'Designe objeto para acotar:',k:'ent'};if(!a.ent)return;const s=pieces(a.ent).map(k=>({k,d:D2(pFoot(k,a.at),a.at)})).sort((x,y)=>x.d-y.d)[0]?.k;if(!s||s.c&&Math.abs(s.w)<TAU-1e-6){this.write('El objeto designado no es ni una línea ni un círculo.');return}[p,q]=s.c?[[s.c[0]-s.r,s.c[1]],[s.c[0]+s.r,s.c[1]]]:[s.a,s.b]}else{p=a.pt;a=yield*this.pt('Especifique el origen de la segunda línea de referencia:',{base:p,pv:'line'});if(!a.pt)return;q=a.pt}
    let f=null;const k=r=>al?'a':f||(()=>{const x0=Math.min(p[0],q[0]),x1=Math.max(p[0],q[0]),y0=Math.min(p[1],q[1]),y1=Math.max(p[1],q[1]);if(near(p[0],q[0],1e-6))return'v';if(near(p[1],q[1],1e-6))return'h';const dx=r[0]<x0?x0-r[0]:r[0]>x1?r[0]-x1:0,dy=r[1]<y0?y0-r[1]:r[1]>y1?r[1]-y1:0;return dx>dy?'v':'h'})();let tx='';
    for(;;){a=yield*this.pt(`Especifique una ubicación de línea de cota o [textoM/Texto/ángUlo${al?'':'/Horizontal/Vertical/Girar'}]:`,{op:['H','V','T'],noos:1,gh:r=>[this.dm({k:k(r),a:p,b:q,q:r,tx})]});if(a.enter)return;if(a.txt==='T'){const s=yield{p:'Indique texto de cota <>:',k:'str',str:1};tx=simb(s.str||'');continue}if(a.txt){f=a.txt.toLowerCase();continue}break}const e=this.dm({k:k(a.pt),a:p,b:q,q:a.pt,tx});this.adds([e],'dim');this.dimR(e)},
  *cACOLINEAL(){yield*this.lin(0)},*cACOALINEADA(){yield*this.lin(1)},
  *rd(k){const a=yield{p:'Designe un arco o un círculo:',k:'ent'};if(!a.ent)return;const s=pieces(a.ent).filter(q=>q.c).map(q=>({q,d:D2(pFoot(q,a.at),a.at)})).sort((x,y)=>x.d-y.d)[0]?.q;if(!s){this.write('El objeto designado no es un arco ni un círculo.');return}const f=q=>this.dm({k,c:s.c,r:s.r,q});this.write(`Texto de cota = ${numF(k==='r'?s.r:2*s.r,DST[this.cds]).replace(',','.')}`);const b=yield*this.pt('Especifique una ubicación de línea de cota o [textoM/Texto/ángUlo]:',{noos:1,gh:q=>[f(q)]});if(b.pt)this.adds([f(b.pt)],'dim')},
  *cACORADIO(){yield*this.rd('r')},*cACODIAMETRO(){yield*this.rd('d')},
  *cACOANGULAR(){let a=yield{p:'Designe arco, círculo, línea o <designar vértice>:',k:'ent'};const sg=a=>a.ent&&pieces(a.ent).map(q=>({q,d:D2(pFoot(q,a.at),a.at)})).sort((x,y)=>x.d-y.d)[0]?.q;const s=sg(a);if(!s||s.c){this.write('En el simulador, designa dos líneas.');return}a=yield{p:'Designe segunda línea:',k:'ent'};const t=sg(a);if(!t||t.c)return;const v=inters(s,t,true,true)[0];if(!v){this.write('Las líneas son paralelas.');return}
    const f=q=>{const fr=l=>D2(l.a,v)>D2(l.b,v)?l.a:l.b,A=V.sub(fr(s),v),B=V.sub(fr(t),v),d=V.sub(q,v),D=V.crs(A,B),x=V.crs(d,B)/D,y=V.crs(A,d)/D;return this.dm({k:'g',v,a:V.add(v,V.mul(A,x<0?-1:1)),b:V.add(v,V.mul(B,y<0?-1:1)),q})};a=yield*this.pt('Designe ubicación del arco de línea de cota o [textoM/Texto/ángUlo/Cuadrante]:',{noos:1,gh:q=>[f(q)]});if(!a.pt)return;const e=f(a.pt);this.adds([e],'dim');this.dimR(e)},
  *ser(bl){
    const linear=e=>e?.t==='dim'&&['h','v','a'].includes(e.k);
    let l=this.E.filter(linear).at(-1);
    if(!l){this.write('No hay una cota lineal anterior.');return}
    // Tras una cadena continua, el origen por defecto de la línea base es la primera referencia.
    if(bl&&l.by==='cont')l=this.E.find(e=>linear(e)&&e.id===l.chainStart)||l;
    const made=[];
    for(;;){
      const D=DST[l.st],s=(D.an?1/this.esc:D.esc)*D.dli;
      const n=l.k==='h'?[0,1]:l.k==='v'?[1,0]:(u=>[-u[1],u[0]])(V.uni(V.sub(l.b,l.a)));
      const sg=Math.sign(V.dot(V.sub(l.q,l.a),n))||1;
      const nq=bl?V.add(l.q,V.mul(n,sg*s)):l.q,or=bl?l.a:l.b;
      const chooseBase=bl&&!made.length;
      const a=yield*this.pt(chooseBase?'Precise la segunda referencia. Intro o D para designar la cota de origen:':'Precise la segunda referencia o [Designar/desHacer]. Intro para terminar:',{op:['D','DESIGNAR','H'],gh:p=>[this.dm({k:l.k,a:or,b:p,q:nq})]});
      if(a.txt==='H'){
        if(made.length){this.undo1();const id=made.pop();l=this.E.find(e=>e.id===id);if(!l)return}
        else this.write('No hay cotas de esta serie para deshacer.');
        continue
      }
      if(a.txt||(chooseBase&&a.enter)){
        const sel=yield{p:'Designe una cota lineal cerca del origen deseado:',k:'ent'};
        if(sel.enter)return;
        if(!linear(sel.ent)){this.write('Elige una cota lineal.');continue}
        l=sel.ent;
        if(bl&&sel.at){
          const axis=l.k==='h'?0:l.k==='v'?1:null;
          const dist=p=>axis===null?D2(sel.at,p):Math.abs(sel.at[axis]-p[axis]);
          if(dist(l.b)<dist(l.a))l={...l,a:l.b,b:l.a}
        }
        made.length=0;continue
      }
      if(!a.pt)return;
      const e=this.dm({k:l.k,a:or,b:a.pt,q:nq,by:bl?'base':'cont',chainStart:bl?l.id:(l.chainStart??l.id)});
      if(dimVal(e)<1e-8){this.write('Elige un punto distinto del origen.');continue}
      made.push(l.id);this.adds([e],'dim');this.dimR(e);l=e
    }
  },
  *cACOCONTINUA(){yield*this.ser(0)},*cACOLINEABASE(){yield*this.ser(1)},
  *cDIRECTRIZM(){let a=yield*this.pt('Precise ubicación de punta de flecha de directriz o [introducción previa de Texto/SEgmento de conexión de directriz primero/Contenido primero/Opciones] <Opciones>:');if(!a.pt)return;const p=a.pt;a=yield*this.pt('Precise ubicación de segmento de conexión de directriz:',{base:p,pv:'line'});if(!a.pt)return;const q=a.pt,S=TST[this.cts];this.txtD('Editor de texto','',S.h||this.mem.th||2.5,(s,h)=>this.adds([{t:'ldr',p:[p,q],s,h,st:this.cts,...(S.an?{an:1,scs:[this.esc]}:{})}],'leader'))},
  *cTABLA(){let o=null;this.dialog('Insertar tabla',`<p>Estilo de tabla: <b>Standard</b> (título, encabezado y datos)</p><div class="ug"><label>Columnas<input type="text" name="c" value="3"></label><label>Filas de datos<input type="text" name="f" value="2"></label><label>Anchura de columna<input type="text" name="w" value="30"></label><label>Altura de texto<input type="text" name="h" value="2.5"></label></div>`,f=>{const c=Math.max(1,Math.min(10,f.get('c')|0)),r=Math.max(1,Math.min(20,f.get('f')|0)),h=+f.get('h')||2.5;o={t:'tab',h,rh:h*2.6,cw:Array(c).fill(+f.get('w')||30),d:Array.from({length:r+2},()=>Array(c).fill('')),st:this.cts};setTimeout(()=>{this.cmd='TABLA';this.gen=this.tabP(o);this.step(undefined)})})},
  *tabP(o){const a=yield*this.pt('Precise punto de inserción:',{gh:p=>[{...o,p}]});if(a.pt){this.adds([{...o,p:a.pt}],'table');this.tabD(this.E.at(-1))}},
  tabD(e){const c=e.cw.length;this.dialog('Contenido de la tabla',`<div class="tbe" data-columns="${c}">${e.d.map((r,i)=>i?r.map((v,j)=>`<input type="text" name="c${i}_${j}" value="${esc(v)}" aria-label="Fila ${i+1}, columna ${j+1}" placeholder="${i===1?'Encabezado':''}">`).join(''):`<input type="text" name="c0_0" value="${esc(r[0])}" placeholder="Título" aria-label="Título">`).join('')}</div>`,f=>{this.edit([e.id],x=>({...x,d:x.d.map((r,i)=>r.map((v,j)=>simb(f.get(`c${i}_${j}`)??'')))}),'tabedit')},'Aceptar',{cls:'wide'})},
  /* ================= referencia a objetos ================= */
  *cREFENT(){this.dialog('Parámetros de dibujo',`<fieldset><legend>Referencia a objetos</legend><div class="ug">${Object.entries(OSN).map(([k,n])=>`<label class="ck"><input type="checkbox" name="${k}" ${this.os[k]?'checked':''}> ${n}</label>`).join('')}</div></fieldset><fieldset><legend>Rastreo polar</legend><label>Incremento de ángulo<select name="pinc">${opts([90,45,30,22.5,18,15,10,5].map(x=>[String(x),x]),this.pinc)}</select></label></fieldset>`,f=>{this.os=Object.fromEntries(Object.keys(OSN).filter(k=>f.get(k)).map(k=>[k,1]));this.pinc=+f.get('pinc');this.on('osset',this.os)})},
  /* ================= presentación ================= */
  *cVMULT(){if(this.sp!=='P'){this.write('** Comando no permitido en la ficha Modelo **');return}if(this.av)this.av=null;let a=yield*this.pt('Precise esquina de ventana o [ACT/DES/Ajustar/Trazadosombreado/Bloquear/NUevo/GUardado/obJeto/Poligonal/Restituir/Capa/2/3/4] <Ajustar>:',{op:['B']});if(a.txt==='B'){a=yield{p:'Bloqueo en vista de ventana [ACT/DES]:',k:'raw'};const on=a.txt?.[0]==='A';const L=yield*this.sele();this.snap();L.forEach(e=>{if(e.t==='vp')e.lk=on?1:0});this.sel.clear();this.touch('vplock',on);return}
    let p,q;if(a.enter){p=[8,8];q=[this.pg.w-8,this.pg.h-8]}else{p=a.pt;a=yield*this.pt('Precise esquina opuesta:',{base:p,pv:'rect'});if(!a.pt)return;q=a.pt}const w=Math.abs(p[0]-q[0]),h=Math.abs(p[1]-q[1]);if(w<5||h<5){this.write('La ventana es demasiado pequeña.');return}const b=entBox(this.DB.M)||[0,0,100,100],sc=Math.min(w/(b[2]-b[0]),h/(b[3]-b[1]))*.95;this.adds([{t:'vp',x:Math.min(p[0],q[0]),y:Math.min(p[1],q[1]),w,h,cx:(b[0]+b[2])/2,cy:(b[1]+b[3])/2,sc,lk:0}],'vp');this.write('Regenerando modelo.')},
  *cESPACIOM(){if(this.sp!=='P'){this.write('** Comando no permitido en la ficha Modelo **');return}const v=this.vpA()||this.DB.P.find(e=>e.t==='vp');if(!v){this.write('No hay ninguna ventana gráfica.');return}this.goVp(v)},
  *cESPACIOP(){if(this.av)this.goVp(null);else this.write('Ya está en espacio papel.')},
  goVp(v){this.sel.clear();this.av=v?v.id:null;this.uiProps();this.draw();this.on(v?'mspace':'pspace',v)},
  setVs(s){const v=this.vpA();if(!v)return;if(v.lk){toast('La ventana está bloqueada: desbloquéala para cambiar la escala.');this.uiProps();return}this.snap();v.sc=s;this.uiProps();this.draw();this.dirty=true;this.sync();this.on('vpscale',v)},
  setEsc(s){this.esc=s;if(this.tg.auto){for(const e of this.DB.M)if(e.an&&!e.scs.some(x=>near(x,s,1e-6)))e.scs.push(s)}this.draw();this.on('annscale',s)},
  pgF(g,pl){const O={Ninguno:'Ninguno','DWG To PDF.pc3':'DWG To PDF.pc3','AutoCAD PDF (General Documentation).pc3':'AutoCAD PDF (General Documentation).pc3'};return`<div class="ug"><fieldset><legend>Impresora/trazador</legend><label>Nombre<select name="dev">${opts(Object.keys(O),g.dev)}</select></label></fieldset><fieldset><legend>Tamaño de papel</legend><label>Papel<select name="name">${opts(PAPEL.map(p=>p[0]),g.name)}</select></label></fieldset><fieldset><legend>Área de trazado</legend><label>Qué trazar<select name="area">${opts(this.sp==='P'?['Presentación','Extensión','Ventana','Pantalla']:['Extensión','Ventana','Pantalla','Límites'],g.area)}</select></label><label class="ck"><input type="checkbox" name="cen" ${g.cen?'checked':''}> Centrar trazado</label></fieldset><fieldset><legend>Escala de trazado</legend><label>Escala<select name="sc">${opts(['Escala hasta ajustar','1:1','1:2','1:5','1:10','2:1'],g.sc)}</select></label></fieldset><fieldset><legend>Tabla de estilos de trazado</legend><label>Plumillas<select name="ctb">${opts(['Ninguno','acad.ctb','monochrome.ctb','Grayscale.ctb'],g.ctb)}</select></label></fieldset><fieldset><legend>Orientación del dibujo</legend><label class="ck"><input type="radio" name="ori" value="Vertical" ${g.ori==='Vertical'?'checked':''}> Vertical</label><label class="ck"><input type="radio" name="ori" value="Horizontal" ${g.ori!=='Vertical'?'checked':''}> Horizontal</label></fieldset></div>${pl?'<button type="button" class="btn2" data-pv>Vista preliminar…</button>':''}`},
  pgR(f){const n=f.get('name'),P=PAPEL.find(p=>p[0]===n),o=f.get('ori'),a=[Math.max(P[1],P[2]),Math.min(P[1],P[2])];return{dev:f.get('dev'),name:n,area:f.get('area'),cen:!!f.get('cen'),sc:f.get('sc'),ctb:f.get('ctb'),ori:o,w:o==='Horizontal'?a[0]:a[1],h:o==='Horizontal'?a[1]:a[0]}},
  *cPREPPAGINA(){if(this.sp!=='P'){this.write('Pasa antes a una presentación.');toast('Haz clic en la ficha Presentación1.');return}this.dialog('Configurar página - Presentación1',this.pgF(this.pg),f=>{this.pg=this.pgR(f);this.setView(-8,-8,this.pg.w+8,this.pg.h+8);this.draw();this.on('page',this.pg)},'Aceptar',{cls:'wide'})},
  *cTRAZAR(){const d=this.dialog(`Trazar - ${this.sp==='P'?'Presentación1':'Modelo'}`,this.pgF(this.sp==='P'?this.pg:{...this.pg,area:'Extensión',sc:'Escala hasta ajustar'},1),f=>{const g=this.pgR(f);if(g.dev==='Ninguno'){toast('Elige una impresora o DWG To PDF.pc3.');return false}setTimeout(()=>this.dialog('Nombre del PDF en el simulador',`<p class="small">Este paso genera una vista previa en el taller. Para guardar un PDF en tu equipo, traza el dibujo en AutoCAD.</p><label class="fl">Nombre de archivo:<input type="text" name="n" value="${esc(this.name.replace(/\.\w+$/,''))}${this.sp==='P'?'':'-Modelo'}.pdf"></label>`,q=>{const n=q.get('n').trim().replace(/(\.pdf)?$/i,'.pdf');if(n.toLowerCase()==='.pdf'||/[\\/:*?"<>|]/.test(n)){toast('Nombre no válido.');return false}if(this.sp==='P')this.pg=g;this.write(`Trazado simulado · ${n}`);const o={...g,file:n,sp:this.sp,from:this.name};this.on('plot',o);setTimeout(()=>this.preview(g,n))},'Ver trazado'))},'Aceptar',{cls:'wide'});d.querySelector('[data-pv]').onclick=()=>{const g=this.pgR(new FormData(d));this.preview(g,'Vista preliminar',1);this.on('preview',g)}},
  preview(g,t,ov){const d=this.dialog(t,`<canvas class="pvw" aria-label="Vista previa de trazado simulado"></canvas><p class="small">${esc(g.name)} · ${g.ctb==='Ninguno'?'colores del dibujo':esc(g.ctb)} · ${this.sp==='P'?'Presentación1':'Modelo'} · ${esc(g.sc)} · Vista simulada</p>`,()=>{},'Cerrar',{cls:'wide',nc:1,over:ov}),c=d.querySelector('canvas'),W=Math.min(660,this.W*.86),k=Math.min(W/g.w,Math.max(200,this.H*.62)/g.h),r=devicePixelRatio||1;c.width=g.w*k*r;c.height=g.h*k*r;c.style.width=g.w*k+'px';const x=c.getContext('2d');x.scale(r,r);x.fillStyle='#fff';x.fillRect(0,0,g.w*k,g.h*k);const mono=g.ctb==='monochrome.ctb'||g.ctb==='Grayscale.ctb';
    if(this.sp==='P'&&g.area==='Presentación'){
      const fs=g.sc==='Escala hasta ajustar'?Math.min(g.w/this.pg.w,g.h/this.pg.h):ESCS.find(e=>e[0]===g.sc)?.[1]||1;
      const dx=g.cen?(g.w-this.pg.w*fs)/2:0,dy=g.cen?(g.h-this.pg.h*fs)/2:0;
      this.sheet(x,p=>[(dx+p[0]*fs)*k,(g.h-dy-p[1]*fs)*k],k*fs,mono,1)
    }else{const b=this.sp==='P'?[0,0,this.pg.w,this.pg.h]:g.area==='Pantalla'?[...this.M(0,this.H),...this.M(this.W,0)]:entBox(this.DB.M.filter(e=>this.vis(e)&&this.layer(e.ly||'0')?.pl!==0))||[0,0,1,1],fs=g.sc==='Escala hasta ajustar'?Math.min((g.w-10)/(b[2]-b[0]),(g.h-10)/(b[3]-b[1])):ESCS.find(e=>e[0]===g.sc)?.[1]||1,cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2,o=g.cen||g.sc==='Escala hasta ajustar'?[g.w/2-cx*fs,g.h/2-cy*fs]:[5-b[0]*fs,5-b[1]*fs],S=p=>[(p[0]*fs+o[0])*k,(g.h-p[1]*fs-o[1])*k];if(this.sp==='P')this.sheet(x,S,k*fs,mono,1);else for(const e of this.DB.M)if(this.vis(e)&&this.layer(e.ly||'0')?.pl!==0)this.ent(x,e,{S,k:k*fs,pap:1,mono,ps:k,plot:1})}},
  sheet(c,S,k,mono,plot){const P=this.DB.P.filter(e=>this.vis(e)&&!(plot&&this.layer(e.ly||'0')?.pl===0));
    for(const v of this.DB.P)if(v.t==='vp'&&this.vis(v)){const a=S([v.x,v.y+v.h]);c.save();c.beginPath();c.rect(a[0],a[1],v.w*k,v.h*k);c.clip();const old=ACT;ACT={esc:v.sc};const X={S:p=>S([v.x+v.w/2+(p[0]-v.cx)*v.sc,v.y+v.h/2+(p[1]-v.cy)*v.sc]),k:k*v.sc,pap:1,mono,ps:k,vp:v,plot};for(const e of this.DB.M)if(this.vis(e)&&!(plot&&this.layer(e.ly||'0')?.pl===0)&&!(e.an&&!e.scs.some(s=>near(s,v.sc,1e-6))))this.ent(c,e,X,null,this.av===v.id&&this.sel.has(e.id));ACT=old;c.restore()}
    for(const e of P){if(e.t==='vp'){const a=S([e.x,e.y+e.h]),on=this.av===e.id;c.strokeStyle=!plot&&this.sel.has(e.id)?'#1a6fd0':this.colOf(e,{pap:1,mono});c.lineWidth=on&&!plot?3:!plot&&this.sel.has(e.id)?2.2:Math.max(.7,.25*k);c.strokeRect(a[0],a[1],e.w*k,e.h*k)}else this.ent(c,e,{S,k,pap:1,mono,ps:k,plot},null,!this.av&&!plot&&this.sel.has(e.id))}},
  /* ================= dibujo en pantalla ================= */
  ent(c,e,X,up,sel){const{S,k}=X;if(up){const ly=e.ly&&e.ly!=='0'?e.ly:up.ly;if(!this.vis({ly})||X.plot&&this.layer(ly||'0')?.pl===0)return}if(e.t==='grp'){e.es.forEach(x=>this.ent(c,x,X,e,sel));return}
    const col=sel?(X.pap?'#1a6fd0':'#5aa9f0'):this.colOf(e,X,up),lw=this.lwOf(e,up);c.strokeStyle=c.fillStyle=col;c.lineWidth=X.ps?Math.max(.7,lw*X.ps)+(sel?1.2:0):(sel?2.4:this.tg.lwt?Math.max(1,lw*6):1.3);c.setLineDash([]);
    const poly=L=>{c.beginPath();for(const[a,b]of L){c.moveTo(...S(a));c.lineTo(...S(b))}c.stroke()},arw=(p,u,f)=>{const q=S(p),l=f*k,v=[u[0],-u[1]],n=[-v[1],v[0]];c.beginPath();c.moveTo(...q);c.lineTo(q[0]-v[0]*l-n[0]*l/6,q[1]-v[1]*l-n[1]*l/6);c.lineTo(q[0]-v[0]*l+n[0]*l/6,q[1]-v[1]*l+n[1]*l/6);c.fill()};
    const txt=t=>{const h=txtH(t),px=h*k;if(px<.8)return;const s=TST[t.st]||TST.Standard,q=S(t.p);c.save();c.translate(...q);c.rotate(-(t.rot||0));c.font=`${px*(s.fn==='txt.shx'?1.35:1.4)}px ${s.f}`;c.textAlign=t.j==='C'||t.j==='M'?'center':'left';String(t.s).split('\n').forEach((l,i)=>c.fillText(l,0,t.m?px*(1+1.66*i):t.j==='M'?px/2:0));c.restore()};
    if(e.t==='text'){txt(e);return}
    if(e.t==='dim'||e.t==='ldr'){if(X.ps)c.lineWidth=Math.max(.6,.18*X.ps);else if(!sel)c.lineWidth=1;const g=e.t==='dim'?dimGeo(e):ldrGeo(e);poly(g.L);g.A.forEach(a=>arw(a[0],a[1],g.f));txt(g.T);return}
    if(e.t==='tab'){const[x,y]=e.p,W=e.cw.reduce((a,b)=>a+b,0),n=e.d.length,L=[];for(let i=0;i<=n;i++)L.push([[x,y-i*e.rh],[x+W,y-i*e.rh]]);let q=x;L.push([[x,y],[x,y-n*e.rh]],[[x+W,y],[x+W,y-n*e.rh]]);e.cw.slice(0,-1).forEach(w=>{q+=w;L.push([[q,y-e.rh],[q,y-n*e.rh]])});poly(L);txt({p:[x+W/2,y-e.rh/2],h:e.h*1.15,s:e.d[0][0],j:'M',st:e.st});e.d.slice(1).forEach((r,i)=>{let q=x;r.forEach((v,j)=>{txt({p:i?[q+e.h*.7,y-(i+1.5)*e.rh-e.h/2]:[q+e.cw[j]/2,y-1.5*e.rh],h:e.h,s:v,j:i?'I':'M',st:e.st});q+=e.cw[j]})});return}
    if(e.t==='hatch'){c.save();c.beginPath();const B=[1/0,1/0,-1/0,-1/0];for(const l of e.lp){l.forEach((p,i)=>{const q=S(p);i?c.lineTo(...q):c.moveTo(...q);B[0]=Math.min(B[0],q[0]);B[1]=Math.min(B[1],q[1]);B[2]=Math.max(B[2],q[0]);B[3]=Math.max(B[3],q[1])});c.closePath()}const P=HAT[e.pat];if(!P){c.globalAlpha=.85;c.fill('evenodd');c.restore();return}c.clip('evenodd');c.lineWidth=X.ps?Math.max(.5,.13*X.ps):sel?1.8:1;const R=Math.hypot(B[2]-B[0],B[3]-B[1])/2+2,o=[(B[0]+B[2])/2,(B[1]+B[3])/2],z=S([0,0]);for(const[a,sp]of P){const d=sp*(e.sc||1)*k,t=-(a+(e.ang||0))*RAD,u=[Math.cos(t),Math.sin(t)],n=[-u[1],u[0]];if(d<2){c.globalAlpha=.4;c.fillRect(B[0],B[1],B[2]-B[0],B[3]-B[1]);break}const w=(z[0]-o[0])*n[0]+(z[1]-o[1])*n[1];c.beginPath();for(let i=Math.ceil((-R-w)/d);i*d+w<=R;i++){const m=i*d+w,q=[o[0]+n[0]*m,o[1]+n[1]*m];c.moveTo(q[0]-u[0]*R,q[1]-u[1]*R);c.lineTo(q[0]+u[0]*R,q[1]+u[1]*R)}c.stroke()}c.restore();return}
    const pt=this.ltOf(e,up);if(pt){const f=(X.ps||k)*this.lts*(e.ls||1),d=pt.map(v=>Math.max(.4,v*f));if(d.reduce((a,b)=>a+b)>5)c.setLineDash(d)}
    const r=Math.max(e.r||0,e.b?.some(x=>x)?20:0),n=e.t==='circle'||e.t==='arc'||r?X.ps?96:Math.max(8,Math.min(180,Math.round(4.5*Math.sqrt((e.r||r)*this.regK)))):0;
    if(e.t==='line'){c.beginPath();c.moveTo(...S(e.a));c.lineTo(...S(e.b));c.stroke()}else{const G=entSegs(e,Math.max(8,n||48));c.beginPath();G.forEach(([a,b],i)=>{if(!i)c.moveTo(...S(a));c.lineTo(...S(b))});if(isClosed(e))c.closePath();c.stroke()}c.setLineDash([])},
  paint(){const c=this.cx,k=this.v.k,W=this.W,H=this.H,P=this.sp==='P';ACT=this;c.setTransform(this.dpr,0,0,this.dpr,0,0);c.setLineDash([]);c.fillStyle=P?'#8b929a':'#212830';c.fillRect(0,0,W,H);const S=p=>this.S(p);
    if(P){const a=this.S0([0,this.pg.h]);c.fillStyle='#0004';c.fillRect(a[0]+5,a[1]+5,this.pg.w*k,this.pg.h*k);c.fillStyle='#fff';c.fillRect(a[0],a[1],this.pg.w*k,this.pg.h*k);c.strokeStyle='#9aa3ad';c.lineWidth=1;c.setLineDash([6,5]);c.strokeRect(a[0]+5*k,a[1]+5*k,(this.pg.w-10)*k,(this.pg.h-10)*k);c.setLineDash([]);this.sheet(c,p=>this.S0(p),k,0,0)}
    else{if(this.tg.grid){let g=10**Math.ceil(Math.log10(12/k));const a=this.M(0,H),b=this.M(W,0);
        for(const[ax,i0,i1]of[[0,a[0],b[0]],[1,a[1],b[1]]])for(let i=Math.ceil(i0/g);i<=i1/g;i++){c.strokeStyle=i===0?(ax?'#7a3038':'#2f6b3c'):i%5?'#29313b':'#343f4b';c.lineWidth=1;const s=this.S(ax?[0,i*g]:[i*g,0]);c.beginPath();if(ax){const y=Math.round(s[1])+.5;c.moveTo(0,y);c.lineTo(W,y)}else{const x=Math.round(s[0])+.5;c.moveTo(x,0);c.lineTo(x,H)}c.stroke()}}
      const X={S,k};for(const h of[1,0])for(const e of this.E)if((e.t==='hatch')===!!h&&this.vis(e))this.ent(c,e,X,null,this.sel.has(e.id))}
    if(this.sel.size)for(const e of this.E)if(this.sel.has(e.id)){c.lineWidth=1;for(const g of gripPts(e)){const p=S(g);c.fillStyle='#1f7fd6';c.fillRect(p[0]-4,p[1]-4,8,8)}}
    if(!P){c.lineWidth=1.6;c.strokeStyle=c.fillStyle='#d6dde4';c.font='600 12px Montserrat';let o=S([0,0]);if(o[0]<14||o[1]>H-14||o[0]>W-60||o[1]<60)o=[24,H-24];c.beginPath();c.moveTo(o[0],o[1]-44);c.lineTo(o[0],o[1]);c.lineTo(o[0]+44,o[1]);c.stroke();c.strokeRect(o[0]-4,o[1]-4,8,8);c.fillText('X',o[0]+48,o[1]+4);c.fillText('Y',o[0]-4,o[1]-50)}
    const r=this.req,m=this.mouse,ink=P?'#17202a':'#f2f4f6';
    if(r?.gh&&(m||r.k==='raw'||r.k==='str')){const L=r.gh(this.cur||[0,0])||[];c.globalAlpha=.75;for(const e of L.slice(0,400)){const x={...e};if(!P&&!x.col)x.col='#a9d4f5';this.ent(c,x,{S,k:this.Kx(),...(P?{pap:1,ps:k}:{})})}c.globalAlpha=1;c.setLineDash([])}
    if(r?.base&&r.pv&&this.cur&&m){const b=S(r.base),q=r.k==='raw'?m:S(this.cur);c.setLineDash([5,4]);c.strokeStyle=ink;c.lineWidth=1;c.beginPath();
      if(r.pv==='circle'){c.arc(b[0],b[1],Math.hypot(q[0]-b[0],q[1]-b[1]),0,7);c.moveTo(...b);c.lineTo(...q)}else if(r.pv==='rect'||r.pv==='zwin')c.rect(b[0],b[1],q[0]-b[0],q[1]-b[1]);else{c.moveTo(...b);c.lineTo(...q)}c.stroke();c.setLineDash([])}
    if(this.win&&m){const a=S(this.win.a),cr=m[0]<a[0];c.fillStyle=cr?'#2ea04340':'#2f7fe040';c.strokeStyle=cr?'#7fe08f':'#8fc4ff';if(cr)c.setLineDash([5,4]);c.fillRect(a[0],a[1],m[0]-a[0],m[1]-a[1]);c.strokeRect(a[0],a[1],m[0]-a[0],m[1]-a[1]);c.setLineDash([])}
    if(this.fen&&m){const a=S(this.fen);c.strokeStyle='#7fe08f';c.setLineDash([5,4]);c.beginPath();c.moveTo(...a);c.lineTo(...m);c.stroke();c.setLineDash([])}
    if(m&&r?.k==='pt'&&this.trk?.length&&this.cur){const q=S(this.cur);c.strokeStyle='#4bdc6a';c.lineWidth=1;c.setLineDash([3,4]);for(const t of this.trk){const a=S(t),u=V.uni(V.sub(q,a));c.beginPath();c.moveTo(...a);c.lineTo(q[0]+u[0]*60,q[1]+u[1]*60);c.stroke()}c.setLineDash([])}
    for(const a of this.acq||[])if(r?.k==='pt'){const p=S(a);c.strokeStyle='#4bdc6a';c.lineWidth=2;c.beginPath();c.moveTo(p[0]-5,p[1]);c.lineTo(p[0]+5,p[1]);c.moveTo(p[0],p[1]-5);c.lineTo(p[0],p[1]+5);c.stroke()}
    if(this.snapP&&r?.k==='pt'&&m){const p=S(this.snapP.q),z=6;c.strokeStyle='#3fd35f';c.lineWidth=2;c.beginPath();const l=(...a)=>a.forEach((q,i)=>i?c.lineTo(p[0]+q[0]*z,p[1]+q[1]*z):c.moveTo(p[0]+q[0]*z,p[1]+q[1]*z));switch(this.snapP.k){case'Centro':c.arc(p[0],p[1],7,0,7);break;case'Punto medio':l([0,-1.2],[1.2,1],[-1.2,1],[0,-1.2]);break;case'Cuadrante':l([0,-1.3],[1.3,0],[0,1.3],[-1.3,0],[0,-1.3]);break;case'Intersección':l([-1,-1],[1,1]);l([1,-1],[-1,1]);break;case'Perpendicular':l([-1,-1],[-1,1],[1,1]);l([-1,0],[0,0],[0,1]);break;case'Tangente':c.arc(p[0],p[1]+1,5.5,0,7);l([-1.2,-1],[1.2,-1]);break;default:c.rect(p[0]-6,p[1]-6,12,12)}c.stroke();c.fillStyle=P?'#0c5f22':'#e9f7ec';c.font='600 11px Montserrat';c.fillText(this.snapP.k,p[0]+12,p[1]-9)}
    if(m&&r?.k!=='pan'){const p=this.snapP&&r?.k==='pt'?S(this.snapP.q):m;c.strokeStyle=ink;c.lineWidth=1;const z=34,b=r?.k==='sel'||r?.k==='ent';c.beginPath();if(!b){c.moveTo(p[0]-z,p[1]+.5);c.lineTo(p[0]+z,p[1]+.5);c.moveTo(p[0]+.5,p[1]-z);c.lineTo(p[0]+.5,p[1]+z)}c.stroke();if(!r||b)c.strokeRect(p[0]-4.5,p[1]-4.5,10,10)}}
});

/* ======================================================================
   Ayudas para escribir lecciones: ventana, práctica, figura de referencia y comprobaciones
   ====================================================================== */
const lec=o=>LS.push({win:()=>acWin(o.w),side:()=>o.sd||'',mount(){const st=L.st,a=typeof o.a==='function'?o.a():o.a;acStart({...a,on:(w,i)=>{if(L.st===st&&st.A)o.ev(w,i,st,st.A)}});if(o.fig){const f=()=>{if(L.st===st&&$('#acfig'))st.A.fig($('#acfig'),o.fig())};f();document.fonts?.ready.then(f)}o.mo&&o.mo(st,st.A)},...o});
/* figura acotada sobre fondo blanco, dibujada con el mismo motor */
Acad.prototype.fig=function(c,E){const W=c.clientWidth||300,b=entBox(E),s=(b[2]-b[0])/W*4.6;DST._f={...DEF_D,esc:s};const x=entBox(E.map(e=>e.t==='dim'?{...e,st:'_f'}:e)),m=s*1.6,w=x[2]-x[0]+2*m,h=x[3]-x[1]+2*m,k=W/w,H=Math.round(h*k),r=devicePixelRatio||1;c.width=W*r;c.height=H*r;c.style.height=H+'px';const g=c.getContext('2d');g.scale(r,r);g.fillStyle='#fff';g.fillRect(0,0,W,H);const S=p=>[(p[0]-x[0]+m)*k,(x[3]+m-p[1])*k],old=ACT;ACT={esc:1};for(const e of E)this.ent(g,{...e,col:e.col||(e.t==='dim'?'#0a63a5':'#111'),lw:e.lw||(e.t==='dim'||e.lt?'0.18':'0.50'),...(e.t==='dim'?{st:'_f'}:{})},{S,k,pap:1,ps:3.4});ACT=old;delete DST._f};
const FIGC=t=>`<div class="box"><h3>${t}</h3><canvas id="acfig" class="afig" role="img" aria-label="${t}: figura con medidas en milímetros"></canvas></div>`;
const seq=(t,l)=>`<div class="box"><h3>${t}</h3><ul class="ifl">${l.map(x=>`<li>${x}</li>`).join('')}</ul></div>`;
const flat=e=>e.t==='grp'?e.es.flatMap(flat):[e];
const cir=(A,x,y,r,t=.01)=>A.E.flatMap(flat).find(e=>e.t==='circle'&&nearP(e.c,x,y,t)&&near(e.r,r,t));
const segs=(A,P,z=1)=>P.every((p,i)=>i===P.length-1&&!z||hasSeg(A.E,p,P[(i+1)%P.length]));
const plz=(A,f)=>A.E.find(e=>e.t==='pl'&&e.z&&f(e));
const rRad=(e,r)=>{const a=pieces(e).filter(q=>q.c);return a.length===4&&a.every(q=>near(q.r,r))};
const bxIs=(e,a,b,c,d,t=.01)=>{const q=entBox([e]);return q&&[a,b,c,d].every((v,i)=>near(q[i],v,t))};
const LN=(x0,y0,x1,y1,o)=>({t:'line',a:[x0,y0],b:[x1,y1],...o}),CI=(x,y,r,o)=>({t:'circle',c:[x,y],r,...o}),RC=(x0,y0,x1,y1,o)=>({t:'pl',z:1,p:[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],...o}),DM=(k,a,b,q,o)=>({t:'dim',k,a,b,q,...o}),DR=(k,c,r,q,o)=>({t:'dim',k,c,r,q,...o}),TX=(s,x,y,h,o)=>({t:'text',s,p:[x,y],h,...o});
const EJE={col:'#c0392b',lt:'CENTRO2',ls:.35};

/* ======================================================================
   Módulo I · Introducción a AutoCAD
   ====================================================================== */
/* ---------- 1 · La interfaz y la línea de comandos ---------- */
const ZN=[
 {k:'cinta',n:'Cinta de opciones',d:'Las fichas (<b>Inicio</b>, <b>Inserción</b>, <b>Anotar</b>…) cambian los grupos de botones. En <b>Inicio</b> están los de dibujar y modificar.'},
 {k:'cli',n:'Línea de comandos',d:'AutoCAD te habla desde aquí: dice qué dato espera. También aquí se escriben los comandos y sus opciones.'},
 {k:'area',n:'Área de dibujo',d:'El espacio donde se dibuja a tamaño real. Abajo a la izquierda, el icono del <b>SCP</b> marca hacia dónde crecen X e Y.'},
 {k:'estado',n:'Barra de estado',d:'Coordenadas del cursor, cambio entre <b>Modelo</b> y <b>Presentación</b>, y las ayudas al dibujo: rejilla, Orto, referencias a objetos.'},
 {k:'fichas',n:'Fichas de archivo',d:'Una ficha por cada dibujo abierto. El asterisco junto al nombre avisa de que hay cambios sin guardar.'},
 {k:'cubo',n:'ViewCube',d:'Orienta la vista. En 2D debe quedar en <b>SUPERIOR</b>. Si la vista se inclina, un clic en esa cara la endereza.'},
 {k:'nav',n:'Barra de navegación',d:'Accesos a <b>Encuadre</b> y <b>Zoom</b> para cuando no tienes un ratón con rueda.'},
 {k:'qat',n:'Barra de acceso rápido',d:'Nuevo, Guardar, Deshacer y Rehacer, siempre visibles arriba, sin importar la ficha activa de la cinta.'}];
LS.push({id:'interfaz',g:0,n:'La interfaz y la línea de comandos',ref:'Manual 1.1 a 1.3 · Guía M1, ejercicios 1 y 2',
title:'La interfaz y el diálogo con la línea de comandos',
key:'AutoCAD funciona como una conversación: tú inicias un comando, él pide un dato y tú respondes. Primero ubica las ocho zonas de la pantalla. Después dibuja tus primeros objetos leyendo lo que pide la línea de comandos.',
win:()=>acWin(),
side:()=>`<div class="box"><h3>Práctica</h3><div class="chips" id="l1m"><button data-l1="z" class="cur" aria-pressed="true">1 · Recorrido</button><button data-l1="c" aria-pressed="false">2 · Comandos</button></div><div id="l1d" class="l1d"></div></div>`,
mount(){const st=L.st;Object.assign(st,{mode:'z',i:0,found:{},err:0});
  const A=acStart({view:[-30,-30,150,90],msg:'Autodesk AutoCAD 2026',on:(w,i)=>this.ev(w,i)});
  const f=e=>{if(st.mode!=='z'||e.target.closest('.acdlg'))return;const z=e.target.closest('[data-zn]');if(!z)return;e.preventDefault();e.stopPropagation();if(e.type==='click')this.zone(z.dataset.zn)};
  for(const t of['click','pointerdown'])$('#swwin').addEventListener(t,f,{capture:true,signal:A.ac.signal});
  this.paint()},
zone(k){const st=L.st,c=ZN[st.i];if(!c)return;
  if(k===c.k){st.found[k]=1;st.i++;const e=$(`#swwin [data-zn=${k}]`);e.classList.add('zok');if(st.i===ZN.length&&st.err<=2)st.clean=1}
  else{st.err++;toast(`Eso es: ${ZN.find(z=>z.k===k).n}. Busca otra zona.`)}
  this.paint();checkMs()},
paint(){const st=L.st,d=$('#l1d'),c=ZN[st.i],p=ZN[st.i-1];$('#swwin').classList.toggle('tour',st.mode==='z');
  document.querySelectorAll('[data-l1]').forEach(b=>{const on=b.dataset.l1===st.mode;b.classList.toggle('cur',on);b.setAttribute('aria-pressed',on)});
  d.innerHTML=st.mode==='z'?`${c?`<p class="ask">Haz clic en: <b>${c.n}</b></p>`:`<p class="ask">${st.clean?'<b>Recorrido completo.</b> Pasa a «2 · Comandos».':'<b>Ya encontraste las ocho zonas.</b> Usa Reiniciar para repetir el recorrido con dos errores o menos.'}</p>`}${p?`<div class="note"><b>${p.n}</b>${p.d}</div>`:''}<p class="small">${st.i} de ${ZN.length} zonas · errores: ${st.err} <button class="btn2" data-l1="r">Reiniciar</button></p>`
   :`<p class="small">Haz clic en el área de dibujo o en la línea de comandos y escribe. <kbd>Intro</kbd> o <kbd>Espacio</kbd> confirman.</p><ol class="ifl"><li><code>L</code> <kbd>Intro</kbd> inicia LINEA</li><li><code>0,0</code> <kbd>Intro</kbd> primer punto</li><li><code>100,0</code> <kbd>Intro</kbd> segundo punto</li><li><kbd>Intro</kbd> termina. Pulsa <kbd>Intro</kbd> otra vez para repetir el comando y <kbd>Esc</kbd> para cancelarlo.</li><li>Elige <b>Círculo</b> en la cinta. Indica un centro y escribe el radio.</li></ol>`},
click(t){const st=L.st,k=t.dataset.l1;if(!k)return false;if(k==='r'){Object.assign(st,{i:0,found:{},err:0});document.querySelectorAll('.zok').forEach(e=>e.classList.remove('zok'))}else st.mode=k;this.paint();return true},
ev(w,i){const st=L.st,A=st.A;if(!A)return;
  if(w==='add'){if(hasSeg(A.E,[0,0],[100,0]))st.ln=1;if(i.t==='circle'&&near(i.r,20)&&st.rib)st.ci=1}
  if(w==='button'){st.rib=i==='CIRCULO'?1:0}
  if(w==='start'&&i!=='CIRCULO')st.rib=0;
  if(w==='repeat')st.rp=1;if(w==='cancel')st.es=1},
ms:[['Recorrido: encuentra la <b>cinta de opciones</b>, la <b>línea de comandos</b> y el <b>área de dibujo</b>',s=>s.found.cinta&&s.found.cli&&s.found.area],
 ['Completa las <b>8 zonas</b> con 2 errores o menos',s=>s.clean],
 ['Dibuja una <b>línea</b> de <code>0,0</code> a <code>100,0</code> escribiendo las coordenadas',s=>s.ln],
 ['Con el programa en espera, pulsa <kbd>Intro</kbd> para <b>repetir</b> el último comando',s=>s.rp],
 ['Cancela un comando a mitad de camino con <kbd>Esc</kbd>',s=>s.es],
 ['Desde la cinta, crea un <b>círculo de radio 20</b> escribiendo el radio',s=>s.ci]],
q:[['¿Dónde indica AutoCAD qué dato espera de ti?',['En la ficha de archivo','En la línea de comandos y junto al cursor','En el ViewCube','En la barra de acceso rápido'],1,'La solicitud aparece en la línea de comandos. Con la entrada dinámica activada se repite al lado del cursor.'],
 ['En la solicitud <code>Precise radio de círculo o [Diámetro]:</code>, ¿qué significan los corchetes?',['Un error del comando','El valor obligatorio','Las opciones que puedes elegir en lugar de responder','El último valor usado'],2,'Los corchetes contienen opciones. Para elegir una se escriben sus letras en mayúscula, en este caso <b>D</b>.'],
 ['¿Qué ocurre al pulsar <kbd>Intro</kbd> cuando no hay ningún comando activo?',['Se guarda el dibujo','Se repite el último comando','Se borra la selección','Se cierra AutoCAD'],1,'Es la forma más rápida de volver a usar la misma herramienta.'],
 ['Empezaste un comando por error. ¿Qué haces?',['Cierro el dibujo sin guardar','Pulso <kbd>Esc</kbd>','Pulso <kbd>Supr</kbd>','Reinicio AutoCAD'],1,'<kbd>Esc</kbd> cancela el comando y deja el programa listo para otra orden.']],
th:()=>`<h3>Cómo leer una solicitud</h3><p>Toda solicitud tiene la misma forma. Aprender a leerla vale más que memorizar botones:</p><p><code>Precise punto siguiente o [Cerrar/desHacer]:</code></p><ul><li><b>Antes de los corchetes:</b> el dato que se espera. Se responde con un clic o con un valor escrito.</li><li><b>Entre corchetes:</b> las opciones, separadas por barras. Se escribe la parte en mayúscula: <b>C</b> para Cerrar, <b>H</b> para desHacer.</li><li><b>Entre &lt; &gt;:</b> cuando aparece, el valor que se acepta con solo pulsar <kbd>Intro</kbd>.</li></ul>
<h3>Tres formas de iniciar un comando</h3><ul><li>Con el botón de la <b>cinta de opciones</b>.</li><li>Escribiendo el <b>nombre</b>: <code>LINEA</code>.</li><li>Escribiendo el <b>alias</b>: <code>L</code>. Es la forma más rápida.</li></ul>
<table class="t"><tr><th>Comando</th><th>Alias</th><th>Para qué</th></tr><tr><td>LINEA</td><td>L</td><td>Segmentos rectos</td></tr><tr><td>CIRCULO</td><td>C</td><td>Círculo por centro y radio</td></tr><tr><td>RECTANG</td><td>REC</td><td>Rectángulo por dos esquinas</td></tr><tr><td>BORRA</td><td>B</td><td>Eliminar objetos</td></tr></table>`,
sw:'Si la línea de comandos desaparece, <kbd>Ctrl</kbd>+<kbd>9</kbd> la muestra de nuevo. <kbd>F2</kbd> amplía el historial. Los nombres en inglés también funcionan si llevan un guion bajo delante: <code>_LINE</code>.',
err:'Seguir haciendo clic sin leer la solicitud. Si AutoCAD «no responde», casi siempre hay un comando esperando un dato: mira la línea de comandos o pulsa <kbd>Esc</kbd>.'});

/* ---------- 2 · Archivos, plantillas y unidades ---------- */
LS.push({id:'archivos',g:0,n:'Archivos, plantillas y unidades',ref:'Manual 1.4 a 1.6 · Guía M1, ejercicios 3 y 4',
title:'Empezar bien: plantilla, unidades y guardado',
key:'Antes de la primera línea hay tres decisiones: con qué plantilla empezar, en qué unidades trabajar y con qué nombre guardar. Aquí preparas <code>M1_Placa.dwg</code>, una placa de 120 × 80 mm dibujada a tamaño real.',
win:()=>acWin(),
side:()=>`<div class="box"><h3>Estado del dibujo</h3><table class="t" id="l2t"></table><p class="small">El asterisco indica cambios sin guardar. Aquí el guardado es simulado. Para crear un DWG real, realiza la práctica en AutoCAD.</p></div>`,
mount(){acStart({units:{ins:'Pulgadas'},view:[0,0,12,9],msg:'Dibujo1.dwg se creó con acad.dwt, la plantilla en pulgadas.',on:(w,i)=>this.ev(w,i)});L.st.A.tpl='acad.dwt';this.paint()},
paint(){const A=L.st.A;if(!A)return;$('#l2t').innerHTML=[['Archivo',A.name],['Plantilla',A.tpl],['Longitud',`${A.un.type}, ${PREC[A.un.prec]}`],['Inserción',A.un.ins],['Cambios sin guardar',A.dirty?'Sí':'No']].map(r=>`<tr><th>${r[0]}</th><td>${esc(r[1])}</td></tr>`).join('')},
ev(w,i){const st=L.st,A=st.A;if(!A)return;
  const plate=segs(A,[[0,0],[120,0],[120,80],[0,80]]),hole=A.E.find(e=>e.t==='circle'&&nearP(e.c,60,40)&&near(e.r,20)),
    okU=A.un.type==='Decimales'&&A.un.prec===2&&A.un.ins==='Milímetros';
  if(w==='new'){st.savedPlate=false;st.tp=i==='acadiso.dwt'?1:st.tp;if(i!=='acadiso.dwt')toast('Esa plantilla no es la métrica en 2D. Vuelve a pulsar Nuevo.')}
  if(w==='units'&&okU&&A.tpl==='acadiso.dwt')st.un=1;
  if(w==='add'){if(plate&&A.tpl==='acadiso.dwt'){if(!st.pl)A.extents(.8);st.pl=1}}
  if(w==='save'&&/^M1_Placa\.dwg$/i.test(i)&&plate){
    st.sv=1;
    if(hole&&st.savedPlate)st.s2=1;
    else if(hole&&!st.s2)toast('Guarda primero la placa sin el círculo. Luego dibuja el círculo y vuelve a guardar.');
    st.savedPlate=!hole
  }
  setTimeout(()=>{if(L.st===st)this.paint()})},
ms:[['Crea un dibujo <b>Nuevo</b> con la plantilla <code>acadiso.dwt</code>',s=>s.tp],
 ['En <b>UNIDADES</b> elige longitud Decimales, precisión <code>0.00</code> e inserción en Milímetros',s=>s.un],
 ['Dibuja la placa con <b>RECTANG</b>: de <code>0,0</code> a <code>120,80</code>',s=>s.pl],
 ['Guárdala como <code>M1_Placa.dwg</code>',s=>s.sv],
 ['Agrega un círculo con centro en <code>60,40</code> y radio 20, y guarda otra vez con <kbd>Ctrl</kbd>+<kbd>S</kbd>',s=>s.s2]],
q:[['Vas a dibujar una pieza en milímetros. ¿Qué plantilla eliges?',['acad.dwt','acad3D.dwt','acadiso.dwt','Cualquiera, porque después se cambia la escala'],2,'<b>acadiso.dwt</b> viene preparada para el sistema métrico. <b>acad.dwt</b> está pensada para pulgadas.'],
 ['Una mesa mide 1500 mm. ¿Con qué medida la dibujas?',['150, para que entre en pantalla','1500, a tamaño real','15, a escala 1:100','Depende del tamaño del papel'],1,'En el espacio modelo se dibuja a tamaño real. La escala se decide después, al preparar la presentación para imprimir.'],
 ['¿Qué cambia si pasas la precisión de <code>0.0000</code> a <code>0.00</code>?',['Los objetos se redondean','Solo la cantidad de decimales que se muestra','El tamaño de la pieza','La versión del archivo'],1,'La precisión afecta a cómo se muestran los valores. La geometría conserva su medida exacta.'],
 ['¿Qué contiene un archivo <code>.bak</code>?',['Una plantilla','La versión anterior del dibujo, antes del último guardado','Un PDF','La configuración de AutoCAD'],1,'Si lo renombras con extensión <b>.dwg</b> puedes abrir la versión anterior.']],
th:()=>`<h3>Los tipos de archivo</h3><table class="t"><tr><th>Extensión</th><th>Qué es</th></tr><tr><td>.dwg</td><td>El dibujo, en el formato propio de AutoCAD</td></tr><tr><td>.dwt</td><td>Plantilla: el punto de partida de dibujos nuevos</td></tr><tr><td>.dxf</td><td>Intercambio con otros programas y máquinas</td></tr><tr><td>.bak</td><td>Copia de la versión anterior</td></tr><tr><td>.sv$</td><td>Autoguardado temporal, por si el programa se cierra de golpe</td></tr></table>
<h3>Qué son las unidades</h3><p>AutoCAD guarda números. Tú decides que una unidad sea un milímetro. El ajuste <b>Escala de inserción</b> registra esa decisión, para que los bloques y dibujos que insertes lleguen con el tamaño correcto. No convierte lo que ya dibujaste.</p><h3>Guardar y Guardar como</h3><p><b>Guardar</b> actualiza el mismo archivo. <b>Guardar como</b> crea otro con distinto nombre, ubicación o formato. Si quien recibe el archivo usa una versión antigua, elige ahí un formato anterior.</p>`,
sw:'Comando <code>UNIDADES</code> (alias <code>UNS</code>). Para abrir el cuadro de plantillas, usa el botón <b>Nuevo</b> de la barra de acceso rápido o <kbd>Ctrl</kbd>+<kbd>N</kbd>.',
err:'Empezar con <code>acad.dwt</code> y dibujar en milímetros. Al principio parece que todo va bien, pero más adelante fallan el tamaño de textos y cotas, los tipos de línea y los bloques insertados.'});

/* ---------- 3 · Navegar por el dibujo ---------- */
const NAV=()=>[{t:'pl',z:1,p:[[0,0],[200,0],[200,120],[0,120]]},{t:'circle',c:[100,60],r:25},...[[20,20],[180,20],[180,100],[20,100]].map(c=>({t:'circle',c,r:6})),
 {t:'pl',z:1,col:'#7cc7ff',p:[[150,46],[172,46],[172,56],[150,56]]},{t:'text',p:[152,50],h:1.6,s:'PLACA REV C',col:'#ffe08a'},
 {t:'circle',c:[1500,900],r:8,col:'#ff8d7a'}];
LS.push({id:'navegar',g:0,n:'Navegar por el dibujo',ref:'Manual 1.7 · Guía M1, ejercicio 5',
title:'Zoom, encuadre y regeneración',
key:'Navegar es cambiar lo que ves, no lo que mide. En <code>M1_Navegacion.dwg</code> hay una placa de 200 × 120 mm, un texto diminuto y un objeto perdido muy lejos. Encuéntralos sin modificar nada.',
win:()=>acWin(),
side:()=>`<div class="box act"><h3>Lee el texto pequeño</h3><p class="small">Está dentro del recuadro celeste de la placa. ¿Qué revisión indica?</p><div class="opts">${['A','B','C','D'].map(k=>attemptButton('rev',k,'REV '+k,readAttempt('rev',0)===k,k==='C')).join('')}</div></div>
 <div class="box"><h3>Con el ratón</h3><ul class="ifl"><li>Rueda: acercar y alejar donde está el cursor</li><li>Rueda presionada y arrastrar: encuadre</li><li>Doble clic en la rueda: zoom extensión</li></ul></div>`,
mount(){L.st.rev=readAttempt('rev',0)==='C';acStart({ents:NAV(),name:'M1_Navegacion.dwg',saved:1,units:{prec:2},view:[-40,-40,260,160],msg:'M1_Navegacion.dwg abierto.',on:(w,i)=>this.ev(w,i)})},
click(t){if(t.dataset.rev){saveAttempt('rev',0,t.dataset.rev);markAttempt(t,t.dataset.rev==='C');L.st.rev=t.dataset.rev==='C';return true}return false},
ev(w,i){const st=L.st,A=st.A;if(!A)return;const vis=(p,m=0)=>{const s=A.S(p);return s[0]>m&&s[1]>m&&s[0]<A.W-m&&s[1]<A.H-m};
  if(w==='wheel'&&vis([100,60])&&50*A.v.k>.5*Math.min(A.W,A.H))st.wh=1;
  if(w==='pan')st.pn=1;
  if(w==='zoom'){if(i==='V'&&vis([152,50])&&A.v.k*1.6>9)st.zv=1;if(i==='E')st.ze=1;if(i==='P'&&st.lost)st.zp=1}
  if((w==='wheel'||w==='zoom')&&vis([1500,900])&&16*A.v.k>60)st.lost=1;
  if(w==='regen'&&A.v.k>8)st.rg=1;
  if(w==='dist'&&near(i.d,200,.005))st.ds=1},
ms:[['Con la <b>rueda</b> o el botón <b>＋</b> en el celular, acércate al agujero central hasta que ocupe más de la mitad de la pantalla',s=>s.wh],
 ['Desplaza la vista con <b>Encuadre</b> (rueda presionada o botón de la barra)',s=>s.pn],
 ['Usa <b>Zoom ventana</b> sobre el recuadro celeste y responde qué revisión dice',s=>s.zv&&s.rev],
 ['Haz <b>Zoom extensión</b> y acércate al <b>objeto perdido</b>, arriba a la derecha',s=>s.ze&&s.lost],
 ['Vuelve a una vista anterior con <b>Zoom previo</b>',s=>s.zp],
 ['Acércate mucho a un agujero hasta verlo facetado y usa <b>REGEN</b>',s=>s.rg],
 ['Comprueba con <b>DIST</b> que el lado inferior de la placa sigue midiendo 200',s=>s.ds]],
q:[['Alejas la vista hasta que la placa se ve como un punto. ¿Cuánto mide ahora?',['Menos','Lo mismo','Depende del monitor','Cero'],1,'El zoom cambia la vista. Las medidas de los objetos no se tocan.'],
 ['Haces Zoom extensión y tu pieza queda diminuta en un rincón. ¿Qué suele pasar?',['El archivo está dañado','Hay algún objeto lejos de la pieza','Falta regenerar','Las unidades están en pulgadas'],1,'Zoom extensión muestra todo lo dibujado. Un objeto olvidado a gran distancia obliga a alejar la vista.'],
 ['Un círculo se ve como un polígono. ¿Qué haces?',['Lo borro y lo dibujo otra vez','Ejecuto REGEN','Aumento la precisión de las unidades','Aumento el radio'],1,'Es una simplificación de pantalla. <b>REGEN</b> recalcula la representación; el círculo siempre fue exacto.'],
 ['¿Qué hace el doble clic en la rueda del ratón?',['Zoom extensión','Repite el comando','Selecciona todo','Gira la vista'],0,'Muestra todo el contenido del dibujo, igual que <code>ZOOM</code> con la opción <b>Extensión</b>.']],
th:()=>`<h3>Las opciones de zoom que más se usan</h3><table class="t"><tr><th>Escribes</th><th>Resultado</th></tr><tr><td><code>Z</code> <kbd>Intro</kbd> <code>E</code> <kbd>Intro</kbd></td><td>Extensión: todo lo dibujado</td></tr><tr><td><code>Z</code> <kbd>Intro</kbd> <code>V</code> <kbd>Intro</kbd></td><td>Ventana: amplía el rectángulo que marques</td></tr><tr><td><code>Z</code> <kbd>Intro</kbd> <code>P</code> <kbd>Intro</kbd></td><td>Previo: vuelve a la vista anterior</td></tr><tr><td><code>Z</code> <kbd>Intro</kbd> <code>O</code> <kbd>Intro</kbd></td><td>Objeto: encuadra lo seleccionado</td></tr></table>
<h3>Regenerar</h3><p>Para trabajar con rapidez, AutoCAD dibuja las curvas en pantalla con segmentos cortos. Al acercarte mucho puedes notar esas facetas. <code>REGEN</code> (alias <code>RG</code>) las recalcula para el zoom actual.</p><h3>Medir para comprobar</h3><p><code>DIST</code> (alias <code>DI</code>) informa la distancia entre dos puntos. Para que el resultado sea exacto, engancha los puntos con las referencias a objetos: el marcador verde confirma que estás en el extremo.</p>`,
sw:'En AutoCAD puedes usar el zoom en medio de otro comando: gira la rueda mientras dibujas y sigue. En el simulador, la rueda también funciona así, pero los botones de zoom cancelan el comando activo.',
err:'Usar el comando <b>ESCALA</b> para «ver más grande» la pieza. ESCALA cambia sus medidas reales. Para ver mejor, usa el zoom.'});

/* ---------- 4 · Seleccionar y corregir ---------- */
const TR=[[40,30],[70,30],[40,90],[70,90]],BS=[[125,20],[150,24],[172,17]];
const SEL=()=>[...[[[0,0],[200,0]],[[200,0],[200,120]],[[200,120],[0,120]],[[0,120],[0,0]]].map(([a,b])=>({t:'line',a,b})),...TR.map(c=>({t:'circle',c,r:6,k:'tr'})),
 {t:'line',a:[-15,60],b:[215,60],col:'#ff8d7a',k:'eje'},{t:'circle',c:[145,72],r:22,k:'cen'},...BS.map(c=>({t:'circle',c,r:3,col:'#ffe08a',k:'bas'}))];
LS.push({id:'seleccion',g:0,n:'Seleccionar y corregir',ref:'Manual 1.8 a 1.10 · Guía M1, ejercicios 6 y 7',
title:'Seleccionar, borrar y deshacer',
key:'Casi todos los comandos de edición empiezan igual: elegir los objetos correctos. En <code>M1_Seleccion.dwg</code> hay cuatro taladros a la izquierda, un eje que cruza la placa, un agujero grande y tres marcas amarillas que sobran.',
win:()=>acWin(),
side:()=>`<div class="box"><h3>Selección actual <span class="mc" id="l4n">0</span></h3><ul class="chk" id="l4l"></ul></div><div class="box"><h3>El sentido importa</h3><ul class="legend3"><li><i class="win-blue"></i>De izquierda a derecha: <b>ventana</b></li><li><i class="win-green"></i>De derecha a izquierda: <b>captura</b></li></ul></div>`,
mount(){acStart({ents:SEL(),name:'M1_Seleccion.dwg',saved:1,units:{prec:2},view:[-30,-25,230,145],msg:'M1_Seleccion.dwg abierto.',on:(w,i)=>this.ev(w,i)});this.paint()},
paint(){const A=L.st.A;if(!A)return;const s=A.E.filter(e=>A.sel.has(e.id)),N={tr:'Taladro Ø12',eje:'Eje',cen:'Agujero Ø44',bas:'Marca amarilla'};$('#l4n').textContent=s.length;
  const c={};s.forEach(e=>{const n=N[e.k]||(e.t==='line'?'Borde de la placa':'Otro objeto');c[n]=(c[n]||0)+1});$('#l4l').innerHTML=Object.entries(c).map(([n,q])=>`<li class="ok">${n}${q>1?' × '+q:''}</li>`).join('')||'<li>Nada seleccionado</li>'},
ev(w,i){const st=L.st,A=st.A;if(!A)return;const cnt=(l,k)=>l.filter(e=>e.k===k).length;
  if(w==='select'){const l=i.list,a=i.all;
    if(!i.sub&&i.how==='ventana'&&l.length===4&&cnt(l,'tr')===4)st.vn=1;
    if(!i.sub&&i.how==='captura'&&cnt(l,'tr')===4&&cnt(l,'eje')===1&&l.length===5)st.cp=1;
    if(i.sub&&cnt(l,'eje')&&a.length===4&&cnt(a,'tr')===4)st.sh=1;
    st.had=a.length>0}
  if(w==='esc'&&st.had&&!A.sel.size){st.dq=1;st.had=false}
  if(w==='erase'){if(cnt(i,'cen'))st.er=1;st.had=false}
  if(w==='undo'&&st.er&&cnt(A.E,'cen'))st.ud=1;
  if(['erase','undo','redo'].includes(w)&&!cnt(A.E,'bas')&&cnt(A.E,'tr')===4&&cnt(A.E,'eje')===1&&cnt(A.E,'cen')===1&&A.E.filter(e=>e.t==='line').length===5)st.cl=1;
  this.paint()},
ms:[['Con una <b>ventana</b> (izquierda a derecha), selecciona solo los 4 taladros',s=>s.vn],
 ['Pulsa <kbd>Esc</kbd> para quitar la selección',s=>s.dq],
 ['Con una <b>captura</b> (derecha a izquierda) sobre la misma zona, selecciona los taladros y también el eje',s=>s.cp],
 ['Quita el eje con <kbd>Mayús</kbd> + clic. En el celular, activa Mayús, toca el eje y desactiva Mayús',s=>s.sh],
 ['Borra el agujero grande «por error» y recupéralo con <kbd>Ctrl</kbd>+<kbd>Z</kbd> o Deshacer',s=>s.ud],
 ['Limpia el dibujo: borra las <b>3 marcas amarillas</b> y conserva todo lo demás',s=>s.cl]],
q:[['Marcas un rectángulo de izquierda a derecha y toca un círculo sin contenerlo entero. ¿Lo selecciona?',['Sí','No, la ventana solo toma objetos completos','Solo si está en otra capa','Solo la parte interior'],1,'La <b>ventana</b> exige que el objeto quede completo dentro del rectángulo.'],
 ['¿Qué aspecto tiene la selección por <b>captura</b>?',['Azul, con borde continuo','Verde, con borde de trazos','Roja','Gris, sin borde'],1,'Verde y con trazos: selecciona lo que está dentro y también lo que toca el rectángulo.'],
 ['Seleccionaste diez objetos y uno sobra. ¿Qué haces?',['Empiezo de nuevo','<kbd>Mayús</kbd> + clic sobre el que sobra','<kbd>Supr</kbd>','<kbd>Ctrl</kbd> + clic sobre los otros nueve'],1,'<kbd>Mayús</kbd> + clic quita un objeto de la selección sin perder el resto.'],
 ['Borraste algo por error hace un momento. ¿Cuál es el camino más corto?',['Cerrar sin guardar','<kbd>Ctrl</kbd>+<kbd>Z</kbd>','Buscar el archivo .bak','Dibujarlo otra vez'],1,'<kbd>Ctrl</kbd>+<kbd>Z</kbd> deshace el último paso. <kbd>Ctrl</kbd>+<kbd>Y</kbd> lo rehace.']],
th:()=>`<h3>Ventana y captura</h3><p>Haz clic en un punto vacío y luego en la esquina opuesta. AutoCAD mira hacia qué lado te moviste:</p><table class="t"><tr><th></th><th>Ventana</th><th>Captura</th></tr><tr><td>Sentido</td><td>Izquierda a derecha</td><td>Derecha a izquierda</td></tr><tr><td>Aspecto</td><td>Azul, borde continuo</td><td>Verde, borde de trazos</td></tr><tr><td>Selecciona</td><td>Solo objetos completos</td><td>Lo que contiene y lo que toca</td></tr></table>
<h3>Primero el comando o primero la selección</h3><p>Para borrar puedes escribir <code>B</code>, elegir los objetos y pulsar <kbd>Intro</kbd>. También puedes elegirlos antes y pulsar <kbd>Supr</kbd>. El resultado es el mismo.</p><p>Los cuadrados azules que aparecen al seleccionar son los <b>pinzamientos</b>. Sirven para editar directamente y se ven en el Módulo III.</p>`,
sw:'Marca el rectángulo con <b>dos clics</b>. Si mantienes el botón presionado y arrastras, AutoCAD usa el modo <b>lazo</b>, de forma libre. En el simulador, ambos gestos hacen un rectángulo.',
err:'Pulsar <kbd>Intro</kbd> antes de revisar cuántos objetos se encontraron. La línea de comandos lo informa: si esperabas 3 y dice 4, corrige con <kbd>Mayús</kbd> + clic antes de confirmar.'});

/* Módulo I · capturas reales de AutoCAD 2026 y pasos para llegar a cada una */
Object.entries({
interfaz:{src:'/muestras/autocad/modulo-1-img/m1-interfaz.png',sub:'LINEA esperando el primer punto',alt:'Ventana real de AutoCAD 2026 con el comando LINEA iniciado',need:'un dibujo nuevo creado con <code>acadiso.dwt</code>.',
 steps:['Pulsa <kbd>Ctrl</kbd> <kbd>N</kbd>, elige <code>acadiso.dwt</code> y pulsa <b>Abrir</b>.','Escribe <code>L</code> y pulsa <kbd>Intro</kbd>. No hace falta hacer clic antes en la línea de comandos.','Lee la solicitud: <b>Precise primer punto</b>.','Pulsa <kbd>Esc</kbd> para salir sin dibujar.'],
 pts:['La ficha <b>Inicio</b> está activa. Los grupos <b>Dibujo</b> y <b>Modificar</b> quedan a la izquierda.','La línea de comandos flota en la parte inferior y muestra el nombre del comando en negrita.','El ViewCube dice <b>SUPERIOR</b>.','La barra de estado muestra <b>MODELO</b> y las ayudas activas en azul.'],
 ok:'la línea de comandos muestra «LINEA Precise primer punto».',fix:['<b>No ves la línea de comandos</b>: pulsa <kbd>Ctrl</kbd> <kbd>9</kbd>.','<b>No ves la cinta</b>: escribe <code>CINTA</code> y pulsa <kbd>Intro</kbd>.']},
archivos:{src:'/muestras/autocad/modulo-1-img/m1-unidades.png',sub:'Unidades de dibujo',alt:'Cuadro Unidades de dibujo de AutoCAD 2026',need:'un dibujo nuevo creado con <code>acadiso.dwt</code>.',
 steps:['Escribe <code>UNIDADES</code> y pulsa <kbd>Intro</kbd>.','En <b>Longitud</b> elige Decimales y precisión 0.00.','En <b>Escala de inserción</b> comprueba que diga Milímetros.','Pulsa <b>Aceptar</b>.'],
 pts:['<b>Longitud</b> y <b>Ángulo</b> tienen cada uno su tipo y su precisión.','<b>Muestra de salida</b> enseña cómo se verán los valores.','El taller muestra una versión reducida, con los ajustes que se usan en este nivel.'],
 ok:'al volver a abrir el cuadro se mantienen Decimales, 0.00 y Milímetros.',fix:['<b>Dice Pulgadas</b>: el dibujo se creó con <code>acad.dwt</code>. Si todavía está vacío, conviene empezar otro con <code>acadiso.dwt</code>.']},
navegar:{src:['/muestras/autocad/modulo-1-img/m1-nav-extension.png','/muestras/autocad/modulo-1-img/m1-nav-placa.png'],views:['Zoom extensión','Zoom sobre la placa'],sub:'M1_Navegacion.dwg',alt:'M1_Navegacion.dwg abierto en AutoCAD 2026',need:'una copia de <code>M1_Navegacion.dwg</code> (carpeta <b>Recursos_M1</b>).',
 steps:['Abre el dibujo con <kbd>Ctrl</kbd> <kbd>O</kbd>.','Haz doble clic en la rueda. La placa queda pequeña, abajo a la izquierda.','Busca el círculo rojo, arriba a la derecha.','Escribe <code>Z</code>, <kbd>Intro</kbd>, <code>V</code>, <kbd>Intro</kbd> y marca dos esquinas alrededor de la placa.'],
 pts:['En la primera captura, un solo objeto alejado obliga a mostrar un área enorme.','En la segunda, el texto <b>PLACA REV C</b> ya se puede leer.','Las medidas son las mismas en las dos vistas.'],
 ok:'puedes pasar de una vista a la otra con zoom ventana y zoom previo.',fix:['<b>La rueda no acerca</b>: haz un clic en el área de dibujo y vuelve a girarla.']},
seleccion:{src:'/muestras/autocad/modulo-1-img/m1-seleccion.png',sub:'M1_Seleccion.dwg',alt:'Cuatro círculos seleccionados en AutoCAD 2026',need:'una copia de <code>M1_Seleccion.dwg</code> (carpeta <b>Recursos_M1</b>).',
 steps:['Abre el dibujo y haz doble clic en la rueda.','Haz clic arriba a la izquierda de los cuatro taladros, en un lugar vacío.','Mueve el cursor hacia abajo a la derecha y haz el segundo clic. No mantengas presionado el botón.','Pulsa <kbd>Esc</kbd> para soltar la selección.'],
 pts:['Los objetos seleccionados se resaltan en azul.','Los cuadrados azules son <b>pinzamientos</b>. Se estudian en el Módulo III.','El eje rojo no se seleccionó: la ventana no lo contiene completo.'],
 ok:'solo los cuatro taladros muestran pinzamientos.',fix:['<b>También se seleccionó el eje</b>: marcaste de derecha a izquierda. Pulsa <kbd>Esc</kbd> y repite en el otro sentido.','<b>Aparece un contorno libre</b>: mantuviste presionado el botón. Usa dos clics separados.']}
}).forEach(([id,s])=>{LS.find(l=>l.id===id).shot=s});

/* ======================================================================
   Núcleo del taller: navegación, progreso, misiones, cuestionario y capturas
   (misma mecánica que el taller de TIA Portal Nivel 2)
   ====================================================================== */
const KEY='boj-autocad-modulo1-v1';
const record=value=>value&&typeof value==='object'&&!Array.isArray(value)?value:{};
function readProgress(){
  try{
    const stored=record(JSON.parse(localStorage.getItem(KEY)||'{}'));
    const progress={m:{},q:{},a:{},last:''};
    for(const lesson of LS){
      const id=lesson.id,missions=record(stored.m)[id];
      if(Array.isArray(missions))progress.m[id]=[...new Set(missions.filter(i=>Number.isInteger(i)&&i>=0&&i<lesson.ms.length))];
      const questions=record(record(stored.q)[id]);
      if(Object.keys(questions).length)progress.q[id]=Object.fromEntries(lesson.q.flatMap((_,i)=>questions[i]===true?[[i,true]]:[]));
      const attempts=record(record(stored.a)[id]);
      if(Object.keys(attempts).length)progress.a[id]=Object.fromEntries(Object.entries(attempts).map(([group,values])=>[
        group,Object.fromEntries(Object.entries(record(values)).filter(([,value])=>typeof value==='string')),
      ]));
    }
    if(typeof stored.last==='string')progress.last=stored.last;
    return progress;
  }catch(e){return null}
}
let L=null;
const prog=readProgress()||{m:{},q:{},a:{},last:''};
let storageAvailable=true;
function updateProgress(change){
  // Aplica solo el cambio actual sobre el progreso más reciente de este navegador.
  const latest=storageAvailable&&readProgress();
  if(latest)Object.assign(prog,latest);
  const result=change();
  if(storageAvailable){
    try{localStorage.setItem(KEY,JSON.stringify(prog))}catch(e){
      storageAvailable=false;
      const notice=$('#storage-note');
      if(notice)notice.hidden=false;
    }
  }
  return result;
}
const mDone=l=>prog.m[l.id]||(prog.m[l.id]=[]);
const qDone=l=>prog.q[l.id]||(prog.q[l.id]={});
const isDone=l=>l.ms.every((_,i)=>mDone(l).includes(i))&&l.q.every((_,i)=>qDone(l)[i]);

function readAttempt(group,row){return prog.a[L.id]?.[group]?.[row]}
function setAttempt(group,row,value){
  const lesson=prog.a[L.id]??={};
  const answers=lesson[group]??={};
  if(value==null||value==='')delete answers[row];
  else answers[row]=String(value);
}
function saveAttempt(group,row,value){updateProgress(()=>setAttempt(group,row,value))}
function attemptButton(attr,token,label,selected,correct,disabled=false){
  const status=selected?(correct?' class="yes"':' class="no"'):'';
  return `<button type="button" data-${attr}="${esc(token)}" data-review="${esc(`${attr}:${token}`)}"${status} aria-pressed="${!!selected}"${disabled?' aria-disabled="true"':''}>${label}</button>`;
}
function markAttempt(button,correct){
  for(const option of button.parentElement.querySelectorAll('button')){
    const selected=option===button;
    option.classList.toggle('yes',selected&&correct);
    option.classList.toggle('no',selected&&!correct);
    option.setAttribute('aria-pressed',String(selected));
  }
}
function quizHTML(question,index){
  const [prompt,options,answer,explanation]=question;
  const passed=!!qDone(L)[index];
  const selected=passed?String(answer):readAttempt('quiz',index);
  const feedback=selected===undefined?'':`${passed?'Correcto. ':'No exactamente. '}${explanation}`;
  const buttons=qOrd(L.id,index,options.length).map(j=>attemptButton('o',j,options[j],String(j)===selected,j===answer,passed&&j!==answer)).join('');
  return `<div class="q" data-q="${index}"><p>${prompt}</p>${buttons}<p class="ex" aria-live="polite"${feedback?'':' hidden'}>${feedback}</p></div>`;
}
function syncReviewControls(target,fresh){
  const byKey=new Map([...fresh.querySelectorAll('[data-review]')].map(e=>[e.dataset.review,e]));
  for(const control of target.querySelectorAll('[data-review]')){
    const next=byKey.get(control.dataset.review);
    if(!next)continue;
    for(const status of ['yes','no'])control.classList.toggle(status,next.classList.contains(status));
    for(const name of ['aria-pressed','aria-disabled','aria-invalid']){
      const value=next.getAttribute(name);
      if(value===null)control.removeAttribute(name);else control.setAttribute(name,value);
    }
    if(control.tagName==='SELECT')control.value=next.value;
  }
}
function syncQuiz(question,index){
  const template=document.createElement('template');
  template.innerHTML=quizHTML(L.q[index],index);
  syncReviewControls(question,template.content);
  const prev=question.querySelector('.ex'),next=template.content.querySelector('.ex');
  prev.hidden=next.hidden;
  if(prev.innerHTML!==next.innerHTML)prev.innerHTML=next.innerHTML;
}
function syncStoredProgress(event){
  if(event.key!==KEY||!event.newValue||!L||!storageAvailable)return;
  const latest=readProgress();
  if(!latest)return;
  Object.assign(prog,latest);
  const side=$('.lab > .side');
  if(L.side&&side.querySelector('[data-review]')){
    const template=document.createElement('template');
    template.innerHTML=L.side();
    syncReviewControls(side,template.content);
  }
  document.querySelectorAll('.q').forEach(q=>syncQuiz(q,Number(q.dataset.q)));
  paintMissions();checkDone();
}

// orden completo del taller: lecciones disponibles y las que llegan en las próximas etapas
const ORD=()=>G.flatMap((g,gi)=>g[1]?g[1].map(t=>{const l=LS.find(x=>x.g===gi&&x.n===t);return l?{g:gi,l}:{g:gi,soon:t}}):LS.filter(l=>l.g===gi).map(l=>({g:gi,l})));
const TOT=()=>ORD().length;
const lessonNo=l=>ORD().findIndex(x=>x.l===l)+1;
function nav(){
  let o='',gi=-1;ORD().forEach((x,i)=>{if(x.g!==gi){gi=x.g;o+=`<h3>${G[gi][0]}${G[gi][1]&&!LS.some(l=>l.g===gi)?' · próximamente':''}</h3>`}
    o+=x.l?`<a href="#${x.l.id}" class="${x.l===L?'cur ':''}${isDone(x.l)?'ok':''}"${x.l===L?' aria-current="page"':''}><span class="n">${isDone(x.l)?'✓':i+1}</span><span class="t">${esc(x.l.n)}</span></a>`:`<a class="soon" aria-disabled="true"><span class="n">${i+1}</span><span class="t">${esc(x.soon)}</span></a>`});
  const dn=LS.filter(isDone).length,tot=TOT();
  $('#nav').innerHTML=`<div class="nh"><b>Dibujo en AutoCAD · Nivel 1</b><small class="by">Módulo 1 · BOJ Automatización y Control</small><div class="bar"><i id="sample-bar"></i></div><small>${dn} de ${tot} lecciones completadas</small></div>`+o;
  $('#sample-bar').style.width=dn/tot*100+'%';$('#pct').textContent=Math.round(dn/tot*100)+' %';$('#pcs').textContent=`${dn} de ${tot} lecciones completadas`;$('#pbar').style.width=dn/tot*100+'%';
}
function disposePractice(){
  VISORS.forEach(v=>v.dispose());VISORS=[];
  document.querySelectorAll('.cmenu').forEach(m=>m.remove());
}
function load(id,focus=false,reset=false){
  clearTimeout(toast.h);$('#toast').classList.remove('show');
  disposePractice();
  $('#zoom')?.close();
  L=LS.find(l=>l.id===id)||LS[0];updateProgress(()=>{
    if(reset)for(const group of [prog.m,prog.q,prog.a])delete group[L.id];
    prog.last=L.id;
  });L.st={};
  try{sessionStorage.setItem(KEY+'-tab',L.id)}catch{}
  render();window.scrollTo(0,0);
  if(focus)$('#lesson-title').focus({preventScroll:true});
  const n=$('#nav'),a=n.querySelector('[aria-current]');
  if(a&&n.clientHeight<n.scrollHeight){const top=a.offsetTop,bottom=top+a.offsetHeight;if(top<n.scrollTop||bottom>n.scrollTop+n.clientHeight)n.scrollTop=top}
  if(a&&n.clientWidth<n.scrollWidth){const r=a.getBoundingClientRect(),nr=n.getBoundingClientRect();if(r.left<nr.left||r.right>nr.right)n.scrollLeft+=r.left-nr.left}
}
function render(){
  const ix=LS.indexOf(L),tot=TOT();
  $('#main').innerHTML=`<div class="lh"><h2 id="lesson-title" tabindex="-1">${esc(L.title)}</h2><span class="tag">Lección ${lessonNo(L)} de ${tot} · Módulo 1</span></div><p class="key">${L.key}</p>${L.shot?'<a class="ver-cad" href="#captura-real" data-here>Ver en AutoCAD '+esc(L.shot.version||"2026")+' ↓</a>':''}
  <div class="lab">${L.win()}<div class="side">${L.side?L.side():''}<div class="box msb"><h3>Misiones <span class="mc" id="mcnt"></span></h3><ul class="ms" id="ms">${L.ms.map((m,i)=>`<li data-i="${i}" class="${mDone(L).includes(i)?'ok':''}"><i>${mDone(L).includes(i)?'✓':''}</i><span>${m[0]}</span></li>`).join('')}</ul><div class="done" id="done" hidden><span>Lección completada</span>${LS[ix+1]?`<a href="#${LS[ix+1].id}">Siguiente: ${esc(LS[ix+1].n)}</a>`:''}</div></div></div></div>
  <div class="cols"><div class="th">${L.th()}<div class="note"><b>En AutoCAD</b>${L.sw}</div><div class="note bad"><b>Error típico</b>${L.err}</div></div>
  <div><div class="box"><h3>Comprueba lo aprendido</h3>${L.q.map(quizHTML).join('')}</div></div></div>
  ${L.shot?shotHTML(L.shot):''}
  <div class="nx">${LS[ix-1]?`<a href="#${LS[ix-1].id}">← ${esc(LS[ix-1].n)}</a>`:'<span></span>'}${LS[ix+1]?`<a href="#${LS[ix+1].id}">${esc(LS[ix+1].n)} →</a>`:''}</div>
  <p class="foot">Simulador didáctico con terminología de AutoCAD 2026 en español. Las capturas se identifican por versión. Para guardar DWG y generar PDF reales, trabaja en AutoCAD. El navegador conserva el avance, el cuestionario y las respuestas de las actividades de repaso. Al volver a la lección, el dibujo se inicia de nuevo. Con Ctrl+Z puedes deshacer cambios en la práctica. «Repetir lección» borra únicamente los logros y respuestas de la lección abierta.</p><p class="foot">Material de uso personal del alumno: prohibida su copia, reventa o distribución. © 2026 BOJ Automatización &amp; Control. Versión 1.2. Curso independiente, sin relación con Autodesk. Autodesk, AutoCAD, DWG y ViewCube son marcas de Autodesk, Inc. y se mencionan con fines educativos. <a href="/muestras/autocad/modulo-1-licencias.txt" target="_blank" rel="noopener">Licencias</a></p>`;
  document.title='Lección '+lessonNo(L)+' · '+L.n+' | '+document.querySelector('h1').textContent;
  if(L.mount)runPractice(()=>L.mount());updMs();checkDone();
}
function runPractice(action){
  try{return action()}
  catch(error){
    if(!(error instanceof WebGLUnavailable))throw error;
    disposePractice();L.st.unavailable=true;
    const win=$('#swwin'),notice=document.createElement('section');
    notice.className='box lab-fallback';notice.setAttribute('role','status');
    notice.innerHTML=`<h3>Vista de dibujo no disponible</h3><p>Abre el taller en un navegador actualizado de computadora. Actualiza la página para volver a intentarlo.</p><p>Desde aquí puedes seguir con ${L.shot?'<a href="#captura-real" data-here>las capturas</a>, ':''}la teoría, el cuestionario y el temario.</p>`;
    win.replaceWith(notice);
    document.querySelectorAll('.lab > .side > :not(.msb)').forEach(el=>el.hidden=true);
    $('#ms').insertAdjacentHTML('beforebegin','<p class="small">El área de dibujo debe estar disponible para avanzar en estas misiones.</p>');
    if(document.activeElement===document.body)$('#lesson-title').focus({preventScroll:true});
  }
}
const shotHTML=s=>`<section class="real" id="captura-real" tabindex="-1"><h3>Así se ve en AutoCAD <small>${esc(s.sub)}</small></h3><div class="rg"><figure>${[].concat(s.src).map((u,i)=>`<button data-zoom="ver" class="shv"${i?' hidden':''} aria-label="Ampliar captura"><img src="${u}" alt="${esc(Array.isArray(s.alt)?s.alt[i]:s.alt)}" loading="lazy"></button>`).join('')}${[].concat(s.src).length>1?`<div class="shs" role="group" aria-label="Capturas disponibles">${[].concat(s.src).map((u,i)=>`<button data-shv="${i}" class="${i?'':'cur'}" aria-pressed="${!i}">${esc((s.views||[])[i]||'Vista '+(i+1))}</button>`).join('')}</div>`:''}<figcaption>AutoCAD ${esc(s.version||"2026")} en español · Clic para ampliar</figcaption><a class="regresar-cad" href="#lesson-title" data-here>Volver a la práctica ↑</a></figure><div class="sinfo"><p class="need"><b>Para practicar aquí</b><br>El dibujo de práctica ya está en el simulador. Para repetir el ejercicio en AutoCAD, sigue estos pasos. Los archivos de Recursos_M1 se entregan con el curso completo.</p>${s.need?`<p class="need"><b>En AutoCAD necesitas</b> ${s.need}</p>`:''}${s.steps?`<h4>Cómo llegar, paso a paso</h4><ol class="steps">${s.steps.map(p=>`<li>${p}</li>`).join('')}</ol>`:''}<h4>Qué mirar en la captura</h4><ul class="pts">${s.pts.map(p=>`<li>${p}</li>`).join('')}</ul>${s.ok?`<p class="okc"><b>Llegaste bien si…</b> ${s.ok}</p>`:''}${s.fix?`<div class="fix"><b>Si no te aparece</b><ul>${s.fix.map(p=>`<li>${p}</li>`).join('')}</ul></div>`:''}</div></div></section>`;
function qOrd(id,i,n){let h=2166136261;for(const c of id+'#'+i)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;const o=[...Array(n).keys()];for(let k=n-1;k>0;k--){h=Math.imul(h^(h>>>15),2246822507)>>>0;h=(h^(h>>>13))>>>0;const r=h%(k+1);[o[k],o[r]]=[o[r],o[k]]}return o}
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove('show'),2800)}
function updMs(){const e=$('#mcnt');if(e)e.textContent=mDone(L).length+' de '+L.ms.length}
function paintMissions(){
  const completed=mDone(L);
  document.querySelectorAll('#ms li').forEach(li=>{
    const active=completed.includes(Number(li.dataset.i));
    li.classList.toggle('ok',active);
    li.firstElementChild.textContent=active?'✓':'';
  });
  updMs();
}
function checkMs(){
  if(!L||L.st.unavailable)return;
  const done=mDone(L),passed=[];
  L.ms.forEach((mission,i)=>{
    if(done.includes(i))return;
    try{if(mission[1](L.st))passed.push(i)}catch(e){}
  });
  if(!passed.length)return;
  updateProgress(()=>{for(const i of passed)if(!mDone(L).includes(i))mDone(L).push(i)});
  paintMissions();
  let message=L.ms[passed.at(-1)][0].replace(/<[^>]+>/g,'');
  const separator=message.search(/[:(]/);
  if(separator>20)message=message.slice(0,separator);
  message=message.trim();
  if(message.length>64)message=message.slice(0,62).replace(/\s\S*$/,'')+'…';
  toast('Misión cumplida: '+message);
  checkDone();
}
function checkDone(){const d=$('#done');if(d)d.hidden=!isDone(L);nav()}

/* ---------- eventos ---------- */
document.addEventListener('keydown',e=>{
  if(!L||L.st.unavailable||e.defaultPrevented||e.isComposing||e.altKey)return;
  const t=e.target,win=t.closest('#swwin');
  const edit=t.closest('input:not([type=button],[type=checkbox],[type=radio],[type=range]),textarea,[contenteditable],dialog[open]');
  if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&e.key.toLowerCase()==='z'){
    if(edit)return;
    if(L.st.undoAction){e.preventDefault();L.st.undoAction();checkMs()}
    else if(L.keys&&L.keys(e)){e.preventDefault();checkMs()}
    return;
  }
  if(!win&&!(L.id==='parametrico'&&!edit&&(e.ctrlKey||e.metaKey)&&['b','q','s'].includes(e.key.toLowerCase())))return;
  if(e.key==='Escape'&&t.closest('.mod,.dlg'))return;
  const command=(e.ctrlKey||e.metaKey)&&['b','q','s'].includes(e.key.toLowerCase());
  if(e.key!=='Escape'&&t!==$('#gv')&&(!command||t.closest('input,textarea,select,[contenteditable],.mod,.swdlg')))return;
  if(L.keys&&L.keys(e)){e.preventDefault();checkMs()}
});
document.addEventListener('click',e=>{
  const local=e.target.closest('a[data-here]');if(local){e.preventDefault();const el=$(local.hash);if(el){el.scrollIntoView({block:'start'});el.focus({preventScroll:true})}return}
  const t=e.target.closest('button');if(!t)return;
  if(t.hasAttribute('data-undo-step')&&L?.st.undoAction){L.st.undoAction();checkMs();return}
  if(t.dataset.shv){const f=t.closest('figure'),k=+t.dataset.shv;f.querySelectorAll('.shv').forEach((b,i)=>b.hidden=i!==k);f.querySelectorAll('[data-shv]').forEach((b,i)=>{b.classList.toggle('cur',i===k);b.setAttribute('aria-pressed',i===k)});return}
  if(t.dataset.zoom){let d=$('#zoom');if(!d){d=document.createElement('dialog');d.id='zoom';d.className='zoom';d.setAttribute('aria-label','Captura de AutoCAD ampliada');d.innerHTML='<form method="dialog"><button autofocus>Cerrar ✕</button></form><img alt="">';d.addEventListener('click',e=>{if(e.target===d||e.target.tagName==='IMG')d.close()});document.body.append(d)}const img=d.querySelector('img');img.src=t.querySelector('img').src;img.alt=t.querySelector('img').alt;d.showModal();d.addEventListener('close',()=>{if(t.isConnected)t.focus({preventScroll:true})},{once:true});return}
  if(t.dataset.o!=null&&t.closest('.q')){
    const q=t.closest('.q'),i=+q.dataset.q,j=+t.dataset.o,Q=L.q[i];
    if(!qDone(L)[i])updateProgress(()=>{
      const answered=qDone(L);
      if(answered[i])return;
      if(j===Q[2])answered[i]=true;
      setAttempt('quiz',i,j);
    });
    syncQuiz(q,i);
    if(qDone(L)[i]){checkDone();if(isDone(L))toast('¡Lección completada!')}
    return;
  }
  if(L&&!L.st.unavailable&&L.click&&runPractice(()=>L.click(t,e)))checkMs();
});
addEventListener('hashchange',()=>load(location.hash.slice(1),true));
addEventListener('storage',syncStoredProgress);
setInterval(checkMs,300);
// Restaurar el avance en esta pestaña incluso después de actualizar.
const navType=performance.getEntriesByType?.('navigation')[0]?.type;
const reloading=navType?navType==='reload':performance.navigation?.type===1;
let tabLesson='';
if(reloading)try{tabLesson=sessionStorage.getItem(KEY+'-tab')||''}catch{}
load(location.hash.slice(1)||tabLesson||prog.last||LS[0].id,false,false);

const BOJ_SAMPLE = LS.filter(l=>l.g===0);
const lessonId = lesson=>String(LS.indexOf(lesson)+1);
const courseSlug = 'autocad';
const anchor = document.querySelector('.course-resources');
const menu = document.getElementById('cad-menu');
const closeNav = () => {
  menu.setAttribute('aria-expanded','false');
  $('#nav').classList.remove('cad-visible');
};
menu.addEventListener('click',()=>{
  const opened=$('#nav').classList.toggle('cad-visible');
  menu.setAttribute('aria-expanded',String(opened));
});
$('#nav').addEventListener('click',e=>{if(e.target.closest('a'))closeNav()});
addEventListener('hashchange',closeNav);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){closeNav();menu.focus()}});
const resetActivity = document.createElement('button');
resetActivity.type='button';
resetActivity.className='cad-restart';
resetActivity.textContent='Repetir lección';
resetActivity.addEventListener('click',()=>{
  if(!L || !confirm('¿Volver a empezar esta lección? Se borrarán sus misiones y respuestas. Las demás lecciones conservarán su avance.'))return;
  load(L.id,true,true);
});
document.querySelector('.top').append(resetActivity);
const completedLessons=()=> LS.filter(isDone).map(lessonId);
const basics = {slug:courseSlug,total:30,ancla:anchor,completadas:completedLessons};


function placeReset(){
  if(matchMedia('(min-width:821px)').matches)anchor.insertBefore(resetActivity,document.getElementById('boj-advance'));
  else document.querySelector('.top').append(resetActivity);
}
matchMedia('(min-width:821px)').addEventListener('change',placeReset);
placeReset();
window.bojModulo?.({...basics,
  lecciones: BOJ_SAMPLE.map(l=>({id:lessonId(l),titulo:l.n})),
  abrir:id=>{const l=BOJ_SAMPLE.find(l=>lessonId(l)===String(id));if(l){
    if(l===L)document.getElementById('lesson-title').scrollIntoView();
    else location.hash=l.id;
  }},
  activa:()=>lessonId(L),
  exportar:()=>({
    formato:'boj-cad-1',curso:courseSlug,
    lecciones:BOJ_SAMPLE.map(l=>({
      id:l.id,
      misiones:[...mDone(l)],
      preguntas:l.q.flatMap((_,i)=>qDone(l)[i]?[i]:[])
    }))
  })
});


const returnLink=anchor.querySelector('a');
const params=new URLSearchParams(location.search);
const target=params.get('checkout')==='impultienda'
  ?new URL('https://boj-'+courseSlug+'-nivel-1.impultienda.ar/')
  :new URL(returnLink.href);
for(const name of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id']){
  const items=params.getAll(name);
  if(items.length===1&&/^[\p{L}\p{N}][\p{L}\p{N} _|.#()+-]{0,99}$/u.test(items[0]))target.searchParams.set(name,items[0]);
}
returnLink.referrerPolicy='no-referrer';
returnLink.href=target.href;
function endModule(){
  const end=document.querySelector('#main .nx');
  if(!end || !L || L!==BOJ_SAMPLE.at(-1))return;
  const next=document.createElement('button');
  next.className='cad-next';next.type='button';next.textContent='Ver mi avance y continuar →';
  next.addEventListener('click',()=>document.getElementById('boj-advance')?.click());
  end.appendChild(next);
}
addEventListener('hashchange',endModule);
endModule();
})();
