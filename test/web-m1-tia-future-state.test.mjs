import assert from "node:assert/strict";
import test from "node:test";

import { courses, navItems, offer, technicalResources } from "../src/content.js";
import { englishNavItems, portugueseNavItems } from "../src/i18n.js";
import { getRouteMetadata, SITE_ORIGIN } from "../src/route-metadata.js";

const levelOneRoutes = ["/cursos/tia-portal", "/en/courses/tia-portal", "/pt/cursos/tia-portal"];
const levelTwoRoutes = ["/cursos/tia-portal-nivel-2", "/en/courses/tia-portal-level-2", "/pt/cursos/tia-portal-nivel-2"];
const levelThreeRoutes = ["/cursos/tia-portal-nivel-3", "/en/courses/tia-portal-level-3", "/pt/cursos/tia-portal-nivel-3"];
const diagnosisRoutes = ["/cursos/diagnostico-tia-portal", "/en/courses/tia-portal-diagnostics", "/pt/cursos/diagnostico-tia-portal"];

test("los menús enlazan por separado a los tres niveles y a Diagnóstico en ES, EN y PT", () => {
  const spanishCourses = navItems.find(({ path }) => path === "/cursos").children;
  const englishCourses = englishNavItems.find(({ path }) => path === "/en/courses").children;
  const portugueseCourses = portugueseNavItems.find(({ path }) => path === "/pt/cursos").children;

  assert.deepEqual(spanishCourses.map(({ path }) => path), [
    "/cursos/automatizacion-desde-cero", "/cursos/s7-300-400", "/cursos/solidworks", "/cursos/autocad", levelOneRoutes[0], levelTwoRoutes[0], levelThreeRoutes[0], diagnosisRoutes[0],
  ]);
  assert.deepEqual(englishCourses.map(({ path }) => path), [
    "/en/courses/s7-300-400", "/en/courses/solidworks", "/en/courses/autocad", levelOneRoutes[1], levelTwoRoutes[1], levelThreeRoutes[1], diagnosisRoutes[1],
  ]);
  assert.deepEqual(portugueseCourses.map(({ path }) => path), [
    "/pt/cursos/s7-300-400", "/pt/cursos/solidworks", "/pt/cursos/autocad", levelOneRoutes[2], levelTwoRoutes[2], levelThreeRoutes[2], diagnosisRoutes[2],
  ]);
  assert.deepEqual(spanishCourses.slice(3).map(({ label }) => label), ["AutoCAD — Nivel 1", "TIA Portal — Nivel 1", "TIA Portal — Nivel 2", "TIA Portal — Nivel 3", "Diagnóstico S7-1200/1500"]);
  assert.deepEqual(englishCourses.slice(2).map(({ label }) => label), ["AutoCAD — Level 1", "TIA Portal — Level 1", "TIA Portal — Level 2", "TIA Portal — Level 3", "S7-1200/1500 diagnostics"]);
  assert.deepEqual(portugueseCourses.slice(2).map(({ label }) => label), ["AutoCAD — Nível 1", "TIA Portal — Nível 1", "TIA Portal — Nível 2", "TIA Portal — Nível 3", "Diagnóstico S7-1200/1500"]);
});

test("cada nivel de TIA conserva metadata propia y enlaza a su mismo nivel al cambiar de idioma", () => {
  const metadataCases = [
    {
      routes: levelOneRoutes,
      titles: [/Nivel 1/, /Level 1/, /Nível 1/],
      descriptions: [
        /23 lecciones.*enclavamiento marcha-paro/,
        /23 interactive LAD lessons.*start\/stop seal-in circuits/,
        /23 lições.*selo de partida e parada/,
      ],
    },
    {
      routes: levelTwoRoutes,
      titles: [/Nivel 2/, /Level 2/, /Nível 2/],
      descriptions: [
        /señales analógicas.*FC.*FB.*secuencias.*22 lecciones/i,
        /analog signals.*FCs.*FBs.*sequences.*22 interactive Spanish lessons/i,
        /22 lições.*sinais analógicos.*FC.*FB.*sequências/i,
      ],
    },
  ];
  const languages = ["es", "en", "pt-BR"];
  for (const { routes, titles, descriptions } of metadataCases) {
    for (const [index, route] of routes.entries()) {
      const metadata = getRouteMetadata(route);
      assert.match(metadata.title, titles[index]);
      assert.match(metadata.description, descriptions[index]);
      assert.match(metadata.description, /LAD.*TIA Portal V18.*S7-1200/);
      assert.match(metadata.description, /PDF/);
      assert.doesNotMatch(metadata.description, /S7-1500|S7-1200\/1500|HMI|IHM|inscripci[oó]n|inscriç|enrollment|próximamente|coming soon|em breve/i);
      assert.equal(metadata.canonical, SITE_ORIGIN + route);
      assert.equal(metadata.robots, "index, follow");
      assert.equal(metadata.ogType, "website");
      assert.deepEqual(metadata.alternates, [
        ...routes.map((path, i) => ({ hreflang: languages[i], href: SITE_ORIGIN + path })),
        { hreflang: "x-default", href: SITE_ORIGIN + routes[0] },
      ]);
      const serialized = JSON.stringify(metadata.jsonLd);
      assert.match(serialized, /WebPage/);
      assert.doesNotMatch(serialized, /"Course"|"Offer"|"Product"|priceCurrency|hotmart/i);
    }
  }
});

test("el catálogo identifica la muestra del Nivel 1 y su alcance", () => {
  const tia = courses.find((course) => course.id === "tia");
  assert.match(tia.title, /Programación LAD.*Nivel 1/);
  assert.match(tia.mode, /23 lecciones.*primera lección del módulo 2.*enclavamiento marcha-paro/i);
  assert.match(tia.mode, /Curso digital.*USD 29.*al contado.*PDF de 46 páginas/i);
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
  for (const route of [...levelOneRoutes, ...levelTwoRoutes, ...levelThreeRoutes]) {
    const serialized = JSON.stringify(getRouteMetadata(route));
    assert.doesNotMatch(serialized, /pay\.hotmart\.com|checkout|price/i);
  }
});
