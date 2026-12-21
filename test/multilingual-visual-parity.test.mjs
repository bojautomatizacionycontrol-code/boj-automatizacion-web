import { readRuntimeAppSource } from "./helpers/runtime-app-source.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { englishServices, portugueseServices } from "../src/i18n.js";
import { tiaLevelOne } from "../src/routes/course-tia-content.js";
import { tiaLevelTwo } from "../src/routes/course-tia-level-two-content.js";

const appSource = await readRuntimeAppSource();

function sourceBetween(startMarker, endMarker) {
  const start = appSource.indexOf(startMarker);
  const end = appSource.indexOf(endMarker, start);
  assert.notEqual(start, -1, `No se encontró el inicio: ${startMarker}`);
  assert.notEqual(end, -1, `No se encontró el final: ${endMarker}`);
  return appSource.slice(start, end);
}

function assertOrdered(source, markers) {
  let previous = -1;
  for (const marker of markers) {
    const position = source.indexOf(marker);
    assert.ok(position > previous, `Falta o está fuera de orden: ${marker}`);
    previous = position;
  }
}

test("Servicios mantiene en EN y PT el mismo orden visual alternado de español", () => {
  const pages = [
    sourceBetween("function EnglishServicesPage()", "function EnglishProjectsPage"),
    sourceBetween("function PortugueseServicesPage()", "function PortugueseProjectsPage"),
  ];
  const markers = [
    "services-areas-section",
    "services-main-section",
    "services-field-section",
    "services-secondary-section",
    "services-workflow-section",
    "services-redesign-cta",
  ];

  for (const page of pages) {
    assertOrdered(page, markers);
    assert.deepEqual(
      [...page.matchAll(/data-surface="(light|dark)"/g)].map((match) => match[1]),
      ["light", "dark", "light", "dark", "light", "dark"],
    );
    assert.match(page, /\.secondary\.map/);
  }
  assert.equal(englishServices.secondary.length, 3);
  assert.equal(portugueseServices.secondary.length, 3);
  for (const service of [...englishServices.secondary, ...portugueseServices.secondary]) {
    assert.equal(typeof service.text, "string");
    assert.equal(service.applications.length, 4);
  }
});

