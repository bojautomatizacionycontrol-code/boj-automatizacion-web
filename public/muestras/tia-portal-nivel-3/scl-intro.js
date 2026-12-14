(()=>{
try{const pref=localStorage.getItem('boj-n3-muestra-tema');if(pref==='light'||pref==='dark')document.documentElement.dataset.theme=pref}catch{}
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

const LS=[];
const CPU1511='CPU 1511-1 PN · DI 16 · DQ 16 · entrenador PLC';


/* ---------- lecciones: módulo B · SCL ---------- */

/* 3 · Primeros pasos en SCL */
const SCL03=`// Falla del térmico: se memoriza (como una bobina S)
IF NOT "Termico_cinta" THEN
    "Falla_termico" := TRUE;
END_IF;

// Reconocer: solo con el térmico otra vez normal (como una bobina R)
IF "Reconocer" AND "Termico_cinta" THEN
    "Falla_termico" := FALSE;
END_IF;

// Marcha con enclavamiento: la misma ecuación que el segmento LAD
"Motor_cinta" := ("Marcha_cinta" OR "Motor_cinta") AND "Paro_cinta"
                 AND "Termico_cinta" AND NOT "Falla_termico";

// Pilotos
"Piloto_falla" := "Falla_termico" AND "Clock_1Hz";
"Piloto_marcha" := "Motor_cinta";

// Contar arranques con un flanco (R_TRIG con su propio DB de instancia)
"Flanco_marcha"(CLK := "Motor_cinta");
IF "Flanco_marcha".Q THEN
    "Datos".Arranques := "Datos".Arranques + 1;
END_IF;`;
const LAD03=[
 {t:'Falla del térmico',c:'IF NOT "Termico_cinta" THEN … := TRUE',l:[NC('I0.2')],o:[S('M10.0')]},
 {t:'Reconocer la falla',l:[NO('I0.3'),NO('I0.2')],o:[R('M10.0')]},
 {t:'Marcha con enclavamiento',l:[PAR(NO('I0.0'),NO('Q0.0')),NO('I0.1'),NO('I0.2'),NC('M10.0')],o:[C('Q0.0')]},
 {t:'Piloto de falla',l:[NO('M10.0'),NO('M0.5')],o:[C('Q0.1')]},
 {t:'Piloto de marcha',l:[NO('Q0.0')],o:[C('Q0.2')]},
 {t:'Contar arranques',c:'En LAD el flanco usa una marca de memoria',l:[P('Q0.0','M10.1'),ADD('Datos.Arranques','1','Datos.Arranques')],o:[]}];
LS.push({id:'scl-intro',n:'Primeros pasos en SCL',title:'Primeros pasos en SCL: el mismo arranque de motor, escrito como texto',cpu:CPU1511,
key:'SCL (Structured Control Language) es el lenguaje de texto de TIA Portal. Cada línea es una instrucción que termina en punto y coma, la asignación se escribe :=, y las decisiones se escriben con IF … THEN … END_IF. Todo lo que hiciste en LAD se puede escribir en SCL, y algunas cosas, como los cálculos y los bucles, quedan mucho más claras.',
sym:{'I0.0':['Marcha_cinta','Pulsador NA de marcha'],'I0.1':['Paro_cinta','Pulsador NC de paro (1 = sin presionar)'],'I0.2':['Termico_cinta','Contacto NC del térmico (1 = normal)'],'I0.3':['Reconocer','Pulsador de reconocimiento'],
  'Q0.0':['Motor_cinta','Contactor de la cinta'],'Q0.1':['Piloto_falla','Piloto rojo de falla'],'Q0.2':['Piloto_marcha','Piloto verde de marcha'],'M10.0':['Falla_termico','Falla de térmico memorizada'],'M10.1':['Flanco_motor','Memoria del flanco (solo en la versión LAD)'],'M0.5':['Clock_1Hz','Marca de ciclo de 1 Hz']},
dbs:[{n:'Datos',vars:[dv('Arranques','Int',0,true,'Cantidad de arranques del motor')]},{n:'Flanco_marcha',inst:'R_TRIG',c:'DB de instancia del flanco ascendente (solo en la versión SCL)',vars:[]}],
scl:SCL03,alt:{label:'Ver el mismo programa en LAD',rungs:LAD03},
ins:[pb('I0.0','Marcha','g'),pb('I0.1','Paro','r',{wire:'NC'}),pb('I0.2','Térmico','k',{wire:'NC'}),pb('I0.3','Reconocer','y')],
outs:[motor('Q0.0','Cinta'),lamp('Q0.1','Falla','r'),lamp('Q0.2','Marcha','g')],clock:true,
trace:['I0.0','I0.1','I0.2','M10.0','Q0.0'],watch:['Datos.Arranques'],disp:[['Datos.Arranques','Arranques del motor',10]],
ms:[['Arranca y para la cinta. Mira el editor: las líneas grises no se ejecutaron en el último ciclo',h=>{if(h.alt){h.m.a=0;return false}if(h.v('Q0.0'))h.m.a=1;else if(h.m.a&&h.p('I0.1'))h.m.ap=1;else h.m.a=0;return!!h.m.ap}],
 ['Provoca una sobrecarga con <b>Térmico</b>, suéltalo y reconoce la falla con <b>Reconocer</b>',h=>{if(h.alt){h.m.f=0;return false}if(h.v('M10.0'))h.m.f=1;else if(h.m.f){if(h.p('I0.3')&&h.v('I0.2'))h.m.k=1;h.m.f=0}return!!h.m.k&&!h.v('M10.0')}],
 ['En la versión SCL, llega a <b>3 arranques</b> en <code>"Datos".Arranques</code>',h=>!h.alt&&h.g('Datos.Arranques')>=3],
 ['Marca «Ver el mismo programa en LAD» y comprueba que se comporta igual: arranca, para y cuenta un arranque',h=>{
   const detuvo=h.alt&&h.m.motorLAD&&h.p('I0.1')&&h.v('I0.2')&&!h.v('Q0.0')&&h.g('Datos.Arranques')>=1;
   h.m.motorLAD=h.alt&&h.v('Q0.0');return detuvo
 }]],
q:[['¿Qué hace la línea <code>"Motor_cinta" := … ;</code>?',['Compara el motor con la expresión','Calcula la expresión y escribe el resultado en el motor, en cada ciclo, igual que una bobina','Escribe el valor solo una vez, al arrancar la CPU'],1,'Una asignación sin IF se ejecuta en cada ciclo, igual que una bobina normal: si la expresión vale FALSE, el motor recibe FALSE.'],
 ['Dentro de un IF sin ELSE, cuando la condición es FALSE…',['la variable se pone en FALSE','la variable conserva su valor: no se ejecuta la asignación','la CPU da error'],1,'Por eso <code>IF cond THEN x := TRUE; END_IF;</code> funciona como una bobina S: si la condición desaparece, nadie vuelve a escribir x.'],
 ['¿Cuál es la diferencia entre <code>=</code> y <code>:=</code> en SCL?',['Ninguna','<code>=</code> compara y devuelve TRUE o FALSE; <code>:=</code> asigna un valor','<code>:=</code> compara y <code>=</code> asigna'],1,'<code>IF #a = 5 THEN</code> pregunta si a vale 5. <code>#a := 5;</code> escribe 5 en a. Confundirlos es el primer error de todo el que empieza en SCL; TIA lo marca al compilar.'],
 ['¿Para qué se usa la instancia <code>R_TRIG</code>?',['Para detectar el ciclo exacto en que una señal pasa de 0 a 1','Para retardar una señal','Para invertir una señal'],0,'R_TRIG guarda el valor anterior de CLK y pone Q en TRUE durante un solo ciclo, en el flanco ascendente. Es el equivalente SCL del contacto P con su marca de memoria.']],
th:()=>`<h3>De LAD a SCL, línea por línea</h3><p>El programa de esta lección es el arranque de cinta del nivel 2, escrito en SCL. Marca «Ver el mismo programa en LAD» para comparar: cada segmento tiene su línea equivalente.</p>
<table class="tbl2"><tr><th>LAD</th><th>SCL</th></tr>
<tr><td>Contactos en serie</td><td><code>a AND b</code></td></tr><tr><td>Contactos en paralelo</td><td><code>a OR b</code></td></tr><tr><td>Contacto NC</td><td><code>NOT a</code></td></tr>
<tr><td>Bobina</td><td><code>x := expresión;</code></td></tr><tr><td>Bobina S / R</td><td><code>IF cond THEN x := TRUE; END_IF;</code> / <code>… := FALSE;</code></td></tr>
<tr><td>Contacto P con marca</td><td>Instancia <code>R_TRIG</code>: <code>#F(CLK := señal);</code> y después <code>#F.Q</code></td></tr><tr><td>Caja ADD</td><td><code>x := x + 1;</code></td></tr></table>
<h3>Reglas que hay que respetar</h3><ul><li>Toda instrucción termina en <b>punto y coma</b>.</li><li>Las variables globales van entre comillas: <code>"Motor_cinta"</code>. Las de la interfaz del bloque llevan numeral: <code>#Paro</code>.</li><li>Cada <code>IF</code> se cierra con <code>END_IF;</code>. Puede tener <code>ELSIF</code> y <code>ELSE</code>.</li><li>Los comentarios empiezan con <code>//</code>.</li><li>Mayúsculas y minúsculas dan igual en las palabras clave, pero conviene escribirlas en mayúsculas.</li></ul>
<h3>Cómo leer el estado online</h3><p>En el editor, a la derecha de cada línea aparece el valor actual de sus variables, igual que en TIA con las gafas de observación. Las líneas que quedan grises <b>no se ejecutaron</b> en el último ciclo: por ejemplo, el interior de un IF cuya condición fue FALSE.</p>
<div class="note"><b>¿Cuándo SCL y cuándo LAD?</b>LAD es mejor para lógica de contactos que el electricista de mantenimiento va a seguir con el programa online: enclavamientos, permisos, salidas. SCL es mejor para cálculos, fórmulas, recorrer arrays, recetas y comunicación. En la planta se combinan: Main en LAD, y bloques de cálculo en SCL. Es lo que vas a hacer en la lección 5.</div>`,
tia:'Al crear un bloque, elige <b>SCL</b> en la lista <b>Lenguaje</b>. El editor ofrece autocompletado: escribe las primeras letras de una variable y presiona Ctrl+Espacio. Las instrucciones como R_TRIG o TON se arrastran desde <b>Instrucciones</b> al editor, y TIA crea la instancia (única, en un DB propio, o como multiinstancia dentro de un FB). Con las gafas de <b>Activar/desactivar observación</b> ves los valores a la derecha de cada línea.',
err:'Escribir <code>IF "Marcha" THEN "Motor" := TRUE; END_IF;</code> esperando que el motor se apague al soltar Marcha. Sin un ELSE o una asignación que lo vuelva a FALSE, el IF funciona como una bobina S: el motor queda encendido para siempre.'});


/* Capturas reales de TIA Portal V20 (proyecto BOJ_TIA_N3, interfaz en inglés) */
const SHOT=(id,s)=>{const L=LS.find(l=>l.id===id);if(L)L.shot=s};

SHOT('scl-intro',{src:'/muestras/tia-portal-nivel-3/img/tia-scl-intro.jpg',
 sub:'El OB1 de la cinta escrito en SCL',alt:'Editor SCL de TIA Portal V20 con el OB1: IF del relé térmico, ecuación de marcha con enclavamiento y el flanco R_TRIG',
 pts:['La barra sobre el editor trae plantillas de <b>IF</b>, <b>CASE</b>, <b>FOR</b>, <b>WHILE</b>, comentario <b>(*…*)</b> y <b>REGION</b>: un clic y TIA escribe la estructura completa.',
  'Los comentarios <code>//</code> salen en verde y las palabras clave (IF, THEN, AND, NOT) en azul.',
  'Líneas 13 y 14: es la misma ecuación del segmento LAD de marcha con enclavamiento, escrita en una sola asignación.',
  'Líneas 21 a 24: el R_TRIG se llama con su DB de instancia <b>"Flanco_marcha"</b>, y su salida <code>.Q</code> se usa en el IF.',
  'A la izquierda, los números de línea y los <b>[-]</b> que pliegan cada IF. Abajo a la derecha, <b>Ln</b> y <b>Cl</b> (línea y columna) dicen dónde está el cursor, útil cuando el compilador marca un error.']});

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
  const svg=`<svg class="gsvg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" data-draw="gr" role="img" aria-label="Cadena GRAPH de ${esc(G.fb)}">${o}</svg>`;
  const nets=G.nets.map((r,i)=>`<div class="seg"><h4>${esc(r.t)}</h4><p>${esc(r.c)}</p><div class="scroll">${dRung(r,wOf(G.nets))}</div></div>`).join('');
  LBL=null;
  return`<div class="grh"><b>"${esc(G.fb)}" <small>[FB${G.no}] · Lenguaje: GRAPH · DB de instancia "${esc(G.inst)}"</small></b><span class="grm" data-v="${V(()=>{const m=grMode(G);return'Modo: '+({AUTO:'Automático',TAP:'Paso a paso (T_PUSH)',MAN:'Manual (clic en un paso)'})[m]+' · S_NO = '+get(G.inst+'.S_NO')+(get(G.inst+'.FAULT')?' · FAULT: error de supervisión':'')+(get(G.inst+'.ERROR')?' · ERROR: enclavamiento no cumplido':'')})}"></span></div>
  <p class="lg"><span><i></i>paso activo / transición cumplida</span><span><i class="lerr"></i>error de supervisión</span><span>a la izquierda de cada paso: tiempo de paso</span></p>
  <div class="gwrap">${svg}</div><h3 class="obh">Condiciones de la cadena <small>transiciones, enclavamientos (C) y supervisiones (V), en LAD</small></h3>${nets}`}

const HZ=[10,5,2.5,2,1.25,1,0.625,0.5];
const KEY='boj-tia-nivel3-muestra-scl-intro';
/* ---------- estado ---------- */
let tab='obs',insMin=false,obsView='var';try{insMin=localStorage.getItem(KEY+'-min')==='1'}catch(e){}
try{tab=localStorage.getItem(KEY+'-tab')||'obs'}catch(e){}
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
const save=()=>{try{progMerge(prog,storedProgress());localStorage.setItem(KEY,JSON.stringify(prog))}catch(e){if(!saveFail){saveFail=true;toast('Atención: este navegador no permite guardar el progreso.')}}};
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
  return `<svg viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" data-draw="lad" role="img" aria-label="${esc(r.t)}">${o}</svg>`;
}

