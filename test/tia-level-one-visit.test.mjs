import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { checkoutSampleVisit, createMotorTracking } from "../src/tia-level-one-visit.js";

const visit = "6cc2b195-bb59-4e50-b08f-63aa921963d8";
const followingVisit = "e5bd90c4-48d0-4140-8cb4-d70850ead1bf";
const campaign = "utm_source=facebook&utm_medium=organic&utm_campaign=tia_nivel1";
const otherCampaign = campaign.replace("facebook", "instagram");
const script = readFileSync(new URL("../public/muestras/tia-portal/recorrido.js", import.meta.url), "utf8");
const origin = "https://www.bojautomatizacion.com";
const day = 24 * 60 * 60 * 1000;
const now = 1796126400000;
const key = "boj-tia-n1-visit";

function sample({ browser, search = "", sample = "enclavamiento", uuid = visit, time = now }) {
  const makeLink = (path) => ({
    href: path,
    setAttribute(name, value) { this[name] = value; },
  });
  const offers = [makeLink("/cursos/tia-portal#tia-compra"), makeLink("/muestras/tia-portal/temporizador-ton")];
  const requests = [];
  runInNewContext(script, {
    document: { body: { dataset: { n1Sample: sample } }, querySelectorAll: () => offers },
    navigator: browser.navigator,
    location: { origin, search },
    localStorage: browser.localStorage,
    sessionStorage: browser.sessionStorage,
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

function storage() {
  const store = new Map();
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, value),
  };
}

function storageBrowser() {
  return {
    navigator: {},
    location: { search: "" },
    localStorage: storage(),
    sessionStorage: storage(),
  };
}

function motor(browser, uuid = followingVisit) {
  const requests = [];
  browser.crypto = { randomUUID: () => uuid };
  browser.fetch = async (_, options) => {
    requests.push(JSON.parse(options.body));
    return { ok: true };
  };
  return { record: createMotorTracking(browser), requests };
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

test("el motor sin UTM conserva la visita anterior y su vencimiento original", () => {
  const browser = storageBrowser();
  const firstOpened = Date.now() - day;
  browser.localStorage.setItem(key, JSON.stringify({ visit, campaign, firstOpened }));
  const { record, requests } = motor(browser);
  record("view");
  assert.deepEqual(requests[0], {
    visit, sample: "motor-view", utm_source: "facebook", utm_medium: "organic", utm_campaign: "tia_nivel1",
  });
  assert.equal(checkoutSampleVisit(browser), visit);
  const after = sample({ browser, time: Date.now(), uuid: followingVisit });
  assert.equal(after.requests[0].data.visit, visit);
  assert.equal(after.offers[0].href, "/cursos/tia-portal?" + campaign + "#tia-compra");
  assert.equal(checkoutSampleVisit(browser, firstOpened + 7 * day), null);
  assert.equal(sample({ browser, time: firstOpened + 7 * day, uuid: followingVisit }).requests[0].data.visit, followingVisit);
  assert.deepEqual(JSON.parse(browser.localStorage.getItem(key)).others, []);
});

test("dos pestañas conservan sus visitas sin UTM y al alternar entre anuncios y muestras", () => {
  const a = storageBrowser(), b = storageBrowser();
  b.localStorage = a.localStorage;
  a.location.search = "?" + campaign;
  b.location.search = "?" + otherCampaign;
  const first = motor(a, visit);
  first.record("view");
  assert.equal(checkoutSampleVisit(b), null);
  sample({ browser: b, search: b.location.search, uuid: followingVisit, time: Date.now() });
  assert.equal(checkoutSampleVisit(a), visit);
  assert.equal(checkoutSampleVisit(b), followingVisit);
  a.location.search = b.location.search = "";
  first.record("start");
  assert.equal(first.requests[1].visit, visit);
  assert.equal(first.requests[1].utm_source, "facebook");
  assert.equal(checkoutSampleVisit(b), followingVisit);
  const second = sample({ browser: b, time: Date.now() });
  assert.equal(second.requests[0].data.visit, followingVisit);
  assert.equal(second.requests[0].data.utm_source, "instagram");
  assert.equal(checkoutSampleVisit(a), visit);
  const third = sample({ browser: b, search: "?" + campaign, time: Date.now(), uuid: followingVisit });
  assert.equal(third.requests[0].data.visit, visit);
  assert.equal(checkoutSampleVisit(b), visit);
  b.location.search = "?" + otherCampaign;
  const last = motor(b, visit);
  last.record("complete");
  assert.equal(last.requests[0].visit, followingVisit);
  assert.equal(last.requests[0].utm_source, "instagram");
});

test("el historial se limita a ocho campañas vigentes sin datos adicionales ni historiales anidados", () => {
  const browser = storageBrowser();
  for (let n = 0; n < 10; n++) {
    const search = "?" + campaign + n + "&email=oculto@example.test&fbclid=ignored";
    const uuid = visit.slice(0, -1) + n;
    sample({ browser, search, uuid, time: now + n });
  }
  const { others, ...latest } = JSON.parse(browser.localStorage.getItem(key));
  assert.equal(others.length, 7);
  for (const [index, item] of [latest, ...others].entries()) {
    const n = 9 - index;
    assert.deepEqual(item, { visit: visit.slice(0, -1) + n, firstOpened: now + n, campaign: campaign + n });
  }
  browser.location.search = "?" + campaign + 2;
  assert.equal(checkoutSampleVisit(browser, now + day), visit.slice(0, -1) + 2);
  assert.equal(checkoutSampleVisit(browser, now + 7 * day + 2), null);
  browser.location.search = "?" + campaign + 1;
  assert.equal(checkoutSampleVisit(browser, now + day), null);
});

test("una pestaña cuyo recorrido venció no hereda otro anuncio abierto más tarde", () => {
  const a = storageBrowser(), b = storageBrowser();
  b.localStorage = a.localStorage;
  sample({ browser: a, search: "?" + campaign });
  sample({ browser: b, search: "?" + otherCampaign, uuid: followingVisit, time: now + day });
  const expiry = now + 7 * day;
  assert.equal(checkoutSampleVisit(a, expiry), null);
  assert.equal(checkoutSampleVisit(b, expiry), followingVisit);
  const direct = sample({ browser: a, time: expiry });
  assert.equal(direct.requests[0].data.utm_source, undefined);
  assert.equal(direct.offers[0].href, "/cursos/tia-portal#tia-compra");
  assert.equal(checkoutSampleVisit(b, expiry), followingVisit);
});

test("sin almacenamiento de sesión se usa la última visita y con privacidad activada no se mide", () => {
  const browser = storageBrowser();
  browser.sessionStorage = new Proxy({}, { get() { throw Error("denied"); } });
  sample({ browser, search: "?" + campaign, time: Date.now() });
  const { record, requests } = motor(browser);
  record("view");
  assert.equal(requests[0].visit, visit);
  const before = browser.localStorage.getItem(key);
  for (const privacy of [{ doNotTrack: "1" }, { globalPrivacyControl: true }]) {
    browser.navigator = privacy;
    record("start");
    const lesson = sample({ browser, time: Date.now() });
    assert.equal(lesson.offers[0].href, "/cursos/tia-portal#tia-compra");
    assert.equal(lesson.requests.length, 0);
    assert.equal(checkoutSampleVisit(browser), null);
    assert.equal(browser.localStorage.getItem(key), before);
  }
  assert.equal(requests.length, 1);
});

test("La práctica en la ficha conserva solo los tres códigos, reutiliza el recorrido y respeta la privacidad", () => {
  const browser = storageBrowser(), bodies = [];
  const ids = [visit, followingVisit];
  browser.crypto = { randomUUID: () => ids.shift() };
  browser.fetch = async (url, options) => {
    bodies.push([url, JSON.parse(options.body), options.referrerPolicy]);
    return { ok: true };
  };
  browser.location.search = "?utm_source=meta&utm_medium=paid_social&utm_campaign=tia_n1_carrusel&fbclid=ignorar";
  const record = createMotorTracking(browser);
  assert.equal(bodies.length, 0);
  for (const step of ["view", "view", "start", "start", "complete", "other"]) record(step);
  assert.deepEqual(bodies.map(row => row[1].sample), ["motor-view", "motor-start", "motor-complete"]);
  assert.deepEqual(bodies[0], ["/api/tia?action=sample-open", {
    sample: "motor-view", visit, utm_source: "meta", utm_medium: "paid_social", utm_campaign: "tia_n1_carrusel",
  }, "no-referrer"]);
  assert.equal(checkoutSampleVisit(browser), visit);
  const lesson = sample({ browser, search: browser.location.search, time: Date.now(), uuid: followingVisit });
  assert.equal(lesson.requests[0].data.visit, visit);
  browser.location.search = "?" + otherCampaign;
  record("view");
  assert.equal(bodies[3][1].visit, followingVisit);
  browser.navigator.doNotTrack = "1";
  record("start");
  browser.navigator = { globalPrivacyControl: true };
  record("start");
  browser.navigator = {};
  Object.defineProperty(browser, "localStorage", { get() { throw new Error("blocked"); } });
  record("start");
  assert.equal(bodies.length, 4);
});

test("Impultienda conserva la campaña y ofrece ambos métodos al alternar las dos muestras", () => {
  const browser = storageBrowser();
  const query = "checkout=impultienda&utm_source=Facebook&utm_medium=paid_social&utm_campaign=N1%20Diciembre&utm_content=Reel%201%20%2B%20TON%20%232&utm_term=Principiantes&utm_id=123&email=oculto%40example.test&fbclid=omitido";
  const first = sample({ browser, search: "?" + query });
  const prices = new URL(first.offers[0].href);
  assert.equal(prices.origin + prices.pathname + prices.hash, "https://bojautomatizacion.impultienda.ar/#inscripcion");
  assert.deepEqual(Object.fromEntries(prices.searchParams), {
    utm_source: "Facebook", utm_medium: "paid_social", utm_campaign: "N1 Diciembre",
    utm_content: "Reel 1 + TON #2", utm_term: "Principiantes", utm_id: "123",
  });
  const alternate = new URL(first.offers[1].href, origin);
  assert.equal(alternate.searchParams.get("checkout"), "impultienda");
  assert.equal(alternate.pathname, "/muestras/tia-portal/temporizador-ton");
  const second = sample({ browser: storageBrowser(), search: alternate.search, sample: "temporizador-ton" });
  assert.equal(second.offers[0].href, first.offers[0].href);
});

test("el retorno funciona con GPC, con la campaña anterior y sin parámetros ajenos", () => {
  const browser = storageBrowser();
  browser.navigator.globalPrivacyControl = true;
  const resolved = sample({ browser, search: "?checkout=impultienda&utm_source=one&utm_source=two&utm_content=nombre%40example.test&next=https%3A%2F%2Fpago.test" });
  assert.equal(resolved.requests.length, 0);
  assert.equal(resolved.offers[0].href, "https://bojautomatizacion.impultienda.ar/#inscripcion");
  const legacy = sample({ browser, search: "?utm_source=impultienda&utm_medium=referral&utm_campaign=tia_n1" });
  assert.equal(legacy.offers[0].href, "https://bojautomatizacion.impultienda.ar/?utm_source=impultienda&utm_medium=referral&utm_campaign=tia_n1#inscripcion");
  const direct = sample({ browser });
  assert.equal(direct.offers[0].href, "/cursos/tia-portal#tia-compra");
});
