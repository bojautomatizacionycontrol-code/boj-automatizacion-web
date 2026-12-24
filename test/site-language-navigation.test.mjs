import { readRuntimeAppSource, readRuntimeStylesSource } from "./helpers/runtime-app-source.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { offer, s7Course } from "../src/content.js";
import { courseS7Copy } from "../src/routes/course-s7-copy.js";
import {
  englishApp,
  englishS7Course,
  englishNavItems,
  languageRoutePairs,
  portugueseApp,
  portugueseS7Course,
  portugueseNavItems,
} from "../src/i18n.js";
import { getRouteMetadata } from "../src/route-metadata.js";

const appSource = await readRuntimeAppSource();
const indexSource = await readFile(new URL("../index.html", import.meta.url), "utf8");
const sitemapSource = await readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8");
const i18nSource = await readFile(new URL("../src/i18n.js", import.meta.url), "utf8");
const stylesSource = await readRuntimeStylesSource();

const expectedPairs = [
  ["/", "/en", "/pt"],
  ["/inicio", "/en", "/pt"],
  ["/servicios", "/en/services", "/pt/servicos"],
  ["/servicios/turbine-assistant", "/en/services/turbine-assistant", "/pt/servicos/turbine-assistant"],
  ["/cursos", "/en/courses", "/pt/cursos"],
  ["/cursos/s7-300-400", "/en/courses/s7-300-400", "/pt/cursos/s7-300-400"],
  ["/cursos/tia-portal", "/en/courses/tia-portal", "/pt/cursos/tia-portal"],
  ["/cursos/tia-portal-nivel-2", "/en/courses/tia-portal-level-2", "/pt/cursos/tia-portal-nivel-2"],
  ["/cursos/tia-portal-nivel-3", "/en/courses/tia-portal-level-3", "/pt/cursos/tia-portal-nivel-3"],
  ["/cursos/diagnostico-tia-portal", "/en/courses/tia-portal-diagnostics", "/pt/cursos/diagnostico-tia-portal"],
  ["/cursos/solidworks", "/en/courses/solidworks", "/pt/cursos/solidworks"],
  ["/cursos/autocad", "/en/courses/autocad", "/pt/cursos/autocad"],
  ["/app", "/en/app", "/pt/app"],
  ["/obras", "/en/projects", "/pt/projetos"],
  ["/contacto", "/en/contact", "/pt/contato"],
];

test("publica rutas inglesas y portuguesas equivalentes sin mover las rutas españolas", () => {
  assert.deepEqual(languageRoutePairs.map(({ es, en, pt }) => [es, en, pt]), expectedPairs);
  assert.deepEqual(englishNavItems.map(({ path }) => path), [
    "/en",
    "/en/services",
    "/en/courses",
    "/en/app",
    "/en/projects",
    "/en/contact",
  ]);
  assert.deepEqual(portugueseNavItems.map(({ path }) => path), [
    "/pt",
    "/pt/servicos",
    "/pt/cursos",
    "/pt/app",
    "/pt/projetos",
    "/pt/contato",
  ]);

  for (const [, englishPath, portuguesePath] of expectedPairs) {
    assert.match(appSource, new RegExp(`"${englishPath.replaceAll("/", "\\/")}"`));
    assert.match(appSource, new RegExp(`"${portuguesePath.replaceAll("/", "\\/")}"`));
  }
});

