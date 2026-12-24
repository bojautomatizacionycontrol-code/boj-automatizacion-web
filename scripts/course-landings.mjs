import { readFile, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { landingFor, landingPaths } from "../src/aprende/cursos.js";
import { getRouteMetadata } from "../src/route-metadata.js";
import {
  injectRouteMetadata, injectPrerenderedRoot, outputFileForRoute,
  validatePrerenderedRouteHtml, validateBuiltAssets, validateHtmlBudgets,
} from "./generate-route-html.mjs";

export function validateLanding(html, route, year) {
  const markup=validatePrerenderedRouteHtml(html, metadata(route), route, year);
  if (/<script\b(?![^>]*\ssrc=["'])/i.test(html) || !markup.includes('gu-demo') ||
      /api\/ventas|Simular pago|Vista previa local/.test(html)) {
    throw new Error("Portada inválida: "+route);
  }
  return markup;
}

// The long course page remains the canonical, indexable product page.
export function metadata(route) {
  return {...getRouteMetadata(landingFor(route).url),route,jsonLd:null,robots:"noindex, follow",alternates:[]};
}

export async function buildLandings(outDir,render,year) {
  const template=await readFile(join(outDir,"index.html"),"utf8");
  const manifest=JSON.parse(await readFile(join(outDir,".vite/landings.json"),"utf8"));
  const pending=[];
  for (const route of landingPaths) {
    const {markup,demo}=await render(landingFor(route).id);
    const entries=["src/aprende/cliente.jsx","src/aprende/"+demo+".jsx"];
    const css=new Set(entries.flatMap(key=>manifest[key].css??[]));
    const resources=[...Array.from(css,file=>'<link rel="stylesheet" href="/'+file+'">'),
      ...entries.slice(1).map(key=>'<link rel="modulepreload" href="/'+manifest[key].file+'">')];
    const shell=template.replace(/<script type="module" crossorigin src="[^"]+"><\/script>/,
      '<script type="module" crossorigin src="/'+manifest[entries[0]].file+'"></script>');
    if (shell===template) throw new Error("Falta el módulo de la portada");
    const page=injectRouteMetadata(shell, metadata(route)).replace("</head>",resources.join("\n")+"\n</head>");
    const html=injectPrerenderedRoot(page,route,year,markup);
    validateLanding(html,route,year);
    await validateBuiltAssets(html,outDir,Array.from(css,file=>"/"+file));
    pending.push({label:route,html});
  }
  validateHtmlBudgets(pending);
  await mkdir(join(outDir,"aprende"),{recursive:true});
  for(const {label,html} of pending)await writeFile(outputFileForRoute(outDir,label),html);
  return pending.length;
}
