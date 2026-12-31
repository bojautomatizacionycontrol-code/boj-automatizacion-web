import { readRuntimeAppSource } from "./helpers/runtime-app-source.mjs";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";

import { readBrowserRoute } from "../src/routes/browser-route.js";
import { lm2500Path } from "../src/content.js";
import {
  getRouteMetadata,
  indexableRoutePaths,
  publicRoutePaths,
  routeMetadata,
  SITE_ORIGIN,
} from "../src/route-metadata.js";
import {
  generateRouteHtml,
  extractPrerenderedMarkup,
  injectRouteMetadata,
  injectPrerenderedRoot,
  normalizeRootTemplate,
  outputFileForRoute,
  renderRouteMetadataFragment,
  ROOT_SHELL,
  ROUTE_METADATA_END,
  ROUTE_METADATA_START,
  validateBuiltAssets,
  validatePrerenderMarkup,
  validatePrerenderedRouteHtml,
  validateRouteHtml,
} from "../scripts/generate-route-html.mjs";
import { serializeJsonLd as serializeBuildJsonLd } from "../scripts/csp-policy.mjs";
import { serializeJsonLd as serializeClientJsonLd } from "../src/json-ld.js";
import {
  getRouteFamily,
  routeFamilies,
  routeFamilyByPath,
} from "../src/routes/route-families.js";

const sitemapSource = await readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8");
const appSource = await readRuntimeAppSource();
const vercelConfig = JSON.parse(await readFile(new URL("../vercel.json", import.meta.url), "utf8"));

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
    `<a href="/">BOJ</a><a href="/servicios">Servicios</a><a href="/cursos">Cursos</a>` +
    `<a href="/app">App</a><a href="/contacto">Contacto</a></nav></header>` +
    `<main id="main-content"><h1>Contenido técnico de ${route}</h1>` +
    `<p>Diagnóstico industrial, automatización y formación técnica con información útil disponible antes de ejecutar JavaScript.</p></main>` +
    `<footer>© ${buildYear} BOJ Automatización y Control</footer>`;
}

test("inventaría 56 rutas indexables y una ruta transaccional noindex", () => {
  assert.equal(indexableRoutePaths.length, 56);
  assert.equal(publicRoutePaths.length, 57);
  assert.equal(new Set(indexableRoutePaths).size, 56);
  assert.equal(new Set(publicRoutePaths).size, 57);
  assert.ok(!publicRoutePaths.includes("/inicio"));
  assert.ok(publicRoutePaths.includes("/gracias"));
  assert.equal(getRouteMetadata("/gracias").robots, "noindex, follow");

  const sitemapRoutes = [...sitemapSource.matchAll(/<loc>(.*?)<\/loc>/g)]
    .map((match) => new URL(match[1]).pathname)
    .sort();
  assert.deepEqual(sitemapRoutes, [...indexableRoutePaths, lm2500Path].sort());
});

test("produce metadata original completa y canonical propio para cada ruta", () => {
  for (const route of publicRoutePaths) {
    const metadata = getRouteMetadata(route);
    assert.equal(metadata.route, route);
    assert.ok(metadata.title.length > 10, route);
    assert.ok(metadata.description.length > 20, route);
    assert.equal(metadata.canonical, `${SITE_ORIGIN}${route === "/" ? "/" : route}`);
    assert.equal(metadata.robots, route === "/gracias" ? "noindex, follow" : "index, follow");
    assert.ok(["es", "en", "pt-BR"].includes(metadata.lang));
    assert.ok(!metadata.canonical.includes("vercel.app"));
    if (route !== "/") assert.notEqual(metadata.canonical, `${SITE_ORIGIN}/`);
  }

  assert.deepEqual(routeMetadata["/"], routeMetadata["/inicio"]);
});

