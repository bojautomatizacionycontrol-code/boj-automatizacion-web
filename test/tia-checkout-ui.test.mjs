import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { checkoutDestination, demoInbox, paymentResult, requestTia } from "../src/routes/course-tia-checkout.js";
import { orderFromSearch, prepareTiaReturn, takeTiaReturn } from "../src/tia-return.js";
import { routeFamilies } from "../src/routes/route-families.js";
import { hotmartLinks } from "../src/hotmart-links.js";
import { checkoutCopy } from "../src/routes/course-tia-checkout-copy.js";
import { tiaLevelOne } from "../src/routes/course-tia-content.js";
import { tiaLevelTwo } from "../src/routes/course-tia-level-two-content.js";
import { tiaLevelThree } from "../src/routes/course-tia-level-three-content.js";
import { prices } from "../shared/tia-prices.js";

test("el pedido se identifica con un UUID único y nunca se aprueba por la URL", () => {
  const id = "039c1947-6138-42c3-afcc-cf1ef0b4307d";
  assert.equal(orderFromSearch("?status=approved&pedido="+id), id);
  assert.equal(orderFromSearch("?pedido="+id+"&pedido="+id), null);
  assert.equal(orderFromSearch("?payment_id=234&status=approved"), null);
  assert.equal(orderFromSearch("?pedido="+id+"%26status=approved"), null);
  assert.equal(paymentResult({ status: "pending", delivery: "sent" }), "pending");
  assert.equal(paymentResult({ delivery: "sent" }), "unknown");
  assert.equal(paymentResult({ status: "approved", delivery: "pending" }), "sending");
  assert.equal(paymentResult({ status: "approved", delivery: "sent" }), "sent");
  for (const status of ["refunded","charged_back"]) assert.equal(paymentResult({ status, delivery: "sent" }), "reversed");
  for (const status of ["cancelled","rejected"]) assert.equal(paymentResult({ status }), "declined");
});

test("el retorno de cada ficha limpia la URL antes de Analytics y solo conserva el pedido una vez", () => {
  const id = "039c1947-6138-42c3-afcc-cf1ef0b4307d";
  const campaign = "utm_source=boletin&utm_medium=email&utm_campaign=lanzamiento";
  const calls = [];
  const history = {state: null, replaceState(...args) { calls.push(args); }};
  const search = "?status=approved&email=a%40example.org&name=Juan&external_reference=id&payment_id=1&pedido=" + id;
  const routes = [...routeFamilies.courseTia, ...routeFamilies.courseTiaLevelTwo, ...routeFamilies.courseTiaLevelThree];
  assert.equal(routes.length, 9);
  for (const pathname of routes) {
    prepareTiaReturn({ history, location: { pathname, search: search + "&" + campaign, hash: "#correo" } });
    assert.deepEqual(calls.pop(), [null, "", pathname + "?" + campaign + "#tia-compra"]);
    assert.deepEqual(takeTiaReturn(pathname), { path: pathname, order: id });
    assert.equal(takeTiaReturn(pathname), undefined);
    prepareTiaReturn({ history, location: { pathname, search: search + "&pedido=" + id } });
    assert.deepEqual(calls.pop(), [null, "", pathname + "#tia-compra"]);
    assert.equal(takeTiaReturn(pathname).order, null);
    prepareTiaReturn({ history, location: { pathname, search: "?"+campaign } });
    assert.equal(takeTiaReturn(pathname), undefined);
  }
  prepareTiaReturn({ history, location: { pathname: "/contacto", search } });
  assert.equal(calls.length, 0);
  prepareTiaReturn({ history, location: { pathname: routes[0], search } });
  assert.equal(takeTiaReturn(routes[3]), undefined);
});

