{
const $=s=>document.querySelector(s);
const PARTS=[
 {id:'in',n:'Entrada de aire',x:[0,95],c:48,f:['Campana (bellmouth) y pantalla: el aire llega filtrado desde la casa de filtros del paquete.','Sensores de estación 2: T2 y P2. El control corrige casi todas sus variables por T2.','El caudal de aire a plena carga ronda los 70 kg/s.']},
 {id:'ff',n:'Bastidor delantero y caja de accesorios',x:[95,120],c:107,f:['Sostiene el extremo delantero del rotor de alta (sumidero A).','Un eje radial baja desde el rotor de alta hasta la caja de accesorios: bombas de aceite, bomba de combustible, bomba hidráulica y el arrancador (neumático o hidráulico).','Por eso las bombas de lubricación solo giran si gira el generador de gas.']},
 {id:'hpc',n:'Compresor de alta, 16 etapas',x:[120,420],c:270,f:['Axial, 16 etapas, relación de compresión del orden de 18:1.','Los álabes guía de entrada (IGV) y los estatores de las etapas 1 a 6 son variables (VSV, en turquesa): actuadores hidráulicos los cierran en arranque y carga baja para evitar la pérdida aerodinámica (stall).','La suciedad baja el rendimiento: se recupera con lavado del compresor en línea o fuera de línea.']},
 {id:'cmb',n:'Cámara de combustión anular',x:[420,530],c:480,f:['Una sola cámara anular con 30 inyectores en la versión estándar (SAC); la versión DLE usa premezcladores para bajar NOx sin agua ni vapor.','Dos bujías encienden la mezcla en el arranque; después la llama se mantiene sola.','El bastidor trasero del compresor la rodea y sostiene el sumidero B.']},
 {id:'hpt',n:'Turbina de alta, 2 etapas',x:[530,590],c:560,f:['Mueve el compresor por el rotor del generador de gas (NGG, alrededor de 9.500 rpm a plena carga).','Sus toberas y álabes se refrigeran con aire del compresor: trabajan con gas por encima de 1.100 °C.','Es la zona más castigada: se inspecciona con boroscopio por puertos previstos en la carcasa.']},
 {id:'tmf',n:'Bastidor medio de turbina',x:[590,625],c:607,f:['Conducto de transición entre la turbina de alta y la de potencia (sumidero C).','Aloja los termopares de T5.4 y la toma de P5.4: las señales con que el control limita la carga.','Una dispersión grande entre termopares de T5.4 avisa de inyectores sucios o daño en la parte caliente.']},
 {id:'pt',n:'Turbina de potencia, 6 etapas',x:[625,850],c:735,f:['Turbina libre: acoplada al generador de gas solo por el gas, no por un eje.','Gira a 3.600 rpm para mover un generador de 60 Hz (o a la velocidad del reductor en aplicaciones marinas).','Aprovecha la expansión que queda después de la turbina de alta, de unos 3,6 bar a la presión atmosférica.']},
 {id:'ex',n:'Escape y eje de salida',x:[850,1060],c:930,f:['Bastidor trasero de turbina (sumidero D) y difusor hacia el colector de escape.','El eje de salida sale por el extremo caliente hacia el acoplamiento del generador o del reductor.','Gases a unos 560 °C a plena carga: en ciclo combinado van a una caldera de recuperación (HRSG).']}
];
const STN=[{s:'2',x:100,n:'Entrada al compresor'},{s:'3',x:425,n:'Descarga del compresor'},{s:'4',x:532,n:'Entrada a la turbina de alta'},{s:'5.4',x:612,n:'Entrada a la turbina de potencia'},{s:'8',x:900,n:'Escape'}];
const TABS={cmp:'componentes',gas:'recorrido',op:'operacion',arr:'arranque',al:'alarmas'};
const CAPS={cmp:'La LM2500 se lee de izquierda a derecha: entrada, compresor, combustor y turbina de alta forman el generador de gas; detrás, la turbina de potencia y el eje de salida por el extremo caliente. Pasa el mouse por cualquier pieza (cada etapa, rodamiento, inyector o bomba) para ver qué es y sus valores en vivo; haz clic para abrirla en la lista.',gas:'Los números marcan las estaciones del recorrido del gas, la misma nomenclatura que usan el control y los registros de tendencia: 2, 3, 4, 5.4 y 8. El color del gas va del aire frío al gas de combustión según la carga.',op:'Mueve la demanda de carga: NGG, presión de descarga y temperaturas suben juntas, mientras la turbina de potencia queda fija a 3.600 rpm porque la red impone la velocidad.',arr:'Del reposo a la red en unos diez minutos, comprimidos aquí en segundos. Mira el dibujo mientras avanza: el aire empieza a moverse con el arrancador, la llama aparece solo después de la purga y la turbina de potencia arranca sola, empujada por el gas.'};
const PH=[['perm','Permisivos',0,10,'Presión y temperatura de aceite, ventilación del recinto, válvulas de combustible cerradas y VSV en posición de arranque. Sin permisivos no arranca.'],
['crank','Giro con arrancador',10,40,'El arrancador (neumático o hidráulico) mueve el generador de gas a través de la caja de accesorios. La turbina de potencia sigue quieta.'],
['purge','Purga',40,160,'Unos 2 minutos a velocidad de purga para barrer vapores de combustible del combustor, las turbinas y el escape. Evita una explosión al encender.'],
['ign','Encendido',160,175,'Bujías energizadas y válvula de combustible abierta. El control confirma el encendido por la subida de T5.4; si no sube en el tiempo límite, aborta.'],
['acc','Aceleración',175,235,'Combustión y arrancador aceleran juntos. Cerca de 4.500 rpm el arrancador se desacopla y la máquina se sostiene sola. La turbina de potencia empieza a girar.'],
['warm','Calentamiento en ralentí',235,535,'Unos 5 minutos en ralentí para que piezas calientes y rodamientos se dilaten de forma pareja.'],
['sync','Sincronismo',535,580,'La turbina de potencia llega a 3.600 rpm, se igualan tensión, frecuencia y fase con la red y se cierra el interruptor. Lista para tomar carga.']];
const SCN=[['ok','Arranque normal'],['nolight','Falla de encendido'],['hung','Arranque colgado'],['hot','Arranque caliente']];
const ABORT={nolight:'Falla de encendido: T5.4 no subió en 10 s. El control corta combustible y bujías; antes de reintentar exige una nueva purga completa.',hung:'Arranque colgado: NGG se estancó cerca de 4.300 rpm y no llegó a ralentí en el tiempo límite. Causas típicas: compresor sucio, VSV descalibradas, arrancador débil o poco combustible.',hot:'Arranque caliente: T5.4 superó el límite de arranque. Causas típicas: exceso de combustible al encender, VSV demasiado abiertas o combustible acumulado de un intento anterior sin purgar.'};
const TLIM=870;
TABS.al='alarmas';
CAPS.al='Una protección avisa primero (alarma) y actúa después (disparo o parada). Provoca un evento desde la carga actual y mira el orden: la variable cruza la alarma, después el disparo, el control corta combustible y la máquina rueda por inercia hasta detenerse.';
const EV=[
 {id:'vib',n:'Vibración alta',tile:'Vibración GG',vn:'Vibración del generador de gas',u:'mm/s',al:25,tr:38,T:22,act:'trip',x:420,vend:1,max:45,meas:'Acelerómetros en el bastidor trasero del compresor y en el bastidor trasero de turbina.',why:['Desbalance por suciedad o erosión de álabes.','Daño de álabe por objeto extraño (FOD).','Desgaste de rodamiento o roce de sellos.'],chk:['Mira la forma de la tendencia: un salto brusco sugiere daño (álabe, FOD); una subida lenta, desgaste o suciedad.','Compara con las velocidades: si la vibración sigue a NGG, el problema está en el generador de gas; si sigue a NPT, en la turbina de potencia.','Boroscopio y detectores de partículas del aceite antes de rearrancar.']},
 {id:'lube',n:'Aceite de retorno caliente',tile:'Temp. aceite',vn:'Aceite de retorno, sumidero B',u:'°C',al:149,tr:171,T:26,act:'stop',x:430,vend:120,max:190,meas:'Termorresistencias en el retorno (scavenge) de cada sumidero.',why:['Rodamiento dañado: el calor nace en el propio rodamiento.','Enfriador de aceite sucio o válvula termostática atascada.','Sello de aire defectuoso que deja entrar aire caliente al sumidero.'],chk:['Compara los sumideros entre sí: si sube uno solo, el problema está en ese rodamiento; si suben todos, en el sistema de enfriamiento.','Revisa detectores de partículas y filtros de retorno.','Verifica el enfriador y la temperatura de suministro.']},
 {id:'t54',n:'T5.4 alta',tile:'T5.4',vn:'T5.4 promedio',u:'°C',al:845,tr:870,T:20,act:'trip',x:607,vend:25,max:950,meas:'Termopares en el bastidor medio de turbina. Antes de alarmar, el control ya recortó combustible para sostener el límite.',why:['Termopar dañado o en corto: lectura falsa.','Inyectores sucios que generan un punto caliente.','Compresor sucio: más combustible para la misma potencia.'],chk:['Mira la dispersión entre termopares: si uno solo lee distinto, sospecha del termopar.','Un patrón de puntos calientes repetido apunta a inyectores.','Lavado de compresor y comparación de PS3 con la tendencia histórica.']},
 {id:'ngg',n:'Sobrevelocidad del generador de gas',tile:'NGG sobrevel.',vn:'NGG',u:'rpm',al:9700,tr:10000,T:10,act:'trip',x:270,vend:0,max:11000,meas:'Captadores magnéticos de velocidad en la caja de accesorios, vigilados por una protección independiente del control normal.',why:['Válvula dosificadora atascada abierta.','Falla del control de combustible.','Captador de velocidad defectuoso que lee de menos.'],chk:['Prueba los captadores de velocidad y su cableado.','Revisa la válvula dosificadora y su realimentación de posición.','Nunca rearranques sin encontrar la causa.']},
 {id:'npt',n:'Sobrevelocidad de turbina de potencia',tile:'NPT sobrevel.',vn:'NPT',u:'rpm',al:3780,tr:3960,T:0,act:'trip',x:735,vend:0,max:4500,meas:'Captadores de velocidad en el eje de la turbina de potencia. Disparo típico al 110 % de la velocidad nominal.',why:['Rechazo de carga: se abre el interruptor del generador con la máquina cargada.','Control que no recorta combustible a tiempo.'],chk:['Revisa el registro del interruptor y de las protecciones eléctricas: la causa suele estar del lado de la red.','Verifica el tiempo de respuesta del control al rechazo de carga.','Si se superó el límite mecánico, inspección antes de rearrancar.']},
 {id:'flame',n:'Pérdida de llama',tile:'Llama',vn:'T5.4 promedio',u:'°C',al:null,tr:null,T:0,act:'trip',imm:1,x:480,vend:25,max:950,meas:'El control detecta la caída brusca de T5.4 y de NGG sin orden de bajar, y corta combustible para no inyectar en una cámara apagada.',why:['Agua o aire en el combustible.','Filtro de combustible tapado o baja presión de suministro.','Falla de la válvula de corte o de la dosificadora.'],chk:['Drena y analiza el combustible; revisa filtros y presión de suministro.','Revisa el registro rápido de posición de la válvula dosificadora.','Purga completa antes del nuevo arranque.']},
 {id:'fire',n:'Fuego en el recinto',tile:'Fuego',vn:'Temperatura del recinto',u:'°C',al:null,tr:null,T:0,act:'fire',imm:1,x:500,vend:45,max:500,meas:'Detectores de llama (UV/IR) y de temperatura dentro del recinto acústico.',why:['Fuga de combustible o aceite sobre partes calientes.','Mantas térmicas o aislamientos dañadas.'],chk:['No entres hasta ventilar: el CO2 es asfixiante.','Busca fugas en uniones de combustible y aceite.','Revisa mantas térmicas y aislamientos de la zona caliente.']},
 {id:'dp',n:'ΔP alto en filtros de entrada',tile:'ΔP filtros',vn:'ΔP casa de filtros',u:'mbar',al:12,tr:18,T:28,act:'stop',x:30,vend:0,max:22,meas:'Transmisor de presión diferencial en la casa de filtros.',why:['Filtros saturados de polvo o sal.','Niebla, nieve o hielo en los filtros.'],chk:['Planifica el cambio de filtros con la tendencia de ΔP, no por calendario.','Revisa el sistema antihielo.','Controla los sellos de los filtros: aire sin filtrar erosiona el compresor.']}
];
const ACT={trip:'Disparo: cierre inmediato de las válvulas de corte de combustible y apertura del interruptor del generador. Sin enfriamiento.',stop:'Parada rápida: descarga automática, apertura del interruptor y corte de combustible.',fire:'Disparo con descarga de CO2 y cierre de compuertas de ventilación.'};
let tr=null,trT=null;
const evd=id=>EV.find(e=>e.id===id);
function stopTrip(){clearInterval(trT);trT=null;st.trip=false}
function tv0(E,u){return E.id==='vib'?8:E.id==='lube'?105:E.id==='t54'||E.id==='flame'?model(u).T54:E.id==='ngg'?model(u).NGG:E.id==='npt'?3600:E.id==='fire'?45:4+4*u}
function tval(E,t){
  if(E.id==='fire')return t<3?45:t<10?45+400*sm((t-3)/2):445-400*sm((t-10)/15);
  if(tr.ta!=null&&t>tr.ta)return E.vend+(tr.va-E.vend)*Math.exp(-(t-tr.ta)/15);
  const v0=tv0(E,tr.u0);
  if(E.id==='flame')return v0;
  if(E.id==='npt')return t<3?3600:3600+560*sm((t-3)/2.5);
  return v0+(E.tr*1.06-v0)*sm(t/E.T);
}
function startTrip(){stopSim();stopTrip();const E=evd(st.ev);if(st.u<.3)st.u=.8;
  tr={id:E.id,t:0,u0:st.u,ta:null,ts:null,alT:null,trT:null,av:null,va:0,v:tv0(E,st.u),hist:[],log:[[0,'',`Evento iniciado a ${fmt(model(st.u).P,1)} MW`]],done:false};st.trip=true;
  trT=setInterval(()=>{const t=tr.t=tr.t+.1;const L=(c,s)=>tr.log.push([t,c,s]);
    const v=tval(E,t);tr.v=v;
    if(E.id==='npt'&&t>=3&&!tr.bo){tr.bo=1;L('','Interruptor del generador abierto con carga (rechazo de carga)')}
    if(E.al!=null&&tr.alT==null&&v>=E.al){tr.alT=t;L('al',`ALARMA · ${E.vn} ${fmt(v)} ${E.u}`)}
    if(tr.trT==null&&(E.imm?t>=3:v>=E.tr)){tr.trT=t;
      if(E.act==='stop'){tr.ts=t;L('tr',`PARADA RÁPIDA · ${E.vn} ${fmt(v)} ${E.u}`);L('','Descarga automática en curso')}
      else{const pre=cur();tr.ta=t;tr.av=pre;tr.va=v;L('tr',E.imm?`DISPARO · ${E.n}`:`DISPARO · ${E.vn} ${fmt(v)} ${E.u}`);L('','Válvulas de corte de combustible cerradas');if(E.id!=='npt')L('','Interruptor del generador abierto');if(E.act==='fire'){L('','Compuertas de ventilación cerradas');L('','Descarga de CO2')}}}
    if(tr.ts!=null&&tr.ta==null&&t-tr.ts>=15){const pre=cur();tr.ta=t;tr.av=pre;tr.va=v;L('','Interruptor del generador abierto');L('','Combustible cortado')}
    tr.hist.push([t,v]);
    if(tr.ta!=null&&cur().NGG<500){tr.done=true;L('','Generador de gas detenido · NGG < 500 rpm');clearInterval(trT);trT=null}
    tickUI()},100);
  render();
}
function curTrip(){
  const E=evd(tr.id);let uE=tr.u0;if(tr.ts!=null)uE=tr.u0*Math.max(0,1-(tr.t-tr.ts)/15);
  let M=Object.assign(model(uE),{flame:true});
  if(tr.ta!=null){const d=tr.t-tr.ta,a=tr.av,k=Math.exp(-d/20),T54=25+(a.T54-25)*Math.exp(-d/40);
    M=Object.assign({},M,{NGG:a.NGG*Math.exp(-d/25),NPT:a.NPT*Math.exp(-d/20),T54,T3:15+(a.T3-15)*k,T4:T54,T8:25+(T54-25)*.85,P3:1.013+(a.P3-1.013)*k,P54:1.013+(a.P54-1.013)*k,P:0,fuel:0,eta:0,u:0,f:a.f*Math.exp(-d/25),flame:false})}
  if(E.id==='npt'&&tr.t>=3)M.P=0;
  if(E.id==='t54'||E.id==='flame')M.T54=tr.v;
  if(E.id==='ngg')M.NGG=tr.v;
  if(E.id==='npt')M.NPT=tr.v;
  return M;
}
function updAl(){
  const an=$('#ann');if(!an)return;const E=evd(st.ev),on=tr&&tr.id===E.id;
  an.innerHTML=EV.map(e=>{const a=tr&&tr.id===e.id?(tr.trT!=null?'tr':tr.alT!=null?'al':''):'';return `<div class="${a}">${e.tile}</div>`}).join('');
  const v=on?tr.v:tv0(E,st.u);
  $('#alv').innerHTML=`<div class="vv"><span>${E.vn}</span><b>${fmt(v)} <small>${E.u}</small></b></div>`+(E.imm?`<p class="k">Disparo inmediato, sin alarma previa.</p>`:`<div class="bar"><i></i><em class="ma"></em><em class="mt"></em></div><div class="bl"><span>0</span><span>alarma ${fmt(E.al)} · disparo ${fmt(E.tr)} ${E.u}</span></div>`);
  if (!E.imm) {
    const bar = $('#alv .bar');
    bar.querySelector('i').style.width = `${Math.min(100, v / E.max * 100).toFixed(1)}%`;
    bar.querySelector('.ma').style.left = `${(E.al / E.max * 100).toFixed(1)}%`;
    bar.querySelector('.mt').style.left = `${(E.tr / E.max * 100).toFixed(1)}%`;
  }
  $('#alog').innerHTML=on?tr.log.map(([t,c,s])=>`<div class="${c}"><i>${mmss(t)}</i>${s}</div>`).join(''):`<div><i>--:--</i>Sin eventos. Elige uno y pulsa «Provocar evento».</div>`;
  $('#algo').textContent=trT?'Reiniciar evento':'Provocar evento';
  const sv=$('#altr'),W=sv.clientWidth,H=170;if(!W)return;
  const l=50,r=14,tp=12,b=24,X=t=>l+(W-l-r)*t/60,Y=y=>tp+(H-tp-b)*(1-y/E.max);
  let o='';for(const k of [0,.5,1]){const y=Y(k*E.max);o+=`<line x1="${l}" x2="${W-r}" y1="${y}" y2="${y}" stroke="var(--rule)"/><text x="${l-6}" y="${y+4}" text-anchor="end" class="ax">${fmt(k*E.max)}</text>`}
  for(let s=0;s<=60;s+=15)o+=`<text x="${X(s)}" y="${H-6}" text-anchor="middle" class="ax">${s}${s===60?' s':''}</text>`;
  if(!E.imm)o+=`<line x1="${l}" x2="${W-r}" y1="${Y(E.al)}" y2="${Y(E.al)}" stroke="var(--amb)" stroke-dasharray="5 4"/><text x="${W-r-4}" y="${Y(E.al)+14}" text-anchor="end" class="ax amber-label">alarma</text><line x1="${l}" x2="${W-r}" y1="${Y(E.tr)}" y2="${Y(E.tr)}" stroke="var(--hot)" stroke-dasharray="5 4"/><text x="${W-r-4}" y="${Y(E.tr)-5}" text-anchor="end" class="ax hot">disparo</text>`;
  if(on&&tr.hist.length>1)o+=`<polyline points="${tr.hist.filter(h=>h[0]<=60).map(h=>X(h[0]).toFixed(1)+','+Y(h[1]).toFixed(1)).join(' ')}" fill="none" stroke="var(--ink)" stroke-width="2"/>`;
  sv.innerHTML=o;
}
const hashTab=()=>{const h=location.hash.slice(1);for(const k in TABS)if(TABS[k]===h)return k;return null};
let st={tab:hashTab()||'cmp',sel:'hpc',u:1,start:false,sf:'ok',spd:10,ev:'vib',trip:false};
const fmt=(v,d=0)=>v.toLocaleString('es-AR',{minimumFractionDigits:d,maximumFractionDigits:d});
function model(u){
  const f=.35+.65*u**.8,PR=1+17*f**1.6;
  const T3=15+288*(PR**.2857-1)/.86;
  const P=25*u**1.15,fuel=.2+1.37*u**1.05;
  return {u,f,PR,m:70*f,NGG:6800+2700*u**.6,NPT:3600,T2:15,P2:1.013,P3:1.013*PR,T3,T4:620+580*u**.9,T54:470+345*u**.9,P54:1.05+2.55*f**1.6,T8:390+176*u**.9,P:P,fuel,eta:P/(fuel*43)};
}
const sm=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
function base(t,f){
  const N=t<10?0:t<40?2000*sm((t-10)/30):t<175?2000:f==='hung'?2000+2300*sm((t-175)/45):2000+4800*sm((t-175)/60);
  let T=25;
  if(f!=='nolight'&&t>165){T=t<175?25+355*sm((t-165)/10):f==='hot'?380+600*sm((t-175)/14):f==='hung'?380+300*sm((t-175)/80):t<190?380+240*sm((t-175)/15):t<235?620-150*sm((t-190)/45):470}
  const NPT=f==='ok'?(t<185?0:t<235?1200*sm((t-185)/50):t<535?1200+800*(t-235)/300:t<575?2000+1600*sm((t-535)/40):3600):f==='hung'?(t<200?0:Math.min(800,(t-200)*15)):0;
  return {NGG:N,NPT,T54:T,starter:t>=10&&N<4500,ign:t>=160&&t<185,fv:t>=163};
}
let sim=null;
function prof(){
  const S=sim,t=S.t;
  if(S.ta!=null&&t>S.ta){const d=t-S.ta,a=S.av;return {NGG:a.NGG*Math.exp(-d/25),NPT:a.NPT*Math.exp(-d/20),T54:25+(a.T54-25)*Math.exp(-d/40),starter:false,ign:false,fv:false}}
  return base(t,S.f);
}
function cur(){
  if(st.trip&&tr)return curTrip();
  if(!st.start||!sim)return Object.assign(model(st.u),{flame:true});
  const p=prof(),flame=p.fv&&p.T54>200,PR=1+3.2*(p.NGG/6800)**2;
  return Object.assign({},p,{u:0,f:.35*p.NGG/6800,PR,m:70*.35*p.NGG/6800,T2:15,P2:1.013,P3:1.013*PR,T3:15+288*(PR**.2857-1)/.86,T4:flame?p.T54+180:p.T54,P54:1.013+.5*(p.NGG/6800)**2,T8:flame?25+(p.T54-25)*.8:p.T54,P:0,fuel:0,eta:0,flame});
}
let simT=null;
function stopSim(){clearInterval(simT);simT=null;st.start=false}
function startSim(){stopTrip();stopSim();sim={t:0,f:st.sf,spd:st.spd,ta:null,av:null,hist:[],done:false,msg:''};st.start=true;
  simT=setInterval(()=>{const S=sim;S.t+=.1*S.spd;
    if(S.ta==null){const b=base(S.t,S.f);
      if((S.f==='nolight'&&S.t>=175)||(S.f==='hot'&&b.T54>=TLIM)||(S.f==='hung'&&S.t>=255)){S.ta=S.t;S.av=b;S.msg=ABORT[S.f]}}
    const p=prof();S.hist.push([S.t,p.NGG,p.T54]);
    if(S.ta==null&&S.t>=580){S.done=true;S.msg='Arranque completo: generador sincronizado a 3.600 rpm, en ralentí y sin carga. Ya puedes subir la carga con el control.';clearInterval(simT);simT=null;st.start=false;st.u=0}
    else if(S.ta!=null&&S.t>S.ta+150){S.done=true;clearInterval(simT);simT=null}
    tickUI()},100);
  render();
}
function tickUI(){draw();readout();if(st.tab==='arr')updArr();else if(st.tab==='gas')tab();else if(st.tab==='al')updAl()}
const CS=[[15,[79,143,224]],[300,[150,170,200]],[500,[215,180,140]],[800,[240,138,43]],[1200,[232,69,44]]];
function tcol(t,a=1){let i=0;while(i<CS.length-2&&t>CS[i+1][0])i++;const [t0,c0]=CS[i],[t1,c1]=CS[i+1];const k=Math.max(0,Math.min(1,(t-t0)/(t1-t0)));return `rgba(${c0.map((v,j)=>Math.round(v+(c1[j]-v)*k)).join(',')},${a})`}
function tAt(x,M){const P=[[0,M.T2],[110,M.T2],[420,M.T3],[455,M.T3],[505,M.T4],[540,M.T4],[612,M.T54],[630,M.T54],[860,M.T8],[1000,M.T8]];for(let i=0;i<P.length-1;i++)if(x<=P[i+1][0]){const k=(x-P[i][0])/(P[i+1][0]-P[i][0]||1);return P[i][1]+(P[i+1][1]-P[i][1])*k}return M.T8}
const XS=[0,60,100,120,400,430,450,530,545,590,615,630,820,850,900,990];
const TIP=[175,132,122,120,104,106,128,128,118,126,132,138,162,168,175,188];
const HUB=[38,44,55,58,95,92,82,82,92,95,98,100,104,100,86,70];
const lerpT=(T,x)=>{if(x<=XS[0])return T[0];for(let i=0;i<XS.length-1;i++)if(x<=XS[i+1]){const k=(x-XS[i])/(XS[i+1]-XS[i]);return T[i]+(T[i+1]-T[i])*k}return T[T.length-1]};
const tip=x=>lerpT(TIP,x),hub=x=>lerpT(HUB,x);
const svg=$('#eng'),cv=$('#flow'),tipEl=$('#tip');
let G=null,VW={k:1,tx:0,ty:0},SK='',hovK=null,DISKS=[],phH=0,phP=0,mpos=[0,0];
const L={flow:true,sens:false,sump:false,spool:false,xs:true};
const CX=i=>126+i*17.3,PTX=i=>634+i*34,PBW=i=>10+i*.6;
const FL=[95,120,418,450,530,592,626,850,900];
const caseR=x=>tip(x)+9;
const VSVX=[112.5,...[0,1,2,3,4,5].map(i=>CX(i)+9.6)];
const SENS=[['s_T2','T2/P2',80,tip(80)-6],['s_P3','PS3/T3',432,tip(432)-6],['s_T54','T5.4',612,tip(612)-12],['s_NGG','NGG',322,-152],['s_NPT','NPT',1014,26],['s_V1','VIB',420,-(caseR(420)+6)],['s_V2','VIB',862,-(caseR(862)+6)]];
const SUMPS=[['bA','A',106],['bB','B',412],['bC','C',609],['bD','D',862]];
const HT={
 bell:['Campana de entrada','Acelera el aire de forma pareja hacia el compresor. Una abolladura aquí distorsiona el flujo de todas las etapas.','in'],
 scr:['Pantalla de entrada','Malla que frena objetos sueltos antes del compresor (FOD).','in'],
 ff:['Bastidor delantero','Sostiene adelante el rotor de alta (sumidero A) y aloja el engranaje que mueve el eje radial.','ff'],
 case:['Carcasa','Envolvente estructural. Arriba, en corte (rayado); abajo, vista por fuera con sus bridas abulonadas.',null],
 vsr:['Anillos de accionamiento de VSV','Giran a la vez todos los álabes de una etapa mediante palancas. Los mueve el actuador hidráulico.','hpc'],
 vsa:['Actuador de VSV','Cilindro hidráulico que posiciona los anillos según NGG corregida por T2. Un VSV descalibrado causa pérdida aerodinámica o arranques colgados.','hpc'],
 hpS:['Eje del generador de gas','Une compresor y turbina de alta: giran juntos a NGG.','hpt'],
 ptS:['Eje de la turbina de potencia','Independiente del generador de gas. Sale por el extremo caliente hacia el acoplamiento.','pt'],
 cpl:['Acoplamiento flexible','Paquete de diafragmas que absorbe desalineación y dilatación entre turbina y generador.','ex'],
 agb:['Caja de accesorios','Tren de engranajes movido por el rotor de alta: bombas de aceite, combustible e hidráulica, y el arrancador.','ff'],
 rds:['Eje radial','Lleva el giro del rotor de alta desde el bastidor delantero hasta la caja de accesorios.','ff'],
 st:['Arrancador','Neumático o hidráulico. Gira el generador de gas en el arranque y se desacopla cerca de 4.500 rpm.','ff'],
 lp:['Bomba de lubricación y barrido','Envía aceite a los sumideros y lo recupera. Gira con NGG: sin giro no hay lubricación.','ff'],
 fp:['Bomba de combustible','Eleva la presión del combustible antes de la válvula dosificadora.','cmb'],
 hp:['Bomba hidráulica','Da presión al actuador de los VSV.','hpc'],
 man:['Colector de combustible','Anillo exterior que reparte el combustible a los 30 inyectores.','cmb'],
 noz:['Inyector de combustible','Atomiza el combustible dentro del domo. Uno sucio genera un punto caliente que aparece en la dispersión de T5.4.','cmb'],
 ign:['Bujía de encendido','Hay dos. Solo actúan durante el arranque.','cmb'],
 dome:['Domo y remolinador','Hace girar el aire de entrada para anclar y estabilizar la llama.','cmb'],
 lnr:['Camisa del combustor','Paneles refrigerados por película de aire. Los agujeros grandes de dilución enfrían el gas antes de la turbina.','cmb'],
 crf:['Bastidor trasero del compresor','Difusor de salida del compresor y soporte del sumidero B. Rodea al combustor.','cmb'],
 tmf:['Bastidor medio de turbina','Transición entre la turbina de alta y la de potencia. Aloja el sumidero C y los termopares de T5.4.','tmf'],
 trf:['Bastidor trasero de turbina','Sostiene el sumidero D y el extremo trasero de la turbina de potencia.','ex'],
 tc:['Termopar de T5.4','Hay varios repartidos en la circunferencia. El control usa el promedio y vigila la dispersión.','tmf'],
 shr:['Sellos de carcasa','Panal de abeja o segmentos que la punta del álabe puede rozar sin daño. Mantienen chica la luz de punta.','pt'],
 bsp:['Puerto de boroscopio','Tapón que se retira para inspeccionar álabes sin desarmar la máquina.','hpt'],
 oil:['Líneas de aceite','Suministro y barrido entre la caja de accesorios y los sumideros.','ff'],
 mnt:['Soportes','Sostienen la turbina sobre el patín y dejan dilatar en sentido axial.',null],
 skid:['Patín','Base de acero del paquete.',null],
 cool:['Aire de refrigeración','Aire del compresor que pasa por dentro de toberas y álabes de la turbina de alta.','hpt'],
 exh:['Difusor y cono de escape','Desacelera el gas para recuperar presión antes del colector de escape.','ex'],
 seal:['Sellos del sumidero','Laberintos y sellos de carbón que retienen el aceite dentro del sumidero; el aire presurizado empuja hacia adentro.','ff'],
 cdp:['Sello de descarga del compresor','Sello de laberinto que limita la fuga de aire a alta presión hacia el interior del rotor.','cmb'],
 bA:['Rodamiento · sumidero A','Apoyo delantero del rotor de alta.','ff'],bB:['Rodamiento · sumidero B','Apoyo del rotor de alta detrás del compresor.','cmb'],bC:['Rodamientos · sumidero C','Apoyo trasero del rotor de alta y delantero de la turbina de potencia.','tmf'],bD:['Rodamiento · sumidero D','Apoyo trasero de la turbina de potencia.','ex'],
 s_T2:['Sensores T2 y P2','Temperatura y presión de entrada: la base de todas las correcciones del control.','in'],s_P3:['Sensores PS3 y T3','Presión y temperatura de descarga del compresor.','hpc'],s_T54:['Medición de T5.4','Variable de control y límite de temperatura.','tmf'],s_NGG:['Captador de NGG','Velocidad del generador de gas, medida en la caja de accesorios.','ff'],s_NPT:['Captador de NPT','Velocidad de la turbina de potencia.','pt'],s_V1:['Acelerómetro del bastidor del compresor','Vibración del generador de gas.','hpc'],s_V2:['Acelerómetro del bastidor trasero','Vibración de la turbina de potencia.','ex']
};
function defs(){return `<defs><linearGradient id="gp" x1="0" x2="1"></linearGradient>
<linearGradient id="mt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--m1)"/><stop offset="1" stop-color="var(--m2)"/></linearGradient>
<radialGradient id="fl"><stop offset="0" stop-color="#fff2c4" stop-opacity=".95"/><stop offset=".45" stop-color="#ffb347" stop-opacity=".75"/><stop offset="1" stop-color="#e8552a" stop-opacity="0"/></radialGradient>
<pattern id="ht" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="4" stroke="var(--line)" stroke-width=".6" opacity=".35"/></pattern>
<pattern id="hc" width="3" height="2.6" patternUnits="userSpaceOnUse"><path d="M0 1.3 L.75 0 H2.25 L3 1.3 L2.25 2.6 H.75Z" fill="none" stroke="var(--line)" stroke-width=".3" opacity=".7"/></pattern></defs>`}
function build(W,HH,T){
  const B=10,s=Math.min((W-28)/1090,(HH-T-B)/450);
  const ox=(W-1090*s)/2+12*s,cy=T+200*s+((HH-T-B)-450*s)/2;
  G={s,ox,cy,W,HH};
  const X=x=>+(ox+x*s).toFixed(2),Y=r=>+(cy-r*s).toFixed(2),S=v=>+(v*s).toFixed(2);
  const P=a=>a.map(([x,r])=>X(x)+','+Y(r)).join(' ');
  const pg=(a,at)=>`<polygon points="${P(a)}" ${at}/>`;
  const rc=(x0,r0,x1,r1,at)=>`<rect x="${X(x0)}" y="${Y(Math.max(r0,r1))}" width="${S(x1-x0)}" height="${S(Math.abs(r1-r0))}" ${at}/>`;
  const ci=(x,r,rr,at)=>`<circle cx="${X(x)}" cy="${Y(r)}" r="${S(rr)}" ${at}/>`;
  const ln=(x0,r0,x1,r1,at='')=>`<line x1="${X(x0)}" y1="${Y(r0)}" x2="${X(x1)}" y2="${Y(r1)}" ${at}/>`;
  const samp=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
  const cvv=(f,a,b,sg=1,n=60)=>samp(a,b,n).map((x,i)=>(i?'L':'M')+X(x)+','+Y(sg*f(x))).join('');
  const bar=(x0,r0,x1,r1,w,at)=>{const dx=x1-x0,dr=r1-r0,l=Math.hypot(dx,dr),nx=-dr/l*w/2,nr=dx/l*w/2;return pg([[x0+nx,r0+nr],[x1+nx,r1+nr],[x1-nx,r1-nr],[x0-nx,r0-nr]],at)};
  const H=k=>`data-h="${k}"`,sp=(k,q)=>`data-s="${q}" data-h="${k}"`;
  DISKS=[];let o='';
  // skid and mounts
  o+=rc(-10,-224,1080,-240,`fill="url(#mt)" ${H('skid')}`);
  for(let x=10;x<1080;x+=60)o+=ci(x,-232,2,'fill="var(--case)"');
  o+=pg([[98,-caseR(98)],[118,-caseR(118)],[128,-224],[88,-224]],`fill="var(--case)" ${H('mnt')}`)+pg([[852,-caseR(852)],[878,-caseR(878)],[892,-224],[838,-224]],`fill="var(--case)" ${H('mnt')}`);
  // lower half: exterior
  o+=`<path d="${cvv(caseR,0,990,-1,120)}L${X(990)},${Y(0)}L${X(0)},${Y(0)}Z" fill="url(#mt)" ${H('case')}/>`;
  o+=`<path d="M${X(0)},${Y(-caseR(0))} Q${X(-14)},${Y(-190)} ${X(6)},${Y(-198)}" fill="none" stroke-width="2.4" ${H('bell')}/>`;
  for(const x of FL){o+=rc(x-2.5,0,x+2.5,-(caseR(x)+4),`fill="var(--frame)" ${H('case')}`);for(let r=14;r<caseR(x);r+=13)o+=ci(x,-r,1.3,'fill="var(--line)" stroke="none"')}
  VSVX.forEach(vx=>{o+=rc(vx+.5,0,vx+4,-(caseR(vx)+5),`fill="var(--acc)" fill-opacity=".5" ${H('vsr')}`);for(let r=18;r<caseR(vx);r+=18)o+=ln(vx+2.2,-r,vx+5.5,-r-3,'stroke="var(--acc)"')});
  o+=ln(114,-136,206,-136,'stroke="var(--acc)" stroke-width="1.6"');
  VSVX.forEach(vx=>o+=ln(vx+2.2,-(caseR(vx)+5),vx+2.2,-136,'stroke="var(--acc)"'));
  o+=rc(206,-130,276,-142,`rx="${S(3)}" fill="var(--case)" ${H('vsa')}`)+rc(276,-133,290,-139,`fill="var(--frame)" ${H('vsa')}`);
  o+=rc(464,0,469,-(caseR(466)+7),`fill="var(--blade)" ${H('man')}`);
  for(let r=16;r<128;r+=16)o+=rc(472,-r+3,479,-r-3,`fill="var(--case)" ${H('noz')}`)+`<path d="M${X(469)},${Y(-r)} Q${X(470.5)},${Y(-r-6)} ${X(472)},${Y(-r)}" fill="none" ${H('noz')}/>`;
  o+=rc(491,-52,499,-62,`fill="var(--frame)" ${H('ign')}`)+rc(491,-96,499,-106,`fill="var(--frame)" ${H('ign')}`);
  for(const x of [196,262,330,388,540,563,640])o+=ci(x,-64,2.6,`fill="var(--frame)" ${H('bsp')}`);
  o+=`<path d="${cvv(x=>caseR(x)+5,300,880,-1,50)}" fill="none" stroke-width="1.6" class="oil" ${H('oil')}/><path d="${cvv(x=>caseR(x)+8,300,880,-1,50)}" fill="none" stroke-width="1.6" class="oil" ${H('oil')}/>`;
  o+=`<path d="M${X(300)},${Y(-(caseR(300)+5))} Q${X(280)},${Y(-150)} ${X(250)},${Y(-150)}" fill="none" stroke-width="1.6" class="oil" ${H('oil')}/>`;
  // accessory gearbox
  o+=bar(106,-44,150,-140,7,`fill="var(--blade)" ${H('rds')}`);
  o+=rc(140,-140,342,-190,`rx="${S(8)}" fill="var(--rotor)" ${H('agb')}`)+rc(150,-146,334,-184,`rx="${S(5)}" fill="var(--paper)" fill-opacity=".7" ${H('agb')}`);
  [[166,13],[199,9],[228,12],[260,8],[290,11],[320,8]].forEach(([x,rr])=>{o+=ci(x,-165,rr+1.6,`fill="none" stroke-dasharray="1.6 1.6" stroke-width="2.6" ${H('agb')}`)+ci(x,-165,rr,`fill="var(--frame)" ${H('agb')}`)+ci(x,-165,2,'fill="var(--line)"')});
  o+=rc(108,-148,140,-180,`rx="${S(4)}" fill="var(--case)" ${H('st')}`);for(let x=112;x<138;x+=4)o+=ln(x,-150,x,-178,'stroke-width=".6"');
  o+=rc(168,-190,196,-208,`rx="${S(2)}" fill="var(--case)" ${H('lp')}`)+rc(220,-190,246,-206,`rx="${S(2)}" fill="var(--case)" ${H('fp')}`)+rc(274,-190,300,-206,`rx="${S(2)}" fill="var(--case)" ${H('hp')}`);
  // output shaft and coupling
  o+=rc(985,17,1006,-17,`fill="var(--rotor)" ${sp('ptS','pt')}`)+rc(1006,32,1026,-32,`fill="var(--frame)" ${H('cpl')}`);
  for(let x=1009;x<1025;x+=3)o+=`<path d="M${X(x)},${Y(30)} L${X(x+1.5)},${Y(0)} L${X(x)},${Y(-30)}" fill="none" stroke-width=".7" ${H('cpl')}/>`;
  o+=rc(1026,20,1040,-20,`fill="var(--rotor)" ${H('cpl')}`)+rc(1040,48,1054,-48,`rx="${S(2)}" fill="var(--case)" ${H('cpl')}`);
  for(let r=-40;r<=40;r+=16)o+=ci(1047,r,1.6,'fill="var(--line)"');
  // upper half: section
  o+=`<path d="${cvv(tip,0,990,1,120)}${cvv(hub,990,0,1,120).replace('M','L')}Z" fill="url(#gp)" stroke="none"/>`;
  const cs=`${cvv(caseR,0,990,1,120)}${cvv(tip,990,0,1,120).replace('M','L')}Z`;
  o+=`<path d="${cs}" fill="var(--case)" ${H('case')}/><path d="${cs}" fill="url(#ht)" stroke="none" pointer-events="none"/>`;
  o+=`<path d="M${X(0)},${Y(caseR(0))} Q${X(-14)},${Y(190)} ${X(6)},${Y(198)}" fill="none" stroke-width="2.4" ${H('bell')}/>`;
  o+=ln(30,48,30,tip(30)-1,`stroke-dasharray="2 2" stroke-width="1.2" ${H('scr')}`);
  for(const x of FL)o+=rc(x-3,caseR(x)-1,x+3,caseR(x)+6,`fill="var(--case)" ${H('case')}`)+ln(x,caseR(x)-2,x,caseR(x)+7,'stroke-width="1.4"');
  o+=`<path d="M${X(-6)},${Y(0)} Q${X(-6)},${Y(34)} ${X(18)},${Y(40)} L${X(100)},${Y(hub(100))} L${X(100)},${Y(0)}Z" fill="var(--frame)" ${H('ff')}/>`;
  const strut=(a,b,k)=>`<path d="M${X(a)},${Y(hub(a))} L${X(a)},${Y(tip(a))} L${X(b-3)},${Y(tip(b))} Q${X(b)},${Y((tip(b)+hub(b))/2)} ${X(b-3)},${Y(hub(b))}Z" fill="var(--frame)" ${H(k)}/>`;
  o+=strut(96,112,'ff')+strut(400,420,'crf')+strut(592,614,'tmf')+strut(850,870,'trf');
  o+=rc(98,30,116,52,`fill="var(--frame)" ${H('ff')}`)+rc(402,28,422,46,`fill="var(--frame)" ${H('crf')}`)+rc(592,28,626,48,`fill="var(--frame)" ${H('tmf')}`)+rc(852,28,872,50,`fill="var(--frame)" ${H('trf')}`);
  o+=`<path d="M${X(420)},${Y(hub(420))} C${X(440)},${Y(86)} ${X(460)},${Y(80)} ${X(530)},${Y(80)} L${X(530)},${Y(74)} L${X(420)},${Y(74)}Z" fill="var(--frame)" ${H('crf')}/>`;
  o+=`<path d="${cvv(hub,866,990,1,20)}L${X(990)},${Y(0)}L${X(866)},${Y(0)}Z" fill="var(--frame)" fill-opacity=".55" ${H('exh')}/>`;
  // HP rotor
  o+=rc(104,24,600,30,`fill="var(--rotor)" ${sp('hpS','hp')}`)+pg([[106,24],[128,34],[128,40],[106,30]],`fill="var(--rotor)" ${sp('hpS','hp')}`)+pg([[392,34],[540,30],[540,36],[392,40]],`fill="var(--rotor)" ${sp('hpS','hp')}`);
  for(let i=0;i<16;i++){const xc=CX(i)+3.6,rr=hub(xc)-1,w=7,nx=CX(i+1)+3.6;
    o+=`<g fill="var(--rotor)" ${sp('cD'+i,'hp')}>${pg([[xc-w/2,rr],[xc+w/2,rr],[xc+w/2,rr-5],[xc-w/2,rr-5]],'')}${pg([[xc-1.1,rr-5],[xc+1.1,rr-5],[xc+1.6,40],[xc-1.6,40]],'')}${pg([[xc-3,40],[xc+3,40],[xc+3,33],[xc-3,33]],'')}</g>`;
    if(i<15)o+=pg([[xc+w/2,rr-1],[nx-w/2,hub(nx)-2],[nx-w/2,hub(nx)-4],[xc+w/2,rr-3]],`fill="var(--rotor)" ${sp('cD'+i,'hp')}`);
    DISKS.push([xc,rr,'h'])}
  [[547.5,'hD1'],[571.5,'hD2']].forEach(([xc,k])=>{const rr=hub(xc)-1;
    o+=`<g fill="var(--rotor)" ${sp(k,'hp')}>${pg([[xc-5,rr],[xc+5,rr],[xc+5,rr-8],[xc-5,rr-8]],'')}${pg([[xc-1.8,rr-8],[xc+1.8,rr-8],[xc+3,40],[xc-3,40]],'')}${pg([[xc-6,40],[xc+6,40],[xc+6,28],[xc-6,28]],'')}</g>`;
    let z=`M${X(xc-5)},${Y(rr-2)}`;for(let j=1;j<=5;j++)z+=` L${X(xc-5+j*2)},${Y(rr-(j%2?4:2))}`;o+=`<path d="${z}" fill="none" stroke-width=".6" ${H(k)}/>`;
    DISKS.push([xc,rr,'h'])});
  o+=pg([[553,34],[566,34],[566,40],[553,40]],`fill="var(--rotor)" ${sp('hpS','hp')}`);
  // PT rotor
  o+=rc(616,24,990,30,`fill="var(--rotor)" ${sp('ptS','pt')}`);
  for(let i=0;i<6;i++){const w=PBW(i),xc=PTX(i)+12+w/2,rr=hub(xc)-1;
    o+=`<g fill="var(--rotor)" ${sp('pD'+i,'pt')}>${pg([[xc-w/2-1,rr],[xc+w/2+1,rr],[xc+w/2+1,rr-7],[xc-w/2-1,rr-7]],'')}${pg([[xc-1.5,rr-7],[xc+1.5,rr-7],[xc+2.5,42],[xc-2.5,42]],'')}${pg([[xc-5,42],[xc+5,42],[xc+5,33],[xc-5,33]],'')}</g>`;
    if(i<5){const n2=PTX(i+1)+12+PBW(i+1)/2,w2=PBW(i+1);o+=pg([[xc+w/2+1,rr-2],[n2-w2/2-1,hub(n2)-3],[n2-w2/2-1,hub(n2)-5],[xc+w/2+1,rr-4]],`fill="var(--rotor)" ${sp('pD'+i,'pt')}`)+ci(xc+w/2+3,rr-6,1,'fill="var(--line)"')}
    DISKS.push([xc,rr,'p'])}
  o+=pg([[618,24],[640,36],[640,42],[618,30]],`fill="var(--rotor)" ${sp('ptS','pt')}`)+pg([[828,36],[862,30],[862,24],[828,30]],`fill="var(--rotor)" ${sp('ptS','pt')}`);
  DISKS.push([995,16,'p']);
  // bearings and sumps
  const brg=(x,k)=>`<g ${H(k)}>${rc(x-4.5,41,x+4.5,44,'fill="var(--case)"')}${rc(x-4.5,30,x+4.5,33,'fill="var(--case)"')}${ci(x,37,3.2,'fill="var(--paper)"')}${ci(x,37,1,'fill="var(--line)"')}</g>`;
  o+=brg(106,'bA')+brg(412,'bB')+brg(601,'bC')+brg(618,'bC')+brg(862,'bD');
  for(const [a,r0,b,r1] of [[94,22,120,56],[398,22,426,50],[588,22,630,52],[848,22,876,56]])o+=rc(a,r0,b,r1,`rx="${S(3)}" class="sp" fill="none" stroke="var(--amb)" stroke-dasharray="3 2" stroke-width="1.4"`);
  // blades and vanes
  const bl=(x,w,r0,r1,f,k,q)=>`<path d="M${X(x+w*.3)},${Y(r0)} Q${X(x-w*.05)},${Y(r0+(r1-r0)*.45)} ${X(x+w*.1)},${Y(r1)} L${X(x+w)},${Y(r1)} L${X(x+w*1.04)},${Y(r0)}Z" fill="${f}" ${q?`data-s="${q}"`:''} ${H(k)}/>`;
  const lever=(x,w)=>{const xm=x+w*.5,cr=caseR(xm);return ln(xm,tip(xm),xm,cr+3,'stroke="var(--acc)" stroke-width="1.4"')+ln(xm,cr+3,xm+4,cr+6,'stroke="var(--acc)" stroke-width="1.4"')+rc(xm+2.5,cr+5,xm+7,cr+9,`fill="var(--acc)" ${H('vsr')}`)};
  o+=bl(112.5,5,hub(115)+2,tip(115),'var(--acc)','igv')+lever(112.5,5);
  for(let i=0;i<16;i++){const x=CX(i),w=7.2-i*.12;
    o+=rc(x-.3,hub(x+3)-1,x+w+.4,hub(x+3)+.6,`fill="var(--blade)" ${sp('cR'+i,'hp')}`)+bl(x,w,hub(x+3)+.6,tip(x+3)-1.6,'var(--blade)','cR'+i,'hp');
    const sx=x+9.6,r0=hub(sx+2)+2.5;o+=bl(sx,4.6,r0,tip(sx+2),i<6?'var(--acc)':'var(--vane)','cS'+i)+rc(sx-.4,r0-2,sx+5,r0,`fill="var(--vane)" ${H('cS'+i)}`);
    if(i<6)o+=lever(sx,4.6)}
  o+=rc(540,tip(540)-1,556,tip(540)+2,`fill="var(--frame)" ${H('shr')}`)+rc(564,tip(566)-1,578,tip(566)+2,`fill="var(--frame)" ${H('shr')}`);
  [[533,7,'hN1',0],[543,9,'hB1',1],[557,6.5,'hN2',0],[567,9,'hB2',1]].forEach(([x,w,k,rot])=>{const r0=hub(x+4)+(rot?.6:1.5),r1=tip(x+4)-(rot?1.6:0);o+=bl(x,w,r0,r1,rot?'var(--blade)':'var(--vane)',k,rot?'hp':'');for(let j=1;j<4;j++)o+=ci(x+w*.45,r0+(r1-r0)*j/4,.6,'fill="var(--paper)" stroke="none"')});
  for(let i=0;i<6;i++){const nx=PTX(i),w=PBW(i),bx=nx+12;o+=bl(nx,7,hub(nx+3)+1.5,tip(nx+3),'var(--vane)','pN'+i);
    const r0=hub(bx+w/2)+.6,r1=tip(bx+w/2)-3.2;o+=bl(bx,w,r0,r1,'var(--blade)','pB'+i,'pt')+rc(bx-.3,r1,bx+w+.3,r1+1.4,`fill="var(--blade)" ${sp('pB'+i,'pt')}`)+rc(bx-1,r1+1.4,bx+w+1,tip(bx+w/2),`fill="url(#hc)" ${H('shr')}`)}
  // combustor
  for(let j=0;j<6;j++){const xa=456+j*12;
    o+=pg([[xa,116+j*.7],[xa+12.6,117+j*.7],[xa+12.6,118.4+j*.7],[xa,117.6+j*.7]],`fill="var(--frame)" ${H('lnr')}`)+pg([[xa,94-j*.4],[xa+12.6,93.4-j*.4],[xa+12.6,92-j*.4],[xa,92.6-j*.4]],`fill="var(--frame)" ${H('lnr')}`);
    for(let q=2;q<12;q+=3)o+=ci(xa+q,117.2+j*.7,.35,'fill="var(--paper)" stroke="none"')+ci(xa+q,93-j*.4,.35,'fill="var(--paper)" stroke="none"')}
  o+=ci(498,118.3,1.5,`fill="var(--paper)" ${H('lnr')}`)+ci(498,92.6,1.5,`fill="var(--paper)" ${H('lnr')}`);
  o+=`<path d="M${X(456)},${Y(117.6)} C${X(443)},${Y(118)} ${X(443)},${Y(92)} ${X(456)},${Y(92.6)}" fill="none" stroke-width="1.8" ${H('dome')}/>`;
  o+=rc(448,100,456,110,`fill="var(--blade)" ${H('dome')}`);for(let r=101.5;r<109;r+=2)o+=ln(448.5,r,455.5,r+1.2,'stroke-width=".6"');
  o+=bar(470,150,470,135,3,`fill="var(--blade)" ${H('noz')}`)+bar(470,135,456.5,106,3,`fill="var(--blade)" ${H('noz')}`)+rc(464,135.5,476,139.5,`fill="var(--case)" ${H('noz')}`)+ci(456,105,1.8,`fill="var(--hot)" ${H('noz')}`);
  o+=ci(470,157,3.6,`fill="var(--blade)" ${H('man')}`)+ln(470,153.4,470,150,H('man'));
  o+=bar(494,150,494,118,2.4,`fill="var(--frame)" ${H('ign')}`)+rc(489,137,499,141,`fill="var(--case)" ${H('ign')}`)+ln(494,150,500,160,`stroke-width="1.2" ${H('ign')}`);
  // probes and ports
  o+=bar(612,caseR(612)+5,612,tip(612)-14,1.6,`fill="var(--line)" ${H('tc')}`)+rc(608,caseR(612)+4,616,caseR(612)+8,`fill="var(--frame)" ${H('tc')}`);
  o+=bar(80,caseR(80)+3,80,tip(80)-10,1.4,`fill="var(--line)" ${H('s_T2')}`)+bar(432,caseR(432)+3,432,tip(432)-8,1.4,`fill="var(--line)" ${H('s_P3')}`);
  for(const x of [262,388,540,563])o+=rc(x-2,caseR(x)-1,x+2,caseR(x)+3,`fill="var(--frame)" ${H('bsp')}`);
  let fz='';
  for(let i=0;i<16;i++){const sx=CX(i)+9.6,r0=hub(sx+2)+.5;for(let j=0;j<3;j++){const tx=sx+.6+j*1.5;fz+=pg([[tx,r0-2.4],[tx+.6,r0],[tx+1.2,r0-2.4]],'fill="var(--rotor)" stroke-width=".4"')}
    fz+=rc(sx+.6,tip(sx+2),sx+4,tip(sx+2)+2.2,`fill="var(--vane)" stroke-width=".4" ${H('cS'+i)}`);
    const x=CX(i),w=7.2-i*.12,rr=hub(x+3)-1;fz+=pg([[x+w*.2,rr],[x+w*.8,rr],[x+w*.92,rr-2.6],[x+w*.08,rr-2.6]],`fill="var(--blade)" stroke-width=".4" ${H('cR'+i)}`)}
  for(let j=0;j<6;j++){const tx=394+j*3.6;fz+=pg([[tx,40],[tx+.9,44.5],[tx+1.8,40]],'fill="var(--rotor)" stroke-width=".4"')}
  fz+=rc(392,45,418,48,`fill="var(--frame)" stroke-width=".4" ${H('cdp')}`);
  [[533,7],[543,9],[557,6.5],[567,9]].forEach(([x,w])=>{const r0=hub(x+4)+1.5,r1=tip(x+4)-2;let z=`M${X(x+w*.35)},${Y(r0+1)}`;for(let j=0;j<=4;j++)z+=` L${X(x+w*(j%2?.75:.35))},${Y(r0+1+(r1-r0-2)*j/4)}`;fz+=`<path d="${z}" fill="none" stroke="var(--cold)" stroke-width=".8" pointer-events="none"/>`;
    fz+=`<path d="M${X(x+w*.1)},${Y(r1+1)} Q${X(x-w*.06)},${Y((r0+r1)/2)} ${X(x+w*.3)},${Y(r0)}" fill="none" stroke="var(--amb)" stroke-width="1" pointer-events="none"/>`});
  for(const x of FL){const cr=caseR(x);fz+=rc(x-1,cr+6,x+1,cr+8.5,'fill="var(--line)" stroke="none"')+rc(x-2.2,cr-3,x+2.2,cr-1.4,'fill="var(--line)" stroke="none"')}
  for(const [x,roll,k] of [[106,0,'bA'],[412,0,'bB'],[601,1,'bC'],[618,1,'bC'],[862,1,'bD']]){if(roll)fz+=rc(x-2.6,35.4,x+2.6,38.6,`fill="var(--paper)" stroke-width=".5" ${H(k)}`);
    fz+=ln(x+7,47,x+2.4,40.6,'stroke="var(--amb)" stroke-width="1.1" stroke-dasharray="1.5 1" pointer-events="none"')+rc(x-8,31,x-6.2,43,`fill="var(--line)" stroke="none" ${H('seal')}`)+rc(x+6.2,31,x+8,43,`fill="var(--line)" stroke="none" ${H('seal')}`)}
  for(let i=0;i<6;i++){const w=PBW(i),xc=PTX(i)+12+w/2;fz+=ci(xc,37.5,.9,'fill="var(--paper)" stroke-width=".4"')}
  for(let j=1;j<6;j++){const xa=456+j*12;fz+=ln(xa,117+j*.7,xa+1.8,118.6+j*.7,'stroke-width=".6"')+ln(xa,93.2-j*.4,xa+1.8,91.6-j*.4,'stroke-width=".6"')}
  fz+=ln(470,148,470,136,'stroke="var(--hot)" stroke-width=".7" stroke-dasharray="1 1"')+ln(470,136,457.6,107,'stroke="var(--hot)" stroke-width=".7" stroke-dasharray="1 1"');
  for(const x of [544,548,552,566,570,574])fz+=ci(x,tip(x)+.6,.45,'fill="var(--paper)" stroke="none"');
  for(let i=0;i<6;i++){const bx=PTX(i)+12,w=PBW(i),r1=tip(bx+w/2)-3.2;for(let j=0;j<3;j++)fz+=pg([[bx+1+j*(w-2)/3,r1+1.4],[bx+1.6+j*(w-2)/3,r1+3],[bx+2.2+j*(w-2)/3,r1+1.4]],'fill="var(--blade)" stroke-width=".3"')}
  o+=`<g class="lod">${fz}</g>`;
  o+=ln(-14,0,1062,0,'stroke-dasharray="10 4 2 4" stroke-width=".8" pointer-events="none"');
  return `<g stroke="var(--line)" stroke-width=".7" stroke-linejoin="round">${o}</g>`;
}
function dyn(M){
  const d=svg.querySelector('#dyn');if(!d)return;const {s,ox,cy}=G,X=x=>+(ox+x*s).toFixed(2),Y=r=>+(cy-r*s).toFixed(2);
  svg.querySelector('#gp').innerHTML=[0,110,420,455,505,540,612,630,860,990].map(x=>`<stop offset="${(x/990).toFixed(3)}" stop-color="${tcol(tAt(x,M),.24)}"/>`).join('');
  let o='';
  if(M.flame){const k=.45+.55*M.u;o+=`<g opacity="${(.4+.6*M.u).toFixed(2)}" pointer-events="none"><g class="flk"><ellipse cx="${X(484)}" cy="${Y(105)}" rx="${(34*s*(.55+.45*M.u)).toFixed(1)}" ry="${(11*s).toFixed(1)}" fill="url(#fl)"/><path d="M${X(456)},${Y(105)} Q${X(474)},${Y(105+7*k)} ${X(456+60*k)},${Y(105)} Q${X(474)},${Y(105-7*k)} ${X(456)},${Y(105)}Z" fill="#fff0b8" opacity=".85"/></g></g>`}
  if(L.flow)o+=`<path d="M${X(424)},${Y(77)} C${X(450)},${Y(77)} ${X(500)},${Y(77)} ${X(526)},${Y(78)} L${X(536)},${Y(88)}" fill="none" stroke="var(--cold)" stroke-width="1.6" stroke-dasharray="4 3" data-h="cool"/>`;
  if(st.tab==='cmp'){const p=PARTS.find(q=>q.id===st.sel),a=p.x[0],b=Math.min(p.x[1],990);let pth='';for(let i=0;i<=24;i++){const x=a+(b-a)*i/24;pth+=(i?'L':'M')+X(x)+','+Y(caseR(x))}
    o+=`<path d="${pth}L${X(b)},${Y(0)}L${X(a)},${Y(0)}Z" fill="var(--acc)" fill-opacity=".1" stroke="var(--acc)" stroke-width="1.6" pointer-events="none"/>`}
  d.innerHTML=o;
}
function overlay(){
  const g=svg.querySelector('#ov');if(!g||!G)return;const {s,ox,cy,W}=G,{k,tx,ty}=VW;
  const pz=(x,r)=>[(ox+x*s)*k+tx,(cy-r*s)*k+ty],f=v=>v.toFixed(1),narrow=W<560,zoomed=k>1.05;let o='';
  if(st.tab==='cmp'&&!zoomed){PARTS.forEach(q=>{const on=q.id===st.sel;if(narrow&&!on)return;const ly=narrow?20:22+22*({in:0,ff:1,hpc:0,cmb:1,hpt:0,tmf:2,pt:1,ex:0}[q.id]);const [px,py]=pz(q.c,caseR(q.c));
      const lbl=q.n.replace(/,.*| y .*/,'').replace('Cámara de combustión anular','Combustor').replace('Bastidor medio de turbina','Bastidor medio').replace('Entrada de aire','Entrada');const hw=lbl.length*3.7+6,tx2=Math.max(hw,Math.min(W-hw,px));
      o+=`<line x1="${f(px)}" y1="${f(py)}" x2="${f(px)}" y2="${ly+5}" stroke="${on?'var(--acc)':'var(--line)'}" stroke-width="${on?1.6:.8}"/><circle cx="${f(px)}" cy="${f(py)}" r="2.4" fill="${on?'var(--acc)':'var(--line)'}"/><text x="${f(tx2)}" y="${ly}" text-anchor="middle" class="lab${on?' on':''}" data-p="${q.id}">${lbl}</text>`});
    const [ax,ay]=pz(240,-190);o+=`<text x="${f(ax)}" y="${f(ay+18)}" text-anchor="middle" class="lab">Caja de accesorios</text>`}
  if(st.tab==='al'){const E=evd(st.ev),on=tr&&tr.id===E.id,tone=on&&tr.trT!=null?'hot':on&&tr.alT!=null?'amb':'acc',col=`var(--${tone})`;
    if(E.id==='fire'){const [x0,y0]=pz(-5,205),[x1,y1]=pz(1060,-225);o+=`<rect x="${f(x0)}" y="${f(y0)}" width="${f(x1-x0)}" height="${f(y1-y0)}" fill="none" stroke="${col}" stroke-width="2" stroke-dasharray="8 5" rx="6"/><text x="${f(Math.max(10,x0+10))}" y="22" class="lab alarm-label-${tone}">Recinto acústico · ${E.n}</text>`}
    else{const [px,py]=pz(E.x,caseR(E.x));const hw=E.n.length*3.7+6,tx2=Math.max(hw,Math.min(W-hw,px));o+=`<line x1="${f(px)}" y1="${f(py)}" x2="${f(px)}" y2="27" stroke="${col}" stroke-width="1.6"/><circle cx="${f(px)}" cy="${f(py)}" r="5" fill="${col}"/><text x="${f(tx2)}" y="22" text-anchor="middle" class="lab alarm-label-${tone} alarm-component">${E.n}</text>`}}
  if(st.tab==='gas')for(const t of STN){const [x,y0]=pz(t.x,tip(t.x)+16),[,y1]=pz(t.x,hub(t.x)-4);o+=`<line x1="${f(x)}" y1="${f(y0)}" x2="${f(x)}" y2="${f(y1)}" stroke="var(--ink)" stroke-width="1.2" stroke-dasharray="4 3"/><rect x="${f(x-17)}" y="${f(y0-22)}" width="34" height="20" rx="10" fill="var(--ink)"/><text x="${f(x)}" y="${f(y0-8)}" text-anchor="middle" class="stn">${t.s}</text>`}
  if(L.sump)for(const [h,l,x] of SUMPS){const [px,py]=pz(x,62);o+=`<g data-h="${h}"><rect x="${f(px-10)}" y="${f(py-10)}" width="20" height="20" rx="10" fill="var(--amb)"/><text x="${f(px)}" y="${f(py+4)}" text-anchor="middle" class="pin dark">${l}</text></g>`}
  if(L.sens)for(const [h,l,x,r] of SENS){const [px,py]=pz(x,r),w=l.length*7+12;o+=`<g data-h="${h}"><rect x="${f(px-w/2)}" y="${f(py-10)}" width="${w}" height="20" rx="10" fill="var(--ink)"/><text x="${f(px)}" y="${f(py+4)}" text-anchor="middle" class="pin">${l}</text></g>`}
  if(k>=2.4){const num=(x,r,t)=>{const [px,py]=pz(x,r);return px<-20||px>W+20||py<-10?'':`<text x="${f(px)}" y="${f(py)}" text-anchor="middle" class="sn">${t}</text>`};
    for(let i=0;i<16;i++)o+=num(CX(i)+6,caseR(CX(i)+6)+14,i+1);o+=num(547,caseR(547)+14,'Alta 1')+num(571,caseR(571)+22,'Alta 2');for(let i=0;i<6;i++)o+=num(PTX(i)+14,caseR(PTX(i)+14)+14,'Pot. '+(i+1))}
  if(L.xs){const xr=Math.min(XC,990),hr=XC>990?66:caseR(xr)+32,[px,py0]=pz(XC,hr),[,py1]=pz(XC,-hr);
    o+=`<line x1="${f(px)}" y1="${f(py0)}" x2="${f(px)}" y2="${f(py1)}" stroke="var(--acc)" stroke-width="1.4" stroke-dasharray="7 3 1.5 3" pointer-events="none"/><g data-cut="1" class="cut"><circle cx="${f(px)}" cy="${f(py0)}" r="12" fill="var(--acc)"/><text x="${f(px)}" y="${f(py0+4)}" text-anchor="middle" class="pin">A</text></g><text x="${f(px)}" y="${f(py1+16)}" text-anchor="middle" class="lab on">A</text>`}
  g.innerHTML=o;
}
function info(k){
  const M=cur(),r=(t,d,p,v)=>({t,d,p,v});let m;
  if(m=/^c([RSD])(\d+)$/.exec(k)){const n=+m[2]+1,Pn=M.P2*M.PR**(n/16),Tn=M.T2+288*((Pn/M.P2)**.2857-1)/.86,v=`Sale a ≈ ${fmt(Pn,1)} bar · ${fmt(Tn)} °C`;
    if(m[1]==='R')return r(`Compresor · etapa ${n} · rotor`,'Álabe móvil: le entrega energía al aire. Gira a NGG.','hpc',v);
    if(m[1]==='S')return r(`Compresor · etapa ${n} · estator${n<=6?' variable (VSV)':''}`,n<=6?'Álabe fijo de ángulo regulable: el actuador lo cierra en arranque y carga baja para evitar la pérdida aerodinámica.':'Álabe fijo: convierte la velocidad del aire en presión.','hpc',v);
    return r(`Disco de la etapa ${n}`,'Sostiene los álabes por la raíz en cola de milano. Soporta enormes fuerzas centrífugas.','hpc',`NGG ${fmt(M.NGG)} rpm`)}
  if(k==='igv')return r('Álabes guía de entrada (IGV)','Primera fila variable: orienta el aire hacia la etapa 1.','hpc',`T2 ${fmt(M.T2)} °C`);
  if(m=/^h([NBD])(\d)$/.exec(k)){const n=m[2];return r(`Turbina de alta · ${m[1]==='N'?'tobera':m[1]==='B'?'álabe':'disco'} etapa ${n}`,m[1]==='N'?'Álabe fijo que acelera el gas contra el rotor. Se refrigera por dentro con aire del compresor.':m[1]==='B'?'Álabe móvil refrigerado: sus agujeros sacan una película de aire que lo protege del gas.':'Raíz en abeto (fir-tree) que reparte la carga centrífuga.','hpt',n==='1'?`Gas de entrada ≈ ${fmt(M.T4)} °C`:`NGG ${fmt(M.NGG)} rpm`)}
  if(m=/^p([NBD])(\d)$/.exec(k)){const n=+m[2]+1,fr=(n-.5)/6,Pn=M.P54*(1.03/M.P54)**fr,Tn=M.T54-(M.T54-M.T8)*fr;return r(`Turbina de potencia · ${m[1]==='N'?'tobera':m[1]==='B'?'álabe':'disco'} etapa ${n}`,m[1]==='B'?'Álabe con corona en la punta: el sello de panal de arriba reduce la fuga.':m[1]==='N'?'Álabe fijo que orienta el gas hacia el rotor.':'Discos abulonados entre sí. Giran a NPT.','pt',`≈ ${fmt(Pn,2)} bar · ${fmt(Tn)} °C · NPT ${fmt(M.NPT||0)} rpm`)}
  const h=HT[k];if(!h)return null;
  const V={s_T2:`T2 ${fmt(M.T2)} °C · P2 ${fmt(M.P2,2)} bar`,s_P3:`PS3 ${fmt(M.P3,1)} bar · T3 ${fmt(M.T3)} °C`,s_T54:`T5.4 ${fmt(M.T54)} °C`,tc:`T5.4 ${fmt(M.T54)} °C`,s_NGG:`NGG ${fmt(M.NGG)} rpm`,s_NPT:`NPT ${fmt(M.NPT||0)} rpm`,hpS:`NGG ${fmt(M.NGG)} rpm`,ptS:`NPT ${fmt(M.NPT||0)} rpm`,cpl:`NPT ${fmt(M.NPT||0)} rpm · ${fmt(M.P,1)} MW`,noz:`Combustible ${fmt((M.fuel||0)*3.6,2)} t/h`,man:`Combustible ${fmt((M.fuel||0)*3.6,2)} t/h`,exh:`Escape ${fmt(M.T8)} °C`,cool:`Aire a ≈ ${fmt(M.T3)} °C`,agb:`NGG ${fmt(M.NGG)} rpm`};
  return r(h[0],h[1],h[2],V[k]||'');
}
function hideTip(){tipEl.hidden=true}
function showTip(k,mx,my){const i=info(k);if(!i){hideTip();return}
  tipEl.innerHTML=`<b>${i.t}</b><span>${i.d}</span>${i.v?`<em>${i.v}</em>`:''}${i.p?'<small>Clic para ver la pieza en Componentes</small>':''}`;tipEl.hidden=false;
  const fw=svg.clientWidth,fh=svg.clientHeight,tw=tipEl.offsetWidth,th=tipEl.offsetHeight;let x=mx+16,y=my+16;if(x+tw>fw-6)x=mx-tw-16;if(x<6)x=6;if(y+th>fh-6)y=my-th-16;if(y<6)y=6;tipEl.style.left=x+'px';tipEl.style.top=y+'px'}
function setHov(k){if(hovK===k)return;svg.querySelectorAll('.hov').forEach(e=>e.classList.remove('hov'));hovK=k;if(k)svg.querySelectorAll(`[data-h="${k}"]`).forEach(e=>e.classList.add('hov'))}
function applyView(ov=true){const zg=svg.querySelector('#zg');if(zg)zg.setAttribute('transform',`matrix(${VW.k} 0 0 ${VW.k} ${VW.tx.toFixed(1)} ${VW.ty.toFixed(1)})`);if(ov){overlay();if(hovK)svg.querySelectorAll(`#ov [data-h="${hovK}"]`).forEach(e=>e.classList.add('hov'))}const z=$('#zr');if(z)z.textContent=Math.round(VW.k*100)+' %';svg.style.touchAction=VW.k>1.01?'none':'pan-y';svg.classList.toggle('z2',VW.k>=2.2)}
function setView(k,tx,ty){if(!G)return;k=Math.max(1,Math.min(8,k));tx=Math.min(0,Math.max(G.W-G.W*k,tx));ty=Math.min(0,Math.max(G.HH-G.HH*k,ty));VW={k,tx,ty};applyView()}
let anim=0;
function animTo(k,tx,ty){cancelAnimationFrame(anim);if(still.matches){setView(k,tx,ty);return}const a={...VW},t0=performance.now();const stp=t=>{const q=Math.min(1,(t-t0)/380),e=q<.5?2*q*q:1-(-2*q+2)**2/2;setView(a.k+(k-a.k)*e,a.tx+(tx-a.tx)*e,a.ty+(ty-a.ty)*e);if(q<1)anim=requestAnimationFrame(stp)};anim=requestAnimationFrame(stp)}
function zoomAt(fk,mx,my){const k=Math.max(1,Math.min(8,VW.k*fk)),q=k/VW.k;setView(k,mx-(mx-VW.tx)*q,my-(my-VW.ty)*q)}
function zoomTo(x0,x1,r0,r1){const X=x=>G.ox+x*G.s,Y=r=>G.cy-r*G.s,bx=X(x0),bw=X(x1)-bx,by=Y(r1),bh=Y(r0)-by;const k=Math.max(1,Math.min(8,.94*Math.min(G.W/bw,G.HH/bh)));const c=[bx+bw/2,by+bh/2];const tx=Math.min(0,Math.max(G.W-G.W*k,G.W/2-k*c[0])),ty=Math.min(0,Math.max(G.HH-G.HH*k,G.HH/2-k*c[1]));animTo(k,tx,ty)}
const ZP={all:null,cmp:[88,432,-20,200],cmb:[396,566,40,175],tur:[524,884,-10,200],agb:[86,356,-215,-30]};
function draw(){
  const W=svg.clientWidth,HH=svg.clientHeight;if(!W||!HH)return;
  const T=W<560?36:72,key=W+'x'+HH;
  if(key!==SK){SK=key;svg.innerHTML=defs()+`<g id="zg">${build(W,HH,T)}<g id="dyn"></g></g><g id="ov"></g>`;G.dpr=Math.min(2,window.devicePixelRatio||1);refreshCanvasColors();cv.width=W*G.dpr;cv.height=HH*G.dpr;VW={k:1,tx:0,ty:0};applyView(false)}
  svg.classList.toggle('spool',L.spool);svg.classList.toggle('sump',L.sump);
  const M=cur();dyn(M);overlay();
  if(hovK){svg.querySelectorAll(`[data-h="${hovK}"]`).forEach(e=>e.classList.add('hov'));if(!tipEl.hidden)showTip(hovK,mpos[0],mpos[1])}
  $('#fr').textContent=`NGG ${fmt(M.NGG)} rpm · NPT ${fmt(M.NPT||0)} rpm`;
  $('#xs').hidden=!L.xs;xsTitle();
}
let XC=480,angH=0,angP=0,cutDrag=null;
function secAt(x){
  const R=[[112.5,117.5,{k:'igv',n:32,c:'acc',vsv:1}],[96,112,{k:'ff',n:6,c:'frame',strut:1}],[400,420,{k:'crf',n:10,c:'frame',strut:1}],[592,614,{k:'tmf',n:8,c:'frame',strut:1}],[850,870,{k:'trf',n:6,c:'frame',strut:1}],[446,528,{k:'comb'}],[533,540,{k:'hN1',n:24,c:'vane'}],[543,552,{k:'hB1',n:40,c:'blade',rot:'h'}],[557,563.5,{k:'hN2',n:26,c:'vane'}],[567,576,{k:'hB2',n:44,c:'blade',rot:'h'}]];
  for(let i=0;i<16;i++){R.push([CX(i),CX(i)+7.2-i*.12,{k:'cR'+i,n:28+i*2,c:'blade',rot:'h'}],[CX(i)+9.6,CX(i)+14.2,{k:'cS'+i,n:36+i*2,c:i<6?'acc':'vane',vsv:i<6}])}
  for(let i=0;i<6;i++)R.push([PTX(i),PTX(i)+7,{k:'pN'+i,n:44+i*4,c:'vane'}],[PTX(i)+12,PTX(i)+12+PBW(i),{k:'pB'+i,n:56+i*6,c:'blade',rot:'p'}]);
  for(const [a,b,v] of R)if(x>=a&&x<=b)return v;return {k:null};
}
function cssc(v){let e=cssc.e;if(!e){e=cssc.e=document.createElement('i');e.style.display='none';document.body.appendChild(e)}e.style.color='var('+v+')';return getComputedStyle(e).color}
function refreshCanvasColors() {
  G.ink = getComputedStyle(document.body).color;
  const colors = ['case', 'rotor', 'blade', 'vane', 'frame', 'acc', 'line', 'paper', 'card', 'hot'];
  G.pal = Object.fromEntries(colors.map(color => [color, cssc('--' + color)]));
}

function setupThemePicker() {
  const picker = $('#theme');
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  const storageKey = 'boj-lm2500-theme';
  let preference;
  try {
    preference = localStorage.getItem(storageKey);
  } catch {
    // The selector can still work for this visit when storage is unavailable.
  }

  function syncTheme() {
    const theme = preference === 'light' || preference === 'dark'
      ? preference
      : (systemDark.matches ? 'dark' : 'light');
    document.documentElement.dataset.theme = theme;
    picker.value = theme;
    if (G) refreshCanvasColors();
  }

  picker.addEventListener('change', () => {
    preference = picker.value;
    syncTheme();
    try {
      localStorage.setItem(storageKey, preference);
    } catch {
      // Keep the choice until the page is closed.
    }
  });
  systemDark.addEventListener('change', syncTheme);
  syncTheme();
}

function xsTitle(){const el=$('#xst');if(!el)return;const sec=secAt(XC),M=cur();let t,v='';
  if(XC>990){t=XC>1040?'Brida de salida':XC>1006?'Acoplamiento flexible':'Eje de salida';v=`NPT ${fmt(M.NPT||0)} rpm`}
  else if(sec.k==='comb'){t='Cámara de combustión · 30 inyectores en el anillo';v=M.flame?`Gas ≈ ${fmt(M.T4)} °C`:'Sin llama'}
  else if(sec.k){const i=info(sec.k);t=i?i.t:sec.k;v=i&&i.v||''}
  else{const z=PARTS.find(q=>XC>=q.x[0]&&XC<q.x[1]);t=(z?z.n:'Escape')+' · entre filas';v=`Gas ≈ ${fmt(tAt(XC,M))} °C`}
  el.innerHTML=`<b>Corte A–A</b><span>${t}</span>${v?`<em>${v}</em>`:''}`;
  const r=$('#xcut');if(r&&+r.value!==Math.round(XC))r.value=Math.round(XC)}
function drawXS(dt,M){
  const c=$('#xsc');if(!c||!L.xs||!G||!G.pal)return;const n=c.clientWidth;if(!n)return;const dp=G.dpr||1;if(c.width!==Math.round(n*dp)){c.width=Math.round(n*dp);c.height=Math.round(n*dp)}
  const g=c.getContext('2d');g.setTransform(dp,0,0,dp,0,0);g.clearRect(0,0,n,n);
  const P=G.pal,x=Math.min(XC,990),sc=n*.47/205,cx=n/2,cy=n/2,sec=secAt(XC),TAU=Math.PI*2;
  if(!still.matches){angH+=dt*1.1*M.NGG/9500;angP+=dt*.55*(M.NPT||0)/3600}
  const ring=(r0,r1,f)=>{g.beginPath();g.arc(cx,cy,r1*sc,0,TAU);if(r0>0){g.moveTo(cx+r0*sc,cy);g.arc(cx,cy,r0*sc,0,TAU,true)}g.fillStyle=f;g.fill()};
  const circ=(r,col,w)=>{g.beginPath();g.arc(cx,cy,r*sc,0,TAU);g.strokeStyle=col;g.lineWidth=w;g.stroke()};
  const pt=(a,r)=>[cx+Math.cos(a)*r*sc,cy+Math.sin(a)*r*sc];
  if(XC>990){const R=XC>1040?48:XC>1026?20:XC>1006?32:17;ring(0,R,XC>1040?P.case:XC>1006&&XC<=1026?P.frame:P.rotor);circ(R,P.line,1);
    if(XC>1040){g.fillStyle=P.line;for(let j=0;j<8;j++){const [a,b]=pt(j/8*TAU+angP,40);g.beginPath();g.arc(a,b,1.6*sc,0,TAU);g.fill()}}
    else{g.strokeStyle=P.line;g.lineWidth=1;const [a,b]=pt(angP,R*.8);g.beginPath();g.moveTo(cx,cy);g.lineTo(a,b);g.stroke()}return}
  const ti=tip(x),hu=hub(x),cr=caseR(x);
  if(sec.k==='comb'){g.strokeStyle=P.blade;g.lineWidth=Math.max(1.5,3*sc);g.beginPath();g.arc(cx,cy,157*sc,0,TAU);g.stroke();g.lineWidth=1;for(let j=0;j<30;j++){const a=j/30*TAU,[a1,b1]=pt(a,155),[a2,b2]=pt(a,cr);g.beginPath();g.moveTo(a1,b1);g.lineTo(a2,b2);g.stroke()}}
  if(sec.vsv){circ(cr+7,P.acc,Math.max(1.5,2.6*sc));g.strokeStyle=P.acc;g.lineWidth=1;for(let j=0;j<24;j++){const a=j/24*TAU,[a1,b1]=pt(a,cr),[a2,b2]=pt(a+.06,cr+7);g.beginPath();g.moveTo(a1,b1);g.lineTo(a2,b2);g.stroke()}}
  ring(ti,cr,P.case);ring(hu,ti,tcol(tAt(x,M),.42));
  const hpz=x>=104&&x<=600,ptz=x>=616;
  if(sec.rot){ring(33,hu,P.rotor)}else if(hpz||ptz){ring(hu-5,hu,P.rotor)}else{ring(hu-10,hu,P.frame);if(x<100)ring(0,hu,P.frame)}
  if(x>=420&&x<=530)ring(74,80,P.frame);
  if(hpz||ptz){ring(24,30,P.rotor);circ(24,P.line,.8)}
  for(const bx of [106,412,601,618,862])if(Math.abs(x-bx)<5){ring(30,33,P.case);ring(41,44,P.case);g.fillStyle=P.paper;g.strokeStyle=P.line;g.lineWidth=.8;for(let j=0;j<14;j++){const [a,b]=pt(j/14*TAU+(bx<600?angH:angP)*.4,37);g.beginPath();g.arc(a,b,2.6*sc,0,TAU);g.fill();g.stroke()}}
  if(sec.k==='comb'){circ(93,P.frame,Math.max(1.5,2*sc));circ(117,P.frame,Math.max(1.5,2*sc));
    if(M.flame){const gr=g.createRadialGradient(cx,cy,93*sc,cx,cy,117*sc);gr.addColorStop(0,'rgba(232,85,42,0)');gr.addColorStop(.5,'rgba(255,179,71,'+(.35+.5*M.u).toFixed(2)+')');gr.addColorStop(1,'rgba(232,85,42,0)');ring(93,117,gr)}
    for(let j=0;j<30;j++){const [a,b]=pt(j/30*TAU,105);g.beginPath();g.arc(a,b,2.4*sc,0,TAU);g.fillStyle=P.blade;g.fill();g.beginPath();g.arc(a,b,1*sc,0,TAU);g.fillStyle=P.hot;g.fill()}}
  if(sec.n){const N=sec.n,r0=hu,r1=sec.rot?ti-1.6:ti,ang=sec.rot==='h'?angH:sec.rot==='p'?angP:0,wf=sec.strut?.5:.34;g.fillStyle=P[sec.c];g.strokeStyle=P.line;g.lineWidth=.5;
    for(let j=0;j<N;j++){const a=ang+j/N*TAU,da=TAU/N*wf/2,q=[pt(a-da*1.25,r0),pt(a-da*.55+.04,r1),pt(a+da*.55+.04,r1),pt(a+da*1.25,r0)];g.beginPath();g.moveTo(...q[0]);for(let m=1;m<4;m++)g.lineTo(...q[m]);g.closePath();g.fill();if(sec.strut||n>170)g.stroke()}}
  circ(cr,P.line,1);circ(ti,P.line,.8);circ(hu,P.line,.8);
  if(x>140&&x<342){g.fillStyle=P.rotor;g.strokeStyle=P.line;g.lineWidth=1;const w=70*sc;g.beginPath();g.rect(cx-w,cy+140*sc,2*w,50*sc);g.fill();g.stroke();g.fillStyle=P.frame;for(const dx of [-40,0,40]){g.beginPath();g.arc(cx+dx*sc,cy+165*sc,11*sc,0,TAU);g.fill();g.stroke()}}
  if(x>100&&x<150){g.strokeStyle=P.blade;g.lineWidth=Math.max(2,6*sc);g.beginPath();g.moveTo(cx,cy+hu*sc);g.lineTo(cx,cy+140*sc);g.stroke()}
  g.strokeStyle=P.line;g.globalAlpha=.25;g.lineWidth=.7;g.setLineDash([5,3,1,3]);g.beginPath();g.moveTo(cx-cr*sc-8,cy);g.lineTo(cx+cr*sc+8,cy);g.moveTo(cx,cy-cr*sc-8);g.lineTo(cx,cy+cr*sc+8);g.stroke();g.setLineDash([]);g.globalAlpha=1;
}

// pointer: hover, click, pan, pinch, wheel
let ptrs=new Map(),drag=null,moved=false,tapSame=false,lastTouch=false;
const rel=e=>{const b=svg.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]};
svg.addEventListener('pointerdown',e=>{if(e.target.closest('[data-cut]')){cutDrag=e.pointerId;try{svg.setPointerCapture(e.pointerId)}catch(_){}hideTip();return}const p=rel(e);mpos=p;ptrs.set(e.pointerId,p);moved=false;lastTouch=e.pointerType==='touch';
  if(ptrs.size===1)drag={p,tx:VW.tx,ty:VW.ty};else if(ptrs.size===2){const [a,b]=[...ptrs.values()];drag={pinch:Math.hypot(a[0]-b[0],a[1]-b[1]),k:VW.k,tx:VW.tx,ty:VW.ty,m:[(a[0]+b[0])/2,(a[1]+b[1])/2]}}
  if(VW.k>1.01||ptrs.size===2){try{svg.setPointerCapture(e.pointerId)}catch(_){}}
  if(lastTouch){const el=e.target.closest('[data-h]');tapSame=!!el&&el.dataset.h===hovK;if(el){setHov(el.dataset.h);showTip(el.dataset.h,p[0],p[1])}else{setHov(null);hideTip()}}});
