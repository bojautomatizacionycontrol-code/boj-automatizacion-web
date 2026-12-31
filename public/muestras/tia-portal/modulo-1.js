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
const IMG={"tia-bobinas": "/muestras/tia-portal/modulo-1-img/tia-bobinas.jpg", "tia-borne-bit": "/muestras/tia-portal/modulo-1-img/tia-borne-bit.jpg", "tia-borne-bit-2": "/muestras/tia-portal/modulo-1-img/tia-borne-bit-2.jpg", "tia-ciclo-scan": "/muestras/tia-portal/modulo-1-img/tia-ciclo-scan.jpg", "tia-contacto-na": "/muestras/tia-portal/modulo-1-img/tia-contacto-na.jpg", "tia-contacto-nc": "/muestras/tia-portal/modulo-1-img/tia-contacto-nc.jpg", "tia-primer-proyecto": "/muestras/tia-portal/modulo-1-img/tia-primer-proyecto.jpg", "tia-primer-proyecto-2": "/muestras/tia-portal/modulo-1-img/tia-primer-proyecto-2.jpg", "tia-primer-proyecto-3": "/muestras/tia-portal/modulo-1-img/tia-primer-proyecto-3.jpg", "tia-serie-paralelo": "/muestras/tia-portal/modulo-1-img/tia-serie-paralelo.jpg", "tia-serie-paralelo-2": "/muestras/tia-portal/modulo-1-img/tia-serie-paralelo-2.jpg"};
const CURSO={"key":"boj-m1-tia-portal","legacy":"boj-m1-tia-portal","nombre":"Programación LAD en TIA Portal","export":"BOJ · Programación LAD en TIA Portal, nivel 1","archivo":"progreso-tia-nivel1.json","pkeys":[],"ver":"V18","marcas":"SIMATIC, S7-1200, S7-PLCSIM y TIA Portal","sim":"LAD en TIA Portal (S7-1200)","cpu":"CPU 1214C DC/DC/DC · entrenador PLC"};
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

// Bloque 1 del rediseño: lecciones 1 a 6 (Fundamentos, primera parte)
// Bornera simulada de la lección «Del borne al bit»: tensiones respecto de M y lectura de la entrada
const BB={
  m1:()=>L.fAct?null:L.mem.m1,                       // adónde va el común 1M (null = suelto)
  dI:()=>{const m=L.mem,c=BB.m1();if(m.pz)return m.typ==='PNP'?24:0;return c==='L+'?24:0}, // borne DI a.0
  v:p=>{const c=BB.m1();if(p==='L+')return 24;if(p==='M')return 0;if(p==='Q0')return get('Q0.0')?24:0;if(p==='DIa0')return BB.dI();
    if(p==='1M'){if(c==='L+')return 24;if(c==='M')return 0;const d=BB.dI();return d>2?d-1.2:0}return 0},
  bit:()=>BB.m1()?(Math.abs(BB.dI()-BB.v('1M'))>=15?1:0):0, // 1 lógico desde 15 V entre la entrada y su común
  meas:()=>BB.v(L.mem.rp)-BB.v(L.mem.np),
  fmt:v=>(v<0?'−':'')+Math.abs(Math.round(v*10)/10).toFixed(1).replace('.',',')+' V'
};
const CHK=(id,items)=>`<div class="note cks"><b>Lista de chequeo: hazlo en tu PC</b>${items.map((t,i)=>`<label><input type="checkbox" data-chk="${id}${i}"${L.mem[id+i]?' checked':''}><span>${t}</span></label>`).join('')}<small class="alth">La lista no da puntos: es para que repitas el camino completo en TIA Portal hasta que te salga solo.</small></div>`;