test("cada entorno admite solamente su destino de pago", () => {
  const origin = "http://127.0.0.1:4172";
  const testId = "ORDTST01KS5AJ6HTK2HRQ3XJ3C2JCKP9";
  const local = origin + "/simulador/" + testId;
  const endpoint = "https://www.mercadopago.com.ar/checkout/v1/redirect";
  const checkout = endpoint + "?order_id=" + testId;
  const live = checkout.replace("ORDTST", "ORD");
  const inbox = origin + "/buzon/" + "a".repeat(64);
  for (const [mode, expected] of [["demo", local], ["test", checkout], ["live", live], ["off", null]]) {
    for (const url of [local, checkout, live, inbox, "", undefined, "//otrositio.tld/", "javascript:void(0)", "data:text/html,Hola",
      live + "&email=alumno@example.com", checkout + "&order_id=" + testId, endpoint + "?name=prueba", local + "?x=secreto",
      checkout.replace("www.", "sandbox."), checkout.replace(".ar/", ".ar.example.org/"),
      checkout.replace("www.", "otro@www."), checkout.replace(".ar/", ".ar:8888/"),
      checkout.replace("https:", "http:"), checkout.replace("https:", ""), checkout.replace("redirect", "otro"),
      checkout.replace("redirect", "redirect/"), checkout.replace("redirect", "otro/../redirect"),
      endpoint, endpoint + "?", endpoint + "?order_id=", endpoint + "?&", checkout + "#fragment"]) {
      assert.equal(checkoutDestination(url, mode, origin), url === expected ? expected : null);
    }
  }
  assert.equal(checkoutDestination("/simulador/" + testId, "demo", origin), local);
  assert.equal(demoInbox(inbox, origin), inbox);
  for (const value of [local, checkout, null, inbox + "?x=1", inbox.replace(origin, "https://otro.invalid"), inbox + "#algo"]) {
    assert.equal(demoInbox(value, origin), null);
  }
});

test("el checkout envía los datos solo por POST, sin precio ni redirecciones", async (t) => {
  const data = { name: "Prueba", email: "prueba@example.invalid", level: 2, language: "pt" };
  const signal = new AbortController().signal;
  const handler = t.mock.method(globalThis, "fetch", async (url, request) => {
    assert.equal(url, "/api/tia?action=checkout");
    assert.equal(request.method, "POST");
    assert.equal(request.redirect, "error");
    assert.equal(request.referrerPolicy, "origin");
    assert.equal(request.cache, "no-store");
    assert.equal(request.headers["Content-Type"], "application/json");
    assert.deepEqual(JSON.parse(request.body), data);
    return Response.json({ url: "/demo" });
  });
  assert.deepEqual(await requestTia("checkout", signal, data), { url: "/demo" });
  for (const [action, payload] of [["recover", {email: data.email}], ["status", {order: "039c1947-6138-42c3-afcc-cf1ef0b4307d"}]]) {
    handler.mock.mockImplementation(async (url, request) => {
      assert.equal(url, "/api/tia?action=" + action);
      assert.equal(request.method, "POST");
      assert.equal(request.referrerPolicy, "origin");
      assert.deepEqual(JSON.parse(request.body), payload);
      return Response.json({ok: true});
    });
    await requestTia(action, signal, payload);
  }
  handler.mock.mockImplementation(async () => new Response(null, { status: 429 }));
  await assert.rejects(requestTia("recover", signal, { email: data.email }), /rate/);
  handler.mock.mockImplementation(async () => new Response(null, { status: 503 }));
  await assert.rejects(requestTia("checkout", signal, data), /error/);
});