test("limita hreflang a los catorce grupos comerciales realmente equivalentes", () => {
  const localizedRoutes = publicRoutePaths.filter((route) => getRouteMetadata(route).alternates.length > 0);
  assert.equal(localizedRoutes.length, 42);

  for (const route of localizedRoutes) {
    const alternates = getRouteMetadata(route).alternates;
    assert.deepEqual(alternates.map(({ hreflang }) => hreflang), ["es", "en", "pt-BR", "x-default"]);
    assert.equal(new Set(alternates.map(({ href }) => href)).size, 3);
    for (const { href } of alternates) {
      const alternateRoute = new URL(href).pathname;
      assert.equal(getRouteMetadata(alternateRoute).alternates.length, 4);
    }
  }

  for (const route of ["/privacidad", "/terminos", "/licencias", "/reembolsos", "/recursos-tecnicos"]) {
    assert.deepEqual(getRouteMetadata(route).alternates, []);
  }
  for (const paths of [
    ["/cursos/tia-portal", "/en/courses/tia-portal", "/pt/cursos/tia-portal"],
    ["/cursos/tia-portal-nivel-2", "/en/courses/tia-portal-level-2", "/pt/cursos/tia-portal-nivel-2"],
    ["/cursos/tia-portal-nivel-3", "/en/courses/tia-portal-level-3", "/pt/cursos/tia-portal-nivel-3"],
    ["/cursos/diagnostico-tia-portal", "/en/courses/tia-portal-diagnostics", "/pt/cursos/diagnostico-tia-portal"],
    ["/cursos/autocad", "/en/courses/autocad", "/pt/cursos/autocad"],
  ]) {
    for (const route of paths) {
      assert.deepEqual(
        getRouteMetadata(route).alternates.map(({ href }) => new URL(href).pathname),
        [...paths, paths[0]],
        route
      );
    }
  }
});

test("cada ficha de AutoCAD anuncia el material en español y utiliza la portada del curso", () => {
  const languages = [/español/, /Spanish/, /espanhol/];
  for (const [index, route] of routeFamilies.courseAutocad.entries()) {
    const entry = getRouteMetadata(route);
    assert.match(entry.title, /AutoCAD.*2D.*USD 29/);
    assert.match(entry.description, languages[index]);
    assert.match(entry.description, /30.*73.*19.*DWG/);
    assert.equal(entry.image, SITE_ORIGIN + "/og-autocad-1200x630.jpg");
    const catalog = getRouteMetadata(route.slice(0, route.lastIndexOf("/")));
    assert.match(catalog.title, /SolidWorks.*AutoCAD/);
    assert.match(catalog.description, /SolidWorks.*AutoCAD/);
  }
});