/* ---------- banco de pruebas ---------- */
function bench(){
  const leds=(p)=>[0,1,2,3,4,5,6,7].map(i=>`<span class="led"><i data-k="${K(()=>!!get(p+'0.'+i))}"></i>.${i}</span>`).join('');
  let o=`<div class="bench"><div class="cpu"><div class="hd"><b>${esc(L.cpu||'CPU 1511-1 PN · entrenador PLC')}</b><span class="st" data-k="${K(()=>run&&!haltNow())}" data-c="run" data-v="${V(()=>haltNow()?'STOP':run?'RUN':'PAUSA')}"></span></div><p class="stopm" data-k="${K(()=>!!CPUSTOP)}" data-c="on" data-v="${V(()=>CPUSTOP||'')}"></p><div class="leds"><span>DI a</span>${leds('I')}</div><div class="leds"><span>DQ a</span>${leds('Q')}</div></div>`;
  if(L.outs.length)o+=`<h3>Salidas</h3><div class="ctl">${L.outs.map(q=>q.k==='lamp'?`<div><span class="lamp" data-lamp="${q.c}" data-k="${K(()=>!!get(q.t))}"></span><b>${esc(q.n)}</b><small>%${q.t}</small></div>`:
    `<div><svg class="motor" viewBox="0 0 56 56" data-k="${K(()=>!!get(q.t))}" aria-label="${esc(q.n)}"><circle cx="28" cy="28" r="26" fill="#56666b" stroke="#c9d2d4" stroke-width="3"/><g class="rot">${[0,120,240].map(a=>`<path d="M28 28L24 6Q28 3 32 6Z" fill="#e8eeee" transform="rotate(${a} 28 28)"/>`).join('')}<circle cx="28" cy="28" r="5" fill="#222"/></g></svg><span hidden></span><b>${esc(q.n)}</b><small>%${q.t}</small></div>`).join('')}</div>`;
  if(L.inst)o+=`<div class="insts">${L.inst.map(instHTML).join('')}</div>`;
  if(L.steps)o+=stepsHTML();
  if(L.ins.length)o+=`<h3 class="sample-entries">Entradas</h3><div class="ctl">${L.ins.map((b,i)=>b.k==='sel'?selHTML(b,i):b.k==='sens'?`<div><span class="sens" data-k="${K(()=>!!get(b.t))}"></span><b>${esc(b.n)}</b><small>%${b.t} · sensor</small></div>`:`<div><span data-k="${K(()=>b.lock)}" data-c="lk"><button class="${b.k==='switch'?(b.c==='emg'?'emg':'sw'):'pb '+b.c}" data-in="${b.t}" data-k="${K(()=>b.on)}" data-c="dn" aria-label="${esc(b.n)} (tecla ${i+1})"></button></span><b>${esc(b.n)}</b><small title="Contacto físico">%${b.t} · <span data-v="${V(()=>b.wire==='NC'?'NC':'NA')}"></span></small>${b.k==='push'?`<button class="mini" data-lock="${b.t}" data-k="${K(()=>b.lock)}" data-c="fx" aria-label="Fijar ${esc(b.n)}" data-v="${V(()=>b.lock?'Soltar':'Fijar')}"></button>`:''}</div>`).join('')}</div>`;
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
  const val=`<b data-v="${V(num)}"></b><small>${esc(q.n)}</small>`,mk=(y0,h)=>(q.marks||[]).map(m=>{const y=y0+h-(m.v-mn)/(mx-mn)*h;return`<path d="M14 ${y}H106" class="imk" stroke="${m.c}"/><text x="108" y="${y+4}" class="iml" fill="${m.c}">${esc(m.l)}</text>`}).join('');
  if(q.k==='tank')return`<div class="inst"><svg viewBox="0 0 150 160" role="img" aria-label="${esc(q.n)}"><rect x="20" y="8" width="80" height="140" rx="8" class="itk"/><rect x="23" y="11" width="74" height="134" rx="5" class="iliq" data-st="${K(()=>`scaleY(${fr()})`)}" data-sp="transform"/>${mk(11,134)}</svg>${val}</div>`;
  if(q.k==='thermo')return`<div class="inst"><svg viewBox="0 0 150 160" role="img" aria-label="${esc(q.n)}"><rect x="50" y="8" width="20" height="124" rx="10" class="itk"/><circle cx="60" cy="140" r="15" class="ihot"/><rect x="54" y="12" width="12" height="122" rx="6" class="ihot iliq" data-st="${K(()=>`scaleY(${fr()})`)}" data-sp="transform"/>${mk(12,122)}</svg>${val}</div>`;
  const tk=[0,.25,.5,.75,1].map(f=>{const a=Math.PI*(1-f),x=70+55*Math.cos(a),y=80-55*Math.sin(a),x2=70+46*Math.cos(a),y2=80-46*Math.sin(a);return`<path d="M${x} ${y}L${x2} ${y2}" class="itc"/><text x="${70+66*Math.cos(a)}" y="${84-64*Math.sin(a)}" class="iml" text-anchor="middle">${String(+(mn+(mx-mn)*f).toFixed(1)).replace('.',',')}</text>`}).join('');
  return`<div class="inst"><svg viewBox="-10 0 160 92" role="img" aria-label="${esc(q.n)}"><path d="M15 80A55 55 0 0 1 125 80" class="igk"/>${tk}<path d="M70 80V30" class="ind" data-st="${K(()=>`rotate(${-90+180*fr()}deg)`)}" data-sp="transform"/><circle cx="70" cy="80" r="5" class="inc"/></svg>${val}</div>`;
}

