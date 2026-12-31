import test from "node:test";
import assert from "node:assert/strict";
import { stat, readdir } from "node:fs/promises";
import { createServer } from "vite";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { routeFamilies } from "../src/routes/route-families.js";
import { autocadLevel, autocadUsd, prices } from "../shared/tia-prices.js";
import { autocadCheckoutCopy, checkoutCopy } from "../src/routes/course-tia-checkout-copy.js";
import { checkoutAvailable, returnUnavailable } from "../src/routes/use-course-checkout.js";
import { prepareTiaReturn, takeTiaReturn } from "../src/tia-return.js";
import { hotmartLinks } from "../src/hotmart-links.js";

const hotmart = 'href="https://pay.hotmart.com/E109158070C"';
const order = "039c1947-6138-42c3-afcc-cf1ef0b4307d";

test("AutoCAD muestra el material de BOJ, temario y precio de Hotmart incluso sin Mercado Pago", async t => {
  const server = await createServer({ logLevel: "silent", server: { middlewareMode: true, hmr: false } });
  t.after(() => server.close());
  const { default: Course, autocadHotmartActive } = await server.ssrLoadModule("/src/routes/course-autocad.jsx");
  const { manualSelection } = await server.ssrLoadModule("/src/routes/autocad-preview.js");
  assert.equal(new Set(manualSelection.map(p => p.page)).size, 15);
  assert.equal(new Set(manualSelection.map(p => p.image)).size, 15);
  for (const { page, es, en, pt, image } of manualSelection) {
    assert.ok(es && en && pt && page >= 1 && page <= 73);
    assert.match(image, /autocad-manual-preview\/.+\.webp$/);
  }
  assert.deepEqual((await readdir("public/videos/autocad")).sort(), ["brida.mp4", "brida.webp"]);
  for (const ext of ["mp4", "webp"]) assert.ok((await stat("public/videos/autocad/brida." + ext)).size > 10000);
  for (const route of routeFamilies.courseAutocad) {
    const html = renderToStaticMarkup(createElement(Course, { route }));
    assert.match(html, /<h1[^>]*>[^<]*AutoCAD/);
    assert.match(html, /1 \/ 15/);
    assert.match(html, /href="#lecciones"[^]*id="lecciones"[^]*id="material"/);
    assert.deepEqual([...html.matchAll(/href="\/muestras\/autocad\/([^"]+#[^"]+)"/g)].map(m => m[1]),
      ["modulo-1#interfaz", "taller#coordenadas", "taller#brida"]);
    assert.match(html, /Mi avance/);
    assert.match(html, /certificado de BOJ|BOJ certificate|certificado BOJ/);
    assert.doesNotMatch(html, /Try 3 free lessons|Testar 3 aulas grátis|Mercado Pago/);
    assert.match(html, /<video[^>]*poster="\/videos\/autocad\/brida.webp"[^>]*src="\/videos\/autocad\/brida.mp4"/);
    assert.match(html, /id="material"[^]*id="ac-taller"[^]*id="programa"[^]*id="ac-compra"[^]*USD 29/);
    assert.equal((html.match(/<details /g) || []).length, 6);
    for (const id of ["ac-taller", "ac-compra", "programa", "material"]) assert.ok(html.includes('href="#' + id + '"'));
    assert.equal(html.split(hotmart).length - 1, Number(autocadHotmartActive));
    assert.doesNotMatch(html, /ac-draft|tia-mp-buy|solidworks-cad|\.zip["?]|\.dwg["?]|\.pdf["?]/i);
  }
});

test("el cobro de AutoCAD requiere habilitación independiente y en producción solo acepta modo live", () => {
  for (const mode of ["live", "demo", "test", "off"]) {
    for (const autocad of [null, false, 1, undefined, "true"]) {
      assert.equal(checkoutAvailable({ mode, s7: true, diagnosis: true, autocad }, "autocad"), false);
    }
    const config = { mode, autocad: true };
    assert.equal(checkoutAvailable(config, "autocad", "127.0.0.1"), mode !== "off");
    for (const host of ["bojautomatizacion.com", "www.bojautomatizacion.com"]) {
      assert.equal(checkoutAvailable(config, "autocad", host), mode === "live");
    }
  }
});

test("el retorno de AutoCAD limpia el enlace, descarta estados no confirmados y aísla el pedido", () => {
  for (const pathname of routeFamilies.courseAutocad) {
    const history = { replaceState(_state, _title, url) { this.url = url; } };
    const search = "?pedido=" + order + "&status=approved&payment_id=1&email=foo%40example.org";
    prepareTiaReturn({ history, location: { pathname, search } });
    assert.equal(history.url, pathname + "#ac-compra");
    assert.deepEqual(takeTiaReturn(pathname), { path: pathname, order });
    assert.equal(takeTiaReturn(pathname), undefined);
    prepareTiaReturn({ history, location: { pathname, search } });
    assert.equal(takeTiaReturn("/cursos/solidworks"), undefined);
    prepareTiaReturn({ history, location: { pathname, search: "?pedido=invalido&status=approved" } });
    assert.deepEqual(takeTiaReturn(pathname), { path: pathname, order: null });
  }
});

test("AutoCAD cobra con BOJ y ofrece recuperación del manual y taller en los tres idiomas", async t => {
  const server = await createServer({ logLevel: "silent", server: { middlewareMode: true, hmr: false } });
  t.after(() => server.close());
  const { AutoCADCourseContent: Content } = await server.ssrLoadModule("/src/routes/course-autocad.jsx");
  const { default: Checkout, CheckoutDialog, PurchaseForm } = await server.ssrLoadModule("/src/routes/course-tia-checkout.jsx");
  const { autocadCopy } = await server.ssrLoadModule("/src/routes/autocad-copy.js");
  const render = props => renderToStaticMarkup(createElement(Content, { international: true, ...props }));
  assert.equal(autocadLevel, 6);
  assert.equal(autocadUsd, 29);
  assert.equal(prices[autocadLevel], 47995);
  function Component(props) {
    assert.equal(props.product, "tia");
    assert.equal(props.level, autocadLevel);
    return createElement(Checkout, props);
  }
  for (const route of routeFamilies.courseAutocad) {
    const language = route.startsWith("/en/") ? "en" : route.startsWith("/pt/") ? "pt" : "es";
    const copy = autocadCopy[language];
    const labels = { ...checkoutCopy[language], ...autocadCheckoutCopy[language] };
    const amount = language === "en" ? "ARS 47,995" : "ARS 47.995";
    const pending = render({ route, international: false, checkout: { Component, mode: "live" } });
    assert.ok(pending.includes(copy.soon) && pending.includes("tia-mp-buy") && !pending.includes(hotmart));
    assert.ok(!pending.includes(hotmartLinks.subscriptionManagementUrl));
    const fallback = render({ route, unavailable: true });
    assert.match(fallback, /role="alert"/);
    assert.ok(fallback.includes(returnUnavailable[language]) && fallback.includes(hotmart));
    assert.doesNotMatch(fallback, /tia-mp-buy/);
    for (const mode of ["live", "demo", "test"]) {
      const html = render({ route, checkout: { Component, mode } });
      assert.equal(html.split('id="ac-compra"').length - 1, 1);
      assert.equal(html.split("tia-mp-buy").length - 1, 1);
      assert.equal(html.split(hotmart).length - 1, 1);
      const panel = html.split('id="ac-compra"')[1];
      assert.doesNotMatch(panel, /tia-compra|sw-compra|tia-pdf|Nivel 6|Level 6|Nível 6|SolidWorks|TIA Portal/);
      const [local, international] = panel.split('class="tia-channel tia-hotmart"');
      for (const value of [copy.title, 'href="#material"', amount, labels.pay, labels.installments, labels.recover, labels.directMaterial]) assert.ok(local.includes(value), value);
      for (const value of ["USD 29", copy.buy, hotmart, labels.hotmart, labels.hotmartMaterial, hotmartLinks.subscriptionManagementUrl]) assert.ok(international.includes(value), value);
      for (const recovery of [true, false]) {
        const form = renderToStaticMarkup(createElement(CheckoutDialog, { mode, labels, course: copy.title },
          createElement(PurchaseForm, { mode, labels, language, amount, recovery, product: "tia", level: autocadLevel })));
        assert.ok(form.includes(recovery ? labels.recoverIntro : labels.intro));
        assert.equal(form.includes(labels.preview), mode !== "live");
        assert.equal(form.includes("tia-mp-notice"), mode !== "live");
        assert.equal(form.includes(labels.finance), !recovery);
        if (recovery) assert.ok(form.includes(hotmartLinks.subscriptionManagementUrl));
        else assert.match(form, /PDF[^]*ZIP[^]*30/);
        assert.doesNotMatch(form, /SolidWorks|Sabrina|TIA Portal/);
      }
    }
    const returned = render({ route, checkout: { Component, mode: "live", payment: { order } } });
    assert.ok(returned.includes(labels.checking));
    assert.ok(!returned.includes(labels.approved) && !returned.includes(order));
  }
});
