// Local-only integration check. All requests, including redirects, stay on loopback.
// Start with: node scripts/preview-tia.mjs 4189 solidworks
// Then run:   node scripts/check-sw-preview.mjs 4189
import { createReadStream, readFileSync } from "node:fs";
import { createHash, randomUUID } from "node:crypto";

const port = Number(process.argv[2] || 4189);
const origin = "http://127.0.0.1:" + port;
const api = "/api/solidworks?action=";
const pages = { es:"/cursos/solidworks", en:"/en/courses/solidworks", pt:"/pt/cursos/solidworks" };
const files = {zip:"Taller-y-practicas.zip",pdf:"Manual.pdf"};
let phase = "inicio";
let downloaded = 0;

class Failure extends Error {}
function check(condition, reason) {
  if (!condition) throw new Failure(reason);
}

function local(path) {
  const url = new URL(path, origin);
  check(url.origin===origin && !url.username && !url.password, "destino ajeno al simulador");
  return url;
}

async function read(path,status=200,init={}) {
  const response = await fetch(local(path),{...init,redirect:"manual",signal:AbortSignal.timeout(120000)});
  check(response.status===status, "se esperaba HTTP " + status + " y se recibió " + response.status);
  return response;
}

async function post(action,data,status=200) {
  const response = await read(api+action,status,{
    method:"POST",headers:{origin,"content-type":"application/json"},body:JSON.stringify(data),
  });
  return response.json();
}

async function verifyBytes(stream,expected,kind) {
  const hash = createHash("sha256");
  let bytes = 0;
  for await (const chunk of stream) {
    bytes += chunk.byteLength;
    check(bytes<=expected.bytes,kind+" excede el tamaño del original");
    hash.update(chunk);
  }
  check(bytes===expected.bytes && hash.digest("hex")===expected.sha256,kind+" no coincide con el material original");
}

async function inboxPage(inbox) {
  const url = local(inbox);
  check(/^\/buzon\/[a-f0-9]{64}$/.test(url.pathname),"buzón de prueba inválido");
  return (await read(url)).text();
}

async function verifyDelivery(inbox,manifest,recovery) {
  const page = await inboxPage(inbox);
  const latest = page.split("<details>")[0];
  check(latest.includes("SolidWorks · Nivel 1") && latest.includes("222 páginas") && latest.includes("Taller SolidWorks - Nivel 1.html") &&
    !latest.includes("TIA Portal"), "material de otro producto o descripción incompleta");
  check((page.match(/Aviso a Sabrina · Venta confirmada · SolidWorks · Nivel 1/g)||[]).length===1 &&
    !page.includes("Aviso a BOJ"),"aviso al vendedor incorrecto o duplicado");
  check((page.match(/action=download&amp;t=/g)||[]).length===(recovery?4:2),
    "cantidad inesperada de mensajes de compra o recuperación");
  const links = [...latest.matchAll(/href="([^"]+action=download&amp;t=[^"]+)"/g)].map(m=>local(m[1].replaceAll("&amp;","&")));
  check(links.length===2,"se requieren dos enlaces por correo");
  const seen = new Set();
  for (const link of links) {
    const token = link.searchParams.get("t");
    const kind = token?.split(".")[1];
    check(link.pathname==="/api/solidworks" && link.searchParams.get("action")==="download" &&
      Object.hasOwn(files,kind) && !seen.has(kind),"enlace de descarga incorrecto");
    seen.add(kind);
    const signed = await read(link,302);
    const target = local(signed.headers.get("location"));
    check(/^\/archivo\/[a-f0-9]{64}$/.test(target.pathname),"ubicación de archivo inesperada");
    const file = await read(target);
    check(file.headers.get("content-type")==="application/"+kind &&
      file.headers.get("content-disposition")?.includes("BOJ-SolidWorks-Nivel-1-"+files[kind]),
      "tipo o nombre de archivo incorrecto");
    check(file.headers.get("cache-control")?.includes("no-store"),"la descarga no puede quedar en caché");
    await verifyBytes(file.body,manifest[kind],kind);
    downloaded++;
    link.searchParams.set("t",token+"f");
    await read(link,410);
    link.searchParams.append("t",token);
    await read(link,400);
  }
}

