import assert from "node:assert/strict";
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, posix } from "node:path";
import test from "node:test";

import { lm2500Path } from "../src/content.js";
import { landingPaths } from "../src/aprende/cursos.js";
import { metadata as landingMetadata } from "../scripts/course-landings.mjs";
import {
  getRouteMetadata,
  publicRoutePaths,
} from "../src/route-metadata.js";
import {
  generateRouteHtml,
  getSameDocumentFragmentIds,
  injectPrerenderedRoot,
  outputFileForRoute,
  renderRouteMetadataFragment,
  SSR_HTML_DOCUMENT_BUDGET,
  SSR_HTML_MATRIX_BUDGET,
  validateHtmlBudgets,
  validatePrerenderMarkup,
} from "../scripts/generate-route-html.mjs";
import { verifyPrerenderedHtmlBuild } from "../scripts/verify-web-m3-build.mjs";

const sampleFixtures = [
  ["muestras/automatizacion-desde-cero/modulo-1", null, "modulo-1.css"],
  ["muestras/autocad/taller", "m1-interfaz.png", "taller.css"],
  ["muestras/diagnostico-tia-portal/led-cpu", null, "muestra.css"],
  ["muestras/diagnostico-tia-portal/bufer", null, "muestra.css"],
  ["muestras/tia-portal-nivel-3/scl-intro", "tia-scl-intro.jpg", "muestra.css"],
  ["muestras/tia-portal-nivel-3/graph-intro", "tia-graph-intro-2.jpg", "muestra.css"],
  ["muestras/tia-portal/enclavamiento", "tia-enclavamiento-2.jpg", "enclavamiento.css"],
  ["muestras/tia-portal/temporizador-ton", "tia-ton.jpg", "enclavamiento.css"],
  ["muestras/tia-portal-nivel-2/entradas-analogicas", "tia-analog-entrada-2.jpg", "entradas-analogicas.css"],
  ["muestras/tia-portal-nivel-2/fb-db-instancia", "tia-fb-3.jpg", "entradas-analogicas.css"],
];
const sampleDirectories = new Set([...sampleFixtures.map(([path]) => posix.dirname(path)), "muestras/s7-300-400", "muestras/solidworks"]);

function templateFor(metadata = getRouteMetadata("/")) {
  return `<!doctype html>
<html lang="es">
  <head>
${renderRouteMetadataFragment(metadata)}
    <link rel="icon" href="/favicon-fixture.png" />
    <link rel="stylesheet" href="/assets/index-fixture-abcd1234.css" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" crossorigin src="/assets/index-fixture-abcd1234.js"></script>
  </body>
</html>`;
}

function prerenderFixture(route, buildYear) {
  return `<a class="skip-link" href="#main-content">Saltar al contenido principal</a>` +
    `<header><nav aria-label="Navegación principal">` +
    `<a href="/">Inicio</a><a href="/servicios">Servicios</a><a href="/cursos">Cursos</a>` +
    `<a href="/app">App</a><a href="/contacto">Contacto</a><a href="${lm2500Path}">Turbina GE LM2500</a></nav></header>` +
    `<main id="main-content"><h1>Contenido técnico de ${route}</h1>` +
    `<p>Diagnóstico industrial, automatización y formación técnica con información útil disponible antes de ejecutar JavaScript.</p>` +
    `<a href="#detalle-tecnico">Ver detalle técnico</a>` +
    `<section id="detalle-tecnico"><h2>Detalle técnico verificable</h2>` +
    `<p>Información semántica suficiente para identificar el destino del enlace incluso sin JavaScript.</p></section>` +
    `<img src="/assets/fixture-body-abcd1234.webp" alt="" width="640" height="480" />` +
    `</main><footer><nav aria-label="Navegación del footer"><a href="/recursos-tecnicos">Recursos</a></nav>` +
    `© ${buildYear} BOJ Automatización y Control</footer>`;
}

