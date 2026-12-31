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
  "../src/accessibility.js": "47C765D79B712EDDF03D4DEB5AE87C9719C3A9E1A99ECBF4FB9E6178E8A578F4",
  // Rutas localizadas y navegación de Turbine Assistant, cursos y diagnóstico de PLC.
  "../src/i18n.js": "62269AF6F470B3C12EAE9775852B0081B3938E0081B5CDF0F2D0249909E5E1C6",
  "../src/m1-accessibility.css": "90D00A42DD1EBFE3E734BA572F11890A33685FFB45B9140E4A39C36A5AB4C4FB",
  "../src/app/preserved-analytics-inventory.js": "1EC89D5816FB33278F5A9724CF9AB909687845763DBE05581753086ACE781149",
  "../scripts/csp-policy.mjs": "CCA764C9B1F9F7813EC67CEE235D943B9E1991DA0E7E1B2A6C026BC2FEFD1D86",
  // Incluye el visor LM2500 y las fichas localizadas de Turbine Assistant y los cursos.
  "../public/sitemap.xml": "EC9F370E38DDDAD1184443EB1E06A9716E7A9D1892E17AF8266ECCB57B6A1CA9",
  "../public/robots.txt": "928DAC7480C646B5F7E1285CF8DC5E8A529EF5AD728F724FFB110AA6E3AB8FAB",
  "../package-lock.json": "9B6B206FDF31963376A261C207D9F11D7319DC2A00DC82582583A7F91897FCC5",
  "./contact-decision-paths.test.mjs": "6DD54BF4C24AC800DF1ADAF66F1B9F046E5D754A2A62DDEB3D7182C6F083F157",
  "./site-language-navigation.test.mjs": "0BD621FDB1EE337A17485DECD3209585AAC6D3915A26907CC1DF5A523AFA0651",
  "./web-m1-accessibility-behavior.test.mjs": "DA4F6F57CF72D2973F89525947DC415822B8DE7A51341291927FA922082D36CB",
  "./web-m1-accessible-dialog.test.mjs": "13FC99A086AF10C6CA389B2230BC8E987826D9AF18B7AD2DBF6A0D52ADAE6D30",
  "./web-m1-accessible-navigation.test.mjs": "22B28DD4A72E694E9F7450F336B0510FD7628486B8791DC15CB7B5002A6166C0",
  "./web-m1-contact-accessibility.test.mjs": "B275449C88F3E67E5F1B21EA612F56A3B130D877A6478B958690B2000BB954BF",
  "./web-m1-protected-invariants.test.mjs": "A94256E10716BF850C55CD0761C86263D1CC870E58FF6175C2D009EDBBBAF15D",
  "./web-m1-tia-future-state.test.mjs": "C2ACDF4EB37CAAF7F366B9291BA31519015F55A9FCEDF2035B2971E05666ED65",
  "./web-m1-visual-accessibility.test.mjs": "8CDBD268BD6D224858AAA7A748B8902E6425B872E102C210D2EA75B5FD6DF977",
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
  assert.equal((buildSource.match(/await viteBuild\(\{/g) || []).length, 3);
  assert.match(buildSource, /manifest: "\.vite\/landings\.json"/);
  assert.match(buildSource, /Portada: join\(rootDir, "src", "aprende", "cliente\.jsx"\)/);
  assert.match(buildSource, /ssr: join\(rootDir, "src", "entry-server\.jsx"\)/);
  assert.match(buildSource, /await rm\(prerenderDir, \{ recursive: true, force: true \}\)/);
});

