// Generado desde la lección 1.8 por scripts/export-nivel-cero.mjs
const t=(x,y,a,size=19,c='#113551',an='middle')=>'<text text-anchor="'+an+'" x="'+x+'" y="'+y+'" font-size="'+size+'" font-weight="650" fill="'+c+'">'+a+'</text>'
// Estación de llenado de los módulos de iniciación. Eje de trabajo x = 280.
// La botella apoya en y = 279. Ningún elemento fijo invade el paso de envases.
const azul='#0073bb',mar='#103752',claro='#e4f3fc',verde='#00775e'
const rect=(x,y,w,h,c,r=0,b='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${b}" stroke-width="1.5"/>`
const punto=(x,y,r,c,b='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${b}" stroke-width="1.5"/>`
const trazo=(d,c,w,props='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${props}/>`
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const grad=(id,col,v=false)=>`<linearGradient id="l1${id}" x2="${v?0:1}" y2="${v?1:0}">${col.map((c,i)=>`<stop offset="${i/(col.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
const inox='url(#l1Inox)',luz='url(#l1Agua)',carcasa='url(#l1Azul)',tubo='url(#l1Tubo)'
export const baseLinea=`<defs>
 ${grad('Inox',['#648aa0','#d7ecf4','#fff','#bbd4e2','#617e95'])}
 ${grad('Tubo',['#68899f','#f4fbff','#c6d9e8','#597f94'],true)}
 ${grad('Azul',['#2eb9f5','#006dae','#00416d'],true)}
 ${grad('Agua',['#0095d4','#2dcaff','#07a3df','#0082cc'])}
 <pattern id="l1Puntos" width="18" height="18" patternUnits="userSpaceOnUse">${punto(9,9,1,'#bedbed')}</pattern>
 <clipPath id="l1Borde">${rect(0,0,560,367,'#fff',16)}</clipPath>
 </defs>
 ${rect(0,0,560,367,'#eff8ff',16)+rect(0,0,560,367,'url(#l1Puntos)',16)}
 <g clip-path="url(#l1Borde)">
 ${rect(0,279,560,36,mar)+rect(0,283,560,28,'#365b78')+
 rep(20,i=>punto(14+28*i,297,11,inox,'#143a59')+punto(14+28*i,297,4,mar))+
 trazo('M0 316H560',azul,5)+rect(0,320,560,47,mar)}
 </g>
 ${trazo('M26 95H280V128',mar,16)+trazo('M26 95H280V128','#3b9fc4',13)+trazo('M26 91H276','#ace6fc',3)}
 ${rect(19,80,13,30,inox,2,mar)+rect(138,83,14,24,inox,2,mar)+rect(241,82,13,26,inox,2,mar)}
 ${rect(252,111,56,32,carcasa,6,mar)+rect(247,134,66,12,tubo,2,mar)+rect(266,146,28,11,inox,3,mar)+rect(274,157,12,8,inox,1,mar)}
 ${trazo('M32 142H164',mar,7)+rect(20,129,14,25,inox,3,mar)+rect(139,134,12,16,inox,2,mar)+rect(164,120,44,42,carcasa,6,mar)+rect(205,132,13,24,tubo,2,mar)+rect(217,134,6,20,'#133853',2)}
 ${punto(184,141,10,mar)+punto(280,123,9,mar)}
 ${rect(348,79,194,81,mar,10)+rect(355,86,180,67,'#09253a',6)+trazo('M364 122H526','#2c5772',1.5)}
 ${trazo('M174 40h17l-6 -6m6 6 -6 6 M369 40h17l-6 -6m6 6 -6 6','#537e9b',2.5)}
`
export const duracion=4200
function estado(s,ms){
 if(!s.enCurso){
   const i=s.fase||0
   return {i,x:[72,169,280,280,280,280,280,477][i],ml:i<4?0:i===4?260:500,abierta:i===4||i===5,mueve:i===1||i===2||i===7&&!s.n,detecta:i>=2&&i<=6}
 }
 // Una misma línea de tiempo mueve la cinta, conmuta las señales y dosifica.
 // El inicio del siguiente ciclo también retira el envase que acabamos de llenar.
 const origen=s.n?-33:72
 const limita=n=>Math.min(1,Math.max(0,n))
 const viaje=limita(ms/1000),salida=limita((ms-3370)/830)
 const avance=(280-origen)*(2*viaje-viaje*viaje)
 const x=origen+avance+197*salida*salida
 const detecta=x>=272&&x<=288,abierta=ms>=1420&&ms<3050
 const ml=ms<1420?0:ms>=3050?500:Math.floor(500*(ms-1420)/1630)
 const i=ms<1000?detecta?2:1:ms<1420?3:ms<3050?4:ms<3370?6:7
 return {i,x,ml,abierta,detecta,mueve:ms<1000||ms>=3370&&ms<duracion,previa:s.n?477+avance:null}
}
function envase(x,ml){
 const h=ml*.122
 return `<g transform="translate(${x.toFixed(2)} 0)">
 <ellipse cy="278" rx="29" ry="3" fill="#173d5355"/>
 <path d="M-10 180V193Q-10 196 -17 201Q-26 207 -26 217V269Q-26 278 -18 278H18Q26 278 26 269V217Q26 207 17 201Q10 196 10 193V180Z" fill="#f5fcffec" stroke="#3d85ab" stroke-width="2.5"/>
 ${h>0?rect(-23,275-h,46,h,luz,Math.min(5,h/2))+`<ellipse cy="${275-h}" rx="22" ry="${Math.min(2,h/2)}" fill="#69dbfa"/>`:''}
 ${trazo('M-18 269V221Q-18 212 -12 207','#fff',4)+trazo('M12 219H24M15 233H24M15 247H24M15 261H24','#17688e',2)}
 ${rect(-12,176,24,6,'#d6effa',2,'#377fa7')+trazo('M-11 187H11','#629ab6',2)}
 </g>`
}
function piloto(x,nombre,valor,activo){
 const c=activo?verde:'#52718a'
 return rect(x,10,153,57,activo?'#e1fbf3':'#fff',10,activo?'#1c9f89':'#bed6e7')
 +punto(x+17,27,5,activo?'#00a381':'#a5bbcc')
 +t(x+85,31,nombre,18,mar)+t(x+76,56,valor,18,c)
}
export function cuadro(s,ms){
 const {i,x,ml,abierta,detecta,mueve,previa}=estado(s,ms)
 const n=s.n||0,control=['Espera','Transporta','Pide parar','Verifica','Dosifica','Pide cerrar','Fin de dosis',mueve?'Traslado':'Fin de ciclo'][i]
 const fase=['Listo para recibir','Entrada de la botella','Envase detectado','Posición confirmada','Llenado','Cantidad alcanzada','Válvula cerrada',mueve?'Salida del envase':'Ciclo completo'][i]
 const r='Meta · 500 mL'
 return piloto(11,'Sensor',detecta?'Presencia':'Libre',detecta)
 +piloto(204,'Controlador',control,i>=2&&i<=6)
 +piloto(396,'Válvula',abierta?'Abierta':'Cerrada',abierta)
 +punto(184,141,6,detecta?'#61ffd8':'#abc5d7')+punto(280,123,5,abierta?'#5cffe0':'#abc5d7')
 +trazo('M223 146L272 194',detecta?'#00a77f':'#ca7334',2.6,'stroke-dasharray="5 5"')
 +t(445,114,ml+' mL',26,'#fff')+t(445,146,mueve?'Cinta en marcha':'Cinta detenida',18,mueve?'#7cf2d4':'#ccedff')
 +trazo('M0 281H560',mueve?'#39dab5':'#85b1cd',3,'stroke-dasharray="13 9" stroke-dashoffset="'+(-x%22)+'"')
 +`<g clip-path="url(#l1Borde)">${previa&&previa<590?envase(previa,500):''}${envase(x,ml)}</g>`
 +(abierta?trazo('M280 165V'+(275-ml*.122),'#09afe6',5)+trazo('M280 165V'+(275-ml*.122),'#b4f5ff',1.7,'stroke-dasharray="7 6" stroke-dashoffset="'+(-ms/12%13)+'"'):'')
 +t(20,350,fase,19,'white','start')+t(540,350,r,19,'#9cebff','end')
}
