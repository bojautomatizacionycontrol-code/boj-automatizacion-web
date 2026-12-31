try{var t=localStorage.getItem("boj-tema");if(t)document.documentElement.dataset.theme=t}catch(e){}
;

// El simulador reconstruye los diagramas al cambiar de práctica. Las medidas
// dinámicas se aplican mediante CSSOM para respetar style-src-attr 'none'.
function tamanoSimulador(root) {
  for (const el of root.querySelectorAll('[data-medida]')) {
    for(const rule of el.dataset.medida.split(';')){
      const colon=rule.indexOf(':');
      if(colon<1)continue;
      const property=rule.slice(0,colon).trim(), value=rule.slice(colon+1).trim();
      if(['--lc','width','height','min-width','max-width','padding-left','margin','margin-top','stroke','fill','color','font-weight','text-align'].includes(property)
        && /^(?:[0-9.]+(?:%|px)?(?: [0-9.]+px)?|auto|right|var\(--[a-z]+\)|#[0-9a-f]{3,8})$/i.test(value))
        el.style.setProperty(property,value);
    }
    el.removeAttribute('data-medida');
  }
}


{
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
const lamp=(t,n,c)=>({t,n,k:'lamp',c}), motor=(t,n,o={})=>({t,n,k:'motor',...o});
// variable de DB: nombre, tipo, valor de arranque, remanente, comentario
const dv=(n,t,v0=0,ret=false,c='')=>({n,t,v0,ret,c});
const LC={g:'#3cff6a',r:'#ff4a3a',a:'#ffb21f',w:'#f4f4ea',b:'#4aa3ff'};
const CALL=(b,o)=>({k:'call',b,p:{},...o});

const sens=(t,n)=>({t,n,k:'sens'});

// valor físico de una entrada (el forzado cambia la imagen de proceso, no el LED del borne)
let PHYS={};const phys=t=>t in PHYS?PHYS[t]:get(t);

/* ---------- banco de diagnóstico: CPU S7-1200 o S7-1500, LED, display, vista online de TIA, planta y parte de guardia ----------
   Una lección de diagnóstico define L.dg:
   { fams:['1200','1500'],          CPU que se pueden elegir en el banco
     field:{...},                    estado inicial de la planta (ver PLANTA más abajo)
     tabs:['planta','tia','prog','parte'], tab:'planta',
     acts:[{id,l,c,cost,ok,fn}],     acciones en la planta: c = grupo, cost 0 = buscar evidencia, 1 = intervención justificada, 2 = intervención a ciegas
     parte:[{k,l,ops,ok}],           campos del parte de guardia (ok = índice correcto)
     pre:fn }                        se ejecuta al iniciar el escenario (fallas cargadas)
   Los textos de LED y del búfer siguen los manuales de S7-1200 y S7-1500. Los marcados «verificar» se confirman con la CPU 1200 real. */
let DGFAM=(()=>{try{return localStorage.getItem('boj-diag-fam')||'1200'}catch(e){return'1200'}})();
const HW={
 '1200':{cpu:'CPU 1212C DC/DC/RLY',fw:'V4.2',ip:'192.168.0.1',sw:false,
   mods:[{s:1,n:'CPU 1212C DC/DC/RLY',k:'cpu',d:'DI 8 · DQ 6 a relé · AI 2 integradas en la CPU'}]},
 '1500':{cpu:'CPU 1511-1 PN',fw:'V3.1',ip:'192.168.0.1',sw:true,
   mods:[{s:1,n:'CPU 1511-1 PN',k:'cpu',d:'CPU con display'},{s:2,n:'DI 16x24VDC HF',k:'di',d:'Entradas digitales %I0.0 a %I1.7'},{s:3,n:'DQ 16x24VDC/0.5A HF',k:'dq',d:'Salidas digitales %Q0.0 a %Q1.7'}]}};
const hw=()=>{const h=HW[L.D.fam],x=L.dg&&L.dg.mods&&L.dg.mods[L.D.fam];return x?{...h,mods:[...h.mods,...x]}:h};
// en la 1200 las E/S de esta lección están en la propia CPU (slot 1); en la 1500, en los módulos de los slots 2 y 3
const slotOf=io=>L.D.fam==='1200'?1:io==='I'?2:3;
const T0=Date.UTC(2026,11,14,8,0,0);
const dgClock=t=>{const d=new Date(T0+t),p=(n,k=2)=>String(n).padStart(k,'0');return`${p(d.getUTCDate())}/${p(d.getUTCMonth()+1)}/${d.getUTCFullYear()} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())}.${p(d.getUTCMilliseconds(),3)}`};

/* ---- estado del escenario ---- */
function dgInit(){const g=L.dg;if(L.keepD&&L.D)return;
  // Un mando fijado en el intento anterior no puede arrancar el siguiente escenario.
  PHYS={};for(const b of L.ins){b.on=b.lock=b.ph=b.hit=false}
  CPUSTOP=null;if(!g.fams.includes(DGFAM))DGFAM=g.fams[0];
  L.D={fam:DGFAM,online:false,tab:(L.D&&L.D.tab)||g.tab||'planta',card:true,stop:null,tRun:-5000,buf:[],seq:0,ev:{},act:[],sel:1,bsel:null,maintF:false,
    field:JSON.parse(JSON.stringify(g.field||{})),pos:0,costs:[0,0,0],parte:{},parteOk:false,parteMal:0,log:[],swRun:true,
    proj:g.proj||'same',tv:g.proj==='none'?'acc':'diag',pcIf:null,found:null,asel:null,extraIp:false,ask:null,flashT:-1,cmpSel:null,off:false,force:{},xsel:null,xv:'xref',fa:null,fv:'0',web:{net:null,open:false,cert:false,login:false,page:'start',watch:[],msel:null}};
  // historial previo: la CPU arrancó a la mañana sin problemas
  dgPwrOn(-3600000);dgRunAt(-3597900,false);
  if(g.pre)g.pre(L.D)}
/* textos del búfer tomados de una CPU 1212C real (firmware V4.2) */
function dgPwrOff(t,from){dgBuf({k:'mode',en:'Shut down - CPU changes from '+(from||'RUN')+' to OFF mode',es:'Se cortó la alimentación: la CPU se apaga',t})}
function dgPwrOn(t,es){const tb=t??simT;dgBuf({k:'mode',en:'Boot up - CPU changes from OFF to STOP (initialization) mode',es:es||'Volvió la alimentación: la CPU se inicializa',t:tb});
  dgBuf({k:'mode',en:'Follow-on operating mode change - CPU changes from STOP (initialization) to STOP mode',es:'La CPU termina de inicializarse y queda en STOP',t:tb+(t==null?0:2000)})}
function dgRunAt(t,tia,how){dgBuf({k:'mode',en:(tia?'Communication initiated request: WARM RESTART':'Follow-on operating mode change')+' - CPU changes from STOP to STARTUP mode',es:'La CPU pasa de STOP a ARRANQUE'+(how?' ('+how+')':''),t});
  dgBuf({k:'mode',en:'Follow-on operating mode change - CPU changes from STARTUP to RUN mode',es:'La CPU pasa de ARRANQUE a RUN',t:(t??simT)+100})}
function dgStopAt(t,es){dgBuf({k:'mode',en:'Communication initiated request: STOP - CPU changes from RUN to STOP mode',es,t});
  dgBuf({k:'info',en:'New startup information - Current CPU operating mode: STOP',es:'Información de arranque: la CPU queda en STOP',t:(t??simT)+100})}
function dgBuf(e){const D=L.D;D.buf.push({n:++D.seq,...e,t:e.t??simT});if(D.buf.length>50)D.buf.shift();D.bsig=null}
// eventos de diagnóstico: entrante / saliente. lv: 'err' (ERROR intermitente) o 'maint' (MAINT encendido); s: slot del módulo afectado
function dgEv(key,on,info={}){const D=L.D,a=D.ev[key];
  if(on&&!a){D.ev[key]={...info,tIn:simT};dgBuf({k:'in',en:info.en,es:info.es,det:info.det,s:info.s,ob:info.ob})}
  else if(!on&&a){delete D.ev[key];dgBuf({k:'out',en:a.en,es:a.es,det:a.det,s:a.s,ob:a.ob})}}
const dgErrOn=()=>Object.values(L.D.ev).some(e=>e.lv!=='maint');
const dgMaintOn=()=>Object.values(L.D.ev).some(e=>e.lv==='maint');
const dgSlotSt=s=>{const ev=Object.values(L.D.ev).filter(e=>e.s===s);if(s===1&&dgStopped())return'stop';return ev.some(e=>e.lv!=='maint')?'err':ev.length?'maint':'ok'};
const dgStopped=()=>!!L.D.stop;
function dgStop(why,en,es){const D=L.D;if(D.stop)return;D.stop=why;CPUSTOP=es;const t='La CPU pasa de RUN a STOP'+(es?': '+es:'');if(['tia','dl','bk','rs'].includes(why))return dgStopAt(undefined,t);dgBuf({k:'mode',en:(en?en+' - ':'')+'CPU changes from RUN to STOP mode',es:t})}
function dgRun(how){const D=L.D;
  const blocked=L.dg.runBlock?.(D,how);
  if(blocked){toast(blocked);return false}
  if(D.off||D.pw===false)return toast('La CPU no tiene alimentación.'),false;
  if(!D.stop)return true;
  if(!D.card)return toast('La CPU no puede pasar a RUN sin la tarjeta de memoria'),false;
  if(D.fam==='1500'&&!D.swRun)return toast('El selector de la CPU está en STOP: la CPU no arranca'),false;
  D.stop=null;D.maintF=false;dgEv('cardin',false);cpuRestart();CPUSTOP=null;D.tRun=simT;
  dgRunAt(undefined,/TIA|cargar|copia|restaurar/.test(how),how);return true}

/* ---- LED (verificar contra la CPU real) ----
   RUN/STOP: verde = RUN · amarillo = STOP · verde/amarillo intermitente = arranque
   ERROR: rojo intermitente = hay un evento de diagnóstico (módulo, red, tarjeta) · apagado = sin errores
   MAINT: amarillo = mantenimiento requerido (por ejemplo, un forzado activo) · intermitente = la 1200 pide evaluar la tarjeta insertada */
function dgLeds(){const D=L.D,st=D.stop,su=!st&&simT-D.tRun<1200;
  if(D.off)return{run:'',err:'',maint:'',link:''};
  if(simT<D.flashT)return{run:'gyf',err:'rf',maint:'af',link:'g'};
  return{run:st?'y':su?'gyf':'g',err:dgErrOn()?'rf':'',maint:D.maintF?'af':dgMaintOn()?'a':'',link:D.field.cable===false?'':'g'}}
function dgDisp(){const D=L.D;if(D.off)return['','',''];const e=Object.values(D.ev).find(x=>x.lv!=='maint');
  return[hw().cpu,D.stop?'STOP':'RUN',D.stop?(D.stopTxt||CPUSTOP||'CPU en STOP'):e?'Error: '+e.es:dgMaintOn()?'Mantenimiento: '+Object.values(D.ev).find(x=>x.lv==='maint').es:'Sin errores']}

/* ---- frente de la CPU en el banco ---- */
function dgFront(){const D=L.D,h=hw(),io=(p,n)=>Array.from({length:n},(_,i)=>`<span class="led"><i data-k="${K(()=>!!phys(p+(i<8?'0.'+i:'1.'+(i-8))))}"></i>${i<8?'.'+i:'1.'+(i-8)}</span>`).join('');
  const fam=L.dg.fams.length>1?`<div class="dgfam" role="group" aria-label="CPU del banco">${L.dg.fams.map(f=>`<button data-dgfam="${f}" class="${D.fam===f?'cur':''}">S7-${f}</button>`).join('')}</div>`:'';
  const led=(k,l)=>`<span class="dled"><i data-led="${k}"></i>${l}</span>`;
  const card=`<button class="mini" data-dgc="card" data-v="${V(()=>D.card?'Retirar la tarjeta':'Insertar la tarjeta')}"></button>`;
  const pwr=`<button class="mini" data-dgc="pwr">Apagar y encender</button>`;
  const aiBox=m=>`<div class="dgm"><small>Slot ${m.s} · ${m.n}</small>${D.fam==='1200'?`<span class="dled"><i data-led="m${m.s}d"></i>DIAG</span>`:`<span class="dled"><i data-led="m${m.s}r"></i>RUN</span><span class="dled"><i data-led="m${m.s}e"></i>ERROR</span><div class="leds"><span>CH</span>${Array.from({length:m.ch||8},(_,i)=>`<span class="dled dchl"><i data-led="m${m.s}c${i}"></i>${i}</span>`).join('')}</div>`}</div>`;
  const ext=h.mods.filter(m=>m.k==='ai');
  if(D.fam==='1200')return`${fam}<div class="cpu dgc c12"><div class="hd"><b>${h.cpu}</b><small>${h.fw} · ${h.ip}</small></div>
   <div class="dgf"><div class="dgl">${led('run','RUN/STOP')}${led('err','ERROR')}${led('maint','MAINT')}</div><div class="dgio"><div class="leds"><span>DI a</span>${io('I',8)}</div><div class="leds"><span>DQ a</span>${io('Q',6)}</div></div></div>
   ${ext.length?`<div class="dgmods">${ext.map(aiBox).join('')}</div>`:''}<div class="dgp"><span class="dled"><i data-led="link"></i>LINK X1</span><span class="dgcd" data-k="${K(()=>D.card)}" data-c="on">Tarjeta de memoria</span>${card}${pwr}</div>${L.dg.extFront?L.dg.extFront():''}</div>`;
  return`${fam}<div class="cpu dgc c15"><div class="hd"><b>${h.cpu}</b><small>${h.fw} · ${h.ip}</small></div>
   <div class="dgf"><div class="dgl">${led('run','RUN/STOP')}${led('err','ERROR')}${led('maint','MAINT')}</div><div class="dgd" aria-live="polite"><b data-v="${V(()=>dgDisp()[0])}"></b><span data-v="${V(()=>'Modo: '+dgDisp()[1])}"></span><em data-v="${V(()=>dgDisp()[2])}"></em></div></div>
   <div class="dgp"><span class="dled"><i data-led="link"></i>X1 P1</span><span class="dgsw">Selector <button class="mini" data-dgc="sw" data-v="${V(()=>D.swRun?'RUN':'STOP')}"></button></span><span class="dgcd" data-k="${K(()=>D.card)}" data-c="on">Tarjeta</span>${card}${pwr}</div>
   <div class="dgmods">${h.mods.filter(m=>m.k!=='cpu').map(m=>m.k==='ai'?aiBox(m):`<div class="dgm"><small>Slot ${m.s} · ${m.n}</small><span class="dled"><i data-led="m${m.s}r"></i>RUN</span><span class="dled"><i data-led="m${m.s}e"></i>ERROR</span><div class="leds"><span>${m.k==='di'?'IN':'OUT'}</span>${io(m.k==='di'?'I':'Q',8)}</div></div>`).join('')}</div>${L.dg.extFront?L.dg.extFront():''}</div>`}

/* ---- panel izquierdo: planta · TIA online · programa · parte de guardia ---- */
const DGT={planta:'Planta',tia:'TIA Portal online',prog:'Programa',parte:'Parte de guardia',web:'Teléfono: servidor web'};
function dgPane(){const D=L.D,tabs=L.dg.tabs||['planta','tia','prog','parte'];if(!tabs.includes(D.tab))D.tab=tabs[0];
  return`<div class="dgt" role="tablist">${tabs.map(t=>`<button data-dgt="${t}" role="tab" class="${D.tab===t?'cur':''}">${DGT[t]}</button>`).join('')}</div>
  <div class="dgv" data-dgv="planta"${D.tab==='planta'?'':' hidden'}>${plantaHTML()}</div>
  <div class="dgv" data-dgv="tia"${D.tab==='tia'?'':' hidden'}>${tiaHTML()}</div>
  <div class="dgv" data-dgv="prog"${D.tab==='prog'?'':' hidden'}><p class="hint dgh">Así ves el programa en TIA Portal con <b>Monitoring on/off</b> (observación activada): verde, pasa corriente; gris, no pasa. Se lee de izquierda a derecha, como un esquema eléctrico.</p>${segsHTML()}</div>
  ${tabs.includes('web')?`<div class="dgv" data-dgv="web"${D.tab==='web'?'':' hidden'}><div id="dgweb"></div></div>`:''}
  <div class="dgv" data-dgv="parte"${D.tab==='parte'?'':' hidden'}>${parteHTML()}</div>`}

/* ---- planta: cinta transportadora con su tablero ----
   field: q1 guardamotor cerrado · k1 bobina del contactor sana · b1 sensor sano · b1c cable del sensor sano · f2 fusible de 24 V de salidas sano · cable red conectado · trip: el motor se sobrecarga y dispara Q1 */
function plantaHTML(){const F=()=>L.D.field,box=(x,y,w,t1,t2,ok,cls='plok')=>`<g transform="translate(${x},${y})"><rect width="${w}" height="40" rx="4" class="pld"/><text x="${w/2}" y="17" class="pls" text-anchor="middle">${t1}</text><text x="${w/2}" y="32" class="pls" text-anchor="middle">${t2}</text><circle cx="${w-8}" cy="8" r="4" data-k="${K(ok)}" data-c="on" class="${cls}"/></g>`;
  return`<div class="plnt"><div class="plant-diagram" tabindex="0" role="region" aria-label="Diagrama de la planta"><svg viewBox="0 0 640 250" class="plsvg" role="img" aria-label="Planta: tablero, cinta transportadora, motor y sensor">
  <rect x="6" y="8" width="214" height="232" rx="8" class="plb"/><text x="16" y="28" class="plt">Tablero de la cinta</text>
  ${box(16,40,62,'F2','24 V salidas',()=>F().f2!==false)}${box(84,40,62,'Q1','guardamotor',()=>F().q1!==false)}${box(152,40,60,'K1','contactor',()=>dgK1(),'plon')}
  ${box(16,92,96,'Q0','seccionador',()=>F().sec!==false)}
  <g transform="translate(130,92)"><circle cx="14" cy="16" r="11" class="plh" data-k="${K(()=>!!get('Q0.1')&&F().f2!==false&&!F().short)}" data-c="hg"/><text x="14" y="42" class="pls" text-anchor="middle">H1</text><circle cx="56" cy="16" r="11" class="plh" data-k="${K(()=>!!get('Q0.2')&&F().f2!==false)}" data-c="hr"/><text x="56" y="42" class="pls" text-anchor="middle">H2</text></g>
  <text x="16" y="158" class="pls">Verde = cerrado o sano · rojo = abierto</text><text x="16" y="174" class="pls">H1 verde: en marcha · H2 rojo: falla</text>
  <text x="16" y="226" class="pls">La CPU está en el banco, a la derecha</text>
  <g transform="translate(240,150)"><rect x="0" y="0" width="380" height="22" rx="11" class="plc"/>${[20,80,140,200,260,320,360].map(x=>`<circle cx="${x}" cy="11" r="7" class="plr"/>`).join('')}
   <rect y="-26" width="30" height="26" rx="3" class="plp" data-st="${V(()=>'translateX('+Math.round(Math.min(1,L.D.pos)*340)+'px)')}" data-sp="transform"/>
   <g transform="translate(366,-40)"><rect width="16" height="24" rx="3" class="pld"/><circle cx="8" cy="7" r="3.5" data-k="${K(()=>dgB1())}" data-c="on" class="plsl"/><text x="8" y="-6" class="pls" text-anchor="middle">B1</text></g></g>
  <g transform="translate(250,192)"><circle cx="22" cy="22" r="20" class="plm"/><g data-k="${K(()=>dgMotor())}" data-c="mv" class="plrot">${[0,120,240].map(a=>`<path d="M22 22L19 6Q22 4 25 6Z" transform="rotate(${a} 22 22)" class="plf"/>`).join('')}</g><text x="52" y="27" class="pls">M1 · motor de la cinta</text></g>
  <text x="240" y="30" class="pls" data-v="${V(()=>'Pieza: '+(L.D.pos>=1?'al final de la cinta':dgMotor()?'avanzando':'quieta'))}"></text>
  <text x="240" y="50" class="pls" data-v="${V(()=>'LED del sensor B1: '+(dgB1()?'encendido':'apagado'))}"></text>
  </svg></div>
  ${L.dg.acts&&L.dg.acts.length?`<div class="dga"><h4>Acciones en la planta</h4>${[...new Set(L.dg.acts.map(a=>a.c))].map(c=>`<div class="dgag"><small>${esc(c)}</small>${L.dg.acts.filter(a=>a.c===c).map(a=>`<button data-dga="${a.id}">${esc(a.l)}</button>`).join('')}</div>`).join('')}</div>`:''}
  <div class="dglog"><h4>Registro de la guardia <small data-v="${V(()=>dgScore())}"></small> <button class="mini dgrs" data-dgc="reset">Empezar la guardia de nuevo</button></h4><ol id="dglog"></ol></div></div>`}
const dgK1=()=>!L.D.off&&L.D.pw!==false&&!!get('Q0.0')&&L.D.field.f2!==false&&L.D.field.k1!==false&&!L.D.stop;
const dgMotor=()=>dgK1()&&L.D.field.q1!==false&&L.D.field.sec!==false&&!L.D.field.jam&&(!L.dg.motorOk||L.dg.motorOk(L.D));
const dgB1=()=>L.D.pos>=1&&L.D.field.b1!==false;
function dgProc(dt){const D=L.D,F=D.field;
  if(dgK1()&&F.q1!==false&&F.sec!==false&&F.jam){D.jt=(D.jt||0)+dt;if(D.jt>1500){F.q1=false;D.jt=0;dgLog('Q1 se disparó de nuevo: el motor no puede girar, la cinta sigue trabada')}}else D.jt=0;
  if(!dgMotor())D.runOk=0;
  if(dgMotor()){D.runOk=(D.runOk||0)+dt;if(D.runOk>=3000)D.ranOk=1;D.pos=Math.min(1.2,D.pos+dt/4000);if(F.trip&&(D.runT=(D.runT||0)+dt)>2500){F.q1=false;F.trip=false;dgLog('Q1 se disparó: el motor se sobrecargó')}}
  put('I0.2',dgB1()&&F.b1c!==false?1:0);put('I0.4',F.q1!==false?1:0);
  if(L.dg.proc)L.dg.proc(dt);
  PHYS={};for(const[a,v]of Object.entries(D.force))if(a[0]==='I'){PHYS[a]=get(a);put(a,v)}}
function dgPost(){const D=L.D;if(!D||D.stop)return;for(const[a,v]of Object.entries(D.force))if(a[0]==='Q')put(a,v)}
function dgLog(t,cost){const D=L.D;D.log.push({t:simT,txt:t,cost});D.lsig=null}
const dgScore=()=>{const c=L.D.costs;return`· intervenciones justificadas ${c[1]} · a ciegas ${c[2]}`};

/* ---- TIA Portal online ---- */
const ICO={ok:['✓','ok','Sin errores'],err:['🔧','er','Error: hay un evento de diagnóstico'],maint:['🔧','mt','Mantenimiento requerido'],stop:['■','sp','CPU en STOP'],na:['?','na','Sin conexión online']};
/* la PC del técnico: interfaces de red. La CPU de la cinta está en 192.168.0.x */
const PCIF=()=>L.dg.pc||[{n:'Intel(R) Ethernet Connection I219-LM',ip:'192.168.0.241',cab:true},{n:'Intel(R) Wi-Fi 6 AX201',ip:'10.10.4.23',cab:false}];
const sameNet=ip=>ip.split('.').slice(0,3).join('.')==='192.168.0';
const pcOk=()=>{const i=PCIF()[L.D.pcIf??0];return!!i&&i.cab&&(sameNet(i.ip)||L.D.extraIp)};
// equipos de la red de la máquina: el primero es la CPU de la cinta
const NET=()=>{const f=L.D.fam;return((typeof L.dg.net==='function'?L.dg.net(L.D):L.dg.net)||[{n:'plc-cinta',t:hw().cpu,ip:'192.168.0.1',mac:'28-63-36-8A-11-02',me:1},{n:'plc-envasadora',t:f==='1200'?'CPU 1215C DC/DC/DC':'CPU 1513-1 PN',ip:'192.168.0.2',mac:'28-63-36-8A-3C-51'},{n:'hmi-cinta',t:'KTP700 Basic PN',ip:'192.168.0.10',mac:'00-1B-1B-6F-02-9A'}])};
function tiaHTML(){const D=L.D;
  return`<div class="tia"><div class="tiab"><button data-dgc="acc" data-k="${K(()=>D.tv==='acc')}" data-c="cur">Dispositivos accesibles (Accessible devices)</button><button data-dgc="online" data-k="${K(()=>D.online)}" data-c="cur" data-v="${V(()=>D.online?'Desconectar (Go offline)':'Establecer conexión online (Go online)')}"></button>${L.dg.cmp?`<button data-dgc="cmp" data-k="${K(()=>D.tv==='cmp')}" data-c="cur">Comparar online/offline (Compare)</button>`:''}
  <small data-v="${V(()=>D.online?'Online con '+hw().cpu+' · 192.168.0.1':D.proj==='none'?'No hay ningún proyecto abierto en TIA Portal':'Offline: los iconos de diagnóstico aparecen al ir online')}"></small></div><div id="tiaw"></div></div>`}
function tiaBody(){const D=L.D;if(D.tv==='acc')return accHTML();if(D.tv==='cmp')return cmpHTML();
  if(D.proj==='none'&&!D.online)return'<p class="hint">No hay ningún proyecto abierto. Para encontrar la CPU sin el proyecto, usa <b>Dispositivos accesibles</b>.</p>';
  return`<div class="tiag"><div class="tiat">${tiaTree()}</div><div class="tiad"><div class="tiak" role="tablist">${[['buf','Búfer de diagnóstico (Diagnostics buffer)'],['mod','Estado del módulo (Module state)'],['op','Panel de mando (CPU operator panel)'],...(L.dg.tiaK||[]).map(k=>TIAK[k]||[k,L.dg.tiaX[k][0]])].map(([k,l])=>`<button data-dgk="${k}" class="${(D.dk||'buf')===k?'cur':''}">${l}</button>`).join('')}</div>${tiaCont()}</div></div>`}
function accHTML(){const D=L.D,I=PCIF(),N=D.found;
  return`<div class="acc"><h4>Dispositivos accesibles (Accessible devices)</h4>
  <div class="accf"><label>Tipo de interfaz PG/PC<select disabled><option>PN/IE</option></select></label><label>Interfaz PG/PC<select data-dgif><option value="">— elige la interfaz —</option>${I.map((x,i)=>`<option value="${i}"${D.pcIf===i?' selected':''}>${esc(x.n)}</option>`).join('')}</select></label>
  <button data-dgc="search">Iniciar búsqueda (Start search)</button></div>
  ${D.pcIf!=null?`<p class="hint">IP de esta interfaz en la PC: <b>${esc(I[D.pcIf].ip)}</b>${D.extraIp?' y la adicional <b>192.168.0.241</b>':''}</p>`:''}
  ${N==null?'':N.length?`<table class="wt dgb"><tr><th>Dispositivo</th><th>Tipo</th><th>Dirección</th><th>MAC</th></tr>${N.map((d,i)=>`<tr data-dgr="${i}" class="${D.asel===i?'cur':''}"><td>${esc(d.n)}</td><td>${esc(d.t)}</td><td>${esc(d.ip)}</td><td>${esc(d.mac)}</td></tr>`).join('')}</table>
   <div class="remb"><label class="accl"><input type="checkbox" data-dgflash${simT<D.flashT?' checked':''}> Parpadear LED (Flash LED)</label><button data-dgc="accdiag">Mostrar diagnóstico online (Online &amp; diagnostics)</button>${(L.dg.assign?'<button data-dgc="assignName">Asignar nombre de dispositivo (Assign device name)</button>':'')+(L.dg.upload?'<button data-dgc="upload">Cargar dispositivo como estación nueva (Upload device as new station)</button>':'')}</div>`
   :'<p class="dgpr">No se encontró ningún dispositivo. Revisa que la interfaz elegida sea la que está conectada con cable a la red de la máquina.</p>'}
  ${D.ask?`<div class="dgask"><p>La interfaz de la PG/PC no tiene una dirección IP en la subred del dispositivo (192.168.0.x). ¿Asignar a la PC la dirección adicional <b>192.168.0.241</b>?</p><div class="remb"><button data-dgc="ipyes">Sí, asignar</button><button data-dgc="ipno">No</button></div></div>`:''}</div>`}
function cmpHTML(){const D=L.D,C=L.dg.cmp;if(!D.online)return'<p class="hint">La comparación online/offline necesita la conexión online con la CPU.</p>';
  const st=o=>D.proj==='arch'?o[1]:'same',ic=x=>x==='same'?'<span class="tico ok" title="Iguales">●</span>':'<span class="tico df" title="Distintos">◐</span>';
  const sel=C.obj.find(o=>o[0]===D.cmpSel);
  return`<div class="cmp"><h4>Comparación: proyecto offline ↔ CPU online</h4><table class="wt dgb"><tr><th>Estado</th><th>Objeto</th><th>Qué dice</th></tr>${C.obj.map(o=>`<tr data-dgcmp="${esc(o[0])}" class="${D.cmpSel===o[0]?'cur':''}"><td>${ic(st(o))}</td><td>${esc(o[0])}</td><td>${st(o)==='same'?'Iguales en el proyecto y en la CPU':'Distintos: el bloque de la CPU no es el del proyecto'}</td></tr>`).join('')}</table>
  ${sel?(st(sel)==='same'?`<p class="hint">${esc(sel[0])}: no hay diferencias.</p>`:`<div class="cmpd"><div><b>Offline (el proyecto de la PC)</b>${C.diff.off}</div><div><b>Online (lo que ejecuta la CPU)</b>${C.diff.on}</div></div>`):'<p class="hint">Clic en un objeto para ver la diferencia.</p>'}
  ${D.proj==='arch'?`<div class="remb"><button data-dgc="upfrom">Cargar desde el dispositivo (Upload from device)</button><button data-dgc="download">Cargar en el dispositivo (Download to device)</button></div>`:'<p class="hint">El proyecto de la PC y la CPU son iguales.</p>'}</div>`}
function tiaTree(){const D=L.D,h=hw(),ic=s=>{const i=ICO[D.online?s:'na'];return`<span class="tico ${i[1]}" title="${i[2]}">${i[0]}</span>`};
  return`<ul class="ttree"><li><b>Linea_1</b><ul><li><span class="trow">${ic(D.stop?'stop':dgErrOn()?'err':dgMaintOn()?'maint':'ok')}<button data-dgs="1" class="${D.sel===1?'cur':''}">PLC_1 [${h.cpu}]</button></span><ul>
   <li class="trow">${ic(Object.values(D.ev).length||D.stop?dgSlotSt(1)==='stop'?'stop':'err':'ok')}<span>Device configuration (configuración de dispositivos)</span></li>
   ${h.mods.filter(m=>m.k!=='cpu').map(m=>`<li class="trow">${ic(dgSlotSt(m.s))}<button data-dgs="${m.s}" class="${D.sel===m.s?'cur':''}">Slot ${m.s}: ${m.n}</button></li>`).join('')}
   ${D.proj==='none'?'':`<li class="trow">${D.online?(D.proj==='arch'?'<span class="tico df" title="Online y offline distintos">◐</span>':'<span class="tico ok" title="Online y offline iguales">●</span>'):'<span class="tico na" title="Sin conexión">?</span>'}<span>Program blocks (bloques de programa)</span></li>`}</ul></li>${(L.dg.pn||[]).map(p=>`<li><span class="trow">${ic(p.st())}<button data-dgs="${p.s}" class="${D.sel===p.s?'cur':''}">${esc(p.n)} [${esc(p.t)}]</button></span></li>`).join('')}</ul></li></ul>${D.online?`<p class="hint">Clic en un módulo para ver su estado.</p>`:''}`}
const TIAK={xref:['xref','Referencias cruzadas (Cross-references)'],force:['force','Tabla de forzado (Force table)'],topo:['topo','Vista topológica (Topology view)']};
function tiaCont(){const D=L.D,k=D.dk||'buf';if(k==='xref')return xrefHTML();if(!D.online)return'<p class="hint">Primero establece la conexión online con el botón de arriba. Una vez conectado, selecciona la vista o el módulo que quieres consultar.</p>';
  if(k==='force')return forceHTML();
  if(L.dg.tiaX&&L.dg.tiaX[k])return L.dg.tiaX[k][1](D);
  if(k==='buf'){const B=[...D.buf].reverse(),sel=B.find(b=>b.n===D.bsel)||B[0];
    return`<div class="dgbs"><table class="wt dgb"><tr><th>N.º</th><th>Fecha y hora</th><th>Evento</th></tr>${B.map((b,i)=>`<tr data-dgb="${b.n}" class="${b===sel?'cur':''} ${b.k}"><td>${i+1}</td><td>${dgClock(b.t)}</td><td>${b.k==='in'?'<i class="evi">▲</i>':b.k==='out'?'<i class="evo">▼</i>':''}${esc(b.en)}</td></tr>`).join('')}</table></div>
    ${sel?`<div class="dgbd"><b>Detalles del evento ${B.indexOf(sel)+1}</b><p>${esc(sel.en)}</p><p class="es">${esc(sel.es)}</p>${sel.det?`<p>${esc(sel.det)}</p>`:''}${sel.s?`<p>Módulo: slot ${sel.s} · ${esc((hw().mods.find(m=>m.s===sel.s)||{}).n||'')}</p>`:''}${sel.ob?`<p>OB que la CPU llama para este evento: ${esc(sel.ob)}</p>`:''}<p>${sel.k==='in'?'Evento entrante (Incoming event)':sel.k==='out'?'Evento saliente (Outgoing event): la causa desapareció':'Cambio de modo de operación'}</p></div>`:''}`}
  if(k==='topo')return L.dg.topo?L.dg.topo(D):'';
  if(k==='mod'&&(L.dg.pn||[]).some(p=>p.s===D.sel))return L.dg.pn.find(p=>p.s===D.sel).view(D);
  if(k==='mod'){const m=hw().mods.find(x=>x.s===D.sel)||hw().mods[0],st=dgSlotSt(m.s),ev=Object.values(D.ev).filter(e=>e.s===m.s);
    return`<div class="dgms"><b>Slot ${m.s}: ${esc(m.n)}</b><small>${esc(m.d)}</small><p class="tst ${ICO[st][1]}">${ICO[st][0]} ${st==='ok'?'El módulo funciona sin errores':st==='stop'?'La CPU está en STOP':ICO[st][2]}</p>${ev.length?`<ul>${ev.map(e=>`<li><b>${esc(e.en)}</b> · ${esc(e.es)}${e.det?`<small>${esc(e.det)}</small>`:''}</li>`).join('')}</ul>`:''}</div>`}
  return`<div class="dgop"><p>Modo actual: <b data-v="${V(()=>D.stop?'STOP':'RUN')}"></b></p><div class="remb"><button data-dgc="trun">RUN</button><button data-dgc="tstop">STOP</button></div><p class="hint">STOP detiene la ejecución del programa. El estado de las salidas depende de la configuración. Antes de intervenir se requiere autorización y consignación según el procedimiento de planta.</p></div>`}
function dgDraw(){const D=L.D;if(!D)return;const l={...dgLeds(),...(L.dg.leds&&!D.off?L.dg.leds(D):{})};
  document.querySelectorAll('[data-led]').forEach(el=>{const k=el.dataset.led;let s=l[k];
    if(s==null){const m=/^m(\d)([red])$/.exec(k),c=/^m(\d)c(\d)$/.exec(k);if(D.off)s='';
      else if(m){const st=dgSlotSt(+m[1]);s=m[2]==='r'?(D.stop?'y':'g'):m[2]==='d'?(st==='err'?'rf':'g'):(st==='err'?'rf':'')}
      else if(c){const mo=hw().mods.find(x=>x.s===+c[1]),bad=Object.values(D.ev).some(e=>e.s===+c[1]&&e.ch===+c[2]);s=bad?'r':(mo&&(mo.use||[]).includes(+c[2]))?'g':''}}
    if(el.dataset.s!==(s||''))el.dataset.s=s||''});
  const sig=[D.online,D.sel,D.dk,D.bsel,D.seq,Object.keys(D.ev).join(),D.stop,D.fam,D.tv,D.pcIf,D.found&&D.found.length,D.asel,D.ask,D.extraIp,D.proj,D.cmpSel,simT<D.flashT,D.xsel,D.xv,JSON.stringify(D.force),D.fa,D.fv,L.dg.sig?L.dg.sig(D):''].join('|');
  const tw=$('#tiaw');if(tw&&sig!==D.tsig){D.tsig=sig;tw.innerHTML=tiaBody();bindPart(tw)}
  if(L.dg.tabs&&L.dg.tabs.includes('web')){const W=D.web,ws=[W.net,W.open,W.cert,W.login,W.page,W.watch.join(),W.msel,D.seq,Object.keys(D.ev).join(),D.stop,D.fam].join('|');const wo=$('#dgweb');if(wo&&ws!==D.wsig){D.wsig=ws;wo.innerHTML=webHTML();bindPart(wo)}}
  if(tw&&D.dk==='force')tw.querySelectorAll('[data-phys]').forEach(el=>{
    const v=phys(el.dataset.phys)?'TRUE':'FALSE';if(el.textContent!==v)el.textContent=v;
  });
  const lo=$('#dglog');if(lo&&D.lsig!==D.log.length){D.lsig=D.log.length;const o=lo;if(o)o.innerHTML=D.log.length?D.log.slice().reverse().map(e=>`<li class="c${e.cost??''}"><code>${dgClock(e.t).slice(11,19)}</code> ${esc(e.txt)}</li>`).join(''):'<li>Todavía no hiciste nada en la planta.</li>'}}
// los textos dinámicos que se insertan después del render también se actualizan con paint()
function bindPart(root){root.querySelectorAll('[data-v]').forEach(el=>dtx.push([el,FN[+el.dataset.v]]))}

/* ---- parte de guardia ---- */
function parteHTML(){const P=L.dg.parte||[],D=L.D;if(!P.length)return'<p class="hint">Esta lección no tiene parte de guardia.</p>';
  return`<div class="parte"><p class="hint">Completa el parte con lo que comprobaste, no con lo que supones. Cada campo corresponde a un paso del método.</p>
  ${P.map(f=>`<label><span>${f.l}</span><select data-gd="${f.k}"><option value="">— elige —</option>${f.ops.map((o,i)=>`<option value="${i}"${D.parte[f.k]===i?' selected':''}>${esc(o)}</option>`).join('')}</select></label>`).join('')}
  <div class="remb"><button data-dgc="parte">Cerrar el parte</button></div><p class="dgpr" id="dgpr"></p></div>`}
function parteCheck(){const P=L.dg.parte,D=L.D,miss=P.filter(f=>D.parte[f.k]==null);if(miss.length)return toast('Falta completar: '+miss.map(f=>f.l.replace(/<[^>]+>/g,'')).join(', '));
  const bad=P.filter(f=>D.parte[f.k]!==(typeof f.ok==='function'?f.ok(D):f.ok));const o=$('#dgpr');
  if(bad.length){D.parteMal++;if(o)o.innerHTML=`<b>Todavía no.</b> Revisa: ${bad.map(f=>f.l.replace(/<[^>]+>/g,'')).join(', ')}. Vuelve a la planta o a TIA y busca la evidencia.`;dgLog('Parte con errores: '+bad.length+' campo(s) para revisar',1);return}
  const missing=L.dg.missing?.(D);if(missing){if(o)o.textContent=missing;return}
  if(L.dg.valid&&!L.dg.valid(D)){if(o)o.innerHTML='<b>El diagnóstico es correcto</b>, pero falta el último paso del método: <b>resolver y validar</b>. La máquina tiene que volver a funcionar.';return}
  D.parteOk=true;L.dg.onPart?.(D);checkMs();if(o)o.innerHTML=`<b>Parte cerrado.</b> Diagnóstico confirmado con evidencia${D.costs[2]?`, pero hiciste ${D.costs[2]} intervención(es) a ciegas`:' y sin intervenciones a ciegas'}.`;dgLog('Parte de guardia cerrado',0)}

/* ---- clics y cambios ---- */
function dgClick(t){const D=L.D;if(!D)return false;
  if(t.dataset.lectura&&L.dg.readTag===t.dataset.lectura){
    const a=t.dataset.lectura;
    if(a==='IW96'){
      const v=get(a);
      if(v===32767)L.mem.okVal=1;
      toast('Temp_motor · '+v);
    }else if(a==='MD24'){
      if(!D.trips)return toast('Espera la parada por temperatura para registrar Temp_C.'),true;
      D.readTemp=true;
      toast('Lectura registrada · Temp_C = '+(+get(a)).toFixed(1).replace('.',',')+' °C');
    }
    checkMs();return true
  }
  if(t.dataset.dgfam){if(t.dataset.dgfam===D.fam)return true;DGFAM=t.dataset.dgfam;try{localStorage.setItem('boj-diag-fam',DGFAM)}catch(e){}restartAttempt();if(L.rungs0)L.rungs=L.rungs0;render();toast('Banco con S7-'+DGFAM+': el escenario vuelve a empezar');return true}
  if(t.dataset.dgt){D.tab=t.dataset.dgt;document.querySelectorAll('[data-dgt]').forEach(b=>b.classList.toggle('cur',b===t));document.querySelectorAll('[data-dgv]').forEach(v=>v.hidden=v.dataset.dgv!==D.tab);L.mem['tab_'+D.tab]=1;return true}
  if(t.dataset.dgk){D.dk=t.dataset.dgk;document.querySelectorAll('[data-dgk]').forEach(b=>b.classList.toggle('cur',b===t));if(D.online||D.dk==='xref'){L.mem['dk_'+D.dk]=1;D['seen_'+D.dk]=1}dgDraw();return true}
  if(t.dataset.dgs){D.sel=+t.dataset.dgs;D.dk='mod';document.querySelectorAll('[data-dgk]').forEach(b=>b.classList.toggle('cur',b.dataset.dgk==='mod'));if(D.online){L.mem['mod'+D.sel]=1;D['seen_mod'+D.sel]=1}dgDraw();return true}
  if(t.closest&&t.closest('[data-dgr]')){D.asel=+t.closest('[data-dgr]').dataset.dgr;dgDraw();return true}
  if(t.closest&&t.closest('[data-dgcmp]')){D.cmpSel=t.closest('[data-dgcmp]').dataset.dgcmp;L.mem['cmp_'+D.cmpSel]=1;dgDraw();return true}
  if(t.closest&&t.closest('[data-dgb]')){D.bsel=+t.closest('[data-dgb]').dataset.dgb;L.mem.bufDet=(L.mem.bufDet||0)+1;dgDraw();return true}
  if(t.dataset.dgw){webClick(t.dataset.dgw);dgDraw();return true}
  if(t.dataset.dga){const a=L.dg.acts.find(x=>x.id===t.dataset.dga);if(!a)return true;const r=a.fn?a.fn(D):'';const c=typeof a.cost==='function'?a.cost(D):a.cost||0;D.costs[c]++;dgLog(a.l+(r?': '+r:''),c);(L.mem.act||(L.mem.act=[])).push(a.id);if(r)toast(r);dgDraw();return true}
  const k=t.dataset.dgc;if(!k)return false;
  if(L.dg.onC&&L.dg.onC(k,t,D)){if(L.D)L.D.tsig=null;dgDraw();return true}
  if(k==='online'){if(!D.online){if(D.proj==='none'){toast('No hay ningún proyecto abierto: usa Dispositivos accesibles');return true}if(L.dg.needIf&&D.pcIf==null){toast('Elige primero la interfaz PG/PC con la que la computadora llega a la CPU');D.tv='acc';L.mem.needIf=1;dgDraw();return true}
    if(D.pcIf!=null&&!pcOk()){if(PCIF()[D.pcIf].cab){D.ask='online';D.tv='acc';dgDraw();return true}toast('Esa interfaz no llega a la red de la máquina: no hay cable conectado');L.mem.goWifi=1;return true}}
    D.online=!D.online;if(D.online){L.mem.online=1;if(D.tv==='acc')D.tv='diag'}else if(D.tv==='cmp')D.tv='diag';dgLog(D.online?'Conexión online con la CPU establecida':'Conexión online cerrada',0)}
  else if(k==='acc'){D.tv=D.tv==='acc'?'diag':'acc';L.mem.acc=1}
  else if(k==='cmp'){if(!D.online)return toast('Primero establece la conexión online'),true;D.tv=D.tv==='cmp'?'diag':'cmp';L.mem.cmp=1}
  else if(k==='search'){if(D.pcIf==null)return toast('Elige primero la interfaz PG/PC'),true;const i=PCIF()[D.pcIf];D.found=i.cab?NET():[];D.asel=null;L.mem.search=(L.mem.search||{});L.mem.search[i.cab?'cab':'wifi']=1;dgLog('Búsqueda de dispositivos con '+i.n+': '+(D.found.length?D.found.length+' encontrados':'ninguno'),0)}
  else if(k==='accdiag'||k==='upload'){const d=D.found&&D.found[D.asel];if(!d)return toast('Elige un dispositivo de la lista'),true;
    if(!d.me)return toast(d.n+' no es la CPU de la cinta: '+d.t),true;
    if(!pcOk()){D.ask=k;dgDraw();return true}
    if(k==='accdiag'){D.online=true;D.tv='diag';D.dk='buf';L.mem.accdiag=1;dgLog('Diagnóstico online de '+d.n+' abierto sin proyecto',0)}
    else{D.proj='same';D.online=false;D.tv='diag';L.mem.upload=1;dgBuf({k:'info',en:'Upload of the device to the PG/PC',es:'Se cargaron la configuración y el programa de la CPU en la PC'});dgLog('Carga terminada: hardware y software de '+d.n+' en un proyecto nuevo',0);toast('Carga terminada: el proyecto nuevo tiene la configuración y el programa de la CPU')}}
  else if(k==='ipyes'){const a=D.ask;D.ask=null;D.extraIp=true;L.mem.extraIp=1;dgLog('Se asignó a la PC la IP adicional 192.168.0.241',0);dgDraw();return dgClick({dataset:{dgc:a}})}
  else if(k==='ipno'){D.ask=null}
  else if(k==='download'){dgDownload()}
  else if(k==='assignName'){const d=D.found&&D.found[D.asel];if(!d)return toast('Elige un dispositivo de la lista'),true;L.dg.assign(d,D);D.found=NET();dgDraw();return true}
  else if(k==='fadd'){if(!D.fa)return toast('Elige la dirección que quieres forzar'),true;const a=D.fa,v=+D.fv;D.force[a]=v;dgFsync();L.mem.fadd=1;const c=L.dg.forceCost?L.dg.forceCost(a,v,D):2;D.costs[c]++;
    dgLog('Forzado iniciado: %'+a+':P = '+(v?'TRUE':'FALSE')+(a[0]==='Q'?'. La salida ya no obedece al programa: Paro y las protecciones del programa no la detienen':'. El programa ya no ve la señal real'),c);toast(a[0]==='Q'?'Peligro: la salida forzada no obedece a Paro ni a ninguna condición del programa':'Forzado activo: el LED MAINT se enciende')}
  else if(k==='fstop'){if(!Object.keys(D.force).length)return toast('No hay ningún forzado activo'),true;const c=L.dg.fstopCost?L.dg.fstopCost(D):1;D.costs[c]++;D.force={};dgFsync();D.fstop=1;L.mem.fstop=1;dgLog('Forzado detenido (Stop forcing): todas las señales vuelven a sus valores reales',c)}
  else if(k==='xv'){D.xv=t.dataset.xv;if(D.xv==='assign')L.mem.assign=1}
  else if(k==='upfrom'){if(D.proj!=='arch')return toast('No hay diferencias que cargar'),true;D.proj='same';D.upf=1;L.mem.upfrom=1;dgLog('Carga desde el dispositivo (Upload): el proyecto de la PC ahora tiene el programa que ejecuta la CPU',0);toast('El proyecto de la PC ahora es igual a la CPU. Guárdalo y archívalo con fecha')}
  else if(k==='card'){D.card=!D.card;L.mem.card=(L.mem.card||0)+1;
    if(!D.card){dgLog('Se retiró la tarjeta de memoria con la CPU '+(D.stop?'en STOP':'en RUN'),D.stop?0:2);dgEv('cardin',false);dgStop('card','Memory card removed','se retiró la tarjeta de memoria');if(D.fam==='1200')dgEv('card',true,{lv:'err',s:1,en:'Memory card removed',es:'Se retiró la tarjeta de memoria'})}
    else{dgEv('card',false);dgLog('Se insertó la tarjeta de memoria',0);if(D.fam==='1200'){D.maintF=true;dgBuf({k:'info',en:'Memory card inserted',es:'Se insertó una tarjeta de memoria: la CPU la evalúa al arrancar. Hace falta apagar y encender, o pasar a RUN desde TIA'})}else dgBuf({k:'info',en:'Memory card inserted',es:'Se insertó la tarjeta de memoria'})}}
  else if(k==='pwr'){dgLog('Se apagó y encendió la CPU',D.stop?0:2);L.mem.pwr=(L.mem.pwr||0)+1;dgPwrOff(undefined,D.stop?'STOP':'RUN');
    if(!D.card){D.stop=D.stop||'card';CPUSTOP='sin tarjeta de memoria';dgPwrOn(undefined,'Volvió la alimentación: la CPU queda en STOP, sin tarjeta');return true}
    D.stop=D.stop||'pwr';CPUSTOP=CPUSTOP||'CPU apagada';dgPwrOn();dgRun('al encender')}
  else if(k==='sw'){D.swRun=!D.swRun;L.mem.sw=(L.mem.sw||0)+1;dgLog('Selector de la CPU en '+(D.swRun?'RUN':'STOP'),0);if(!D.swRun)dgStop('sw','Mode switch','el selector se pasó a STOP');else dgRun('selector en RUN')}
  else if(k==='tstop'){dgLog('CPU pasada a STOP desde TIA',L.dg.stopCost??1);dgStop('tia','','STOP desde TIA Portal');L.mem.tstop=1}
  else if(k==='trun'){if(dgRun('orden desde TIA'))dgLog('CPU pasada a RUN desde TIA',0);L.mem.trun=1}
  else if(k==='parte')parteCheck();
  else if(k==='reset'){restartAttempt();if(L.rungs0)L.rungs=L.rungs0;render();toast('El escenario vuelve a empezar, con la misma falla');return true}
  D.tsig=null;dgDraw();return true}
document.addEventListener('change',e=>{const t=e.target;if(!t.dataset||!L||!L.D)return;const D=L.D;
  if(t.dataset.dgx!=null){D.xsel=t.value||null;if(D.xsel)L.mem['xref_'+D.xsel]=1;dgDraw();return}
  if(t.dataset.dgfa!=null){D.fa=t.value||null;return}if(t.dataset.dgfv!=null){D.fv=t.value;return}
  if(t.dataset.dgif!=null){D.pcIf=t.value===''?null:+t.value;D.found=null;D.asel=null;dgDraw();return}
  if(t.dataset.dgflash!=null){const d=D.found&&D.found[D.asel];if(!d){t.checked=false;return toast('Elige un dispositivo de la lista')}if(!t.checked){D.flashT=-1;return}
    if(d.me){D.flashT=simT+8000;L.mem.flashMe=1;dgLog('LED de '+d.n+' parpadeando para identificarla',0);toast('Mira la CPU del banco: sus LED parpadean')}else{L.mem.flashOther=1;L.mem['flash_'+(d.id||d.n)]=1;D.flashed=D.flashed||{};D.flashed[d.id||d.n]=1;dgLog('Parpadeo de LED pedido a '+d.n+' ('+d.mac+')',0);toast(d.fl||('Parpadean los LED de '+d.n+', en otro tablero: no es la CPU de la cinta'));setTimeout(()=>{t.checked=false},1500)}return}
  if(L.dg.onChange&&L.dg.onChange(t,D)){dgDraw();return}
  if(t.dataset.gd==null)return;L.D.parte[t.dataset.gd]=t.value===''?null:+t.value});

/* ---- constructor de lecciones de diagnóstico: la cinta transportadora con su programa ---- */
const CINTA_SYM={'I0.0':['Marcha','Pulsador NA de marcha'],'I0.1':['Paro_OK','Pulsador NC de paro (1 = sin presionar)'],'I0.2':['Pieza_final','Sensor B1: pieza al final de la cinta'],'I0.4':['Q1_OK','Contacto auxiliar del guardamotor Q1 (1 = cerrado)'],
  'Q0.0':['Cinta','Bobina del contactor K1 del motor M1'],'Q0.1':['Piloto_marcha','Piloto verde: cinta en marcha'],'Q0.2':['Piloto_falla','Piloto rojo: guardamotor disparado']};
const CINTA_R=()=>[
 {t:'Cinta en marcha',c:'Marcha enclava; para con Paro, con el guardamotor disparado o con la pieza al final de la cinta',l:[PAR(NO('I0.0'),NO('Q0.0')),NO('I0.1'),NO('I0.4'),NC('I0.2')],o:[C('Q0.0')]},
 {t:'Piloto verde: cinta en marcha',l:[NO('Q0.0')],o:[C('Q0.1')]},
 {t:'Piloto rojo: guardamotor disparado',l:[NC('I0.4')],o:[C('Q0.2')]}];
function dgLesson(o){const init=o.init;return Object.assign({cpu:'',sym:CINTA_SYM,rungs:CINTA_R(),
  ins:[pb('I0.0','Marcha','g'),pb('I0.1','Paro','r',{wire:'NC'}),sens('I0.2','B1 pieza al final'),sens('I0.4','Q1 cerrado')],
  outs:[motor('Q0.0','K1 cinta'),lamp('Q0.1','Piloto marcha','g'),lamp('Q0.2','Piloto falla','r')],
  trace:['I0.0','I0.1','I0.2','I0.4','Q0.0'],proc:dgProc,post:dgPost,draw:dgDraw,click:dgClick},o,{init(){dgInit();if(init)init()}})}

/* carga del proyecto en la CPU (Download): el programa de la CPU pasa a ser el del proyecto; la planta sigue, el reloj también */
function dgDownload(){const D=L.D,g=L.dg;if(!D.online)return toast('Primero establece la conexión online');
  if(D.proj!=='arch'||!g.offRungs){toast('El proyecto y la CPU ya son iguales: no hay nada que cargar');return}
  const s=simT;if(!L.rungs0)L.rungs0=L.rungs;L.rungs=g.offRungs();L.keepD=true;render();simT=s;L.keepD=false;D.tsig=D.lsig=null;
  D.dl=1;D.costs[2]++;dgStop('dl','','carga del programa');dgRun('después de cargar');D.proj='same';L.mem.download=1;dgLog('Proyecto cargado en la CPU (Download): la CPU pasó por STOP y volvió a RUN. El programa de la CPU fue reemplazado por el del proyecto',2)}

/* ---- servidor web de la CPU, visto desde un teléfono ---- */
const WIFIS=[['ofi','Oficinas-Planta','Red de oficinas, con salida a internet'],['mant','MANT-LINEA1','Punto de acceso de mantenimiento, conectado a la red de las máquinas']];
function webHTML(){const D=L.D,W=D.web,h=hw(),is12=D.fam==='1200';
  const net=`<div class="wnet"><b>Wi-Fi del teléfono</b>${WIFIS.map(([k,n,d])=>`<button data-dgw="wifi:${k}" class="${W.net===k?'cur':''}">${n}<small>${d}</small></button>`).join('')}</div>`;
  const bar=`<div class="wbar"><span>🔒</span><code>https://192.168.0.1</code><button data-dgw="go">Abrir</button></div>`;
  let body='';
  if(!W.open)body='<p class="hint">Conecta el teléfono a una red Wi-Fi y abre la dirección IP de la CPU en el navegador.</p>';
  else if(W.net!=='mant')body='<div class="wpage werr"><b>No se puede acceder a este sitio</b><p>192.168.0.1 tardó demasiado en responder.</p></div>';
  else if(!W.cert)body='<div class="wpage werr"><b>La conexión no es privada</b><p>El navegador del ejercicio no reconoce el certificado. Verifica la identidad de PLC_1 con la referencia del proyecto autorizado.</p><button data-dgw="cert">Verificar certificado con el proyecto</button><p class="hint">En este banco ambas huellas coinciden. En planta, si no puedes verificar la identidad, detente y consulta al responsable de la red.</p></div>';
  else{const P=[['start',is12?'Página inicial (Start page)':'Página de inicio (Start page)'],['buf','Búfer de diagnóstico (Diagnostic buffer)'],['mod','Información del módulo (Module information)'],['var',is12?'Estado de variables (Variable status)':'Estado de variables (Tag status)']];
    const need=W.page!=='start'&&!W.login;
    const st=D.stop?'STOP':'RUN',err=dgErrOn(),mt=dgMaintOn();
    let pg='';
    if(need)pg='<p class="dgpr">Esta página necesita iniciar sesión con un usuario que tenga permiso de lectura de diagnóstico.</p>';
    else if(W.page==='start')pg=`<table class="wt dgb"><tr><td>Nombre</td><td>PLC_1</td></tr><tr><td>Tipo</td><td>${h.cpu}</td></tr><tr><td>Firmware</td><td>${h.fw}</td></tr><tr><td>Modo de operación</td><td><b>${st}</b></td></tr><tr><td>Estado</td><td>${err?'<b class="wbad">Error</b>':mt?'Mantenimiento':'OK'}</td></tr><tr><td>LED</td><td>RUN/STOP ${D.stop?'amarillo':'verde'} · ERROR ${err?'rojo intermitente':'apagado'} · MAINT ${mt?'amarillo':'apagado'}</td></tr></table>`;
    else if(W.page==='buf')pg=`<div class="dgbs"><table class="wt dgb"><tr><th>N.º</th><th>Fecha y hora</th><th>Evento</th></tr>${[...D.buf].reverse().map((b,i)=>`<tr class="${b.k}"><td>${i+1}</td><td>${dgClock(b.t)}</td><td>${esc(b.en)}<small>${esc(b.es)}</small></td></tr>`).join('')}</table></div><p class="hint">En el simulador, el servidor web y TIA Portal usan la misma hora. En una CPU real, verifica la zona horaria antes de comparar eventos.</p>`;
    else if(W.page==='mod')pg=`<table class="wt dgb"><tr><th>Slot</th><th>Módulo</th><th>Estado</th></tr>${h.mods.map(m=>{const s=dgSlotSt(m.s),ev=Object.values(D.ev).filter(e=>e.s===m.s);return`<tr data-dgw="msel:${m.s}"><td>${m.s}</td><td>${esc(m.n)}</td><td>${s==='ok'?'OK':s==='stop'?'STOP':s==='err'?'<b class="wbad">Error</b>':'Mantenimiento'}${W.msel===m.s&&ev.length?ev.map(e=>`<small>${esc(e.en)} · ${esc(e.es)}</small>`).join(''):''}</td></tr>`}).join('')}</table><p class="hint">Toca un módulo para ver el detalle.</p>`;
    else{const A=L.dg.webVars||[];pg=`<div class="wadd">${A.filter(a=>!W.watch.includes(a[0])).map(a=>`<button data-dgw="add:${a[0]}">+ %${a[0]} ${a[1]}</button>`).join('')}</div>
      <table class="wt dgb"><tr><th>Dirección</th><th>Nombre</th><th>Formato</th><th>Valor</th></tr>${W.watch.map(t=>{const a=A.find(x=>x[0]===t);return`<tr><td>%${t}</td><td>${a[1]}</td><td>${/^[IQM]W/.test(t)?'DEC':'BOOL'}</td><td><b data-v="${V(()=>/^[IQM]W/.test(t)?String(get(t)):get(t)?'TRUE':'FALSE')}"></b></td></tr>`}).join('')||'<tr><td colspan="4">Agrega una variable con los botones de arriba.</td></tr>'}</table>`}
    body=`<div class="wpage"><div class="whead"><b>${h.cpu} · PLC_1</b>${W.login?'<span>Sesión: mantenimiento <button data-dgw="logout">Salir</button></span>':'<button data-dgw="login">Iniciar sesión</button>'}</div><div class="wnav">${P.map(([k,l])=>`<button data-dgw="page:${k}" class="${W.page===k?'cur':''}">${l}</button>`).join('')}</div>${pg}</div>`}
  return`<div class="web">${net}${bar}${body}</div>`}
function webClick(c){const D=L.D,W=D.web,[k,v]=c.split(':');L.mem.web=L.mem.web||{};
  if(k==='wifi'){W.net=v;W.open=false;W.cert=false;W.login=false;L.mem.web['net_'+v]=1;dgLog('Teléfono conectado a la Wi-Fi '+(v==='mant'?'MANT-LINEA1':'Oficinas-Planta'),0)}
  else if(k==='go'){if(!W.net)return toast('Primero conecta el teléfono a una red Wi-Fi');W.open=true;L.mem.web.go=1;if(W.net!=='mant')L.mem.web.fail=1}
  else if(k==='cert'){if(!W.open||W.net!=='mant')return;W.cert=true;L.mem.web.cert=1;toast('Identidad de PLC_1 verificada en el banco simulado.')}
  else if(k==='login'){W.login=true;L.mem.web.login=1;dgLog('Sesión iniciada en el servidor web como «mantenimiento»',0)}
  else if(k==='logout'){W.login=false}
  else if(k==='page'){W.page=v;if(W.login||v==='start')L.mem.web['page_'+v]=1}
  else if(k==='msel'){W.msel=+v;L.mem.web['msel_'+v]=1}
  else if(k==='add'){W.watch.push(v);L.mem.web['var_'+v]=1;dgLog('Estado de variables: se agregó %'+v,0)}}
/* ---- entrada analógica 4-20 mA: valor que lee la CPU y diagnóstico del canal ---- */
const aiSlot=()=>L.D.fam==='1200'?2:4;
function aiRaw(ma){return ma<1.185?32767:ma>22.81?32767:Math.round((ma-4)/16*27648)}
function aiProc(addr){const D=L.D,F=D.field,ma=F.wire===false?0:F.ma;D.ma=ma;put(addr,aiRaw(ma));
  dgEv('wb',ma<1.185,{lv:'err',s:aiSlot(),ch:0,en:'Wire break',es:'Rotura de hilo en el canal 0 (4-20 mA)',det:'Canal 0 · Temp_motor · la corriente es menor que 1,185 mA',ob:'OB82 (Diagnostic error interrupt)'})}

/* ---- forzado ---- */
function dgFsync(){const D=L.D;if(Object.keys(D.force).length)D.ev.force={lv:'maint',s:1,en:'Force job active',es:'Hay valores forzados en la CPU'};else delete D.ev.force}
function forceHTML(){const D=L.D,F=Object.entries(D.force),A=L.dg.forceable||['I0.0','I0.1','I0.2','I0.4','Q0.0','Q0.1','Q0.2'],nm=a=>(L.sym[a]||[a])[0];
  return`<div class="frc"><table class="wt dgb"><tr><th>Dirección</th><th>Nombre</th><th>Valor de observación</th><th>Valor de forzado</th><th>F</th></tr>${F.length?F.map(([a,v])=>`<tr class="fon"><td>%${a}:P</td><td>"${esc(nm(a))}":P</td><td>${a[0]==='I'?'<span data-phys="'+a+'">'+(phys(a)?'TRUE':'FALSE')+'</span> <small>(valor real en el borne)</small>':''}</td><td><b>${v?'TRUE':'FALSE'}</b></td><td>☑</td></tr>`).join(''):'<tr><td colspan="5">No hay ningún forzado activo.</td></tr>'}</table>
  <div class="remb"><label>Dirección <select data-dgfa><option value="">—</option>${A.map(a=>`<option value="${a}"${D.fa===a?' selected':''}>%${a}:P "${esc(nm(a))}"</option>`).join('')}</select></label><label>Valor <select data-dgfv><option value="1"${D.fv==='1'?' selected':''}>TRUE</option><option value="0"${D.fv==='0'?' selected':''}>FALSE</option></select></label>
  <button data-dgc="fadd">Iniciar o reemplazar forzado (Start or replace forcing)</button><button data-dgc="fstop">Detener forzado (Stop forcing)</button></div>
  <p class="hint">Solo se fuerzan direcciones de periferia (:P): el valor se aplica en el borne, para todo el programa. El forzado sigue activo aunque cierres TIA Portal o desconectes la computadora.</p></div>`}
/* ---- referencias cruzadas y plano de ocupación, calculados desde el programa ---- */
const isAddr=x=>typeof x==='string'&&/^[IQM][WDB]?\d+(\.\d)?$/.test(x);
function xrefs(){const R=[],add=(a,seg,acc,how)=>{if(isAddr(a))R.push({a,blk:'Main [OB1]',loc:'Segmento '+seg,acc,how})};
  const walk=(n,seg)=>{if(Array.isArray(n))return n.forEach(x=>walk(x,seg));if(!n)return;
    if(n.k==='no')add(n.t,seg,'Lectura','contacto NA');else if(n.k==='nc')add(n.t,seg,'Lectura','contacto NC');
    else if(n.k==='par')n.b.forEach(b=>walk(b,seg));else if(n.k==='cmp'){add(n.a,seg,'Lectura','comparador');add(n.b,seg,'Lectura','comparador')}
    else if(n.k==='rng'){[n.mn,n.v,n.mx].forEach(x=>add(x,seg,'Lectura','IN_RANGE'))}
    else if(n.k==='box'&&n.p)Object.entries(n.p).forEach(([pin,x])=>add(x,seg,/^OUT/.test(pin)?'Escritura':'Lectura',n.f+'.'+pin))};
  rungs.forEach((r,i)=>{walk(r.l,i+1);(r.o||[]).forEach(o=>add(o.t,i+1,'Escritura',o.f==='S'?'bobina S (activar)':o.f==='R'?'bobina R (desactivar)':'bobina'))});
  return R.concat(L.dg.xrefX||[])}
function xrefHTML(){const D=L.D,R=xrefs(),nm=a=>(L.sym[a]||['—'])[0],A=[...new Set(R.map(r=>r.a))].sort();
  const tabs=`<div class="remb"><button data-dgc="xv" data-xv="xref" class="${D.xv!=='assign'?'cur':''}">Referencias cruzadas</button><button data-dgc="xv" data-xv="assign" class="${D.xv==='assign'?'cur':''}">Plano de ocupación (Assignment list)</button></div>`;
  if(D.xv==='assign'){const used=a=>{const r=R.filter(x=>x.a===a);return r.length?(r.some(x=>x.acc==='Escritura')?(r.filter(x=>x.acc==='Escritura').length>1?'w2':'w'):'r'):''};
    const row=(p,b)=>`<tr><td>%${p}B${b}</td>${[7,6,5,4,3,2,1,0].map(i=>{const a=p+b+'.'+i,u=used(a);return`<td class="as ${u}" title="${u?'%'+a+' '+esc(nm(a)):''}">${u?'■':''}</td>`}).join('')}</tr>`;
    const Ms=[...new Set(R.filter(r=>/^M\d+\./.test(r.a)).map(r=>+r.a.slice(1).split('.')[0]))];
    return tabs+`<table class="wt dgb asg"><tr><th>Byte</th>${[7,6,5,4,3,2,1,0].map(i=>`<th>${i}</th>`).join('')}</tr>${row('I',0)}${row('Q',0)}${Ms.map(b=>row('M',b)).join('')}</table><p class="hint">■ bit usado en el programa. Pasa el puntero sobre un bit para ver su nombre. Las palabras analógicas (%IW) aparecen en la lista de referencias cruzadas.</p>`}
  const sel=D.xsel,rows=R.filter(r=>r.a===sel);
  return tabs+`<label class="xsel">Variable <select data-dgx><option value="">— elige una variable —</option>${A.map(a=>`<option value="${a}"${sel===a?' selected':''}>%${a} "${esc(nm(a))}"</option>`).join('')}</select></label>
  ${sel?`<table class="wt dgb"><tr><th>Objeto</th><th>Ubicación</th><th>Acceso</th><th>Cómo se usa</th></tr>${rows.map(r=>`<tr class="${r.acc==='Escritura'?'xw':''}"><td>${esc(r.blk)}</td><td>${esc(r.loc)}</td><td>${r.acc}</td><td>${esc(r.how)}</td></tr>`).join('')}</table><p class="hint">${rows.filter(r=>r.acc==='Escritura').length>1?'<b>Atención:</b> esta variable se escribe en más de un lugar.':rows.some(r=>r.acc==='Escritura')?'Se escribe en un solo lugar.':'Nadie la escribe en el programa: viene del campo o de otro equipo.'}</p>`:'<p class="hint">Las referencias cruzadas muestran dónde se lee y dónde se escribe cada variable. Funcionan offline, sin conectarse a la CPU.</p>'}`}

/* ---------- lecciones: módulo A · método y seguridad ---------- */
const G=[["Método y seguridad", 2]];
const LS=[];
const OUTS_DG=[lamp('Q0.0','Salida Cinta (K1)','w'),lamp('Q0.1','Salida piloto verde','g'),lamp('Q0.2','Salida piloto rojo','r')];
const has=(h,id)=>(h.m.act||[]).includes(id);
const famBox=(a,b)=>`<div class="note"><b>En S7-1200 / en S7-1500</b><table class="tbl2"><tr><th>S7-1200</th><th>S7-1500</th></tr><tr><td>${a}</td><td>${b}</td></tr></table></div>`;

/* 1 · El método: una guardia completa con la cinta que no arranca */
const PARTE1=[
 {k:'sin',l:'1. <b>Síntoma</b>: qué es exactamente lo que no funciona',ops:['No funciona','La cinta no arranca al presionar Marcha','El PLC tiene una falla'],ok:1},
 {k:'eta',l:'2. <b>Etapa</b> del proceso en la que se corta',ops:['Arranque','Producción','Parada'],ok:0},
 {k:'plc',l:'3. <b>Estado del PLC</b>, mirado en los LED',ops:['STOP: la CPU no ejecuta el programa','RUN con ERROR intermitente: hay un evento de diagnóstico','RUN sin avisos visibles. Queda por contrastar el programa con las señales y la máquina'],ok:2},
 {k:'cau',l:'4. <b>Causa</b> confirmada con evidencia',ops:['La CPU está dañada','El contactor K1 tiene la bobina cortada','Un rodillo trabado sobrecargó el motor y disparó el guardamotor Q1','Falta programa en la CPU'],ok:2},
 {k:'res',l:'5. <b>Resolución</b>',ops:['Rearmar Q1 y listo','Tras verificar la consignación, liberar el rodillo, rearmar Q1 y validar la marcha al restituir el servicio','Forzar la salida de la cinta desde TIA'],ok:1}];
// La autorización solo corresponde al aislamiento vigente. Probar Marcha por sí solo no la otorga.
const aislada=D=>D.field.sec===false&&!!D.av&&!!D.loto;
const permisoRodillo=D=>aislada(D)&&D.residual&&D.testArranque&&D.zero&&!D.peligro&&!D.forzo;
const finInseguro='Se bloqueó la acción por seguridad. En Planta, elige «Empezar la guardia de nuevo».';
function rechazarRodillo(D){D.peligro=true;return finInseguro}
const prepararRodillo=[
 {id:'avisar',c:'Preparar',l:'Avisar al turno y confirmar la parada normal',cost:0,fn:D=>{
   if(dgMotor()||get('Q0.0'))return'Primero detén la cinta con Paro en el banco.';
   D.av=true;return'Operador y supervisor avisados. Cinta detenida. El equipo autorizado identificó las energías eléctrica y mecánica.'}},
 {id:'lotoOn',c:'Preparar',l:'Aislar y bloquear las fuentes con candado y tarjeta',cost:0,fn:D=>{
   if(!D.av||dgMotor()||get('Q0.0'))return'Confirma el aviso y la parada antes de aislar.';
   if(aislada(D))return'El bloqueo sigue vigente.';
   D.field.sec=false;D.loto=true;D.lotoOff=false;D.zero=D.residual=D.testArranque=false;
   return'Q0 abierto, bloqueado y señalizado. Aún falta controlar la energía almacenada.'}},
 {id:'residual',c:'Preparar',l:'Controlar la energía mecánica almacenada',cost:0,fn:D=>{
   if(!aislada(D))return'Primero confirma el aislamiento y el bloqueo.';
   D.residual=true;return'El equipo autorizado ha controlado la tensión de la cinta y el posible movimiento del rodillo. Falta verificar el aislamiento.'}},
 {id:'prueba',c:'Preparar',l:'Simular la prueba de arranque y devolver el mando a Paro',cost:0,fn:D=>{
   if(!aislada(D)||!D.residual)return'Primero aísla, bloquea y controla la energía almacenada.';
   D.testArranque=true;return'El motor no gira. El atasco y Q1 también podrían impedir que gire. Confirma la verificación del equipo autorizado.'}},
 {id:'medir',c:'Preparar',l:'Verificar la medición y el control de todas las energías',cost:0,fn:D=>{
   if(D.peligro||D.forzo)return finInseguro;
   if(!aislada(D)||!D.residual||!D.testArranque)return'Completa los pasos de Preparar antes de verificar.';
   D.zero=true;return'El personal autorizado confirma la ausencia de tensión mediante medición y el control de la energía mecánica. El bloqueo sigue vigente.'}}
];
const resolverRodillo=diagnosticar=>[
 {id:'destrabar',c:'Intervenir',l:'Retirar la pieza trabada y limpiar el rodillo',cost:D=>D.peligro?2:D.ok2?1:0,fn:D=>{
   if(!permisoRodillo(D))return rechazarRodillo(D);
   if(diagnosticar&&!D.sawJam)return'Falta inspeccionar el rodillo bajo consignación.';
   D.field.jam=false;D.ok2=true;return'Rodillo libre. El bloqueo se mantiene.'}},
 {id:'rearmar',c:'Intervenir',l:'Rearmar el guardamotor Q1 bajo consignación',cost:D=>D.peligro?2:1,fn:D=>{
   if(!permisoRodillo(D)||!D.ok2||D.field.jam)return rechazarRodillo(D);
   D.field.q1=true;D.rearmado=true;return'Q1 rearmado. Verifica que se pueda restituir el servicio.'}},
 {id:'lotoOff',c:'Cerrar',l:'Comprobar la zona, avisar y retirar la consignación',cost:0,fn:D=>{
   if(!aislada(D))return'No hay un bloqueo activo.';
   if(D.peligro||D.forzo)return finInseguro;
   if(!D.rearmado||!D.ok2||D.field.jam){
     D.zero=D.residual=D.testArranque=false;
     return'Trabajo pendiente. Se mantiene el bloqueo. Repite el control de energía almacenada, la prueba y la verificación.';
   }
   if(!permisoRodillo(D)||get('I0.0')||get('Q0.0'))return'Confirma las verificaciones y deja el mando en Paro antes de restablecer el servicio.';
   D.field.sec=true;D.lotoOff=true;D.av=D.zero=D.residual=D.testArranque=D.loto=false;D.ranOk=false;
   return'Zona despejada, protecciones repuestas y personal avisado. Cada responsable retiró su bloqueo. Ahora pulsa Marcha en el banco.'}}
];
const rodilloValidado=D=>!!D.ok2&&D.rearmado&&D.lotoOff&&D.field.sec===true&&D.field.q1===true&&!D.field.jam&&D.ranOk&&!D.peligro&&!D.forzo&&!D.costs[2];
const faltaRodillo=D=>D.peligro||D.forzo||D.costs[2]?finInseguro:!D.ok2?'Falta verificar la consignación y retirar la pieza bajo bloqueo.':!D.rearmado?'Falta rearmar Q1.':!D.lotoOff?'Falta comprobar la zona y restituir el servicio.':!D.ranOk?'Pulsa Marcha y deja funcionar la cinta más de tres segundos.':'';
const ACTS1=[
 {id:'oper',c:'Buscar evidencia',l:'Preguntar al operador qué pasó',cost:0,fn:D=>'Dice que la cinta se paró sola a media mañana, con un ruido raro, y que ahora no arranca'},
 {id:'pilotos',c:'Buscar evidencia',l:'Mirar los pilotos del tablero',cost:0,fn:D=>{D.sawP=1;return(get('Q0.2')?'Piloto rojo encendido':'Piloto rojo apagado')+' · '+(get('Q0.1')?'verde encendido':'verde apagado')}},
 {id:'q1',c:'Buscar evidencia',l:'Mirar el guardamotor Q1',cost:0,fn:D=>{D.sawQ1=1;return D.field.q1===false?'Q1 tiene la palanca en 0: está disparado':'Q1 está cerrado'}},
 ...prepararRodillo,
 {id:'rodillo',c:'Intervenir',l:'Inspeccionar el rodillo con la cinta consignada',cost:D=>D.peligro?2:0,fn:D=>{
   if(!permisoRodillo(D))return rechazarRodillo(D);
   if(!D.field.jam)return'Rodillo libre.';
   D.sawJam=true;return'Una pieza caída traba el rodillo. La sobrecarga explica el disparo de Q1.'}},
 ...resolverRodillo(true),
 {id:'k1',c:'Intervenir',l:'Proponer cambiar K1 sin confirmar la causa',cost:2,fn:D=>'Cambio rechazado. No hay evidencia de falla del contactor. Reinicia la guardia.'},
 {id:'cpu',c:'Intervenir',l:'Proponer cambiar la CPU sin confirmar la causa',cost:2,fn:D=>'Cambio rechazado. No hay evidencia de falla de CPU. Reinicia la guardia.'}];
LS.push(dgLesson({id:'metodo',n:'El método de diagnóstico',title:'El método de diagnóstico: de «no funciona» a la causa confirmada, sin cambiar piezas a ciegas',
key:'Te llaman porque «la cinta no anda». Antes de abrir TIA Portal o tocar algo, se define el síntoma, se observa la máquina, se ubica la etapa y se mira el PLC desde afuera. Solo cuando hay una hipótesis se busca la evidencia que la confirma. El método es el mismo con una S7-1200 o con una S7-1500.',
outs:OUTS_DG,
dg:{fams:['1200','1500'],tab:'planta',tabs:['planta','tia','prog','parte'],field:{q1:false,jam:true},acts:ACTS1,parte:PARTE1,stopCost:2,
  onC(k,t,D){if(k==='online'&&!D.online&&!(D.sawP&&D.sawQ1)){D.tarde=true;toast('Faltó observar los pilotos y Q1 antes de la conexión. Reinicia la guardia en Planta.')}},
  missing:D=>D.tarde?'Reinicia la guardia en Planta. Observa los pilotos y Q1 antes de conectarte.':!D.sawP||!D.sawQ1||!D.vioBuf?'Observa los pilotos y Q1. Luego consulta el búfer online.':faltaRodillo(D),valid:rodilloValidado},
ms:[['Antes de conectarte con TIA, <b>mira los pilotos y el guardamotor Q1</b> en la pestaña Planta',h=>L.D.sawP&&L.D.sawQ1&&!L.D.tarde],
 ['Mira los <b>LED de la CPU</b> en el banco y conéctate online: en el búfer de diagnóstico no hay eventos nuevos, solo el arranque de la mañana',h=>{const D=L.D;if(D.online&&D.tv==='diag'&&(D.dk||'buf')==='buf'&&!Object.keys(D.ev).length)D.vioBuf=true;return D.vioBuf}],
 ['En Planta, completa las cinco acciones de <b>Preparar</b>. Con la consignación verificada, inspecciona el rodillo e identifica la causa del disparo de Q1',h=>!!L.D.sawJam],
 ['Retira la pieza, rearma Q1 y completa <b>Cerrar</b>. Pulsa Marcha y valida más de 3 s de funcionamiento',h=>rodilloValidado(L.D)&&!L.D.tarde&&L.D.sawQ1],
 ['Cierra el <b>parte de guardia</b> sin ninguna intervención a ciegas',h=>{if(L.D.parteOk&&!L.D.costs[2])(h.m.okf||(h.m.okf={}))[L.D.fam]=1;return!!(h.m.okf||{})[L.D.fam]}],
 ['Repite la guardia con la <b>otra CPU</b> (selector S7-1200 / S7-1500 del banco): el método no cambia',h=>{const o=h.m.okf||{};return!!o['1200']&&!!o['1500']}]],
q:[['¿Qué está mal en el síntoma «no funciona»?',['Nada, es lo que dice el operador','No dice qué parte falla ni en qué momento: no permite plantear ninguna hipótesis','Es demasiado técnico'],1,'«La cinta no arranca al presionar Marcha» ya descarta la mitad de la máquina. Si no puedes definir el síntoma, todavía no puedes diagnosticar.'],
 ['La CPU está en RUN, con ERROR y MAINT apagados. ¿Qué indica?',['Que la CPU tiene una falla escondida','Que el programa se ejecuta sin avisos visibles en esos LED. Falta comprobar la lógica, las señales y el proceso','Que hay que cargar el programa de nuevo'],1,'En esta guardia, el estado de Q1 y la inspección del rodillo explican la falla. Los LED por sí solos no descartan un error de lógica o una señal incorrecta.'],
 ['Rearmaste Q1 y la cinta arrancó. ¿Terminó la guardia?',['Sí','No: falta la causa de por qué se disparó, y validar que la máquina funciona completa','Sí, si el piloto rojo se apagó'],1,'Un guardamotor disparado es un síntoma. Si el rodillo sigue trabado, Q1 se vuelve a disparar al rato, y la próxima vez puede quemarse el motor.'],
 ['¿Por qué cambiar el contactor «por las dudas» es un error?',['Porque es caro','Porque se interviene sin evidencia: se gasta tiempo y repuestos, y la falla sigue ahí','Porque no se puede hacer con la cinta parada'],1,'Cada intervención a ciegas puede agregar una falla nueva (un cable mal ajustado, un repuesto equivocado) y no confirma nada.']],
th:()=>`<h3>El método, paso a paso</h3><ol><li><b>Definir el síntoma.</b> «La cinta no arranca al presionar Marcha», no «no funciona».</li><li><b>Observar la máquina</b>: actuadores, sensores, pilotos, alarmas de la HMI. ¿Está toda parada, a medias, detenida en una etapa?</li><li><b>Ubicar la etapa</b>: arranque, producción, transición, parada o seguridad. Eso reduce el problema a una parte de la máquina.</li><li><b>Mirar el PLC sin abrir el software</b>: los LED de la CPU y de los módulos.</li><li><b>Plantear una hipótesis</b> con lo que viste.</li><li><b>Verificar las señales</b> en el campo y en las entradas y salidas.</li><li><b>Verificar en TIA Portal</b>: online, búfer de diagnóstico, estado del programa.</li><li><b>Seguir la señal</b> en el programa hasta encontrar la condición que falta.</li><li><b>Confirmar</b> la causa con evidencia.</li><li><b>Resolver</b>, empezando por la causa raíz.</li><li><b>Validar</b>: la máquina funciona completa, sin fallas nuevas y con la secuencia correcta.</li></ol>
<h3>Lectura rápida de la CPU</h3><table class="tbl2"><tr><th>LED de la CPU</th><th>Lectura</th><th>Dónde buscar</th></tr><tr><td>RUN verde · ERROR y MAINT apagados</td><td>La CPU ejecuta el programa sin avisos visibles en esos LED</td><td>En las señales, en la lógica y en el proceso</td></tr><tr><td>RUN verde · ERROR rojo intermitente</td><td>Hay un evento de diagnóstico: un módulo, un dispositivo de la red, la tarjeta</td><td>En el búfer de diagnóstico y en el estado de los módulos</td></tr><tr><td>STOP amarillo</td><td>La CPU no ejecuta el programa cíclico. El estado de salida depende de su configuración</td><td>Busca en el búfer la última transición a STOP y los eventos previos</td></tr><tr><td>MAINT amarillo</td><td>Se pide mantenimiento (Maintenance) en algún equipo</td><td>En el búfer y en el estado de los módulos</td></tr></table>
${famBox('Tres LED de estado en el frente: RUN/STOP, ERROR y MAINT. No tiene display: para leer el detalle hace falta TIA Portal o el servidor web.','Los mismos tres LED, y además un display que muestra el modo, los avisos y el búfer de diagnóstico sin conectar nada.')}
<h3>Antes de intervenir</h3><p>Completa <b>Preparar</b> en orden. El equipo autorizado del banco confirma el aislamiento, el control de la energía almacenada y la verificación. La falta de movimiento por sí sola no demuestra que sea seguro intervenir. Cada nueva consignación exige repetir las comprobaciones.</p><h3>Evidencia e intervención</h3><p>En el simulador, cada acción de la pestaña <b>Planta</b> queda en el registro de la guardia. Mirar, preguntar y medir es buscar evidencia, y no cuesta nada. Cambiar o rearmar algo sin evidencia que lo justifique cuenta como <b>intervención a ciegas</b>.</p>`,
tia:'En TIA Portal el diagnóstico empieza con <b>Go online</b> (establecer conexión online) sobre la CPU: el árbol del proyecto muestra un icono por dispositivo y por módulo. Con doble clic en <b>Online &amp; diagnostics</b> (online y diagnóstico) se abre el búfer de diagnóstico. Pero el método dice que primero se mira la máquina: muchas fallas se resuelven sin la computadora.',
err:'Llegar, conectar la computadora, ver la CPU en RUN sin errores y concluir que «el PLC está bien, es eléctrico» sin mirar más. O al revés: rearmar el guardamotor, ver que la cinta arranca y irse. En los dos casos la causa raíz queda en la máquina.'}));

/* 2 · Antes de tocar: consignación, forzados y cambios online */
const PARTE2=[
 {k:'sin',l:'1. <b>Síntoma</b>',ops:['La cinta no arranca: Q1 disparado por un rodillo trabado','La CPU está en STOP'],ok:0},
 {k:'seg',l:'2. <b>Condición segura</b> antes de meter las manos',ops:['Cinta parada con Paro','CPU en STOP desde TIA','Aislamiento bloqueado y señalizado, energía almacenada controlada y verificación completa antes de intervenir'],ok:2},
 {k:'for',l:'3. ¿Se forzó alguna señal para probar?',ops:['Sí, la salida Cinta, para ver si el motor gira','No: se probó con la máquina en condiciones normales, después de retirar el candado'],ok:1}];
const ACTS2=[
 ...prepararRodillo,
 {id:'manosSin',c:'Intervenir',l:'Intentar intervenir con Paro como única protección',cost:2,fn:rechazarRodillo},
 ...resolverRodillo(false),
 {id:'forzar',c:'Intervenir',l:'Intentar forzar la salida con personal en la cinta',cost:2,fn:D=>{D.forzo=true;return finInseguro}}];
LS.push(dgLesson({id:'seguridad',n:'Antes de tocar',title:'Antes de tocar: consignación, forzados y cambios online en una máquina que alguien puede arrancar',
key:'El rodillo está trabado y Q1 está disparado. Si la cinta no se mueve, ¿cómo sabes que toda la energía peligrosa está controlada? Completa las verificaciones del banco antes de intervenir. Si intentas una acción insegura, reinicia la guardia en Planta.',
outs:OUTS_DG,
dg:{fams:['1200','1500'],tab:'planta',tabs:['planta','tia','parte'],field:{q1:false,jam:true},acts:ACTS2,parte:PARTE2,stopCost:1,missing:faltaRodillo,valid:rodilloValidado},
ms:[['En <b>Preparar</b>, avisa al turno, confirma la parada y bloquea las fuentes de energía',h=>aislada(L.D)],
 ['Controla la energía almacenada, simula la prueba de arranque en <b>Preparar</b> y confirma la <b>medición y la verificación</b>',h=>permisoRodillo(L.D)],
 ['Retira la pieza trabada <b>con la consignación verificada</b>',h=>L.D.ok2&&!L.D.peligro],
 ['Rearma Q1, completa <b>Cerrar</b> y pulsa Marcha en el banco. Valida más de 3 s de funcionamiento',h=>rodilloValidado(L.D)],
 ['Cierra el parte sin forzados ni intervenciones inseguras',h=>L.D.parteOk&&!L.D.forzo&&!L.D.peligro&&!L.D.costs[2]]],
q:[['La cinta está parada con Paro. ¿Es una condición segura para meter las manos?',['Sí, si nadie toca el tablero','No. El equipo autorizado debe consignar todas las fuentes, controlar la energía acumulada y verificar la condición segura','Sí, si la CPU está en STOP'],1,'Paro, STOP de la CPU o una salida en 0 son estados del control, no un corte de energía. La consignación corta la energía en un elemento físico que tú bloqueas.'],
 ['En la prueba de arranque del banco el motor no gira. ¿Qué demuestra?',['Que ya es seguro intervenir','Solo que no hubo giro. Falta confirmar la medición y la verificación de todas las energías','Que el bloqueo está en el seccionador correcto'],1,'El atasco o el disparo de Q1 también impedirían el movimiento. El personal autorizado verifica el aislamiento, la ausencia de tensión y el control de la energía almacenada según el procedimiento del equipo.'],
 ['¿Qué riesgo tiene forzar la salida de un motor?',['Ninguno, es solo una prueba','El forzado puede anular permisos del programa y provocar un movimiento inesperado','Que se borre el programa'],1,'En las dos CPU un forzado se mantiene aunque el programa escriba otro valor. Por eso los forzados se autorizan, se anotan y se quitan antes de entregar la máquina.'],
 ['Un técnico corrige el programa online mientras la máquina produce. ¿Qué puede pasar?',['Nada: TIA carga el cambio sin detener nada','El cambio se ejecuta en el siguiente ciclo, con la máquina en movimiento; un error puede arrancar o detener actuadores de golpe','La CPU pasa a STOP siempre'],1,'Cargar cambios en RUN es posible en las dos CPU, pero es una intervención: se autoriza, se hace con la máquina en una condición conocida y se prueba.']],
th:()=>`<h3>Consignación en la cinta simulada</h3><ol><li><b>Preparar.</b> Identificar todas las fuentes, avisar a las personas afectadas y confirmar la parada normal.</li><li><b>Aislar y bloquear.</b> El equipo autorizado separa la máquina de sus fuentes de energía y coloca los bloqueos y las señales correspondientes.</li><li><b>Controlar la energía almacenada.</b> La tensión mecánica de la cinta podría mover el rodillo al retirar la pieza. Se requiere disipar o retener esa energía.</li><li><b>Verificar.</b> En el banco se simula un intento de arranque y se deja el mando en Paro. Además, el personal autorizado comprueba el aislamiento, mide la ausencia de tensión y verifica el control de las demás energías peligrosas.</li><li><b>Intervenir.</b> Mantener la condición verificada durante todo el trabajo. Si cambia el aislamiento, repetir la verificación.</li><li><b>Restituir el servicio.</b> Comprobar zona, herramientas y protecciones. Cada responsable retira su propio bloqueo según el procedimiento. Avisar al personal antes de la puesta en marcha.</li></ol>
<p>Esta práctica se limita al simulador. En planta se aplica el procedimiento específico del equipo con personal autorizado. La falta de giro, el pulsador de Paro o la CPU en STOP no garantizan una condición segura.</p>
<p>Referencia técnica · <a href="https://www.insst.es/documentacion/colecciones-tecnicas/ntp-notas-tecnicas-de-prevencion/32-serie-ntp-numeros-1101-a-1135-ano-2018/ntp-1.117-consignacion-de-maquinas" target="_blank" rel="noopener noreferrer">INSST, NTP 1117 sobre consignación de máquinas</a></p>
<h3>Intervenciones que pasan por encima del programa</h3><table class="tbl2"><tr><th>Intervención</th><th>Riesgo</th><th>Cuándo se usa</th></tr><tr><td>Forzar una entrada o salida</td><td>Ignora enclavamientos y permisos; queda activo hasta que alguien lo quite</td><td>Pruebas de puesta en marcha, con autorización y la zona despejada</td></tr><tr><td>Modificar valores en la tabla de observación</td><td>El programa los vuelve a escribir, o no; el resultado depende del ciclo</td><td>Pruebas puntuales, con la máquina en condición segura</td></tr><tr><td>Cargar cambios en RUN</td><td>El cambio actúa sobre una máquina en movimiento</td><td>Con autorización, en una condición conocida y con prueba posterior</td></tr><tr><td>Pasar la CPU a STOP</td><td>Interrumpe el programa cíclico y puede cambiar el estado de las salidas</td><td>Cuando el procedimiento lo pide, con la máquina detenida</td></tr></table>
${famBox('Un forzado activo se ve en la tabla de forzado, online. Se fuerzan las entradas y salidas de periferia (:P).','Un forzado activo se indica en la CPU y se ve en la tabla de forzado, online. Se fuerzan las entradas y salidas de periferia (:P).')}`,
tia:'En TIA Portal los forzados se hacen en la <b>Force table</b> (tabla de forzado), dentro de <b>Watch and force tables</b> (tablas de observación y forzado). Con <b>Stop forcing</b> (detener el forzado) se quitan todos. Antes de irte de una guardia, abre la tabla de forzado online y comprueba que no quedó nada forzado.',
err:'Destrabar un rodillo «en un momento» con la cinta parada con Paro, porque «nadie la va a arrancar». O forzar la salida del motor para probarlo mientras otro compañero todavía está con las manos en la cinta.'}));

const IECT={TON_TIME:[['IN','Bool'],['PT','Time'],['Q','Bool'],['ET','Time']],TOF_TIME:[['IN','Bool'],['PT','Time'],['Q','Bool'],['ET','Time']],TP_TIME:[['IN','Bool'],['PT','Time'],['Q','Bool'],['ET','Time']],
  R_TRIG:[['CLK','Bool'],['Q','Bool'],['STAT_BIT','Bool']],F_TRIG:[['CLK','Bool'],['Q','Bool'],['STAT_BIT','Bool']],CTU_INT:[['CU','Bool'],['R','Bool'],['PV','Int'],['Q','Bool'],['CV','Int']]};

let GR=null, INSTT={};
const HZ=[10,5,2.5,2,1.25,1,0.625,0.5];
const KEY='boj-m1-diagnostico-tia-portal';
/* ---------- estado ---------- */
let tab='obs',insMin=false,obsView='var';try{insMin=localStorage.getItem('boj-min')==='1'}catch(e){}
try{tab=localStorage.getItem('boj-tab')||'obs'}catch(e){}
let L,rungs,tg={},since={},bx={},cyc=0,simT=0,run=true,first=true,FN=[],dyn=[],dtx=[],dwd=[],samples=[],prog={m:{},q:{},qt:{},hitos:{},last:''},bare=false;
let TY={},V0={},RETOF={},DBROWS=[],CALLS=[],LBL=null,dst=[],cacc=0,MAIN=null,CPUSTOP=null;
const haltNow=()=>!!CPUSTOP||!!(L.halt&&L.halt());
const COURSE='BOJ · Diagnóstico y mantenimiento en TIA Portal';
const PREVIOUS=['BOJ · Diagnóstico S7-1200/1500','nivel',1].join(' ');
const duo=['metodo','alimentacion','online','canal'];
const stages=['ok0','ok1','ok2','cl0','cl1','cl2'];
function checkedProgress(raw){
  const record=x=>x&&typeof x==='object'&&!Array.isArray(x);
  const must=ok=>{if(!ok)throw Error('Progreso incompatible')};
  const map=(x,fn)=>{must(record(x));for(const [id,v] of Object.entries(x)){const lesson=LS.find(l=>l.id===id);must(lesson);fn(lesson,v)}};
  const list=(x,fn)=>{must(Array.isArray(x)&&x.every(fn)&&x.length===new Set(x).size)};
  must(record(raw)&&Object.keys(raw).every(k=>['m','q','qt','hitos','last'].includes(k)));
  map(raw.m,(l,x)=>list(x,i=>Number.isInteger(i)&&i>=0&&i<l.ms.length));
  for(const prop of ['q','qt'])map(raw[prop]===undefined?{}:raw[prop],(l,row)=>{
    must(record(row));for(const [i,v] of Object.entries(row)){
      must(/^(0|[1-9]\d*)$/.test(i)&&Number(i)<l.q.length);
      must(prop==='q'?typeof v==='boolean':Number.isSafeInteger(v)&&v>=0);
    }
  });
  if(raw.last!==undefined)must(raw.last===''||LS.some(l=>l.id===raw.last));
  map(raw.hitos===undefined?{}:raw.hitos,(l,x)=>{
    const keys=l.id==='final'?stages:duo.includes(l.id)?['1200','1500']:[];
    must(keys.length);list(x,k=>keys.includes(k));
    if(l.id==='final')for(const k of x)if(k.startsWith('cl'))must(x.includes('ok'+k[2]));
  });
  return raw
}
try{Object.assign(prog,checkedProgress(JSON.parse(localStorage.getItem(KEY)||'null')))}catch(e){}
// Los hitos del alumno sobreviven a la guardia. El estado eléctrico y los intentos se reinician.
function addMilestones(mem,id){
  for(const k of prog.hitos[id]||[]){
    if(id==='final')mem[k]=1;
    else (mem.okf||(mem.okf={}))[k]=1;
  }
  return mem
}
function rememberMilestones(){
  const id=L.id;
  if(id!=='final'&&!duo.includes(id))return;
  const keys=id==='final'?stages.filter(k=>L.mem[k]):['1200','1500'].filter(k=>L.mem.okf?.[k]);
  const old=prog.hitos[id]||[];
  if(keys.some(k=>!old.includes(k))){prog.hitos[id]=[...new Set([...old,...keys])];save()}
}
function restartAttempt(){
  const i=L.mem.g20;
  L.mem=addMilestones({},L.id);
  if(i!=null)L.mem.g20=i;
}
// combina dos progresos. Misiones: cumplida en cualquiera de los dos, queda cumplida.
// Preguntas: entre pestañas manda la respuesta más reciente (prog.qt guarda la hora de cada respuesta; sin hora cuenta como la más vieja).
// Al importar un archivo (imp = true), una respuesta correcta en cualquiera de los dos queda correcta: importar nunca quita crédito.
function progMerge(a,b,imp){
  for(const [id,keys] of Object.entries(b.hitos||{}))a.hitos[id]=[...new Set([...(a.hitos[id]||[]),...keys])];
  a.qt=a.qt||{};const bt=b.qt||{};for(const id in b.m||{}){const s=a.m[id]||(a.m[id]=[]);(b.m[id]||[]).forEach(i=>s.includes(i)||s.push(i))}
  for(const id in b.q||{}){const s=a.q[id]||(a.q[id]={}),st=a.qt[id]||(a.qt[id]={}),ot=bt[id]||{};for(const k in b.q[id]){const tb=ot[k]||0,ta=st[k]||0;
    if(imp?(!(k in s)||(b.q[id][k]&&!s[k])||(b.q[id][k]===s[k]&&tb>ta)):(!(k in s)||tb>ta)){s[k]=b.q[id][k];if(imp)st[k]=Date.now();else if(tb)st[k]=tb}}}return a}
let saveFail=false;
const save=()=>{try{const prev=localStorage.getItem(KEY);if(prev){try{progMerge(prog,checkedProgress(JSON.parse(prev)))}catch(invalid){/* No combinar registros dañados. */}}localStorage.setItem(KEY,JSON.stringify(prog))}catch(e){if(!saveFail){saveFail=true;toast('Atención: este navegador no permite guardar el progreso. Usa «Mi avance» para no perderlo')}}};
// otra pestaña con el curso abierto guardó progreso: se suma al de esta
addEventListener('storage',e=>{if(e.key!==KEY||!e.newValue)return;try{progMerge(prog,checkedProgress(JSON.parse(e.newValue)));if(L){addMilestones(L.mem,L.id);checkMs();checkDone();document.querySelectorAll('#ms li').forEach(li=>{if(mDone(L).includes(+li.dataset.i)){li.classList.add('ok');li.firstElementChild.textContent='✓'}})}}catch(x){}});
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
    case'CALC':{let e=n.expr;Object.keys(n.p).filter(k=>k!=='OUT').sort((a,b)=>b.length-a.length).forEach(k=>{e=e.split(k).join('('+A(k)+')')});
      try{r=Function('"use strict";return('+e.replace(/\bMOD\b/g,'%')+')')()}catch(x){ok=false}if(ty!=='Real'&&r!==undefined&&ok)r=Math.trunc(r);break}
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
  for(const b of L.ins){if(b.k==='sens')continue;if(b.k==='sel'){b.ts.forEach((t,i)=>{if(t)tg[t]=b.p===i?1:0});continue}const on=b.on||b.hit;b.hit=false;tg[b.t]=b.cutOn?0:((b.wire==='NC')?!on:on)?1:0}
  if(L.ana)for(const a of L.ana)put(a.t,a.cut?32767:a.raw?a.raw(a.v,simT):a.v);
  if(L.proc)L.proc(dt);
  if(haltNow()){for(const k in tg)if(/^Q/.test(k))tg[k]=0;return}
  tg['M1.0']=first?1:0;tg['M1.1']=0;tg['M1.2']=1;tg['M1.3']=0;
  HZ.forEach((f,i)=>{tg['M0.'+i]=((simT/1000*f)%1)<.5?1:0});
  if(L.obs){if(first)L.obs.filter(b=>b.ob==='OB100').forEach(b=>{runR(b.rungs,dt);b.n_=(b.n_||0)+1});
    L.obs.filter(b=>b.ms).forEach(b=>{b.acc=(b.acc||0)+dt;while(b.acc>=b.ms){b.acc-=b.ms;runR(b.rungs,b.ms);b.n_=(b.n_||0)+1}})}
  runR(rungs,dt);
  if(L.post)L.post(dt);first=false;cyc++;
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
function dS(a,x,y){let o='';for(const e of a){o+=e.k==='par'?dPar(e,x,y):e.k==='box'?dBox(e,x,y):e.k==='cmp'?dCmp(e,x,y):e.k==='rng'?dRng(e,x,y):e.k==='call'?dCall(e,x,y):dCt(e,x,y);x+=e._s.w}return o}
const coilW=c=>c.t?(JMPS.includes(c.f)?Math.max(CW,c.t.length*CH+24):labW(c.t)):CW;
function dCoil(c,x,y){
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
  return `<svg viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" data-medida="width:100%;max-width:${W}px;min-width:${Math.round(W*.92)}px;height:auto" role="img" aria-label="${esc(r.t)}">${o}</svg>`;
}

/* ---------- banco de pruebas ---------- */
function bench(){
  const leds=(p)=>[0,1,2,3,4,5,6,7].map(i=>`<span class="led"><i data-k="${K(()=>!!get(p+'0.'+i))}"></i>.${i}</span>`).join('');
  let o=L.D?`<div class="bench">${dgFront()}`:`<div class="bench"><div class="cpu"><div class="hd"><b>${esc(L.cpu||'CPU 1511-1 PN · entrenador PLC')}</b><span class="st" data-k="${K(()=>run&&!haltNow())}" data-c="run" data-v="${V(()=>haltNow()?'STOP':run?'RUN':'PAUSA')}"></span></div><p class="stopm" data-k="${K(()=>!!CPUSTOP)}" data-c="on" data-v="${V(()=>CPUSTOP||'')}"></p><div class="leds"><span>DI a</span>${leds('I')}</div><div class="leds"><span>DQ a</span>${leds('Q')}</div></div>`;
  if(L.outs.length)o+=`<h3>Salidas</h3><div class="ctl">${L.outs.map(q=>q.k==='lamp'?`<div><span class="lamp" data-medida="--lc:${LC[q.c]}" data-k="${K(()=>!!get(q.t))}"></span><b>${esc(q.n)}</b><small>%${q.t}</small></div>`:
    `<div><svg class="motor" viewBox="0 0 56 56" data-k="${K(()=>!!get(q.t))}" aria-label="${esc(q.n)}"><circle cx="28" cy="28" r="26" fill="#56666b" stroke="#c9d2d4" stroke-width="3"/><g class="rot">${[0,120,240].map(a=>`<path d="M28 28L24 6Q28 3 32 6Z" fill="#e8eeee" transform="rotate(${a} 28 28)"/>`).join('')}<circle cx="28" cy="28" r="5" fill="#222"/></g></svg><span hidden></span><b>${esc(q.n)}</b><small>%${q.t}</small></div>`).join('')}</div>`;
  if(L.inst)o+=`<div class="insts">${L.inst.map(instHTML).join('')}</div>`;
  if(L.steps)o+=stepsHTML();
  if(L.ins.length)o+=`<h3 data-medida="margin-top:10px">Entradas</h3><div class="ctl">${L.ins.map((b,i)=>b.k==='sel'?selHTML(b,i):b.k==='sens'?`<div><span class="sens" data-k="${K(()=>!!phys(b.t))}"></span><b>${esc(b.n)}</b><small>%${b.t} · sensor</small></div>`:`<div><span data-k="${K(()=>b.lock)}" data-c="lk"><button class="${b.k==='switch'?(b.c==='emg'?'emg':'sw'):'pb '+b.c}" data-in="${b.t}" data-k="${K(()=>b.on)}" data-c="dn" aria-label="${esc(b.n)} (tecla ${i+1})"></button></span><b>${esc(b.n)}</b><small title="Contacto físico">%${b.t} · <span data-v="${V(()=>b.wire==='NC'?'NC':'NA')}"></span></small>${b.k==='push'?`<button class="mini" data-lock="${b.t}" data-k="${K(()=>b.lock)}" data-c="fx" aria-label="Fijar ${esc(b.n)}" data-v="${V(()=>b.lock?'Soltar':'Fijar')}"></button>`:''}</div>`).join('')}</div>`;
  if(L.ana)o+=L.ana.map((a,i)=>`<div class="ana"><label for="ana${i}"><span>${esc(a.n)}</span><code data-v="${V(()=>(isAbs(a.t)?'%'+a.t:opLab(a.t))+' = '+show(a.t))}"></code></label><div class="ar"><input type="range" id="ana${i}" min="${a.min||0}" max="${a.max??27648}" step="${a.step||1}" value="${a.v}" data-ana="${i}"><input type="number" min="${a.min||0}" max="${a.max??27648}" step="${a.step||1}" value="${a.v}" data-ana="${i}" aria-label="${esc(a.n)}: valor exacto"></div>${a.lab?`<small data-v="${V(()=>a.lab(a.v))}"></small>`:''}</div>`).join('');
  const bs=allBoxes();
  if(bs.length)o+=`<div class="disp">${bs.map(b=>{const t=b.f[0]==='T';return `<div class="dv"><small>"${esc(b.id)}" · ${b.f} · ${t?'ET':'CV'}</small><b data-v="${V(()=>{const s=bx[b.id]||{};return t?((s.et||0)/1000).toFixed(2).replace('.',',')+' s':String(s.cv||0)})}"></b><div class="m"><i data-w="${V(()=>{const s=bx[b.id]||{};return Math.max(0,Math.min(100,t?(s.et||0)/b.pt*100:(s.cv||0)/b.pv*100))})}"></i></div></div>`}).join('')}</div>`;
  if(L.disp)o+=`<div class="disp">${L.disp.map(([t,n,mx,mn=0])=>`<div class="dv"><small>${esc(n)} · ${esc(opLab(t))} · ${typ(t)}</small><b data-k="${K(()=>L.dispErr&&L.dispErr(t))}" data-c="neg" data-v="${V(()=>show(t))}"></b>${mx!=null?`<div class="m"><i data-w="${V(()=>Math.max(0,Math.min(100,(get(t)-mn)/(mx-mn)*100)))}"></i></div>`:''}</div>`).join('')}</div>`;
  if(L.bits)o+=L.bits.map(([t,n,lb])=>`<div class="bits"><small>${esc(n)} · ${esc(opLab(t))} = <span data-v="${V(()=>show(t))}"></span></small><div class="br">${Array.from({length:16},(_,j)=>15-j).map(i=>`<span><i data-k="${K(()=>!!((get(t)>>>i)&1))}"></i><em>${lb?lb[i]||'':i}</em></span>`).join('')}</div></div>`).join('');
  if(L.extra)o+=L.extra();
  const ms=Object.keys(L.sym).filter(t=>/^M\d/.test(t));
  if(L.clock)o+=`<div class="mb">${HZ.map((f,i)=>`<span><i data-k="${K(()=>!!get('M0.'+i))}"></i>%M0.${i} ${String(f).replace('.',',')} Hz</span>`).join('')}</div>`;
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
  const val=`<b data-v="${V(num)}"></b><small>${esc(q.n)}</small>`,mk=(y0,h)=>(q.marks||[]).map(m=>{const y=y0+h-(m.v-mn)/(mx-mn)*h;return`<path d="M14 ${y}H106" class="imk" data-medida="stroke:${m.c}"/><text x="108" y="${y+4}" class="iml" data-medida="fill:${m.c}">${esc(m.l)}</text>`}).join('');
  if(q.k==='tank')return`<div class="inst"><svg viewBox="0 0 150 160" role="img" aria-label="${esc(q.n)}"><rect x="20" y="8" width="80" height="140" rx="8" class="itk"/><rect x="23" y="11" width="74" height="134" rx="5" class="iliq" data-st="${K(()=>`scaleY(${fr()})`)}" data-sp="transform"/>${mk(11,134)}</svg>${val}</div>`;
  if(q.k==='thermo')return`<div class="inst"><svg viewBox="0 0 150 160" role="img" aria-label="${esc(q.n)}"><rect x="50" y="8" width="20" height="124" rx="10" class="itk"/><circle cx="60" cy="140" r="15" class="ihot"/><rect x="54" y="12" width="12" height="122" rx="6" class="ihot iliq" data-st="${K(()=>`scaleY(${fr()})`)}" data-sp="transform"/>${mk(12,122)}</svg>${val}</div>`;
  const tk=[0,.25,.5,.75,1].map(f=>{const a=Math.PI*(1-f),x=70+55*Math.cos(a),y=80-55*Math.sin(a),x2=70+46*Math.cos(a),y2=80-46*Math.sin(a);return`<path d="M${x} ${y}L${x2} ${y2}" class="itc"/><text x="${70+66*Math.cos(a)}" y="${84-64*Math.sin(a)}" class="iml" text-anchor="middle">${String(+(mn+(mx-mn)*f).toFixed(1)).replace('.',',')}</text>`}).join('');
  return`<div class="inst"><svg viewBox="-10 0 160 92" role="img" aria-label="${esc(q.n)}"><path d="M15 80A55 55 0 0 1 125 80" class="igk"/>${tk}<path d="M70 80V30" class="ind" data-st="${K(()=>`rotate(${-90+180*fr()}deg)`)}" data-sp="transform"/><circle cx="70" cy="80" r="5" class="inc"/></svg>${val}</div>`;
}

/* ---------- vista de bloques de datos ---------- */
function dbView(){
  if(!DBROWS.length)return'';
  return DBROWS.map(({db,rows})=>`<h4 class="dbh">"${esc(db.n)}" <small>[DB${db.no}] · ${db.inst?(o=>{const B=(L.blocks||{})[o];return `DB de instancia de "${esc(o)}" ${!B||B.sys?'(instrucción de sistema)':'[FB'+B.no+']'}`})(db.of||db.inst):'acceso optimizado'}</small></h4><table class="wt dbt"><tr><th>Nombre</th><th>Tipo de datos</th><th>Valor de arranque</th><th title="Remanencia">Remanencia</th><th data-medida="text-align:right">Valor de observación</th></tr>${rows.map(r=>`<tr${r.c?` title="${esc(r.c)}"`:''}><td data-medida="padding-left:${8+r.dep*16}px">${r.head?'▾ ':''}${esc(r.n)}</td><td>${esc(r.t)}</td><td>${r.head?'':esc(fmtV(r.t,V0[r.key]))}</td><td>${r.top&&(r.dep===0)?`<input type="checkbox" data-ret="${esc(db.n)}|${esc(r.n)}"${r.top.ret?' checked':''}${L.retEdit?'':' disabled'} aria-label="Remanencia de ${esc(r.n)}">`:`<span class="rh" data-v="${V(()=>r.top&&r.top.ret?'✓':'')}"></span>`}</td><td class="v" ${r.head?'>':`data-k="${K(()=>r.t==='Bool'&&!!get(r.key))}" data-v="${V(()=>show(r.key))}">`}</td></tr>`).join('')}</table>`).join('');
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
  let i=0,o='';G.forEach(([g,n])=>{if(!LS[i])return;o+=`<h3>${g}</h3>`;for(let k=0;k<n;k++,i++){const l=LS[i];if(!l)break;o+=`<a href="#${l.id}"${l===L?' aria-current="page"':''} class="${l===L?'cur ':''}${isDone(l)?'ok':''}"><span class="n">${isDone(l)?'✓':i+1}</span><span class="t">${esc(l.n)}</span></a>`}});
  const dn=LS.filter(isDone).length;$('#nav').innerHTML=`<div class="nh"><b>Diagnóstico y mantenimiento en TIA Portal · S7-1200 y S7-1500</b><small class="by">BOJ Automatización &amp; Control</small><div class="bar"><i data-medida="width:${dn/LS.length*100}%"></i></div><small>${dn} de ${LS.length} lecciones completadas</small><button class="thm" type="button" data-thm aria-label="Cambiar entre modo claro y oscuro"></button></div>`+o;thmLabel();
  tamanoSimulador($('#nav'));
  $('#pct').textContent=Math.round(dn/LS.length*100)+' %';$('#pcs').textContent=`${dn} de ${LS.length} lecciones completadas`;$('#pbar').style.width=dn/LS.length*100+'%';
}
const mDone=l=>prog.m[l.id]||(prog.m[l.id]=[]);
const qDone=l=>prog.q[l.id]||(prog.q[l.id]={});
const isDone=l=>l.ms.every((_,i)=>mDone(l).includes(i))&&l.q.every((_,i)=>qDone(l)[i]);
function load(id){
  L=LS.find(l=>l.id===id)||LS[0];prog.last=L.id;save();CPUSTOP=null;
  L.mem=addMilestones({},L.id);if(L.rungs0)L.rungs=L.rungs0;L.view=null;if(L.cyc0===undefined)L.cyc0=L.cyc;L.cyc=L.cyc0;(L.ana||[]).forEach(a=>{if(a.v0==null)a.v0=a.v||0;a.v=a.v0;a.cut=false});L.ins.forEach(b=>{if(b.k==='sel')b.p=b.p0;b.on=false;b.lock=false;b.cutOn=false;b.wire=b.wire0||(b.wire0=b.wire)});
  (L.dbs||[]).forEach(db=>db.vars.forEach(v=>{if(v.ret0==null)v.ret0=v.ret;v.ret=v.ret0}));
  obsView=L.dbs&&L.dbFirst?'db':'var';
  render();window.scrollTo(0,0);
}
function render(){
  const alt=L.useAlt&&L.alt,cur=alt?L.alt:L;rungs=cur.rungs||L.rungs;if(L.blocks0===undefined)L.blocks0=L.blocks;L.blocks=(alt&&L.alt.blocks)||L.blocks0;if(L.obs0===undefined)L.obs0=L.obs;L.obs=(alt&&L.alt.obs)||L.obs0;bare=!!(alt&&L.alt.bare);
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
  $('#main').innerHTML=`<div class="lh"><h2>${esc(L.title)}</h2><span class="tag">Lección ${ix+1} de ${LS.length}</span></div><p class="key">${L.key}</p>
  <div class="lab"><div class="ed"><div class="tb"><button id="run" data-k="${K(()=>!run)}" data-c="go" data-v="${V(()=>run?'Pausa':'RUN')}"></button><button id="step" title="Pausa la CPU y ejecuta un solo ciclo (avanza 100 ms)">1 ciclo</button>${L.dg?'':'<button id="rst" title="Pasa la CPU de STOP a RUN: se borra lo no remanente">Reiniciar CPU</button>'}${L.alt?`<label><input type="checkbox" id="alt"${L.useAlt?' checked':''}>${esc(L.alt.label)}</label>`:''}<span class="cyc" data-v="${V(()=>`Ciclo ${cyc} · ${(simT/1000).toFixed(1).replace('.',',')} s`)}"></span></div><div class="segs${L.dg?' dgsegs':''}">${L.dg?dgPane():segsHTML()}</div></div>
  <div class="side">${bench()}<div class="box msb"><h3>Misiones <span class="mc" data-v="${V(()=>mDone(L).length+' de '+L.ms.length)}"></span></h3><ul class="ms" id="ms">${L.ms.map((m,i)=>`<li data-i="${i}" class="${mDone(L).includes(i)?'ok':''}"><i>${mDone(L).includes(i)?'✓':''}</i><span>${m[0]}</span></li>`).join('')}</ul><div class="done" id="done" hidden><span>Lección completada</span>${LS[ix+1]?`<a href="#${LS[ix+1].id}">Siguiente: ${esc(LS[ix+1].n)}</a>`:''}</div></div></div>
  <div class="ins${insMin?' min':''}"><div class="tabs" role="tablist"><button data-tab="obs" role="tab" class="${tab==='obs'?'cur':''}">${hasDB?'Observación y DB':'Tabla de observación'}</button><button data-tab="trc" role="tab" class="${tab==='trc'?'cur':''}">Diagrama de tiempos</button><button class="mn" id="mn" aria-expanded="${!insMin}">${insMin?'Mostrar panel':'Minimizar panel'}</button></div><div class="panes" data-tab="${tab}"><div class="pane obs"><h4 class="pt">${hasDB?`<span class="ov"><button data-ov="var" class="${obsView==='var'?'cur':''}">Tabla de observación</button><button data-ov="db" class="${obsView==='db'?'cur':''}">Bloques de datos</button></span>`:'Tabla de observación'}</h4>${hasDB?'':''}<div class="ovp" data-ov="${obsView}"><div class="ovv"><table class="wt"><tr><th>Nombre</th><th>Dirección</th><th>Tipo</th><th data-medida="text-align:right">Valor</th></tr>${rows.map(r=>`<tr title="${esc(r[5])}"><td>${L.dg?.readTag&&String(r[1]).replace('%','')===L.dg.readTag?`<button class="readsignal" data-lectura="${L.dg.readTag}" title="Registrar la lectura actual">${esc(r[0])}</button>`:esc(r[0])}</td><td><code>${r[1]}</code></td><td>${r[2]}</td><td class="v" data-k="${K(r[4])}" data-v="${V(r[3])}"></td></tr>`).join('')}</table></div>${hasDB?`<div class="ovd">${dbView()}</div>`:''}</div></div><div class="pane trp"><h4 class="pt">Diagrama de tiempos</h4><div class="fig" data-medida="height:${sig.length*34+30}px"><svg id="trs"></svg></div></div></div></div></div>
  <div class="dock" aria-label="Acceso rápido a entradas y salidas">${L.ins.length?`<div class="di">${L.ins.filter(b=>b.k==='sel').map(b=>`<span class="dsel">${b.pos.map((p,j)=>`<button data-sel="${L.ins.indexOf(b)}|${j}" data-k="${K(()=>b.p===j)}" data-c="cur">${esc(p)}</button>`).join('')}</span>`).join('')}${L.ins.filter(b=>b.k!=='sens'&&b.k!=='sel').map(b=>`<button class="db ${b.k==='switch'?(b.c==='emg'?'r':'dsw'):b.c}" data-in="${b.t}" data-k="${K(()=>b.on)}" data-c="dn">${esc(b.n)}</button>`).join('')}</div>`:''}<div class="dq">${L.outs.filter((q,i,a)=>a.findIndex(z=>z.t===q.t)===i).map(q=>`<span><i data-k="${K(()=>!!get(q.t))}" data-medida="--lc:${LC[q.c]||'#3cff6a'}"></i>${esc(q.n)}</span>`).join('')}</div></div>
  <div class="cols"><div class="th">${th}<div class="note"><b>En TIA Portal</b>${L.tia}</div><div class="note bad"><b>Error típico</b>${L.err}${L.alt?`<small class="alth">Pruébalo en el simulador: marca la casilla «${esc(L.alt.label)}», arriba del programa.</small>`:''}</div></div>
  <div><div class="box"><h3>Comprueba lo aprendido</h3>${L.q.map((q,i)=>`<div class="q" data-q="${i}"><p>${q[0]}</p>${qOrd(L.id,i,q[1].length).map(j=>`<button data-o="${j}" class="${qDone(L)[i]&&j===q[2]?'yes':''}">${q[1][j]}</button>`).join('')}<p class="ex"${qDone(L)[i]?'':' hidden'}>${q[3]}</p></div>`).join('')}</div></div></div>
  ${L.shot?`<section class="real"><h3>Así se ve en TIA Portal <small>${esc(L.shot.sub)}</small></h3><div class="rg"><figure>${[].concat(L.shot.src).map((u,i)=>`<button data-zoom="${u}" class="shv"${i?' hidden':''} aria-label="Ampliar captura"><img src="${u}" alt="${esc(L.shot.alt)}" loading="lazy"></button>`).join('')}${[].concat(L.shot.src).length>1?`<div class="shs" role="tablist">${[].concat(L.shot.src).map((u,i)=>`<button data-shv="${i}" class="${i?'':'cur'}">${esc((L.shot.views||[])[i]||'Vista '+(i+1))}</button>`).join('')}</div>`:''}<figcaption>Captura real de TIA Portal V20 · clic para ampliar</figcaption></figure><ol>${L.shot.pts.map(p=>`<li>${p}</li>`).join('')}</ol></div></section>`:''}
  <div class="nx"><button type="button" data-abrir-avance>Mi avance y curso completo →</button>${LS[ix-1]?`<a href="#${LS[ix-1].id}">← ${esc(LS[ix-1].n)}</a>`:'<span></span>'}${LS[ix+1]?`<a href="#${LS[ix+1].id}">${esc(LS[ix+1].n)} →</a>`:''}</div>
  <p class="foot">Simulador didáctico: reproduce el comportamiento de diagnóstico de S7-1200 y S7-1500 (LED, display, búfer de diagnóstico, vista online de TIA Portal) y una planta con fallas. No sustituye a una CPU real ni a TIA Portal. Tu progreso se guarda en este navegador. Puedes guardar un archivo de progreso desde «Mi avance». Al salir se conservan las misiones y los partes cerrados. Una guardia sin terminar empieza de nuevo.</p><p class="foot">Material de uso personal del alumno: prohibida su copia, reventa o distribución. © 2026 BOJ Automatización &amp; Control. Curso independiente, sin relación con Siemens AG. SIMATIC, S7-1200, S7-1500, S7-PLCSIM, SINAMICS, WinCC y TIA Portal son marcas registradas de Siemens AG; las capturas de pantalla se muestran con fines educativos.</p>`;
  bind();nav();scan(0);paint();checkDone();
  trRO.disconnect();trRO.observe($('#trs'));
}
function qOrd(id,i,n){let h=2166136261;for(const c of id+'#'+i)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;const o=[...Array(n).keys()];for(let k=n-1;k>0;k--){h=Math.imul(h^(h>>>15),2246822507)>>>0;h=(h^(h>>>13))>>>0;const r=h%(k+1);[o[k],o[r]]=[o[r],o[k]]}return o}
function bind(){const root=$('#main');tamanoSimulador(root);
  dyn=[...root.querySelectorAll('[data-k]')].map(el=>[el,FN[+el.dataset.k],el.dataset.c||'on']);
  dtx=[...root.querySelectorAll('[data-v]')].map(el=>[el,FN[+el.dataset.v]]);
  dwd=[...root.querySelectorAll('[data-w]')].map(el=>[el,FN[+el.dataset.w]]);
  dst=[...root.querySelectorAll('[data-st]')].map(el=>[el,FN[+el.dataset.st],el.dataset.sp])}
// segmentos: Main (y los OB extra), o el interior de un bloque llamado
const segH=(r,i,W)=>`<div class="seg" id="seg${i+1}" data-k="${K(()=>r._skip)}" data-c="skip"><h4>Segmento ${i+1}:${bare?'':` <span>${esc(r.t)}</span>`}<em class="skb">no se ejecuta en este ciclo</em></h4>${r.c&&!bare?`<p>${esc(r.c)}</p>`:''}${r.lbl?`<div class="lbl" title="Etiqueta de salto">${esc(r.lbl)}</div>`:''}<div class="scroll">${dRung(r,r.o.length?W:Math.max(560,12+sz(r.l).w+30))}</div></div>`;
const wOf=rs=>Math.max(560,...rs.filter(r=>r.o.length).map(r=>12+sz(r.l).w+Math.max(...r.o.map(coilW))+50));
function segsHTML(){
  const all=[rungs,...(L.obs||[]).map(b=>b.rungs)].flat(),hasBox=JSON.stringify(all.map(r=>r.l)).includes('"k":"box"')||CALLS.length;
  let o=`<p class="lg"><span><i></i>pasa corriente</span><span><i class="loff"></i>no pasa</span><span><i class="lct"></i>contacto cerrado</span>${hasBox?'<span><i class="lerr"></i>la última ejecución dio error (ENO = 0)</span>':''}</p>`;
  const c=L.view!=null&&CALLS[L.view];
  if(c){const B=L.blocks[c.b],same=CALLS.filter(x=>x.b===c.b);LBL=c.lbl;
    const W=wOf(c.inner),s=c.inner.map((r,i)=>segH(r,i,W)).join(''),f=ifaceHTML(c,B);LBL=null;
    return o+`<div class="bvh"><button data-back="1">← Volver a Main</button><div><b>"${esc(c.b)}" <small>${B.sys?'· instrucción de sistema':'['+B.type+B.no+']'}</small></b><small>${esc(B.title||'')}</small></div></div><div class="bvc"><span>Llamada que estás viendo:</span>${same.map(x=>`<button data-call="${x.ix}" class="${x===c?'cur':''}">${esc(x.lab||x.inst||'Llamada '+(x.ix+1))}</button>`).join('')}${B.type==='FB'?`<small>datos en el DB de instancia "${esc(c.inst)}"</small>`:''}</div>${f}${s}`}
  if(L.obs){o+=`<h3 class="obh">"Main" <small>[OB1] · Program cycle: se ejecuta en cada ciclo</small></h3>`}
  o+=rungs.map((r,i)=>segH(r,i,wOf(rungs))).join('');
  (L.obs||[]).forEach(b=>{o+=`<h3 class="obh">"${esc(b.n)}" <small>[${b.ob}] · ${esc(b.d)}</small><span class="obn" data-v="${V(()=>'ejecuciones: '+b.n_)}"></span></h3>`+b.rungs.map((r,i)=>segH(r,i,wOf(b.rungs))).join('')});
  return o;
}
function ifaceHTML(c,B){
  const sec={Input:'Entradas: el valor llega desde la llamada',Output:'Salidas: el bloque las escribe y vuelven a la llamada',InOut:'Entrada/salida: se lee y se escribe la misma variable de la llamada',Static:'Memoria propia del FB: se conserva entre ciclos, en el DB de instancia',Temp:'Temporales: solo valen durante esta ejecución; no tienen valor inicial garantizado'};
  return`<table class="wt ifc"><caption>Interfaz del bloque, con los valores de esta llamada</caption><tr><th>Nombre</th><th>Tipo de datos</th><th>Parámetro de la llamada</th><th data-medida="text-align:right">Valor</th></tr>${['Input','Output','InOut','Static','Temp'].filter(s=>(B.iface[s]||[]).length).map(s=>`<tr class="sec"><td colspan="4"><b>${s}</b> <small>${sec[s]}</small></td></tr>`+B.iface[s].map(v=>{const k=c.sub[v.n],tm=IECT[v.t];
    return`<tr title="${esc(v.c||'')}"><td>#${esc(v.n)}</td><td>${v.t}</td><td>${c.p[v.n]!=null?`<code>${esc(opLab(c.p[v.n]))}</code>`:''}</td><td class="v" data-k="${K(()=>v.t==='Bool'&&!!get(k))}" data-v="${V(()=>v.ptr?'puntero':tm?tm.filter(([m])=>['Q','ET','CV'].includes(m)).map(([m])=>m+' = '+show(k+'.'+m)).join(' · '):show(k))}"></td></tr>`}).join('')).join('')}</table>`;
}
function openView(i){L.view=i;$('.segs').innerHTML=segsHTML();$('.segs').scrollTop=0;bind();paint()}
function paint(){
  for(const[el,f,c]of dyn)el.classList.toggle(c,!!f());
  for(const[el,f]of dtx){const v=f();if(el.textContent!==v)el.textContent=v}
  for(const[el,f]of dwd)el.style.width=f()+'%';
  for(const[el,f,p]of dst){const v=f();if(el.style[p]!==v)el.style[p]=v}
  document.querySelectorAll('.bench button[data-in]').forEach(el=>el.setAttribute('aria-pressed',(btn(el.dataset.in)||{}).on?'true':'false'));
}
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove('show'),2600)}
function checkMs(){
  const h={call:i=>CALLS[i],view:()=>L.view,ob:n=>(L.obs||[]).find(b=>b.ob===n),v:t=>!!get(t),g:t=>get(t),d:t=>get(t)&&since[t]!=null?simT-since[t]:0,m:L.mem,p:t=>{const b=btn(t)||{};return!!(b.on||b.ph)},b:t=>btn(t)||{},paused:!run,alt:!!L.useAlt,now:simT,
    obs:()=>obsView,stop:()=>!!CPUSTOP,gr:()=>GR,cyc:()=>L.cyc,ret:(d,v)=>{const db=(L.dbs||[]).find(x=>x.n===d);const x=db&&db.vars.find(y=>y.n===v);return!!(x&&x.ret)},err:()=>rungs.some(r=>JSON.stringify(r.l,(k,v)=>k==='_s'||k==='_g'?undefined:v).includes('"_err":true'))};
  const md=mDone(L);
  L.ms.forEach((m,i)=>{let ok=false;try{ok=m[1](h)}catch(e){}if(ok&&!md.includes(i)){md.push(i);save();const li=document.querySelector(`#ms li[data-i="${i}"]`);if(li){li.classList.add('ok');li.firstElementChild.textContent='✓'}toast('Misión cumplida: '+m[0].replace(/<[^>]+>/g,'').split(':')[0]);checkDone()}});
  rememberMilestones();
  // un clic corto cuenta como presionado en la próxima comprobación, aunque ya se haya soltado
  (L.ins||[]).forEach(b=>{b.ph=false});
}
function checkDone(){const d=$('#done');if(d)d.hidden=!isDone(L);nav()}

/* ---------- eventos ---------- */
const press=(t,on)=>{const b=btn(t);if(!b||b.k==='sens')return;if(b.k==='switch'){if(on)b.on=!b.on}else if(!b.lock){b.on=on;if(on){b.hit=true;b.ph=true}}};
document.addEventListener('pointerdown',e=>{const el=e.target.closest('[data-in]');if(!el)return;e.preventDefault();const b=btn(el.dataset.in);if(!b)return;
  if(b.k==='push'&&e.shiftKey){b.lock=!b.lock;b.on=b.lock;return}press(b.t,true);if(b.k==='push'){const id=e.pointerId,up=ev=>{if(ev.pointerId!==id)return;press(b.t,false);removeEventListener('pointerup',up);removeEventListener('pointercancel',up)};addEventListener('pointerup',up);addEventListener('pointercancel',up)}});
document.addEventListener('keydown',e=>{if(e.repeat||e.target.tagName==='INPUT'||e.target.tagName==='SELECT')return;const cg=e.target.closest&&e.target.closest('[data-call]');if(cg&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openView(+cg.dataset.call);return}const n=+e.key;let b=null;
  if(n>=1&&n<=L.ins.length)b=L.ins[n-1];else if((e.key===' '||e.key==='Enter')&&e.target.dataset&&e.target.dataset.in)b=btn(e.target.dataset.in);
  if(b&&b.k==='sel'){e.preventDefault();b.p=(b.p+1)%b.pos.length;return}
  if(b){e.preventDefault();press(b.t,true)}});
document.addEventListener('keyup',e=>{const n=+e.key;let b=null;if(n>=1&&n<=L.ins.length)b=L.ins[n-1];else if((e.key===' '||e.key==='Enter')&&e.target.dataset&&e.target.dataset.in)b=btn(e.target.dataset.in);if(b&&b.k==='push')press(b.t,false)});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.cyc){L.cyc=+t.value;cacc=0;toast('Tiempo de ciclo de OB1: '+t.value+' ms');return}if(t.dataset.chk){L.mem[t.dataset.chk]=t.checked;return}if(t.dataset.pid){const v=+t.value;if(!isFinite(v)||v<0)return toast('Valor no válido');put(t.dataset.pid,v);L.mem.pidEdit=(L.mem.pidEdit||0)+1;toast(t.dataset.pid.split('.').pop()+' = '+String(v).replace('.',',')+' cargado en el DB de instancia');return}if(t.dataset.ret){const[d,v]=t.dataset.ret.split('|');const x=L.dbs.find(z=>z.n===d).vars.find(z=>z.n===v);x.ret=t.checked;L.mem.retChg=1;toast(`${v}: ${t.checked?'remanente':'no remanente'}. Se aplica al próximo arranque de la CPU`);return}if(L.change)L.change(t)});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.ana==null)return;const a=L.ana[+t.dataset.ana];let v=+t.value;if(isNaN(v))return;v=Math.max(a.min||0,Math.min(a.max??27648,v));a.v=v;document.querySelectorAll(`[data-ana="${t.dataset.ana}"]`).forEach(x=>{if(x!==t)x.value=v});L.mem.ana=1});
document.addEventListener('click',e=>{
  const dbr=e.target.closest('[data-dgb],[data-dgr],[data-dgcmp],[data-dgw]');if(dbr&&L.click){L.click(dbr);paint();return}
  const tc=e.target.closest('[data-trc]');if(tc&&L.trcClick){L.trcClick(e,tc);paint();return}
  const cl=e.target.closest('[data-call]');if(cl){openView(+cl.dataset.call);L.mem.view=1;return}
  const t=e.target.closest('button,input');if(!t)return;
  if(t.dataset.back){openView(null);return}
  if(t.id==='run'){run=!run}
  else if(t.id==='step'){run=false;scan(L.cyc||100);L.mem.step=1;checkMs()}
  else if(t.id==='rst'){cpuRestart();L.mem.rst=(L.mem.rst||0)+1;run=true;toast('CPU reiniciada: STOP → RUN. Lo no remanente vuelve a su valor de arranque')}
  else if(t.id==='alt'){L.useAlt=t.checked;render()}
  else if(t.dataset.ov){obsView=t.dataset.ov;$('.ovp').dataset.ov=obsView;document.querySelectorAll('[data-ov]').forEach(x=>x.tagName==='BUTTON'&&x.classList.toggle('cur',x.dataset.ov===obsView))}
  else if(t.dataset.shv){const f=t.closest('figure'),k=+t.dataset.shv;f.querySelectorAll('.shv').forEach((b,i)=>b.hidden=i!==k);f.querySelectorAll('[data-shv]').forEach((b,i)=>b.classList.toggle('cur',i===k))}
  else if(t.dataset.zoom){let d=$('#zoom');if(!d){d=document.createElement('dialog');d.id='zoom';d.className='zoom';d.innerHTML='<form method="dialog"><button>Cerrar ✕</button></form><img alt="">';d.addEventListener('click',e=>{if(e.target===d||e.target.tagName==='IMG')d.close()});document.body.append(d)}d.querySelector('img').src=t.dataset.zoom;d.showModal()}
  else if(t.id==='mn'){insMin=!insMin;try{localStorage.setItem('boj-min',insMin?'1':'0')}catch(e){}const p=$('.ins');p.classList.toggle('min',insMin);t.textContent=insMin?'Mostrar panel':'Minimizar panel';t.setAttribute('aria-expanded',String(!insMin));if(!insMin){p.querySelector('.panes').dataset.tab=tab;drawTrace()}}
  else if(t.dataset.tab){if(t.dataset.tab==='obs'&&L.dg&&L.id==='canal'&&get('IW96')===32767)L.mem.okVal=1;if(insMin)$('#mn').click();tab=t.dataset.tab;try{localStorage.setItem('boj-tab',tab)}catch(e){}$('.panes').dataset.tab=tab;document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('cur',x.dataset.tab===tab));drawTrace()}
  else if(t.dataset.sel){const[i,j]=t.dataset.sel.split('|').map(Number);L.ins[i].p=j}
  else if(t.dataset.lock){const b=btn(t.dataset.lock);b.lock=!b.lock;b.on=b.lock}
  else if(t.dataset.o!=null){const q=t.closest('.q'),i=+q.dataset.q,j=+t.dataset.o,Q=L.q[i];q.querySelectorAll('button').forEach(x=>x.classList.remove('yes','no'));t.classList.add(j===Q[2]?'yes':'no');q.querySelector('.ex').hidden=false;q.querySelector('.ex').innerHTML=(j===Q[2]?'Correcto. ':'No exactamente. ')+Q[3];qDone(L)[i]=j===Q[2];((prog.qt||(prog.qt={}))[L.id]||(prog.qt[L.id]={}))[i]=Date.now();save();checkDone()}
  else if(L.click&&L.click(t)){}
  paint();
});
addEventListener('hashchange',()=>load(location.hash.slice(1)));
const trRO=new ResizeObserver(()=>drawTrace());
let last=performance.now(),lt=0;
function loop(now){const dt=Math.min(100,now-last);last=now;if(run&&L){if(L.cyc){cacc+=dt;let k=0;while(cacc>=L.cyc&&k<60){scan(L.cyc);cacc-=L.cyc;k++}if(k>=60)cacc=0}else scan(dt);checkMs()}else if(L)checkMs();if(L){paint();if(now-lt>90){drawTrace();if(L.draw)L.draw();lt=now}}requestAnimationFrame(loop)}
load(location.hash.slice(1)||prog.last||LS[0].id);
requestAnimationFrame(loop);