test("el selector ofrece ES, EN y PT, persiste la elección y no fuerza una redirección", () => {
  const suggestionStart = appSource.indexOf("function LanguageSuggestion");
  const suggestionEnd = appSource.indexOf("function HeroAction", suggestionStart);
  const suggestionSource = appSource.slice(suggestionStart, suggestionEnd);

  assert.match(appSource, /function LanguageSwitcher/);
  assert.match(appSource, /hrefLang="es"/);
  assert.match(appSource, /hrefLang="en"/);
  assert.match(appSource, /hrefLang="pt-BR"/);
  assert.match(appSource, /boj-site-language/);
  assert.match(suggestionSource, /window\.navigator\.languages\?\.\[0\]/);
  assert.match(suggestionSource, /English version available/);
  assert.match(suggestionSource, /Versão em português disponível/);
  assert.match(suggestionSource, /normalizedLanguage\.startsWith\("pt"\)/);
  assert.match(suggestionSource, /Continue in Spanish/);
  assert.doesNotMatch(suggestionSource, /location\.(?:assign|replace)|history\.replaceState/);
  assert.doesNotMatch(suggestionSource, /fetch\(|sendBeacon\(|XMLHttpRequest/);
});

test("mantiene el selector visible en el extremo derecho del encabezado", () => {
  const headerStart = appSource.indexOf("function Header(");
  const headerEnd = appSource.indexOf("function LanguageSwitcher", headerStart);
  const headerSource = appSource.slice(headerStart, headerEnd);
  const desktopActions = headerSource.slice(
    headerSource.indexOf('<div className="header-actions">'),
    headerSource.indexOf('<div className="mobile-header-controls">'),
  );
  const mobileControls = headerSource.slice(headerSource.indexOf('<div className="mobile-header-controls">'));

  assert.ok(desktopActions.indexOf("routeAction.label") < desktopActions.indexOf("<LanguageSwitcher"));
  assert.match(mobileControls, /<LanguageSwitcher route=\{route\} language=\{language\} onSelect=\{closeMenu\} \/>/);
  assert.match(mobileControls, /className="nav-toggle"/);
  assert.doesNotMatch(headerSource.slice(headerSource.indexOf('<div className="mobile-nav-actions">'), headerSource.indexOf("</nav>")), /LanguageSwitcher/);
  assert.match(stylesSource, /\.mobile-header-controls\s*\{[\s\S]*?display:\s*none/);
  assert.match(stylesSource, /@media \(max-width: 1100px\)[\s\S]*?\.site-header \.mobile-header-controls\s*\{[\s\S]*?display:\s*flex/);
});

test("recuerda una elección explícita en inglés o portugués sin redirigir por idioma del navegador", () => {
  const appStart = appSource.indexOf("function App({");
  const appEnd = appSource.indexOf("function Header", appStart);
  const appComponentSource = appSource.slice(appStart, appEnd);

  assert.match(appComponentSource, /savedLanguage === "en" \|\| savedLanguage === "pt"/);
  assert.match(appComponentSource, /const savedHome = `\/\$\{savedLanguage\}`/);
  assert.doesNotMatch(appComponentSource, /navigator\.language|navigator\.languages/);
});

test("actualiza idioma, metadatos, canonical y hreflang por ruta", () => {
  assert.match(appSource, /document\.documentElement\.lang = language === "pt" \? "pt-BR" : language/);
  assert.match(appSource, /meta\[property="og:locale"\]/);
  assert.match(appSource, /meta\[name="twitter:title"\]/);
  assert.match(appSource, /meta\[name="twitter:description"\]/);
  assert.match(appSource, /link\[rel="alternate"\]\[hreflang\]/);

  assert.deepEqual(getRouteMetadata("/app").alternates.map(({ hreflang }) => hreflang), [
    "es",
    "en",
    "pt-BR",
    "x-default",
  ]);
  assert.deepEqual(getRouteMetadata("/terminos").alternates, []);

  assert.match(indexSource, /rel="alternate" hreflang="es" href="https:\/\/www\.bojautomatizacion\.com\/"/);
  assert.match(indexSource, /rel="alternate" hreflang="en" href="https:\/\/www\.bojautomatizacion\.com\/en"/);
  assert.match(indexSource, /rel="alternate" hreflang="pt-BR" href="https:\/\/www\.bojautomatizacion\.com\/pt"/);
  assert.match(indexSource, /rel="alternate" hreflang="x-default"/);

  for (const [, englishPath, portuguesePath] of expectedPairs) {
    assert.ok(sitemapSource.includes(`<loc>https://www.bojautomatizacion.com${englishPath}</loc>`));
    assert.ok(sitemapSource.includes(`<loc>https://www.bojautomatizacion.com${portuguesePath}</loc>`));
  }
});

test("la versión inglesa toma precios y href de la fuente comercial vigente", () => {
  const sourcePlans = [
    offer.app.trialPlan,
    ...offer.app.proPlans,
  ];
  const matrix = sourcePlans.map((plan) => ({
    sourceTitle: plan.title,
    englishTitle: englishApp.planCopy[plan.title].title,
    price: englishApp.planCopy[plan.title].price || plan.price,
    href: plan.url,
  }));

  assert.deepEqual(matrix, [
    { sourceTitle: "Prueba gratuita", englishTitle: "Free trial", price: "Free", href: "https://app.bojautomatizacion.com/" },
    { sourceTitle: "Suscripción mensual", englishTitle: "Monthly subscription", price: "44 USD", href: "https://pay.hotmart.com/C107081619V?off=yzyw7mys" },
    { sourceTitle: "Mensual de pago único", englishTitle: "One-time monthly license", price: "53 USD", href: "https://pay.hotmart.com/B107066308U?off=l23qsbj9" },
    { sourceTitle: "Profesional", englishTitle: "Professional", price: "224 USD", href: "https://pay.hotmart.com/B107069067M?off=hea8bgc1" },
    { sourceTitle: "Empresarial", englishTitle: "Business", price: "494 USD", href: "https://pay.hotmart.com/Q107075095G?off=kbs1xzpq" },
  ]);

  const englishAppStart = appSource.indexOf("function EnglishAppPage()");
  const englishAppEnd = appSource.indexOf("function PortugueseAppHeroDiagnosticPreview()", englishAppStart);
  const englishAppSource = appSource.slice(englishAppStart, englishAppEnd);
  assert.match(englishAppSource, /const pricingCards = \[appTrialPlan, \.\.\.appLicensePlans\]/);
  assert.equal(englishAppSource.match(/href=\{plan\.url\}/g)?.length, 1);
  assert.doesNotMatch(i18nSource, /pay\.hotmart\.com/);
});

test("la versión portuguesa toma precios y href de la fuente comercial vigente", () => {
  const sourcePlans = [
    offer.app.trialPlan,
    ...offer.app.proPlans,
  ];
  const matrix = sourcePlans.map((plan) => ({
    sourceTitle: plan.title,
    portugueseTitle: portugueseApp.planCopy[plan.title].title,
    price: portugueseApp.planCopy[plan.title].price || plan.price,
    href: plan.url,
  }));

  assert.deepEqual(matrix, [
    { sourceTitle: "Prueba gratuita", portugueseTitle: "Teste gratuito", price: "Gratuito", href: "https://app.bojautomatizacion.com/" },
    { sourceTitle: "Suscripción mensual", portugueseTitle: "Assinatura mensal", price: "44 USD", href: "https://pay.hotmart.com/C107081619V?off=yzyw7mys" },
    { sourceTitle: "Mensual de pago único", portugueseTitle: "Licença mensal de pagamento único", price: "53 USD", href: "https://pay.hotmart.com/B107066308U?off=l23qsbj9" },
    { sourceTitle: "Profesional", portugueseTitle: "Profissional", price: "224 USD", href: "https://pay.hotmart.com/B107069067M?off=hea8bgc1" },
    { sourceTitle: "Empresarial", portugueseTitle: "Empresarial", price: "494 USD", href: "https://pay.hotmart.com/Q107075095G?off=kbs1xzpq" },
  ]);

  const pageStart = appSource.indexOf("function PortugueseAppPage()");
  const pageEnd = appSource.indexOf("function AppRoutes", pageStart);
  const pageSource = appSource.slice(pageStart, pageEnd);
  assert.match(pageSource, /const pricingCards = \[appTrialPlan, \.\.\.appLicensePlans\]/);
  assert.equal(pageSource.match(/href=\{plan\.url\}/g)?.length, 1);
  assert.match(pageSource, /language: "pt"/);
  assert.doesNotMatch(i18nSource, /pay\.hotmart\.com/);
});

for (const [language, course, payment, permanent, languages] of [
  ["es", s7Course, "Pago único", /Acceso permanente/, /español y portugués de Brasil/],
  ["en", englishS7Course, "One-time payment", /Permanent access/, /Spanish and Brazilian Portuguese/],
  ["pt", portugueseS7Course, "Pagamento único", /Acesso permanente/, /português do Brasil e espanhol/],
]) {
  test("el curso S7 conserva la oferta independiente y los materiales bilingües en " + language, () => {
    const copy = courseS7Copy[language];
    assert.equal(offer.course.price, "49 USD");
    assert.equal(offer.course.checkout.checkoutUrl, "https://pay.hotmart.com/P106348963R?off=srrm5ewf");
    assert.equal(copy.oneTime, payment);
    assert.match(copy.offerAccess, permanent);
    assert.match(copy.subtitle, languages);
    assert.equal(course.modules.length, 7);
    assert.equal(course.audience.length, 6);
    assert.equal(course.faq.length, 6);
    assert.equal(copy.method.length, 5);
    assert.equal(copy.learning.length, 8);
    assert.match(copy.tagline, /7 .+26 .+140/);
    const materials = course.includes.join(" ");
    for (const text of ["26", "140", "PDF", "186", "188", "83", "130", "STEP 7 Classic", "AWL", "S7-PLCSIM"]) {
      assert.ok(materials.includes(text), language + " " + text);
    }
    const answers = course.faq.map(({ answer }) => answer).join(" ");
    assert.match(answers, /Chrome.+Edge.+Firefox/);
    assert.match(answers, /V5\.5.*S7-PLCSIM/);
    assert.match(answers, /Hotmart.*ZIP/);
    assert.doesNotMatch(JSON.stringify([course, copy]), /S7-PLC PRO|app PRO|priceValidUntil|promo(?:tion|ção vencida)/i);
  });
}
