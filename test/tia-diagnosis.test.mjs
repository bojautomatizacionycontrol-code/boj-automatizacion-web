import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { tiaDiagnosisPaths } from "../src/routes/route-families.js";
import { tiaDiagnosisSamples } from "../src/routes/course-tia-samples.js";
import { tiaDiagnosis } from "../src/routes/course-tia-diagnosis-content.js";

test("Diagnóstico publica una única oferta de Hotmart y dos prácticas en los tres idiomas", async (t) => {
  const server = await createServer({ logLevel: "silent", server: { middlewareMode: true, hmr: false } });
  t.after(() => server.close());
  const { default: Diagnosis } = await server.ssrLoadModule("/src/routes/course-tia-diagnosis.jsx");
  for (const [language, route] of Object.entries(tiaDiagnosisPaths)) {
    const html = renderToStaticMarkup(createElement(Diagnosis, { route }));
    const links = [...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map(([, href]) => href);
    const copy = tiaDiagnosis[language];
    assert.deepEqual(links.filter((href) => href.startsWith("https://pay.hotmart.com/")), [
      "https://pay.hotmart.com/V108983801S",
    ]);
    assert.match(html, /<h2>USD 49<\/h2>/);
    assert.ok(html.includes(copy.payment));
    assert.doesNotMatch(html, /Mercado Pago|ARS |Pago Inteligente|tia-purchase-pending/);
    assert.deepEqual(links.filter((href) => href.startsWith("/muestras/")), tiaDiagnosisSamples.map(({ path }) => path));
    assert.ok(links.includes("/recursos-tecnicos/tia-portal#descargas-tia-v20"));
    assert.ok(html.split("</section>")[0].includes('href="#tia-comprar"'));
    for (const anchor of ["tia-muestra", "tia-temario", "tia-pdf", "tia-comprar"]) {
      assert.ok(links.includes("#" + anchor));
      assert.ok(html.includes('id="' + anchor + '"'));
    }
    assert.equal((html.match(/class="tia-hero-slide"/g) || []).length, 5);
    assert.equal(copy.heroSlides.length, 5);
    assert.equal(copy.pdfSamplePages.length, 5);
    assert.equal(copy.captures.length, 3);
    assert.equal(copy.samples.length, 2);
    assert.equal(copy.faq.length, 6);
  }
});

test("La vista pública contiene únicamente las imágenes seleccionadas y permite volver desde cada práctica", async () => {
  const gallery = new URL("../public/images/diagnostico-tia-portal/", import.meta.url);
  const series = (prefix, count) => Array.from({ length: count }, (_, i) => prefix + "-" + (i + 1) + ".webp");
  assert.deepEqual((await readdir(gallery)).sort(), [
    "bufer.webp", "led-cpu.webp", ...series("guia", 5), ...series("sim", 5), ...series("tia", 3),
  ].sort());
  for (const sample of tiaDiagnosisSamples) {
    const html = await readFile(new URL("../public" + sample.path + ".html", import.meta.url), "utf8");
    assert.ok(html.includes('href="' + tiaDiagnosisPaths.es + '#tia-muestra"'));
    assert.match(html, /name="robots" content="noindex,follow"/);
    for (const { path } of tiaDiagnosisSamples) assert.ok(html.includes('href="' + path + '"'));
    assert.doesNotMatch(html, /(?:src|href)="[^"]*\.(?:zip|rar|pdf)"/i);
  }
});
