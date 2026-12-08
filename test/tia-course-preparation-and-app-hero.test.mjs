import { readRuntimeAppSource, readRuntimeStylesSource } from "./helpers/runtime-app-source.mjs";
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";
import { tiaLevelOnePrice, tiaLevelTwoPrice } from "../src/content.js";
import { getTiaCheckoutUrl, tiaLevelOne, tiaPreviewAnchors } from "../src/routes/course-tia-content.js";

const appSource = await readRuntimeAppSource();
const tiaSource = await readFile(new URL("../src/routes/course-tia.jsx", import.meta.url), "utf8");
const stylesSource = await readRuntimeStylesSource();

const sourceBetween = (startMarker, endMarker) => {
  const start = appSource.indexOf(startMarker);
  const end = appSource.indexOf(endMarker, start);
  assert.notEqual(start, -1, `No se encontró el inicio: ${startMarker}`);
  assert.notEqual(end, -1, `No se encontró el final: ${endMarker}`);
  return appSource.slice(start, end);
};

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
  assert.match(tiaSource, /levelOneCheckoutUrl = getTiaCheckoutUrl\(import\.meta\.env\.VITE_TIA_LEVEL_ONE_CHECKOUT_URL\)/);
  assert.match(tiaSource, /levelTwoCheckoutUrl = getTiaCheckoutUrl\(import\.meta\.env\.VITE_TIA_LEVEL_TWO_CHECKOUT_URL\)/);
  assert.match(tiaSource, /<CoursePurchaseControls checkoutUrl=\{levelOneCheckoutUrl\} copy=\{copy\}/);
  assert.match(tiaSource, /<CoursePurchaseControls checkoutUrl=\{levelTwoCheckoutUrl\} copy=\{copy\}/);
  assert.match(tiaSource, /id=\{anchors\.levelTwo\}/);
  assert.match(tiaSource, /<a[^>]*tia-purchase-action[^>]*href=\{checkoutUrl\}/);
  assert.match(tiaSource, /<button[^>]*tia-purchase-action[^>]*disabled/);
  assert.doesNotMatch(tiaSource, /CourseWaitlist|sendContactRequest|course-waitlist/);
});

test("la ficha enlaza la lección real de enclavamiento y presenta el precio y el PDF", async () => {
  const sampleDir = new URL("../public/muestras/tia-portal/", import.meta.url);
  const lesson = await readFile(new URL("enclavamiento.js", sampleDir), "utf8");
  for (const image of ["tia-enclavamiento.jpg", "tia-enclavamiento-2.jpg"]) {
    await access(new URL("img/" + image, sampleDir));
    assert.match(lesson, new RegExp(image.replace(".", "\\.")));
  }

  assert.match(tiaSource, /href=\{tiaSamplePath\} target="_blank" rel="noopener"/);
  assert.doesNotMatch(tiaSource, /LadderDemo/);
  assert.match(tiaSource, /\{tiaLevelOnePrice\} <span>· \{copy\.payment\}<\/span>/);
  assert.match(tiaLevelOne.es.companionPdf, /guía práctica en PDF/);
  assert.deepEqual([...lesson.matchAll(/\{id:'([^']+)',shot:/g)].map(([, id]) => id), ["enclavamiento"]);
  assert.match(lesson, /Paro prioritario[\s\S]*Marcha prioritaria/);
});

test("el hero español de App usa la composición de dispositivos con capturas vigentes sin porcentajes probabilísticos", async () => {
  const previewSource = sourceBetween('const appHeroPreviewCopy = {', 'const appQuickAccessCopy = {');

  await access(new URL("../src/assets/app-estado-cpu-desktop-316-2dp-20260929.png", import.meta.url));
  await access(new URL("../src/assets/app-estado-cpu-mobile-313c-20260928.png", import.meta.url));
  assert.match(appSource, /import appEstadoCpuDesktop from "\.\.\/assets\/app-estado-cpu-desktop-316-2dp-20260929\.png"/);
  assert.match(previewSource, /src=\{appEstadoCpuDesktop\}[\s\S]*?width="1920"[\s\S]*?height="888"[\s\S]*?loading="eager"/);
  assert.match(previewSource, /className="app-mobile-screen"[\s\S]*?src=\{appEstadoCpuMobile\}[\s\S]*?width="365"[\s\S]*?height="902"/);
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

test("las tres capturas de TIA abren el diálogo de fotografías en la página", async () => {
  for (const file of ["contacto-na.jpg", "temporizador-ton.jpg", "semaforo-peatonal.jpg"]) {
    await access(new URL("../src/assets/course-tia-preview/" + file, import.meta.url));
  }
  for (const copy of Object.values(tiaLevelOne)) {
    assert.equal(copy.captures.length, 3);
    assert.ok(copy.captures.every(({ title, alt }) => title && alt));
  }
  assert.match(tiaLevelOne.es.previewIntro, /primera lección del Módulo 2/);
  assert.match(tiaLevelOne.en.previewIntro, /first lesson in Module 2/);
  assert.match(tiaLevelOne.pt.previewIntro, /primeira lição do Módulo 2/);
  assert.match(tiaSource, /aria-haspopup="dialog"/);
  assert.match(tiaSource, /<ProjectPhotoDialog/);
  assert.doesNotMatch(tiaSource, /href=\{captureImages/);
});
