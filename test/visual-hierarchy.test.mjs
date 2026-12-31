import { readRuntimeAppSource, readRuntimeStylesSource } from "./helpers/runtime-app-source.mjs";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { tiaLevelTwoPaths, tiaLevelThreePaths, tiaDiagnosisPaths } from "../src/routes/route-families.js";
import test from "node:test";
import { closeWorksSsrRuntime, getActualWorkProjects, renderActualWorksPage } from "./helpers/works-ssr.mjs";

const appSource = await readRuntimeAppSource();
const styleSource = await readRuntimeStylesSource();
test.after(closeWorksSsrRuntime);

test("el submenú estático solo se activa en el ancho que usa el menú móvil", () => {
  assert.match(appSource, /matchMedia\("\(min-width: 1101px\)"\)/);
  const staticMenu = styleSource.search(/\.submenu\s*\{\s*position:\s*static/);
  assert.notEqual(staticMenu, -1);
  const media = styleSource.slice(0, staticMenu).split("@media").at(-1);
  assert.match(media, /^\s*\(max-width: 1100px\)/);
});

test("las dos descargas oficiales y la obra de portada conservan sus destinos", async (t) => {
  const server = await createServer({ logLevel: "silent", server: { middlewareMode: true, hmr: false } });
  t.after(() => server.close());
  const { default: Resources } = await server.ssrLoadModule("/src/routes/resources.jsx");
  const { default: Home } = await server.ssrLoadModule("/src/routes/home.jsx");
  const article = renderToStaticMarkup(createElement(Resources, { route: "/recursos-tecnicos/tia-portal" }));
  for (const [version, doc] of [["18", "109807109"], ["20", "109963850"]]) {
    const card = article.split('id="descargas-tia-v' + version + '"')[1]?.split("</section>")[0];
    assert.ok(card?.includes('href="https://support.industry.siemens.com/cs/ww/en/view/' + doc + '"'), version);
  }
  for (const [route, path] of [["/", "/obras"], ["/en", "/en/projects"], ["/pt", "/pt/projetos"]]) {
    const home = renderToStaticMarkup(createElement(Home, { route }));
    assert.ok(home.includes('href="' + path + '#ledesma-bt40"'), path);
    assert.ok(!home.includes("un curso aplicado"));
  }
});

test("Cursos enlaza todos los destinos en la portada y en las tarjetas sin sellos ni texto superpuesto", async (t) => {
  const server = await createServer({ logLevel: "silent", server: { middlewareMode: true, hmr: false } });
  t.after(() => server.close());
  const { default: Courses } = await server.ssrLoadModule("/src/routes/courses-index.jsx");

  for (const [language, route] of Object.entries({ es: "/cursos", en: "/en/courses", pt: "/pt/cursos" })) {
    const html = renderToStaticMarkup(createElement(Courses, { route }));
    const chooser = html.match(/<nav class="course-chooser"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
    assert.ok(chooser, language);
    assert.equal((chooser.match(/<h2>/g) ?? []).length, 3);
    assert.match(chooser, /S7-300\/400 · STEP 7 Classic/);
    assert.match(chooser, /S7-1200\/1500 · TIA Portal V20/);
    const destinations = [
      ...(language === "es" ? ["/cursos/automatizacion-desde-cero"] : []),
      route + "/tia-portal", tiaLevelTwoPaths[language], tiaLevelThreePaths[language],
      route + "/s7-300-400", tiaDiagnosisPaths[language], route + "/solidworks", route + "/autocad",
    ];
    assert.deepEqual([...chooser.matchAll(/href="([^"]+)"/g)].map(([, href]) => href), destinations);
    const cards = [...html.matchAll(/<article\b[^>]*>([\s\S]*?)<\/article>/g)].map(([, card]) => card);
    assert.equal(cards.length, destinations.length);
    const prices = [...chooser.matchAll(/<strong>(USD \d+)<\/strong>/g)].map(([, price]) => price);
    assert.equal(prices.length, cards.length);
    for (const [index, card] of cards.entries()) {
      assert.match(card, /<div class="course-available-visual">[\s\S]*?<img /);
      assert.ok(card.includes('<a class="mock-btn mock-btn-primary" href="' + destinations[index] + '"'));
      assert.ok(card.includes("<dd>" + prices[index] + "</dd>"));
    }
  }
  assert.doesNotMatch(appSource, /course-status-badge|className="visual-disclaimer"|<strong>\{course\.label\}<\/strong>/);
  assert.doesNotMatch(styleSource, /\.course-status-badge|\.course-available-visual (?:strong|\.visual-disclaimer)/);
  assert.match(appSource, /actionLabel: "Ver material y precio"/);
});

test("Obras prioriza tres casos y mantiene accesible el archivo completo en cada idioma", async () => {
  for (const language of ["es", "en", "pt"]) {
    const projects = await getActualWorkProjects(language);
    const html = await renderActualWorksPage(language);
    const archiveStart = html.indexOf('<details class="works-archive">');
    const archiveEnd = html.indexOf("</details>", archiveStart);
    assert.ok(archiveStart > 0 && archiveEnd > archiveStart, `${language}: archivo nativo desplegable y cerrado inicialmente`);
    const featured = html.slice(0, archiveStart);
    const archive = html.slice(archiveStart, archiveEnd);
    assert.equal((featured.match(/<article\b/g) || []).length, 3, `${language}: exactamente tres casos destacados`);
    assert.equal((archive.match(/<article\b/g) || []).length, projects.length - 3, `${language}: todas las otras obras quedan en el archivo`);
    assert.ok(archive.includes("<summary>"), `${language}: el archivo conserva activación nativa por teclado`);
    const expectedSummary = language === "en" ? `View ${projects.length - 3} additional projects` : language === "pt" ? `Ver ${projects.length - 3} projetos adicionais` : `Ver ${projects.length - 3} obras adicionales`;
    assert.ok(archive.includes(expectedSummary), `${language}: contador y texto localizados del archivo`);
    for (const project of projects.slice(0, 3)) assert.ok(featured.includes(project.title), `${language}: caso destacado ${project.title}`);
    for (const project of projects.slice(3)) assert.ok(archive.includes(project.title), `${language}: caso adicional ${project.title}`);
    assert.ok(featured.includes('class="portfolio-prep"') && featured.includes('class="works-grid"'), `${language}: conserva los bloques visuales actuales`);
  }
  assert.match(styleSource, /\.works-archive > summary\s*\{/);
  assert.match(styleSource, /content-visibility:\s*auto/);
});
