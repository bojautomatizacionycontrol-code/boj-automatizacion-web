;(()=>{
const LANG='es';
try{const t=localStorage.getItem("boj-tema");if(t==="dark"||t==="light")document.documentElement.dataset.theme=t}catch{}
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

/* ---------- PID_Compact: instrucción, ajuste inicial, tendencia y ventana de puesta en servicio ---------- */
// Algoritmo PIDT1 con antiwindup, como PID_Compact: y = Kp·[(b·w − x) + (w − x)/(Ti·s) + Td·s/(a·Td·s + 1)·(c·w − x)], b = 1, c = 0, a = 0,1.
// State: 0 inactivo · 1 ajuste inicial · 3 automático · 4 manual (PID_Compact también tiene 2 = ajuste fino, que aquí no se simula).
const PIDP=['Retain.CtrlParams.Gain','Retain.CtrlParams.Ti','Retain.CtrlParams.Td'];
const PIDB=(g,ti,td)=>({type:'FB',no:1130,title:'PID_Compact · regulador PID universal con autoajuste (instrucción de sistema)',sys:1,
  iface:{Input:[dv('Setpoint','Real',0,false,'Consigna, en unidades de ingeniería'),dv('Input','Real',0,false,'Valor real, en unidades de ingeniería'),dv('ManualEnable','Bool',0,false,'1 = modo manual'),dv('ManualValue','Real',0,false,'Salida en modo manual, %'),dv('Reset','Bool',0,false,'1 = regulador inactivo, salida 0')],
   Output:[dv('Output','Real',0,false,'Salida del regulador, 0…100 %'),dv('State','Int',0,false,'0 inactivo · 1 ajuste inicial · 3 automático · 4 manual'),dv('Error','Bool',0,false,'Error del regulador')],
   Static:[dv(PIDP[0],'Real',g,true,'Ganancia proporcional'),dv(PIDP[1],'Real',ti,true,'Tiempo de integración, s (0 = sin acción I)'),dv(PIDP[2],'Real',td,true,'Tiempo derivativo, s')]},
  exec:pidExec});
function pidExec(n,dt){
  const k=x=>n.sub[x],g=x=>get(k(x)),Ts=dt/1000;
  const st=bx[n.inst]||(bx[n.inst]={I:0,dF:0,xp:null,y:0,state:0,tune:null});
  const w=g('Setpoint'),x=g('Input'),Kp=g(PIDP[0]),Ti=g(PIDP[1]),Td=g(PIDP[2]);
  if(st.xp==null)st.xp=x;
  const p=Kp*(w-x),d0=Td>0?-Kp*Td*(x-st.xp)/Ts:0;st.dF=Td>0?st.dF+(d0-st.dF)*Ts/(0.1*Td+Ts):0;st.xp=x;
  let err=!isFinite(x)||!isFinite(w);
  if(g('Reset')){st.state=0;st.y=0;st.I=0;st.tune=null}
  else if(st.tune&&g('ManualEnable')){st.tune=null;st.state=4;st.y=Math.max(0,Math.min(100,g('ManualValue')));toast('Ajuste inicial cancelado: ManualEnable pasó a TRUE')}
  else if(st.tune){const T=st.tune;T.t+=dt;T.rec.push(x);st.state=1;st.y=Math.max(0,Math.min(100,T.y0+T.du));
    if(T.t>=18000){const dP=x-T.P0,K=Math.abs(dP/T.du),f=q=>T.rec.findIndex(v=>Math.abs(v-T.P0)>=q*Math.abs(dP))*Ts,L0=Math.max(0.3,f(0.1)),Tc=Math.max(0.5,f(0.63)-f(0.1));
      if(K<1e-4||!isFinite(K)){st.tune=null;st.state=3;err=true;toast('Ajuste inicial cancelado: el valor real no respondió al escalón de salida')}
      else{const gk=+(0.6*Tc/(K*L0)*0.7).toFixed(3),ti=+(Tc+0.5*L0).toFixed(3),td=+(0.35*L0).toFixed(3);put(k(PIDP[0]),gk);put(k(PIDP[1]),ti);put(k(PIDP[2]),td);
        st.tune=null;st.state=3;st.I=st.y-Kp*(w-x);if(L.mem)L.mem.tuned=(L.mem.tuned||0)+1;toast(`Ajuste inicial terminado: Gain = ${gk.toFixed(2).replace('.',',')} · Ti = ${ti.toFixed(2).replace('.',',')} s · Td = ${td.toFixed(2).replace('.',',')} s`);pidSync(n.inst)}}}
  else if(g('ManualEnable')){st.state=4;st.y=Math.max(0,Math.min(100,g('ManualValue')));st.I=st.y-p-st.dF}
  else{if(st.state===0||st.state===4)st.I=st.state===4?st.y-p-st.dF:0;st.state=3;
    let y=p+st.I+st.dF;const e=w-x;y=Math.max(0,Math.min(100,y));
    if(Ti>0&&!((y>=100&&e>0)||(y<=0&&e<0)))st.I+=Kp*Ts/Ti*e;
    st.I=Math.max(-200,Math.min(200,st.I));st.y=y}
  put(k('Output'),st.y);put(k('State'),st.state);put(k('Error'),err);
}
function pidTune(inst){const st=bx[inst];if(!st||st.state===0)return toast('Para el ajuste inicial, el regulador tiene que estar habilitado (Reset = 0)');if(st.tune)return;
  const c=CALLS.find(x=>x.inst===inst),w=get(c.sub.Setpoint),x=get(c.sub.Input);
  if(get(c.sub.ManualEnable))return toast('Ajuste inicial no posible con ManualEnable = TRUE: pasa el regulador a automático');
  // condiciones de PID_Compact: |consigna − valor real| mayor que el 30 % del rango del valor real y mayor que el 50 % de la consigna
  const o=L.pidRange||10,m30=0.3*o,m50=0.5*Math.abs(w),d=Math.abs(w-x),fx=v=>v.toFixed(1).replace('.',',');
  if(d<=m30||d<=m50)return toast(`Ajuste inicial no posible: la diferencia entre consigna y valor real es ${fx(d)} ${L.pidUnit||'bar'} y tiene que superar ${fx(m30)} (30 % del rango) y ${fx(m50)} (50 % de la consigna). Pasa a manual con la salida en 0, espera a que baje la presión y vuelve a automático`);
  const du=(w>x?1:-1)*25;st.tune={t:0,y0:st.y,P0:x,du:st.y+du>100||st.y+du<0?-du:du,rec:[]};toast('Ajuste inicial en marcha: escalón de salida y medición de la respuesta (unos 18 s)')}

/* ---- tendencia de 60 s y ventana de puesta en servicio ---- */
const PIDWIN=60000;
function pidSample(o){const h=L.hist||(L.hist=[]);if(!h.length||simT-h[h.length-1].t>=200)h.push({t:simT,sp:get(o.sp),pv:get(o.pv),y:get(o.y)});while(h.length&&h[0].t<simT-PIDWIN-1000)h.shift()}
function pidExtra(o){
  const pv=`<div class="pidt"><div class="pidl"><span class="psp">Consigna</span><span class="ppv">Valor real</span><span class="pou">Salida %</span><small>últimos 60 s</small></div><svg id="pidtr" role="img" aria-label="Tendencia del lazo: consigna, valor real y salida"></svg></div>`;
  const st=`<div class="pids"><span data-v="${V(()=>'State = '+get(o.inst+'.State')+' · '+(['inactivo','ajuste inicial','ajuste fino','automático','manual'][get(o.inst+'.State')]||''))}"></span><span data-v="${V(()=>'Output = '+get(o.y).toFixed(1).replace('.',',')+' %')}"></span></div>`;
  if(!o.edit)return pv+st;
  const f=(p,lab,u)=>`<label>${lab}<input type="number" step="0.1" min="0" data-pid="${o.inst}.${p}" value="${+get(o.inst+'.'+p).toFixed(3)}"><small>${u}</small></label>`;
  return pv+st+`<div class="pidc"><h3>Puesta en servicio · parámetros PID</h3><div class="pidf">${f(PIDP[0],'Gain','')}${f(PIDP[1],'Ti','s')}${f(PIDP[2],'Td','s')}</div><div class="pidb"><button data-pidtune="${o.inst}">Ajuste inicial</button><button data-piddef="${o.inst}">Valores de fábrica</button></div><p class="hint">Escribe un valor y presiona Enter: se carga en el DB de instancia, como «Cargar parámetros PID» en TIA.</p></div>`}
function pidDraw(o){const s=$('#pidtr');if(!s)return;const W=s.clientWidth,H=s.clientHeight;if(!W)return;const h=L.hist||[];
  const x=t=>36+(W-74)*(1-(simT-t)/PIDWIN),yv=v=>H-18-(H-28)*Math.max(0,Math.min(1,v/o.max)),yo=v=>H-18-(H-28)*Math.max(0,Math.min(1,v/100));
  let g=`<path class="grd" d="M36 ${H-18}H${W-38}"/>`;for(let i=0;i<=4;i++){const v=o.max*i/4,yy=yv(v);g+=`<path class="pgr" d="M36 ${yy}H${W-38}"/><text x="32" y="${yy+4}" text-anchor="end">${String(+v.toFixed(1)).replace('.',',')}</text><text x="${W-34}" y="${yy+4}">${25*i}</text>`}
  g+=`<text x="36" y="${H-4}">−60 s</text><text x="${W-38}" y="${H-4}" text-anchor="end">ahora · ${esc(o.unit)}</text>`;
  const line=(f,c)=>{let d='';h.forEach(p=>{if(p.t<simT-PIDWIN)return;d+=(d?'L':'M')+x(p.t).toFixed(1)+' '+f(p).toFixed(1)});return d?`<path class="${c}" d="${d}"/>`:''};
  s.innerHTML=g+line(p=>yo(p.y),'pou')+line(p=>yv(p.sp),'psp')+line(p=>yv(p.pv),'ppv')}
function pidSync(inst){PIDP.forEach(q=>{const e=document.querySelector(`[data-pid="${inst}.${q}"]`);if(e)e.value=+get(inst+'.'+q).toFixed(3)})}

/* ---------- diagnóstico: avisos (Program_Alarm, sistema, ProDiag), visor de avisos y herramienta Trace ---------- */
const ptrV=(n,c)=>({n,t:'VARIANT',v0:0,ret:false,c,ptr:1});
const PALB={type:'FB',no:0,title:'Program_Alarm · aviso con valores asociados (instrucción de sistema)',sys:1,
  sysNote:'Lo que sí ves es su interfaz y su DB de instancia. El texto, la clase del aviso y el formato de los valores asociados se configuran en las propiedades de la instancia, o en el editor <b>Supervisiones y avisos PLC</b>.',
  iface:{Input:[dv('SIG','Bool',0,false,'0 → 1: aviso entrante · 1 → 0: aviso saliente'),ptrV('SD_1','Valor asociado 1: se toma en el flanco de SIG'),ptrV('SD_2','Valor asociado 2')],Output:[dv('Error','Bool',0,false,'Error al generar el aviso'),dv('Status','Word',0,false,'Código de estado')]},exec:palExec};
const tmm=t=>{const s=t/1000,m=Math.floor(s/60);return String(m).padStart(2,'0')+':'+(s-m*60).toFixed(1).padStart(4,'0').replace('.',',')};
const alFmt=(txt,sd)=>txt.replace(/@(\d)%d@/g,(m,i)=>sd[i-1]==null?'?':String(Math.round(sd[i-1])));
// tras reiniciar la CPU la instancia arranca con el estado del visor: si el aviso figura entrante y SIG ya vale 0, sale
function palExec(n){const st=bx[n.inst]||(bx[n.inst]={p:!!alOn(n.inst)}),s=!!get(n.sub.SIG);
  if(s&&!st.p)alIn(n.inst,alFmt(n.al.txt,[n.p.SD_1,n.p.SD_2].map(x=>x==null?null:val(x))),n.al.cls||'Errores');
  if(!s&&st.p)alOut(n.inst);st.p=s;put(n.sub.Error,0);put(n.sub.Status,0)}
// lista de avisos: entrante → (reconocido) → saliente; se va del visor cuando está saliente y reconocido
function alInit(){L.al={act:[],hist:[],seq:0,sig:''}}
function alIn(key,txt,cls,crit){const A=L.al;if(A.act.some(a=>a.key===key&&!a.gone))return;
  const a={id:++A.seq,key,txt,cls,crit:crit||'',tIn:simT,gone:false,acked:cls==='Sistema'};A.act.push(a);A.hist.push({t:simT,key,txt,cls,ev:'Entrante'})}
function alOut(key){const A=L.al,a=A.act.find(x=>x.key===key&&!x.gone);if(!a)return;a.gone=true;A.hist.push({t:simT,key,txt:a.txt,cls:a.cls,ev:'Saliente'});if(a.acked)A.act=A.act.filter(x=>x!==a)}
function alAck(id){const A=L.al;A.act.filter(a=>!a.acked&&(id==='all'||a.id===+id)).forEach(a=>{a.acked=true;A.hist.push({t:simT,key:a.key,txt:a.txt,cls:a.cls,ev:'Reconocido'});L.mem.ack=(L.mem.ack||0)+1});A.act=A.act.filter(a=>!(a.gone&&a.acked))}
const alOn=key=>L.al.act.find(a=>a.key===key&&!a.gone);
function alExtra(){return`<div class="alv"><div class="remh"><b>Visor de avisos</b><button data-alack="all">Reconocer todo</button></div><small class="remd">Como la vista de avisos de la HMI o el display de la CPU</small>
  <table class="wt alt"><thead><tr><th>Hora</th><th>Clase</th><th>Texto</th><th>Estado</th></tr></thead><tbody id="alb"></tbody></table>
  <details class="alhw"><summary>Historial de avisos: entrantes, salientes y reconocimientos, en orden</summary><ol id="alh"></ol></details></div>`}
function alDraw(){const A=L.al,b=$('#alb');if(!A||!b)return;const sig=A.act.map(a=>a.id+(a.gone?'g':'')+(a.acked?'a':'')).join()+'|'+A.hist.length;if(sig===A.sig)return;A.sig=sig;
  b.innerHTML=A.act.length?A.act.map(a=>`<tr class="alr ${a.gone?'go':a.acked?'ak':'in'}"><td>${tmm(a.tIn)}</td><td>${esc(a.cls)}</td><td>${esc(a.txt)}${a.crit?`<small>${esc(a.crit)}</small>`:''}</td><td>${a.gone?'Saliente · sin reconocer':a.acked?(a.cls==='Sistema'?'Entrante · no requiere reconocimiento':'Entrante · reconocido'):'Entrante'}${a.acked?'':`<button data-alack="${a.id}">Reconocer</button>`}</td></tr>`).join(''):'<tr><td colspan="4" class="alnone">Sin avisos pendientes</td></tr>';
  const h=$('#alh');if(h)h.innerHTML=A.hist.slice(-12).reverse().map(e=>`<li><code>${tmm(e.t)}</code> <b class="ev${e.ev[0]}">${e.ev}</b> · ${esc(e.cls)} · ${esc(e.txt)}</li>`).join('')||'<li>Todavía no hubo avisos</li>'}
function alClick(t){if(t.dataset.alack==null)return false;alAck(t.dataset.alack);alDraw();return true}

/* ---- ProDiag: supervisiones configuradas sobre las variables, evaluadas por el FB ProDiag ---- */
const PDB={type:'FB',no:0,title:'FB ProDiag · evalúa las supervisiones asignadas (no tiene código propio)',sys:1,
  sysNote:'Un FB ProDiag no tiene código: TIA le asigna las supervisiones configuradas en las variables y las evalúa en cada llamada. Las supervisiones se editan en la tabla de variables o en el editor <b>Supervisiones y avisos PLC</b>.',iface:{},exec:pdExec};
function pdExec(n,dt){(L.pd||[]).forEach(s=>{const st=s._st||(s._st={t:0});
  if(s.en&&s.ev()){st.t+=dt;if(st.t>=s.dl*1000&&!alOn('pd-'+s.id))alIn('pd-'+s.id,s.txt,'ProDiag',s.crit?s.crit():'')}
  else{st.t=0;if(alOn('pd-'+s.id))alOut('pd-'+s.id)}})}
function pdExtra(){return`<div class="pdg"><div class="remh"><b>Supervisiones ProDiag</b><small>asignadas a "Estacion_ProDiag"</small></div>
  <table class="wt pdt"><tr><th>Activa</th><th>Tipo</th><th>Supervisión</th><th>Retardo</th></tr>${L.pd.map(s=>`<tr><td><input type="checkbox" data-pd="${s.id}"${s.en?' checked':''} aria-label="Activar la supervisión ${esc(s.ty)}"></td><td><b>${esc(s.ty)}</b></td><td>${s.desc}<small>Aviso: «${esc(s.txt)}»</small></td><td><input type="number" min="0" max="10" step="0.1" value="${s.dl}" data-pddl="${s.id}" aria-label="Retardo en segundos"> s</td></tr>`).join('')}</table>
  <p class="hint">Marca una supervisión para activarla. El retardo se aplica al presionar Enter: es el tiempo que la condición tiene que estar en falla antes del aviso.</p></div>`}
function pdChange(t){if(t.dataset.pd){const s=L.pd.find(x=>x.id===t.dataset.pd);s.en=t.checked;if(!s.en&&alOn('pd-'+s.id))alOut('pd-'+s.id);toast(`Supervisión ${s.ty.toLowerCase()} ${s.en?'activada':'desactivada'} y cargada en la CPU`);return true}
  if(t.dataset.pddl){const s=L.pd.find(x=>x.id===t.dataset.pddl),v=+t.value;if(!isFinite(v)||v<0)return true;s.dl=v;toast(`Retardo de la supervisión ${s.ty.toLowerCase()}: ${String(v).replace('.',',')} s`);return true}return false}

/* ---- Trace: señales, disparo, pretrigger, muestreo, comparación y cursores ---- */
const TRTOT=5000;
function trcInit(){L.trc={st:'idle',sel:L.trSig.map(()=>true),trig:L.trDef[0],edge:L.trDef[1],pre:L.trDef[2],smp:'c',buf:[],n:0,prev:null,rec:null,saved:null,cmp:false,cur:[],t0:0}}
function trcSample(){const T=L.trc;return{t:simT,v:L.trSig.map(s=>get(s[0])),c:get(L.trCount||'')}}
function trcPost(){const T=L.trc;if(!T||T.st==='idle'||T.st==='done')return;T.n++;if(T.smp==='n10'&&T.n%10)return;
  const sm=trcSample(),tv=get(T.trig),pre=T.edge==='now'?0:T.pre;T.buf.push(sm);
  if(T.st==='arm'){while(T.buf.length>1&&T.buf[0].t<simT-pre)T.buf.shift();
    const hit=T.edge==='now'||(T.prev!=null&&(T.edge==='pos'?!T.prev&&tv:T.prev&&!tv));T.prev=tv;
    if(hit){T.st='rec';T.t0=simT;toast('Trace: disparo. Se graban '+((TRTOT-pre)/1000).toFixed(0)+' s más')}}
  else if(T.st==='rec'&&simT-T.t0>=TRTOT-pre){T.st='done';T.rec={t0:T.t0,pre,s:T.buf.slice(),cfg:{trig:T.trig,edge:T.edge,pre,smp:T.smp,cyc:L.cyc}};T.cur=[];L.mem.recs=(L.mem.recs||0)+1;toast('Trace: grabación terminada')}}
function trcExtra(){const T=L.trc,o=(v,l,c)=>`<option value="${v}"${c===v?' selected':''}>${esc(l)}</option>`;
  return`<div class="trc"><div class="remh"><b>Trace</b><small data-v="${V(()=>({idle:'Inactivo',arm:'Grabación activada: esperando el disparo…',rec:'Grabando…',done:'Grabación lista'})[L.trc.st])}"></small></div>
  <div class="trf"><fieldset><legend>Señales</legend>${L.trSig.map((s,i)=>`<label><input type="checkbox" data-trs="${i}"${T.sel[i]?' checked':''}>${esc(s[1])}</label>`).join('')}</fieldset>
  <fieldset><legend>Disparo y registro</legend><label>Señal de disparo <select data-trk="trig">${L.trSig.filter(s=>s[2]==null).map(s=>o(s[0],s[1],T.trig)).join('')}</select></label>
  <label>Condición <select data-trk="edge">${o('pos','Flanco ascendente',T.edge)}${o('neg','Flanco descendente',T.edge)}${o('now','Sin disparo: graba ya',T.edge)}</select></label>
  <label>Pretrigger <select data-trk="pre">${[0,1000,2000,3000].map(v=>o(String(v),(v/1000)+' s antes del disparo',String(T.pre))).join('')}</select></label>
  <label>Muestreo <select data-trk="smp">${o('c','Cada ciclo de OB1',T.smp)}${o('n10','Cada 10 ciclos',T.smp)}</select></label></fieldset></div>
  <div class="remb"><button data-trb="arm">Activar grabación</button><button data-trb="save">Guardar medición</button><button data-trb="cmp" data-k="${K(()=>L.trc.cmp)}" data-c="sel" data-v="${V(()=>L.trc.cmp?'Comparación: activada':'Comparar con la guardada')}"></button></div>
  <svg id="trcv" data-trc="1" role="img" aria-label="Grabación de Trace"></svg>
  <p class="trcs" data-v="${V(trcInfo)}"></p></div>`}
function trcInfo(){const T=L.trc;if(!T.rec)return T.saved?'Hay una medición guardada. Graba otra para compararlas.':'Configura el disparo y presiona «Activar grabación». Total grabado: 5 s.';
  const c=T.rec.cfg,s=L.trSig.find(x=>x[0]===c.trig);let t=`Disparo: ${c.edge==='now'?'inmediato':(c.edge==='pos'?'flanco ascendente de ':'flanco descendente de ')+(s?s[1]:c.trig)} · ${T.rec.s.length} muestras${c.smp==='n10'?' (cada 10 ciclos)':''}`;
  if(T.cur.length)t+=' · cursor A '+(T.cur[0]/1000).toFixed(2).replace('.',',')+' s';if(T.cur.length>1)t+=' · B '+(T.cur[1]/1000).toFixed(2).replace('.',',')+' s · Δt = '+(Math.abs(T.cur[1]-T.cur[0])/1000).toFixed(2).replace('.',',')+' s';
  return t+(T.cur.length<2?' · clic en la gráfica para poner los cursores':'')}
function trcChange(t){const T=L.trc;if(t.dataset.trs!=null){T.sel[+t.dataset.trs]=t.checked;return true}
  if(t.dataset.trk){const k=t.dataset.trk;T[k]=k==='pre'?+t.value:t.value;if(T.st!=='idle'&&T.st!=='done'){T.st='idle';toast('Configuración cambiada: vuelve a activar la grabación')}return true}return false}
function trcBtn(t){const T=L.trc,b=t.dataset.trb;if(!b)return false;
  if(b==='arm'){T.st='arm';T.buf=[];T.n=0;T.prev=null;toast(T.edge==='now'?'Trace: grabando':'Trace: esperando el disparo')}
  else if(b==='save'){if(!T.rec)return toast('Primero graba algo'),true;T.saved=T.rec;L.mem.saved=(L.mem.saved||0)+1;toast('Medición guardada en el proyecto')}
  else if(b==='cmp'){if(!T.saved)return toast('Guarda una medición para poder compararla'),true;T.cmp=!T.cmp}
  return true}
let L_trcX=null;
function trcClick(e,el){const T=L.trc;if(!T.rec)return;const r=el.getBoundingClientRect(),x=e.clientX-r.left;const g=L_trcX;if(!g)return;
  const t=Math.max(-T.rec.pre,Math.min(TRTOT-T.rec.pre,(x-g.x0)/g.w*TRTOT-T.rec.pre));if(T.cur.length>=2)T.cur=[];T.cur.push(Math.round(t));trcDraw()}
function trcDraw(){const s=$('#trcv'),T=L.trc;if(!s||!T)return;const sel=L.trSig.map((x,i)=>i).filter(i=>T.sel[i]);const RH=34,H=sel.length*RH+26;s.style.height=H+'px';const W=s.clientWidth;if(!W)return;
  const x0=118,w=W-x0-10;L_trcX={x0,w};let o='';const rec=T.rec;
  const X=(t,R)=>x0+w*((t-R.t0+R.pre)/TRTOT);
  const path=(R,i,y0,cls)=>{if(!R)return'';const S=L.trSig[i],ss=R.s.filter(p=>p.t>=R.t0-R.pre-1&&p.t<=R.t0+TRTOT-R.pre+1);if(!ss.length)return'';
    const an=S[2]!==undefined&&S[2]!==null||S[3];let mn=0,mx=S[2]||1;if(S[3]){const vs=ss.map(p=>p.v[i]);mn=Math.min(...vs);mx=Math.max(mn+1,...vs)}
    const Y=v=>an?y0+RH-8-(RH-14)*Math.max(0,Math.min(1,(v-mn)/(mx-mn))):(v?y0+6:y0+RH-8);let d='';
    ss.forEach((p,k)=>{const xx=Math.max(x0,X(p.t,R)),yy=Y(p.v[i]);d+=k?`H${xx.toFixed(1)}V${yy.toFixed(1)}`:`M${xx.toFixed(1)} ${yy.toFixed(1)}`});
    d+=`H${Math.min(x0+w,X(ss[ss.length-1].t,R)).toFixed(1)}`;return`<path class="${cls}" d="${d}"/>`};
  sel.forEach((i,k)=>{const y0=k*RH;o+=`<path class="pgr" d="M${x0} ${y0+RH-8}H${x0+w}"/><text x="6" y="${y0+RH/2+4}">${esc(L.trSig[i][1])}</text>`;
    if(T.cmp&&T.saved)o+=path(T.saved,i,y0,'trov');o+=path(rec,i,y0,'trln')});
  if(rec){const xt=X(rec.t0,rec);o+=`<path class="trtg" d="M${xt} 0V${H-22}"/><text x="${xt}" y="${H-6}" text-anchor="middle">disparo</text><text x="${x0}" y="${H-6}">−${rec.pre/1000} s</text><text x="${x0+w}" y="${H-6}" text-anchor="end">+${(TRTOT-rec.pre)/1000} s</text>`;
    T.cur.forEach((c,j)=>{const xc=x0+w*((c+rec.pre)/TRTOT);o+=`<path class="trcu" d="M${xc} 0V${H-22}"/><text class="trcl" x="${xc+3}" y="11">${'AB'[j]}</text>`})}
  else o+=`<text x="${x0+w/2}" y="${H/2}" text-anchor="middle">Sin grabación</text>`;
  if(s._o!==o){s.innerHTML=o;s._o=o}}

/* ---------- panel HMI simulado (estilo WinCC Unified): pantallas, variables HMI, eventos y faceplates ---------- */
// definición: {title, start, screens:{Nombre:[elementos]}, tags:{Nombre:[variable PLC, ciclo ms, dirección absoluta o null]}, fp(nombre, versión)}
// elementos (posición en % de la pantalla): txt · tank · mot · lamp · btn · io · val
function hmiInit(){const D=typeof L.hmi==='function'?L.hmi(!!L.useAlt):L.hmi;L.hs={def:D,scr:D.start,com:true,cache:{},last:{},fp:null,els:[],reqId:40,lastCmd:0,press:0}}
const hTag=n=>L.hs.def.tags[n];
function hval(n){const H=L.hs;if(!H.com)return null;return n in H.cache?H.cache[n]:get(hTag(n)[0])}
function hmiWrite(n,v){const H=L.hs;if(!H.com){toast('HMI: sin conexión con el PLC, el valor no se escribió');return false}const t=hTag(n);put(t[0],v);H.cache[n]=get(t[0]);(L.mem.hw||(L.mem.hw={}))[n]=simT;return true}
const hfmt=(n,dec=0,u='')=>{const v=hval(n);return v==null?'####':(typeof v==='number'?(+v).toFixed(dec).replace('.',','):v)+(u?' '+u:'')};
function hmiEl(e,i){const p=`left:${e.x}%;top:${e.y}%;${e.w!=null?`width:${e.w}%;`:''}${e.h!=null?`height:${e.h}%;`:''}`;
  switch(e.k){
    case'txt':return`<div class="he htx${e.big?' big':''}" data-s7css="${p}">${e.t}</div>`;
    case'tank':return`<div class="he htk" data-s7css="${p}"><i data-st="${K(()=>{const v=hval(e.tag);return`scaleY(${v==null?0:Math.max(0,Math.min(1,v/e.max))})`})}" data-sp="transform"></i><b data-v="${V(()=>hfmt(e.tag,0,'%'))}"></b></div>`;
    case'mot':return`<button class="he hmo" data-s7css="${p}" ${e.fp?`data-hfp="${e.fp}"`:''} aria-label="${esc(e.lab)}"><span data-k="${K(()=>{const v=hval(e.tag);return e.st?v===1:!!v})}" data-c="run"><span data-k="${K(()=>e.st?hval(e.tag)===2:false)}" data-c="flt">M</span></span><small>${esc(e.lab)}</small></button>`;
    case'lamp':return`<div class="he hlp" data-s7css="${p}"><i data-k="${K(()=>!!hval(e.tag))}" data-s7css="--lc:${e.c||'#2fbf52'}"></i>${esc(e.lab)}</div>`;
    case'btn':return`<button class="he hbt" data-s7css="${p}" data-hb="${i}">${esc(e.lab)}</button>`;
    case'io':{const t=hTag(e.tag);return`<label class="he hio" data-s7css="${p}"><span>${esc(e.lab)}</span><input type="text" inputmode="decimal" data-hio="${i}" value="${hfmt(e.tag,e.dec||0)}" aria-label="${esc(e.lab)}"><em>${esc(e.unit||'')}</em></label>`}
    case'val':return`<div class="he hvl" data-s7css="${p}"><span>${esc(e.lab)}</span><b data-v="${V(e.f)}"></b></div>`}return''}
function hmiScreen(){const H=L.hs,els=H.def.screens[H.scr]||[];H.els=els;let o=els.map(hmiEl).join('');
  if(H.fp){const f=H.def.fp(H.fp);H.fpEls=f.els;o+=`<div class="hfp" role="dialog" aria-label="Faceplate ${esc(H.fp)}"><div class="hfph"><b>${esc(f.title)}</b><small>${esc(f.sub)}</small><button data-hfpx="1" aria-label="Cerrar">✕</button></div><div class="hfpb">${f.els.map((e,j)=>hmiEl(e,'f'+j)).join('')}</div></div>`}
  return o}
function hmiExtra(){const H=L.hs,D=H.def;
  return`<div class="hmi"><div class="hmih"><b>${esc(D.title)}</b><span data-v="${V(()=>L.hs.com?L.hs.scr:'Sin conexión con PLC_1')}"></span><code data-v="${V(()=>tmm(simT))}"></code></div><div class="hmis" id="hmis">${hmiScreen()}</div>
  <div class="hmin">${Object.keys(D.screens).map(s=>`<button data-hnav="${s}" data-k="${K(()=>L.hs.scr===s)}" data-c="cur">${esc(s)}</button>`).join('')}</div></div>
  <div class="psim"><b>Conexión HMI–PLC</b><div class="remb"><button data-hcom="1" data-k="${K(()=>!L.hs.com)}" data-c="off" data-v="${V(()=>L.hs.com?'Cortar la conexión':'Reconectar la HMI')}"></button></div>
  <details class="alhw"><summary>Variables HMI: a qué variable del PLC apunta cada una</summary><table class="wt pdt"><tr><th>Variable HMI</th><th>Variable PLC</th><th>Acceso</th><th>Ciclo</th></tr>${Object.entries(D.tags).map(([n,t])=>`<tr><td>${esc(n)}</td><td><code>${esc(t[2]?'%'+t[2]:opLab(t[0]))}</code></td><td>${t[2]?'<b class="evE">Absoluto</b>':'Simbólico'}</td><td>${t[1]} ms</td></tr>`).join('')}</table></details></div>`}
function hmiRefresh(){const s=$('#hmis');if(!s)return;s.innerHTML=hmiScreen();bind();paint()}
function hmiDraw(){const H=L.hs;if(!H)return;for(const[n,t]of Object.entries(H.def.tags)){if(!H.com)break;if(H.last[n]==null||simT-H.last[n]>=t[1]||simT<H.last[n]){H.cache[n]=get(t[0]);H.last[n]=simT}}
  document.querySelectorAll('#hmis [data-hio]').forEach(el=>{if(el===document.activeElement)return;const e=hmiGet(el.dataset.hio);const v=hfmt(e.tag,e.dec||0);if(el.value!==v)el.value=v})}
const hmiGet=i=>String(i)[0]==='f'?L.hs.fpEls[+String(i).slice(1)]:L.hs.els[+i];
function hmiClick(t){const H=L.hs;if(!H)return false;
  if(t.dataset.hnav){H.scr=t.dataset.hnav;H.fp=null;L.mem.nav=(L.mem.nav||0)+1;(L.mem.scr||(L.mem.scr={}))[H.scr]=1;hmiRefresh();return true}
  if(t.dataset.hcom){H.com=!H.com;if(!H.com)H.cache={};toast(H.com?'HMI conectada':'Conexión HMI–PLC cortada: la HMI muestra #### y no puede escribir');return true}
  if(t.dataset.hfp){if(!H.com)return toast('HMI: sin conexión con el PLC'),true;H.fp=t.dataset.hfp;(L.mem.fp||(L.mem.fp={}))[H.fp]=1;hmiRefresh();return true}
  if(t.dataset.hfpx){H.fp=null;hmiRefresh();return true}
  if(t.dataset.hb!=null){const e=hmiGet(t.dataset.hb);if(e.ev==='set'){if(hmiWrite(e.tag,1))H.press++}else if(e.ev==='reset'){if(hmiWrite(e.tag,0))H.press++}else if(e.ev==='script'){e.fn();H.press++}return true}
  return false}
// botón «mientras se mantiene presionado»: escribe 1 al presionar y 0 al soltar (si la conexión se corta en el medio, el 0 no llega)
document.addEventListener('pointerdown',ev=>{const t=ev.target.closest('[data-hb]');if(!t||!L.hs)return;const e=hmiGet(t.dataset.hb);if(e.ev!=='hold')return;if(!hmiWrite(e.tag,1))return;L.hs.press++;
  const up=()=>{hmiWrite(e.tag,0);removeEventListener('pointerup',up);removeEventListener('pointercancel',up)};addEventListener('pointerup',up);addEventListener('pointercancel',up)});
document.addEventListener('change',ev=>{const t=ev.target;if(t.dataset.hio==null||!L.hs)return;const e=hmiGet(t.dataset.hio),s=String(t.value).trim();
  if(!/^-?\d+([.,]\d+)?$/.test(s)){toast('La HMI rechaza «'+s+'»: escribe solo un número');t.value=hfmt(e.tag,e.dec||0);t.blur();return}const v=parseFloat(s.replace(',','.'));
  // límites cruzados: el máximo tiene que quedar por encima del mínimo, y al revés
  const o=e.gt?get(hTag(e.gt)[0]):null,u=e.lt?get(hTag(e.lt)[0]):null;if((o!=null&&v<=o)||(u!=null&&v>=u)){L.mem.lim=(L.mem.lim||0)+1;toast(o!=null?`La HMI rechaza ${s}: el nivel máximo tiene que ser mayor que el mínimo (${o})`:`La HMI rechaza ${s}: el nivel mínimo tiene que ser menor que el máximo (${u})`);t.value=hfmt(e.tag,e.dec||0);t.blur();return}if((e.min!=null&&v<e.min)||(e.max!=null&&v>e.max)){L.mem.lim=(L.mem.lim||0)+1;if(e.max!=null&&v>e.max)(L.mem.limHi||(L.mem.limHi={}))[e.tag]=1;toast(`La HMI rechaza ${String(v).replace('.',',')}: el campo acepta ${e.min}…${e.max} ${e.unit||''}`);t.value=hfmt(e.tag,e.dec||0);t.blur();return}
  if(hmiWrite(e.tag,v)){L.mem.wr=(L.mem.wr||0)+1;toast(`${e.lab}: ${String(v).replace('.',',')} ${e.unit||''} escrito en ${opLab(hTag(e.tag)[2]||hTag(e.tag)[0])}`)}t.blur()});

const TEM=[
 ['A · Método y seguridad',[['primeros','Los primeros cinco minutos'],['metodo','El método BOJ en cinco pasos'],['seguridad','Bloqueo y lo que nunca se fuerza']]]];
const TEMN=TEM.reduce((a,m)=>a+m[1].length,0);
const temIx=id=>{let i=0;for(const m of TEM)for(const l of m[1]){if(l[0]===id)return i;i++}return -1};
const LS=[];
const has=(h,id)=>(h.m.act||[]).includes(id);
const famBox=(a,b)=>`<div class="note"><b>En S7-300 / en S7-400</b><table class="tbl2"><tr><th>S7-300</th><th>S7-400</th></tr><tr><td>${a}</td><td>${b}</td></tr></table></div>`;
const OUTS_S7=[lamp('Q124.0','Salida Cinta','w'),lamp('Q124.1','Salida piloto verde','g'),lamp('Q124.2','Salida piloto rojo','r')];
let FAM=(()=>{try{return localStorage.getItem('boj-s7c-fam')||'300'}catch(e){return'300'}})();
const HW={
 '300':{cpu:'CPU 313C-2 DP',ref:'6ES7 313-6CE01-0AB0',prog:'Cinta_313C',red:'MPI 2',slot:2,
   leds:[['err','SF'],['bf','BF'],['dc','DC5V'],['frce','FRCE'],['run','RUN'],['stop','STOP']],
   mem:'La memoria de carga es la MMC: el programa no se pierde sin tensión y no hace falta batería.'},
 '400':{cpu:'CPU 414-2 DP',ref:'6ES7 414-2XK05-0AB0',prog:'Linea_414',red:'MPI 2',slot:3,
   leds:[['err','INTF'],['extf','EXTF'],['bf','BUS1F'],['bf2','BUS2F'],['frce','FRCE'],['run','RUN'],['stop','STOP']],
   mem:'El programa está en memoria RAM, respaldada por la batería de la fuente.'}};
const hw=()=>HW[L.D.fam];
const T0=Date.UTC(2026,11,21,6,15,40),p2=(n,k=2)=>String(n).padStart(k,'0');
const hora=t=>{const d=new Date(T0+t);return`${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}:${p2(d.getUTCSeconds())}.${p2(d.getUTCMilliseconds(),3)}`};
const fecha=t=>{const d=new Date(T0+t);return`${p2(d.getUTCDate())}.${p2(d.getUTCMonth()+1)}.${d.getUTCFullYear()}`};
const DB10=[400,500,600,700,800,900,1000,1200];
const REC=['Frasco 250 ml','Frasco 350 ml','Frasco 500 ml','Frasco 600 ml','Frasco 750 ml','Frasco 1 l','Caja chica','Caja grande','Frasco 1,5 l (nuevo)'];


function dgFront(){return '<div data-rx="lado">'+tLado(L.D)+'</div>'}
function dgPane(){return tPane()}
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.gd!=null&&L&&L.D)L.D.parte[t.dataset.gd]=t.value===''?null:+t.value});
/* ---- cinta con recetas ---- */
const CINTA_SYM={'I124.0':['Marcha','Pulsador NA de marcha'],'I124.1':['Paro_OK','Pulsador NC de paro (1 = sin presionar)'],'I124.2':['Pieza_final','Sensor B1: pieza al final de la cinta'],'I124.4':['Q1_OK','Contacto auxiliar del guardamotor Q1 (1 = cerrado)'],
 'Q124.0':['Cinta','Orden de marcha de la cinta'],'Q124.1':['Piloto_marcha','Piloto verde: cinta en marcha'],'Q124.2':['Piloto_falla','Piloto rojo: guardamotor disparado'],'MW20':['Receta_num','Receta elegida en el panel (1 a 8)'],'MW22':['Vel_receta','Velocidad leída del DB 10 (rpm)']};