const B1=[
{id:'ciclo-scan',shot:{v:'V20',src:IMG["tia-ciclo-scan"],sub:'S7-1200 · CPU 1214C',alt:'TIA Portal V20: Main OB1 con dos segmentos, la bomba de achique y su piloto, y la compilación sin errores',pts:['<b>Project tree</b> (árbol del proyecto), a la izquierda: dentro de la CPU, en <b>Program blocks</b> (bloques de programa), está <b>Main [OB1]</b>, el bloque que la CPU repite en cada ciclo.','<b>PLC tags → Default tag table</b> (variables PLC → tabla de variables estándar): ahí se crearon <code>Flotante_alto</code> = %I0.0, <code>Bomba_KM1</code> = %Q0.0 y <code>Piloto_H1</code> = %Q0.1 antes de programar.','Cada <b>Network</b> (segmento) tiene su título. El segmento 1 calcula la bomba y el segmento 2 la usa como contacto: el ciclo los ejecuta en ese orden, de arriba abajo.','Abajo, en <b>Info → Compile</b> (información → compilar), el resultado: <b>errors: 0; warnings: 0</b> (0 errores, 0 advertencias).']},n:'El PLC y su ciclo',title:'El PLC y su ciclo de trabajo',
key:'El PLC lee las entradas, ejecuta tu programa de arriba abajo y escribe las salidas. Repite esto sin parar, cada pocos milisegundos. Lo vas a ver con una bomba de achique: el flotante avisa que el pozo se llena y la bomba lo vacía.',
sym:{'I0.0':['Flotante_alto','Flotante de nivel alto del pozo: cierra con agua'],'Q0.0':['Bomba_KM1','Contactor de la bomba de achique'],'Q0.1':['Piloto_H1','Piloto «bomba en marcha»']},
rungs:[{t:'Bomba de achique',c:'Si el flotante detecta agua, la bomba arranca',l:[NO('I0.0')],o:[C('Q0.0')]},{t:'Piloto de bomba en marcha',c:'El piloto copia el estado de la bomba, que ya se calculó en el segmento 1',l:[NO('Q0.0')],o:[C('Q0.1')]}],
alt:{label:'Error típico: los segmentos en orden invertido',rungs:[{t:'Piloto de bomba en marcha (¡error de orden!)',c:'Lee la bomba ANTES de calcularla: usa el valor que quedó del ciclo anterior',l:[NO('Q0.0')],o:[C('Q0.1')]},{t:'Bomba de achique',c:'La bomba se calcula después del piloto',l:[NO('I0.0')],o:[C('Q0.0')]}]},
ins:[pb('I0.0','Flotante','b')],outs:[motor('Q0.0','Bomba'),lamp('Q0.1','H1 en marcha','g')],noHit:1,
init:()=>{L.mem.pulso=null;L.mem.pq=null},
onRestart:()=>{L.mem.pulso=null;L.mem.pq=null},
extra:()=>`<div class="note"><b>Tiempo de ciclo del OB1</b><select data-cyc="1" aria-label="Tiempo de ciclo">${[[0,'Normal: unos milisegundos, como una 1214C real'],[100,'100 ms'],[500,'500 ms (cámara lenta)'],[1000,'1000 ms (muy lento)']].map(([v,t])=>`<option value="${v}"${(L.cyc||0)===v?' selected':''}>${t}</option>`).join('')}</select><small class="alth">El entrenador lee el flotante una sola vez por ciclo, igual que la CPU.</small></div>`,
ms:[['Sube el agua: mantén presionado el flotante. La bomba arranca y el piloto H1 la acompaña',h=>!h.alt&&h.v('I0.0')&&h.v('Q0.0')&&h.v('Q0.1')],
['Paso a paso. Con la bomba apagada, pulsa «Pausa», fija el flotante y pulsa «1 ciclo». La bomba arranca al ejecutarse el ciclo.',h=>{if(!h.base||!h.paused){h.m.pq=null;return false}if(h.m.pq==null)h.m.pq=h.v('Q0.0');if(!h.v('Q0.0'))h.m.pq=false;return !h.m.pq&&h.v('Q0.0')&&h.v('I0.0')}],
['Cámara lenta. Suelta el flotante, selecciona 1000 ms y vuelve a RUN. Justo después de que cambie el número de ciclo, da un toque breve al flotante. Espera al siguiente ciclo y comprueba que la bomba sigue apagada.',h=>{
  const m=h.m;
  if(!h.base||h.paused||h.cyc()!==1000||h.v('I0.0')||h.v('Q0.0')){m.pulso=null;return false}
  if(h.p('I0.0')){m.pulso=cyc;return false}
  if(m.pulso==null||cyc===m.pulso)return false;
  const entreLecturas=cyc===m.pulso+1;m.pulso=null;return entreLecturas
}],
['Error típico: marca «los segmentos en orden invertido», presiona «Pausa», fija el flotante y avanza de a un ciclo. Vas a ver un ciclo con la bomba en 1 y el piloto todavía en 0',h=>h.alt&&h.paused&&h.v('Q0.0')&&!h.v('Q0.1')]],
q:[['¿En qué orden trabaja el PLC en cada ciclo?',['Escribe salidas, lee entradas, ejecuta el programa','Lee entradas, ejecuta el programa, escribe salidas','Ejecuta el programa, lee entradas, escribe salidas'],1,'Primero copia el estado de las entradas en la imagen de proceso, luego ejecuta los segmentos de arriba abajo y al final copia la imagen de salidas a los bornes.'],
['¿Qué significa %Q0.0?',['Entrada, byte 0, bit 0','Salida, byte 0, bit 0','Marca interna 0'],1,'%I son entradas (Input), %Q salidas y %M marcas. El primer número es el byte y el segundo el bit, de 0 a 7.'],
['Un flotante se mueve con las olas y cierra su contacto durante 5 ms. El ciclo de la CPU dura 20 ms. ¿Qué pasa?',['El PLC lo ve siempre','Puede que no lo vea: la CPU solo mira las entradas al comienzo de cada ciclo','La CPU pasa a STOP'],1,'Si el pulso empieza y termina entre dos lecturas, para el programa nunca existió. Un pulsador accionado por una persona dura cientos de milisegundos y siempre se ve. Para señales muy cortas existen los contadores rápidos de la CPU.'],
['El piloto lee el contacto de la bomba en un segmento que está ARRIBA del segmento de la bomba. ¿Qué pasa?',['Nada: el orden de los segmentos no importa','El piloto se actualiza un ciclo después que la bomba','TIA no deja compilar'],1,'El PLC ejecuta de arriba abajo. Si lees un bit antes de calcularlo, usas el valor del ciclo anterior. Con ciclos de pocos milisegundos no se nota a simple vista, pero en una secuencia puede causar errores difíciles de encontrar.']],
th:()=>`<h3>Qué hace un PLC</h3><p>Un PLC es una computadora industrial que repite siempre el mismo ciclo, llamado <b>ciclo de scan</b>:</p>
<div class="scan"><div>1. Leer entradas<small>copia %I a la imagen de proceso</small></div><div>2. Ejecutar programa<small>segmento 1, 2, 3… de arriba abajo</small></div><div>3. Escribir salidas<small>la imagen %Q pasa a los bornes</small></div></div>
<p>El programa en <b>LAD</b> (esquema de contactos) se lee como un circuito eléctrico: a la izquierda está la barra de alimentación y la "corriente" fluye hacia la derecha si los contactos lo permiten. En TIA Portal, con la observación activada, el flujo que pasa se ve en <span data-medida="color:var(--on);font-weight:700">verde continuo</span> y el que no pasa en <span data-medida="color:var(--off);font-weight:700">azul discontinuo</span>. Este simulador usa los mismos colores.</p>
<h3>La imagen de proceso</h3><p>Mientras ejecuta el programa, la CPU <b>no mira los bornes</b>: trabaja con la copia que sacó al comienzo del ciclo. Eso tiene dos consecuencias:</p><ul><li>todos los segmentos ven el mismo valor de una entrada durante el ciclo, aunque el pulsador cambie a mitad de camino;</li><li>un pulso que empieza y termina entre dos lecturas se pierde. Lo pruebas en la misión de cámara lenta.</li></ul>
<p>Con las salidas pasa lo mismo: una bobina escribe en la imagen %Q, y recién al final del ciclo el valor llega al borne. Por eso el <b>orden de los segmentos</b> importa: si un segmento lee un bit que se calcula más abajo, trabaja con el valor del ciclo anterior.</p>
<h3>Cuánto dura un ciclo</h3><p>En una 1214C con un programa chico, el ciclo dura alrededor de un milisegundo; con programas grandes, decenas. La CPU vigila que no supere el <b>tiempo de ciclo máximo</b> (150 ms por defecto): si se pasa, lo trata como un error de tiempo y puede pasar a STOP. Aquí puedes ponerlo en cámara lenta para ver lo que en una CPU real pasa demasiado rápido.</p>
<h3>Direcciones</h3><table><tr><th>Área</th><th>Ejemplo</th><th>Qué es</th></tr><tr><td>Entradas</td><td><code>%I0.0</code></td><td>Pulsadores, sensores, flotantes, selectores</td></tr><tr><td>Salidas</td><td><code>%Q0.0</code></td><td>Lámparas, contactores, válvulas</td></tr><tr><td>Marcas</td><td><code>%M10.0</code></td><td>Memoria interna, sin borne físico</td></tr></table>
<div class="note tab"><b>En el tablero</b>El flotante del pozo es un contacto que cierra 24 V hacia el borne de la entrada %I0.0. La salida %Q0.0 no mueve la bomba directamente: alimenta la bobina del contactor KM1, y el contactor conecta los 380 V del motor. En el frente de la CPU, cada entrada y cada salida tiene su LED: es lo primero que mira un técnico para saber si la señal llega. En un pozo real se usan dos flotantes, alto y bajo, para que la bomba no arranque y pare a cada ola: lo resolverás con la memoria en la lección del enclavamiento.</div>
<p>Ciclos ejecutados desde que arrancó la CPU: <b class="mono" data-v="${V(()=>String(cyc))}"></b></p>`,
tia:'Crea un proyecto, añade tu CPU en «Agregar dispositivo» y abre <b>Bloques de programa → Main [OB1]</b>. El OB1 es el bloque que la CPU ejecuta en cada ciclo. Define tus nombres en <b>Variables PLC → Tabla de variables estándar</b> antes de programar.',
err:'Escribir los segmentos sin pensar en el orden. Si un segmento usa un bit que se calcula más abajo, trabaja con el valor del ciclo anterior. Pruébalo: marca la casilla del error típico, arriba del programa.'},

{id:'primer-proyecto',shot:{src:[IMG["tia-primer-proyecto"],IMG["tia-primer-proyecto-2"],IMG["tia-primer-proyecto-3"]],views:['Seguridad de la CPU','Compilar','Tabla de observación'],sub:'del proyecto vacío a la tabla de observación',alt:'TIA Portal: protección y seguridad de la CPU, resultado de la compilación y tabla de observación',pts:['Primera vista: la CPU recién agregada, en <b>Propiedades → Protección &amp; Seguridad</b>. Para practicar se desmarca la protección de datos confidenciales y se deja <b>Acceso completo (sin protección)</b>. Si no, TIA V18 da errores de contraseña al compilar.','Segunda vista: <b>Información → Compilar</b> después de Ctrl+B. «errores: 0» significa que el proyecto se puede cargar. La advertencia amarilla solo avisa que la CPU no tiene protección.','Si hay errores, haz doble clic en la fila: TIA te lleva al lugar exacto del problema.','Tercera vista: <b>Tablas de observación y forzado permanente → Agregar nueva tabla de observación</b>. Escribe el nombre o la dirección de cada variable (por ejemplo <code>%I0.0</code>) y TIA completa el resto.','Con la CPU online (o PLCSIM), el botón de las gafas de la tabla muestra el valor real de cada variable en la columna «Valor de observación».']},n:'Tu primer proyecto y PLCSIM',title:'De cero a PLCSIM: crear, compilar, cargar y observar',
key:'Antes de seguir, aprende el camino completo en TIA Portal: crear el proyecto, agregar la CPU, escribir las variables, compilar, cargar en el PLC simulado y observar. Y aprende qué pasa con las salidas cuando la CPU pasa a STOP.',
sym:{'I0.0':['Pulsador_S1','Pulsador de prueba'],'I0.1':['Selector_S2','Selector de prueba'],'Q0.0':['Lampara_verde','Piloto verde'],'Q0.1':['Lampara_roja','Piloto rojo']},
rungs:[{t:'Prueba 1: pulsador',c:'El primer programa que conviene cargar: comprueba entrada, programa y salida',l:[NO('I0.0')],o:[C('Q0.0')]},{t:'Prueba 2: selector',l:[NO('I0.1')],o:[C('Q0.1')]}],
alt:{label:'Error típico: la lámpara roja con la dirección equivocada',sym:{'I0.0':['Pulsador_S1','Pulsador de prueba'],'I0.1':['Selector_S2','Selector de prueba'],'Q0.0':['Lampara_verde','Piloto verde'],'Q0.2':['Lampara_roja','Piloto rojo: en la tabla quedó %Q0.2, pero está cableado en el borne Q0.1']},
  rungs:[{t:'Prueba 1: pulsador',l:[NO('I0.0')],o:[C('Q0.0')]},{t:'Prueba 2: selector (¡dirección equivocada!)',c:'En la tabla de variables, "Lampara_roja" quedó en %Q0.2. El programa está bien escrito, pero la salida no es la que está cableada',l:[NO('I0.1')],o:[C('Q0.2')]}]},
ins:[pb('I0.0','S1','g'),sw('I0.1','S2')],outs:[lamp('Q0.0','Verde','g'),lamp('Q0.1','Roja','r')],stopBtn:1,
beforeStop:()=>{if(!CPUSTOP)L.mem.ambas=!!(get('Q0.0')&&get('Q0.1'))},
beforeRestart:()=>{
  const m=L.mem;
  m.retornoRoja=!!(CPUSTOP&&m.ambas&&!btn('I0.0').on&&btn('I0.1').on);
  m.ambas=false
},
ms:[['Enciende la lámpara verde y mira en la tabla de observación cómo %I0.0 y %Q0.0 pasan a TRUE',h=>!h.alt&&h.v('Q0.0')],['Usa «Fijar» en S1: es lo que en TIA harías desde una tabla SIM de PLCSIM',h=>!h.alt&&h.b('I0.0').lock&&h.v('Q0.0')],
['Con las dos lámparas encendidas, pulsa «STOP» y comprueba que ambas se apagan.',h=>h.base&&h.m.ambas&&h.stop()&&!h.v('Q0.0')&&!h.v('Q0.1')],
['Con la CPU en STOP, suelta S1 con «Soltar» y deja S2 activado. Pulsa «Reiniciar CPU». Solo vuelve a encenderse la lámpara roja. Si necesitas repetir la prueba, parte de las dos lámparas encendidas.',h=>{
  if(!h.base||!h.m.retornoRoja||h.stop()||!cyc)return false;
  h.m.retornoRoja=false;
  return h.v('Q0.1')&&!h.v('Q0.0')&&!h.p('I0.0')&&h.v('I0.1')
}],
['Error típico: marca la casilla y gira S2. En la CPU se enciende el LED de la salida 2 (DQ a.2), pero la lámpara roja, cableada en la salida 1, no',h=>h.alt&&h.v('Q0.2')&&!h.v('Q0.1')]],
q:[['¿Qué tienes que hacer antes de cargar el programa en el PLC?',['Nada, se carga directo','Compilar y corregir los errores que aparezcan en la ventana Información','Activar la observación'],1,'Al cargar, TIA compila solo; si hay errores, no carga. Conviene compilar antes (Ctrl+B) y leer la ventana Información → Compilar.'],
['Con PLCSIM conectado, ¿qué botón muestra el programa con la corriente en verde?',['«Activar/desactivar observación» (las gafas)','«Compilar»','«Agregar dispositivo»'],0,'Primero «Establecer conexión online» y luego las gafas en el editor del bloque. Es lo mismo que ves en este simulador.'],
['La versión de firmware de la CPU que eliges al agregar el dispositivo…',['Da igual','Debe coincidir con la de la CPU real (o ser compatible con PLCSIM)','Solo importa en S7-300'],1,'Si la CPU física tiene otro firmware, TIA no deja cargar. En PLCSIM, las CPU S7-1200 se simulan desde la versión 4.0.'],
['La CPU pasa a STOP con un motor en marcha. Con la configuración de fábrica, ¿qué hacen las salidas digitales?',['Quedan como estaban','Pasan a 0: el motor se para','Se encienden todas'],1,'En la S7-1200, por defecto, las salidas digitales toman el valor de sustitución 0 en STOP. En las propiedades de la CPU se puede cambiar (mantener el último valor o elegir otro), pero en una máquina siempre se piensa qué pasa con todo apagado.']],
th:()=>`<h3>El camino completo, paso a paso</h3><ol>
<li><b>Crear el proyecto.</b> En la vista del portal: <b>Crear proyecto</b>, escribe el nombre y la ruta, y presiona <b>Crear</b>.</li>
<li><b>Agregar la CPU.</b> <b>Dispositivos y redes → Agregar dispositivo → Controladores → SIMATIC S7-1200 → CPU</b>. Elige el modelo (en este curso, <b>CPU 1214C DC/DC/DC</b>), la referencia y la versión de firmware, y presiona <b>Agregar</b>.</li>
<li><b>Variables.</b> En el árbol: <b>Variables PLC → Tabla de variables estándar</b>. Una fila por señal: nombre, tipo <code>Bool</code> y dirección (<code>%I0.0</code>, <code>%Q0.0</code>…).</li>
<li><b>Programar.</b> Abre <b>Bloques de programa → Main [OB1]</b> y arma los segmentos con la barra de favoritos.</li>
<li><b>Compilar.</b> Selecciona el PLC en el árbol y presiona <b>Compilar</b> (Ctrl+B). Revisa la pestaña <b>Información → Compilar</b>: tiene que decir 0 errores.<br><small>Si al compilar aparecen errores de <b>contraseña</b> o de <b>certificado</b>, no son del programa: vienen de la seguridad de la CPU. Para practicar, abre la CPU → <b>Propiedades → Protección &amp; Seguridad</b>, desmarca «Proteger datos de configuración confidenciales del PLC» y elige <b>Acceso completo (sin protección)</b>. En una máquina real, pon contraseñas.</small></li>
<li><b>Simular.</b> Con el PLC seleccionado, presiona <b>Iniciar simulación</b> en la barra de herramientas. Se abre S7-PLCSIM y el diálogo <b>Carga avanzada</b>: interfaz <b>PN/IE</b> y <b>PLCSIM</b>, <b>Iniciar búsqueda</b>, selecciona la CPU y presiona <b>Cargar</b>. Al terminar, marca <b>Arrancar todos</b> y <b>Finalizar</b>.</li>
<li><b>Observar.</b> <b>Establecer conexión online</b> y, en el editor del bloque, <b>Activar/desactivar observación</b> (las gafas). La corriente se ve en verde, igual que aquí.</li>
<li><b>Tabla de observación.</b> <b>Tablas de observación y forzado permanente → Agregar tabla de observación</b>. Escribe las variables y presiona <b>Observar todo</b>.</li>
<li><b>Accionar entradas en PLCSIM.</b> En S7-PLCSIM pasa a la vista de proyecto, crea una <b>tabla SIM</b>, agrega <code>%I0.0</code> y marca su casilla para ponerla en 1. Las marcas y las salidas también se pueden cambiar desde la tabla de observación con <b>Forzar → Forzar a 1</b>.</li></ol>
${CHK('c',['Creé el proyecto y agregué la CPU 1214C DC/DC/DC','Escribí las cuatro variables en la tabla estándar','Armé los dos segmentos en Main [OB1]','Compilé con 0 errores','Inicié PLCSIM y cargué el programa','Activé la observación (las gafas) y vi la corriente','Armé una tabla de observación con las cuatro variables','Accioné %I0.0 desde una tabla SIM y vi encenderse %Q0.0','Pasé la CPU de PLCSIM a STOP y vi las salidas en 0'])}
<h3>RUN, STOP y lo que hacen las salidas</h3><p>En <b>RUN</b> la CPU repite el ciclo. En <b>STOP</b> deja de ejecutar el programa: no lee lo que cambias en las entradas ni actualiza nada, y las salidas digitales pasan a 0 (es la configuración de fábrica). Al volver a RUN, la CPU arranca de cero: lo que no es remanente vuelve a su valor inicial y el programa calcula todo otra vez. Por eso, en la misión, la lámpara del selector vuelve sola y la del pulsador no.</p><p>Cuando una lámpara no enciende, sigue siempre el mismo orden: ¿la CPU está en RUN? ¿La entrada cambia en la tabla de observación? ¿El segmento conduce? ¿El bit de salida está en 1? ¿Se enciende el LED de esa salida en la CPU? Si todo eso da bien y la lámpara no enciende, el problema está afuera: cable, borne o la propia lámpara.</p>
<div class="note tab"><b>En el tablero</b>Antes de cargar un programa en una máquina real, comprueba que nadie esté trabajando en ella y que pueda arrancar sin peligro: al pasar a RUN, las salidas responden enseguida. TIA pide pasar la CPU a STOP cuando la carga lo necesita (por ejemplo, después de cambiar la configuración del hardware) y te avisa antes de hacerlo. En el frente de la CPU, el LED RUN/STOP es verde en RUN y amarillo en STOP.</div>
<div class="note"><b>Sobre PLCSIM</b>S7-PLCSIM es un programa aparte de TIA Portal (se instala desde el mismo paquete de STEP 7). Sin PLCSIM ni CPU real puedes programar y compilar, pero no observar el programa en marcha: para eso está este simulador.</div>`,
tia:'Guarda a menudo (Ctrl+S) y compila antes de cargar. Si algo no funciona en PLCSIM, mira primero la tabla de observación: te dice si el problema está en la entrada, en el programa o en la salida.',
err:'Escribir mal una dirección en la tabla de variables, por ejemplo %Q0.2 en lugar de %Q0.1. TIA compila sin quejarse, pero el programa enciende una salida que no tiene nada cableado. Compara siempre la tabla de variables con el plano eléctrico. Y otro clásico: cargar solo el software después de cambiar la configuración de la CPU; cuando cambias el hardware, carga el dispositivo completo.'},

{id:'borne-bit',shot:{v:'V20',src:[IMG["tia-borne-bit"],IMG["tia-borne-bit-2"]],views:['Direcciones de E/S','Filtro de entrada'],sub:'el borne DI a.0 es %I0.0',alt:'TIA Portal V20: vista de dispositivos de la CPU 1214C con las direcciones de las entradas y salidas integradas y el filtro de la entrada 0',pts:['<b>Device view</b> (vista de dispositivos): en el <b>Device overview</b> (vista general) la fila <b>DI 14/DQ 10_1</b> son las entradas y salidas integradas de la 1214C. La columna <b>I address</b> (dirección de entrada) dice 0…1 y <b>Q address</b> (dirección de salida) también 0…1.','Primera vista, <b>Properties → I/O addresses</b> (propiedades → direcciones de E/S): <b>Start address</b> 0 y <b>End address</b> 1 (dirección inicial y final). Por eso el borne DI a.0 se lee como %I0.0 y el borne DQ a.0 se escribe como %Q0.0.','Segunda vista, <b>Digital inputs → Channel0</b> (entradas digitales → canal 0): <b>Channel address</b> (dirección del canal) %I0.0. TIA la calcula sola, no se escribe.','<b>Input filters</b> (filtro de entrada) de 6.4 millisec: la entrada tiene que mantenerse estable 6,4 ms para que la CPU la tome. Filtra rebotes y ruido; no hace falta cambiarlo.']},n:'Del borne al bit',title:'Del borne al bit: cableado de entradas y salidas',
key:'Antes de que un bit llegue al programa, hay un cable, un borne y un común. Aquí cableas un sensor de presencia a la 1214C, mides con un multímetro y descubres por qué un sensor puede tener la luz encendida y la entrada, en 0.',
sym:{'I0.0':['Sensor_B1','Sensor inductivo de presencia de pieza (3 hilos)'],'Q0.0':['Rele_K1','Relé de interfaz K1 (bobina de 24 V CC)']},
rungs:[{t:'Pieza detectada',c:'Si el sensor B1 ve una pieza, se activa el relé de interfaz K1',l:[NO('I0.0')],o:[C('Q0.0')]}],
ins:[{t:'I0.0',n:'B1 (lo que lee la CPU)',k:'sens'}],outs:[lamp('Q0.0','K1 relé','a')],
init:()=>{const m=L.mem;if(!m.typ){m.typ='PNP';m.m1='M';m.pz=0;m.rp='DIa0';m.np='M'}},
proc:()=>{tg['I0.0']=BB.bit()},
click:t=>{if(!t.dataset.bb)return false;const[k,v]=t.dataset.bb.split('|');if(k==='pz')L.mem.pz=L.mem.pz?0:1;else L.mem[k]=v;return true},
extra:()=>{const bt=(k,v,t)=>`<button type="button" data-bb="${k}|${v}"${L.fAct?' disabled':''} data-k="${K(()=>L.mem[k]===v)}" data-c="cur">${t}</button>`,P=[['DIa0','borne DI a.0'],['1M','común 1M'],['L+','L+ (24 V)'],['M','M (0 V)'],['Q0','borne DQ a.0']];
  const sl=(k,ops)=>`<select data-mm="${k}" aria-label="Punta ${k==='rp'?'roja':'negra'}">${P.filter(p=>ops.includes(p[0])).map(([v,t])=>`<option value="${v}"${L.mem[k]===v?' selected':''}>${t}</option>`).join('')}</select>`;
  return`<div class="brn"><h4>Tablero de prueba · CPU 1214C DC/DC/DC</h4>
<div class="row"><span>Pieza</span><button type="button" data-bb="pz|1" data-k="${K(()=>!!L.mem.pz)}" data-c="cur" data-v="${V(()=>L.mem.pz?'Quitar la pieza':'Poner una pieza frente a B1')}"></button><span><i class="led" data-k="${K(()=>!!L.mem.pz)}"></i>LED del sensor</span></div>
${L.fAct?'<p>Prueba de diagnóstico con sensor PNP. El cableado queda fijo para comparar las tensiones. Podrás modificarlo después de la reparación.</p>':''}
<div class="row"><span>Sensor B1</span>${bt('typ','PNP','PNP: la señal entrega +24 V')}${bt('typ','NPN','NPN: la señal entrega 0 V')}</div>
<div class="row"><span>${L.fAct?'Conexión prevista de 1M':'Común 1M a'}</span>${bt('m1','M','M (0 V)')}${bt('m1','L+','L+ (24 V)')}</div>
<div class="mm"><b>Multímetro</b><span>roja</span>${sl('rp',['DIa0','1M','L+','Q0'])}<span>negra</span>${sl('np',['M','1M'])}<output data-v="${V(()=>BB.fmt(BB.meas()))}"></output></div></div>`},
falla:{n:'El sensor de la cinta dejó de responder. Al provocar la falla, el simulador prepara un circuito PNP para que compares la tensión de señal respecto de M y de 1M.',
  on:()=>Object.assign(L.mem,{typ:'PNP',m1:'M',pz:0,rp:'DIa0',np:'M',midioM:false,midio1M:false}),
  ver:h=>{
    const m=h.m;
    if(!m.pz||m.rp!=='DIa0'||m.typ!=='PNP'||h.v('I0.0'))return false;
    if(m.np==='M'&&BB.meas()===24)m.midioM=true;
    if(m.np==='1M'&&Math.abs(BB.meas())<2)m.midio1M=true;
    return m.midioM&&m.midio1M
  },
  sint:'Con una pieza delante, el LED del sensor B1 enciende, pero el LED DI a.0 de la CPU no, y %I0.0 sigue en FALSE. Las demás entradas del grupo tampoco responden.',
  antes:'Coloca una pieza y mantenla frente a B1. Deja la punta roja en DI a.0 y mide con la negra primero en M y luego en 1M.',
  op:['El sensor B1 está roto','El programa está mal escrito','Se soltó el cable del común 1M: el borne tiene 24 V contra M, pero casi nada contra su común','Se quemó la salida DQ a.0'],ok:2,
  ex:'Correcto. El sensor funciona: hay 24 V entre DI a.0 y M. Pero entre DI a.0 y 1M casi no hay tensión: la corriente de la entrada no tiene por dónde volver, porque el común está suelto. Sin común no responde ninguna entrada del grupo. En el tablero se ajusta el borne y se mide de nuevo.',
  pista:'Compara dos medidas: DI a.0 contra M y DI a.0 contra 1M. Una entrada lee 1 cuando hay tensión entre el borne y su común, no contra M.',rep:'Ajustar el borne del común 1M'},
ms:[['Con el sensor PNP y el común 1M a M, pon una pieza frente a B1: %I0.0 pasa a 1 y se activa el relé K1',h=>!h.f&&h.m.typ==='PNP'&&h.m.m1==='M'&&h.v('Q0.0')],
['Con el sensor PNP, el común 1M conectado a M y la pieza presente, mide entre DI a.0 (roja) y 1M (negra). Debes leer +24 V.',h=>h.base&&h.m.typ==='PNP'&&h.m.m1==='M'&&h.m.pz&&h.m.rp==='DIa0'&&h.m.np==='1M'&&h.v('I0.0')],
['Mide entre DQ a.0 y M con la pieza presente. Retira la pieza sin mover las puntas y observa cómo la tensión pasa de 24 V a 0 V al desactivarse K1.',h=>{if(!h.base||h.m.rp!=='Q0'||h.m.np!=='M'){h.m.q1=false;return false}if(h.m.pz&&h.v('Q0.0'))h.m.q1=true;return h.m.q1&&!h.m.pz&&!h.v('Q0.0')}],
['Error típico: cambia a un sensor NPN sin tocar el común. Pon la pieza: el LED del sensor enciende, pero %I0.0 sigue en 0',h=>!h.f&&h.m.typ==='NPN'&&h.m.m1==='M'&&h.m.pz&&!h.v('I0.0')],
['Pasa el común 1M a L+: ahora el sensor NPN funciona. Pon y quita la pieza y comprueba que %I0.0 la sigue',h=>{if(!h.f&&h.m.typ==='NPN'&&h.m.m1==='L+'){if(h.m.pz&&h.v('I0.0'))h.m.n1=1;if(h.m.n1&&!h.m.pz&&!h.v('I0.0'))return true}return false}],
['<b>Falla de prueba:</b> provócala, mide y encuentra la causa',h=>h.m.fOk]],
q:[['En la 1214C, ¿qué decide si las entradas trabajan con sensores PNP o NPN?',['Una opción en TIA Portal','Adónde se conecta el común 1M: a M (0 V) para PNP, a L+ (24 V) para NPN','El modelo de sensor; la CPU acepta los dos sin cambiar nada'],1,'Las entradas de la S7-1200 sirven para los dos tipos: lo decide el cableado del común. Lo que no se puede es mezclar PNP y NPN en el mismo grupo con un solo común.'],
['¿Con qué tensión una entrada de 24 V CC lee 1?',['Con cualquier tensión mayor que 0 V','Desde unos 15 V entre el borne y su común; por debajo de 5 V lee 0','Solo con 24 V exactos'],1,'Entre 5 y 15 V la señal está en zona indefinida. Por eso un borne flojo o una caída de tensión grande pueden dar una entrada que va y viene.'],
['La CPU es DC/DC/DC. ¿Puedes conectar la bobina de un contactor de 220 V CA directamente en %Q0.0?',['Sí','No: es una salida a transistor de 24 V CC. Se usa un relé de interfaz','Sí, si la bobina es chica'],1,'La salida a transistor solo maneja 24 V CC (hasta 0,5 A). La salida activa la bobina de 24 V del relé de interfaz, y el contacto del relé maneja los 220 V del contactor.'],
['Ves el LED del sensor encendido y el LED de la entrada en la CPU apagado. ¿Qué revisas?',['El programa','El cableado entre el sensor y la CPU: tipo de sensor, borne y común','La tabla de observación'],1,'Si la entrada de la CPU no se enciende, el programa no tiene nada que ver: el bit ya llega en 0. El problema está en el camino entre el sensor y el borne.']],
th:()=>`<h3>La 1214C DC/DC/DC</h3><p>El nombre dice cómo se alimenta cada parte: <b>DC</b> la CPU (24 V CC), <b>DC</b> las entradas (24 V CC) y <b>DC</b> las salidas (a transistor, 24 V CC). Tiene 14 entradas digitales (%I0.0 a %I0.7 y %I1.0 a %I1.5), 10 salidas digitales (%Q0.0 a %Q0.7, %Q1.0 y %Q1.1) y dos entradas analógicas, que verás en el nivel 2. También trae una fuente de 24 V para alimentar sensores (bornes L+ y M), de unos 400 mA.</p>
<h3>Las entradas y el común 1M</h3><p>Una entrada lee <b>1</b> cuando circula corriente entre su borne y el común <b>1M</b>: hace falta una diferencia de unos 15 V o más. Con menos de 5 V lee 0. El común decide qué sensores sirven:</p>
<table><tr><th>Común 1M a</th><th>La entrada se activa con</th><th>Sensores que sirven</th></tr><tr><td>M (0 V)</td><td>+24 V en el borne</td><td>PNP, contactos secos a L+</td></tr><tr><td>L+ (24 V)</td><td>0 V en el borne</td><td>NPN, contactos secos a M</td></tr></table>
<p>Un sensor de 3 hilos tiene <b>marrón</b> (+24 V), <b>azul</b> (0 V) y <b>negro</b> (señal). En un <b>PNP</b> el negro entrega +24 V cuando detecta; en un <b>NPN</b> lo conecta a 0 V. El LED del sensor solo dice que el sensor detecta, no que la CPU reciba la señal.</p>
<h3>Las salidas: transistor o relé</h3><table><tr><th></th><th>Transistor (DC/DC/DC)</th><th>Relé (DC/DC/RLY)</th></tr><tr><td>Tensión</td><td>24 V CC</td><td>CA o CC, contacto seco</td></tr><tr><td>Corriente</td><td>hasta 0,5 A</td><td>hasta 2 A</td></tr><tr><td>Velocidad</td><td>muy rápida, sin desgaste</td><td>lenta, el contacto se gasta</td></tr></table>
<p>Para manejar algo que pide más corriente, o que trabaja en CA (como la bobina de un contactor de 220 V), se pone un <b>relé de interfaz</b>: la salida activa su bobina de 24 V y su contacto maneja la carga. Además separa la CPU del circuito de potencia: si algo se quema, se quema el relé, que es barato y enchufable.</p>
<h3>Medir sin equivocarse</h3><p>Para saber si una entrada recibe señal, mide <b>entre el borne y su común</b>, no solo contra M. Si mides 24 V contra M y casi nada contra 1M, el común está suelto. Si mides 0 V en el borne con el sensor detectando, el problema está en el sensor o en su cable.</p>
<div class="note tab"><b>En el tablero</b>Las señales llegan a una bornera numerada (por ejemplo X1) y de ahí a la CPU, para no tocar los bornes del PLC cada vez que se cambia un sensor. Los 24 V de mando tienen su propio fusible o protección. Cuando no anda una entrada, se busca en este orden: LED del sensor, tensión en la bornera, tensión en el borne de la CPU contra el común, LED de la entrada y, recién al final, el programa.</div>`,
tia:'En TIA Portal no se elige PNP o NPN: lo decide el cableado del común 1M. Lo que sí configuras en las propiedades de la CPU → <b>DI 14/DQ 10 → Entradas digitales</b> es el <b>retardo de entrada</b> (6,4 ms por defecto): un filtro que ignora pulsos más cortos, como los rebotes de un contacto.',
err:'Pedir o cablear un sensor NPN para una entrada con el común 1M a M (o un PNP con el común a L+). El LED del sensor enciende, pero la entrada nunca da 1. Antes de comprar sensores, mira cómo está cableado el común.'},

{id:'contacto-na',shot:{v:'V20',src:IMG["tia-contacto-na"],sub:'2 segmentos',alt:'TIA Portal V20: Main OB1 con dos segmentos de contacto NA y bobina: prueba de lámparas y bomba con selector',pts:['Cada <b>Network</b> (segmento) tiene <b>title</b> (título) y <b>comment</b> (comentario), que TIA muestra sobre el esquema. Úsalos siempre: son la documentación del programa.','Sobre el contacto está la dirección <code>%I0.0</code> y debajo el nombre <code>"Prueba_lamp"</code>, que sale de la tabla de variables.','El contacto NA (<b>Normally open contact</b>) es el primer icono de la barra de favoritos; se arrastra sobre la línea del segmento. A la derecha va la bobina (<b>Assignment</b>, asignación).','Una idea por segmento: el pulsador de prueba en el 1 y el selector de la bomba en el 2.']},n:'Contacto NA',title:'Contacto normalmente abierto (NA)',
key:'El contacto NA hace una pregunta: ¿este bit vale 1? Si la respuesta es sí, deja pasar la corriente. Lo usas para arrancar la bomba de un tanque con un selector y para probar las lámparas del tablero.',
sym:{'I0.0':['Prueba_lamp','Pulsador de prueba de lámparas'],'I0.1':['Selector_bomba','Selector de 2 posiciones: bomba manual'],'Q0.0':['Piloto_H1','Piloto del tablero'],'Q0.1':['Bomba_KM1','Contactor de la bomba']},
rungs:[{t:'Prueba de lámparas',c:'El piloto enciende solo mientras mantienes presionado el pulsador',l:[NO('I0.0')],o:[C('Q0.0')]},{t:'Bomba con selector',c:'El selector se queda en su posición: no hace falta sujetarlo',l:[NO('I0.1')],o:[C('Q0.1')]}],
alt:{label:'Error típico: %Q0.1 escrito en lugar de %I0.1',rungs:[{t:'Prueba de lámparas',l:[NO('I0.0')],o:[C('Q0.0')]},{t:'Bomba con selector (¡operando equivocado!)',c:'El contacto pregunta por la salida %Q0.1 (la propia bomba), no por el selector: la bomba nunca arranca',l:[NO('Q0.1')],o:[C('Q0.1')]}]},
ins:[pb('I0.0','Prueba lámp.','w'),sw('I0.1','Selector bomba')],outs:[lamp('Q0.0','H1','g'),motor('Q0.1','Bomba')],
falla:{n:'El encargado avisa: «el piloto H1 quedó encendido y nadie toca nada». Provoca la falla y encuentra la causa.',
  sint:'El piloto H1 está encendido todo el tiempo, aunque nadie presiona la prueba de lámparas.',
  antes:'Mira unos segundos el piloto y la tabla de observación sin tocar nada.',
  op:['El contacto del programa es NC en lugar de NA','La lámpara H1 está en cortocircuito','El pulsador de prueba quedó pegado: %I0.0 vale TRUE sin que nadie lo toque','La CPU está en STOP'],ok:2,
  ex:'Correcto. En la tabla de observación %I0.0 vale TRUE con el pulsador en reposo, así que el programa hace lo que debe: copia la entrada. Si el bit de la entrada ya llega en 1, la falla está en el campo: el contacto del pulsador quedó pegado (o hay un cable que lo puentea). Se cambia el bloque de contacto del pulsador.',
  pista:'Mira la tabla de observación: ¿qué valor tiene %I0.0 sin tocar nada? El contacto del programa es NA.',rep:'Cambiar el contacto del pulsador',
  pre:()=>{tg['I0.0']=1},ver:h=>h.d('I0.0')>=1500&&!h.p('I0.0')},
ms:[['Arranca la bomba con el selector',h=>h.base&&h.v('I0.1')&&h.v('Q0.1')],['Con la bomba en marcha, mantén presionado el pulsador de prueba de lámparas.',h=>h.base&&h.p('I0.0')&&h.v('Q0.0')&&h.v('Q0.1')],['Deja la bomba en marcha durante 4 segundos sin presionar el pulsador de prueba.',h=>{
  if(!h.base||!h.v('I0.1')||!h.v('Q0.1')||h.p('I0.0')||h.v('I0.0')){h.m.sinPulsar=null;return false}
  if(h.m.sinPulsar==null||h.now<h.m.sinPulsar)h.m.sinPulsar=h.now;
  return h.d('Q0.1')>=4000&&h.now-h.m.sinPulsar>=4000
}],
['Error típico: marca la casilla y gira el selector. La bomba no arranca: el contacto pregunta por %Q0.1, la salida, en vez de por %I0.1',h=>h.alt&&h.d('I0.1')>=1000&&!h.v('Q0.1')],
['<b>Falla de prueba:</b> provócala y encuentra la causa con la tabla de observación',h=>h.m.fOk]],
q:[['Un contacto NA con el operando %I0.0 deja pasar la corriente cuando…',['%I0.0 vale 0','%I0.0 vale 1','Siempre'],1,'El NA "copia" el bit: cerrado con 1, abierto con 0.'],
['Para el PLC, ¿qué diferencia hay entre un pulsador y un selector?',['Ninguna en la entrada: ambos dan 1 mientras están activos; el selector mantiene su posición solo','El selector solo sirve para contactos NC','El pulsador no puede ir a una entrada'],0,'La diferencia es mecánica. El PLC solo ve un 1 o un 0 en el borne.'],
['En la tabla de observación ves %I0.0 = TRUE y nadie toca el pulsador. ¿Por dónde empiezas?',['Por el programa','Por el pulsador y su cableado: el problema está antes de la CPU','Por la CPU'],1,'Si el bit de entrada ya vale 1, el programa no tiene la culpa: la señal llega así desde el campo. Mira el LED de la entrada en la CPU y mide en el borne.'],
['¿Qué pregunta hace un contacto NA con el operando %Q0.1?',['Si la entrada 1 está activa','Si la salida %Q0.1 vale 1','Nada: TIA no lo permite'],1,'Un contacto puede leer cualquier bit: entradas, salidas o marcas. Si escribes %Q donde querías %I, el programa compila, pero pregunta por otra cosa.']],
th:()=>`<h3>El contacto NA <code>-| |-</code></h3><p>En TIA Portal se llama <b>Contacto normalmente abierto</b>. Sobre él escribes el operando, por ejemplo <code>%I0.0</code>, y TIA muestra el nombre de la tabla de variables entre comillas: <code>"Prueba_lamp"</code>.</p><ul><li>Bit = 1 → el contacto se cierra → pasa corriente.</li><li>Bit = 0 → el contacto está abierto → no pasa.</li></ul><p>Fíjate en el editor: cuando el contacto está cerrado, su interior se sombrea en verde. Puedes accionar los pulsadores desde el entrenador o haciendo clic sobre el contacto en el programa.</p><p>La bobina <code>-( )-</code> del final escribe el resultado en la salida. La verás a fondo en la lección de bobinas.</p>
<h3>Bits, bytes y direcciones</h3><p>Cada dirección tiene un byte y un bit: <code>%I0.0</code> es el bit 0 del byte 0 de entradas. Un byte tiene 8 bits, del 0 al 7, así que después de <code>%I0.7</code> viene <code>%I1.0</code>. No existe <code>%I0.8</code>: si lo escribes, TIA lo marca en rojo.</p><p>La letra es lo más importante: <b>I</b> es una entrada que viene del campo, <b>Q</b> es una salida que maneja tu programa. Un contacto puede leer las dos, y por eso un error de una letra compila sin aviso.</p>
<div class="note tab"><b>En el tablero</b>La <b>prueba de lámparas</b> es un pulsador que enciende todos los pilotos a la vez, para ver si alguno está quemado antes de arrancar. El selector de una bomba suele ser de maneta o de llave, con posiciones fijas. El color de cada piloto tiene un significado, que fija la norma IEC 60204-1: por ejemplo, el rojo indica emergencia y el amarillo, una condición anormal. Cada planta lo aplica a su manera, así que mira el plano antes de suponer.</div>`,
tia:'Arrastra el contacto desde la barra de <b>Favoritos</b> o desde <b>Instrucciones → Operaciones lógicas con bits</b>. Escribe la dirección o el nombre sobre él.',
err:'Confundir %I0.1 con %Q0.1 al escribir el operando. TIA compila igual, pero el contacto pregunta por la salida en vez de por el selector. Pruébalo con la casilla del error típico, arriba del programa.'},

{id:'contacto-nc',shot:{src:IMG["tia-contacto-nc"],sub:'NA y NC en el editor',alt:'TIA Portal: segmento con contacto NC y segmento de paro cableado NC',pts:['El contacto NC se dibuja con una barra diagonal. Es el segundo icono de la barra de favoritos.','Segmento 2: el paro es NC <b>físico</b>, pero en el programa va un contacto <b>NA</b>. En reposo %I0.1 = 1 y "Habilitado" queda activo.','Si el cable del paro se corta, %I0.1 pasa a 0 y la salida se apaga sola. Por eso los paros se cablean NC.']},n:'Contacto NC y paro seguro',title:'Contacto normalmente cerrado (NC) y el paro seguro',
key:'El contacto NC pregunta: ¿este bit vale 0? Ojo: el contacto del programa no es el contacto físico del pulsador. Aquí aprendes por qué los paros se cablean NC y cómo se ve un cable cortado.',
sym:{'I0.0':['Pulsador_S1','Pulsador NA físico'],'I0.1':['Paro_S0','Pulsador de paro, NC físico'],'Q0.0':['Lampara_H1','Piloto amarillo'],'Q0.1':['Habilitado','Piloto sistema habilitado']},
rungs:[{t:'Lámpara encendida en reposo',c:'El contacto NC conduce mientras S1 NO está presionado',l:[NC('I0.0')],o:[C('Q0.0')]},{t:'Paro cableado NC',c:'S0 es NC físico: en reposo %I0.1 = 1, por eso en el programa va un contacto NA',l:[NO('I0.1')],o:[C('Q0.1')]}],
alt:{label:'Error típico: contacto NC en el programa para un paro NC',rungs:[{t:'Lámpara encendida en reposo',c:'El contacto NC conduce mientras S1 NO está presionado',l:[NC('I0.0')],o:[C('Q0.0')]},{t:'Paro cableado NC con contacto NC (¡error!)',c:'En reposo %I0.1 = 1 y el NC no conduce: solo se habilita mientras mantienes presionado el paro',l:[NC('I0.1')],o:[C('Q0.1')]}]},
ins:[pb('I0.0','S1','k'),pb('I0.1','S0','r',{wire:'NC',flip:1,cut:1})],outs:[lamp('Q0.0','H1','a'),lamp('Q0.1','Habilitado','g')],
falla:{n:'Al llegar a la mañana, la máquina no se habilita. Nadie tocó el paro. Provoca la falla y encuentra la causa.',
  sint:'El piloto «Habilitado» está apagado y el paro S0 está en reposo, sin presionar.',
  antes:'Mira la entrada del paro en la tabla de observación, sin tocar nada.',
  op:['Alguien dejó presionado el paro','El programa usa un contacto NC para el paro','El circuito del paro está abierto (cable cortado o borne flojo): %I0.1 vale 0 con el paro en reposo','La lámpara «Habilitado» está quemada'],ok:2,
  ex:'Correcto. Un paro NC en reposo debe dar 1. Si da 0 sin que nadie lo toque, el circuito está abierto en algún punto: cable cortado, borne flojo o contacto dañado. La máquina no se habilita, y eso es justo lo que se busca: la falla es segura. Con el multímetro se busca dónde se corta la tensión, desde la fuente hasta el borne.',
  pista:'¿Qué valor tiene %I0.1 con el paro en reposo? ¿Cuál debería tener un contacto NC sin presionar?',rep:'Reparar el cable del paro',
  pre:()=>{tg['I0.1']=0},ver:h=>{if(!h.v('I0.1')&&!h.p('I0.1')){if(!h.m.fv)h.m.fv=h.now;return h.now-h.m.fv>=1000}h.m.fv=0;return false}},
ms:[['Apaga H1 presionando S1',h=>h.base&&h.v('I0.0')&&!h.v('Q0.0')],['Con el paro NC en reposo, pulsa «Cortar cable» y comprueba que se apaga el piloto «Habilitado».',h=>h.base&&h.b('I0.1').wire==='NC'&&!h.p('I0.1')&&h.b('I0.1').cutOn&&!h.v('Q0.1')],['Repara el cable, cambia el cableado del paro a NA y comprueba que, sin tocar nada, ya no está habilitado',h=>h.base&&mDone(L).includes(1)&&h.b('I0.1').wire==='NO'&&!h.b('I0.1').cutOn&&!h.p('I0.1')&&!h.v('Q0.1')],
['Error típico: vuelve el paro a NC, marca la casilla y comprueba que la máquina solo se habilita mientras mantienes presionado el paro',h=>h.alt&&!h.b('I0.1').cutOn&&h.b('I0.1').wire==='NC'&&h.p('I0.1')&&h.v('Q0.1')],
['<b>Falla de prueba:</b> provócala y encuentra la causa',h=>h.m.fOk]],
q:[['Un pulsador de paro con contacto físico NC, sin presionar, ¿qué valor da en su entrada?',['0','1'],1,'Un contacto físico NC deja pasar los 24 V en reposo, así que el bit vale 1. Al presionarlo, cae a 0.'],
['¿Por qué los paros se cablean con contacto físico NC?',['Porque son más baratos','Porque si se corta el cable, la máquina se para (falla segura)','Porque TIA Portal lo exige'],1,'Un cable roto da un 0, igual que presionar el paro. La máquina se detiene en vez de quedarse sin forma de pararla.'],
['Con la máquina en reposo, ¿cómo ves el LED de la entrada de un paro NC en la CPU?',['Apagado','Encendido: la entrada vale 1 mientras nadie lo toca','Parpadeando'],1,'Es la forma más rápida de reconocer una señal NC en el tablero: su LED está encendido en reposo y se apaga al accionarla.'],
['El contacto 95-96 de un relé térmico es NC. ¿Cómo lo programas para que la falla del térmico pare el motor?',['Con un contacto NC','Con un contacto NA en serie con la marcha: en condiciones normales vale 1','No se puede leer en el PLC'],1,'Se trata igual que el paro: es un NC físico, en reposo vale 1, y se programa con un contacto NA. Si el térmico dispara o se corta su cable, el bit cae a 0 y el motor se para.']],
th:()=>`<h3>El contacto NC <code>-|/|-</code></h3><p>Es la pregunta contraria: deja pasar la corriente cuando el bit vale <b>0</b>.</p><table><tr><th>Bit del operando</th><th>Contacto NA</th><th>Contacto NC</th></tr><tr><td>0</td><td>abierto</td><td>cerrado</td></tr><tr><td>1</td><td>cerrado</td><td>abierto</td></tr></table>
<h3>Físico y programa son cosas distintas</h3><p>El pulsador real tiene su propio contacto (NA o NC) que decide si llegan 24 V al borne. El programa solo ve el bit resultante. Por eso el paro, que en la máquina es <b>NC físico</b>, se programa casi siempre con un <b>contacto NA</b>: en reposo el bit vale 1 y el segmento conduce; al presionar (o si se corta el cable) vale 0 y todo se para.</p><p>En el entrenador puedes cambiar el cableado del paro y cortar su cable para comprobarlo.</p>
<h3>Qué señales van NC</h3><p>Todo lo que tiene que <b>parar</b> la máquina: paros, setas de emergencia, finales de carrera de seguridad, contactos de térmicos (95-96) y presostatos de seguridad. La regla es simple: si el cable se corta, la máquina tiene que quedar en el estado seguro. Un cable cortado en una marcha NA no arranca nada; en un paro NA no pararía nada.</p>
<div class="note tab"><b>En el tablero</b>La seta de emergencia real no depende solo del PLC: va a un <b>relé de seguridad</b> que corta la energía de los contactores por hardware, aunque el programa falle. El PLC estándar recibe un contacto auxiliar de la seta para saber qué pasó y mostrarlo, nada más. Un PLC común como la 1214C no está homologado para funciones de seguridad: para eso existen las CPU de seguridad (F).</div>`,
tia:'Observa los LED de entradas de la CPU: con S0 en reposo, el LED de I0.1 está encendido. Es la mejor pista para saber si un elemento está cableado NC.',
err:'Poner un contacto NC en el programa para un paro que ya es NC físico. Resultado: la máquina solo funciona mientras mantienes presionado el paro.'},

{id:'serie-paralelo',shot:{src:[IMG["tia-serie-paralelo"],IMG["tia-serie-paralelo-2"]],views:['Segmentos 1 y 2','Segmento 3'],sub:'serie, paralelo y combinado',alt:'TIA Portal: contactos en serie, en paralelo y combinados',pts:['Segmento 1: dos contactos seguidos forman una <b>serie (Y)</b>. El segundo se arrastra a la derecha del primero.','Segmento 2: la rama de abajo es un <b>paralelo (O)</b>. Se crea con <b>Abrir rama</b> (Shift+F8), se coloca el contacto y se arrastra la punta de la rama hasta la línea principal.','Segmento 3 (botón «Segmento 3»): un paralelo seguido de un NC en serie, es decir (izq O der) Y NO prensa.','Un segmento largo no entra en pantalla: en TIA se recorre con la rueda del mouse, igual que aquí.']},n:'Serie y paralelo',title:'Serie y paralelo: funciones Y / O',
key:'Contactos en serie: tienen que cumplirse todos (Y). Contactos en paralelo: basta con uno (O). Lo usas en una prensa a dos manos y descubres por qué la serie sola no alcanza para la seguridad.',
sym:{'I0.0':['Mano_izq','Pulsador mano izquierda'],'I0.1':['Mano_der','Pulsador mano derecha'],'I0.2':['Puerta_A','Timbre puerta A'],'I0.3':['Puerta_B','Timbre puerta B'],'Q0.0':['Prensa_baja','Bajar prensa'],'Q0.1':['Timbre','Timbre'],'Q0.2':['Falta_mano','Aviso: una sola mano']},
rungs:[{t:'Y (AND): prensa a dos manos',c:'Contactos en serie',l:[NO('I0.0'),NO('I0.1')],o:[C('Q0.0')]},{t:'O (OR): timbre desde dos puertas',c:'Contactos en paralelo',l:[PAR(NO('I0.2'),NO('I0.3'))],o:[C('Q0.1')]},{t:'Combinado: (izq O der) Y NO prensa',c:'Avisa cuando solo hay una mano puesta',l:[PAR(NO('I0.0'),NO('I0.1')),NC('Q0.0')],o:[C('Q0.2')]}],
alt:{label:'Error típico: las dos manos en paralelo',rungs:[{t:'Prensa a dos manos (¡en paralelo!)',c:'Con las manos en paralelo basta UNA para bajar la prensa: la otra mano queda libre en la zona de peligro',l:[PAR(NO('I0.0'),NO('I0.1'))],o:[C('Q0.0')]},{t:'O (OR): timbre desde dos puertas',l:[PAR(NO('I0.2'),NO('I0.3'))],o:[C('Q0.1')]},{t:'Combinado: (izq O der) Y NO prensa',l:[PAR(NO('I0.0'),NO('I0.1')),NC('Q0.0')],o:[C('Q0.2')]}]},
ins:[pb('I0.0','Mano izq.','k'),pb('I0.1','Mano der.','k'),pb('I0.2','Puerta A','b'),pb('I0.3','Puerta B','b')],outs:[lamp('Q0.0','Prensa','r'),lamp('Q0.1','Timbre','a'),lamp('Q0.2','Falta mano','a')],
falla:{n:'El supervisor vio a un operario bajar la prensa con una sola mano. Provoca la falla y encuentra cómo lo hizo.',
  sint:'La prensa baja presionando solo el pulsador de la mano derecha. El aviso «Falta mano» queda encendido aunque nadie toque nada.',
  antes:'Prueba la prensa presionando una sola mano, y mira la tabla de observación.',
  op:['El programa tiene las manos en paralelo','El pulsador de la mano izquierda está atado con cinta: %I0.0 vale TRUE sin que nadie lo toque','Falta el contacto NC de la prensa en el segmento 3','El timbre está en cortocircuito'],ok:1,
  ex:'Correcto. El programa está en serie, pero %I0.0 vale TRUE todo el tiempo: alguien ató el pulsador para trabajar con una mano. Por eso una prensa real no se fía solo de dos contactos en serie: exige que las dos manos se suelten antes de cada golpe y que se presionen casi a la vez (menos de 0,5 s). Eso lo hace un módulo de seguridad bimanual.',
  pista:'El programa está en serie, ¿no? Entonces mira qué valor tiene cada mano en la tabla de observación cuando nadie las toca.',rep:'Quitar la cinta del pulsador',
  pre:()=>{tg['I0.0']=1},ver:h=>h.v('Q0.0')&&!h.p('I0.0')&&h.p('I0.1')},
ms:[['Baja la prensa (necesitas las dos manos: usa «Fijar» en una)',h=>h.base&&h.v('Q0.0')],['Haz sonar el timbre desde la puerta B',h=>h.base&&h.v('I0.3')&&h.v('Q0.1')],['Enciende el aviso «Falta mano»',h=>h.base&&h.v('Q0.2')],
['Error típico: marca la casilla y baja la prensa con una sola mano',h=>h.alt&&h.v('Q0.0')&&h.p('I0.0')!==h.p('I0.1')],
['<b>Falla de prueba:</b> provócala y descubre cómo se baja la prensa con una mano',h=>h.m.fOk]],
q:[['Dos contactos NA en serie equivalen a…',['Una función O','Una función Y','Una negación'],1,'La corriente debe atravesar los dos: ambos bits a 1.'],
['En el segmento 3, ¿por qué el aviso se apaga al poner las dos manos?',['Porque la prensa baja y el contacto NC de %Q0.0 se abre','Porque el PLC se detiene','Porque las entradas se anulan'],0,'Puedes usar contactos de salidas (%Q) en el programa: preguntan por el estado de esa salida.'],
['El aviso «Falta mano» está encendido todo el tiempo y nadie toca nada. ¿Qué piensas?',['Que un pulsador de mano está accionado o pegado','Que la prensa está bajando','Que el timbre está roto'],0,'El aviso se enciende cuando una sola mano vale 1. Si nadie toca nada, alguna mano vale 1 sola: un pulsador pegado o atado. La tabla de observación te dice cuál.'],
['¿Por qué una prensa real no se fía solo de dos contactos en serie?',['Porque es lento','Porque un pulsador atado o pegado deja trabajar con una mano: hay que exigir que se suelten y se presionen casi a la vez','Porque TIA no permite más de dos contactos en serie'],1,'La serie dice «las dos manos están puestas ahora», pero no «las dos se pusieron recién». Los módulos bimanuales controlan además el tiempo entre una mano y la otra.']],
th:()=>`<h3>Tabla de verdad en vivo</h3><p>La fila resaltada es el estado actual de las dos manos.</p><div class="scroll"><table class="tt"><tr><th>Mano izq. %I0.0</th><th>Mano der. %I0.1</th><th>Serie (Y)</th><th>Paralelo (O)</th></tr>${[[0,0],[0,1],[1,0],[1,1]].map(([a,b])=>`<tr data-k="${K(()=>!!tg['I0.0']===!!a&&!!tg['I0.1']===!!b)}"><td>${a}</td><td>${b}</td><td>${a&b}</td><td>${a|b}</td></tr>`).join('')}</table></div>
<p>Una prensa a dos manos obliga al operario a tener ambas manos fuera de la zona de peligro. Los timbres en paralelo permiten llamar desde cualquier puerta.</p><p>En el segmento 3 combinamos las dos ideas y además usamos un contacto de una salida (<code>%Q0.0</code>) como condición.</p>
<h3>Cómo leer un segmento</h3><p>Recórrelo de izquierda a derecha, como la corriente: cada contacto en serie es una condición más que se tiene que cumplir; cada rama paralela es otro camino posible. Para saber por qué una bobina no se activa, busca el primer contacto que corta el verde: esa es la condición que falta.</p>
<div class="note tab"><b>En el tablero</b>En un circuito de mando cableado, las seguridades van todas en serie: puertas, térmicos, presostatos. Con un PLC conviene llevar <b>cada una a su propia entrada</b> y hacer la serie en el programa. Cuesta más bornes, pero cuando la máquina se para sabes cuál se abrió. Si todo llega por un solo cable, solo sabes que «algo» se abrió.</div>`,
tia:'Para abrir una rama paralela, selecciona el punto de la línea y usa <b>Abrir rama</b> en Favoritos; para cerrarla, <b>Cerrar rama</b>. Arrastra el extremo hasta la línea principal.',
err:'Dibujar las dos manos en paralelo «para que sea más cómodo». Con una sola mano baja la prensa. Y otro clásico: dejar una rama paralela sin cerrar; TIA marca el segmento en rojo y no compila.'}
];

