import { createServer } from "node:http";
import { readFileSync,statSync,createReadStream } from "node:fs";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { createDemo } from "./demo-tia.mjs";
import { autocadFilenames, materialKinds, zeroFilename } from "../server/tia/materials.js";
import { autocadLevel, diagnosisLevel, s7Level, zeroLevel } from "../shared/tia-prices.js";

const base=fileURLToPath(new URL("../", import.meta.url));
const root=resolve(base,"dist");
const sw = process.argv[3] === "solidworks";
const autocadOnly = process.argv[3] === "autocad";
const zeroOnly = process.argv[3] === "zero";
if (zeroOnly && !process.argv[4]) throw new Error("Indica el directorio de venta del Nivel 0.");
if (autocadOnly && !process.argv[4]) throw new Error("Indica el directorio de venta de AutoCAD.");
const source=zeroOnly ? {
  [zeroLevel]: { zip: resolve(process.argv[4], zeroFilename) },
} : autocadOnly ? {
  [autocadLevel]: Object.fromEntries(Object.entries(autocadFilenames).map(([kind, file]) => [kind, resolve(process.argv[4], file)])),
} : JSON.parse(readFileSync(resolve(base,sw?".local-tia/sw/manifest.json":".local-tia/manifest.json"),"utf8").replace(/^\uFEFF/,""));
const manifest=sw?{1:{zip:source.zip.path,pdf:source.pdf.path}}:source;
const levels = sw ? [1] : zeroOnly ? [zeroLevel] : autocadOnly ? [autocadLevel] : [1,2,3,...[diagnosisLevel,s7Level,autocadLevel,zeroLevel].filter(level => manifest[level])];
for(const level of levels) for(const kind of materialKinds(level)){
  const file=manifest[level][kind];
  if(!file.toLowerCase().endsWith("."+kind) || !statSync(file).isFile()) throw new Error("Falta material para el nivel "+level);
}
const port=Number(process.argv[2] || 4187);
const origin="http://127.0.0.1:"+port;
const pilotModule = !sw && process.argv.includes("--pilot-n1") ? await import("./demo-tia-funnel.mjs") : null;
const pilot = pilotModule?.createDemoFunnel();
const demo=createDemo(origin,manifest,sw?"solidworks":"tia",pilot);
const csp=JSON.parse(readFileSync(resolve(base,"vercel.json"),"utf8")).headers[0].headers.find(h=>h.key==="Content-Security-Policy").value;
const types={".html":"text/html; charset=utf-8",".js":"application/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".jpg":"image/jpeg",".webp":"image/webp",".svg":"image/svg+xml",".jpeg":"image/jpeg",".png":"image/png",".ico":"image/x-icon",".avif":"image/avif",".woff2":"font/woff2",".ttf":"font/ttf",".json":"application/json",".pdf":"application/pdf",".webmanifest":"application/manifest+json",".mp4":"video/mp4",".webm":"video/webm"};
createServer(async(req,res)=>{
  res.setHeader("Cache-Control","private, no-store");
  res.setHeader("X-Robots-Tag","noindex");
  res.setHeader("Referrer-Policy","same-origin");
  res.setHeader("X-Content-Type-Options","nosniff");
  try{
    if(req.headers.host!==new URL(origin).host || (req.headers.origin && req.headers.origin!==origin)) return res.writeHead(403).end();
    const path=decodeURIComponent(new URL(req.url,origin).pathname);
    if (pilot && path==="/vista-piloto-n1" && req.method==="GET") {
      const rows = await pilot.funnel.report();
      res.setHeader("Content-Type","text/html; charset=utf-8");
      res.setHeader("Content-Security-Policy","default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'");
      return res.end(pilotModule.renderFunnel(rows, pilot.funnel.motor()));
    }
    if(req.method==="POST") {
      let size=0;const chunks=[];
      for await(const chunk of req){size+=chunk.length;if(size>8192)return res.writeHead(413).end();chunks.push(chunk);}
      const raw=Buffer.concat(chunks).toString();
      req.body=path===(sw?"/api/solidworks":"/api/tia")?JSON.parse(raw):raw;
    }
    if (await demo.route(req,res,path)) return;
    if(!["GET","HEAD"].includes(req.method) || /[\\:\0]/.test(path) || path.split("/").some(p=>p.startsWith("."))) return res.writeHead(404).end();
    const full=resolve(root,"."+path);
    if (full!==root && !full.startsWith(root+sep)) return res.writeHead(404).end();
    const file = [full,full+".html",resolve(full,"index.html")].find(f=>statSync(f,{throwIfNoEntry:false})?.isFile());
    if (!file || !file.startsWith(root+sep)) return res.writeHead(404).end("No se encontró el recurso.");
    res.setHeader("Content-Type",types[extname(file).toLowerCase()]||"application/octet-stream");
    res.setHeader("Content-Security-Policy",csp);
    if(req.method==="HEAD") return res.end();
    createReadStream(file).on("error",()=>res.destroy()).pipe(res);
  }catch {if(!res.headersSent) res.writeHead(400);res.end();}
}).listen(port,"127.0.0.1",()=>console.log(origin+(pilot?"/vista-piloto-n1":sw?"/cursos/solidworks#sw-compra":zeroOnly?"/cursos/automatizacion-desde-cero#precio":autocadOnly?"/cursos/autocad#ac-compra":"/cursos/tia-portal#tia-compra")));
