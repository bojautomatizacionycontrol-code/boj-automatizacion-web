const fotos=[{"file":"llenadora.jpg","title":"USMC-090428-M-2360J-002","author":"Cpl. Jo Jones, USMC","caption":"Varias botellas reciben agua al mismo tiempo en una llenadora industrial.","source":"https://commons.wikimedia.org/wiki/File:USMC-090428-M-2360J-002.jpg","license":"Dominio público en EE. UU. · USMC","licenseUrl":"https://commons.wikimedia.org/wiki/Template:PD-USGov-Military","changes":"Miniatura de Wikimedia Commons sin editar.","url":"/muestras/automatizacion-desde-cero/recurso-5.jpeg"},{"file":"linea.jpg","title":"US Navy 030428-N-6477M-005","author":"Eli J. Medellin, U.S. Navy","caption":"El rollo suministra etiquetas para las botellas de agua que pasan por la línea.","source":"https://commons.wikimedia.org/wiki/File:US_Navy_030428-N-6477M-005_The_city_of_Everett_bottled_20,000_bottles_of_water_at_a_local_bottling_company_commemorating_the_homecoming_of_the_USS_Abraham_Lincoln_(CVN_72).jpg","license":"Dominio público en EE. UU. · U.S. Navy","licenseUrl":"https://creativecommons.org/publicdomain/mark/1.0/","changes":"Miniatura de Wikimedia Commons sin editar.","url":"/muestras/automatizacion-desde-cero/recurso-6.jpeg"},{"file":"tratamiento.jpg","title":"A 1000 liter reverse osmosis plant for commercial use","author":"Vishalsh521","caption":"En este equipo de tratamiento, el agua pasa a presión por membranas que retienen gran parte de las sales disueltas.","source":"https://commons.wikimedia.org/wiki/File:A_1000_liter_reverse_osmosis_plant_for_commercial_use.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","changes":"Miniatura de Wikimedia Commons sin editar.","url":"/muestras/automatizacion-desde-cero/recurso-7.jpeg"}];
const DESTINO_NIVEL_0=(function destinoMuestra(search) {
  const query = new URLSearchParams(search);
  const origins = query.getAll("origen");
  const store = origins.length === 1 && origins[0] === "impultienda";
  const base = store ? "https://boj-automatizacion-nivel-0.impultienda.ar/" : "/cursos/automatizacion-desde-cero";
  const campaign = new URLSearchParams();
  const primary = ["utm_source", "utm_medium", "utm_campaign"];
  const fields = store ? [...primary, "utm_content", "utm_term", "utm_id"] : primary;
  const code = store ? /^[\p{L}\p{N}][\p{L}\p{N} _|.#()+-]{0,99}$/u : /^[a-z][a-z0-9_-]{0,47}$/i;
  for (const key of fields) {
    const values = query.getAll(key);
    if (values.length === 1 && code.test(values[0])) campaign.set(key, store ? values[0] : values[0].toLowerCase());
  }
  const keep = store ? campaign.size > 0 : campaign.size === primary.length;
  return base + (keep ? "?" + campaign : "") + "#precio";
})(location.search)
;
const imagenes={"p0":{"titulo":"Interruptor de maniobra","pie":"Mecanismo de apertura y cierre. La función de seccionamiento depende del dispositivo utilizado.","url":"/muestras/automatizacion-desde-cero/recurso-8.jpeg","credito":"Dmitry G / \u003ca target=\"_blank\" rel=\"noopener\" href=\"https://commons.wikimedia.org/wiki/File:EATON_IS-32-1.JPG\">Wikimedia Commons\u003c/a> / \u003ca target=\"_blank\" rel=\"noopener\" href=\"https://creativecommons.org/licenses/by-sa/3.0/\">CC BY-SA 3.0\u003c/a>"},"p1":{"titulo":"Protección termomagnética","pie":"Vista del mecanismo interno de un interruptor automático.","url":"/muestras/automatizacion-desde-cero/recurso-9.jpeg","credito":"Marco-279 / \u003ca target=\"_blank\" rel=\"noopener\" href=\"https://commons.wikimedia.org/wiki/File:MCB_Hager_C10.jpg\">Wikimedia Commons\u003c/a> / \u003ca target=\"_blank\" rel=\"noopener\" href=\"https://creativecommons.org/licenses/by-sa/4.0/\">CC BY-SA 4.0\u003c/a>"},"p2":{"titulo":"Fuente de alimentación","pie":"La etiqueta indica una salida de 24 V de corriente continua.","url":"/muestras/automatizacion-desde-cero/recurso-10.jpeg","credito":"Mithilrkadam / \u003ca target=\"_blank\" rel=\"noopener\" href=\"https://commons.wikimedia.org/wiki/File:24V_DC_power_supply_din_mount_2.5A.jpg\">Wikimedia Commons\u003c/a> / \u003ca target=\"_blank\" rel=\"noopener\" href=\"https://creativecommons.org/licenses/by-sa/4.0/\">CC BY-SA 4.0\u003c/a>"},"p3":{"titulo":"Contactor","pie":"Vista de sus piezas separadas. La bobina acciona los contactos.","url":"/muestras/automatizacion-desde-cero/recurso-11.jpeg","credito":"Dmitry G / \u003ca target=\"_blank\" rel=\"noopener\" href=\"https://commons.wikimedia.org/wiki/File:Telemecanique_contactor.JPG\">Wikimedia Commons\u003c/a> / \u003ca target=\"_blank\" rel=\"noopener\" href=\"https://creativecommons.org/licenses/by-sa/3.0/\">CC BY-SA 3.0\u003c/a>"},"p4":{"titulo":"Relés","pie":"Ejemplos de relés en una instalación.","url":"/muestras/automatizacion-desde-cero/recurso-12.jpeg","credito":"© Tomas Castelazo, www.tomascastelazo.com / \u003ca target=\"_blank\" rel=\"noopener\" href=\"https://commons.wikimedia.org/wiki/File:Electrical_Relays.jpg\">Wikimedia Commons\u003c/a> / \u003ca target=\"_blank\" rel=\"noopener\" href=\"https://creativecommons.org/licenses/by-sa/4.0/\">CC BY-SA 4.0\u003c/a>"},"p5":{"titulo":"Variador de frecuencia","pie":"Ejemplo con pantalla y teclado de operación.","url":"/muestras/automatizacion-desde-cero/recurso-13.jpeg","credito":"Wikipedia user C J Cowie / \u003ca target=\"_blank\" rel=\"noopener\" href=\"https://commons.wikimedia.org/wiki/File:Small_variable-frequency_drive.jpg\">Wikimedia Commons\u003c/a> / \u003ca target=\"_blank\" rel=\"noopener\" href=\"https://creativecommons.org/licenses/by-sa/3.0/\">CC BY-SA 3.0\u003c/a>"},"p6":{"titulo":"Bornera","pie":"Ejemplo de terminales numerados en un gabinete de baterías.","url":"/muestras/automatizacion-desde-cero/recurso-14.jpeg","credito":"tony_duell / \u003ca target=\"_blank\" rel=\"noopener\" href=\"https://commons.wikimedia.org/wiki/File:Cabinet_Terminal_Block.jpg\">Wikimedia Commons\u003c/a> / \u003ca target=\"_blank\" rel=\"noopener\" href=\"https://creativecommons.org/licenses/by/2.0/\">CC BY 2.0\u003c/a>"},"p7":{"titulo":"PLC","pie":"Un SIMATIC S7-1200 con sus módulos.","url":"/muestras/automatizacion-desde-cero/recurso-15.jpeg","credito":"UlrichAAB / \u003ca target=\"_blank\" rel=\"noopener\" href=\"https://commons.wikimedia.org/wiki/File:Simatic_S7-1200.JPG\">Wikimedia Commons\u003c/a> / \u003ca target=\"_blank\" rel=\"noopener\" href=\"https://creativecommons.org/licenses/by-sa/3.0/\">CC BY-SA 3.0\u003c/a>"}}
;
// Ilustración axonométrica de la planta BOJ. X e Y son los dos ejes del piso.
const planoGeneral=[0,0,844,476]
// La mesa y los envases comparten eje y cota. Coordenadas del piso, antes de proyectar.
const paso=22, inicioX=35, ejeX=375, ejeY=300, pisoCinta=47
const posLlenado=5, posTapado=11, posEtiqueta=18, posiciones=22
// Un cuarto de circunferencia acorta el trayecto de una esquina recta.
// Elegimos el radio para que el paso 18 esté exactamente en la etiquetadora.
const radio=(ejeX-inicioX+ejeY-231-posEtiqueta*paso)/(2-Math.PI/2)
const recta=ejeX-inicioX-radio, arco=radio*Math.PI/2
function via(distancia,lado=0){
 if(distancia<=recta)return [inicioX+distancia,ejeY+lado]
 if(distancia>=recta+arco)return [ejeX+lado,ejeY-radio-(distancia-recta-arco)]
 const ang=(distancia-recta)/radio
 return [ejeX-radio+(radio+lado)*Math.sin(ang),ejeY-radio+(radio+lado)*Math.cos(ang)]
}
function proyectar(x,y,z=0){return [350+x-y,124+.4*(x+y)-z]}
function planta(foco='') {
 let s=''
 const draw=v=>{s+=v}, rnd=n=>Math.round(n*100)/100, P=(x,y,z=0)=>proyectar(x,y,z).map(rnd)
 const metal=['#f7fcff','#b7d2e0','#8caabc'],blue=['#4dc4fb','#0878c1','#09538b'],ink=['#53738c','#254660','#183752'],teal=['#86e5e0','#19a5ac','#14717e'],light=['#fff','#e1eef6','#bdd6e4'],gold=['#ffe7a5','#f9ae39','#d77a19'],kraft=['#f7d79c','#d7a364','#b57940']
 const poly=(p,c,a='')=>draw('<polygon points="'+p.map(q=>P(...q)).join(' ')+'" fill="'+c+'" '+a+'/>')
 const line=(p,c,w=1,a='')=>draw('<polyline points="'+p.map(q=>P(...q)).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round" '+a+'/>')
 const face=(x,y,z,w,d,c,a='')=>poly([[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],c,a)
 const shadow=(x,y,w,d,opacity=.17)=>face(x+4,y+4,1,w+5,d+5,'#24496c','opacity="'+opacity+'" filter="url(#soft)"')
 function box(x,y,z,w,d,h,c=metal){
   let [a,b,l]=c
   poly([[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]],b)
   poly([[x+w,y+d,z],[x+w,y,z],[x+w,y,z+h],[x+w,y+d,z+h]],l)
   face(x,y,z+h,w,d,a)
 }
 function cyl(x,y,z,r,h,mat='inox',top='#eaf6fc'){
   const [u,v]=P(x,y,z), ry=r*.4
   draw(`<path d="M${u-r} ${v-h}v${h}a${r} ${ry} 0 0 0 ${r*2} 0v-${h}Z" fill="url(#${mat})"/><ellipse cx="${u}" cy="${v-h}" rx="${r}" ry="${ry}" fill="${top}"/>`)
 }
 function pipe(arr,c='#5d849c',w=5,flow=false) {
    line(arr,'#1a3f5488',w+1.2);line(arr,c,w)
    line(arr.map(([a,b,d])=>[a,b,d+w*.21]),'#ffffff6b',w*.25)
    if(flow) line(arr,'#ddfbff',w*.35,'class="flow" stroke-dasharray="3 21"')
 }
 function wallText(x,y,z,t,size,fill='#fff',right=false) {
    const [a,b]=P(x,y,z)
    draw(`<text transform="matrix(1 ${right?-.4:.4} 0 1 ${a} ${b})" font-size="${size}" font-family="Geist,Arial,sans-serif" font-weight="800" fill="${fill}" letter-spacing="-.5">${t}</text>`)
 }
 function panel(x,y,z,w,h) {
    box(x,y,z,w,4,h,light)
    box(x+2,y+4,z+h*.4,w-4,1,h*.47,ink)
    box(x+3,y+5,z+h*.53,w*.32,.5,1.5,teal)
    for (let i=0;i<3;i++) box(x+2+i*(w-3)/3,y+4,z+3,2,1,2,[teal,gold,blue][i])
 }
 function lamp(x,y,z) {
    cyl(x,y,z,1.2,11,'post');cyl(x,y,z+9,2.6,2,'post')
    cyl(x,y,z+11,2.6,4,'orange','#ffd988');cyl(x,y,z+15,2.6,6,'green','#9dffde')
    const [u,v]=P(x,y,z+18);draw(`<circle cx="${u}" cy="${v}" r="5" class="blink" fill="#41ffc2" opacity=".4"/>`)
 }
 // Barandas del perímetro de la línea de envasado.
 function rail(x,y,z,w,d,h=17) {
   let n=Math.ceil((w+d)/28)
   for(let i=0;i<=n;i++)line([[x+w*i/n,y+d*i/n,z],[x+w*i/n,y+d*i/n,z+h]],'#df8619',1.8)
   for(let f of [.55,1])line([[x,y,z+h*f],[x+w,y+d,z+h*f]],'#ffb32b',2)
 }
 draw(`<defs>
   <filter id="soft" x="-50%" y="-60%" width="200%" height="240%"><feGaussianBlur stdDeviation="4"/></filter>
   <linearGradient id="inox"><stop stop-color="#67889e"/><stop offset=".18" stop-color="#cce3ef"/><stop offset=".32" stop-color="#f6fdff"/><stop offset=".52" stop-color="#bed4de"/><stop offset=".83" stop-color="#7996aa"/><stop offset="1" stop-color="#54748b"/></linearGradient>
   <linearGradient id="aqua"><stop stop-color="#0d68ad"/><stop offset=".27" stop-color="#46c7fb"/><stop offset=".52" stop-color="#13a3ec"/><stop offset="1" stop-color="#00518d"/></linearGradient>
   <linearGradient id="green"><stop stop-color="#0c846b"/><stop offset=".42" stop-color="#60ffb7"/><stop offset="1" stop-color="#14b489"/></linearGradient>
   <linearGradient id="orange"><stop stop-color="#d16a19"/><stop offset=".43" stop-color="#ffc34a"/><stop offset="1" stop-color="#e77b1e"/></linearGradient>
   <linearGradient id="post"><stop stop-color="#23455f"/><stop offset=".45" stop-color="#6889a1"/><stop offset="1" stop-color="#14334e"/></linearGradient>
   <linearGradient id="glass" x2=".7" y2="1"><stop stop-color="#d7faff" stop-opacity=".88"/><stop offset=".5" stop-color="#60bcdf" stop-opacity=".22"/><stop offset="1" stop-color="#287499" stop-opacity=".34"/></linearGradient>
   <linearGradient id="floor" x2="0" y2="1"><stop stop-color="#b7cedd"/><stop offset=".6" stop-color="#e6f3fb"/><stop offset="1" stop-color="#f5fbff"/></linearGradient>
   <g id="bempty">
    <ellipse rx="6" ry="2" cy="1" fill="#062c4e" opacity=".35"/>
    <path d="M-2 -20h4v4l2.6 3v11.4Q4 .5 0 .5T-4.6 -1.6V-13l2.6 -3z" fill="#e0faff" fill-opacity=".88" stroke="#477e9a" stroke-width=".85"/>
    <ellipse rx="2.3" ry="1" cy="-20" fill="#85c8e4"/>
   </g>
   <g id="aguaBotella"><path d="M-4 -12H4V-1Q0 .5 -4 -1Z" fill="#17baf1"/><ellipse cy="-12" rx="4" ry=".9" fill="#73e5ff"/></g>
   <rect id="tapon" x="-2.65" y="-22" width="5.3" height="3.4" rx=".85" fill="#005897"/>
   <g id="etiqueta"><rect x="-4.7" y="-10.8" width="9.4" height="7" rx="1.5" fill="#fff"/><path d="M-4 -7h8" stroke="#0074bf" stroke-width="2.1"/></g>
 </defs>`)
 if(foco)return s+maquetaServicios(foco)
 draw('<g data-zone="base">')
 // Losa, juntas, carpintería y ventanales
 shadow(-6,-6,480,346,.24)
 box(-6,-6,-22,477,340,13,ink);box(-6,-6,-9,477,340,3,blue)
 box(-6,-6,-6,477,340,7,['url(#floor)','#cddfe9','#98b7cd'])
 for(let y=0;y<335;y+=25)line([[0,y,1],[470,y,1]],'#a6bfce70',.8)
 for(let x=0;x<=470;x+=25)line([[x,0,1],[x,334,1]],'#a6bfce70',.8)
 box(-5,-5,0,8,339,99,light);box(0,-5,0,470,8,99,metal)
 for(let i=0;i<9;i++){
    if(i!==2&&i!==3) {
      box(8+i*51,3,44,45,2,43,ink)
      for(let a=0;a<3;a++)for(let b=0;b<2;b++)box(9+i*51+a*14.5,5,45+b*20.5,13,1,19,['#8ad0ee',b?'#94d4ee':'#71b6d6','#658eaf'])
      line([[17+i*51,6,85],[10+i*51,6,67]],'#ffffff55',3)
    }
    box(3+i*51,3,0,4,3,98,metal)
 }
 for(let i=0;i<6;i++){
    box(3,8+i*54,43,3,48,44,ink)
    for(let a=0;a<3;a++)for(let b=0;b<2;b++)box(6,10+i*54+a*15.5,44+b*21,1,14,19,['#87bdd6','#6992ad',b?'#ade2f8':'#86c9e7'])
    box(3,3+i*54,0,5,4,98,metal)
 }
 box(-7,-7,98,11,341,5,ink);box(3,-7,98,468,11,5,ink)
 box(106,4,43,99,3,45,ink);wallText(126,8,55,'BOJ',31);box(110,8,48,4,1,35,blue)
 box(0,3,20,470,1,5,blue);box(3,0,20,1,334,5,blue)
 draw('</g>')
 draw(maquetaServicios())
 draw('<g data-zone="rail">')
 // Señalización de circulaciones y de seguridad
 face(22,260,2,308,4,'#ffbd30');face(334,93,2,4,171,'#ffbd30');face(410,73,2,4,225,'#ffbd30')
 for(let i=0;i<7;i++)face(392,274+i*7,2,65,3,'#fff')
 rail(54,259,3,68,0);rail(219,259,3,79,0)
 rail(334,117,3,0,91)
 draw('</g><g data-zone="line">')
 // La línea recorre la cara frontal y gira hacia el fondo. Primero todo el
 // soporte, después los envases y al final solo las protecciones delanteras.
 const machines=[
   [112,273,70,53,100],[243,273,73,53,99],
   [349,202,52,64,99],[349,125,52,52,97]
 ]
 function packing(x,y,z) {
    box(x,y,z,31,27,25,kraft);box(x+13,y,z+25,5,27,.5,light)
    box(x+13,y+27,z+21,5,.3,4,light);box(x+3,y+27,z+6,13,.6,9,light)
    for(let i=0;i<5;i++)box(x+4+i*2,y+28,z+7,.9,.3,6,ink)
 }
 function carrier(){
   const end=posEtiqueta*paso+231-72
   const stations=[-14,recta,...Array.from({length:32},(_,k)=>recta+arco*(k+1)/32),end]
   const side=(d,h)=>stations.map(u=>[...via(u,d),h])
   const band=(left,z,right,t,c)=>poly([...side(left,z),...side(right,t).reverse()],c)
   band(-11,1,22,1,'#173f5d22')
   for(let u of [2,50,172,201,290,335,376,430,496,540]){
     for(let d of [-12,12]){
       let [x,y]=via(u,d)
       box(x-2.5,y-2.5,1,5,5,36,metal);box(x-3.5,y-3.5,1,7,7,4,ink)
     }
   }
   machines.forEach(([x,y,w,d,h],kind)=>{
     shadow(x,y,w,d)
     box(x,y,2,w,d,4,ink);box(x,y,6,w,d,26,light);box(x,y,30,w,d,5,blue)
     box(x,y,35,3,3,h-35,metal)
     // Los dos montantes del fondo quedan tras los envases que se acercan.
     if(kind<2)box(x+w-3,y,35,3,3,h-35,metal)
     else{
       box(x,y+d-3,35,3,3,h-35,metal)
       for(let i=0;i<3;i++)box(x+5,y+d,14+i*3,14,1,1,metal)
     }
   })
   box(20,281,35,42,4,44,metal)
   // Perfiles a lo largo de la curva, sin travesaño en la unión.
   draw('<g data-part="conveyor">')
   band(17,34,17,46,'#183752')
   band(17,37,17,42,'#0878c1')
   band(17,42,17,46,'#a4c4d8')
   band(-17,pisoCinta,17,pisoCinta,'#415f73')
   for(let u=-13;u<end-2;u+=5){
     faceRoller(u,Math.min(u+2.3,end))
   }
   function faceRoller(a,b){
     poly([[...via(a,-15),47],[...via(a,15),47],[...via(b,15),47],[...via(b,-15),47]],'#7293a7')
   }
   for(let sign of [-1,1]){
     line(side(16*sign,47),'#96bfd5',2.2)
     line(side(16*sign,47.9),'#f0f9ff',1.1)
   }
   line(side(17,34),'#102e4c',1.4)
   draw('</g>')
 }
 carrier()
 // Interior de cada módulo a la altura real de trabajo.
 const [fillX,fillY]=via(posLlenado*paso),[capX,capY]=via(posTapado*paso)
 const [fillU,fillV]=P(fillX,fillY,pisoCinta+1)
 cyl(fillX,fillY,87,10,13,'inox')
 cyl(fillX,fillY,80,5,7,'aqua')
 cyl(fillX,fillY,73,2.5,7,'inox')
 draw(`<path data-part="jet" transform="translate(${fillU} ${fillV})" d="M0 -25V-20" stroke="#009fe8" stroke-width="1.7" opacity="0"/>`)
 cyl(capX,capY,86,10,13,'inox')
 draw('<g data-part="head">')
 cyl(capX,capY,80,6,8,'inox');cyl(capX,capY,76,5,5,'aqua')
 draw('</g>')
 cyl(364,231,47,6,27,'inox');cyl(364,231,55,6.2,10,'aqua')
 // Fondo del túnel de empaque. La abertura permite seguir viendo los
 // envases que se aproximan sin dibujar el zócalo sobre los rodillos.
 box(349,135,47,52,16,50,ink)
 box(349,152,47,5,25,49,metal)
 // Caja ya terminada, a la espera de salir de la línea.
 packing(360,80,47)
 // Se evita crear un segundo grupo de botellas en la curva. Las posiciones
 // cambian un paso por ciclo y comparten la misma proyección que los rodillos.
 draw('<g data-part="envases">')
 for(let i=0;i<posiciones;i++){
   const [a,b]=P(...via(i*paso),pisoCinta+1)
   draw(`<g data-puesto="${i}" transform="translate(${a} ${b})"><use href="#bempty"/>`)
   if(i>=posLlenado)draw(`<use href="#aguaBotella"${i===posLlenado?' data-part="dose"':''}/>`)
   draw('<path d="M-2.1 -13v10" stroke="white" stroke-linecap="round" opacity=".9"/>')
   if(i>=posTapado)draw(`<use href="#tapon"${i===posTapado?' data-part="cap"':''}/>`)
   if(i>=posEtiqueta)draw(`<use href="#etiqueta"${i===posEtiqueta?' data-part="wrap"':''}/>`)
   draw('</g>')
 }
 draw('</g>')
 // Cubierta de entrada: el primer envase emerge de una guía, no aparece
 // repentinamente sobre el tramo despejado.
 box(20,316,35,42,4,44,metal)
 box(19,280,78,44,41,5,blue);box(20,281,83,42,39,2,light)
 for(let i=0;i<3;i++)box(27,320,49+i*5,16,1,2,ink)
 function cover([x,y,w,d,h],kind){
   const color=kind===1?teal:blue
   // Zona de inspección transparente a la altura de las botellas.
   function marco(a,b){
     box(a,b,35,3,3,27,metal)
     draw('<g opacity=".34">')
     box(a,b,62,3,3,30,metal)
     draw('</g>')
     line([[a+3,b+3,61],[a+3,b+3,93]],'#7097ae',.85)
     line([[a+2,b+3,61],[a+2,b+3,93]],'#e5f6fc',.65)
     box(a,b,92,3,3,h-92,metal)
   }
   // Resguardo en el costado paralelo al transporte. Entrada y salida libres.
   if(kind<=1){
     poly([[x,y+d,35],[x+w,y+d,35],[x+w,y+d,h],[x,y+d,h]],'url(#glass)','opacity=".56"')
     line([[x+5,y+d,56],[x+15,y+d,h-8]],'#ffffff94',1.7)
     for(let a of [x,x+w-3])marco(a,y+d-3)
     panel(x+w-27,y+d,8,22,20)
     for(let i=0;i<3;i++)box(x+6,y+d,14+i*3,14,1,1,metal)
   }else{
     const f=x+w
     if(kind===2){
       poly([[f,y,35],[f,y+d,35],[f,y+d,h],[f,y,h]],'url(#glass)','opacity=".52"')
       // Rodillo de etiquetado delante del paso; la franja se ve al salir.
       cyl(386,231,47,5.8,21,'inox');cyl(386,231,52,6,8,'aqua')
     }else{
       // La agrupación se hace dentro de un gabinete, antes del tramo de cajas.
       box(x,y,79,w,d,h-79,metal)
       box(f-4,y,35,5,d,h-35,light)
       for(let j=0;j<3;j++)box(f+1,y+7,53+j*4,1,12,2,metal)
     }
     for(let b of [y,y+d-3]){
       if(kind===2)marco(f-3,b)
       else box(f-3,b,35,3,3,h-35,metal)
     }
     panel(x+w-24,y+d,8,20,20)
   }
   box(x-2,y-2,h,w+4,d+4,9,color);box(x-1,y-1,h+9,w+2,d+2,3,light)
   for(let i=0;i<5;i++)face(x+8+i*3,y+9,h+12.2,1.5,12,'#83a3b8')
   wallText(x+4,y+d+2,h+1,'0'+(kind+1),7)
   lamp(x+w-9,y+(kind===2?40:12),h+12)
 }
 ;[3,2,0,1].forEach(k=>cover(machines[k],k))
 cyl(145,296,112,23,16,'inox');cyl(145,296,128,7,4,'post')
 pipe([[145,239,90],[145,239,137],[145,296,137],[145,296,130]],'#1e9bd6',5,true)
 // Palé de expedición
 shadow(415,158,48,78)
 for(let i=0;i<3;i++)box(418+i*20,155,2,6,78,5,kraft)
 for(let i=0;i<8;i++)box(416,155+i*10,7,50,8,3,kraft)
 for(let j=0;j<2;j++)for(let i=0;i<2;i++)packing(426,166+i*32,11+j*25)
 return s+'</g>'
}

// Reloj único de la planta. Una parada para trabajar y un avance de un
// paso. El estado al final coincide con el del siguiente índice al inicio.
const periodo=1900, quieto=940
const acotar=t=>Math.min(1,Math.max(0,t))
const suavizar=t=>t*t*(3-2*t)
function faseDeLinea(ms){
 const t=ms%periodo
 const avance=suavizar(acotar((t-quieto)/(periodo-quieto)))
 const dosis=acotar((t-100)/700)
 const descenso=suavizar(acotar((t-65)/340))
 const ascenso=suavizar(acotar((t-555)/315))
 return {avance,dosis,descenso,ascenso,etiqueta:suavizar(acotar((t-150)/510))}
}
function elementosDeLinea(svg){
 const part=id=>svg.querySelector('[data-part="'+id+'"]')
 return {envases:[...svg.querySelectorAll('[data-puesto]')],chorro:part('jet'),
         agua:part('dose'),tapon:part('cap'),cabezal:part('head'),etiqueta:part('wrap')}
}
function dibujarLinea(el,ms){
 const f=faseDeLinea(ms)
 if(el.anterior!==f.avance){
   el.envases.forEach((g,i)=>{
     const [x,y]=proyectar(...via((i+f.avance)*paso),pisoCinta+1)
     g.setAttribute('transform','translate('+x.toFixed(3)+' '+y.toFixed(3)+')')
   })
   el.anterior=f.avance
 }
 if(f.avance===0||!el.lista){
   el.agua.setAttribute('transform','scale(1 '+f.dosis+')')
   el.chorro.setAttribute('opacity',f.dosis>0&&f.dosis<1?'1':'0')
   el.chorro.setAttribute('d','M0 -25V'+(-12*f.dosis))
   el.cabezal.setAttribute('transform','translate(0 '+(6*(f.descenso-f.ascenso))+')')
   el.tapon.setAttribute('transform','translate(0 '+(-6*(1-f.descenso))+')')
   el.etiqueta.setAttribute('transform','scale('+f.etiqueta+' 1)')
   el.lista=f.avance>0
 }
}
const relojLinea={ms:520,frame:0}
function sincronizarPlanta(){
 ubicarElementos(document)
 cancelAnimationFrame(relojLinea.frame)
 const svg=document.querySelector('svg.plant')
 if(!svg||svg.closest('.services.focused'))return
 const el=elementosDeLinea(svg)
 dibujarLinea(el,relojLinea.ms)
 if(paused||document.hidden)return
 let previo=performance.now()
 function animar(ahora){
   if(!svg.isConnected||paused||document.hidden)return
   const delta=ahora-previo
   if(delta>=1000/40){
     relojLinea.ms=(relojLinea.ms+Math.min(delta,85))%periodo
     previo=ahora
     dibujarLinea(el,relojLinea.ms)
   }
   relojLinea.frame=requestAnimationFrame(animar)
 }
 relojLinea.frame=requestAnimationFrame(animar)
}
document.addEventListener('visibilitychange',sincronizarPlanta)

;
// Equipos de servicio. La maqueta y los cuatro acercamientos usan las mismas
// piezas. Cada conexión parte y termina en una boca del equipo, en su propia escala.
function maquetaServicios(foco=''){
 const agua='#008bce',aire='#008f90',vapor='#e58418',retorno='#bc5b25',caliente='#d94e38',inox='#799aaf'
 const parts=[],put=s=>parts.push(s),round=n=>Math.round(n*100)/100
 const tr=(x,y,k=1)=>'translate('+x+' '+y+') scale('+k+')'
 const seg=(pts,col,w,more='')=>'<polyline points="'+pts.join(' ')+'" fill="none" stroke="'+col+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round" '+more+'/>'
 const many=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
 function tubo(pts,col,w=6,flow=true){
   return '<g>'+seg(pts,'#193b53',w+1.25)+seg(pts,col,w)+
    seg(pts.map(([x,y])=>[x,y-w*.22]),'#ffffff65',w*.26)+
    (flow?seg(pts,'#efffff',w*.36,'class="flow" stroke-dasharray="3 21"'):'')+'</g>'
 }
 function racor([x,y],vertical=false){
   return `<g transform="translate(${x} ${y}) rotate(${vertical?90:0})"><rect x="-2.5" y="-5.3" width="5" height="10.6" rx="1.2" fill="#2c536b"/><rect x="-1.5" y="-4.4" width="2.4" height="8.8" rx=".5" fill="#bfddea"/></g>`
 }
 function reloj(x,y,r=7){
   return `<g transform="${tr(x,y,r/7)}"><circle r="7.4" fill="#28465d"/><circle r="5.9" fill="#f7fdff"/>
   <path d="M-4 0a4 4 0 0 1 6 -3.5" fill="none" stroke="#009fb2" stroke-width="1.3"/><path d="M2 -3.5Q4 -2 4 0" stroke="#fd882d" stroke-width="1.3" fill="none"/>
   <path d="M-1 1L2 -3" stroke="#162f44" stroke-width="1.2"/><circle r="1.2" fill="#163147"/></g>`
 }
 // Las bandas se enrollan por el frente de la pared, nunca llevan una tapa blanca.
 function banda(r,y,h,col){
   return `<path d="M${-r} ${y}a${r} ${r*.32} 0 0 0 ${r*2} 0v${h}a${r} ${r*.32} 0 0 1 -${r*2} 0Z" fill="${col}"/>`
 }
 function deposito(tipo='agua'){
   const gas=tipo==='aire',lavado=tipo==='lavado',color=gas?aire:lavado?caliente:agua
   return `<ellipse rx="43" ry="12" cy="0" fill="#214965" opacity=".15"/>
    <path d="M-33 -15v10a33 10 0 0 0 66 0v-10Z" fill="url(#post)"/>
    <path d="M-33 -101V-14a33 10 0 0 0 66 0v-87Z" fill="url(#${gas?'svcTeal':'inox'})"/>
    ${banda(33.4,-95,3,'url(#post)')}${banda(33.4,-24,3,'url(#post)')}
    <ellipse cy="-102" rx="33" ry="10.6" fill="#c3dee9" stroke="#648ca4" stroke-width="1"/>
    <path d="M-32 -102Q-8 -119 31 -102Q2 -87 -32 -102" fill="url(#inox)"/>
    <ellipse cy="-101" rx="12" ry="4.5" fill="#4b718b"/>
    <path d="M-10 -107v6q10 4 20 0v-6" fill="url(#post)"/>
    <ellipse cy="-107" rx="10" ry="3.3" fill="#cbe4f5"/>
    ${gas?reloj(0,-67,10):`<g transform="translate(-9 -60)"><rect x="-5" y="-21" rx="2" width="10" height="49" fill="#244c65"/><rect x="-2.8" y="-19" rx="1" width="5.6" height="44" fill="#e5f9ff"/><rect x="-2.8" y="-6" width="5.6" height="31" fill="${color}"/>${many(7,j=>seg([[6,-17+j*6],[j%2?8:10,-17+j*6]],'#355672',1))}</g>`}
    <rect x="10" y="-64" width="15" height="10" rx="1.6" fill="#2e4d61"/><path d="M13 -61h9m-9 3h6" stroke="#d1eaf2" stroke-width="1.3"/>`
 }
 function filtros(){
   const xs=[-41,0,41]
   let s='<path d="M-65 10L43 -33L70 -22V-15L-37 29L-65 18Z" fill="#547891"/><path d="M-65 10L43 -33L70 -22L-37 21Z" fill="#c7dfeb"/>'
   // Alimentación desde la brida de piso y distribución superior en paralelo.
   s+='<ellipse cx="-72" cy="8" rx="11" ry="4.5" fill="#2b5369"/><ellipse cx="-72" cy="6.5" rx="8" ry="3.6" fill="#96baca"/>'
   s+=tubo([[-72,7],[-72,-80],[30,-120.8]],inox,5)
   s+=racor([-72,-2],true)
   for(const x of xs.slice().reverse()){
     let y=-x*.4-5
     s+=`<g transform="${tr(x,y)}">
       <path d="M-17 -9v7a17 6 0 0 0 34 0v-7" fill="url(#post)"/>
       <path d="M-17 -72v62a17 6 0 0 0 34 0v-62q-17 -16 -34 0" fill="url(#aqua)"/>
       ${banda(17.25,-70,2,'#b5eaff')}${banda(17.25,-16,2,'#075888')}
       <path d="M-7 -86v8q7 4 14 0v-8Z" fill="url(#post)"/>
       <ellipse cy="-86" rx="7" ry="2.3" fill="#cce2ed"/>
       ${reloj(-1,-53,5)}
       <path d="M-7 -39h14m-13 3h8" stroke="#94dcff" stroke-width="1.4"/>
       </g>`
     s+=tubo([[x-11,-80-(x+61)*.4],[x,-80-(x+61)*.4+4.4],[x,y-85]],inox,4.4)
   }
   for(const x of xs){
     const y=-x*.4-5
     s+=tubo([[x+8,y-24],[x+23,y-18]],agua,4.4)
     s+=`<g transform="${tr(x+15,y-21)}"><circle r="3.2" fill="#374f67"/><path d="M0 0v-6" stroke="#28415e" stroke-width="1.8"/><path d="M-4 -6h8" stroke="#f78431" stroke-width="2.5" stroke-linecap="round"/></g>`
   }
   s+=tubo([[-18,-6.6],[64,-39.4]],agua,5)
   return s
 }
 function bomba(){
   return `<ellipse cy="-5" rx="69" ry="19" fill="#26465b24"/>
    <path d="M-63 -21l30 -12 99 39v8L36 26 -63 -13Z" fill="#24465c"/>
    <path d="M-63 -21l30 -12 99 39 -30 12Z" fill="#83a8c0"/>
    <path d="M-51 -18v-18l24 8v19Z" fill="#143b56"/>
    <path d="M-34 -48l30 12v9l-30 -12Z" fill="url(#inox)"/>
    <g transform="translate(-39 -40) skewY(21.8)">
      <path d="M-17 0v-9l11 -10h13q22 5 13 25q-4 11 -20 11Q-17 17 -17 0" fill="url(#aqua)" stroke="#0e6197" stroke-width="2"/>
      <circle r="11" fill="#1674ae" stroke="#81ddf8" stroke-width="2"/><circle r="6" fill="#164164"/>
    </g>
    ${tubo([[-64,-50],[-39,-40]],agua,7)}${racor([-54,-46])}
    ${tubo([[-40,-53],[-40,-69]],agua,7)}${racor([-40,-61],true)}
    <path d="M-8 -14v-15l48 19v15Z" fill="#123c62"/>
    <g transform="translate(0 -31) skewY(21.8)">
     <path d="M-12 -13l13 -11h47l12 9v20L45 14H-5L-12 7Z" fill="#0b5a9b"/>
     <path d="M-10 -13L2 -22H48L37 -13Z" fill="#43bdef"/>
     ${many(9,i=>`<path d="M${-6+5*i} 10v-22l11 -8" fill="none" stroke="#4fbaeb" stroke-width="2.1"/>`)}
     <path d="M40 -12v22l15 -9v-20Z" fill="#163f63"/>
     ${many(4,i=>`<path d="M43 ${-9+i*4}l9 -5" stroke="#75bedb" stroke-width="1.5"/>`)}
     <rect x="9" y="-30" width="19" height="12" fill="#124b79" rx="2"/>
    </g>`
 }
 function compresor(){
   return `<ellipse cy="1" rx="65" ry="14" fill="#27445722"/>
    <path d="M-54 -18L14 9L55 -8V1L14 18L-54 -9Z" fill="#143650"/>
    <path d="M-54 -96L14 -69V9L-54 -18Z" fill="#087cbe"/>
    <path d="M14 -69L55 -86V-8L14 9Z" fill="#09568a"/>
    <path d="M-56 -96L-14 -113L57 -85L14 -68Z" fill="#dcf3ff"/>
    <path d="M-55 -96L14 -68L56 -85" stroke="#98c4da" fill="none" stroke-width="3"/>
    <g transform="translate(-47 -86) skewY(21.8)">
     <rect width="31" height="60" rx="1.8" fill="#0b354f"/>
     ${many(12,i=>`<path d="M4 ${5+i*4.5}h23" stroke="#658ba3" stroke-width="1.7"/>`)}
     <rect x="36" width="19" height="25" rx="2" fill="#f2faff"/><rect x="38" y="3" width="15" height="12" fill="#17384c"/>
     <path d="M40 12l3 -3h3l2 -3h3" fill="none" stroke="#48efca" stroke-width="1.15"/>
     <circle cx="41" cy="20" r="2" fill="#07ac87"/><circle cx="50" cy="20" r="2" fill="#ed7728"/>
    </g>
    ${many(6,i=>`<path d="M${22+i*5} ${-60-i*2}v46" stroke="#183f61" stroke-width="3"/>`)}`
 }
 function caldera(){
   return `<ellipse cx="0" cy="-1" rx="80" ry="15" fill="#17384f22"/>
    <path d="M-70 -11L12 -44L78 -18V-8L-4 24L-70 -2Z" fill="#274865"/>
    <path d="M-70 -11L12 -44L78 -18L-4 15Z" fill="#8babbc"/>
    <path d="M-36 -46V-9L6 7V-33Z" fill="#506e80"/>
    <rect x="33" y="-147" width="23" height="109" fill="url(#inox)"/>
    ${many(3,i=>`<rect x="32" y="${-144+i*11}" width="25" height="5" fill="url(#post)"/>`)}
    <ellipse cx="44.5" cy="-147" rx="12" ry="3.8" fill="#23445b"/>
    <g transform="translate(-22 -47) skewY(21.8)">
     <path d="M0 -40l57 -45q40 0 40 39q0 32 -29 40L0 40Z" fill="url(#svcShell)"/>
     <path d="M11 -36L66 -79" stroke="#ffffffb0" stroke-width="3"/>
     <circle r="40" fill="#1a496e"/><circle r="36" fill="#188bc9"/><circle r="27" fill="#143959"/>
     ${many(12,i=>'<circle r="1.7" fill="#dceefa" cy="-31" transform="rotate('+i*30+')"/>')}
     <circle r="19" fill="url(#inox)"/><circle r="13" fill="#f09229"/><circle r="7" fill="#193957"/>
    </g>
    ${reloj(20,-64,7)}
    <rect x="-15" y="-102" width="14" height="17" rx="2" fill="url(#post)"/>`
 }

 function moduloCinta(tipo){
   const aguaEnBotella=tipo==='fill'
   return `<ellipse rx="62" ry="14" cy="1" fill="#26465b21"/>
   <path d="M-51 -58L22 -30L51 -42V-32L22 -20L-51 -48Z" fill="#0a6ba4"/>
   <path d="M-51 -58L-21 -70L51 -42L22 -30Z" fill="#325775"/>
   ${many(10,j=>seg([[-47+7*j,-58+2.8*j],[-21+7*j,-68+2.8*j]],'#94afbe',2.6))}
   <path d="M-41 -44v27M19 -21V7M42 -34v29" stroke="#4d7689" stroke-width="6"/>
   ${aguaEnBotella?`<path d="M-33 -58v-58h66v67" stroke="#698ea6" stroke-width="5" fill="none"/>
   <path d="M-38 -116v-12h76v12z" fill="#0567a5"/><path d="M-38 -128l13 -6h62l1 6z" fill="#47b9f3"/>
   <rect x="-9" y="-116" width="18" height="16" fill="url(#inox)"/><rect x="-3" y="-101" width="6" height="10" fill="#254661"/>`:
   `<path d="M25 -59v13l10 4v-21Z" fill="url(#post)"/>
   <g class="svcRod">
     <path d="M3 -60L24 -68.4" stroke="#42627b" stroke-width="6"/>
     <path d="M3 -61L24 -69.4" stroke="#eefaff" stroke-width="2.5"/>
     <path d="M-5 -56l16 -6.4v7L-5 -49Z" fill="#00857f" stroke="#134559" stroke-width="1.7"/>
     <path d="M-5 -56l16 -6.4" stroke="#65f0d1" stroke-width="1.6"/>
   </g>
   <path d="M16 -77l22 -8.8 15 6v14l-22 8.8 -15 -6Z" fill="#0f4c60"/>
   <path d="M16 -77l22 -8.8 15 6L31 -71Z" fill="#5ad7d0"/>
   <path d="M31 -71l22 -8.8v14L31 -57Z" fill="url(#svcTeal)"/>
   <path d="M35 -70v10M49 -76v10" stroke="#13546b" stroke-width="2.2"/>
   <ellipse cx="23" cy="-68" rx="4" ry="4.5" fill="url(#inox)"/>
   <rect x="31" y="-86" width="6" height="5" fill="#29566e"/>`}
   <g class="${aguaEnBotella?'svcFill':'svcBottle'}">
   <ellipse rx="9" ry="3.5" cy="-50" fill="#123752" opacity=".46"/>
   <g transform="translate(0 -52) scale(1.62)">
   <path d="M-2 -20h4v4l3 4v11Q0 1 -5 -1v-11l3 -4Z" fill="#dff8ff" fill-opacity=".88" stroke="#447893" stroke-width="1"/>
   ${aguaEnBotella?'<path d="M-4 -10H4v9h-8Z" fill="#2bb9ed"/><path d="M0 -24V-9" stroke="#008ccc" stroke-width="1.7"/><path d="M0 -24V-9" stroke="#d3f8ff" stroke-width=".65" class="flow" stroke-dasharray="3 3"/>':''}
   <path d="M-2.5 -10v8" stroke="white" stroke-width="1"/>
   </g></g>`
 }
 function intercambiador(){
   return `<path d="M-39 -7l21 -10 59 20v8l-22 9 -58 -19Z" fill="#294761"/>
   ${many(9,j=>`<path d="M${-41+6*j} ${-98+j*2.4}l26 -10v98l-26 10Z" fill="url(#inox)" stroke="#59758a" stroke-width="1.4"/>`)}
   <path d="M11 -78L40 -90V7L11 19Z" fill="#24628b"/>
   <path d="M-41 -98L11 -78V19L-41 0Z" fill="#356989"/>
   ${many(8,i=>`<path d="M${-38+6*i} ${-96+2.4*i}L${-38+6*i} ${-2+2.4*i}" stroke="#c4d8df" stroke-width="3.5"/>`)}
   ${[-76,-15].map(y=>`<circle cx="-35" cy="${y}" r="6" fill="#153c59" stroke="#e3eef8" stroke-width="1"/>`).join('')}
   ${[-69,-8].map(y=>`<circle cx="29" cy="${y}" r="6" fill="#153c59" stroke="#e3eef8" stroke-width="1"/>`).join('')}`
 }
 const equipos={
   filtros:[filtros,{salida:[64,-39.4]}],
   tanque:[()=>deposito(),{entrada:[0,-107],salida:[27,-33]}],
   bomba:[bomba,{entrada:[-64,-50],salida:[-40,-69]}],
   llenado:[()=>moduloCinta('fill'),{entrada:[0,-130]}],
   compresor:[compresor,{salida:[50,-32]}],
   pulmon:[()=>deposito('aire'),{entrada:[-27,-36],salida:[0,-107]}],
   tope:[()=>moduloCinta('stop'),{entrada:[34,-86]}],
   caldera:[caldera,{vapor:[-8,-101]}],
   placas:[intercambiador,{vapor:[-35,-76],condensado:[-35,-15],fria:[29,-8],caliente:[29,-69]}],
   lavado:[()=>deposito('lavado'),{entrada:[0,-107],salida:[-27,-33]}]
 }
 function pieza(tipo,x,y,k=1){
   const [shape,ports]=equipos[tipo]
   put(`<g data-equipo="${tipo}" transform="${tr(x,y,k)}">${shape()}</g>`)
   return Object.fromEntries(Object.entries(ports).map(([key,[u,v]])=>[key,[round(x+k*u),round(y+k*v)]]))
 }
 function conectar(id,a,b,viaje,c=agua,w=6){
   const ruta=[a,...viaje,b]
   const vert=(p,q)=>Math.abs(p[0]-q[0])<Math.abs(p[1]-q[1])
   put(`<g data-tubo="${id}">${tubo(ruta,c,w)}${racor(a,vert(a,ruta[1]))}${racor(b,vert(b,ruta.at(-2)))}</g>`)
 }
 function pie(x,y){put(`<ellipse cx="${x}" cy="${y+2}" rx="10" ry="4.2" fill="#2e506b"/><ellipse cx="${x}" cy="${y}" rx="9" ry="3.7" fill="#aac7d9"/>`);return [x,y]}
 function rotulo(t,x,y,tx=x,ty=75,via=[]){
   const color=tema[foco]
   put(`<g class="rotulo">
    <text x="${x}" y="${y}" text-anchor="middle" font-size="19" letter-spacing="-.45" font-weight="650" fill="var(--ink)">${t}</text>
    ${seg([[x,y+9],[x,y+15],...via,[tx,ty]],'#7897ac',1.25)}
    <circle cx="${tx}" cy="${ty}" r="4" fill="${color}" stroke="var(--card)" stroke-width="1.7"/>
   </g>`)
 }
 const tema={water:agua,pump:agua,air:aire,heat:vapor}
 put(`<defs>
   <linearGradient id="svcTeal"><stop stop-color="#086279"/><stop offset=".32" stop-color="#4bdbd1"/><stop offset=".7" stop-color="#00a19f"/><stop offset="1" stop-color="#045767"/></linearGradient>
   <linearGradient id="svcShell" x1="0" x2=".25" y1="0" y2="1"><stop stop-color="#517b95"/><stop offset=".22" stop-color="#fff"/><stop offset=".5" stop-color="#bfd5e2"/><stop offset=".82" stop-color="#628399"/><stop offset="1" stop-color="#335168"/></linearGradient>
   <linearGradient id="svcBase" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#cee2ed"/><stop offset="1" stop-color="#f4fbff"/></linearGradient>
 </defs>`)
 if(foco){
   put(`<g data-zone="${foco}" data-detalle="${foco}">
     <path d="M11 204L84 173H390L469 206L390 248H85Z" opacity=".25" fill="#284c6b" filter="url(#soft)"/>
     <path d="M9 193L88 163H388L471 193V204L390 239H87L9 206Z" fill="#839fb6"/>
     <path d="M9 197L88 166H388L471 197L390 231H87Z" fill="#204465"/>
     <path d="M9 193L88 161H388L471 193L390 226H87Z" fill="url(#svcBase)" stroke="#a9c6d9" stroke-width="1.2"/>
     <path d="M9 194L87 226H390L471 193" fill="none" stroke="#fff" stroke-width="1.7"/>
     <path d="M88 234H389" fill="none" stroke="${tema[foco]}" stroke-width="3"/>
   `)
   if(foco==='water'){
     const f=pieza('filtros',101,194,1.06),t=pieza('tanque',249,202,1.12),p=pieza('bomba',393,195,.92)
     conectar('filtrado',f.salida,t.entrada,[[186,151],[186,68],[249,68]])
     conectar('succion',t.salida,p.entrada,[[305,t.salida[1]],[305,p.entrada[1]]])
     conectar('impulsion',p.salida,pie(453,195),[[p.salida[0],91],[453,91]])
     rotulo('Filtros',95,27,98,74);rotulo('Depósito',247,27,269,88);rotulo('Bomba',372,27,347,143,[[339,72],[339,135]])
   }else if(foco==='pump'){
     const t=pieza('tanque',72,200,1.12),b=pieza('bomba',236,191,1.08),l=pieza('llenado',398,206,.89)
     conectar('succion',t.salida,b.entrada,[[132,t.salida[1]],[132,b.entrada[1]]])
     conectar('impulsion',b.salida,l.entrada,[[b.salida[0],68],[398,68]])
     rotulo('Depósito',72,27,72,79);rotulo('Bomba',208,27,183,134,[[176,64],[176,125]]);rotulo('Llenadora',401,27,421,92)
   }else if(foco==='air'){
     const c=pieza('compresor',85,187,1.03),d=pieza('pulmon',235,202,1.06),a=pieza('tope',392,206,1.04)
     conectar('aire',c.salida,d.entrada,[[167,c.salida[1]],[167,d.entrada[1]]],aire)
     conectar('neumatica',d.salida,a.entrada,[[235,71],[a.entrada[0],71]],aire)
     rotulo('Compresor',75,27,70,84);rotulo('Depósito de aire',225,27,218,96);rotulo('Tope neumático',394,27,442,131,[[451,58],[451,114]])
   }else if(foco==='heat'){
     const b=pieza('caldera',95,191,.9),e=pieza('placas',252,190,.93),t=pieza('lavado',400,203,1)
     conectar('vapor',b.vapor,e.vapor,[[b.vapor[0],50],[186,50],[186,e.vapor[1]]],vapor)
     conectar('retorno',e.condensado,pie(167,202),[[167,e.condensado[1]]],retorno,5)
     conectar('agua-fria',t.salida,e.fria,[[321,t.salida[1]],[321,e.fria[1]]],agua,5)
     conectar('agua-caliente',e.caliente,t.entrada,[[315,e.caliente[1]],[315,76],[400,76]],caliente,5)
     rotulo('Caldera',79,27,60,112);rotulo('Intercambiador',246,27,246,96);rotulo('Limpieza',398,27,420,106)
   }
   put('</g>')
   return parts.join('')
 }

 // En el plano general las bocas se calculan a partir de la escala de cada equipo.
 put('<g data-zone="air">')
 const c=pieza('compresor',328,166,.77),d=pieza('pulmon',434,192,.77)
 conectar('aire',c.salida,d.entrada,[[393,c.salida[1]],[393,d.entrada[1]]],aire,4)
 conectar('distribucion',d.salida,pie(468,193),[[434,99],[468,112.6]],aire,4)
 put('</g><g data-zone="heat">')
 const b=pieza('caldera',559,241,.89),e=pieza('placas',665,278,.71),l=pieza('lavado',741,302,.64)
 conectar('vapor',b.vapor,e.vapor,[[b.vapor[0],121],[621,148.6],[621,e.vapor[1]]],vapor,4)
 conectar('retorno',e.condensado,pie(625,274),[[625,e.condensado[1]]],retorno,4)
 conectar('agua-fria',l.salida,e.fria,[[705,l.salida[1]],[705,e.fria[1]]],agua,4)
 conectar('agua-caliente',e.caliente,l.entrada,[[699,e.caliente[1]],[699,204],[741,221]],caliente,4)
 put('</g><g data-zone="water">')
 const f=pieza('filtros',176,214,.96),t=pieza('tanque',283,236,.90)
 conectar('filtrado',f.salida,t.entrada,[[241,175],[241,131],[283,114]],agua,4.5)
 put('</g><g data-zone="pump">')
 const p=pieza('bomba',404,239,.9)
 conectar('succion',t.salida,p.entrada,[[328,214],[328,201]],agua,5)
 // La impulsión continúa hasta la boquilla, delante de la cubierta de llenado.
 conectar('impulsion',p.salida,[256,187.6],[[368,170.4],[333,156.4]],agua,5)
 put('</g>')
 return parts.join('')
}


;
// Ciclo conceptual, sin PLC, cableado ni equipo físico.
let timerDemo
function showDemo(){
 showModal(dialogHead('Prueba la llenadora')+`
 <div class="demonstration">
  <div class="apparatus">
  <svg viewBox="0 0 420 280" role="img" aria-label="Una botella vacía se coloca bajo una boquilla que suministra medio litro de agua.">
  <defs>
    <linearGradient id="shell"><stop stop-color="#8baec6"/><stop offset=".4" stop-color="#fff"/><stop offset=".85" stop-color="#c2d7e6"/><stop offset="1" stop-color="#7d9cb5"/></linearGradient>
    <linearGradient id="waterInBottle" x2="0" y2="1"><stop stop-color="#50dafa"/><stop offset="1" stop-color="#008fe0"/></linearGradient>
    <pattern id="rollers" width="25" height="20" patternUnits="userSpaceOnUse"><circle cx="12" cy="10" r="8" fill="url(#shell)"/><circle cx="12" cy="10" r="3" fill="#4e738b"/></pattern>
    <path id="silhouette" d="M198 104h24v17c0 13 26 15 26 37v6l-3 6v40l3 6v16q0 8 -7 8h-62q-7 0 -7 -8v-16l3 -6v-40l-3 -6v-6c0 -22 26 -24 26 -37Z"/>
    <clipPath id="flask"><use href="#silhouette"/></clipPath>
  </defs>
  <rect x="0" y="0" width="420" height="280" fill="#ecf7fd"/>
  <g fill="url(#shell)"><rect x="200" y="0" width="20" height="87"/><rect x="180" y="13" width="60" height="47" rx="5" fill="#165886"/>
  <rect x="184" y="58" width="52" height="7" rx="2"/><rect x="198" y="81" width="24" height="8" rx="2"/></g>
  <circle id="pilot" cx="210" cy="36" r="10" fill="#b0c5d2" stroke="#062b46" stroke-width="3"/>
  <g stroke="#799bb2" fill="none" stroke-width="1.5"><path d="M252 37h20l12 10h109"/><path d="M115 37h50"/></g>
  <g font-size="13" font-weight="650" font-family="Geist, sans-serif" fill="#244763"><text x="26" y="42">Válvula</text><text x="284" y="39" id="valve">Cerrada</text>
  <text x="296" y="68">Objetivo</text><text font-size="21" x="296" y="93">500 mL</text></g>
  <path d="M210 89V240" id="stream" stroke="#14bde9" stroke-width="9" opacity="0"/>
  <g id="empty" transform="translate(-139 0)">
   <use href="#silhouette" fill="#fff" fill-opacity=".3"/>
   <g clip-path="url(#flask)"><rect id="level" x="170" y="240" width="80" height="120" fill="url(#waterInBottle)"/></g>
   <use href="#silhouette" stroke="#548aa9" stroke-width="2" fill="none"/>
   <rect x="195" y="102" width="30" height="7" rx="3" fill="#b6d9ed" stroke="#6293b3"/>
   <path d="M187 153v71" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>
   <path d="M222 175h21m-21 13h21m-21 13h21" stroke="#7299b2" stroke-width="1.2" opacity=".6"/>
  </g>
  <rect x="0" y="241" width="420" height="18" fill="#123650"/><rect x="0" y="241" width="420" height="18" fill="url(#rollers)"/>
  <rect x="0" y="259" width="420" height="21" fill="#0c5b95"/>
  <path d="M172 137H280" stroke="#235978" stroke-dasharray="4 3" stroke-width="1.5"/>
  </svg>
  </div>
  <div class="readout"><b id="cycle">En espera</b><output id="ml" aria-live="off">0 mL</output></div>
  <p id="observation" aria-live="polite">La válvula está cerrada. Coloca una botella y observa cuándo comienza y cuándo termina el llenado.</p>
  `+btn('runDemo',icon('Play',17)+' Colocar botella','primary','id="startDemo"')+'</div>','demo')
}
function runDemo(){
 const b=$('startDemo')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const bottle=$('empty')
 // Al repetir, la botella anterior sale llena mientras entra la siguiente.
 const outgoing=b.dataset.full&&!reduced?bottle.cloneNode(true):null
 if(outgoing){
   outgoing.removeAttribute('id')
   outgoing.querySelector('#level').removeAttribute('id')
   bottle.before(outgoing)
 }
 b.disabled=true
 b.innerHTML='Ciclo en curso'
 const start=performance.now()
 let stage=-1
 const position=()=>{
   const t=performance.now()-start
   const rate=Math.min(1,Math.max(0,(t-1250)/3500))
   const phase=t<850?0:t<1250?1:rate<1?2:3
   const travel=reduced?1:(1-Math.cos(Math.PI*Math.min(t/850,1)))/2
   const x=(outgoing?252:139)*(travel-1)
   bottle.setAttribute('transform','translate('+x+' 0)')
   if(outgoing?.isConnected){
     if(phase===0)outgoing.setAttribute('transform','translate('+(travel*252)+' 0)')
     else outgoing.remove()
   }
   const volume=reduced?125*Math.floor(4*rate):Math.floor(500*rate)
   const surface=240-103*volume/500
   $('level').setAttribute('y',surface)
   $('stream').setAttribute('d','M210 89V'+surface)
   $('ml').textContent=volume+' mL'
   if(stage!==phase){
    stage=phase
    $('cycle').textContent=['En movimiento','Botella en posición','Llenando','Llenado completo'][phase]
    $('stream').setAttribute('opacity',phase===2?1:0)
    $('pilot').setAttribute('fill',phase===2?'#60ffb7':'#b0c5d2')
    $('valve').textContent=phase===2?'Abierta':'Cerrada'
    $('observation').textContent=['La botella avanza hasta quedar debajo de la boquilla.','La máquina detecta la botella.','La válvula se abre y el agua entra en la botella. Observa la cantidad que va entrando.','Al llegar a 500 mL, medio litro, la válvula se cerró automáticamente. La botella está lista para el tapado.'][phase]
    if(phase===3){clearInterval(timerDemo);b.dataset.full='1';b.disabled=false;b.innerHTML=icon('RotateCcw',17)+' Repetir con otra botella'}
   }
 }
 clearInterval(timerDemo)
 timerDemo=setInterval(position,33)
 position()
}

;
'use strict'
const $=id=>document.getElementById(id)
const icon=(name,size=20)=>'<svg aria-hidden="true" class="ico" height="'+size+'" width="'+size+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="none"><use href="#ico'+name+'"/></svg>'
const btn=(action,txt,cl='',extra='')=>'<button type="button" class="'+cl+'" data-do="'+action+'" '+extra+'>'+txt+'</button>'
const control=(action,name,img)=>btn(action,icon(img,18),'round','aria-label="'+name+'" title="'+name+'"')
const count=n=>String(n).padStart(2,'0')
const topics=[
 ['Factory','Bienvenida','Bienvenido al mundo industrial'],
 ['Route','El proceso','Del agua a la botella'],
 ['Package','La línea','Sigue una botella'],
 ['Settings','Servicios','Detrás de la línea'],
 ['Building2','Industrias','Otras industrias'],
 ['Target','Desafío','Tu primer turno']
]
const steps=[
 {name:'Llenado',tag:'01',pin:[181,177],view:[28,117,334,220],photo:0,txt:'La botella llega vacía. Las boquillas dejan pasar una cantidad determinada de agua tratada y luego cortan el flujo.',look:'Observa el cambio de nivel en las botellas antes y después de la llenadora.'},
 {name:'Tapado',tag:'02',pin:[325,236],view:[192,171,297,215],txt:'La tapadora coloca y ajusta la tapa. Así se cierra el envase para proteger el agua durante el transporte.',look:'Busca las pequeñas tapas azules sobre las botellas que salen de la máquina.'},
 {name:'Etiquetado',tag:'03',pin:[500,241],view:[345,177,306,215],photo:1,txt:'La etiquetadora coloca una etiqueta en cada botella. Allí puedes leer, por ejemplo, el nombre del producto y su contenido neto.',look:'Observa la franja blanca alrededor de cada botella que va hacia el empaque.'},
 {name:'Empaque',tag:'04',pin:[612,186],view:[422,134,375,272],txt:'Las botellas cerradas y etiquetadas se agrupan en cajas. Las cajas se apilan sobre una plataforma de madera para facilitar su traslado.',look:'Esa plataforma se llama palé. En muchas plantas también la llaman pallet.'}
]
const services=[
 {name:'Tratamiento de agua',short:'Tratamiento',zone:'water',pin:[163,90],photo:2,txt:'Antes de envasar el agua, la planta la trata y comprueba su calidad. Los filtros retienen partículas. Según el agua de origen, pueden hacer falta otros tratamientos.',look:'Sigue la tubería azul. El agua sale de los filtros y se almacena en el depósito hasta que la línea la necesita.'},
 {name:'Bombas',zone:'pump',pin:[406,171],txt:'¿Cómo llega el agua del depósito a la llenadora? Un motor acciona la bomba, que impulsa el agua por la tubería.',look:'Sigue el recorrido del agua desde la parte baja del depósito hasta la boquilla que llena la botella.'},
 {name:'Compresores',zone:'air',pin:[348,58],txt:'El compresor toma aire del ambiente y aumenta su presión. El depósito almacena ese aire. Cuando un mecanismo funciona con aire comprimido, decimos que es neumático.',look:'Observa el tope al final de la tubería verde. Detiene la botella y luego se retrae para dejarla pasar.'},
 {name:'Sala de calderas',short:'Calderas',zone:'heat',pin:[573,100],txt:'La caldera produce vapor. En el intercambiador, el calor del vapor atraviesa una pared metálica y calienta el agua que se usa para limpiar los equipos.',look:'El vapor llega por la tubería naranja. El agua de limpieza circula por otro conducto y se calienta sin mezclarse con el vapor.'}
]
const industries=[
 {name:'Alimentos',ico:'Wheat',in:'Leche',work:'Fermentación',out:'Yogur',txt:'En una planta de yogur se agregan cultivos a la leche preparada. Durante la fermentación se controlan el tiempo y la temperatura.',who:'El operador sigue las temperaturas del proceso y registra cada lote.'},
 {name:'Automotriz',ico:'CarFront',in:'Piezas',work:'Ensamblaje',out:'Automóvil',txt:'Distintos equipos unen las partes del vehículo. Un robot puede repetir la misma soldadura en muchas carrocerías.',who:'El programador de robots define los movimientos y los puntos de soldadura.'},
 {name:'Petróleo',ico:'Fuel',in:'Petróleo crudo',work:'Refinación',out:'Combustibles',txt:'En una refinería, el crudo se separa en fracciones y se procesa para obtener productos como gasolina y diésel.',who:'El instrumentista comprueba que los instrumentos midan correctamente, por ejemplo, la presión.'},
 {name:'Energía',ico:'Zap',in:'Viento',work:'Generación',out:'Electricidad',txt:'En un parque eólico, el viento mueve las palas de las turbinas. Un generador convierte el movimiento en energía eléctrica.',who:'El técnico de mantenimiento revisa el estado de los equipos para detectar desgaste.'},
 {name:'Farmacéutica',ico:'Pill',in:'Ingredientes',work:'Compresión',out:'Comprimidos',txt:'En una línea de comprimidos, una máquina presiona una mezcla preparada. El equipo de calidad verifica las características de cada lote.',who:'El analista de calidad comprueba, entre otras cosas, la masa de los comprimidos.'}
]
const questions=[
 {ask:'¿Qué entra como materia prima en nuestra planta?',options:['El agua que se va a tratar','La botella llena y tapada','La caja lista para enviar'],answer:0,why:'El agua se trata, se controla y se envasa. La botella y la tapa son materiales de envasado.',hint:'Piensa en lo que va dentro de la botella y llega antes del tratamiento.',ref:1},
 {ask:'Una botella acaba de llenarse. ¿Qué sucede a continuación en esta línea?',options:['Se coloca en una caja','Se le pega la etiqueta','Se coloca y ajusta la tapa'],answer:2,why:'Primero se cierra el envase para proteger el contenido. Después se etiqueta y se agrupa con otras botellas.',hint:'A la botella todavía le falta algo para que el agua no se derrame.',ref:2},
 {ask:'El agua ya está tratada. ¿Qué equipo le da energía para llegar a la llenadora?',options:['El compresor','La bomba','La caldera'],answer:1,why:'La bomba impulsa el agua por las tuberías. El compresor suministra aire a presión y la caldera genera vapor.',hint:'Busca el equipo que impulsa un líquido por las tuberías.',ref:3}
]
const key='boj-n0-muestra-intro-v1'
function load(){try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}}
let state=load()
let page=Number.isInteger(state.page)&&state.page>=0&&state.page<=6?state.page:0
let seen=Array.isArray(state.seen)?state.seen.filter(x=>typeof x==='string'):[]
let completed=state.completed===true,correct=Number.isInteger(state.correct)?Math.min(3,Math.max(0,state.correct)):0
let dark=!!state.dark,paused=state.paused??matchMedia('(prefers-reduced-motion: reduce)').matches
const lists=[[],[],steps,services,industries,questions]
let sub=Math.max(0,Math.min(+state.sub||0,(lists[page]?.length||1)-1))
let error=-1, zoom=page===3, storageOk=true,reviewing=-1
const art=planta()
const detalleServicios=Object.fromEntries(services.map(({zone})=>[zone,planta(zone)]))
const save=()=>{try{localStorage.setItem(key,JSON.stringify({page,sub,seen,correct,completed,dark,paused})); storageOk=true}catch{storageOk=false}}
const stepsDone=(p)=>p===5?correct===3||completed:lists[p]?.length?lists[p].every((_,i)=>seen.includes(p+'-'+i)):seen.includes(p+'-0')
const missing=()=>[0,1,2,3,4].find(p=>!stepsDone(p))
const totalSteps=2+steps.length+services.length+industries.length+questions.length
function percent(){
  if(completed)return 100
  return Math.min(99,Math.round(100*(seen.length+correct)/totalSteps))
}
function mark(){
 if(page<=4&&!seen.includes(page+'-'+sub))seen.push(page+'-'+sub)
 save()
}
function navigate(to,i=0){
 if(to<0||to>6||to===6&&correct!==3&&!completed)return
 if(to===5||to===6)reviewing=-1
 page=to;sub=page===5?Math.min(i,correct,2):i;zoom=page===3;error=-1;mark();render()
 $('heading').focus({preventScroll:true})
 window.scrollTo(0,0)
}
function choose(i){
 if(i<0||i>=lists[page].length)return
 sub=i;error=-1;zoom=page===2||page===3;mark();render()
 announce((lists[page][i].name||'')+'. '+(lists[page][i].txt||''))
 const active=$('app').querySelector('.tabs [aria-pressed="true"]')
 if(active)active.focus({preventScroll:true})
}
function hayOtroServicio(){
 return page===3&&sub<services.length-1
}
function next(){
 if(reviewing>=0)return navigate(5,reviewing)
 if(page===5){if(correct<=sub)return;return sub===2?finish():navigate(5,sub+1)}
 if(page===6)return navigate(0)
 if(correct===3&&!completed)return finish()
 if(hayOtroServicio())return choose(sub+1)
 if(lists[page]?.length){
   let i=lists[page].findIndex((_,k)=>!seen.includes(page+'-'+k)&&k>sub)
   if(i<0)i=lists[page].findIndex((_,k)=>!seen.includes(page+'-'+k))
   if(i>=0){choose(i);return}
 }
 navigate(page+1,page===4?Math.min(correct,2):0)
}
function finish(){
 const p=missing()
 if(p!==undefined){
   let i=lists[p].findIndex((_,k)=>!seen.includes(p+'-'+k))
   navigate(p,Math.max(0,i));return
 }
 completed=true;navigate(6)
}
function prev(){
 if(sub>0&&page>1&&page<6)page===5?navigate(5,sub-1):choose(sub-1)
 else if(page>0)navigate(page-1,Math.max(0,(lists[page-1]?.length||1)-1))
}
function announce(t){$('sr').textContent=t}
function chapterTitle(text){
 return '<div class="chapter"><span></span>'+text+'</div>'
}
function heading(txt){return '<h1 id="heading" tabindex="-1">'+txt+'</h1>'}
function tools(){
 document.documentElement.dataset.theme=dark?'noche':'dia'
 document.body.classList.toggle('paused',!!paused)
 $('tools').innerHTML=btn('index',icon('List',19)+'<span>Contenido</span>','indexBtn','aria-label="Contenido de la lección"')+control('theme',dark?'Usar modo claro':'Usar modo oscuro',dark?'Sun':'Moon')
 $('bar').style.width=percent()+'%'
 if(typeof BOJ!=='undefined')BOJ.introTools()
}
function track(){
 return '<nav class="track" aria-label="Pasos de la lección">'+topics.map(([ic,title],i)=>{
   let done=stepsDone(i)&&page!==i
   return btn('to:'+i,'<span class="trackIcon">'+icon(done?'Check':ic,17)+'</span><span>'+title+'</span>',(page===i?'current ':'')+(done?'done':''),'aria-label="'+title+(done?', revisado':'')+'" '+(page===i?'aria-current="step"':''))}).join('<i></i>')+'</nav>'
}
function tabs(arr){
 return '<div class="tabs list'+arr.length+'" role="group" aria-label="Selecciona una opción">'+arr.map((it,i)=>{
 let sel=sub===i, visited=seen.includes(page+'-'+i)
 return btn('choose:'+i,'<span class="n">'+(visited&&!sel?icon('Check',15):it.ico?icon(it.ico,16):count(i+1))+'</span>'+(it.short||it.name),'tab '+(visited?'seen':''),'aria-pressed="'+sel+'" aria-label="'+it.name+'"')}).join('')+'</div>'
}
function nextLabel(){
 if(reviewing>=0)return 'Volver a la pregunta'
 if(correct===3&&!completed&&(page<5||page===5&&sub===2))return missing()===undefined?'Terminar la lección':'Continuar el recorrido'
 const more=hayOtroServicio()||(page>1&&page<5&&!stepsDone(page))
 return ['Comenzar recorrido','Recorrer la línea',more?'Siguiente estación':'Explorar los servicios',more?'Siguiente servicio':'Conocer otras industrias',more?'Otra industria':'Empezar el desafío',sub===2?'Terminar la lección':'Siguiente pregunta','Volver al inicio'][page]
}
function actions(){
 if(reviewing>=0)return '<div class="actions">'+btn('next',icon('ArrowLeft',19)+' Volver a la pregunta '+(reviewing+1),'primary')+'</div>'
 let hideNext=page===5&&correct<=sub
 return '<div class="actions">'+(page>0&&page!==6?control('prev','Volver al paso anterior','ArrowLeft'):'')+(hideNext?btn('review',icon('BookOpen',17)+' Repasar el tema','outline'):btn('next',nextLabel()+icon(page===6?'RotateCcw':'ArrowRight',20),'primary'))+'</div>'
}
function pauseBtn(){return control('pause',paused?'Reanudar animación':'Pausar animación',paused?'Play':'Pause')}
function mapScene(big=false){
 const guided=page===2||page===3
 const items=guided?lists[page]:[],sel=items[sub]
 const focus=zoom&&guided, servicio=focus&&page===3
 const view=servicio?[0,0,480,270]:focus?sel.view:planoGeneral
 const descripcion=servicio?sel.name+'. '+sel.look:'Maqueta de la embotelladora. Al frente, llenado, tapado, etiquetado y empaque. Detrás, equipos de agua, aire y vapor.'
 const label=page===3?'Servicios de planta':page===2?'Línea de envasado':'Embotelladora BOJ'
 const points=items.map((item,k)=>btn('pin:'+k,count(k+1),'pin '+(k===sub?'active':''),'data-x="'+item.pin[0]/8.44+'%" data-y="'+item.pin[1]/4.76+'%" aria-pressed="'+(sub===k)+'" aria-label="Acercar a '+item.name+'" title="'+item.name+'"')).join('')
 return '<div class="scene '+(big?'big ':'')+(guided?'guided ':'')+(focus?'focused ':'')+(page===3?'services ':'')+'" data-show="'+(focus?sel.zone||'line':'')+'">'+
 '<div class="sceneTop"><span class="live">'+(paused?'En pausa':label)+'</span><div class="sceneTools">'+(guided?control('zoom',focus?'Ver toda la planta':'Acercar a '+sel.name,focus?'ZoomOut':'ZoomIn'):'')+pauseBtn()+control(big?'close':'expand',big?'Salir de la vista ampliada':'Ampliar planta',big?'Minimize2':'Maximize2')+'</div></div>'+
 '<div class="viewport"><svg class="plant" viewBox="'+view.join(' ')+'" role="img" aria-label="'+descripcion+'">'+(servicio?detalleServicios[sel.zone]:art)+'</svg>'+(focus?'':points)+'</div>'+
 (guided?'<div class="hint">'+btn(focus?'zoom':'pin:'+sub,icon(focus?'ZoomOut':'MousePointerClick',16)+(focus?'Volver a la planta':'Toca un número para acercarte'),'subtle')+(sel.photo!=null?btn('photo:'+sel.photo,icon('Camera',17)+' Ver foto real','photoBtn'):'')+'</div>':'')+'</div>'
}
function detail(obj){
 if(page===2&&sub===0)return '<div class="explanation"><h2>Llenado</h2><p>Cuando detecta la botella, la máquina abre una válvula que funciona como una llave automática. Al entregar la cantidad prevista de agua, la cierra.</p>'+btn('demo',icon('CircleArrowRight',19)+' Probar el llenado','demoLink')+'</div>'
 return '<div class="explanation" aria-live="polite"><h2>'+obj.name+'</h2><p>'+obj.txt+'</p><div class="insight">'+icon(obj.who?'HardHat':'Eye',18)+'<span>'+(obj.who||obj.look)+'</span></div></div>'
}
function flowTile(iconName,what,line){
 return '<div class="tile">'+icon(iconName,29)+'<div><small>'+what+'</small><strong>'+line+'</strong></div></div>'
}
function feature(item){
 return '<div class="feature"><div class="miniName">'+icon('Route',17)+' Un proceso industrial</div><div class="bigIcon">'+icon(item.ico,85)+'</div><h2>'+item.name+'</h2><div class="chain">'+flowTile('Boxes','Entrada',item.in)+icon('ArrowRight',19)+flowTile('Settings','Proceso',item.work)+icon('ArrowRight',19)+flowTile('PackageCheck','Salida',item.out)+'</div></div>'
}
function process(){
 return '<div class="feature process"><div class="miniName">'+icon('Route',17)+' Una línea de producción</div><div class="stages">'+[
 ['Droplets','Entrada','Agua y envases','El agua es la materia prima. También llegan botellas vacías, tapas y etiquetas.'],
 ['Settings','Proceso','Tratamiento y envasado','El agua se prepara, se controla y se envasa en una serie de pasos.'],
 ['PackageCheck','Salida','Producto terminado','Las botellas cerradas y etiquetadas quedan listas para su distribución en cajas.']
 ].map(([ic,label,title,body],i)=>'<div class="processStep"><div class="processIcon">'+icon(ic,30)+'</div><div><small>'+count(i+1)+' / '+label+'</small><strong>'+title+'</strong><p>'+body+'</p></div></div>').join('')+'</div></div>'
}
function quiz(){
 let q=questions[sub],right=correct>sub
 return '<div class="exercise"><div class="miniName">'+icon('Target',18)+' Pregunta '+(sub+1)+' de 3</div><h2>'+q.ask+'</h2><div class="answers">'+q.options.map((item,i)=>btn('answer:'+i,'<span class="n">'+(right&&i===q.answer?icon('Check',16):'ABC'[i])+'</span>'+item,(right&&i===q.answer?'right':error===i?'wrong':''),right?'disabled':'')).join('')+'</div>'+
 '<div class="feedback '+(right?'good':error>=0?'retry':'')+'" aria-live="polite">'+(right?icon('CircleCheck',21)+'<div><b>¡Correcto!</b> '+q.why+'</div>':error>=0?icon('Lightbulb',20)+'<div><b>Inténtalo otra vez.</b> '+q.hint+'</div>':'')+'</div></div>'
}
function render(){
 tools()
 let intro='',visual='',notes=''
 if(page===0){
  intro=heading('Bienvenido al<br> <em>mundo industrial</em>')+'<p class="lead">¿Cómo llega el agua a una botella sin que nadie tenga que abrir y cerrar una llave?</p>'
  visual=mapScene()
  notes='<p class="introText">Recorre la fábrica, descubre cómo funciona una llenadora y ponla a prueba. Tu reto final es llenar tres botellas de 500 mL.</p>'
 }else if(page===1){
  intro=heading('Del agua a la <em>botella</em>')+'<p class="lead">En la industria, las personas usan máquinas y conocimientos para transformar materiales o energía en productos que usamos todos los días.</p>'
  notes='<p class="introText">En la fábrica, el conjunto de pasos para obtener el producto se llama <b>proceso productivo</b>. Podemos entenderlo con tres preguntas.</p><p class="callout">¿Qué entra? ¿Qué se hace? ¿Qué sale?</p>'
  visual=process()
 }else if(page===2||page===3){
  intro=heading(page===2?'Sigue una <em>botella</em>':'Detrás de la <em>línea</em>')+'<p class="lead">'+(page===2?'La cinta lleva cada botella de una estación a otra. Explora las cuatro en orden.':'Los servicios auxiliares aportan lo que la línea necesita para funcionar. Descubre qué hace cada equipo.')+'</p>'
  visual=mapScene()
  notes=tabs(lists[page])+detail(lists[page][sub])
 }else if(page===4){
  intro=heading('Otras <em>industrias</em>')+'<p class="lead">En otras plantas cambian los materiales y las máquinas. ¿Puedes reconocer qué entra y qué sale?</p>'
  visual=feature(industries[sub])
  notes=tabs(industries)+detail(industries[sub])
 }else if(page===5){
  intro=heading('Tu primer <em>turno</em>')+'<p class="lead">Hoy acompañas a una persona que acaba de llegar a la fábrica. Ayúdala a entender el recorrido del agua.</p>'
  visual=quiz()
  notes='<div class="qtrack">'+questions.map((_,i)=>'<span class="'+(i<correct?'yes':i===sub?'now':'')+'">'+(i<correct?icon('Check',17):count(i+1))+'</span>').join('<i></i>')+'</div>'
 }else{
  intro='<div class="achievement">'+icon('CircleCheck',30)+' Lección 1 completada</div>'+heading('Ya conoces <em>la planta</em>')+'<p class="lead">Identificaste la materia prima, seguiste las etapas del envasado y descubriste qué servicios mantienen la línea en marcha.</p>'
  visual=mapScene()
  notes='<p class="introText"><b>Para pensar</b><br>¿Qué tan fácil sería llenar a mano cien botellas con la misma cantidad de agua?</p>'+btn('retry',icon('RotateCcw',16)+' Repetir el desafío','subtle')
 }
 $('app').innerHTML='<div class="lessonTop"><div>'+chapterTitle('Gratis <i>/</i> Lección 1 de 8')+'<span class="lessonTime">'+icon('Clock',15)+' 7 min</span></div><span class="place">'+(page===6?'Completada':count(page+1)+' <i>/</i> 06')+'</span></div><section class="spread p'+page+'"><div class="copy"><div class="intro">'+intro+'</div><div class="notes">'+notes+'</div>'+actions()+'</div><div class="visual" id="visual">'+visual+'</div></section>'+track()
 if(typeof BOJ!=='undefined')BOJ.vista(page===0?'bienvenida':page===6?'logro':page===5?'desafio':'recorrido')
 if(typeof BOJ!=='undefined'&&page===6)BOJ.endIntro()
 if(page===0&&typeof continuidadBOJ!=='undefined')continuidadBOJ.bienvenida()
 sincronizarPlanta()
}
function showModal(html,type){
 const m=$('modal')
 m.className=type
 m.innerHTML=html
 ubicarElementos(m)
 if(!m.open)m.showModal()
 m.setAttribute('aria-labelledby','modal-title')
 m.querySelector('button')?.focus({preventScroll:true})
 document.body.classList.add('modalOpen')
}
function dialogHead(title){return '<div class="dialogHead"><h2 id="modal-title">'+title+'</h2>'+control('close','Cerrar','X')+'</div>'}
function index(){
 showModal(dialogHead('Contenido')+'<div class="indexBody"><small>Lección 1 de 8</small><p>Bienvenido al mundo industrial</p><div class="meter"><span data-avance="'+percent()+'%"></span></div><div class="saved">'+(storageOk?'Progreso en este navegador':'Progreso durante esta sesión')+' · '+percent()+' %</div>'+topics.map(([ic,short,title],i)=>btn('to:'+i,icon(ic,20)+'<span>'+title+'</span>'+icon(stepsDone(i)?'CircleCheck':'ChevronRight',18),i===page?'sel':'')).join('')+btn('gallery',icon('Camera',20)+'<span>Fotografías reales y créditos</span>'+icon('ChevronRight',18),'galleryBtn')+'</div>','index')
}
function photo(i){
 let p=fotos[i]
 showModal(dialogHead(['Llenado de botellas','Etiquetado','Tratamiento de agua'][i])+'<div class="photobody"><img src="'+p.url+'" alt="'+p.caption+'"><div class="phototext"><p>'+p.caption+'</p><small>Ejemplo real de otra instalación · <a href="'+p.source+'" rel="noopener noreferrer" target="_blank">'+p.author+'</a> · <a href="'+p.licenseUrl+'" rel="noopener noreferrer" target="_blank">'+p.license+'</a> · Wikimedia Commons. '+p.changes+'</small><div class="row">'+control('photo:'+((i+2)%3),'Foto anterior','ChevronLeft')+'<b>'+(i+1)+' / 3</b>'+control('photo:'+((i+1)%3),'Siguiente foto','ChevronRight')+'</div></div></div>','photo')
}
function expand(){
 let m=$('modal')
 let box=$('visual')
 if(!m.open)box.replaceChildren()
 showModal('<h2 id="modal-title" class="sr">Planta ampliada</h2>'+mapScene(true)+(page===2||page===3?tabs(lists[page])+detail(lists[page][sub]):''),'expanded')
 sincronizarPlanta()
}
function refreshScene(){
 if($('modal').classList.contains('expanded')&&$('modal').open){expand();return}
 $('visual').innerHTML=mapScene()
 sincronizarPlanta()
}
function closeModal(){
 const m=$('modal')
 clearInterval(timerDemo)
 const big=m.classList.contains('expanded')&&!m.classList.contains('visorGrande')
 m.close();m.className='';m.replaceChildren()
 document.body.classList.remove('modalOpen')
 if(big){render();$('visual').querySelector('[data-do="expand"]')?.focus({preventScroll:true})}
}
$('modal').addEventListener('cancel',e=>{e.preventDefault();closeModal()})
$('modal').addEventListener('click',e=>{if(e.target===$('modal')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal()}})
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-do]')
 if(!b)return
 let [action,v]=b.dataset.do.split(':'),i=+v
 if(action==='index')index()
 if(action==='theme'){dark=!dark;tools();save();$('tools').querySelector('[data-do="theme"]').focus({preventScroll:true})}
 if(action==='close')closeModal()
 if(action==='expand')expand()
 if(action==='demo'){
   if($('modal').open)closeModal()
   showDemo()
 }
 if(action==='runDemo')runDemo()
 if(action==='gallery'||action==='photo'){
   if($('modal').open&&$('modal').classList.contains('expanded'))closeModal()
   photo(i||0)
 }
 if(action==='to'){
   if($('modal').open)closeModal()
   reviewing=-1
   navigate(i,i===5?Math.min(correct,2):0)
 }
 if(action==='next')next()
 if(action==='prev')prev()
 if(action==='retry'){correct=0;navigate(5)}
 if(action==='review'){reviewing=sub;navigate(questions[sub].ref,sub===2?1:0)}
 if(action==='pin'||action==='choose'){
   if($('modal').open){sub=i;zoom=true;mark();expand()}
   else choose(i)
 }
 if(action==='zoom'){zoom=!zoom;refreshScene()}
 if(action==='pause'){
   paused=!paused;document.body.classList.toggle('paused',paused);save()
   if(typeof BOJ!=='undefined')BOJ.guardar()
   sincronizarPlanta()
   const current=b.closest('.scene')
   b.outerHTML=pauseBtn();current.querySelector('[data-do="pause"]').focus({preventScroll:true})
   current.querySelector('.live').textContent=paused?'En pausa':page===2?'Línea de envasado':page===3?'Servicios de planta':'Embotelladora BOJ'
 }
 if(action==='answer'&&page===5&&correct===sub){
   let q=questions[sub]
   if(q.answer===i){correct++;error=-1}else error=i
   save();render()
   let field=error<0?document.querySelector('.actions .primary'):document.querySelector('[data-do="answer:'+error+'"]')
   field?.focus({preventScroll:true})
   const feedback=document.querySelector('.feedback')
   if(feedback.getBoundingClientRect().bottom>window.innerHeight)feedback.scrollIntoView({block:'nearest'})
   announce(feedback.textContent)
 }
})