// Bloque 2 del rediseño: lecciones 7 a 12 (bobinas, enclavamiento, S/R, inversión de giro, marcas, flancos)
const B2=[
{id:'bobinas',shot:{v:'V20',src:IMG["tia-bobinas"],sub:'asignación, negada y una sola bobina',alt:'TIA Portal V20: bobina y bobina negada en paralelo, y S1 O S2 en paralelo sobre una sola bobina H1',pts:['Segmento 1: dos bobinas en paralelo salen del mismo punto. La de abajo es la <b>Negate assignment</b> (asignación negada), que está en <b>Instructions → Bit logic operations</b> (instrucciones → operaciones lógicas con bits).','H2 copia el resultado de S3 y H3 lo invierte: con S3 en 0, H3 está encendido.','Segmento 2: <code>"S1"</code> y <code>"S2"</code> en paralelo sobre <b>una sola</b> bobina <code>"H1"</code>. Así se arregla la doble bobina: todas las condiciones de la salida en un único segmento.','Para buscar en qué segmentos se escribe una salida: clic derecho sobre el operando → <b>Cross-references</b> (referencias cruzadas).']},n:'Bobinas',title:'Bobinas: asignación, negada y la doble bobina',
key:'La bobina escribe el resultado del segmento en un bit, en cada ciclo. Si escribes el mismo bit en dos segmentos, siempre gana el último. TIA no lo marca como error: tienes que aprender a verlo.',
sym:{'I0.0':['S1','Pulsador 1'],'I0.1':['S2','Pulsador 2'],'I0.2':['S3','Pulsador 3'],'Q0.0':['H1','Piloto 1'],'Q0.1':['H2','Piloto 2'],'Q0.2':['H3','Piloto 3']},
rungs:[{t:'Asignación y asignación negada',c:'Dos bobinas en paralelo: H2 copia el resultado y H3 lo invierte',l:[NO('I0.2')],o:[C('Q0.1'),CN('Q0.2')]},{t:'Una sola bobina para H1',c:'S1 O S2 en paralelo: todas las condiciones de H1 en un único segmento',l:[PAR(NO('I0.0'),NO('I0.1'))],o:[C('Q0.0')]}],
alt:{label:'Error típico: H1 escrita en dos segmentos',rungs:[{t:'Asignación y asignación negada',c:'Dos bobinas en paralelo: H2 copia el resultado y H3 lo invierte',l:[NO('I0.2')],o:[C('Q0.1'),CN('Q0.2')]},{t:'Doble bobina, parte 1 (¡error!)',c:'S1 escribe un 1 en H1…',l:[NO('I0.0')],o:[C('Q0.0')]},{t:'Doble bobina, parte 2',c:'…pero aquí se vuelve a escribir H1, y este segmento manda',l:[NO('I0.1')],o:[C('Q0.0')]}]},
ins:[pb('I0.0','S1','k'),pb('I0.1','S2','k'),pb('I0.2','S3','g')],outs:[lamp('Q0.0','H1','r'),lamp('Q0.1','H2','g'),lamp('Q0.2','H3','a')],
falla:{n:'Después de una visita del integrador, el piloto H2 dejó de encender. Provoca la falla y encuentra la causa.',
  sint:'Presionas S3: el segmento 1 se ve verde y la bobina de H2 también, pero H2 sigue apagada y el LED DQ a.1 de la CPU no enciende.',
  antes:'Mantén presionado S3 y recorre todo el programa, hasta el último segmento.',
  op:['La lámpara H2 está quemada','El pulsador S3 no llega a la entrada','Otro segmento, más abajo, también escribe H2: como manda el último, H2 queda en 0','La bobina negada de H3 apaga a H2'],ok:2,
  ex:'Correcto. El integrador agregó un segmento al final que escribe H2 desde el modo mantenimiento, que está apagado. En cada ciclo el segmento 1 escribe 1 y el último escribe 0: a los bornes llega lo último. La solución no es otro segmento, sino reunir todas las condiciones de H2 en una sola bobina.',
  pista:'Si la bobina se ve verde y el LED de la salida no enciende, alguien más escribe ese bit después. Recorre el programa hasta el final.',rep:'Unir las condiciones de H2 en un solo segmento',
  sym:{'I0.0':['S1','Pulsador 1'],'I0.1':['S2','Pulsador 2'],'I0.2':['S3','Pulsador 3'],'I0.3':['Modo_mant','Selector de mantenimiento (no cableado en el entrenador)'],'Q0.0':['H1','Piloto 1'],'Q0.1':['H2','Piloto 2'],'Q0.2':['H3','Piloto 3']},
  rungs:[{t:'Asignación y asignación negada',c:'Dos bobinas en paralelo: H2 copia el resultado y H3 lo invierte',l:[NO('I0.2')],o:[C('Q0.1'),CN('Q0.2')]},{t:'Una sola bobina para H1',l:[PAR(NO('I0.0'),NO('I0.1'))],o:[C('Q0.0')]},{t:'Prueba de H2 en mantenimiento',c:'Agregado en la última visita',l:[NO('I0.3')],o:[C('Q0.1')]}],
  ver:h=>h.d('I0.2')>=1000&&!h.v('Q0.1')},
ms:[['Enciende H2 y observa cómo H3 (bobina negada) se apaga',h=>!h.f&&h.v('Q0.1')&&!h.v('Q0.2')],['Enciende H1 primero con S1 y después con S2: con una sola bobina, cualquiera de los dos sirve',h=>{if(h.alt||h.f)return false;if(h.v('Q0.0')&&h.p('I0.0')&&!h.p('I0.1'))h.m.a=1;if(h.v('Q0.0')&&h.p('I0.1')&&!h.p('I0.0'))h.m.b=1;return h.m.a&&h.m.b}],
['Error típico: marca la casilla y presiona solo S1 durante un segundo. H1 no enciende aunque la bobina del segmento 2 se ve verde',h=>h.alt&&h.d('I0.0')>1000&&!h.v('I0.1')&&!h.v('Q0.0')],
['<b>Falla de prueba:</b> provócala y encuentra por qué H2 no enciende',h=>h.m.fOk]],
q:[['Si la misma salida aparece como bobina en dos segmentos…',['Se suman','Manda el último segmento que se ejecuta','Manda el primero'],1,'Cada bobina sobrescribe el bit. Al final del ciclo queda lo que escribió la última. Es un error clásico.'],
['La bobina negada <code>-(/)-</code> escribe…',['El resultado invertido','Siempre 0','Lo mismo que la normal'],0,'Con flujo, escribe 0; sin flujo, escribe 1.'],
['¿Qué hace TIA al compilar un programa con doble bobina?',['Da un error y no compila','Compila sin error: es un error de lógica, no de escritura','Borra una de las dos bobinas'],1,'Hay casos raros en que escribir dos veces el mismo bit es intencional, así que TIA no lo prohíbe. Por eso tienes que revisarlo tú.'],
['¿Qué escribe una bobina normal cuando no le llega corriente?',['Nada: deja el bit como estaba','Un 0'],1,'La asignación escribe en cada ciclo: 1 con corriente, 0 sin corriente. Las que no tocan el bit cuando no les llega corriente son S y R, que verás en dos lecciones.']],
th:()=>`<h3>Asignación <code>-( )-</code></h3><p>Escribe en el bit el resultado lógico que le llega (en TIA, el <b>RLO</b>, resultado lógico de la operación): 1 si llega corriente, 0 si no. Lo hace en cada ciclo, así que la salida sigue al segmento todo el tiempo.</p><h3>Asignación negada <code>-(/)-</code></h3><p>Escribe lo contrario. Útil, pero en la práctica se prefiere usar un contacto NC antes de una bobina normal, porque se lee más fácil.</p>
<h3>La doble bobina</h3><p>Marca el error típico: la misma salida <code>%Q0.0</code> se escribe en dos segmentos. Presiona S1: el segmento 2 se ve verde, pero el 3 vuelve a escribir 0 en el mismo ciclo, y al borne llega 0. TIA no da error: compila y funciona mal, por eso es tan peligroso.</p><p>La regla es simple: <b>una salida, una bobina</b>. Si una salida se activa por varias razones, pon todas las condiciones en ramas paralelas del mismo segmento, como en el programa correcto.</p>
<h3>Cómo se descubre</h3><p>La pista es siempre la misma: la bobina se ve verde en un segmento, pero el valor en la tabla de observación (o el LED de la salida) dice 0. Si ves eso, busca otro lugar donde se escriba ese bit. En TIA se hace con un clic derecho sobre la variable → <b>Referencias cruzadas</b>, que lista todos los segmentos que la usan.</p>
<div class="note tab"><b>En el tablero</b>En un circuito cableado, una bobina de contactor tiene un solo cable de mando: si dos pulsadores tienen que encenderla, se ponen en paralelo antes de la bobina. Nadie conectaría dos circuitos distintos a la misma bobina. En el PLC es igual, solo que el programa te deja hacerlo. Cuando un técnico encuentra una salida que «no hace caso», lo primero que revisa es si se escribe en más de un lugar.</div>`,
tia:'Usa <b>Referencias cruzadas</b> (clic derecho sobre la variable) para ver todos los lugares donde se escribe una salida. Si una bobina aparece dos veces, revísalo.',
err:'Arreglar una falla agregando otro segmento que escribe la misma salida. Agrupa todas las condiciones en un único segmento con ramas paralelas. Pruébalo con la casilla del error típico, arriba del programa.'},

];
const COMP={
'contacto-na':{m:'el piloto y la bomba',
 n:'Los dos segmentos perdieron su contacto. Complétalos: el piloto H1 enciende mientras presionas «Prueba de lámparas», y la bomba funciona mientras el selector está en manual.',
 rungs:[{t:'Prueba de lámparas',c:'El piloto enciende solo mientras mantienes presionado el pulsador',l:[HQ('a')],o:[C('Q0.0')]},{t:'Bomba con selector',c:'La bomba funciona mientras el selector está en manual',l:[HQ('b')],o:[C('Q0.1')]}],
 t:[[{},200,{'Q0.0':'x0','Q0.1':'x0'},'En reposo, sin tocar nada, el piloto y la bomba están apagados'],
  [{'I0.0':1},200,{'Q0.0':'x1','Q0.1':'x0'},'Con «Prueba de lámparas» presionado, el piloto se enciende y la bomba no'],
  [{'I0.0':0},200,{'Q0.0':'x0'},'Al soltar el pulsador, el piloto se apaga'],
  [{'I0.1':1},200,{'Q0.1':'x1','Q0.0':'x0'},'Con el selector en manual, la bomba funciona'],
  [{'I0.1':0},200,{'Q0.1':'x0'},'Con el selector en reposo, la bomba se detiene']],
 ok:'Un contacto NA deja pasar la corriente mientras su entrada vale 1: con el pulsador presionado o con el selector en manual.'},

'contacto-nc':{m:'H1 y «Habilitado»',
 n:'Completa los dos contactos. La lámpara H1 está encendida en reposo y se apaga mientras presionas S1. El piloto «Habilitado» está encendido mientras nadie presiona el paro S0, que es NC físico, y se apaga si se corta su cable.',
 rungs:[{t:'Lámpara encendida en reposo',l:[HQ('a')],o:[C('Q0.0')]},{t:'Paro cableado NC',c:'Recuerda: S0 es NC físico',l:[HQ('b')],o:[C('Q0.1')]}],
 t:[[{},200,{'Q0.0':'x1','Q0.1':'x1'},'En reposo, H1 y «Habilitado» están encendidos'],
  [{'I0.0':1},200,{'Q0.0':'x0'},'Con S1 presionado, H1 se apaga'],
  [{'I0.0':0,'I0.1':1},200,{'Q0.1':'x0','Q0.0':'x1'},'Con el paro presionado, «Habilitado» se apaga'],
  [{'I0.1':'cut'},200,{'Q0.1':'x0'},'Con el cable del paro cortado, «Habilitado» se apaga'],
  [{'I0.1':0},200,{'Q0.1':'x1'},'Con el cable reparado, «Habilitado» vuelve']],
 ok:'El paro NC físico da 1 en reposo: en el programa va un contacto NA, que también se abre si se corta el cable. Y un contacto NC del programa conduce mientras su entrada vale 0.'},

'serie-paralelo':{m:'el aviso de una sola mano',
 n:'Completa el segmento 3: el aviso «Falta mano» se enciende cuando hay una sola mano puesta. Con las dos manos, la prensa baja y el aviso se apaga.',
 rungs:[{t:'Y (AND): prensa a dos manos',l:[NO('I0.0'),NO('I0.1')],o:[C('Q0.0')]},{t:'O (OR): timbre desde dos puertas',l:[PAR(NO('I0.2'),NO('I0.3'))],o:[C('Q0.1')]},{t:'Aviso: una sola mano',c:'(izquierda O derecha) Y la prensa no está bajando',l:[PAR(HQ('a'),HQ('b')),HQ('c')],o:[C('Q0.2')]}],
 t:[[{},200,{'Q0.2':'x0'},'Sin manos, no hay aviso'],
  [{'I0.0':1},200,{'Q0.2':'x1','Q0.0':'x0'},'Solo con la mano izquierda, avisa'],
  [{'I0.1':1},200,{'Q0.0':'x1','Q0.2':'x0'},'Con las dos manos, la prensa baja y el aviso se apaga'],
  [{'I0.0':0},200,{'Q0.2':'x1'},'Solo con la mano derecha, avisa'],
  [{'I0.1':0},200,{'Q0.2':'x0'},'Sin manos, el aviso se apaga']],
 ok:'Dos contactos en paralelo son una O; en serie con ellos, el NC de la prensa es una Y NO.'},

'bobinas':{m:'H1 con una sola bobina',
 n:'Completa el segmento 2: H1 se enciende con S1 o con S2, y se apaga al soltar. Todas sus condiciones van en este único segmento.',
 rungs:[{t:'Asignación y asignación negada',l:[NO('I0.2')],o:[C('Q0.1'),CN('Q0.2')]},{t:'Una sola bobina para H1',l:[PAR(HQ('a'),HQ('b'))],o:[HC('c')]}],
 t:[[{},200,{'Q0.0':'x0'},'Sin tocar nada, H1 está apagado'],
  [{'I0.0':1},200,{'Q0.0':'x1'},'Con S1, H1 se enciende'],
  [{'I0.0':0},200,{'Q0.0':'x0'},'Al soltar S1, H1 se apaga'],
  [{'I0.1':1},200,{'Q0.0':'x1'},'Con S2, H1 se enciende'],
  [{'I0.1':0},200,{'Q0.0':'x0'},'Al soltar S2, H1 se apaga'],
  [{'I0.0':1,'I0.1':1},200,{'Q0.0':'x1'},'Con los dos presionados, H1 sigue encendido']],
 ok:'Una sola bobina por salida, con todas sus condiciones en paralelo: así nunca hay un segmento que pise a otro.'},

};
[...B1,...B2].forEach(l=>{const c=COMP[l.id];if(!c)return;if(c.symx)c.sym={...l.sym,...c.symx};l.comp=c});
const G=[["Fundamentos", 7]];
const LS=[...B1,...B2];
const IECT={TON_TIME:[['IN','Bool'],['PT','Time'],['Q','Bool'],['ET','Time']],TOF_TIME:[['IN','Bool'],['PT','Time'],['Q','Bool'],['ET','Time']],TP_TIME:[['IN','Bool'],['PT','Time'],['Q','Bool'],['ET','Time']],
  R_TRIG:[['CLK','Bool'],['Q','Bool'],['STAT_BIT','Bool']],F_TRIG:[['CLK','Bool'],['Q','Bool'],['STAT_BIT','Bool']],CTU_INT:[['CU','Bool'],['R','Bool'],['PV','Int'],['Q','Bool'],['CV','Int']]};