test("limita Course y Offer a las fichas de diagnóstico y valida sus precios y enlaces de Hotmart", () => {
  const diagnosisRoutes = new Set(["/cursos/diagnostico-tia-portal", "/en/courses/tia-portal-diagnostics", "/pt/cursos/diagnostico-tia-portal"]);
  const courseRoutes = new Set([
    ...diagnosisRoutes,
    "/cursos/s7-300-400",
    "/en/courses/s7-300-400",
    "/pt/cursos/s7-300-400",
  ]);
  for (const route of indexableRoutePaths) {
    const jsonLd = getRouteMetadata(route).jsonLd;
    assert.equal(jsonLd["@context"], "https://schema.org");
    assert.ok(Array.isArray(jsonLd["@graph"]));
    assert.doesNotMatch(JSON.stringify(jsonLd), /aggregateRating|review|certification/);
    assert.ok(jsonLd["@graph"].some((node) => node["@type"] === "WebPage"));
    if (courseRoutes.has(route)) {
      const course = jsonLd["@graph"].find((node) => node["@type"] === "Course");
      assert.equal(course.offers.price, "49");
      assert.equal(course.offers.priceCurrency, "USD");
      assert.deepEqual(course.inLanguage, diagnosisRoutes.has(route) ? "es" : ["es", "pt-BR"]);
      assert.equal(course.offers.url, diagnosisRoutes.has(route)
        ? "https://pay.hotmart.com/V108983801S"
        : "https://pay.hotmart.com/P106348963R?off=srrm5ewf");
    } else {
      assert.doesNotMatch(JSON.stringify(jsonLd), /"Offer"|"Course"/);
    }
  }

  const homeGraph = getRouteMetadata("/").jsonLd["@graph"];
  const owner = homeGraph.find((node) => node["@id"] === `${SITE_ORIGIN}/#owner`);
  const brand = homeGraph.find((node) => node["@id"] === `${SITE_ORIGIN}/#brand`);
  assert.equal(homeGraph.find((node) => node["@id"] === `${SITE_ORIGIN}/#seller`), undefined);
  assert.equal(owner["@type"], "Person");
  assert.equal(owner.name, "Walter Adrián Boj");
  assert.equal(owner.taxID, "20-36838884-0");
  assert.equal(owner.address.streetAddress, "Marcos Paz 913");
  assert.deepEqual(owner.sameAs, ["https://www.linkedin.com/in/adrianboj4/"]);
  assert.equal(brand.name, "BOJ Automatización y Control");
  assert.deepEqual(brand.sameAs, ["https://linktr.ee/bojautomatizacionycontrol"]);
  assert.ok(homeGraph.some((node) => node["@type"] === "WebSite"));

  for (const route of ["/app", "/en/app", "/pt/app"]) {
    assert.deepEqual(
      getRouteMetadata(route).jsonLd["@graph"].map((node) => node["@type"]),
      ["WebPage"],
    );
  }

  for (const route of courseRoutes) {
    const course = getRouteMetadata(route).jsonLd["@graph"].find((node) => node["@type"] === "Course");
    assert.deepEqual(course.provider, { "@id": `${SITE_ORIGIN}/#owner` });
    assert.equal(course.instructor, undefined);
    assert.deepEqual(course.hasCourseInstance, {
      "@type": "CourseInstance",
      instructor: { "@id": `${SITE_ORIGIN}/#owner` },
    });
    assert.deepEqual(course.offers.seller, { "@id": `${SITE_ORIGIN}/#owner` });
  }

  for (const route of ["/privacidad", "/terminos", "/licencias", "/reembolsos"]) {
    assert.deepEqual(getRouteMetadata(route).jsonLd["@graph"].map((node) => node["@type"]), ["WebPage"]);
  }
  assert.equal(getRouteMetadata("/gracias").jsonLd, null);
});

