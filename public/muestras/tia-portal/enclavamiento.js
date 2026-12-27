/* BOJ · Nivel 1 · Lección 8 · Edición de 23 lecciones. Muestra independiente. */
{
const CURSO={"key":"boj-tia-muestra-enclavamiento-ed2","legacy":"boj-tia-muestra-enclavamiento","ver":"V18","marcas":"SIMATIC, S7-1200, S7-PLCSIM y TIA Portal","sim":"LAD en TIA Portal (S7-1200)","cpu":"CPU 1214C DC/DC/DC · entrenador PLC"};
try{const theme=localStorage.getItem('boj-tema-muestra-n1');if(theme==='light'||theme==='dark')document.documentElement.dataset.theme=theme}catch{}
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* ---------- constructores de instrucciones ---------- */
const NO=t=>({k:'no',t}),NC=t=>({k:'nc',t}),P=(t,m)=>({k:'p',t,m}),N=(t,m)=>({k:'n',t,m});
const PAR=(...b)=>({k:'par',b:b.map(x=>Array.isArray(x)?x:[x])});
// temporizadores y contadores IEC (con DB de instancia)
const BOX=(f,id,o)=>({k:'box',f,id,...o});
// cajas con EN/ENO: f, tipo de datos, operandos por pin (constantes como texto: '6', '100.0', '16#00FF')
const BX=(f,ty,p,o={})=>({k:'box',f,ty,p,...o});
const MOVE=(i,o,ty='Int')=>BX('MOVE',ty,{IN:i,OUT1:o});
const ADD=(a,b,o,ty='Int')=>BX('ADD',ty,{IN1:a,IN2:b,OUT:o}),SUB=(a,b,o,ty='Int')=>BX('SUB',ty,{IN1:a,IN2:b,OUT:o});
const MUL=(a,b,o,ty='Int')=>BX('MUL',ty,{IN1:a,IN2:b,OUT:o}),DIV=(a,b,o,ty='Int')=>BX('DIV',ty,{IN1:a,IN2:b,OUT:o}),MOD=(a,b,o,ty='Int')=>BX('MOD',ty,{IN1:a,IN2:b,OUT:o});
const CONV=(i,o,from,to)=>BX('CONV',to,{IN:i,OUT:o},{from,to});
const ROUND=(i,o,to='DInt',f='ROUND')=>BX(f,to,{IN:i,OUT:o},{from:'Real',to});
const CALC=(ty,expr,p)=>BX('CALC',ty,p,{expr});
// comparador y cajas de rango (dejan pasar la corriente como un contacto)
const CMP=(op,a,b,ty='Int')=>({k:'cmp',op,a,b,ty});
const RNG=(f,ty,mn,v,mx)=>({k:'rng',f,ty,mn,v,mx});
const JMP=t=>({k:'coil',f:'JMP',t}),JMPN=t=>({k:'coil',f:'JMPN',t}),RET=()=>({k:'coil',f:'RET'});
const C=t=>({k:'coil',f:'',t}),CN=t=>({k:'coil',f:'/',t}),S=t=>({k:'coil',f:'S',t}),R=t=>({k:'coil',f:'R',t});
const pb=(t,n,c,o={})=>({t,n,k:'push',c,wire:'NO',...o}), sw=(t,n,o={})=>({t,n,k:'switch',wire:'NO',...o});
// selector de 3 posiciones (una entrada por posición, null = sin entrada) y seta de emergencia enclavable
const sel=(n,pos,ts,p0=1)=>({n,k:'sel',pos,ts,p0,p:p0}), seta=(t,n='Seta de emergencia')=>({t,n,k:'switch',c:'emg',wire:'NC'});
const lamp=(t,n,c,o={})=>({t,n,k:'lamp',c,...o}), motor=(t,n,o={})=>({t,n,k:'motor',...o});
// variable de DB: nombre, tipo, valor de arranque, remanente, comentario
const dv=(n,t,v0=0,ret=false,c='')=>({n,t,v0,ret,c});
const LC={g:'#3cff6a',r:'#ff4a3a',a:'#ffb21f',w:'#f4f4ea',b:'#4aa3ff'};
// hueco de «completar el segmento»: contacto (por defecto), bobina (coil:1), caja (box:'tmr'|'cnt') o comparador (cmp:1)
const HQ=(id,o={})=>({k:'gap',id,...o}),HC=(id,o={})=>HQ(id,{coil:1,...o});
const CALL=(b,o)=>({k:'call',b,p:{},...o});

let INSTT={};
const IECT={TON_TIME:[['IN','Bool'],['PT','Time'],['Q','Bool'],['ET','Time']],TOF_TIME:[['IN','Bool'],['PT','Time'],['Q','Bool'],['ET','Time']],TP_TIME:[['IN','Bool'],['PT','Time'],['Q','Bool'],['ET','Time']],
  R_TRIG:[['CLK','Bool'],['Q','Bool'],['STAT_BIT','Bool']],F_TRIG:[['CLK','Bool'],['Q','Bool'],['STAT_BIT','Bool']],CTU_INT:[['CU','Bool'],['R','Bool'],['PV','Int'],['Q','Bool'],['CV','Int']]};
const LS=[
{id:'enclavamiento',shot:{src:['/muestras/tia-portal/img/tia-enclavamiento.jpg','/muestras/tia-portal/img/tia-enclavamiento-2.jpg'],views:['Paro prioritario','Marcha prioritaria'],sub:'marcha y paro con retención',alt:'TIA Portal: enclavamiento con paro prioritario y con marcha prioritaria',pts:['Segmento 1: el contacto <code>"Motor_M1"</code> (%Q0.0) va en paralelo con la marcha. Es la <b>retención</b>: la salida se mantiene sola cuando sueltas el pulsador.','El NC de paro está <b>después</b> del paralelo, así que corta las dos ramas: si presionas marcha y paro juntos, gana el paro. Es el esquema que se usa en la industria.','Segmento 2 (botón «Marcha prioritaria»): el paro solo está en la rama de retención. Con los dos pulsadores presionados, la marcha sigue mandando. Sirve para comparar, no para una máquina real.']},n:'Enclavamiento',title:'Enclavamiento (autorretención): marcha y paro',
key:'Un contacto de la propia salida, en paralelo con Marcha, mantiene la bobina activada cuando sueltas el pulsador. En este ejemplo, si se interrumpe la alimentación con Marcha suelta, la salida pierde la retención y espera una nueva orden.',
sym:{'I0.0':['Marcha_S1','Pulsador de marcha'],'I0.1':['Paro_S0','Pulsador de paro'],'Q0.0':['Motor_M1','Motor con paro prioritario'],'Q0.1':['Motor_M2','Motor con marcha prioritaria']},
rungs:[{t:'Paro prioritario (el más usado)',c:'Al soltar Marcha, el contacto de %Q0.0 mantiene la bobina: se «enclava»',l:[PAR(NO('I0.0'),NO('Q0.0')),NC('I0.1')],o:[C('Q0.0')]},{t:'Marcha prioritaria (para comparar)',c:'El paro solo está en la rama de retención: si presionas los dos, gana la marcha',l:[PAR(NO('I0.0'),[NO('Q0.1'),NC('I0.1')])],o:[C('Q0.1')]}],
alt:{label:'Error típico: el paro en paralelo con la retención',rungs:[{t:'Paro en paralelo (¡error!)',c:'El NC del paro conduce mientras nadie lo toca: el motor arranca solo. Y al presionar el paro, la retención lo sigue alimentando',l:[PAR(NO('I0.0'),NO('Q0.0'),NC('I0.1'))],o:[C('Q0.0')]},{t:'Marcha prioritaria (para comparar)',l:[PAR(NO('I0.0'),[NO('Q0.1'),NC('I0.1')])],o:[C('Q0.1')]}]},
ins:[pb('I0.0','Marcha','g'),pb('I0.1','Paro','r')],outs:[motor('Q0.0','M1'),motor('Q0.1','M2')],
falla:{n:'Un electricista modificó el segmento de M1 y ahora «el motor no se queda andando». Provoca la falla y encuentra qué cambió.',
  sint:'M1 arranca mientras mantienes presionado Marcha, pero se para apenas lo sueltas.',
  antes:'Arranca M1 y suelta Marcha. Mira el contacto de la rama de retención.',
  op:['El paro quedó presionado','El contacto de retención usa %I0.0 (la marcha) en lugar de %Q0.0 (la salida)','El motor está frenado','La CPU está en STOP'],ok:1,
  ex:'Correcto. La rama de retención tiene que preguntar por la salida %Q0.0: así, cuando la salida ya está en 1, se alimenta sola. Con %I0.0 en las dos ramas, el segmento equivale a un solo contacto de marcha: el motor anda solo mientras lo mantienes presionado.',
  pista:'Mira el operando de cada contacto de la rama paralela. ¿Qué tiene que pasar para que el segmento siga conduciendo con Marcha suelta?',rep:'Corregir el operando de la retención',
  rungs:[{t:'Paro prioritario',c:'Modificado en la última visita',l:[PAR(NO('I0.0'),NO('I0.0')),NC('I0.1')],o:[C('Q0.0')]},{t:'Marcha prioritaria (para comparar)',l:[PAR(NO('I0.0'),[NO('Q0.1'),NC('I0.1')])],o:[C('Q0.1')]}],
  on:()=>{L.mem.fa=0},ver:h=>{if(h.v('Q0.0'))h.m.fa=1;return h.m.fa&&!h.p('I0.0')&&!h.v('Q0.0')}},
beforeRestart:()=>{L.mem.reinicioEnMarcha=!!(get('Q0.0')&&!btn('I0.0').on&&!btn('I0.1').on);L.mem.m1Previo=false},
ms:[['Arranca M1, suelta Marcha y comprueba que sigue girando',h=>h.base&&h.v('Q0.0')&&!h.v('I0.0')&&h.d('Q0.0')>1500],
['Para M1 con el pulsador de paro',h=>{
  const paro=h.base&&h.m.m1Previo&&h.v('I0.1')&&!h.v('Q0.0');
  h.m.m1Previo=h.base&&h.v('Q0.0');return paro
}],
['Fija Paro con «Fijar» y pulsa Marcha. M1 permanece detenido y M2 arranca. Suelta Paro antes de continuar.',h=>h.base&&h.b('I0.1').lock&&h.v('I0.0')&&h.v('I0.1')&&!h.v('Q0.0')&&h.v('Q0.1')],
['Corte de luz. Arranca M1, suelta Marcha y, sin pulsar Paro, selecciona «Reiniciar CPU». Comprueba que M1 queda detenido hasta que reciba una nueva orden de Marcha.',h=>{
  if(!h.base||!h.m.reinicioEnMarcha||!cyc)return false;
  h.m.reinicioEnMarcha=false;
  return !h.v('Q0.0')&&!h.v('I0.0')&&!h.v('I0.1')
}],
['Error típico: marca la casilla. M1 arranca solo, y al presionar el paro sigue girando',h=>h.alt&&h.p('I0.1')&&h.v('Q0.0')],
['<b>Falla de prueba:</b> provócala y encuentra qué cambió el electricista',h=>h.m.fOk]],
q:[['¿Qué hace el contacto %Q0.0 en paralelo con Marcha?',['Mantiene la bobina activada al soltar Marcha','Detiene el motor','Nada, es decorativo'],0,'Mientras la salida está a 1, su propio contacto cierra el paso aunque Marcha se abra.'],
['Con paro prioritario, si presionas Marcha y Paro a la vez…',['El motor arranca','El motor se para','El PLC da error'],1,'El paro está en serie con todo el segmento: si se abre, no pasa nada a la bobina. Es lo seguro.'],
['Se corta la luz con el motor en marcha y vuelve a los 10 segundos. Con un enclavamiento, ¿qué pasa?',['El motor arranca solo','El motor queda parado hasta que alguien presione Marcha'],1,'Al volver la tensión, la CPU arranca con las salidas en 0: la retención no tiene de dónde sujetarse. Es lo que se busca: una máquina que arranca sola después de un corte puede lastimar a alguien.'],
['¿Dónde tiene que ir el paro en el segmento de marcha y paro?',['En paralelo con la marcha','En serie, después de las dos ramas, para que corte la marcha y la retención','En cualquier lugar'],1,'En serie con todo, corta las dos ramas. Dentro de la rama de retención da una marcha prioritaria; en paralelo, el motor arranca solo y no se puede parar.']],
th:()=>`<h3>El circuito de marcha y paro</h3><p>Es el segmento más famoso de la automatización. Con un pulsador de marcha (que vuelve solo) queremos que el motor siga funcionando. Para ello, la salida se "sujeta" a sí misma con un contacto en paralelo: eso es la <b>autorretención</b> o <b>enclavamiento</b>.</p><ol><li>Presionas Marcha → llega corriente a la bobina → <code>%Q0.0</code> = 1.</li><li>En el ciclo siguiente el contacto <code>%Q0.0</code> ya está cerrado.</li><li>Sueltas Marcha → la corriente sigue llegando por la rama de <code>%Q0.0</code>.</li><li>Presionas Paro → se abre el contacto NC → la bobina cae y el enclavamiento se pierde.</li></ol><p>Aquí el paro está cableado NA para verlo claro. En el proyecto final lo haremos con NC físico, como en una máquina real.</p>
<h3>Por qué es seguro ante un corte de luz</h3><p>Al volver la tensión, la CPU arranca con las salidas en 0. La retención pregunta por la propia salida, que vale 0, así que el motor queda parado hasta que alguien presione Marcha. Es justo lo que pide la seguridad de máquinas: nada debe arrancar solo después de un corte. En la próxima lección vas a ver que con Set y Reset también vuelve a 0, salvo que uses una marca remanente, y ahí sí puede arrancar solo.</p>
<h3>Paro prioritario o marcha prioritaria</h3><p>El segmento 2 muestra la otra forma: el paro solo corta la retención, y con los dos pulsadores presionados gana la marcha. Se usa muy poco, por ejemplo en un motor que no se debe parar mientras alguien lo pide. En casi todas las máquinas se usa el paro prioritario.</p>
<div class="note tab"><b>En el tablero</b>Sin PLC, este circuito se arma con el contacto auxiliar NA del propio contactor (bornes 13-14) en paralelo con la marcha. Con PLC, la retención suele hacerse con la salida %Q0.0. Algunas máquinas llevan además el contacto auxiliar del contactor a una entrada, para comprobar que el contactor realmente cerró: si la salida está en 1 y el contactor no confirma, es una falla.</div>`,
tia:'La primera vez que presiones Marcha en modo paso a paso verás que el contacto de retención se cierra un ciclo después de la bobina.',
err:'Poner el paro en paralelo con la retención. El NC del paro conduce en reposo: el motor arranca solo, y al presionar el paro la retención lo sigue alimentando. Pruébalo con la casilla del error típico.'}
];
const COMP={
'enclavamiento':{m:'el enclavamiento con paro prioritario',
 n:'Completa el enclavamiento de M1 con paro prioritario: un toque de Marcha lo arranca, se mantiene solo al soltar, Paro lo detiene y, si presionas los dos, gana el paro.',
 rungs:[{t:'Paro prioritario',l:[PAR(NO('I0.0'),HQ('a')),HQ('b')],o:[C('Q0.0')]},{t:'Marcha prioritaria (para comparar)',l:[PAR(NO('I0.0'),[NO('Q0.1'),NC('I0.1')])],o:[C('Q0.1')]}],
 t:[[{},200,{'Q0.0':'x0'},'Sin tocar nada, M1 está parado'],
  [{'I0.0':1},200,{'Q0.0':'x1'},'Con Marcha, M1 arranca'],
  [{'I0.0':0},300,{'Q0.0':'x1'},'Al soltar Marcha, M1 sigue funcionando'],
  [{'I0.1':1},200,{'Q0.0':'x0'},'Con Paro, M1 se detiene'],
  [{'I0.1':0},300,{'Q0.0':'x0'},'Al soltar Paro, M1 sigue parado'],
  [{'I0.0':1,'I0.1':1},200,{'Q0.0':'x0'},'Con Marcha y Paro presionados a la vez, gana el paro'],
  [{'I0.0':0,'I0.1':0},200,{'Q0.0':'x0'},'Al soltar ambos pulsadores a la vez, M1 debe seguir parado aunque M2 esté activado']],
 ok:'El contacto de la propia salida en paralelo con Marcha la mantiene; el paro en serie con todo hace que gane siempre.'}
};
LS[0].comp=COMP[LS[0].id];
const HZ=[10,5,2.5,2,1.25,1,0.625,0.5];
const KEY=CURSO.key;
/* ---------- estado ---------- */
let tab='obs',insMin=false,obsView='var';try{insMin=localStorage.getItem(KEY+'-min')==='1'}catch(e){}
try{tab=localStorage.getItem(KEY+'-tab')||'obs'}catch(e){}
const collapsible=matchMedia('(min-width:1101px) and (max-width:1559px)');
collapsible.addEventListener('change',()=>{
  document.querySelector('.ins')?.classList.toggle('min',insMin&&collapsible.matches);
  requestAnimationFrame(drawTrace);
});
let L,rungs,tg={},since={},bx={},cyc=0,simT=0,run=true,first=true,FN=[],dyn=[],dtx=[],dwd=[],samples=[],prog={m:{},q:{},last:''},bare=false;
let TY={},V0={},RETOF={},DBROWS=[],CALLS=[],LBL=null,dst=[],cacc=0,MAIN=null,CPUSTOP=null;
const haltNow=()=>!!CPUSTOP||!!(L.halt&&L.halt());
// [cantidad de preguntas equivalentes, índices de misiones con igual consigna] de la edición de 21 lecciones.
const PREV={"enclavamiento":[2,[0,1,2]]};
const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
function readProgress(raw,legacy=false){
  if(!record(raw)||!record(raw.m)||!record(raw.q))throw Error('Estructura de progreso desconocida');
  const p={m:{},q:{},last:LS.some(l=>l.id===raw.last)?raw.last:''};
  // Las primeras copias del rediseño usaban aún la clave histórica.
  const migrate=legacy;
  for(const l of LS){
    const id=l.id,ms=raw.m[id]??[],qs=raw.q[id]??{};
    if(!Array.isArray(ms)||!record(qs))throw Error('Respuestas inválidas');
    const [n,ids]=PREV[id]||[0,[]];
    p.m[id]=[...new Set(ms.filter(i=>Number.isInteger(i)&&i>=0&&i<l.ms.length&&(!migrate||ids.includes(i))))];
    p.q[id]={};
    l.q.forEach((_,i)=>{if(typeof qs[i]==='boolean'&&(!migrate||i<n))p.q[id][i]=qs[i]});
  }
  return p;
}
function mergeProgress(local,other,backup=false){
  for(const {id} of LS){
    const ms=local.m[id]??=[],qs=local.q[id]??={};
    for(const i of other.m[id]||[])if(!ms.includes(i))ms.push(i);
    for(const [i,ok] of Object.entries(other.q[id]||{})){
      if(!backup||ok||!(i in qs))qs[i]=ok;
    }
  }
}
let saveFail=false;
function storeProgress(){
  localStorage.setItem(KEY,JSON.stringify(prog));
  saveFail=false;
}
function saveError(){
  if(!saveFail)toast('El navegador no pudo guardar el avance. Puedes continuar en esta pestaña.');
  saveFail=true;
}
// Sumar logros y aplicar solo la pregunta que se acaba de responder. Otra pestaña
// puede tener respuestas más recientes que las que había al abrir esta.
function save(change=null){
  try{
    const current=localStorage.getItem(KEY);
    if(current)mergeProgress(prog,readProgress(JSON.parse(current)));
    if(change)prog.q[change.id][change.i]=change.ok;
    storeProgress();
  }catch(e){saveError()}
}
function restoreProgress(){
  try{
    const current=localStorage.getItem(KEY),raw=current||localStorage.getItem(CURSO.legacy);
    if(raw)prog=readProgress(JSON.parse(raw),!current);
  }catch(e){saveError()}
}
function refreshScores(){
  if(!L)return;
  const done=mDone(L);
  document.querySelectorAll('#ms li').forEach((li,i)=>{
    const ok=done.includes(i);li.classList.toggle('ok',ok);li.firstElementChild.textContent=ok?'✓':'';
  });
  document.querySelectorAll('.q').forEach((q,i)=>{
    const ok=qDone(L)[i],yes=q.querySelector('.yes');
    if(!ok&&!yes)return;
    q.querySelectorAll('button').forEach(b=>{
      b.classList.remove('no');b.classList.toggle('yes',!!ok&&+b.dataset.o===L.q[i][2]);
    });
    q.querySelector('.ex').hidden=!ok;
    if(ok)q.querySelector('.ex').innerHTML='Correcto. '+L.q[i][3];
  });
  checkDone(false);paint();
}
addEventListener('storage',e=>{
  if(e.key!==KEY||!e.newValue)return;
  try{
    mergeProgress(prog,readProgress(JSON.parse(localStorage.getItem(KEY))));
    refreshScores();
  }catch(x){saveError()}
});
const K=f=>(FN.push(f),FN.length-1),V=K;
const isIn=t=>L.ins.some(b=>b.t===t);
const btn=t=>L.ins.find(b=>b.t===t);
const isAbs=t=>/^(?:[IQM]\d+\.\d|[IQM][BWD]\d+)$/.test(t);
const sname=t=>bare?'':(L.sym[t]?L.sym[t][0]:'');
const fmtT=ms=>{ms=Math.round(ms/10)*10;if(!ms)return'T#0ms';const s=Math.floor(ms/1000),r=ms%1000;return'T#'+(s?s+'s':'')+(r?r+'ms':'')};

/* ---------- tipos de datos ---------- */
const RANGE={SInt:[-128,127],Int:[-32768,32767],DInt:[-2147483648,2147483647],USInt:[0,255],UInt:[0,65535],UDInt:[0,4294967295],Byte:[0,255],Word:[0,65535],DWord:[0,4294967295]};
const BITS={Byte:8,Word:16,DWord:32,Int:16,DInt:32};
const isConst=x=>typeof x==='number'||(typeof x==='string'&&/^(?:-?\d|16#|2#|T#|P#|TRUE$|FALSE$)/.test(x));
function parseC(x){if(typeof x==='number')return x;if(/^16#/.test(x))return parseInt(x.slice(3).replace(/_/g,''),16);if(/^2#/.test(x))return parseInt(x.slice(2).replace(/_/g,''),2);
  if(/^T#/.test(x)){let ms=0;x.slice(2).replace(/(\d+)(ms|s|m|h)/g,(_,n,u)=>{ms+=n*({ms:1,s:1e3,m:6e4,h:36e5})[u]});return ms}if(x==='TRUE')return 1;if(x==='FALSE')return 0;return parseFloat(x)}
function wrap(ty,v){if(ty==='Bool')return v?1:0;if(ty==='Real')return Math.fround(v);if(ty==='Time')return Math.trunc(v);const r=RANGE[ty];if(!r)return v;const sp=r[1]-r[0]+1;v=Math.trunc(v);return((v-r[0])%sp+sp)%sp+r[0]}
const inR=(ty,v)=>{const r=RANGE[ty];return!r||(v>=r[0]&&v<=r[1])};
const rEven=v=>{const f=Math.floor(v),d=v-f;return d>.5?f+1:d<.5?f:(f%2===0?f:f+1)};
// índices variables: "Motores".M["Motores".Sel] → M[2]
const rs=t=>typeof t==='string'&&t.includes('[')?t.replace(/\[([^\]]+)\]/g,(m,x)=>/^-?\d+$/.test(x)?m:'['+get(x)+']'):t;
const slice=t=>{const m=/^(.*)\.%X(\d+)$/.exec(t);return m?[m[1],+m[2]]:null};
function get(t){t=rs(t);const s=slice(t);if(s)return(get(s[0])>>>s[1])&1;return tg[t]||0}
function put(t,v){t=rs(t);const s=slice(t);if(s){const w=get(s[0]);tg[s[0]]=wrap(typ(s[0]),v?(w|(1<<s[1])):(w&~(1<<s[1])));return}tg[t]=wrap(typ(t),v)}
function typ(t){if(typeof t!=='string')return'Int';t=rs(t);if(slice(t))return'Bool';if(TY[t])return TY[t];if(/^[IQM]\d+\.\d$/.test(t))return'Bool';if(/^[IQM]D/.test(t))return'DInt';if(/^[IQM]B/.test(t))return'Byte';if(/\.(Q|QU|QD)$/.test(t))return'Bool';if(/\.ET$/.test(t))return'Time';return'Int'}
const val=x=>isConst(x)?parseC(x):get(x);
function fmtV(ty,v){
  if(ty==='Bool')return v?'TRUE':'FALSE';if(ty==='Time')return fmtT(v);
  if(ty==='Real'){if(!isFinite(v))return isNaN(v)?'NaN':(v>0?'+Inf':'-Inf');if(Number.isInteger(v))return v.toFixed(1);return String(+v.toPrecision(7))}
  if(ty==='Byte'||ty==='Word'||ty==='DWord'){const n=BITS[ty]/4;return'16#'+(v>>>0).toString(16).toUpperCase().padStart(n,'0')}
  return String(v)}
const show=t=>fmtV(typ(t),get(t));
// rótulo del operando, como lo muestra TIA
function opLab(t){if(isConst(t))return String(t);if(LBL&&LBL[t])return LBL[t];if(typeof t==='string'&&t.startsWith('__L.'))return'#'+t.slice(4);const s=slice(t);if(s)return opLab(s[0])+'.%X'+s[1];
  if(isAbs(t))return sname(t)?`"${sname(t)}"`:'%'+t;
  const i=t.indexOf('.');if(i<0)return`"${t}"`;return`"${t.slice(0,i)}"`+t.slice(i).replace(/\[([^\]]+)\]/g,(m,x)=>/^-?\d+$/.test(x)?m:'['+opLab(x)+']')}
const addr=t=>isAbs(t)?'%'+t:'';

/* ---------- bloques de datos ---------- */
function buildData(){
  TY={};V0={};RETOF={};DBROWS=[];INSTT={};
  for(const[t,s]of Object.entries(L.sym))if(s[2])TY[t]=s[2];
  let no=1;
  (L.dbs||[]).forEach(db=>{const rows=[];db.no=db.no||no;no=Math.max(no,db.no+1);
    const leaf=(key,n,t,v0,top,dep,c)=>{if(IECT[t]){INSTT[key]=t;rows.push({n,t,dep,top,c,head:1});IECT[t].forEach(([m,mt])=>{const k=key+'.'+m;TY[k]=mt;V0[k]=0;RETOF[k]=top;rows.push({key:k,n:m,t:mt,v0:0,top,dep:dep+1,c:''})});return}TY[key]=t;V0[key]=typeof v0==='string'?parseC(v0):v0;RETOF[key]=top;rows.push({key,n,t,v0,top,dep,c})};
    const walk=(pre,vars,dep,top)=>vars.forEach(v=>{const T=top||v,nm=pre+v.n;
      if(v.arr){rows.push({n:v.n,t:`Array[${v.arr[0]}..${v.arr[1]}] of ${v.udt?'"'+v.udt+'"':v.t}`,dep,top:T,c:v.c,head:1});
        for(let i=v.arr[0];i<=v.arr[1];i++){if(v.udt){rows.push({n:`${v.n}[${i}]`,t:'"'+v.udt+'"',dep:dep+1,top:T,head:1});walk(`${nm}[${i}].`,L.udts[v.udt],dep+2,T)}
          else leaf(`${nm}[${i}]`,`${v.n}[${i}]`,v.t,v.v0s?v.v0s[i-v.arr[0]]:v.v0,T,dep+1,'')}}
      else if(v.udt){rows.push({n:v.n,t:'"'+v.udt+'"',dep,top:T,c:v.c,head:1});walk(nm+'.',L.udts[v.udt],dep+1,T)}
      else leaf(nm,v.n,v.t,v.v0,T,dep,v.c)});
    if(db.inst&&IECT[db.inst])leaf(db.n,db.n,db.inst,0,{ret:false},0,db.c);else walk(db.n+'.',db.vars,0,null);DBROWS.push({db,rows})});
  // DB de instancia de cada llamada a FB, y memoria de parámetros de cada llamada a FC
  CALLS.forEach(c=>{const B=L.blocks[c.b];
    const dup=DBROWS.find(d=>d.db.n===c.inst);if(B.type==='FB'&&dup){c.dbno=dup.db.no;return}
    if(B.type==='FB'){const rows=[],db={n:c.inst,no:no++,of:c.b,inst:1};c.dbno=db.no;
      ['Input','Output','InOut','Static'].forEach(s=>{const vs=B.iface[s]||[];if(!vs.length)return;rows.push({n:s,t:'',dep:0,head:1,sec:1});
        vs.forEach(v=>{const key=c.inst+'.'+v.n;
          if(IECT[v.t]){INSTT[key]=v.t;rows.push({n:v.n,t:v.t,dep:1,head:1,top:v,c:v.c});IECT[v.t].forEach(([m,t])=>{const k=key+'.'+m;TY[k]=t;V0[k]=0;RETOF[k]=v;rows.push({key:k,n:m,t,v0:0,top:v,dep:2,c:''})})}
          else{TY[key]=v.t;V0[key]=typeof v.v0==='string'?parseC(v.v0):v.v0;RETOF[key]=v;rows.push({key,n:v.n,t:v.t,v0:v.v0,top:v,dep:1,c:v.c})}})});
      DBROWS.push({db,rows})}
    else['Input','Output','InOut'].forEach(s=>(B.iface[s]||[]).forEach(v=>{TY[c.sub[v.n]]=v.t;V0[c.sub[v.n]]=0}));
    (B.iface.Temp||[]).forEach(v=>{TY['__L.'+v.n]=v.t})});
  (L.temp||[]).forEach(v=>{TY['__L.'+v.n]=v.t});
}
// prepara una llamada: copia el interior del bloque y traduce cada #parámetro a su memoria real
function prepCall(n,ix){
  const B=L.blocks[n.b],sub={},lbl={};n.ix=ix;
  for(const s of['Input','Output','InOut','Static','Temp'])(B.iface[s]||[]).forEach(v=>{const k=s==='Temp'?'__L.'+v.n:B.type==='FB'?n.inst+'.'+v.n:'__C'+ix+'.'+v.n;sub[v.n]=k;lbl[k]='#'+v.n});
  const rw=x=>{if(typeof x==='string')return x[0]==='#'?x.replace(/^#(\w+)/,(m,k)=>sub[k]||m):x;if(Array.isArray(x))return x.map(rw);if(x&&typeof x==='object'){const o={};for(const k in x)o[k]=rw(x[k]);if(o.k==='box'&&typeof x.id==='string'&&x.id[0]==='#')o.mi=1;return o}return x};
  n.sub=sub;n.lbl=lbl;if(B.exec)n.inner=[];else n.inner=rw(B.rungs);
}
function initData(keepRet){for(const k in V0){if(keepRet&&RETOF[k]&&RETOF[k].ret)continue;tg[k]=wrap(TY[k],V0[k])}}

/* ---------- motor de ejecución ---------- */
const IEC=['TON','TOF','TP','TONR','CTU','CTD','CTUD'];
const isFB=b=>IEC.includes(b.f);
const allBoxes=()=>{const a=[];const w=n=>{if(Array.isArray(n))n.forEach(w);else if(n.k==='par')n.b.forEach(w);else if(n.k==='box'&&isFB(n))a.push(n)};rungs.forEach(r=>w(r.l));return a};
function evBox(b,p,dt){
  const s=bx[b.id]||(bx[b.id]={et:0,q:0,cv:0,pi:0,pcd:0,run:0,qd:0});const g=t=>t?!!get(t):false;
  switch(b.f){
    case'TON':s.et=p?Math.min(b.pt,s.et+dt):0;s.q=p&&s.et>=b.pt;break;
    case'TOF':if(p){s.et=0;s.q=1}else if(s.q){s.et=Math.min(b.pt,s.et+dt);if(s.et>=b.pt)s.q=0}break;
    case'TP':if(p&&!s.pi&&!s.run){s.run=1;s.et=0}if(s.run){s.et=Math.min(b.pt,s.et+dt);if(s.et>=b.pt)s.run=0}else if(!p)s.et=0;s.q=s.run;break;
    case'TONR':if(g(b.r))s.et=0;else if(p)s.et=Math.min(b.pt,s.et+dt);s.q=s.et>=b.pt;break;
    case'CTU':if(p&&!s.pi)s.cv=Math.min(32767,s.cv+1);if(g(b.r))s.cv=0;s.q=s.cv>=b.pv;break;
    case'CTD':if(g(b.ld))s.cv=b.pv;else if(p&&!s.pi)s.cv=Math.max(-32768,s.cv-1);s.q=s.qd=s.cv<=0;break;
    case'CTUD':{const cd=g(b.cd);if(p&&!s.pi)s.cv++;if(cd&&!s.pcd)s.cv--;s.pcd=cd;if(g(b.r))s.cv=0;else if(g(b.ld))s.cv=b.pv;s.q=s.cv>=b.pv;s.qd=s.cv<=0;break}
  }
  s.pi=p;s.q=!!s.q;
  if(b.mi){tg[b.id+'.PT']=b.pt;tg[b.id+'.IN']=p?1:0}
  tg[b.id+'.Q']=tg[b.id+'.QU']=s.q?1:0;tg[b.id+'.QD']=s.qd?1:0;tg[b.id+'.ET']=s.et;tg[b.id+'.CV']=s.cv;
  if(b.cvOut)put(b.cvOut,s.cv);
  return s.q;
}
// tipo de la salida de cada caja
const outTy=n=>({NORM_X:'Real',CONV:n.to,ROUND:n.to,TRUNC:n.to,CEIL:n.to,FLOOR:n.to})[n.f]||n.ty;
const outPin=n=>n.f==='MOVE'?'OUT1':'OUT';
const LOGIC=['AND','OR','XOR','INV','SHL','SHR','ROL','ROR'];
function evMath(n,p){
  if(!p)return false;n._err=false;
  const A=k=>val(n.p[k]),ty=n.ty,B=BITS[ty]||16,MASK=B===32?0xFFFFFFFF:(1<<B)-1;let r,ok=true;
  switch(n.f){
    case'MOVE':r=A('IN');break;
    case'ADD':r=A('IN1')+A('IN2');break;
    case'SUB':r=A('IN1')-A('IN2');break;
    case'MUL':r=A('IN1')*A('IN2');break;
    case'DIV':{const b=A('IN2');if(b===0){ok=false;break}r=ty==='Real'?A('IN1')/b:Math.trunc(A('IN1')/b);break}
    case'MOD':{const b=A('IN2');if(b===0){ok=false;break}r=A('IN1')%b;break}
    case'ABS':r=Math.abs(A('IN'));break;
    case'NEG':r=-A('IN');break;
    case'CONV':{const v=A('IN');r=n.to==='Real'?v:(n.from==='Real'?rEven(v):v);break}
    case'ROUND':r=rEven(A('IN'));break;
    case'TRUNC':r=Math.trunc(A('IN'));break;
    case'CEIL':r=Math.ceil(A('IN'));break;
    case'FLOOR':r=Math.floor(A('IN'));break;
    case'NORM_X':{const a=A('MIN'),b=A('MAX');r=(A('VALUE')-a)/(b-a);break}
    case'SCALE_X':r=A('VALUE')*(A('MAX')-A('MIN'))+A('MIN');break;
    case'LIMIT':{const a=A('MN'),b=A('MX'),v=A('IN');r=Math.min(b,Math.max(a,v));break}
    case'MIN':r=Math.min(A('IN1'),A('IN2'));break;
    case'MAX':r=Math.max(A('IN1'),A('IN2'));break;
    case'SEL':r=A('G')?A('IN1'):A('IN0');break;
    case'AND':r=(A('IN1')&A('IN2'))&MASK;break;
    case'OR':r=(A('IN1')|A('IN2'))&MASK;break;
    case'XOR':r=(A('IN1')^A('IN2'))&MASK;break;
    case'INV':r=(~A('IN'))&MASK;break;
    case'SHL':{const k=A('N');r=k>=B?0:(A('IN')<<k)&MASK;break}
    case'SHR':{const k=A('N');r=k>=B?0:(A('IN')>>>k)&MASK;break}
    case'ROL':{const k=A('N')%B,x=A('IN')>>>0;r=((x<<k)|(x>>>(B-k)))&MASK;break}
    case'ROR':{const k=A('N')%B,x=A('IN')>>>0;r=((x>>>k)|(x<<(B-k)))&MASK;break}
  }
  if(r!==undefined&&ok){const ot=outTy(n);
    if(ot==='Real'){if(!isFinite(r))ok=false;else put(n.p[outPin(n)],r)}
    else{if(!LOGIC.includes(n.f)&&!inR(ot,r))ok=false;put(n.p[outPin(n)],r)}}
  n._err=!ok;return ok;
}
function ev(n,p,dt){
  n._i=p;let o=false;
  switch(n.k){
    case'no':n._c=!!get(n.t);o=p&&n._c;break;
    case'nc':n._c=!get(n.t);o=p&&n._c;break;
    case'p':{const c=!!get(n.t);n._c=c&&!get(n.m);put(n.m,c);o=p&&n._c;break}
    case'n':{const c=!!get(n.t);n._c=!c&&!!get(n.m);put(n.m,c);o=p&&n._c;break}
    case'par':for(const br of n.b)if(evS(br,p,dt))o=true;break;
    case'cmp':{const A=val(n.a),B=val(n.b);n._c=({'==':A===B,'<>':A!==B,'>':A>B,'<':A<B,'>=':A>=B,'<=':A<=B})[n.op];o=p&&n._c;break}
    case'rng':{const a=val(n.mn),v=val(n.v),b=val(n.mx);n._c=n.f==='IN_RANGE'?(v>=a&&v<=b):(v<a||v>b);o=p&&n._c;break}
    case'box':o=isFB(n)?evBox(n,p,dt):evMath(n,p);break;
    case'gap':n._c=false;o=false;break;
    case'call':{const B=L.blocks[n.b],io=s=>B.iface[s]||[];
      if(p){[...io('Input'),...io('InOut')].forEach(v=>{const a=n.p[v.n];if(a!=null&&!v.ptr)put(n.sub[v.n],val(a))});
        if(B.exec)B.exec(n,dt);else runR(n.inner,dt);
        [...io('Output'),...io('InOut')].forEach(v=>{const a=n.p[v.n];if(a!=null&&!v.ptr&&!isConst(a))put(a,get(n.sub[v.n]))});n.runs=(n.runs||0)+1}
      n._c=p;o=p;break}
  }
  n._o=o;return o;
}
function evS(a,p,dt){a._i=p;for(const n of a)p=ev(n,p,dt);a._o=p;return p}
// saltos: JMP (si RLO = 1), JMPN (si RLO = 0) hacia la etiqueta de un segmento posterior; RET termina el bloque
const JMPS=['JMP','JMPN','RET'];
function runR(rs,dt){for(const r of rs)r._skip=false;
  for(let i=0;i<rs.length;i++){const r=rs[i],p=evS(r.l,true,dt);r._p=p;let go=null;
    for(const c of r.o){c._i=p;if(c.f==='')put(c.t,p);else if(c.f==='/')put(c.t,!p);else if(c.f==='S'){if(p)put(c.t,1)}else if(c.f==='R'){if(p)put(c.t,0)}
      else if(c.f==='JMP'){if(p&&!go)go=c.t}else if(c.f==='JMPN'){if(!p&&!go)go=c.t}else if(c.f==='RET'){if(p&&!go)go=1}}
    if(go===1){for(let k=i+1;k<rs.length;k++)rs[k]._skip=true;break}
    if(go){const j=rs.findIndex((x,k)=>k>i&&x.lbl===go);if(j>i){for(let k=i+1;k<j;k++)rs[k]._skip=true;i=j-1}}}}
function scan(dt){
  simT+=dt;
  for(const b of L.ins){if(b.k==='sens')continue;if(b.k==='sel'){b.ts.forEach((t,i)=>{if(t)tg[t]=b.p===i?1:0});continue}const on=b.on||(!(L.noHit&&L.cyc)&&b.hit);b.hit=false;tg[b.t]=b.cutOn?0:((b.wire==='NC')?!on:on)?1:0}
  if(L.ana)for(const a of L.ana)put(a.t,a.cut?32767:a.raw?a.raw(a.v,simT):a.v);
  if(L.proc)L.proc(dt);
  if(L.fAct&&L.falla.pre)L.falla.pre(dt);
  if(haltNow()){for(const k in tg)if(/^Q/.test(k))tg[k]=0;return}
  // bytes de sistema y de ciclo: la falla o el error típico pueden simular que no están habilitados en la CPU
  const nS=L.fAct&&L.falla.noSys,nC=(L.fAct&&L.falla.noClk)||(L.useAlt&&L.alt&&L.alt.noClk);
  if(nS)['M1.0','M1.1','M1.2','M1.3'].forEach(k=>tg[k]=0);else{tg['M1.0']=first?1:0;tg['M1.1']=0;tg['M1.2']=1;tg['M1.3']=0}
  HZ.forEach((f,i)=>{tg['M0.'+i]=nC?0:((simT/1000*f)%1)<.5?1:0});
  if(L.obs){if(first)L.obs.filter(b=>b.ob==='OB100').forEach(b=>{runR(b.rungs,dt);b.n_=(b.n_||0)+1});
    L.obs.filter(b=>b.ms).forEach(b=>{b.acc=(b.acc||0)+dt;while(b.acc>=b.ms){b.acc-=b.ms;runR(b.rungs,b.ms);b.n_=(b.n_||0)+1}})}
  runR(rungs,dt)
  if(L.post)L.post(dt);if(L.fAct&&L.falla.post)L.falla.post(dt);first=false;cyc++;
  for(const k in tg){if(tg[k]){if(since[k]==null)since[k]=simT}else since[k]=null}
  const v=sig.map(s=>get(s.t));const prev=samples[samples.length-1];
  if(!prev||v.some((x,i)=>x!==prev.v[i]))samples.push({t:simT,v});
  while(samples.length>2&&samples[1].t<simT-WIN-2000)samples.shift();
}
function cpuRestart(){CPUSTOP=null;for(const k in tg){if(RETOF[k])continue;tg[k]=0}initData(true);bx={};since={};first=true;cyc=0;samples=[];if(L.onRestart)L.onRestart()}

/* ---------- dibujo LAD ---------- */
const CW=100,RH=100,TOP=62,CH=7.4;
const PINS={MOVE:[['IN'],['OUT1']],ABS:[['IN'],['OUT']],NEG:[['IN'],['OUT']],CONV:[['IN'],['OUT']],ROUND:[['IN'],['OUT']],TRUNC:[['IN'],['OUT']],CEIL:[['IN'],['OUT']],FLOOR:[['IN'],['OUT']],INV:[['IN'],['OUT']],
  NORM_X:[['MIN','VALUE','MAX'],['OUT']],SCALE_X:[['MIN','VALUE','MAX'],['OUT']],LIMIT:[['MN','IN','MX'],['OUT']],SEL:[['G','IN0','IN1'],['OUT']],SHL:[['IN','N'],['OUT']],SHR:[['IN','N'],['OUT']],ROL:[['IN','N'],['OUT']],ROR:[['IN','N'],['OUT']]};
const pinNames=n=>PINS[n.f]||(n.f==='CALC'?[Object.keys(n.p).filter(k=>k!=='OUT'),['OUT']]:[['IN1','IN2'],['OUT']]);
const bTitle=n=>n.f==='CALC'?'CALCULATE':n.f;
const bSub=n=>({CONV:`${n.from} to ${n.to}`,ROUND:`Real to ${n.to}`,TRUNC:`Real to ${n.to}`,CEIL:`Real to ${n.to}`,FLOOR:`Real to ${n.to}`,NORM_X:`${n.ty} to Real`,SCALE_X:`Real to ${n.ty}`})[n.f]||n.ty||'';
function pinsOf(b){
  if(isFB(b)){const T=fmtT(b.pt);switch(b.f){case'TON':case'TOF':case'TP':return{L:[['IN'],['PT',T]],R:[['Q'],['ET','ET']],ty:'Time'};
    case'TONR':return{L:[['IN'],['R',b.r,1],['PT',T]],R:[['Q'],['ET','ET']],ty:'Time'};
    case'CTU':return{L:[['CU'],['R',b.r,1],['PV',b.pv]],R:[['Q'],['CV',b.cvOut||'CV',b.cvOut?'o':0]],ty:'Int'};
    case'CTD':return{L:[['CD'],['LD',b.ld,1],['PV',b.pv]],R:[['Q'],['CV',b.cvOut||'CV',b.cvOut?'o':0]],ty:'Int'};
    case'CTUD':return{L:[['CU'],['CD',b.cd,1],['R',b.r,1],['LD','',1],['PV',b.pv]],R:[['QU'],['QD','QD'],['CV',b.cvOut||'CV',b.cvOut?'o':0]],ty:'Int'}}}
  const[li,ro]=pinNames(b);return{L:[['EN'],...li.map(k=>[k,b.p[k],'o'])],R:[['ENO'],...ro.map(k=>[k,b.p[k],'o'])],ty:bSub(b)};
}
const opW=t=>t==null?0:(opLab(t).length+(isConst(t)?0:9))*CH;
const isStruct=t=>!(t in TY)&&Object.keys(TY).some(k=>k.startsWith(t+'.'));
const opTxt=(t,x,y,an)=>{if(isConst(t))return`<text class="pv" x="${x}" y="${y}" text-anchor="${an}">${esc(t)}</text>`;const lb=opLab(t);if(isStruct(t))return`<text class="pv" x="${x}" y="${y}" text-anchor="${an}">${esc(lb)}</text>`;return`<text class="pv" x="${x}" y="${y}" text-anchor="${an}" data-v="${V(()=>lb+' = '+show(t))}"></text>`};
const labW=t=>Math.max(CW,(Math.max(opLab(t).length,addr(t).length)*CH)+24);
function sz(n){
  if(Array.isArray(n)){let w=0,h=RH;for(const e of n){const s=sz(e);w+=s.w;h=Math.max(h,s.h)}return n._s={w:Math.max(w,40),h}}
  if(n.k==='par'){let w=0,h=0;for(const b of n.b){const s=sz(b);w=Math.max(w,s.w);h+=s.h}return n._s={w:w+40,h}}
  if(n.k==='box'){const P=pinsOf(n),rows=Math.max(P.L.length,P.R.length);
    if(isFB(n))return n._s={w:280+(n.cvOut?opW(n.cvOut):0),h:TOP+(rows-1)*26+16+34};
    const lw=Math.max(60,...P.L.slice(1).map(p=>opW(p[1])))+24,rw=Math.max(40,...P.R.slice(1).map(p=>opW(p[1])))+24,bw=n.f==='CALC'?Math.max(150,(n.expr.length+7)*CH+24):Math.max(126,bSub(n).length*CH+30);
    n._g={lw,rw,bw};return n._s={w:lw+bw+rw,h:TOP+(rows-1)*26+16+(n.f==='CALC'?50:34)}}
  if(n.k==='call'){const B=L.blocks[n.b],li=[...(B.iface.Input||[]),...(B.iface.InOut||[])].map(v=>v.n),ro=(B.iface.Output||[]).map(v=>v.n),rows=Math.max(li.length,ro.length)+1;
    const lw=Math.max(60,...li.map(k=>opW(n.p[k])))+24,rw=Math.max(40,...ro.map(k=>opW(n.p[k])))+24,bw=Math.max(150,(n.b.length+4)*CH+20,(Math.max(0,...li.map(k=>k.length))+Math.max(3,...ro.map(k=>k.length)))*CH+40);
    n._g={lw,rw,bw,li,ro};return n._s={w:lw+bw+rw,h:TOP+(rows-1)*26+16+52}}
  if(n.k==='cmp'){const w=Math.max(170,Math.max(opW(n.a),opW(n.b))+40);return n._s={w,h:RH+14}}
  if(n.k==='rng'){const w=Math.max(60,opW(n.mn),opW(n.v),opW(n.mx))+170;return n._s={w,h:TOP+3*26+16+34}}
  if(n.k==='gap')return n._s=n.box?{w:280,h:TOP+2*26+50}:n.cmp?{w:170,h:RH+14}:{w:CW+10,h:RH};
  return n._s={w:labW(n.t),h:RH};
}
const wire=(x1,y1,x2,y2,f)=>`<path class="w" data-k="${K(f)}" d="M${x1} ${y1}L${x2} ${y2}"/>`;
const lab=(t,cx,y)=>{const a=addr(t);if(!a||!sname(t))return`<text class="sy" x="${cx}" y="${y-24}" text-anchor="middle">${esc(opLab(t))}</text>`;
  return`<text class="ad" x="${cx}" y="${y-36}" text-anchor="middle">${esc(a)}</text><text class="sy" x="${cx}" y="${y-21}" text-anchor="middle">"${esc(sname(t))}"</text>`};
function dCt(n,x,y){
  const w=n._s.w,cx=x+w/2,a=cx-12,b=cx+12;let o=wire(x,y,a,y,()=>n._i)+wire(b,y,x+w,y,()=>n._o);
  o+=`<g${isIn(n.t)?` class="hot" data-in="${n.t}"`:''}><rect class="cf" data-k="${K(()=>n._c)}" x="${a}" y="${y-13}" width="24" height="26"/>`;
  o+=`<path class="pl" data-k="${K(()=>n._c)}" d="M${a} ${y-15}V${y+15}M${b} ${y-15}V${y+15}${n.k==='nc'?`M${a+4} ${y+12}L${b-4} ${y-12}`:''}"/>`;
  if(n.k==='p'||n.k==='n')o+=`<text class="pn" x="${cx}" y="${y+5}" text-anchor="middle">${n.k.toUpperCase()}</text>`;
  o+=lab(n.t,cx,y)+'</g>';
  if(n.m)o+=`<text class="ad" x="${cx}" y="${y+32}" text-anchor="middle">${esc(addr(n.m)||opLab(n.m))}</text>`;
  return o;
}
function dBox(b,x,y){
  const fb=isFB(b),P=pinsOf(b),rows=Math.max(P.L.length,P.R.length),g=b._g||{},bx0=x+(fb?64:g.lw),bw=fb?126:g.bw,calc=b.f==='CALC',bh=30+(rows-1)*26+14+(calc?22:0),cx=bx0+bw/2;
  let o=wire(x,y,bx0,y,()=>b._i)+wire(bx0+bw,y,x+b._s.w,y,()=>b._o);
  if(fb)o+=b.mi?`<text class="sy" x="${cx}" y="${y-36}" text-anchor="middle">${esc(opLab(b.id))}</text>`:`<text class="ad" x="${cx}" y="${y-50}" text-anchor="middle">%DB${b.db}</text><text class="sy" x="${cx}" y="${y-36}" text-anchor="middle">"${esc(b.id)}"</text>`;
  o+=`<rect class="bx${fb?'':' en'}" data-k="${K(()=>b._i)}" x="${bx0}" y="${y-30}" width="${bw}" height="${bh}" rx="3"/><rect class="bxe" data-k="${K(()=>b._err)}" x="${bx0}" y="${y-30}" width="${bw}" height="${bh}" rx="3"/><text class="bt" x="${cx}" y="${y-12}" text-anchor="middle">${bTitle(b)} <tspan class="tt">${esc(P.ty)}</tspan></text>`;
  if(calc)o+=`<text class="ex" x="${cx}" y="${y+(rows-1)*26+29}" text-anchor="middle">OUT := ${esc(b.expr)}</text>`;
  P.L.forEach((p,i)=>{const yy=y+i*26;o+=`<text x="${bx0+6}" y="${yy+5}">${p[0]}</text>`;if(i){o+=`<path class="grd" d="M${bx0-12} ${yy}H${bx0}"/>`;
    if(p[2]==='o')o+=opTxt(p[1],bx0-15,yy+4,'end');
    else if(p[2]){const t=p[1];o+=t?`<text class="pv" data-k="${K(()=>!!get(t))}" x="${bx0-15}" y="${yy+4}" text-anchor="end">${esc(opLab(t))}</text>`:`<text class="ad" x="${bx0-15}" y="${yy+4}" text-anchor="end">false</text>`}
    else o+=`<text class="pv" x="${bx0-15}" y="${yy+4}" text-anchor="end">${esc(p[1])}</text>`}});
  P.R.forEach((p,i)=>{const yy=y+i*26;o+=`<text x="${bx0+bw-6}" y="${yy+5}" text-anchor="end">${p[0]}</text>`;if(!i)return;o+=`<path class="grd" d="M${bx0+bw} ${yy}H${bx0+bw+12}"/>`;
    if(p[2]==='o'){o+=opTxt(p[1],bx0+bw+15,yy+4,'start');return}
    const f=p[1]==='ET'?()=>fmtT((bx[b.id]||{}).et||0):p[1]==='CV'?()=>String((bx[b.id]||{}).cv||0):()=>(bx[b.id]||{}).qd?'TRUE':'FALSE';
    o+=`<text class="pv" ${p[1]==='QD'?`data-k="${K(()=>!!(bx[b.id]||{}).qd)}" `:''}data-v="${V(f)}" x="${bx0+bw+15}" y="${yy+4}"></text>`});
  return o;
}
function dCall(n,x,y){
  const g=n._g,B=L.blocks[n.b],rows=Math.max(g.li.length,g.ro.length)+1,bx0=x+g.lw,bw=g.bw,bh=30+(rows-1)*26+14,cx=bx0+bw/2;
  let o=wire(x,y,bx0,y,()=>n._i)+wire(bx0+bw,y,x+n._s.w,y,()=>n._o);
  if(B.type==='FB')o+=`<text class="ad" x="${cx}" y="${y-50}" text-anchor="middle">%DB${n.dbno}</text><text class="sy" x="${cx}" y="${y-36}" text-anchor="middle">"${esc(n.inst)}"</text>`;
  else o+=`<text class="ad" x="${cx}" y="${y-36}" text-anchor="middle">%${B.type}${B.no}</text>`;
  o+=`<g class="call" data-call="${n.ix}" tabindex="0" role="button" aria-label="Ver el interior de ${esc(n.b)}"><rect class="bx en" data-k="${K(()=>n._i)}" x="${bx0}" y="${y-30}" width="${bw}" height="${bh}" rx="3"/><text class="bt" x="${cx}" y="${y-12}" text-anchor="middle">"${esc(n.b)}"</text>`;
  o+=`<text x="${bx0+6}" y="${y+5}">EN</text><text x="${bx0+bw-6}" y="${y+5}" text-anchor="end">ENO</text>`;
  g.li.forEach((k,i)=>{const yy=y+(i+1)*26;o+=`<text x="${bx0+6}" y="${yy+5}">${k}</text><path class="grd" d="M${bx0-12} ${yy}H${bx0}"/>`+(n.p[k]!=null?opTxt(n.p[k],bx0-15,yy+4,'end'):'')});
  g.ro.forEach((k,i)=>{const yy=y+(i+1)*26;o+=`<text x="${bx0+bw-6}" y="${yy+5}" text-anchor="end">${k}</text><path class="grd" d="M${bx0+bw} ${yy}H${bx0+bw+12}"/>`+(n.p[k]!=null?opTxt(n.p[k],bx0+bw+15,yy+4,'start'):'')});
  return o+`<text class="cv" x="${cx}" y="${y-30+bh+16}" text-anchor="middle">▸ clic: ver el interior</text></g>`;
}
function dRng(n,x,y){
  const w=n._s.w,bx0=x+w-150,bw=110,cx=bx0+bw/2;let o=wire(x,y,bx0,y,()=>n._i)+wire(bx0+bw,y,x+w,y,()=>n._o);
  o+=`<rect class="bx" data-k="${K(()=>n._c)}" x="${bx0}" y="${y-30}" width="${bw}" height="${30+3*26}" rx="3"/><text class="bt" x="${cx}" y="${y-12}" text-anchor="middle">${n.f} <tspan class="tt">${n.ty}</tspan></text>`;
  [['MIN',n.mn],['VAL',n.v],['MAX',n.mx]].forEach(([k,t],i)=>{const yy=y+(i+1)*26-12;o+=`<text x="${bx0+6}" y="${yy+5}">${k}</text><path class="grd" d="M${bx0-12} ${yy}H${bx0}"/>`+opTxt(t,bx0-15,yy+4,'end')});
  return o;
}
function dPar(n,x,y){
  let o='',by=y,yl=y;const w=n._s.w;
  n.b.forEach(b=>{o+=wire(x+10,by,x+20,by,()=>n._i)+dS(b,x+20,by)+wire(x+20+b._s.w,by,x+w-10,by,()=>b._o);yl=by;by+=b._s.h});
  return o+wire(x,y,x+10,y,()=>n._i)+wire(x+10,y,x+10,yl,()=>n._i)+wire(x+w-10,y,x+w-10,yl,()=>n._o)+wire(x+w-10,y,x+w,y,()=>n._o);
}
function dCmp(n,x,y){
  const w=n._s.w,cx=x+w/2;let o=wire(x,y,cx-26,y,()=>n._i)+wire(cx+26,y,x+w,y,()=>n._o);
  const a=n.a,b=n.b;
  o+=isConst(a)?`<text class="pv" x="${cx}" y="${y-24}" text-anchor="middle">${esc(a)}</text>`:`<text class="sy" x="${cx}" y="${y-24}" text-anchor="middle">${esc(opLab(a))}</text>`;
  o+=`<rect class="bx" data-k="${K(()=>n._c)}" x="${cx-26}" y="${y-17}" width="52" height="36" rx="3"/><text class="op" x="${cx}" y="${y+2}" text-anchor="middle">${esc(n.op)}</text><text class="tt" x="${cx}" y="${y+14}" text-anchor="middle">${n.ty}</text>`;
  if(!isConst(a))o+=`<text class="pv" x="${cx-30}" y="${y-4}" text-anchor="end" data-v="${V(()=>show(a))}"></text>`;
  o+=isConst(b)?`<text class="pv" x="${cx}" y="${y+36}" text-anchor="middle">${esc(b)}</text>`:`<text class="pv" x="${cx}" y="${y+36}" text-anchor="middle" data-v="${(lb=>V(()=>lb+' = '+show(b)))(opLab(b))}"></text>`;
  return o;
}
function dS(a,x,y){let o='';for(const e of a){o+=e.k==='par'?dPar(e,x,y):e.k==='box'?dBox(e,x,y):e.k==='cmp'?dCmp(e,x,y):e.k==='rng'?dRng(e,x,y):e.k==='call'?dCall(e,x,y):e.k==='gap'?dGap(e,x,y):dCt(e,x,y);x+=e._s.w}return o}
const coilW=c=>c.t?(JMPS.includes(c.f)?Math.max(CW,c.t.length*CH+24):labW(c.t)):CW;
function dCoil(c,x,y){
  if(c.k==='gap')return dGap(c,x,y);
  const cw=coilW(c),cx=x+cw/2,j=JMPS.includes(c.f),a=cx-(j?22:16),b=cx+(j?22:16);let o=wire(x,y,a,y,()=>c._i);
  o+=`<path class="pl" data-k="${K(()=>c._i)}" d="M${a+7} ${y-15}Q${a-4} ${y} ${a+7} ${y+15}M${b-7} ${y-15}Q${b+4} ${y} ${b-7} ${y+15}"/>`;
  if(c.f)o+=`<text class="pn${j?' pj':''}" x="${cx}" y="${y+5}" text-anchor="middle">${c.f}</text>`;
  if(j)return o+(c.t?`<text class="sy" x="${cx}" y="${y-24}" text-anchor="middle">${esc(c.t)}</text>`:'');
  return o+lab(c.t,cx,y);
}
function dRung(r,W){
  const s=sz(r.l),h=Math.max(s.h,r.o.length*RH)+6,y=TOP;
  let o=`<path class="rail" d="M10 4V${h-4}"/>`+dS(r.l,12,y);const lx=12+s.w;
  if(r.o.length){const ow=Math.max(...r.o.map(coilW)),ox=W-ow-10;o+=wire(lx,y,ox-20,y,()=>r._p);r.o.forEach((c,i)=>{const yy=y+i*RH;if(i)o+=wire(ox-20,yy-RH,ox-20,yy,()=>r._p);o+=wire(ox-20,yy,ox+ow-coilW(c),yy,()=>r._p)+dCoil(c,ox+ow-coilW(c),yy)})}
  return `<svg viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" data-width="${W}" role="img" aria-label="${esc(r.t)}">${o}</svg>`;
}

/* ---------- banco de pruebas ---------- */
function bench(){
  const leds=(p)=>[0,1,2,3,4,5,6,7].map(i=>`<span class="led"><i data-k="${K(()=>!!get(p+'0.'+i))}"></i>.${i}</span>`).join('');
  let o=`<div class="bench"><div class="cpu"><div class="hd"><b>${esc(L.cpu||CURSO.cpu)}</b><span class="st" data-k="${K(()=>run&&!haltNow())}" data-c="run" data-v="${V(()=>haltNow()?'STOP':run?'RUN':'PAUSA')}"></span></div><p class="stopm" data-k="${K(()=>!!CPUSTOP)}" data-c="on" data-v="${V(()=>CPUSTOP||'')}"></p><div class="leds"><span>DI a</span>${leds('I')}</div><div class="leds"><span>DQ a</span>${leds('Q')}</div></div>`;
  if(L.outs.length)o+=`<h3>Salidas</h3><div class="ctl">${L.outs.map(q=>q.k==='lamp'?`<div><span class="lamp" data-lamp="${q.c}" data-k="${K(()=>!!get(q.t))}"></span><b>${esc(q.n)}</b><small>${q.sub?esc(q.sub):"%"+q.t}</small></div>`:
    `<div><svg class="motor" viewBox="0 0 56 56" data-k="${K(()=>!!get(q.t)||(q.rev&&!!get(q.rev)))}" aria-label="${esc(q.n)}"><circle cx="28" cy="28" r="26" fill="#56666b" stroke="#c9d2d4" stroke-width="3"/><g class="rot">${[0,120,240].map(a=>`<path d="M28 28L24 6Q28 3 32 6Z" fill="#e8eeee" transform="rotate(${a} 28 28)"/>`).join('')}<circle cx="28" cy="28" r="5" fill="#222"/></g></svg><span hidden data-k="${K(()=>!!(q.fast&&get(q.fast)))}"></span><b>${esc(q.n)}</b><small>${q.sub?esc(q.sub):`%${q.t}${q.rev?" / %"+q.rev:""}`}</small></div>`).join('')}</div>`;
  if(L.inst)o+=`<div class="insts">${L.inst.map(instHTML).join('')}</div>`;
  if(L.steps)o+=stepsHTML();
  if(L.ins.length)o+=`<h3 class="sample-entries">Entradas</h3><div class="ctl">${L.ins.map((b,i)=>b.k==='sel'?selHTML(b,i):b.k==='sens'?`<div><span class="sens" data-k="${K(()=>!!get(b.t))}"></span><b>${esc(b.n)}</b><small>%${b.t} · sensor</small></div>`:`<div><span data-k="${K(()=>b.lock)}" data-c="lk"><button class="${b.k==='switch'?(b.c==='emg'?'emg':'sw'):'pb '+b.c}" data-in="${b.t}" data-k="${K(()=>b.on)}" data-c="dn" aria-label="${esc(b.n)} (tecla ${i+1})"></button></span><b>${esc(b.n)}</b><small title="Contacto físico">%${b.t} · <span data-v="${V(()=>b.wire==='NC'?'NC':'NA')}"></span></small>${b.k==='push'?`<button class="mini" data-lock="${b.t}" data-k="${K(()=>b.lock)}" data-c="fx" aria-label="Fijar ${esc(b.n)}" data-v="${V(()=>b.lock?'Soltar':'Fijar')}"></button>`:''}${b.flip?`<button class="mini" data-flip="${b.t}">Cambiar a <span data-v="${V(()=>b.wire==='NC'?'NA':'NC')}"></span></button>`:''}${b.cut?`<button class="mini" data-cut="${b.t}" data-k="${K(()=>b.cutOn)}" data-c="cut" data-v="${V(()=>b.cutOn?'Reparar cable':'Cortar cable')}"></button>`:''}</div>`).join('')}</div>`;
  if(L.ana)o+=L.ana.map((a,i)=>`<div class="ana"><label for="ana${i}"><span>${esc(a.n)}</span><code data-v="${V(()=>(isAbs(a.t)?'%'+a.t:opLab(a.t))+' = '+show(a.t))}"></code></label><div class="ar"><input type="range" id="ana${i}" min="${a.min||0}" max="${a.max??27648}" step="${a.step||1}" value="${a.v}" data-ana="${i}"><input type="number" min="${a.min||0}" max="${a.max??27648}" step="${a.step||1}" value="${a.v}" data-ana="${i}" aria-label="${esc(a.n)}: valor exacto"></div>${a.lab?`<small data-v="${V(()=>a.lab(a.v))}"></small>`:''}</div>`).join('');
  const bs=allBoxes();
  if(bs.length)o+=`<div class="disp">${bs.map(b=>{const t=b.f[0]==='T';return `<div class="dv"><small>"${esc(b.id)}" · ${b.f} · ${t?'ET':'CV'}</small><b data-v="${V(()=>{const s=bx[b.id]||{};return t?((s.et||0)/1000).toFixed(2).replace('.',',')+' s':String(s.cv||0)})}"></b><div class="m"><i data-w="${V(()=>{const s=bx[b.id]||{};return Math.max(0,Math.min(100,t?(s.et||0)/b.pt*100:(s.cv||0)/b.pv*100))})}"></i></div></div>`}).join('')}</div>`;
  if(L.disp)o+=`<div class="disp">${L.disp.map(([t,n,mx,mn=0])=>`<div class="dv"><small>${esc(n)} · ${esc(opLab(t))} · ${typ(t)}</small><b data-k="${K(()=>L.dispErr&&L.dispErr(t))}" data-c="neg" data-v="${V(()=>show(t))}"></b>${mx!=null?`<div class="m"><i data-w="${V(()=>Math.max(0,Math.min(100,(get(t)-mn)/(mx-mn)*100)))}"></i></div>`:''}</div>`).join('')}</div>`;
  if(L.bits)o+=L.bits.map(([t,n,lb])=>`<div class="bits"><small>${esc(n)} · ${esc(opLab(t))} = <span data-v="${V(()=>show(t))}"></span></small><div class="br">${Array.from({length:16},(_,j)=>15-j).map(i=>`<span><i data-k="${K(()=>!!((get(t)>>>i)&1))}"></i><em>${lb?lb[i]||'':i}</em></span>`).join('')}</div></div>`).join('');
  if(L.extra)o+=L.extra();
  const ms=Object.keys(L.sym).filter(t=>/^M\d/.test(t));
  if(L.clock)o+=`<div class="mb">${HZ.map((f,i)=>`<span><i data-k="${K(()=>!!get('M0.'+i))}"></i>%M0.${i} ${String(f).replace('.',',')} Hz</span>`).join('')}</div>`;
  // elementos del nivel 1: semáforo, ocupación de una caja e indicadores numéricos
  if(L.tl)o+=`<div class="tlw">${L.tl.map(([n,ls])=>`<div><div class="tl">${ls.map(([t,c])=>`<span class="lamp" data-lamp="${c}" data-k="${K(()=>!!get(t))}"></span>`).join('')}</div><small>${esc(n)}</small></div>`).join('')}</div>`;
  if(L.slots){const[id,n]=L.slots;o+=`<div class="slots" aria-label="Ocupación">${Array.from({length:n},(_,i)=>`<i data-k="${K(()=>((bx[id]||{}).cv||0)>i)}"></i>`).join('')}</div>`}
  if(L.nums)o+=`<div class="disp">${L.nums.map(([t,n,mx])=>`<div class="dv"><small>"${esc(n)}" · %${t} · Int</small><b data-v="${V(()=>String(get(t)))}"></b><div class="m"><i data-w="${V(()=>Math.max(0,Math.min(100,get(t)/mx*100)))}"></i></div></div>`).join('')}</div>`;
  if(ms.length)o+=`<div class="mb">${ms.map(t=>`<span><i data-k="${K(()=>!!get(t))}"></i>%${t} ${esc(sname(t)||L.sym[t][0])}</span>`).join('')}</div>`;
  return o+`${L.ins.some(b=>b.k!=='sens')?'':'<!--'}<p class="hint">Mantén presionado para accionar · «Fijar» lo deja apretado · teclas 1–${L.ins.length} · o presiona los contactos de entrada en el programa</p>${L.ins.some(b=>b.k!=='sens')?'':'-->'}</div>`;
}

/* ---------- selector de modo y diagrama de pasos ---------- */
function selHTML(b,i){return`<div class="selw"><b>${esc(b.n)}</b><span class="sel3" role="radiogroup" aria-label="${esc(b.n)} (tecla ${i+1})">${b.pos.map((p,j)=>`<button data-sel="${i}|${j}" role="radio" data-k="${K(()=>b.p===j)}" data-c="cur">${esc(p)}</button>`).join('')}</span><small>${b.ts.map((t,j)=>t?`${esc(b.pos[j])} = %${t}`:'').filter(Boolean).join(' · ')}</small></div>`}
function stepsHTML(){const S=L.steps,n=S.s.length;
  return`<div class="stp"><small>Diagrama de pasos · ${esc(opLab(S.t))} = <span data-v="${V(()=>show(S.t))}"></span></small>${S.s.map(([k,a,tr],i)=>`<div class="sp" data-k="${K(()=>get(S.t)===k)}"><b>${k}</b><span>${a}</span></div><div class="tr"><i></i><span>${tr||''}</span>${i===n-1?'<em>↺ vuelve al paso '+S.s[0][0]+'</em>':''}</div>`).join('')}</div>`}
/* ---------- referencias cruzadas ---------- */
function xref(rs){const m={};const add=(t,s,u,w)=>{if(t==null||isConst(t))return;(m[t]||(m[t]=[])).push({s,u,w})};
  rs.forEach((r,i)=>{const s=i+1,wk=n=>{if(Array.isArray(n))return n.forEach(wk);if(n.k==='par')return n.b.forEach(wk);
    if(n.k==='no')add(n.t,s,'Contacto NA','L');else if(n.k==='nc')add(n.t,s,'Contacto NC','L');
    else if(n.k==='p'||n.k==='n'){add(n.t,s,'Contacto '+n.k.toUpperCase(),'L');add(n.m,s,'Memoria de flanco','E')}
    else if(n.k==='cmp'){add(n.a,s,'CMP '+n.op,'L');add(n.b,s,'CMP '+n.op,'L')}
    else if(n.k==='box'&&!isFB(n)){const[li,ro]=pinNames(n);li.forEach(k=>add(n.p[k],s,bTitle(n)+' · '+k,'L'));ro.forEach(k=>add(n.p[k],s,bTitle(n)+' · '+k,'E'))}
    else if(n.k==='call')Object.entries(n.p).forEach(([k,v])=>add(v,s,'"'+n.b+'" · '+k,'L/E'))};wk(r.l);
    r.o.forEach(c=>{if(!JMPS.includes(c.f))add(c.t,s,({'':'Bobina','/':'Bobina negada',S:'Bobina S',R:'Bobina R'})[c.f],'E')})});
  return m}

/* ---------- instrumentos ---------- */
function instHTML(q){
  const mn=q.min||0,mx=q.max,pv=()=>q.f?q.f(get(q.t)):get(q.t),fr=()=>Math.max(0,Math.min(1,(pv()-mn)/(mx-mn))),num=()=>{const v=pv();return(Number.isInteger(v)&&!q.dec?String(v):v.toFixed(q.dec??1)).replace('.',',')+' '+q.unit};
  const val=`<b data-v="${V(num)}"></b><small>${esc(q.n)}</small>`,mk=(y0,h)=>(q.marks||[]).map(m=>{const y=y0+h-(m.v-mn)/(mx-mn)*h;return`<path d="M14 ${y}H106" class="imk" stroke="${m.c}"/><text x="108" y="${y+4}" class="iml" fill="${m.c}">${esc(m.l)}</text>`}).join('');
  if(q.k==='tank')return`<div class="inst"><svg viewBox="0 0 150 160" role="img" aria-label="${esc(q.n)}"><rect x="20" y="8" width="80" height="140" rx="8" class="itk"/><rect x="23" y="11" width="74" height="134" rx="5" class="iliq" data-st="${K(()=>`scaleY(${fr()})`)}" data-sp="transform"/>${mk(11,134)}</svg>${val}</div>`;
  if(q.k==='thermo')return`<div class="inst"><svg viewBox="0 0 150 160" role="img" aria-label="${esc(q.n)}"><rect x="50" y="8" width="20" height="124" rx="10" class="itk"/><circle cx="60" cy="140" r="15" class="ihot"/><rect x="54" y="12" width="12" height="122" rx="6" class="ihot iliq" data-st="${K(()=>`scaleY(${fr()})`)}" data-sp="transform"/>${mk(12,122)}</svg>${val}</div>`;
  const tk=[0,.25,.5,.75,1].map(f=>{const a=Math.PI*(1-f),x=70+55*Math.cos(a),y=80-55*Math.sin(a),x2=70+46*Math.cos(a),y2=80-46*Math.sin(a);return`<path d="M${x} ${y}L${x2} ${y2}" class="itc"/><text x="${70+66*Math.cos(a)}" y="${84-64*Math.sin(a)}" class="iml" text-anchor="middle">${String(+(mn+(mx-mn)*f).toFixed(1)).replace('.',',')}</text>`}).join('');
  return`<div class="inst"><svg viewBox="-10 0 160 92" role="img" aria-label="${esc(q.n)}"><path d="M15 80A55 55 0 0 1 125 80" class="igk"/>${tk}<path d="M70 80V30" class="ind" data-st="${K(()=>`rotate(${-90+180*fr()}deg)`)}" data-sp="transform"/><circle cx="70" cy="80" r="5" class="inc"/></svg>${val}</div>`;
}

/* ---------- vista de bloques de datos ---------- */
function dbView(){
  if(!DBROWS.length)return'';
  return DBROWS.map(({db,rows})=>`<h4 class="dbh">"${esc(db.n)}" <small>[DB${db.no}] · ${db.inst?(o=>{const B=(L.blocks||{})[o];return `DB de instancia de "${esc(o)}" ${!B||B.sys?'(instrucción de sistema)':'[FB'+B.no+']'}`})(db.of||db.inst):'acceso optimizado'}</small></h4><table class="wt dbt"><tr><th>Nombre</th><th>Tipo de datos</th><th>Valor de arranque</th><th title="Remanencia">Remanencia</th><th class="sample-right">Valor de observación</th></tr>${rows.map(r=>`<tr${r.c?` title="${esc(r.c)}"`:''}><td data-indent="${r.dep}">${r.head?'▾ ':''}${esc(r.n)}</td><td>${esc(r.t)}</td><td>${r.head?'':esc(fmtV(r.t,V0[r.key]))}</td><td>${r.top&&(r.dep===0)?`<input type="checkbox" data-ret="${esc(db.n)}|${esc(r.n)}"${r.top.ret?' checked':''}${L.retEdit?'':' disabled'} aria-label="Remanencia de ${esc(r.n)}">`:`<span class="rh" data-v="${V(()=>r.top&&r.top.ret?'✓':'')}"></span>`}</td><td class="v" ${r.head?'>':`data-k="${K(()=>r.t==='Bool'&&!!get(r.key))}" data-v="${V(()=>show(r.key))}">`}</td></tr>`).join('')}</table>`).join('');
}

/* ---------- diagrama de tiempos ---------- */
const WIN=10000;let sig=[];
function drawTrace(){
  const s=$('#trs');if(!s)return;const W=s.clientWidth,H=s.clientHeight;if(!W)return;
  const Lw=W<520?96:150,rh=(H-30)/sig.length,x=t=>Lw+(W-Lw-10)*(1-(simT-t)/WIN);
  let o=`<path class="grd" d="M${Lw} ${H-22}H${W-10}"/><text x="${Lw}" y="${H-5}">−10 s</text><text x="${W-10}" y="${H-5}" text-anchor="end">ahora</text>`;
  sig.forEach((g,i)=>{
    const y0=6+i*rh,hi=y0+5,lo=y0+rh-7,yv=v=>g.a?lo-(lo-hi)*Math.max(0,Math.min(1,(v-g.min)/(g.max-g.min))):(v?hi:lo);
    o+=`<path class="grd" d="M${Lw} ${lo}H${W-10}"/><text x="6" y="${(hi+lo)/2+5}">${esc(g.l)}</text>`;
    let d='';const pts=samples.filter((p,j)=>p.t>=simT-WIN||(samples[j+1]&&samples[j+1].t>=simT-WIN));
    pts.forEach(p=>{const xx=Math.max(Lw,x(p.t)),yy=yv(p.v[i]);if(!d)d=`M${xx} ${yy}`;else if(g.a)d+=`H${xx}V${yy}`;else d+=`H${xx}V${yy}`});
    if(d){d+=`H${W-10}`;o+=g.a?`<path class="tra" d="${d}V${lo}H${Lw}Z"/>`:`<path class="trs" d="${d}"/>`}
  });
  s.innerHTML=o;
}

/* ---------- interfaz ---------- */
function nav(){
  const done=isDone(L), missions=mDone(L).length, answers=L.q.filter((_,i)=>qDone(L)[i]).length;
  const percent=Math.round(100*(missions+answers)/(L.ms.length+L.q.length));
  const status=done?'Lección completada':missions+'/'+L.ms.length+' misiones · '+answers+'/'+L.q.length+' preguntas';
  $('#nav').innerHTML='<div class="nh"><b>TIA Portal · Nivel 1</b><small class="by">BOJ Automatización &amp; Control</small><div class="bar"><i id="bar-s"></i></div><small id="sample-count"></small><button class="thm" type="button" data-thm aria-label="Cambiar entre modo claro y oscuro"></button><a class="return" href="/cursos/tia-portal#tia-muestra">← Volver al Nivel 1</a></div><h3>Módulo 2 · Memoria y retención</h3><a href="#enclavamiento" aria-current="page" class="cur '+(done?'ok':'')+'"><span class="n">'+(done?'✓':'8')+'</span><span class="t">Marcha y paro</span></a><h3>Otra muestra gratuita</h3><a class="other" href="/muestras/tia-portal/temporizador-ton"><span class="n">14</span><span class="t">Temporizador TON</span></a>';
  $('#bar-s').style.width=$('#pbar').style.width=percent+'%';
  $('#sample-count').textContent=$('#pcs').textContent=status;
  $('#pct').textContent=percent+' %';thmLabel();
  globalThis.bojN1CampaignLinks?.();
}
const mDone=l=>prog.m[l.id]||(prog.m[l.id]=[]);
const qDone=l=>prog.q[l.id]||(prog.q[l.id]={});
const isDone=l=>l.ms.every((_,i)=>mDone(l).includes(i))&&l.q.every((_,i)=>qDone(l)[i]);
function load(id){
  L=LS.find(l=>l.id===id)||LS[0];prog.last=L.id;save();CPUSTOP=null;
  L.mem={};L.view=null;L.fAct=false;L.useAlt=false;L.useComp=false;if(L.cyc0===undefined)L.cyc0=L.cyc;L.cyc=L.cyc0;(L.ana||[]).forEach(a=>{if(a.v0==null)a.v0=a.v||0;a.v=a.v0;a.cut=false});L.ins.forEach(b=>{if(b.k==='sel')b.p=b.p0;b.on=false;b.lock=false;b.hit=false;b.ph=false;b.cutOn=false;b.wire=b.wire0||(b.wire0=b.wire)});
  (L.dbs||[]).forEach(db=>db.vars.forEach(v=>{if(v.ret0==null)v.ret0=v.ret;v.ret=v.ret0}));
  obsView=L.dbs&&L.dbFirst?'db':'var';
  render();window.scrollTo(0,0);
}
function render(){
  const sideScroll=$('.lab>.side')?.scrollTop||0;
  const cmp=L.useComp&&L.comp&&!L.fAct,alt=!cmp&&L.useAlt&&L.alt,cur=L.fAct&&L.falla.rungs?L.falla:cmp?{rungs:compRungs()}:alt?L.alt:L;if(L.sym0===undefined)L.sym0=L.sym;L.sym=(cmp&&L.comp.sym)||(alt&&L.alt.sym)||(L.fAct&&L.falla.sym)||L.sym0;rungs=cur.rungs||(cur.scl?[]:L.rungs);if(L.blocks0===undefined)L.blocks0=L.blocks;L.blocks=(alt&&L.alt.blocks)||L.blocks0;if(L.obs0===undefined)L.obs0=L.obs;L.obs=(alt&&L.alt.obs)||L.obs0;bare=!!(alt&&L.alt.bare);
  tg={};since={};bx={};cyc=0;simT=0;first=true;samples=[];FN=[];run=true;cacc=0;
  CALLS=[];const wc=n=>{if(Array.isArray(n))n.forEach(wc);else if(n.k==='par')n.b.forEach(wc);else if(n.k==='call'){prepCall(n,CALLS.length);CALLS.push(n)}};rungs.forEach(r=>wc(r.l));(L.obs||[]).forEach(o=>o.rungs.forEach(r=>wc(r.l)));L.hist=[];
  if(L.view!=null&&!CALLS[L.view])L.view=null;(L.obs||[]).forEach(b=>{b.acc=0;b.n_=0});
  buildData();initData(false);if(L.init)L.init();
  let db=DBROWS.length+1;allBoxes().forEach(b=>b.db=db++);const gdb={};CALLS.forEach(c=>{const w=n=>{if(Array.isArray(n))n.forEach(w);else if(n.k==='par')n.b.forEach(w);else if(n.k==='box'&&isFB(n)&&!n.mi)n.db=gdb[n.id]||(gdb[n.id]=db++)};c.inner.forEach(r=>w(r.l))});
  const ix=LS.indexOf(L);
  sig=(L.trace||[...L.ins.map(b=>b.t).filter(Boolean),...L.outs.map(q=>q.t)].filter((t,i,a)=>a.indexOf(t)===i).slice(0,6)).map(t=>{const ty=typ(t),isA=ty!=='Bool',b=isA&&allBoxes().find(z=>z.id===t.split('.')[0]);const am=(L.amax||{})[t];
    return{t,a:isA,min:am&&am.length?am[0]:0,max:am?(am.length?am[1]:am):(b?(b.pt||b.pv):1),l:(L.tlab||{})[t]||(isAbs(t)&&L.sym[t]?L.sym[t][0]:opLab(t).replace(/"/g,'')).replace(/_/g,' ')}});
  const wrow=t=>[(isAbs(t)?'"'+(L.sym[t]||[t])[0]+'"':opLab(t)),isAbs(t)?'%'+t:'',typ(t),()=>show(t),()=>typ(t)==='Bool'&&!!get(t),(L.sym[t]||[])[1]||''];
  const rows=[...Object.keys(L.sym).map(wrow),...(L.watch||[]).map(wrow),...allBoxes().flatMap(b=>{const t=b.f[0]==='T';return[[`"${b.id}".${t?'ET':'CV'}`,'%DB'+b.db,t?'Time':'Int',()=>t?fmtT((bx[b.id]||{}).et||0):String((bx[b.id]||{}).cv||0),()=>false,`${b.f}: valor actual`],[`"${b.id}".${b.f==='CTD'?'QD':b.f[0]==='C'?'QU':'Q'}`,'%DB'+b.db,'Bool',()=>(bx[b.id]||{}).q?'TRUE':'FALSE',()=>!!(bx[b.id]||{}).q,`${b.f}: salida`]]})];
  const th=L.th();const hasDB=DBROWS.length>0;
  $('#main').innerHTML=`<div class="lh"><h2>${esc(L.title)}</h2><span class="tag">Lección 8 de 23 · Muestra gratuita</span></div><p class="key">${L.key}</p>
  <div class="lab"><div class="ed"><div class="tb"><button id="run" data-k="${K(()=>!run)}" data-c="go" data-v="${V(()=>run?'Pausa':'RUN')}"></button><button id="step" title="Pausa la CPU y ejecuta un solo ciclo (${L.cyc||100} ms)">1 ciclo</button>${L.stopBtn?'<button id="stop" title="Pasa la CPU a STOP: deja de ejecutar el programa">STOP</button>':''}<button id="rst" title="Pasa la CPU de STOP a RUN: se borra lo no remanente">Reiniciar CPU</button>${L.useComp&&L.comp&&!L.fAct?'<span class="cptag">Tu programa: completar el segmento</span>':L.fAct?'<span class="cptag">Falla de prueba activa</span>':L.alt?`<label><input type="checkbox" id="alt"${L.useAlt?' checked':''}>${esc(L.alt.label)}</label>`:''}<span class="cyc" data-v="${V(()=>`Ciclo ${cyc} · ${(simT/1000).toFixed(1).replace('.',',')} s`)}"></span></div><div class="segs">${segsHTML()}</div></div>
  <div class="side">${bench()}${L.falla?`<div class="box flb" id="flb">${fallaHTML()}</div>`:''}${L.comp?`<div class="box flb cpb" id="cpb">${compHTML()}</div>`:''}<div class="box msb"><h3>Misiones <span class="mc" data-v="${V(()=>mDone(L).length+' de '+L.ms.length)}"></span></h3><ul class="ms" id="ms">${L.ms.map((m,i)=>`<li data-i="${i}" class="${mDone(L).includes(i)?'ok':''}"><i>${mDone(L).includes(i)?'✓':''}</i><span>${m[0]}</span></li>`).join('')}</ul><p class="ms-next">Para completar la lección, cumple todas las misiones y responde las cuatro preguntas de «Comprueba lo aprendido».</p></div></div>
  <div class="ins${insMin&&collapsible.matches?' min':''}"><div class="tabs" role="tablist"><button data-tab="obs" role="tab" class="${tab==='obs'?'cur':''}">${hasDB?'Observación y DB':'Tabla de observación'}</button><button data-tab="trc" role="tab" class="${tab==='trc'?'cur':''}">Diagrama de tiempos</button><button class="mn" id="mn" aria-expanded="${!insMin}">${insMin?'Mostrar panel':'Minimizar panel'}</button></div><div class="panes" data-tab="${tab}"><div class="pane obs"><h4 class="pt">${hasDB?`<span class="ov"><button data-ov="var" class="${obsView==='var'?'cur':''}">Tabla de observación</button><button data-ov="db" class="${obsView==='db'?'cur':''}">Bloques de datos</button></span>`:'Tabla de observación'}</h4>${hasDB?'':''}<div class="ovp" data-ov="${obsView}"><div class="ovv"><table class="wt"><tr><th>Nombre</th><th>Dirección</th><th>Tipo</th><th class="sample-right">Valor</th></tr>${rows.map(r=>`<tr title="${esc(r[5])}"><td>${esc(r[0])}</td><td><code>${r[1]}</code></td><td>${r[2]}</td><td class="v" data-k="${K(r[4])}" data-v="${V(r[3])}"></td></tr>`).join('')}</table></div>${hasDB?`<div class="ovd">${dbView()}</div>`:''}</div></div><div class="pane trp"><h4 class="pt">Diagrama de tiempos</h4><div class="fig" data-height="${sig.length*34+30}"><svg id="trs"></svg></div></div></div></div></div>
  <div class="dock" aria-label="Acceso rápido a entradas y salidas">${L.ins.length?`<div class="di">${L.ins.filter(b=>b.k==='sel').map(b=>`<span class="dsel">${b.pos.map((p,j)=>`<button data-sel="${L.ins.indexOf(b)}|${j}" data-k="${K(()=>b.p===j)}" data-c="cur">${esc(p)}</button>`).join('')}</span>`).join('')}${L.ins.filter(b=>b.k!=='sens'&&b.k!=='sel').map(b=>`<button class="db ${b.k==='switch'?(b.c==='emg'?'r':'dsw'):b.c}" data-in="${b.t}" data-k="${K(()=>b.on)}" data-c="dn">${esc(b.n)}</button>`).join('')}</div>`:''}<div class="dq">${L.outs.filter((q,i,a)=>a.findIndex(z=>z.t===q.t)===i).map(q=>`<span><i data-k="${K(()=>!!get(q.t))}" data-lamp="${q.c||'g'}"></i>${esc(q.n)}</span>`).join('')}</div></div>
  <div class="cols"><div class="th">${th}<div class="note"><b>En TIA Portal</b>${L.tia}</div><div class="note bad"><b>Error típico</b>${L.err}${L.alt?`<small class="alth">Pruébalo en el simulador: marca la casilla «${esc(L.alt.label)}», arriba del programa.</small>`:''}</div></div>
  <div><div class="box"><h3>Comprueba lo aprendido</h3>${L.q.map((q,i)=>`<div class="q" data-q="${i}"><p>${q[0]}</p>${qOrd(L.id,i,q[1].length).map(j=>`<button data-o="${j}" class="${qDone(L)[i]&&j===q[2]?'yes':''}">${q[1][j]}</button>`).join('')}<p class="ex"${qDone(L)[i]?'':' hidden'}>${q[3]}</p></div>`).join('')}</div></div></div>
  <section class="sample-offer" aria-labelledby="sample-offer-title">
    <div>
      <strong id="done" role="status" hidden><span aria-hidden="true">✓</span> Lección completada</strong>
      <h3 id="sample-offer-title">Del control de un motor al arranque estrella-triángulo</h3>
      <p>Con TIA Portal Nivel 1 tienes el taller completo para computadora, 23 lecciones interactivas y una guía PDF de 46 páginas.</p>
    </div>
    <div class="sample-offer-actions">
      <a href="/cursos/tia-portal#tia-compra" class="sample-offer-link">Ver precio y formas de pago <span aria-hidden="true">→</span></a>
      <a href="/muestras/tia-portal/temporizador-ton" class="sample-next">Probar gratis · Temporizador TON <span aria-hidden="true">→</span></a>
    </div>
  </section>
  ${L.shot?`<section class="real"><h3>Así se ve en TIA Portal <small>${esc(L.shot.sub)}</small></h3><div class="rg"><figure>${[].concat(L.shot.src).map((u,i)=>`<button data-zoom="${u}" class="shv"${i?' hidden':''} aria-label="Ampliar captura"><img src="${u}" alt="${esc(L.shot.alt)}" loading="lazy"></button>`).join('')}${[].concat(L.shot.src).length>1?`<div class="shs" role="tablist">${[].concat(L.shot.src).map((u,i)=>`<button data-shv="${i}" class="${i?'':'cur'}">${esc((L.shot.views||[])[i]||'Vista '+(i+1))}</button>`).join('')}</div>`:''}<figcaption>Captura real de TIA Portal ${L.shot.v||CURSO.ver} · clic para ampliar</figcaption></figure><ol>${L.shot.pts.map(p=>`<li>${p}</li>`).join('')}</ol></div></section>`:''}
  <div class="nx"><a href="/cursos/tia-portal#tia-muestra">← Volver al Nivel 1</a></div>
  <p class="foot">Simulador didáctico: reproduce la lógica y la visualización de ${CURSO.sim}, no sustituye a PLCSIM ni a una CPU real. Para completar la lección, cumple las misiones y acierta las cuatro preguntas. Tu avance se guarda en este navegador.</p><p class="foot">Material de uso personal del alumno: prohibida su copia, reventa o distribución. © 2026 BOJ Automatización &amp; Control. Curso independiente, sin relación con Siemens AG. ${CURSO.marcas} son marcas registradas de Siemens AG; las capturas de pantalla se muestran con fines educativos.</p>`;
  bind();scan(0);paint();checkDone(false);
  if(sideScroll) $('.lab>.side').scrollTop=sideScroll;
  trRO.disconnect();trRO.observe($('#trs'));
}
function qOrd(id,i,n){let h=2166136261;for(const c of id+'#'+i)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;const o=[...Array(n).keys()];for(let k=n-1;k>0;k--){h=Math.imul(h^(h>>>15),2246822507)>>>0;h=(h^(h>>>13))>>>0;const r=h%(k+1);[o[k],o[r]]=[o[r],o[k]]}return o}
function bind(){const root=$('#main');
  root.querySelectorAll('[data-width]').forEach(x=>{const w=Number(x.dataset.width);x.style.height='auto';x.style.maxWidth=w+'px';x.style.minWidth=Math.round(w*.92)+'px';x.style.width='100%'});
  root.querySelectorAll('[data-lamp]').forEach(x=>x.style.setProperty('--lc',LC[x.dataset.lamp]||LC.g));
  root.querySelectorAll('[data-indent]').forEach(x=>x.style.paddingLeft=(8+16*Number(x.dataset.indent))+'px');
  root.querySelectorAll('[data-height]').forEach(x=>x.style.height=Number(x.dataset.height)+'px');
  root.querySelectorAll('[data-margin]').forEach(x=>x.classList.add('sample-note'));
  dyn=[...root.querySelectorAll('[data-k]')].map(el=>[el,FN[+el.dataset.k],el.dataset.c||'on']);
  dtx=[...root.querySelectorAll('[data-v]')].map(el=>[el,FN[+el.dataset.v]]);
  dwd=[...root.querySelectorAll('[data-w]')].map(el=>[el,FN[+el.dataset.w]]);
  dst=[...root.querySelectorAll('[data-st]')].map(el=>[el,FN[+el.dataset.st],el.dataset.sp])}
// segmentos: Main (y los OB extra), o el interior de un bloque llamado
const segH=(r,i,W)=>`<div class="seg" id="seg${i+1}" data-k="${K(()=>r._skip)}" data-c="skip"><h4>Segmento ${i+1}:${bare?'':` <span>${esc(r.t)}</span>`}<em class="skb">no se ejecuta en este ciclo</em></h4>${r.c&&!bare?`<p>${esc(r.c)}</p>`:''}${r.lbl?`<div class="lbl" title="Etiqueta de salto">${esc(r.lbl)}</div>`:''}<div class="scroll">${dRung(r,r.o.length?W:Math.max(560,12+sz(r.l).w+30))}</div></div>`;
const wOf=rs=>Math.max(560,...rs.filter(r=>r.o.length).map(r=>12+sz(r.l).w+Math.max(...r.o.map(coilW))+50));
const sclLeg='<p class="lg"><span><i></i>línea ejecutada en el último ciclo</span><span><i class="loff"></i>no se ejecutó</span><span>a la derecha: valores online</span></p>';
function segsHTML(){
  const all=[rungs,...(L.obs||[]).map(b=>b.rungs)].flat(),hasBox=JSON.stringify(all.map(r=>r.l)).includes('"k":"box"')||CALLS.length;
  let o=`<p class="lg"><span><i></i>pasa corriente</span><span><i class="loff"></i>no pasa</span><span><i class="lct"></i>contacto cerrado</span>${hasBox?'<span><i class="lerr"></i>la última ejecución dio error (ENO = 0)</span>':''}</p>`;
  const c=L.view!=null&&CALLS[L.view];
  if(c){const B=L.blocks[c.b],same=CALLS.filter(x=>x.b===c.b);LBL=c.lbl;
    const W=wOf(c.inner),s=B.exec?'<p class="note" data-margin><b>Instrucción de sistema</b>El código de '+esc(c.b)+' no se puede abrir: es una instrucción de Siemens. '+(B.sysNote||'Lo que sí ves es su interfaz y su DB de instancia, donde viven los parámetros PID. Se ajustan desde la ventana de puesta en servicio.')+'</p>':c.inner.map((r,i)=>segH(r,i,W)).join(''),f=ifaceHTML(c,B);LBL=null;
    return o+`<div class="bvh"><button data-back="1">← Volver a Main</button><div><b>"${esc(c.b)}" <small>${B.sys?'· instrucción de sistema':'['+B.type+B.no+']'}</small></b><small>${esc(B.title||'')}</small></div></div><div class="bvc"><span>Llamada que estás viendo:</span>${same.map(x=>`<button data-call="${x.ix}" class="${x===c?'cur':''}">${esc(x.lab||x.inst||'Llamada '+(x.ix+1))}</button>`).join('')}${B.type==='FB'?`<small>datos en el DB de instancia "${esc(c.inst)}"</small>`:''}</div>${f}${s}`}
  if(L.obs){o+=`<h3 class="obh">"Main" <small>[OB1] · Program cycle: se ejecuta en cada ciclo</small></h3>`}
  o+=rungs.map((r,i)=>segH(r,i,wOf(rungs))).join('');
  (L.obs||[]).forEach(b=>{o+=`<h3 class="obh">"${esc(b.n)}" <small>[${b.ob}] · ${esc(b.d)}</small><span class="obn" data-v="${V(()=>'ejecuciones: '+b.n_)}"></span></h3>`+b.rungs.map((r,i)=>segH(r,i,wOf(b.rungs))).join('')});
  return o;
}
function ifaceHTML(c,B){
  const sec={Input:'Entradas: el valor llega desde la llamada',Output:'Salidas: el bloque las escribe y vuelven a la llamada',InOut:'Entrada/salida: se lee y se escribe la misma variable de la llamada',Static:'Memoria propia del FB: se conserva entre ciclos, en el DB de instancia',Temp:'Temporales: solo valen durante esta ejecución; no tienen valor inicial garantizado'};
  return`<table class="wt ifc"><caption>Interfaz del bloque, con los valores de esta llamada</caption><tr><th>Nombre</th><th>Tipo de datos</th><th>Parámetro de la llamada</th><th class="sample-right">Valor</th></tr>${['Input','Output','InOut','Static','Temp'].filter(s=>(B.iface[s]||[]).length).map(s=>`<tr class="sec"><td colspan="4"><b>${s}</b> <small>${sec[s]}</small></td></tr>`+B.iface[s].map(v=>{const k=c.sub[v.n],tm=IECT[v.t];
    return`<tr title="${esc(v.c||'')}"><td>#${esc(v.n)}</td><td>${v.t}</td><td>${c.p[v.n]!=null?`<code>${esc(opLab(c.p[v.n]))}</code>`:''}</td><td class="v" data-k="${K(()=>v.t==='Bool'&&!!get(k))}" data-v="${V(()=>v.ptr?'puntero':tm?tm.filter(([m])=>['Q','ET','CV'].includes(m)).map(([m])=>m+' = '+show(k+'.'+m)).join(' · '):show(k))}"></td></tr>`}).join('')).join('')}</table>`;
}
// Falla de prueba: el alumno la provoca, prueba la máquina, elige la causa y la repara
function fallaHTML(){const F=L.falla,m=L.mem;
  if(!L.fAct)return`<h3>Falla de prueba</h3><p class="fl0">${F.n}</p>${m.fFix?'<p class="flok">✓ Encontrada y reparada. Puedes repetirla cuando quieras.</p>':''}<button type="button" class="flbtn" data-fprov="1">Provocar la falla</button>`;
  return`<h3>Falla de prueba <span class="flon">activa</span></h3><p class="fl0"><b>Síntoma:</b> ${F.sint}</p><p class="fl1">${m.fSeen?'Ya lo viste en la máquina. ¿Cuál es la causa?':esc(F.antes||'Prueba la máquina con la falla puesta.')}</p><div class="flo">${qOrd(L.id,'falla',F.op.length).map(j=>`<button type="button" data-fo="${j}" class="${m.fPick===j?(j===F.ok?'yes':'no'):''}"${m.fSeen?'':' disabled'}>${F.op[j]}</button>`).join('')}</div>${m.fPick!=null?`<p class="fl2 ${m.fPick===F.ok?'ok':'bad'}">${m.fPick===F.ok?F.ex:'No es eso. '+(F.pista||'Mira la tabla de observación: ¿la señal llega a la entrada, el programa la usa y la salida cambia?')}</p>`:''}${m.fOk&&m.fPick===F.ok?`<button type="button" class="flbtn" data-ffix="1">${esc(F.rep||'Reparar la falla')}</button>`:''}`}
function fallaRef(){const e=$('#flb');if(!e)return;e.innerHTML=fallaHTML();bind();paint()}
function openView(i){L.view=i;$('.segs').innerHTML=segsHTML();$('.segs').scrollTop=0;bind();paint()}
function paint(){
  for(const[el,f,c]of dyn)el.classList.toggle(c,!!f());
  for(const[el,f]of dtx){const v=f();if(el.textContent!==v)el.textContent=v}
  for(const[el,f]of dwd)el.style.width=f()+'%';
  for(const[el,f,p]of dst){const v=f();if(el.style[p]!==v)el.style[p]=v}
  document.querySelectorAll('.motor').forEach(m=>{const o=L.outs.find(q=>q.k==='motor'&&m.getAttribute('aria-label')===q.n);if(!o)return;const d=m.nextElementSibling;m.classList.toggle('fast',!!(d&&d.classList.contains('on')));if(o.rev){const a=!!get(o.t),b=!!get(o.rev);m.classList.toggle('rev',b&&!a);m.classList.toggle('boom',a&&b)}});
  document.querySelectorAll('.bench button[data-in]').forEach(el=>el.setAttribute('aria-pressed',(btn(el.dataset.in)||{}).on?'true':'false'));
}
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove('show'),2600)}
function checkMs(){
  const h={base:!L.useAlt&&!L.useComp&&!L.fAct,call:i=>CALLS[i],view:()=>L.view,ob:n=>(L.obs||[]).find(b=>b.ob===n),v:t=>!!get(t),g:t=>get(t),d:t=>get(t)&&since[t]!=null?simT-since[t]:0,m:L.mem,p:t=>{const b=btn(t)||{};return!!(b.on||b.ph)},b:t=>btn(t)||{},paused:!run,alt:!!L.useAlt,f:!!L.fAct,now:simT,
    obs:()=>obsView,stop:()=>!!CPUSTOP,cyc:()=>L.cyc,ret:(d,v)=>{const db=(L.dbs||[]).find(x=>x.n===d);const x=db&&db.vars.find(y=>y.n===v);return!!(x&&x.ret)},err:()=>rungs.some(r=>JSON.stringify(r.l,(k,v)=>k==='_s'||k==='_g'?undefined:v).includes('"_err":true'))};
  if(L.fAct&&L.falla.ver&&!L.mem.fSeen){let s=false;try{s=L.falla.ver(h)}catch(e){}if(s){L.mem.fSeen=1;fallaRef()}}
  const md=mDone(L);
  // Solo acredita el ejercicio que está en pantalla. Los ensayos del editor nunca suman
  // logros de la práctica guiada. La falla se acredita al completar la reparación.
  const mode=L.useComp?'editor':L.fAct?'fault':L.useAlt?'error':'base';
  L.ms.forEach((m,i)=>{
    if(m[2]==='fault' ? (!L.mem.fFix||mode!=='base') : (m[2]||'base')!==mode)return;
    let ok=false;try{ok=m[1](h)}catch(e){}if(ok&&!md.includes(i)){md.push(i);save();const li=document.querySelector(`#ms li[data-i="${i}"]`);if(li){li.classList.add('ok');li.firstElementChild.textContent='✓'}toast('Misión cumplida: '+m[0].replace(/<[^>]+>/g,'').split(':')[0]);checkDone()}});
  // un clic corto cuenta como presionado en la próxima comprobación, aunque ya se haya soltado
  (L.ins||[]).forEach(b=>{b.ph=false});
}
function checkDone(reveal=true){
  const done=$('#done'),complete=isDone(L);
  const justCompleted=complete && done.hidden;
  done.hidden=!complete;
  $('.ms-next').hidden=complete;
  nav();
  // Recuperar el progreso o redibujar el simulador debe conservar la posición de lectura.
  if(reveal && justCompleted){
    $('.sample-offer').scrollIntoView?.({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
}

/* ---------- eventos ---------- */
const press=(t,on)=>{const b=btn(t);if(!b||b.k==='sens')return;if(b.k==='switch'){if(on)b.on=!b.on}else if(!b.lock){b.on=on;if(on){b.hit=true;b.ph=true}}};
document.addEventListener('pointerdown',e=>{const el=e.target.closest('[data-in]');if(!el)return;e.preventDefault();const b=btn(el.dataset.in);if(!b)return;
  if(b.k==='push'&&e.shiftKey){b.lock=!b.lock;b.on=b.lock;return}press(b.t,true);if(b.k==='push'){const id=e.pointerId,up=ev=>{if(ev.pointerId!==id)return;press(b.t,false);removeEventListener('pointerup',up);removeEventListener('pointercancel',up)};addEventListener('pointerup',up);addEventListener('pointercancel',up)}});
document.addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||document.querySelector('dialog[open]')||e.target.tagName==='INPUT'||e.target.tagName==='SELECT')return;const cg=e.target.closest&&e.target.closest('[data-call]');if(cg&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openView(+cg.dataset.call);return}const n=+e.key;let b=null;
  if(n>=1&&n<=L.ins.length)b=L.ins[n-1];else if((e.key===' '||e.key==='Enter')&&e.target.dataset&&e.target.dataset.in)b=btn(e.target.dataset.in);
  if(b&&b.k==='sel'){e.preventDefault();b.p=(b.p+1)%b.pos.length;return}
  if(b){e.preventDefault();press(b.t,true)}});
document.addEventListener('keyup',e=>{const n=+e.key;let b=null;if(n>=1&&n<=L.ins.length)b=L.ins[n-1];else if((e.key===' '||e.key==='Enter')&&e.target.dataset&&e.target.dataset.in)b=btn(e.target.dataset.in);if(b&&b.k==='push')press(b.t,false)});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.cph){compPick(t);return}if(t.dataset.mm){L.mem[t.dataset.mm]=t.value;return}if(t.dataset.cyc){L.cyc=+t.value;cacc=0;$('#step').title='Pausa la CPU y ejecuta un solo ciclo ('+(L.cyc||100)+' ms)';toast(+t.value?'Tiempo de ciclo de OB1: '+t.value+' ms':'Tiempo de ciclo normal: unos milisegundos');return}if(t.dataset.chk){L.mem[t.dataset.chk]=t.checked;return}if(t.dataset.pid){const v=+t.value;if(!isFinite(v)||v<0)return toast('Valor no válido');put(t.dataset.pid,v);L.mem.pidEdit=(L.mem.pidEdit||0)+1;toast(t.dataset.pid.split('.').pop()+' = '+String(v).replace('.',',')+' cargado en el DB de instancia');return}if(t.dataset.ret){const[d,v]=t.dataset.ret.split('|');const x=L.dbs.find(z=>z.n===d).vars.find(z=>z.n===v);x.ret=t.checked;L.mem.retChg=1;toast(`${v}: ${t.checked?'remanente':'no remanente'}. Se aplica al próximo arranque de la CPU`);return}if(L.change)L.change(t)});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.ana==null)return;const a=L.ana[+t.dataset.ana];let v=+t.value;if(isNaN(v))return;v=Math.max(a.min||0,Math.min(a.max??27648,v));a.v=v;document.querySelectorAll(`[data-ana="${t.dataset.ana}"]`).forEach(x=>{if(x!==t)x.value=v});L.mem.ana=1});
document.addEventListener('click',e=>{
  const tc=e.target.closest('[data-trc]');if(tc&&L.trcClick){L.trcClick(e,tc);paint();return}
  const cl=e.target.closest('[data-call]');if(cl){openView(+cl.dataset.call);L.mem.view=1;return}
  const t=e.target.closest('button,input');if(!t)return;
  if(t.dataset.back){openView(null);return}
  if(t.id==='run'){run=!run}
  else if(t.id==='step'){run=false;scan(L.cyc||100);L.mem.step=1;checkMs()}
  else if(t.id==='rst'){if(!L.useAlt&&!L.fAct&&!L.useComp)L.beforeRestart?.();cpuRestart();L.mem.rst=(L.mem.rst||0)+1;run=true;toast('CPU reiniciada: STOP → RUN. Lo no remanente vuelve a su valor de arranque')}
  else if(t.id==='alt'&&!L.fAct&&!L.useComp){L.useAlt=t.checked;render()}
  else if(t.dataset.ov){obsView=t.dataset.ov;$('.ovp').dataset.ov=obsView;document.querySelectorAll('[data-ov]').forEach(x=>x.tagName==='BUTTON'&&x.classList.toggle('cur',x.dataset.ov===obsView))}
  else if(t.dataset.shv){const f=t.closest('figure'),k=+t.dataset.shv;f.querySelectorAll('.shv').forEach((b,i)=>b.hidden=i!==k);f.querySelectorAll('[data-shv]').forEach((b,i)=>b.classList.toggle('cur',i===k))}
  else if(t.dataset.zoom){let d=$('#zoom');if(!d){d=document.createElement('dialog');d.id='zoom';d.className='zoom';d.innerHTML='<form method="dialog"><button>Cerrar ✕</button></form><img alt="">';d.addEventListener('click',e=>{if(e.target===d||e.target.tagName==='IMG')d.close()});document.body.append(d)}d.querySelector('img').src=t.dataset.zoom;d.showModal()}
  else if(t.id==='mn'){insMin=!insMin;try{localStorage.setItem(KEY+'-min',insMin?'1':'0')}catch(e){}const p=$('.ins');p.classList.toggle('min',insMin);t.textContent=insMin?'Mostrar panel':'Minimizar panel';t.setAttribute('aria-expanded',String(!insMin));if(!insMin){p.querySelector('.panes').dataset.tab=tab;drawTrace()}}
  else if(t.dataset.tab){if(insMin)$('#mn').click();tab=t.dataset.tab;try{localStorage.setItem(KEY+'-tab',tab)}catch(e){}$('.panes').dataset.tab=tab;document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('cur',x.dataset.tab===tab));drawTrace()}
  else if(t.dataset.sel){const[i,j]=t.dataset.sel.split('|').map(Number);L.ins[i].p=j}
  else if(t.dataset.flip){const b=btn(t.dataset.flip);b.wire=b.wire==='NC'?'NO':'NC';L.mem.flip=1}
  else if(t.dataset.cut){const b=btn(t.dataset.cut);b.cutOn=!b.cutOn}
  else if(t.id==='stop'){if(!L.useAlt&&!L.fAct&&!L.useComp)L.beforeStop?.();CPUSTOP='Selector de la CPU en STOP';L.mem.stop=1;toast('CPU en STOP: no ejecuta el programa y las salidas pasan a 0')}
  else if(t.dataset.fprov!=null){
    L.useComp=false;L.useAlt=false;L.fAct=true;
    Object.assign(L.mem,{fOk:0,fFix:0,fSeen:0,fPick:null,cRes:null});
    L.falla.on?.();render();
    toast('Falla provocada. Prueba la máquina y busca la causa.');
  }
  else if(t.dataset.fo!=null){const F=L.falla,j=+t.dataset.fo;if(!L.mem.fSeen){toast(F.antes||'Primero prueba la máquina con la falla puesta');return}L.mem.fPick=j;if(j===F.ok){L.mem.fOk=1;toast('Causa identificada. Ahora repara la falla para completar la misión.')}fallaRef()}
  else if(t.dataset.ffix!=null&&L.fAct&&L.mem.fSeen&&L.mem.fPick===L.falla.ok){
    L.fAct=false;L.mem.fFix=1;L.mem.fPick=null;render();checkMs();
    toast('Falla reparada. El programa de la lección vuelve a estar activo.');
  }
  else if(t.dataset.lock){const b=btn(t.dataset.lock);b.lock=!b.lock;b.on=b.lock}
  else if(t.dataset.o!=null){const q=t.closest('.q'),i=+q.dataset.q,j=+t.dataset.o,Q=L.q[i];q.querySelectorAll('button').forEach(x=>x.classList.remove('yes','no'));t.classList.add(j===Q[2]?'yes':'no');q.querySelector('.ex').hidden=false;q.querySelector('.ex').innerHTML=(j===Q[2]?'Correcto. ':'No exactamente. ')+Q[3];qDone(L)[i]=j===Q[2];save({id:L.id,i,ok:j===Q[2]});checkDone()}
  else if(t.dataset.cpon!=null){if(L.fAct&&+t.dataset.cpon){toast('Primero encuentra y repara la falla de prueba');return}L.ins.forEach(b=>{b.on=b.lock=b.hit=b.ph=false});L.useComp=!!+t.dataset.cpon;L.useAlt=false;L.mem.cRes=null;const y=scrollY;render();scrollTo(0,y);toast(L.useComp?'Programa con huecos cargado en la CPU: complétalo y pruébalo':'Programa de la lección cargado en la CPU')}
  else if(t.dataset.cpt!=null){compTest()}
  else if(L.click&&L.click(t)){}
  paint();
});
addEventListener('hashchange',()=>load(location.hash.slice(1)));
const trRO=new ResizeObserver(()=>drawTrace());
let last=performance.now(),lt=0;
function loop(now){const dt=Math.min(100,now-last);last=now;if(run&&L){if(L.cyc){cacc+=dt;let k=0;while(cacc>=L.cyc&&k<60){scan(L.cyc);cacc-=L.cyc;k++}if(k>=60)cacc=0}else scan(dt);checkMs()}else if(L)checkMs();if(L){paint();if(now-lt>90){drawTrace();if(L.draw)L.draw();lt=now}}requestAnimationFrame(loop)}
/* ---------- completar el segmento ---------- */
// cada hueco se completa con un elemento y un operando; la comprobación prueba la máquina, no compara con una respuesta fija
const EL={NO:'Contacto NA ┤ ├',NC:'Contacto NC ┤/├',P:'Flanco P ┤P├','=':'Bobina ( )',S:'Activar (S)',R:'Desactivar (R)',TON:'TON · retardo a la conexión',TOF:'TOF · retardo a la desconexión',TP:'TP · impulso',CTU:'CTU · cuenta hacia arriba',CTD:'CTD · cuenta hacia abajo','==':'==  igual','<>':'<>  distinto','>':'>  mayor','<':'<  menor','>=':'>=  mayor o igual','<=':'<=  menor o igual'};
// En las prácticas guiadas el último objetivo es el diagnóstico. La puesta en marcha
// añade la firma después de este. El error típico, cuando existe, precede al diagnóstico.
LS.forEach(l=>{
  let i=l.ms.length-1;

  if(l.falla)l.ms[i--][2]='fault';
  if(l.alt)l.ms[i][2]='error';
  if(l.comp)l.ms.push(['<b>Completa el segmento:</b> '+(l.comp.m||'programa tú lo que pide la consigna y compruébalo'),h=>!!h.m.cOk,'editor']);
});
const holeEls=h=>h.el||(h.coil?['=','S','R']:h.box==='tmr'?['TON','TOF','TP']:h.box==='cnt'?['CTU','CTD']:h.cmp?['==','<>','>','<','>=','<=']:['NO','NC']);
function holeOps(h){if(h.ops)return h.ops;const sy=Object.keys(L.comp.sym||L.sym0||L.sym);return h.coil?sy.filter(t=>/^[QM]\d+\.\d$/.test(t)):sy.filter(t=>/^[IQM]\d+\.\d$/.test(t))}
function opName(h,t){if(h.box==='tmr')return fmtT(+t);if(h.box==='cnt'||h.cmp)return String(t);const sy=L.comp.sym||L.sym0||L.sym;if(isAbs(t))return(sy[t]?'"'+sy[t][0]+'"  ':'')+'%'+t;return opLab(t)}
function compHoles(){const a=[];const w=(n,sg)=>{if(Array.isArray(n))n.forEach(x=>w(x,sg));else if(n.k==='par')n.b.forEach(x=>w(x,sg));else if(n.k==='gap')a.push({...n,seg:sg})};L.comp.rungs.forEach((r,i)=>{w(r.l,i+1);r.o.forEach(c=>w(c,i+1))});return a}
const holeNo=id=>L.comp?compHoles().findIndex(h=>h.id===id)+1:0;
function holeMk(h){const c=(L.mem.cp||{})[h.id];if(!c||!c.e||c.o==null||c.o==='')return h;const e=c.e,o=c.o;
  if(e==='NO')return NO(o);if(e==='NC')return NC(o);if(e==='P')return P(o,h.m);if(e==='=')return C(o);if(e==='S')return S(o);if(e==='R')return R(o);
  if(h.box==='tmr')return BOX(e,h.inst,{pt:+o});if(h.box==='cnt')return BOX(e,h.inst,{pv:+o,...(e==='CTD'?{ld:h.r}:{r:h.r})});
  if(h.cmp)return CMP(e,h.a,isNaN(+o)?o:+o,h.ty||'Int');return h}
function compRungs(){const w=a=>a.map(n=>n.k==='gap'?holeMk(n):n.k==='par'?{...n,b:n.b.map(w)}:{...n});return L.comp.rungs.map(r=>({...r,l:w(r.l),o:r.o.map(c=>c.k==='gap'?holeMk(c):{...c})}))}
function dGap(n,x,y){const w=n.coil?CW:n._s.w,cx=x+w/2,no=holeNo(n.id),tag=`<text class="gapn" x="${cx}" y="${y-38}" text-anchor="middle">Hueco ${no}</text>`;
  if(n.box||n.cmp){const bw=n.box?126:52,bh=n.box?96:36,b0=cx-bw/2,t0=n.box?y-30:y-17;return wire(x,y,b0,y,()=>n._i)+wire(b0+bw,y,x+w,y,()=>false)+`<rect class="gapr" x="${b0}" y="${t0}" width="${bw}" height="${bh}" rx="3"/><text class="gapt" x="${cx}" y="${t0+bh/2+5}" text-anchor="middle">???</text>`+(n.box?`<text class="gapn" x="${cx}" y="${y-38}" text-anchor="middle">Hueco ${no}</text>`:`<text class="gapn" x="${cx}" y="${y-24}" text-anchor="middle">Hueco ${no}</text>`)}
  if(n.coil){const a=cx-16,b=cx+16;return wire(x,y,a,y,()=>n._i)+`<path class="gapr" d="M${a+7} ${y-15}Q${a-4} ${y} ${a+7} ${y+15}M${b-7} ${y-15}Q${b+4} ${y} ${b-7} ${y+15}"/><text class="gapt" x="${cx}" y="${y+5}" text-anchor="middle">?</text><text class="ad" x="${cx}" y="${y-24}" text-anchor="middle">&lt;??.?&gt;</text>`+tag}
  const a=cx-12,b=cx+12;return wire(x,y,a,y,()=>n._i)+wire(b,y,x+w,y,()=>false)+`<rect class="gapr" x="${a}" y="${y-15}" width="24" height="30" rx="2"/><text class="gapt" x="${cx}" y="${y+5}" text-anchor="middle">?</text><text class="ad" x="${cx}" y="${y-24}" text-anchor="middle">&lt;??.?&gt;</text>`+tag}
function compHTML(){const Cm=L.comp,m=L.mem;
  let o=`<h3>Completa el segmento</h3><p class="fl0">${Cm.n}</p>`;
  if(!(L.useComp&&!L.fAct))return o+(m.cOk?'<p class="flok">✓ Resuelto. Si quieres, prueba otra solución: también vale si la máquina hace lo que pide la consigna.</p>':'')+'<button type="button" class="flbtn" data-cpon="1">Programar yo</button>';
  o+='<div class="cph">'+compHoles().map((h,i)=>{const c=(m.cp||{})[h.id]||{};return`<div class="cpr"><b>Hueco ${i+1} <small>segmento ${h.seg}</small></b><select data-cph="${h.id}" data-f="e" aria-label="Hueco ${i+1}: elemento"><option value="">Elemento…</option>${holeEls(h).map(e=>`<option value="${e}"${c.e===e?' selected':''}>${esc(EL[e]||e)}</option>`).join('')}</select><select data-cph="${h.id}" data-f="o" aria-label="Hueco ${i+1}: ${h.box==='tmr'?'tiempo PT':h.box==='cnt'?'valor PV':h.cmp?'valor con el que compara':'operando'}"><option value="">${h.box==='tmr'?'Tiempo PT…':h.box==='cnt'?'Valor PV…':h.cmp?'Comparar con…':'Operando…'}</option>${holeOps(h).map(t=>`<option value="${esc(t)}"${String(c.o)===String(t)?' selected':''}>${esc(opName(h,t))}</option>`).join('')}</select></div>`}).join('')+'</div>';
  return o+`<p class="cpi">Arriba está tu programa, ya cargado en la CPU: pruébalo con las entradas mientras lo completas.${Cm.pista?' '+Cm.pista:''}</p><div class="cpbt"><button type="button" class="flbtn" data-cpt="1">Comprobar</button><button type="button" class="cpoff" data-cpon="0">Volver al programa de la lección</button></div>${m.cRes?`<p role="status" class="fl2 ${m.cRes.ok?'ok':'bad'}">${m.cRes.t}</p>`:''}`}
function compRef(){const e=$('#cpb');if(!e)return;e.innerHTML=compHTML();bind();paint()}
function compPick(t){const m=L.mem;m.cOk=0;m.cp=m.cp||{};const c=m.cp[t.dataset.cph]||(m.cp[t.dataset.cph]={});c[t.dataset.f]=t.value;m.cRes=null;const y=scrollY,f=t.dataset.cph+'|'+t.dataset.f;render();scrollTo(0,y);const n=document.querySelector(`[data-cph="${f.split('|')[0]}"][data-f="${f.split('|')[1]}"]`);if(n)n.focus({preventScroll:true})}
// pruebas: [entradas físicas (1 = presionado / encendido, 'cut' = cable cortado), duración en ms, esperado, qué tiene que pasar]
// esperado: 0/1 para Bool, número para Int; '~f' = parpadea a f Hz; 'x0'/'x1' = se mantiene así durante todo el paso
function compTest(){const Cm=L.comp,m=L.mem,hs=compHoles();
  const miss=hs.findIndex(h=>{const c=(m.cp||{})[h.id];return!c||!c.e||c.o==null||c.o===''});
  if(miss>=0){m.cRes={ok:0,t:'Falta completar el hueco '+(miss+1)+': elige el elemento y el operando.'};return compRef()}
  const msg=Cm.validate?.(m.cp);
  if(msg){m.cRes={ok:0,t:esc(msg)};return compRef()}
  // El comprobador usa una CPU de prueba. No debe cambiar el intento del alumno
  // ni heredar fallas, tiempos o marcas de pruebas anteriores.
  const keep=L.ins.map(b=>({...b})),state={tg,since,bx,cyc,simT,first,samples,run,cacc,CPUSTOP};
  L.mem={cp:m.cp};tg={};since={};bx={};samples=[];simT=0;cyc=0;first=true;cacc=0;
  let fail=null;
  try{cpuRestart();L.ins.forEach(b=>{b.on=false;b.lock=false;b.cutOn=false;b.hit=false;b.ph=false;if(b.wire0)b.wire=b.wire0;if(b.k==='sel')b.p=b.p0});
    for(let i=0;i<Cm.t.length&&!fail;i++){const[set,ms,exp,msg]=Cm.t[i];
      for(const k in set){const b=btn(k);if(b){b.cutOn=set[k]==='cut';b.on=set[k]==='cut'?false:!!set[k]}else{const sb=L.ins.find(x=>x.k==='sel'&&x.ts.includes(k));if(sb&&set[k])sb.p=sb.ts.indexOf(k)}}
      const tog={},pv={},hold={};for(const k in exp){pv[k]=get(k);tog[k]=0}
      const n=Math.max(1,Math.round(ms/10));for(let j=0;j<n;j++){scan(10);for(const k in exp){const v=get(k);if(v!==pv[k])tog[k]++;pv[k]=v;if(exp[k]==='x0'&&v)hold[k]=1;if(exp[k]==='x1'&&!v)hold[k]=1}}
      for(const k in exp){const e=exp[k],v=get(k);let ok;
        if(typeof e==='string'&&e[0]==='~'){const want=2*(+e.slice(1))*ms/1000;ok=Math.abs(tog[k]-want)<=1.5}
        else if(e==='x0'||e==='x1')ok=!hold[k];else ok=typ(k)==='Bool'?(!!v===!!e):v===e;
        if(!ok){fail={i,msg,k,v,e};break}}}
  }catch(err){fail={i:-1,msg:'el programa no se pudo ejecutar'}}
  L.mem=m;
  L.ins.forEach((b,i)=>{for(const k of Object.keys(b))if(!(k in keep[i]))delete b[k];Object.assign(b,keep[i])});
  ({tg,since,bx,cyc,simT,first,samples,run,cacc,CPUSTOP}=state);
  if(fail){const sy=L.comp.sym||L.sym,lb=t=>isAbs(t)&&sy[t]?'"'+sy[t][0]+'"':opLab(t),e=fail.e;
    const det=!fail.k?'':typeof e==='string'&&e[0]==='~'?lb(fail.k)+' tendría que parpadear a '+e.slice(1).replace('.',',')+' Hz.':e==='x0'?lb(fail.k)+' no tendría que activarse nunca en ese paso.':e==='x1'?lb(fail.k)+' tendría que mantenerse activado todo ese paso.':'Esperaba '+lb(fail.k)+' = '+fmtV(typ(fail.k),typ(fail.k)==='Bool'?(e?1:0):e)+' y quedó en '+fmtV(typ(fail.k),fail.v)+'.';
    const nC=Cm.t.filter(x=>Object.keys(x[2]).length).length,nI=Cm.t.slice(0,fail.i+1).filter(x=>Object.keys(x[2]).length).length;m.cRes={ok:0,t:fail.i<0?`<b>No se pudo probar:</b> ${fail.msg}.`:`<b>No pasa la prueba ${nI} de ${nC}:</b> ${fail.msg}. ${det} Prueba ese caso a mano en el simulador y revisa los huecos.`}}
  else{m.cOk=1;m.cRes={ok:1,t:'<b>✓ Pasa las '+Cm.t.filter(x=>Object.keys(x[2]).length).length+' pruebas.</b> '+(Cm.ok||'Tu programa cumple la consigna.')}}
  compRef();checkMs()}
restoreProgress();
load(location.hash.slice(1)||prog.last||LS[0].id);
requestAnimationFrame(loop);

// Modo claro / oscuro: sigue al sistema hasta que el alumno elige; la elección queda guardada en este navegador
function thmNow(){return document.documentElement.dataset.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}
function thmLabel(){const d=thmNow()==='dark';document.querySelectorAll('[data-thm]').forEach(x=>{x.textContent=d?'☀ Modo claro':'☾ Modo oscuro';x.title=d?'Pasar a modo claro':'Pasar a modo oscuro'})}
document.addEventListener('click',e=>{if(!e.target.closest('[data-thm]'))return;const t=thmNow()==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.setItem('boj-tema-muestra-n1',t)}catch(x){}thmLabel()});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',thmLabel);
thmLabel();
}