/* ---------- vista de bloques de datos ---------- */
function dbView(){
  if(!DBROWS.length)return'';
  return DBROWS.map(({db,rows})=>`<h4 class="dbh">"${esc(db.n)}" <small>[DB${db.no}] · ${db.inst?(o=>{const B=(L.blocks||{})[o];return `DB de instancia de "${esc(o)}" ${!B||B.sys?'(instrucción de sistema)':'[FB'+B.no+']'}`})(db.of||db.inst):'acceso optimizado'}</small></h4><table class="wt dbt"><tr><th>Nombre</th><th>Tipo de datos</th><th>Valor de arranque</th><th title="Remanencia">Remanencia</th><th data-align="right">Valor de observación</th></tr>${rows.map(r=>`<tr${r.c?` title="${esc(r.c)}"`:''}><td data-indent="${r.dep}">${r.head?'▾ ':''}${esc(r.n)}</td><td>${esc(r.t)}</td><td>${r.head?'':esc(fmtV(r.t,V0[r.key]))}</td><td>${r.top&&(r.dep===0)?`<input type="checkbox" data-ret="${esc(db.n)}|${esc(r.n)}"${r.top.ret?' checked':''}${L.retEdit?'':' disabled'} aria-label="Remanencia de ${esc(r.n)}">`:`<span class="rh" data-v="${V(()=>r.top&&r.top.ret?'✓':'')}"></span>`}</td><td class="v" ${r.head?'>':`data-k="${K(()=>r.t==='Bool'&&!!get(r.key))}" data-v="${V(()=>show(r.key))}">`}</td></tr>`).join('')}</table>`).join('');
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
 const dn=isDone(L), a=mDone(L).length+Object.values(qDone(L)).filter(Boolean).length, b=L.ms.length+L.q.length;
 const pc=Math.round(a*100/b), t=dn?'Lección completada':a+' de '+b+' objetivos';
 $('#nav').innerHTML=`<div class="nh"><b>TIA Portal · Nivel 3</b><small class="by">BOJ Automatización &amp; Control</small><div class="bar"><i id="bar-s"></i></div><small>${t}</small><button class="thm" type="button" data-thm aria-label="Cambiar entre modo claro y oscuro"></button><a class="return" href="/cursos/tia-portal-nivel-3#tia-muestra">← Volver al Nivel 3</a></div><h3>Módulo 2 · SCL</h3><a href="#scl-intro" aria-current="page" class="cur ${dn?'ok':''}"><span class="n">${dn?'✓':'3'}</span><span class="t">Primeros pasos en SCL</span></a><h3>Otra muestra gratuita</h3><a class="other" href="/muestras/tia-portal-nivel-3/graph-intro.html"><span class="n">6</span><span class="t">Primera secuencia GRAPH</span></a>`;
 $('#bar-s').style.width=pc+'%';
 $('#pct').textContent=pc+' %';$('#pcs').textContent=t;$('#pbar').style.width=pc+'%';thmLabel();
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
  const alt=L.useAlt&&L.alt,cur=alt?L.alt:L;rungs=cur.rungs||(cur.scl?[]:L.rungs);MAIN=cur.scl?{prog:cur._prog||(cur._prog=sclParse(cur.scl)),ctx:{sub:{},ex:new Set()}}:null;GR=cur.graph||null;if(L.blocks0===undefined)L.blocks0=L.blocks;L.blocks=(alt&&L.alt.blocks)||L.blocks0;if(L.obs0===undefined)L.obs0=L.obs;L.obs=(alt&&L.alt.obs)||L.obs0;bare=!!(alt&&L.alt.bare);
  tg={};since={};bx={};cyc=0;simT=0;first=true;samples=[];FN=[];run=true;cacc=0;
  CALLS=[];const wc=n=>{if(Array.isArray(n))n.forEach(wc);else if(n.k==='par')n.b.forEach(wc);else if(n.k==='call'){prepCall(n,CALLS.length);CALLS.push(n)}};rungs.forEach(r=>wc(r.l));(L.obs||[]).forEach(o=>o.rungs.forEach(r=>wc(r.l)));L.hist=[];
  if(L.view!=null&&!CALLS[L.view])L.view=null;(L.obs||[]).forEach(b=>{b.acc=0;b.n_=0});
  buildData();if(GR)grSetup(GR);initData(false);if(L.init)L.init();
  let db=DBROWS.length+1;allBoxes().forEach(b=>b.db=db++);const gdb={};CALLS.forEach(c=>{const w=n=>{if(Array.isArray(n))n.forEach(w);else if(n.k==='par')n.b.forEach(w);else if(n.k==='box'&&isFB(n)&&!n.mi)n.db=gdb[n.id]||(gdb[n.id]=db++)};c.inner.forEach(r=>w(r.l))});
  const ix=LS.indexOf(L);
  sig=(L.trace||[...L.ins.map(b=>b.t).filter(Boolean),...L.outs.map(q=>q.t)].filter((t,i,a)=>a.indexOf(t)===i).slice(0,6)).map(t=>{const ty=typ(t),isA=ty!=='Bool',b=isA&&allBoxes().find(z=>z.id===t.split('.')[0]);const am=(L.amax||{})[t];
    return{t,a:isA,min:am&&am.length?am[0]:0,max:am?(am.length?am[1]:am):(b?(b.pt||b.pv):1),l:(L.tlab||{})[t]||(isAbs(t)&&L.sym[t]?L.sym[t][0]:opLab(t).replace(/"/g,'')).replace(/_/g,' ')}});
  const wrow=t=>[(isAbs(t)?'"'+(L.sym[t]||[t])[0]+'"':opLab(t)),isAbs(t)?'%'+t:'',typ(t),()=>show(t),()=>typ(t)==='Bool'&&!!get(t),(L.sym[t]||[])[1]||''];
  const rows=[...Object.keys(L.sym).map(wrow),...(L.watch||[]).map(wrow),...allBoxes().flatMap(b=>{const t=b.f[0]==='T';return[[`"${b.id}".${t?'ET':'CV'}`,'%DB'+b.db,t?'Time':'Int',()=>t?fmtT((bx[b.id]||{}).et||0):String((bx[b.id]||{}).cv||0),()=>false,`${b.f}: valor actual`],[`"${b.id}".${b.f==='CTD'?'QD':b.f[0]==='C'?'QU':'Q'}`,'%DB'+b.db,'Bool',()=>(bx[b.id]||{}).q?'TRUE':'FALSE',()=>!!(bx[b.id]||{}).q,`${b.f}: salida`]]})];
  const th=L.th();const hasDB=DBROWS.length>0;
  $('#main').innerHTML=`<div class="lh"><h2>${esc(L.title)}</h2><span class="tag">Lección 3 · Módulo 2</span></div><p class="key">${L.key}</p>
  <div class="lab"><div class="ed"><div class="tb"><button id="run" data-k="${K(()=>!run)}" data-c="go" data-v="${V(()=>run?'Pausa':'RUN')}"></button><button id="step" title="Pausa la CPU y ejecuta un solo ciclo (avanza 100 ms)">1 ciclo</button><button id="rst" title="Pasa la CPU de STOP a RUN: se borra lo no remanente">Reiniciar CPU</button>${L.alt?`<label><input type="checkbox" id="alt"${L.useAlt?' checked':''}>${esc(L.alt.label)}</label>`:''}<span class="cyc" data-v="${V(()=>`Ciclo ${cyc} · ${(simT/1000).toFixed(1).replace('.',',')} s`)}"></span></div><div class="segs">${segsHTML()}</div></div>
  <div class="side">${bench()}<div class="box msb"><h3>Misiones <span class="mc" data-v="${V(()=>mDone(L).length+' de '+L.ms.length)}"></span></h3><ul class="ms" id="ms">${L.ms.map((m,i)=>`<li data-i="${i}" class="${mDone(L).includes(i)?'ok':''}"><i>${mDone(L).includes(i)?'✓':''}</i><span>${m[0]}</span></li>`).join('')}</ul><div class="done" id="done" hidden><span>Lección completada</span><a href="/muestras/tia-portal-nivel-3/graph-intro.html">Primera secuencia GRAPH →</a></div></div></div>
  <div class="ins${insMin&&panelRange.matches?' min':''}"><div class="tabs" role="tablist"><button data-tab="obs" role="tab" class="${tab==='obs'?'cur':''}">${hasDB?'Observación y DB':'Tabla de observación'}</button><button data-tab="trc" role="tab" class="${tab==='trc'?'cur':''}">Diagrama de tiempos</button><button class="mn" id="mn" aria-expanded="${!insMin}">${insMin?'Mostrar panel':'Minimizar panel'}</button></div><div class="panes" data-tab="${tab}"><div class="pane obs"><h4 class="pt">${hasDB?`<span class="ov"><button data-ov="var" class="${obsView==='var'?'cur':''}">Tabla de observación</button><button data-ov="db" class="${obsView==='db'?'cur':''}">Bloques de datos</button></span>`:'Tabla de observación'}</h4>${hasDB?'':''}<div class="ovp" data-ov="${obsView}"><div class="ovv"><table class="wt"><tr><th>Nombre</th><th>Dirección</th><th>Tipo</th><th data-align="right">Valor</th></tr>${rows.map(r=>`<tr title="${esc(r[5])}"><td>${esc(r[0])}</td><td><code>${r[1]}</code></td><td>${r[2]}</td><td class="v" data-k="${K(r[4])}" data-v="${V(r[3])}"></td></tr>`).join('')}</table></div>${hasDB?`<div class="ovd">${dbView()}</div>`:''}</div></div><div class="pane trp"><h4 class="pt">Diagrama de tiempos</h4><div class="fig" data-height="${sig.length*34+30}"><svg id="trs"></svg></div></div></div></div></div>
  <div class="dock" aria-label="Acceso rápido a entradas y salidas">${L.ins.length?`<div class="di">${L.ins.filter(b=>b.k==='sel').map(b=>`<span class="dsel">${b.pos.map((p,j)=>`<button data-sel="${L.ins.indexOf(b)}|${j}" data-k="${K(()=>b.p===j)}" data-c="cur">${esc(p)}</button>`).join('')}</span>`).join('')}${L.ins.filter(b=>b.k!=='sens'&&b.k!=='sel').map(b=>`<button class="db ${b.k==='switch'?(b.c==='emg'?'r':'dsw'):b.c}" data-in="${b.t}" data-k="${K(()=>b.on)}" data-c="dn">${esc(b.n)}</button>`).join('')}</div>`:''}<div class="dq">${L.outs.filter((q,i,a)=>a.findIndex(z=>z.t===q.t)===i).map(q=>`<span><i data-k="${K(()=>!!get(q.t))}" data-lamp="${q.c}"></i>${esc(q.n)}</span>`).join('')}</div></div>
  <div class="cols"><div class="th">${th}<div class="note"><b>En TIA Portal</b>${L.tia}</div><div class="note bad"><b>Error típico</b>${L.err}${L.alt?`<small class="alth">Pruébalo en el simulador: marca la casilla «${esc(L.alt.label)}», arriba del programa.</small>`:''}</div></div>
  <div><div class="box"><h3>Comprueba lo aprendido</h3>${L.q.map((q,i)=>`<div class="q" data-q="${i}"><p>${q[0]}</p>${qOrd(L.id,i,q[1].length).map(j=>`<button data-o="${j}" class="${qDone(L)[i]&&j===q[2]?'yes':''}">${q[1][j]}</button>`).join('')}<p class="ex"${qDone(L)[i]?'':' hidden'}>${q[3]}</p></div>`).join('')}</div></div></div>
  ${L.shot?`<section class="real"><h3>Así se ve en TIA Portal <small>${esc(L.shot.sub)}</small></h3><div class="rg"><figure>${[].concat(L.shot.src).map((u,i)=>`<button data-zoom="${u}" class="shv"${i?' hidden':''} aria-label="Ampliar captura"><img src="${u}" alt="${esc(L.shot.alt)}" width="1366" height="739" loading="lazy"></button>`).join('')}${[].concat(L.shot.src).length>1?`<div class="shs" role="tablist">${[].concat(L.shot.src).map((u,i)=>`<button data-shv="${i}" class="${i?'':'cur'}">${esc((L.shot.views||[])[i]||'Vista '+(i+1))}</button>`).join('')}</div>`:''}<figcaption>Captura real de TIA Portal V20 · clic para ampliar</figcaption></figure><ol>${L.shot.pts.map(p=>`<li>${p}</li>`).join('')}</ol></div></section>`:''}
  <div class="nx"><a href="/cursos/tia-portal-nivel-3#tia-muestra">← Volver al Nivel 3</a><a href="/muestras/tia-portal-nivel-3/graph-intro.html">Primera secuencia GRAPH →</a></div>
<p class="foot">Simulador didáctico: reproduce la lógica y la visualización de LAD, SCL y GRAPH en TIA Portal (S7-1200/1500), no sustituye a PLCSIM ni a una CPU real. Tu progreso se guarda en este navegador. La muestra guarda el avance por separado del curso completo.</p><p class="foot">Material de uso personal del alumno: prohibida su copia, reventa o distribución. © 2026 BOJ Automatización &amp; Control. Curso independiente, sin relación con Siemens AG. SIMATIC, S7-1200, S7-1500, S7-PLCSIM, SINAMICS, WinCC y TIA Portal son marcas registradas de Siemens AG; las capturas de pantalla se muestran con fines educativos.</p>`;
  bind();nav();scan(0);paint();checkDone();
  trRO.disconnect();trRO.observe($('#trs'));
}
function qOrd(id,i,n){let h=2166136261;for(const c of id+'#'+i)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;const o=[...Array(n).keys()];for(let k=n-1;k>0;k--){h=Math.imul(h^(h>>>15),2246822507)>>>0;h=(h^(h>>>13))>>>0;const r=h%(k+1);[o[k],o[r]]=[o[r],o[k]]}return o}
function bind(){const root=$('#main');
 root.querySelectorAll('[data-draw]').forEach(x=>{const w=Number(x.getAttribute('width')),g=x.dataset.draw==='gr';
 x.style.height='auto';x.style.maxWidth=g?'100%':w+'px';x.style.minWidth=(g?Math.min(w,780):Math.round(w*.92))+'px';if(!g)x.style.width='100%'});
 root.querySelectorAll('[data-lamp]').forEach(x=>x.style.setProperty('--lc',LC[x.dataset.lamp]||LC.g));
 root.querySelectorAll('[data-indent]').forEach(x=>x.style.paddingLeft=(8+16*Number(x.dataset.indent))+'px');
 root.querySelectorAll('[data-height]').forEach(x=>x.style.height=Number(x.dataset.height)+'px');
 root.querySelectorAll('[data-align]').forEach(x=>x.classList.add('sample-right'));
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
    const W=wOf(c.inner),s=B.exec?'<p class="note" data-margin="notice"><b>Instrucción de sistema</b>El código de '+esc(c.b)+' no se puede abrir: es una instrucción de Siemens. '+(B.sysNote||'Lo que sí ves es su interfaz y su DB de instancia, donde viven los parámetros PID. Se ajustan desde la ventana de puesta en servicio.')+'</p>':B.scl?sclHTML(B._prog,c.ctx,'Lenguaje: SCL'):c.inner.map((r,i)=>segH(r,i,W)).join(''),f=ifaceHTML(c,B);LBL=null;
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
  return`<table class="wt ifc"><caption>Interfaz del bloque, con los valores de esta llamada</caption><tr><th>Nombre</th><th>Tipo de datos</th><th>Parámetro de la llamada</th><th data-align="right">Valor</th></tr>${['Input','Output','InOut','Static','Temp'].filter(s=>(B.iface[s]||[]).length).map(s=>`<tr class="sec"><td colspan="4"><b>${s}</b> <small>${sec[s]}</small></td></tr>`+B.iface[s].map(v=>{const k=c.sub[v.n],tm=IECT[v.t];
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
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.cyc){L.cyc=+t.value;cacc=0;toast('Tiempo de ciclo de OB1: '+t.value+' ms');return}if(t.dataset.chk){L.mem[t.dataset.chk]=t.checked;return}if(t.dataset.pid){const v=Number(t.value);if(!t.value.trim()||!Number.isFinite(Math.fround(v))||v<0){t.value=String(+get(t.dataset.pid).toFixed(3));return toast('Valor no válido. Se conserva el valor anterior.')}put(t.dataset.pid,v);L.mem.pidEdit=(L.mem.pidEdit||0)+1;toast(t.dataset.pid.split('.').pop()+' = '+String(v).replace('.',',')+' cargado en el DB de instancia');return}if(t.dataset.ret){const[d,v]=t.dataset.ret.split('|');const x=L.dbs.find(z=>z.n===d).vars.find(z=>z.n===v);x.ret=t.checked;L.mem.retChg=1;toast(`${v}: ${t.checked?'remanente':'no remanente'}. Se aplica al próximo arranque de la CPU`);return}if(L.change)L.change(t)});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.ana==null)return;const a=L.ana[+t.dataset.ana];let v=+t.value;if(isNaN(v))return;v=Math.max(a.min||0,Math.min(a.max??27648,v));a.v=v;document.querySelectorAll(`[data-ana="${t.dataset.ana}"]`).forEach(x=>{if(x!==t)x.value=v});L.mem.ana=1});
document.addEventListener('click',e=>{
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
  else if(t.dataset.zoom){let d=$('#zoom');if(!d){d=document.createElement('dialog');d.id='zoom';d.className='zoom';d.innerHTML='<form method="dialog"><button>Cerrar ✕</button></form><img alt="">';d.addEventListener('click',e=>{if(e.target===d||e.target.tagName==='IMG')d.close()});document.body.append(d)}d.querySelector('img').alt=t.querySelector('img')?.alt||L.shot.alt;d.querySelector('img').src=t.dataset.zoom;d.showModal()}
  else if(t.id==='mn'){insMin=!insMin;try{localStorage.setItem(KEY+'-min',insMin?'1':'0')}catch(e){}const p=$('.ins');p.classList.toggle('min',insMin);t.textContent=insMin?'Mostrar panel':'Minimizar panel';t.setAttribute('aria-expanded',String(!insMin));if(!insMin){p.querySelector('.panes').dataset.tab=tab;drawTrace()}}
  else if(t.dataset.tab){if(insMin)$('#mn').click();tab=t.dataset.tab;try{localStorage.setItem(KEY+'-tab',tab)}catch(e){}$('.panes').dataset.tab=tab;document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('cur',x.dataset.tab===tab));drawTrace()}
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
document.addEventListener('click',e=>{if(!e.target.closest('[data-thm]'))return;const t=thmNow()==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.setItem('boj-n3-muestra-tema',t)}catch(x){}thmLabel()});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',thmLabel);
thmLabel();


})();