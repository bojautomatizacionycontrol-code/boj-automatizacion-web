import { readFile, readdir, stat } from "node:fs/promises";
import { join, posix, relative } from "node:path";
import { gzipSync } from "node:zlib";

import { lm2500Path } from "../src/content.js";
import { validateLanding } from "./course-landings.mjs";
import { landingPaths } from "../src/aprende/cursos.js";
import { getRouteMetadata, publicRoutePaths } from "../src/route-metadata.js";
import { firstModules } from "../src/first-modules.js";
import { tiaSampleMobileStylesheet, tiaSamplePages } from "../src/routes/course-tia-samples.js";
import { CSP_SOURCE_INVENTORY, validateBuiltCsp } from "./csp-policy.mjs";
import {
  getSameDocumentFragmentIds,
  outputFileForRoute,
  validateBuiltAssets,
  validateHtmlBudgets,
  validatePrerenderedRouteHtml,
} from "./generate-route-html.mjs";

const ROUTE_ENTRIES = Object.freeze([
  "src/routes/home.jsx",
  "src/routes/services.jsx",
  "src/routes/copilot.jsx",
  "src/routes/courses-index.jsx",
  "src/routes/course-level-zero.jsx",
  "src/routes/course-s7.jsx",
  "src/routes/course-tia.jsx",
  "src/routes/course-tia-level-two.jsx",
  "src/routes/course-tia-level-three.jsx",
  "src/routes/course-tia-diagnosis.jsx",
  "src/routes/course-solidworks.jsx",
  "src/routes/course-autocad.jsx",
  "src/routes/app.jsx",
  "src/routes/resources.jsx",
  "src/routes/compliance.jsx",
]);

const ENTRY_BUDGET = Object.freeze({ raw: 300_000, gzip: 95_000 });
// 5 de septiembre de 2026: el hero de /app incorpora la composición de dispositivos con dos familias
// de imágenes responsive (las mismas que Inicio); el presupuesto raw sube 10 KB. El gzip no cambia.
// La nueva ruta y sus enlaces localizados amplían el shell compartido; conservar un margen de 2 KB gzip.
const ROUTE_INITIAL_BUDGET = Object.freeze({ raw: 380_000, gzip: 114_000 });
// Obras reúne doce casos en ES/EN/PT y sus galerías. El diálogo se carga al abrir
// una foto; sólo esta familia admite el contenido localizado adicional.
const ROUTE_BUDGET_OVERRIDES = Object.freeze({
  "src/routes/services.jsx": Object.freeze({ raw: 405_000, gzip: 122_000 }),
});
const CSS_BUDGET = Object.freeze({ raw: 400_000, gzip: 70_000 });
const TIA_SAMPLE_DOCUMENTS = tiaSamplePages.map(({ path, stylesheet, images, licenses = [], headScripts = [] }) => ({
  licenseFiles: licenses.map((license) => license.slice(1)),
  name: `MUESTRA-TIA ${path}`,
  documentPath: `${path.slice(1)}.html`,
  headScripts: headScripts.map((script) => script.slice(1)),
  scriptPath: `${path.slice(1)}.js`,
  stylePath: stylesheet.slice(1),
  additionalStyles: [tiaSampleMobileStylesheet.slice(1)],
  referencedAssets: images.map((image) => image.slice(1)),
  externalStyles: CSP_SOURCE_INVENTORY.externalStyles,
}));
const firstModuleDocuments = Object.keys(firstModules).map(slug => {
  const base = "muestras/" + slug + "/modulo-1";
  return {
    name: "MÓDULO-GRATUITO " + slug,
    documentPath: base + ".html",
    headScripts: ["muestras/modulo-boj.js", ...(slug === "solidworks" ? [base + "-three.js"] : [])],
    scriptPath: base + ".js",
    stylePath: base + ".css",
    licenseFiles: ["muestras/modulo-boj.css"],
    referencedAssets: [],
  };
});
const levelZeroBase = "muestras/automatizacion-desde-cero";
const levelZeroWorkshop = {
  name: "MUESTRA-NIVEL-0",
  documentPath: levelZeroBase + "/modulo-1.html",
  headScripts: [levelZeroBase + "/recorrido.js", levelZeroBase + "/medicion.js"],
  scriptPath: levelZeroBase + "/modulo-1.js",
  stylePath: levelZeroBase + "/modulo-1.css",
  referencedAssets: Array.from({length:15}, (_,i)=> levelZeroBase + "/recurso-" + (i+1) + (i<3?".ttf":i===3?".png":".jpeg")),
};
const autocadBase = "muestras/autocad";
const autocadWorkshop = {
  name: "MUESTRA-AUTOCAD /muestras/autocad/taller",
  documentPath: autocadBase + "/taller.html",
  headScripts: ["muestras/modulo-boj.js"],
  scriptPath: autocadBase + "/taller.js",
  stylePath: autocadBase + "/taller.css",
  licenseFiles: [autocadBase + "/fonts/licencia.txt"],
  referencedAssets: [
    ...["m1-interfaz.png", "m2-coordenadas.jpg", "m3-brida.jpg"].map(file => autocadBase + "/img/" + file),
    ...[400, 500, 600, 700, 800].map(weight => autocadBase + "/fonts/montserrat-latin-" + weight + "-normal.woff2"),
  ],
};
const LM2500_HTML = `${lm2500Path.slice(1)}.html`;
const LM2500_ASSET_DIRECTORY = "recursos/lm2500-visor";
const LM2500_ASSETS = [
  "assets/boj-icon-180.png",
  "assets/boj-icon-64.png",
  "assets/boj-logo.png",
  "assets/og-lm2500.jpg",
  "fonts/geist-latin.woff2",
  "fonts/newsreader-italic-var.woff2",
  "fonts/newsreader-var.woff2",
  "fonts/plexmono-400.woff2",
  "fonts/plexmono-500.woff2",
  "fonts/plexsans-var.woff2",
].map((path) => `${LM2500_ASSET_DIRECTORY}/${path}`);