const CINTA_R=()=>[{t:'Cinta en marcha',c:'Marcha enclava; para con Paro, con Q1 disparado o con la pieza al final',l:[PAR(NO('I124.0'),NO('Q124.0')),NO('I124.1'),NO('I124.4'),NC('I124.2')],o:[C('Q124.0')]},
 {t:'Piloto verde: cinta en marcha',l:[NO('Q124.0')],o:[C('Q124.1')]},{t:'Piloto rojo: guardamotor Q1 disparado',l:[NC('I124.4')],o:[C('Q124.2')]}];
/* ---------- talleres: paneles que se redibujan solos a partir del estado D de la lección ----------
   taller({ id,n,title,key, fam:bool, tabs:[[id,rótulo,fn(D)|'KOP']], casos:[{n,d:()=>({}),acts,parte,valid}], D0:()=>({}), lado:fn(D), paso:fn(D,dt), x:fn(cmd,a,D,b), ms,q,th,tia,err })
   Órdenes: data-x="orden:a:b". Comunes: tab, caso, fam, acc, buf, parte, reset, dm (función del multímetro), pt (punto de medida), cl (clasificador). */
const X=(c,l,o={})=>`<button data-x="${c}" class="${(o.on?'cur ':'')+(o.c||'')}"${o.dis?' disabled':''}${o.t?` title="${esc(o.t)}"`:''}>${l}</button>`;
const fila=(...b)=>`<div class="bfila">${b.flat().join('')}</div>`;
const tabla=(h,f,o={})=>`<table class="wt dgb ${o.c||''}">${h?`<tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>`:''}${f.map(r=>{const c=r.c||'',x=r.x?` data-x="${r.x}"`:'';return`<tr class="${c}${r.x?' clk':''}"${x}>${(r.f||r).map(d=>`<td>${d}</td>`).join('')}</tr>`}).join('')}</table>`;
const coma=(v,n=1)=>(+v).toFixed(n).replace('.',',');
const aviso=(t,c='')=>`<p class="bav ${c}">${t}</p>`;
const azar=n=>Math.floor(Math.random()*n);
const hecho=(k,v=1)=>{L.mem[k]=v};

/* ---- actualización mínima del DOM: conserva el foco y las barras que se están arrastrando ---- */
function morph(a,b){
  if(a.nodeType!==b.nodeType||a.nodeName!==b.nodeName){a.replaceWith(b.cloneNode(true));return}
  if(a.nodeType===3){if(a.data!==b.data)a.data=b.data;return}
  if(a.nodeType!==1)return;
  for(const t of[...a.attributes])if(!b.hasAttribute(t.name))a.removeAttribute(t.name);
  for(const t of b.attributes)if(a.getAttribute(t.name)!==t.value)a.setAttribute(t.name,t.value);
  const A=[...a.childNodes],B=[...b.childNodes];
  B.forEach((n,i)=>A[i]?morph(A[i],n):a.appendChild(n.cloneNode(true)));
  for(let i=B.length;i<A.length;i++)A[i].remove();
  if(a.nodeName==='SELECT'){const s=a.querySelector('option[selected]');const v=s?s.value:'';if(document.activeElement!==a&&a.value!==v)a.value=v}
  if(a.nodeName==='INPUT'&&document.activeElement!==a&&a.value!==b.getAttribute('value'))a.value=b.getAttribute('value')}