;
// Motor local. La lección de bienvenida mantiene sus seis escenas originales.
const BOJ=(()=>{
 const modulos=[], clave='boj-n0-muestra-v1'
 const escape=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const plano=s=>String(s).replace(/<[^>]*>/g,'')
 const B=(a,t,c='',ext='')=>'<button type="button" data-n="'+escape(a)+'" class="'+c+'" '+ext+'>'+t+'</button>'
 const boton=(a,n,i)=>B(a,icon(i,19),'round','title="'+escape(n)+'" aria-label="'+escape(n)+'"')
 let curso={registro:{},actual:'1.1',version:1},ok=true,lista=[],l,r,err=-1,abierto=false
 const clone=x=>JSON.parse(JSON.stringify(x))
 function add(n,nombre,lecciones){
   modulos[n]={n,nombre,lecciones:lecciones.map((u,i)=>({...u,n,id:n+'.'+(i+1),numero:i+1}))}
 }
 function guardar(){
   curso.dark=dark;curso.paused=paused
   try{localStorage.setItem(clave,JSON.stringify(curso));ok=true}catch{ok=false}
   if(!ok&&$('bar'))$('bar').parentNode.title='Progreso temporal. Mantén esta ventana abierta.'
 }
 function registrar(u){
   const id=u.id
   return curso.registro[id]??={step:0,seen:[],correct:0,lab:false,done:false,s:clone(u.lab?.init||{}),lot:[]}
 }
 const total=()=>lista.filter(x=>curso.registro[x.id]?.done).length
 function globals(){
   document.documentElement.dataset.theme=dark?'noche':'dia'
   document.body.classList.toggle('paused',!!paused)
   $('tools').innerHTML=B('menu',icon('List',19)+'<span>Contenido</span>','indexBtn','aria-label="Contenido de la muestra"')+boton('tema',dark?'Usar modo claro':'Usar modo oscuro',dark?'Sun':'Moon')
   $('bar').style.width=(100*total()/lista.length)+'%'
 }
 const anteriores=new Set()
 function vista(pantalla){
   try{window.bojVistaN0?.(l.numero,pantalla,total()===lista.length,anteriores.has(l.id))}catch{}
 }
 const iniciadas=new Set()
 function medir(...args){
   try{window.bojNivel0?.(...args)}catch{}
 }
 function interaccion(){
   if(!l||r.done||iniciadas.has(l.numero))return
   iniciadas.add(l.numero)
   medir('inicio',l.numero)
 }
 function completar(u){
   const registro=registrar(u)
   if(registro.done)return
   registro.done=true
   medir('completa',u.numero)
   if(total()===lista.length)medir('modulo')
 }
 document.addEventListener('click',e=>{
   if(!l)return
   if(e.target.closest('.accesoCurso a'))return medir('precio',l.numero)
   const b=e.target.closest('[data-do],[data-n]')
   if(!b||b.disabled)return
   const accion=(b.dataset.do||b.dataset.n).split(':')[0]
   if(['next','choose','pin','to','answer','demo','runDemo','sig','step','resp','lab','real'].includes(accion))interaccion()
 },true)
 function introTools(){
   if(!lista.length)return
   if(completed)completar(lista[0])
   globals();guardar()
 }
 function endIntro(){
   const a=document.querySelector('.p6 .actions')
   if(a&&lista.length>1)a.innerHTML=B('go:1.2','Continuar con la lección 2 '+icon('ArrowRight'),'primary')
 }
 function menu(){
   if(l?.special)lote.pausa()
   const t=total()
   showModal(dialogHead('Módulo 1 · 8 lecciones gratis')+'<div class="plan"><div class="avance"><b>'+t+' de '+lista.length+' lecciones</b><span>'+Math.round(100*t/lista.length)+' %</span></div><div class="meter"><span data-avance="'+100*t/lista.length+'%"></span></div><small>'+(ok?'Tu avance se guarda en este navegador.':'El progreso solo se guarda durante esta sesión.')+'</small>'+
   continuidadBOJ.botonMenu()+
   modulos.map(m=>'<details '+(l.n===m.n?'open':'')+'><summary><b>'+count(m.n)+'</b><span>'+m.nombre+'</span><small>'+m.lecciones.filter(u=>curso.registro[u.id]?.done).length+'/'+m.lecciones.length+'</small></summary>'+m.lecciones.map(u=>B('go:'+u.id,'<span>'+count(u.numero)+'</span> <strong>'+u.title+'</strong>'+icon(curso.registro[u.id]?.done?'CircleCheck':'ChevronRight',18),u===l?'sel':'',u===l?'aria-current="page"':'')).join('')+'</details>').join('')+
   '<div class="recursos">'+(l.id==='1.1'?B('antiguo',icon('List')+' Pasos de la lección 1','subtle'):'')+B('fotos',icon('Camera')+' Fotos y créditos','subtle')+B('curso',icon('BookOpen')+' Ver el curso completo','subtle')+'</div></div>','modulos')
   $('modal').querySelector('.sel')?.scrollIntoView({block:'center'})
 }
 function detener(){
   if(l?.special&&typeof lote!=='undefined')lote.stop()
   cancelAnimationFrame(relojLinea.frame)
 }
 const siguiente=()=>lista[lista.indexOf(l)+1]
 function ir(id,desdeInicio=false){
   detener()
   if($('modal').open)closeModal()
   if(location.hash&&location.hash.slice(1)!==id){try{history.replaceState(null,'',location.pathname+location.search)}catch{}}
   l=lista.find(u=>u.id===id)||lista[0];curso.actual=l.id;r=registrar(l);err=-1
   if(desdeInicio)r.step=0
   document.title=l.numero+' de 8 · '+plano(l.title)+' | BOJ · Nivel 0'
   if(l.id==='1.1'){
     if(desdeInicio){page=0;sub=0;zoom=false}
     if(r.done){completed=true;correct=3}
     mark();render();window.scrollTo(0,0);return
   }
   pintar(true)
 }
 function imagen(s){
   const v=l.lab.draw(s)
   return '<div class="visorLab" role="img" aria-label="'+escape(plano(l.lab.alt||l.title))+'">'+v+'</div>'
 }
 function escena(s,practica=false){
   return '<div class="scene taller"><div class="sceneTop"><span class="live">'+(practica?'Simulador BOJ':'Fábrica virtual')+'</span><div class="sceneTools">'+
    (practica?boton('repetir','Reiniciar práctica','RotateCcw'):'')+boton('pausa',paused?'Reanudar animaciones':'Pausar animaciones',paused?'Play':'Pause')+boton('zoom','Ampliar ilustración','Maximize2')+'</div></div>'+
    imagen(s)+(practica?'<div class="datos" aria-live="polite">'+l.lab.read(s)+'</div>':'')+
    (practica?'<div class="mandos">'+l.lab.controls(s).map(([a,t,on,dis])=>B('lab:'+a,t,on?'encendido':'',(on!=null?'aria-pressed="'+!!on+'" ':'')+(dis?'disabled':''))).join('')+'</div>':'')+
    '</div>'
 }
 function extra(){
   const src=l.source
   return '<div class="extras">'+(l.photos?.length?B('real',icon('Camera',17)+' '+(l.photoLabel||'Ver fotos reales'),'photoBtn'):'')+
    (src?'<a class="enlace" target="_blank" rel="noreferrer noopener" href="'+escape(src[1])+'">'+escape(src[0])+icon('ExternalLink',15)+'</a>':'')+'</div>'
 }
 function numLab(){return l.learn.length}
 function prueba(){return numLab()+1}
 function todo(){return r.lab&&r.correct===l.quiz.length&&l.learn.every((_,i)=>r.seen.includes(i))}
 function faltante(){let i=l.learn.findIndex((_,i)=>!r.seen.includes(i));return i>=0?i:!r.lab?numLab():prueba()}
 function estadoPaso(){
   if(r.step===numLab()||r.step>prueba())return r.s
   return Object.assign(clone(l.lab.init),clone(l.learn[Math.min(r.step,numLab()-1)]?.[3]||{}))
 }
 function paso(i){
   detener()
   err=-1;r.step=i;pintar(true)
 }
 function evaluar(){
   const i=Math.min(r.correct,l.quiz.length-1),q=l.quiz[i],respondida=r.just!=null||r.correct===l.quiz.length
   const k=r.just??i,par=l.quiz[k]
   const izq='<div class="miniName">'+icon('Target',18)+' Pregunta '+(k+1)+' de '+l.quiz.length+'</div><h1 id="heading" tabindex="-1">Comprueba lo que <em>aprendiste</em></h1><p class="lead">'+l.title+'</p>'
   const vis='<div class="exercise"><h2>'+par[0]+'</h2><div class="answers">'+par[1].map((t,j)=>B('resp:'+j,'<span class="n">'+(respondida&&j===par[2]?icon('Check',17):'ABCD'[j])+'</span>'+t,respondida&&j===par[2]?'right':err===j?'wrong':'',respondida?'disabled':'')).join('')+'</div>'+
    '<div class="feedback '+(respondida?'good':err>=0?'retry':'')+'" role="status">'+(respondida?icon('CircleCheck')+'<div><b>¡Correcto!</b> '+par[3]+'</div>':err>=0?icon('Lightbulb')+'<div><b>Vuelve a intentarlo.</b> '+par[4]+'</div>':'')+'</div></div>'
   return {izq,vis,notes:err>=0?B('step:0',icon('BookOpen',17)+' Repasar el tema','subtle'):'',next:respondida?(r.correct<l.quiz.length?'Otra pregunta':todo()?'Completar lección':'Ver paso pendiente'):''}
 }
 function seccion(){
   let i=r.step
   if(i===prueba())return evaluar()
   if(i>prueba()){
     const fin=siguiente()
     const cierre=!fin||fin.n!==l.n
     const m=modulos[l.n],cuantos=m.lecciones.filter(u=>curso.registro[u.id]?.done).length
     const logro=cuantos===m.lecciones.length&&cierre
     return {izq:'<div class="achievement">'+icon('CircleCheck',26)+' Lección '+l.numero+' completada</div><h1 id="heading" tabindex="-1">'+(logro?(l.n===1?'Mi primera <em>automatización</em>':'Módulo '+l.n+' <em>completado</em>'):'Un paso <em>más</em>')+'</h1><p class="lead">'+l.tip+'</p>',
       notes:'<div class="avanceFin">'+cuantos+' de '+m.lecciones.length+' lecciones gratuitas'+'</div>'+(fin?'<p class="introText">A continuación · <b>'+fin.title+'</b></p>':'')+B('repasar',icon('RotateCcw',17)+' Repasar esta lección','subtle')+(!fin?continuidadBOJ.botonMenu():''),
       vis:l.special?lote.resumen(r):escena(r.s),next:fin?'Ir a la lección '+fin.numero:'Ver el curso completo'}
   }
   if(l.special)return lote.pagina(r,i)
   if(i<numLab()){
     const [titulo,txt,mas]=l.learn[i]
     const ayuda=l.ayuda?.[i]
     const detalle=ayuda?'<details class="ayudaPaso"><summary>'+escape(ayuda.titulo)+'</summary><p>'+escape(ayuda.texto)+'</p><a class="enlace" target="_blank" rel="noreferrer noopener" href="'+escape(ayuda.fuente[1])+'">'+escape(ayuda.fuente[0])+icon('ExternalLink',15)+'</a></details>':''
     return {izq:'<div class="miniName">'+(i?'En la planta':l.title)+'</div><h1 id="heading" tabindex="-1">'+titulo+'</h1><p class="lead">'+txt+'</p>',
       notes:(mas?'<p class="introText">'+mas+'</p>':'')+(i===0?'<div class="insight">'+icon('MessageCircleQuestion',19)+'<span>'+l.intro+'</span></div>':'')+detalle+extra(),
       vis:escena(estadoPaso()),next:i===numLab()-1?'Ir a la práctica':'Continuar'}
   }
   const won=l.lab.done(r.s)
   return {izq:'<div class="miniName">'+icon('MousePointerClick',18)+' Práctica guiada</div><h1 id="heading" tabindex="-1">'+l.title+'</h1><p class="lead">'+l.lab.goal+'</p>',
     vis:escena(r.s,true),notes:(won?'<div class="feedback good">'+icon('CircleCheck',20)+'<div><b>¡Misión cumplida!</b> '+l.tip+'</div></div>':'<div class="insight">'+icon('Lightbulb',18)+'<span>'+(l.lab.hint||'Prueba los controles del simulador y observa qué cambia. Puedes reiniciar la práctica cuando lo necesites.')+'</span></div>')+extra(),next:won?'Ir al desafío':''}
 }
 function pintar(inicio=false){
   const i=r.step
   if(i<numLab()&&!r.seen.includes(i))r.seen.push(i)
   if(l.special&&i===numLab()&&r.lot.length===3)r.lab=true
   if(!l.special&&i===numLab()&&l.lab.done(r.s))r.lab=true
   if(i>prueba()&&!r.done)r.step=faltante()
   globals();guardar()
   const p=seccion(),labels=l.special?['Inicio','Manual','Semiauto','Auto','Resultados','Desafío']:l.learn.map((_,j)=>['Descubre','Explora','En planta','Ejemplo','Aplicación'][j]||'Paso '+(j+1)).concat(['Práctica','Desafío'])
   const ic=l.special?['Factory','Hand','PlayCircle','Cog','ChartColumn','Target']:l.learn.map((_,j)=>['Compass','Search','Factory','BookOpen','Lightbulb'][j]||'BookOpen').concat(['SlidersHorizontal','Target'])
   const c=labels.length, f=Math.min(r.step+1,c)
   $('app').innerHTML='<div class="lessonTop"><div>'+chapterTitle('Gratis <i>/</i> Lección '+l.numero+' de 8')+'</div><span class="place">'+count(f)+' <i>/</i> '+count(c)+'</span></div>'+
    '<section class="spread escolar '+(i===prueba()?'evaluando':'')+'"><div class="copy"><div class="intro">'+p.izq+'</div><div class="notes">'+p.notes+'</div><div class="actions">'+boton('atras',i?'Paso anterior':'Lección anterior','ArrowLeft')+(p.next?B('sig',p.next+icon('ArrowRight',19),'primary'):'')+'</div></div><div class="visual" id="visual">'+p.vis+'</div></section>'+
    '<nav class="track ruta" aria-label="Pasos">'+labels.map((t,j)=>{
     const hecho=j<numLab()?r.seen.includes(j):j===numLab()?r.lab:r.correct===l.quiz.length
     const block=l.special?j>0&&j>(r.lot.length===3?5:r.lot.length+1):j===prueba()&&!r.lab
     return B('step:'+j,'<span class="trackIcon">'+icon(hecho&&j!==i?'Check':ic[j],17)+'</span><span>'+t+'</span>',j===i?'current':hecho?'done':'','aria-label="'+t+'" '+(block?'disabled ':'')+(i===j?'aria-current="step"':''))
    }).join('<i></i>')+'</nav>'
   ubicarElementos($('app'))
   vista(i>prueba()?'logro':i===prueba()?'desafio':i===numLab()?'practica':i===0?'inicio':'recorrido')
   const visor=$('visual').querySelector('.taller .visorLab')
   if(visor){
     const interactivo=!l.special&&i===numLab()
     if(interactivo)visor.classList.add('interactivo')
     const animado=interactivo&&l.lab.montar||visor.querySelector('animate,animateTransform')||visor.getAnimations?.({subtree:true}).length
     if(!animado&&!l.special){
       $('visual').querySelector('[data-n="pausa"]')?.remove()
       $('visual').querySelector('.live')?.classList.add('estatica')
     }
   }
   if(inicio){window.scrollTo(0,0);$('heading')?.focus({preventScroll:true})}
   if(paused)document.querySelectorAll('.visorLab svg').forEach(el=>el.pauseAnimations?.())
   if(l.special)lote.montar(r)
   else if(i===numLab())l.lab.montar?.(r.s,()=>pintar())
 }
 function siguientePaso(){
   if(r.step>prueba()){const sig=siguiente();return sig?ir(sig.id):verCurso()}
   if(r.step===prueba()){
     delete r.just
     if(r.correct<l.quiz.length)return paso(prueba())
     if(!todo())return paso(faltante())
     completar(l); guardar();return paso(prueba()+1)
   }
   paso(r.step+1)
 }
 function galeria(ids,k){
   const p=imagenes[ids[k]]
   showModal(dialogHead(p.titulo)+'<div class="photobody"><div class="fotoDesplaza"><img alt="'+escape(p.titulo)+'" src="'+p.url+'"></div><div class="phototext">'+B('detalle','Ampliar imagen','subtle')+'<p>'+p.pie+'</p><small>'+p.credito+'</small>'+
    (ids.length>1?'<div class="row">'+boton('foto:-1','Anterior','ChevronLeft')+'<b>'+(k+1)+' / '+ids.length+'</b>'+boton('foto:1','Siguiente','ChevronRight')+'</div>':'')+'</div></div>','photo fotosCurso')
   abierto={ids,k}
 }
 function verCurso(){
   if(l?.special)lote.pausa()
   const faltante=lista.find(u=>!curso.registro[u.id]?.done)
   const final=curso.registro[lista.at(-1).id]?.done
   const tema='Automatización industrial desde cero · Nivel 0'
   const correo='contacto@bojautomatizacion.com'
   const consulta='mailto:'+correo+'?subject='+encodeURIComponent(tema)+'&body='+encodeURIComponent('Hola, probé la muestra del Nivel 0. Quisiera saber cómo acceder al curso completo.')
   const objetivo=DESTINO_NIVEL_0||consulta
   const etapas=[
     ['Zap','Módulo 2 · Electricidad desde cero','Descubre por qué no se enciende la lámpara en un circuito de 24 V.'],
     ['Cpu','Del sensor al PLC','Sigue la señal que detiene la cinta al llegar la botella.'],
     ['Factory','Tu primer programa en TIA Portal','Programa la llenadora y prueba un ciclo completo en el simulador.']
   ]
   const titulo=final?'Ya llenaste tres botellas. <em>¿Cómo lo programarías?</em>':'De la botella a tu <em>primer programa</em>'
   const estado=faltante?total()+' de 8 lecciones gratuitas':'Completaste las 8 lecciones gratuitas'
   const sigue=faltante?B('go:'+faltante.id,'Continuar con la lección '+faltante.numero+icon('ArrowRight',17),'subtle'):"<small>Después del Nivel 0 puedes continuar con TIA Portal Nivel 1 o explorar los cursos de diagnóstico de PLC. Se venden por separado.</small>"
   const accion=DESTINO_NIVEL_0?'Ver precio y acceso':'Consultar por el curso'
   showModal(dialogHead('Automatización industrial · Nivel 0')+
     '<div class="propuesta"><div class="achievement">'+icon(faltante?'BookOpen':'CircleCheck',20)+estado+'</div>'+
     '<h3>'+titulo+'</h3><p>'+(faltante?'El curso incluye <b>59 lecciones en 12 módulos</b>.':'Te esperan <b>51 lecciones más</b> y un certificado de BOJ al completar el curso.')+'</p>'+
     '<ol>'+etapas.map(([ic,t,txt])=>'<li><span>'+icon(ic,22)+'</span><div><b>'+t+'</b><p>'+txt+'</p></div></li>').join('')+'</ol>'+
     '<div class="paseM1">'+B('guardarM1',icon('Download',18)+' Guardar mi avance','subtle')+
     '<p>Guarda una copia antes de comprar. Si el curso no reconoce tu avance, pulsa «Ya hice la muestra» y abre esa copia.</p><p class="mensajeM1" role="status"></p></div>'+
     '<p class="requisitos">Practica en el navegador. Las licencias de TIA Portal y S7-PLCSIM se obtienen aparte.</p>'+
     '<div class="accesoCurso"><a class="primary" href="'+escape(objetivo)+'"'+(DESTINO_NIVEL_0?' target="_blank" rel="noopener noreferrer"':'')+'>'+icon(DESTINO_NIVEL_0?'ExternalLink':'Mail',20)+accion+'</a>'+
     (DESTINO_NIVEL_0?'':'<small>'+correo+'</small>')+'</div>'+sigue+'</div>','cursoCompleto')
   $('modal').scrollTop=0
   if(typeof vista==='function')vista('curso-completo')
 }

 function acercar(){
   const img=l.special?lote.detalle(r):imagen(estadoPaso())
   showModal(dialogHead(l.title)+'<div class="ampliable">'+img+'</div>','expanded visorGrande')
 }
 document.addEventListener('click',e=>{
   const equipo=e.target.closest('.visorLab.interactivo [data-mando]')
   if(equipo){
     const accion='lab:'+equipo.dataset.mando
     const boton=[...$('visual').querySelectorAll('.mandos button')].find(b=>b.dataset.n===accion)
     boton?.click()
     return
   }
   const tg=e.target.closest('[data-n]')
   if(!tg||tg.disabled)return
   const [cmd,...rest]=tg.dataset.n.split(':'),v=rest.join(':'),i=Number(v)
   if(cmd==='menu')return menu()
   if(cmd==='antiguo'){closeModal();return index()}
   if(cmd==='curso')return verCurso()
   if(cmd==='fotos')return galeria(Object.keys(imagenes),0)
   if(cmd==='real')return galeria(l.photos,l.fotoIndice?.(estadoPaso(),r.step)||0)
   if(cmd==='detalle'){const panel=tg.closest('.photobody');const estado=panel.classList.toggle('fotoCompleta');tg.textContent=estado?'Ajustar a la pantalla':'Ampliar imagen';return}
   if(cmd==='foto')return galeria(abierto.ids,(abierto.k+i+abierto.ids.length)%abierto.ids.length)
   if(cmd==='go')return ir(v)
   if(cmd==='tema'||cmd==='pausa'){
     if(cmd==='tema')dark=!dark
     else paused=!paused
     save();guardar();globals()
     if(l.id==='1.1')return
     document.querySelectorAll('.visorLab svg').forEach(el=>paused?el.pauseAnimations?.():el.unpauseAnimations?.())
     if(cmd==='pausa')tg.outerHTML=boton('pausa',paused?'Reanudar animaciones':'Pausar animaciones',paused?'Play':'Pause')
     return
   }
   if(cmd==='zoom')return acercar()
   if(cmd==='atras')return r.step?paso(r.step-1):ir(lista[lista.indexOf(l)-1].id)
   if(cmd==='sig')return siguientePaso()
   if(cmd==='step')return paso(i)
   if(cmd==='repasar'){r.correct=0;delete r.just;r.lab=false;r.s=clone(l.lab?.init||{});r.lot=[];return paso(0)}
   if(cmd==='resp'&&r.step===prueba()&&r.just==null){
     const q=l.quiz[r.correct]
     if(!q)return
     if(i===q[2]){r.just=r.correct++;err=-1}else err=i
     pintar()
     const foco=document.querySelector(err<0?'[data-n="sig"]':'[data-n="resp:'+i+'"]')
     foco?.focus({preventScroll:true})
     document.querySelector('.feedback')?.scrollIntoView({block:'nearest'})
     return
   }
   if(cmd==='lab'||cmd==='repetir'){
     if(cmd==='repetir'){r.s=clone(l.lab.init);if(!r.done)r.lab=false}
     else l.lab.act(r.s,v)
     pintar()
     const nuevo=[...document.querySelectorAll('[data-n]')].find(el=>el.dataset.n===tg.dataset.n)
     nuevo?.focus({preventScroll:true})
     if(l.lab.done(r.s))announce('Misión cumplida. '+l.tip)
     return
   }
 })
 function inicio(){
   lista=modulos.flatMap(m=>m.lecciones)
   try{
    const a=JSON.parse(localStorage.getItem(clave))
    if(a?.version===1&&a.registro&&typeof a.registro==='object')curso=a
   }catch{ok=false}
   for(const u of lista){
     const estado=curso.registro[u.id]?.s
     if(estado)u.lab?.restaurar?.(estado)
   }
   if(completed)registrar(lista[0]).done=true
   for(const u of lista)if(curso.registro[u.id]?.done)anteriores.add(u.id)
   dark=curso.dark??dark;paused=curso.paused??paused
   const destino=location.hash.slice(1)
   const directo=lista.some(u=>u.id===destino)
   const aviso=continuidadBOJ.iniciar(curso,ir,guardar)
   ir(directo?destino:curso.actual)
   medir('apertura')
   if(aviso&&!directo)continuidadBOJ.avisar(aviso)
   window.addEventListener('hashchange',()=>{if(location.hash)ir(location.hash.slice(1))})
 }
 return {actual:()=>r,add,inicio,interaccion,vista,introTools,endIntro,B,boton,escape,pintar,guardar,paso,ir,modulos}
})()


