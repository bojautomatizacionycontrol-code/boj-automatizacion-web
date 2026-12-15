import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { solidworksPath, solidworksPrice } from "../shared/solidworks.js";
import { checkoutCopy } from "../src/routes/course-tia-checkout-copy.js";
import { requestCourse } from "../src/routes/course-tia-checkout.js";
import { prepareTiaReturn, takeTiaReturn } from "../src/tia-return.js";

const order = "039c1947-6138-42c3-afcc-cf1ef0b4307d";
const hotmart = 'href="https://pay.hotmart.com/P108131947K"';

test("SolidWorks conserva el pedido una sola vez y limpia el retorno antes de Analytics", () => {
  for (const lang of ["es", "en", "pt"]) {
    const pathname = solidworksPath(lang);
    const history = { replaceState(_state, _title, url) { this.url = url; } };
    const search = "?status=approved&payment_id=1&email=foo%40example.org&pedido=" + order;
    prepareTiaReturn({ history, location: { pathname, search } });
    assert.equal(history.url, pathname + "#sw-compra");
    assert.deepEqual(takeTiaReturn(pathname), { path: pathname, order });
    assert.equal(takeTiaReturn(pathname), undefined);
    prepareTiaReturn({ history, location: { pathname, search } });
    assert.equal(takeTiaReturn("/cursos/tia-portal"), undefined);
  }
});

test("la API de SolidWorks no usa la de TIA ni envía datos en la URL", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ ok: true }));
  const signal = new AbortController().signal;
  const email = "prueba@example.invalid";
  for (const [action, data] of [
    ["config", undefined],
    ["checkout", { name: "Prueba", email, level: 1, language: "es" }],
    ["recover", { email }],
    ["status", { order }],
  ]) {
    await requestCourse(action, signal, data, "solidworks");
    const [url, options] = fetch.mock.calls.at(-1).arguments;
    assert.equal(url, "/api/solidworks?action=" + action);
    assert.equal(options.cache, "no-store");
    assert.equal(options.redirect, "error");
    assert.equal(options.method || "GET", data ? "POST" : "GET");
    assert.equal(options.body, JSON.stringify(data));
  }
  await assert.rejects(requestCourse("checkout", signal, { email }, undefined));
  assert.equal(fetch.mock.callCount(), 4);
});

test("SolidWorks conserva la oferta de Hotmart y activa Mercado Pago por separado en ES, EN y PT", async (t) => {
  const server = await createServer({ logLevel: "silent", server: { middlewareMode: true, hmr: false } });
  t.after(() => server.close());
  const { default: Page, SolidWorksCourseContent } = await server.ssrLoadModule("/src/routes/course-solidworks.jsx");
  const { default: Component, PurchaseForm } = await server.ssrLoadModule("/src/routes/course-tia-checkout.jsx");
  const render = (View, props) => renderToStaticMarkup(createElement(View, props));
  assert.equal(solidworksPrice, 47995);
  for (const [language, labels] of Object.entries(checkoutCopy)) {
    const route = solidworksPath(language);
    const inactive = render(Page, { route });
    assert.equal(inactive.split(hotmart).length - 1, 2);
    assert.ok(inactive.split("</section>")[0].includes('href="#sw-compra"'));
    assert.ok(inactive.split('id="sw-compra"')[1].split("</section>")[0].includes(hotmart));
    assert.doesNotMatch(inactive, /Mercado Pago|tia-mp-buy|ARS 47/);
    const failed = render(SolidWorksCourseContent, { route, unavailable: true });
    assert.ok(failed.includes('role="alert"'));
    assert.ok(failed.includes(hotmart));
    assert.doesNotMatch(failed, /tia-mp-buy/);
    const amount = language === "en" ? "ARS 47,995" : "ARS 47.995";
    for (const mode of ["demo", "test", "live"]) {
      const checkout = { Component, mode };
      const html = render(SolidWorksCourseContent, { route, checkout });
      assert.equal(html.split(hotmart).length - 1, 1);
      assert.equal(html.split("tia-mp-buy").length - 1, 1);
      assert.equal(html.split('href="#sw-compra"').length - 1, 3);
      assert.ok(html.split("</section>")[0].includes('href="#sw-compra"'));
      const [local, international] = html.split('class="tia-channel"')[1].split('class="tia-channel tia-hotmart"');
      assert.ok(local.includes("30") && local.includes("CAD") && local.includes(labels.recover));
      const hotmartOffer = international.split("</section>")[0];
      assert.match(hotmartOffer, /cuestionarios|quizzes|questionários/);
      assert.ok(hotmartOffer.includes(hotmart) && hotmartOffer.includes(labels.hotmartAccess));
      for (const text of ['id="sw-compra"', 'href="#material"', '222', '179', '126', 'WebGL 2', {es:"30 lecciones interactivas",en:"30 interactive lessons",pt:"30 aulas interativas"}[language], "USD 29", amount, labels.installments,
        labels.pay, labels.recover, labels.hotmartAccess, labels.hotmart]) assert.ok(html.includes(text), text);
      assert.doesNotMatch(html, /TIA Portal|Entrega mediante Hotmart|Delivery through Hotmart|Entrega pela Hotmart/);

      const returned = render(SolidWorksCourseContent, { route, checkout: { ...checkout, payment: { order } } });
      assert.ok(returned.includes(labels.checking));
      assert.ok(!returned.includes(labels.approved));
      assert.ok(!returned.includes(order));

      function Form({ product, copy, level }) {
        assert.equal(product, "solidworks");
        assert.equal(level, 1);
        return createElement(PurchaseForm, { mode, product, level, amount, language, labels: { ...labels, ...copy.checkout } });
      }
      const form = render(SolidWorksCourseContent, { route, checkout: { mode, Component: Form } }).split("<form ")[1].split("</form>")[0];
      assert.ok(form.includes("PDF") && form.includes("ZIP"));
      assert.ok(form.includes(labels.finance));
      assert.equal(form.includes("Sabrina Daniela Chaile"), mode === "live");
      assert.equal(form.includes(labels.test), mode === "test");
    }
  }
});