/* en pantallas angostas, los esquemas anchos se desplazan en lugar de achicar la letra */
const svw=h=>h.replace(/<svg viewBox="0 0 (\d+)[\s\S]*?<\/svg>/g,(m,w)=>+w>=520?'<div class="svw">'+m+'</div>':m);
function rx(el,html){if(el._h===html)return;el._h=html;const t=document.createElement(el.tagName);t.innerHTML=html;const A=[...el.childNodes],B=[...t.childNodes];B.forEach((n,i)=>A[i]?morph(A[i],n):el.appendChild(n.cloneNode(true)));for(let i=B.length;i<A.length;i++)A[i].remove()}

/* ---- ciclo de vida ---- */
const casoDe=D=>(L.casos||[])[D.caso]||{};
function tInit(){CPUSTOP=null;const D=L.D={fam:FAM,tab:L.mem.tab||L.tabs[0][0],caso:L.mem.caso||0,costs:[0,0,0],log:[],parte:{},parteOk:false,pmsg:'',seen:{},buf:[],seq:0,bsel:null,led:{dc:'g',run:'g'},cl:{},dm:{m:'V',r:null,n:null,tn:'r'},min:0};
  if(L.D0)Object.assign(D,L.D0(D));const c=casoDe(D);if(c.d)Object.assign(D,c.d(D));if(c.pre)c.pre(D)}
const tProc=dt=>{if(L.paso)L.paso(L.D,dt)};
function tPane(){const D=L.D;
  return`${L.casos&&L.casos.length>1?`<div class="bcasos" role="group" aria-label="Caso">${L.casos.map((c,i)=>X('caso:'+i,`${(L.mem.ok||{})[i]?'✓ ':''}${esc(c.n)}`,{on:D.caso===i})).join('')}</div>`:''}<div class="dgt" role="tablist">${L.tabs.map(([k,l])=>`<button data-x="tab:${k}" role="tab" class="${D.tab===k?'cur':''}">${l}</button>`).join('')}</div>${L.tabs.map(([k,l,f])=>`<div class="dgv bx1" data-dgv="${k}"${D.tab===k?'':' hidden'}>${f==='KOP'?segsHTML():`<div data-rx="${k}">${svw(f(D))}</div>`}</div>`).join('')}`}
const tLado=D=>L.lado?L.lado(D):cpuHTML(D);
function tDraw(){const D=L&&L.D;if(!D||!L.tabs)return;
  for(const el of document.querySelectorAll('[data-rx]')){const k=el.dataset.rx;if(k==='lado')rx(el,tLado(D));else{const t=L.tabs.find(z=>z[0]===k);if(t&&D.tab===k)rx(el,svw(t[2](D)))}}}
function tClick(t){const D=L.D;if(!D||!t.dataset.x)return false;const[c,a,b]=t.dataset.x.split(':');
  if(c==='tab'){D.tab=L.mem.tab=a;document.querySelectorAll('.dgt button').forEach(z=>z.classList.toggle('cur',z.dataset.x===t.dataset.x));document.querySelectorAll('[data-dgv]').forEach(v=>v.hidden=v.dataset.dgv!==a);if(L.alTab)L.alTab(a,D)}
  else if(c==='caso'){L.mem.caso=+a;L.mem.tab=null;render();return true}
  else if(c==='fam'){FAM=a;try{localStorage.setItem('boj-s7c-fam',a)}catch(e){}render();return true}
  else if(c==='reset'){render();toast('El caso vuelve a empezar');return true}
  else if(c==='buf'){D.bsel=+a;const e=D.buf.find(z=>z.n===D.bsel);if(e)D.seen['e_'+e.id]=1}
  else if(c==='acc'){const z=(casoDe(D).acts||L.acts).find(z=>z.id===a),k=typeof z.cost==='function'?z.cost(D):z.cost;D.min+=z.min||0;D.seen[a]=1;const r=z.fn(D);nota(D,z.l+': '+r,k);toast(r)}
  else if(c==='parte')tParte(D);
  else if(c==='dm'){D.dm.m=a;if(D.dm.r&&D.dm.n)medido(D)}
  else if(c==='pt'){const m=D.dm;if(m.tn==='r'){m.r=a;m.tn='n'}else{m.n=a;m.tn='r'}if(m.r&&m.n)medido(D)}
  else if(c==='sonda')D.dm.tn=a;
  else if(c==='ps')pasoDo(D,a,b);
  else if(c==='cl'){(D.cl[a]||(D.cl[a]={}))[t.dataset.x.split(':')[2]]=+t.dataset.x.split(':')[3]}
  else if(L.x)L.x(c,a,D,b,t);
  if(L.tabs)tDraw();return true}
function medido(D){const m=D.dm;D._inv=m.r===m.n;const v=L.mide(D,m.m,m.r,m.n);m.val=v;if(D._inv)return;D.seen['m_'+m.m+'_'+[m.r,m.n].sort().join('_')]=v;D.nmed=(D.nmed||0)+1}
function nota(D,t,c){D.log.push({t:simT,txt:t,cost:c});if(c!=null)D.costs[c]++}
function taller(o){return Object.assign({cpu:'',sym:{},rungs:[],ins:[],outs:[],sinTabla:!o.sym,proc:tProc,draw:tDraw,click:tClick,init:tInit,dg:{}},o)}
document.addEventListener('input',e=>{const t=e.target;if(!t.dataset||!t.dataset.xi||!L||!L.D)return;const D=L.D,k=t.dataset.xi,v=t.type==='range'||t.type==='number'?+t.value:t.value;D[k]=v;if(L.xi)L.xi(k,v,D);if(L.tabs)tDraw()});
document.addEventListener('keydown',e=>{const t=e.target;if((e.key==='Enter'||e.key===' ')&&t.dataset&&t.dataset.x&&t.tagName!=='BUTTON'&&L.click){e.preventDefault();L.click(t);paint()}});
const barra=(k,v,a,b,s,l)=>`<label class="bbar"><span>${l}</span><input type="range" min="${a}" max="${b}" step="${s}" value="${v}" data-xi="${k}"></label>`;
const elige=(k,v,ops,l)=>`<label class="bsel"><span>${l}</span><select data-xi="${k}">${ops.map(o=>{const[i,t]=Array.isArray(o)?o:[o,o];return`<option value="${esc(i)}"${String(i)===String(v)?' selected':''}>${esc(t)}</option>`}).join('')}</select></label>`;

/* ---- CPU con sus LED ---- */
const LEDF={'300':[['err','SF'],['bf','BF'],['dc','DC5V'],['frce','FRCE'],['run','RUN'],['stop','STOP']],'400':[['err','INTF'],['extf','EXTF'],['bf','BUS1F'],['bf2','BUS2F'],['frce','FRCE'],['run','RUN'],['stop','STOP']]};
const led=(s,l)=>`<span class="dled"><i data-s="${s||''}"></i>${l}</span>`;
const famHTML=D=>`<div class="dgfam" role="group" aria-label="Familia">${['300','400'].map(f=>X('fam:'+f,'S7-'+f,{on:D.fam===f})).join('')}</div>`;
function cpuHTML(D,o={}){const f=o.fam||D.fam,h=o.hw||HW[f],l=D.led,ps=D.ps||{};
  return`${L.fam?famHTML(D):''}<div class="s7rack f${f}"><div class="s7ps"><b>${f==='300'?'PS 307':'PS 407'}</b>${f==='300'?led(ps.dc24??'g','DC 24V'):led(ps.intf,'INTF')+led(ps.baf,'BAF')+led(ps.b1,'BATT1F')+led(ps.dc5??'g','DC 5V')+led(ps.dc24??'g','DC 24V')}</div>
   <div class="s7cpu"><div class="hd"><b>${h.cpu}</b><small>${h.ref}</small></div><div class="s7f"><div class="s7l">${(o.leds||LEDF[f]).map(([k,n])=>led(l[k],n)).join('')}</div>${o.sel?`<div class="s7sw" role="group" aria-label="Selector de modo">${['RUN','STOP','MRES'].map(m=>X('sel:'+m,m,{on:D.sel===m})).join('')}</div>`:''}</div></div>
   ${(D.mods||o.mods||[]).map(m=>`<div class="s7io"><div class="bmod"><b>${m.n}</b><small>${m.s||''}</small>${(m.leds||[]).map(([s,n])=>led(s,n)).join('')}</div>${m.ch?`<div class="leds"><span>${m.l||''}</span>${m.ch.map((v,i)=>`<span class="led"><i class="${v?'on':''}"></i>.${i}</span>`).join('')}</div>`:''}</div>`).join('')}</div>${o.pie||''}`}

/* ---- búfer de diagnóstico ---- */
const bufNota='<p class="hint">El evento 1 es el más nuevo. Selecciona un evento para ver sus detalles.</p>';
function bufHTML(D){const B=[...D.buf].reverse(),s=B.find(z=>z.n===D.bsel);
  return`<div class="s7mod"><div class="s7mh"><b>Información del módulo · Búfer de diagnóstico</b><em>ONLINE</em></div><div class="dgbs">${tabla(['N.º','Hora','Fecha','Evento'],B.map((z,i)=>({x:'buf:'+z.n,c:s===z?'cur':'',f:[i+1,hora(z.t),fecha(z.t),esc(z.es)]})))}</div>${s?`<div class="dgbd"><b>Detalles del evento ${B.indexOf(s)+1} de ${B.length} · ID de evento: 16# ${s.id}</b><p>${esc(s.es)}</p>${s.det.map(d=>`<p>${esc(d)}</p>`).join('')}</div>`:bufNota}</div>`}
const evt=(id,es,det,t)=>s7Ev({id,es,det:[].concat(det||[]),t});
const evRun=t=>s7RunEv(t);

/* ---- acciones, registro y parte ---- */
function accHTML(D,A){A=(A||casoDe(D).acts||L.acts||[]).filter(a=>!a.si||a.si(D));
  return`<div class="dga">${[...new Set(A.map(a=>a.c))].map(c=>`<div class="dgag"><small>${esc(c)}</small>${A.filter(a=>a.c===c).map(a=>X('acc:'+a.id,esc(a.l)+(a.min?` <em>${a.min} min</em>`:''),{c:D.seen[a.id]?'ya':''})).join('')}</div>`).join('')}</div>`}
const regHTML=D=>`<div class="dglog"><h4>Registro <small>· justificadas ${D.costs[1]} · a ciegas ${D.costs[2]}${D.min?' · '+D.min+' min':''}</small> <button class="mini dgrs" data-x="reset">Empezar de nuevo</button></h4><ol>${D.log.slice().reverse().map(e=>`<li class="c${e.cost??''}"><code>${hora(e.t).slice(0,8)}</code> ${esc(e.txt)}</li>`).join('')||'<li>Todavía no hiciste nada.</li>'}</ol></div>`;
const parteDe=D=>casoDe(D).parte||L.parte||[];
function tParteHTML(D){const P=parteDe(D);return`<div class="parte"><p class="hint">Completa el parte con lo que comprobaste, no con lo que supones.</p>${P.map(f=>`<label><span>${f.l}</span><select data-gd="${f.k}"><option value="">— elige —</option>${qOrd(L.id+'|'+D.caso+'|'+f.k,0,f.ops.length).map(i=>`<option value="${i}"${D.parte[f.k]===i?' selected':''}>${esc(f.ops[i])}</option>`).join('')}</select></label>`).join('')}<div class="remb"><button data-x="parte">Cerrar el parte</button></div>${D.pmsg?`<p class="dgpr">${D.pmsg}</p>`:''}</div>`}
function tParte(D){const P=parteDe(D),nm=f=>f.l.replace(/<[^>]+>/g,''),miss=P.filter(f=>D.parte[f.k]==null),v=casoDe(D).valid||L.valid;
  if(miss.length){D.pmsg='Falta completar: '+miss.map(nm).join(' · ');return}
  const bad=P.filter(f=>D.parte[f.k]!==f.ok);
  if(bad.length){D.pmsg=`<b>Todavía no.</b> Revisa: ${bad.map(nm).join(' · ')}. Vuelve a la evidencia.`;return}
  const r=v?v(D):true;if(r!==true){D.pmsg='<b>El diagnóstico es correcto</b>, pero falta: '+(r||'resolver y validar la reparación')+'.';return}
  D.parteOk=true;(L.mem.ok||(L.mem.ok={}))[D.caso]=1;if(!D.costs[2])(L.mem.limpio||(L.mem.limpio={}))[D.caso]=1;
  D.pmsg=`<b>Parte cerrado.</b> ${D.costs[2]?`Hiciste ${D.costs[2]} intervención(es) a ciegas: la causa es correcta, pero revisa el camino.`:'Diagnóstico confirmado con evidencia.'}`;nota(D,'Parte cerrado')}
const okCaso=i=>!!(L.mem.ok||{})[i],limpio=i=>!!(L.mem.limpio||{})[i];

/* ---- multímetro: puntos en un esquema SVG ---- */
const pt=(D,id,x,y,l='',o={})=>{const m=D.dm,c=m.r===id?'pr':m.n===id?'pn':'';return`<g class="bpt ${c}" data-x="pt:${id}" tabindex="0" role="button" aria-label="Punto de medida ${esc(l||id)}"><circle cx="${x}" cy="${y}" r="9"/>${l?`<text x="${x+(o.dx??0)}" y="${y+(o.dy??-14)}" text-anchor="${o.a||'middle'}" class="pls">${esc(l)}</text>`:''}</g>`};
const DMN={V:'V ⎓',O:'Ω',A:'mA'};
function dmHTML(D,modos=['V','O']){const m=D.dm;return`<div class="dmm"><div class="dmd"><b>${m.val==null?'— — —':esc(m.val)}</b><small>${DMN[m.m]}</small></div><div>${fila(modos.map(k=>X('dm:'+k,DMN[k],{on:m.m===k})),X('sonda:r','Punta roja'+(m.r?'':' sin poner'),{on:m.tn==='r',c:'pr'}),X('sonda:n','Punta negra'+(m.n?'':' sin poner'),{on:m.tn==='n',c:'pn'}))}<p class="hint">Haz clic en un punto del esquema para apoyar la punta marcada.</p></div></div>`}

/* ---- clasificador: cada ítem va a una categoría y explica por qué ---- */
function clasHTML(D,k,items,cats){const R=D.cl[k]||{};const bien=items.filter((z,i)=>R[i]===z[1]).length;
  return`<div class="bclas">${items.map((z,i)=>{const r=R[i],ok=r===z[1];return`<div class="${r==null?'':ok?'si':'no'}"><p>${z[0]}</p><span>${cats.map((c,j)=>`<button data-x="cl:${k}:${i}:${j}" class="${r===j?'cur':''}">${c}</button>`).join('')}</span>${r!=null?`<small>${ok?'Correcto. ':'No. '}${z[2]}</small>`:''}</div>`}).join('')}<p class="hint">Bien clasificados: ${bien} de ${items.length}</p></div>`}
const clasOk=(D,k,items)=>items.every((z,i)=>(D.cl[k]||{})[i]===z[1]);

/* ---- procedimientos: L.pasos={clave:[{id,l,h,req:(S,D)=>true|'por qué no',fx,op}]}. Los pasos se muestran desordenados; op = trampa u opcional ---- */
const hash=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))%9973;return h};
function pasosHTML(D,k){const P=[...L.pasos[k]].sort((a,b)=>hash(k+a.id)-hash(k+b.id)),S=(D.pr||{})[k]||{},m=(D.prm||{})[k];
  return`<div class="bproc">${P.map(p=>X(`ps:${k}:${p.id}`,(S[p.id]?`<b>${S[p.id]}</b> `:'')+p.l,{dis:!!S[p.id],c:S[p.id]?'ya':''})).join('')}</div>${m?aviso(m[0],m[1]):''}`}
function pasoDo(D,k,id){const P=L.pasos[k],p=P.find(z=>z.id===id),S=(D.pr||(D.pr={}))[k]||(D.pr[k]={}),M=D.prm||(D.prm={}),r=p.req?p.req(S,D):true;
  if(r!==true){M[k]=[r,'mal'];(D.prx||(D.prx={}))[k]=1;nota(D,r.replace(/<[^>]+>/g,''),2);return}
  S[id]=Object.keys(S).length+1;M[k]=[p.h||'Hecho.','bien'];nota(D,p.l.replace(/<[^>]+>/g,''),1);if(p.fx)p.fx(D,S);
  if(P.every(z=>z.op||S[z.id])){hecho('ps_'+k);if(!(D.prx||{})[k])hecho('pl_'+k)}}
const falta=(S,ids,t)=>ids.every(i=>S[i])||t;

/* ---------- módulo A · método y seguridad ---------- */
/* cinta simple, sin recetas: la usan varias lecciones */
const cintaSVG=(D,o={})=>{const on=!!get('Q124.0'),x=Math.round((D.pos||0)*356);return`<svg viewBox="0 0 640 210" role="img" aria-label="Cinta transportadora y su tablero">
 <rect x="6" y="8" width="196" height="194" rx="8" class="plb"/><text x="16" y="28" class="plt">Tablero</text>
 <rect x="18" y="42" width="82" height="42" rx="4" class="bbx ${get('I124.4')?'on':'er'}"/><text x="59" y="60" class="plsb" text-anchor="middle">Q1</text><text x="59" y="76" class="pls" text-anchor="middle">${get('I124.4')?'cerrado':'disparado'}</text>
 <rect x="108" y="42" width="82" height="42" rx="4" class="bbx ${on?'on':''}"/><text x="149" y="60" class="plsb" text-anchor="middle">K1</text><text x="149" y="76" class="pls" text-anchor="middle">${on?'cerrado':'abierto'}</text>
 <circle cx="56" cy="122" r="12" class="plh ${get('Q124.1')?'hg':''}"/><text x="56" y="150" class="pls" text-anchor="middle">marcha</text><circle cx="148" cy="122" r="12" class="plh ${get('Q124.2')?'hr':''}"/><text x="148" y="150" class="pls" text-anchor="middle">Q1 disparado</text>
 <text x="18" y="186" class="pls">${o.pie||'Presiona Marcha a la derecha'}</text>
 <text x="222" y="28" class="plt">Cinta</text><text x="222" y="50" class="pls">${D.stop?'Parada: la CPU no da órdenes':on?'En movimiento':'Detenida'} · piezas completas: ${D.tras||0}</text>
 <g transform="translate(222,130)"><rect width="400" height="22" rx="11" class="plc"/>${[20,80,140,200,260,320,380].map(c=>`<circle cx="${c}" cy="11" r="7" class="plr"/>`).join('')}<rect x="${x}" y="-26" width="30" height="26" rx="3" class="plp"/>${D.traba?`<text x="${x+15}" y="-34" class="plsb" text-anchor="middle">trabada</text>`:''}<g transform="translate(380,-44)"><rect width="16" height="26" rx="3" class="pld"/><circle cx="8" cy="7" r="3.5" class="plsl ${get('I124.2')?'on':''}"/><text x="8" y="-6" class="pls" text-anchor="middle">B1</text></g></g></svg>`};
function cintaPaso(D,dt){put('I124.4',D.q1===false?0:1);
  if(get('Q124.0')&&!D.stop){if(D.traba){D.tr=(D.tr||0)+dt;if(D.tr>1500){D.q1=false;D.tr=0;D.disp=(D.disp||0)+1;nota(D,'Q1 se disparó otra vez: el motor no puede mover la cinta')}}else D.pos=Math.min(1,(D.pos||0)+dt/2400)}
  if(D.pos>=1){D.wait=(D.wait||0)+dt;if(D.wait>1200){D.pos=0;D.wait=0;D.tras=(D.tras||0)+1;D.trasOk=(D.trasOk||0)+1}}put('I124.2',D.pos>=1?1:0)}
const modCinta=()=>[{n:'DI 124',ch:[0,1,2,3,4,5,6,7].map(i=>get('I124.'+i))},{n:'DO 124',ch:[0,1,2,3,4,5,6,7].map(i=>get('Q124.'+i))}];
const CINTA_BASE=()=>({sym:Object.fromEntries(Object.entries(CINTA_SYM).filter(([k])=>k[0]!=='M')),rungs:CINTA_R(),ins:[pb('I124.0','Marcha','g'),pb('I124.1','Paro','r',{wire:'NC'}),sens('I124.2','B1 pieza al final'),sens('I124.4','Q1 cerrado')],outs:OUTS_S7,trace:['I124.0','I124.1','I124.2','I124.4','Q124.0'],lado:D=>cpuHTML(D,{mods:modCinta()})});

/* 1 · los primeros cinco minutos */
const DONDE=['Proceso: la mecánica o el producto','Campo: cable, pulsador o sensor','Módulo del PLC','Programa de la CPU','Red PROFIBUS'];
const A1=(D)=>[
 {id:'zona',c:'Sin riesgo para la máquina',l:'Comprobar que no haya nadie en la zona',min:1,cost:0,fn:D=>'Zona despejada. Un compañero queda junto al paro de emergencia'},
 {id:'oper',c:'Sin riesgo para la máquina',l:'Preguntar al operador',min:1,cost:0,fn:D=>casoDe(D).oper},
 {id:'led',c:'Sin riesgo para la máquina',l:'Fotografiar los LED de la CPU y de las entradas',min:1,cost:0,fn:D=>casoDe(D).leds},
 {id:'mirar',c:'Sin riesgo para la máquina',l:'Recorrer la cinta mirando y escuchando',min:1,cost:0,fn:D=>casoDe(D).mirar},
 {id:'med',c:'Medir',l:'Medir 24 V en el pulsador de marcha, con Marcha presionado',min:2,cost:0,fn:D=>D.caso===1?'Entrada del pulsador: 0 V. En la bornera del tablero, del otro lado del cable: 24 V':'24 V antes y 24 V después del contacto: el pulsador trabaja bien'},
 {id:'buf',c:'Medir',l:'Leer el búfer de diagnóstico con STEP 7',min:3,cost:0,fn:D=>D.caso===2?'El evento más nuevo: STOP debido a error de programación, número de FC 10. El programa pidió un dato que no existe':'Sin eventos nuevos desde el último arranque, hace tres días'},
 {id:'rep',c:'Intervenir',l:'Reponer el guardamotor Q1',min:1,cost:D=>D.caso===0&&D.seen.mirar&&D.seen.zona?1:2,fn:D=>{if(D.q1!==false)return'Q1 ya estaba cerrado: no cambió nada';D.q1=true;D.disp=0;return'Q1 cerrado. El piloto rojo se apagó'}},
 {id:'lib',c:'Intervenir',l:'Bloquear Q0, retirar lo que traba la cinta y desbloquear',min:4,cost:D=>D.caso===0&&D.seen.mirar?1:2,fn:D=>{if(!D.traba)return'Bloqueaste la cinta, pero no había nada trabado';D.traba=false;return'Sacaste un fleje de embalaje enrollado en el rodillo. El rodillo gira libre'}},
 {id:'borne',c:'Intervenir',l:'Bloquear Q0 y apretar el borne del pulsador de marcha',min:3,cost:D=>D.caso===1&&D.seen.med?1:2,fn:D=>{const f=btn('I124.0').cutOn;btn('I124.0').cutOn=false;return f?'El cable estaba suelto. Queda firme, y hay 24 V en el pulsador':'El borne ya estaba firme'}},
 {id:'run',c:'Intervenir',l:'Pasar la CPU de STOP a RUN, «a ver si vuelve»',min:1,cost:D=>D.caso===2?2:2,fn:D=>D.caso===2?'La CPU entra en RUN y vuelve a STOP en un segundo. Ahora el búfer tiene más eventos y el primero quedó más lejos':'La CPU ya estaba en RUN: no cambió nada'},
 {id:'mod',c:'Intervenir',l:'Cambiar el módulo de entradas',min:25,cost:2,fn:D=>'Media hora después, el síntoma es el mismo'}];
