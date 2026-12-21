import { readRuntimeAppSource, readRuntimeStylesSource } from "./helpers/runtime-app-source.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { courseS7Copy } from "../src/routes/course-s7-copy.js";

const appSource = await readRuntimeAppSource();
const stylesSource = await readRuntimeStylesSource();

const sourceBetween = (startMarker, endMarker) => {
  const start = appSource.indexOf(startMarker);
  const end = appSource.indexOf(endMarker, start);
  assert.notEqual(start, -1, `No se encontró el inicio: ${startMarker}`);
  assert.notEqual(end, -1, `No se encontró el final: ${endMarker}`);
  return appSource.slice(start, end);
};

test("el encabezado adapta su CTA sin agregar checkouts nuevos", () => {
  const headerSource = sourceBetween("function Header({ route, language })", "function LanguageSwitcher");

  assert.match(headerSource, /\["\/app", "\/en\/app", "\/pt\/app"\]\.includes\(route\)/);
  assert.match(headerSource, /plansLabel: "Ver planes PRO"/);
  assert.match(headerSource, /plansLabel: "View PRO plans"/);
  assert.match(headerSource, /plansLabel: "Ver planos PRO"/);
  assert.match(headerSource, /\["\/cursos\/s7-300-400", "\/en\/courses\/s7-300-400", "\/pt\/cursos\/s7-300-400"\]\.includes\(route\)/);
  assert.match(headerSource, /courseLabel: "Ver curso y precio"/);
  assert.match(headerSource, /courseLabel: "View course and price"/);
  assert.match(headerSource, /courseLabel: "Ver curso e preço"/);
  assert.match(headerSource, /\["\/contacto", "\/en\/contact", "\/pt\/contato"\]\.includes\(route\)/);
  assert.match(headerSource, /contactLabel: "Completar consulta"/);
  assert.match(headerSource, /contactLabel: "Send an inquiry"/);
  assert.match(headerSource, /contactLabel: "Enviar uma consulta"/);
  assert.match(headerSource, /diagnosticLabel: "Solicitar diagnóstico"/);
  assert.doesNotMatch(headerSource, /pay\.hotmart\.com/);
  assert.equal(headerSource.match(/\{routeAction\.label\}/g)?.length, 2);
});

test("inicio ofrece tres caminos claros dentro del hero", () => {
  const navigatorSource = sourceBetween("function HomeHeroNavigator()", "function HomePage()");
  const homeSource = sourceBetween("function HomeLandingRedesign()", "function HomeClientStrip()");

  const expectedPaths = [
    ["Servicios industriales", "/servicios"],
    ["Capacitación técnica", "/cursos"],
    ["Probar App BOJ S7-PLC", "/app"],
  ];

  for (const [label, href] of expectedPaths) {
    assert.ok(navigatorSource.includes(label), `Falta el acceso: ${label}`);
    assert.ok(navigatorSource.includes(`href: "${href}"`), `Falta el href interno: ${href}`);
  }

  assert.match(homeSource, /aside=\{<HomeHeroNavigator \/>\}/);
  assert.doesNotMatch(navigatorSource, /target="_blank"|pay\.hotmart\.com/);
});

test("App muestra una demostración real y precios antes de la explicación extensa", () => {
  const appPageSource = sourceBetween("function AppPage()", "function EnglishAppHeroDiagnosticPreview()");
  const previewSource = sourceBetween('const appHeroPreviewCopy = {', 'const appQuickAccessCopy = {');
  const quickAccessSource = sourceBetween('const appQuickAccessCopy = {', 'const localizedPlanGuideCopy = {');

  assert.match(appPageSource, /image=\{appProHeroLaptopVisual\}/);
  assert.match(appPageSource, /aside=\{<AppHeroDiagnosticPreview \/>\}/);
  // Decisión del titular (5 de septiembre de 2026): el hero de /app muestra la misma composición de
  // dispositivos que Inicio, con las capturas vigentes, en lugar del card "Flujo real de la herramienta".
  assert.match(previewSource, /src=\{appEstadoCpuDesktop\}[\s\S]*?className="app-mobile-screen"[\s\S]*?src=\{appEstadoCpuMobile\}/);
  assert.doesNotMatch(previewSource, /appSadDevicePreview|app-hero-diagnostic-preview-screen--device-composite|appDiagnosticoGuiado|APP\.png/);
  assert.doesNotMatch(previewSource, /FLUJO REAL|CASO GUIADO|REAL TOOL WORKFLOW/);
  assert.match(previewSource, /Capturas ilustrativas de BOJ S7-PLC PRO en computadora y teléfono, sin datos de la cuenta/);

  const proofStrip = appPageSource.indexOf("<S7ProofStrip />");
  const quickAccess = appPageSource.indexOf("<AppQuickCommercialAccess />");
  const positioning = appPageSource.indexOf('className="app-pro-positioning-section"');
  assert.ok(proofStrip < quickAccess && quickAccess < positioning);

  assert.match(quickAccessSource, /trialDuration: "14 días"/);
  assert.match(quickAccessSource, /: appTrialPlan\.price/);
  assert.match(quickAccessSource, /subscriptionSuffix: "por mes"/);
  assert.match(quickAccessSource, /oneTimePrefix: "Desde"/);
  assert.match(quickAccessSource, /plansHref: "#planes-pro"/);
  assert.match(quickAccessSource, /\{subscription\.price\} \{copy\.subscriptionSuffix\}/);
  assert.match(quickAccessSource, /\{copy\.oneTimePrefix\} \{oneTime\.price\}/);
  assert.match(quickAccessSource, /href=\{appProductUrl\}/);
  assert.doesNotMatch(quickAccessSource, /pay\.hotmart\.com/);
});

