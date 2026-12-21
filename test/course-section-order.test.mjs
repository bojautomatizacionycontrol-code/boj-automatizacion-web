import { readRuntimeAppSource, readRuntimeStylesSource } from "./helpers/runtime-app-source.mjs";
import assert from "node:assert/strict";
import { courseS7Copy } from "../src/routes/course-s7-copy.js";
import test from "node:test";

const appSource = await readRuntimeAppSource();
const stylesSource = await readRuntimeStylesSource();

test("el método BOJ y el problema aparecen después de la oferta comercial", () => {
  const offerIndex = appSource.indexOf('className="s7-sales-section s7-sales-offer" id={copy.purchaseId}');
  const methodIndex = appSource.indexOf("<S7MethodStrip copy={copy} />");
  const problemIndex = appSource.indexOf('className="s7-sales-section s7-sales-dark s7-sales-problem"');
  const mistakesIndex = appSource.indexOf('className="s7-sales-section s7-sales-mistakes s7-sales-mistakes-light"');

  assert.notEqual(offerIndex, -1);
  assert.notEqual(methodIndex, -1);
  assert.notEqual(problemIndex, -1);
  assert.notEqual(mistakesIndex, -1);
  assert.ok(offerIndex < methodIndex, "El Método BOJ debe seguir al bloque comercial");
  assert.ok(methodIndex < problemIndex, "Qué problema resuelve debe seguir al Método BOJ");
  assert.ok(problemIndex < mistakesIndex, "Ambos bloques deben preceder a la sección de errores");
  assert.equal(appSource.match(/<S7MethodStrip copy=\{copy\} \/>/g)?.length, 1);
  assert.equal(appSource.match(/className="s7-sales-section s7-sales-dark s7-sales-problem"/g)?.length, 1);
});

test("la landing del curso alterna superficies claras y oscuras sin reordenar su contenido", () => {
  const landingStart = appSource.indexOf('function S7SalesLanding({ course, language })');
  const landingEnd = appSource.indexOf("function CourseS7Routes(", landingStart);
  assert.ok(landingStart >= 0 && landingEnd > landingStart);
  const landingSource = appSource.slice(landingStart, landingEnd);
  const surfaceMarkers = [
    ['s7-sales-learning" data-surface="dark"', "dark"],
    ['id={copy.includesId} data-surface="light"', "light"],
    ['className="s7-sales-confidence" data-surface="dark"', "dark"],
    ['id={copy.programId} data-surface="light"', "light"],
    ['s7-sales-audience" data-surface="dark"', "dark"],
    ['s7-sales-instructor" data-surface="light"', "light"],
    ['id={copy.purchaseId} data-surface="dark"', "dark"],
    ["<S7MethodStrip copy={copy} />", "light"],
    ['s7-sales-problem" data-surface="dark"', "dark"],
    ['s7-sales-mistakes-light" data-surface="light"', "light"],
    ['<p>{copy.finalLesson}</p>', "dark"],
    ['s7-sales-faq" data-surface="light"', "light"],
    ['s7-sales-final-cta" data-surface="dark"', "dark"],
  ];
  let previousIndex = -1;

  for (const [marker] of surfaceMarkers) {
    const markerIndex = landingSource.indexOf(marker);
    assert.ok(markerIndex > previousIndex, `Falta o está fuera de orden: ${marker}`);
    previousIndex = markerIndex;
  }

  surfaceMarkers.forEach(([, surface], index) => {
    if (index > 0) assert.notEqual(surface, surfaceMarkers[index - 1][1]);
  });
});

test("los problemas forman dos filas de tres tarjetas en escritorio", () => {
  for (const copy of Object.values(courseS7Copy)) assert.equal(copy.problems.length, 6);
  assert.match(appSource, /copy\.problems\.map/);
  assert.match(
    stylesSource,
    /\.s7-sales-problem-cards\s*\{[\s\S]*?grid-template-columns:\s*repeat\(3, minmax\(0, 1fr\)\);/,
  );
});

test("los errores reutilizan la visual de tarjetas sobre la sección clara", () => {
  const mistakesStart = appSource.indexOf('className="s7-sales-section s7-sales-mistakes s7-sales-mistakes-light"');
  const mistakesEnd = appSource.indexOf('className="s7-sales-confidence"', mistakesStart);
  const mistakesSource = appSource.slice(mistakesStart, mistakesEnd);

  assert.match(mistakesSource, /className="s7-sales-container s7-sales-problem-grid"/);
  assert.match(mistakesSource, /className="s7-sales-problem-cards s7-sales-mistakes-cards"/);
  assert.match(mistakesSource, /className="s7-sales-light-card"/);
  assert.doesNotMatch(mistakesSource, /s7-sales-mistakes-strip/);
  assert.match(stylesSource, /\.s7-sales-mistakes-cards \.s7-sales-light-card h3/);
});
