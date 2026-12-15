import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

// Ejecuta el archivo público sin modificarlo. El reloj avanza en pasos de 100 ms
// y los controles usan los mismos eventos que la aplicación.
function sample(slug, id) {
  const source = readFileSync(new URL(`../public/muestras/tia-portal/${slug}.js`, import.meta.url), "utf8");
  const handlers = {}, storage = new Map();
  let now = 0, frame;
  const noop = () => {};
  const element = () => ({
    classList: { add: noop, remove: noop, toggle: noop }, style: {}, firstElementChild: {},
    dataset: {}, querySelectorAll: () => [], focus: noop,
  });
  const trace = { clientWidth: 0, clientHeight: 200 }, done = {};
  const nodes = { "#main": element(), "#trs": trace, "#done": done };
  const document = {
    documentElement: element(), querySelectorAll: () => [],
    querySelector: s => s === "dialog[open]" ? null : nodes[s] ?? element(),
    addEventListener: (name, fn) => (handlers[name] ??= []).push(fn),
  };
  runInNewContext(source, {
    document, window: { scrollTo: noop }, location: { hash: "" }, scrollY: 0, scrollTo: noop,
    localStorage: { getItem: k => storage.get(k), setItem: (k, v) => storage.set(k, v) },
    performance: { now: () => now }, requestAnimationFrame: fn => { frame = fn; },
    ResizeObserver: class { observe() {} disconnect() {} }, matchMedia: () => ({ addEventListener: noop }),
    addEventListener: noop, setTimeout: noop, clearTimeout: noop,
  }, { filename: slug + ".js" });

  const tick = (ms = 100) => { for (let i = 0; i < ms; i += 100) frame(now += 100); };
  function event(name, data = {}, key) {
    const target = { ...element(), ...data, closest: s => s === "button,input" ? target : s === ".q" ? data.question : null };
    for (const fn of handlers[name]) fn({ target, key, preventDefault: noop });
  }
  const click = (dataset, props) => event("click", { dataset, ...props });
  function tap(key = "1") {
    event("keydown", {}, key);
    tick();
    event("keyup", {}, key);
  }
  function progress(count) {
    const record = [...storage.values()].filter(v => v.startsWith("{")).map(v => JSON.parse(v)).find(v => v.m);
    assert.ok(record, "No se guardó el progreso");
    assert.deepEqual(record.m[id] ?? [], Array.from({ length: count }, (_, i) => i));
    assert.equal(done.hidden, true, "Faltan las preguntas de la evaluación");
  }
  function program(...pairs) {
    for (const [i, [e, o]] of pairs.entries()) {
      for (const [f, value] of Object.entries({ e, o })) {
        event("change", { dataset: { cph: "abc"[i], f }, value });
      }
    }
    click({ cpt: "1" });
  }
  function quiz(...answers) {
    for (const [i, answer] of answers.entries()) {
      const question = { ...element(), dataset: { q: String(i) }, querySelector: element };
      if (i === answers.length - 1) {
        click({ o: String(1 - answer) }, { question });
        assert.equal(done.hidden, true, "Una respuesta incorrecta no debe completar la lección");
      }
      click({ o: String(answer) }, { question });
      assert.equal(done.hidden, i < answers.length - 1);
    }
  }
  return { tick, tap, click, progress, trace, program, quiz };
}

test("Enclavamiento · retención, paro, prioridad, reinicio, error, reparación y programa", () => {
  const { tick, tap, click, progress, program, quiz } = sample("enclavamiento", "enclavamiento");
  tap("2");
  click({}, { id: "rst" });
  tick();
  progress(0);
  tap();
  tick(1600);
  progress(1);
  tap("2");
  progress(2);
  click({ lock: "I0.1" });
  tap();
  click({ lock: "I0.1" });
  progress(3);
  tap();
  tick();
  click({}, { id: "rst" });
  tick();
  progress(4);
  click({}, { id: "alt", checked: true });
  tick();
  tap("2");
  progress(5);
  click({ fprov: "1" });
  tap();
  tick();
  click({ fo: "1" });
  progress(5);
  click({ ffix: "1" });
  progress(6);
  click({ cpon: "1" });
  program(["NO", "I0.0"], ["NC", "I0.1"]);
  progress(6);
  program(["NO", "Q0.0"], ["NC", "I0.1"]);
  progress(7);
  quiz(0, 1, 1, 1);
});

test("TON · arranque, interrupción, diagrama visible, pulso, reparación y programa", () => {
  const { tick, tap, click, progress, trace, program, quiz } = sample("temporizador-ton", "ton");
  tap();
  tick(500);
  tap();
  progress(0);
  tap();
  tick(2800);
  progress(0);
  tick();
  progress(1);
  tap();
  tap();
  tick(1100);
  tap();
  progress(2);
  trace.clientWidth = 600;
  tap();
  tick(2900);
  progress(3);
  tap();
  click({}, { id: "alt", checked: true });
  tap();
  tick(3900);
  progress(3);
  tick();
  progress(4);
  tap();
  click({ fprov: "1" });
  tap();
  tick(3500);
  click({ fo: "0" });
  click({ ffix: "1" });
  progress(4);
  click({ fo: "1" });
  click({ ffix: "1" });
  progress(5);
  click({ cpon: "1" });
  program(["NO", "I0.0"], ["TON", "2000"], ["=", "Q0.0"]);
  progress(5);
  program(["NO", "I0.0"], ["TON", "3000"], ["=", "Q0.0"]);
  progress(6);
  quiz(1, 0, 1, 1);
});