let GR=null, INSTT={};
const HZ=[10,5,2.5,2,1.25,1,0.625,0.5];
const KEY=CURSO.key;
/* ---------- estado ---------- */
let tab='obs',insMin=false,obsView='var';try{insMin=localStorage.getItem('boj-min')==='1'}catch(e){}
try{tab=localStorage.getItem('boj-tab')||'obs'}catch(e){}
const collapsible=matchMedia('(min-width:1101px) and (max-width:1559px)');
collapsible.addEventListener('change',()=>{
  document.querySelector('.ins')?.classList.toggle('min',insMin&&collapsible.matches);
  requestAnimationFrame(drawTrace);
});
let L,rungs,tg={},since={},bx={},cyc=0,simT=0,run=true,first=true,FN=[],dyn=[],dtx=[],dwd=[],samples=[],prog={m:{},q:{},last:''},bare=false;
let TY={},V0={},RETOF={},DBROWS=[],CALLS=[],LBL=null,dst=[],cacc=0,MAIN=null,CPUSTOP=null;
const haltNow=()=>!!CPUSTOP||!!(L.halt&&L.halt());
// [cantidad de preguntas equivalentes, índices de misiones con igual consigna] de la edición de 21 lecciones.
const PREV={"ciclo-scan":[2,[]],"primer-proyecto":[3,[0]],"contacto-na":[2,[]],"contacto-nc":[2,[0,1]],"serie-paralelo":[2,[0,1,2]],"bobinas":[2,[0]],"enclavamiento":[2,[0,1,2]],"set-reset":[2,[0,1,2]],"inversion-giro":[2,[0,1,2,3]],"marcas":[2,[0,1,2]],"flancos":[2,[0,1,2]],"marcas-sistema":[2,[0,1,2]],"ton":[2,[1,2]],"tof":[2,[0,1,2]],"tp-tonr":[2,[0,1,2]],"ctu":[2,[0,1,2]],"ctud":[2,[0,1,2]],"comparadores":[3,[0,1,2,3]],"move-add":[3,[0,1,2]],"semaforo":[3,[1,2,3]],"estrella-triangulo":[2,[1,2,3]]};
const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
function readProgress(raw,legacy=false){
  if(!record(raw)||!record(raw.m)||!record(raw.q))throw Error('Estructura de progreso desconocida');
  const p={m:{},q:{},last:LS.some(l=>l.id===raw.last)?raw.last:''};
  // Las primeras copias del rediseño usaban aún la clave histórica.
  const migrate=legacy&&!('borne-bit' in raw.m||'puesta-marcha' in raw.m);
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
  if(!saveFail)toast('El navegador no pudo guardar el avance. Usa «Mi avance» para conservarlo.');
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
  checkDone();paint();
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
  runR(rungs,dt);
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
  return `<svg viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" data-medida="width:100%;max-width:${W}px;min-width:${Math.round(W*.92)}px;height:auto" role="img" aria-label="${esc(r.t)}">${o}</svg>`;
}

