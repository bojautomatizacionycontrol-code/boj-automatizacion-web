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

/* ---------- lecciones: módulo A · Del nivel 2 al nivel 3 ---------- */
const G=[["Del nivel 2 al nivel 3", 2]];
const IMG={"tia-arquitectura": "/muestras/tia-portal-nivel-3/modulo-1-img/tia-arquitectura.jpg", "tia-s7-1500": "/muestras/tia-portal-nivel-3/modulo-1-img/tia-s7-1500.jpg"};
const LS=[];
const CPU1511='CPU 1511-1 PN · DI 16 · DQ 16 · entrenador PLC';

/* 1 · Arquitectura: una sola decisión por salida */
const est=(dos)=>[
 {t:'Marcha del automático',c:'Orden del operador (flanco de Marcha) + permiso (Paro sin presionar) = estado Auto',l:[PAR(P('I0.0','M10.1'),NO('Estacion.Auto')),NO('I0.1')],o:[C('Estacion.Auto')]},
 {t:'Paso 0 → 10: llegó una botella',l:[NO('Estacion.Auto'),CMP('==','Estacion.Paso','0'),NO('I0.2'),MOVE('10','Estacion.Paso')],o:[]},
 {t:'Paso 10 → 20: botella llena',l:[NO('Estacion.Auto'),CMP('==','Estacion.Paso','10'),NO('I0.3'),MOVE('20','Estacion.Paso')],o:[]},
 {t:'Paso 20 → 0: la botella salió',l:[NO('Estacion.Auto'),CMP('==','Estacion.Paso','20'),NC('I0.2'),MOVE('0','Estacion.Paso')],o:[]},
 {t:'Sin automático, la secuencia vuelve al paso 0',l:[NC('Estacion.Auto'),MOVE('0','Estacion.Paso')],o:[]},
 ...(dos?[
 {t:'Cinta en transporte',c:'Error típico: la misma salida escrita en dos segmentos',l:[NO('Estacion.Auto'),CMP('==','Estacion.Paso','0')],o:[C('Q0.0')]},
 {t:'Cinta en evacuación',c:'Este segmento se ejecuta después y pisa lo que decidió el anterior',l:[NO('Estacion.Auto'),CMP('==','Estacion.Paso','20')],o:[C('Q0.0')]}]:[
 {t:'Salida: cinta',c:'Una sola bobina, con todas las condiciones a la vista: Auto y los pasos en los que la cinta se mueve',l:[NO('Estacion.Auto'),PAR(CMP('==','Estacion.Paso','0'),CMP('==','Estacion.Paso','20'))],o:[C('Q0.0')]}]),
 {t:'Salida: válvula de llenado',l:[NO('Estacion.Auto'),CMP('==','Estacion.Paso','10'),NC('I0.3')],o:[C('Q0.1')]},
 {t:'Salida: piloto de automático',l:[NO('Estacion.Auto')],o:[C('Q0.2')]}];
