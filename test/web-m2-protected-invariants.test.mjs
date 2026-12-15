import { readRuntimeAppSource } from "./helpers/runtime-app-source.mjs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { buildContentSecurityPolicy } from "../scripts/csp-policy.mjs";
import { preservedNonRuntimeAnalyticsEvents } from "../src/app/preserved-analytics-inventory.js";
import {
  commercialIdentity,
  courses,
  navItems,
  offer,
  technicalResources,
} from "../src/content.js";
import {
  englishNavItems,
  portugueseNavItems,
} from "../src/i18n.js";
import {
  getRouteMetadata,
  indexableRoutePaths,
  publicRoutePaths,
} from "../src/route-metadata.js";

const normalizeLf = (value) => value.replaceAll("\r\n", "\n").replaceAll("\r", "\n");
const sha256 = (value) => createHash("sha256").update(normalizeLf(value)).digest("hex").toUpperCase();

async function sourceFile(path) {
  return normalizeLf(await readFile(new URL(path, import.meta.url), "utf8"));
}

async function fileHash(path) {
  return sha256(await sourceFile(path));
}

function sourceBlock(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, `No se encontró el inicio: ${startMarker}`);
  const end = endMarker ? source.indexOf(endMarker, start + startMarker.length) : source.length;
  assert.notEqual(end, -1, `No se encontró el final: ${endMarker}`);
  return source.slice(start, end);
}

const [appSource, shellSource, sharedEagerSource, complianceSource, tiaSource, tiaLevelTwoSource, tiaSharedSource, contentSource, routeSource, vercelSource, mainSource, packageSource, buildSource] = await Promise.all([
  readRuntimeAppSource(),
  sourceFile("../src/App.jsx"),
  sourceFile("../src/app/shared-eager.jsx"),
  sourceFile("../src/routes/compliance.jsx"),
  sourceFile("../src/routes/course-tia.jsx"),
  sourceFile("../src/routes/course-tia-level-two.jsx"),
  sourceFile("../src/routes/course-tia-shared.jsx"),
  sourceFile("../src/content.js"),
  sourceFile("../src/route-metadata.js"),
  sourceFile("../vercel.json"),
  sourceFile("../src/main.jsx"),
  sourceFile("../package.json"),
  sourceFile("../scripts/build.mjs"),
]);
const vercelConfig = JSON.parse(vercelSource);

const protectedFileHashes = {
  "../api/contact.js": "55E987AD98E485669F6A2A415EB3508794B4D004C06E035DA7C121AA97BE7C24",
  "../COMMERCIAL_ALIGNMENT_V8_17_24.md": "788988DAECE96A1791BEE3663908DF0715C5A20E683646624DEAF75F3D217BEA",
  "../src/AccessibleDialog.jsx": "4F33B593BA85D5F45E38E994F361B911C776E8F97039654E45A3362FF042505A",
  "../src/accessibility.js": "59DEFB57B8006063543B5282EE57FC7A0FF215050ADCA714389E4FE62F78B892",
  // Rutas localizadas, menú de cursos y diagnóstico de PLC y prueba de 14 días.
  "../src/i18n.js": "AEAF43E581F7A91F00A4F0DF8025F53ACF75CDD20DFA6FB48BD4B7B893A666F5",
  "../src/m1-accessibility.css": "90D00A42DD1EBFE3E734BA572F11890A33685FFB45B9140E4A39C36A5AB4C4FB",
  "../src/app/preserved-analytics-inventory.js": "1EC89D5816FB33278F5A9724CF9AB909687845763DBE05581753086ACE781149",
  "../scripts/csp-policy.mjs": "CCA764C9B1F9F7813EC67CEE235D943B9E1991DA0E7E1B2A6C026BC2FEFD1D86",
  // Incluye el visor LM2500 y las fichas localizadas de TIA Portal y diagnóstico, sin lastmod por ruta.
  "../public/sitemap.xml": "DBC5EC15D386B835CED3C4AF5E1010E159E2FCF277D2AE79DD243586EAB91AD9",
  "../public/robots.txt": "928DAC7480C646B5F7E1285CF8DC5E8A529EF5AD728F724FFB110AA6E3AB8FAB",
  "../package-lock.json": "9B6B206FDF31963376A261C207D9F11D7319DC2A00DC82582583A7F91897FCC5",
  "./contact-decision-paths.test.mjs": "A3455113BA19591BC447E39F1E29F41D8A2979B5FB2A775091DFBA4BEFA0061D",
  "./site-language-navigation.test.mjs": "14B1FDFBB8855F443FF851E27DA48484B8238E379A5A44F7E1E6655DC7DBD668",
  "./web-m1-accessibility-behavior.test.mjs": "DA4F6F57CF72D2973F89525947DC415822B8DE7A51341291927FA922082D36CB",
  "./web-m1-accessible-dialog.test.mjs": "13FC99A086AF10C6CA389B2230BC8E987826D9AF18B7AD2DBF6A0D52ADAE6D30",
  "./web-m1-accessible-navigation.test.mjs": "22B28DD4A72E694E9F7450F336B0510FD7628486B8791DC15CB7B5002A6166C0",
  "./web-m1-contact-accessibility.test.mjs": "B275449C88F3E67E5F1B21EA612F56A3B130D877A6478B958690B2000BB954BF",
  "./web-m1-protected-invariants.test.mjs": "97D08D377792923AC16023A77321B72C441D68D28D89C082A001B571F99B25D6",
  "./web-m1-tia-future-state.test.mjs": "3563EADBA84C01ADBAC23BFDCF304495AC73F80898CA7A279116C7C6E54647A6",
  "./web-m1-visual-accessibility.test.mjs": "1772545D1BC68F4E9D0015B40D47D8657AFBF22079FCFFB1E18F8896FAD68CA3",
};

