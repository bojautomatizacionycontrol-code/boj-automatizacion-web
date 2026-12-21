import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { courseS7Copy } from "../src/routes/course-s7-copy.js";

const courseSource = await readFile(new URL("../src/routes/course-s7.jsx", import.meta.url), "utf8");
const appSource = await readFile(new URL("../src/routes/app.jsx", import.meta.url), "utf8");

function section(source, start, end) {
  const first = source.indexOf(start);
  assert.notEqual(first, -1, `No se encontró el inicio: ${start}`);
  const last = source.indexOf(end, first + start.length);
  assert.notEqual(last, -1, `No se encontró el final: ${end}`);
  return source.slice(first, last);
}

const landing = section(courseSource, "function S7SalesLanding({ course, language })", "function CourseS7Routes(");
const hero = section(landing, "<Hero", "<S7ProofStrip");
const offerPrice = section(landing, 'className="s7-sales-offer-price"', 'className="s7-sales-offer-content"');
const materials = section(landing, 'id={copy.includesId}', 'className="s7-sales-confidence"');
const spanishApp = section(appSource, "function AppPage()", "function EnglishAppHeroDiagnosticPreview()");

test("la portada presenta el simulador bilingüe y la foto sin repetir el precio ni la tapa del manual", () => {
  assert.match(hero, /subtitle=\{copy\.subtitle\}/);
  assert.match(hero, /<CourseHeroPhoto/);
  assert.match(courseS7Copy.es.subtitle, /26 lecciones[\s\S]*Simulador[\s\S]*español y portugués de Brasil/);
  assert.doesNotMatch(hero, /offer\.course\.price|manualPreviewImages/);
});

test("la compra indica pago único y acceso permanente al material sin licencia temporal", () => {
  assert.match(offerPrice, /copy\.oneTime[\s\S]*\{offer\.course\.price\}[\s\S]*copy\.offerAccess/);
  assert.equal(courseS7Copy.es.oneTime, "Pago único");
  assert.match(courseS7Copy.es.offerAccess, /Acceso permanente/);
  assert.doesNotMatch(landing + JSON.stringify(courseS7Copy), /app pro|S7-PLC PRO|1 mes\b|1 mês\b|1.month\b|AppTourPreview/i);
});

test("se pueden ver muestras del simulador y del manual, y se distingue el proyecto opcional", () => {
  assert.match(materials, /<SimulatorPreview/);
  assert.match(materials, /<ManualFlipbook/);
  assert.match(JSON.stringify(courseS7Copy.es.manualDetails), /Proyecto opcional[\s\S]*S7-PLCSIM/);
});

test("la formación se presenta antes de la guía de planes y de los precios de la app", () => {
  const trainingIndex = spanishApp.indexOf('className="app-pro-training-strip"');
  const guideIndex = spanishApp.indexOf('className="app-pro-plan-guide"');
  const cardsIndex = spanishApp.indexOf('className="app-pro-plan-grid"');
  assert.ok(trainingIndex >= 0 && guideIndex >= 0 && cardsIndex >= 0);
  assert.ok(trainingIndex < guideIndex, "El curso debe aparecer antes de la guía de elección");
  assert.ok(trainingIndex < cardsIndex, "El curso debe aparecer antes de los precios de la app");

  const trainingStrip = section(spanishApp, 'className="app-pro-training-strip"', 'className="app-pro-institutional"');
  assert.match(trainingStrip, /26 lecciones con simulador y manuales/);
  assert.match(trainingStrip, /acceso permanente/i);
  assert.match(trainingStrip, /sin licencia de la app/);
  assert.doesNotMatch(trainingStrip, /(?:1|un) mes|(?:1|un) dispositivo/i);
  assert.match(trainingStrip, /href="\/cursos\/s7-300-400"/);
});

test("la comparación de la app no presenta el PDF del curso como un producto inferior", () => {
  const objection = section(spanishApp, 'className="app-pro-dark-section app-pro-objection-section"', 'className="app-pro-value-row-section"');
  assert.doesNotMatch(objection, /Una tabla\s*\/\s*PDF/i);
  assert.match(objection, /Listado estático/i);
  assert.match(objection, /Qué aporta la app además del material técnico/);
  assert.doesNotMatch(objection, /curso incluido|PDF del curso/i);
});

test("la venta del curso no atribuye ahorros monetarios sin evidencia", () => {
  assert.doesNotMatch(landing + JSON.stringify(courseS7Copy), /(?:hora de l[ií]nea parada|parada de m[aá]quina)[\s\S]{0,130}(?:cuesta|costar|vale)[\s\S]{0,80}(?:m[aá]s que|curso|formaci[oó]n)/i);
  assert.doesNotMatch(landing + JSON.stringify(courseS7Copy), /m[oó]dulo cambiado a ciegas[\s\S]{0,90}(?:vale|cuesta|costar)/i);
});