async function createGeneratedFixture() {
  const directory = await mkdtemp(join(tmpdir(), "boj-web-m3-ssr-gate-"));
  await writeFile(join(directory, "index.html"), templateFor(), "utf8");
  await mkdir(join(directory, "assets"), { recursive: true });
  await writeFile(join(directory, "assets", "index-fixture-abcd1234.js"), "export {};", "utf8");
  await writeFile(
    join(directory, "assets", "index-fixture-abcd1234.css"),
    'body { background-image: url("./css-fixture-abcd1234.webp"); }',
    "utf8"
  );
  await writeFile(join(directory, "assets", "css-fixture-abcd1234.webp"), "fixture", "utf8");
  await writeFile(join(directory, "assets", "fixture-body-abcd1234.webp"), "fixture", "utf8");
  await writeFile(join(directory, "favicon-fixture.png"), "fixture", "utf8");

  for (const sampleDirectory of sampleDirectories) {
    await cp(
      new URL(`../public/${sampleDirectory}/`, import.meta.url),
      join(directory, sampleDirectory),
      { recursive: true }
    );
  }

  for (const file of ["leccion-movil.css", "leccion-movil.js", "modulo-boj.js", "modulo-boj.css"]) {
    await cp(new URL("../public/muestras/" + file, import.meta.url), join(directory, "muestras", file));
  }

  const lm2500Document = `${lm2500Path.slice(1)}.html`;
  await mkdir(join(directory, "recursos"), { recursive: true });
  await cp(new URL(`../public/${lm2500Document}`, import.meta.url), join(directory, lm2500Document));
  await cp(
    new URL("../public/recursos/lm2500-visor/", import.meta.url),
    join(directory, "recursos", "lm2500-visor"),
    { recursive: true }
  );

  const socialImages = new Set(
    [...publicRoutePaths, "/__boj_not_found__"]
      .map((route) => new URL(getRouteMetadata(route).image).pathname.replace(/^\/+/, ""))
  );
  for (const image of socialImages) {
    const imagePath = join(directory, image);
    await mkdir(dirname(imagePath), { recursive: true });
    await writeFile(imagePath, "fixture", "utf8");
  }

  const generated = await generateRouteHtml(directory, {
    renderRoute: async (route, year) => prerenderFixture(route, year),
    buildYear: 2026,
  });
  await mkdir(join(directory, "aprende"), { recursive: true });
  await writeFile(join(directory, "assets", "Portada-fixture1234.css"), ".gu-demo { display: grid; }", "utf8");
  await writeFile(join(directory, "assets", "Portada-fixture1234.js"), "export {};", "utf8");
  for (const route of landingPaths) {
    const template = templateFor(landingMetadata(route)).replace("</head>",
      '<link rel="stylesheet" href="/assets/Portada-fixture1234.css">\n' +
      '<link rel="modulepreload" href="/assets/Portada-fixture1234.js">\n</head>'
    );
    const markup = prerenderFixture(route, 2026).replace('<section id="detalle-tecnico"', '<section class="gu-demo" id="detalle-tecnico"');
    await writeFile(outputFileForRoute(directory, route), injectPrerenderedRoot(template, route, 2026, markup), "utf8");
  }
  return { directory, generated };
}

