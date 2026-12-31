import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { readRuntimeAppSource, readRuntimeStylesSource } from "./helpers/runtime-app-source.mjs";
import assert from "node:assert/strict";
import { access, readFile, readdir } from "node:fs/promises";
import test from "node:test";
import { tiaLevelOnePrice, tiaLevelTwoPrice, tiaLevelThreePrice, tiaDiagnosisPrice } from "../src/content.js";
import { getTiaCheckoutUrl, tiaLevelOne, tiaPreviewAnchors } from "../src/routes/course-tia-content.js";
import { tiaDiagnosis } from "../src/routes/course-tia-diagnosis-content.js";
import { tiaLevelThree } from "../src/routes/course-tia-level-three-content.js";
import { tiaLevelTwo } from "../src/routes/course-tia-level-two-content.js";
import { tiaLevelOneSamples, tiaLevelTwoSamples, tiaLevelThreeSamples, tiaDiagnosisSamples, tiaSampleMobileStylesheet } from "../src/routes/course-tia-samples.js";

const appSource = await readRuntimeAppSource();
const [tiaSource, tiaLevelTwoSource, tiaLevelThreeSource, tiaSharedSource] = await Promise.all(
  ["course-tia.jsx", "course-tia-level-two.jsx", "course-tia-level-three.jsx", "course-tia-shared.jsx"].map((file) =>
    readFile(new URL("../src/routes/" + file, import.meta.url), "utf8")
  )
);
const stylesSource = await readRuntimeStylesSource();

const sourceBetween = (startMarker, endMarker) => {
  const start = appSource.indexOf(startMarker);
  const end = appSource.indexOf(endMarker, start);
  assert.notEqual(start, -1, `No se encontró el inicio: ${startMarker}`);
  assert.notEqual(end, -1, `No se encontró el final: ${endMarker}`);
  return appSource.slice(start, end);
};

test("las tarjetas de TIA coinciden con los módulos, las lecciones y la guía de cada curso", async (t) => {
  const server = await createServer({ logLevel: "silent", server: { middlewareMode: true, hmr: false } });
  t.after(() => server.close());
  const { default: Courses } = await server.ssrLoadModule("/src/routes/courses-index.jsx");
  const expected = [
    [tiaLevelOne, 23, 6, "V18 o superior", "S7-1200 · 1214C", 46, tiaLevelOnePrice],
    [tiaLevelTwo, 22, 7, "V18", "S7-1200 · 1214C", 44, tiaLevelTwoPrice],
    [tiaLevelThree, 22, 8, "V20", "S7-1500 · 1511-1 PN", 35, tiaLevelThreePrice],
    [tiaDiagnosis, 20, 7, "V20", "S7-1200 / S7-1500", 47, tiaDiagnosisPrice],
  ];
  for (const [language, route] of Object.entries({ es: "/cursos", en: "/en/courses", pt: "/pt/cursos" })) {
    const html = renderToStaticMarkup(createElement(Courses, { route })).replaceAll("\u00a0", " ");
    const cards = [...html.matchAll(/<dl class="tia-card-data">([\s\S]*?)<\/dl>/g)];
    assert.equal(cards.length, expected.length);
    for (const [i, [course, lessons, modules, version, cpu, pages, price]] of expected.entries()) {
      const data = [...cards[i][1].matchAll(/<dd>([^<]+)<\/dd>/g)].map(([, value]) => value);
      const copy = course[language];
      assert.equal(copy.blocks.length, modules);
      assert.equal(copy.blocks.flatMap(([, items]) => items).length, lessons);
      assert.ok(copy.pdfIntro.includes(String(pages)));
      const localized = i === 0 ? { en: "V18 or later", pt: "V18 ou superior" }[language] : null;
      assert.deepEqual(data, [String(lessons), String(modules), localized || version, cpu,
        pages + (language === "en" ? " pages" : " páginas"), price]);
    }
    if (language === "es") {
      assert.match(html, /Nivel 1 · Fundamentos de LAD/);
      assert.match(html, /Nivel 2 · Analógicas, bloques FC\/FB y secuencias/);
      assert.match(html, /Nivel 3 · SCL, GRAPH y puesta en marcha/);
    }
  }
});