// Modo claro / oscuro: sigue al sistema hasta que el alumno elige; la elección queda guardada en este navegador
function thmNow(){return document.documentElement.dataset.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}
function thmLabel(){const d=thmNow()==='dark';document.querySelectorAll('[data-thm]').forEach(x=>{x.textContent=d?'☀ Modo claro':'☾ Modo oscuro';x.title=d?'Pasar a modo claro':'Pasar a modo oscuro'})}
document.addEventListener('click',e=>{if(!e.target.closest('[data-thm]'))return;const t=thmNow()==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.setItem('boj-tema',t)}catch(x){}thmLabel()});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',thmLabel);
thmLabel();

// Campo numérico de una señal simulada: al confirmar, muestra el valor que realmente usa el simulador (ya limitado a su rango)
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.ana==null||!L||!L.ana)return;const a=L.ana[+t.dataset.ana];if(a&&t.type==='number'&&+t.value!==a.v){t.value=a.v;toast('Fuera de rango: el valor queda en '+String(a.v).replace('.',','))}});


window.bojModulo?.({
  slug: "diagnostico-tia-portal",
  lecciones:LS.map(l=>({id:l.id,titulo:l.n})), total: 20,
  abrir:id=>{
    if(LS.some(l=>l.id===id)){
      if(location.hash==='#'+id)window.scrollTo(0,0);
      else location.hash=id;
    }
  },
  completadas:()=>LS.filter(isDone).map(l=>l.id),
  activa:()=>L.id,
  exportar:()=>({
    version:1, actual:L.id,
    lecciones:LS.map(l=>({
      id:l.id,
      misiones:[...mDone(l)],
      aciertos:l.q.map((_,i)=>i).filter(i=>qDone(l)[i]===true),
      hitos:[...(prog.hitos?.[l.id]||[])]
    }))
  }),
  ancla:document.querySelector('header.top')
});
document.getElementById('main').addEventListener('click',e=>{
  if(e.target.closest('[data-abrir-avance]'))document.getElementById('boj-advance')?.click();
});

}

;

(() => {
  const menuToggle = document.querySelector(".sample-menu-toggle");
  function setExpanded(expanded) {
    menuToggle.setAttribute("aria-expanded", String(expanded));
    menuToggle.textContent = expanded ? "Ocultar lecciones" : "Mostrar lecciones";
  }

  menuToggle.addEventListener("click", () => {
    setExpanded(menuToggle.getAttribute("aria-expanded") !== "true");
  });

  document.querySelector("#nav").addEventListener("click", (event) => {
    if (event.target.closest('a[href^="#"]')) setExpanded(false);
  });

  const lesson = document.querySelector("#main");
  const page = document.documentElement;
  let dock;
  const dockSize = new ResizeObserver(([entry]) => {
    const height = Math.ceil(entry.target.getBoundingClientRect().height);
    page.style.setProperty("--sample-dock-height", height + "px");
  });

  function observeDock() {
    const nextDock = lesson.querySelector(".dock");
    if (nextDock === dock) return;
    dockSize.disconnect();
    dock = nextDock;
    if (dock) dockSize.observe(dock, { box: "border-box" });
  }

  // The simulator replaces the control bar when it reloads an exercise.
  new MutationObserver(observeDock).observe(lesson, { childList: true });
  observeDock();
})();