LS.push(taller({...CINTA_BASE(),id:'primeros',n:'Los primeros cinco minutos',title:'Los primeros cinco minutos: tres llamadas, un mismo orden',
key:'Son las 02:40. Suena el teléfono tres veces en la misma semana, y las tres veces la frase es la misma: «la cinta no arranca». En cada llamada la causa está en un lugar distinto. <b>Lo que miras primero decide cuánto tardas</b>, y lo que tocas sin mirar puede borrar la evidencia.',
casos:[{n:'Llamada 1',d:()=>({q1:false,traba:true,pos:.4}),pre:D=>{btn('I124.0').cutOn=false;btn('I124.0').wire='NO'},oper:'«Se frenó sola con una caja en el medio. Encendió la luz roja. Ya la quise arrancar cinco veces»',leds:'CPU en RUN, sin LED rojos. I124.4 apagado (Q1) y Q124.2 encendido (piloto rojo)',mirar:'El rodillo de cola está caliente y tiene un fleje de plástico enrollado. La cinta no se mueve con la mano',
   parte:[{k:'d',l:'¿En qué parte está la falla?',ops:DONDE,ok:0},{k:'c',l:'Causa',ops:['Q1 está mal ajustado','Un fleje frena el rodillo y el motor se sobrecarga','El programa no activa la salida'],ok:1},{k:'p',l:'¿Qué prueba lo demostró?',ops:['Que Q1 cerró al reponerlo','Que, sin el fleje, la cinta completó una pieza sin disparar Q1','Que el piloto rojo se apagó'],ok:1}],valid:D=>D.trasOk>0&&!D.traba||'retirar la traba, reponer Q1, presionar Marcha y completar una pieza'},
  {n:'Llamada 2',d:()=>({pos:0}),pre:D=>{btn('I124.0').cutOn=true},oper:'«Presiono Marcha y no hace nada. No hay ninguna luz roja. Anoche lavaron el sector»',leds:'CPU en RUN, sin LED rojos. I124.1 e I124.4 encendidos. Al presionar Marcha, I124.0 no enciende',mirar:'Todo quieto y frío. La caja de pulsadores está abierta, con agua adentro',
   parte:[{k:'d',l:'¿En qué parte está la falla?',ops:DONDE,ok:1},{k:'c',l:'Causa',ops:['El cable que alimenta el pulsador está suelto','El módulo de entradas se quemó con el agua','El programa pide otra condición'],ok:0},{k:'p',l:'¿Qué dato descartó el módulo y el programa?',ops:['Que la CPU estaba en RUN','Que al pulsador no le llegaban los 24 V','Que el operador no vio luces'],ok:1}],valid:D=>D.trasOk>0||'apretar el borne y completar una pieza'},
  {n:'Llamada 3',d:()=>({stop:'x',led:{err:'r',dc:'g',stop:'a'},pos:.6}),pre:D=>{btn('I124.0').cutOn=false;CPUSTOP='STOP'},oper:'«Cambié de producto en la pantalla y se paró todo. La pantalla dice que no hay conexión»',leds:'CPU en STOP, con SF encendido. Todas las salidas apagadas',mirar:'Todo quieto. No hay nada trabado ni caliente',
   parte:[{k:'d',l:'¿En qué parte está la falla?',ops:DONDE,ok:3},{k:'c',l:'¿Qué detuvo la línea?',ops:['Un sensor en mal estado','La propia CPU, por un error de programación','El guardamotor'],ok:1},{k:'p',l:'¿Qué haces ahora?',ops:['Pasar a RUN hasta que se quede','Cambiar la CPU','Seguir el error con el búfer y las pilas antes de rearrancar'],ok:2}],valid:D=>!!D.seen.buf||'leer el búfer de diagnóstico'}],
D0:()=>({pos:0,tras:0,trasOk:0}),paso:cintaPaso,
tabs:[['planta','Planta',D=>cintaSVG(D)+`<p><b>Reloj de la guardia: ${D.min} min.</b> Cada acción gasta tiempo. Las que no cambian nada en la máquina van primero.</p>`+accHTML(D,A1(D))+regHTML(D)],['kop','Programa','KOP'],['parte','Parte de guardia',tParteHTML]],
acts:A1(),
ms:[['En la llamada 1, <b>antes de intervenir</b>: zona, operador, LED y recorrido',()=>L.D.caso===0&&['zona','oper','led','mirar'].every(k=>L.D.seen[k])&&!L.D.costs[2]],
 ['Cierra la llamada 1 sin intervenciones a ciegas',()=>limpio(0)],['Cierra la llamada 2 sin intervenciones a ciegas',()=>limpio(1)],
 ['Cierra la llamada 3 sin pasar la CPU a RUN',()=>limpio(2)],
 ['Cierra cualquiera de las tres en <b>12 minutos o menos</b> de reloj',()=>L.D.parteOk&&L.D.min<=12]],
q:[['La CPU está en RUN, sin LED rojos, y la cinta no arranca. ¿Por dónde empiezas?',['Por el búfer de diagnóstico, que registra todo','Por la condición que falta: permisos y señales','Por cargar otra vez el programa del respaldo'],1,'Con la CPU en RUN, el programa se está ejecutando. Lo habitual es que falte una condición del proceso o del campo.'],
 ['Repones un guardamotor y la cinta arranca. ¿La falla está resuelta?',['Sí: si arranca, la causa ya desapareció','No: falta saber por qué se disparó','Solo si la CPU no tiene LED rojos'],1,'El guardamotor es la consecuencia. Si la causa sigue, vuelve a disparar y el motor se calienta cada vez más.'],
 ['El LED de la entrada I124.0 no enciende al presionar Marcha. ¿Qué queda descartado?',['El cable y el pulsador de la marcha','El programa: la señal no llega','La alimentación de 24 V del tablero'],1,'El programa trabaja con lo que le entrega el módulo. Si el LED del borne está apagado, la falla está antes: pulsador, cable o alimentación.'],
 ['¿Cuál de estas acciones puede borrar evidencia?',['Fotografiar los LED antes de tocar','Preguntar al operador qué vio','Cortar y reponer la alimentación'],2,'Un corte reinicia la CPU, agrega eventos al búfer y, en equipos sin MMC ni batería, puede perder datos o el programa.'],
 ['¿Por qué se pregunta si alguien ya probó algo?',['Para saber a quién hay que culpar','Porque la falla puede no ser la original','Porque el parte de guardia lo exige'],1,'Un puente olvidado, un selector movido o un reinicio cambian el síntoma. Hay que saberlo antes de razonar.']],
th:()=>`<h3>Cinco minutos, siempre en el mismo orden</h3><table class="tbl2"><tr><th>Minuto</th><th>Qué haces</th><th>Qué te dice</th></tr><tr><td>1</td><td>Seguridad: personas, cargas suspendidas, presión</td><td>Si puedes acercarte</td></tr><tr><td>2</td><td>Operador: qué pasó justo antes y qué se tocó</td><td>El síntoma y la hora</td></tr><tr><td>3</td><td>Mirar sin tocar: LED, pilotos, protecciones</td><td>RUN o STOP, módulo o campo</td></tr><tr><td>4</td><td>Dividir el problema</td><td>En RUN, qué condición falta. En STOP, quién detuvo la CPU</td></tr><tr><td>5</td><td>Elegir la prueba que más descarta</td><td>El próximo paso</td></tr></table>
<h3>RUN y STOP son dos búsquedas distintas</h3><p>Con la CPU en <b>RUN</b>, el programa trabaja y espera algo: un sensor, una protección, un permiso. Con la CPU en <b>STOP</b>, el programa no se ejecuta: no sirve revisar sensores. Primero se busca quién la detuvo, y eso está en el búfer de diagnóstico.</p>
<h3>Dos reglas que ahorran horas</h3><p><b>La salida en 1 no prueba que el motor gire.</b> Solo prueba que la lógica dio la orden. <b>La entrada en 0 no prueba que el sensor esté mal.</b> Puede faltar el cable, la alimentación o la pieza.</p>`,
tia:'En los primeros cinco minutos STEP 7 casi no hace falta. Cuando lo abras, empieza por <b>Sistema de destino › Diagnóstico/configuración › Información del módulo</b>: dice el estado de la CPU y guarda el búfer.',
err:'Reponer la protección y presionar Marcha varias veces seguidas. Cada intento calienta el motor y, si la causa sigue, la falla vuelve peor. En la llamada 1 puedes comprobarlo: repón Q1 sin retirar el fleje.'}));

/* 2 · el método BOJ en cinco pasos */
const CAD2=[['bit','Bit Q124.4 en la tabla'],['led','LED del canal'],['mod','Borne del módulo'],['x2','Bornera X2'],['con','Conector en campo'],['bob','Bobina de Y1'],['val','Aire a la salida de la válvula']];
const FAL2=['el programa: no se cumple un permiso','el canal del módulo','la tensión de carga del módulo','el cable interno del tablero','el cable de campo','el conector de la electroválvula','la válvula: la bobina recibe tensión, pero el carrete no se mueve','el cilindro'];
const nue2=D=>{let k;do k=azar(8);while(k===D.corte);D.corte=k;D.med={};D.n2=0;D.res=null};
const CLAS2=[['La CPU pasa a STOP cada dos o tres días',0,'Es lo que se ve. No dice por qué ocurre.'],['El programa leyó el DB 10 fuera de su longitud',1,'Provocó la parada, pero ¿por qué leyó fuera?'],['La pantalla deja escribir la receta 9 y solo existen ocho',2,'Si se limita la entrada, no vuelve a ocurrir.'],['El guardamotor de la bomba se dispara cada tres semanas',0,'Es el hecho observado.'],['El motor toma 10 % más de corriente que la nominal',1,'Explica el disparo. Falta saber por qué se sobrecarga.'],['El filtro de aspiración no está en el plan de mantenimiento',2,'Agregar la limpieza al plan evita la próxima parada.']];
const COIN2={motor:['Arranques del motor principal',[6,21,38,52,70,88]],receta:['Cambios de receta',[12,45,80]],turno:['Cambios de turno',[2,50,97]],lluvia:['Horas de mayor calor',[40,43,46,49]]};
const CAI2=[7,22,39,53,71,89];
LS.push(taller({id:'metodo',n:'El método BOJ en cinco pasos',title:'El método BOJ: descartar la mitad en cada prueba',
key:'La prensa no baja. Entre el programa y el cilindro hay <b>ocho tramos</b> donde la orden puede perderse. Si los revisas en orden, puedes necesitar siete pruebas. Si mides siempre en el medio, <b>alcanzan tres</b>. Aquí lo compruebas con fallas que cambian de lugar cada vez.',
D0:D=>{const o={racha:L.mem.racha||0,coin:null,orden:null};nue2(o);return o},
tabs:[['mitad','Buscar por mitades',D=>{const M=D.med;return`<p>La orden sale del programa y tiene que llegar al cilindro. Haz clic en un punto para medir. Después, elige el tramo que falla.</p>
 <svg viewBox="0 0 700 190" role="img" aria-label="Camino de la orden, del programa al cilindro">${Array.from({length:8},(_,i)=>{const x=10+i*86,ult=i===7;const sel=D.res===i;return`<g class="bcl" data-x="tramo:${i}" tabindex="0" role="button" aria-label="Elegir el tramo ${i+1}"><rect x="${x+4}" y="70" width="70" height="46" rx="6" class="bbx ${sel?(i===D.corte?'on':'er'):''}"/><text x="${x+39}" y="90" class="plsb" text-anchor="middle">${i+1}</text><text x="${x+39}" y="106" class="plsm" text-anchor="middle">${['lógica','canal','carga','tablero','cable','conector','válvula','cilindro'][i]}</text></g>`}).join('')}
 ${CAD2.map(([k,l],i)=>{const x=93+i*86-1,v=M[i];return`<line x1="${x-6}" y1="93" x2="${x+6}" y2="93" class="bw"/><g class="bpt" data-x="medir:${i}" tabindex="0" role="button" aria-label="${l}"><circle cx="${x}" cy="93" r="9" ${v==null?'':`fill="${v?'#2ecc71':'#d93025'}"`}/><text x="${x}" y="${i%2?150:46}" class="pls" text-anchor="middle">${l.split(' ').slice(0,2).join(' ')}</text><text x="${x}" y="${i%2?165:60}" class="pls" text-anchor="middle">${l.split(' ').slice(2).join(' ')}</text></g>`}).join('')}</svg>
 <p><b>Mediciones: ${D.n2}</b> · Seguidas con tres o menos: ${D.racha}</p>${D.res==null?'<p class="hint">Verde: la orden llega hasta ahí. Rojo: ya no llega. El tramo que falla está entre el último verde y el primer rojo.</p>':D.res===D.corte?aviso(`<b>Encontrado.</b> La falla está en ${FAL2[D.corte]}. ${D.n2<=3?'Alcanzaron '+D.n2+' mediciones.':'Usaste '+D.n2+' mediciones. Con el punto medio alcanzan tres.'}`,'bien'):aviso('Ese tramo no es. Mira dónde está el último punto verde.','mal')}${fila(X('otra','Otra falla'))}`}],
 ['coin','Intermitente: buscar la coincidencia',D=>{const c=D.coin&&COIN2[D.coin];return`<p>Una estación ET 200M se cae varias veces por turno y vuelve sola. Cuando llegas, funciona. Compara las caídas del búfer con otros registros de la planta.</p>
 <svg viewBox="0 0 680 130" role="img" aria-label="Línea de tiempo de las caídas"><text x="10" y="22" class="plsb">Caídas de la estación 4 (búfer)</text><line x1="20" y1="44" x2="660" y2="44" class="bw"/>${CAI2.map(t=>`<rect x="${18+t*6.4}" y="32" width="6" height="24" class="lr1"/>`).join('')}${c?`<text x="10" y="82" class="plsb">${c[0]}</text><line x1="20" y1="104" x2="660" y2="104" class="bw"/>${c[1].map(t=>`<rect x="${18+t*6.4}" y="92" width="6" height="24" class="la1"/>`).join('')}`:''}</svg>
 ${fila(Object.keys(COIN2).map(k=>X('coin:'+k,COIN2[k][0],{on:D.coin===k})))}${D.coin?aviso(D.coin==='motor'?'<b>Coinciden las seis.</b> Cada caída ocurre un instante después de un arranque del motor. Lo siguiente es medir los 24 V <b>en los bornes de la estación</b> mientras arranca: si bajan, la causa es la alimentación.':'No hay relación: las horas no coinciden. Prueba con otro registro.',D.coin==='motor'?'bien':'ojo'):''}`}],
 ['raiz','Síntoma, causa y raíz',D=>'<p>Dos fallas reales, seis frases. Di qué es cada una.</p>'+clasHTML(D,'r',CLAS2,['Síntoma','Causa inmediata','Causa raíz'])]],
lado:D=>`<h3>Los cinco pasos</h3><ol class="bpasos">${['<b>Definir el síntoma</b>: qué, cuándo y en qué condición','<b>Ubicar el proceso</b>: qué movimiento falta y qué permisos necesita','<b>Verificar las señales</b>: sensor, LED del módulo y tabla','<b>Analizar el PLC</b>: LED, búfer, bloque en observación','<b>Confirmar</b>: corregir una sola cosa y repetir la condición'].map(t=>`<li>${t}</li>`).join('')}</ol>`,
x(c,a,D){if(c==='medir'){if(D.med[a]==null){D.n2++;D.med[a]=+a<D.corte?1:0}}
 else if(c==='tramo'){if(!D.n2)return toast('Primero mide: no adivines');const y=D.res===D.corte;D.res=+a;if(+a===D.corte){if(!y){D.racha=D.n2<=3?D.racha+1:0;L.mem.racha=D.racha;hecho('hallada')}}else{D.racha=0;L.mem.racha=0}}
 else if(c==='otra')nue2(D);else if(c==='coin'){D.coin=a;if(a==='motor')hecho('coin')}},
ms:[['Encuentra el tramo que falla, con las mediciones que necesites',()=>L.mem.hallada],['Encuentra <b>tres fallas seguidas</b> con tres mediciones o menos cada una',()=>(L.mem.racha||0)>=3],['En la falla intermitente, encuentra con qué coincide',()=>L.mem.coin],['Separa síntoma, causa inmediata y causa raíz en las seis frases',()=>clasOk(L.D,'r',CLAS2)]],
q:[['Una salida no llega al motor y hay ocho tramos posibles. ¿Dónde mides primero?',['En el primero, para ir en orden','En el medio del camino','En el motor, porque es el que falla'],1,'La medición del medio descarta cuatro tramos de una sola vez, sin importar el resultado.'],
 ['Cambiaste un cable y la falla sigue. ¿Qué haces con ese cambio?',['Dejarlo, porque el cable nuevo es mejor','Anotarlo y deshacerlo antes de seguir','Cambiar también el módulo, por las dudas'],1,'Si dejas cada intento, al final no sabes qué cambió ni si agregaste otra falla.'],
 ['¿Cuándo se confirma la causa de una falla?',['Cuando la máquina vuelve a arrancar sola','Al corregir una cosa y repetir sin que vuelva','Cuando ya se cambió el componente sospechoso'],1,'La máquina puede arrancar por otra razón. Repetir la condición es la única prueba.'],
 ['Una falla aparece a las 6:02, 14:03 y 22:01 todos los días. ¿Qué te dice?',['Que el reloj de la CPU tiene un problema','Que algo pasa en el cambio de turno','Que falta un OB de alarma horaria'],1,'Los componentes no conocen el horario. La coincidencia reduce la búsqueda a unos minutos, tres veces por día.']],
th:()=>`<h3>Por qué funciona el punto medio</h3><table class="tbl2"><tr><th>Tramos posibles</th><th>En orden, en el peor caso</th><th>Por mitades</th></tr><tr><td>8</td><td>7 pruebas</td><td>3 pruebas</td></tr><tr><td>16</td><td>15 pruebas</td><td>4 pruebas</td></tr><tr><td>64</td><td>63 pruebas</td><td>6 pruebas</td></tr></table><p>El medio no siempre es el punto ideal. Antes de elegir una prueba, piensa tres cosas: <b>cuánto descarta, cuánto tarda y qué riesgo tiene</b>. Mirar el bit de la salida en la tabla tarda un minuto y separa todo el programa del resto.</p>
<h3>Tres tipos de falla, tres estrategias</h3><table class="tbl2"><tr><th>Tipo</th><th>Cómo se busca</th></tr><tr><td>Permanente</td><td>Se mide y se divide a la mitad</td></tr><tr><td>Intermitente</td><td>Se registra la hora de cada evento y se busca con qué coincide</td></tr><tr><td>Transitoria</td><td>Se junta la evidencia, se deja un registro preparado y se avisa. No se inventa una causa</td></tr></table>
<h3>Hasta dónde preguntar «¿por qué?»</h3><p>Hasta que la respuesta sea algo que puedas <b>cambiar para que no se repita</b>: un límite, un ajuste, un plan de limpieza. Si te detienes en la causa inmediata, la falla vuelve.</p>`,
tia:'Para registrar una intermitente, la <b>tabla de variables</b> con disparo y la hora del <b>búfer de diagnóstico</b> son las dos herramientas más rápidas. El búfer ya trae fecha y hora de cada caída de una estación.',
err:'Cambiar varias cosas a la vez porque «así se gana tiempo». La máquina arranca, nadie sabe qué la reparó y la próxima guardia empieza de cero.'}));