test("cada nivel de TIA Portal tiene precio y checkout independientes", () => {
  const checkout = "https://pay.hotmart.com/P000000000A?off=qa-only";
  assert.equal(getTiaCheckoutUrl(checkout), checkout);
  assert.equal(getTiaCheckoutUrl(undefined), null);
  assert.equal(getTiaCheckoutUrl("not a URL"), null);
  assert.equal(getTiaCheckoutUrl("https://pay.hotmart.com/"), null);
  assert.equal(getTiaCheckoutUrl("https://pay.hotmart.com.example.org/fake"), null);
  assert.equal(tiaLevelOnePrice, "USD 29");
  assert.equal(tiaLevelTwoPrice, "USD 29");
  assert.equal(tiaPreviewAnchors.levelTwo, "tia-nivel-2");
  assert.equal(tiaLevelThreePrice, "USD 49");
  assert.equal(tiaDiagnosisPrice, "USD 49");
  const checkouts = [
    [tiaLevelThreeSource, "VITE_TIA_LEVEL_THREE_CHECKOUT_URL", "tiaLevelThreePrice"],
    [tiaSource, "VITE_TIA_LEVEL_ONE_CHECKOUT_URL", "tiaLevelOnePrice"],
    [tiaLevelTwoSource, "VITE_TIA_LEVEL_TWO_CHECKOUT_URL", "tiaLevelTwoPrice"],
  ];
  for (const [route, environmentVariable, price] of checkouts) {
    const configured = [...route.matchAll(/getTiaCheckoutUrl\(import\.meta\.env\.(VITE_[A-Z0-9_]+)\)/g)];
    assert.deepEqual(configured.map(([, name]) => name), [environmentVariable]);
    assert.ok(route.includes("price: " + price + ","));
    assert.match(route, /<CourseTiaPage\s+course=\{course\}/);
    assert.doesNotMatch(route, /CourseWaitlist|sendContactRequest|course-waitlist|pay\.hotmart\.com/);
  }
  assert.match(tiaSource, /id=\{anchors\.levelTwo\}[\s\S]*?href=\{tiaLevelTwoPaths\[language\]\}/);
  assert.doesNotMatch(tiaSource, /tiaLevelTwoSamples|<CourseTiaLevelTwo/);
  assert.doesNotMatch(tiaLevelTwoSource, /tiaLevelOneSamples/);
  assert.match(tiaSharedSource, /<CoursePurchaseStrip copy=\{copy\} price=\{course\.price\} checkoutUrl=\{course\.checkoutUrl\} language=\{language\}/);
  assert.equal((tiaSharedSource.match(/<a[^>]*tia-purchase-action[^>]*href=\{checkoutUrl\}/g) ?? []).length, 1);
  assert.match(tiaSharedSource, /checkoutUrl && <p>\{copy\.paymentOptions \|\| paymentOptions\[language\]\}<\/p>/);
  for (const [language, label] of [["es", "Al contado"], ["en", "Pay in full"], ["pt", "À vista"]]) {
    assert.equal(tiaLevelOne[language].payment, label);
    assert.equal(tiaLevelTwo[language].payment, label);
    assert.equal(tiaLevelThree[language].payment, label);
  }
  assert.match(tiaSharedSource, /<button[^>]*tia-purchase-action[^>]*disabled/);
  assert.match(tiaSharedSource, /<h2>\{price\}<\/h2>\s*<p>\{copy\.payment\}<\/p>/);
});