async function run() {
  check(Number.isInteger(port) && port>=1024 && port<=65535,"puerto de prueba inválido");
  const config = await (await read(api+"config")).json();
  check(config.mode==="demo","solo se admite el modo demo");
  const manifest = JSON.parse(readFileSync(new URL("../.local-tia/sw/manifest.json",import.meta.url),"utf8").replace(/^\uFEFF/,""));
  for (const kind of Object.keys(files)) {
    phase = "paquete original " + kind;
    const item = manifest[kind];
    check(item?.path?.toLowerCase().endsWith("."+kind) && item.bytes>0,"manifiesto inválido");
    await verifyBytes(createReadStream(item.path),item,kind);
    console.log(kind.toUpperCase(),item.bytes,"bytes verificados contra el manifiesto");
  }
  phase = "aislamiento";
  for (const path of ["/.local-tia/sw/manifest.json","/.env.local","/server/tia/d1.sql","/api/tia?action=config"]) {
    await read(path,404);
  }
  await read(api+"retry",403);
  await post("webhook",{},401);
  for (const level of [2,3]) await post("checkout",{level,email:"control@example.invalid",name:"Control local"},400);

  for (const [index,[language,path]] of Object.entries(pages).entries()) {
    phase = language+" · ficha";
    const html = await (await read(path)).text();
    check(html.includes("https://pay.hotmart.com/P108131947K"),"falta el enlace de Hotmart de SolidWorks");
    for (const status of ["pending","rejected","approved"]) {
      phase = language+" · "+status;
      const email = randomUUID()+"@example.invalid";
      const order = await post("checkout",{language,email,level:1,name:"Prueba BOJ",amount:1,status:"approved",product:"tia"});
      const url = local(order.url);
      check(/^\/simulador\/ORDTST[A-Z0-9]+$/.test(url.pathname),"checkout fuera del simulador");
      const checkout = await (await read(url)).text();
      check(checkout.includes("BOJ · SolidWorks · Nivel 1") && checkout.includes("$47.995 ARS") &&
        (checkout.match(/name="cuotas"/g)||[]).length===3,"producto, importe o número de cuotas incorrecto");
      const pay = () => read(url,303,{method:"POST",headers:{origin},
        body:new URLSearchParams({estado:status,cuotas:String(index+1)})});
      const result = await pay();
      const back = local(result.headers.get("location"));
      check(back.pathname===path && back.hash==="#sw-compra" && back.searchParams.size===1,
        "retorno fuera de la ficha original");
      const id = back.searchParams.get("pedido");
      const outcome = await post("status",{order:id,status:"approved"});
      check(outcome.status===status && outcome.level===1,"estado o nivel incorrecto");
      if (status==="approved") {
        check(outcome.delivery==="sent","entrega pendiente");
        await pay(); // A repeated notification cannot generate another delivery.
        await verifyDelivery(outcome.inbox,manifest,false);
      } else {
        check(!outcome.inbox && outcome.delivery==="pending","se entregó material sin pago aprobado");
      }
      phase += " · recuperación";
      const recovery = await post("recover",{email:email.toUpperCase()});
      check(recovery.ok===true,"fallo de recuperación");
      if (status==="approved") {
        check(recovery.inbox===outcome.inbox,"buzón de recuperación incorrecto");
        await verifyDelivery(recovery.inbox,manifest,true);
      } else {
        const empty = await inboxPage(recovery.inbox);
        check(!empty.includes("action=download") && !empty.includes("Aviso a "),"se recuperó material sin compra");
      }
    }
    console.log(language.toUpperCase(),"· pago pendiente, rechazado y aprobado · recuperación y aviso único correctos");
  }
  check(downloaded===12,"faltan descargas");
  console.log("SolidWorks · 9 recorridos · 12 descargas con SHA-256 correcto · sin cobros ni envíos reales");
}

// Never include response bodies, signed URLs or access tokens in diagnostics.
run().catch(error=>{
  console.error("SolidWorks ·",phase,"·",error instanceof Failure ? error.message : "revisa el servidor local y el manifiesto");
  process.exitCode=1;
});
