import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { renderActualWorksPage, closeWorksSsrRuntime } from "./helpers/works-ssr.mjs";

const languages = [
  ["es", "/", "/cursos", "/obras"],
  ["en", "/en", "/en/courses", "/en/projects"],
  ["pt", "/pt", "/pt/cursos", "/pt/projetos"],
];
const server = await createServer({ logLevel: "silent", server: { middlewareMode: true, hmr: false } });
test.after(async () => { await server.close(); await closeWorksSsrRuntime(); });
const { default: Home } = await server.ssrLoadModule("/src/routes/home.jsx");
const { default: Catalog } = await server.ssrLoadModule("/src/routes/courses-index.jsx");
const { default: AppPlans } = await server.ssrLoadModule("/src/routes/app.jsx");
const { default: CourseS7 } = await server.ssrLoadModule("/src/routes/course-s7.jsx");
const { offer } = await server.ssrLoadModule("/src/content.js");
const { homeProjects } = await server.ssrLoadModule("/src/routes/home-projects.js");
const render = (Component, route) => renderToStaticMarkup(createElement(Component, { route }));

test("la portada S7 conserva el fondo original y muestra solo la imagen del catálogo en el cuadro lateral", () => {
  for (const [language, , courses] of languages) {
    const catalog = render(Catalog, courses);
    const page = render(CourseS7, courses + "/s7-300-400");
    const hero = page.split("</section>")[0];
    const photo = catalog.match(/src="([^"]*course-s7-400-planta[^"]*\.webp)"/)?.[1];
    assert.ok(photo);
    assert.match(hero, /<img [^>]*src="[^"]*hero-curso-s7\.jpg"[^>]*class="boj-hero-bg"/);
    const aside = hero.match(/<div class="boj-hero-aside">(<img [^>]*alt="[^"]+"[^>]*>)<\/div>/)?.[1];
    assert.ok(aside?.includes(`src="${photo}"`));
    assert.ok(!hero.includes(offer.course.price));
    assert.ok(page.includes('data-language="' + language + '"'));
    const checkoutLinks = [...page.matchAll(/<a [^>]*href="(https:\/\/pay\.hotmart\.com\/[^"]+)"[^>]*>/g)].map(([, url]) => url);
    assert.deepEqual(checkoutLinks, Array(3).fill(offer.course.checkout.checkoutUrl));
    assert.doesNotMatch(page, /S7-PLC PRO|app\.bojautomatizacion\.com|app-tour-|s7-testimonials|1 (?:mes|mês|month)\b/i);
    assert.equal(page.match(/class="s7-sales-program-item"/g)?.length, 7);
    assert.equal(page.match(/class="s7-method-step"/g)?.length, 5);
    assert.equal(page.match(/class="s7-sales-faq-item"/g)?.length, 7);
    assert.match(page, /Generar certificado/);
    assert.ok(page.includes("course-s7-simulator-" + (language === "pt" ? "pt" : "es") + ".webp"));
    assert.match(page, /class="s7-sales-include-card s7-sales-include-simulator"[^]*?aria-haspopup="dialog"/);
    assert.match(page, /class="s7-sales-include-card s7-sales-include-course"[^]*?data-deferred-manual-flipbook/);
    assert.equal(page.match(/class="s7-sales-offer-price">[^]*?<strong>([^<]+)<\/strong>/)?.[1], offer.course.price);
  }
});

test("las tres páginas de la app distinguen el curso independiente de las cuatro licencias", () => {
  const standalone = {
    es: /por separado, sin licencia de la app/,
    en: /separately, without an app license/,
    pt: /separadamente, sem licença do aplicativo/,
  };
  for (const [language, , courses] of languages) {
    const page = render(AppPlans, language === "es" ? "/app" : "/" + language + "/app");
    const strips = page.match(/<aside class="app-pro-training-strip"[^]*?<\/aside>/g);
    assert.equal(strips?.length, 1);
    const [strip] = strips;
    assert.match(strip, standalone[language]);
    assert.ok(strip.includes(offer.course.price));
    assert.ok(strip.includes('href="' + courses + '/s7-300-400"'));
    assert.doesNotMatch(strip, /S7-PLC PRO|pay\.hotmart\.com/i);
    assert.ok(!page.includes(offer.course.checkout.checkoutUrl));
    for (const plan of offer.app.proPlans) assert.ok(page.includes('href="' + plan.url + '"'));
  }
});

test("Inicio conserva un primer proyecto visible y enlaza cada obra a una ficha única del mismo idioma", async () => {
  assert.equal(homeProjects.length, 6);
  assert.equal(new Set(homeProjects.map(({ id }) => id)).size, homeProjects.length);
  assert.equal(new Set(homeProjects.map(({ image }) => image)).size, homeProjects.length);
  for (const [lang, route, , works] of languages) {
    const portfolio = await renderActualWorksPage(lang);
    const home = render(Home, route);
    assert.ok(home.includes(`href="${works}#${homeProjects[0].id}"`));
    for (const project of homeProjects) {
      assert.equal(portfolio.split(`id="${project.id}"`).length, 2, lang + " " + project.id);
      assert.equal(project[lang].length, 3);
      assert.ok(project[lang].every((value) => value.trim().length));
      assert.ok(project.width > 0 && project.height > 0);
    }
  }
});

test("después de In Company aparecen los cursos con precios y enlaces idénticos al comparador", () => {
  for (const [, route, courses] of languages) {
    const home = render(Home, route);
    const catalog = render(Catalog, courses);
    const section = home.split('<section class="home-courses"')[1].split("</section>")[0];
    const pos = home.indexOf('class="home-courses"');
    assert.ok(pos > home.indexOf('data-home-section="in-company-training"'));
    assert.ok(home.indexOf('class="s7-testimonials', pos) > pos);
    const target = section.match(/href="([^"]+)"/)[1].split("#");
    assert.equal(target[0], courses);
    assert.ok(catalog.includes(`id="${target[1]}"`));
    const cards = section.split('class="home-course-grid"')[1];
    const chooser = catalog.split('class="course-chooser"')[1].split("</nav>")[0];
    const offerLinks = (html) => [...html.matchAll(/<a href="([^"]+)">[^]*?<strong>(USD \d+)<\/strong>/g)]
      .map(([, path, price]) => [path, price]);
    const count = courses === "/cursos" ? 8 : 7;
    assert.equal(offerLinks(cards).length, count);
    assert.deepEqual(offerLinks(cards), offerLinks(chooser));
    assert.equal((cards.match(/<img /g) || []).length, count);
    const catalogCards = catalog.match(/<article [^]*?<\/article>/g);
    for (const [slug, homeImage, catalogImage] of [
      ["autocad", /autocad-hero[^"]*\.webp/, /autocad-hero[^"]*\.webp/],
      ["solidworks", /solidworks-cad-housing[^"]*\.webp/, /solidworks-cad-flange[^"]*\.webp/],
      ["s7-300-400", /course-s7-400\.jpg/, /course-s7-400-planta[^"]*\.webp/],
    ]) {
      const link = `href="${courses}/${slug}"`;
      assert.match(cards.split(link)[1]?.split("</a>")[0], homeImage);
      assert.match(catalogCards.find((card) => card.includes(link)), catalogImage);
    }
    const summaries = [...cards.matchAll(/<small>([^<]+)<\/small>/g)].map(([, text]) => text);
    assert.equal(summaries.length, count);
    if (courses === "/cursos") {
      assert.deepEqual(offerLinks(cards)[0], ["/cursos/automatizacion-desde-cero", "USD 29"]);
      assert.equal(summaries.shift(), "59 lecciones · 12 módulos");
    }
    for (const [index, lessons, modules] of [[0, 23, 6], [1, 22, 7], [2, 22, 8], [3, 26, 7], [4, 20, 7], [6, 30, 6]]) {
      assert.match(summaries[index], new RegExp(`^${lessons} .+ · ${modules} .+$`));
    }
    const s7Card = catalogCards.find((card) => card.includes(courses + "/s7-300-400"));
    assert.doesNotMatch(summaries[3] + s7Card, /S7-PLC PRO|app\.bojautomatizacion\.com/i);
    assert.match(s7Card, /26[^]*?140[^]*?PDF[^]*?USD 49/);
    assert.match(s7Card, /S7-PLCSIM/);
    assert.match(summaries[5], /^6 .*222/);
    assert.doesNotMatch(cards, /<ul|<dl|pay\.hotmart\.com/);
  }
});
