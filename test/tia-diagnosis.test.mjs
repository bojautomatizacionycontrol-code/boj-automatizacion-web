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
    const lessonLinks = links.filter((href) => href.startsWith("/muestras/"));
    const [led, buffer] = tiaDiagnosisSamples.map(({ path }) => path);
    assert.deepEqual(lessonLinks, language === "es" ? ["/muestras/diagnostico-tia-portal/modulo-1", led, buffer, led] : [led, buffer, led]);
    assert.ok(links.includes("/recursos-tecnicos/tia-portal#descargas-tia-v20"));
    assert.ok(html.split("</section>")[0].includes('href="#tia-comprar"'));
    for (const anchor of ["tia-muestra", "tia-temario", "tia-pdf", "tia-comprar"]) {
      assert.ok(links.includes("#" + anchor));
      assert.ok(html.includes('id="' + anchor + '"'));
    }
    const slides = [...html.matchAll(/class="tia-hero-slide"[^>]*><img src="\/images\/diagnostico-tia-portal\/([^"]+)"/g)];
    assert.deepEqual(slides.map(([, file]) => file), ["tia-1.webp"]);
    assert.equal(copy.heroSlides.length, 8);
    assert.match(html, /class="tia-hero-slide" data-fit="contain" aria-hidden="false"><img src="\/images\/diagnostico-tia-portal\/tia-1.webp"/);
    assert.deepEqual(copy.heroSlides.slice(0, 3), copy.captures.map(({ title, alt }) => ({
      caption: `TIA Portal V20 · ${title}`,
      alt,
    })));
    const gallery = [...html.matchAll(/<figure class="tia-capture">([\s\S]*?)<\/figure>/g)];
    assert.equal(gallery.length, 3);
    for (const [index, [, card]] of gallery.entries()) {
      assert.ok(card.includes(`src="/images/diagnostico-tia-portal/tia-${index + 1}.webp"`));
      assert.ok(card.includes('aria-haspopup="dialog"'));
    }
    assert.equal(copy.pdfSamplePages.length, 10);
    assert.match(html, /class="s7-flip-counter">1 \/ 10<\/span>/);
    assert.match(copy.pdfIntro, /10.+47/);
    assert.ok(html.includes(copy.companionPdf));
    const workshop = html.match(/<section id="tia-taller"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(workshop && html.indexOf('id="tia-pdf"') < html.indexOf(workshop));
    const purchase = html.indexOf('id="tia-comprar"');
    assert.ok(html.indexOf(workshop) + workshop.length < purchase);
    assert.ok(html.indexOf('class="tia-scope"') < purchase);
    assert.match(html, /<\/section><section id="tia-preguntas"/);
    assert.ok(purchase < html.indexOf('id="tia-preguntas"'));
    assert.ok(workshop.includes(copy.workshop.title) && workshop.includes(copy.workshop.description));
    assert.match(workshop, /ZIP.*HTML/);
    assert.ok(workshop.includes(`href="${led}"`) && workshop.includes(copy.workshop.action));
    assert.match(workshop, /<a [^>]+target="_blank" rel="noopener"/);
    const videos = html.match(/<video [^>]*>/g);
    assert.equal(videos?.length, 1);
    assert.ok(workshop.includes(videos[0]));
    assert.match(videos[0], /controls.*playsinline.*preload="none"/i);
    assert.doesNotMatch(videos[0], /autoplay/i);
    assert.ok(videos[0].includes('src="/videos/diagnostico-tia-portal/led-cpu.mp4"'));
    assert.ok(videos[0].includes('poster="/videos/diagnostico-tia-portal/led-cpu.webp"'));
    assert.equal(copy.captures.length, 3);
    assert.equal(copy.samples.length, 2);
    assert.equal(copy.faq.length, 6);
    const help = await copy.workshopHelp();
    assert.equal(help.length, 3);
    assert.ok(help[0][1].includes(copy.blocks[0][0]));
    assert.match(help[1][1], /Descargar mi avance.*Importar avance del módulo 1/);
    assert.match(help[2][1], /20 .*Generar certificado.*PDF/);
  }
});

test("La vista pública contiene únicamente las imágenes seleccionadas y permite volver desde cada práctica", async () => {
  const gallery = new URL("../public/images/diagnostico-tia-portal/", import.meta.url);
  const series = (prefix, count) => Array.from({ length: count }, (_, i) => prefix + "-" + (i + 1) + ".webp");
  assert.deepEqual((await readdir(gallery)).sort(), [
    "bufer.webp", "led-cpu.webp", ...series("guia", 10), ...series("sim", 5), ...series("tia", 3),
  ].sort());
  for (const sample of tiaDiagnosisSamples) {
    const html = await readFile(new URL("../public" + sample.path + ".html", import.meta.url), "utf8");
    assert.ok(html.includes('href="' + tiaDiagnosisPaths.es + '#tia-muestra"'));
    assert.match(html, /name="robots" content="noindex,follow"/);
    for (const { path } of tiaDiagnosisSamples) assert.ok(html.includes('href="' + path + '"'));
    assert.doesNotMatch(html, /(?:src|href)="[^"]*\.(?:zip|rar|pdf)"/i);
  }
});
