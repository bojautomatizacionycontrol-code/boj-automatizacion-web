import { readRuntimeAppSource } from "./helpers/runtime-app-source.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { offer } from "../src/content.js";
import { getRouteMetadata } from "../src/route-metadata.js";

const appSource = await readRuntimeAppSource();
const spanishAppPageStart = appSource.indexOf("function AppPage()");
const spanishAppPageEnd = appSource.indexOf("function EnglishAppHeroDiagnosticPreview()", spanishAppPageStart);
const spanishAppPageSource = appSource.slice(spanishAppPageStart, spanishAppPageEnd);

const expectedPlanMatrix = [
  {
    title: "Suscripción mensual",
    price: "44 USD",
    meta: "Por mes · Renovación automática hasta cancelación · 1 dispositivo",
    url: "https://pay.hotmart.com/C107081619V?off=yzyw7mys",
  },
  {
    title: "Mensual de pago único",
    price: "53 USD",
    meta: "Pago único · 1 mes calendario · Sin renovación automática · 1 dispositivo",
    url: "https://pay.hotmart.com/B107066308U?off=l23qsbj9",
  },
  {
    title: "Curso + licencia",
    price: "65 USD",
    meta: "Pago único · Curso permanente · App PRO por 1 mes · 1 dispositivo",
    url: "https://pay.hotmart.com/P106348963R?off=srrm5ewf",
  },
  {
    title: "Profesional",
    price: "224 USD",
    meta: "Pago único · 6 meses · 2 dispositivos · App PRO + Curso",
    url: "https://pay.hotmart.com/B107069067M?off=hea8bgc1",
  },
  {
    title: "Empresarial",
    price: "494 USD",
    meta: "Pago único · 6 meses · 10 dispositivos · App PRO + Curso",
    url: "https://pay.hotmart.com/Q107075095G?off=kbs1xzpq",
  },
];

const expectedAppGridTitles = [
  "Prueba gratuita",
  "Suscripción mensual",
  "Mensual de pago único",
  "Profesional",
  "Empresarial",
];

test("preserva las cinco ofertas pagas con precio, modalidad y checkout exactos", () => {
  const actualPlanMatrix = offer.app.proPlans.map(({ title, price, meta, url }) => ({ title, price, meta, url }));

  assert.deepEqual(actualPlanMatrix, expectedPlanMatrix);
  assert.equal(new Set(actualPlanMatrix.map(({ title }) => title)).size, 5);
  assert.equal(new Set(actualPlanMatrix.map(({ url }) => url)).size, 5);
});

test("conserva el ajuste de licencias y fija el curso completo en 65 USD", () => {
  const licensePlans = offer.app.proPlans.filter(({ title }) => title !== "Curso + licencia");
  const before = [49, 59, 249, 549];
  const expected = before.map((price) => Math.floor(price * 0.9));
  assert.deepEqual(licensePlans.map(({ price }) => price), expected.map((price) => `${price} USD`));
  assert.equal(offer.app.proPlans.find(({ title }) => title === "Curso + licencia").price, "65 USD");
  assert.equal(offer.course.priceValue, 65);
});

test("mantiene las prestaciones indicadas para cada opción", () => {
  const plans = new Map(offer.app.proPlans.map((plan) => [plan.title, plan]));

  assert.deepEqual(plans.get("Suscripción mensual").bullets, [
    "Sin curso",
    "1 dispositivo",
    "Renovación automática hasta cancelación",
    "Funciona sin conexión hasta 2 días",
    "Acceso completo a diagnósticos PRO",
  ]);
  assert.deepEqual(plans.get("Mensual de pago único").bullets, [
    "Sin curso",
    "1 dispositivo",
    "Sin renovación automática",
    "Funciona sin conexión hasta 2 días",
    "Acceso completo a diagnósticos PRO",
  ]);
  assert.deepEqual(plans.get("Curso + licencia").bullets, [
    "Curso con acceso permanente",
    "App PRO por 1 mes",
    "1 dispositivo",
    "Funciona sin conexión hasta 2 días",
    "Acceso completo a diagnósticos PRO",
  ]);
  assert.deepEqual(plans.get("Profesional").bullets, [
    "Incluye app PRO",
    "Incluye el curso con acceso permanente",
    "Funciona sin conexión hasta 2 días",
    "Ideal para uso profesional recurrente",
  ]);
  assert.deepEqual(plans.get("Empresarial").bullets, [
    "Incluye app PRO",
    "Incluye el curso con acceso permanente",
    "Funciona sin conexión hasta 7 días",
    "Pensado para equipos técnicos y empresas",
  ]);
});

