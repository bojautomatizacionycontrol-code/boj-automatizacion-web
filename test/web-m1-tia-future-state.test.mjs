import assert from "node:assert/strict";
import test from "node:test";

import { courses, navItems, offer, technicalResources } from "../src/content.js";
import { englishNavItems, portugueseNavItems } from "../src/i18n.js";
import { getRouteMetadata } from "../src/route-metadata.js";

const tiaRoutes = ["/cursos/tia-portal", "/en/courses/tia-portal", "/pt/cursos/tia-portal"];

test("la navegación ordena Diagnóstico, SolidWorks y TIA y conserva los rótulos exactos en ES EN PT", () => {
  const spanishCourses = navItems.find(({ path }) => path === "/cursos").children;
  const englishCourses = englishNavItems.find(({ path }) => path === "/en/courses").children;
  const portugueseCourses = portugueseNavItems.find(({ path }) => path === "/pt/cursos").children;

  assert.deepEqual(spanishCourses.map(({ path }) => path), [
    "/cursos/s7-300-400",
    "/cursos/solidworks",
    "/cursos/tia-portal",
  ]);
  assert.deepEqual(englishCourses.map(({ path }) => path), [
    "/en/courses/s7-300-400",
    "/en/courses/solidworks",
    "/en/courses/tia-portal",
  ]);
  assert.deepEqual(portugueseCourses.map(({ path }) => path), [
    "/pt/cursos/s7-300-400",
    "/pt/cursos/solidworks",
    "/pt/cursos/tia-portal",
  ]);
  assert.equal(spanishCourses[2].label, "TIA Portal — Nivel 1");
  assert.equal(englishCourses[2].label, "TIA Portal — Level 1");
  assert.equal(portugueseCourses[2].label, "TIA Portal — Nível 1");
});

test("la metadata identifica el PDF de apoyo y la lección gratuita de enclavamiento", () => {
  const expectations = [
    { title: /Nivel 1/, content: /21 lecciones interactivas de LAD en español/, sample: /Lección gratis del módulo 2 sobre enclavamiento marcha-paro/ },
    { title: /Level 1/, content: /21 interactive LAD lessons in Spanish/, sample: /Free module 2 lesson on start\/stop seal-in circuits/ },
    { title: /Nível 1/, content: /21 lições interativas de LAD em espanhol/, sample: /Lição grátis do módulo 2 sobre selo de partida e parada/ },
  ];
  for (const [index, route] of tiaRoutes.entries()) {
    const metadata = getRouteMetadata(route);
    const { title, content, sample } = expectations[index];
    assert.match(metadata.title, title);
    assert.match(metadata.description, content);
    assert.match(metadata.description, sample);
    assert.match(metadata.description, /Incluye PDF|Includes a PDF|Inclui PDF/);
    assert.match(metadata.description, /LAD.*TIA Portal V18.*S7-1200.*PLCSIM/);
    assert.doesNotMatch(metadata.description, /S7-1500|S7-1200\/1500|HMI|IHM|inscripci[oó]n|inscriç|enrollment|próximamente|coming soon|em breve/i);
    assert.equal(metadata.ogType, "website");
    const serialized = JSON.stringify(metadata.jsonLd);
    assert.match(serialized, /WebPage/);
    assert.doesNotMatch(serialized, /"Course"|"Offer"|"Product"|priceCurrency|hotmart/i);
  }
});

test("el catálogo identifica la muestra del Nivel 1 y su alcance", () => {
  const tia = courses.find((course) => course.id === "tia");
  assert.match(tia.title, /Programación LAD.*Nivel 1/);
  assert.match(tia.mode, /21 lecciones.*primera lección del módulo 2.*enclavamiento marcha-paro/i);
  assert.match(tia.mode, /Curso digital.*USD 29.*un solo pago.*PDF de apoyo incluido/i);
  assert.match(tia.learn, /TIA Portal V18.*S7-1200.*PLCSIM/);
});

test("el recurso TIA sigue disponible y separado del curso", () => {
  const resource = technicalResources.find(({ id }) => id === "tia-portal");
  assert.equal(resource.status, "Recurso informativo disponible");
  assert.doesNotMatch(`${resource.title} ${resource.subtitle} ${resource.description}`, /Próximamente|Upcoming|Em preparação/);
  const metadata = getRouteMetadata("/recursos-tecnicos/tia-portal");
  assert.doesNotMatch(`${metadata.title} ${metadata.description}`, /Próximamente|Upcoming|Em preparação/);
});

test("TIA no aparece en ofertas App precios ni checkout", () => {
  const commercial = JSON.stringify(offer);
  assert.doesNotMatch(commercial, /TIA Portal|S7-1200|S7-1500/i);
  for (const route of tiaRoutes) {
    const serialized = JSON.stringify(getRouteMetadata(route));
    assert.doesNotMatch(serialized, /pay\.hotmart\.com|checkout|price/i);
  }
});