LS.push({id:'arquitectura',n:'Arquitectura de planta',title:'Arquitectura de un proyecto de planta: orden, permiso, estado y una sola decisión por salida',cpu:CPU1511,
key:'En una máquina real conviven cuatro tipos de datos: las órdenes del operador, las lecturas del campo, los estados internos del programa y las órdenes a los actuadores. Si los separas y cada salida se decide en un solo lugar, cualquier falla se diagnostica leyendo de izquierda a derecha.',
sym:{'I0.0':['Marcha','Pulsador NA de marcha del automático'],'I0.1':['Paro_OK','Pulsador NC de paro (1 = sin presionar)'],'I0.2':['Sensor_botella','Sensor de presencia de botella bajo la válvula'],'I0.3':['Nivel_lleno','Sensor de nivel: la botella está llena'],
  'Q0.0':['Cinta','Contactor del motor de la cinta'],'Q0.1':['Valvula','Electroválvula de llenado'],'Q0.2':['Piloto_auto','Piloto verde: automático en marcha'],'M10.1':['Flanco_marcha','Memoria del flanco de Marcha']},
dbs:[{n:'Estacion',vars:[dv('Auto','Bool',0,false,'Estado: ciclo automático habilitado'),dv('Paso','Int',0,false,'Estado: 0 transporte · 10 llenado · 20 evacuación')]}],
rungs:est(false),alt:{label:'Ver con la cinta escrita en dos segmentos',rungs:est(true)},
steps:{t:'Estacion.Paso',s:[[0,'Transporte: la cinta trae una botella','Sensor_botella = 1'],[10,'Llenado: cinta parada, válvula abierta','Nivel_lleno = 1'],[20,'Evacuación: la cinta saca la botella','Sensor_botella = 0']]},
ins:[pb('I0.0','Marcha','g'),pb('I0.1','Paro','r',{wire:'NC'}),sw('I0.2','Sensor botella'),sw('I0.3','Nivel lleno')],
outs:[motor('Q0.0','Cinta'),lamp('Q0.1','Válvula','b'),lamp('Q0.2','Automático','g')],
trace:['I0.0','Estacion.Auto','I0.2','I0.3','Q0.0','Q0.1'],watch:['Estacion.Paso'],amax:{'Estacion.Paso':[0,20]},
ms:[['Da <b>Marcha</b> y lleva una botella por los tres pasos con los interruptores <b>Sensor botella</b> y <b>Nivel lleno</b>, hasta volver al paso 0',h=>{const p=h.g('Estacion.Paso');if(h.alt||!h.v('Estacion.Auto')){h.m.a=h.m.b=0;return false}if(p===10)h.m.a=1;if(h.m.a&&p===20)h.m.b=1;return!!h.m.b&&p===0&&h.v('Estacion.Auto')}],
 ['Durante el llenado (paso 10), pausa la CPU y comprueba en la tabla: <b>Auto = TRUE</b>, <b>Cinta = FALSE</b>, <b>Válvula = TRUE</b>. La cinta parada es correcta',h=>!h.alt&&h.paused&&h.g('Estacion.Paso')===10&&h.v('Estacion.Auto')&&!h.v('Q0.0')&&h.v('Q0.1')],
 ['Mantén <b>Marcha</b> fijada, presiona y suelta <b>Paro</b>: el automático no vuelve solo, hace falta un flanco nuevo de Marcha',h=>{if(h.alt||!h.b('I0.0').lock){h.m.s=0;return false}if(!h.v('I0.1'))h.m.s=1;return!!h.m.s&&h.v('I0.1')&&!h.v('Estacion.Auto')&&h.d('I0.1')>1500}],
 ['Marca «Ver con la cinta escrita en dos segmentos»: con <b>Auto</b> activo y en el paso 0, la cinta no arranca',h=>h.alt&&h.v('Estacion.Auto')&&h.g('Estacion.Paso')===0&&!h.v('Q0.0')&&h.d('Estacion.Auto')>1500]],
q:[['Auto = TRUE, Paso = 10 y Cinta = FALSE. ¿Qué describe?',['Un llenado normal: la botella tiene que estar quieta','Una falla del motor de la cinta','Que el automático se cortó'],0,'En el paso 10 la cinta no tiene orden. Antes de buscar una falla en el motor, se lee el estado: Paso dice qué trabajo está haciendo la estación.'],
 ['El operador presiona Marcha y Auto no se activa. ¿Qué miras primero?',['Si la bobina de la cinta tiene tensión','El permiso: si Paro está liberado, y si hubo un flanco nuevo de Marcha','El contador de botellas'],1,'La cadena es orden → permiso → estado → salida. Si el estado no aparece, el problema está antes: en la orden o en el permiso.'],
 ['¿Por qué falla la versión con la cinta en dos segmentos?',['Porque TIA no acepta dos bobinas con la misma dirección','Porque el segundo segmento se ejecuta después y escribe FALSE cuando el paso no es 20, aunque el primero haya escrito TRUE','Porque la cinta queda enclavada'],1,'TIA lo compila sin error. En cada ciclo gana la última escritura: en el paso 0 el segundo segmento pone la cinta en FALSE. Es el error de doble bobina.'],
 ['¿Dónde conviene que esté el segmento que decide una salida?',['En un solo lugar, después de la lógica de estados, con todas sus condiciones','Al lado de cada transición que la necesita','En el bloque de arranque OB100'],0,'Orden fijo: primero permisos y estados, después las salidas. Quien diagnostica busca la salida y encuentra todas sus condiciones en un solo segmento.']],
th:()=>`<h3>Cuatro tipos de datos, cuatro preguntas de diagnóstico</h3><p>En el nivel 2 armaste secuencias, modos y alarmas. En el nivel 3 el objetivo cambia: que el programa se pueda <b>poner en marcha, diagnosticar y mantener</b> en una planta. Todo empieza por separar los datos según quién los decide.</p>
<table class="tbl2"><tr><th>Tipo</th><th>En esta estación</th><th>Pregunta de diagnóstico</th></tr>
<tr><td><b>Orden</b> del operador</td><td><code>Marcha</code></td><td>¿Hubo una solicitud nueva?</td></tr>
<tr><td><b>Lectura</b> del campo</td><td><code>Paro_OK</code>, <code>Sensor_botella</code>, <code>Nivel_lleno</code></td><td>¿Qué leyó la CPU en este ciclo?</td></tr>
<tr><td><b>Estado</b> interno</td><td><code>"Estacion".Auto</code>, <code>"Estacion".Paso</code></td><td>¿Qué trabajo está habilitado ahora?</td></tr>
<tr><td><b>Orden</b> al actuador</td><td><code>Cinta</code>, <code>Valvula</code></td><td>¿Qué autoriza el paso actual?</td></tr></table>
<p>Fíjate que <code>Marcha</code> nunca enciende la cinta directamente. Marcha pide, el permiso autoriza, el estado <b>Auto</b> se enclava y el número de <b>Paso</b> decide qué actuador trabaja. Por eso, con Marcha presionada y la cinta quieta, la primera pregunta no es «¿se quemó el motor?» sino «¿en qué paso está?».</p>
<h3>Una sola decisión final por salida</h3><p>Cada salida se escribe en <b>un solo segmento</b>, que reúne la habilitación (Auto) y los pasos en los que el actuador trabaja. Si dos segmentos escriben la misma salida, TIA compila sin quejarse, pero en cada ciclo gana el último. Activa «Ver con la cinta escrita en dos segmentos» y compruébalo: en el paso 0 el segundo segmento pisa al primero.</p>
<div class="note"><b>Orden y salida no son lo mismo</b><code>Cinta = TRUE</code> en la tabla de observación es la orden del programa. No prueba que el motor gire: para eso hace falta una realimentación (contacto auxiliar del contactor, encoder, sensor). En el módulo de puesta en marcha vas a probar orden y realimentación por separado.</div>
<h3>El orden dentro de Main</h3><ol><li><b>Permisos y estados</b>: Auto, modo, fallas.</li><li><b>Transiciones</b> de la secuencia.</li><li><b>Salidas</b>, una por segmento.</li></ol>
<p>Cuando el programa crece, cada equipo (cinta, válvula, bomba) se encapsula en un <b>FB con su DB de instancia</b>, como en el nivel 2: el mismo FB se llama una vez por equipo y cada llamada guarda su propio estado. La regla de una sola decisión por salida sigue valiendo adentro de cada FB.</p>`,
tia:'Para encontrar todos los lugares donde se escribe una salida, selecciona el operando y abre <b>Referencias cruzadas</b> (F11). Si una bobina aparece dos veces, TIA no da error al compilar: la vista de referencias cruzadas es la que lo delata. En S7-1500 puedes además activar <b>Propiedades del bloque → Atributos → Comprobación IEC</b> para que el compilador sea más estricto con los tipos.',
err:'Escribir la misma salida en varios segmentos «porque así es más fácil de leer». Funciona mientras se prueba un paso por vez, y falla en la planta cuando dos condiciones coinciden: el último segmento gana siempre, en silencio.'});

