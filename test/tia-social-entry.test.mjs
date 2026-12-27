import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { opensTiaSample } from "../src/tia-social-entry.js";
import { legacyTiaBioPath } from "../src/routes/tia-legacy-bio.js";

const redirects = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8")).redirects;
const legacy = { pathname: "/", hash: "#/inicio", search: "" };
const levelOne = "/cursos/tia-portal";
const ig = "?utm_source=instagram&utm_medium=organic_social&utm_campaign=tia_n1_bio_ig";
const tt = "?utm_source=tiktok&utm_medium=organic_social&utm_campaign=tia_n1_bio_tt";
const lt = "?utm_source=linktree&utm_medium=organic_social&utm_campaign=tia_n1_bio_linktree";

test("los accesos de las biografías redirigen temporalmente a la práctica de Nivel 1", () => {
  for (const [source, search] of [["/ig", ig], ["/tt", tt]]) {
    const rule = redirects.find(rule => rule.source === source);
    assert.equal(rule.permanent, false);
    assert.equal(rule.destination, "https://www.bojautomatizacion.com" + levelOne + search);
    assert.equal(opensTiaSample(levelOne, new URL(rule.destination)), true);
  }
});

test("las biografías y los anuncios conservan las anclas de compra y las demás campañas", () => {
  for (const search of [ig, tt, lt, "?utm_source=meta&utm_medium=paid_social&utm_campaign=tia_n1"]) {
    assert.equal(opensTiaSample(levelOne, { search, hash: "#tia-muestra" }), true);
    assert.equal(opensTiaSample(levelOne, { search, hash: "" }), true);
    for (const hash of ["#tia-compra", "#tia-comprar", "#tia-temario"]) {
      assert.equal(opensTiaSample(levelOne, { search, hash }), false);
    }
    assert.equal(opensTiaSample("/cursos/tia-portal-nivel-2", { search }), false);
  }
  for (const search of ["", ig + "&utm_source=instagram", ig.replace("instagram", "tiktok"), tt.replace("bio_tt", "reel")]) {
    assert.equal(opensTiaSample(levelOne, { search }), false);
  }
});

test("el enlace histórico de la biografía usa solo tres códigos y distingue cada red de Linktree", () => {
  const location = { ...legacy, hash: "#/inicio?email=oculto%40example.test", search: "?fbclid=privado" };
  for (const [referrer, ua, expected] of [
    ["https://l.instagram.com/?user=privado", "", ig],
    ["https://www.tiktok.com/@ejemplo", "", tt],
    ["https://linktr.ee/ejemplo", "", lt],
    ["https://linktr.ee/", "Mozilla/5.0 Instagram 356.0.0", ig],
    ["https://linktr.ee/", "Mozilla/5.0 musical_ly_36.1.0", tt],
    ["", "Mozilla/5.0 Mobile/15 TikTok/35.0.0", tt],
    ["", "Mozilla/5.0 Instagram 356.0.0 Android", ig],
  ]) {
    assert.equal(legacyTiaBioPath(location, referrer, ua), levelOne + expected);
  }
});

test("se respetan enlaces normales, favoritos, campañas ajenas y referencias no verificables", () => {
  for (const overrides of [
    { hash: "" }, { pathname: "/inicio", hash: "" }, { pathname: "/cursos" }, { hash: "#/servicios" },
    { hash: "#/inicio#contacto" }, { hash: "#/inicio?utm_source=otro" },
    { search: "?utm_content=otro" }, { search: "?UTM_CAMPAIGN=otro" }, { search: tt },
  ]) {
    assert.equal(legacyTiaBioPath({ ...legacy, ...overrides }, "https://instagram.com/", ""), null);
  }
  for (const referrer of [
    "", "malformado", "https://instagram.com.ejemplo.test/", "https://notiktok.com/",
    "https://example.test/?origin=https://tiktok.com", "https://linktr.ee@evil.test/",
    "https://www.bojautomatizacion.com/", "ftp://instagram.com/",
  ]) {
    assert.equal(legacyTiaBioPath(legacy, referrer, "Mozilla/5.0 Chrome/123"), null);
  }
});

test("la migración conserva las demás rutas y combina sus consultas sin desviar enlaces normales", async () => {
  const entry = readFileSync(new URL("../src/main.jsx", import.meta.url), "utf8");
  const body = entry.slice(entry.indexOf("async function migrateLegacyHash()"), entry.indexOf("async function bootstrap()"));
  async function migrate(path, referrer = "https://instagram.com/", expectedLegacy = false) {
    const changes = [];
    await runInNewContext(body + "\nmigrateLegacyHash()", {
      window: {
        location: new URL(path, "https://www.bojautomatizacion.com"),
        history: { replaceState: (state, _, url) => {
          assert.equal(Boolean(state?.legacyHome), expectedLegacy);
          changes.push(url);
        } },
      },
      document: { referrer }, navigator: { userAgent: "" }, URLSearchParams,
      preloadRouteFamily: async route => route === levelOne ? { legacyTiaBioPath } : null,
    });
    return changes;
  }
  assert.deepEqual(await migrate("/#/inicio"), [levelOne + ig]);
  assert.deepEqual(await migrate("/#/inicio", "", true), ["/"]);
  assert.deepEqual(await migrate("/?utm_source=otro#/inicio"), ["/?utm_source=otro"]);
  assert.deepEqual(await migrate("/?a=1&b=2#/servicios/?b=3?4"), ["/servicios?a=1&b=3%3F4"]);
  for (const path of ["/", "/inicio", "/cursos/tia-portal#tia-compra"]) {
    assert.deepEqual(await migrate(path), []);
  }
});