test("contenido comercial fiscal legal y de App conserva los bloques aprobados", () => {
  for (const [startMarker, endMarker, expectedHash] of [
    ["export const contact = {", "export const commercialIdentity", "799AA773EBB44DD89921CA0BCB1FE6A3211E4CB694CB6BB40580707C45C38FF6"],
    ["export const commercialIdentity = Object.freeze({", "export const navItems", "85639AAA691B12DB282DED24C6073E8198BEDD6DE07FA68B50338CE0D9965E5F"],
    ["export const appHero = {", "export const technicalResources", "2E7158704F2630FDCD67924C8F6667563C4A044147182E71C2C854E2B979E8E3"],
    ["export const offer = {", "", "D8D9D074B0374591839E44E89160F89D93240DAF28FAD828D1FFB2793FAFE77C"],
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
  assert.equal(offer.course.price, "49 USD");
  assert.equal(offer.course.checkout.guaranteeDays, 7);
  assert.equal(offer.course.checkout.checkoutUrl, "https://pay.hotmart.com/P106348963R?off=srrm5ewf");
  assert.deepEqual(offer.app.proPlans.map(({ price, url }) => [price, url]), [
    ["44 USD", "https://pay.hotmart.com/C107081619V?off=yzyw7mys"],
    ["53 USD", "https://pay.hotmart.com/B107066308U?off=l23qsbj9"],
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
    [shellSource, "function Header(", "function LanguageSwitcher(", "2285A798247AAA8FF8FED37E38F7BE874BE82884BADB158793421EBAFC37D1EA"],
    [complianceSource, "function EnglishContactForm(", "function EnglishContactPage(", "CABCB6F2F35FF726CF62A926E635BC7115B10E1EEF1A6C41578C514D92C8DA23"],
    [complianceSource, "function PortugueseContactForm(", "function PortugueseContactPage(", "9B67B0870537D8BFB8E74B7C4CC33FFA247D87D796187A616CB90AF6C60C7520"],
    [complianceSource, "function ContactForm(", "const legalContent", "9AB9786DD87D8A620E53D72AF96E0EA5EE82710DE36B39439E53271C1E28BBE1"],
    [complianceSource, "const legalContent = {", "function ContactLine(", "08A24920538B4C01CA0B5C0E2931A36C2762E20EDA538336CE67D657E39E71F1"],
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
  assert.equal(activeEvents.length, 14);
  assert.equal(sha256(activeEvents.join("\n")), "35175541978880FDE2316FA5F04BF2E22B1E882E215DDDEA23612A60B49EFB97");
  const events = [...activeEvents, ...preservedNonRuntimeAnalyticsEvents].sort();
  assert.equal(events.length, 15);
  assert.equal(sha256(events.join("\n")), "3E7FF8875B919FD7728ECEDD88338908ACA3440DEB6A75429784DF9B39AF6B34");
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
    "DC42EFAF6C44CC9730F020498C52C8033C18ABEA485B9D63A3A5F1442D3B537D"
  );
  assert.equal(publicRoutePaths.length, 57);
  assert.equal(indexableRoutePaths.length, 56);

  const cspHeaders = (vercelConfig.headers || []).flatMap((rule) =>
    (rule.headers || [])
      .filter(({ key }) => key.toLowerCase() === "content-security-policy")
      .map(({ value }) => ({ source: rule.source, value }))
  );
  assert.deepEqual(cspHeaders, [{ source: "/(.*)", value: buildContentSecurityPolicy() }]);
  assert.equal(vercelConfig.cleanUrls, true);
  assert.equal(vercelConfig.trailingSlash, false);
  assert.deepEqual(vercelConfig.redirects, [
    { source: "/ig", destination: "https://www.bojautomatizacion.com/cursos/tia-portal?utm_source=instagram&utm_medium=organic_social&utm_campaign=tia_n1_bio_ig", permanent: false },
    { source: "/tt", destination: "https://www.bojautomatizacion.com/cursos/tia-portal?utm_source=tiktok&utm_medium=organic_social&utm_campaign=tia_n1_bio_tt", permanent: false },
    { source: "/inicio", destination: "/", permanent: true },
    { source: "/contact", destination: "/contacto", permanent: true },
    { source: "/servicios/copiloto-de-turbinas", destination: "/servicios/turbine-assistant", permanent: true },
    { source: "/en/services/turbine-copilot", destination: "/en/services/turbine-assistant", permanent: true },
    { source: "/pt/servicos/copiloto-de-turbinas", destination: "/pt/servicos/turbine-assistant", permanent: true },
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
  assert.match(tiaSharedSource, /heroSecondary=\{\{ href: [^,]*anchors\.purchase/);
  assert.match(tiaSharedSource, /<CourseScope [^\n]+\/>\s*<CoursePurchaseStrip copy=\{copy\}[^\n]+\/>\s*<CourseFaq/);
  assert.match(tiaSharedSource, /<CourseSamples copy=\{copy\} language=\{language\} samples=\{course\.samples\}/);
  assert.doesNotMatch(tiaSource + tiaLevelTwoSource + tiaSharedSource, /CourseWaitlist|sendContactRequest|course-waitlist/);
  for (const [menu, catalog, levelOne, levelTwo, levelThree, label, diagnosis, diagnosisLabel] of localizedCourses) {
    const items = menu.find(({ path }) => path === catalog).children;
    if (catalog === "/cursos") assert.deepEqual(items[0], { label: "Automatización — Nivel 0", path: "/cursos/automatizacion-desde-cero" });
    assert.deepEqual(items.slice(catalog === "/cursos" ? 3 : 2), [
      { label: "AutoCAD — " + label + " 1", path: `${catalog}/autocad` },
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