/* 2 · Pasar a S7-1500 y probar sin máquina */
const mapa=(fis,sim,dest,txt)=>({t:'Mapeo de entradas: '+txt,c:'Con Modo_sim = 0 se lee la entrada física; con Modo_sim = 1, la señal simulada',l:[PAR([NC('I0.4'),NO(fis)],[NO('I0.4'),NO(sim)])],o:[C(dest)]});
LS.push({id:'s7-1500',n:'S7-1500 y simulación',title:'Pasar a S7-1500 y probar el programa sin la máquina: mapeo de entradas y simulación de proceso',cpu:CPU1511,
key:'Antes de llegar a la planta, el programa se prueba en S7-PLCSIM. Para que la secuencia avance sin sensores reales, los integradores separan la lectura de entradas en un «mapeo» y agregan una simulación del proceso que se activa con un solo bit.',
sym:{'I0.0':['Marcha','Pulsador NA de marcha'],'I0.1':['Paro_OK','Pulsador NC de paro (1 = sin presionar)'],'I0.2':['Sensor_botella','Sensor físico de botella'],'I0.3':['Nivel_lleno','Sensor físico de nivel'],'I0.4':['Modo_sim','Selector con llave: simulación de proceso (solo en puesta en marcha)'],
  'Q0.0':['Cinta','Contactor de la cinta'],'Q0.1':['Valvula','Electroválvula de llenado'],'Q0.2':['Aviso_simulacion','Baliza ámbar: el programa usa señales simuladas'],'M10.1':['Flanco_marcha','Memoria del flanco de Marcha']},
dbs:[{n:'Estacion',vars:[dv('Auto','Bool',0,false,'Ciclo automático habilitado'),dv('Paso','Int',0,false,'0 transporte · 10 llenado · 20 evacuación')]},
 {n:'Entradas',vars:[dv('Sensor','Bool',0,false,'Sensor de botella que usa la lógica'),dv('Lleno','Bool',0,false,'Nivel lleno que usa la lógica')]},
 {n:'Simulacion',vars:[dv('Sensor','Bool',0,false,'Sensor de botella simulado'),dv('Lleno','Bool',0,false,'Nivel lleno simulado')]}],
rungs:[mapa('I0.2','Simulacion.Sensor','Entradas.Sensor','sensor de botella'),mapa('I0.3','Simulacion.Lleno','Entradas.Lleno','nivel lleno'),
 {t:'Marcha del automático',l:[PAR(P('I0.0','M10.1'),NO('Estacion.Auto')),NO('I0.1')],o:[C('Estacion.Auto')]},
 {t:'Paso 0 → 10',c:'La lógica ya no lee %I0.2: lee "Entradas".Sensor',l:[NO('Estacion.Auto'),CMP('==','Estacion.Paso','0'),NO('Entradas.Sensor'),MOVE('10','Estacion.Paso')],o:[]},
 {t:'Paso 10 → 20',l:[NO('Estacion.Auto'),CMP('==','Estacion.Paso','10'),NO('Entradas.Lleno'),MOVE('20','Estacion.Paso')],o:[]},
 {t:'Paso 20 → 0',l:[NO('Estacion.Auto'),CMP('==','Estacion.Paso','20'),NC('Entradas.Sensor'),MOVE('0','Estacion.Paso')],o:[]},
 {t:'Sin automático, paso 0',l:[NC('Estacion.Auto'),MOVE('0','Estacion.Paso')],o:[]},
 {t:'Salida: cinta',l:[NO('Estacion.Auto'),PAR(CMP('==','Estacion.Paso','0'),CMP('==','Estacion.Paso','20'))],o:[C('Q0.0')]},
 {t:'Salida: válvula',l:[NO('Estacion.Auto'),CMP('==','Estacion.Paso','10'),NC('Entradas.Lleno')],o:[C('Q0.1')]},
 {t:'Aviso de simulación activa',c:'Nadie debe confundir una máquina simulada con una que funciona',l:[NO('I0.4')],o:[C('Q0.2')]},
 {t:'Simulación: llega una botella',c:'Planta simulada: 2 s de cinta en el paso 0 equivalen a que llegue una botella',l:[NO('I0.4'),NO('Q0.0'),CMP('==','Estacion.Paso','0'),BOX('TON','T_llegada',{pt:2000})],o:[S('Simulacion.Sensor')]},
 {t:'Simulación: la botella sale',l:[NO('I0.4'),NO('Q0.0'),CMP('==','Estacion.Paso','20'),BOX('TON','T_salida',{pt:1500})],o:[R('Simulacion.Sensor')]},
 {t:'Simulación: la botella se llena',c:'3 s de válvula abierta llenan la botella',l:[NO('I0.4'),NO('Q0.1'),BOX('TON','T_llenado',{pt:3000})],o:[C('Simulacion.Lleno')]}],
steps:{t:'Estacion.Paso',s:[[0,'Transporte','"Entradas".Sensor'],[10,'Llenado','"Entradas".Lleno'],[20,'Evacuación','sensor libre']]},
ins:[pb('I0.0','Marcha','g'),pb('I0.1','Paro','r',{wire:'NC'}),sw('I0.2','Sensor botella'),sw('I0.3','Nivel lleno'),sw('I0.4','Modo simulación')],
outs:[motor('Q0.0','Cinta'),lamp('Q0.1','Válvula','b'),lamp('Q0.2','Simulación activa','a')],
trace:['I0.4','Entradas.Sensor','Entradas.Lleno','Q0.0','Q0.1'],watch:['Estacion.Paso'],dbFirst:true,
ms:[['Activa <b>Modo simulación</b> y da <b>Marcha</b>: la estación tiene que completar 2 botellas sola, sin tocar los sensores',h=>{const p=h.g('Estacion.Paso');if(h.m.lp===20&&p===0&&h.v('I0.4'))h.m.n=(h.m.n||0)+1;h.m.lp=p;return(h.m.n||0)>=2}],
 ['Con la simulación activa y la estación en el paso 0, enciende el interruptor físico <b>Sensor botella</b>: <code>%I0.2</code> cambia, pero <code>"Entradas".Sensor</code> no le hace caso',h=>h.v('I0.4')&&h.v('I0.2')&&h.g('Estacion.Paso')===0&&!h.v('Entradas.Sensor')&&h.d('I0.2')>800],
 ['Desactiva la simulación y, con el automático en marcha, haz un ciclo completo a mano con los interruptores: llenado, evacuación y la botella que sale',h=>{if(h.v('I0.4')||!h.v('Estacion.Auto')){h.m.c=0;return false}const p=h.g('Estacion.Paso');if(p===10&&!h.m.c)h.m.c=1;if(h.m.c===1&&p===20)h.m.c=2;return h.m.c===2&&p===0}]],
q:[['¿Por qué la lógica lee <code>"Entradas".Sensor</code> en lugar de <code>%I0.2</code>?',['Porque una entrada física no se puede usar en una comparación','Para poder cambiar el origen de la señal (física o simulada) en un solo lugar, sin tocar la lógica','Porque es más rápido'],1,'El mapeo concentra la lectura del campo. Si mañana el sensor pasa a otra entrada o a un módulo remoto, se cambia un segmento y la lógica queda igual.'],
 ['¿Qué diferencia hay entre la CPU 1214C de los niveles anteriores y la 1511-1 PN?',['La 1511 no tiene entradas ni salidas integradas: se agregan módulos en el rack','La 1511 no se programa en LAD','Son iguales, solo cambia el nombre'],0,'La S7-1500 es modular: la CPU va en el rack con módulos de entradas y salidas al lado. Por eso la dirección de cada señal depende de cómo configures los módulos.'],
 ['¿Para qué sirve la baliza «Simulación activa»?',['Para nada: es solo un adorno del simulador','Para que nadie en la planta confunda una máquina simulada con una que responde a sus sensores reales','Para reemplazar al piloto de automático'],1,'Con la simulación activa, la máquina «ve» botellas que no existen. Debe ser imposible olvidarlo: baliza, mensaje en la HMI y, en muchas plantas, un selector con llave.'],
 ['Migras un proyecto de una 1214C a una 1511. ¿Qué herramienta usas en TIA?',['Borrar el dispositivo y copiar los bloques a mano','Cambiar dispositivo, en el menú contextual de la CPU','Exportar a Excel'],1,'«Cambiar dispositivo» conserva el programa, las variables y la configuración compatible. Después se revisan las direcciones de E/S y las funciones que la nueva CPU maneja distinto.']],
th:()=>`<h3>Lo que cambia al pasar a S7-1500</h3><table class="tbl2"><tr><th></th><th>S7-1200 (1214C)</th><th>S7-1500 (1511-1 PN)</th></tr>
<tr><td>Entradas y salidas</td><td>14 DI / 10 DQ / 2 AI integradas</td><td>Ninguna integrada: módulos DI, DQ, AI, AQ en el rack</td></tr>
<tr><td>Lenguajes</td><td>LAD, FBD, SCL</td><td>LAD, FBD, SCL, STL y <b>GRAPH</b></td></tr>
<tr><td>Diagnóstico</td><td>Búfer y LED</td><td>Además, display en el frente y <b>ProDiag</b></td></tr>
<tr><td>Simulación</td><td colspan="2">S7-PLCSIM V20 simula las dos familias</td></tr></table>
<p>El programa LAD que ya sabes escribir funciona igual. Lo que cambia es la arquitectura del equipo, y aparecen herramientas que en la 1200 no existen: GRAPH y ProDiag tienen sus propios módulos en este curso.</p>
<h3>Probar sin máquina: mapeo y simulación</h3><p>En PLCSIM puedes forzar entradas desde una tabla, pero una secuencia larga se vuelve tediosa: cada botella son tres cambios a mano y en el orden correcto. La técnica profesional tiene dos partes:</p>
<ol><li><b>Mapeo de entradas.</b> Cada señal del campo se lee en un solo segmento y se copia a un DB (<code>"Entradas"</code>). La lógica lee el DB, nunca la entrada física.</li><li><b>Simulación de proceso.</b> Unos pocos segmentos imitan a la máquina: si la cinta corre 2 s, «llega» una botella; si la válvula está abierta 3 s, la botella «se llena». Solo trabajan con <code>Modo_sim = 1</code>.</li></ol>
<p>Con un bit cambias entre la máquina real y la simulada, y la lógica es exactamente la misma que vas a cargar en la planta.</p>
<div class="note"><b>La simulación no viaja a la planta encendida</b>Antes de la puesta en marcha real, <code>Modo_sim</code> tiene que quedar en 0 y, mejor aún, bloqueado: un selector con llave, una contraseña en la HMI o un bit que solo se escribe desde la PG. En el acta de entrega se deja constancia.</div>`,
tia:'Para migrar: clic derecho sobre la CPU → <b>Cambiar dispositivo</b> y elige la 1511-1 PN. Después agrega los módulos de E/S desde el catálogo y revisa sus direcciones en la <b>Vista de dispositivos</b>. Para probar, inicia la simulación con el botón <b>Iniciar simulación</b> de la barra de herramientas: TIA abre S7-PLCSIM V20 y carga el programa. En PLCSIM, la <b>tabla SIM</b> permite modificar entradas y observar cualquier variable.',
err:'Dejar la simulación de proceso activa (o un forzado olvidado) al conectar la máquina real. La secuencia avanza con señales que no existen y la máquina se mueve sin que nadie lo espere. Por eso la baliza y el bloqueo del bit de simulación no son opcionales.'});