svg.addEventListener('pointermove',e=>{const p=rel(e);mpos=p;
  if(cutDrag===e.pointerId){XC=Math.max(0,Math.min(1050,((p[0]-VW.tx)/VW.k-G.ox)/G.s));overlay();xsTitle();return}
  if(ptrs.has(e.pointerId)){ptrs.set(e.pointerId,p);
    if(drag&&drag.pinch&&ptrs.size===2){const [a,b]=[...ptrs.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),k=Math.max(1,Math.min(8,drag.k*d/drag.pinch)),q=k/drag.k;setView(k,drag.m[0]-(drag.m[0]-drag.tx)*q,drag.m[1]-(drag.m[1]-drag.ty)*q);moved=true;hideTip();return}
    if(drag&&!drag.pinch&&VW.k>1.01){const dx=p[0]-drag.p[0],dy=p[1]-drag.p[1];if(Math.abs(dx)+Math.abs(dy)>4)moved=true;if(moved){setView(VW.k,drag.tx+dx,drag.ty+dy);hideTip();return}}}
  if(e.pointerType!=='touch'){const el=e.target.closest('[data-h]'),k=el?el.dataset.h:null;setHov(k);if(k)showTip(k,p[0],p[1]);else hideTip()}});
const pup=e=>{if(cutDrag===e.pointerId){cutDrag=null;moved=true}ptrs.delete(e.pointerId);if(!ptrs.size)drag=null};
svg.addEventListener('pointerup',pup);svg.addEventListener('pointercancel',pup);
svg.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch'){setHov(null);hideTip()}});
svg.addEventListener('click',e=>{if(moved){moved=false;return}if(lastTouch&&!tapSame)return;const el=e.target.closest('[data-h]');if(!el)return;const i=info(el.dataset.h);if(i&&i.p){st.sel=i.p;if(st.tab!=='cmp'){st.tab='cmp';try{history.replaceState(null,'','#'+TABS.cmp)}catch(_){}}hideTip();render()}});
svg.addEventListener('dblclick',e=>{e.preventDefault();const p=rel(e);zoomAt(e.shiftKey?.5:2,p[0],p[1])});
svg.addEventListener('wheel',e=>{if(!(e.ctrlKey||e.metaKey))return;e.preventDefault();const p=rel(e);zoomAt(Math.exp(-e.deltaY*.0025),p[0],p[1])},{passive:false});
// gas flow particles and spinning rotors
const N=170;let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const parts=Array.from({length:N},()=>({x:rnd()*990,r:.12+rnd()*.76,v:.8+rnd()*.4}));
const still=matchMedia('(prefers-reduced-motion: reduce)');
let last=0;
function frame(t){
  const dt=Math.min(50,t-last||16)/1000;last=t;
  if(G&&G.dpr&&VIS.size){const ctx=cv.getContext('2d'),M=cur(),{k,tx,ty}=VW,dp=G.dpr;
    ctx.setTransform(dp,0,0,dp,0,0);ctx.clearRect(0,0,G.W,G.HH);ctx.setTransform(dp*k,0,0,dp*k,dp*tx,dp*ty);
    if(!still.matches){phH+=dt*14*M.NGG/9500;phP+=dt*6*(M.NPT||0)/3600}
    ctx.fillStyle=G.ink;const dw=Math.max(1.4,2.6*G.s),dh=Math.max(1,1.3*G.s);
    for(const [x,R,q] of DISKS){const ph=q==='h'?phH:phP;for(let j=0;j<6;j++){const a=ph+j*Math.PI/3,c=Math.cos(a),sn=Math.sin(a);if(sn<=0||c<.1)continue;ctx.globalAlpha=.12+.5*sn;ctx.fillRect(G.ox+x*G.s-dw/2,G.cy-R*c*G.s-dh/2,dw,dh)}}
    ctx.globalAlpha=1;
    if(L.flow){const sp=still.matches?0:500*M.NGG/9500,rad=Math.max(1.3,1.6*G.s)/Math.sqrt(k);
      for(const p of parts){p.x+=sp*p.v*dt*(p.x>420&&p.x<540?.6:1);if(p.x>990){p.x=0;p.r=.12+rnd()*.76}
        let r0=hub(p.x),r1=tip(p.x);if(p.x>452&&p.x<528){r0=96;r1=114}
        const r=r0+(r1-r0)*p.r;ctx.fillStyle=tcol(tAt(p.x,M),.9);ctx.beginPath();ctx.arc(G.ox+p.x*G.s,G.cy-r*G.s,rad,0,6.283);ctx.fill()}}
    drawXS(dt,M)}
  requestAnimationFrame(frame);
}
function readout(){
  const M=cur();
  $('#pw').innerHTML=`${fmt(M.P,1)}<small>MW</small>`;
  $('#pm').style.width=(M.P/25*100).toFixed(1)+'%';
  const ph=st.start&&sim?(sim.ta!=null?(sim.done?'detenida tras abortar':'arranque abortado'):PH.find(p=>sim.t<p[3])?.[1].toLowerCase()||'sincronismo'):null;
  $('#state').textContent=ph||(st.u<.02?'ralentí, sin carga':st.u>.98?'plena carga ISO':'carga parcial');
  if(st.trip&&tr)$('#state').textContent=tr.done?'detenida por disparo':tr.ta!=null?'disparo · rodando por inercia':tr.ts!=null?'parada rápida en curso':tr.alT!=null?'alarma activa':'evento en curso';
  $('#thr').disabled=!!simT||!!trT;
  $('#ps').textContent=`NGG ${fmt(M.NGG)} rpm · T5.4 ${fmt(M.T54)} °C`;
  $('#tv').textContent=Math.round(st.u*100)+' %';
  const r=$('#thr');r.value=Math.round(st.u*100);r.style.setProperty('--p',Math.round(st.u*100)+'%');
}
function tab(){
  const M=cur();let h='';
  if(st.tab==='al'){const E=evd(st.ev);
    h+=`<h3>Panel de alarmas</h3><div class="ann" id="ann"></div><h3>Provoca un evento</h3><div class="chips">`+EV.map(e=>`<button class="chip" data-ev="${e.id}" aria-pressed="${e.id===st.ev}">${e.n}</button>`).join('')+`</div>`;
    h+=`<div class="pre"><button data-act="trip" class="go" id="algo">Provocar evento</button><button data-act="reset">Volver a operación</button></div><div id="alv"></div><svg id="altr" class="trend" role="img" aria-label="Tendencia de la variable vigilada con sus umbrales de alarma y disparo"></svg><p class="k">Registro de eventos</p><div class="buf" id="alog"></div>`;
    h+=`<h3>${E.n}</h3><dl class="kv"><dt>Medición</dt><dd>${E.meas}</dd><dt>Umbrales</dt><dd>${E.imm?'Disparo inmediato':`alarma ${fmt(E.al)} · disparo ${fmt(E.tr)} ${E.u}`}</dd><dt>Acción</dt><dd>${ACT[E.act]}</dd></dl><p class="k">Causas típicas</p><ul class="ul">${E.why.map(x=>`<li>${x}</li>`).join('')}</ul><p class="k">Antes de rearrancar</p><ol>${E.chk.map(x=>`<li>${x}</li>`).join('')}</ol>`;
    h+=`<p class="note warn">Umbrales de ejemplo, con fines didácticos. No los uses para ajustar alarmas ni disparos: valen los del paquete y el manual de tu unidad.</p>`;
    h+=`<p class="note">Un disparo desde plena carga castiga la parte caliente mucho más que una parada normal. Además, muchos paquetes LM2500 tienen una ventana de rearranque: si no se rearranca en pocos minutos, el control bloquea el arranque durante horas hasta que rotores y carcasas se enfríen parejos. Umbrales y tiempos de esta lámina son ilustrativos: valen los de tu paquete.</p>`;
    $('#tc').innerHTML=h;updAl();return}
  if(st.tab==='arr'){
    h+=`<h3>Escenario</h3><div class="pre">`+SCN.map(([k,n])=>`<button data-sf="${k}" aria-pressed="${st.sf===k}">${n}</button>`).join('')+`</div>`;
    h+=`<div class="pre"><button data-act="go" class="go">${simT?'Reiniciar':'Iniciar arranque'}</button><button data-spd="10" aria-pressed="${st.spd===10}">× 10</button><button data-spd="30" aria-pressed="${st.spd===30}">× 30</button></div>`;
    h+=`<div class="gauges" id="ag"></div><p class="clk" id="clk"></p><svg id="trend" class="trend" role="img" aria-label="Tendencia de NGG y T5.4 durante el arranque"></svg><p class="msg" id="msg"></p><ol class="tl" id="tl"></ol>`;
    h+=`<p class="note">Velocidades, tiempos y el límite de T5.4 son ilustrativos: cada paquete tiene su propia secuencia y sus límites en el control. Usa los de tu unidad.</p>`;
    $('#tc').innerHTML=h;updArr();return}
  if(st.tab==='cmp'){const p=PARTS.find(q=>q.id===st.sel);
    h+=`<div class="det"><h3>${p.n}</h3><ul>${p.f.map(x=>`<li>${x}</li>`).join('')}</ul></div><div class="parts">`+PARTS.map((q,i)=>`<button class="row" data-sel="${q.id}" aria-pressed="${q.id===st.sel}"><span class="s">${i+1}</span><span>${q.n}</span></button>`).join('')+`</div>`}
  if(st.tab==='gas'){const rows=[['2','Entrada al compresor',M.P2,M.T2,'Referencia de todas las correcciones'],['3','Descarga del compresor',M.P3,M.T3,'PS3: indica la carga del generador de gas'],['4','Entrada a la turbina de alta',null,M.T4,'No se mide: se infiere'],['5.4','Entrada a la turbina de potencia',M.P54,M.T54,'Variable de control y límite'],['8','Escape',1.03,M.T8,'Calor aprovechable en HRSG']];
    h+=`<h3>Estaciones a esta carga</h3><div class="scroll"><table><thead><tr><th>Est.</th><th>Lugar</th><th class="n">bar abs</th><th class="n">°C</th></tr></thead><tbody>`+rows.map(([s,n,p,t,c])=>`<tr><td class="st">${s}</td><td>${n}<small>${c}</small></td><td class="n">${p==null?'—':fmt(p,p<2?2:1)}</td><td class="n">${s==='4'?'≈ ':''}${fmt(t)}</td></tr>`).join('')+`</tbody></table></div>`;
    h+=`<p class="note">Relación de compresión ${fmt(M.PR,1)}:1 con ${fmt(M.m)} kg/s de aire. Comprimir calienta el aire a ${fmt(M.T3)} °C antes de quemar una sola gota de combustible.</p>`}
  if(st.tab==='op'){
    h+=`<div class="pre"><button data-u="0">Ralentí</button><button data-u="${(.5**(1/1.15)).toFixed(3)}">50 % de carga</button><button data-u="1">Plena carga</button></div>`;
    h+=`<div class="gauges">`+[['NGG',fmt(M.NGG)+' rpm'],['NPT',fmt(M.NPT)+' rpm'],['PS3',fmt(M.P3,1)+' bar'],['T5.4',fmt(M.T54)+' °C'],['Combustible',fmt(M.fuel*3.6,2)+' t/h'],['Rendimiento',M.P>0?fmt(M.eta*100,1)+' %':'—']].map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join('')+`</div>`;
    h+=`<h3>Qué mirar al subir la carga</h3><p>NGG y T5.4 suben juntas con el combustible. NPT no se mueve: con el interruptor del generador cerrado, la red sostiene la velocidad y el combustible solo cambia el par.</p><p>El rendimiento cae mucho a carga parcial: a la mitad de la potencia consume bastante más de la mitad del combustible. Por eso estas máquinas rinden mejor cerca de plena carga.</p><p class="note">Si un día caluroso el aire entra a 35 °C, la misma T5.4 límite se alcanza con menos potencia: una aeroderivada pierde del orden del 15 al 20 % de su potencia ISO.</p>`}
  $('#tc').innerHTML=h;
}
const mmss=t=>`${String(Math.floor(t/60)).padStart(2,'0')}:${String(Math.floor(t%60)).padStart(2,'0')}`;
function updArr(){
  const ag=$('#ag');if(!ag)return;const M=cur(),S=sim,live=st.start&&S;
  const oo=v=>v?'Activo':'Apagado';
  ag.innerHTML=[['NGG',fmt(M.NGG)+' rpm'],['NPT',fmt(M.NPT||0)+' rpm'],['T5.4',fmt(M.T54)+' °C'],['Arrancador',live?oo(M.starter):'—'],['Bujías',live?oo(M.ign):'—'],['Combustible',live?(M.fv?'Abierto':'Cerrado'):'—']].map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join('');
  $('#clk').textContent=S?`T + ${mmss(S.t)} en tiempo real · reproducido a × ${S.spd}`:'Elige un escenario y pulsa «Iniciar arranque».';
  const mg=$('#msg');mg.textContent=S?S.msg:'';mg.className='msg'+(S&&S.ta!=null?' bad':'');
  const ia=S&&S.ta!=null?PH.findIndex(p=>S.ta<p[3]):-1;
  $('#tl').innerHTML=PH.map((p,i)=>{let c='';if(S){if(ia>=0)c=i<ia?'done':i===ia?'abort':'skip';else if(S.done||S.t>=p[3])c='done';else if(S.t>=p[2])c='now'}
    return `<li class="${c}"><b>${p[1]}</b><span class="tm">${mmss(p[2])}</span><span class="d">${p[4]}</span></li>`}).join('');
  const sv=$('#trend'),W=sv.clientWidth,H=180;if(!W)return;
  const l=46,r=46,tp=14,b=24,X=t=>l+(W-l-r)*t/600,YN=n=>tp+(H-tp-b)*(1-n/10000),YT=v=>tp+(H-tp-b)*(1-v/1000);
  let o='';for(const k of [0,.5,1]){const y=tp+(H-tp-b)*(1-k);o+=`<line x1="${l}" x2="${W-r}" y1="${y}" y2="${y}" stroke="var(--rule)"/><text x="${l-6}" y="${y+4}" text-anchor="end" class="ax">${fmt(k*10000)}</text><text x="${W-r+6}" y="${y+4}" class="ax hot">${fmt(k*1000)}</text>`}
  for(let m=0;m<=10;m+=2)o+=`<text x="${X(m*60)}" y="${H-6}" text-anchor="middle" class="ax">${m}${m===10?' min':''}</text>`;
  o+=`<line x1="${l}" x2="${W-r}" y1="${YT(TLIM)}" y2="${YT(TLIM)}" stroke="var(--hot)" stroke-dasharray="5 4"/><text x="${W-r-4}" y="${YT(TLIM)-5}" text-anchor="end" class="ax hot">límite T5.4 en arranque (ej.)</text>`;
  if(S&&S.hist.length>1){o+=`<polyline points="${S.hist.map(h=>X(h[0]).toFixed(1)+','+YN(h[1]).toFixed(1)).join(' ')}" fill="none" stroke="var(--ink)" stroke-width="2"/><polyline points="${S.hist.map(h=>X(h[0]).toFixed(1)+','+YT(h[2]).toFixed(1)).join(' ')}" fill="none" stroke="var(--hot)" stroke-width="2"/>`}
  o+=`<text x="${W-r-90}" y="${YT(230)}" text-anchor="end" class="ax ink-label" font-weight="500">— NGG rpm</text><text x="${W-r-6}" y="${YT(230)}" text-anchor="end" class="ax hot" font-weight="500">— T5.4 °C</text>`;
  sv.innerHTML=o;
}
function render(){
   document.querySelectorAll('.tab').forEach(button => {
     const active = button.dataset.tab === st.tab;
     button.setAttribute('aria-selected', active);
     button.tabIndex = active ? 0 : -1;
   });
   $('#tc').setAttribute('aria-labelledby', `tab-${st.tab}`);
   $('#cap').textContent=CAPS[st.tab];draw();readout();tab();
 }
 $('.tabs').addEventListener('keydown', event => {
   const current = event.target.closest('[role="tab"]');
   if (!current || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
   const tabs = [...event.currentTarget.querySelectorAll('[role="tab"]')];
   const index = tabs.indexOf(current);
   const offset = event.key === 'ArrowRight' ? 1 : -1;
   const next = event.key === 'Home' ? tabs[0] : event.key === 'End' ? tabs.at(-1) : tabs[(index + offset + tabs.length) % tabs.length];
   event.preventDefault();
   next.focus();
   next.click();
 });
document.addEventListener('click',e=>{const t=e.target.closest('[data-tab],[data-sel],[data-p],[data-u],[data-sf],[data-act],[data-spd],[data-ev],[data-z],[data-zs]');if(!t)return;
  if(t.dataset.z){const z=ZP[t.dataset.z];if(z)zoomTo(...z);else animTo(1,0,0);return}
  if(t.dataset.zs){zoomAt(+t.dataset.zs>0?1.6:1/1.6,G.W/2,G.HH/2);return}
  if(t.dataset.ev){st.ev=t.dataset.ev;if(!trT){stopTrip();tr=null}tab();draw();readout();return}
  if(t.dataset.act==='trip'){startTrip();return}
  if(t.dataset.act==='reset'){stopTrip();tr=null;render();return}
  if(t.dataset.u!=null&&st.trip){stopTrip();tr=null}
  if(t.dataset.sf){st.sf=t.dataset.sf;tab();return}
  if(t.dataset.act==='go'){startSim();return}
  if(t.dataset.spd){st.spd=+t.dataset.spd;if(sim&&simT)sim.spd=st.spd;tab();return}
  if(t.dataset.u!=null&&st.start)stopSim();
  if(t.dataset.tab){st.tab=t.dataset.tab;try{history.replaceState(null,'','#'+TABS[st.tab])}catch(_){}render();return}
  if(t.dataset.sel||t.dataset.p){if(t.dataset.p&&st.tab!=='cmp')return;st.sel=t.dataset.sel||t.dataset.p;render();return}
  if(t.dataset.u!=null){st.u=+t.dataset.u;render()}});
$('#xcut').addEventListener('input',e=>{XC=+e.target.value;overlay();xsTitle()});
$('#thr').addEventListener('input',e=>{if(st.start)stopSim();if(st.trip){stopTrip();tr=null}st.u=e.target.value/100;draw();readout();tab()});
document.addEventListener('change',e=>{const l=e.target.dataset&&e.target.dataset.l;if(l){L[l]=e.target.checked;cv.style.visibility=L.flow?'':'hidden';draw()}});
window.addEventListener('hashchange',()=>{const k=hashTab();if(k&&k!==st.tab){st.tab=k;render()}});
const ro=new ResizeObserver(()=>draw());ro.observe(svg);
const VIS=new Set([1]);if('IntersectionObserver' in window){VIS.clear();const io=new IntersectionObserver(es=>{for(const e of es)e.isIntersecting?VIS.add(e.target):VIS.delete(e.target)});io.observe($('.fig'));io.observe($('#xs'))}
function setupSiteNavigation() {
  const header = $('.mast');
  const toggle = $('.nav-toggle');
  const resources = $('.nav-resources');

  function setMenuOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    if (!open) resources.open = false;
  }

  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'false';
    setMenuOpen(open);
    if (open) header.querySelector('.site-nav a').focus();
  });
  header.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (resources.open) {
      resources.open = false;
      resources.querySelector('summary').focus();
    } else if (toggle.getAttribute('aria-expanded') === 'true') {
      setMenuOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!header.contains(event.target)) setMenuOpen(false);
  });
}

setupThemePicker();
setupSiteNavigation();
render();requestAnimationFrame(frame);
}