;
// Estación didáctica. Caudal ideal de 200 mL/s y envases con capacidad de 550 mL.
const lote=(()=>{
 const {B,boton}=BOJ
 const modos=['Manual','Semiautomático','Automático']
 const fijo=x=>x.toFixed(1).replace('.',',')
 const bien=q=>Math.abs(q-500)<=20
 const titulo=(t,lead)=>'<h1 id="heading" tabindex="-1">'+t+'</h1><p class="lead">'+lead+'</p>'
 function botella(x,ml){
  const h=(ml<=500?ml*.211:105.5+Math.min(50,ml-500)*.99)
  return '<g transform="translate('+x+',0)"><ellipse cx="0" cy="271" rx="45" ry="7" fill="#04253b66"/>'+
   '<path d="M-16 110H16V130Q42 147 42 165V258Q42 273 27 273H-27Q-42 273-42 258V165Q-42 147-16 130Z" fill="url(#pet)" stroke="#497b9b" stroke-width="2.5"/>'+
   (h?'<clipPath id="net'+x+'"><path d="M-13 113H13V131Q38 149 38 165V258Q38 268 26 268H-26Q-38 268-38 258V165Q-38 149-13 131Z"/></clipPath><rect x="-38" y="'+(268-h)+'" width="76" height="'+h+'" fill="url(#bebida)" clip-path="url(#net'+x+')"/>':'')+
   '<path d="M-31 172v81M-11 137l-12 12" stroke="white" stroke-width="6" stroke-linecap="round" opacity=".86"/>'+
   '<path d="M-42 184h84m-84 56h84" stroke="#15527644" stroke-width="3"/><rect x="-19" y="108" width="38" height="8" rx="3" fill="#bce8f6" stroke="#507b95" stroke-width="2"/>'+
   (ml>550?'<path d="M-12 107q-24 -6-28 33t-13 105M14 108q30 3 34 52v65" stroke="#05a6e5" stroke-width="5" stroke-linecap="round" fill="none"/>':'')+'</g>'
 }
 function dibujo(s={}){
  const {ml=0,open=false,pass=0,sensor=true,progreso=0,mode=0}=s
  const x=264, y=268-(ml<=500?ml*.211:105.5+Math.min(50,ml-500)*.99), full=ml>520
  // Once pasos de la banda. Ambas botellas nacen y terminan por completo fuera del marco.
  const shift=352*progreso*progreso*(3-2*progreso)
  const main=botella(x+shift,ml)+(progreso?botella(x-352+shift,0):'')
  return `<svg viewBox="0 0 560 340" xmlns="http://www.w3.org/2000/svg" font-family="Geist, sans-serif" fill="#0a2842" font-size="18">
  <defs>
   <linearGradient id="acero"><stop stop-color="#466983"/><stop offset=".25" stop-color="#bed7e6"/><stop offset=".46" stop-color="#fafcfe"/><stop offset=".72" stop-color="#a6c6d8"/><stop offset="1" stop-color="#476582"/></linearGradient>
   <linearGradient id="pet"><stop stop-color="#8ec3da"/><stop offset=".24" stop-color="#fff"/><stop offset=".65" stop-color="#edfaff"/><stop offset="1" stop-color="#94c9df"/></linearGradient>
   <linearGradient id="bebida" x2="0" y2="1"><stop stop-color="#3cd6ff"/><stop offset="1" stop-color="#0082c8"/></linearGradient>
   <linearGradient id="puesto" x2="0" y2="1"><stop stop-color="#f7fcff"/><stop offset="1" stop-color="#ddebfa"/></linearGradient>
   <pattern id="banda" width="32" height="10" patternUnits="userSpaceOnUse" patternTransform="translate(${shift} 0)"><rect width="32" height="10" fill="#304c63"/><path d="M28 0V10" stroke="#6c92a8" stroke-width="3"/></pattern>
  </defs>
  <rect width="560" height="340" rx="15" fill="url(#puesto)"/>
  <g fill="url(#acero)"><rect x="93" y="20" width="24" height="312" rx="3"/><rect x="408" y="20" width="24" height="312" rx="3"/></g>
  <rect x="77" y="10" width="370" height="31" rx="5" fill="#174365"/><rect x="77" y="13" width="370" height="4" fill="#268cc0"/>
  <path d="M116 26H214M315 26H412" stroke="#769db9" stroke-width="2" stroke-dasharray="9 4"/>
  <rect x="227" y="4" width="74" height="66" rx="8" fill="#00669c"/>
  <circle cx="264" cy="34" r="20" fill="#0a304e" stroke="#559dc1" stroke-width="2"/><circle cx="264" cy="34" r="11" fill="${open?'#56f5bf':'#7795ad'}"/>
  <path d="M241 67H287V79L272 88V99H256V88L241 79Z" fill="url(#acero)" stroke="#496984" stroke-width="2"/>
  <rect x="320" y="54" width="224" height="42" rx="8" fill="${open?'#046650':'#234661'}"/>
  <text x="432" y="82" font-weight="650" text-anchor="middle" fill="white">${open?'Válvula abierta':'Válvula cerrada'}</text>
  <rect x="0" y="272" width="560" height="13" fill="url(#banda)"/>
  <rect x="0" y="285" width="560" height="30" fill="#0d486e"/>
  ${Array.from({length:17},(_,i)=>'<circle cx="'+(i*33+16)+'" cy="300" r="9" fill="url(#acero)"/><circle cx="'+(i*33+16)+'" cy="300" r="4" fill="#174365"/>').join('')}
  <rect y="315" width="560" height="5" fill="#079ac8"/>
  <g transform="translate(9 91)"><rect y="-86" width="196" height="91" rx="9" fill="#072d46"/>
   <text x="98" y="-64" text-anchor="middle" fill="#cbebf6">Entregado</text><text x="98" y="-31" text-anchor="middle" font-weight="700" font-size="27" fill="${full?'#ffba7b':'#6deaff'}">${ml} mL</text></g>
  ${mode===2?'<path d="M114 223H256" stroke="#dc6337" stroke-width="2" stroke-dasharray="5 3"/><rect x="76" y="203" width="60" height="41" rx="5" fill="#194663"/><rect x="130" y="210" width="8" height="27" fill="#47b9d5"/><circle cx="96" cy="223" r="8" fill="'+(sensor?'#36dfa1':'#7e97a1')+'"/>':''}
  ${main}
  ${open?'<path d="M264 99V'+Math.max(113,y)+'" stroke="#139ed6" stroke-width="8"/><path d="M262 99V'+Math.max(113,y)+'" stroke="#b8faff" stroke-width="2" stroke-dasharray="6 6" class="flow"/>':''}
  <path d="M213 162.55H315" stroke="#005486" stroke-width="2.5" stroke-dasharray="6 4" opacity="${progreso?0:1}"/><rect x="320" y="5" width="224" height="42" rx="9" fill="#fff" stroke="#9dbed2"/>
  <text x="372" y="33" text-anchor="middle" font-size="19">Objetivo</text><text x="484" y="34" text-anchor="middle" font-size="24" font-weight="700">500 mL</text>
  <rect x="9" y="64" width="196" height="32" rx="8" fill="#124767"/>
  <text x="107" y="87" text-anchor="middle" fill="white" font-weight="650">Botella ${Math.min(3,pass+1)} de 3</text></svg>`
 }
 let current=null,timer=0,t0,abierto,recambio,hold=null,stopped=null,manualTap=false,reemplazo=-1
 // El intento anterior se conserva hasta completar el lote de reemplazo.
 const vigente=(r,i)=>reemplazo===i?null:r.lot[i]
 const now=()=>performance.now()
 function stop(){
   clearInterval(timer);timer=0;hold=null;current=null;abierto=recambio=t0=stopped=null;reemplazo=-1
 }
 function detenerTemporal(){
   if(!current||stopped!=null||t0==null)return
   stopped=now()
 }
 function continuar(){
   if(stopped==null)return
   const ms=now()-stopped
   t0+=ms;if(abierto!=null)abierto+=ms;if(recambio!=null)recambio+=ms
   stopped=null
 }
 function ficha(r){
   const i=r.step-1,serie=vigente(r,i)
   return '<div class="scene taller"><div class="sceneTop"><span class="live">'+modos[i]+'</span><div class="sceneTools">'+(serie?'':B('espera',icon('Pause',19),'round','title="Pausar lote" aria-label="Pausar lote" disabled'))+boton('loteReset','Repetir lote','RotateCcw')+'</div></div>'+
    '<div id="maquina" class="visorLab">'+dibujo({mode:i,pass:serie?3:0,ml:serie?.datos[2]||0})+'</div><div id="lectura" class="datos" role="status">'+(serie?resultado(serie):'Prepara tres botellas. El tiempo comienza con el primer llenado.')+'</div>'+
    (!serie?'<div class="mandos">'+B('flujo',i===0?(manualTap?'Abrir válvula':'Mantén para llenar'):i===1?'Llenar una botella':'Iniciar el lote','encendido','id="flujo"')+(i===0?B('toques',manualTap?'Usar pulsación larga':'Usar dos toques'):'')+'</div>':'')+'</div>'
 }
 const cuenta=a=>a.datos.filter(bien).length
 const perdida=a=>a.datos.reduce((s,n)=>s+Math.max(0,n-550),0)
 const resultado=a=>a.datos.join(' · ')+' mL. '+cuenta(a)+' de 3 dentro del objetivo. Tiempo de lote '+fijo(a.t)+' s.'
 function resumen(r){
   return '<div class="scene resumen"><h2>Tus tres lotes</h2>'+r.lot.map((a,j)=>'<div><strong>'+modos[j]+'</strong><span>'+fijo(a.t)+' s</span><div class="meter"><span data-avance="'+100*a.t/Math.max(...r.lot.map(b=>b.t))+'%"></span></div><p>'+cuenta(a)+' de 3 en rango · '+perdida(a)+' mL derramados</p><small>'+a.datos.join(' · ')+' mL dosificados</small></div>').join('')+'<small>Rango aceptado en este ejercicio de 480 a 520 mL. La barra muestra el tiempo.</small></div>'
 }
 function pintarTanque(){
   const s=current
   if(!s||!$('maquina')||stopped!=null)return
   const t=now()
   if(recambio==null&&abierto==null)return
   if(recambio!=null){
     s.progreso=Math.min(1,(t-recambio)/710)
     s.sensor=false
     if(s.progreso>=1){
       s.progreso=0;s.pass++;s.ml=0;recambio=null;s.sensor=true
       if(s.mode===2)abrir()
       else{activarControl(s);$('lectura').textContent='Siguiente botella en posición. Última dosis de '+s.datos.at(-1)+' mL.'}
     }
   }
   if(abierto!=null){
     s.ml=Math.min(s.mode===0?650:500,Math.round((t-abierto)*.2))
     if(s.ml>=(s.mode===0?650:500))return cerrar()
   }
   if(current)$('maquina').innerHTML=dibujo(s)
 }
 function abrir(){
   const s=current
   if(!s||stopped!=null||abierto!=null||recambio!=null)return
   BOJ.interaccion()
   t0??=now();abierto=now()-s.ml*5;s.open=true
   document.querySelector('[data-n="espera"]').disabled=false
   s.enfocar=document.activeElement===$('flujo')
   $('maquina').innerHTML=dibujo(s)
   if(s.mode!==0)$('flujo').disabled=true
   else {$('flujo').textContent=manualTap?'Cerrar válvula':'Suelta para cerrar';document.querySelector('[data-n="toques"]').disabled=true}
   $('lectura').textContent=s.mode===0?'Cierra cerca de los 500 mL.':'El control cerrará la válvula a los 500 mL.'
   if(!timer)timer=setInterval(pintarTanque,40)
 }
 function cerrar(){
   const s=current
   if(!s||stopped!=null||abierto==null)return
   if(!s.mode)s.ml=Math.min(650,Math.round((now()-abierto)*.2))
   s.open=false;abierto=null;hold=null
   if(s.mode===0&&s.ml<20){
     s.ml=0;activarControl(s);$('maquina').innerHTML=dibujo(s)
     $('lectura').textContent='Toque muy breve. Mantén pulsado para llenar o elige «Usar dos toques».';return
   }
   s.datos.push(s.ml);$('maquina').innerHTML=dibujo(s)
   $('flujo').disabled=true
   if(!s.mode)$('flujo').textContent=manualTap?'Abrir válvula':'Mantén para llenar'
   if(s.datos.length===3){
     const r=s.r
     if(s.mode===2)r.lab=true
     r.lot[s.mode]={datos:s.datos,t:(now()-t0)/1000}
     stop();BOJ.pintar();if(s.enfocar)document.querySelector('[data-n="sig"]')?.focus({preventScroll:true})
   }else{
     recambio=now()
     $('lectura').textContent=s.ml+' mL · '+(bien(s.ml)?'En rango':s.ml>550?'Se derramaron '+(s.ml-550)+' mL':s.ml>520?'Por encima del objetivo':'Faltó agua')
   }
 }
 function pagina(r,i){
  if(i===0)return {izq:titulo('¿Qué significa <em>automatizar?</em>','Imagina que tienes que llenar tres botellas con medio litro de agua cada una. ¿Quién decide cuándo cerrar la válvula?'),
   notes:'<p class="introText">Automatizar es hacer que un sistema ejecute tareas según reglas. Una puerta que se abre al detectar a alguien es un ejemplo cotidiano.</p><div class="insight">'+icon('Lightbulb',18)+'<span>Una bomba eléctrica facilita el trabajo. Eso es mecanizar. Si tú decides cuándo parar, el control sigue siendo manual.</span></div>',
   vis:'<div class="scene taller"><div class="sceneTop"><span class="live">Estación de llenado</span>'+boton('zoom','Ampliar','Maximize2')+'</div>'+detalle(r)+'</div>',next:'Probar el modo manual'}
  if(i===4)return {izq:titulo('¿Qué cambió <em>entre lotes?</em>','Compara cuántas botellas quedaron dentro del rango y cuánto tardaste. ¿En qué modo tuviste que intervenir más?'),
  notes:'<p class="introText">La productividad relaciona la cantidad obtenida con el tiempo. La repetibilidad describe qué tan parecidos son los resultados. Repetir una dosis equivocada también sería repetible.</p><div class="insight">'+icon('Eye',18)+'<span>En esta simulación ideal, el corte automático da siempre 500 mL. En planta hay que verificar la dosis, controlar la calidad y respetar los resguardos.</span></div>',vis:resumen(r),next:'Ir al desafío'}
  const textos=[['Tú decides <em>cuándo parar</em>',manualTap?'Pulsa una vez para abrir la válvula y otra para cerrarla al llegar a 500 mL. Repite con las tres botellas.':'Mantén pulsado el botón para abrir la válvula. Suéltalo al llegar a 500 mL. Repite con las tres botellas.','El envase admite 550 mL. Por encima de ese límite hay derrame. El simulador corta a los 650 mL para limitar la pérdida.'],
   ['Un inicio <em>por botella</em>','Pulsa una vez para iniciar cada dosis. El sistema mide el agua entregada y cierra al alcanzar el objetivo.','Aquí el control es semiautomático. La máquina hace parte del ciclo y tú decides cuándo iniciar el siguiente llenado.'],
   ['Un inicio <em>por lote</em>','Inicia el lote una sola vez. El sistema detecta un envase en posición, dosifica el agua y da paso al siguiente.','El operador prepara el equipo, supervisa el proceso y comunica anomalías. La automatización puede reducir la exposición a riesgos, pero también introduce movimientos inesperados.']][i-1]
  return {izq:titulo(...textos),notes:'<p class="introText">'+textos[2]+'</p><div class="insight">'+icon('Clock',17)+'<span>El tiempo incluye la espera entre botellas y excluye las pausas. En los tres modos el simulador cambia el envase.</span></div>',vis:ficha(r),next:vigente(r,i-1)?['','Probar semiautomático','Probar automático','Comparar lotes'][i]:''}
 }
 function montar(r){
   const intento=reemplazo;stop();reemplazo=intento
   if(r.step>=1&&r.step<=3&&!vigente(r,r.step-1)){
     current={r,mode:r.step-1,ml:0,pass:0,open:false,datos:[],sensor:true,progreso:0}
   }
 }
 function detalle(r){return '<div class="visorLab">'+dibujo({ml:340,open:true,mode:2})+'</div>'}
 function activarControl(s){
   const f=$('flujo')
   f.disabled=false
   if(!s.mode){
     f.textContent=manualTap?'Abrir válvula':'Mantén para llenar'
     document.querySelector('[data-n="toques"]').disabled=false
   }
   if(s.enfocar&&document.activeElement===document.body)f.focus({preventScroll:true})
 }
 function admitir(){
   return current?.mode===0&&!manualTap&&stopped==null&&!hold&&!$('flujo')?.disabled
 }
 document.addEventListener('pointerdown',e=>{
   if(e.target.closest('#flujo')&&admitir()&&e.button===0&&e.isPrimary){
     e.preventDefault();e.target.setPointerCapture(e.pointerId);hold='p'+e.pointerId;abrir()
   }
 })
 document.addEventListener('contextmenu',e=>{if(e.target.closest('#flujo'))e.preventDefault()})
 document.addEventListener('pointerup',e=>{if(hold==='p'+e.pointerId)cerrar()})
 for(const nombre of ['pointercancel','lostpointercapture'])document.addEventListener(nombre,e=>{if(hold==='p'+e.pointerId)pausa()})
 document.addEventListener('keydown',e=>{
   if(current?.mode===0&&!manualTap&&e.target.id==='flujo'&&[' ','Enter'].includes(e.key)){
     e.preventDefault();if(!e.repeat&&admitir()){hold='k'+e.key;abrir()}
   }
 })
 document.addEventListener('keyup',e=>{if(hold==='k'+e.key){e.preventDefault();cerrar()}})
 function cambiarPausa(activa){
   const b=document.querySelector('[data-n="espera"]')
   if(!b)return
   b.title=activa?'Reanudar lote':'Pausar lote'
   b.setAttribute('aria-pressed',String(activa));b.setAttribute('aria-label',b.title);b.innerHTML=icon(activa?'Play':'Pause',19)
   $('maquina').querySelectorAll('.flow').forEach(n=>n.style.animationPlayState=activa?'paused':'')
   $('flujo').disabled=activa||abierto!=null||recambio!=null
   const alternar=document.querySelector('[data-n="toques"]')
   if(alternar)alternar.disabled=$('flujo').disabled
 }
 function pausa(){
   if(!current||stopped!=null||!timer)return
   detenerTemporal()
   if(hold){
     current.ml=Math.min(650,Math.round((stopped-abierto)*.2))
     current.open=false;hold=null;abierto=null
     $('maquina').innerHTML=dibujo(current)
     $('flujo').textContent='Mantén para continuar'
   }
   cambiarPausa(true)
   $('lectura').textContent='Lote en pausa. Pulsa ▶ para continuar.'
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pausa()})
 window.addEventListener('blur',pausa)
 document.addEventListener('click',e=>{
   const b=e.target.closest('[data-n]'),a=b?.dataset.n
   if(!b||b.disabled)return
   if(a==='loteReset'){
     reemplazo=BOJ.actual().step-1;BOJ.pintar();return
   }
   if(!current)return
   if(a==='toques'&&!current.mode&&abierto==null&&recambio==null&&stopped==null){
     manualTap=!manualTap
     b.textContent=manualTap?'Usar pulsación larga':'Usar dos toques'
     $('flujo').textContent=manualTap?'Abrir válvula':'Mantén para llenar'
     document.querySelector('.escolar .intro .lead').textContent=manualTap?
       'Pulsa una vez para abrir la válvula y otra para cerrarla al llegar a 500 mL. Repite con las tres botellas.':
       'Mantén pulsado el botón para abrir la válvula. Suéltalo al llegar a 500 mL. Repite con las tres botellas.'
     return
   }
   if(a==='espera'){
     if(stopped!=null){
       continuar();cambiarPausa(false)
       if(manualTap&&abierto!=null)$('flujo').disabled=false
       $('lectura').textContent=current.mode===0&&abierto==null&&recambio==null?'Continúa el llenado hasta alcanzar 500 mL.':'Lote en marcha.'
     }else pausa()
   }
   if(a==='flujo'&&(current.mode!==0||manualTap)){
     if(current.mode===0&&abierto!=null){if(now()-abierto>=130)cerrar()}
     else abrir()
   }
 })
 return {pagina,montar,resumen,stop,detalle,pausa,dibujo}
})()