const SHOT=(id,s)=>{const L=LS.find(l=>l.id===id);if(L)L.shot=s};

SHOT('arquitectura',{src:IMG["tia-arquitectura"],
 sub:'Referencias cruzadas del PLC de la lección 1',alt:'Vista Cross-references de TIA Portal V20 con las variables Cinta, Valvula y Piloto_auto, cada una con un único acceso Write',
 pts:['Se abre seleccionando el PLC en el árbol y presionando <b>F11</b>: <b>Cross-references</b> (Referencias cruzadas).',
  'Cada variable muestra dónde se usa (<b>@Main ► Program code</b>) y la columna <b>Access</b> (Acceso): <b>Read</b> (lectura) o <b>Write</b> (escritura).',
  '<b>Cinta</b>, <b>Valvula</b> y <b>Piloto_auto</b> tienen un único <b>Write</b>: una sola decisión por salida. Una salida con dos Write es una doble bobina, aunque el compilador no diga nada.',
  '<b>Estacion [DB1]</b> está plegado con el triángulo: al desplegarlo ves quién lee y quién escribe Auto y Paso.',
  'En el proyecto de ejemplo el OB1 está escrito en SCL, por eso aparecen las temporales <code>rlo1</code>…<code>rlo5</code>. En tu versión LAD no las tendrás, pero la vista se lee igual.']});

