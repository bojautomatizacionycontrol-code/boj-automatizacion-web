import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { prices, zeroBaseArs, zeroLevel, zeroUsd } from "../shared/tia-prices.js";
import { routeFamilies } from "../src/routes/route-families.js";
import { zeroHotmartUrl, zeroSample } from "../src/routes/nivel-cero-enlaces.js";
import { prepareTiaReturn, takeTiaReturn } from "../src/tia-return.js";
import { checkoutAvailable, returnUnavailable } from "../src/routes/use-course-checkout.js";

const [path] = routeFamilies.courseLevelZero;
const campaign = "utm_source=google&utm_medium=cpc&utm_campaign=nivel_0";
const order = "a39c1947-6138-42c3-afcc-cf1ef0b4307d";

test("Nivel 0 publica solo las ocho lecciones y ofrece el ZIP a precio de lanzamiento", async t => {
  const server = await createServer({ logLevel: "silent", server: { middlewareMode: true, hmr: false } });
  t.after(() => server.close());
  const { default: Page, ZeroPurchase } = await server.ssrLoadModule("/src/routes/course-level-zero.jsx");
  const { default: Checkout } = await server.ssrLoadModule("/src/routes/course-tia-checkout.jsx");
  const html = renderToStaticMarkup(createElement(Page));
  const sampleLinks = [...html.matchAll(/href="([^"]+#1\.\d+)"/g)].map(m => m[1]);
  assert.deepEqual(sampleLinks, Array.from({length: 8}, (_,i) => zeroSample + "#1." + (i + 1)));
  assert.doesNotMatch(html, /compras están desactivadas|precios propuestos|\.zip["?]|\.pdf["?]|tia-mp-buy/i);
  assert.match(html, /59 lecciones/);
  assert.match(html, /certificado de capacitación/);
  assert.match(html, /Modelo de certificado de capacitación de BOJ · Nivel introductorio/);
  assert.equal(zeroLevel, 7);
  assert.equal(zeroUsd, 29);
  assert.equal(zeroBaseArs, 47995);
  assert.equal(prices[zeroLevel], Math.round(zeroBaseArs * .85));
  function Component(props) {
    assert.equal(props.product, "tia");
    assert.equal(props.level, zeroLevel);
    assert.match(props.copy.checkout.intro, /ZIP/);
    assert.doesNotMatch(props.copy.checkout.intro, /PDF/);
    return createElement(Checkout, props);
  }
  const checkout = { Component, mode: "live" };
  const offer = renderToStaticMarkup(createElement(ZeroPurchase, { checkout }));
  const fallback = renderToStaticMarkup(createElement(ZeroPurchase, { unavailable: true }));
  for (const text of [html, offer, fallback]) {
    assert.equal(text.split('id="precio"').length, 2);
    for (const label of ["ARS 40.796", "ARS 47.995", "15 % de lanzamiento", "Ahorras ARS 7.199", "USD 29"]) assert.ok(text.includes(label), label);
    assert.doesNotMatch(text, /Nivel 7|Vista previa|Prueba sin cargo/);
    assert.equal(text.includes("Comprar en Hotmart"), Boolean(zeroHotmartUrl));
    if (zeroHotmartUrl) {
      assert.equal(zeroHotmartUrl, "https://pay.hotmart.com/M109328792J");
      assert.equal(text.split('href="' + zeroHotmartUrl + '"').length, 2);
    } else assert.doesNotMatch(text, /pay\.hotmart\.com/);
  }
  assert.match(offer, /Pagar con Mercado Pago[^]*Recuperar mi acceso/);
  assert.match(offer, /href="#programa"/);
  assert.ok(fallback.includes(returnUnavailable.es));
  assert.doesNotMatch(fallback, /tia-mp-buy/);
  const returned = renderToStaticMarkup(createElement(ZeroPurchase, { checkout: { ...checkout, payment: { order } } }));
  assert.match(returned, /Consultando el pago/);
  assert.doesNotMatch(returned, /Pago aprobado/);
});

test("Nivel 0 requiere señal independiente de Mercado Pago en vivo y descarta estados del enlace", () => {
  for (const host of ["www.bojautomatizacion.com", "bojautomatizacion.com"]) {
    for (const mode of ["live", "off", "demo", "test"]) {
      assert.equal(checkoutAvailable({ mode, zero: true }, "zero", host), mode === "live");
      assert.equal(checkoutAvailable({ mode, zero: "true", autocad: true }, "zero", host), false);
    }
  }
  const history = { replaceState(_state, _title, next) { this.url = next; } };
  const search = "?pedido=" + order + "&status=approved&payment_id=1&email=foo%40example.org&" + campaign;
  prepareTiaReturn({ history, location: { pathname: path, search } });
  assert.equal(history.url, path + "?" + campaign + "#precio");
  assert.deepEqual(takeTiaReturn(path), { path, order });
  assert.equal(takeTiaReturn(path), undefined);
  prepareTiaReturn({ history, location: { pathname: path, search: search + "&pedido=" + order } });
  assert.deepEqual(takeTiaReturn(path), { path, order: null });
});

test("La muestra del Nivel 0 vuelve al precio de su canal, sin usar destinos ni datos personales enviados por el visitante", async () => {
  const js = await readFile("public" + zeroSample + ".js", "utf8");
  assert.doesNotMatch(js, /certificadoNivel0|id:\s*['"]2\.1['"]/);
  assert.match(js, /DESTINO_NIVEL_0\?' target="_blank" rel="noopener noreferrer"/);
  const script = js.match(/const DESTINO_NIVEL_0=([\s\S]+?\}\)\(location\.search\))/)[1];
  const go = search => runInNewContext(script, { location: { search }, URLSearchParams });
  const store = "https://boj-automatizacion-nivel-0.impultienda.ar/";
  assert.equal(go(""), path + "#precio");
  assert.equal(go("?origen=https://otro.example&" + campaign), path + "?" + campaign + "#precio");
  assert.equal(go("?origen=impultienda&origen=impultienda"), path + "#precio");
  assert.equal(go("?origen=impultienda"), store + "#precio");
  assert.equal(go("?origen=impultienda&" + campaign + "&utm_content=Post+2&fbclid=123&email=foo%40example.org"), store + "?" + campaign + "&utm_content=Post+2#precio");
  assert.equal(go("?origen=impultienda&utm_source=https://otro.example&utm_campaign=foo%40example.org&utm_id=1&utm_id=2"), store + "#precio");
});
