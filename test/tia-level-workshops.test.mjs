import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { routeFamilies } from "../src/routes/route-families.js";
import { tiaLevelOne } from "../src/routes/course-tia-content.js";
import { tiaLevelTwo } from "../src/routes/course-tia-level-two-content.js";
import { tiaLevelThree } from "../src/routes/course-tia-level-three-content.js";

const levels = [
  {
    module: "course-tia", routes: routeFamilies.courseTia, content: tiaLevelOne,
    captures: ["contacto-na.jpg", "temporizador-ton.jpg", "semaforo-peatonal.jpg"],
    lesson: "/muestras/tia-portal/temporizador-ton", video: "temporizador-ton", pages: 46, lessons: 23,
  },
  {
    module: "course-tia-level-two", routes: routeFamilies.courseTiaLevelTwo, content: tiaLevelTwo,
    captures: ["escalado-analogico.webp", "bloque-fb-motor.webp", "estacion-de-llenado.webp"],
    lesson: "/muestras/tia-portal-nivel-2/entradas-analogicas", video: "entradas-analogicas", pages: 44, lessons: 22,
  },
  {
    module: "course-tia-level-three", routes: routeFamilies.courseTiaLevelThree, content: tiaLevelThree,
    captures: ["tia-1.jpg", "tia-2.jpg", "tia-3.jpg"],
    lesson: "/muestras/tia-portal-nivel-3/graph-intro.html", video: "taller-nivel-3", pages: 35, lessons: 22,
  },
];

test("Los tres niveles de TIA Portal muestran sus capturas, guía y taller en cada idioma", async (t) => {
  const server = await createServer({ logLevel: "silent", server: { middlewareMode: true, hmr: false } });
  t.after(() => server.close());
  for (const level of levels) {
    const { default: Page } = await server.ssrLoadModule(`/src/routes/${level.module}.jsx`);
    for (const route of level.routes) {
      await t.test(route, () => {
        const html = renderToStaticMarkup(createElement(Page, { route }));
        const content = level.content[route.startsWith("/cursos/") ? "es" : route.split("/")[1]];
        const slides = [...html.matchAll(/class="tia-hero-slide"[^>]*><img src="([^"]+)"/g)];
        assert.equal(slides.length, 1);
        assert.equal(content.heroSlides.length, 8);
        assert.match(slides[0][0], /aria-hidden="false"/);
        assert.equal(slides[0][1].split("/").pop(), level.captures[0]);

        const gallery = [...html.matchAll(/<figure class="tia-capture">([\s\S]*?)<\/figure>/g)];
        assert.equal(gallery.length, 3);
        for (const [index, [, card]] of gallery.entries()) {
          const src = card.match(/<img src="([^"]+)"/)?.[1];
          assert.equal(src?.split("/").pop(), level.captures[index]);
          assert.ok(card.includes('aria-haspopup="dialog"'));
        }

        const guide = html.match(/<section id="tia-pdf"[^>]*>[\s\S]*?<\/section>/);
        const workshop = html.match(/<section id="tia-taller"[^>]*>[\s\S]*?<\/section>/);
        assert.ok(guide && workshop && guide.index < workshop.index);
        const purchase = html.indexOf('id="tia-comprar"');
        assert.ok(workshop.index + workshop[0].length < purchase);
        assert.ok(html.indexOf('class="tia-scope"') < purchase);
        assert.match(html, /<\/section><section id="tia-preguntas"/);
        assert.ok(purchase < html.indexOf('id="tia-preguntas"'));
        const copy = content.workshop;
        assert.ok(copy.instructions.includes(String(level.lessons)));
        assert.equal(new Set(copy.chapters).size, 3);
        assert.equal(new Set(content.pdfSamplePages).size, 10);
        assert.match(content.pdfIntro, new RegExp(`10.+${level.pages}`));
        assert.ok(workshop[0].includes(copy.title) && workshop[0].includes(copy.action));
        assert.match(guide[0], /class="s7-flip-counter">1 \/ 10<\/span>/);

        const videos = workshop[0].match(/<video [^>]*>/g);
        assert.equal(videos?.length, 1);
        assert.ok(videos[0].includes(`src="/videos/tia-portal/${level.video}.mp4"`));
        assert.ok(videos[0].includes(`poster="/videos/tia-portal/${level.video}.webp"`));
        assert.match(videos[0], /controls.*playsinline.*preload="none"/i);
        assert.doesNotMatch(videos[0], /autoplay/i);
        assert.match(workshop[0], /<time datetime="PT25S">0:25<\/time>/i);

        const samples = html.match(/<section id="tia-muestra"[^>]*>[\s\S]*?<\/section>/);
        const href = 'href="' + level.lesson + '"';
        assert.ok(samples?.[0].includes(href));
        const cta = workshop[0].match(/<a [^>]*>/g)?.find((tag) => tag.includes(href));
        assert.ok(cta && cta.includes('target="_blank"') && cta.includes('rel="noopener"'));
      });
    }
  }
});