test("App reutiliza la galería real y todos los bloques comerciales de español en EN y PT", () => {
  const pages = [
    sourceBetween("function EnglishAppPage()", "function PortugueseAppHeroDiagnosticPreview()"),
    sourceBetween("function PortugueseAppPage()", "function AppRoutes"),
  ];

  for (const page of pages) {
    assertOrdered(page, [
      "AppHeroDiagnosticPreview",
      "S7ProofStrip",
      "AppQuickCommercialAccess",
      "app-pro-positioning-section",
      "app-pro-problems-how-section",
      "app-pro-includes-section",
      "app-pro-real-language-section",
      "app-pro-plans-section",
      "LocalizedAppObjection",
      "app-pro-value-row-section",
      "app-pro-trust-section",
      "S7Testimonials",
      "app-pro-faq-section",
    ]);
    assert.match(page, /LocalizedAppPlanGuide/);
    assert.match(page, /<AppRealViewGallery/);
    assert.equal(page.match(/href=\{plan\.url\}/g)?.length, 1);
  }

  const preview = sourceBetween("const appHeroPreviewCopy =", "const appQuickAccessCopy =");
  assert.match(preview, /src=\{appEstadoCpuDesktop\}/);
  assert.match(preview, /src=\{appEstadoCpuMobile\}/);
  assert.doesNotMatch(preview, /appSadDevicePreview|app-hero-diagnostic-preview-screen--device-composite/);
  assert.doesNotMatch(preview, /appResultadoDiagnostico|app-hero-diagnostic-preview-focus/);
  assert.match(appSource, /const appRealViewCopyByLanguage = \{/);
  assert.match(appSource, /const englishAppRealViews = localizeAppRealViews\("en"\)/);
  assert.match(appSource, /const portugueseAppRealViews = localizeAppRealViews\("pt"\)/);
  assert.equal((appSource.match(/<AppRealViewGallery/g) || []).length, 3);
  assert.doesNotMatch(appSource, /englishApp\.views\.map|portugueseApp\.views\.map/);
});

test("cada nivel de TIA Portal conserva su programa y dos muestras en los tres idiomas", () => {
  assert.deepEqual(Object.keys(tiaLevelOne), ["es", "en", "pt"]);
  assert.deepEqual(Object.keys(tiaLevelTwo), ["es", "en", "pt"]);
  const localized = [
    ["es", /NIVEL 1/, /NIVEL 2/, /español/i, /Módulo 3/, /cinco misiones, cuatro preguntas/, /por separado/],
    ["en", /LEVEL 1/, /LEVEL 2/, /Spanish/, /Module 3/, /five practice tasks, four quiz questions/, /separately/],
    ["pt", /NÍVEL 1/, /NÍVEL 2/, /espanhol/i, /Módulo 3/, /cinco desafios, quatro perguntas/, /separadamente/],
  ];
  for (const [locale, levelOne, levelTwo, language, moduleThree, sampleContents, separate] of localized) {
    const first = tiaLevelOne[locale];
    const second = tiaLevelTwo[locale];
    assert.match(first.eyebrow, levelOne);
    assert.match(second.eyebrow, levelTwo);
    assert.match(first.subtitle, /S7-1200.*TIA Portal V18.*S7-PLCSIM/);
    assert.match(second.subtitle, /S7-1200.*TIA Portal V18/);
    for (const [copy, totals, count] of [
      [first, [7, 6, 3, 2, 2, 3], 23],
      [second, [4, 3, 3, 4, 4, 2, 2], 22],
    ]) {
      assert.match(copy.title, /LAD.*TIA Portal/);
      assert.ok(copy.facts.some(([value]) => language.test(value)));
      assert.deepEqual(copy.blocks.map(([, lessons]) => lessons.length), totals);
      assert.equal(new Set(copy.blocks.flatMap(([, lessons]) => lessons)).size, count);
      assert.equal(copy.heroSlides.length, 8);
      assert.ok(copy.heroSlides.every(({ caption, alt }) => caption && alt));
      assert.ok(copy.openLesson && copy.openNewTab);
      assert.equal(copy.samples.length, 2);
      assert.ok(copy.samples.every(({ module, title, summary, alt }) => module && title && summary && alt));
      assert.equal(copy.scope.length, 2);
    }
    assert.ok(Object.keys(first).every((key) => key in second));
    assert.match(first.samples[0].summary, /Módulo 2|Module 2/);
    assert.match(first.samples[1].title, /TON/);
    assert.match(second.samples[0].summary, /NORM_X.*SCALE_X/);
    assert.match(second.samples[0].module, moduleThree);
    assert.match(second.samples[0].summary, sampleContents);
    assert.match(second.samples[1].module, /Módulo 4|Module 4/);
    assert.match(second.samples[1].summary, /Motor/);
    assert.match(second.samples[1].title, /DB/i);
    if (locale !== "es") {
      assert.ok([first, second].every(({ samples }) => samples.every(({ summary }) => language.test(summary))));
    }
    assert.match(second.pdfIntro, /44/);
    assert.ok(second.faq.some(([, answer]) => separate.test(answer)));
  }
});

test("el curso S7 comparte las secciones y los tres CTA de compra en ES, EN y PT", () => {
  const landing = sourceBetween("function S7SalesLanding(", "function CourseS7Routes(");
  assertOrdered(landing, [
    "<Hero",
    "S7ProofStrip",
    "s7-sales-learning",
    "s7-sales-includes",
    "s7-sales-program",
    "s7-sales-audience",
    "s7-sales-instructor",
    "s7-sales-offer",
    "S7MethodStrip",
    "s7-sales-problem",
    "s7-sales-mistakes-light",
    "{copy.finalLesson}",
    "s7-sales-faq",
    "s7-sales-final-cta",
  ]);
  assert.equal(landing.match(/<PurchaseCTA\b/g)?.length, 2);
  assert.deepEqual([...landing.matchAll(/purchaseAction\("([a-z]+)"\)/g)].map((match) => match[1]), ["hero", "offer", "final"]);
  assert.match(landing, /data-language=\{language\}/);
  assert.match(landing, /data-surface="dark"/);
  assert.match(landing, /data-surface="light"/);
  assert.match(landing, /language === "pt" \? portuguesePreviewImages : manualPreviewImages/);
  assert.doesNotMatch(landing, /S7Testimonials|AppTourPreview|appProductUrl/);
  assert.match(appSource, /S7SalesLanding course=\{s7Course\} language="es"/);
  assert.match(appSource, /S7SalesLanding course=\{englishS7Course\} language="en"/);
  assert.match(appSource, /S7SalesLanding course=\{portugueseS7Course\} language="pt"/);
});

test("Contacto agrega los mismos caminos de decisión y cierre útil en EN y PT", () => {
  const englishPage = sourceBetween("function EnglishContactPage()", "const portugueseContactServices");
  const portuguesePage = sourceBetween("function PortugueseContactPage()", "function GraciasPage()");

  for (const [page, language] of [[englishPage, "en"], [portuguesePage, "pt"]]) {
    assert.ok(page.includes(`<LocalizedContactDecisionGrid language="${language}" setForm={setForm} />`));
    assert.match(page, new RegExp(`<LocalizedContactQuickServices language="${language}" \\/>`));
    assert.ok(page.indexOf("LocalizedContactDecisionGrid") < page.indexOf('className="contact-grid"'));
    assert.ok(page.indexOf('className="contact-grid"') < page.indexOf("LocalizedContactQuickServices"));
  }
});
