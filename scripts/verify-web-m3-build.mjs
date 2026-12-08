import { readFile, readdir, stat } from "node:fs/promises";
import { join, posix, relative } from "node:path";
import { gzipSync } from "node:zlib";

import { lm2500Path, tiaLevelTwoSamplePath } from "../src/content.js";
import { getRouteMetadata, publicRoutePaths } from "../src/route-metadata.js";
import { tiaSamplePath } from "../src/routes/course-tia-content.js";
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
  "src/routes/course-s7.jsx",
  "src/routes/course-tia.jsx",
  "src/routes/course-tia-level-two.jsx",
  "src/routes/course-solidworks.jsx",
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
const TIA_SAMPLE_STEM = tiaSamplePath.slice(1);
const TIA_SAMPLE_DIRECTORY = posix.dirname(TIA_SAMPLE_STEM);
const TIA_SAMPLE_HTML = `${TIA_SAMPLE_STEM}.html`;
const TIA_SAMPLE_SCRIPT = `${TIA_SAMPLE_STEM}.js`;
const TIA_SAMPLE_STYLE = `${TIA_SAMPLE_STEM}.css`;
const TIA_SAMPLE_IMAGES = Object.freeze([
  `${TIA_SAMPLE_DIRECTORY}/img/tia-enclavamiento.jpg`,
  `${TIA_SAMPLE_DIRECTORY}/img/tia-enclavamiento-2.jpg`,
]);
const TIA_LEVEL_TWO_SAMPLE_STEM = tiaLevelTwoSamplePath.slice(1);
const TIA_LEVEL_TWO_SAMPLE_DIRECTORY = posix.dirname(TIA_LEVEL_TWO_SAMPLE_STEM);
const TIA_LEVEL_TWO_SAMPLE_HTML = `${TIA_LEVEL_TWO_SAMPLE_STEM}.html`;
const TIA_LEVEL_TWO_SAMPLE_IMAGES = [
  `${TIA_LEVEL_TWO_SAMPLE_DIRECTORY}/img/tia-analog-entrada.jpg`,
  `${TIA_LEVEL_TWO_SAMPLE_DIRECTORY}/img/tia-analog-entrada-2.jpg`,
];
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
  name, documentPath, scriptPath, stylePath, referencedAssets, licenseFiles = [], externalStyles = [],
}) {
  const html = await readFile(join(outDir, documentPath), "utf8");
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  const scriptSrc = scripts[0]?.[1].match(/\ssrc\s*=\s*(["'])(.*?)\1/i)?.[2];
  if (scripts.length !== 1 || scriptSrc !== `/${scriptPath}` || scripts[0][2].trim()) {
    throw new Error(`${name}: se esperaba únicamente el script externo /${scriptPath}`);
  }
  if (/<(?:style|iframe|object|embed)\b|<[a-z][^>]*\s(?:style|on[a-z]+)\s*=/i.test(html)) {
    throw new Error(`${name}: estilos, manejadores inline y contenido embebido prohibidos por CSP`);
  }
  const stylesheetHrefs = [...html.matchAll(/<link\b[^>]*\shref\s*=\s*(["'])(.*?)\1[^>]*>/gi)]
    .filter(([tag]) => /\srel\s*=\s*(["'])stylesheet\1/i.test(tag))
    .map((match) => match[2]);
  const localStyle = `/${stylePath}`;
  if (!stylesheetHrefs.includes(localStyle) || stylesheetHrefs.some((href) =>
    href !== localStyle && !externalStyles.some((origin) => href.startsWith(`${origin}/`))
  )) {
    throw new Error(`${name}: se esperaba la hoja de estilos local y solo orígenes de estilos permitidos por CSP`);
  }
  for (const path of [scriptPath, stylePath, ...referencedAssets, ...licenseFiles]) {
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
    TIA_SAMPLE_HTML,
    TIA_LEVEL_TWO_SAMPLE_HTML,
    LM2500_HTML,
  ]);
  const actualPaths = new Set(await collectHtmlFiles(outDir));
  const missing = [...expectedPaths].filter((filePath) => !actualPaths.has(filePath));
  const unexpected = [...actualPaths].filter((filePath) => !expectedPaths.has(filePath));
  if (missing.length || unexpected.length || actualPaths.size !== expectedPaths.size) {
    throw new Error(
      `PRERENDER-BUILD: matriz HTML distinta de ${publicRoutePaths.length}+404+2 muestras TIA+visor LM2500; ` +
      `actual=${actualPaths.size} faltantes=${missing.join(",") || "0"} ` +
      `sobrantes=${unexpected.join(",") || "0"}`
    );
  }

  await verifyStandaloneDocument(outDir, {
    name: "MUESTRA-TIA",
    documentPath: TIA_SAMPLE_HTML,
    scriptPath: TIA_SAMPLE_SCRIPT,
    stylePath: TIA_SAMPLE_STYLE,
    referencedAssets: TIA_SAMPLE_IMAGES,
    externalStyles: CSP_SOURCE_INVENTORY.externalStyles,
  });
  await verifyStandaloneDocument(outDir, {
    name: "MUESTRA-TIA-NIVEL-2",
    documentPath: TIA_LEVEL_TWO_SAMPLE_HTML,
    scriptPath: `${TIA_LEVEL_TWO_SAMPLE_STEM}.js`,
    stylePath: `${TIA_LEVEL_TWO_SAMPLE_STEM}.css`,
    referencedAssets: TIA_LEVEL_TWO_SAMPLE_IMAGES,
    externalStyles: CSP_SOURCE_INVENTORY.externalStyles,
  });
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
  const manualConsumers = ["src/routes/course-s7.jsx", "src/routes/course-solidworks.jsx"];
  for (const routeEntryKey of manualConsumers) {
    const routeEntry = requireRecord(manifest, routeEntryKey);
    const defersDirectly = routeEntry.dynamicImports?.includes(manualEntryKey);
    const defersThroughSharedLoader = routeEntry.imports?.some((importedKey) =>
      manifest[importedKey]?.dynamicImports?.includes(manualEntryKey)
    );
    if (!manualEntry.isDynamicEntry || (!defersDirectly && !defersThroughSharedLoader)) {
      throw new Error(`WEB-M3-BUDGET: ManualFlipbook debe permanecer diferido en ${routeEntryKey}`);
    }
    if (collectStaticFiles(manifest, routeEntryKey).has(manualEntry.file)) {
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
