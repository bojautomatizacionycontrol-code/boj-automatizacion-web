// Use only the public eight-lesson sample. Keep the source offline course out of this tree.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { basename } from "node:path";

const source = process.argv[2];
if (!source || basename(source) !== "Muestra-Nivel-0.html") throw Error("Se requiere Muestra-Nivel-0.html");
const prefix = "/muestras/automatizacion-desde-cero/";
const dest = "public" + prefix;
const raw = (await readFile(source, "utf8")).replace(/\r\n/g, "\n");
if (!raw.includes('const DESTINO_NIVEL_0=""') || !raw.includes("8 lecciones gratis") ||
    /certificadoNivel0|id:\s*['"]2\.1['"]/.test(raw)) throw Error("Solo se admite la muestra gratuita del módulo 1");

const files = new Map();
let n = 0;
let html = raw.replace(/data:(font\/ttf|image\/(?:png|jpeg));base64,([A-Za-z0-9+/=]+)/g, (_,type,b64) => {
  const file = "recurso-" + (++n) + "." + type.split("/")[1];
  files.set(file, Buffer.from(b64,"base64"));
  return prefix + file;
});
const css = html.match(/<style>([\s\S]*?)<\/style>/)[1] + "\n.boj-iconos{position:absolute}\n";

// La muestra es estática e independiente de la SPA. Nunca usa una URL del visitante.
function destinoMuestra(search) {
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
}
// Cuando ya no queda una lección pendiente, la nota ocupa el lugar del
// enlace para continuar. El único destino de compra sigue siendo el Nivel 0.
const otrosCursos = "<small>Después del Nivel 0 puedes continuar con TIA Portal Nivel 1 o explorar los cursos de diagnóstico de PLC. Se venden por separado.</small>";
let script = html.match(/<script>([\s\S]*?)<\/script>/)[1]
  .replace(/(const sigue=faltante\?B\([^\n]+\):)''/, (_, start) => start + JSON.stringify(otrosCursos))
  .replace('const DESTINO_NIVEL_0=""', () => 'const DESTINO_NIVEL_0=(' + destinoMuestra + ')(location.search)')
  .replace('target="_blank" rel="noopener"\'', 'target="_blank" rel="noopener noreferrer"\'')
  .replaceAll('style="font-family:Geist,Arial,sans-serif"', 'font-family="Geist,Arial,sans-serif"')
  .replaceAll('style="width:', 'data-avance="')
  .replace('style="left:', 'data-x="').replace('%;top:', '%" data-y="')
  .replace('function sincronizarPlanta(){', 'function sincronizarPlanta(){\n ubicarElementos(document)')
  .replace('m.innerHTML=html', 'm.innerHTML=html\n ubicarElementos(m)')
  .replace("const visor=$('visual')", "ubicarElementos($('app'))\n   const visor=$('visual')");
// Registrar pantallas ya dibujadas. El curso descargable permanece independiente.
for (const [original, replacement] of [
  ["if(typeof BOJ!=='undefined'&&page===6)BOJ.endIntro()",
    "if(typeof BOJ!=='undefined')BOJ.vista(page===0?'bienvenida':page===6?'logro':page===5?'desafio':'recorrido')\n if(typeof BOJ!=='undefined'&&page===6)BOJ.endIntro()"],
  ["function introTools(){",
    "const anteriores=new Set()\n function vista(pantalla){\n   try{window.bojVistaN0?.(l.numero,pantalla,total()===lista.length,anteriores.has(l.id))}catch{}\n }\n function introTools(){"],
  ["if(completed)registrar(lista[0]).done=true\n   dark=", "if(completed)registrar(lista[0]).done=true\n   for(const u of lista)if(curso.registro[u.id]?.done)anteriores.add(u.id)\n   dark="],
  ["const visor=$('visual').querySelector('.taller .visorLab')",
    "vista(i>prueba()?'logro':i===prueba()?'desafio':i===numLab()?'practica':i===0?'inicio':'recorrido')\n   const visor=$('visual').querySelector('.taller .visorLab')"],
  ["'cursoCompleto')\n   $('modal').scrollTop=0",
    "'cursoCompleto')\n   $('modal').scrollTop=0\n   if(typeof vista==='function')vista('curso-completo')"],
  ["return {actual:()=>r,add,inicio,", "return {actual:()=>r,add,inicio,vista,"],
]) {
  if (script.split(original).length !== 2) throw Error("Verificar pantalla del Nivel 0: " + original);
  script = script.replace(original, () => replacement);
}
html = html.replace(/<style>[\s\S]*?<\/style>/, '<link rel="stylesheet" href="'+prefix+'modulo-1.css">')
  .replace(/<script>[\s\S]*?<\/script>/, '<script src="'+prefix+'medicion.js"></script><script src="'+prefix+'modulo-1.js"></script>')
  .replace('</title>', '</title><link rel="icon" href="/favicon.svg" type="image/svg+xml">')
  .replace('style="position:absolute"','class="boj-iconos"');
if (!script.includes(otrosCursos)) throw Error("Verificar el cierre del módulo gratuito");
if (/\sstyle=|data:image\/|data:font\//.test(html + script + css) || n !== 15) throw Error("Verificar recursos de la muestra");
const helpers = '\nfunction ubicarElementos(el) {\n  el.querySelectorAll("[data-avance]").forEach(node => node.style.width = node.dataset.avance)\n  el.querySelectorAll("[data-x][data-y]").forEach(node => {\n    node.style.left = node.dataset.x\n    node.style.top = node.dataset.y\n  })\n}\n';
files.set("modulo-1.html",html);
files.set("modulo-1.css",css);
files.set("modulo-1.js",script+helpers);

// Reuse the exact lesson 1.8 renderer on the landing. No quiz data or progress is shared.
const begin = script.indexOf("const t=(x,y,a,size=19");
const end = script.indexOf("function linea(s){",begin);
if (begin < 0 || end < begin) throw Error("No se encontró la llenadora");
const renderer = script.slice(begin,end)
  .replace('const duracion=4200,progreso=new WeakMap()','export const duracion=4200')
  .replace('const baseLinea=', 'export const baseLinea=')
  .replace('function cuadro(', 'export function cuadro(')
  .replace(/const r=s\.enCurso\?.+\n/,"const r='Meta · 500 mL'\n");
await mkdir(dest,{recursive:true});
for (const [file, content] of files) await writeFile(dest+file,file.endsWith(".html")?content.replace(/[ \t]+$/gm,""):content);
await writeFile("src/routes/nivel-cero-llenadora.js","// Generado desde la lección 1.8 por scripts/export-nivel-cero.mjs\n"+renderer);
const {baseLinea,cuadro} = await import("../src/routes/nivel-cero-llenadora.js");
await writeFile("src/assets/llenadora-nivel-0.svg", '<svg xmlns="http://www.w3.org/2000/svg" font-family="Arial,sans-serif" viewBox="0 0 560 367">'+(baseLinea+cuadro({fase:0},0)).replace(/[ \t]+$/gm,"")+'</svg>\n');
