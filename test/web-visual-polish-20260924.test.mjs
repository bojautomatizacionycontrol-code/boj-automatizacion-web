import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const source = async (path) => readFile(new URL(path, import.meta.url), "utf8");

test("el recorrido de la app conserva sus controles y el curso muestra su propio simulador", async () => {
  const [tour, course] = await Promise.all([
    source("../src/components/AppTourPreview.jsx"),
    source("../src/routes/course-s7.jsx"),
  ]);
  for (const capture of [
    "app-panel-leds-v8-17-24.jpg",
    "app-seleccion-sintoma-v8-17-24.jpg",
    "app-registro-intervencion-v8-17-24.jpg",
    "app-pregunta-guiada-v8-17-24.jpg",
    "app-verificacion-guiada-v8-17-24.jpg",
    "app-hipotesis-evidencia-v8-17-24.jpg",
    "app-resultado-priorizado-v8-17-24.jpg",
    "app-informe-tecnico-v8-17-24.jpg",
  ]) assert.ok(tour.includes(capture), `Falta ${capture}`);
  assert.match(tour, /aria-pressed=\{index === active\}/);
  assert.match(tour, /className="app-tour-thumbnails"/);
  assert.match(tour, /Pantalla[^\n]+de[^\n]+8|frames\.length/);
  assert.doesNotMatch(tour, /app-resultado-diagnostico\.jpg/);
  assert.match(tour, /prefers-reduced-motion: reduce/);
  assert.match(tour, /IntersectionObserver/);
  assert.match(tour, /setPlaying\(false\);\s*setActive/);
  assert.doesNotMatch(course, /AppTourPreview|S7Testimonials/);
  assert.match(course, /course-s7-simulator-es\.webp/);
  assert.match(course, /course-s7-simulator-pt\.webp/);
  assert.match(course, /language === "pt" \? simulatorPt : simulatorEs/);
  assert.match(course, /aria-haspopup="dialog"\s+aria-label=\{copy\.simulatorPreview\}/);
  assert.match(course, /<ProjectPhotoDialog[\s\S]*?onClose=\{\(\) => setOpen\(false\)\}/);
});

test("los testimonios muestran una sola tarjeta y el método no repite números", async () => {
  const [shared, course, services] = await Promise.all([
    source("../src/routes/shared.jsx"),
    source("../src/routes/course-s7.jsx"),
    source("../src/routes/services.jsx"),
  ]);
  assert.match(shared, /<figure className="s7-testimonial-card is-active">/);
  assert.doesNotMatch(shared, /items\.map\(\(item, index\)/);
  assert.match(shared, /prefers-reduced-motion: reduce/);
  assert.match(shared, /onFocusCapture=\{\(\) => setManuallyPaused\(true\)\}/);
  assert.doesNotMatch(course, /s7-method-num/);
  assert.doesNotMatch(services, /services-engagement-number/);
});
