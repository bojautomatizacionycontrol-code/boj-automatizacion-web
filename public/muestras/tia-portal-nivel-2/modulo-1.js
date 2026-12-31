
const courseTheme = (() => {
  const storageKey = 'boj-tema-nivel-2';
  const root = document.documentElement;
  const systemTheme = matchMedia('(prefers-color-scheme: dark)');
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;
  } catch {
    // El selector sigue funcionando en esta sesión aunque el navegador bloquee el guardado.
  }

  function nextTheme() {
    const current = root.dataset.theme || (systemTheme.matches ? 'dark' : 'light');
    return current === 'dark' ? 'light' : 'dark';
  }

  function updateButtons() {
    const useLight = nextTheme() === 'light';
    for (const button of document.querySelectorAll('[data-thm]')) {
      button.textContent = useLight ? '☀ Modo claro' : '☾ Modo oscuro';
      button.title = useLight ? 'Pasar a modo claro' : 'Pasar a modo oscuro';
    }
  }

  function toggle() {
    const theme = nextTheme();
    root.dataset.theme = theme;
    try {
      localStorage.setItem(storageKey, theme);
    } catch {
      // La elección ya se aplicó a la página.
    }
    updateButtons();
  }

  systemTheme.addEventListener('change', updateButtons);
  return { updateButtons, toggle };
})();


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

/* ---------- lecciones: módulo A · Datos y memoria ---------- */
const G=[["Datos y memoria", 4]];
const IMG={"tia-db-global": "/muestras/tia-portal-nivel-2/modulo-1-img/tia-db-global.jpg", "tia-db-global-2": "/muestras/tia-portal-nivel-2/modulo-1-img/tia-db-global-2.jpg", "tia-organizar": "/muestras/tia-portal-nivel-2/modulo-1-img/tia-organizar.jpg", "tia-organizar-2": "/muestras/tia-portal-nivel-2/modulo-1-img/tia-organizar-2.jpg", "tia-tipos-datos": "/muestras/tia-portal-nivel-2/modulo-1-img/tia-tipos-datos.jpg", "tia-tipos-datos-2": "/muestras/tia-portal-nivel-2/modulo-1-img/tia-tipos-datos-2.jpg", "tia-udt-arrays": "/muestras/tia-portal-nivel-2/modulo-1-img/tia-udt-arrays.jpg", "tia-udt-arrays-2": "/muestras/tia-portal-nivel-2/modulo-1-img/tia-udt-arrays-2.jpg"};
const LS=[];

/* 1 · Organizar un programa profesional */
const R01=[
 {t:'Cinta: marcha con enclavamiento',c:'Paro y térmico son NC en el tablero: en el programa van con contactos NA. La falla memorizada también bloquea la marcha.',l:[PAR(NO('I0.0'),NO('Q0.0')),NO('I0.1'),NO('I0.2'),NC('M10.0')],o:[C('Q0.0')]},
 {t:'Memoria de falla del térmico',c:'Si el térmico se dispara, la falla queda guardada aunque se rearme solo',l:[NC('I0.2')],o:[S('M10.0')]},
 {t:'Reconocer la falla',c:'Solo se puede reconocer con el térmico otra vez en estado normal',l:[NO('I0.3'),NO('I0.2')],o:[R('M10.0')]},
 {t:'Piloto de falla',c:'Parpadea a 1 Hz mientras la falla no está reconocida',l:[NO('M10.0'),NO('M0.5')],o:[C('Q0.1')]},
 {t:'Piloto de marcha',l:[NO('Q0.0')],o:[C('Q0.2')]}];
LS.push({id:'organizar',n:'Organizar un programa',title:'Del nivel 1 al nivel 2: un programa que cualquiera pueda leer',
key:'En la planta, un programa lo escriben unos y lo mantienen otros, a veces años después y de madrugada. Nombres claros, comentarios y un orden fijo valen tanto como la lógica.',
sym:{'I0.0':['Marcha_cinta','Pulsador NA de marcha'],'I0.1':['Paro_cinta','Pulsador NC de paro (1 = sin presionar)'],'I0.2':['Termico_cinta','Contacto NC del relé térmico (1 = normal)'],'I0.3':['Reconocer','Pulsador NA de reconocimiento de fallas'],
  'Q0.0':['Motor_cinta','Contactor del motor de la cinta'],'Q0.1':['Piloto_falla','Piloto rojo de falla'],'Q0.2':['Piloto_marcha','Piloto verde de marcha'],'M10.0':['Falla_termico','Falla de térmico memorizada']},
rungs:R01,alt:{label:'Ver sin nombres ni comentarios',bare:true,rungs:R01},
ins:[pb('I0.0','Marcha','g'),pb('I0.1','Paro','r',{wire:'NC'}),pb('I0.2','Térmico','k',{wire:'NC'}),pb('I0.3','Reconocer','y')],
outs:[motor('Q0.0','Cinta'),lamp('Q0.1','Falla','r'),lamp('Q0.2','Marcha','g')],clock:true,trace:['I0.0','I0.2','M10.0','Q0.0','Q0.1'],
ms:[['Arranca la cinta y detenla con <b>Paro</b>',h=>{if(h.v('Q0.0'))h.m.a=1;return h.m.a&&!h.v('Q0.0')&&!h.v('M10.0')}],
 ['Simula una sobrecarga: presiona <b>Térmico</b>. La cinta se detiene y el piloto de falla parpadea',h=>h.v('M10.0')&&!h.v('Q0.0')],
 ['Suelta el térmico, presiona <b>Reconocer</b> y vuelve a arrancar la cinta',h=>{if(h.v('M10.0'))h.m.f=1;return h.m.f&&!h.v('M10.0')&&h.v('Q0.0')}],
 ['Marca «Ver sin nombres ni comentarios» y trata de explicar el segmento 3 sin la ayuda de los nombres',h=>h.alt]],
q:[['¿Por qué se guarda la falla en <code>"Falla_termico"</code> en lugar de usar directamente la entrada del térmico?',['Porque una entrada no se puede leer dos veces','Para que la falla quede registrada aunque el térmico se rearme solo, hasta que alguien la reconozca','Para ahorrar entradas'],1,'Muchos térmicos y protecciones se rearman solos. Si el piloto dependiera solo de la entrada, la falla podría pasar sin que nadie la vea. La marca la guarda hasta el reconocimiento.'],
 ['¿Qué nombre es mejor para <code>%I0.1</code>?',['Entrada_2','I0_1','Paro_cinta'],2,'El nombre debe decir qué es en la máquina, no dónde está cableado. La dirección ya la muestra TIA arriba del nombre.'],
 ['Una salida, por ejemplo <code>"Motor_cinta"</code>, se escribe…',['En un solo segmento, que reúne todas sus condiciones','En cada segmento donde haga falta encenderla','Donde quede más cómodo'],0,'Con una sola bobina por salida, quien busca por qué el motor no arranca mira un solo lugar. Varias bobinas sobre la misma salida (doble bobina) hacen que gane la última.'],
 ['¿Dónde explicas qué hace un segmento?',['En el título y el comentario del segmento','En el nombre de la primera variable','No hace falta: el LAD se explica solo'],0,'Cada segmento tiene un título (aparece al lado de «Segmento n:») y un comentario. Con los segmentos contraídos, los títulos funcionan como índice del bloque.']],
th:()=>`<h3>Un programa se escribe para quien lo va a mantener</h3><p>El nivel 1 enseñó a hacer funcionar una máquina. El nivel 2 enseña a programar como en una planta, donde lo que importa es que otra persona encuentre una falla en minutos. Este segmento es el mismo de siempre, pero escrito con reglas. Activa <b>«Ver sin nombres ni comentarios»</b> arriba del programa y compara.</p>
<h3>Reglas de nombres</h3><table class="tbl2"><tr><th>Regla</th><th>Bien</th><th>Mal</th></tr>
<tr><td>Decir la función, no el borne</td><td><code>Paro_cinta</code></td><td><code>Entrada_2</code>, <code>I0_1</code></td></tr>
<tr><td>Incluir la máquina o zona si hay varias</td><td><code>Motor_cinta</code>, <code>Motor_bomba</code></td><td><code>Motor</code>, <code>Motor2</code></td></tr>
<tr><td>Agregar la referencia del plano eléctrico si la hay</td><td><code>Termico_F3</code>, <code>Contactor_K1</code></td><td><code>Termico</code></td></tr>
<tr><td>Escribir sin espacios ni acentos, con guion bajo</td><td><code>Piloto_falla</code></td><td><code>Piloto falla</code>, <code>PilotoFalla!</code></td></tr>
<tr><td>Comentar siempre el sentido de las señales NC</td><td>«1 = sin presionar»</td><td>sin comentario</td></tr></table>
<h3>Varias tablas de variables</h3><p>TIA acepta varias tablas de variables en el mismo PLC. En proyectos reales se separan por tipo o por zona: <b>Entradas</b>, <b>Salidas</b>, <b>Marcas</b>, <b>Analógicas</b>, o <b>Cinta_1</b>, <b>Prensa</b>, <b>Comunes</b>. La «Tabla de variables estándar» sigue existiendo, y <b>Mostrar todas las variables</b> las reúne en una sola vista.</p>
<h3>Un orden fijo dentro del bloque</h3><ul><li><b>Primero las condiciones</b>: fallas, permisos, modos.</li><li><b>Después la lógica</b> de cada equipo, un segmento por idea.</li><li><b>Al final, las salidas</b>: cada una escrita una sola vez.</li></ul>
<p>Este programa ya sigue el patrón más usado en la industria para las protecciones: <b>detectar, memorizar, señalizar, reconocer</b>. La falla se guarda en una marca, bloquea la máquina, enciende un piloto intermitente y solo desaparece cuando alguien la reconoce con la causa ya resuelta. Lo vas a usar en casi todas las lecciones de este nivel.</p>
<div class="note"><b>Lo que viene</b>Un Main con 200 segmentos es tan difícil de leer como uno sin nombres. En el módulo D vas a dividir el programa en bloques (FC y FB), uno por equipo o función, y Main va a quedar como un índice de llamadas.</div>`,
tia:'Para poner título a un segmento, haz clic en el texto que sigue a <b>Segmento n:</b>. El comentario se muestra y se oculta con el botón <b>Activar/desactivar comentarios de segmento</b> de la barra del editor. Las tablas nuevas se crean en <b>Variables PLC → Agregar tabla de variables</b>. El título y el comentario del bloque están arriba del primer segmento.',
err:'Nombrar las variables por su dirección o por el número de borne («Entrada3», «I0_1»). Cuando cambia el cableado, el nombre miente, y nadie sabe qué hace cada señal sin abrir los planos.'});

