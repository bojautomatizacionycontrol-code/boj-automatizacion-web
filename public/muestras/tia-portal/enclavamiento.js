/* Lección de enclavamiento y simulador del curso BOJ, adaptados para la muestra web. */
{
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* ---------- constructores de instrucciones ---------- */
const NO=t=>({k:'no',t}),NC=t=>({k:'nc',t}),P=(t,m)=>({k:'p',t,m}),N=(t,m)=>({k:'n',t,m});
const PAR=(...b)=>({k:'par',b:b.map(x=>Array.isArray(x)?x:[x])});
const BOX=(f,id,o)=>({k:'box',f,id,...o});
const CMP=(op,a,b,ty='Int')=>({k:'cmp',op,a,b,ty}),MOVE=(i,o)=>({k:'box',f:'MOVE',in:i,out:o}),ADD=(a,b,o)=>({k:'box',f:'ADD',in1:a,in2:b,out:o}),SUB=(a,b,o)=>({k:'box',f:'SUB',in1:a,in2:b,out:o});
const isFB=b=>!['MOVE','ADD','SUB'].includes(b.f),isW=t=>typeof t==='string'&&/^M[WD]\d/.test(t);
const C=t=>({k:'coil',f:'',t}),CN=t=>({k:'coil',f:'/',t}),S=t=>({k:'coil',f:'S',t}),R=t=>({k:'coil',f:'R',t});
const pb=(t,n,c,o={})=>({t,n,k:'push',c,wire:'NO',...o}), sw=(t,n,o={})=>({t,n,k:'switch',wire:'NO',...o});
const lamp=(t,n,c)=>({t,n,k:'lamp',c}), motor=(t,n,o={})=>({t,n,k:'motor',...o});

/* ---------- lecciones ---------- */
const LS=[
{id:'enclavamiento',shot:{src:['/muestras/tia-portal/img/tia-enclavamiento.jpg','/muestras/tia-portal/img/tia-enclavamiento-2.jpg'],views:['Paro prioritario','Marcha prioritaria'],sub:'marcha y paro con retención',alt:'TIA Portal: enclavamiento con paro prioritario y con marcha prioritaria',pts:['Segmento 1: el contacto <code>"Motor_M1"</code> (%Q0.0) va en paralelo con la marcha. Es la <b>retención</b>: la salida se mantiene sola cuando sueltas el pulsador.','El NC de paro está <b>después</b> del paralelo, así que corta las dos ramas: si presionas marcha y paro juntos, gana el paro. Es el esquema que se usa en la industria.','Segmento 2 (botón «Marcha prioritaria»): el paro solo está en la rama de retención. Con los dos pulsadores presionados, la marcha sigue mandando. Sirve para comparar, no para una máquina real.']},n:'Enclavamiento',title:'Enclavamiento (autorretención): marcha y paro',
key:'Un contacto de la propia salida, en paralelo con Marcha, mantiene la bobina activada cuando sueltas el pulsador.',
sym:{'I0.0':['Marcha_S1','Pulsador de marcha'],'I0.1':['Paro_S0','Pulsador de paro'],'Q0.0':['Motor_M1','Motor con paro prioritario'],'Q0.1':['Motor_M2','Motor con marcha prioritaria']},
rungs:[{t:'Paro prioritario (el más usado)',c:'Al soltar Marcha, el contacto de %Q0.0 mantiene la bobina: se «enclava»',l:[PAR(NO('I0.0'),NO('Q0.0')),NC('I0.1')],o:[C('Q0.0')]},{t:'Marcha prioritaria (para comparar)',c:'El paro solo está en la rama de retención: si presionas los dos, gana la marcha',l:[PAR(NO('I0.0'),[NO('Q0.1'),NC('I0.1')])],o:[C('Q0.1')]}],
ins:[pb('I0.0','Marcha','g'),pb('I0.1','Paro','r')],outs:[motor('Q0.0','M1'),motor('Q0.1','M2')],
ms:[['Arranca M1, suelta Marcha y comprueba que sigue girando',h=>h.v('Q0.0')&&!h.v('I0.0')&&h.d('Q0.0')>1500],['Para M1 con el pulsador de paro',h=>{if(h.d('Q0.0')>400)h.m.a=1;return h.m.a&&h.v('I0.1')&&!h.v('Q0.0')}],['Fija Paro con «Fijar» y presiona Marcha: M1 no arranca, M2 sí',h=>h.v('I0.0')&&h.v('I0.1')&&!h.v('Q0.0')&&h.v('Q0.1')]],
q:[['¿Qué hace el contacto %Q0.0 en paralelo con Marcha?',['Mantiene la bobina activada al soltar Marcha','Detiene el motor','Nada, es decorativo'],0,'Mientras la salida está a 1, su propio contacto cierra el paso aunque Marcha se abra.'],
['Con paro prioritario, si presionas Marcha y Paro a la vez…',['El motor arranca','El motor se para','El PLC da error'],1,'El paro está en serie con todo el segmento: si se abre, no pasa nada a la bobina. Es lo seguro.']],
th:()=>`<h3>El circuito de marcha y paro</h3><p>Es el segmento más famoso de la automatización. Con un pulsador de marcha (que vuelve solo) queremos que el motor siga funcionando. Para ello, la salida se "sujeta" a sí misma con un contacto en paralelo: eso es la <b>autorretención</b> o <b>enclavamiento</b>.</p><ol><li>Presionas Marcha → llega corriente a la bobina → <code>%Q0.0</code> = 1.</li><li>En el ciclo siguiente el contacto <code>%Q0.0</code> ya está cerrado.</li><li>Sueltas Marcha → la corriente sigue llegando por la rama de <code>%Q0.0</code>.</li><li>Presionas Paro → se abre el contacto NC → la bobina cae y el enclavamiento se pierde.</li></ol><p>Aquí el paro está cableado NA para verlo claro. En el proyecto final lo haremos con NC físico, como en una máquina real.</p>`,
tia:'La primera vez que presiones Marcha en modo paso a paso verás que el contacto de retención se cierra un ciclo después de la bobina.',
err:'Poner el paro dentro de la rama paralela: se obtiene una marcha prioritaria. Si presionas Marcha y Paro a la vez, el motor no se para.'}
];
const HZ=[10,5,2.5,2,1.25,1,0.625,0.5];

/* ---------- estado ---------- */
let tab='obs',insMin=false;try{insMin=localStorage.getItem('boj-tia-muestra-min')==='1'}catch(e){}
try{tab=localStorage.getItem('boj-tia-muestra-tab')||'obs'}catch(e){}
let L,rungs,tg={},since={},bx={},cyc=0,simT=0,run=true,first=true,FN=[],dyn=[],dtx=[],samples=[],lastS=0,prog={m:{},q:{}};
try{prog=Object.assign(prog,JSON.parse(localStorage.getItem('boj-tia-muestra-enclavamiento')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('boj-tia-muestra-enclavamiento',JSON.stringify(prog))}catch(e){}};
const K=(f,c)=>(FN.push(f),FN.length-1);
const V=f=>(FN.push(f),FN.length-1);
const get=t=>tg[t]||0;
const isIn=t=>L.ins.some(b=>b.t===t);
const btn=t=>L.ins.find(b=>b.t===t);
const sname=t=>L.sym[t]?L.sym[t][0]:'';
const addr=t=>/^(?:[IQM]|M[WBD])\d/.test(t)?'%'+t:t.includes('.')?`"${t.split('.')[0]}".${t.split('.')[1]}`:t;
const fmtT=ms=>{ms=Math.round(ms/10)*10;if(!ms)return'T#0ms';const s=Math.floor(ms/1000),r=ms%1000;return'T#'+(s?s+'s':'')+(r?r+'ms':'')};
const allBoxes=()=>{const a=[];const w=n=>{if(Array.isArray(n))n.forEach(w);else if(n.k==='par')n.b.forEach(w);else if(n.k==='box'&&isFB(n))a.push(n)};rungs.forEach(r=>w(r.l));return a};
const val=x=>typeof x==='number'?x:get(x);
const i16=v=>((v+32768)%65536+65536)%65536-32768;
function evMath(n,p){if(p){if(n.f==='MOVE')tg[n.out]=val(n.in);else if(n.f==='ADD')tg[n.out]=i16(val(n.in1)+val(n.in2));else if(n.f==='SUB')tg[n.out]=i16(val(n.in1)-val(n.in2))}return p}

/* ---------- motor de ejecución ---------- */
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
  tg[b.id+'.Q']=tg[b.id+'.QU']=s.q?1:0;tg[b.id+'.QD']=s.qd?1:0;tg[b.id+'.ET']=s.et;tg[b.id+'.CV']=s.cv;
  return s.q;
}
function ev(n,p,dt){
  n._i=p;let o=false;
  switch(n.k){
    case'no':n._c=!!get(n.t);o=p&&n._c;break;
    case'nc':n._c=!get(n.t);o=p&&n._c;break;
    case'p':{const c=!!get(n.t);n._c=c&&!get(n.m);tg[n.m]=c?1:0;o=p&&n._c;break}
    case'n':{const c=!!get(n.t);n._c=!c&&!!get(n.m);tg[n.m]=c?1:0;o=p&&n._c;break}
    case'par':for(const br of n.b)if(evS(br,p,dt))o=true;break;
    case'cmp':{const A=val(n.a),B=val(n.b);n._c=({'==':A===B,'<>':A!==B,'>':A>B,'<':A<B,'>=':A>=B,'<=':A<=B})[n.op];o=p&&n._c;break}
    case'box':o=isFB(n)?evBox(n,p,dt):evMath(n,p);break;
  }
  n._o=o;return o;
}
function evS(a,p,dt){a._i=p;for(const n of a)p=ev(n,p,dt);a._o=p;return p}
function scan(dt){
  simT+=dt;
  for(const b of L.ins){const on=b.on||b.hit;b.hit=false;tg[b.t]=b.cutOn?0:((b.wire==='NC')?!on:on)?1:0}
  tg['M1.0']=first?1:0;tg['M1.1']=0;tg['M1.2']=1;tg['M1.3']=0;
  HZ.forEach((f,i)=>{tg['M0.'+i]=((simT/1000*f)%1)<.5?1:0});
  for(const r of rungs){const p=evS(r.l,true,dt);r._p=p;for(const c of r.o){c._i=p;if(c.f==='')tg[c.t]=p?1:0;else if(c.f==='/')tg[c.t]=p?0:1;else if(c.f==='S'){if(p)tg[c.t]=1}else if(c.f==='R'){if(p)tg[c.t]=0}}}
  first=false;cyc++;
  for(const k in tg){if(tg[k]){if(since[k]==null)since[k]=simT}else since[k]=null}
  const v=sig.map(s=>get(s.t));const prev=samples[samples.length-1];
  if(!prev||v.some((x,i)=>x!==prev.v[i]))samples.push({t:simT,v});
  while(samples.length>2&&samples[1].t<simT-WIN-2000)samples.shift();
}

/* ---------- dibujo LAD ---------- */
const CW=100,RH=100,TOP=62;
function pinsOf(b){const T=fmtT(b.pt);
  switch(b.f){case'TON':case'TOF':case'TP':return{L:[['IN'],['PT',T]],R:[['Q'],['ET','ET']],ty:'Time'};
  case'TONR':return{L:[['IN'],['R',b.r,1],['PT',T]],R:[['Q'],['ET','ET']],ty:'Time'};
  case'CTU':return{L:[['CU'],['R',b.r,1],['PV',b.pv]],R:[['Q'],['CV','CV']],ty:'Int'};
  case'CTD':return{L:[['CD'],['LD',b.ld,1],['PV',b.pv]],R:[['Q'],['CV','CV']],ty:'Int'};
  case'CTUD':return{L:[['CU'],['CD',b.cd,1],['R',b.r,1],['LD','',1],['PV',b.pv]],R:[['QU'],['QD','QD'],['CV','CV']],ty:'Int'};
  case'MOVE':return{L:[['EN'],['IN',b.in,'o']],R:[['ENO'],['OUT1',b.out,'o']],ty:''};
  case'ADD':case'SUB':return{L:[['EN'],['IN1',b.in1,'o'],['IN2',b.in2,'o']],R:[['ENO'],['OUT',b.out,'o']],ty:'Int'}}}
const opLab=t=>typeof t==='number'?String(t):sname(t)?`"${sname(t)}"`:addr(t);
const opTxt=(t,x,y,an)=>typeof t==='number'?`<text class="pv" x="${x}" y="${y}" text-anchor="${an}">${t}</text>`:`<text class="pv" x="${x}" y="${y}" text-anchor="${an}" data-v="${V(()=>opLab(t)+' = '+get(t))}"></text>`;
function sz(n){
  if(Array.isArray(n)){let w=0,h=RH;for(const e of n){const s=sz(e);w+=s.w;h=Math.max(h,s.h)}return n._s={w:Math.max(w,40),h}}
  if(n.k==='par'){let w=0,h=0;for(const b of n.b){const s=sz(b);w=Math.max(w,s.w);h+=s.h}return n._s={w:w+40,h}}
  if(n.k==='box'){const P=pinsOf(n),rows=Math.max(P.L.length,P.R.length);return n._s={w:isFB(n)?280:400,h:TOP+(rows-1)*26+16+34}}
  if(n.k==='cmp')return n._s={w:170,h:RH+14};
  return n._s={w:/^[IQM]\d/.test(n.t)?CW:150,h:RH};
}
const wire=(x1,y1,x2,y2,f)=>`<path class="w" data-k="${K(f)}" d="M${x1} ${y1}L${x2} ${y2}"/>`;
const lab=(t,cx,y)=>`<text class="ad" x="${cx}" y="${y-36}" text-anchor="middle">${esc(addr(t))}</text>${sname(t)?`<text class="sy" x="${cx}" y="${y-21}" text-anchor="middle">"${esc(sname(t))}"</text>`:''}`;
function dCt(n,x,y){
  const w=n._s.w,cx=x+w/2,a=cx-12,b=cx+12;let o=wire(x,y,a,y,()=>n._i)+wire(b,y,x+w,y,()=>n._o);
  o+=`<g${isIn(n.t)?` class="hot" data-in="${n.t}"`:''}><rect class="cf" data-k="${K(()=>n._c)}" x="${a}" y="${y-13}" width="24" height="26"/>`;
  o+=`<path class="pl" data-k="${K(()=>n._c)}" d="M${a} ${y-15}V${y+15}M${b} ${y-15}V${y+15}${n.k==='nc'?`M${a+4} ${y+12}L${b-4} ${y-12}`:''}"/>`;
  if(n.k==='p'||n.k==='n')o+=`<text class="pn" x="${cx}" y="${y+5}" text-anchor="middle">${n.k.toUpperCase()}</text>`;
  o+=lab(n.t,cx,y)+'</g>';
  if(n.m)o+=`<text class="ad" x="${cx}" y="${y+32}" text-anchor="middle">%${n.m}</text>`;
  return o;
}
function dBox(b,x,y){
  const fb=isFB(b),P=pinsOf(b),rows=Math.max(P.L.length,P.R.length),bx0=x+(fb?64:150),bw=126,bh=30+(rows-1)*26+14,cx=bx0+bw/2;
  let o=wire(x,y,bx0,y,()=>b._i)+wire(bx0+bw,y,x+b._s.w,y,()=>b._o);
  if(fb)o+=`<text class="ad" x="${cx}" y="${y-50}" text-anchor="middle">%DB${b.db}</text><text class="sy" x="${cx}" y="${y-36}" text-anchor="middle">"${esc(b.id)}"</text>`;
  o+=`<rect class="bx" data-k="${K(()=>b._i)}" x="${bx0}" y="${y-30}" width="${bw}" height="${bh}" rx="3"/><text class="bt" x="${cx}" y="${y-12}" text-anchor="middle">${b.f} <tspan class="tt">${P.ty}</tspan></text>`;
  P.L.forEach((p,i)=>{const yy=y+i*26;o+=`<text x="${bx0+6}" y="${yy+5}">${p[0]}</text>`;if(i){o+=`<path class="grd" d="M${bx0-12} ${yy}H${bx0}"/>`;
    if(p[2]==='o')o+=opTxt(p[1],bx0-15,yy+4,'end');
    else if(p[2]){const t=p[1];o+=t?`<text class="pv" data-k="${K(()=>!!get(t))}" x="${bx0-15}" y="${yy+4}" text-anchor="end">${esc(addr(t))}</text>`:`<text class="ad" x="${bx0-15}" y="${yy+4}" text-anchor="end">…</text>`}
    else o+=`<text class="pv" x="${bx0-15}" y="${yy+4}" text-anchor="end">${esc(p[1])}</text>`}});
  P.R.forEach((p,i)=>{const yy=y+i*26;o+=`<text x="${bx0+bw-6}" y="${yy+5}" text-anchor="end">${p[0]}</text>`;if(i&&p[2]==='o'){o+=`<path class="grd" d="M${bx0+bw} ${yy}H${bx0+bw+12}"/>`+opTxt(p[1],bx0+bw+15,yy+4,'start')}else if(i){o+=`<path class="grd" d="M${bx0+bw} ${yy}H${bx0+bw+12}"/>`;
    const f=p[1]==='ET'?()=>fmtT((bx[b.id]||{}).et||0):p[1]==='CV'?()=>String((bx[b.id]||{}).cv||0):()=>(bx[b.id]||{}).qd?'TRUE':'FALSE';
    o+=`<text class="pv" ${p[1]==='QD'?`data-k="${K(()=>!!(bx[b.id]||{}).qd)}" `:''}data-v="${V(f)}" x="${bx0+bw+15}" y="${yy+4}"></text>`}});
  return o;
}
function dPar(n,x,y){
  let o='',by=y,yl=y;const w=n._s.w;
  n.b.forEach(b=>{o+=wire(x+10,by,x+20,by,()=>n._i)+dS(b,x+20,by)+wire(x+20+b._s.w,by,x+w-10,by,()=>b._o);yl=by;by+=b._s.h});
  return o+wire(x,y,x+10,y,()=>n._i)+wire(x+10,y,x+10,yl,()=>n._i)+wire(x+w-10,y,x+w-10,yl,()=>n._o)+wire(x+w-10,y,x+w,y,()=>n._o);
}
function dCmp(n,x,y){
  const w=n._s.w,cx=x+w/2;let o=wire(x,y,cx-26,y,()=>n._i)+wire(cx+26,y,x+w,y,()=>n._o);
  const a=n.a,b=n.b,cst=v=>n.ty==='Time'?fmtT(v):String(v);
  o+=`<text class="ad" x="${cx}" y="${y-36}" text-anchor="middle">${esc(addr(a))}</text>${sname(a)?`<text class="sy" x="${cx}" y="${y-23}" text-anchor="middle">"${esc(sname(a))}"</text>`:''}`;
  o+=`<rect class="bx" data-k="${K(()=>n._c)}" x="${cx-26}" y="${y-17}" width="52" height="36" rx="3"/><text class="op" x="${cx}" y="${y+2}" text-anchor="middle">${esc(n.op)}</text><text class="tt" x="${cx}" y="${y+14}" text-anchor="middle">${n.ty}</text>`;
  o+=`<text class="pv" x="${cx-30}" y="${y-4}" text-anchor="end" data-v="${V(()=>n.ty==='Time'?fmtT(val(a)):String(val(a)))}"></text>`;
  o+=typeof b==='number'?`<text class="pv" x="${cx}" y="${y+36}" text-anchor="middle">${cst(b)}</text>`:`<text class="pv" x="${cx}" y="${y+36}" text-anchor="middle" data-v="${V(()=>opLab(b)+' = '+get(b))}"></text>`;
  return o;
}
function dS(a,x,y){let o='';for(const e of a){o+=e.k==='par'?dPar(e,x,y):e.k==='box'?dBox(e,x,y):e.k==='cmp'?dCmp(e,x,y):dCt(e,x,y);x+=e._s.w}return o}
function dCoil(c,x,y){
  const a=x+34,b=x+66;let o=wire(x,y,a,y,()=>c._i);
  o+=`<path class="pl" data-k="${K(()=>c._i)}" d="M${a+7} ${y-15}Q${a-4} ${y} ${a+7} ${y+15}M${b-7} ${y-15}Q${b+4} ${y} ${b-7} ${y+15}"/>`;
  if(c.f)o+=`<text class="pn" x="${x+50}" y="${y+5}" text-anchor="middle">${c.f}</text>`;
  return o+lab(c.t,x+50,y);
}
function dRung(r,W){
  const s=sz(r.l),h=Math.max(s.h,r.o.length*RH)+6,y=TOP;
  let o=`<path class="rail" d="M10 4V${h-4}"/>`+dS(r.l,12,y);const lx=12+s.w;
  if(r.o.length){const ox=W-110;o+=wire(lx,y,ox-20,y,()=>r._p);r.o.forEach((c,i)=>{const yy=y+i*RH;if(i)o+=wire(ox-20,yy-RH,ox-20,yy,()=>r._p);o+=wire(ox-20,yy,ox,yy,()=>r._p)+dCoil(c,ox,yy)})}
  return `<svg viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" class="ladder-rung" role="img" aria-label="${esc(r.t)}">${o}</svg>`;
}

/* ---------- maleta ---------- */
function bench(){
  const leds=(p)=>[0,1,2,3,4,5,6,7].map(i=>`<span class="led"><i data-k="${K(()=>!!get(p+'0.'+i))}"></i>.${i}</span>`).join('');
  let o=`<div class="bench"><div class="cpu"><div class="hd"><b>CPU · entrenador PLC</b><span class="st" data-k="${K(()=>run)}" data-c="run" data-v="${V(()=>run?'RUN':'PAUSA')}"></span></div><div class="leds"><span>DI a</span>${leds('I')}</div><div class="leds"><span>DQ a</span>${leds('Q')}</div></div>`;
  o+=`<h3>Salidas</h3><div class="ctl">${L.outs.map(q=>q.k==='lamp'?`<div><span class="lamp" data-color="${q.c}" data-k="${K(()=>!!get(q.t))}"></span><b>${esc(q.n)}</b><small>%${q.t}</small></div>`:
    `<div><svg class="motor" viewBox="0 0 56 56" data-k="${K(()=>!!get(q.t)||(q.rev&&!!get(q.rev)))}" aria-label="${esc(q.n)}"><circle cx="28" cy="28" r="26" fill="#56666b" stroke="#c9d2d4" stroke-width="3"/><g class="rot">${[0,120,240].map(a=>`<path d="M28 28L24 6Q28 3 32 6Z" fill="#e8eeee" transform="rotate(${a} 28 28)"/>`).join('')}<circle cx="28" cy="28" r="5" fill="#222"/></g></svg><span hidden data-k="${K(()=>q.fast&&!!get(q.fast))}"></span><b>${esc(q.n)}</b><small>%${q.t}${q.rev?' / %'+q.rev:''}</small></div>`).join('')}</div>`;
  o+=`<h3 class="bench-inputs-title">Entradas</h3><div class="ctl">${L.ins.map((b,i)=>`<div><span data-k="${K(()=>b.lock)}" data-c="lk"><button class="${b.k==='switch'?'sw':'pb '+b.c}" data-in="${b.t}" data-k="${K(()=>b.on)}" data-c="dn" aria-label="${esc(b.n)} (tecla ${i+1})"></button></span><b>${esc(b.n)}</b><small title="Contacto físico del pulsador">%${b.t} · <span data-v="${V(()=>b.wire==='NC'?'NC':'NA')}"></span></small>${b.k==='push'?`<button class="mini" data-lock="${b.t}" data-k="${K(()=>b.lock)}" data-c="fx" aria-label="Fijar ${esc(b.n)}" data-v="${V(()=>b.lock?'Soltar':'Fijar')}"></button>`:''}${b.flip?`<button class="mini" data-flip="${b.t}">Cambiar a <span data-v="${V(()=>b.wire==='NC'?'NA':'NC')}"></span></button>`:''}${b.cut?`<button class="mini" data-cut="${b.t}" data-k="${K(()=>b.cutOn)}" data-c="cut" data-v="${V(()=>b.cutOn?'Reparar cable':'Cortar cable')}"></button>`:''}</div>`).join('')}</div>`;
  const bs=allBoxes();
  if(bs.length)o+=`<div class="disp">${bs.map(b=>{const t=b.f[0]==='T';return `<div class="dv"><small>"${esc(b.id)}" · ${b.f} · ${t?'ET':'CV'}</small><b data-v="${V(()=>{const s=bx[b.id]||{};return t?((s.et||0)/1000).toFixed(2).replace('.',',')+' s':String(s.cv||0)})}"></b><div class="m"><i data-w="${V(()=>{const s=bx[b.id]||{};return Math.max(0,Math.min(100,t?(s.et||0)/b.pt*100:(s.cv||0)/b.pv*100))})}"></i></div></div>`}).join('')}</div>`;
  if(L.tl)o+=`<div class="tlw">${L.tl.map(([n,ls])=>`<div><div class="tl">${ls.map(([t,c])=>`<span class="lamp" data-color="${c}" data-k="${K(()=>!!get(t))}"></span>`).join('')}</div><small>${esc(n)}</small></div>`).join('')}</div>`;
  if(L.slots){const[id,n]=L.slots;o+=`<div class="slots" aria-label="Ocupación">${Array.from({length:n},(_,i)=>`<i data-k="${K(()=>((bx[id]||{}).cv||0)>i)}"></i>`).join('')}</div>`}
  if(L.nums)o+=`<div class="disp">${L.nums.map(([t,n,mx])=>`<div class="dv"><small>"${esc(n)}" · %${t} · Int</small><b data-v="${V(()=>String(get(t)))}"></b><div class="m"><i data-w="${V(()=>Math.max(0,Math.min(100,get(t)/mx*100)))}"></i></div></div>`).join('')}</div>`;
  const ms=Object.keys(L.sym).filter(t=>t[0]==='M'&&!isW(t));
  if(L.clock)o+=`<div class="mb">${HZ.map((f,i)=>`<span><i data-k="${K(()=>!!get('M0.'+i))}"></i>%M0.${i} ${String(f).replace('.',',')} Hz</span>`).join('')}</div>`;
  if(ms.length)o+=`<div class="mb">${ms.map(t=>`<span><i data-k="${K(()=>!!get(t))}"></i>%${t} ${esc(sname(t))}</span>`).join('')}</div>`;
  return o+`<p class="hint">Mantén presionado para accionar · «Fijar» lo deja apretado · teclas 1–${L.ins.length} · o presiona los contactos de entrada en el programa</p></div>`;
}

/* ---------- diagrama de tiempos ---------- */
const WIN=10000;let sig=[];
function drawTrace(){
  const s=$('#trs');if(!s)return;const W=s.clientWidth,H=s.clientHeight;if(!W)return;
  const Lw=W<520?96:150,rh=(H-30)/sig.length,x=t=>Lw+(W-Lw-10)*(1-(simT-t)/WIN);
  let o=`<path class="grd" d="M${Lw} ${H-22}H${W-10}"/><text x="${Lw}" y="${H-5}">−10 s</text><text x="${W-10}" y="${H-5}" text-anchor="end">ahora</text>`;
  sig.forEach((g,i)=>{
    const y0=6+i*rh,hi=y0+5,lo=y0+rh-7,yv=v=>g.a?lo-(lo-hi)*Math.min(1,v/g.max):(v?hi:lo);
    o+=`<path class="grd" d="M${Lw} ${lo}H${W-10}"/><text x="6" y="${(hi+lo)/2+5}">${esc(g.l)}</text>`;
    let d='',pv=null;const pts=samples.filter((p,j)=>p.t>=simT-WIN||(samples[j+1]&&samples[j+1].t>=simT-WIN));
    pts.forEach((p,j)=>{const xx=Math.max(Lw,x(p.t)),yy=yv(p.v[i]);if(!d)d=`M${xx} ${yy}`;else if(g.a)d+=`L${xx} ${yy}`;else d+=`H${xx}V${yy}`;pv=yy});
    if(d){d+=`H${W-10}`;o+=g.a?`<path class="tra" d="${d}V${lo}H${Lw}Z"/>`:`<path class="trs" d="${d}"/>`}
  });
  s.innerHTML=o;
}

/* ---------- interfaz ---------- */
function nav(){
  const done=isDone(L);
  $("#nav").innerHTML=`<div class="nh"><b>Programación LAD en TIA Portal</b><small class="by">BOJ Automatización &amp; Control</small></div>
    <h3>Lección de muestra</h3>
    <a href="#enclavamiento" class="cur${done?' ok':''}" aria-current="location"><span class="n">${done?'✓':'7'}</span><span class="t">Enclavamiento</span></a>
    <a href="/cursos/tia-portal#tia-muestra" class="sample-return">← Volver a la ficha</a>`;
  $("#pct").textContent=done?'100 %':'0 %';
  $("#pcs").textContent=done?'Lección completada':'Lección de muestra';
  $("#pbar").style.width=done?'100%':'0%';
}
const mDone=l=>prog.m[l.id]||(prog.m[l.id]=[]);
const qDone=l=>prog.q[l.id]||(prog.q[l.id]={});
const isDone=l=>l.ms.every((_,i)=>mDone(l).includes(i))&&l.q.every((_,i)=>qDone(l)[i]);
function load(){
  L=LS[0];
  L.mem={};L.ins.forEach(b=>{b.on=false;b.lock=false;b.cutOn=false;b.wire=b.wire0||(b.wire0=b.wire)});
  render();window.scrollTo(0,0);
}
function render(){
  rungs=L.useAlt?L.alt.rungs:L.rungs;
  tg={};since={};bx={};cyc=0;simT=0;first=true;samples=[];FN=[];run=true;
  let db=1;allBoxes().forEach(b=>b.db=db++);
  sig=(L.trace||[...L.ins.map(b=>b.t),...L.outs.filter(q=>q.k==='lamp'||!L.outs.some(z=>z!==q&&z.t===q.t)).map(q=>q.t)].filter((t,i,a)=>a.indexOf(t)===i).slice(0,6)).map(t=>{const isA=/\.(ET|CV)$/.test(t)||isW(t),b=isA&&!isW(t)&&allBoxes().find(z=>z.id===t.split('.')[0]);return{t,a:isA,max:b?(b.pt||b.pv):((L.amax||{})[t]||1),l:isW(t)?(sname(t)||t).replace(/_/g,' '):isA?`${t.split('.')[0]}.${t.split('.')[1]}`:(sname(t)||t).replace(/_/g,' ')}});
  const W=Math.max(560,...rungs.map(r=>12+sz(r.l).w+(r.o.length?150:30)));
  const segs=rungs.map((r,i)=>`<div class="seg"><h4>Segmento ${i+1}: <span>${esc(r.t)}</span></h4>${r.c?`<p>${esc(r.c)}</p>`:''}<div class="scroll">${dRung(r,W)}</div></div>`).join('');
  const rows=[...Object.entries(L.sym).map(([t,[n,c]])=>[n,'%'+t,isW(t)?'Int':'Bool',()=>isW(t)?String(get(t)):get(t)?'TRUE':'FALSE',()=>!isW(t)&&!!get(t),c]),...allBoxes().flatMap(b=>{const t=b.f[0]==='T';return[[`${b.id}.${t?'ET':'CV'}`,'%DB'+b.db,t?'Time':'Int',()=>t?fmtT((bx[b.id]||{}).et||0):String((bx[b.id]||{}).cv||0),()=>false,`${b.f}: valor actual`],[`${b.id}.${b.f==='CTD'?'QD':b.f[0]==='C'?'QU':'Q'}`,'%DB'+b.db,'Bool',()=>(bx[b.id]||{}).q?'TRUE':'FALSE',()=>!!(bx[b.id]||{}).q,`${b.f}: salida`]]})];
  const th=L.th();
  $('#main').innerHTML=`<div class="lh" id="enclavamiento"><h1>${esc(L.title)}</h1><span class="tag">Lección 7 · Nivel 1</span></div><p class="key">${L.key}</p>
  <div class="lab"><div class="ed"><div class="tb"><button id="run" data-k="${K(()=>!run)}" data-c="go" data-v="${V(()=>run?'Pausa':'RUN')}"></button><button id="step" title="Pausa la CPU y ejecuta un solo ciclo (avanza 100 ms)">1 ciclo</button><button id="rst">Reiniciar CPU</button>${L.alt?`<label><input type="checkbox" id="alt"${L.useAlt?' checked':''}>${esc(L.alt.label)}</label>`:''}<span class="cyc" data-v="${V(()=>`Ciclo ${cyc} · ${(simT/1000).toFixed(1).replace('.',',')} s`)}"></span></div><div class="segs"><p class="lg"><span><i></i>pasa corriente</span><span><i class="loff"></i>no pasa</span><span><i class="lct"></i>contacto cerrado</span></p>${segs}</div></div>
  <div class="side">${bench()}<div class="box msb"><h3>Misiones <span class="mc" data-v="${V(()=>mDone(L).length+' de '+L.ms.length)}"></span></h3><ul class="ms" id="ms">${L.ms.map((m,i)=>`<li data-i="${i}" class="${mDone(L).includes(i)?'ok':''}"><i>${mDone(L).includes(i)?'✓':''}</i><span>${m[0]}</span></li>`).join('')}</ul><div class="done" id="done" hidden><span>Lección completada</span></div></div></div>
  <div class="ins${insMin?' min':''}"><div class="tabs" role="tablist"><button data-tab="obs" role="tab" class="${tab==='obs'?'cur':''}">Tabla de observación</button><button data-tab="trc" role="tab" class="${tab==='trc'?'cur':''}">Diagrama de tiempos</button><button class="mn" id="mn" aria-expanded="${!insMin}">${insMin?'Mostrar panel':'Minimizar panel'}</button></div><div class="panes" data-tab="${tab}"><div class="pane obs"><h4 class="pt">Tabla de observación</h4><table class="wt"><tr><th>Nombre</th><th>Dirección</th><th>Tipo</th><th class="watch-value-heading">Valor</th></tr>${rows.map(r=>`<tr title="${esc(r[5])}"><td>"${esc(r[0])}"</td><td><code>${r[1]}</code></td><td>${r[2]}</td><td class="v" data-k="${K(r[4])}" data-v="${V(r[3])}"></td></tr>`).join('')}</table></div><div class="pane trp"><h4 class="pt">Diagrama de tiempos</h4><div class="fig trace-figure"><svg id="trs"></svg></div></div></div></div></div>
  <div class="dock" aria-label="Acceso rápido a entradas y salidas">${L.ins.length?`<div class="di">${L.ins.map(b=>`<button class="db ${b.k==='switch'?'dsw':b.c}" data-in="${b.t}" data-k="${K(()=>b.on)}" data-c="dn">${esc(b.n)}</button>`).join('')}</div>`:''}<div class="dq">${L.outs.filter((q,i,a)=>a.findIndex(z=>z.t===q.t)===i).map(q=>`<span><i data-k="${K(()=>!!get(q.t))}" data-color="${q.c||'g'}"></i>${esc(q.n)}</span>`).join('')}</div></div>
  <div class="cols"><div class="th">${th}<div class="note"><b>En TIA Portal</b>${L.tia}</div><div class="note bad"><b>Error típico</b>${esc(L.err)}</div></div>
  <div><div class="box"><h3>Comprueba lo aprendido</h3>${L.q.map((q,i)=>`<div class="q" data-q="${i}"><p>${q[0]}</p>${q[1].map((o,j)=>`<button data-o="${j}" class="${qDone(L)[i]&&j===q[2]?'yes':''}">${o}</button>`).join('')}<p class="ex"${qDone(L)[i]?'':' hidden'}>${q[3]}</p></div>`).join('')}</div></div></div>
  ${L.shot?`<section class="real"><h3>Así se ve en TIA Portal <small>${esc(L.shot.sub)}</small></h3><div class="rg"><figure>${[].concat(L.shot.src).map((u,i)=>`<button data-zoom="${u}" class="shv"${i?' hidden':''} aria-label="Ampliar captura"><img src="${u}" alt="${esc(L.shot.alt)}" width="1366" height="704" loading="lazy" decoding="async"></button>`).join('')}${[].concat(L.shot.src).length>1?`<div class="shs" role="tablist">${[].concat(L.shot.src).map((u,i)=>`<button data-shv="${i}" class="${i?'':'cur'}">${esc((L.shot.views||[])[i]||'Vista '+(i+1))}</button>`).join('')}</div>`:''}<figcaption>Captura real de TIA Portal V18 · clic para ampliar</figcaption></figure><ol>${L.shot.pts.map(p=>`<li>${p}</li>`).join('')}</ol></div></section>`:''}
  <p class="foot">El simulador reproduce la lógica y la visualización de LAD para usar en el navegador. Tu progreso se guarda en este navegador.</p><p class="foot">© 2026 BOJ Automatización &amp; Control. Curso independiente, sin relación con Siemens AG. SIMATIC, S7-1200, S7-PLCSIM y TIA Portal son marcas registradas de Siemens AG; las capturas de pantalla se muestran con fines educativos.</p>`;
  const root=$('#main');
  dyn=[...root.querySelectorAll('[data-k]')].map(el=>[el,FN[+el.dataset.k],el.dataset.c||'on']);
  dtx=[...root.querySelectorAll('[data-v]')].map(el=>[el,FN[+el.dataset.v]]);
  dwd=[...root.querySelectorAll('[data-w]')].map(el=>[el,FN[+el.dataset.w]]);
  nav();scan(0);paint();checkDone();
  trRO.disconnect();trRO.observe($('#trs'));
}
let dwd=[];
function paint(){
  for(const[el,f,c]of dyn)el.classList.toggle(c,!!f());
  for(const[el,f]of dtx){const v=f();if(el.textContent!==v)el.textContent=v}
  for(const[el,f]of dwd)el.style.width=f()+'%';
  document.querySelectorAll('.bench button[data-in]').forEach(el=>el.setAttribute('aria-pressed',(btn(el.dataset.in)||{}).on?'true':'false'));
  document.querySelectorAll('.motor').forEach(m=>{const d=m.nextElementSibling;m.classList.toggle('fast',d.classList.contains('on'))});
  document.querySelectorAll('.motor').forEach(m=>{const o=L.outs.find(q=>q.k==='motor'&&m.getAttribute('aria-label')===q.n);if(o&&o.rev){const a=!!get(o.t),b=!!get(o.rev);m.classList.toggle('rev',b&&!a);m.classList.toggle('boom',a&&b)}});
}
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove('show'),2600)}
function checkMs(){
  const h={v:t=>!!get(t),g:t=>get(t),d:t=>get(t)&&since[t]!=null?simT-since[t]:0,m:L.mem,p:t=>!!(btn(t)||{}).on,b:t=>btn(t)||{},paused:!run,alt:!!L.useAlt,now:simT};
  const md=mDone(L);
  L.ms.forEach((m,i)=>{let ok=false;try{ok=m[1](h)}catch(e){}if(ok&&!md.includes(i)){md.push(i);save();const li=document.querySelector(`#ms li[data-i="${i}"]`);if(li){li.classList.add('ok');li.firstElementChild.textContent='✓'}toast('Misión cumplida: '+m[0].replace(/<[^>]+>/g,'').split(':')[0]);checkDone()}});
}
function checkDone(){const d=$('#done');if(d)d.hidden=!isDone(L);nav()}

