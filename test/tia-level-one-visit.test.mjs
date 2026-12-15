import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { checkoutSampleVisit } from "../src/tia-level-one-visit.js";

const visit = "6cc2b195-bb59-4e50-b08f-63aa921963d8";
const followingVisit = "e5bd90c4-48d0-4140-8cb4-d70850ead1bf";
const campaign = "utm_source=facebook&utm_medium=organic&utm_campaign=tia_nivel1";
const otherCampaign = campaign.replace("facebook", "instagram");
const script = readFileSync(new URL("../public/muestras/tia-portal/recorrido.js", import.meta.url), "utf8");
const origin = "https://www.bojautomatizacion.com";
const day = 24 * 60 * 60 * 1000;
const now = 1796126400000;

function sample({ browser, search = "", sample = "enclavamiento", uuid = visit, time = now }) {
  const makeLink = (path) => ({
    href: path,
    setAttribute(_, value) { this.href = value; },
  });
  const offers = [makeLink("/cursos/tia-portal#tia-compra"), makeLink("/muestras/tia-portal/temporizador-ton")];
  const requests = [];
  runInNewContext(script, {
    document: { body: { dataset: { n1Sample: sample } }, querySelectorAll: () => offers },
    navigator: browser.navigator,
    location: { origin, search },
    localStorage: browser.localStorage,
    Date: { now: () => time },
    URL, URLSearchParams,
    crypto: { randomUUID: () => uuid },
    fetch(url, options) {
      requests.push({ url, ...options, data: JSON.parse(options.body) });
      return Promise.resolve({ ok: true });
    },
  });
  return { offers, requests };
}

function storageBrowser() {
  const store = new Map();
  return {
    navigator: {},
    location: { search: "" },
    localStorage: {
      getItem: (key) => store.get(key) ?? null,
      setItem: (key, value) => store.set(key, value),
    },
  };
}

test("el recorrido enlaza la muestra con la compra, preserva la campaña y no propaga otros datos", () => {
  const browser = storageBrowser();
  const first = sample({ browser, search: "?" + campaign + "&email=oculto@example.test&fbclid=ignored" });
  assert.equal(first.offers[0].href, "/cursos/tia-portal?" + campaign + "#tia-compra");
  assert.equal(first.offers[1].href, "/muestras/tia-portal/temporizador-ton?" + campaign);
  assert.equal(first.requests[0].url, "/api/tia?action=sample-open");
  assert.deepEqual(first.requests[0].data, {
    visit,
    sample: "enclavamiento",
    utm_source: "facebook",
    utm_medium: "organic",
    utm_campaign: "tia_nivel1",
  });
  assert.equal(first.requests[0].referrerPolicy, "no-referrer");
  const second = sample({ browser, sample: "temporizador-ton", uuid: followingVisit, time: now + day });
  assert.equal(second.requests[0].data.visit, visit);
  assert.equal(second.requests[0].data.sample, "temporizador-ton");
  assert.equal(second.requests[0].data.utm_source, "facebook");
  browser.location.search = "?" + campaign;
  assert.equal(checkoutSampleVisit(browser, now + day), visit);
  assert.equal(checkoutSampleVisit(browser, now + 7 * day), null);
  browser.location.search = "?" + otherCampaign;
  assert.equal(checkoutSampleVisit(browser, now + day), null);
  const third = sample({ browser, search: browser.location.search, uuid: followingVisit, time: now + day });
  assert.equal(third.requests[0].data.visit, followingVisit);
  assert.equal(checkoutSampleVisit(browser, now + day), followingVisit);
});

test("la práctica y la atribución por enlaces siguen funcionando si el navegador impide medir", () => {
  const browser = storageBrowser();
  browser.navigator.globalPrivacyControl = true;
  const optedOut = sample({ browser, search: "?" + campaign });
  assert.equal(optedOut.requests.length, 0);
  assert.equal(optedOut.offers[0].href, "/cursos/tia-portal?" + campaign + "#tia-compra");
  assert.equal(checkoutSampleVisit(browser, now), null);
  browser.navigator = {};
  browser.localStorage = new Proxy({}, { get() { throw Error("denied"); } });
  const blocked = sample({ browser, search: "?" + campaign });
  assert.equal(blocked.requests.length, 0);
  assert.equal(blocked.offers[0].href, "/cursos/tia-portal?" + campaign + "#tia-compra");
  assert.equal(checkoutSampleVisit(browser, now), null);
});

test("sin campaña válida solo se informa la apertura y el identificador aleatorio", () => {
  const browser = storageBrowser();
  const direct = sample({ browser, search: "?utm_source=nombre%40example.test&utm_medium=organic&utm_campaign=x" });
  assert.deepEqual(direct.requests[0].data, { visit, sample: "enclavamiento" });
  assert.equal(direct.offers[0].href, "/cursos/tia-portal#tia-compra");
});