/* 2 · Bloques de datos globales */
LS.push({id:'db-global',n:'Bloques de datos (DB)',title:'Bloques de datos globales: guardar datos con nombre, valor de arranque y remanencia',
key:'Un DB global es una tabla de datos con nombre propio que cualquier bloque puede leer y escribir. Cada variable tiene un tipo, un valor de arranque y puede ser remanente, es decir, conservar su valor al reiniciar la CPU.',
sym:{'I0.0':['Sensor_buena','Sensor de pieza buena'],'I0.1':['Sensor_mala','Sensor de pieza rechazada'],'I0.2':['Reset_contadores','Pulsador de puesta a cero'],'I0.3':['Cambio_turno','Pulsador de cambio de turno'],
  'M10.0':['Flanco_buena','Memoria del flanco'],'M10.1':['Flanco_mala','Memoria del flanco'],'M10.2':['Flanco_turno','Memoria del flanco'],'Q0.0':['Alarma_rechazos','Piloto de demasiados rechazos']},
dbs:[{n:'Produccion',vars:[dv('Buenas','Int',0,true,'Piezas buenas del turno'),dv('Malas','Int',0,true,'Piezas rechazadas del turno'),dv('Total','Int',0,false,'Buenas + malas (se recalcula en cada ciclo)'),dv('Turno','Int',1,false,'Turno actual: 1, 2 o 3')]}],retEdit:true,dbFirst:true,
rungs:[
 {t:'Contar piezas buenas',c:'Flanco P: suma una sola vez por pieza',l:[P('I0.0','M10.0'),ADD('Produccion.Buenas','1','Produccion.Buenas')],o:[]},
 {t:'Contar piezas malas',l:[P('I0.1','M10.1'),ADD('Produccion.Malas','1','Produccion.Malas')],o:[]},
 {t:'Total del turno',c:'EN conectado a la barra: se calcula en cada ciclo',l:[ADD('Produccion.Buenas','Produccion.Malas','Produccion.Total')],o:[]},
 {t:'Poner a cero los contadores',c:'Dos MOVE en serie: ENO del primero habilita al segundo',l:[NO('I0.2'),MOVE('0','Produccion.Buenas'),MOVE('0','Produccion.Malas')],o:[]},
 {t:'Cambiar de turno',l:[P('I0.3','M10.2'),ADD('Produccion.Turno','1','Produccion.Turno')],o:[]},
 {t:'Después del turno 3 vuelve el 1',l:[CMP('>','Produccion.Turno','3'),MOVE('1','Produccion.Turno')],o:[]},
 {t:'Alarma de rechazos',c:'Cinco piezas malas o más en el turno',l:[CMP('>=','Produccion.Malas','5')],o:[C('Q0.0')]}],
ins:[pb('I0.0','Buena','g'),pb('I0.1','Mala','r'),pb('I0.2','Reset','k'),pb('I0.3','Turno','b')],outs:[lamp('Q0.0','Rechazos','a')],
disp:[['Produccion.Buenas','Buenas',50],['Produccion.Malas','Malas',10],['Produccion.Total','Total',60],['Produccion.Turno','Turno',3,1]],
trace:['I0.0','Produccion.Buenas','I0.1','Produccion.Malas','Q0.0'],amax:{'Produccion.Buenas':20,'Produccion.Malas':10},
ms:[['Cuenta 3 piezas buenas y 1 mala',h=>h.g('Produccion.Buenas')>=3&&h.g('Produccion.Malas')>=1],
 ['Presiona <b>Reiniciar CPU</b>: Buenas y Malas se conservan porque son remanentes, pero Total se recalcula',h=>(h.m.rst||0)>0&&h.g('Produccion.Buenas')>=3&&h.ret('Produccion','Buenas')],
 ['Pasa al turno 2 y reinicia la CPU: Turno vuelve a su valor de arranque (1)',h=>{if(h.g('Produccion.Turno')>=2&&!h.m.t2){h.m.t2=1;h.m.r0=h.m.rst||0}return h.m.t2&&(h.m.rst||0)>h.m.r0&&h.g('Produccion.Turno')===1}],
 ['En «Bloques de datos», quita la remanencia de <b>Buenas</b>, cuenta alguna pieza y reinicia: ahora Buenas vuelve a 0',h=>{if(!h.ret('Produccion','Buenas')&&h.g('Produccion.Buenas')>0&&!h.m.b){h.m.b=1;h.m.r1=h.m.rst||0}return h.m.b&&(h.m.rst||0)>h.m.r1&&h.g('Produccion.Buenas')===0}]],
q:[['¿Qué es el «valor de arranque» de una variable de un DB?',['El valor que toma al arrancar la CPU si no es remanente (y al cargar el DB por primera vez)','El valor máximo que puede tomar','El valor que tenía la última vez que se observó'],0,'El valor actual cambia con el programa. El valor de arranque es el que se usa para inicializar: al pasar de STOP a RUN, las variables no remanentes vuelven a él.'],
 ['La CPU pasa de STOP a RUN. Una variable <b>remanente</b> de un DB…',['Vuelve a su valor de arranque','Conserva el valor que tenía','Se pone en 0'],1,'Eso es la remanencia: el valor sobrevive al rearranque y a un corte de energía. La memoria remanente es limitada (en la 1214C, 10 kB), así que se reserva para lo que de verdad hay que conservar.'],
 ['En un DB con <b>acceso optimizado</b>, la remanencia se elige…',['Para todo el DB a la vez','Variable por variable','No se puede elegir'],1,'En un DB optimizado cada variable tiene su casilla de remanencia. En un DB estándar (no optimizado) es todo o nada para el bloque completo.'],
 ['¿Por qué un DB es mejor que repartir datos en marcas <code>%MW</code>?',['Porque es más rápido','Porque los datos quedan agrupados, con nombre, comentario, valor de arranque y remanencia propios','Porque las marcas no se pueden sumar'],1,'Las marcas sirven, pero con el tiempo se superponen y nadie sabe qué está libre. Un DB agrupa los datos de una máquina en un solo lugar y documenta cada uno.']],
th:()=>`<h3>Qué es un bloque de datos</h3><p>Un <b>DB</b> (bloque de datos) es una tabla de variables guardada en la memoria de la CPU. No tiene programa: solo datos. Hay dos tipos:</p><ul><li><b>DB global</b>: lo creas tú, y cualquier bloque del programa lo lee y lo escribe. Es el de esta lección.</li><li><b>DB de instancia</b>: pertenece a un temporizador, a un contador o a un FB, y guarda su memoria. Ya los usaste sin saberlo: cada TON del nivel 1 tenía el suyo. Vuelven en la lección 12.</li></ul>
<h3>Las columnas del editor de DB</h3><table class="tbl2"><tr><th>Columna</th><th>Para qué sirve</th></tr>
<tr><td><b>Nombre</b></td><td>Cómo se usa en el programa: <code>"Produccion".Buenas</code>.</td></tr>
<tr><td><b>Tipo de datos</b></td><td>Int, Real, Bool… (lección 3), o un tipo propio (lección 4).</td></tr>
<tr><td><b>Valor de arranque</b></td><td>El valor con el que se inicializa la variable.</td></tr>
<tr><td><b>Remanencia</b></td><td>Si está marcada, el valor se conserva al pasar de STOP a RUN y ante un corte de energía.</td></tr>
<tr><td><b>Accesible / Escribible desde HMI</b></td><td>Si una pantalla puede leer o modificar la variable.</td></tr>
<tr><td><b>Comentario</b></td><td>Qué es el dato y en qué unidad está.</td></tr></table>
<h3>Valor de arranque, valor actual y remanencia</h3><p>Prueba el ciclo completo con el simulador. <b>Turno</b> arranca en 1 (su valor de arranque). Al pasarlo a 2 cambia el <b>valor actual</b>. Al reiniciar la CPU, como no es remanente, vuelve a 1. <b>Buenas</b> y <b>Malas</b> sí son remanentes: sobreviven al reinicio. <b>Total</b> no lo necesita, porque se recalcula en cada ciclo.</p>
<div class="note"><b>Regla práctica</b>Haz remanente lo que se perdería si se corta la luz: contadores de producción, horas de marcha, recetas, ajustes del operador. No hagas remanente lo que se recalcula solo ni lo que debe arrancar limpio, como pasos de secuencia o pedidos de marcha.</div>
<h3>Acceso optimizado o estándar</h3><table class="tbl2"><tr><th></th><th>Optimizado (por defecto en S7-1200/1500)</th><th>Estándar</th></tr>
<tr><td>Acceso</td><td>Solo por nombre</td><td>Por nombre y por dirección (<code>%DB1.DBW0</code>)</td></tr>
<tr><td>Remanencia</td><td>Por variable</td><td>Todo el DB</td></tr>
<tr><td>Uso típico</td><td>Programas nuevos</td><td>Comunicación con equipos viejos o programas migrados de S7-300</td></tr></table>
<p>Se cambia en las propiedades del bloque: <b>Atributos → Acceso optimizado al bloque</b>.</p>
<div class="note"><b>Cuidado al cargar</b>Si cambias la <b>estructura</b> de un DB (agregas, borras o cambias el tipo de una variable) y lo cargas, TIA lo reinicializa y los valores actuales vuelven a su valor de arranque, incluidos los remanentes. Antes de modificar un DB de producción en una máquina real, guarda los valores: en el editor del DB, <b>Instantánea</b> copia los valores actuales.</div>`,
tia:'<b>Bloques de programa → Agregar nuevo bloque → Bloque de datos (DB)</b>, tipo <b>DB global</b>. En el editor del DB, el botón de las gafas (<b>Observar todo</b>) muestra la columna <b>Valor de observación</b>. Para usar una variable en LAD, escribe <code>"Produccion".</code> y TIA muestra la lista de sus variables.',
err:'Agregar una variable en medio de un DB de producción y cargarlo sin pensar. TIA reinicializa el DB y los contadores del turno vuelven a cero. Planifica la estructura del DB o guarda una instantánea antes.'});