test("valida fail-closed cada fragmento propio, único y semántico del SSR completo", () => {
  const valid = prerenderFixture("/servicios", 2026)
    .replace('href="#detalle-tecnico"', 'href="/servicios#detalle-t%C3%A9cnico"')
    .replace('id="detalle-tecnico"', 'id="detalle-técnico"');

  const result = validatePrerenderMarkup(valid, "/servicios");
  assert.deepEqual(result.fragments, ["main-content", "detalle-técnico"]);
  assert.deepEqual(getSameDocumentFragmentIds(valid, "/servicios"), result.fragments);
  assert.ok(result.internalLinks >= 5);

  const differentQuery = valid
    .replace('href="/servicios#detalle-t%C3%A9cnico"', 'href="/servicios?preview=1#ausente"')
    .replace(' id="detalle-técnico"', "");
  assert.deepEqual(getSameDocumentFragmentIds(differentQuery, "/servicios"), ["main-content"]);
  validatePrerenderMarkup(differentQuery, "/servicios");

  const crossDocument = valid
    .replace('href="/servicios#detalle-t%C3%A9cnico"', 'href="/app#destino-remoto"')
    .replace(' id="detalle-técnico"', "");
  assert.deepEqual(getSameDocumentFragmentIds(crossDocument, "/servicios"), ["main-content"]);
  validatePrerenderMarkup(crossDocument, "/servicios");

  assert.throws(
    () => validatePrerenderMarkup(valid.replace('id="detalle-técnico"', 'id="otro-destino"'), "/servicios"),
    /destino #detalle-técnico.*actual=0/
  );
  assert.throws(
    () => validatePrerenderMarkup(
      valid.replace("</section>", '<span id="detalle-técnico">Duplicado semántico</span></section>'),
      "/servicios"
    ),
    /destino #detalle-técnico.*actual=2/
  );
  assert.throws(
    () => validatePrerenderMarkup(
      valid.replace(/<section id="detalle-técnico">[\s\S]*?<\/section>/, '<span id="detalle-técnico"></span>'),
      "/servicios"
    ),
    /semántico insuficiente/
  );
  assert.throws(
    () => validatePrerenderMarkup(valid.replace("#detalle-t%C3%A9cnico", "#"), "/servicios"),
    /fragmento vacío/
  );
  assert.throws(
    () => validatePrerenderMarkup(valid.replace("#detalle-t%C3%A9cnico", "#%E0%A4%A"), "/servicios"),
    /fragmento inválido/
  );
});

test("exige estructura no-JS útil: main identificado, H1 único, navegación y cinco destinos internos", () => {
  const valid = prerenderFixture("/servicios", 2026);
  validatePrerenderMarkup(valid, "/servicios");

  assert.throws(
    () => validatePrerenderMarkup(valid.replace(' id="main-content"', ""), "/servicios"),
    /main#main-content/
  );
  assert.throws(
    () => validatePrerenderMarkup(valid.replace("</h1>", "</h1><h1>Duplicado</h1>"), "/servicios"),
    /exactamente un h1/
  );
  assert.throws(
    () => validatePrerenderMarkup(valid.replace(/<nav\b[\s\S]*?<\/nav>/g, "<div>Navegación removida</div>"), "/servicios"),
    /header|navegación enlazada/
  );
  assert.throws(
    () => validatePrerenderMarkup(
      valid.replace(/<nav\b[\s\S]*?<\/nav>/, '<nav><a href="/">Inicio</a></nav>'),
      "/servicios"
    ),
    /enlaces internos insuficientes/
  );
  assert.throws(
    () => validatePrerenderMarkup(valid.replace("<h1", "<h1 hidden"), "/servicios"),
    /ocultar el h1/
  );
  assert.throws(
    () => validatePrerenderMarkup(valid.replace('id="detalle-tecnico"', 'id="detalle-tecnico" aria-hidden="true"'), "/servicios"),
    /destino #detalle-tecnico está oculto/
  );
  for (const [path] of sampleFixtures) {
    validatePrerenderMarkup(
      valid.replace('href="/contacto"', `href="/${path}"`),
      "/servicios"
    );
  }
  for (const directory of sampleDirectories) {
    assert.throws(
      () => validatePrerenderMarkup(valid.replace('href="/contacto"', `href="/${directory}/otra-leccion"`), "/servicios"),
      /enlace interno sin destino publicable/
    );
  }
  validatePrerenderMarkup(
    valid.replace('href="/contacto"', 'href="/descargas/manual-tecnico.pdf" download'),
    "/servicios"
  );
  assert.throws(
    () => validatePrerenderMarkup(valid.replace("<main", '<!--$?--><template id="B:0"></template><main'), "/servicios"),
    /Suspense/
  );
});

