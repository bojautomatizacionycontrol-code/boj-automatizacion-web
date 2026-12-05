import { readRuntimeAppSource, readRuntimeStylesSource } from "./helpers/runtime-app-source.mjs";
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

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

test("TIA Portal permite ver la muestra y pedir el aviso de apertura del Nivel 1", () => {
  assert.match(tiaSource, /INSCRIPCIÓN AÚN NO ABIERTA/);
  assert.match(tiaSource, /ENROLLMENT NOT OPEN YET/);
  assert.match(tiaSource, /INSCRIÇÕES AINDA NÃO ABERTAS/);
  assert.match(tiaSource, /afterHero=\{<CoursePreparationStrip language=\{language\} \/>\}/);
  assert.match(tiaSource, /<CourseWaitlist language=\{language\} \/>/);
  assert.match(tiaSource, /<form className="course-waitlist" onSubmit=\{handleSubmit\}/);
  assert.match(tiaSource, /await sendContactRequest\(\{/);
  assert.doesNotMatch(tiaSource, /pay\.hotmart\.com|checkout|whatsappUrl|mailtoUrl/i);
});

test("la muestra LAD tiene un control accesible y tres capturas que se abren por separado", async () => {
  for (const file of ["contacto-na.jpg", "temporizador-ton.jpg", "semaforo-peatonal.jpg"]) {
    await access(new URL("../src/assets/course-tia-preview/" + file, import.meta.url));
    assert.ok(tiaSource.includes("./assets/course-tia-preview/" + file));
  }
  assert.match(tiaSource, /<LadderDemo copy=\{copy\} \/>/);
  assert.match(tiaSource, /<button[^>]*aria-pressed=\{active\}/);
  assert.match(tiaSource, /role="status"[^>]*>[\s\S]*?\{active \? copy\.demoOn : copy\.demoOff\}/);
  assert.match(tiaSource, /<img src=\{captureImages\[index\]\} alt=\{capture\.alt\}/);
  assert.match(tiaSource, /<a href=\{captureImages\[index\]\} target="_blank" rel="noopener"/);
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

test("la lista de aviso y las capturas tienen adaptación móvil", () => {
  assert.match(stylesSource, /\.course-preparation-strip-copy\s*\{[^}]*grid-template-columns:/);
  assert.match(stylesSource, /@media \(max-width: 760px\)[\s\S]*?\.course-preparation-strip-copy\s*\{[^}]*grid-template-columns:\s*1fr;/);
  assert.match(stylesSource, /@media[^{]*max-width:[^{]*\{[\s\S]*?\.tia-captures(?:\s*,[^{}]*)?\s*\{[^}]*grid-template-columns:\s*(?:minmax\(0,\s*)?1fr/);
});
