import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { contact } from "../src/content.js";
import { hotmartLinks } from "../src/hotmart-links.js";

test("las gestiones de compra separan la recuperación y los reembolsos por plataforma", async (t) => {
  const server = await createServer({ logLevel: "silent", server: { middlewareMode: true, hmr: false } });
  t.after(() => server.close());
  const { default: Page } = await server.ssrLoadModule("/src/routes/compliance.jsx");
  const render = (route) => renderToStaticMarkup(createElement(Page, { route }));
  const page = render("/reembolsos");
  const terms = render("/terminos");
  const help = (id) => page.split(`<section aria-labelledby="${id}">`)[1]?.split("</section>")[0];
  for (const id of ["mercado-pago", "hotmart"]) {
    assert.ok(page.includes(`href="#${id}"`));
    assert.ok(help(id)?.includes(`<h2 id="${id}"`));
    assert.ok(terms.includes(`href="/reembolsos#${id}"`));
  }

  const mp = help("mercado-pago");
  assert.deepEqual([...mp.matchAll(/href="(\/cursos\/[^"]+)"/g)].map((match) => match[1]), [
    "/cursos/tia-portal#tia-comprar",
    "/cursos/tia-portal-nivel-2#tia-comprar",
    "/cursos/tia-portal-nivel-3#tia-comprar",
    "/cursos/diagnostico-tia-portal#tia-comprar",
    "/cursos/s7-300-400#curso-s7-compra",
    "/cursos/solidworks#sw-compra",
  ]);
  assert.match(mp, /Recuperar mi acceso/);
  assert.match(mp, /correo que escribiste en BOJ antes de pagar/);
  assert.match(mp, /número de operación/);
  assert.match(mp, /falta el botón de acceso/);
  assert.ok(mp.includes(`mailto:${contact.email}`));
  assert.doesNotMatch(mp, /hotmart|7 días/i);

  const hotmart = help("hotmart");
  for (const url of [
    hotmartLinks.subscriptionManagementUrl,
    hotmartLinks.refundRequestUrl,
    hotmartLinks.refundTrackingUrl,
    hotmartLinks.hotmartBuyerSupportUrl,
    hotmartLinks.subscriptionCancellationHelpUrl,
  ]) {
    assert.ok(hotmart.includes(`href="${url}" target="_blank" rel="noopener noreferrer"`), url);
  }
  assert.doesNotMatch(hotmart, /#tia-comprar|#curso-s7-compra|#sw-compra|7 días/);
  assert.doesNotMatch(terms, /Hotmart procesa los pagos de las ofertas publicadas/);
  assert.ok(page.indexOf('id="mercado-pago"') < page.indexOf('id="refunds-business-title"'));
});