/* 3 · bloqueo y lo que nunca se fuerza */
const CLAS3=[['Detector de pieza en la entrada de la cinta',0,'Es una señal de proceso. Se puede probar con la zona despejada y alguien mirando.'],['Paro de emergencia',1,'Protege personas. No se puentea ni se fuerza nunca.'],['Salida de una bomba, con válvulas abiertas y alguien al lado',0,'Es una prueba normal si la bomba puede girar sin daño.'],['Aviso de guarda cerrada',1,'Forzarla no hace segura la guarda: solo le miente al PLC.'],['Sensor de nivel que llena un tanque de agua de proceso',0,'Es de proceso, pero vigila el tanque mientras pruebas: puede desbordar.'],['Presostato de sobrepresión de una caldera',1,'Protege contra una explosión. Se prueba con la instalación detenida y con el procedimiento de la planta.'],['Cortina de luz de una prensa',1,'Protege personas. Si molesta, se corrige la causa, no se anula.'],['Señal que no sabes si es de seguridad',1,'Ante la duda, se trata como de seguridad hasta verla en el plano.']];
const E3=D=>({q0:D.q0,v0:D.v0});
LS.push(taller({id:'seguridad',n:'Bloqueo y lo que nunca se fuerza',title:'Bloqueo de energías y señales que nunca se fuerzan',
key:'Tienes que cambiar el sensor de fin de carrera de la prensa: <b>la mano va a quedar debajo del cilindro</b>. El PLC en STOP no alcanza, y el paro de emergencia tampoco. Deja la máquina sin ninguna energía, demuéstralo y después interviene. En el simulador puedes equivocarte; en la planta, no.',
D0:()=>({q0:true,v0:true,bar:6,bus:325,cq:false,cv:false,apoyo:false,carga:'arriba',aviso:false,par:false,dmmv:0,acc:'',comp:0,fin:false}),
paso(D,dt){if(!D.q0&&D.bus>0)D.bus=Math.max(0,D.bus-dt*D.bus/4200-dt/900);else if(D.q0)D.bus=325;
 if(D.q0===false&&D.carga!=='cayó'){D.comp+=dt;if(D.comp>14000&&!D.cq&&!D.fin){D.q0=true;D.comp=0;D.acc='Un compañero vio el seccionador abierto, sin candado, y lo cerró para «ayudar». La máquina volvió a tener tensión.';hecho('sincandado');nota(D,'Alguien cerró Q0: no tenía candado',2)}}
 if(D.v0===true&&D.bar<6&&!D.purga)D.bar=6},
tabs:[['loto','Dejar sin energía',D=>`<svg viewBox="0 0 660 236" role="img" aria-label="Prensa, seccionador, válvula de aire y variador">
 <rect x="8" y="8" width="210" height="220" rx="8" class="plb"/><text x="18" y="28" class="plt">Tablero</text>
 <rect x="20" y="42" width="86" height="60" rx="5" class="bbx ${D.q0?'er':'on'}"/><text x="63" y="62" class="plsb" text-anchor="middle">Q0</text><text x="63" y="78" class="pls" text-anchor="middle">${D.q0?'CERRADO':'abierto'}</text><text x="63" y="94" class="pls" text-anchor="middle">${D.cq?'🔒 candado':'sin candado'}</text>
 <rect x="118" y="42" width="90" height="60" rx="5" class="bbx ${D.bus>5?'er':'on'}"/><text x="163" y="62" class="plsb" text-anchor="middle">Variador</text><text x="163" y="78" class="pls" text-anchor="middle">bus de CC</text><text x="163" y="95" class="plsb" text-anchor="middle">${Math.round(D.bus)} V</text>
 <text x="18" y="134" class="pls">Multímetro en la salida de Q0:</text><text x="18" y="154" class="plsb">${D.dmm||'sin medir'}</text><text x="18" y="178" class="pls">Comprobación de tensión:</text><text x="18" y="196" class="plsb">${['sin empezar','1 de 3: el instrumento funciona','2 de 3: 0 V en el punto','3 de 3: completa'][D.ver||0]}</text>
 <rect x="236" y="60" width="90" height="60" rx="5" class="bbx ${D.v0?'er':'on'}"/><text x="281" y="80" class="plsb" text-anchor="middle">V0 · aire</text><text x="281" y="96" class="pls" text-anchor="middle">${D.v0?'ABIERTA':'cerrada'}</text><text x="281" y="112" class="pls" text-anchor="middle">${D.cv?'🔒 candado':'sin candado'}</text>
 <circle cx="281" cy="166" r="28" class="bbx"/><line x1="281" y1="166" x2="${281+20*Math.cos(Math.PI*(.75+D.bar/6*1.5))}" y2="${166+20*Math.sin(Math.PI*(.75+D.bar/6*1.5))}" class="bw ${D.bar>0?'p':''}"/><text x="281" y="212" class="plsb" text-anchor="middle">${coma(D.bar)} bar</text>
 <path d="M326 90H420V66" class="bw ${D.bar>0?'m':''}"/><rect x="396" y="20" width="48" height="60" rx="4" class="bbx"/><text x="420" y="14" class="plsm" text-anchor="middle">cilindro</text><rect x="414" y="${D.carga==='arriba'?80:80}" width="12" height="${D.carga==='arriba'?30:88}" class="plc"/><rect x="372" y="${D.carga==='arriba'?110:168}" width="96" height="26" rx="3" class="plp"/><text x="420" y="${D.carga==='arriba'?128:186}" class="plsb" text-anchor="middle">placa · 80 kg</text><rect x="362" y="206" width="116" height="10" class="plc"/>
 ${D.apoyo?`<rect x="376" y="${D.carga==='arriba'?138:196}" width="14" height="${D.carga==='arriba'?68:10}" class="lg1"/><rect x="450" y="${D.carga==='arriba'?138:196}" width="14" height="${D.carga==='arriba'?68:10}" class="lg1"/><text x="500" y="176" class="plsb">calzos puestos</text>`:''}
 <text x="500" y="60" class="plsb">${D.fin?'Intervención segura':'¿Se puede intervenir?'}</text><text x="500" y="78" class="pls">${D.par?'Máquina detenida':'Máquina en ciclo'}</text></svg>
 ${D.acc?aviso('<b>Accidente evitable.</b> '+D.acc,'mal'):''}${D.fin?aviso('<b>Sensor cambiado.</b> Cada energía quedó aislada, bloqueada y comprobada. Para devolver la máquina: retirar herramientas, avisar, quitar los calzos y quitar <b>tu</b> candado.','bien'):''}
 ${fila(X('a:av','Avisar a operación',{dis:D.aviso}),X('a:par','Parada normal de la máquina',{dis:D.par}),X('a:q0',D.q0?'Abrir Q0':'Cerrar Q0',{dis:D.cq}),X('a:cq',D.cq?'Candado y tarjeta en Q0 ✓':'Candado y tarjeta en Q0',{dis:D.cq||D.q0}),X('a:v0',D.v0?'Cerrar V0':'Abrir V0',{dis:D.cv}),X('a:cv',D.cv?'Candado en V0 ✓':'Candado en V0',{dis:D.cv||D.v0}),X('a:calzo','Colocar los calzos desde el costado',{dis:D.apoyo}),X('a:purga','Purgar el aire'))}
 ${fila(X('a:m1','Medir en un punto que sabes que tiene tensión'),X('a:m2','Medir a la salida de Q0'))}${fila(X('a:mano','Cambiar el sensor, con la mano bajo la placa',{c:'pe'}))}${regHTML(D)}`],
 ['clas','¿Se puede forzar?',D=>'<p>Antes de poner en 1 una señal desde STEP 7, pregúntate a quién protege.</p>'+clasHTML(D,'s',CLAS3,['Se puede probar, con condiciones','No se fuerza ni se puentea'])]],
lado:D=>`<h3>Energías de la prensa</h3>${tabla(['Energía','Estado'],[['Eléctrica',D.q0?'con tensión':D.cq?'aislada y bloqueada':'aislada, sin bloquear'],['Aire',D.bar>0?coma(D.bar)+' bar':D.cv?'purgada y bloqueada':'purgada, sin bloquear'],['Gravedad',D.apoyo?'placa calzada':D.carga==='arriba'?'placa suspendida':'placa abajo'],['Bus del variador',Math.round(D.bus)+' V']].map(r=>({f:r})))}<p class="hint">El tiempo del variador está acelerado: en un MICROMASTER 420 hay que esperar 5 minutos.</p>`,
x(c,a,D){if(c!=='a')return;const n=(t,k)=>nota(D,t,k);D.acc='';if(D.carga==='cayó'){D.acc='La placa cayó: este intento terminó. En la planta, ahora se atiende el accidente. Usa «Empezar de nuevo».';return}
 if(a==='av'){D.aviso=true;n('Operación avisada')}else if(a==='par'){D.par=true;n('Parada normal: el cilindro termina arriba'+(D.aviso?'':'. No avisaste antes a operación'),D.aviso?null:2)}
 else if(a==='q0'){D.q0=!D.q0;D.comp=0;D.ver=0;n(D.q0?'Q0 cerrado':'Q0 abierto'+(D.par?'':' con la máquina en ciclo')+(D.aviso?'':', sin avisar a operación'),D.q0||(D.par&&D.aviso)?null:2)}
 else if(a==='cq'){D.cq=true;n('Candado propio y tarjeta en Q0')}else if(a==='v0'){D.v0=!D.v0;D.purga=false;n(D.v0?'V0 abierta: vuelve la presión':'V0 cerrada: el aire que ya entró sigue adentro'+(D.par?'':'. Cortaste el aire con la máquina en ciclo')+(D.aviso?'':'. No avisaste antes a operación'),D.v0||(D.par&&D.aviso)?null:2)}else if(a==='cv'){D.cv=true;n('Candado en V0')}
 else if(a==='calzo'){const f=[[!D.par,'La máquina estaba en ciclo.'],[D.q0,'Q0 está cerrado: la máquina puede moverse.'],[!D.cq,'Q0 no tiene candado: cualquiera puede cerrarlo.'],[D.v0,'V0 está abierta: el cilindro recibe aire de la red y puede moverse.'],[!D.cv,'V0 no tiene candado.']].find(z=>z[0]);if(f)return D.acc='Calzar la placa todavía no es seguro. '+f[1],n('Intento de calzar sin aislar y bloquear',2);D.apoyo=true;n('Calzos colocados desde el costado, con la barra de apoyo: nadie pone las manos bajo la placa')}
 else if(a==='purga'){if(D.v0){n('Purga con V0 abierta: la presión se repone enseguida',2);return}D.purga=true;D.bar=0;if(D.carga==='arriba'&&!D.apoyo){D.carga='cayó';D.acc='Al purgar, nada sostenía la placa: cayeron 80 kg. Primero se apoya la carga y después se purga.';n('La placa cayó al purgar',2)}else n('Aire purgado: el manómetro marca 0')}
 else if(a==='m1'){D.dmm='230 V en el punto de prueba';D.ver=D.ver===2?3:1;n(D.ver===3?'El instrumento sigue midiendo bien: la lectura anterior vale':'El instrumento funciona')}
 else if(a==='m2'){if(D.q0){D.dmm='230 V';D.ver=0;n('Hay tensión a la salida de Q0')}else{D.dmm='0 V';if(D.ver===1)D.ver=2;n(D.ver===2?'0 V a la salida de Q0':'0 V, pero no probaste antes el instrumento: no sirve como prueba')}}
 else if(a==='mano'){const f=[[!D.par,'La máquina estaba en ciclo.'],[D.q0,'Q0 está cerrado: la máquina puede arrancar.'],[!D.cq,'Q0 no tiene candado: cualquiera puede cerrarlo.'],[D.bar>0,'Todavía hay presión en el cilindro.'],[!D.cv,'V0 no tiene candado.'],[D.carga==='arriba'&&!D.apoyo,'La placa está suspendida sin calzos.'],[D.bus>50,'El bus del variador todavía tiene '+Math.round(D.bus)+' V.'],[(D.ver||0)<3,'No terminaste la comprobación de ausencia de tensión: instrumento, punto, instrumento.'],[!D.aviso,'Nadie sabe que estás ahí: falta avisar.']].find(z=>z[0]);
  if(f){D.acc=f[1];n('Intervención sin terminar el bloqueo',2)}else{D.fin=true;hecho('loto');if(!D.costs[2])hecho('loto1');n('Sensor cambiado con la máquina sin energía',1)}}},
ms:[['Prueba qué pasa si abres Q0 y <b>no pones candado</b> (espera unos segundos)',()=>L.mem.sincandado],['Deja la prensa sin energía y cambia el sensor',()=>L.mem.loto],['Repítelo de principio a fin <b>sin ningún error</b> (usa «Empezar de nuevo»)',()=>L.mem.loto1],['Clasifica las ocho señales: cuáles se pueden probar y cuáles no se fuerzan nunca',()=>clasOk(L.D,'s',CLAS3)]],
q:[['La CPU está en STOP. ¿Se puede meter la mano en la prensa?',['Sí, las salidas están en 0','No: STOP no aísla ninguna energía','Sí, si además se presiona el paro de emergencia'],1,'STOP apaga las salidas, pero la tensión, el aire y la carga siguen ahí. Solo el bloqueo impide que alguien devuelva la energía.'],
 ['Mides 0 V a la salida del seccionador. ¿Qué falta para confiar en la medida?',['Nada: 0 V es una medida concluyente','Probar el instrumento antes y después','Medir otra vez en el mismo lugar'],1,'Si el instrumento se dañó o estaba en otra función, también marca 0 V.'],
 ['¿Qué se hace antes de purgar el aire de un cilindro que sostiene una carga?',['Apoyar o calzar la carga','Cerrar la puerta','Forzar la electroválvula'],0,'Sin presión, nada sostiene la carga. Si se purga primero, cae.'],
 ['El aviso de guarda cerrada no llega y producción apura. ¿Lo fuerzas a 1?',['Sí, por unos minutos','Sí, si hay alguien mirando','No: es una señal de seguridad'],2,'Se busca por qué no llega. Forzarla deja la máquina en marcha con la guarda abierta.'],
 ['Cortaste la alimentación de un variador. ¿Cuándo tocas sus bornes?',['Enseguida, si el seccionador está abierto','Tras el tiempo del equipo y medir el bus','Cuando se apaga la pantalla del panel'],1,'Los condensadores guardan cientos de voltios. La pantalla se apaga mucho antes de que se descarguen.']],
th:()=>`<h3>Seis pasos del bloqueo</h3><table class="tbl2"><tr><th>Paso</th><th>Qué se hace</th></tr><tr><td>1. Avisar</td><td>A operación y a quien trabaje cerca</td></tr><tr><td>2. Parar</td><td>Con la parada normal, para que la máquina quede en una posición estable</td></tr><tr><td>3. Aislar</td><td>Cada fuente: seccionador, válvula de aire, válvula hidráulica</td></tr><tr><td>4. Bloquear</td><td>Candado propio y tarjeta. Una persona, un candado</td></tr><tr><td>5. Descargar</td><td>Apoyar cargas, purgar, descargar acumuladores, esperar los condensadores</td></tr><tr><td>6. Comprobar</td><td>Instrumento, punto de trabajo e instrumento otra vez. Manómetro en cero</td></tr></table>
<h3>Antes de forzar, cargar o pasar a RUN</h3><p>Las tres acciones pueden mover la máquina. Despeja la zona, deja a alguien <b>mirando la máquina</b> junto al paro, avisa, anota qué cambias y a qué hora, y al terminar quita el forzado y compruébalo.</p>
<h3>Seguridad fuera del PLC estándar</h3><p>En una máquina bien construida, un relé de seguridad o una CPU de seguridad corta la energía. El PLC estándar solo recibe un <b>aviso</b>. Por eso, cambiar ese aviso desde STEP 7 no protege a nadie.</p>`,
tia:'STEP 7 no pregunta si una señal es de seguridad: deja forzar cualquiera. La tabla de símbolos y el plano eléctrico son los que dicen a quién protege cada entrada.',
err:'Confiar en el paro de emergencia como bloqueo. Cualquiera puede rearmarlo, y no purga el aire ni descarga el variador.'}));

/* ---------- SCL: analizador, intérprete y vista online ---------- */
// Subconjunto de SCL de TIA Portal: asignaciones, IF/ELSIF/ELSE, CASE (con rangos), FOR/WHILE/REPEAT,
// EXIT/CONTINUE/RETURN, operadores lógicos, aritméticos y de comparación, funciones de sistema
// y llamadas a instancias IEC (TON, TOF, TP, R_TRIG, F_TRIG, CTU) declaradas en Static.
const SCLKW=['IF','THEN','ELSIF','ELSE','END_IF','CASE','OF','END_CASE','FOR','TO','BY','DO','END_FOR','WHILE','END_WHILE','REPEAT','UNTIL','END_REPEAT','EXIT','CONTINUE','RETURN','AND','OR','XOR','NOT','MOD','TRUE','FALSE'];
// tipos de las instancias IEC y sus miembros
const IECT={TON_TIME:[['IN','Bool'],['PT','Time'],['Q','Bool'],['ET','Time']],TOF_TIME:[['IN','Bool'],['PT','Time'],['Q','Bool'],['ET','Time']],TP_TIME:[['IN','Bool'],['PT','Time'],['Q','Bool'],['ET','Time']],
  R_TRIG:[['CLK','Bool'],['Q','Bool'],['STAT_BIT','Bool']],F_TRIG:[['CLK','Bool'],['Q','Bool'],['STAT_BIT','Bool']],CTU_INT:[['CU','Bool'],['R','Bool'],['PV','Int'],['Q','Bool'],['CV','Int']]};

