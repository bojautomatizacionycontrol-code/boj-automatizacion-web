import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

import { prices, s7Level, s7Usd } from "../shared/tia-prices.js";
import { offer, s7Course } from "../src/content.js";
import { englishS7Course, portugueseS7Course } from "../src/i18n.js";
import { courseS7Copy } from "../src/routes/course-s7-copy.js";
import { checkoutCopy } from "../src/routes/course-tia-checkout-copy.js";
import { checkoutAvailable } from "../src/routes/use-course-checkout.js";
import { prepareTiaReturn, takeTiaReturn } from "../src/tia-return.js";

const order = "039c1947-6138-42c3-afcc-cf1ef0b4307d";
const courses = [
  ["es", "/cursos/s7-300-400", "curso-s7-compra", s7Course],
  ["en", "/en/courses/s7-300-400", "en-course-purchase", englishS7Course],
  ["pt", "/pt/cursos/s7-300-400", "pt-compra-curso", portugueseS7Course],
];

test("Mercado Pago para S7 requiere una habilitación explícita e independiente", () => {
  for (const mode of ["live", "demo", "test"]) {
    for (const s7 of [null, undefined, false, 1, "true"]) {
      const config = { mode, s7, diagnosis: true };
      assert.equal(checkoutAvailable(config, "s7"), false);
      assert.equal(checkoutAvailable(config, "diagnosis"), true);
      assert.equal(checkoutAvailable(config), true);
    }
    assert.equal(checkoutAvailable({ mode, s7: true }, "s7"), true);
    assert.equal(checkoutAvailable({ mode, s7: true }, "diagnosis"), false);
  }
  for (const config of [null, {}, { mode: "disabled", s7: true }]) {
    assert.equal(checkoutAvailable(config, "s7"), false);
  }
});

test("el retorno de S7 limpia los datos antes de Analytics y conserva solo el pedido durante una consulta", () => {
  for (const [, pathname, anchor] of courses) {
    const history = { replaceState(_state, _title, url) { this.url = url; } };
    const search = "?status=approved&payment_id=1&email=foo%40example.org&pedido=" + order;
    prepareTiaReturn({ history, location: { pathname, search } });
    assert.equal(history.url, pathname + "#" + anchor);
    assert.deepEqual(takeTiaReturn(pathname), { path: pathname, order });
    assert.equal(takeTiaReturn(pathname), undefined);
    prepareTiaReturn({ history, location: { pathname, search } });
    assert.equal(takeTiaReturn("/cursos/diagnostico-tia-portal"), undefined);
    prepareTiaReturn({ history, location: { pathname, search: "?pedido=invalido&status=approved" } });
    assert.deepEqual(takeTiaReturn(pathname), { path: pathname, order: null });
  }
});

test("las tres fichas de S7 mantienen Hotmart y muestran el ZIP en ambos canales al habilitar Mercado Pago", async (t) => {
  const server = await createServer({ logLevel: "silent", server: { middlewareMode: true, hmr: false } });
  t.after(() => server.close());
  const { default: Page, S7SalesContent } = await server.ssrLoadModule("/src/routes/course-s7.jsx");
  const { default: Component, PurchaseForm } = await server.ssrLoadModule("/src/routes/course-tia-checkout.jsx");
  const render = (view, props) => renderToStaticMarkup(createElement(view, props));
  const hotmart = 'href="' + offer.course.checkout.checkoutUrl + '"';
  assert.equal(s7Usd, 49);
  assert.equal(s7Level, 5);
  assert.equal(prices[s7Level], 81095);
  assert.equal(offer.course.priceValue, s7Usd);
  assert.match(offer.course.purchaseMessage, /49 USD/);
  for (const [language, route, anchor, course] of courses) {
    const copy = courseS7Copy[language];
    const labels = { ...checkoutCopy[language], ...copy.checkout };
    const fallback = render(Page, { route });
    assert.equal(fallback.split(hotmart).length - 1, 3);
    assert.match(fallback, /49 USD/);
    assert.doesNotMatch(fallback, /Mercado Pago|tia-mp-buy|ARS 81|65 USD/);
    const unavailable = render(S7SalesContent, { course, language, unavailable: true });
    assert.match(unavailable, /role="alert"/);
    assert.ok(unavailable.includes(hotmart));
    assert.doesNotMatch(unavailable, /tia-mp-buy|ARS 81/);
    const amount = language === "en" ? "ARS 81,095" : "ARS 81.095";
    for (const mode of ["demo", "test", "live"]) {
      const checkout = { Component, mode, product: "tia" };
      const html = render(S7SalesContent, { course, language, checkout });
      assert.equal(html.split(hotmart).length - 1, 1);
      assert.equal(html.split('class="mock-btn mock-btn-primary tia-mp-buy"').length - 1, 1);
      assert.equal(html.split('id="' + anchor + '"').length - 1, 1);
      assert.equal(html.split('href="#' + anchor + '"').length - 1, 2);
      assert.ok(html.includes('href="#' + copy.includesId + '"'));
      assert.doesNotMatch(html, /tia-compra|tia-pdf|Nivel 5|Level 5|Nível 5|65 USD/);
      const [argentina, international] = html.split('class="tia-channel tia-hotmart"');
      for (const value of [amount, labels.pay, labels.recover, labels.directMaterial]) assert.ok(argentina.includes(value), value);
      for (const value of ["49 USD", copy.buyHotmart, labels.hotmartMaterial, hotmart]) assert.ok(international.includes(value), value);
      assert.ok(html.includes(copy.directFaq.question));
      const form = render(PurchaseForm, { product: "tia", mode, labels, language, level: s7Level, amount });
      assert.ok(form.includes(labels.intro));
      assert.ok(form.includes(amount));
      assert.match(form, /ZIP/);
      assert.doesNotMatch(form, /PDF|TIA Portal|SolidWorks/);
    }
    const returned = render(S7SalesContent, { course, language, checkout: { Component, mode: "live", product: "tia", payment: { order } } });
    assert.ok(returned.includes(labels.checking));
    assert.ok(!returned.includes(labels.approved));
    assert.ok(!returned.includes(order));
  }
});
