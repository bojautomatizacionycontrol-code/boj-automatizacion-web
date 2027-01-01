import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { zeroBaseArs, zeroLaunchArs, zeroLevel, zeroOfferEnd, zeroUsd } from "../shared/tia-prices.js";
import { routeFamilies } from "../src/routes/route-families.js";
import { zeroHotmartUrl, zeroSample } from "../src/routes/nivel-cero-enlaces.js";
import { prepareTiaReturn, takeTiaReturn } from "../src/tia-return.js";
import { checkoutAvailable, returnUnavailable } from "../src/routes/use-course-checkout.js";

const [path] = routeFamilies.courseLevelZero;
const campaign = "utm_source=google&utm_medium=cpc&utm_campaign=nivel_0";
const order = "a39c1947-6138-42c3-afcc-cf1ef0b4307d";

test("Nivel 0 publica solo las ocho lecciones y ofrece el ZIP a precio de lanzamiento", async t => {
  const server = await createServer({ logLevel: "silent", server: { middlewareMode: true, hmr: false } });
  t.after(() => server.close());
  const { default: Page, ZeroPurchase } = await server.ssrLoadModule("/src/routes/course-level-zero.jsx");
  const { default: Checkout } = await server.ssrLoadModule("/src/routes/course-tia-checkout.jsx");
  const html = renderToStaticMarkup(createElement(Page));
  const sampleLinks = [...html.matchAll(/href="([^"]+#1\.\d+)"/g)].map(m => m[1]);
  assert.deepEqual(sampleLinks, Array.from({length: 8}, (_,i) => zeroSample + "#1." + (i + 1)));
  assert.doesNotMatch(html, /compras están desactivadas|precios propuestos|\.zip["?]|\.pdf["?]|tia-mp-buy/i);
  assert.match(html, /59 lecciones/);
  assert.match(html, /certificado de capacitación/);
  assert.match(html, /Modelo de certificado de capacitación de BOJ · Nivel introductorio/);
  assert.match(html, /portada-nivel-0\.mp4\?v=2[^]*programa Ladder[^]*0:36/);
  const next = html.slice(html.indexOf("Cursos complementarios"));
  assert.ok(html.indexOf("Cursos complementarios") > html.indexOf("Preguntas frecuentes"));
  assert.match(next, /Estos cursos se venden por separado/);
  assert.deepEqual([...next.matchAll(/href="([^"]+)"/g)].map(m => m[1]),
    [routeFamilies.courseTia[0], routeFamilies.coursesIndex[0]]);
  assert.equal(zeroLevel, 7);
  assert.equal(zeroUsd, 29);
  assert.equal(zeroBaseArs, 50995);
  assert.equal(zeroLaunchArs, zeroBaseArs * .8);
  function Component(props) {
    assert.equal(props.product, "tia");
    assert.equal(props.level, zeroLevel);
    assert.match(props.copy.checkout.intro, /ZIP/);
    assert.doesNotMatch(props.copy.checkout.intro, /PDF/);
    return createElement(Checkout, props);
  }
  const start = Date.parse("2027-01-15T00:00:00-03:00");
  assert.equal(zeroOfferEnd - start,72*3600000);
  // El servidor manda su hora, aunque el dispositivo tenga otra fecha.
  const local = Date.parse("2027-02-05T18:00:00Z");
  t.mock.method(Date,"now",() => local);
  const checkout = { Component, mode: "live" };
  const renderAt = now => renderToStaticMarkup(createElement(ZeroPurchase, { checkout: {...checkout,zeroOffset:now-local} }));
  const offer = renderAt(start-1);
  const regular = renderAt(zeroOfferEnd);
  const fallback = renderToStaticMarkup(createElement(ZeroPurchase, { unavailable: true }));
  for (const text of [html, offer, regular, fallback]) {
    assert.equal(text.split('id="precio"').length, 2);
    assert.match(text,/USD 29/);
    assert.doesNotMatch(text,/role="timer"|ARS 47\.995|15 % de lanzamiento/);
    assert.doesNotMatch(text, /Nivel 7|Vista previa|Prueba sin cargo/);
    assert.equal(text.includes("Comprar en Hotmart"), Boolean(zeroHotmartUrl));
    if (zeroHotmartUrl) {
      assert.equal(zeroHotmartUrl, "https://pay.hotmart.com/M109328792J");
      assert.equal(text.split('href="' + zeroHotmartUrl + '"').length, 2);
    } else assert.doesNotMatch(text, /pay\.hotmart\.com/);
  }
  for (const text of [html, fallback]) assert.doesNotMatch(text,/ARS 40\.796|ARS 50\.995|descuento/);
  for (const label of ["ARS 40.796", "<del>ARS 50.995</del>", "20 % de descuento", "Ahorras ARS 10.199", "Hasta el 17 de enero inclusive", "Desde el 18 de enero"]) assert.ok(offer.includes(label), label);
  for (const [time, counter] of [[start,"72:00:00"],[start+1,"72:00:00"],[start+1000,"71:59:59"],[zeroOfferEnd-1,"00:00:01"]]) {
    const current = renderAt(time);
    assert.match(current,/role="timer" aria-live="off"/);
    assert.ok(current.includes(counter), counter);
    assert.match(current,/ARS 40\.796/);
  }
  assert.match(regular,/<strong>ARS 50\.995<\/strong>/);
  assert.doesNotMatch(regular,/ARS 40\.796|descuento|Ahorras|<del>|17 de enero|18 de enero/);
  assert.match(offer, /Pagar con Mercado Pago[^]*Recuperar mi acceso/);
  assert.match(offer, /href="#programa"/);
  assert.ok(fallback.includes(returnUnavailable.es));
  assert.doesNotMatch(fallback, /tia-mp-buy/);
  const returned = renderToStaticMarkup(createElement(ZeroPurchase, { checkout: { ...checkout, payment: { order } } }));
  assert.match(returned, /Consultando el pago/);
  assert.doesNotMatch(returned, /Pago aprobado/);
});

test("Nivel 0 requiere señal independiente de Mercado Pago en vivo y descarta estados del enlace", () => {
  for (const host of ["www.bojautomatizacion.com", "bojautomatizacion.com"]) {
    for (const mode of ["live", "off", "demo", "test"]) {
      assert.equal(checkoutAvailable({ mode, zero: true }, "zero", host), mode === "live");
      assert.equal(checkoutAvailable({ mode, zero: "true", autocad: true }, "zero", host), false);
    }
  }
  const history = { replaceState(_state, _title, next) { this.url = next; } };
  const search = "?pedido=" + order + "&status=approved&payment_id=1&email=foo%40example.org&" + campaign;
  prepareTiaReturn({ history, location: { pathname: path, search } });
  assert.equal(history.url, path + "?" + campaign + "#precio");
  assert.deepEqual(takeTiaReturn(path), { path, order });
  assert.equal(takeTiaReturn(path), undefined);
  prepareTiaReturn({ history, location: { pathname: path, search: search + "&pedido=" + order } });
  assert.deepEqual(takeTiaReturn(path), { path, order: null });
});

test("La muestra del Nivel 0 vuelve al precio de su canal, sin usar destinos ni datos personales enviados por el visitante", async () => {
  const js = await readFile("public" + zeroSample + ".js", "utf8");
  assert.doesNotMatch(js, /certificadoNivel0|id:\s*['"]2\.1['"]/);
  assert.match(js, /DESTINO_NIVEL_0\?' target="_blank" rel="noopener noreferrer"/);
  const script = js.match(/const DESTINO_NIVEL_0=([\s\S]+?\}\)\(location\.search\))/)[1];
  const go = search => runInNewContext(script, { location: { search }, URLSearchParams });
  const store = "https://boj-automatizacion-nivel-0.impultienda.ar/";
  assert.equal(go(""), path + "#precio");
  assert.equal(go("?origen=https://otro.example&" + campaign), path + "?" + campaign + "#precio");
  assert.equal(go("?origen=impultienda&origen=impultienda"), path + "#precio");
  assert.equal(go("?origen=impultienda"), store + "#precio");
  assert.equal(go("?origen=impultienda&" + campaign + "&utm_content=Post+2&fbclid=123&email=foo%40example.org"), store + "?" + campaign + "&utm_content=Post+2#precio");
  assert.equal(go("?origen=impultienda&utm_source=https://otro.example&utm_campaign=foo%40example.org&utm_id=1&utm_id=2"), store + "#precio");
});

test("La muestra recomienda otros cursos solo después de completar las ocho lecciones", async () => {
  const js = await readFile("public" + zeroSample + ".js", "utf8");
  const start = js.indexOf("function verCurso(){");
  const dialog = js.slice(start, js.indexOf("function acercar(){", start));
  const lista = Array.from({ length: 8 }, (_, i) => ({ id: "1." + (i + 1), numero: i + 1 }));
  const url = "https://boj-automatizacion-nivel-0.impultienda.ar/#precio";
  for (const completed of [0, 7, 8]) {
    const registro = Object.fromEntries(lista.slice(0, completed).map(({ id }) => [id, { done: true }]));
    let html;
    runInNewContext(dialog + "\nverCurso()", {
      l: null, curso: { registro }, lista, total: () => completed, DESTINO_NIVEL_0: url,
      icon: () => "", B: (_, label) => label, escape: value => value, $: () => ({}),
      dialogHead: () => "", showModal: content => { html = content; },
    });
    assert.equal(html.includes("Después del Nivel 0"), completed === 8);
    assert.equal(html.includes("Se venden por separado"), completed === 8);
    assert.equal(html.includes("Continuar con la lección"), completed < 8);
    assert.match(html, /Guardar mi avance[^]*Ver precio y acceso/);
    assert.deepEqual([...html.matchAll(/href="([^"]+)"/g)].map(m => m[1]), [url]);
  }
});

test("Nivel 0 distingue abrir, practicar, completar y consultar el precio sin volver a contar el avance guardado", async () => {
  const html = await readFile("public" + zeroSample + ".html", "utf8");
  assert.match(html, /\/recorrido\.js"><\/script><script src="\/muestras\/automatizacion-desde-cero\/medicion\.js"><\/script><script src="\/muestras\/automatizacion-desde-cero\/modulo-1\.js"/);
  const js = await readFile("public" + zeroSample + ".js", "utf8");
  // Ejecutar el motor de la muestra aislando únicamente el renderizado.
  const motor = js.slice(js.indexOf("const BOJ=(()=>{"), js.indexOf("// Estación didáctica."))
    .replace("return {actual:()=>r,", "pintar=globals=()=>{}; return {actual:()=>r,");
  const eventos = [];
  let respaldo;
  function abrir(completed = false) {
    const clicks = [];
    const ctx = {
      window: { bojNivel0: (...args) => eventos.push(args), addEventListener() {}, scrollTo() {} },
      document: { addEventListener: (type, fn) => { if (type === "click") clicks.push(fn); } },
      location: { hash: "" }, localStorage: { getItem: () => respaldo, setItem: (_, value) => { respaldo = value; } },
      completed, dark: false, paused: false, $: () => ({}), relojLinea: {}, cancelAnimationFrame() {},
      continuidadBOJ: { iniciar() {} }, mark() {}, render() {},
    };
    const app = runInNewContext(motor + "\nBOJ", ctx);
    app.add(1, "Módulo", Array.from({length: 8}, () => ({ title: "Ejemplo", learn: [[]], quiz: [[]] })));
    app.inicio();
    const click = (dataset, precio = false) => {
      const target = { dataset, closest: s => {
        if (s === ".accesoCurso a") return precio ? target : null;
        if (s === "[data-do],[data-n]" || (s === "[data-n]" && dataset.n)) return target;
      }};
      for (const handler of clicks) handler({target});
    };
    return { app, ctx, click };
  }
  const { app, ctx, click } = abrir();
  click({do: "theme"});
  assert.deepEqual(eventos, [["apertura"]]);
  click({do: "next"});
  click({do: "choose:1"});
  ctx.completed = true;
  app.introTools();
  app.introTools();
  assert.deepEqual(eventos, [["apertura"], ["inicio", 1], ["completa", 1]]);
  for (const n of [2, 3, 5, 6, 7, 8, 4]) {
    app.ir("1." + n);
    Object.assign(app.actual(), {step: 2, seen: [0], correct: 1});
    click({n: "sig"});
    assert.equal(app.actual().done, false);
    Object.assign(app.actual(), {step: 2, lab: true});
    click({n: "sig"});
    assert.equal(app.actual().done, true);
  }
  assert.deepEqual(eventos.slice(3, -1), [2, 3, 5, 6, 7, 8, 4].flatMap(n => [["inicio", n], ["completa", n]]));
  assert.deepEqual(eventos.at(-1), ["modulo"]);
  click({}, true);
  assert.deepEqual(eventos.at(-1), ["precio", 4]);
  eventos.length = 0;
  const segunda = abrir(true);
  segunda.app.ir("1.1");
  segunda.app.introTools();
  assert.deepEqual(eventos, [["apertura"]]);
});