test("los tres niveles ofrecen un solo pago en Hotmart en los tres idiomas", async (t) => {
  const levels = [
    ["course-tia", "ONE"],
    ["course-tia-level-two", "TWO"],
    ["course-tia-level-three", "THREE"],
  ];
  const checkout = (level) => "https://pay.hotmart.com/P000000000A?off=qa-" + level;
  const server = await createServer({
    logLevel: "silent",
    server: { middlewareMode: true, hmr: false },
    define: Object.fromEntries(levels.map(([, level]) => [
      "import.meta.env.VITE_TIA_LEVEL_" + level + "_CHECKOUT_URL", JSON.stringify(checkout(level)),
    ])),
  });
  t.after(() => server.close());
  const singlePayment = { es: /un solo pago/, en: /one-time payment/, pt: /um único pagamento/ };
  for (const [page, level] of levels) {
    const { default: Course } = await server.ssrLoadModule("/src/routes/" + page + ".jsx");
    for (const [language, expected] of Object.entries(singlePayment)) {
      const route = language === "es" ? "/cursos/tia-portal" : "/" + language + "/tia-portal";
      const html = renderToStaticMarkup(createElement(Course, { route }));
      assert.ok(html.includes('href="' + checkout(level) + '"'), page + " " + language);
      const hero = html.split("</section>")[0];
      assert.ok(hero.includes('href="#tia-muestra"') && hero.includes('href="#tia-comprar"'));
      assert.ok(html.split('id="tia-comprar"')[1].split("</section>")[0].includes(checkout(level)));
      assert.ok(html.includes("/recursos-tecnicos/tia-portal#descargas-tia-" + (level === "THREE" ? "v20" : "v18")));
      assert.match(html, expected);
      assert.doesNotMatch(html, /cuotas|installments|parcelas|1, 2 (?:o|or|ou) 3/i);
    }
  }
});