SHOT('s7-1500',{src:IMG["tia-s7-1500"],
 sub:'CPU 1511-1 PN con sus cuatro módulos de E/S',alt:'Vista de dispositivos de TIA Portal V20: rack con la CPU 1511-1 PN y los módulos DI 16, DQ 16, AI 8 y AQ 4, y la vista general con sus direcciones',
 pts:['<b>Device view</b> (Vista de dispositivos): la CPU va siempre en el slot 1 y los módulos DI 16, DQ 16, AI 8 y AQ 4 en los slots 2 a 5. Se arrastran desde <b>Hardware catalog</b> (Catálogo de hardware).',
  'El slot 0 queda libre para una fuente de alimentación <b>PS</b> del rack, que es opcional.',
  '<b>Device overview</b> (Vista general de dispositivos), a la derecha: las columnas <b>I address</b> y <b>Q address</b> dan las direcciones. La DI ocupa 0…1 (<code>%I0.0</code> a <code>%I1.7</code>) y la DQ también 0…1.',
  'Las analógicas se movieron a 64 escribiendo en la celda: AI en 64…79 (<code>%IW64</code> a <code>%IW78</code>) y AQ en 64…71. Así no se mezclan con las digitales si después agregas módulos.']});

const IECT={TON_TIME:[['IN','Bool'],['PT','Time'],['Q','Bool'],['ET','Time']],TOF_TIME:[['IN','Bool'],['PT','Time'],['Q','Bool'],['ET','Time']],TP_TIME:[['IN','Bool'],['PT','Time'],['Q','Bool'],['ET','Time']],
  R_TRIG:[['CLK','Bool'],['Q','Bool'],['STAT_BIT','Bool']],F_TRIG:[['CLK','Bool'],['Q','Bool'],['STAT_BIT','Bool']],CTU_INT:[['CU','Bool'],['R','Bool'],['PV','Int'],['Q','Bool'],['CV','Int']]};