/* 3 · Tipos de datos y conversiones */
LS.push({id:'tipos-datos',n:'Tipos y conversiones',title:'Tipos de datos y conversiones: Int, DInt, Real y el desborde',
key:'Cada número vive en un tipo de datos con un rango fijo. Si el resultado no entra, desborda: un Int que pasa de 32 767 da un valor negativo. Para cambiar de tipo, conviertes con CONV, ROUND o TRUNC.',
sym:{'I0.0':['Palet_completo','Cada palet tiene 1250 botellas'],'I0.1':['Reset_totales','Pulsador de puesta a cero'],'M10.0':['Flanco_palet','Memoria del flanco'],'M10.1':['Pulso_palet','Un ciclo por palet'],'Q0.0':['Alarma_negativo','Piloto: el total Int dio negativo'],
  'MW20':['Total_Int','Botellas en un Int (16 bits)','Int'],'MD24':['Total_DInt','Botellas en un DInt (32 bits)','DInt'],'MD28':['Total_Real','Total convertido a Real','Real'],'MD32':['Miles','Miles de botellas (Real)','Real'],'MD36':['Miles_ROUND','Miles redondeados','DInt'],'MD40':['Miles_TRUNC','Miles truncados','DInt']},
rungs:[
 {t:'Un pulso por palet',l:[P('I0.0','M10.0')],o:[C('M10.1')]},
 {t:'Total en Int (16 bits)',c:'Rango −32 768 a 32 767: desborda en el palet 27',l:[NO('M10.1'),ADD('MW20','1250','MW20','Int')],o:[]},
 {t:'Total en DInt (32 bits)',c:'Rango de ±2 147 483 647: no desborda',l:[NO('M10.1'),ADD('MD24','1250','MD24','DInt')],o:[]},
 {t:'DInt a Real y división por 1000',c:'CONV cambia el tipo; DIV Real conserva los decimales',l:[CONV('MD24','MD28','DInt','Real'),DIV('MD28','1000.0','MD32','Real')],o:[]},
 {t:'Redondear al entero más cercano',c:'Si queda justo en el medio (2,5) va al par más cercano',l:[ROUND('MD32','MD36','DInt')],o:[]},
 {t:'Truncar: descartar los decimales',l:[ROUND('MD32','MD40','DInt','TRUNC')],o:[]},
 {t:'Aviso: el total Int dio negativo',l:[CMP('<','MW20','0')],o:[C('Q0.0')]},
 {t:'Poner a cero',l:[NO('I0.1'),MOVE('0','MW20'),MOVE('0','MD24','DInt')],o:[]}],
ins:[pb('I0.0','Palet','g'),pb('I0.1','Reset','k')],outs:[lamp('Q0.0','Int negativo','r')],
disp:[['MW20','Total en Int',32767],['MD24','Total en DInt',40000],['MD32','Miles (Real)'],['MD36','ROUND'],['MD40','TRUNC']],dispErr:t=>t==='MW20'&&get('MW20')<0,
trace:['I0.0','MW20','MD24','Q0.0'],amax:{'MW20':[-32768,32767],'MD24':40000},
ms:[['Suma 3 palets y compara los dos totales: por ahora coinciden',h=>h.g('MD24')>=3750&&h.g('MW20')===h.g('MD24')],
 ['Llega a 3,75 miles: ROUND da 4 y TRUNC da 3',h=>Math.abs(h.g('MD32')-3.75)<1e-6&&h.g('MD36')===4&&h.g('MD40')===3],
 ['Con 2,5 miles ROUND da 2, no 3: compruébalo con el total en 2500 (pon a cero y suma 2 palets)',h=>Math.abs(h.g('MD32')-2.5)<1e-6&&h.g('MD36')===2],
 ['Desborda el Int: sigue sumando palets hasta que el total Int dé negativo mientras el DInt sigue bien',h=>h.v('Q0.0')&&h.g('MD24')>32767]],
q:[['¿Cuál es el valor más grande que guarda un Int?',['255','32 767','2 147 483 647'],1,'Un Int tiene 16 bits con signo: de −32 768 a 32 767. Para contar más, usa DInt (32 bits).'],
 ['Total_Int vale 32 500 y le sumas 1250. ¿Qué pasa?',['Se queda en 32 767','Da −31 786 y ENO vale 0','La CPU pasa a STOP'],1,'El resultado no entra en 16 bits: ADD entrega los 16 bits bajos (un número negativo) y pone ENO en 0. La CPU sigue en RUN, por eso hay que preverlo.'],
 ['ROUND(2.5) da…',['2','3'],0,'Cuando el número queda justo en el medio, ROUND elige el entero par más cercano. Así, ROUND(3.5) da 4 y ROUND(2.5) da 2. Con muchos valores, los redondeos se compensan.'],
 ['Para pasar un DInt a Real usas…',['MOVE','CONV (DInt to Real)','ROUND'],1,'CONV cambia de un tipo a otro. ROUND, TRUNC, CEIL y FLOOR van en el sentido contrario: de Real a entero, cada uno con su regla.']],
th:()=>`<h3>Los tipos de datos más usados en el S7-1200</h3><table class="tbl2"><tr><th>Tipo</th><th>Bits</th><th>Rango</th><th>Uso típico</th></tr>
<tr><td><b>Bool</b></td><td>1</td><td>FALSE / TRUE</td><td>Contactos, bobinas, estados</td></tr>
<tr><td><b>Byte</b>, <b>Word</b>, <b>DWord</b></td><td>8 / 16 / 32</td><td>16#00…16#FF, 16#0000…16#FFFF…</td><td>Patrones de bits (lección 7)</td></tr>
<tr><td><b>SInt</b> / <b>USInt</b></td><td>8</td><td>−128…127 / 0…255</td><td>Valores chicos</td></tr>
<tr><td><b>Int</b></td><td>16</td><td>−32 768…32 767</td><td>Contadores, señales analógicas en bruto</td></tr>
<tr><td><b>UInt</b></td><td>16</td><td>0…65 535</td><td>Cantidades sin signo</td></tr>
<tr><td><b>DInt</b></td><td>32</td><td>−2 147 483 648…2 147 483 647</td><td>Totales grandes, tiempos en ms</td></tr>
<tr><td><b>Real</b></td><td>32</td><td>±3,4·10³⁸, unos 7 dígitos exactos</td><td>Medidas con decimales: m, °C, bar, %</td></tr>
<tr><td><b>LReal</b></td><td>64</td><td>unos 15 dígitos exactos</td><td>Cálculos de alta precisión</td></tr>
<tr><td><b>Time</b></td><td>32</td><td>T#−24d…T#24d</td><td>Tiempos de temporizadores</td></tr></table>
<h3>El desborde, paso a paso</h3><p>Un Int guarda 16 bits. 32 767 es <code>0111 1111 1111 1111</code>. Si le sumas 1, el resultado es <code>1000 0000 0000 0000</code>, que en un Int significa −32 768: el bit más alto es el signo. El PLC no se detiene ni avisa en pantalla. La caja ADD pone <b>ENO = 0</b> en ese ciclo y entrega el resultado recortado. En el simulador, la caja queda con borde rojo.</p>
<div class="note"><b>Cómo se evita</b>Elige el tipo según el valor máximo posible, no el habitual. Un contador de producción anual va en DInt. Si un valor puede crecer sin límite, ponlo a cero con un criterio: por turno, por día o por lote.</div>
<h3>Convertir entre tipos</h3><table class="tbl2"><tr><th>Instrucción</th><th>Hace</th><th>2,5</th><th>3,7</th><th>−2,5</th></tr>
<tr><td><b>CONV</b> (Real to DInt)</td><td>Redondea como ROUND</td><td>2</td><td>4</td><td>−2</td></tr>
<tr><td><b>ROUND</b></td><td>Entero más cercano; en el medio, el par</td><td>2</td><td>4</td><td>−2</td></tr>
<tr><td><b>TRUNC</b></td><td>Descarta los decimales</td><td>2</td><td>3</td><td>−2</td></tr>
<tr><td><b>CEIL</b></td><td>Entero inmediato superior</td><td>3</td><td>4</td><td>−2</td></tr>
<tr><td><b>FLOOR</b></td><td>Entero inmediato inferior</td><td>2</td><td>3</td><td>−3</td></tr></table>
<p>De entero a Real se usa <b>CONV</b> (Int to Real o DInt to Real). Si el valor no entra en el tipo de destino, por ejemplo un Real de 40 000,0 convertido a Int, la caja pone ENO = 0.</p>
<div class="note"><b>Real no es exacto</b>Un Real guarda unos 7 dígitos significativos. Para 3,75 sobra, pero si sumas 0,1 un millón de veces, el error se acumula. Los totales que deben ser exactos se cuentan en enteros (DInt) y se convierten a Real solo para mostrarlos.</div>`,
tia:'Al soltar una caja ADD, el tipo aparece como <code>???</code>. Haz clic y elige Int, DInt o Real, o déjalo: TIA lo completa con el tipo del primer operando. En CONV eliges los dos tipos: el de entrada y el de salida. Las cajas de conversión están en <b>Instrucciones básicas → Conversión</b>.',
err:'Contar la producción en un Int «porque nunca va a llegar a 32 767». Llega, da negativo, el comparador «total ≥ objetivo» deja de cumplirse y la máquina se comporta raro sin ninguna alarma.'});