test("las fichas de los tres niveles muestran la misma oferta en los tres entornos", async (t) => {
  const server = await createServer({ logLevel: "silent", server: { middlewareMode: true, hmr: false } });
  t.after(() => server.close());
  const { default: Checkout } = await server.ssrLoadModule("/src/routes/course-tia-checkout.jsx");
  const cards = {
    es: ["Hasta 3 cuotas", "Pagar con Mercado Pago", "Pago único"],
    en: ["Up to 3 installments", "Pay with Mercado Pago", "One-time payment"],
    pt: ["Até 3 parcelas", "Pagar com Mercado Pago", "Pagamento único"],
  };
  assert.deepEqual(Object.keys(checkoutCopy).sort(), Object.keys(cards).sort());
  for (const [lang, labels] of Object.entries(checkoutCopy)) {
    assert.deepEqual(Object.keys(labels), Object.keys(checkoutCopy.es));
    for (const [index, levels] of [tiaLevelOne, tiaLevelTwo, tiaLevelThree].entries()) {
      const level = index + 1;
      const copy = levels[lang];
      const url = "https://pay.hotmart.com/qa-only-level-" + level;
      const price = level === 3 ? "USD 49" : "USD 29";
      let reference;
      for (const order of ["039c1947-6138-42c3-afcc-cf1ef0b4307d", null]) {
        const html = renderToStaticMarkup(createElement(Checkout, {
          mode: "live", copy, level, price, language: lang, payment: { order },
        }));
        assert.ok(html.includes(order ? labels.checking : labels.unknownNote));
        assert.ok(!html.includes(labels.approved));
        if (order) assert.ok(!html.includes(order));
        else assert.ok(!html.includes(labels.retry));
      }
      for (const mode of ["live", "demo", "test"]) {
        const html = renderToStaticMarkup(createElement(Checkout, { mode, copy, level, price, language: lang },
          createElement("a", { href: url }, copy.buyAction)));
        if (mode === "live") reference = html;
        assert.equal(html, reference);
        assert.ok(html.includes("TIA Portal · " + labels.level + " " + level));
        assert.ok(html.includes("ARS " + prices[level].toLocaleString(lang === "en" ? "en-US" : "es-AR")));
        assert.ok(html.includes(price));
        const [installments, pay, full] = cards[lang];
        const [argentina, international] = html.split('class="tia-channel tia-hotmart"');
        assert.ok(argentina.includes("<p>" + installments + " "));
        assert.ok(argentina.includes(labels.directMaterial) && !argentina.includes(labels.hotmartMaterial));
        assert.ok(argentina.includes(pay));
        assert.ok(international.includes("<p>" + full + " "));
        assert.ok(international.includes(labels.hotmartMaterial) && !international.includes(labels.directMaterial));
        assert.ok(!international.includes(installments));
        assert.ok(argentina.includes(labels.recover));
        assert.ok(!international.includes(labels.recover));
        assert.ok(international.includes(labels.hotmartAccess));
        assert.ok(international.includes(labels.hotmartHint));
        assert.ok(international.includes('href="' + hotmartLinks.subscriptionManagementUrl + '"'));
        assert.ok(html.includes(labels.international));
        assert.doesNotMatch(html, /simula|inter[eé]s|juros|prueba|teste?\b|sin cargo|no charge|sem cobrança/i);
        assert.ok(!html.includes(labels.preview));
        assert.ok(!html.includes(labels.finance));
        assert.equal(html.split('href="'+url+'"').length - 1, 1);
        assert.equal(html.split("tia-mp-buy").length - 1, 1);
      }
    }
  }
});

test("el modal aclara el costo de las cuotas antes de continuar y avisa solo en entornos de prueba", async (t) => {
  const server = await createServer({ logLevel: "silent", server: { middlewareMode: true, hmr: false } });
  t.after(() => server.close());
  const { CheckoutDialog, PurchaseForm } = await server.ssrLoadModule("/src/routes/course-tia-checkout.jsx");
  const interestByLanguage = {
    es: /pueden incluir intereses/i,
    en: /may include interest/i,
    pt: /podem incluir juros/i,
  };
  for (const [language, labels] of Object.entries(checkoutCopy)) {
    const interest = interestByLanguage[language];
    for (const mode of ["live", "demo", "test"]) {
      for (const recovery of [true, false]) {
        const html = renderToStaticMarkup(createElement(CheckoutDialog, { mode, labels, course: "TIA Portal" },
          createElement(PurchaseForm, { mode, labels, recovery, language, level: 2, amount: "ARS 47.995" })));
        assert.doesNotMatch(html, /prueba sin cargo|no se realizará ningún cobro|test checkout · no charge|teste sem cobrança/i);
        assert.equal(html.includes(labels.preview), mode !== "live");
        assert.equal(html.includes(labels.sandbox), mode === "demo" || (mode === "test" && recovery));
        assert.equal(html.includes(labels.test), mode === "test" && !recovery);
        assert.equal(html.includes(labels.previewNext), mode === "demo" && !recovery);
        assert.equal(interest.test(html), !recovery);
        assert.equal(html.includes(labels.finance), !recovery);
        if (recovery) {
          assert.ok(html.includes(labels.recoverIntro));
          assert.match(labels.recoverIntro, /Mercado Pago/);
          assert.match(labels.hotmartHint, /Hotmart.*(correo|email|e-mail)/);
          assert.ok(html.includes(labels.hotmartHint));
          assert.ok(html.includes('href="' + hotmartLinks.subscriptionManagementUrl + '" target="_blank" rel="noopener noreferrer"'));
          assert.doesNotMatch(html, /name="(?:confirm|fullName)"/);
          assert.match(labels.recoverNote, /^(Si |If |Se )/);
        } else {
          assert.ok(!html.includes(labels.hotmartHint));
          assert.ok(html.includes(labels.intro));
          assert.match(labels.finance, /total/i);
          assert.ok(html.indexOf(labels.finance) < html.indexOf('type="submit"'));
        }
        assert.match(html, /href="\/privacidad" hrefLang="es"/i);
      }
    }
  }
});