let GR=null, INSTT={};
const HZ=[10,5,2.5,2,1.25,1,0.625,0.5];
const KEY='boj-m1-tia-portal-nivel-3';
/* ---------- estado ---------- */
let tab='obs',insMin=false,obsView='var';try{insMin=localStorage.getItem('boj-min')==='1'}catch(e){}
try{tab=localStorage.getItem('boj-tab')||'obs'}catch(e){}
const panelRange=matchMedia('(min-width:1101px) and (max-width:1559px)');
panelRange.addEventListener('change',()=>{
  const mini=insMin&&panelRange.matches;
  document.querySelector('.ins')?.classList.toggle('min',mini);
  document.querySelector('#mn')?.setAttribute('aria-expanded',String(!mini));
  if(!mini&&L)requestAnimationFrame(drawTrace);
});
let L,rungs,tg={},since={},bx={},cyc=0,simT=0,run=true,first=true,FN=[],dyn=[],dtx=[],dwd=[],samples=[],prog={m:{},q:{},qt:{},last:''},bare=false;
let TY={},V0={},RETOF={},DBROWS=[],CALLS=[],LBL=null,dst=[],cacc=0,MAIN=null,CPUSTOP=null;
const haltNow=()=>!!CPUSTOP||!!(L.halt&&L.halt());
const progressRecord=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
function readProgress(raw){
  if(!progressRecord(raw)||!progressRecord(raw.m)||!progressRecord(raw.q))throw Error('progreso');
  const out={m:{},q:{},qt:{},last:LS.some(l=>l.id===raw.last)?raw.last:''};
  for(const l of LS){
    const {id}=l,mm=raw.m[id],qq=raw.q[id];
    if(mm!==undefined){
      if(!Array.isArray(mm)||!mm.every(i=>Number.isInteger(i)&&i>=0&&i<l.ms.length))throw Error('misiones');
      out.m[id]=[...new Set(mm)];
    }
    if(qq!==undefined){
      if(!progressRecord(qq))throw Error('preguntas');
      out.q[id]={};out.qt[id]={};
      for(const [k,v] of Object.entries(qq)){
        if(!/^[0-9]+$/.test(k)||+k>=l.q.length||typeof v!=='boolean')throw Error('pregunta');
        out.q[id][k]=v;
        const t=raw.qt?.[id]?.[k];out.qt[id][k]=Number.isSafeInteger(t)?Math.min(t,Date.now()):0;
      }
    }
  }
  return out;
}
const storedProgress=()=>{try{return readProgress(JSON.parse(localStorage.getItem(KEY)||'null'))}catch{return {m:{},q:{},qt:{},last:''}}};
prog=storedProgress();
// combina dos progresos. Misiones: cumplida en cualquiera de los dos, queda cumplida.
// Preguntas: entre pestañas manda la respuesta más reciente (prog.qt guarda la hora de cada respuesta; sin hora cuenta como la más vieja).
// Al importar un archivo (imp = true), una respuesta correcta en cualquiera de los dos queda correcta: importar nunca quita crédito.
function progMerge(a,b,imp){a.qt=a.qt||{};const bt=b.qt||{};for(const id in b.m||{}){const s=a.m[id]||(a.m[id]=[]);(b.m[id]||[]).forEach(i=>s.includes(i)||s.push(i))}
  for(const id in b.q||{}){const s=a.q[id]||(a.q[id]={}),st=a.qt[id]||(a.qt[id]={}),ot=bt[id]||{};for(const k in b.q[id]){const tb=ot[k]||0,ta=st[k]||0;
    if(imp?(!(k in s)||(b.q[id][k]&&!s[k])||(b.q[id][k]===s[k]&&tb>ta)):(!(k in s)||tb>ta)){s[k]=b.q[id][k];if(imp)st[k]=Date.now();else if(tb)st[k]=tb}}}return a}
