import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const routeSource = await readFile(new URL("../src/routes/course-solidworks.jsx", import.meta.url), "utf8");
const coursesSource = await readFile(new URL("../src/routes/course-catalog.js", import.meta.url), "utf8");
const contentSource = await readFile(new URL("../src/content.js", import.meta.url), "utf8");
const i18nSource = await readFile(new URL("../src/i18n.js", import.meta.url), "utf8");

test("SolidWorks presenta la oferta confirmada y habilita el checkout oficial de Hotmart", () => {
  assert.match(routeSource, /Manual teórico-práctico \+ ejercicios y cuestionarios/);
  assert.match(routeSource, /price: "USD 29"/);
  assert.match(routeSource, /222 páginas/);
  assert.match(routeSource, /Soporte durante 30 días/);
  assert.match(routeSource, /respuesta dentro de 2 días hábiles/);
  assert.match(routeSource, /Ejercicios_NivelPrincipiante/);
  assert.match(routeSource, /<DeferredManualFlipbook images=\{manualPreviewImages\}/);
  assert.doesNotMatch(routeSource, /No incluye certificado/);
  assert.match(routeSource, /Solicitar certificado de SolidWorks · Hotmart/);
  assert.match(routeSource, /No incluye el software SolidWorks ni su licencia/);
  assert.match(routeSource, /const solidworksCheckoutUrl = "https:\/\/pay\.hotmart\.com\/P108131947K";/);
  assert.equal(routeSource.match(/href=\{solidworksCheckoutUrl\} target="_blank" rel="noopener noreferrer"/g)?.length, 2);
  assert.match(routeSource, /purchaseAction: "Comprar ahora en Hotmart"/);
  assert.match(routeSource, /purchaseAction: "Buy now on Hotmart"/);
  assert.match(routeSource, /purchaseAction: "Comprar agora na Hotmart"/);
  assert.doesNotMatch(routeSource, /solidworks-purchase-pending|disabled|en preparación|being prepared|em preparação|enlace próximamente|link coming soon|link em breve/);
  assert.doesNotMatch(routeSource, /Programa en desarrollo|Inscripción aún no habilitada|Portada preliminar/);
});

test("SolidWorks muestra una brida mecanizada en la ficha, conserva la carcasa para Inicio y explica el título del checkout", () => {
  assert.ok(coursesSource.includes("solidworks-cad-housing.webp"));
  assert.ok(routeSource.includes("solidworks-cad-flange.webp"));
  for (const detail of ["brida metálica", "metal flange", "flange metálica"]) {
    assert.ok(routeSource.includes(detail), detail);
  }
  assert.match(routeSource, /En Hotmart figura como «Nivel Principiante»/);
  assert.match(coursesSource, /image: solidworksCourseCover,\s+title: "Diseño en SolidWorks · Nivel 1"/);
  assert.doesNotMatch(coursesSource, /status: "Material finalizado"|"Portada final"/);
  assert.match(coursesSource, /actionLabel: "Ver material y precio"/);
  assert.doesNotMatch(coursesSource, /SolidWorks[^\n]{0,80}En desarrollo/);
});

test("la web identifica el curso de SolidWorks como Nivel 1 en los tres idiomas", () => {
  for (const title of ["Diseño en SolidWorks · Nivel 1", "SolidWorks Design · Level 1", "Design em SolidWorks · Nível 1"]) {
    assert.ok(routeSource.includes('title: "' + title + '"'), title);
    assert.ok(coursesSource.includes('title: "' + title + '"'), title);
  }
  assert.match(contentSource, /label: "SolidWorks — Nivel 1", path: "\/cursos\/solidworks"/);
  assert.doesNotMatch(contentSource, /SolidWorks principiante|SolidWorks — Nivel 1 — Material finalizado/);
  assert.match(i18nSource, /label: "SolidWorks — Level 1", path: "\/en\/courses\/solidworks"/);
  assert.match(i18nSource, /label: "SolidWorks — Nível 1", path: "\/pt\/cursos\/solidworks"/);
  assert.doesNotMatch(i18nSource, /SolidWorks beginner|SolidWorks iniciante|SolidWorks — Level 1 — Material completed|SolidWorks — Nível 1 — Material finalizado/);
});