/* 4 · UDT y arrays */
const motorSeg=i=>[{t:`Motor ${i}`,c:'El selector da marcha al motor y escribe el estado en su elemento del array',l:[NO('I0.'+(i-1))],o:[C('Q0.'+(i-1)),C(`Motores.M[${i}].Marcha`)]},
 {t:`Contar arranques del motor ${i}`,l:[P('I0.'+(i-1),'M10.'+(i-1)),ADD(`Motores.M[${i}].Arranques`,'1',`Motores.M[${i}].Arranques`)],o:[]}];
LS.push({id:'udt-arrays',n:'UDT y arrays',title:'Tipos de datos PLC (UDT) y arrays: los mismos datos para cada equipo',
key:'Un UDT es un molde de datos: lo defines una vez (por ejemplo, «Motor_t») y lo usas para cada motor. Un array es una lista de elementos iguales que se recorre con un índice, que puede ser una variable.',
udts:{Motor_t:[dv('Marcha','Bool',0,false,'El motor está en marcha'),dv('Arranques','Int',0,false,'Cantidad de arranques')]},
sym:{'I0.0':['Selector_M1','Selector del motor 1'],'I0.1':['Selector_M2','Selector del motor 2'],'I0.2':['Selector_M3','Selector del motor 3'],'I0.3':['Siguiente','Pulsador: mostrar el siguiente motor'],
  'M10.0':['Flanco_M1','Memoria del flanco'],'M10.1':['Flanco_M2','Memoria del flanco'],'M10.2':['Flanco_M3','Memoria del flanco'],'M10.3':['Flanco_sig','Memoria del flanco'],
  'Q0.0':['Motor_1','Contactor motor 1'],'Q0.1':['Motor_2','Contactor motor 2'],'Q0.2':['Motor_3','Contactor motor 3']},
dbs:[{n:'Motores',vars:[{n:'M',arr:[1,3],udt:'Motor_t',ret:true,c:'Datos de los tres motores'},dv('Sel','Int',1,false,'Motor que se muestra en el panel (1 a 3)'),dv('Arranques_sel','Int',0,false,'Arranques del motor elegido')]}],retEdit:true,dbFirst:true,
rungs:[...motorSeg(1),...motorSeg(2),...motorSeg(3),
 {t:'Elegir el motor que se muestra',l:[P('I0.3','M10.3'),ADD('Motores.Sel','1','Motores.Sel')],o:[]},
 {t:'Después del 3 vuelve al 1',c:'Protege el índice: nunca queda fuera del array',l:[CMP('>','Motores.Sel','3'),MOVE('1','Motores.Sel')],o:[]},
 {t:'Leer el motor elegido con un índice variable',c:'La misma instrucción lee M[1], M[2] o M[3] según el valor de Sel',l:[MOVE('Motores.M[Motores.Sel].Arranques','Motores.Arranques_sel')],o:[]}],
ins:[sw('I0.0','Motor 1'),sw('I0.1','Motor 2'),sw('I0.2','Motor 3'),pb('I0.3','Siguiente','b')],outs:[motor('Q0.0','Motor 1'),motor('Q0.1','Motor 2'),motor('Q0.2','Motor 3')],
disp:[['Motores.Sel','Motor elegido',3,1],['Motores.Arranques_sel','Sus arranques']],
trace:['I0.0','I0.1','I0.2','Motores.Sel'],amax:{'Motores.Sel':3},
ms:[['Pon en marcha los tres motores',h=>h.v('Q0.0')&&h.v('Q0.1')&&h.v('Q0.2')],
 ['Arranca y detén el motor 2 hasta que tenga 3 arranques',h=>h.g('Motores.M[2].Arranques')>=3],
 ['Con <b>Siguiente</b> elige el motor 2: «Sus arranques» muestra los arranques del motor 2',h=>h.g('Motores.Sel')===2&&h.g('Motores.Arranques_sel')>=3],
 ['Reinicia la CPU: el array de motores es remanente y conserva los arranques',h=>(h.m.rst||0)>0&&h.g('Motores.M[2].Arranques')>=3]],
q:[['¿Qué ventaja tiene declarar «Motor_t» como tipo de datos PLC (UDT)?',['Ocupa menos memoria','Lo defines una vez y lo usas para cada motor; si le agregas un campo, se agrega en todos','Es la única forma de usar Bool en un DB'],1,'El UDT es un molde. Todos los motores tienen la misma estructura y, si mañana agregas «Horas», aparece en todos los lugares donde se usa el tipo.'],
 ['<code>"Motores".M["Motores".Sel].Arranques</code> con Sel = 3 lee…',['El motor 1','El motor 3','Los tres motores'],1,'El índice entre corchetes puede ser una constante o una variable. Con una variable, la misma instrucción sirve para cualquier elemento.'],
 ['¿Qué conviene hacer antes de usar una variable como índice?',['Nada, TIA lo controla','Asegurarse, con un comparador o LIMIT, de que esté dentro de los límites del array','Convertirla a Real'],1,'Un índice fuera de los límites (por ejemplo, 4 en un Array[1..3]) es un error de programación en tiempo de ejecución: el acceso no se hace bien y queda registrado en el búfer de diagnóstico. El segmento 8 lo evita.'],
 ['Un array declarado <code>Array[0..9] of Real</code> tiene…',['9 elementos','10 elementos','11 elementos'],1,'De 0 a 9 inclusive son 10 elementos. Los límites del array los eliges tú: pueden empezar en 0, en 1 o incluso en un número negativo.']],
th:()=>`<h3>El problema: muchos equipos iguales</h3><p>Una línea con 3 motores necesita, para cada uno, los mismos datos: si está en marcha, cuántos arranques lleva, si tiene falla, sus horas. Con variables sueltas tendrías <code>Marcha_M1</code>, <code>Marcha_M2</code>, <code>Arranques_M1</code>… Con 20 motores, el DB se vuelve imposible de mantener.</p>
<h3>Tipo de datos PLC (UDT): el molde</h3><p>En el árbol del proyecto, <b>Tipos de datos PLC → Agregar nuevo tipo de datos</b>. Lo llamas <code>Motor_t</code> y le declaras los campos: <code>Marcha</code> (Bool) y <code>Arranques</code> (Int). A partir de ahí, <code>"Motor_t"</code> aparece en la lista de tipos como si fuera Int o Real.</p>
<div class="fx">"Motores".M[2].Arranques
   │        │  │   └─ campo del UDT
   │        │  └───── índice del array
   │        └──────── variable del DB (Array[1..3] of "Motor_t")
   └───────────────── bloque de datos</div>
<h3>Array: una lista con índice</h3><p>En el DB, la variable <code>M</code> se declara con el tipo <code>Array[1..3] of "Motor_t"</code>: tres motores, del 1 al 3, todos con la misma estructura. También hay arrays de tipos simples: <code>Array[1..24] of Real</code> para las temperaturas de cada hora, o <code>Array[0..9] of Int</code> para los últimos 10 pesos.</p>
<table class="tbl2"><tr><th>Acceso</th><th>Ejemplo</th><th>Cuándo</th></tr><tr><td>Índice fijo</td><td><code>"Motores".M[2].Marcha</code></td><td>El programa del motor 2</td></tr><tr><td>Índice variable</td><td><code>"Motores".M["Motores".Sel].Arranques</code></td><td>Mostrar en un panel el motor que elige el operador, recorrer una receta, guardar un historial</td></tr></table>
<h3>Struct o UDT</h3><p>Dentro de un DB también puedes declarar un <b>Struct</b>: un grupo de variables con nombre. La diferencia: el Struct existe solo donde lo declaras, mientras el UDT es reutilizable. Si cambias el UDT, TIA actualiza todos los lugares donde se usa (después de <b>Actualizar interfaces</b> y compilar).</p>
<div class="note"><b>Remanencia de un array</b>En un DB optimizado, la casilla de remanencia está en la variable de primer nivel (<code>M</code>). Todos los elementos y campos la heredan: no se puede hacer remanente solo <code>M[2].Arranques</code>.</div>`,
tia:'En el DB, en la columna <b>Tipo de datos</b>, escribe <code>Array[1..3] of "Motor_t"</code>, o elige Array en la lista y completa los límites y el tipo. Con el triángulo a la izquierda del nombre despliegas los elementos y sus campos, tal como se ve aquí en <b>Bloques de datos</b>.',
err:'Usar como índice una variable sin limitarla. Basta un dato mal cargado desde la pantalla (Sel = 0 o Sel = 4) para leer fuera del array.'});