let saveFail=false;
const save=()=>{try{progMerge(prog,storedProgress());localStorage.setItem(KEY,JSON.stringify(prog))}catch(e){if(!saveFail){saveFail=true;toast('Atención: este navegador no permite guardar el progreso. Usa «Mi avance» para no perderlo')}}};
// otra pestaña con el curso abierto guardó progreso: se suma al de esta
addEventListener('storage',e=>{
  if(e.key!==KEY||!e.newValue||!L)return;
  try{
    const old={...qDone(L)};
    progMerge(prog,readProgress(JSON.parse(e.newValue)));checkDone();
    document.querySelectorAll('#ms li').forEach(li=>{
      if(mDone(L).includes(+li.dataset.i)){li.classList.add('ok');li.firstElementChild.textContent='✓'}
    });
    document.querySelectorAll('.q[data-q]').forEach(el=>{
      const i=+el.dataset.q,ok=qDone(L)[i];if(old[i]===ok)return;
      const Q=L.q[i];
      el.querySelectorAll('[data-o]').forEach(btn=>{
        btn.classList.remove('no');btn.classList.toggle('yes',ok&&+btn.dataset.o===Q[2]);
      });
      const ex=el.querySelector('.ex');ex.hidden=!ok;ex.innerHTML=Q[3];
    });
  }catch{}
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
  let o=`<div class="bench"><div class="cpu"><div class="hd"><b>${esc(L.cpu||'CPU 1511-1 PN · entrenador PLC')}</b><span class="st" data-k="${K(()=>run&&!haltNow())}" data-c="run" data-v="${V(()=>haltNow()?'STOP':run?'RUN':'PAUSA')}"></span></div><p class="stopm" data-k="${K(()=>!!CPUSTOP)}" data-c="on" data-v="${V(()=>CPUSTOP||'')}"></p><div class="leds"><span>DI a</span>${leds('I')}</div><div class="leds"><span>DQ a</span>${leds('Q')}</div></div>`;
  if(L.outs.length)o+=`<h3>Salidas</h3><div class="ctl">${L.outs.map(q=>q.k==='lamp'?`<div><span class="lamp" data-medida="--lc:${LC[q.c]}" data-k="${K(()=>!!get(q.t))}"></span><b>${esc(q.n)}</b><small>%${q.t}</small></div>`:
    `<div><svg class="motor" viewBox="0 0 56 56" data-k="${K(()=>!!get(q.t))}" aria-label="${esc(q.n)}"><circle cx="28" cy="28" r="26" fill="#56666b" stroke="#c9d2d4" stroke-width="3"/><g class="rot">${[0,120,240].map(a=>`<path d="M28 28L24 6Q28 3 32 6Z" fill="#e8eeee" transform="rotate(${a} 28 28)"/>`).join('')}<circle cx="28" cy="28" r="5" fill="#222"/></g></svg><span hidden></span><b>${esc(q.n)}</b><small>%${q.t}</small></div>`).join('')}</div>`;
  if(L.inst)o+=`<div class="insts">${L.inst.map(instHTML).join('')}</div>`;
  if(L.steps)o+=stepsHTML();
  if(L.ins.length)o+=`<h3 data-medida="margin-top:10px">Entradas</h3><div class="ctl">${L.ins.map((b,i)=>b.k==='sel'?selHTML(b,i):b.k==='sens'?`<div><span class="sens" data-k="${K(()=>!!get(b.t))}"></span><b>${esc(b.n)}</b><small>%${b.t} · sensor</small></div>`:`<div><span data-k="${K(()=>b.lock)}" data-c="lk"><button class="${b.k==='switch'?(b.c==='emg'?'emg':'sw'):'pb '+b.c}" data-in="${b.t}" data-k="${K(()=>b.on)}" data-c="dn" aria-label="${esc(b.n)} (tecla ${i+1})"></button></span><b>${esc(b.n)}</b><small title="Contacto físico">%${b.t} · <span data-v="${V(()=>b.wire==='NC'?'NC':'NA')}"></span></small>${b.k==='push'?`<button class="mini" data-lock="${b.t}" data-k="${K(()=>b.lock)}" data-c="fx" aria-label="Fijar ${esc(b.n)}" data-v="${V(()=>b.lock?'Soltar':'Fijar')}"></button>`:''}</div>`).join('')}</div>`;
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
  let i=0,o='';G.forEach(([g,n])=>{if(!LS[i])return;o+=`<h3>${g}</h3>`;for(let k=0;k<n;k++,i++){const l=LS[i];if(!l)break;o+=`<a href="#${l.id}" class="${l===L?'cur ':''}${isDone(l)?'ok':''}"><span class="n">${isDone(l)?'✓':i+1}</span><span class="t">${esc(l.n)}</span></a>`}});
  const dn=LS.filter(isDone).length;$('#nav').innerHTML=`<div class="nh"><b>Programación en TIA Portal · Nivel 3</b><small class="by">BOJ Automatización &amp; Control</small><div class="bar"><i data-medida="width:${dn/LS.length*100}%"></i></div><small>${dn} de ${LS.length} lecciones completadas</small><button class="thm" type="button" data-thm aria-label="Cambiar entre modo claro y oscuro"></button></div>`+o;thmLabel();
  tamanoSimulador($('#nav'));
  $('#pct').textContent=Math.round(dn/LS.length*100)+' %';$('#pcs').textContent=`${dn} de ${LS.length} lecciones completadas`;$('#pbar').style.width=dn/LS.length*100+'%';
}
const mDone=l=>prog.m[l.id]||(prog.m[l.id]=[]);
const qDone=l=>prog.q[l.id]||(prog.q[l.id]={});
const isDone=l=>l.ms.every((_,i)=>mDone(l).includes(i))&&l.q.every((_,i)=>qDone(l)[i]);
function load(id){
  L=LS.find(l=>l.id===id)||LS[0];prog.last=L.id;save();CPUSTOP=null;
  L.mem={};L.view=null;if(L.cyc0===undefined)L.cyc0=L.cyc;L.cyc=L.cyc0;(L.ana||[]).forEach(a=>{if(a.v0==null)a.v0=a.v||0;a.v=a.v0;a.cut=false});L.ins.forEach(b=>{if(b.k==='sel')b.p=b.p0;b.on=false;b.lock=false;b.cutOn=false;b.wire=b.wire0||(b.wire0=b.wire)});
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
  <div class="lab"><div class="ed"><div class="tb"><button id="run" data-k="${K(()=>!run)}" data-c="go" data-v="${V(()=>run?'Pausa':'RUN')}"></button><button id="step" title="Pausa la CPU y ejecuta un solo ciclo (avanza 100 ms)">1 ciclo</button><button id="rst" title="Pasa la CPU de STOP a RUN: se borra lo no remanente">Reiniciar CPU</button>${L.alt?`<label><input type="checkbox" id="alt"${L.useAlt?' checked':''}>${esc(L.alt.label)}</label>`:''}<span class="cyc" data-v="${V(()=>`Ciclo ${cyc} · ${(simT/1000).toFixed(1).replace('.',',')} s`)}"></span></div><div class="segs">${segsHTML()}</div></div>
  <div class="side">${bench()}<div class="box msb"><h3>Misiones <span class="mc" data-v="${V(()=>mDone(L).length+' de '+L.ms.length)}"></span></h3><ul class="ms" id="ms">${L.ms.map((m,i)=>`<li data-i="${i}" class="${mDone(L).includes(i)?'ok':''}"><i>${mDone(L).includes(i)?'✓':''}</i><span>${m[0]}</span></li>`).join('')}</ul><div class="done" id="done" hidden><span>Lección completada</span>${LS[ix+1]?`<a href="#${LS[ix+1].id}">Siguiente: ${esc(LS[ix+1].n)}</a>`:''}</div></div></div>
  <div class="ins${insMin&&panelRange.matches?' min':''}"><div class="tabs" role="tablist"><button data-tab="obs" role="tab" class="${tab==='obs'?'cur':''}">${hasDB?'Observación y DB':'Tabla de observación'}</button><button data-tab="trc" role="tab" class="${tab==='trc'?'cur':''}">Diagrama de tiempos</button><button class="mn" id="mn" aria-expanded="${!insMin}">${insMin?'Mostrar panel':'Minimizar panel'}</button></div><div class="panes" data-tab="${tab}"><div class="pane obs"><h4 class="pt">${hasDB?`<span class="ov"><button data-ov="var" class="${obsView==='var'?'cur':''}">Tabla de observación</button><button data-ov="db" class="${obsView==='db'?'cur':''}">Bloques de datos</button></span>`:'Tabla de observación'}</h4>${hasDB?'':''}<div class="ovp" data-ov="${obsView}"><div class="ovv"><table class="wt"><tr><th>Nombre</th><th>Dirección</th><th>Tipo</th><th data-medida="text-align:right">Valor</th></tr>${rows.map(r=>`<tr title="${esc(r[5])}"><td>${esc(r[0])}</td><td><code>${r[1]}</code></td><td>${r[2]}</td><td class="v" data-k="${K(r[4])}" data-v="${V(r[3])}"></td></tr>`).join('')}</table></div>${hasDB?`<div class="ovd">${dbView()}</div>`:''}</div></div><div class="pane trp"><h4 class="pt">Diagrama de tiempos</h4><div class="fig" data-medida="height:${sig.length*34+30}px"><svg id="trs"></svg></div></div></div></div></div>
  <div class="dock" aria-label="Acceso rápido a entradas y salidas">${L.ins.length?`<div class="di">${L.ins.filter(b=>b.k==='sel').map(b=>`<span class="dsel">${b.pos.map((p,j)=>`<button data-sel="${L.ins.indexOf(b)}|${j}" data-k="${K(()=>b.p===j)}" data-c="cur">${esc(p)}</button>`).join('')}</span>`).join('')}${L.ins.filter(b=>b.k!=='sens'&&b.k!=='sel').map(b=>`<button class="db ${b.k==='switch'?(b.c==='emg'?'r':'dsw'):b.c}" data-in="${b.t}" data-k="${K(()=>b.on)}" data-c="dn">${esc(b.n)}</button>`).join('')}</div>`:''}<div class="dq">${L.outs.filter((q,i,a)=>a.findIndex(z=>z.t===q.t)===i).map(q=>`<span><i data-k="${K(()=>!!get(q.t))}" data-medida="--lc:${LC[q.c]||'#3cff6a'}"></i>${esc(q.n)}</span>`).join('')}</div></div>
  <div class="cols"><div class="th">${th}<div class="note"><b>En TIA Portal</b>${L.tia}</div><div class="note bad"><b>Error típico</b>${L.err}${L.alt?`<small class="alth">Pruébalo en el simulador: marca la casilla «${esc(L.alt.label)}», arriba del programa.</small>`:''}</div></div>
  <div><div class="box"><h3>Comprueba lo aprendido</h3>${L.q.map((q,i)=>`<div class="q" data-q="${i}"><p>${q[0]}</p>${qOrd(L.id,i,q[1].length).map(j=>`<button data-o="${j}" class="${qDone(L)[i]&&j===q[2]?'yes':''}">${q[1][j]}</button>`).join('')}<p class="ex"${qDone(L)[i]?'':' hidden'}>${q[3]}</p></div>`).join('')}</div></div></div>
  ${L.shot?`<section class="real"><h3>Así se ve en TIA Portal <small>${esc(L.shot.sub)}</small></h3><div class="rg"><figure>${[].concat(L.shot.src).map((u,i)=>`<button data-zoom="${u}" class="shv"${i?' hidden':''} aria-label="Ampliar captura"><img src="${u}" alt="${esc(L.shot.alt)}" loading="lazy"></button>`).join('')}${[].concat(L.shot.src).length>1?`<div class="shs" role="tablist">${[].concat(L.shot.src).map((u,i)=>`<button data-shv="${i}" class="${i?'':'cur'}">${esc((L.shot.views||[])[i]||'Vista '+(i+1))}</button>`).join('')}</div>`:''}<figcaption>Captura real de TIA Portal V20 · clic para ampliar</figcaption></figure><ol>${L.shot.pts.map(p=>`<li>${p}</li>`).join('')}</ol></div></section>`:''}
  <div class="nx"><button type="button" data-abrir-avance>Mi avance y curso completo →</button>${LS[ix-1]?`<a href="#${LS[ix-1].id}">← ${esc(LS[ix-1].n)}</a>`:'<span></span>'}${LS[ix+1]?`<a href="#${LS[ix+1].id}">${esc(LS[ix+1].n)} →</a>`:''}</div>
  <p class="foot">Simulador didáctico: reproduce la lógica y la visualización de LAD en TIA Portal (S7-1200/1500), no sustituye a PLCSIM ni a una CPU real. Tu progreso se guarda en este navegador. Puedes guardar un archivo de progreso desde «Mi avance».</p><p class="foot">Material de uso personal del alumno: prohibida su copia, reventa o distribución. © 2026 BOJ Automatización &amp; Control. Curso independiente, sin relación con Siemens AG. SIMATIC, S7-1200, S7-1500, S7-PLCSIM, SINAMICS, WinCC y TIA Portal son marcas registradas de Siemens AG; las capturas de pantalla se muestran con fines educativos.</p>`;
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
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.cyc){L.cyc=+t.value;cacc=0;toast('Tiempo de ciclo de OB1: '+t.value+' ms');return}if(t.dataset.chk){L.mem[t.dataset.chk]=t.checked;return}if(t.dataset.pid){const v=Number(t.value);if(!t.value.trim()||!Number.isFinite(Math.fround(v))||v<0){t.value=String(+get(t.dataset.pid).toFixed(3));return toast('Valor no válido. Se conserva el valor anterior.')}put(t.dataset.pid,v);L.mem.pidEdit=(L.mem.pidEdit||0)+1;toast(t.dataset.pid.split('.').pop()+' = '+String(v).replace('.',',')+' cargado en el DB de instancia');return}if(t.dataset.ret){const[d,v]=t.dataset.ret.split('|');const x=L.dbs.find(z=>z.n===d).vars.find(z=>z.n===v);x.ret=t.checked;L.mem.retChg=1;toast(`${v}: ${t.checked?'remanente':'no remanente'}. Se aplica al próximo arranque de la CPU`);return}if(L.change)L.change(t)});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.ana==null)return;const a=L.ana[+t.dataset.ana];let v=+t.value;if(isNaN(v))return;v=Math.max(a.min||0,Math.min(a.max??27648,v));a.v=v;document.querySelectorAll(`[data-ana="${t.dataset.ana}"]`).forEach(x=>{if(x!==t)x.value=v});L.mem.ana=1});
document.addEventListener('click',e=>{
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
  slug: "tia-portal-nivel-3",
  lecciones:LS.map(l=>({id:l.id,titulo:l.n})), total: 22,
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