test("separa Curso + licencia de la grilla principal y publica una única franja de capacitación", () => {
  const appGridTitles = [
    offer.app.trialPlan.title,
    ...offer.app.proPlans.filter(({ title }) => title !== "Curso + licencia").map(({ title }) => title),
  ];

  assert.deepEqual(appGridTitles, expectedAppGridTitles);
  assert.equal(appGridTitles.length, 5);
  assert.doesNotMatch(appGridTitles.join("\n"), /Curso \+ licencia/);
  assert.match(
    appSource,
    /const appLicensePlans = appProPlans\.filter\(\(\{ title \}\) => title !== "Curso \+ licencia"\);/
  );
  assert.match(appSource, /const pricingCards = \[appTrialPlan, \.\.\.appLicensePlans\];/);

  const trainingStart = spanishAppPageSource.indexOf('<aside className="app-pro-training-strip"');
  const trainingEnd = spanishAppPageSource.indexOf('</aside>', trainingStart);
  const guideStart = spanishAppPageSource.indexOf('<nav className="app-pro-plan-guide"', trainingStart);
  const trainingSource = spanishAppPageSource.slice(trainingStart, trainingEnd + '</aside>'.length);

  assert.notEqual(trainingStart, -1);
  assert.notEqual(trainingEnd, -1);
  assert.notEqual(guideStart, -1);
  assert.equal(spanishAppPageSource.match(/className="app-pro-training-strip"/g)?.length, 1);
  assert.doesNotMatch(trainingSource, /app-pro-training-eyebrow/);
  assert.match(trainingSource, /¿También necesitas formación\?/);
  assert.match(
    trainingSource,
    /Curso autoguiado en PDF con acceso permanente \+ 1 mes de BOJ S7-PLC PRO para 1 dispositivo\./
  );
  assert.match(trainingSource, /Aprendes el método y lo aplicas con la app\./);
  assert.ok(trainingStart < guideStart);
  assert.ok(trainingStart < spanishAppPageSource.indexOf('className="app-pro-plan-grid"'));
  assert.match(trainingSource, /\{offer\.course\.price\} · Pago único/);
  assert.match(trainingSource, /Ver curso y contenidos/);
  assert.match(trainingSource, /href="\/cursos\/s7-300-400"/);
  assert.doesNotMatch(trainingSource, /target="_blank"|pay\.hotmart\.com/);
});

test("el listado renderiza exclusivamente la URL propia de cada plan", () => {
  const listStart = spanishAppPageSource.indexOf("{pricingCards.map((plan) => (");
  const listEnd = spanishAppPageSource.indexOf('<article className="app-pro-institutional">', listStart);
  const planListSource = spanishAppPageSource.slice(listStart, listEnd);

  assert.notEqual(listStart, -1);
  assert.notEqual(listEnd, -1);
  assert.equal(planListSource.match(/href=\{plan\.url\}/g)?.length, 1);
  assert.doesNotMatch(planListSource, /href=\{appProductUrl\}/);
});

test("actualiza el curso a 65 USD, pago único y su oferta exacta", () => {
  assert.equal(offer.course.price, "65 USD");
  assert.equal(offer.course.priceValue, 65);
  assert.equal(offer.course.checkout.checkoutUrl, "https://pay.hotmart.com/P106348963R?off=srrm5ewf");
  assert.equal(offer.course.checkout.appMonths, 1);
  assert.equal(offer.course.checkout.devices, 1);
  assert.equal("promotionEndsAt" in offer.course, false);
  assert.match(appSource, /className="s7-sales-offer-regular">Pago único<\/span>\s*<strong>\{offer\.course\.price\}<\/strong>\s*<p>[^<]*PDF con acceso permanente/);
  assert.doesNotMatch(appSource, /Precio de lanzamiento/);
  const courseSchema = getRouteMetadata("/cursos/s7-300-400").jsonLd["@graph"]
    .find((node) => node["@type"] === "Course");
  assert.equal(courseSchema.offers.price, "65");
  assert.equal(courseSchema.offers.url, "https://pay.hotmart.com/P106348963R?off=srrm5ewf");
  assert.equal("priceValidUntil" in courseSchema.offers, false);
  assert.equal(appSource.match(/<PurchaseCTA\b/g)?.length, 2);
  assert.equal(appSource.match(/href: purchaseTarget\.href/g)?.length, 1);
});

test("preserva la prueba gratuita y deriva Institucional al contacto", () => {
  assert.deepEqual(offer.app.trialPlan, {
    title: "Prueba gratuita",
    price: "Gratis",
    meta: "14 días · En línea · Funciones limitadas",
    text: "Prueba inicial para conocer el flujo de diagnóstico de BOJ S7-PLC PRO antes de activar una licencia paga.",
    bullets: [
      "Acceso gratuito durante 14 días",
      "Funciona sólo en línea",
      "Algunas funciones limitadas",
      "Ideal para conocer la herramienta",
    ],
    button: "Probar gratis durante 14 días",
    url: "https://app.bojautomatizacion.com/",
  });
  assert.equal(offer.app.productUrl, "https://app.bojautomatizacion.com/");

  const institutionalStart = spanishAppPageSource.indexOf('<article className="app-pro-institutional">');
  const institutionalEnd = spanishAppPageSource.indexOf("</article>", institutionalStart);
  const institutionalSource = spanishAppPageSource.slice(institutionalStart, institutionalEnd);

  assert.notEqual(institutionalStart, -1);
  assert.notEqual(institutionalEnd, -1);
  assert.match(institutionalSource, /href="\/contacto"/);
  assert.doesNotMatch(institutionalSource, /href=\{appProductUrl\}/);
  assert.doesNotMatch(institutionalSource, /target="_blank"/);
  assert.match(institutionalSource, /Consultar condiciones/);
});