function sclLex(src){
  const T=[];let i=0,ln=1;const n=src.length;
  const push=(k,v,txt)=>T.push({k,v,ln,txt:txt??v});
  while(i<n){const c=src[i];
    if(c==='\n'){ln++;i++;continue}
    if(/\s/.test(c)){i++;continue}
    if(c==='/'&&src[i+1]==='/'){while(i<n&&src[i]!=='\n')i++;continue}
    if(c==='('&&src[i+1]==='*'){i+=2;while(i<n&&!(src[i]==='*'&&src[i+1]===')')){if(src[i]==='\n')ln++;i++}i+=2;continue}
    if(c==='/'&&src[i+1]==='*'){i+=2;while(i<n&&!(src[i]==='*'&&src[i+1]==='/')){if(src[i]==='\n')ln++;i++}i+=2;continue}
    if(c==='"'){const j=src.indexOf('"',i+1);push('sym',src.slice(i+1,j),src.slice(i,j+1));i=j+1;continue}
    if(c==='#'){let j=i+1;while(j<n&&/\w/.test(src[j]))j++;push('loc',src.slice(i+1,j),src.slice(i,j));i=j;continue}
    if(c==='%'){let j=i+1;while(j<n&&/[\w.]/.test(src[j]))j++;push('abs',src.slice(i+1,j),src.slice(i,j));i=j;continue}
    const m=/^(?:T#[\dhms_]+|LT#[\dhms_]+|16#[\dA-Fa-f_]+|2#[01_]+|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/.exec(src.slice(i));
    if(m&&/[\dTL]/.test(c)&&!(c==='T'&&src[i+1]!=='#')&&!(c==='L'&&src.slice(i,i+3)!=='LT#')){const s=m[0].replace(/^LT#/,'T#');
      // un número entero seguido de ".." es el comienzo de un rango del CASE
      if(/^\d+\.\d+$/.test(s)&&src.slice(i).startsWith(s.split('.')[0]+'..')){const k=s.split('.')[0];push('num',k);i+=k.length;continue}
      push('num',s,m[0]);i+=m[0].length;continue}
    if(/[A-Za-z_]/.test(c)){let j=i;while(j<n&&/\w/.test(src[j]))j++;const w=src.slice(i,j),W=w.toUpperCase();
      if(SCLKW.includes(W))push('kw',W,w);else push('id',w);i=j;continue}
    const two=src.slice(i,i+2);
    if([':=','<=','>=','<>','=>','..','**'].includes(two)){push('op',two);i+=2;continue}
    if('+-*/()[],;.:=<>&'.includes(c)){push('op',c);i++;continue}
    throw new Error(`SCL: carácter inesperado «${c}» en la línea ${ln}`)}
  push('eof','');return T}

function sclParse(src){
  const T=sclLex(src);let p=0;const lines={};
  const pk=(o=0)=>T[p+o],nx=()=>T[p++];
  const is=(k,v)=>{const t=pk();return t.k===k&&(v===undefined||t.v===v)};
  const isK=v=>is('kw',v),isO=v=>is('op',v);
  const need=(k,v)=>{const t=nx();if(t.k!==k||(v!==undefined&&t.v!==v))throw new Error(`SCL línea ${t.ln}: se esperaba «${v||k}» y aparece «${t.txt}»`);return t};
  const opsOf=ln=>lines[ln]||(lines[ln]=[]);
  const note=(ln,o)=>{const a=opsOf(ln);if(!a.some(x=>x.txt===o.txt))a.push(o)};
  // operando: #local, "símbolo" o "DB".campo, %dirección; con .campo y [índice]
  function operand(){const t=nx();const o={k:'ref',base:t.k,name:t.v,path:[],ln:t.ln};let txt=t.txt;
    for(;;){if(isO('.')&&(pk(1).k==='id'||pk(1).k==='num')){nx();const f=nx();if(f.k==='num'&&/^%?X?\d+$/.test(f.v)){o.path.push({bit:+f.v});txt+='.'+f.v}else{o.path.push({f:f.v});txt+='.'+f.txt}continue}
      if(isO('.')&&pk(1).k==='abs'){nx();const f=nx();o.path.push({bit:+f.v.replace(/^X/,'')});txt+='.%'+f.v;continue}
      if(isO('[')){nx();const e=expr();need('op',']');o.path.push({ix:e});txt+='['+e.txt+']';continue}break}
    o.txt=txt;note(t.ln,o);return o}
  // expresiones, de menor a mayor precedencia
  const bin=(next,ops)=>()=>{let a=next();for(;;){const t=pk();const v=t.k==='kw'||t.k==='op'?t.v:null;if(!ops.includes(v))return a;nx();const b=next();a={k:'bin',op:v==='&'?'AND':v,a,b,txt:`${a.txt} ${t.txt} ${b.txt}`}}};
  function unary(){if(isK('NOT')){const t=nx();const a=unary();return{k:'un',op:'NOT',a,txt:t.txt+' '+a.txt}}if(isO('-')){nx();const a=unary();return{k:'un',op:'-',a,txt:'-'+a.txt}}if(isO('+')){nx();return unary()}return power()}
  function power(){const a=prim();if(isO('**')){nx();const b=unary();return{k:'bin',op:'**',a,b,txt:a.txt+' ** '+b.txt}}return a}
  function prim(){const t=pk();
    if(t.k==='num'){nx();return{k:'c',v:parseC(t.v),ty:/^T#/.test(t.v)?'T':/[.eE]/.test(t.v)&&!/^16#/.test(t.v)?'R':'I',txt:t.txt}}
    if(isK('TRUE')||isK('FALSE')){nx();return{k:'c',v:t.v==='TRUE',ty:'B',txt:t.txt}}
    if(isO('(')){nx();const e=expr();need('op',')');return{...e,txt:'('+e.txt+')'}}
    if(t.k==='id'&&pk(1).k==='op'&&pk(1).v==='('){nx();nx();const args=[];
      while(!isO(')')){let nm=null;if(pk().k==='id'&&pk(1).k==='op'&&pk(1).v===':='){nm=nx().v.toUpperCase();nx()}args.push({nm,e:expr()});if(isO(','))nx()}need('op',')');
      return{k:'fn',f:t.v.toUpperCase(),args,txt:t.txt+'(…)'}}
    if(['loc','sym','abs'].includes(t.k))return operand();
    throw new Error(`SCL línea ${t.ln}: no se esperaba «${t.txt}»`)}
  const cmp=bin(()=>add(),['=','<>','<','>','<=','>=']);
  const add=bin(()=>mul(),['+','-']);
  const mul=bin(unary,['*','/','MOD']);
  const and=bin(cmp,['AND','&']),xor=bin(and,['XOR']),expr=bin(xor,['OR']);
  // sentencias
  const endsAt=(...k)=>k.some(v=>isK(v))||is('eof');
  function block(...stop){const a=[];while(!endsAt(...stop)){if(stop.includes('CASE_LABEL')&&caseLabel())break;a.push(stmt())}return a}
  const caseLabel=()=>{let o=0;if(pk(o).k==='op'&&pk(o).v==='-')o++;if(pk(o).k!=='num')return false;const n=pk(o+1);return n.k==='op'&&[':',',','..'].includes(n.v)};
  function stmt(){const t=pk(),ln=t.ln;opsOf(ln);
    if(isK('IF')){nx();const br=[];let c=expr();need('kw','THEN');br.push({c,ln,b:block('ELSIF','ELSE','END_IF')});
      while(isK('ELSIF')){const l2=nx().ln;c=expr();need('kw','THEN');br.push({c,ln:l2,b:block('ELSIF','ELSE','END_IF')})}
      let el=null,lnE=null;if(isK('ELSE')){lnE=nx().ln;el=block('END_IF')}const lEnd=need('kw','END_IF').ln;if(isO(';'))nx();return{k:'if',br,el,lnE,ln,lEnd}}
    if(isK('CASE')){nx();const e=expr();need('kw','OF');const arms=[];let el=null,lnE=null;
      while(!isK('END_CASE')&&!isK('ELSE')){const l2=pk().ln,labs=[];
        do{if(isO(','))nx();let neg=false;if(isO('-')){nx();neg=true}let a=parseC(need('num').v);if(neg)a=-a;let b=a;if(isO('..')){nx();let ng=false;if(isO('-')){nx();ng=true}b=parseC(need('num').v);if(ng)b=-b}labs.push([a,b])}while(isO(','));
        need('op',':');arms.push({labs,ln:l2,b:block('CASE_LABEL','ELSE','END_CASE')})}
      if(isK('ELSE')){lnE=nx().ln;if(isO(':'))nx();el=block('END_CASE')}const lEnd=need('kw','END_CASE').ln;if(isO(';'))nx();return{k:'case',e,arms,el,lnE,ln,lEnd}}
    if(isK('FOR')){nx();const v=operand();need('op',':=');const a=expr();need('kw','TO');const b=expr();let s=null;if(isK('BY')){nx();s=expr()}need('kw','DO');const body=block('END_FOR');const lEnd=need('kw','END_FOR').ln;if(isO(';'))nx();return{k:'for',v,a,b,s,body,ln,lEnd}}
    if(isK('WHILE')){nx();const c=expr();need('kw','DO');const body=block('END_WHILE');const lEnd=need('kw','END_WHILE').ln;if(isO(';'))nx();return{k:'while',c,body,ln,lEnd}}
    if(isK('REPEAT')){nx();const body=block('UNTIL');need('kw','UNTIL');const c=expr();const lEnd=need('kw','END_REPEAT').ln;if(isO(';'))nx();return{k:'repeat',c,body,ln,lEnd}}
    if(isK('EXIT')||isK('CONTINUE')||isK('RETURN')){nx();need('op',';');return{k:t.v.toLowerCase(),ln}}
    if(t.k==='op'&&t.v===';'){nx();return{k:'nop',ln}}
    const lhs=operand();
    if(isO('(')){// llamada a una instancia: #T_Llenado(IN := ..., PT := ..., Q => ...)
      nx();const ins=[],outs=[];while(!isO(')')){const nm=need('id').v.toUpperCase();if(isO(':=')){nx();ins.push([nm,expr()])}else{need('op','=>');outs.push([nm,operand()])}if(isO(','))nx()}need('op',')');need('op',';');
      return{k:'inst',r:lhs,ins,outs,ln,l2:T[p-1].ln}}
    need('op',':=');const e=expr();need('op',';');return{k:'as',lhs,e,ln,l2:T[p-1].ln}}
  const body=block();if(!is('eof'))throw new Error(`SCL línea ${pk().ln}: sobra «${pk().txt}»`);
  return{body,lines,src,nLines:src.split('\n').length}}

/* ---- ejecución ---- */
// ctx: {sub: #nombre → clave real, ex: líneas ejecutadas en este ciclo, dt}
function sclKey(o,ctx){let k;
  if(o.base==='loc')k=ctx.sub[o.name]||('__L.'+o.name);
  else if(o.base==='abs')k=o.name;
  else{const e=Object.entries(L.sym).find(([t,s])=>s[0]===o.name);k=e?e[0]:o.name}
  for(const s of o.path){if(s.f!=null)k+='.'+s.f;else if(s.bit!=null)k+='.%X'+s.bit;else{const pre=k,ix=Math.trunc(sclEv(s.ix,ctx)[0]);k+='['+ix+']';
    // acceso fuera de los límites del array: error de programación
    if(!(k in TY)&&!Object.keys(TY).some(x=>x.startsWith(k+'.')||x.startsWith(k+'['))&&Object.keys(TY).some(x=>x.startsWith(pre+'[')))throw{ix:1,txt:o.txt.replace(/\[.*\]/,'['+ix+']')}}}
  return k}
const tyCode=t=>t==='Bool'?'B':t==='Real'||t==='LReal'?'R':t==='Time'?'T':'I';
function sclEv(n,ctx){
  switch(n.k){
    case'c':return[n.v,n.ty];
    case'ref':{const k=sclKey(n,ctx),t=typ(k);if(t==='Bool')return[!!get(k),'B'];return[get(k),tyCode(t)]}
    case'un':{const[a,t]=sclEv(n.a,ctx);if(n.op==='NOT')return t==='B'?[!a,'B']:[~a,'I'];return[-a,t]}
    case'bin':{const[a,ta]=sclEv(n.a,ctx),[b,tb]=sclEv(n.b,ctx),R=ta==='R'||tb==='R';
      switch(n.op){
        case'AND':return ta==='B'?[!!(a&&b),'B']:[a&b,'I'];
        case'OR':return ta==='B'?[!!(a||b),'B']:[a|b,'I'];
        case'XOR':return ta==='B'?[!!a!==!!b,'B']:[a^b,'I'];
        case'=':return[a==b,'B'];case'<>':return[a!=b,'B'];case'<':return[a<b,'B'];case'>':return[a>b,'B'];case'<=':return[a<=b,'B'];case'>=':return[a>=b,'B'];
        case'+':return[a+b,R?'R':ta==='T'||tb==='T'?'T':'I'];case'-':return[a-b,R?'R':ta==='T'||tb==='T'?'T':'I'];
        case'*':return[a*b,R?'R':'I'];
        case'/':if(R)return[a/b,'R'];if(b===0){ctx.err=1;return[0,'I']}return[Math.trunc(a/b),'I'];
        case'MOD':if(b===0){ctx.err=1;return[0,'I']}return[a%b,'I'];
        case'**':return[Math.pow(a,b),'R']}
      break}
    case'fn':{const A=n.args.map(x=>sclEv(x.e,ctx)),by={};n.args.forEach((x,i)=>{if(x.nm)by[x.nm]=A[i]});const g=(nm,i)=>(by[nm]||A[i]||[0])[0],R=A.some(x=>x[1]==='R')?'R':'I';
      const f=n.f,conv=/^(\w+)_TO_(\w+)$/.exec(f);
      if(conv){const to=conv[2],v=A[0][0];if(to==='REAL'||to==='LREAL')return[v,'R'];if(to==='BOOL')return[!!v,'B'];return[conv[1].includes('REAL')?rEven(v):v,'I']}
      switch(f){
        case'ABS':return[Math.abs(A[0][0]),A[0][1]];case'SQRT':return[Math.sqrt(A[0][0]),'R'];case'SQR':return[A[0][0]**2,A[0][1]];
        case'ROUND':return[rEven(A[0][0]),'I'];case'TRUNC':return[Math.trunc(A[0][0]),'I'];case'CEIL':return[Math.ceil(A[0][0]),'I'];case'FLOOR':return[Math.floor(A[0][0]),'I'];
        case'MIN':return[Math.min(...A.map(x=>x[0])),R];case'MAX':return[Math.max(...A.map(x=>x[0])),R];
        case'LIMIT':{const mn=g('MN',0),v=g('IN',1),mx=g('MX',2);return[Math.min(mx,Math.max(mn,v)),R]}
        case'SEL':return[g('G',0)?g('IN1',2):g('IN0',1),R];
        case'NORM_X':{const mn=g('MIN',0),v=g('VALUE',1),mx=g('MAX',2);return[(v-mn)/(mx-mn),'R']}
        case'SCALE_X':{const mn=g('MIN',0),v=g('VALUE',1),mx=g('MAX',2);return[v*(mx-mn)+mn,'R']}
        case'IN_RANGE':{const mn=g('MIN',0),v=g('VAL',1),mx=g('MAX',2);return[v>=mn&&v<=mx,'B']}
      }
      throw new Error('SCL: función no disponible en el simulador: '+f)}
  }
  return[0,'I']}
const SCLMAX=5000;// límite de iteraciones por bucle: simula el disparo del tiempo de ciclo
function sclRun(prog,ctx){ctx.ex=new Set();ctx.err=0;ctx.loopErr=0;try{sclBlock(prog.body,ctx)}catch(e){if(e&&e.ix){CPUSTOP='Error de acceso a un array: '+e.txt+' está fuera de los límites declarados. La CPU pasó a STOP (no hay OB121 cargado).';return}if(e!=='RET')throw e}}
function sclBlock(a,ctx){for(const s of a){const r=sclStmt(s,ctx);if(r)return r}return null}
function sclInst(s,ctx){const base=sclKey(s.r,ctx);
  const IN={};s.ins.forEach(([k,e])=>{IN[k]=sclEv(e,ctx)[0]});
  const st=bx[base]||(bx[base]={et:0,q:0,pi:0,run:0,cv:0});const dt=ctx.dt||0,f=(INSTT[base]||'TON_TIME');
  if(f==='R_TRIG'||f==='F_TRIG'){const c=!!IN.CLK;const q=f==='R_TRIG'?c&&!st.pi:!c&&st.pi;st.pi=c;put(base+'.CLK',c);put(base+'.Q',q);put(base+'.STAT_BIT',c)}
  else if(f==='CTU_INT'){const cu=!!IN.CU;if(cu&&!st.pi)st.cv=Math.min(32767,st.cv+1);st.pi=cu;if(IN.R)st.cv=0;const pv=IN.PV??get(base+'.PV');put(base+'.PV',pv);put(base+'.CV',st.cv);put(base+'.CU',cu);put(base+'.Q',st.cv>=pv)}
  else{const inp=!!IN.IN,pt=IN.PT??get(base+'.PT');
    if(f==='TON_TIME'){st.et=inp?Math.min(pt,st.et+dt):0;st.q=inp&&st.et>=pt}
    else if(f==='TOF_TIME'){if(inp){st.et=0;st.q=1}else if(st.q){st.et=Math.min(pt,st.et+dt);if(st.et>=pt)st.q=0}}
    else if(f==='TP_TIME'){if(inp&&!st.pi&&!st.run){st.run=1;st.et=0}if(st.run){st.et=Math.min(pt,st.et+dt);if(st.et>=pt)st.run=0}else if(!inp)st.et=0;st.q=st.run}
    st.pi=inp;put(base+'.IN',inp);put(base+'.PT',pt);put(base+'.ET',st.et);put(base+'.Q',!!st.q)}
  s.outs.forEach(([k,o])=>put(sclKey(o,ctx),get(base+'.'+k)))}
function sclStmt(s,ctx){const ex=ctx.ex;ex.add(s.ln);if(s.lEnd)ex.add(s.lEnd);for(let k=s.ln+1;k<=(s.l2||0);k++)ex.add(k);
  switch(s.k){
    case'as':{const[v]=sclEv(s.e,ctx);put(sclKey(s.lhs,ctx),typeof v==='boolean'?(v?1:0):v);return null}
    case'inst':sclInst(s,ctx);return null;
    case'if':{for(const b of s.br){ex.add(b.ln);if(sclEv(b.c,ctx)[0])return sclBlock(b.b,ctx)}if(s.el){ex.add(s.lnE);return sclBlock(s.el,ctx)}return null}
    case'case':{const v=sclEv(s.e,ctx)[0];for(const a of s.arms)if(a.labs.some(([x,y])=>v>=x&&v<=y)){ex.add(a.ln);return sclBlock(a.b,ctx)}if(s.el){ex.add(s.lnE);return sclBlock(s.el,ctx)}return null}
    case'for':{const k=sclKey(s.v,ctx),a=sclEv(s.a,ctx)[0],b=sclEv(s.b,ctx)[0],st=s.s?sclEv(s.s,ctx)[0]:1;let n=0;put(k,a);
      while(st>0?get(k)<=b:get(k)>=b){if(++n>SCLMAX){ctx.loopErr=1;break}const r=sclBlock(s.body,ctx);if(r==='EXIT')break;if(r==='RET')throw'RET';put(k,get(k)+st)}return null}
    case'while':{let n=0;while(sclEv(s.c,ctx)[0]){if(++n>SCLMAX){ctx.loopErr=1;break}const r=sclBlock(s.body,ctx);if(r==='EXIT')break;if(r==='RET')throw'RET'}return null}
    case'repeat':{let n=0;do{if(++n>SCLMAX){ctx.loopErr=1;break}const r=sclBlock(s.body,ctx);if(r==='EXIT')break;if(r==='RET')throw'RET'}while(!sclEv(s.c,ctx)[0]);return null}
    case'exit':return'EXIT';case'continue':return'CONT';case'return':throw'RET';
  }
  return null}
// tipo de cada instancia IEC declarada (clave real → tipo), lo completa buildData
let INSTT={};

/* ---- vista del editor SCL con estado online ---- */
const sclHi=line=>{const i=line.indexOf('//'),code=i<0?line:line.slice(0,i),cm=i<0?'':line.slice(i);
  const h=code.split(/("[^"]*")/).map((s,k)=>k%2?'<span class="sq">'+esc(s)+'</span>':esc(s).replace(/(#\w+)/g,'<span class="lv">$1</span>').replace(/\b(IF|THEN|ELSIF|ELSE|END_IF|CASE|OF|END_CASE|FOR|TO|BY|DO|END_FOR|WHILE|END_WHILE|REPEAT|UNTIL|END_REPEAT|EXIT|CONTINUE|RETURN|AND|OR|XOR|NOT|MOD|TRUE|FALSE)\b(?![^<]*>)/g,'<b class="kw">$1</b>')).join('');
  return h+(cm?'<i class="cm">'+esc(cm)+'</i>':'')};
function sclHTML(prog,ctx,title){
  const ls=prog.src.split('\n');while(ls.length&&!ls[ls.length-1].trim())ls.pop();
  const rows=ls.map((line,i)=>{const ln=i+1,ops=prog.lines[ln]||[];
    const v=ops.length?`<span class="sv" data-v="${V(()=>ops.map(o=>{try{const k=sclKey(o,ctx);return INSTT[k]?'':o.txt+' = '+show(k)}catch(e){return o.txt+' = ?'}}).filter(Boolean).slice(0,4).join('   '))}"></span>`:'<span class="sv"></span>';
    const exe=/\S/.test(line.replace(/\/\/.*/,''));
    return`<div class="sl"${exe?` data-k="${K(()=>ctx.ex&&ctx.ex.has(ln))}" data-c="x"`:''}><em>${ln}</em><code>${sclHi(line)||' '}</code>${v}</div>`}).join('');
  return`<div class="scl">${title?`<div class="sclh">${title}</div>`:''}<div class="sclb">${rows}</div><p class="sclf"><span data-k="${K(()=>ctx.loopErr)}" data-c="on">⚠ Un bucle superó ${SCLMAX} vueltas en un ciclo: en una CPU real se dispara la vigilancia del tiempo de ciclo.</span><span data-k="${K(()=>ctx.err)}" data-c="on">⚠ División por cero en la última ejecución.</span></p></div>`}

/* ---------- GRAPH: cadena secuencial, ejecución y vista online ---------- */
// Definición en la lección:
// graph:{fb:'Taladro',no:1,inst:'Taladro_DB',io:{auto,tap,man,push,ack,init} (direcciones, opcionales),
//   steps:[{n:'S1',no:1,t:'Inicio',init:true,col:0,row:0,act:[['N','Q0.0'],['D','Q0.1',2000],['L','Q0.2',3000],['S','Q0.3'],['R','Q0.3'],['N','Q0.4','C']],
//           il:[condición LAD] (enclavamiento C), sv:[condición LAD] (supervisión V)}],
//   trans:[{n:'T1',from:['S1'],to:['S2'],c:[condición LAD],col:0,row:1}]}
// Igual que en GRAPH: una transición se evalúa solo si sus pasos anteriores están activos; un paso recién
// activado dura al menos un ciclo; una supervisión cumplida bloquea la transición hasta reconocer (ACK_EF);
// un enclavamiento no cumplido bloquea las acciones marcadas con C.
let GR=null;
const grK=(G,s,m)=>G.inst+'.'+s+'.'+m;
function grSetup(G){
  G.byN={};G.steps.forEach(s=>G.byN[s.n]=s);
  const b=(k,t)=>{TY[k]=t;V0[k]=0};
  G.steps.forEach(s=>{b(grK(G,s.n,'X'),'Bool');b(grK(G,s.n,'T'),'Time');b(grK(G,s.n,'C'),'Bool');b(grK(G,s.n,'V'),'Bool')});
  G.trans.forEach(t=>b(G.inst+'.'+t.n,'Bool'));
  ['ERROR','FAULT','ERR_FLT','AUTO_ON','TAP_ON','MAN_ON'].forEach(m=>b(G.inst+'.'+m,'Bool'));b(G.inst+'.S_NO','Int');
  // rótulos como los muestra GRAPH dentro del bloque
  G.lbl={};G.steps.forEach(s=>['X','T'].forEach(m=>G.lbl[grK(G,s.n,m)]='#'+s.n+'.'+m));G.trans.forEach(t=>G.lbl[G.inst+'.'+t.n]=t.n);
  G.steps.forEach(s=>{G.lbl[grK(G,s.n,'C')]=s.n+' · C';G.lbl[grK(G,s.n,'V')]=s.n+' · V'});
  // redes LAD de condiciones (se evalúan y se dibujan con el motor LAD)
  const cl=x=>JSON.parse(JSON.stringify(x));
  G.nets=[];G.trans.forEach(t=>{t.r={t:`${t.n}: ${t.from.join(', ')} → ${t.to.join(', ')}`,c:'Transición',l:cl(t.c),o:[C(G.inst+'.'+t.n)]};G.nets.push(t.r)});
  G.steps.forEach(s=>{if(s.il){s.ri={t:`${s.n} · Enclavamiento (C)`,c:'Si no se cumple, no se ejecutan las acciones marcadas con C',l:cl(s.il),o:[C(grK(G,s.n,'C'))]};G.nets.push(s.ri)}
    if(s.sv){s.rv={t:`${s.n} · Supervisión (V)`,c:'Si se cumple, error de supervisión: la transición queda bloqueada hasta reconocer',l:cl(s.sv),o:[C(grK(G,s.n,'V'))]};G.nets.push(s.rv)}});
  grReset(G)}
function grReset(G){G.act=new Set(G.steps.filter(s=>s.init).map(s=>s.n));G.tm={};G.err={};G.ilErr={};G.pv={};G.act.forEach(n=>G.tm[n]=0);G.fired=null;G.fires=0}
const grMode=G=>{const io=G.io||{};if(io.man&&get(io.man))return'MAN';if(io.tap&&get(io.tap))return'TAP';return'AUTO'};
const grEdge=(G,k)=>{const io=G.io||{};if(!io[k])return false;const v=!!get(io[k]),e=v&&!G.pv[k];G.pv[k]=v;return e};
function grScan(G,dt){
  const mode=grMode(G),push=grEdge(G,'push'),ack=grEdge(G,'ack'),ini=grEdge(G,'init');
  if(ini)grReset(G);
  // condiciones: se evalúan todas para mostrarlas online
  const ev=r=>{const p=evS(r.l,true,dt);r._p=p;r.o[0]._i=p;put(r.o[0].t,p);return p};
  G.trans.forEach(t=>{t.ok=ev(t.r)});
  G.steps.forEach(s=>{if(s.ri)s.cOk=ev(s.ri);if(s.rv)s.vOk=ev(s.rv)});
  // reconocimiento de errores de supervisión
  if(ack)for(const n in G.err)if(!(G.byN[n].rv&&G.byN[n].vOk))delete G.err[n];
  // transiciones: solo con los pasos anteriores activos al comienzo del ciclo
  G.fired=null;
  if(mode!=='MAN'&&(mode==='AUTO'||push)){const nw=new Set(G.act),used=new Set();
    for(const t of G.trans){if(!t.from.every(n=>G.act.has(n)&&!used.has(n)))continue;if(t.from.some(n=>G.err[n]))continue;if(!t.ok)continue;
      t.from.forEach(n=>{used.add(n);nw.delete(n);delete G.tm[n]});t.to.forEach(n=>{nw.add(n);G.tm[n]=0});G.fired=t.n;G.fires++;if(mode==='TAP')break}
    G.act=nw}
  // tiempos de paso y supervisión de los pasos activos
  G.act.forEach(n=>{if(G.tm[n]==null)G.tm[n]=0;});
  G.steps.forEach(s=>{const a=G.act.has(s.n);
    if(a&&s.rv&&s.vOk)G.err[s.n]=1;
    G.ilErr[s.n]=a&&s.ri&&!s.cOk?1:0;
    put(grK(G,s.n,'X'),a);put(grK(G,s.n,'T'),a?G.tm[s.n]:0)});
  // acciones
  const lvl={};
  G.steps.forEach(s=>(s.act||[]).forEach(a=>{const[q,op]=a;if(['N','D','L'].includes(q)&&lvl[op]==null)lvl[op]=false}));
  G.steps.forEach(s=>{if(!G.act.has(s.n))return;const T=G.tm[s.n];
    (s.act||[]).forEach(a=>{const[q,op,x]=a,ilk=a.includes('C');a._on=false;if(ilk&&s.ri&&!s.cOk)return;
      const tm=typeof x==='number'?x:0;
      if(q==='N'){lvl[op]=true;a._on=true}
      else if(q==='D'){if(T>=tm){lvl[op]=true;a._on=true}}
      else if(q==='L'){if(T<tm){lvl[op]=true;a._on=true}}
      else if(q==='S'){put(op,1);a._on=true}
      else if(q==='R'){put(op,0);a._on=true}})});
  G.steps.forEach(s=>{if(!G.act.has(s.n))(s.act||[]).forEach(a=>a._on=false)});
  for(const op in lvl)put(op,lvl[op]);
  G.act.forEach(n=>{G.tm[n]+=dt});
  const nos=[...G.act].map(n=>G.byN[n].no).sort((a,b)=>a-b);
  put(G.inst+'.S_NO',nos[0]||0);{const fl=Object.keys(G.err).length>0,il=Object.values(G.ilErr).some(Boolean);put(G.inst+'.FAULT',fl);put(G.inst+'.ERROR',il);put(G.inst+'.ERR_FLT',fl||il)}
  put(G.inst+'.AUTO_ON',mode==='AUTO');put(G.inst+'.TAP_ON',mode==='TAP');put(G.inst+'.MAN_ON',mode==='MAN')}
// modo manual: clic en un paso para activarlo o desactivarlo (S_SEL + S_ON / S_OFF)
function grClick(n){const G=GR;if(!G||grMode(G)!=='MAN')return toast('Para activar un paso con un clic, pasa el GRAPH a modo Manual');
  if(G.act.has(n)){G.act.delete(n);delete G.tm[n];toast(n+' desactivado (S_OFF)')}else{G.act.add(n);G.tm[n]=0;toast(n+' activado (S_SEL = '+G.byN[n].no+', S_ON)')}L.mem.manClick=(L.mem.manClick||0)+1}

/* ---- dibujo de la cadena ---- */
const GCW=340,GRH=42,GX0=118,GY0=26,GSW=74,GSH=34;
const condTxt=c=>c.map(n=>n.k==='no'?opLab(n.t):n.k==='nc'?'NOT '+opLab(n.t):n.k==='p'?opLab(n.t)+' ↑':n.k==='cmp'?`${opLab(n.a)} ${n.op} ${n.b}`:n.k==='par'?'('+n.b.map(condTxt).join(' OR ')+')':n.k==='box'?n.f:'?').join(' AND ');
function grHTML(G){
  LBL=G.lbl;
  const gx=c=>GX0+c*GCW,gy=r=>GY0+r*GRH;let o='',maxC=0,maxR=0;
  const top=s=>gy(s.row)-GSH/2,bot=s=>gy(s.row)+GSH/2;
  const out=n=>G.trans.filter(t=>t.from.includes(n)),inc=n=>G.trans.filter(t=>t.to.includes(n));
  const L1=(x1,y1,x2,y2)=>`<path class="gl" d="M${x1} ${y1}L${x2} ${y2}"/>`,L2=(x1,x2,y)=>`<path class="gl" d="M${x1} ${y-2}H${x2}M${x1} ${y+2}H${x2}"/>`;
  G.trans.forEach(t=>{const x=gx(t.col),y=gy(t.row);maxC=Math.max(maxC,t.col);maxR=Math.max(maxR,t.row);
    // entrada a la transición
    if(t.from.length>1){const yj=y-16;const xs=t.from.map(n=>gx(G.byN[n].col));o+=L2(Math.min(...xs,x),Math.max(...xs,x),yj);t.from.forEach(n=>{const s=G.byN[n];o+=L1(gx(s.col),bot(s),gx(s.col),yj-2)});o+=L1(x,yj+2,x,y)}
    else{const s=G.byN[t.from[0]];if(out(s.n).length>1){const ys=bot(s)+8;o+=L1(gx(s.col),bot(s),gx(s.col),ys)+L1(gx(s.col),ys,x,ys)+L1(x,ys,x,y)}else o+=L1(gx(s.col),bot(s),gx(s.col),y)+(s.col!==t.col?L1(gx(s.col),y,x,y):'')}
    // salida de la transición
    if(t.to.length>1){const ys=y+16;const xs=t.to.map(n=>gx(G.byN[n].col));o+=L1(x,y,x,ys-2)+L2(Math.min(...xs,x),Math.max(...xs,x),ys);t.to.forEach(n=>{const s=G.byN[n];o+=L1(gx(s.col),ys+2,gx(s.col),top(s))})}
    else{const s=G.byN[t.to[0]];
      if(s.row<t.row)o+=L1(x,y,x,y+14)+`<path class="ga" d="M${x-5} ${y+12}L${x} ${y+19}L${x+5} ${y+12}"/><text class="gj" x="${x+9}" y="${y+18}">${esc(s.n)}</text>`;
      else if(inc(s.n).length>1){const yj=top(s)-8;o+=L1(x,y,x,yj)+L1(x,yj,gx(s.col),yj)+L1(gx(s.col),yj,gx(s.col),top(s))}
      else o+=L1(x,y,x,top(s)-(s.col!==t.col?0:0))+(s.col!==t.col?L1(x,top(s),gx(s.col),top(s)):'')}
    o+=`<g><path class="gt" data-k="${K(()=>t.ok)}" d="M${x-14} ${y}H${x+14}"/><text class="gn" x="${x-20}" y="${y+4}" text-anchor="end">${esc(t.n)}</text><text class="gc" x="${x+20}" y="${y+4}" data-k="${K(()=>t.from.every(n=>G.act.has(n)))}" data-c="en">${esc(condTxt(t.c))}</text></g>`});
  G.steps.forEach(s=>{const x=gx(s.col),y=gy(s.row);maxC=Math.max(maxC,s.col);maxR=Math.max(maxR,s.row);
    o+=`<g class="gs" data-gstep="${s.n}" role="button" tabindex="0" aria-label="Paso ${esc(s.n)}"><rect class="gb" data-k="${K(()=>G.act.has(s.n))}" x="${x-GSW/2}" y="${y-GSH/2}" width="${GSW}" height="${GSH}" rx="2"/><rect class="ge" data-k="${K(()=>!!G.err[s.n])}" x="${x-GSW/2}" y="${y-GSH/2}" width="${GSW}" height="${GSH}" rx="2"/>${s.init?`<rect class="gi" x="${x-GSW/2+4}" y="${y-GSH/2+4}" width="${GSW-8}" height="${GSH-8}" rx="1"/>`:''}<text class="gsn" x="${x}" y="${y-1}" text-anchor="middle">${esc(s.n)}</text><text class="gst" x="${x}" y="${y+11}" text-anchor="middle">${esc(s.t||'')}</text></g>`;
    o+=`<text class="gtm" x="${x-GSW/2-6}" y="${y+4}" text-anchor="end" data-v="${V(()=>G.act.has(s.n)?fmtT(G.tm[s.n]||0):'')}"></text>`;
    const A=s.act||[];if(A.length){const ax=x+GSW/2+16,rh=17,ay=y-A.length*rh/2;o+=L1(x+GSW/2,y,ax,y);
      A.forEach((a,i)=>{const[q,op,tm]=a,yy=ay+i*rh,ilk=a.includes('C');o+=`<rect class="gab" data-k="${K(()=>a._on)}" x="${ax}" y="${yy}" width="176" height="${rh}"/><text class="gaq" x="${ax+12}" y="${yy+12.5}" text-anchor="middle">${q}${ilk?'·C':''}</text><path class="gl" d="M${ax+24} ${yy}V${yy+rh}"/><text class="gao" x="${ax+29}" y="${yy+12.5}">${esc(opLab(op))}${typeof tm==='number'?', '+fmtT(tm):''}</text>`})}
    if(s.il)o+=`<text class="gil" x="${x-GSW/2}" y="${y-GSH/2-4}" data-k="${K(()=>!!G.ilErr[s.n])}" data-c="bad">C</text>`;
    if(s.sv)o+=`<text class="gil" x="${x+GSW/2-8}" y="${y-GSH/2-4}" data-k="${K(()=>!!G.err[s.n])}" data-c="bad">V</text>`});
  const W=GX0+(maxC+1)*GCW+90,H=GY0+maxR*GRH+GSH+20;
  const svg=`<svg class="gsvg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" data-s7css="max-width:100%;min-width:${Math.min(W,780)}px;height:auto" role="img" aria-label="Cadena GRAPH de ${esc(G.fb)}">${o}</svg>`;
  const nets=G.nets.map((r,i)=>`<div class="seg"><h4>${esc(r.t)}</h4><p>${esc(r.c)}</p><div class="scroll">${dRung(r,wOf(G.nets))}</div></div>`).join('');
  LBL=null;
  return`<div class="grh"><b>"${esc(G.fb)}" <small>[FB${G.no}] · Lenguaje: GRAPH · DB de instancia "${esc(G.inst)}"</small></b><span class="grm" data-v="${V(()=>{const m=grMode(G);return'Modo: '+({AUTO:'Automático',TAP:'Paso a paso (T_PUSH)',MAN:'Manual (clic en un paso)'})[m]+' · S_NO = '+get(G.inst+'.S_NO')+(get(G.inst+'.FAULT')?' · FAULT: error de supervisión':'')+(get(G.inst+'.ERROR')?' · ERROR: enclavamiento no cumplido':'')})}"></span></div>
  <p class="lg"><span><i></i>paso activo / transición cumplida</span><span><i class="lerr"></i>error de supervisión</span><span>a la izquierda de cada paso: tiempo de paso</span></p>
  <div class="gwrap">${svg}</div><h3 class="obh">Condiciones de la cadena <small>transiciones, enclavamientos (C) y supervisiones (V), en LAD</small></h3>${nets}`}

const HZ=[10,5,2.5,2,1.25,1,0.625,0.5];
const KEY='boj-s7c-muestra-m1';
/* ---------- estado ---------- */
let tab='obs',insMin=false,obsView='var';try{insMin=localStorage.getItem('boj-min')==='1'}catch(e){}
try{tab=localStorage.getItem('boj-tab')||'obs'}catch(e){}
let L,rungs,tg={},since={},bx={},cyc=0,simT=0,run=true,first=true,FN=[],dyn=[],dtx=[],dwd=[],samples=[],prog={m:{},q:{},qt:{},last:''},bare=false;
let TY={},V0={},RETOF={},DBROWS=[],CALLS=[],LBL=null,dst=[],cacc=0,MAIN=null,CPUSTOP=null;
const haltNow=()=>!!CPUSTOP||!!(L.halt&&L.halt());
try{prog=Object.assign(prog,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
// combina dos progresos. Misiones: cumplida en cualquiera de los dos, queda cumplida.
// Preguntas: entre pestañas manda la respuesta más reciente (prog.qt guarda la hora de cada respuesta; sin hora cuenta como la más vieja).
// Al importar un archivo (imp = true), una respuesta correcta en cualquiera de los dos queda correcta: importar nunca quita crédito.
function progMerge(a,b,imp){a.qt=a.qt||{};const bt=b.qt||{};for(const id in b.m||{}){const s=a.m[id]||(a.m[id]=[]);(b.m[id]||[]).forEach(i=>s.includes(i)||s.push(i))}
  for(const id in b.q||{}){const s=a.q[id]||(a.q[id]={}),st=a.qt[id]||(a.qt[id]={}),ot=bt[id]||{};for(const k in b.q[id]){const tb=ot[k]||0,ta=st[k]||0;
    if(imp?(!(k in s)||(b.q[id][k]&&!s[k])||(b.q[id][k]===s[k]&&tb>ta)):(!(k in s)||tb>ta)){s[k]=b.q[id][k];if(imp)st[k]=Date.now();else if(tb)st[k]=tb}}}return a}
let saveFail=false;
const save=()=>{try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');progMerge(prog,o);localStorage.setItem(KEY,JSON.stringify(prog))}catch(e){if(!saveFail){saveFail=true;toast('Atención: este navegador no permite guardar el progreso. Abre «Mi avance» y descarga el progreso para conservarlo')}}};
// otra pestaña con el curso abierto guardó progreso: se suma al de esta
addEventListener('storage',e=>{if(e.key!==KEY||!e.newValue)return;try{progMerge(prog,JSON.parse(e.newValue));if(L){checkDone();document.querySelectorAll('#ms li').forEach(li=>{if(mDone(L).includes(+li.dataset.i)){li.classList.add('ok');li.firstElementChild.textContent='✓'}})}}catch(x){}});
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
  if(isAbs(t))return sname(t)?`"${sname(t)}"`:t;
  const i=t.indexOf('.');if(i<0)return`"${t}"`;return`"${t.slice(0,i)}"`+t.slice(i).replace(/\[([^\]]+)\]/g,(m,x)=>/^-?\d+$/.test(x)?m:'['+opLab(x)+']')}
const addr=t=>isAbs(t)?t:'';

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
  n.sub=sub;n.lbl=lbl;if(B.exec)n.inner=[];else if(B.scl){B._prog=B._prog||sclParse(B.scl);n.inner=[];n.ctx={sub,ex:new Set()}}else n.inner=rw(B.rungs);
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
        if(B.exec)B.exec(n,dt);else if(B.scl){n.ctx.dt=dt;sclRun(B._prog,n.ctx)}else runR(n.inner,dt);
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
  if(MAIN)sclRun(MAIN.prog,Object.assign(MAIN.ctx,{dt}));else{if(GR)grScan(GR,dt);runR(rungs,dt)}
  if(L.post)L.post(dt);first=false;cyc++;
  for(const k in tg){if(tg[k]){if(since[k]==null)since[k]=simT}else since[k]=null}
  const v=sig.map(s=>get(s.t));const prev=samples[samples.length-1];
  if(!prev||v.some((x,i)=>x!==prev.v[i]))samples.push({t:simT,v});
  while(samples.length>2&&samples[1].t<simT-WIN-2000)samples.shift();
}
function cpuRestart(){CPUSTOP=null;if(GR)grReset(GR);for(const k in tg){if(RETOF[k])continue;tg[k]=0}initData(true);bx={};since={};first=true;cyc=0;samples=[];if(L.onRestart)L.onRestart()}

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
  return `<svg viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" data-s7css="width:100%;max-width:${W}px;min-width:${Math.round(W*.92)}px;height:auto" role="img" aria-label="${esc(r.t)}">${o}</svg>`;
}

/* ---------- banco de pruebas ---------- */
function bench(){
  const leds=(p)=>[0,1,2,3,4,5,6,7].map(i=>`<span class="led"><i data-k="${K(()=>!!get(p+'0.'+i))}"></i>.${i}</span>`).join('');
  let o=L.D?`<div class="bench">${dgFront()}`:`<div class="bench"><div class="cpu"><div class="hd"><b>${esc(L.cpu||'CPU 1511-1 PN · entrenador PLC')}</b><span class="st" data-k="${K(()=>run&&!haltNow())}" data-c="run" data-v="${V(()=>haltNow()?'STOP':run?'RUN':'PAUSA')}"></span></div><p class="stopm" data-k="${K(()=>!!CPUSTOP)}" data-c="on" data-v="${V(()=>CPUSTOP||'')}"></p><div class="leds"><span>DI a</span>${leds('I')}</div><div class="leds"><span>DQ a</span>${leds('Q')}</div></div>`;
  if(L.outs.length)o+=`<h3>Salidas</h3><div class="ctl">${L.outs.map(q=>q.k==='lamp'?`<div><span class="lamp" data-s7css="--lc:${LC[q.c]}" data-k="${K(()=>!!get(q.t))}"></span><b>${esc(q.n)}</b><small>${q.t}</small></div>`:
    `<div><svg class="motor" viewBox="0 0 56 56" data-k="${K(()=>!!get(q.t))}" aria-label="${esc(q.n)}"><circle cx="28" cy="28" r="26" fill="#56666b" stroke="#c9d2d4" stroke-width="3"/><g class="rot">${[0,120,240].map(a=>`<path d="M28 28L24 6Q28 3 32 6Z" fill="#e8eeee" transform="rotate(${a} 28 28)"/>`).join('')}<circle cx="28" cy="28" r="5" fill="#222"/></g></svg><span hidden></span><b>${esc(q.n)}</b><small>${q.t}</small></div>`).join('')}</div>`;
  if(L.inst)o+=`<div class="insts">${L.inst.map(instHTML).join('')}</div>`;
  if(L.steps)o+=stepsHTML();
  if(L.ins.length)o+=`<h3 class="s7-entradas">Entradas</h3><div class="ctl">${L.ins.map((b,i)=>b.k==='sel'?selHTML(b,i):b.k==='sens'?`<div><span class="sens" data-k="${K(()=>!!phys(b.t))}"></span><b>${esc(b.n)}</b><small>${b.t} · sensor</small></div>`:`<div><span data-k="${K(()=>b.lock)}" data-c="lk"><button class="${b.k==='switch'?(b.c==='emg'?'emg':'sw'):'pb '+b.c}" data-in="${b.t}" data-k="${K(()=>b.on)}" data-c="dn" aria-label="${esc(b.n)} (tecla ${i+1})"></button></span><b>${esc(b.n)}</b><small title="Contacto físico">${b.t} · <span data-v="${V(()=>b.wire==='NC'?'NC':'NA')}"></span></small>${b.k==='push'?`<button class="mini" data-lock="${b.t}" data-k="${K(()=>b.lock)}" data-c="fx" aria-label="Fijar ${esc(b.n)}" data-v="${V(()=>b.lock?'Soltar':'Fijar')}"></button>`:''}</div>`).join('')}</div>`;
  if(L.ana)o+=L.ana.map((a,i)=>`<div class="ana"><label for="ana${i}"><span>${esc(a.n)}</span><code data-v="${V(()=>(isAbs(a.t)?a.t:opLab(a.t))+' = '+show(a.t))}"></code></label><div class="ar"><input type="range" id="ana${i}" min="${a.min||0}" max="${a.max??27648}" step="${a.step||1}" value="${a.v}" data-ana="${i}"><input type="number" min="${a.min||0}" max="${a.max??27648}" step="${a.step||1}" value="${a.v}" data-ana="${i}" aria-label="${esc(a.n)}: valor exacto"></div>${a.lab?`<small data-v="${V(()=>a.lab(a.v))}"></small>`:''}</div>`).join('');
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
  const val=`<b data-v="${V(num)}"></b><small>${esc(q.n)}</small>`,mk=(y0,h)=>(q.marks||[]).map(m=>{const y=y0+h-(m.v-mn)/(mx-mn)*h;return`<path d="M14 ${y}H106" class="imk" stroke="${m.c}"/><text x="108" y="${y+4}" class="iml" fill="${m.c}">${esc(m.l)}</text>`}).join('');
  if(q.k==='tank')return`<div class="inst"><svg viewBox="0 0 150 160" role="img" aria-label="${esc(q.n)}"><rect x="20" y="8" width="80" height="140" rx="8" class="itk"/><rect x="23" y="11" width="74" height="134" rx="5" class="iliq" data-st="${K(()=>`scaleY(${fr()})`)}" data-sp="transform"/>${mk(11,134)}</svg>${val}</div>`;
  if(q.k==='thermo')return`<div class="inst"><svg viewBox="0 0 150 160" role="img" aria-label="${esc(q.n)}"><rect x="50" y="8" width="20" height="124" rx="10" class="itk"/><circle cx="60" cy="140" r="15" class="ihot"/><rect x="54" y="12" width="12" height="122" rx="6" class="ihot iliq" data-st="${K(()=>`scaleY(${fr()})`)}" data-sp="transform"/>${mk(12,122)}</svg>${val}</div>`;
  const tk=[0,.25,.5,.75,1].map(f=>{const a=Math.PI*(1-f),x=70+55*Math.cos(a),y=80-55*Math.sin(a),x2=70+46*Math.cos(a),y2=80-46*Math.sin(a);return`<path d="M${x} ${y}L${x2} ${y2}" class="itc"/><text x="${70+66*Math.cos(a)}" y="${84-64*Math.sin(a)}" class="iml" text-anchor="middle">${String(+(mn+(mx-mn)*f).toFixed(1)).replace('.',',')}</text>`}).join('');
  return`<div class="inst"><svg viewBox="-10 0 160 92" role="img" aria-label="${esc(q.n)}"><path d="M15 80A55 55 0 0 1 125 80" class="igk"/>${tk}<path d="M70 80V30" class="ind" data-st="${K(()=>`rotate(${-90+180*fr()}deg)`)}" data-sp="transform"/><circle cx="70" cy="80" r="5" class="inc"/></svg>${val}</div>`;
}

/* ---------- vista de bloques de datos ---------- */
function dbView(){
  if(!DBROWS.length)return'';
  return DBROWS.map(({db,rows})=>`<h4 class="dbh">"${esc(db.n)}" <small>[DB${db.no}] · ${db.inst?(o=>{const B=(L.blocks||{})[o];return `DB de instancia de "${esc(o)}" ${!B||B.sys?'(instrucción de sistema)':'[FB'+B.no+']'}`})(db.of||db.inst):'acceso optimizado'}</small></h4><table class="wt dbt"><tr><th>Nombre</th><th>Tipo de datos</th><th>Valor de arranque</th><th title="Remanencia">Remanencia</th><th class="s7-right">Valor de observación</th></tr>${rows.map(r=>`<tr${r.c?` title="${esc(r.c)}"`:''}><td data-s7css="padding-left:${8+r.dep*16}px">${r.head?'▾ ':''}${esc(r.n)}</td><td>${esc(r.t)}</td><td>${r.head?'':esc(fmtV(r.t,V0[r.key]))}</td><td>${r.top&&(r.dep===0)?`<input type="checkbox" data-ret="${esc(db.n)}|${esc(r.n)}"${r.top.ret?' checked':''}${L.retEdit?'':' disabled'} aria-label="Remanencia de ${esc(r.n)}">`:`<span class="rh" data-v="${V(()=>r.top&&r.top.ret?'✓':'')}"></span>`}</td><td class="v" ${r.head?'>':`data-k="${K(()=>r.t==='Bool'&&!!get(r.key))}" data-v="${V(()=>show(r.key))}">`}</td></tr>`).join('')}</table>`).join('');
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
  let i=0,o='';TEM.forEach(([g,ls])=>{o+=`<h3>${g}</h3>`;ls.forEach(([id,n])=>{i++;const l=LS.find(x=>x.id===id);o+=l?`<a href="#${id}" class="${l===L?'cur ':''}${isDone(l)?'ok':''}"><span class="n">${isDone(l)?'✓':i}</span><span class="t">${esc(n)}</span></a>`:`<span class="pend" title="En preparación"><span class="n">${i}</span><span class="t">${esc(n)}</span></span>`})});
  const dn=LS.filter(isDone).length;$('#nav').innerHTML=`<div class="nh"><b>Diagnóstico S7-300 y S7-400 · STEP 7</b><small class="by">BOJ Automatización &amp; Control</small><div class="bar"><i class="s7-progress"></i></div><small>${dn} de ${TEMN} lecciones completadas</small><button class="thm" type="button" data-thm aria-label="Cambiar entre modo claro y oscuro"></button></div>`+o;thmLabel();
  $('.s7-progress').style.width=dn/TEMN*100+'%';$('#pct').textContent=Math.round(dn/TEMN*100)+' %';$('#pcs').textContent=`${dn} de ${TEMN} lecciones completadas`;$('#pbar').style.width=dn/TEMN*100+'%';
}
const mDone=l=>prog.m[l.id]||(prog.m[l.id]=[]);
const qDone=l=>prog.q[l.id]||(prog.q[l.id]={});
const isDone=l=>l.ms.every((_,i)=>mDone(l).includes(i))&&l.q.every((_,i)=>qDone(l)[i]);
function load(id){
  L=LS.find(l=>l.id===id)||LS[0];prog.last=L.id;save();CPUSTOP=null;
  L.mem={};if(L.rungs0)L.rungs=L.rungs0;L.view=null;if(L.cyc0===undefined)L.cyc0=L.cyc;L.cyc=L.cyc0;(L.ana||[]).forEach(a=>{if(a.v0==null)a.v0=a.v||0;a.v=a.v0;a.cut=false});L.ins.forEach(b=>{if(b.k==='sel')b.p=b.p0;b.on=false;b.lock=false;b.cutOn=false;b.wire=b.wire0||(b.wire0=b.wire)});
  (L.dbs||[]).forEach(db=>db.vars.forEach(v=>{if(v.ret0==null)v.ret0=v.ret;v.ret=v.ret0}));
  obsView=L.dbs&&L.dbFirst?'db':'var';
  render();window.scrollTo(0,0);
}
function render(){if(L.antes)L.antes();
  const alt=L.useAlt&&L.alt,cur=alt?L.alt:L;rungs=cur.rungs||(cur.scl?[]:L.rungs);MAIN=cur.scl?{prog:cur._prog||(cur._prog=sclParse(cur.scl)),ctx:{sub:{},ex:new Set()}}:null;GR=cur.graph||null;if(L.blocks0===undefined)L.blocks0=L.blocks;L.blocks=(alt&&L.alt.blocks)||L.blocks0;if(L.obs0===undefined)L.obs0=L.obs;L.obs=(alt&&L.alt.obs)||L.obs0;bare=!!(alt&&L.alt.bare);
  tg={};since={};bx={};cyc=0;simT=0;first=true;samples=[];FN=[];run=true;cacc=0;
  CALLS=[];const wc=n=>{if(Array.isArray(n))n.forEach(wc);else if(n.k==='par')n.b.forEach(wc);else if(n.k==='call'){prepCall(n,CALLS.length);CALLS.push(n)}};rungs.forEach(r=>wc(r.l));(L.obs||[]).forEach(o=>o.rungs.forEach(r=>wc(r.l)));L.hist=[];
  if(L.view!=null&&!CALLS[L.view])L.view=null;(L.obs||[]).forEach(b=>{b.acc=0;b.n_=0});
  buildData();if(GR)grSetup(GR);initData(false);if(L.init)L.init();
  let db=DBROWS.length+1;allBoxes().forEach(b=>b.db=db++);const gdb={};CALLS.forEach(c=>{const w=n=>{if(Array.isArray(n))n.forEach(w);else if(n.k==='par')n.b.forEach(w);else if(n.k==='box'&&isFB(n)&&!n.mi)n.db=gdb[n.id]||(gdb[n.id]=db++)};c.inner.forEach(r=>w(r.l))});
  const ix=LS.indexOf(L);
  sig=(L.trace||[...L.ins.map(b=>b.t).filter(Boolean),...L.outs.map(q=>q.t)].filter((t,i,a)=>a.indexOf(t)===i).slice(0,6)).map(t=>{const ty=typ(t),isA=ty!=='Bool',b=isA&&allBoxes().find(z=>z.id===t.split('.')[0]);const am=(L.amax||{})[t];
    return{t,a:isA,min:am&&am.length?am[0]:0,max:am?(am.length?am[1]:am):(b?(b.pt||b.pv):1),l:(L.tlab||{})[t]||(isAbs(t)&&L.sym[t]?L.sym[t][0]:opLab(t).replace(/"/g,'')).replace(/_/g,' ')}});
  const wrow=t=>[(isAbs(t)?'"'+(L.sym[t]||[t])[0]+'"':opLab(t)),isAbs(t)?t:'',typ(t),()=>show(t),()=>typ(t)==='Bool'&&!!get(t),(L.sym[t]||[])[1]||''];
  const rows=[...Object.keys(L.sym).map(wrow),...(L.watch||[]).map(wrow),...allBoxes().flatMap(b=>{const t=b.f[0]==='T';return[[`"${b.id}".${t?'ET':'CV'}`,'%DB'+b.db,t?'Time':'Int',()=>t?fmtT((bx[b.id]||{}).et||0):String((bx[b.id]||{}).cv||0),()=>false,`${b.f}: valor actual`],[`"${b.id}".${b.f==='CTD'?'QD':b.f[0]==='C'?'QU':'Q'}`,'%DB'+b.db,'Bool',()=>(bx[b.id]||{}).q?'TRUE':'FALSE',()=>!!(bx[b.id]||{}).q,`${b.f}: salida`]]})];
  const th=L.th();const hasDB=DBROWS.length>0;
  $('#main').innerHTML=`<div class="lh"><h2>${esc(L.title)}</h2><span class="tag">Lección ${temIx(L.id)+1} de ${TEMN}</span></div><p class="key">${L.key}</p>
  <div class="lab${L.sinTabla?' solo':L.dg?' condg':''}"><div class="ed"><div class="tb"><button id="run" data-k="${K(()=>!run)}" data-c="go" data-v="${V(()=>run?'Pausa':'RUN')}"></button><button id="step" title="Pausa la CPU y ejecuta un solo ciclo (avanza 100 ms)">1 ciclo</button>${L.dg?'':'<button id="rst" title="Pasa la CPU de STOP a RUN: se borra lo no remanente">Reiniciar CPU</button>'}${L.alt?`<label><input type="checkbox" id="alt"${L.useAlt?' checked':''}>${esc(L.alt.label)}</label>`:''}<span class="cyc" data-v="${V(()=>`Ciclo ${cyc} · ${(simT/1000).toFixed(1).replace('.',',')} s`)}"></span></div><div class="segs${L.dg?' dgsegs':''}">${L.dg?dgPane():segsHTML()}</div></div>
  <div class="side">${bench()}<div class="box msb"><h3>Misiones <span class="mc" data-v="${V(()=>mDone(L).length+' de '+L.ms.length)}"></span></h3><ul class="ms" id="ms">${L.ms.map((m,i)=>`<li data-i="${i}" class="${mDone(L).includes(i)?'ok':''}"><i>${mDone(L).includes(i)?'✓':''}</i><span>${m[0]}</span></li>`).join('')}</ul><div class="done" id="done" hidden><span>Lección completada</span>${LS[ix+1]?`<a href="#${LS[ix+1].id}">Siguiente: ${esc(LS[ix+1].n)}</a>`:''}</div></div></div>
  <div class="ins${L.sinTabla?' nohay':''}${insMin?' min':''}"><div class="tabs" role="tablist"><button data-tab="obs" role="tab" class="${tab==='obs'?'cur':''}">${hasDB?'Observación y DB':'Tabla de observación'}</button><button data-tab="trc" role="tab" class="${tab==='trc'?'cur':''}">Diagrama de tiempos</button><button class="mn" id="mn" aria-expanded="${!insMin}">${insMin?'Mostrar panel':'Minimizar panel'}</button></div><div class="panes" data-tab="${tab}"><div class="pane obs"><h4 class="pt">${hasDB?`<span class="ov"><button data-ov="var" class="${obsView==='var'?'cur':''}">Tabla de observación</button><button data-ov="db" class="${obsView==='db'?'cur':''}">Bloques de datos</button></span>`:'Tabla de observación'}</h4>${hasDB?'':''}<div class="ovp" data-ov="${obsView}"><div class="ovv"><table class="wt"><tr><th>Nombre</th><th>Dirección</th><th>Tipo</th><th class="s7-right">Valor</th></tr>${rows.map(r=>`<tr title="${esc(r[5])}"><td>${esc(r[0])}</td><td><code>${r[1]}</code></td><td>${r[2]}</td><td class="v" data-k="${K(r[4])}" data-v="${V(r[3])}"></td></tr>`).join('')}</table></div>${hasDB?`<div class="ovd">${dbView()}</div>`:''}</div></div><div class="pane trp"><h4 class="pt">Diagrama de tiempos</h4><div class="fig" data-s7css="height:${sig.length*34+30}px"><svg id="trs"></svg></div></div></div></div></div>
  <div class="dock${L.ins.length?'':' nohay'}" aria-label="Acceso rápido a entradas y salidas">${L.ins.length?`<div class="di">${L.ins.filter(b=>b.k==='sel').map(b=>`<span class="dsel">${b.pos.map((p,j)=>`<button data-sel="${L.ins.indexOf(b)}|${j}" data-k="${K(()=>b.p===j)}" data-c="cur">${esc(p)}</button>`).join('')}</span>`).join('')}${L.ins.filter(b=>b.k!=='sens'&&b.k!=='sel').map(b=>`<button class="db ${b.k==='switch'?(b.c==='emg'?'r':'dsw'):b.c}" data-in="${b.t}" data-k="${K(()=>b.on)}" data-c="dn">${esc(b.n)}</button>`).join('')}</div>`:''}<div class="dq">${L.outs.filter((q,i,a)=>a.findIndex(z=>z.t===q.t)===i).map(q=>`<span><i data-k="${K(()=>!!get(q.t))}" data-s7css="--lc:${LC[q.c]||'#3cff6a'}"></i>${esc(q.n)}</span>`).join('')}</div></div>
  <div class="cols"><div class="th">${th}<div class="note"><b>En STEP 7</b>${L.tia}</div><div class="note bad"><b>Error típico</b>${L.err}${L.alt?`<small class="alth">Pruébalo en el simulador: marca la casilla «${esc(L.alt.label)}», arriba del programa.</small>`:''}</div></div>
  <div><div class="box"><h3>Comprueba lo aprendido</h3>${L.q.map((q,i)=>`<div class="q" data-q="${i}"><p>${q[0]}</p>${qOrd(L.id,i,q[1].length).map(j=>`<button data-o="${j}" class="${qDone(L)[i]&&j===q[2]?'yes':''}">${q[1][j]}</button>`).join('')}<p class="ex"${qDone(L)[i]?'':' hidden'}>${q[3]}</p></div>`).join('')}</div></div></div>
  ${L.shot?`<section class="real"><h3>Así se ve en STEP 7 <small>${esc(L.shot.sub)}</small></h3><div class="rg"><figure>${[].concat(L.shot.src).map((u,i)=>`<button data-zoom="${u}" class="shv"${i?' hidden':''} aria-label="Ampliar captura"><img src="${u}" alt="${esc(L.shot.alt)}" loading="lazy"></button>`).join('')}${[].concat(L.shot.src).length>1?`<div class="shs" role="tablist">${[].concat(L.shot.src).map((u,i)=>`<button data-shv="${i}" class="${i?'':'cur'}">${esc((L.shot.views||[])[i]||'Vista '+(i+1))}</button>`).join('')}</div>`:''}<figcaption>Captura real de STEP 7 V5.7 · clic para ampliar</figcaption></figure><ol>${L.shot.pts.map(p=>`<li>${p}</li>`).join('')}</ol></div></section>`:''}
  <div class="nx">${LS[ix-1]?`<a href="#${LS[ix-1].id}">← ${esc(LS[ix-1].n)}</a>`:'<span></span>'}${LS[ix+1]?`<a href="#${LS[ix+1].id}">${esc(LS[ix+1].n)} →</a>`:''}</div>
  <p class="foot">Esta práctica se realiza en un simulador. No sustituye las instrucciones de seguridad de la planta ni habilita para intervenir equipos reales. El progreso se guarda en este navegador. En «Mi avance» puedes guardarlo para continuar en el curso completo.</p><p class="foot">Material de uso personal del alumno: prohibida su copia, reventa o distribución. © 2026 BOJ Automatización &amp; Control. Curso independiente, sin relación con Siemens AG. SIMATIC, STEP 7, S7-300, S7-400, S7-PLCSIM, ET 200 y MICROMASTER son marcas registradas de Siemens AG; las capturas de pantalla se muestran con fines educativos.</p>`;
  for(const el of document.querySelectorAll('#main [data-s7css]')){
    for(const rule of el.dataset.s7css.split(';')){
      const [name,value]=rule.split(':');
      if(value && /^(--lc|height|width|margin|max-width|min-width|padding-left|top|left)$/.test(name))el.style.setProperty(name,value)
    }
    el.removeAttribute('data-s7css')
  }
  bind();nav();scan(0);paint();checkDone();
  trRO.disconnect();trRO.observe($('#trs'));
}
function qOrd(id,i,n){let h=2166136261;for(const c of id+'#'+i)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;const o=[...Array(n).keys()];for(let k=n-1;k>0;k--){h=Math.imul(h^(h>>>15),2246822507)>>>0;h=(h^(h>>>13))>>>0;const r=h%(k+1);[o[k],o[r]]=[o[r],o[k]]}return o}
function bind(){const root=$('#main');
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
    const W=wOf(c.inner),s=B.exec?'<p class="note" data-s7css="margin:10px 14px"><b>Instrucción de sistema</b>El código de '+esc(c.b)+' no se puede abrir: es una instrucción de Siemens. '+(B.sysNote||'Lo que sí ves es su interfaz y su DB de instancia, donde viven los parámetros PID. Se ajustan desde la ventana de puesta en servicio.')+'</p>':B.scl?sclHTML(B._prog,c.ctx,'Lenguaje: SCL'):c.inner.map((r,i)=>segH(r,i,W)).join(''),f=ifaceHTML(c,B);LBL=null;
    return o+`<div class="bvh"><button data-back="1">← Volver a Main</button><div><b>"${esc(c.b)}" <small>${B.sys?'· instrucción de sistema':'['+B.type+B.no+']'}</small></b><small>${esc(B.title||'')}</small></div></div><div class="bvc"><span>Llamada que estás viendo:</span>${same.map(x=>`<button data-call="${x.ix}" class="${x===c?'cur':''}">${esc(x.lab||x.inst||'Llamada '+(x.ix+1))}</button>`).join('')}${B.type==='FB'?`<small>datos en el DB de instancia "${esc(c.inst)}"</small>`:''}</div>${f}${s}`}
  if(L.obs){o+=`<h3 class="obh">"Main" <small>[OB1] · Program cycle: se ejecuta en cada ciclo</small></h3>`}
  if(GR){o=grHTML(GR);if(rungs.length)o+=`<h3 class="obh">"Main" [OB1] <small>segmento 1: llamada a "${esc(GR.fb)}" con su DB de instancia · segmentos siguientes:</small></h3>`+rungs.map((r,i)=>segH(r,i+1,wOf(rungs))).join('');return o}
  if(MAIN)o=sclLeg+sclHTML(MAIN.prog,MAIN.ctx,`"Main" [OB1] · Lenguaje: SCL`);
  else o+=rungs.map((r,i)=>segH(r,i,wOf(rungs))).join('');
  (L.obs||[]).forEach(b=>{o+=`<h3 class="obh">"${esc(b.n)}" <small>[${b.ob}] · ${esc(b.d)}</small><span class="obn" data-v="${V(()=>'ejecuciones: '+b.n_)}"></span></h3>`+b.rungs.map((r,i)=>segH(r,i,wOf(b.rungs))).join('')});
  return o;
}
function ifaceHTML(c,B){
  const sec={Input:'Entradas: el valor llega desde la llamada',Output:'Salidas: el bloque las escribe y vuelven a la llamada',InOut:'Entrada/salida: se lee y se escribe la misma variable de la llamada',Static:'Memoria propia del FB: se conserva entre ciclos, en el DB de instancia',Temp:'Temporales: solo valen durante esta ejecución; no tienen valor inicial garantizado'};
  return`<table class="wt ifc"><caption>Interfaz del bloque, con los valores de esta llamada</caption><tr><th>Nombre</th><th>Tipo de datos</th><th>Parámetro de la llamada</th><th class="s7-right">Valor</th></tr>${['Input','Output','InOut','Static','Temp'].filter(s=>(B.iface[s]||[]).length).map(s=>`<tr class="sec"><td colspan="4"><b>${s}</b> <small>${sec[s]}</small></td></tr>`+B.iface[s].map(v=>{const k=c.sub[v.n],tm=IECT[v.t];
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
  // un clic corto cuenta como presionado en la próxima comprobación, aunque ya se haya soltado
  (L.ins||[]).forEach(b=>{b.ph=false});
}
function checkDone(){const d=$('#done');if(d)d.hidden=!isDone(L);nav()}

/* ---------- eventos ---------- */
const press=(t,on)=>{const b=btn(t);if(!b||b.k==='sens')return;if(b.k==='switch'){if(on)b.on=!b.on}else if(!b.lock){b.on=on;if(on){b.hit=true;b.ph=true}}};
document.addEventListener('pointerdown',e=>{const el=e.target.closest('[data-in]');if(!el)return;e.preventDefault();const b=btn(el.dataset.in);if(!b)return;
  if(b.k==='push'&&e.shiftKey){b.lock=!b.lock;b.on=b.lock;return}press(b.t,true);if(b.k==='push'){const id=e.pointerId,up=ev=>{if(ev.pointerId!==id)return;press(b.t,false);removeEventListener('pointerup',up);removeEventListener('pointercancel',up)};addEventListener('pointerup',up);addEventListener('pointercancel',up)}});
document.addEventListener('keydown',e=>{if(e.repeat||e.target.tagName==='INPUT'||e.target.tagName==='SELECT')return;const cg=e.target.closest&&e.target.closest('[data-call]');if(cg&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openView(+cg.dataset.call);return}const gk=e.target.closest&&e.target.closest('[data-gstep]');if(gk&&(e.key==='Enter'||e.key===' ')){e.preventDefault();grClick(gk.dataset.gstep);paint();return}const n=+e.key;let b=null;
  if(n>=1&&n<=L.ins.length)b=L.ins[n-1];else if((e.key===' '||e.key==='Enter')&&e.target.dataset&&e.target.dataset.in)b=btn(e.target.dataset.in);
  if(b&&b.k==='sel'){e.preventDefault();b.p=(b.p+1)%b.pos.length;return}
  if(b){e.preventDefault();press(b.t,true)}});
document.addEventListener('keyup',e=>{const n=+e.key;let b=null;if(n>=1&&n<=L.ins.length)b=L.ins[n-1];else if((e.key===' '||e.key==='Enter')&&e.target.dataset&&e.target.dataset.in)b=btn(e.target.dataset.in);if(b&&b.k==='push')press(b.t,false)});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.cyc){L.cyc=+t.value;cacc=0;toast('Tiempo de ciclo de OB1: '+t.value+' ms');return}if(t.dataset.chk){L.mem[t.dataset.chk]=t.checked;return}if(t.dataset.pid){const v=+t.value;if(!isFinite(v)||v<0)return toast('Valor no válido');put(t.dataset.pid,v);L.mem.pidEdit=(L.mem.pidEdit||0)+1;toast(t.dataset.pid.split('.').pop()+' = '+String(v).replace('.',',')+' cargado en el DB de instancia');return}if(t.dataset.ret){const[d,v]=t.dataset.ret.split('|');const x=L.dbs.find(z=>z.n===d).vars.find(z=>z.n===v);x.ret=t.checked;L.mem.retChg=1;toast(`${v}: ${t.checked?'remanente':'no remanente'}. Se aplica al próximo arranque de la CPU`);return}if(L.change)L.change(t)});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.ana==null)return;const a=L.ana[+t.dataset.ana];let v=+t.value;if(isNaN(v))return;v=Math.max(a.min||0,Math.min(a.max??27648,v));a.v=v;document.querySelectorAll(`[data-ana="${t.dataset.ana}"]`).forEach(x=>{if(x!==t)x.value=v});L.mem.ana=1});
document.addEventListener('click',e=>{
  const dbr=e.target.closest('[data-x],[data-s7b],[data-s7rec]');if(dbr&&L.click){L.click(dbr);paint();return}
  const gs=e.target.closest('[data-gstep]');if(gs){grClick(gs.dataset.gstep);paint();return}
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
  else if(t.dataset.tab){if(insMin)$('#mn').click();tab=t.dataset.tab;try{localStorage.setItem('boj-tab',tab)}catch(e){}$('.panes').dataset.tab=tab;document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('cur',x.dataset.tab===tab));drawTrace()}
  else if(t.dataset.sel){const[i,j]=t.dataset.sel.split('|').map(Number);L.ins[i].p=j}
  else if(t.dataset.lock){const b=btn(t.dataset.lock);b.lock=!b.lock;b.on=b.lock}
  else if(t.dataset.o!=null){const q=t.closest('.q'),i=+q.dataset.q,j=+t.dataset.o,Q=L.q[i];q.querySelectorAll('button').forEach(x=>x.classList.remove('yes','no'));t.classList.add(j===Q[2]?'yes':'no');q.querySelector('.ex').hidden=false;q.querySelector('.ex').innerHTML=(j===Q[2]?'Correcto. ':'No exactamente. ')+Q[3];qDone(L)[i]=j===Q[2];((prog.qt||(prog.qt={}))[L.id]||(prog.qt[L.id]={}))[i]=Date.now();save();checkDone()}
  else if(t.dataset.pidtune){pidTune(t.dataset.pidtune)}
  else if(t.dataset.piddef){const i=t.dataset.piddef;[1,20,0].forEach((v,j)=>put(i+'.'+PIDP[j],v));pidSync(i);toast('Valores de fábrica de PID_Compact: Gain = 1,0 · Ti = 20,0 s · Td = 0,0 s')}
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

// Navegación del curso BOJ para pantallas angostas.
const menuLecciones=document.querySelector('.s7-menu');
const barraLecciones=document.getElementById('nav');
function desplegarMenu(abierto) {
  menuLecciones.setAttribute('aria-expanded',String(abierto));
  barraLecciones.classList.toggle('s7-visible',abierto);
  if(abierto) {
    const actual=barraLecciones.querySelector('.cur');
    if(actual)barraLecciones.scrollTop=Math.max(0,actual.offsetTop-barraLecciones.offsetTop-50)
  }
}
menuLecciones.addEventListener('click',()=>desplegarMenu(!barraLecciones.classList.contains('s7-visible')));
barraLecciones.addEventListener('click',e=>{if(e.target.closest('a[href^="#"]'))desplegarMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&barraLecciones.classList.contains('s7-visible')){
    desplegarMenu(false);menuLecciones.focus()
  }
});
addEventListener('hashchange',()=>desplegarMenu(false));
const moduloIds=TEM[0][1].map(([id])=>id);
const finalizadas=()=>LS.filter(isDone).map(l=>l.id);
const anclaModulo=document.getElementById('boj-tools');


window.bojModulo?.({
 slug:'s7-300-400',
 lecciones:TEM[0][1].map(([id,titulo])=>({id,titulo})),total:26,
 abrir:id=>{
   if(!moduloIds.includes(id))return;
   desplegarMenu(false);
   if(location.hash==='#'+id)window.scrollTo(0,0);
   else location.hash=id
 },
 completadas:finalizadas,
 activa:()=>L.id,
 exportar:()=>({
   m:Object.fromEntries(LS.map(l=>[l.id,[...mDone(l)]])),
   q:Object.fromEntries(LS.map(l=>[l.id,{...qDone(l)}])),
   last:L.id
 }),
 ancla:anclaModulo
});

})();