function requireRecord(manifest, key) {
  const record = manifest[key];
  if (!record?.file) throw new Error(`WEB-M3-BUDGET: falta entrada de manifiesto ${key}`);
  return record;
}

function collectStaticFiles(manifest, key, files = new Set()) {
  const record = requireRecord(manifest, key);
  if (files.has(record.file)) return files;
  files.add(record.file);
  for (const importedKey of record.imports || []) collectStaticFiles(manifest, importedKey, files);
  return files;
}

async function measureFiles(outDir, files) {
  let raw = 0;
  let gzip = 0;
  for (const file of files) {
    const content = await readFile(join(outDir, file));
    raw += content.length;
    gzip += gzipSync(content).length;
  }
  return { raw, gzip };
}

function enforceBudget(label, actual, budget) {
  if (actual.raw > budget.raw || actual.gzip > budget.gzip) {
    throw new Error(
      `WEB-M3-BUDGET: ${label} excede presupuesto ` +
      `raw=${actual.raw}/${budget.raw} gzip=${actual.gzip}/${budget.gzip}`
    );
  }
}

function portableRelativePath(root, filePath) {
  return relative(root, filePath).replaceAll("\\", "/");
}

async function collectHtmlFiles(directory, root = directory, files = []) {
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    const entryPath = join(directory, entry.name);
    if (entry.isDirectory()) await collectHtmlFiles(entryPath, root, files);
    else if (entry.isFile() && entry.name.toLowerCase().endsWith(".html")) {
      files.push(portableRelativePath(root, entryPath));
    }
  }
  return files;
}