const SHOT=(id,s)=>{const L=LS.find(l=>l.id===id);if(L)L.shot=s};

SHOT('organizar',{src:[IMG["tia-organizar"],IMG["tia-organizar-2"]],views:['Segmentos abiertos','Índice de segmentos'],
 sub:'OB1 de la cinta, con título y comentario en cada segmento',alt:'Editor LAD de TIA Portal con el OB1 de la cinta: título del bloque, segmento 1 con enclavamiento y segmento 2 con la memoria de falla',
 pts:['<b>Título del bloque</b>: una línea que dice qué hace el OB1. Debajo, el comentario con el orden de los segmentos.',
  '<b>Título del segmento</b>: a la derecha de «Segmento 1:». Es lo primero que lee quien busca una falla.',
  '<b>Comentario del segmento</b>: una frase que explica el porqué, no el qué.',
  'Cada contacto muestra su dirección (<code>%I0.0</code>) y su nombre simbólico (<code>"Marcha_cinta"</code>). Los nombres salen de la tabla de variables «Cinta».',
  'En la segunda vista, todos los segmentos están cerrados con el triángulo de la izquierda: los títulos quedan como un índice del programa.']});

SHOT('db-global',{src:[IMG["tia-db-global"],IMG["tia-db-global-2"]],views:['El DB Produccion','Programa que lo usa'],
 sub:'DB global con remanencia y su uso en LAD',alt:'Editor del bloque de datos Produccion en TIA Portal con las variables Buenas, Malas, Total y Turno',
 pts:['El DB aparece en el árbol como <b>Produccion [DB1]</b>, dentro de Bloques de programa.',
  'La columna <b>Remanencia</b> está marcada solo en Buenas y Malas: esos contadores sobreviven a un corte de tensión.',
  '<b>Valor de arranque</b>: Turno arranca en 1. Es el valor que toma la variable cuando se carga el DB por primera vez.',
  'En el programa, las variables del DB se escriben <code>"Produccion".Buenas</code>: nombre del DB entre comillas, punto, y el nombre de la variable.',
  'Las cajas ADD muestran <b>Auto (Int)</b>: TIA Portal tomó el tipo de datos de las variables conectadas.']});

SHOT('tipos-datos',{src:[IMG["tia-tipos-datos"],IMG["tia-tipos-datos-2"]],views:['CONV y DIV','ROUND y TRUNC'],
 sub:'Conversión de DInt a Real y vuelta a entero',alt:'Segmentos LAD en TIA Portal con una caja CONV DInt to Real seguida de DIV Real',
 pts:['La caja <b>CONV</b> muestra los dos tipos en la cabecera: <b>DInt to Real</b>. Los elige TIA Portal según las variables de IN y OUT.',
  '<b>DIV Auto (Real)</b>: al conectar variables Real, la división conserva los decimales. La constante se escribe <code>1000.0</code>, con punto decimal.',
  'Cajas en serie: la salida ENO de CONV habilita a DIV. Si la conversión falla, la división no se ejecuta.',
  'En la segunda vista, <b>ROUND</b> y <b>TRUNC</b> muestran <b>Real to DInt</b>: las dos vuelven a un entero, pero de forma distinta.']});

SHOT('udt-arrays',{src:[IMG["tia-udt-arrays"],IMG["tia-udt-arrays-2"]],views:['MOVE con índice','El DB con el array'],
 sub:'Array de UDT y acceso con índice variable',alt:'Caja MOVE en TIA Portal leyendo "Motores".M["Motores".Sel].Arranques',
 pts:['El índice entre corchetes es una variable: <code>"Motores".M["Motores".Sel].Arranques</code>. Si Sel vale 2, MOVE lee el motor 2.',
  'En el DB, <b>M</b> es <code>Array[1..3] of "Motor_t"</code>. Al abrir el triángulo aparecen M[1], M[2] y M[3].',
  'Cada elemento, al abrirlo, muestra los campos del UDT: <b>Marcha</b> (Bool) y <b>Arranques</b> (Int). Los tres motores tienen la misma estructura.',
  'El UDT <b>Motor_t</b> se encuentra en el árbol en <b>Tipos de datos PLC</b>. Si le agregas un campo, los tres motores lo reciben.']});

const HZ=[10,5,2.5,2,1.25,1,0.625,0.5];
const KEY='boj-m1-tia-portal-nivel-2';
/* ---------- estado ---------- */
let tab='obs',insMin=false,obsView='var';try{insMin=localStorage.getItem('boj-min')==='1'}catch(e){}
try{tab=localStorage.getItem('boj-tab')||'obs'}catch(e){}
let L,rungs,tg={},since={},bx={},cyc=0,simT=0,run=true,first=true,FN=[],dyn=[],dtx=[],dwd=[],samples=[],prog={m:{},q:{},last:''},bare=false;
let TY={},V0={},RETOF={},DBROWS=[],CALLS=[],LBL=null,dst=[],cacc=0;
try{prog=Object.assign(prog,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(prog))}catch(e){}};
const K=f=>(FN.push(f),FN.length-1),V=K;
const isIn=t=>L.ins.some(b=>b.t===t);
const btn=t=>L.ins.find(b=>b.t===t);
const isAbs=t=>/^(?:[IQM]\d+\.\d|[IQM][BWD]\d+)$/.test(t);
const sname=t=>bare?'':(L.sym[t]?L.sym[t][0]:'');
const fmtT=ms=>{ms=Math.round(ms/10)*10;if(!ms)return'T#0ms';const s=Math.floor(ms/1000),r=ms%1000;return'T#'+(s?s+'s':'')+(r?r+'ms':'')};