test("genera 57 HTML prerenderizados y 404 con el mismo entrypoint hidratable", async () => {
  const directory = await mkdtemp(join(tmpdir(), "boj-route-html-"));
  try {
    await writeFile(join(directory, "index.html"), templateFor(), "utf8");
    await mkdir(join(directory, "assets"), { recursive: true });
    await writeFile(join(directory, "assets", "index-fixture-abcd1234.js"), "export {};", "utf8");
    await writeFile(join(directory, "assets", "index-fixture-abcd1234.css"), "body {}", "utf8");
    await writeFile(join(directory, "favicon-fixture.png"), "fixture", "utf8");
    const socialImages = new Set(
      [...publicRoutePaths, "/__boj_not_found__"]
        .map((route) => new URL(getRouteMetadata(route).image).pathname.replace(/^\/+/, ""))
    );
    for (const image of socialImages) {
      const imagePath = join(directory, image);
      await mkdir(dirname(imagePath), { recursive: true });
      await writeFile(imagePath, "fixture", "utf8");
    }
    const buildYear = 2026;
    const generated = await generateRouteHtml(directory, {
      renderRoute: async (route, year) => prerenderFixture(route, year),
      buildYear,
    });
    assert.equal(generated.length, 58);

    for (const route of publicRoutePaths) {
      const html = await readFile(outputFileForRoute(directory, route), "utf8");
      const metadata = getRouteMetadata(route);
      validatePrerenderedRouteHtml(html, metadata, route, buildYear);
      assert.equal(extractPrerenderedMarkup(html, route, buildYear), prerenderFixture(route, buildYear));
      assert.match(html, new RegExp(`data-boj-route="${route.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));
      assert.match(html, /src="\/assets\/index-fixture-abcd1234\.js"/);
    }

    const notFound = await readFile(join(directory, "404.html"), "utf8");
    validatePrerenderedRouteHtml(
      notFound,
      getRouteMetadata("/__boj_not_found__"),
      "/__boj_not_found__",
      buildYear
    );
    assert.match(notFound, /<meta name="robots" content="noindex, follow" \/>/);
    assert.doesNotMatch(notFound, /rel="canonical"|data-boj-route-alternate|boj-route-jsonld/);

    const firstPass = await Promise.all(generated.map((path) => readFile(path, "utf8")));
    const regenerated = await generateRouteHtml(directory, {
      renderRoute: async (route, year) => prerenderFixture(route, year),
      buildYear,
    });
    const secondPass = await Promise.all(regenerated.map((path) => readFile(path, "utf8")));
    assert.deepEqual(secondPass, firstPass);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("mapea las 57 rutas públicas a chunks exactos y reserva compliance para el 404", () => {
  const mappedPublicRoutes = Object.keys(routeFamilyByPath)
    .filter((route) => route !== "/inicio")
    .sort();
  assert.deepEqual(mappedPublicRoutes, [...publicRoutePaths].sort());
  assert.deepEqual(
    Object.fromEntries(Object.entries(routeFamilies).map(([family, routes]) => [family, routes.length])),
    { home: 4, services: 6, copilot: 3, coursesIndex: 3, courseLevelZero: 1, courseS7: 3, courseTia: 3, courseTiaLevelTwo: 3, courseTiaLevelThree: 3, courseTiaDiagnosis: 3, courseSolidworks: 3, courseAutocad: 3, app: 3, resources: 9, compliance: 8 }
  );
  for (const [route, family] of Object.entries(routeFamilyByPath)) {
    assert.equal(getRouteFamily(route), family, route);
  }
  for (const route of ["/__boj_not_found__", "/cursos/desconocido", "/en/courses/unknown", "/recursos-tecnicos/desconocido"]) {
    assert.equal(getRouteFamily(route), "compliance", route);
  }
});

test("serializa JSON-LD igual en prerender y navegación cliente", () => {
  for (const route of [...publicRoutePaths, "/__boj_not_found__"]) {
    const jsonLd = getRouteMetadata(route).jsonLd;
    if (jsonLd) assert.equal(serializeClientJsonLd(jsonLd), serializeBuildJsonLd(jsonLd), route);
  }
  const unsafe = { value: "</script><script>alert(1)</script>" };
  assert.equal(serializeClientJsonLd(unsafe), serializeBuildJsonLd(unsafe));
  assert.doesNotMatch(serializeClientJsonLd(unsafe), /</);
});

test("rechaza root inútil, fallback de Suspense y contenido inline incompatible con CSP", () => {
  const validMarkup = prerenderFixture("/app", 2026);
  validatePrerenderMarkup(validMarkup, "/app");
  const html = injectPrerenderedRoot(templateFor(), "/app", 2026, validMarkup);
  assert.equal(normalizeRootTemplate(html), templateFor());

  assert.throws(() => validatePrerenderMarkup("", "/app"), /markup vacío/);
  assert.throws(
    () => validatePrerenderMarkup(validMarkup.replace("<main", '<div class="route-loading"></div><main'), "/app"),
    /Suspense/
  );
  assert.throws(
    () => validatePrerenderMarkup(validMarkup.replace("<main", '<!--$!--><template data-msg="suspended"></template><main'), "/app"),
    /Suspense/
  );
  assert.throws(
    () => validatePrerenderMarkup(validMarkup.replace("<h1", '<h1 style="color:red"'), "/app"),
    /estilo inline/
  );
  assert.throws(
    () => validatePrerenderMarkup(validMarkup.replace("</main>", "<script>bad()</script></main>"), "/app"),
    /script inline/
  );
  assert.throws(
    () => validatePrerenderMarkup(validMarkup.replace(/<h1[\s\S]*?<\/h1>/, ""), "/app"),
    /h1/
  );
  validatePrerenderMarkup(
    validMarkup.replace("</main>", '<img src="/assets/fixture.webp" alt="" width="640" height="480" /></main>'),
    "/app"
  );
  assert.throws(
    () => validatePrerenderMarkup(validMarkup.replace("</main>", '<img src="/assets/fixture.webp" alt="" height="480" /></main>'), "/app"),
    /sin width intrínseco válido/
  );
  assert.throws(
    () => validatePrerenderMarkup(validMarkup.replace("</main>", '<img src="/assets/fixture.webp" alt="" width="640" height="0" /></main>'), "/app"),
    /sin height intrínseco válido/
  );
});

test("los controles negativos rechazan metadata raíz, lang, duplicados y JSON-LD corruptos", () => {
  const metadata = getRouteMetadata("/en/app");
  const valid = injectRouteMetadata(templateFor(), metadata);
  validateRouteHtml(valid, metadata);

  assert.throws(
    () => validateRouteHtml(valid.replace(metadata.canonical, `${SITE_ORIGIN}/`), metadata),
    /canonical|og:url/
  );
  assert.throws(() => validateRouteHtml(valid.replace('lang="en"', 'lang="es"'), metadata), /lang/);
  assert.throws(
    () => validateRouteHtml(valid.replace("</head>", '<meta name="description" content="duplicada" /></head>'), metadata),
    /description duplicada/
  );
  assert.throws(
    () => validateRouteHtml(valid.replace('"@context":"https://schema.org"', '"@context":INVALID'), metadata),
    /JSON/
  );
  assert.throws(
    () => validateRouteHtml(valid.replace(/<script type="module"[^>]*><\/script>/, ""), metadata),
    /entrypoint SPA/
  );
  assert.throws(
    () => validateRouteHtml(valid.replace("</body>", '<script type="module" src="/assets/duplicate.js"></script></body>'), metadata),
    /entrypoint SPA/
  );
  assert.throws(
    () => validateRouteHtml(valid.replace(/\s*<link rel="alternate"[^>]+data-boj-route-alternate \/>/, ""), metadata),
    /hreflang/
  );

  const thanksMetadata = getRouteMetadata("/gracias");
  const thanks = injectRouteMetadata(templateFor(), thanksMetadata);
  assert.throws(
    () => validateRouteHtml(thanks.replace("noindex, follow", "index, follow"), thanksMetadata),
    /robots/
  );
});

test("rechaza assets compilados faltantes y entrypoints duplicados", async () => {
  const directory = await mkdtemp(join(tmpdir(), "boj-route-assets-"));
  try {
    await mkdir(join(directory, "assets"), { recursive: true });
    await writeFile(join(directory, "assets", "index-fixture-abcd1234.js"), "export {};", "utf8");
    await writeFile(join(directory, "assets", "index-fixture-abcd1234.css"), "body {}", "utf8");
    await writeFile(join(directory, "favicon-fixture.png"), "fixture", "utf8");
    await writeFile(join(directory, "og-institutional-1200x630.jpg"), "fixture", "utf8");
    const valid = templateFor();
    await validateBuiltAssets(valid, directory);
    await assert.rejects(
      validateBuiltAssets(valid.replace("/assets/index-fixture-abcd1234.css", "/assets/missing.css"), directory),
      /asset referenciado inexistente/
    );
    await assert.rejects(
      validateBuiltAssets(valid.replace("</body>", '<script type="module" src="/assets/duplicate.js"></script></body>'), directory),
      /único entrypoint/
    );
    await assert.rejects(
      validateBuiltAssets(valid.replace(ROOT_SHELL, '<div id="root"><main><img src="/assets/missing-body-abcd1234.webp" alt="" /></main></div>'), directory),
      /asset referenciado inexistente/
    );
    for (const invalidReference of [
      "assets/relative-abcd1234.webp",
      "https://cdn.example.com/external.webp",
      "data:image/webp;base64,AAAA",
      "/src/assets/source.webp",
      "/.prerender/leak.webp",
      "undefined",
    ]) {
      await assert.rejects(
        validateBuiltAssets(
          valid.replace(ROOT_SHELL, `<div id="root"><main><img src="${invalidReference}" alt="" /></main></div>`),
          directory
        ),
        /asset relativo|asset no publicable|asset vacía/
      );
    }
    await assert.rejects(
      validateBuiltAssets(
        valid.replace(ROOT_SHELL, '<div id="root"><main><picture><source srcset="/assets/index-fixture-abcd1234.css 1x, assets/relative.webp 2x" /></picture></main></div>'),
        directory
      ),
      /asset relativo/
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("la SPA consume el manifiesto y Vercel prioriza archivos limpios sin catch-all", () => {
  assert.match(appSource, /getRouteMetadata\(route\)/);
  assert.doesNotMatch(appSource, /const routeMeta\s*=/);
  assert.equal(vercelConfig.cleanUrls, true);
  assert.equal(vercelConfig.trailingSlash, false);
  assert.equal("rewrites" in vercelConfig, false);
  assert.deepEqual(vercelConfig.redirects, [
    { source: "/ig", destination: "https://www.bojautomatizacion.com/cursos/tia-portal?utm_source=instagram&utm_medium=organic_social&utm_campaign=tia_n1_bio_ig", permanent: false },
    { source: "/tt", destination: "https://www.bojautomatizacion.com/cursos/tia-portal?utm_source=tiktok&utm_medium=organic_social&utm_campaign=tia_n1_bio_tt", permanent: false },
    { source: "/inicio", destination: "/", permanent: true },
    { source: "/contact", destination: "/contacto", permanent: true },
    { source: "/servicios/copiloto-de-turbinas", destination: "/servicios/turbine-assistant", permanent: true },
    { source: "/en/services/turbine-copilot", destination: "/en/services/turbine-assistant", permanent: true },
    { source: "/pt/servicos/copiloto-de-turbinas", destination: "/pt/servicos/turbine-assistant", permanent: true },
    {
      source: "/(.*)",
      has: [{ type: "host", value: "bojautomatizacion.com" }],
      destination: "https://www.bojautomatizacion.com/$1",
      permanent: true,
    },
  ]);
  assert.equal((templateFor().match(new RegExp(ROUTE_METADATA_START, "g")) || []).length, 1);
  assert.equal((templateFor().match(new RegExp(ROUTE_METADATA_END, "g")) || []).length, 1);
});

test("Turbine Assistant mantiene los antiguos enlaces en la SPA sin duplicar páginas indexables", () => {
  const redirects = vercelConfig.redirects.filter(({ destination }) => destination.endsWith("/turbine-assistant"));
  assert.equal(redirects.length, 3);
  for (const { source, destination } of redirects) {
    assert.equal(publicRoutePaths.includes(source), false);
    assert.ok(indexableRoutePaths.includes(destination));
    assert.doesNotMatch(sitemapSource, new RegExp(source));
    const metadata = getRouteMetadata(destination);
    assert.match(metadata.title, /^Turbine Assistant /);
    assert.match(metadata.description, /3D.*P&ID.*tag/i);
    const updates = [];
    const state = { id: 5 };
    const history = { state, replaceState: (...args) => updates.push(args) };
    const location = { pathname: source + "/", search: "?utm_source=boletin", hash: "#demo" };
    assert.equal(readBrowserRoute({ location, history }), destination);
    location.pathname = destination;
    assert.equal(readBrowserRoute({ location, history }), destination);
    assert.deepEqual(updates, [[state, "", destination + "?utm_source=boletin#demo"]]);
  }
});