function extractBuildYear(html, route) {
  const matches = [...html.matchAll(/<div id="root" data-boj-route="[^"]+" data-boj-build-year="(\d{4})">/g)];
  if (matches.length !== 1) {
    throw new Error(`PRERENDER-BUILD: ${route} debe declarar un único año de build; actual=${matches.length}`);
  }
  return Number(matches[0][1]);
}

async function verifyStandaloneDocument(outDir, {
  name, documentPath, scriptPath, stylePath, referencedAssets, licenseFiles = [], externalStyles = [], headScripts = [], additionalStyles = [],
}) {
  const html = await readFile(join(outDir, documentPath), "utf8");
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  const expectedScripts = [...headScripts, scriptPath];
  if (scripts.length !== expectedScripts.length || scripts.some(([, attributes, content], index) =>
    attributes.match(/\ssrc\s*=\s*(["'])(.*?)\1/i)?.[2] !== `/${expectedScripts[index]}` || content.trim()
  )) {
    throw new Error(`${name}: scripts externos esperados ${expectedScripts.join(", ")}`);
  }
  if (/<(?:style|iframe|object|embed)\b|<[a-z][^>]*\s(?:style|on[a-z]+)\s*=/i.test(html)) {
    throw new Error(`${name}: estilos, manejadores inline y contenido embebido prohibidos por CSP`);
  }
  const stylesheetHrefs = [...html.matchAll(/<link\b[^>]*\shref\s*=\s*(["'])(.*?)\1[^>]*>/gi)]
    .filter(([tag]) => /\srel\s*=\s*(["'])stylesheet\1/i.test(tag))
    .map((match) => match[2]);
  const localStyles = [stylePath, ...additionalStyles].map((path) => `/${path}`);
  if (localStyles.some((href) => !stylesheetHrefs.includes(href)) || stylesheetHrefs.some((href) =>
    !localStyles.includes(href) && !externalStyles.some((origin) => href.startsWith(`${origin}/`))
  )) {
    throw new Error(`${name}: se esperaba la hoja de estilos local y solo orígenes de estilos permitidos por CSP`);
  }
  for (const path of [...expectedScripts, stylePath, ...additionalStyles, ...referencedAssets, ...licenseFiles]) {
    const assetFile = await stat(join(outDir, path)).catch(() => null);
    if (!assetFile?.isFile() || !assetFile.size) {
      throw new Error(`${name}: asset inexistente o vacío /${path}`);
    }
  }
  const script = await readFile(join(outDir, scriptPath), "utf8");
  const style = await readFile(join(outDir, stylePath), "utf8");
  for (const path of referencedAssets) {
    const absolutePath = `/${path}`;
    const relativeStylePath = `./${posix.relative(posix.dirname(stylePath), path)}`;
    if (!html.includes(absolutePath) && !script.includes(absolutePath) &&
        !style.includes(absolutePath) && !style.includes(relativeStylePath)) {
      throw new Error(`${name}: falta la referencia /${path}`);
    }
  }
}

export async function verifyPrerenderedHtmlBuild(outDir) {
  const notFoundRoute = "/__boj_not_found__";
  const expected = [
    ...publicRoutePaths.map((route) => ({ route, filePath: outputFileForRoute(outDir, route) })),
    { route: notFoundRoute, filePath: join(outDir, "404.html") },
  ];
  const expectedPaths = new Set([
    ...expected.map(({ filePath }) => portableRelativePath(outDir, filePath)),
    ...landingPaths.map(route=>portableRelativePath(outDir,outputFileForRoute(outDir,route))),
    ...TIA_SAMPLE_DOCUMENTS.map(({ documentPath }) => documentPath),
    ...firstModuleDocuments.map(sample => sample.documentPath),
    autocadWorkshop.documentPath,
    levelZeroWorkshop.documentPath,
    LM2500_HTML,
  ]);
  const actualPaths = new Set(await collectHtmlFiles(outDir));
  const missing = [...expectedPaths].filter((filePath) => !actualPaths.has(filePath));
  const unexpected = [...actualPaths].filter((filePath) => !expectedPaths.has(filePath));
  if (missing.length || unexpected.length || actualPaths.size !== expectedPaths.size) {
    throw new Error(
      `PRERENDER-BUILD: matriz HTML distinta de ${publicRoutePaths.length}+404+${TIA_SAMPLE_DOCUMENTS.length} muestras TIA+taller AutoCAD+Nivel 0+visor LM2500+${landingPaths.length} portadas; ` +
      `actual=${actualPaths.size} faltantes=${missing.join(",") || "0"} ` +
      `sobrantes=${unexpected.join(",") || "0"}`
    );
  }

  for (const sample of [...TIA_SAMPLE_DOCUMENTS, ...firstModuleDocuments, autocadWorkshop, levelZeroWorkshop]) await verifyStandaloneDocument(outDir, sample);
  await verifyStandaloneDocument(outDir, {
    name: "LM2500",
    documentPath: LM2500_HTML,
    scriptPath: `${LM2500_ASSET_DIRECTORY}/visor.js`,
    stylePath: `${LM2500_ASSET_DIRECTORY}/visor.css`,
    referencedAssets: LM2500_ASSETS,
    licenseFiles: ["Geist-OFL.txt", "Newsreader-OFL.txt", "IBM-Plex-OFL.txt"].map((path) =>
      `${LM2500_ASSET_DIRECTORY}/fonts/${path}`
    ),
  });
  for(const route of landingPaths) {
    const html=await readFile(outputFileForRoute(outDir,route),"utf8");
    validateLanding(html,route,extractBuildYear(html,route));
    const styles=Array.from(html.matchAll(/<link rel="stylesheet" href="(\/assets\/(?:Portada|Demo[a-zA-Z]+)-[\w-]+\.css)">/g),m=>m[1]);
    if(!styles.some(s=>s.includes("/Portada-")))throw new Error("Falta el CSS de la portada "+route);
    await validateBuiltAssets(html,outDir,styles);
  }
  const documents = [];
  let fragments = 0;
  for (const { route, filePath } of expected) {
    const html = await readFile(filePath, "utf8");
    const buildYear = extractBuildYear(html, route);
    const markup = validatePrerenderedRouteHtml(html, getRouteMetadata(route), route, buildYear);
    fragments += getSameDocumentFragmentIds(markup, route).length;
    await validateBuiltAssets(html, outDir);
    documents.push({ label: portableRelativePath(outDir, filePath), html });
  }

  const budgets = validateHtmlBudgets(documents);
  const csp = await validateBuiltCsp(expected.map(({ filePath }) => filePath));
  return Object.freeze({
    files: expectedPaths.size,
    fragments,
    budgets,
    csp,
  });
}

export async function verifyWebM3Build(outDir) {
  const html = await verifyPrerenderedHtmlBuild(outDir);
  const manifest = JSON.parse(await readFile(join(outDir, ".vite", "manifest.json"), "utf8"));
  const portal = JSON.parse(await readFile(join(outDir, ".vite", "landings.json"), "utf8"));
  const landingKey = "src/aprende/cliente.jsx";
  if (!requireRecord(portal, landingKey).isEntry) throw new Error("Falta el cliente de portadas");
  enforceBudget("Portadas", await measureFiles(outDir, collectStaticFiles(portal, landingKey)), ENTRY_BUDGET);
  // A visit loads one exercise, at most one syllabus and the checkout for that course.
  const demos = Object.keys(portal).filter(key => key.startsWith("src/aprende/Demo"));
  const programs = Object.keys(portal).filter(key => key.startsWith("src/routes/course-tia-") && key.endsWith("content.js"));
  if (demos.length !== 4 || programs.length !== 4) throw new Error("Faltan prácticas o programas");
  for (const demo of demos) {
    for (const program of programs) {
      const files = new Set();
      for (const key of [landingKey, demo, program, "src/aprende/Compra.jsx"]) collectStaticFiles(portal, key, files);
      enforceBudget(demo + " + " + program, await measureFiles(outDir, files), ROUTE_INITIAL_BUDGET);
    }
  }
  const entry = requireRecord(manifest, "index.html");
  if (!entry.isEntry) throw new Error("WEB-M3-BUDGET: index.html no identifica el entrypoint cliente");
  if (entry.dynamicImports?.length !== ROUTE_ENTRIES.length) {
    throw new Error(
      `WEB-M3-BUDGET: familias dinámicas esperadas=${ROUTE_ENTRIES.length} actual=${entry.dynamicImports?.length || 0}`
    );
  }
  for (const routeEntry of ROUTE_ENTRIES) {
    if (!entry.dynamicImports.includes(routeEntry)) {
      throw new Error(`WEB-M3-BUDGET: ${routeEntry} dejó de ser import dinámico del entrypoint`);
    }
    if (!requireRecord(manifest, routeEntry).isDynamicEntry) {
      throw new Error(`WEB-M3-BUDGET: ${routeEntry} dejó de compilar como chunk dinámico`);
    }
  }

  const entryFiles = collectStaticFiles(manifest, "index.html");
  const entrySize = await measureFiles(outDir, entryFiles);
  enforceBudget("entrypoint", entrySize, ENTRY_BUDGET);

  const routeSizes = [];
  for (const routeEntry of ROUTE_ENTRIES) {
    const files = collectStaticFiles(manifest, routeEntry);
    const size = await measureFiles(outDir, files);
    enforceBudget(routeEntry, size, ROUTE_BUDGET_OVERRIDES[routeEntry] || ROUTE_INITIAL_BUDGET);
    routeSizes.push({ routeEntry, ...size });
  }

  const manualEntryKey = "src/components/ManualFlipbook.jsx";
  const manualEntry = requireRecord(manifest, manualEntryKey);
  const manualConsumers = [
    "src/routes/course-s7.jsx",
    "src/routes/course-solidworks.jsx",
    "src/routes/course-autocad.jsx",
    "src/routes/course-tia.jsx",
    "src/routes/course-tia-level-two.jsx",
    "src/routes/course-tia-level-three.jsx",
  ];
  for (const routeEntryKey of manualConsumers) {
    const staticFiles = collectStaticFiles(manifest, routeEntryKey);
    const defersManual = Object.values(manifest).some((record) =>
      staticFiles.has(record.file) && record.dynamicImports?.includes(manualEntryKey)
    );
    if (!manualEntry.isDynamicEntry || !defersManual) {
      throw new Error(`WEB-M3-BUDGET: ManualFlipbook debe permanecer diferido en ${routeEntryKey}`);
    }
    if (staticFiles.has(manualEntry.file)) {
      throw new Error(`WEB-M3-BUDGET: ManualFlipbook entró en la carga inicial de ${routeEntryKey}`);
    }
  }

  const cssFiles = entry.css || [];
  if (cssFiles.length !== 1) {
    throw new Error(`WEB-M3-BUDGET: se esperaba un CSS global para prerender; actual=${cssFiles.length}`);
  }
  const cssSize = await measureFiles(outDir, cssFiles);
  enforceBudget("CSS global", cssSize, CSS_BUDGET);

  const largestRoute = routeSizes.reduce((largest, current) =>
    current.gzip > largest.gzip ? current : largest
  );
  return {
    html,
    entry: entrySize,
    largestRoute,
    css: cssSize,
    routeChunks: ROUTE_ENTRIES.length,
    manualChunk: manualEntry.file,
  };
}
