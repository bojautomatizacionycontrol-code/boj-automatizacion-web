import { readRuntimeAppSource } from "./helpers/runtime-app-source.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { getRouteMetadata } from "../src/route-metadata.js";
import { closeWorksSsrRuntime, getActualWorkProjects, renderActualWorksPage } from "./helpers/works-ssr.mjs";

const appSource = await readRuntimeAppSource();
const contentSource = await readFile(new URL("../src/content.js", import.meta.url), "utf8");
const indexSource = await readFile(new URL("../index.html", import.meta.url), "utf8");

test.after(closeWorksSsrRuntime);

test("Obras conserva fotos reales, descripciones accesibles y alcance en los tres idiomas", async () => {
  const projectStart = appSource.indexOf("function ProjectCard(");
  const projectEnd = appSource.indexOf("function PortfolioPrep(", projectStart);
  const cardSource = appSource.slice(projectStart, projectEnd);
  assert.match(cardSource, /project\.realPhoto \? copy\.openPhoto : copy\.openImage/);
  assert.match(cardSource, /!\s*project\.realPhoto \? <p>\{copy\.referenceImage\}<\/p>/);
  assert.match(cardSource, /alt=\{visualAlt\}/);

  const expectedCopy = {
    es: { title: "Obras y trabajos realizados en entornos industriales", reference: "Vista de referencia", telemetry: "Tableros de telemetría para estaciones de GNC" },
    en: { title: "Engineering and automation work completed in real plants", reference: "Reference view", telemetry: "Telemetry panels for CNG filling stations" },
    pt: { title: "Trabalhos de engenharia e automação realizados em plantas reais", reference: "Vista de referência", telemetry: "Painéis de telemetria para postos de GNV" },
  };

  for (const [language, copy] of Object.entries(expectedCopy)) {
    const projects = await getActualWorkProjects(language);
    const html = await renderActualWorksPage(language);
    assert.ok(html.includes(copy.title), `${language}: título localizado`);
    assert.ok(html.includes(copy.telemetry), `${language}: caso de telemetría localizado`);
    assert.doesNotMatch(html, /works-image-disclaimer|ledesma-case-badge/);
    assert.ok(!html.includes(copy.reference), `${language}: las fotografías de campo no deben presentarse como vistas de referencia`);

    for (const project of projects) {
      assert.ok(project.realPhoto && project.photo, `${language}: fotografía real asignada a ${project.title}`);
      assert.ok(project.photoAlt?.trim().length > 10, `${language}: descripción accesible de ${project.title}`);
      if (!project.caseId) {
        const escapedAlt = project.photoAlt.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("'", "&#x27;");
        assert.ok(html.includes(`alt="${escapedAlt}"`), `${language}: la descripción alternativa llega a la foto de ${project.title}`);
      }
    }
    assert.equal(projects[1].client, "Pluspetrol", `${language}: nombre del cliente confirmado`);
    assert.equal(projects.filter((project) => project.client === "GASNOR").length, 2, `${language}: banco y telemetría son obras distintas`);
    assert.ok(/100/.test(projects[8].intervention), `${language}: cantidad aproximada de tableros`);
    assert.ok(/two(?: field)? teams|dos equipos|duas equipes/i.test(projects[8].result), `${language}: instalación atribuida a los otros equipos de trabajo`);
    assert.ok(/auxiliares|auxiliary/.test(projects[3].description), `${language}: alcance en servicios auxiliares`);
  }

  assert.doesNotMatch(appSource, /Obras reales, no ejemplos de manual|Industrial work, not theoretical examples|Trabalho industrial, não exemplos teóricos/);
  assert.ok(!cardSource.includes("Imagen real (de services-works)"));
});

test("el curso se describe sin limitar el material a dos PDF", () => {
  for (const source of [appSource, contentSource, indexSource]) {
    assert.doesNotMatch(source, /dos PDF descargables/i);
    assert.doesNotMatch(source, /Dos manuales técnicos descargables/);
  }

  assert.match(appSource, /acceso permanente al simulador, los manuales y el proyecto de práctica/);
  assert.match(contentSource, /Simulador sin conexión con 26 lecciones en 7 módulos y 140 misiones/);
  assert.match(contentSource, /Manuales en PDF en español \(186 páginas\) y portugués de Brasil \(188 páginas\)/);
  assert.match(contentSource, /Proyecto para STEP 7 Classic con fuentes AWL/);
  assert.doesNotMatch(indexSource, /"@type": "Course"|"@type": "Offer"/);
  const courseJsonLd = getRouteMetadata("/cursos/s7-300-400").jsonLd;
  assert.ok(courseJsonLd["@graph"].some((node) => node["@type"] === "Course"));
});

test("Recursos conserva el acceso y la información de cada recurso sin etiquetas decorativas", () => {
  const start = appSource.indexOf("function TechnicalResourceCard(");
  const end = appSource.indexOf("function TechnicalResourceVisual(", start);
  const resourceSource = appSource.slice(start, end);
  assert.match(resourceSource, /className="resource-card-visual"/);
  assert.match(resourceSource, /<img src=\{visual\} alt=\{resource\.visualAlt \|\| ""\} width=\{dimensions\.width\} height=\{dimensions\.height\} loading="lazy" decoding="async" \/>/);
  assert.match(resourceSource, /<PrimaryLink href=\{resource\.path\}>/);
  assert.match(resourceSource, /resource\.meta\.join/);
  assert.match(resourceSource, /Orientación técnica: verifica siempre en campo/);
  assert.doesNotMatch(resourceSource, /visual-disclaimer|resource-status|article-kicker/);
});