test("archivos de backend seguridad rutas base y WEB-M1 permanecen exactos", async () => {
  for (const [path, expectedHash] of Object.entries(protectedFileHashes)) {
    assert.equal(await fileHash(path), expectedHash, path);
  }
});

test("la entrada WEB-M3 hidrata el prerender sin relajar las protecciones previas", () => {
  assert.match(mainSource, /hydrateRoot\(rootElement, tree/);
  assert.match(mainSource, /createRoot\(rootElement\)\.render\(tree\)/);
  assert.match(mainSource, /rootElement\.dataset\.bojRoute/);
  assert.match(mainSource, /loadRouteComponent\(initialRoute\)/);
  assert.match(packageSource, /"build": "node scripts\/build\.mjs"/);
  assert.equal((buildSource.match(/await viteBuild\(\{/g) || []).length, 2);
  assert.match(buildSource, /ssr: join\(rootDir, "src", "entry-server\.jsx"\)/);
  assert.match(buildSource, /await rm\(prerenderDir, \{ recursive: true, force: true \}\)/);
});

test("contenido comercial fiscal legal y de App conserva los bloques aprobados", () => {
  for (const [startMarker, endMarker, expectedHash] of [
    ["export const contact = {", "export const commercialIdentity", "799AA773EBB44DD89921CA0BCB1FE6A3211E4CB694CB6BB40580707C45C38FF6"],
    ["export const commercialIdentity = Object.freeze({", "export const navItems", "85639AAA691B12DB282DED24C6073E8198BEDD6DE07FA68B50338CE0D9965E5F"],
    ["export const appHero = {", "export const technicalResources", "2E7158704F2630FDCD67924C8F6667563C4A044147182E71C2C854E2B979E8E3"],
    ["export const offer = {", "", "9375963E73A68A78BEE91252A07D11865CDB452BAE1D65113BDAAC5EB3B10B8E"],
  ]) {
    assert.equal(sha256(sourceBlock(contentSource, startMarker, endMarker)), expectedHash, startMarker);
  }

  assert.equal(commercialIdentity.seller, "Walter Adrián Boj");
  assert.equal(commercialIdentity.owner, "Walter Adrián Boj");
  assert.equal(commercialIdentity.taxId, "20-36838884-0");
  assert.equal(commercialIdentity.taxStatus, "Monotributista");
  assert.equal(
    commercialIdentity.invoicing,
    "Comprobante emitido por Walter Adrián Boj según la operación y la normativa aplicable"
  );
  assert.equal(offer.course.price, "65 USD");
  assert.equal(offer.course.checkout.guaranteeDays, 7);
  assert.equal(offer.course.checkout.checkoutUrl, "https://pay.hotmart.com/P106348963R?off=srrm5ewf");
  assert.deepEqual(offer.app.proPlans.map(({ price, url }) => [price, url]), [
    ["44 USD", "https://pay.hotmart.com/C107081619V?off=yzyw7mys"],
    ["53 USD", "https://pay.hotmart.com/B107066308U?off=l23qsbj9"],
    ["65 USD", "https://pay.hotmart.com/P106348963R?off=srrm5ewf"],
    ["224 USD", "https://pay.hotmart.com/B107069067M?off=hea8bgc1"],
    ["494 USD", "https://pay.hotmart.com/Q107075095G?off=kbs1xzpq"],
  ]);
  for (const plan of offer.app.proPlans.filter(({ contract }) => contract)) {
    assert.match(plan.contract.warranty, /7 días/);
  }
});

test("technicalResources sólo admite cambiar el href oficial de WinCC", () => {
  const block = sourceBlock(contentSource, "export const technicalResources = [", "export const projects = [");
  const winccHref = /(label: "Siemens WinCC en TIA Portal",\s*href:\s*)"([^"]+)"/g;
  const matches = [...block.matchAll(winccHref)];
  assert.equal(matches.length, 1);

  const url = new URL(matches[0][2]);
  assert.equal(url.protocol, "https:");
  assert.ok(url.hostname === "siemens.com" || url.hostname.endsWith(".siemens.com"));

  const withUrlSentinel = block.replace(winccHref, '$1"__WEB_M2_WINCC_URL__"');
  assert.equal(
    sha256(withUrlSentinel),
    "4F6C8672D17470CD1D4781A56155AAC937E2C632FBBD48CA5573BE26217CC204"
  );
});

test("Analytics, contacto, encabezado y legales conservan sus bloques", () => {
  for (const [source, startMarker, endMarker, expectedHash] of [
    [shellSource, "const ANALYTICS = {", "let analyticsBootstrapped", "EF666E0300C7D1CB178A06B96DCD41A2BA007694E0DF93DFBB335545EFC30437"],
    [sharedEagerSource, "function track(", "function whatsappUrl", "4D35DA98A35C6066A4D4C088A2EC4C64BB039FD618F1B42A04721D8C2E6B98D8"],
    [shellSource, "function initAnalytics", "function getRoute", "29ECFCDA94234F06FECD57B00FEC61FE1976498E547242EBC2C78F1AE1D6BD9A"],
    [shellSource, "function Header(", "function LanguageSwitcher(", "034857E9015C13EB7CF24D7EBA95DEA42FE3C5F3D446EF11E934C8054F406DA8"],
    [complianceSource, "function EnglishContactForm(", "function EnglishContactPage(", "752F9FD389C967F59AAFB2881856345247BE9F0D7E5467B78EA5DE052A7D09C5"],
    [complianceSource, "function PortugueseContactForm(", "function PortugueseContactPage(", "CFA0269E18B56A065C901F7B531916725E827C97344F8B680BBEFDCEA1B87D5F"],
    [complianceSource, "function ContactForm(", "const legalContent", "4AA70FE49BD12F6B09B36D27C93924A8F85142E123EC7019E4D2CCD51A946637"],
    [complianceSource, "const legalContent = {", "function ContactLine(", "A29CAF0FC34B8DB27B843051A9EA7ED1404B97CF94B3DECBD0ADC169B0C8F825"],
  ]) {
    assert.equal(sha256(sourceBlock(source, startMarker, endMarker)), expectedHash, startMarker);
  }

  const normalizedAppSource = normalizeLf(appSource);
  const transportStart = normalizedAppSource.indexOf("async function sendContactForm");
  const transportEnd = normalizedAppSource.indexOf("\n}\n", transportStart) + 2;
  assert.ok(transportStart >= 0 && transportEnd > transportStart);
  assert.equal(
    sha256(normalizedAppSource.slice(transportStart, transportEnd)),
    "6B40DD2E08229E5EDA129227CBB6F4380682464F25DCA2452C68C65009C86D0E"
  );

  const activeEvents = [...normalizedAppSource.matchAll(/\btrack\("([^"]+)"/g)].map((match) => match[1]).sort();
  assert.equal(activeEvents.length, 18);
  assert.equal(sha256(activeEvents.join("\n")), "45ED069A8354DDE0EA38C9E85EFCE8B5A7B76E90817AEE5A0A6C01339C2ADEE6");
  const events = [...activeEvents, ...preservedNonRuntimeAnalyticsEvents].sort();
  assert.equal(events.length, 19);
  assert.equal(sha256(events.join("\n")), "06FB5CC516F2ED1E3A8D1F7EA92977B90DD3B674BA95BC17FE36277C71C28E25");
});

test("rutas schema CSP y redirects permanecen dentro del contrato vigente", () => {
  assert.equal(
    sha256(sourceBlock(contentSource, "export const contact = {", "export const commercialIdentity")),
    "799AA773EBB44DD89921CA0BCB1FE6A3211E4CB694CB6BB40580707C45C38FF6"
  );

  assert.equal(
    sha256(sourceBlock(routeSource, "export const publicRoutePaths = Object.freeze(", "function canonicalPath(")),
    "3E61300BEBC1D36E23DC766D23958A06DBFF9A85F8908F6CF78F1F0FA12258A4"
  );
  assert.equal(
    sha256(sourceBlock(routeSource, "const appRouteSet = new Set(", "function getNotFoundMetadata(")),
    "95E6A7CB05B1BEAB88A1F3DA405B8BD87965C3655180FDD5443CCD83E9E28B2A"
  );
  assert.equal(publicRoutePaths.length, 53);
  assert.equal(indexableRoutePaths.length, 52);

  const cspHeaders = (vercelConfig.headers || []).flatMap((rule) =>
    (rule.headers || [])
      .filter(({ key }) => key.toLowerCase() === "content-security-policy")
      .map(({ value }) => ({ source: rule.source, value }))
  );
  assert.deepEqual(cspHeaders, [{ source: "/(.*)", value: buildContentSecurityPolicy() }]);
  assert.equal(vercelConfig.cleanUrls, true);
  assert.equal(vercelConfig.trailingSlash, false);
  assert.deepEqual(vercelConfig.redirects, [
    { source: "/inicio", destination: "/", permanent: true },
    { source: "/contact", destination: "/contacto", permanent: true },
    {
      source: "/(.*)",
      has: [{ type: "host", value: "bojautomatizacion.com" }],
      destination: "https://www.bojautomatizacion.com/$1",
      permanent: true,
    },
  ]);
});

test("cada nivel de TIA presenta sus muestras y su compra sin mezclar las ofertas", () => {
  const localizedCourses = [
    [navItems, "/cursos", "/cursos/tia-portal", "/cursos/tia-portal-nivel-2", "/cursos/tia-portal-nivel-3", "Nivel", "/cursos/diagnostico-tia-portal", "Diagnóstico S7-1200/1500"],
    [englishNavItems, "/en/courses", "/en/courses/tia-portal", "/en/courses/tia-portal-level-2", "/en/courses/tia-portal-level-3", "Level", "/en/courses/tia-portal-diagnostics", "S7-1200/1500 diagnostics"],
    [portugueseNavItems, "/pt/cursos", "/pt/cursos/tia-portal", "/pt/cursos/tia-portal-nivel-2", "/pt/cursos/tia-portal-nivel-3", "Nível", "/pt/cursos/diagnostico-tia-portal", "Diagnóstico S7-1200/1500"],
  ];
  assert.match(tiaSource, /copy=\{tiaLevelOne\[language\]\}/);
  assert.match(tiaLevelTwoSource, /copy=\{tiaLevelTwo\[language\]\}/);
  for (const source of [tiaSource, tiaLevelTwoSource]) {
    assert.match(source, /<CourseTiaPage\s+course=\{course\}/);
  }
  assert.match(tiaSharedSource, /heroPrimary=\{\{ href: [^,]*anchors\.sample/);
  assert.doesNotMatch(tiaSharedSource, /heroSecondary=\{\{ href: [^,]*anchors\.purchase/);
  assert.match(tiaSharedSource, /afterHero=\{<CoursePurchaseStrip copy=\{copy\}/);
  assert.match(tiaSharedSource, /<CourseSamples copy=\{copy\} language=\{language\} samples=\{course\.samples\}/);
  assert.doesNotMatch(tiaSource + tiaLevelTwoSource + tiaSharedSource, /CourseWaitlist|sendContactRequest|course-waitlist/);
  for (const [menu, catalog, levelOne, levelTwo, levelThree, label, diagnosis, diagnosisLabel] of localizedCourses) {
    const items = menu.find(({ path }) => path === catalog).children;
    assert.deepEqual(items.slice(2), [
      { label: "TIA Portal — " + label + " 1", path: levelOne },
      { label: "TIA Portal — " + label + " 2", path: levelTwo },
      { label: "TIA Portal — " + label + " 3", path: levelThree },
      { label: diagnosisLabel, path: diagnosis },
    ]);
    for (const route of [levelOne, levelTwo, levelThree]) {
      assert.ok(publicRoutePaths.includes(route));
      assert.ok(indexableRoutePaths.includes(route));
      const metadata = getRouteMetadata(route);
      assert.equal(metadata.ogType, "website");
      // Las migas de pan son parte de la navegación de las tres fichas.
      assert.deepEqual(
        metadata.jsonLd["@graph"].map((node) => node["@type"]).filter((type) => type !== "BreadcrumbList"),
        ["WebPage"]
      );
      assert.equal("checkout" in metadata, false);
      assert.equal("price" in metadata, false);
      assert.doesNotMatch(JSON.stringify(metadata), /pay\.hotmart\.com/i);
    }
  }
  assert.match(courses.find(({ id }) => id === "tia").mode, /Curso digital.*USD 29.*PDF de 46 páginas/i);
  assert.equal(technicalResources.find(({ id }) => id === "tia-portal").status, "Recurso informativo disponible");
  assert.doesNotMatch(JSON.stringify(offer), /TIA Portal|S7-1200|S7-1500/i);
});