;
// Lecciones 1.5 y 1.6. La selección resalta el elemento y sincroniza la foto.
const tableroBOJ=(()=>{
 const ink='#0a304a',navy='#113958',blue='#0077bd',teal='#00775e',silver='url(#tabMetal)',white='#fff'
 const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
 const rect=(x,y,w,h,c,b=2,l='none',t=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${b}" fill="${c}" stroke="${l}" stroke-width="${t}"/>`
 const circ=(x,y,r,c,l='none',t=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${l}" stroke-width="${t}"/>`
 const path=(d,c,w,f='none')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${f}" stroke-linecap="round" stroke-linejoin="round"/>`
 const group=(x,y,b,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})">${b}</g>`
 const text=(x,y,v,k=18,c=ink,a='middle')=>`<text x="${x}" y="${y}" font-size="${k}" fill="${c}" text-anchor="${a}" font-weight="650">${v}</text>`
 const bolt=(x,y)=>circ(x,y,5,silver,'#526778',1.2)+path(`M${x-2} ${y+2}l4 -4`,navy,1.4)
 const metal=(w=82,h=77,c=silver)=>rect(2-w/2,4-h/2,w,h,'#15345050',5)+rect(-w/2,-h/2,w,h,c,4,'#526778',1.5)
 const tornillos=(n,step=21)=>rep(n,i=>bolt((i-(n-1)/2)*step,-29)+bolt((i-(n-1)/2)*step,29))
 const defs='<defs><linearGradient id="tabMetal" x1=".15" x2=".75" y2="1"><stop stop-color="#fff"/><stop offset=".45" stop-color="#c4d3e1"/><stop offset=".6" stop-color="#edf4fa"/><stop offset="1" stop-color="#95afc3"/></linearGradient><linearGradient id="tabCielo" x2="0" y2="1"><stop stop-color="#f9fcff"/><stop offset="1" stop-color="#d2eefb"/></linearGradient></defs>'
 const svg=(name,h,body)=>`<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 560 ${h}" role="img" aria-label="${name}" font-family="Geist,Segoe UI,sans-serif">${defs}${rect(1,1,558,h-2,'url(#tabCielo)',15,'#c4d9e8')}${body}</svg>`
 const dispositivos=[
   ['Interruptor','Interruptor de maniobra','Permite abrir o cerrar el circuito previsto. Su posición por sí sola no acredita que el tablero sea seguro para intervenir.'],
   ['Protección','Protección termomagnética','Interrumpe el circuito ante determinadas sobrecargas o cortocircuitos. Se selecciona según las características del circuito.'],
   ['Fuente','Fuente de alimentación','Entrega los 24 V de corriente continua que utilizan los sensores y el control de esta línea.'],
   ['Contactor','Contactor','Al recibir la orden en su bobina, cierra los contactos que alimentan el motor de la bomba.'],
   ['Relé','Relé','Una pequeña bobina cambia el estado de contactos. En esta planta permite que una orden active un aviso luminoso.'],
   ['Variador','Variador de frecuencia','Modifica la alimentación del motor para ajustar la velocidad de la cinta transportadora.'],
   ['Borneras','Borneras','Ordenan e identifican las conexiones entre el interior del tablero y las máquinas de la planta.'],
   ['PLC','Controlador programable','Lee señales de los sensores y ejecuta el programa que decide cuándo mover la cinta o solicitar el llenado.']
 ]
 function dispositivo(i){
   switch(i){
    case 0:return metal()+tornillos(3)+rect(-31,-22,62,44,'#ffc84c',4)+circ(0,0,21,navy)+circ(0,0,18,'#df542f')+path('M-13 12L12 -12','#7c2d1d',11)+path('M-13 10L12 -14','#ff7953',8)
    case 1:return metal(66)+tornillos(2,31)+rect(-30,-18,60,39,'#f3f5f8')+rep(2,i=>rect(-23+i*30,-15,16,32,navy))+rect(-26,-10,52,13,'#0367ae')+path('M-23 -6H22','#91cdf1',2)
    case 2:return metal(85)+rect(-40,-30,80,43,navy)+text(0,-4,'24 V',20,'#80f4ff')+circ(28,5,3,'#25db9d')+rep(9,i=>rect(-35+8*i,18,4,14,navy))
    case 3:return metal(81)+tornillos(3)+rect(-38,-20,76,39,navy)+rect(-32,-14,64,10,'#1295ae')+rect(-14,-1,28,16,'#688599')+rect(-8,2,16,8,'#0c2638')
    case 4:return metal(57,80,navy)+tornillos(2)+rect(-24,-21,48,42,'#cbeafe',3,'#b5e1ee')+rect(-15,-15,22,32,ink)+rep(8,k=>rect(-18,-13+k*3.5,28,2.5,'#c9772c'))+rect(12,-14,5,30,'#617e8c')+path('M-21 -19L0 18','#ffffff55',6)
    case 5:return metal(80,84,navy)+rect(-33,-35,66,30,'#a4dacc')+text(0,-13,'45,0',20)+circ(-22,6,5,'#48dbad')+circ(-7,6,5,'#e86442')+circ(21,7,11,silver)+path('M21 7L25 2',ink,2)+rep(7,k=>rect(-32+k*10,21,5,13,'#031c31'))
    case 6:return rep(5,k=>group(19*k-38,0,metal(18,74,k===4?'#7dd4ef':silver)+bolt(0,-22)+bolt(0,22)+rect(-5,-8,10,16,ink,1)))
    case 7:return metal(112,78,'#34576a')+rect(-50,-33,66,18,'#0a3041')+rep(9,k=>circ(-45+k*7,-24,2.1,[0,1,4].includes(k)?'#88ec84':'#647b82'))+rect(-49,-10,64,28,'#122f47')+text(-18,10,'CPU',18,white)+rect(21,-34,27,67,'#254152')+rep(6,i=>rect(26,-25+i*9,17,4,'#0c2330'))+rep(9,i=>rect(-48+i*7,25,5,7,'#172e3d'))
   }
 }
 function gabinete(s){
   return svg('Tablero de la línea. '+dispositivos[s.elegido][1],364,
    text(25,31,'Tablero de la línea',21,ink,'start')+text(535,31,'Vista frontal',18,blue,'end')
    +rect(11,48,538,301,'#cedee9',9,'#7395ab',2)
    +[58,197,329].map(y=>rect(21,y,518,12,'#93adc0')+rep(39,i=>rect(27+i*13,y+1,6,10,'#708ca3'))).join('')
    +[119,256].map(y=>rect(24,y-18,512,36,silver,1,'#819aaa')+rep(17,i=>rect(33+30*i,y-5,17,10,'#658399',4))).join('')
    +dispositivos.map(([nombre],i)=>{
      const sel=i===s.elegido
      return `<g data-mando="${i}">`+group(88+128*(i%4),119+137*Math.floor(i/4),
       rect(-62,-48,124,117,'transparent',6)+
       (sel?rect(-61,-46,122,113,'#d7f3ff',8,blue,3):'')
       +dispositivo(i)+rect(-59,42,118,24,sel?blue:white,4)
       +text(0,60,nombre,18,sel?white:ink))+'</g>'
    }).join(''))
 }
 const perfiles=[
   ['Operación','Operador de planta','Vigila la producción, interpreta alarmas y comunica las desviaciones del turno. Conoce la pantalla de operación y los límites del proceso.','Llenadora',195,222],
   ['Electricidad','Electricista industrial','Interpreta los planos del tablero y comprueba circuitos dentro de sus atribuciones. Conoce protecciones y procedimientos de seguridad eléctrica.','Tablero',320,323],
   ['Instrumentación','Instrumentista','Trabaja con los equipos que miden nivel, caudal o presión. Para evaluar una lectura conoce las unidades, el rango y la calibración del instrumento.','Depósito de agua',280,175],
   ['Mantenimiento','Técnico de mantenimiento','Investiga vibraciones y desgaste de la bomba para prevenir fallas. Conoce mecanismos, lubricación e historial de intervenciones.','Bomba',396,212],
   ['Programación','Programador de PLC','Convierte una secuencia en instrucciones y prueba cómo responde el controlador. Conoce las señales y los estados de la máquina.','Tapadora',323,237],
   ['Robótica','Especialista en robótica','Estudia cómo un robot podría apilar las cajas del final de la línea. Evalúa el alcance, el peso y la trayectoria dentro de una celda protegida.','Zona de palés',689,357],
   ['Ingeniería','Ingeniería de automatización','Define cómo se conectan y coordinan los equipos de la línea. Conoce el proceso, las comunicaciones y los requisitos de control.','Línea de envasado',469,293],
   ['Puesta en marcha','Puesta en marcha','Coordina las pruebas previas a la entrega. Conoce los criterios de aceptación y documenta si la máquina responde según lo previsto.','Empaque',564,222]
 ]
 function persona(i){
   const casco=['#ffb332','#f5f8fc','#67c6f1','#f59442','#f5f8fc','#ffbd42','#f6faff','#94e6c4'][i]
   const traje=['#0077bd','#0d7794','#195177','#0077bd','#267482','#01679a','#236aa3','#066577'][i]
   const piel=['#ebb789','#ae7550','#cf9063','#a9663e','#d79b70','#df9f6e','#ad714b','#e6b896'][i]
   return circ(0,0,43,'#bde5fa')+path('M-32 25Q-27 11 0 9Q28 11 32 25Q4 54 -32 25',navy,1,traje)
    +path('M-18 14L-13 33M18 14L13 33','#8cffe6',6)+rect(-7,4,14,15,'#b87b5d',4)+rect(-17,-24,34,37,piel,13)
    +rect(-20,-23,6,21,'#132d43')+rect(14,-23,6,21,'#132d43')+rect(-20,-13,40,11,'#25425b',5)
    +rect(-15,-11,12,7,'#92d2eb')+rect(3,-11,12,7,'#92d2eb')+path('M-4 5Q0 8 4 5','#844e3f',1.6)
    +path('M-21 -19Q-21 -37 0 -37Q21 -37 21 -19Z','#4a7081',1,casco)+rect(-25,-22,50,5,casco)+rect(-4,-39,8,16,'#fff7')
 }
 function equipo(s){
   const [,rol,,lugar,x,y]=perfiles[s.elegido]
   return svg(rol+' · '+lugar,354,
    text(20,32,rol,21,ink,'start')+text(539,32,'Perfil '+String(s.elegido+1).padStart(2,'0'),18,blue,'end')
    +group(15,46,planta()+circ(x,y,39,'#00c5ff3f',white,2)+circ(x,y,27,'#0072b5',white,4)+text(x,y+10,s.elegido+1,30,'white'),.54)
    +group(485,120,persona(s.elegido))+path('M26 305H534','#9aafc3',1)+text(28,337,'Zona del ejemplo',18,navy,'start')+text(532,337,lugar,20,blue,'end'))
 }
 function recorrido(datos,draw,preguntas,goal){
   return {
    goal,init:{elegido:0,visitados:[0],paso:0,error:false},
    draw,
    controls:s=>datos.map(([nombre],i)=>[String(i),(s.visitados.includes(i)?'✓ ':'')+nombre,s.elegido===i]),
    act:(s,id)=>{
      const i=Number(id)
      s.elegido=i
      if(s.visitados.length<datos.length){
        if(!s.visitados.includes(i))s.visitados.push(i)
      }else if(s.paso<preguntas.length){
        s.error=i!==preguntas[s.paso][0]
        if(!s.error)s.paso++
      }
    },
    read:s=>{
      const [,nombre,descr]=datos[s.elegido]
      const visto=s.visitados.length,total=datos.length
      const objetivo=visto<total?visto+' de '+total+' explorados.':s.paso===preguntas.length?'Dos casos resueltos.':(s.error?'Prueba otra opción. ':'')+preguntas[s.paso][1]
      return '<b>'+nombre+'.</b> '+descr+'<br><b>'+objetivo+'</b>'
    },
    done:s=>s.paso===preguntas.length,solution:[1,2,3,4,5,6,7,...preguntas.map(q=>q[0])].map(String)
   }
 }
 return [
 {
   title:'Conociendo el tablero eléctrico',
   intro:'El motor de la cinta está a la vista. ¿Dónde se encuentran los equipos que le dan energía y deciden cuándo moverse?',
   learn:[
     ['Un gabinete con funciones distintas','El tablero eléctrico reúne aparatos que distribuyen energía, protegen circuitos y coordinan máquinas. En esta vista puedes reconocerlos por su forma.','La ilustración omite el cableado. Explora la maqueta y las fotos sin abrir ni manipular un tablero real.',{elegido:0}],
     ['El camino de la potencia','El circuito de potencia lleva la energía que necesita la máquina. En esta planta, un contactor conecta el motor de la bomba y un variador regula la velocidad del motor de la cinta.','Son dos motores diferentes. Cada uno tiene sus propias necesidades de movimiento y protección.',{elegido:5}],
     ['El camino del control','El circuito de control transmite las órdenes. Una fuente proporciona energía al controlador programable, también llamado PLC. Este recibe la señal de presencia de una botella y ejecuta la secuencia.','El PLC solicita acciones a través de sus salidas. Otros equipos se ocupan de entregar la potencia que requieren los motores.',{elegido:7}],
     ['Del tablero a la fábrica','Las borneras organizan las conexiones de los cables que van a los sensores y actuadores de la planta.','En la práctica, selecciona un elemento y abre su foto. Los ejemplos reales pueden tener formas distintas a las de la maqueta.',{elegido:6}]
   ],
   photos:['p0','p1','p2','p3','p4','p5','p6','p7'],fotoIndice:s=>s.elegido||0,photoLabel:'Ver foto del equipo',
   tip:'Los componentes se reconocen por su función y por su identificación en el plano. Una luz apagada no demuestra que sea seguro intervenir.',
   lab:recorrido(dispositivos,gabinete,[[2,'¿Qué equipo proporciona los 24 V del control?'],[5,'¿Qué equipo regula la velocidad de la cinta?']],'Toca los ocho equipos del tablero o elige sus nombres. Después resuelve dos consultas sobre sus funciones.'),
   quiz:[
    ['¿Qué función tiene el circuito de potencia de la bomba?',['Contar las botellas','Llevar la energía que mueve su motor','Mostrar avisos de la pantalla'],1,'La potencia permite realizar el trabajo mecánico. El mando establece cuándo solicitarlo.','Piensa en qué necesita el motor para girar.'],
    ['¿Qué componente evalúa las señales siguiendo el programa de esta línea?',['La bornera','La puerta del gabinete','El PLC'],2,'El PLC recibe información, ejecuta el programa y actualiza sus salidas.','El programa se ejecuta en un controlador.']
   ],
   source:['OSHA · Mandos y aislamiento de energía','https://www.osha.gov/etools/lockout-tagout/hot-topics/energy-control-program/energy-control-circuitry-prohibition']
 },
 {
   title:'Las personas detrás de la automatización',
   intro:'Si aparece una alarma de nivel y la línea se detiene, ¿qué puede aportar cada integrante del equipo?',
   learn:[
    ['Observar y comunicar','El operador conoce el ritmo de la línea. Si el llenado se interrumpe, registra qué estaba haciendo la máquina, qué aviso apareció y a qué hora.','Esa información permite comparar lo que sucedió con el comportamiento esperado.',{elegido:0}],
    ['Entender la evidencia','Un instrumentista conoce cómo se mide el nivel. Un electricista interpreta las conexiones y un técnico de mantenimiento estudia cómo funciona la bomba.','Una lectura baja puede corresponder a un depósito casi vacío o a un problema de medición. El equipo debe distinguir esas posibilidades.',{elegido:2}],
    ['Diseñar y programar','Ingeniería define cómo debe comportarse la línea. El programador convierte esa descripción en instrucciones para el PLC. Un especialista en robótica puede estudiar una futura estación para apilar cajas.','La maqueta muestra la zona de palés donde podría incorporarse el robot.',{elegido:5}],
    ['Probar antes de entregar','El equipo de puesta en marcha coordina pruebas y compara los resultados con lo acordado. Por ejemplo, verifica que la secuencia de prueba impida llenar cuando falta la botella.','Los nombres de los puestos y la distribución de tareas varían entre empresas.',{elegido:7}]
   ],
   tip:'Al comunicar un problema, separa lo que observaste de lo que sospechas. Una buena descripción ayuda a que distintas especialidades trabajen juntas.',
   lab:recorrido(perfiles,equipo,[[2,'¿A quién consultarías por la calibración del medidor de nivel?'],[4,'¿Quién traduce la secuencia en instrucciones del PLC?']],'Recorre los ocho perfiles. Luego identifica quién puede ayudar en cada una de las dos consultas.'),
   quiz:[
    ['¿Qué mensaje aporta más información al equipo?',['A las 10 h apareció nivel bajo y la secuencia se detuvo','Algo falla','El sensor está roto, aunque no se comprobó'],0,'La hora, el aviso y el estado de la línea son observaciones útiles.','Elige la descripción que no adivina la causa.'],
    ['¿Qué tarea representa mejor la puesta en marcha?',['Comprar envases','Probar y documentar que la máquina cumple lo acordado','Decidir el diseño de la etiqueta'],1,'El equipo compara la respuesta observada con los criterios de aceptación.','Piensa en lo que debe comprobarse antes de entregar la línea.']
   ]
 }
 ]
})()

;
;(()=>{
const activas=['Arrancar la cinta','Detectar la botella','Detener la cinta','Abrir la válvula','Alcanzar 500 mL','Cerrar la válvula','Trasladar la botella']
const pistas=['La botella todavía está lejos. Primero hay que llevarla hacia la boquilla.','Sin una señal de posición, la cinta podría detenerse demasiado pronto o demasiado tarde.','La botella está debajo de la boquilla, pero sigue en movimiento. El agua podría caer fuera.','El envase está en posición. Con la válvula cerrada el nivel no subirá.','Si cierras ahora, faltará agua. Espera la señal de cantidad alcanzada.','Si la cinta avanza con la válvula abierta, se derrama el agua.','El llenado terminó. Hay que liberar el espacio para el siguiente envase.']
const inicio=[3,5,2,0,6,4,1]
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
const baseLinea=`<defs>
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
const duracion=4200,progreso=new WeakMap()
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
function cuadro(s,ms){
 const {i,x,ml,abierta,detecta,mueve,previa}=estado(s,ms)
 const n=s.n||0,control=['Espera','Transporta','Pide parar','Verifica','Dosifica','Pide cerrar','Fin de dosis',mueve?'Traslado':'Fin de ciclo'][i]
 const fase=['Listo para recibir','Entrada de la botella','Envase detectado','Posición confirmada','Llenado','Cantidad alcanzada','Válvula cerrada',mueve?'Salida del envase':'Ciclo completo'][i]
 const r=s.enCurso?'Ciclo '+(n+1)+' de 3':s.m===4?n+' de 3 ciclos':i===0?'En espera':i===7?'500 mL':'Estación 01'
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
function linea(s){
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 367" width="100%" font-family="Geist,Arial,sans-serif" role="img" aria-label="Estación de llenado con sensor de presencia, controlador, válvula y cinta">${baseLinea}<g data-llenado-boj="${s.enCurso?'ciclo':'paso'}">${cuadro(s,progreso.get(s)||0)}</g></svg>`
}
function terminar(s){
 s.enCurso=false
 s.n++
 s.fase=7
 s.msg=s.n+' de 3 ciclos verificados · '+(s.n*500)+' mL envasados.'
 progreso.delete(s)
}
function reproducir(s,actualiza){
 if(!s.enCurso)return
 const nodo=document.querySelector('#visual [data-llenado-boj="ciclo"]')
 if(!nodo)return
 let tiempo=progreso.get(s)||0,antes=performance.now(),ultimo=-100
 function animar(ahora){
   if(!nodo.isConnected||!s.enCurso)return
   const espera=document.hidden||document.body.classList.contains('paused')
   if(!espera)tiempo+=Math.min(Math.max(0,ahora-antes),85)
   antes=ahora
   if(tiempo>=duracion||matchMedia('(prefers-reduced-motion: reduce)').matches){
     terminar(s)
     const ampliada=document.querySelector('dialog [data-llenado-boj="ciclo"]')
     if(ampliada)ampliada.innerHTML=cuadro(s,0)
     actualiza()
     return
   }
   if(!espera&&tiempo-ultimo>=32){
     progreso.set(s,tiempo)
     const frame=cuadro(s,tiempo)
     document.querySelectorAll('[data-llenado-boj="ciclo"]').forEach(el=>el.innerHTML=frame)
     ultimo=tiempo
   }
   requestAnimationFrame(animar)
 }
 requestAnimationFrame(animar)
}
const secuencia={
 goal:'Construye un ciclo de siete pasos. Elige la próxima acción y comprueba qué ocurre en la estación.',
 init:{fase:0,fallo:''},draw:linea,
 controls:s=>inicio.filter(k=>k>=s.fase).map(k=>['s'+k,activas[k]]),
 act(s,id){if(id==='s'+s.fase){s.fase++;s.fallo=''}else s.fallo=pistas[s.fase]},
 read:s=>s.fallo||((s.fase?activas[s.fase-1]+' · ':'')+(s.fase===7?'Ciclo completo':s.fase+' de 7 pasos')),
 done:s=>s.fase===7,solution:activas.map((_,i)=>'s'+i)
}
const seguridad=[
 ['Electricidad','Un tablero puede conservar tensión aunque la cinta esté detenida. No lo abras.'],
 ['Movimiento','Los rodillos y la banda forman puntos de atrapamiento. Mantén los resguardos en su lugar.'],
 ['Aire a presión','El aire retenido puede mover el cilindro aunque el compresor se haya detenido.'],
 ['Carga elevada','Una carga puede caer por gravedad. Aléjate de la zona de caída.'],
 ['Presión hidráulica','Un acumulador puede almacenar energía en un circuito de aceite a presión. No busques fugas con la mano.']
]
const riesgos=[[86,148],[221,229],[288,116],[444,141],[493,244]]
function prevenir(s){
 const borde='#42657e',gris='#94afc1'
 const tuerca=(x,y)=>punto(x,y,4,gris,mar)+trazo('M'+(x-1)+' '+(y+1)+'l2 -2',mar,1.3)
 const panel=rect(13,64,114,217,borde,6)+rect(17,67,106,204,'#d1e4ee',5,gris)
   +rect(29,79,81,32,mar,5)+punto(42,95,7,'#49d9a3')+punto(62,95,7,'#cbdfeb')+rect(77,91,22,8,gris,2)
   +rect(100,176,10,49,mar,4)+rect(103,178,4,34,gris,2)
   +'<path d="M54 160l-26 46h52Z" fill="#ffcf50" stroke="#143c59" stroke-width="2"/>'
   +trazo('M58 172l-12 14h14l-9 13',mar,3)
   +rep(5,i=>trazo('M33 '+(223+7*i)+'h49',borde,3))
   +rep(2,i=>rect(14,107+100*i,8,24,inox,2,borde))
 const prensa=trazo('M150 275V62H346V275',mar,12)+trazo('M150 275V62H346V275',gris,7)
   +rect(136,271,28,10,borde,2)+rect(332,271,28,10,borde,2)
   +rect(163,78,43,88,inox,16,borde)+rect(162,96,45,7,borde,1)+rect(162,144,45,7,borde,1)
   +trazo('M184 82V40H252V84',mar,9)+trazo('M184 82V40H252V84','#009d93',6)
   +rect(243,72,18,12,inox,3,borde)+rect(243,131,18,51,inox,3,borde)
   +rect(227,81,50,63,'url(#segAire)',6,mar)+rect(224,78,56,11,tubo,3,mar)+rect(224,136,56,11,tubo,3,mar)
   +rect(216,180,72,14,borde,4,mar)+trazo('M221 186H283','#d6ecf7',2)
   +rep(2,i=>rep(2,j=>tuerca(236+i*32,84+j*57)))
   +rect(135,207,228,46,mar,18)+rect(140,211,218,38,'#547791',16)
   +rep(8,i=>punto(154+27*i,230,11,'url(#l1Inox)')+punto(154+27*i,230,4,mar))
   +rect(155,155,185,106,'#c9eafa21',4,'#729db4')+trazo('M166 194l22 -31m-22 53 34 -48','#fff9',4)
 const gancho=rect(367,28,176,16,borde,2)+rect(410,34,73,27,'url(#segFranjas)',3,mar)+rep(2,i=>punto(420+i*53,37,7,inox,mar))
   +trazo('M447 61V85L400 115M447 85L497 115',borde,5)+punto(447,84,6,inox,mar)
   +rect(383,113,132,63,'#c98d4e',4,'#a6682c')+rect(383,113,132,24,'#e3ab6a',4)
   +rep(2,i=>rect(396+i*96,113,8,63,'#ffdda7',2))
 const presion=rect(374,265,161,14,borde,3)+trazo('M416 249H481V218',mar,11)+trazo('M416 249H481V218',azul,7)
   +rect(399,226,17,41,borde,3)+punto(408,226,27,carcasa,mar)+punto(408,226,20,'#fff',mar)
   +trazo('M393 225l3 -4m12 -6v-4m11 9 3 -3',borde,2)+trazo('M407 226l6 -9','#b74912',3)+punto(407,226,4,mar)
   +rect(454,253,54,15,mar,4)+rect(453,185,56,72,carcasa,23,mar)+rect(451,216,60,9,tubo,2,mar)
   +trazo('M463 207q3 -12 16 -13','#a6e3ff',3)
 return `<svg viewBox="0 0 560 340" width="100%" xmlns="http://www.w3.org/2000/svg" font-family="Geist,Arial,sans-serif">
 <defs>${grad('Inox',['#63879c','#e5f5ff','#adc7d5','#7296a6'])+grad('Tubo',['#8ba7b7','#e6f5fd','#7496aa'],true)+grad('Azul',['#20b2ea','#035e96','#084366'],true)}
 <linearGradient id="segAire"><stop stop-color="#065772"/><stop offset=".3" stop-color="#2ccbbd"/><stop offset="1" stop-color="#007f8c"/></linearGradient>
 <pattern id="segFranjas" width="27" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><rect width="27" height="40" fill="#ffc142"/><rect width="13" height="40" fill="#142e41"/></pattern>
 <pattern id="segFondo" width="18" height="18" patternUnits="userSpaceOnUse">${punto(9,9,1,'#b7d8ed')}</pattern></defs>
 ${rect(0,0,560,340,'#eef7fc',16)+rect(0,0,560,340,'url(#segFondo)',16)+trazo('M12 284H548',gris,7)}
 ${panel+prensa+gancho+presion}
 ${rect(14,291,532,12,'url(#segFranjas)',2)}
 ${riesgos.map(([x,y],i)=>`<g data-mando="p${i}">${punto(x,y,39,'transparent')}`+punto(x,y,21,'white')+punto(x,y,18,s.sel===i?'#a4470d':s.vistos?.includes(i)?'#007c65':mar)+t(x,y+7,i+1,19,'white')+'</g>').join('')}
 ${t(280,328,'Zona de observación · Simulación',18)}</svg>`
}
const riesgo={
 title:'Seguridad industrial',intro:'Si una máquina ha dejado de moverse, ¿significa que es seguro acercarse a sus mecanismos?',
 learn:[
 ['Detenida, ¿sin <em>energía?</em>','El botón de paro puede detener el ciclo mientras el tablero sigue con tensión. También pueden quedar aire comprimido, aceite a presión o una carga suspendida.','Aquí solo observas una simulación. En planta, mantente fuera de las zonas de riesgo y respeta las instrucciones del sitio.',{sel:0}],
 ['Dos paradas <em>distintas</em>','El paro de proceso detiene la operación normal. La parada de emergencia busca reducir un peligro ante una situación de emergencia.','Ninguna demuestra por sí sola que todas las energías estén aisladas. No retires ni anules un resguardo.',{sel:1}],
 ['¿Quién puede <em>intervenir?</em>','El aislamiento y el bloqueo evitan la reconexión de las fuentes de energía. Personal autorizado debe controlar también la energía almacenada y verificar el estado seguro según el procedimiento de la planta.','Si ves una anomalía, aléjate, avisa y sigue el protocolo del lugar. Este curso no autoriza intervenciones.',{sel:3}]
 ],tip:'Antes de pensar en una reparación, identifica qué podría moverse, caer o seguir bajo presión. Ningún ejercicio requiere tocar equipos reales.',
 source:['OSHA · Control de energías peligrosas','https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.147'],
 lab:{goal:'Identifica cinco riesgos. Toca un número del dibujo o elige una zona. Después, identifica la fuente de peligro.',
 init:{sel:0,vistos:[],msg:''},draw:prevenir,controls:s=>[...seguridad.map((a,i)=>['p'+i,'Zona '+(i+1)+(s.vistos.includes(i)?' ✓':''),s.sel===i]),...[2,4,1,3,0].map(i=>['a'+i,seguridad[i][0]])],
 act(s,a){const n=+a[1];if(a[0]==='p'){s.sel=n;s.msg=''}else if(n===s.sel){if(!s.vistos.includes(n))s.vistos.push(n);s.msg=seguridad[n][1]}else s.msg='Mira la zona marcada en naranja. ¿Qué equipo se ve allí?'},
 read:s=>s.vistos.length+' / 5 · '+(s.msg||'Identifica el peligro de la zona '+(s.sel+1)+'.'),done:s=>s.vistos.length===5,solution:['a0','p1','a1','p2','a2','p3','a3','p4','a4']},
 quiz:[['La cinta está detenida y hay una botella trabada. ¿Qué haces como visitante?',['Introduzco la mano','Me mantengo fuera y aviso al responsable','Abro el tablero'],1,'La ausencia de movimiento no demuestra aislamiento.','Recuerda tus límites de autorización.'],['¿Qué puede quedar después de detener el compresor?',['Presión en el depósito','Solo energía eléctrica','Ninguna fuente de energía'],0,'El aire comprimido almacena energía.','Piensa en el depósito que viste en Servicios.']]
}
const reto={
 title:'Mi primera máquina automática',intro:'Tu estación aún no sabe qué hacer. ¿Qué señales y condiciones le hacen falta?',
 learn:[['Una botella, <em>una dosis</em>','Tu objetivo es llenar tres envases de 500 mL. Identifica qué elemento informa, cuál decide y cuáles actúan.','El sensor debe confirmar la posición de llenado. También necesitamos saber cuándo termina la dosis.',{fase:2}],['Una orden con <em>condiciones</em>','Con la estación habilitada, el llenado solo comienza si el envase está en posición, la cinta está detenida y falta completar la dosis.','Si se pierde la presencia, la orden de abrir se retira. El simulador supone señales y equipos en buen estado.',{fase:4}],['La prueba de <em>repetición</em>','Una vez alcanzada la cantidad, la válvula se cierra. Solo después se libera la botella. La siguiente debe comenzar con una cuenta nueva.','En la misión avanzarás por las decisiones de diseño y validarás tres ciclos de la estación virtual.',{fase:6}]],
 tip:'Identificaste las señales, definiste condiciones y ordenaste el ciclo. Más adelante llevarás esas decisiones al programa de un PLC.',
 lab:{goal:'Resuelve cinco misiones. Identifica los equipos, ubica el sensor, define la condición, ordena la secuencia y comprueba tres ciclos.',
 init:{m:0,fase:0,n:0,msg:'',enCurso:false},draw:linea,montar:reproducir,controls(s){
  return s.m===0?[['a','Sensor → controlador → válvula y motor'],['b','Motor → válvula → sensor']]:s.m===1?[['b','En la entrada de la fábrica'],['a','Frente al envase bajo la boquilla']]:s.m===2?[['b','Solo si hay botella'],['c','Si la cinta se mueve'],['a','En posición, cinta parada y dosis pendiente']]:s.m===3?secuencia.controls(s):s.n<3?[['ciclo',s.enCurso?'Ciclo '+(s.n+1)+' en curso':'Comprobar ciclo '+(s.n+1),false,!!s.enCurso]]:[]
 },act(s,id){
   if(s.m<3){if(id!=='a'){s.msg=['Piensa qué equipo recibe información antes de mandar una acción.','Un envase que acaba de entrar todavía puede estar lejos del punto de llenado.','Evita dosificar en movimiento o repetir una dosis ya completa.'][s.m];return}
     s.m++;s.msg='';s.fase=[0,1,2,0][s.m];return}
   if(s.m===3){secuencia.act(s,id);s.msg=s.fallo;if(s.fase===7){s.m=4;s.fase=0}return}
   if(id==='ciclo'&&s.n<3&&!s.enCurso){
     if(typeof document==='undefined'||typeof matchMedia!=='function'||matchMedia('(prefers-reduced-motion: reduce)').matches||!document.querySelector('#visual [data-n="lab:ciclo"]')){
       terminar(s)
     }else{
       s.enCurso=true
       s.msg='Observa la llegada, el llenado y la salida del envase. Usa el control de pausa para detener o reanudar el ciclo.'
     }
   }
 },read:s=>'Misión '+(s.m+1)+' de 5 · '+(s.msg||['Elige el recorrido de la señal.','¿Dónde detectarías la botella?','Con el sistema habilitado, ¿cuándo abres?','Elige la acción '+(s.fase+1)+' de 7.','Prueba tres ciclos.'][s.m]),done:s=>s.n===3,solution:['a','a','a',...secuencia.solution,'ciclo','ciclo','ciclo']},
 quiz:[['El sensor pierde la señal durante la dosis. ¿Qué debe pasar en esta simulación?',['La orden de llenado se retira','Se abre más la válvula','Se duplica la dosis'],0,'La presencia es necesaria mientras se llena.','Ahora falta una de las condiciones de apertura.'],['La dosis está completa y el envase sigue en posición. ¿Qué evita otro llenado?',['La botella es transparente','La señal de dosis cumplida inhibe la apertura','El operario abre la válvula'],1,'La señal de fin debe conservarse hasta detectar la salida del envase.','Piensa qué condición deja de cumplirse al llegar a 500 mL.']]
}
BOJ.add(1,'Descubriendo la automatización industrial',[
 {title:'Bienvenido al mundo industrial'},
 {special:true,title:'¿Qué significa automatizar?',learn:[[],[],[],[]],
 tip:'Una buena automatización asigna a la máquina una tarea repetible y deja al operador supervisar el resultado y responder ante anomalías.',
 quiz:[['¿En qué modo iniciaste cada botella pero la máquina decidió el corte?',['Manual','Semiautomático','Automático por lote'],1,'Repartiste el trabajo con el controlador.','Piensa en la segunda prueba.'],['Las tres dosis son de 460 mL. El rango es de 480 a 520 mL. ¿Qué observas?',['Gran repetibilidad, dosis fuera del rango','Producto correcto','Se derramó agua'],0,'Son iguales entre sí, pero les falta agua.','Compara cada resultado con el límite inferior.'],['¿Qué cambia al automatizar el ciclo?',['Ya no hace falta supervisión','Se pueden retirar las protecciones','La máquina repite la secuencia bajo condiciones definidas'],2,'El operador sigue a cargo de supervisar y avisar ante una anomalía.','Recuerda tu función mientras el lote avanzaba solo.']]},
 {title:'¿Qué hay detrás de una máquina automática?',intro:'Una botella está en posición. ¿Cómo llega ese dato hasta la válvula?',
 learn:[['El sensor <em>detecta</em>','Un sensor convierte algo del mundo físico en una señal. Aquí informa si hay un envase en la posición de llenado.','La señal llega al controlador por una entrada. El sensor de este ejemplo está elegido para detectar este envase.',{fase:2}],['El controlador <em>decide</em>','El controlador lee las entradas y aplica una regla. Si detecta la botella, ordena detener la cinta. Para llenar también necesita confirmar que la botella está quieta y la dosis pendiente.','Procesar significa usar la información para decidir qué orden dar.',{fase:3}],['El actuador <em>actúa</em>','Una salida transmite la orden hacia el dispositivo que acciona la válvula. El actuador transforma esa orden en un movimiento físico.','La orden de abrir no prueba por sí sola que haya circulado agua. Podemos medir la cantidad para comprobarlo.',{fase:4}]],
 tip:'Distingue lo que el controlador sabe, lo que ordena y lo que sucede en la máquina.',
 lab:{init:{fase:0},goal:'Coloca una botella en la estación. Avanza paso a paso por el recorrido de la señal hasta comprobar el cierre.',draw:linea,
 controls:s=>s.fase===6?[]:[['av',['Colocar botella','','Detener la cinta','Abrir con permiso','Medir la dosis','Cerrar válvula'][s.fase]]],
 act:s=>{s.fase=s.fase===0?2:Math.min(6,s.fase+1)},read:s=>['Sin envase en posición.','','La entrada de presencia está activa.','El controlador evalúa las condiciones.','Salida activa. El agua comienza a caer.','Dosis alcanzada. El control debe cerrar.','Salida desactivada. La válvula se cerró.'][s.fase],done:s=>s.fase===6,solution:Array(5).fill('av')},
 quiz:[['¿Qué es una entrada para el controlador?',['Una señal de presencia','La botella','La orden a la válvula'],0,'La entrada lleva información hacia el controlador.','Busca el dato que llega desde el sensor.'],['¿Qué convierte una orden en movimiento?',['La pantalla','El actuador','El texto de la receta'],1,'El actuador mueve el mecanismo.','Piensa en lo que cambia de posición.']]},
 {title:'Aprender a pensar en secuencias',intro:'¿Por qué importa tanto el orden si tenemos todas las piezas?',
 learn:[['Un ciclo, <em>varios pasos</em>','Una secuencia es una serie de acciones ordenadas. Aquí cada ciclo comienza con el traslado de una botella y termina cuando sale de la estación.','Un estado describe en qué situación estamos. Por ejemplo, esperando un envase.',{fase:1}],['¿Cuándo <em>avanzar?</em>','Una condición permite pasar al siguiente paso. Cuando el sensor confirma la presencia, se puede ordenar el paro de la cinta.','Detectar una botella y detener la cinta son dos hechos diferentes.',{fase:2}],['Primero <em>cerrar</em>','La medición llega a 500 mL. El siguiente paso es cerrar la válvula antes de mover la botella.','En lenguaje cotidiano ya estás programando. Si la dosis está completa, deja de llenar.',{fase:5}]],
 tip:'En una secuencia conviene describir el estado actual, la acción y la condición para avanzar.',
 lab:secuencia,quiz:[['¿Cuál es una condición?',['Abrir la válvula','Hay una botella en posición','Mover la cinta'],1,'Es un dato que se puede comprobar.','Busca la frase que admite sí o no.'],['¿Qué acción precede al traslado de una botella llena?',['Cerrar la válvula','Abrir la válvula','Borrar la dosis antes de cerrar'],0,'El flujo debe cesar antes de avanzar.','Piensa qué ocurriría con el agua al mover la botella.']]},
 ...tableroBOJ,riesgo,reto
])
})()