test("el recorrido comercial muestra los planes antes de las objeciones y evita repetir el Trial", () => {
  const appPageSource = sourceBetween("function AppPage()", "function EnglishAppHeroDiagnosticPreview()");
  const realViews = appPageSource.indexOf('className="app-pro-real-language-section"');
  const plans = appPageSource.indexOf('className="app-pro-plans-section"');
  const objection = appPageSource.indexOf('className="app-pro-dark-section app-pro-objection-section"');
  const testimonials = appPageSource.indexOf('<S7Testimonials background="dark" />');

  assert.ok(realViews < plans && plans < objection && objection < testimonials);
  assert.equal(appPageSource.match(/className="app-pro-plans-section"/g)?.length, 1);
  assert.doesNotMatch(appPageSource, /app-pro-trial-section|trial-48|source: "trial_section"/);

  assert.match(appPageSource, /label: "Probar gratis durante 14 días"[\s\S]*?href: appProductUrl/);
  assert.match(appPageSource, /<AppQuickCommercialAccess \/>/);
  assert.match(appPageSource, /const pricingCards = \[appTrialPlan, \.\.\.appLicensePlans\];/);
});

test("la consulta final de inicio usa el formulario interno", () => {
  const homeSource = sourceBetween("function HomeLandingRedesign()", "function HomeClientStrip()");
  const finalCtaStart = homeSource.indexOf('className="mock-final-cta"');
  const finalCtaSource = homeSource.slice(finalCtaStart);

  assert.notEqual(finalCtaStart, -1);
  assert.match(finalCtaSource, /href="\/contacto"[\s\S]*?Enviar consulta técnica/);
  assert.doesNotMatch(finalCtaSource, /mailtoUrl|mailto:/);
});

test("la portada S7 muestra la foto de planta con texto alternativo y sin enlaces de compra adicionales", () => {
  const photoSource = sourceBetween("function CourseHeroPhoto(", "function SimulatorPreview(");
  const salesSource = sourceBetween("function S7SalesLanding", "function CourseS7Routes(");

  assert.match(photoSource, /<img\b[^>]*src=\{courseS7Photo\}[^>]*alt=\{alt\}/);
  assert.doesNotMatch(photoSource, /manualPreviewImages|offer\.course\.price|href=|pay\.hotmart\.com/);
  assert.match(salesSource, /<CourseHeroPhoto\s+alt=\{copy\.photoAlt\}/);
  for (const language of ["es", "en", "pt"]) {
    assert.match(courseS7Copy[language].photoAlt, /S7-400.*STEP 7 Classic/);
  }
  assert.match(salesSource, /primary=\{heroPurchaseAction\}/);
});

test("el sistema visual nuevo es responsive, accesible y respeta movimiento reducido", () => {
  const requiredPatterns = [
    /\.home-hero-navigator a:focus-visible/,
    /\.app-pro-quick-access-link:focus-visible/,
    /@media \(max-width: 980px\)[\s\S]*?\.app-pro-page > \.boj-hero \.boj-hero-inner--with-aside/,
    /\.app-hero-devices \.app-product-stage\s*\{[\s\S]*?width:\s*min\(100%, 720px\);/,
    /@media \(max-width: 980px\)[\s\S]*?\.app-hero-devices \.app-product-stage\s*\{[\s\S]*?width:\s*min\(100%, 640px\);/,
    /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.home-hero-navigator a\s*\{\s*transition:\s*none;/,
  ];

  for (const pattern of requiredPatterns) {
    assert.match(stylesSource, pattern);
  }

  assert.ok(appSource.includes("Síguenos"));
  assert.doesNotMatch(appSource, />Seguinos</);
});
