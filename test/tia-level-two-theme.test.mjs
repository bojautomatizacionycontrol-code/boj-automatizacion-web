import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { runInNewContext } from "node:vm";

const key = "boj-tema-nivel-2";
const script = await readFile(new URL("../public/muestras/tia-portal-nivel-2/tema.js", import.meta.url), "utf8");

function openSample({ storage, systemDark = false }) {
  const root = { dataset: {} };
  const events = {};
  runInNewContext(script, {
    document: {
      documentElement: root,
      addEventListener: (type, handler) => { events[type] = handler; },
    },
    window: {
      addEventListener: (type, handler) => { events[type] = handler; },
    },
    matchMedia: (query) => {
      assert.equal(query, "(prefers-color-scheme: dark)");
      return { matches: systemDark };
    },
    localStorage: storage,
  });
  return {
    get theme() { return root.dataset.theme; },
    click: (selector) => events.click({ target: { closest: (target) => target === selector } }),
    receivePreference: (newValue) => events.storage({ key, newValue }),
  };
}

test("el tema del Nivel 2 persiste entre recargas y entre ambas muestras sin modificar el progreso", () => {
  const data = new Map([["progress", "misión completada"]]);
  const storage = { getItem: data.get.bind(data), setItem: data.set.bind(data) };
  const analog = openSample({ storage, systemDark: true });
  assert.equal(analog.theme, undefined);
  analog.click("[data-thm]");
  assert.equal(analog.theme, "light");
  assert.equal(data.get(key), "light");

  const analogReloaded = openSample({ storage, systemDark: true });
  const blocks = openSample({ storage, systemDark: true });
  assert.equal(analogReloaded.theme, "light");
  assert.equal(blocks.theme, "light");
  blocks.click("[data-run]");
  assert.equal(blocks.theme, "light");
  blocks.click("[data-thm]");
  assert.equal(blocks.theme, "dark");
  analogReloaded.receivePreference(data.get(key));
  assert.equal(analogReloaded.theme, "dark");
  assert.equal(data.get("progress"), "misión completada");
});

test("el selector funciona en la sesión aunque el navegador bloquee el almacenamiento", () => {
  const blocked = () => { throw new Error("Almacenamiento no disponible"); };
  const sample = openSample({ storage: { getItem: blocked, setItem: blocked } });
  sample.click("[data-thm]");
  assert.equal(sample.theme, "dark");
  sample.click("[data-thm]");
  assert.equal(sample.theme, "light");
});