;
// La muestra y la edición completa mantienen espacios de guardado distintos.
// La transferencia solo lee las ocho lecciones del primer módulo.
const continuidadBOJ=(()=>{
 const muestra=typeof DESTINO_NIVEL_0!=='undefined'
 const claveMuestra='boj-n0-muestra-v1',claveIntro='boj-n0-muestra-intro-v1'
 const formato='BOJ-N0-M1',limite=32768
 let curso,ir,guardar,lecciones
 const entero=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max
 const objeto=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)
 function exigir(ok){if(!ok)throw Error('Avance incompatible')}
 function num(x,max){exigir(entero(x,max));return x}
 function indices(a,max){
   exigir(Array.isArray(a)&&a.length<=max+1&&a.every(x=>entero(x,max)))
   return [...new Set(a)]
 }
 const datosIntro=()=>({page,sub,correct,seen,completed})
 function validarIntro(a){
   if(!a)return {page:0,sub:0,correct:0,seen:[],completed:false}
   exigir(objeto(a)&&Array.isArray(a.seen)&&a.seen.length<=24)
   const p=num(a.page,6),q=num(a.correct,3),s=num(a.sub,(lists[p]?.length||1)-1)
   const vistos=a.seen.filter(v=>typeof v==='string'&&/^(?:[01]-0|[23]-[0-3]|4-[0-4])$/.test(v))
   exigir(p!==5||s<=q)
   exigir(p!==6||a.completed===true)
   return {page:p,sub:s,correct:q,seen:[...new Set(vistos)],completed:a.completed===true}
 }
 function validarPractica(id,s){
   exigir(objeto(s))
   switch(id){
     case '1.3':exigir(s.fase!==1);return {fase:num(s.fase,6)}
     case '1.4':return {fase:num(s.fase,7),fallo:''}
     case '1.5':case '1.6':{
       const visitados=indices(s.visitados,7),paso=num(s.paso,2)
       exigir(visitados.length===8||paso===0)
       return {elegido:num(s.elegido,7),visitados,paso,error:false}
     }
     case '1.7':return {sel:num(s.sel,4),vistos:indices(s.vistos,4),msg:''}
     case '1.8':{
       const m=num(s.m,4),n=num(s.n,3),fase=num(s.fase,7)
       exigir((m===4||n===0)&&(m!==3||fase<7))
       return {m,n,fase:n?7:fase,enCurso:false,msg:n?n+' de 3 ciclos verificados · '+n*500+' mL envasados.':''}
     }
     default:return {}
   }
 }
 // Reconstruir cada estado con campos admitidos. Nunca usar como HTML mensajes,
 // títulos o textos que vengan del archivo de un alumno.
 function validarRegistro(u,a){
   exigir(objeto(a)&&typeof a.done==='boolean')
   if(u.id==='1.1')return {step:0,seen:[],correct:0,lab:false,done:a.done,s:{},lot:[]}
   const n=u.learn.length,max=u.quiz.length
   const r={step:num(a.step,n+2),seen:indices(a.seen,n-1),correct:num(a.correct,max),
            done:a.done,s:validarPractica(u.id,a.s),lot:[]}
   if(u.special){
     exigir(Array.isArray(a.lot)&&a.lot.length<=3)
     r.lot=a.lot.map(l=>{
       exigir(objeto(l)&&Number.isFinite(l.t)&&l.t>0&&l.t<1e8)
       exigir(Array.isArray(l.datos)&&l.datos.length===3&&l.datos.every(x=>entero(x,650)&&x>=20))
       return {t:l.t,datos:[...l.datos]}
     })
     r.lab=r.lot.length===3
     if(!r.lab)r.step=Math.min(r.step,r.lot.length+1)
   }else r.lab=a.lab===true||u.lab.done(r.s)
   if(r.step===n+2&&!r.done)r.step=0
   if(r.step===n+1&&!r.lab)r.step=n
   if(r.step===n+1&&r.correct>0&&a.just===r.correct-1)r.just=a.just
   return r
 }
 function normalizar(datos,intro){
   exigir(objeto(datos)&&datos.version===1&&objeto(datos.registro))
   const registro={},primera=validarIntro(intro)
   for(const u of lecciones){
     if(Object.hasOwn(datos.registro,u.id))registro[u.id]=validarRegistro(u,datos.registro[u.id])
   }
   if(primera.completed||registro['1.1']?.done){
     registro['1.1']=validarRegistro(lecciones[0],{done:true})
     primera.completed=true
   }
   return {formato,version:1,registro,intro:primera}
 }
 const cantidad=datos=>lecciones.filter(u=>datos.registro[u.id]?.done).length
 const pendiente=()=>lecciones.find(u=>!curso.registro[u.id]?.done)
 function valor(r){
   if(!r)return -1
   const s=r.s||{}
   const avance=r.lot.length*10+(s.m||0)*10+(s.n||0)+(s.fase||0)+(s.vistos?.length||0)+(s.visitados?.length||0)+(s.paso||0)
   return (r.done?100000:0)+r.correct*10000+(r.lab?1000:0)+avance*10+r.seen.length
 }
 function unir(datos){
   const antes=cantidad(curso)
   const previa=datosIntro(),otra=datos.intro
   const preferir=(!completed&&otra.completed)||(!completed&&(
     otra.correct>correct||otra.correct===correct&&otra.seen.length>seen.length))
   let cambio=false
   for(const u of lecciones){
     const ext=datos.registro[u.id],propio=curso.registro[u.id]
     if(!ext||propio?.done)continue
     const ganador=valor(ext)>valor(propio)?ext:propio
     const anteriores=propio?.seen.length||0
     if(propio)ganador.seen=[...new Set([...ganador.seen,...propio.seen,...ext.seen])]
     if(ganador===ext||ganador.seen.length>anteriores)cambio=true
     curso.registro[u.id]=ganador
   }
   if(!completed){
     seen=[...new Set([...seen,...otra.seen])]
     if(preferir){
       page=otra.page;sub=otra.sub;correct=otra.correct;completed=otra.completed
       zoom=page===3;error=-1;reviewing=-1
     }
     if(preferir||seen.length>previa.seen.length){save();cambio=true}
   }
   const faltante=pendiente(),ahora=cantidad(curso)
   // Nunca cambiar de lección si el alumno ya está usando un módulo posterior.
   const posterior=BOJ.modulos.slice(2).some(m=>m.lecciones.some(u=>curso.registro[u.id]))
   if(!posterior&&!muestra&&cambio){
     if(!faltante)curso.actual='2.1'
     else if(!curso.registro[curso.actual]||curso.registro[curso.actual].done||antes===0&&curso.actual==='1.1')curso.actual=faltante.id
   }
   if(!cambio)return ''
   if(ahora===8)return 'Módulo 1 completado · 8 de 8 lecciones'
   return ahora?'Avance recuperado · '+ahora+' de 8 lecciones completadas':'Retomaste tu práctica del módulo 1'
 }
 function iniciar(datos,navegar,persistir){
   curso=datos;ir=navegar;guardar=persistir
   lecciones=BOJ.modulos[1].lecciones
   if(muestra){
     // La versión de cinco ya usaba el id 1.8 para el desafío final.
     if(curso.moduloUno!==8&&curso.registro['1.8']?.done&&pendiente()&&curso.registro[curso.actual]?.done){
       curso.actual=pendiente().id
     }
     curso.moduloUno=8
     return ''
   }
   if(cantidad(curso)===8)return ''
   try{
     const respaldo=localStorage.getItem(claveMuestra)
     if(!respaldo||respaldo.length>limite)return ''
     const avance=normalizar(JSON.parse(respaldo),JSON.parse(localStorage.getItem(claveIntro)))
     if(!cantidad(avance)&&avance.intro.seen.length<=1&&Object.keys(avance.registro).every(k=>k==='1.1'))return ''
     return unir(avance)
   }catch{return ''}
 }
 function avisar(texto){
   const destino=document.querySelector('#app .intro')
   if(!destino||!texto)return
   const nota=document.createElement('div')
   nota.className='avanceImportado'
   nota.setAttribute('role','status')
   nota.innerHTML=icon('CircleCheck',18)+'<span>'+BOJ.escape(texto)+'</span>'
   destino.prepend(nota)
   announce(texto)
 }
 const botonMenu=()=>BOJ.B('traslado',icon(muestra?'Download':'Upload',17)+(muestra?' Guardar mi avance':' Recuperar avance de la muestra'),'subtle controlAvance')
 function bienvenida(){
   if(muestra||cantidad(curso)===8)return
   const acciones=document.querySelector('.p0 .actions')
   acciones?.insertAdjacentHTML('beforeend',BOJ.B('traslado',icon('Upload',17)+' Ya hice la muestra','subtle controlAvance'))
 }
 function descargar(){
   const copia=normalizar(curso,datosIntro())
   const url=URL.createObjectURL(new Blob([JSON.stringify(copia)],{type:'application/json'}))
   const a=document.createElement('a')
   a.href=url;a.download='Mi-avance-BOJ-Nivel-0.json';a.click()
   setTimeout(()=>URL.revokeObjectURL(url),60000)
 }
 function abrir(){
   const t=cantidad(curso)
   const encabezado=muestra?'Guarda tu avance':'Recupera tu avance'
   const texto=muestra?'Lleva las prácticas y lecciones que ya completaste al curso completo.':'Selecciona el archivo de avance que guardaste en las lecciones gratuitas.'
   const accion=muestra?BOJ.B('guardarM1',icon('Download',18)+' Descargar avance','primary'):
     '<input type="file" id="datosM1" accept=".json,application/json" hidden>'+BOJ.B('cargarM1',icon('FolderOpen',19)+' Elegir archivo','primary')
   const info=muestra?'Al abrir el curso, elige «Ya hice la muestra» y selecciona este archivo. Si terminaste las ocho lecciones, comenzarás en el módulo 2.':
     'Si aún no tienes el archivo, abre la muestra en el navegador donde practicaste. En «Contenido», pulsa «Guardar mi avance». Tu progreso actual se conservará.'
   showModal(dialogHead(encabezado)+'<div class="traslado"><div class="metaM1">'+icon('BookOpen',17)+' Módulo 1 · '+t+' de 8 completadas</div><p>'+texto+'</p>'+
    '<div class="archivoM1">'+icon('FileText',21)+'<b>Mi-avance-BOJ-Nivel-0.json</b></div>'+accion+
    '<p class="mensajeM1" role="status"></p><p class="ayudaM1">'+info+'</p></div>','pasoM1')
   if(!muestra)$('datosM1').addEventListener('change',e=>recuperar(e.target))
 }
 async function recuperar(input){
   const archivo=input.files?.[0],msg=$('modal').querySelector('.mensajeM1')
   if(!archivo)return
   input.value=''
   try{
     exigir(archivo.size>0&&archivo.size<=limite)
     const archivoM1=JSON.parse(await archivo.text())
     if(!input.isConnected)return
     exigir(archivoM1?.formato===formato&&objeto(archivoM1.intro)&&objeto(archivoM1.registro))
     exigir(Object.keys(archivoM1.registro).every(k=>lecciones.some(u=>u.id===k)))
     const origen=normalizar(archivoM1,archivoM1.intro)
     exigir(Object.keys(origen.registro).length>0)
     const aviso=unir(origen)
     guardar()
     ir(curso.actual)
     avisar(aviso||'Ya tienes este avance en el curso.')
   }catch{msg.textContent='Elige el archivo de avance del módulo 1 de BOJ. Revisa que sea un archivo .json y no el ZIP del curso.'}
 }
 document.addEventListener('click',e=>{
   const accion=e.target.closest('[data-n]')?.dataset.n
   if(accion==='traslado')abrir()
   if(accion==='cargarM1'&&!muestra)$('datosM1')?.click()
   if(accion==='guardarM1'&&muestra){
     const aviso=$('modal').querySelector('.mensajeM1')
     try{
       descargar()
       if(aviso)aviso.textContent='Copia preparada. Puedes llevarla a otro dispositivo.'
     }catch{if(aviso)aviso.textContent='No se pudo guardar. Vuelve a abrir la muestra en tu navegador habitual.'}
   }
 })
 return {iniciar,botonMenu,bienvenida,avisar}
})()

;
BOJ.inicio()
function ubicarElementos(el) {
  el.querySelectorAll("[data-avance]").forEach(node => node.style.width = node.dataset.avance)
  el.querySelectorAll("[data-x][data-y]").forEach(node => {
    node.style.left = node.dataset.x
    node.style.top = node.dataset.y
  })
}