/* ---------- banco de pruebas ---------- */
function bench(){
  const leds=(p)=>[0,1,2,3,4,5,6,7].map(i=>`<span class="led"><i data-k="${K(()=>!!get(p+'0.'+i))}"></i>.${i}</span>`).join('');
  let o=`<div class="bench"><div class="cpu"><div class="hd"><b>${esc(L.cpu||CURSO.cpu)}</b><span class="st" data-k="${K(()=>run&&!haltNow())}" data-c="run" data-v="${V(()=>haltNow()?'STOP':run?'RUN':'PAUSA')}"></span></div><p class="stopm" data-k="${K(()=>!!CPUSTOP)}" data-c="on" data-v="${V(()=>CPUSTOP||'')}"></p><div class="leds"><span>DI a</span>${leds('I')}</div><div class="leds"><span>DQ a</span>${leds('Q')}</div></div>`;
  if(L.outs.length)o+=`<h3>Salidas</h3><div class="ctl">${L.outs.map(q=>q.k==='lamp'?`<div><span class="lamp" data-medida="--lc:${LC[q.c]}" data-k="${K(()=>!!get(q.t))}"></span><b>${esc(q.n)}</b><small>${q.sub?esc(q.sub):"%"+q.t}</small></div>`:
    `<div><svg class="motor" viewBox="0 0 56 56" data-k="${K(()=>!!get(q.t)||(q.rev&&!!get(q.rev)))}" aria-label="${esc(q.n)}"><circle cx="28" cy="28" r="26" fill="#56666b" stroke="#c9d2d4" stroke-width="3"/><g class="rot">${[0,120,240].map(a=>`<path d="M28 28L24 6Q28 3 32 6Z" fill="#e8eeee" transform="rotate(${a} 28 28)"/>`).join('')}<circle cx="28" cy="28" r="5" fill="#222"/></g></svg><span hidden data-k="${K(()=>!!(q.fast&&get(q.fast)))}"></span><b>${esc(q.n)}</b><small>${q.sub?esc(q.sub):`%${q.t}${q.rev?" / %"+q.rev:""}`}</small></div>`).join('')}</div>`;
  if(L.inst)o+=`<div class="insts">${L.inst.map(instHTML).join('')}</div>`;
  if(L.steps)o+=stepsHTML();
  if(L.ins.length)o+=`<h3 data-medida="margin-top:10px">Entradas</h3><div class="ctl">${L.ins.map((b,i)=>b.k==='sel'?selHTML(b,i):b.k==='sens'?`<div><span class="sens" data-k="${K(()=>!!get(b.t))}"></span><b>${esc(b.n)}</b><small>%${b.t} · sensor</small></div>`:`<div><span data-k="${K(()=>b.lock)}" data-c="lk"><button class="${b.k==='switch'?(b.c==='emg'?'emg':'sw'):'pb '+b.c}" data-in="${b.t}" data-k="${K(()=>b.on)}" data-c="dn" aria-label="${esc(b.n)} (tecla ${i+1})"></button></span><b>${esc(b.n)}</b><small title="Contacto físico">%${b.t} · <span data-v="${V(()=>b.wire==='NC'?'NC':'NA')}"></span></small>${b.k==='push'?`<button class="mini" data-lock="${b.t}" data-k="${K(()=>b.lock)}" data-c="fx" aria-label="Fijar ${esc(b.n)}" data-v="${V(()=>b.lock?'Soltar':'Fijar')}"></button>`:''}${b.flip?`<button class="mini" data-flip="${b.t}">Cambiar a <span data-v="${V(()=>b.wire==='NC'?'NA':'NC')}"></span></button>`:''}${b.cut?`<button class="mini" data-cut="${b.t}" data-k="${K(()=>b.cutOn)}" data-c="cut" data-v="${V(()=>b.cutOn?'Reparar cable':'Cortar cable')}"></button>`:''}</div>`).join('')}</div>`;
  if(L.ana)o+=L.ana.map((a,i)=>`<div class="ana"><label for="ana${i}"><span>${esc(a.n)}</span><code data-v="${V(()=>(isAbs(a.t)?'%'+a.t:opLab(a.t))+' = '+show(a.t))}"></code></label><div class="ar"><input type="range" id="ana${i}" min="${a.min||0}" max="${a.max??27648}" step="${a.step||1}" value="${a.v}" data-ana="${i}"><input type="number" min="${a.min||0}" max="${a.max??27648}" step="${a.step||1}" value="${a.v}" data-ana="${i}" aria-label="${esc(a.n)}: valor exacto"></div>${a.lab?`<small data-v="${V(()=>a.lab(a.v))}"></small>`:''}</div>`).join('');
  const bs=allBoxes();
  if(bs.length)o+=`<div class="disp">${bs.map(b=>{const t=b.f[0]==='T';return `<div class="dv"><small>"${esc(b.id)}" · ${b.f} · ${t?'ET':'CV'}</small><b data-v="${V(()=>{const s=bx[b.id]||{};return t?((s.et||0)/1000).toFixed(2).replace('.',',')+' s':String(s.cv||0)})}"></b><div class="m"><i data-w="${V(()=>{const s=bx[b.id]||{};return Math.max(0,Math.min(100,t?(s.et||0)/b.pt*100:(s.cv||0)/b.pv*100))})}"></i></div></div>`}).join('')}</div>`;
  if(L.disp)o+=`<div class="disp">${L.disp.map(([t,n,mx,mn=0])=>`<div class="dv"><small>${esc(n)} · ${esc(opLab(t))} · ${typ(t)}</small><b data-k="${K(()=>L.dispErr&&L.dispErr(t))}" data-c="neg" data-v="${V(()=>show(t))}"></b>${mx!=null?`<div class="m"><i data-w="${V(()=>Math.max(0,Math.min(100,(get(t)-mn)/(mx-mn)*100)))}"></i></div>`:''}</div>`).join('')}</div>`;
  if(L.bits)o+=L.bits.map(([t,n,lb])=>`<div class="bits"><small>${esc(n)} · ${esc(opLab(t))} = <span data-v="${V(()=>show(t))}"></span></small><div class="br">${Array.from({length:16},(_,j)=>15-j).map(i=>`<span><i data-k="${K(()=>!!((get(t)>>>i)&1))}"></i><em>${lb?lb[i]||'':i}</em></span>`).join('')}</div></div>`).join('');
  if(L.extra)o+=L.extra();
  const ms=Object.keys(L.sym).filter(t=>/^M\d/.test(t));
  if(L.clock)o+=`<div class="mb">${HZ.map((f,i)=>`<span><i data-k="${K(()=>!!get('M0.'+i))}"></i>%M0.${i} ${String(f).replace('.',',')} Hz</span>`).join('')}</div>`;
  // elementos del nivel 1: semáforo, ocupación de una caja e indicadores numéricos
  if(L.tl)o+=`<div class="tlw">${L.tl.map(([n,ls])=>`<div><div class="tl">${ls.map(([t,c])=>`<span class="lamp" data-medida="--lc:${LC[c]}" data-k="${K(()=>!!get(t))}"></span>`).join('')}</div><small>${esc(n)}</small></div>`).join('')}</div>`;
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
  let i=0,o='';G.forEach(([g,n])=>{if(!LS[i])return;o+=`<h3>${g}</h3>`;for(let k=0;k<n;k++,i++){const l=LS[i];if(!l)break;o+=`<a href="#${l.id}" class="${l===L?'cur ':''}${isDone(l)?'ok':''}"><span class="n">${isDone(l)?'✓':i+1}</span><span class="t">${esc(l.n)}</span></a>`}});
  const dn=LS.filter(isDone).length;$('#nav').innerHTML=`<div class="nh"><b>${CURSO.nombre}</b><small class="by">BOJ Automatización &amp; Control</small><div class="bar"><i data-medida="width:${dn/LS.length*100}%"></i></div><small>${dn} de ${LS.length} lecciones completadas</small><button class="thm" type="button" data-thm aria-label="Cambiar entre modo claro y oscuro"></button></div>`+o;thmLabel();
  tamanoSimulador($('#nav'));
  $('#pct').textContent=Math.round(dn/LS.length*100)+' %';$('#pcs').textContent=`${dn} de ${LS.length} lecciones completadas`;$('#pbar').style.width=dn/LS.length*100+'%';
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
  const cmp=L.useComp&&L.comp&&!L.fAct,alt=!cmp&&L.useAlt&&L.alt,cur=L.fAct&&L.falla.rungs?L.falla:cmp?{rungs:compRungs()}:alt?L.alt:L;if(L.sym0===undefined)L.sym0=L.sym;L.sym=(cmp&&L.comp.sym)||(alt&&L.alt.sym)||(L.fAct&&L.falla.sym)||L.sym0;rungs=cur.rungs||L.rungs;if(L.blocks0===undefined)L.blocks0=L.blocks;L.blocks=(alt&&L.alt.blocks)||L.blocks0;if(L.obs0===undefined)L.obs0=L.obs;L.obs=(alt&&L.alt.obs)||L.obs0;bare=!!(alt&&L.alt.bare);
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
  <div class="lab"><div class="ed"><div class="tb"><button id="run" data-k="${K(()=>!run)}" data-c="go" data-v="${V(()=>run?'Pausa':'RUN')}"></button><button id="step" title="Pausa la CPU y ejecuta un solo ciclo (${L.cyc||100} ms)">1 ciclo</button>${L.stopBtn?'<button id="stop" title="Pasa la CPU a STOP: deja de ejecutar el programa">STOP</button>':''}<button id="rst" title="Pasa la CPU de STOP a RUN: se borra lo no remanente">Reiniciar CPU</button>${L.useComp&&L.comp&&!L.fAct?'<span class="cptag">Tu programa: completar el segmento</span>':L.fAct?'<span class="cptag">Falla de prueba activa</span>':L.alt?`<label><input type="checkbox" id="alt"${L.useAlt?' checked':''}>${esc(L.alt.label)}</label>`:''}<span class="cyc" data-v="${V(()=>`Ciclo ${cyc} · ${(simT/1000).toFixed(1).replace('.',',')} s`)}"></span></div><div class="segs">${segsHTML()}</div></div>
  <div class="side">${bench()}${L.falla?`<div class="box flb" id="flb">${fallaHTML()}</div>`:''}${L.comp?`<div class="box flb cpb" id="cpb">${compHTML()}</div>`:''}<div class="box msb"><h3>Misiones <span class="mc" data-v="${V(()=>mDone(L).length+' de '+L.ms.length)}"></span></h3><ul class="ms" id="ms">${L.ms.map((m,i)=>`<li data-i="${i}" class="${mDone(L).includes(i)?'ok':''}"><i>${mDone(L).includes(i)?'✓':''}</i><span>${m[0]}</span></li>`).join('')}</ul><div class="done" id="done" hidden><span>Lección completada</span>${LS[ix+1]?`<a href="#${LS[ix+1].id}">Siguiente: ${esc(LS[ix+1].n)}</a>`:''}</div></div></div>
  <div class="ins${insMin&&collapsible.matches?' min':''}"><div class="tabs" role="tablist"><button data-tab="obs" role="tab" class="${tab==='obs'?'cur':''}">${hasDB?'Observación y DB':'Tabla de observación'}</button><button data-tab="trc" role="tab" class="${tab==='trc'?'cur':''}">Diagrama de tiempos</button><button class="mn" id="mn" aria-expanded="${!insMin}">${insMin?'Mostrar panel':'Minimizar panel'}</button></div><div class="panes" data-tab="${tab}"><div class="pane obs"><h4 class="pt">${hasDB?`<span class="ov"><button data-ov="var" class="${obsView==='var'?'cur':''}">Tabla de observación</button><button data-ov="db" class="${obsView==='db'?'cur':''}">Bloques de datos</button></span>`:'Tabla de observación'}</h4>${hasDB?'':''}<div class="ovp" data-ov="${obsView}"><div class="ovv"><table class="wt"><tr><th>Nombre</th><th>Dirección</th><th>Tipo</th><th data-medida="text-align:right">Valor</th></tr>${rows.map(r=>`<tr title="${esc(r[5])}"><td>${esc(r[0])}</td><td><code>${r[1]}</code></td><td>${r[2]}</td><td class="v" data-k="${K(r[4])}" data-v="${V(r[3])}"></td></tr>`).join('')}</table></div>${hasDB?`<div class="ovd">${dbView()}</div>`:''}</div></div><div class="pane trp"><h4 class="pt">Diagrama de tiempos</h4><div class="fig" data-medida="height:${sig.length*34+30}px"><svg id="trs"></svg></div></div></div></div></div>
  <div class="dock" aria-label="Acceso rápido a entradas y salidas">${L.ins.length?`<div class="di">${L.ins.filter(b=>b.k==='sel').map(b=>`<span class="dsel">${b.pos.map((p,j)=>`<button data-sel="${L.ins.indexOf(b)}|${j}" data-k="${K(()=>b.p===j)}" data-c="cur">${esc(p)}</button>`).join('')}</span>`).join('')}${L.ins.filter(b=>b.k!=='sens'&&b.k!=='sel').map(b=>`<button class="db ${b.k==='switch'?(b.c==='emg'?'r':'dsw'):b.c}" data-in="${b.t}" data-k="${K(()=>b.on)}" data-c="dn">${esc(b.n)}</button>`).join('')}</div>`:''}<div class="dq">${L.outs.filter((q,i,a)=>a.findIndex(z=>z.t===q.t)===i).map(q=>`<span><i data-k="${K(()=>!!get(q.t))}" data-medida="--lc:${LC[q.c]||'#3cff6a'}"></i>${esc(q.n)}</span>`).join('')}</div></div>
  <div class="cols"><div class="th">${th}<div class="note"><b>En TIA Portal</b>${L.tia}</div><div class="note bad"><b>Error típico</b>${L.err}${L.alt?`<small class="alth">Pruébalo en el simulador: marca la casilla «${esc(L.alt.label)}», arriba del programa.</small>`:''}</div></div>
  <div><div class="box"><h3>Comprueba lo aprendido</h3>${L.q.map((q,i)=>`<div class="q" data-q="${i}"><p>${q[0]}</p>${qOrd(L.id,i,q[1].length).map(j=>`<button data-o="${j}" class="${qDone(L)[i]&&j===q[2]?'yes':''}">${q[1][j]}</button>`).join('')}<p class="ex"${qDone(L)[i]?'':' hidden'}>${q[3]}</p></div>`).join('')}</div></div></div>
  ${L.shot?`<section class="real"><h3>Así se ve en TIA Portal <small>${esc(L.shot.sub)}</small></h3><div class="rg"><figure>${[].concat(L.shot.src).map((u,i)=>`<button data-zoom="${u}" class="shv"${i?' hidden':''} aria-label="Ampliar captura"><img src="${u}" alt="${esc(L.shot.alt)}" loading="lazy"></button>`).join('')}${[].concat(L.shot.src).length>1?`<div class="shs" role="tablist">${[].concat(L.shot.src).map((u,i)=>`<button data-shv="${i}" class="${i?'':'cur'}">${esc((L.shot.views||[])[i]||'Vista '+(i+1))}</button>`).join('')}</div>`:''}<figcaption>Captura real de TIA Portal ${L.shot.v||CURSO.ver} · clic para ampliar</figcaption></figure><ol>${L.shot.pts.map(p=>`<li>${p}</li>`).join('')}</ol></div></section>`:''}
  <div class="nx"><button type="button" data-abrir-avance>Mi avance y curso completo →</button>${LS[ix-1]?`<a href="#${LS[ix-1].id}">← ${esc(LS[ix-1].n)}</a>`:'<span></span>'}${LS[ix+1]?`<a href="#${LS[ix+1].id}">${esc(LS[ix+1].n)} →</a>`:''}</div>
  <p class="foot">Simulador didáctico: reproduce la lógica y la visualización de ${CURSO.sim}, no sustituye a PLCSIM ni a una CPU real. Para completar la lección, cumple las misiones y acierta las cuatro preguntas. Puedes guardar un archivo de progreso desde «Mi avance».</p><p class="foot">Material de uso personal del alumno: prohibida su copia, reventa o distribución. © 2026 BOJ Automatización &amp; Control. Curso independiente, sin relación con Siemens AG. ${CURSO.marcas} son marcas registradas de Siemens AG; las capturas de pantalla se muestran con fines educativos.</p>`;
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
    obs:()=>obsView,stop:()=>!!CPUSTOP,gr:()=>GR,cyc:()=>L.cyc,ret:(d,v)=>{const db=(L.dbs||[]).find(x=>x.n===d);const x=db&&db.vars.find(y=>y.n===v);return!!(x&&x.ret)},err:()=>rungs.some(r=>JSON.stringify(r.l,(k,v)=>k==='_s'||k==='_g'?undefined:v).includes('"_err":true'))};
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
function checkDone(){const d=$('#done');if(d)d.hidden=!isDone(L);nav()}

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
  else if(t.id==='mn'){insMin=!insMin;try{localStorage.setItem('boj-min',insMin?'1':'0')}catch(e){}const p=$('.ins');p.classList.toggle('min',insMin);t.textContent=insMin?'Mostrar panel':'Minimizar panel';t.setAttribute('aria-expanded',String(!insMin));if(!insMin){p.querySelector('.panes').dataset.tab=tab;drawTrace()}}
  else if(t.dataset.tab){if(insMin)$('#mn').click();tab=t.dataset.tab;try{localStorage.setItem('boj-tab',tab)}catch(e){}$('.panes').dataset.tab=tab;document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('cur',x.dataset.tab===tab));drawTrace()}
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
  else if(t.dataset.cpon!=null){if(L.fAct&&+t.dataset.cpon){toast('Primero encuentra y repara la falla de prueba');return}L.useComp=!!+t.dataset.cpon;L.useAlt=false;L.mem.cRes=null;const y=scrollY;render();scrollTo(0,y);toast(L.useComp?'Programa con huecos cargado en la CPU: complétalo y pruébalo':'Programa de la lección cargado en la CPU')}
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
  if(l.id==='puesta-marcha')i--;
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
  return o+`<p class="cpi">Arriba está tu programa, ya cargado en la CPU: pruébalo con las entradas mientras lo completas.${Cm.pista?' '+Cm.pista:''}</p><div class="cpbt"><button type="button" class="flbtn" data-cpt="1">Comprobar</button><button type="button" class="cpoff" data-cpon="0">Volver al programa de la lección</button></div>${m.cRes?`<p class="fl2 ${m.cRes.ok?'ok':'bad'}">${m.cRes.t}</p>`:''}`}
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
document.addEventListener('click',e=>{if(!e.target.closest('[data-thm]'))return;const t=thmNow()==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.setItem('boj-tema',t)}catch(x){}thmLabel()});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',thmLabel);
thmLabel();

// Campo numérico de una señal simulada: al confirmar, muestra el valor que realmente usa el simulador (ya limitado a su rango)
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.ana==null||!L||!L.ana)return;const a=L.ana[+t.dataset.ana];if(a&&t.type==='number'&&+t.value!==a.v){t.value=a.v;toast('Fuera de rango: el valor queda en '+String(a.v).replace('.',','))}});


window.bojModulo?.({
  slug: "tia-portal",
  lecciones:LS.map(l=>({id:l.id,titulo:l.n})), total: 23,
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
  menuToggle.addEventListener("click", () => {
    const expanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!expanded));
    menuToggle.textContent = expanded ? "Mostrar lecciones" : "Ocultar lecciones";
  });

  const nav = document.getElementById("nav");
  menuToggle.addEventListener("click", () => {
    if (menuToggle.getAttribute("aria-expanded") !== "true") return;
    const active = nav.querySelector("a.cur");
    if (!active) return;
    const menuBox = nav.getBoundingClientRect();
    const lessonBox = active.getBoundingClientRect();
    if (lessonBox.top < menuBox.top || lessonBox.bottom > menuBox.bottom) {
      nav.scrollTop += lessonBox.top - menuBox.top - 10;
    }
  });
  nav.addEventListener("click", (event) => {
    if (!event.target.closest('a[href^="#"]') || menuToggle.getAttribute("aria-expanded") !== "true") return;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.textContent = "Mostrar lecciones";
    if (event.detail === 0) menuToggle.focus({ preventScroll: true });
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
