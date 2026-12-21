import { readRuntimeAppSource, readRuntimeStylesSource } from "./helpers/runtime-app-source.mjs";
import assert from "node:assert/strict";
import { courseS7Copy } from "../src/routes/course-s7-copy.js";
import { s7Course } from "../src/content.js";
import test from "node:test";

const appSource = await readRuntimeAppSource();
const stylesSource = await readRuntimeStylesSource();
const offerStart = appSource.indexOf('<section className="s7-sales-section s7-sales-offer"');
const offerEnd = appSource.indexOf("<S7MethodStrip copy={copy} />", offerStart);
const offerSource = appSource.slice(offerStart, offerEnd);

test("la oferta separa resumen, contenido, proceso y decisión comercial", () => {
  const summaryIndex = offerSource.indexOf('className="s7-sales-offer-summary"');
  const productIndex = offerSource.indexOf('className="s7-sales-offer-product"', summaryIndex);
  const priceIndex = offerSource.indexOf('className="s7-sales-offer-price"', productIndex);
  const contentIndex = offerSource.indexOf('className="s7-sales-offer-content"', priceIndex);
  const processIndex = offerSource.indexOf('className="s7-sales-offer-process"', contentIndex);
  const decisionIndex = offerSource.indexOf('className="s7-sales-offer-decision"', processIndex);
  const anchorIndex = offerSource.indexOf('className="s7-sales-offer-anchor"', decisionIndex);

  assert.ok(summaryIndex >= 0 && summaryIndex < productIndex);
  assert.ok(productIndex < priceIndex);
  assert.ok(priceIndex < contentIndex);
  assert.ok(contentIndex < processIndex);
  assert.ok(processIndex < decisionIndex);
  assert.ok(decisionIndex < anchorIndex);
  assert.match(offerSource, /copy\.offerContent/);
  assert.equal(courseS7Copy.es.offerContent, "Todo lo que recibes");
  assert.match(offerSource, /copy\.processTitle/);
  assert.match(courseS7Copy.es.processTitle, /Cómo funciona/);
  assert.doesNotMatch(offerSource, /className="s7-sales-kicker"/);
});

test("la oferta agrupa todo el contenido vigente sin duplicarlo ni eliminarlo", () => {
  assert.equal(offerSource.match(/course\.includes\.map/g)?.length, 1);
  assert.equal(new Set(s7Course.includes).size, 4);
  assert.equal(s7Course.includes.length, 4);
  const benefits = s7Course.includes.join(" ");
  for (const item of ["26 lecciones", "140 misiones", "186 páginas", "188 páginas", "83 ejercicios", "130 preguntas", "S7-PLCSIM"]) assert.ok(benefits.includes(item), item);
  assert.equal(offerSource.match(/\{offerAction\}/g)?.length, 2);
  assert.equal(appSource.match(/<PurchaseCTA action=\{purchaseAction\("offer"\)/g)?.length, 1);
  assert.match(offerSource, /sectionLink\(copy\.programId\)/);
  assert.doesNotMatch(benefits + offerSource, /app pro|S7-PLC PRO|probar app|\/app\b/i);
});

test("el panel alinea resumen, contenido, proceso y decisión con lectura móvil lineal", () => {
  const clarityStylesStart = stylesSource.indexOf("/* Curso S7: panel de oferta con jerarquía y columnas equilibradas. */");
  const clarityStylesEnd = stylesSource.indexOf('/* Botón deshabilitado del estado "preview" del checkout. */', clarityStylesStart);
  const clarityStyles = stylesSource.slice(clarityStylesStart, clarityStylesEnd);

  assert.notEqual(clarityStylesStart, -1);
  assert.notEqual(clarityStylesEnd, -1);
  assert.match(clarityStyles, /grid-template-areas:\s*"summary summary"\s*"content process"\s*"decision decision"\s*"anchor anchor";/);
  assert.match(clarityStyles, /\.s7-sales-offer-summary\s*\{[\s\S]*?display:\s*grid;[\s\S]*?grid-template-columns:/);
  assert.match(clarityStyles, /@media \(max-width: 900px\)[\s\S]*grid-template-areas:\s*"summary"\s*"content"\s*"process"\s*"decision"\s*"anchor";/);
  assert.match(clarityStyles, /@media \(max-width: 640px\)[\s\S]*\.s7-sales-offer-groups,[\s\S]*grid-template-columns:\s*1fr;/);
});