test("aplica presupuestos HTML por documento y para la matriz completa", () => {
  const result = validateHtmlBudgets([
    { label: "a.html", html: "contenido útil" },
    { label: "b.html", html: "otro contenido útil" },
  ]);
  assert.equal(result.count, 2);

  assert.throws(
    () => validateHtmlBudgets([{ label: "grande.html", html: "x".repeat(SSR_HTML_DOCUMENT_BUDGET.raw + 1) }]),
    /grande\.html excede presupuesto HTML/
  );
  const documentSize = Math.min(95_000, SSR_HTML_DOCUMENT_BUDGET.raw - 1);
  const matrix = Array.from({ length: Math.floor(SSR_HTML_MATRIX_BUDGET.raw / documentSize) + 1 }, (_, index) => ({
    label: `${index}.html`,
    html: "x".repeat(documentSize),
  }));
  assert.ok(matrix.reduce((sum, item) => sum + item.html.length, 0) > SSR_HTML_MATRIX_BUDGET.raw);
  assert.throws(() => validateHtmlBudgets(matrix), /matriz \d+\+404 excede presupuesto HTML/);
});

test("verifica 57 rutas, 404, Nivel 0, siete portadas, ocho muestras TIA, el taller AutoCAD y el visor LM2500 con assets, CSP y presupuestos", async () => {
  const { directory, generated } = await createGeneratedFixture();
  try {
    assert.equal(generated.length, 58);
    const verified = await verifyPrerenderedHtmlBuild(directory);
    assert.equal(landingPaths.length, 7);
    assert.equal(verified.files, 83);
    assert.equal(verified.fragments, 116);
    assert.equal(verified.budgets.count, 58);
    assert.equal(verified.csp.generatedFiles, 58);
    assert.equal(verified.csp.inlineScripts, 56);
    assert.equal(verified.csp.hashes, 56);

    const landingPath = outputFileForRoute(directory, landingPaths[0]);
    const landing = await readFile(landingPath, "utf8");
    await rm(landingPath);
    await assert.rejects(verifyPrerenderedHtmlBuild(directory), /faltantes=aprende\//);
    await writeFile(landingPath, landing.replace('class="gu-demo"', 'class="sin-ejercicio"'), "utf8");
    await assert.rejects(verifyPrerenderedHtmlBuild(directory), /Portada inválida/);
    await writeFile(landingPath, landing.replace('<link rel="stylesheet" href="/assets/Portada-fixture1234.css">', ""), "utf8");
    await assert.rejects(verifyPrerenderedHtmlBuild(directory), /Falta el CSS de la portada/);
    await writeFile(landingPath, landing, "utf8");

    const contactoPath = outputFileForRoute(directory, "/contacto");
    const contacto = await readFile(contactoPath, "utf8");
    await rm(contactoPath);
    await assert.rejects(verifyPrerenderedHtmlBuild(directory), /matriz HTML distinta de 57\+404/);
    await writeFile(contactoPath, contacto, "utf8");

    const unexpectedPath = join(directory, "inesperado.html");
    await writeFile(unexpectedPath, contacto, "utf8");
    await assert.rejects(verifyPrerenderedHtmlBuild(directory), /sobrantes=inesperado\.html/);
    await rm(unexpectedPath);

    for (const [sample, image, stylesheet] of sampleFixtures) {
      const folder = posix.dirname(sample);
      const doc = `${sample}.html`;
      const samplePath = join(directory, doc);
      const sampleHtml = await readFile(samplePath, "utf8");
      const message = folder === "muestras/automatizacion-desde-cero" ? "MUESTRA-NIVEL-0:" : folder === "muestras/autocad" ? "MUESTRA-AUTOCAD /muestras/autocad/taller:" : `MUESTRA-TIA /${sample}:`;

      await rm(samplePath);
      await assert.rejects(verifyPrerenderedHtmlBuild(directory), (error) => error.message.includes(`faltantes=${doc}`));
      await writeFile(samplePath, sampleHtml.replace("</body>", "<script>bad()</script></body>"), "utf8");
      await assert.rejects(verifyPrerenderedHtmlBuild(directory), (error) =>
        error.message.startsWith(`${message} scripts externos esperados`)
      );
      await writeFile(samplePath, sampleHtml.replace(`/${folder}/${stylesheet}`, `/${folder}/otra.css`), "utf8");
      await assert.rejects(verifyPrerenderedHtmlBuild(directory), (error) =>
        error.message.startsWith(`${message} se esperaba la hoja de estilos local`)
      );
      await writeFile(samplePath, sampleHtml, "utf8");

      const assets = [`${sample}.js`];
      if (image) assets.push(`${folder}/img/${image}`);
      for (const asset of assets) {
        const assetPath = join(directory, asset);
        const bytes = await readFile(assetPath);
        await rm(assetPath);
        await assert.rejects(verifyPrerenderedHtmlBuild(directory), (error) =>
          error.message === `${message} asset inexistente o vacío /${asset}`
        );
        await writeFile(assetPath, bytes);
      }
    }

    const lm2500FontPath = join(directory, "recursos", "lm2500-visor", "fonts", "newsreader-var.woff2");
    const lm2500Font = await readFile(lm2500FontPath);
    await rm(lm2500FontPath);
    await assert.rejects(verifyPrerenderedHtmlBuild(directory), /LM2500: asset inexistente o vacío/);
    await writeFile(lm2500FontPath, lm2500Font);

    const notFoundPath = join(directory, "404.html");
    const notFound = await readFile(notFoundPath, "utf8");
    await writeFile(
      notFoundPath,
      notFound.replace("</head>", '<meta content="https://www.bojautomatizacion.com/404.html" property="og:url" /></head>'),
      "utf8"
    );
    await assert.rejects(verifyPrerenderedHtmlBuild(directory), /no debe declarar og:url/);
    await writeFile(notFoundPath, notFound, "utf8");

    const bodyAssetPath = join(directory, "assets", "fixture-body-abcd1234.webp");
    await rm(bodyAssetPath);
    await assert.rejects(verifyPrerenderedHtmlBuild(directory), /asset referenciado inexistente/);
    await writeFile(bodyAssetPath, "fixture", "utf8");

    const indexPath = join(directory, "index.html");
    const indexHtml = await readFile(indexPath, "utf8");
    await writeFile(
      indexPath,
      indexHtml.replace("</head>", '<meta content="duplicada" name="description" /></head>'),
      "utf8"
    );
    await assert.rejects(verifyPrerenderedHtmlBuild(directory), /description duplicada/);
    await writeFile(indexPath, indexHtml, "utf8");

    await writeFile(
      indexPath,
      indexHtml.replace("</body>", '<script src="/assets/duplicate.js" type="module"></script></body>'),
      "utf8"
    );
    await assert.rejects(verifyPrerenderedHtmlBuild(directory), /entrypoint SPA/);
    await writeFile(indexPath, indexHtml, "utf8");

    await writeFile(
      indexPath,
      indexHtml.replace("</head>", '<link href="/assets/missing-preload.js" rel="modulepreload" /></head>'),
      "utf8"
    );
    await assert.rejects(verifyPrerenderedHtmlBuild(directory), /asset referenciado inexistente/);
    await writeFile(indexPath, indexHtml, "utf8");

    const stylesheetPath = join(directory, "assets", "index-fixture-abcd1234.css");
    const stylesheet = await readFile(stylesheetPath, "utf8");
    await writeFile(stylesheetPath, 'body { background: url("./missing-css-abcd1234.webp"); }', "utf8");
    await assert.rejects(verifyPrerenderedHtmlBuild(directory), /asset CSS referenciado inexistente/);
    await writeFile(stylesheetPath, stylesheet, "utf8");

    await writeFile(indexPath, indexHtml.replace("</body>", "<script>bad()</script></body>"), "utf8");
    await assert.rejects(verifyPrerenderedHtmlBuild(directory), /CSP-BUILD: script inline no inventariado/);
    await writeFile(indexPath, indexHtml, "utf8");

    const appPath = outputFileForRoute(directory, "/app");
    const appHtml = await readFile(appPath, "utf8");
    await writeFile(
      appPath,
      appHtml.replace("</body>", `<!--${"x".repeat(SSR_HTML_DOCUMENT_BUDGET.raw)}--></body>`),
      "utf8"
    );
    await assert.rejects(verifyPrerenderedHtmlBuild(directory), /app\.html excede presupuesto HTML/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