test("las fichas enlazan ocho lecciones completas con sus recursos y conservan privados los descargables", async () => {
  assert.match(tiaSource, /path: tiaLevelOneSamples\[0\]\.path[\s\S]*?path: tiaLevelOneSamples\[1\]\.path/);
  assert.match(tiaLevelTwoSource, /samples: tiaLevelTwoSamples\.map\(/);
  assert.match(tiaSharedSource, /samples\.map\(\(\{ path, image \}, index\)[\s\S]*?const lesson = copy\.samples\[index\]/);
  assert.match(tiaSharedSource, /href=\{keepCampaignOnSite\(path, campaignSearch\)\}\s+target="_blank"\s+rel="noopener"/);
  assert.doesNotMatch(tiaSource + tiaLevelTwoSource + tiaSharedSource, /LadderDemo/);
  assert.match(tiaLevelOne.es.companionPdf, /guía práctica en PDF/);

  const lessonsByCourse = [
    {
      folder: "/muestras/tia-portal/",
      registry: tiaLevelOneSamples,
      extra: ["recorrido.js"],
      lessonId: /\{id:'([^']+)',shot:/g,
      style: "enclavamiento.css",
      lessons: [
        ["enclavamiento", "enclavamiento", /Paro prioritario[\s\S]*Marcha prioritaria/, ["tia-enclavamiento.jpg", "tia-enclavamiento-2.jpg"]],
        ["temporizador-ton", "ton", /(?:temporizador TON|retardo a la conexión)/i, ["tia-ton.jpg"]],
      ],
    },
    {
      folder: "/muestras/tia-portal-nivel-2/",
      registry: tiaLevelTwoSamples,
      extra: ["tema.js"],
      lessonId: /LS\.push\(\{id:'([^']+)'/g,
      style: "entradas-analogicas.css",
      lessons: [
        ["entradas-analogicas", "analog-entrada", /NORM_X[\s\S]*SCALE_X/, ["tia-analog-entrada.jpg", "tia-analog-entrada-2.jpg"]],
        ["fb-db-instancia", "fb", /FB12[\s\S]*Bomba1_DB[\s\S]*Bomba2_DB/, ["tia-fb.jpg", "tia-fb-2.jpg", "tia-fb-3.jpg"]],
      ],
    },
    {
      folder: "/muestras/tia-portal-nivel-3/",
      registry: tiaLevelThreeSamples,
      lessonId: /LS\.push\(\{id:'([^']+)'/g,
      style: "muestra.css",
      extra: ["fonts"],
      lessons: [
        ["scl-intro", "scl-intro", /Primeros pasos en SCL/, ["tia-scl-intro.jpg"]],
        ["graph-intro", "graph-intro", /Primera secuencia GRAPH/, ["tia-graph-intro.jpg", "tia-graph-intro-2.jpg"]],
      ],
    },
    {
      folder: "/muestras/diagnostico-tia-portal/",
      registry: tiaDiagnosisSamples,
      lessonId: /LS\.push\(dgLesson\(\{id:'([^']+)'/g,
      style: "muestra.css",
      lessons: [
        ["led-cpu", "led-cpu", /Los LED de la CPU y el display de la S7-1500/, []],
        ["bufer", "bufer", /El búfer de diagnóstico: leer una entrada/, []],
      ],
    },
  ];
  for (const { folder, registry, lessonId, style, lessons, extra = [] } of lessonsByCourse) {
    assert.deepEqual(registry.map(({ path }) => path), lessons.map(([slug]) => folder + slug));
    const directory = new URL("../public" + folder, import.meta.url);
    const files = lessons.flatMap(([slug]) => [slug + ".html", slug + ".js"]);
    const images = lessons.flatMap(([, , , images]) => images);
    if (images.length) {
      files.push("img");
      assert.deepEqual((await readdir(new URL("img/", directory))).sort(), images.sort());
    }
    files.push("modulo-1.html","modulo-1.css","modulo-1.js");
    if (folder !== "/muestras/diagnostico-tia-portal/") files.push("modulo-1-img");
    assert.deepEqual((await readdir(directory)).sort(), [...files, style, ...extra].sort());

    for (const [index, [slug, id, topics, images]] of lessons.entries()) {
      const document = await readFile(new URL(slug + ".html", directory), "utf8");
      const script = await readFile(new URL(slug + ".js", directory), "utf8");
      assert.deepEqual([...script.matchAll(lessonId)].map(([, id]) => id), [id]);
      assert.match(script, topics);
      assert.equal(registry[index].stylesheet, folder + style);
      assert.deepEqual(registry[index].images, images.map((image) => folder + "img/" + image));
      assert.ok(document.includes('href="' + folder + style + '"'));
      assert.ok(document.includes('href="' + tiaSampleMobileStylesheet + '"'));
      assert.match(document, /<button class="sample-menu-toggle" type="button" aria-expanded="false" aria-controls="nav">Mostrar lecciones<\/button>\s*<nav id="nav"/);
      assert.ok(document.includes('src="' + folder + slug + '.js"'));
      for (const headScript of registry[index].headScripts ?? []) {
        assert.ok(document.includes('src="' + headScript + '"'));
      }
      for (const image of images) assert.ok(script.includes(image));
    }
  }

  const galleryDir = new URL("../public/imagenes/cursos/tia-portal-nivel-2/", import.meta.url);
  assert.deepEqual((await readdir(galleryDir)).sort(), [
    "bloque-fb-motor.webp", "escalado-analogico.webp", "estacion-de-llenado.webp",
  ]);
});

test("el hero español de App usa la composición de dispositivos con capturas vigentes sin porcentajes probabilísticos", async () => {
  const previewSource = sourceBetween('const appHeroPreviewCopy = {', 'const appQuickAccessCopy = {');

  await access(new URL("../src/assets/app-estado-cpu-desktop-web-r80.png", import.meta.url));
  await access(new URL("../src/assets/app-estado-cpu-mobile-web-r80.png", import.meta.url));
  assert.match(appSource, /import appEstadoCpuDesktop from "\.\.\/assets\/app-estado-cpu-desktop-web-r80\.png"/);
  assert.match(previewSource, /src=\{appEstadoCpuDesktop\}[\s\S]*?width="2048"[\s\S]*?height="1036"[\s\S]*?loading="eager"/);
  assert.match(previewSource, /className="app-mobile-screen"[\s\S]*?src=\{appEstadoCpuMobile\}[\s\S]*?width="730"[\s\S]*?height="1560"/);
  assert.doesNotMatch(previewSource, /appSadDevicePreview|app-hero-diagnostic-preview-screen--device-composite|appDiagnosticoGuiado/);
  assert.doesNotMatch(previewSource, /app-hero-diagnostic-preview-focus|fetchPriority|%/);
  assert.match(stylesSource, /\.app-hero-devices \.app-product-stage\s*\{[^}]*width:\s*min\(100%, 720px\);[^}]*margin-inline:\s*auto;/);
  assert.match(stylesSource, /\.app-pro-page > \.boj-hero \.boj-hero-inner--with-aside\s*\{[^}]*grid-template-columns:\s*minmax\(0, 1fr\) minmax\(360px, 0\.92fr\);/);
  assert.doesNotMatch(stylesSource, /app-hero-diagnostic-preview/);
});

test("el hero de App no activa las capturas históricas con semántica probabilística", () => {
  const previewSource = sourceBetween('const appHeroPreviewCopy = {', 'const appQuickAccessCopy = {');

  assert.match(appSource, /import appProHeroLaptopVisual from "\.\.\/assets\/hero-app\.jpg"/);
  assert.doesNotMatch(appSource, /app-pro-hero-background-v2|app-sad-device-preview|app-panel-principal-diagnostico|app-resultado-diagnostico|app-hipotesis-priorizadas|assets\/app-carousel/);
  assert.doesNotMatch(previewSource, /clipPath|app-hero-device-silhouette/);
});

test("cada nivel de TIA abre sus tres capturas en el diálogo de fotografías", async () => {
  for (const file of ["contacto-na.jpg", "temporizador-ton.jpg", "semaforo-peatonal.jpg"]) {
    await access(new URL("../src/assets/course-tia-preview/" + file, import.meta.url));
  }
  for (const level of [tiaLevelOne, tiaLevelTwo, tiaLevelThree]) {
    for (const copy of Object.values(level)) {
      assert.equal(copy.captures.length, 3);
      assert.ok(copy.captures.every(({ title, alt }) => title && alt));
    }
  }
  for (const [source, level] of [[tiaSource, 1], [tiaLevelTwoSource, 2]]) {
    for (const asset of ["hero", "guia"]) {
      const file = "tia-portal-nivel-" + level + "-" + asset + ".webp";
      assert.ok(source.includes(file));
      await access(new URL("../src/assets/" + file, import.meta.url));
    }
  }
  assert.match(tiaSharedSource, /className="tia-hero-figure"/);
  assert.match(tiaSharedSource, /<CoursePdf copy=\{copy\} images=\{course\.guidePreview\} language=\{language\}/);
  assert.match(tiaSharedSource, /<DeferredManualFlipbook[\s\S]*?images=\{images\}[\s\S]*?variant="card"/);
  for (const [level, source, copies, expected] of [
    [1, tiaSource, tiaLevelOne, ["03", "04", "08", "09", "10", "16", "19", "28", "44"]],
    [2, tiaLevelTwoSource, tiaLevelTwo, ["03", "04", "09", "11", "12", "16", "18", "27", "42"]],
  ]) {
    const folder = new URL(`../src/assets/tia-guide-preview/level-${level}/`, import.meta.url);
    assert.deepEqual((await readdir(folder)).sort(), expected.map((page) => `page-${page}.jpg`));
    for (const page of expected) assert.ok(source.includes(`tia-guide-preview/level-${level}/page-${page}.jpg`));
    for (const copy of Object.values(copies)) assert.equal(copy.pdfSamplePages.length, expected.length + 1);
  }
  const thirdGuide = new URL("../public/images/tia-nivel-3/", import.meta.url);
  const thirdFiles = (await readdir(thirdGuide)).filter((file) => file.startsWith("guia-"));
  assert.deepEqual(thirdFiles.sort(), Array.from({ length: 10 }, (_, i) => `guia-${i + 1}.webp`).sort());
  assert.match(tiaSharedSource, /aria-haspopup="dialog"/);
  assert.match(tiaSharedSource, /<ProjectPhotoDialog/);
  assert.doesNotMatch(tiaSharedSource, /href=\{images/);
});
