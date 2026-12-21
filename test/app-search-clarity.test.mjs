import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const app = await readFile(new URL("../src/routes/app.jsx", import.meta.url), "utf8");
const courses = await readFile(new URL("../src/routes/courses-index.jsx", import.meta.url), "utf8");
const resources = await readFile(new URL("../src/routes/resources.jsx", import.meta.url), "utf8");

test("la página de la app distingue guía, evidencia online y verificación en campo", () => {
  assert.match(app, /title="Diagnóstico guiado para PLC Siemens S7-300\/400"/);
  assert.match(app, /La app no lee datos ni envía comandos al PLC/);
  assert.match(app, /STEP 7 aporta evidencia online/);
  assert.doesNotMatch(app, /STEP 7 (?:confirma|confirms)|O STEP 7 confirma/);
});

test("el caso simulado de PROFIBUS distingue el aviso de la verificación en el ramal", () => {
  assert.match(app, /caso simulado en tres capturas reales de la versión web/);
  assert.match(app, /SF encendido y BF intermitente/);
  assert.match(app, /mide 0 V .*selecciona «Ausencia de 24VDC»/);
  assert.match(app, /El técnico comprueba que el fusible está abierto/);
  assert.match(app, /queda por investigar por qué se abrió/);
  assert.match(app, /href="\/recursos-tecnicos\/bf-profibus-dp"/);
});

test("el catálogo separa el curso de la app y la biblioteca conserva su enlace de diagnóstico", () => {
  assert.doesNotMatch(courses, /course-available-companion|href="\/app"|S7-PLC PRO/);
  assert.match(app, /sin licencia de la app[\s\S]*?href="\/cursos\/s7-300-400"/);
  assert.match(resources, /Guías de diagnóstico[\s\S]*?<a href="\/app">app de diagnóstico guiado BOJ S7-PLC PRO<\/a>/);
});