/* ---------- tipos de datos ---------- */
const RANGE={SInt:[-128,127],Int:[-32768,32767],DInt:[-2147483648,2147483647],USInt:[0,255],UInt:[0,65535],UDInt:[0,4294967295],Byte:[0,255],Word:[0,65535],DWord:[0,4294967295]};
const BITS={Byte:8,Word:16,DWord:32,Int:16,DInt:32};
const isConst=x=>typeof x==='number'||(typeof x==='string'&&/^(?:-?\d|16#|2#|T#|TRUE$|FALSE$)/.test(x));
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
function opLab(t){if(isConst(t))return String(t);if(LBL&&LBL[t])return LBL[t];const s=slice(t);if(s)return opLab(s[0])+'.%X'+s[1];
  if(isAbs(t))return sname(t)?`"${sname(t)}"`:'%'+t;
  const i=t.indexOf('.');if(i<0)return`"${t}"`;return`"${t.slice(0,i)}"`+t.slice(i).replace(/\[([^\]]+)\]/g,(m,x)=>/^-?\d+$/.test(x)?m:'['+opLab(x)+']')}
const addr=t=>isAbs(t)?'%'+t:'';

/* ---------- bloques de datos ---------- */
function buildData(){
  TY={};V0={};RETOF={};DBROWS=[];
  for(const[t,s]of Object.entries(L.sym))if(s[2])TY[t]=s[2];
  let no=1;
  (L.dbs||[]).forEach(db=>{const rows=[];db.no=db.no||no++;
    const leaf=(key,n,t,v0,top,dep,c)=>{TY[key]=t;V0[key]=typeof v0==='string'?parseC(v0):v0;RETOF[key]=top;rows.push({key,n,t,v0,top,dep,c})};
    const walk=(pre,vars,dep,top)=>vars.forEach(v=>{const T=top||v,nm=pre+v.n;
      if(v.arr){rows.push({n:v.n,t:`Array[${v.arr[0]}..${v.arr[1]}] of ${v.udt?'"'+v.udt+'"':v.t}`,dep,top:T,c:v.c,head:1});
        for(let i=v.arr[0];i<=v.arr[1];i++){if(v.udt){rows.push({n:`${v.n}[${i}]`,t:'"'+v.udt+'"',dep:dep+1,top:T,head:1});walk(`${nm}[${i}].`,L.udts[v.udt],dep+2,T)}
          else leaf(`${nm}[${i}]`,`${v.n}[${i}]`,v.t,v.v0s?v.v0s[i-v.arr[0]]:v.v0,T,dep+1,'')}}
      else if(v.udt){rows.push({n:v.n,t:'"'+v.udt+'"',dep,top:T,c:v.c,head:1});walk(nm+'.',L.udts[v.udt],dep+1,T)}
      else leaf(nm,v.n,v.t,v.v0,T,dep,v.c)});
    walk(db.n+'.',db.vars,0,null);DBROWS.push({db,rows})});
  // DB de instancia de cada llamada a FB, y memoria de parámetros de cada llamada a FC
  CALLS.forEach(c=>{const B=L.blocks[c.b];
    const dup=DBROWS.find(d=>d.db.n===c.inst);if(B.type==='FB'&&dup){c.dbno=dup.db.no;return}
    if(B.type==='FB'){const rows=[],db={n:c.inst,no:no++,of:c.b,inst:1};c.dbno=db.no;
      ['Input','Output','InOut','Static'].forEach(s=>{const vs=B.iface[s]||[];if(!vs.length)return;rows.push({n:s,t:'',dep:0,head:1,sec:1});
        vs.forEach(v=>{const key=c.inst+'.'+v.n;
          if(v.t==='TON_TIME'){rows.push({n:v.n,t:'TON_TIME',dep:1,head:1,top:v,c:v.c});[['PT','Time'],['ET','Time'],['IN','Bool'],['Q','Bool']].forEach(([m,t])=>{const k=key+'.'+m;TY[k]=t;V0[k]=0;RETOF[k]=v;rows.push({key:k,n:m,t,v0:0,top:v,dep:2,c:''})})}
          else{TY[key]=v.t;V0[key]=typeof v.v0==='string'?parseC(v.v0):v.v0;RETOF[key]=v;rows.push({key,n:v.n,t:v.t,v0:v.v0,top:v,dep:1,c:v.c})}})});
      DBROWS.push({db,rows})}
    else['Input','Output','InOut'].forEach(s=>(B.iface[s]||[]).forEach(v=>{TY[c.sub[v.n]]=v.t;V0[c.sub[v.n]]=0}));
    (B.iface.Temp||[]).forEach(v=>{TY['__L.'+v.n]=v.t})});
}
// prepara una llamada: copia el interior del bloque y traduce cada #parámetro a su memoria real
function prepCall(n,ix){
  const B=L.blocks[n.b],sub={},lbl={};n.ix=ix;
  for(const s of['Input','Output','InOut','Static','Temp'])(B.iface[s]||[]).forEach(v=>{const k=s==='Temp'?'__L.'+v.n:B.type==='FB'?n.inst+'.'+v.n:'__C'+ix+'.'+v.n;sub[v.n]=k;lbl[k]='#'+v.n});
  const rw=x=>{if(typeof x==='string')return x[0]==='#'?x.replace(/^#(\w+)/,(m,k)=>sub[k]||m):x;if(Array.isArray(x))return x.map(rw);if(x&&typeof x==='object'){const o={};for(const k in x)o[k]=rw(x[k]);if(o.k==='box'&&typeof x.id==='string'&&x.id[0]==='#')o.mi=1;return o}return x};
  n.sub=sub;n.lbl=lbl;n.inner=rw(B.rungs);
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
      if(p){[...io('Input'),...io('InOut')].forEach(v=>{const a=n.p[v.n];if(a!=null)put(n.sub[v.n],val(a))});
        runR(n.inner,dt);
        [...io('Output'),...io('InOut')].forEach(v=>{const a=n.p[v.n];if(a!=null&&!isConst(a))put(a,get(n.sub[v.n]))});n.runs=(n.runs||0)+1}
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
  if(L.halt&&L.halt()){for(const k in tg)if(/^Q/.test(k))tg[k]=0;return}
  tg['M1.0']=first?1:0;tg['M1.1']=0;tg['M1.2']=1;tg['M1.3']=0;
  HZ.forEach((f,i)=>{tg['M0.'+i]=((simT/1000*f)%1)<.5?1:0});
  if(L.obs){if(first)L.obs.filter(b=>b.ob==='OB100').forEach(b=>{runR(b.rungs,dt);b.n_=(b.n_||0)+1});
    L.obs.filter(b=>b.ms).forEach(b=>{b.acc=(b.acc||0)+dt;while(b.acc>=b.ms){b.acc-=b.ms;runR(b.rungs,b.ms);b.n_=(b.n_||0)+1}})}
  runR(rungs,dt);
  first=false;cyc++;
  for(const k in tg){if(tg[k]){if(since[k]==null)since[k]=simT}else since[k]=null}
  const v=sig.map(s=>get(s.t));const prev=samples[samples.length-1];
  if(!prev||v.some((x,i)=>x!==prev.v[i]))samples.push({t:simT,v});
  while(samples.length>2&&samples[1].t<simT-WIN-2000)samples.shift();
}
function cpuRestart(){for(const k in tg){if(RETOF[k])continue;tg[k]=0}initData(true);bx={};since={};first=true;cyc=0;samples=[];if(L.onRestart)L.onRestart()}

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
const opTxt=(t,x,y,an)=>{if(isConst(t))return`<text class="pv" x="${x}" y="${y}" text-anchor="${an}">${esc(t)}</text>`;const lb=opLab(t);return`<text class="pv" x="${x}" y="${y}" text-anchor="${an}" data-v="${V(()=>lb+' = '+show(t))}"></text>`};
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
  let o=`<div class="bench"><div class="cpu"><div class="hd"><b>CPU 1214C · entrenador PLC</b><span class="st" data-k="${K(()=>run&&!(L.halt&&L.halt()))}" data-c="run" data-v="${V(()=>L.halt&&L.halt()?'STOP':run?'RUN':'PAUSA')}"></span></div><div class="leds"><span>DI a</span>${leds('I')}</div><div class="leds"><span>DQ a</span>${leds('Q')}</div></div>`;
  if(L.outs.length)o+=`<h3>Salidas</h3><div class="ctl">${L.outs.map(q=>q.k==='lamp'?`<div><span class="lamp" data-medida="--lc:${LC[q.c]}" data-k="${K(()=>!!get(q.t))}"></span><b>${esc(q.n)}</b><small>%${q.t}</small></div>`:
    `<div><svg class="motor" viewBox="0 0 56 56" data-k="${K(()=>!!get(q.t))}" aria-label="${esc(q.n)}"><circle cx="28" cy="28" r="26" fill="#56666b" stroke="#c9d2d4" stroke-width="3"/><g class="rot">${[0,120,240].map(a=>`<path d="M28 28L24 6Q28 3 32 6Z" fill="#e8eeee" transform="rotate(${a} 28 28)"/>`).join('')}<circle cx="28" cy="28" r="5" fill="#222"/></g></svg><span hidden></span><b>${esc(q.n)}</b><small>%${q.t}</small></div>`).join('')}</div>`;
  if(L.inst)o+=`<div class="insts">${L.inst.map(instHTML).join('')}</div>`;
  if(L.steps)o+=stepsHTML();
  if(L.ins.length)o+=`<h3 data-medida="margin-top:10px">Entradas</h3><div class="ctl">${L.ins.map((b,i)=>b.k==='sel'?selHTML(b,i):b.k==='sens'?`<div><span class="sens" data-k="${K(()=>!!get(b.t))}"></span><b>${esc(b.n)}</b><small>%${b.t} · sensor</small></div>`:`<div><span data-k="${K(()=>b.lock)}" data-c="lk"><button class="${b.k==='switch'?(b.c==='emg'?'emg':'sw'):'pb '+b.c}" data-in="${b.t}" data-k="${K(()=>b.on)}" data-c="dn" aria-label="${esc(b.n)} (tecla ${i+1})"></button></span><b>${esc(b.n)}</b><small title="Contacto físico">%${b.t} · <span data-v="${V(()=>b.wire==='NC'?'NC':'NA')}"></span></small>${b.k==='push'?`<button class="mini" data-lock="${b.t}" data-k="${K(()=>b.lock)}" data-c="fx" aria-label="Fijar ${esc(b.n)}" data-v="${V(()=>b.lock?'Soltar':'Fijar')}"></button>`:''}</div>`).join('')}</div>`;
  if(L.ana)o+=L.ana.map((a,i)=>`<div class="ana"><label for="ana${i}"><span>${esc(a.n)}</span><code data-v="${V(()=>'%'+a.t+' = '+get(a.t))}"></code></label><div class="ar"><input type="range" id="ana${i}" min="${a.min||0}" max="${a.max??27648}" step="${a.step||1}" value="${a.v}" data-ana="${i}"><input type="number" min="${a.min||0}" max="${a.max??27648}" step="${a.step||1}" value="${a.v}" data-ana="${i}" aria-label="${esc(a.n)}: valor exacto"></div>${a.lab?`<small data-v="${V(()=>a.lab(a.v))}"></small>`:''}</div>`).join('');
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
  return`<div class="inst"><svg viewBox="0 0 140 92" role="img" aria-label="${esc(q.n)}"><path d="M15 80A55 55 0 0 1 125 80" class="igk"/>${tk}<path d="M70 80V30" class="ind" data-st="${K(()=>`rotate(${-90+180*fr()}deg)`)}" data-sp="transform"/><circle cx="70" cy="80" r="5" class="inc"/></svg>${val}</div>`;
}

/* ---------- vista de bloques de datos ---------- */
function dbView(){
  if(!DBROWS.length)return'';
  return DBROWS.map(({db,rows})=>`<h4 class="dbh">"${esc(db.n)}" <small>[DB${db.no}] · ${db.inst?`DB de instancia de "${esc(db.of)}" [FB${L.blocks[db.of].no}]`:'acceso optimizado'}</small></h4><table class="wt dbt"><tr><th>Nombre</th><th>Tipo de datos</th><th>Valor de arranque</th><th title="Remanencia">Remanencia</th><th data-medida="text-align:right">Valor de observación</th></tr>${rows.map(r=>`<tr${r.c?` title="${esc(r.c)}"`:''}><td data-medida="padding-left:${8+r.dep*16}px">${r.head?'▾ ':''}${esc(r.n)}</td><td>${esc(r.t)}</td><td>${r.head?'':esc(fmtV(r.t,V0[r.key]))}</td><td>${r.top&&(r.dep===0)?`<input type="checkbox" data-ret="${esc(db.n)}|${esc(r.n)}"${r.top.ret?' checked':''}${L.retEdit?'':' disabled'} aria-label="Remanencia de ${esc(r.n)}">`:`<span class="rh" data-v="${V(()=>r.top&&r.top.ret?'✓':'')}"></span>`}</td><td class="v" ${r.head?'>':`data-k="${K(()=>r.t==='Bool'&&!!get(r.key))}" data-v="${V(()=>show(r.key))}">`}</td></tr>`).join('')}</table>`).join('');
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
  let i=0,o='';G.forEach(([g,n])=>{o+=`<h3>${g}</h3>`;for(let k=0;k<n;k++,i++){const l=LS[i];if(!l)break;o+=`<a href="#${l.id}" class="${l===L?'cur ':''}${isDone(l)?'ok':''}"><span class="n">${isDone(l)?'✓':i+1}</span><span class="t">${esc(l.n)}</span></a>`}});
  const dn=LS.filter(isDone).length;$('#nav').innerHTML=`<div class="nh"><b>Programación LAD en TIA Portal · Nivel 2</b><small class="by">BOJ Automatización &amp; Control</small><div class="bar"><i data-medida="width:${dn/LS.length*100}%"></i></div><small>${dn} de ${LS.length} lecciones completadas</small><button class="thm" type="button" data-thm>Cambiar tema</button></div>`+o;
  courseTheme.updateButtons();
  tamanoSimulador($('#nav'));
  $('#pct').textContent=Math.round(dn/LS.length*100)+' %';$('#pcs').textContent=`${dn} de ${LS.length} lecciones completadas`;$('#pbar').style.width=dn/LS.length*100+'%';
}
const mDone=l=>prog.m[l.id]||(prog.m[l.id]=[]);
const qDone=l=>prog.q[l.id]||(prog.q[l.id]={});
const isDone=l=>l.ms.every((_,i)=>mDone(l).includes(i))&&l.q.every((_,i)=>qDone(l)[i]);
function load(id){
  L=LS.find(l=>l.id===id)||LS[0];prog.last=L.id;save();
  L.mem={};L.view=null;if(L.cyc0===undefined)L.cyc0=L.cyc;L.cyc=L.cyc0;(L.ana||[]).forEach(a=>{if(a.v0==null)a.v0=a.v||0;a.v=a.v0;a.cut=false});L.ins.forEach(b=>{if(b.k==='sel')b.p=b.p0;b.on=false;b.lock=false;b.cutOn=false;b.wire=b.wire0||(b.wire0=b.wire)});
  (L.dbs||[]).forEach(db=>db.vars.forEach(v=>{if(v.ret0==null)v.ret0=v.ret;v.ret=v.ret0}));
  obsView=L.dbs&&L.dbFirst?'db':'var';
  render();window.scrollTo(0,0);
}
function render(){
  const alt=L.useAlt&&L.alt;rungs=alt?(L.alt.rungs||L.rungs):L.rungs;if(L.blocks0===undefined)L.blocks0=L.blocks;L.blocks=(alt&&L.alt.blocks)||L.blocks0;bare=!!(alt&&L.alt.bare);
  tg={};since={};bx={};cyc=0;simT=0;first=true;samples=[];FN=[];run=true;cacc=0;
  CALLS=[];const wc=n=>{if(Array.isArray(n))n.forEach(wc);else if(n.k==='par')n.b.forEach(wc);else if(n.k==='call'){prepCall(n,CALLS.length);CALLS.push(n)}};rungs.forEach(r=>wc(r.l));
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
  <div class="ins${insMin?' min':''}"><div class="tabs" role="tablist"><button data-tab="obs" role="tab" class="${tab==='obs'?'cur':''}">${hasDB?'Observación y DB':'Tabla de observación'}</button><button data-tab="trc" role="tab" class="${tab==='trc'?'cur':''}">Diagrama de tiempos</button><button class="mn" id="mn" aria-expanded="${!insMin}">${insMin?'Mostrar panel':'Minimizar panel'}</button></div><div class="panes" data-tab="${tab}"><div class="pane obs"><h4 class="pt">${hasDB?`<span class="ov"><button data-ov="var" class="${obsView==='var'?'cur':''}">Tabla de observación</button><button data-ov="db" class="${obsView==='db'?'cur':''}">Bloques de datos</button></span>`:'Tabla de observación'}</h4>${hasDB?'':''}<div class="ovp" data-ov="${obsView}"><div class="ovv"><table class="wt"><tr><th>Nombre</th><th>Dirección</th><th>Tipo</th><th data-medida="text-align:right">Valor</th></tr>${rows.map(r=>`<tr title="${esc(r[5])}"><td>${esc(r[0])}</td><td><code>${r[1]}</code></td><td>${r[2]}</td><td class="v" data-k="${K(r[4])}" data-v="${V(r[3])}"></td></tr>`).join('')}</table></div>${hasDB?`<div class="ovd">${dbView()}</div>`:''}</div></div><div class="pane trp"><h4 class="pt">Diagrama de tiempos</h4><div class="fig" data-medida="height:${sig.length*34+30}px"><svg id="trs"></svg></div></div></div></div></div>
  <div class="dock" aria-label="Acceso rápido a entradas y salidas">${L.ins.length?`<div class="di">${L.ins.filter(b=>b.k==='sel').map(b=>`<span class="dsel">${b.pos.map((p,j)=>`<button data-sel="${L.ins.indexOf(b)}|${j}" data-k="${K(()=>b.p===j)}" data-c="cur">${esc(p)}</button>`).join('')}</span>`).join('')}${L.ins.filter(b=>b.k!=='sens'&&b.k!=='sel').map(b=>`<button class="db ${b.k==='switch'?(b.c==='emg'?'r':'dsw'):b.c}" data-in="${b.t}" data-k="${K(()=>b.on)}" data-c="dn">${esc(b.n)}</button>`).join('')}</div>`:''}<div class="dq">${L.outs.filter((q,i,a)=>a.findIndex(z=>z.t===q.t)===i).map(q=>`<span><i data-k="${K(()=>!!get(q.t))}" data-medida="--lc:${LC[q.c]||'#3cff6a'}"></i>${esc(q.n)}</span>`).join('')}</div></div>
  <div class="cols"><div class="th">${th}<div class="note"><b>En TIA Portal</b>${L.tia}</div><div class="note bad"><b>Error típico</b>${L.err}${L.alt?`<small class="alth">Pruébalo en el simulador: marca la casilla «${esc(L.alt.label)}», arriba del programa.</small>`:''}</div></div>
  <div><div class="box"><h3>Comprueba lo aprendido</h3>${L.q.map((q,i)=>`<div class="q" data-q="${i}"><p>${q[0]}</p>${qOrd(L.id,i,q[1].length).map(j=>`<button data-o="${j}" class="${qDone(L)[i]&&j===q[2]?'yes':''}">${q[1][j]}</button>`).join('')}<p class="ex"${qDone(L)[i]?'':' hidden'}>${q[3]}</p></div>`).join('')}</div></div></div>
  ${L.shot?`<section class="real"><h3>Así se ve en TIA Portal <small>${esc(L.shot.sub)}</small></h3><div class="rg"><figure>${[].concat(L.shot.src).map((u,i)=>`<button data-zoom="${u}" class="shv"${i?' hidden':''} aria-label="Ampliar captura"><img src="${u}" alt="${esc(L.shot.alt)}" loading="lazy"></button>`).join('')}${[].concat(L.shot.src).length>1?`<div class="shs" role="tablist">${[].concat(L.shot.src).map((u,i)=>`<button data-shv="${i}" class="${i?'':'cur'}">${esc((L.shot.views||[])[i]||'Vista '+(i+1))}</button>`).join('')}</div>`:''}<figcaption>Captura real de TIA Portal V18 · clic para ampliar</figcaption></figure><ol>${L.shot.pts.map(p=>`<li>${p}</li>`).join('')}</ol></div></section>`:''}
  <div class="nx"><button type="button" data-abrir-avance>Mi avance y curso completo →</button>${LS[ix-1]?`<a href="#${LS[ix-1].id}">← ${esc(LS[ix-1].n)}</a>`:'<span></span>'}${LS[ix+1]?`<a href="#${LS[ix+1].id}">${esc(LS[ix+1].n)} →</a>`:''}</div>
  <p class="foot">Simulador didáctico: reproduce la lógica y la visualización de LAD en TIA Portal (S7-1200/1500), no sustituye a PLCSIM ni a una CPU real. Tu progreso se guarda en este navegador.</p><p class="foot">Material de uso personal del alumno: prohibida su copia, reventa o distribución. © 2026 BOJ Automatización &amp; Control. Curso independiente, sin relación con Siemens AG. SIMATIC, S7-1200, S7-PLCSIM y TIA Portal son marcas registradas de Siemens AG; las capturas de pantalla se muestran con fines educativos.</p>`;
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
    return o+`<div class="bvh"><button data-back="1">← Volver a Main</button><div><b>"${esc(c.b)}" <small>[${B.type}${B.no}]</small></b><small>${esc(B.title||'')}</small></div></div><div class="bvc"><span>Llamada que estás viendo:</span>${same.map(x=>`<button data-call="${x.ix}" class="${x===c?'cur':''}">${esc(x.lab||x.inst||'Llamada '+(x.ix+1))}</button>`).join('')}${B.type==='FB'?`<small>datos en el DB de instancia "${esc(c.inst)}"</small>`:''}</div>${f}${s}`}
  if(L.obs){o+=`<h3 class="obh">"Main" <small>[OB1] · Program cycle: se ejecuta en cada ciclo</small></h3>`}
  o+=rungs.map((r,i)=>segH(r,i,wOf(rungs))).join('');
  (L.obs||[]).forEach(b=>{o+=`<h3 class="obh">"${esc(b.n)}" <small>[${b.ob}] · ${esc(b.d)}</small><span class="obn" data-v="${V(()=>'ejecuciones: '+b.n_)}"></span></h3>`+b.rungs.map((r,i)=>segH(r,i,wOf(b.rungs))).join('')});
  return o;
}
function ifaceHTML(c,B){
  const sec={Input:'Entradas: el valor llega desde la llamada',Output:'Salidas: el bloque las escribe y vuelven a la llamada',InOut:'Entrada/salida: se lee y se escribe la misma variable de la llamada',Static:'Memoria propia del FB: se conserva entre ciclos, en el DB de instancia',Temp:'Temporales: solo valen durante esta ejecución; no tienen valor inicial garantizado'};
  return`<table class="wt ifc"><caption>Interfaz del bloque, con los valores de esta llamada</caption><tr><th>Nombre</th><th>Tipo de datos</th><th>Parámetro de la llamada</th><th data-medida="text-align:right">Valor</th></tr>${['Input','Output','InOut','Static','Temp'].filter(s=>(B.iface[s]||[]).length).map(s=>`<tr class="sec"><td colspan="4"><b>${s}</b> <small>${sec[s]}</small></td></tr>`+B.iface[s].map(v=>{const k=c.sub[v.n],tm=v.t==='TON_TIME';
    return`<tr title="${esc(v.c||'')}"><td>#${esc(v.n)}</td><td>${v.t}</td><td>${c.p[v.n]!=null?`<code>${esc(opLab(c.p[v.n]))}</code>`:''}</td><td class="v" data-k="${K(()=>v.t==='Bool'&&!!get(k))}" data-v="${V(()=>tm?'Q = '+(get(k+'.Q')?'TRUE':'FALSE')+' · ET = '+fmtT(get(k+'.ET')):show(k))}"></td></tr>`}).join('')).join('')}</table>`;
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
  const h={call:i=>CALLS[i],view:()=>L.view,ob:n=>(L.obs||[]).find(b=>b.ob===n),v:t=>!!get(t),g:t=>get(t),d:t=>get(t)&&since[t]!=null?simT-since[t]:0,m:L.mem,p:t=>!!(btn(t)||{}).on,b:t=>btn(t)||{},paused:!run,alt:!!L.useAlt,now:simT,
    obs:()=>obsView,cyc:()=>L.cyc,ret:(d,v)=>{const db=(L.dbs||[]).find(x=>x.n===d);const x=db&&db.vars.find(y=>y.n===v);return!!(x&&x.ret)},err:()=>rungs.some(r=>JSON.stringify(r.l,(k,v)=>k==='_s'||k==='_g'?undefined:v).includes('"_err":true'))};
  const md=mDone(L);
  L.ms.forEach((m,i)=>{let ok=false;try{ok=m[1](h)}catch(e){}if(ok&&!md.includes(i)){md.push(i);save();const li=document.querySelector(`#ms li[data-i="${i}"]`);if(li){li.classList.add('ok');li.firstElementChild.textContent='✓'}toast('Misión cumplida: '+m[0].replace(/<[^>]+>/g,'').split(':')[0]);checkDone()}});
}
function checkDone(){const d=$('#done');if(d)d.hidden=!isDone(L);nav()}

/* ---------- eventos ---------- */
const press=(t,on)=>{const b=btn(t);if(!b||b.k==='sens')return;if(b.k==='switch'){if(on)b.on=!b.on}else if(!b.lock){b.on=on;if(on)b.hit=true}};
document.addEventListener('pointerdown',e=>{const el=e.target.closest('[data-in]');if(!el)return;e.preventDefault();const b=btn(el.dataset.in);if(!b)return;
  if(b.k==='push'&&e.shiftKey){b.lock=!b.lock;b.on=b.lock;return}press(b.t,true);if(b.k==='push'){const id=e.pointerId,up=ev=>{if(ev.pointerId!==id)return;press(b.t,false);removeEventListener('pointerup',up);removeEventListener('pointercancel',up)};addEventListener('pointerup',up);addEventListener('pointercancel',up)}});
document.addEventListener('keydown',e=>{if(e.repeat||e.target.tagName==='INPUT'||e.target.tagName==='SELECT')return;const cg=e.target.closest&&e.target.closest('[data-call]');if(cg&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openView(+cg.dataset.call);return}const n=+e.key;let b=null;
  if(n>=1&&n<=L.ins.length)b=L.ins[n-1];else if((e.key===' '||e.key==='Enter')&&e.target.dataset&&e.target.dataset.in)b=btn(e.target.dataset.in);
  if(b&&b.k==='sel'){e.preventDefault();b.p=(b.p+1)%b.pos.length;return}
  if(b){e.preventDefault();press(b.t,true)}});
document.addEventListener('keyup',e=>{const n=+e.key;let b=null;if(n>=1&&n<=L.ins.length)b=L.ins[n-1];else if((e.key===' '||e.key==='Enter')&&e.target.dataset&&e.target.dataset.in)b=btn(e.target.dataset.in);if(b&&b.k==='push')press(b.t,false)});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.cyc){L.cyc=+t.value;cacc=0;toast('Tiempo de ciclo de OB1: '+t.value+' ms');return}if(t.dataset.chk){L.mem[t.dataset.chk]=t.checked;return}if(t.dataset.ret){const[d,v]=t.dataset.ret.split('|');const x=L.dbs.find(z=>z.n===d).vars.find(z=>z.n===v);x.ret=t.checked;L.mem.retChg=1;toast(`${v}: ${t.checked?'remanente':'no remanente'}. Se aplica al próximo arranque de la CPU`);return}if(L.change)L.change(t)});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.ana==null)return;const a=L.ana[+t.dataset.ana];let v=+t.value;if(isNaN(v))return;v=Math.max(a.min||0,Math.min(a.max??27648,v));a.v=v;document.querySelectorAll(`[data-ana="${t.dataset.ana}"]`).forEach(x=>{if(x!==t)x.value=v});L.mem.ana=1});
document.addEventListener('click',e=>{
  if(e.target.closest('[data-thm]')){courseTheme.toggle();return}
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
  else if(t.dataset.o!=null){const q=t.closest('.q'),i=+q.dataset.q,j=+t.dataset.o,Q=L.q[i];q.querySelectorAll('button').forEach(x=>x.classList.remove('yes','no'));t.classList.add(j===Q[2]?'yes':'no');q.querySelector('.ex').hidden=false;q.querySelector('.ex').innerHTML=(j===Q[2]?'Correcto. ':'No exactamente. ')+Q[3];if(j===Q[2]){qDone(L)[i]=true;save();checkDone()}}
  else if(L.click&&L.click(t)){}
  paint();
});
addEventListener('hashchange',()=>load(location.hash.slice(1)));
const trRO=new ResizeObserver(()=>drawTrace());
let last=performance.now(),lt=0;
function loop(now){const dt=Math.min(100,now-last);last=now;if(run&&L){if(L.cyc){cacc+=dt;let k=0;while(cacc>=L.cyc&&k<60){scan(L.cyc);cacc-=L.cyc;k++}if(k>=60)cacc=0}else scan(dt);checkMs()}if(L){paint();if(now-lt>90){drawTrace();lt=now}}requestAnimationFrame(loop)}
load(location.hash.slice(1)||prog.last||LS[0].id);
requestAnimationFrame(loop);


window.bojModulo?.({
  slug: "tia-portal-nivel-2",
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