/* ---------- eventos ---------- */
const press=(t,on)=>{const b=btn(t);if(!b)return;if(b.k==='switch'){if(on)b.on=!b.on}else if(!b.lock){b.on=on;if(on)b.hit=true}};
document.addEventListener('pointerdown',e=>{const el=e.target.closest('[data-in]');if(!el)return;e.preventDefault();const b=btn(el.dataset.in);if(!b)return;
  if(b.k==='push'&&e.shiftKey){b.lock=!b.lock;b.on=b.lock;return}press(b.t,true);if(b.k==='push'){const id=e.pointerId,up=ev=>{if(ev.pointerId!==id)return;press(b.t,false);removeEventListener('pointerup',up);removeEventListener('pointercancel',up)};addEventListener('pointerup',up);addEventListener('pointercancel',up)}});
document.addEventListener('keydown',e=>{if(e.repeat||e.target.tagName==='INPUT')return;const n=+e.key;let b=null;
  if(n>=1&&n<=L.ins.length)b=L.ins[n-1];else if((e.key===' '||e.key==='Enter')&&e.target.dataset&&e.target.dataset.in)b=btn(e.target.dataset.in);
  if(b){e.preventDefault();press(b.t,true)}});
document.addEventListener('keyup',e=>{const n=+e.key;let b=null;if(n>=1&&n<=L.ins.length)b=L.ins[n-1];else if((e.key===' '||e.key==='Enter')&&e.target.dataset&&e.target.dataset.in)b=btn(e.target.dataset.in);if(b&&b.k==='push')press(b.t,false)});
document.addEventListener('click',e=>{
  const t=e.target.closest('button,input');if(!t)return;
  if(t.id==='run'){run=!run}
  else if(t.id==='step'){run=false;scan(100);L.mem.step=1;checkMs()}
  else if(t.id==='rst'){for(const k in tg)tg[k]=0;bx={};since={};first=true;cyc=0;L.mem.rst=1;run=true;samples=[];toast('CPU reiniciada: STOP → RUN. FirstScan = 1 en el primer ciclo')}
  else if(t.id==='alt'){L.useAlt=t.checked;render()}
  else if(t.dataset.flip){const b=btn(t.dataset.flip);b.wire=b.wire==='NC'?'NO':'NC'}
  else if(t.dataset.shv){const f=t.closest('figure'),k=+t.dataset.shv;f.querySelectorAll('.shv').forEach((b,i)=>b.hidden=i!==k);f.querySelectorAll('[data-shv]').forEach((b,i)=>b.classList.toggle('cur',i===k))}
  else if(t.dataset.zoom){let d=$('#zoom');if(!d){d=document.createElement('dialog');d.id='zoom';d.className='zoom';d.innerHTML='<form method="dialog"><button>Cerrar ✕</button></form><img alt="">';d.addEventListener('click',e=>{if(e.target===d||e.target.tagName==='IMG')d.close()});document.body.append(d)}const image=d.querySelector('img');image.src=t.dataset.zoom;image.alt=t.querySelector('img').alt;d.showModal()}
  else if(t.id==='mn'){insMin=!insMin;try{localStorage.setItem('boj-tia-muestra-min',insMin?'1':'0')}catch(e){}const p=$('.ins');p.classList.toggle('min',insMin);t.textContent=insMin?'Mostrar panel':'Minimizar panel';t.setAttribute('aria-expanded',String(!insMin));if(!insMin){p.querySelector('.panes').dataset.tab=tab;drawTrace()}}
  else if(t.dataset.tab){if(insMin)$('#mn').click();tab=t.dataset.tab;try{localStorage.setItem('boj-tia-muestra-tab',tab)}catch(e){}$('.panes').dataset.tab=tab;document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('cur',x.dataset.tab===tab));drawTrace()}
  else if(t.dataset.lock){const b=btn(t.dataset.lock);b.lock=!b.lock;b.on=b.lock}
  else if(t.dataset.cut){const b=btn(t.dataset.cut);b.cutOn=!b.cutOn}
  else if(t.dataset.o!=null){const q=t.closest('.q'),i=+q.dataset.q,j=+t.dataset.o,Q=L.q[i];q.querySelectorAll('button').forEach(x=>x.classList.remove('yes','no'));t.classList.add(j===Q[2]?'yes':'no');q.querySelector('.ex').hidden=false;q.querySelector('.ex').innerHTML=(j===Q[2]?'Correcto. ':'No exactamente. ')+Q[3];if(j===Q[2]){qDone(L)[i]=true;save();checkDone()}}
  paint();
});
const trRO=new ResizeObserver(()=>drawTrace());
let last=performance.now(),lt=0;
function loop(now){const dt=Math.min(100,now-last);last=now;if(run&&L){scan(dt);checkMs()}if(L){paint();if(now-lt>90){drawTrace();lt=now}}requestAnimationFrame(loop)}
load();
requestAnimationFrame(loop);
}
