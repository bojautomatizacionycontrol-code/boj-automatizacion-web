import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const readSample = name => readFileSync(new URL("../public/muestras/tia-portal/" + name + ".js", import.meta.url), "utf8");
const campaign = "utm_source=instagram&utm_medium=organic&utm_campaign=tia_n1";
const origin = "https://www.bojautomatizacion.com";
const noop = () => {};

// Reanuda una práctica con una respuesta pendiente y ejecuta ambos scripts públicos.
function resume({ slug, id, missions }, store, completed = false) {
  const answers = { 0: true, 1: true, 2: true, 3: completed };
  const progress = { m: { [id]: Array.from({ length: missions }, (_, i) => i) }, q: { [id]: answers } };
  const saved = new Map([["boj-tia-muestra-" + slug + "-ed2", JSON.stringify(progress)]]);
  const clicks = [], scrolls = [], links = [];
  const element = () => ({
    classList: { add: noop, remove: noop, toggle: noop }, style: {}, firstElementChild: {},
    dataset: {}, querySelectorAll: () => [], querySelector: element,
  });
  const main = element(), done = { hidden: true };
  const nodes = { "#main": main, "#done": done, ".sample-offer": { scrollIntoView: opts => scrolls.push(opts) } };
  const ctx = {
    document: {
      body: { dataset: { n1Sample: slug } }, documentElement: element(),
      querySelector: s => s === "dialog[open]" ? null : nodes[s] ?? element(),
      querySelectorAll: s => s.startsWith("a[") ? links : [],
      addEventListener: (type, fn) => { if (type === "click") clicks.push(fn); },
    },
    location: { origin, hash: "", search: "?" + campaign + (store ? "&checkout=impultienda" : "") },
    URL, URLSearchParams, navigator: { globalPrivacyControl: true },
    localStorage: { getItem: k => saved.get(k), setItem: (k, v) => saved.set(k, v) },
    window: { scrollTo: noop }, performance: { now: () => 0 }, requestAnimationFrame: noop,
    ResizeObserver: class { observe() {} disconnect() {} }, matchMedia: () => ({ matches: true, addEventListener: noop }),
    addEventListener: noop, setTimeout: noop, clearTimeout: noop,
  };
  runInNewContext(readSample("recorrido"), ctx);
  runInNewContext(readSample(slug), ctx);
  const offers = [...main.innerHTML.matchAll(/<section class="sample-offer"[^>]*>([\s\S]*?)<\/section>/g)];
  assert.equal(offers.length, 1);
  const offer = offers[0][1];
  for (const [, href, label] of offer.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)/g)) {
    links.push({ href, firstChild: { nodeType: 3, textContent: label }, setAttribute(k, v) { this[k] = v; } });
  }
  function answer(o) {
    const question = { ...element(), dataset: { q: "3" } };
    const target = { ...element(), dataset: { o }, closest: s => s === "button,input" ? target : s === ".q" ? question : null };
    for (const click of clicks) click({ target, preventDefault: noop });
  }
  return { answer, done, scrolls, links, offer };
}

for (const lesson of [
  { slug: "enclavamiento", id: "enclavamiento", missions: 7, other: "temporizador-ton", project: /arranque estrella-triángulo/ },
  { slug: "temporizador-ton", id: "ton", missions: 6, other: "enclavamiento", project: /semáforo con cruce peatonal/ },
]) {
  test(lesson.slug + " · al completar la práctica se ve una sola propuesta con precio según el origen", () => {
    for (const store of [false, true]) {
      const { answer, done, scrolls, links, offer } = resume(lesson, store);
      assert.match(offer, /id="done"[^>]*hidden>.*Lección completada/);
      assert.match(offer, lesson.project);
      assert.match(offer, /taller completo para computadora.*23 lecciones interactivas.*guía PDF de 46 páginas/);
      answer("0");
      assert.equal(done.hidden, true);
      assert.equal(scrolls.length, 0);
      answer("1");
      answer("1");
      assert.equal(done.hidden, false);
      assert.equal(scrolls.length, 1);
      assert.equal(scrolls[0].behavior, "instant");
      assert.equal(links.length, 2);
      assert.equal(links[0].href, store ? "https://bojautomatizacion.impultienda.ar/checkout?" + campaign : "/cursos/tia-portal?" + campaign + "#tia-compra");
      assert.match(links[0].firstChild.textContent, store ? /Comprar Nivel 1 en Impultienda/ : /Ver precio/);
      assert.equal(links[1].href, "/muestras/tia-portal/" + lesson.other + "?" + campaign + (store ? "&checkout=impultienda" : ""));
    }
    const restored = resume(lesson, false, true);
    assert.equal(restored.done.hidden, false);
    assert.equal(restored.scrolls.length, 0);
  });
}
