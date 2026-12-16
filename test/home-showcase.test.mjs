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
const { homeProjects } = await server.ssrLoadModule("/src/routes/home-projects.js");
const render = (Component, route) => renderToStaticMarkup(createElement(Component, { route }));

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

test("después de In Company aparecen los seis cursos con precios y enlaces idénticos al comparador", () => {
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
    assert.equal(offerLinks(cards).length, 6);
    assert.deepEqual(offerLinks(cards), offerLinks(chooser));
    assert.equal((cards.match(/<img /g) || []).length, 6);
    const link = 'href="' + courses + '/solidworks"';
    const homeSolidworks = cards.split(link)[1]?.split("</a>")[0];
    const catalogSolidworks = catalog.match(/<article [^]*?<\/article>/g)?.find((card) => card.includes(link));
    assert.match(homeSolidworks, /solidworks-cad-housing[^"]*\.webp/);
    assert.match(catalogSolidworks, /solidworks-cad-flange[^"]*\.webp/);
    const summaries = [...cards.matchAll(/<small>([^<]+)<\/small>/g)].map(([, text]) => text);
    assert.equal(summaries.length, 6);
    for (const [index, lessons, modules] of [[0, 23, 6], [1, 22, 7], [2, 22, 8], [4, 20, 7]]) {
      assert.match(summaries[index], new RegExp(`^${lessons} .+ · ${modules} .+$`));
    }
    assert.match(summaries[3], /1 .+S7-PLC PRO/);
    assert.match(summaries[5], /^6 .*222/);
    assert.doesNotMatch(cards, /<ul|<dl|pay\.hotmart\.com/);
  }
});
