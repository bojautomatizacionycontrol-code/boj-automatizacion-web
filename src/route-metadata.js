import { commercialIdentity, contact, offer, tiaDiagnosisOffer } from "./content.js";
import { languageRoutePairs } from "./i18n.js";
import { getRouteFamily, tiaLevelTwoPaths, tiaLevelThreePaths, tiaDiagnosisPaths, turbineAssistantPaths } from "./routes/route-families.js";

export const SITE_ORIGIN = "https://www.bojautomatizacion.com";

export const SOCIAL_IMAGE_WIDTH = 1200;
export const SOCIAL_IMAGE_HEIGHT = 630;
export const SOCIAL_IMAGE_TYPE = "image/jpeg";

const socialImageAltByLanguage = Object.freeze({
  es: Object.freeze({
    institutional: "BOJ Automatización y Control",
    services: "BOJ Automatización y Control — servicios industriales",
    app: "BOJ S7-PLC PRO — asistencia de diagnóstico industrial",
    course: "BOJ — formación técnica industrial",
    resources: "BOJ — recursos técnicos Siemens",
    contact: "BOJ Automatización y Control — contacto técnico",
  }),
  en: Object.freeze({
    institutional: "BOJ Automation and Control",
    services: "BOJ Automation and Control — industrial services",
    app: "BOJ S7-PLC PRO — industrial diagnostic assistance",
    course: "BOJ — industrial technical training",
    resources: "BOJ — Siemens technical resources",
    contact: "BOJ Automation and Control — technical contact",
  }),
  "pt-BR": Object.freeze({
    institutional: "BOJ Automação e Controle",
    services: "BOJ Automação e Controle — serviços industriais",
    app: "BOJ S7-PLC PRO — assistência de diagnóstico industrial",
    course: "BOJ — formação técnica industrial",
    resources: "BOJ — recursos técnicos Siemens",
    contact: "BOJ Automação e Controle — contato técnico",
  }),
});

export function getSocialImageFamily(route) {
  const localizedPath = route.replace(/^\/(?:en|pt)(?=\/|$)/, "") || "/";
  if (["/servicios", "/services", "/servicos", "/obras", "/projects", "/projetos"].includes(localizedPath)
    || ["/servicios/", "/services/", "/servicos/"].some((prefix) => localizedPath.startsWith(prefix))) {
    return "services";
  }
  if (localizedPath === "/app") return "app";
  if (localizedPath === "/cursos" || localizedPath.startsWith("/cursos/") || localizedPath === "/courses" || localizedPath.startsWith("/courses/")) {
    return "course";
  }
  if (localizedPath === "/recursos-tecnicos" || localizedPath.startsWith("/recursos-tecnicos/")) {
    return "resources";
  }
  if (["/contacto", "/contact", "/contato"].includes(localizedPath)) return "contact";
  return "institutional";
}

const courseImageNames = Object.freeze({
  courseS7: "s7-300-400",
  courseTia: "tia-nivel-1",
  courseTiaLevelTwo: "tia-nivel-2",
  courseTiaLevelThree: "tia-nivel-3",
  courseTiaDiagnosis: "diagnostico-tia",
  courseSolidworks: "solidworks",
  courseAutocad: "autocad",
});

function getSocialImageMetadata(route, lang) {
  const imageFamily = getSocialImageFamily(route);
  const course = courseImageNames[getRouteFamily(route)];
  return {
    imageFamily,
    image: `${SITE_ORIGIN}/og-${course || imageFamily}-1200x630.jpg`,
    imageType: SOCIAL_IMAGE_TYPE,
    imageWidth: SOCIAL_IMAGE_WIDTH,
    imageHeight: SOCIAL_IMAGE_HEIGHT,
    imageAlt: course ? routeMetadata[route].title : socialImageAltByLanguage[lang][imageFamily],
  };
}

const homeMetadata = Object.freeze({
  title: "BOJ Automatización y Control | Diagnóstico PLC Siemens",
  description:
    "Automatización industrial en Tucumán y Argentina: PLC Siemens, diagnóstico de fallas, PROFIBUS, PROFINET, TIA Portal, cursos técnicos y app de mantenimiento.",
});

export const routeMetadata = Object.freeze({
  "/": homeMetadata,
  "/inicio": homeMetadata,
  "/servicios": {
    title: "Servicios de automatización industrial y diagnóstico | BOJ",
    description:
      "Servicios técnicos para planta: PLC Siemens, diagnóstico de fallas, redes PROFIBUS/PROFINET, migraciones, instrumentación, tableros y puesta en marcha.",
  },
  [turbineAssistantPaths.es]: {
    title: "Turbine Assistant | Instrumentación de turbinas de gas | BOJ",
    description:
      "Explora la turbina en 3D y consulta el P&ID. Busca por TAG el historial de lecturas, calibraciones e intervenciones de cada instrumento.",
  },
  "/cursos": {
    title: "Cursos de PLC Siemens, SolidWorks y AutoCAD | BOJ",
    description:
      "Prueba el primer módulo gratis, sin registro. Elige entre ocho cursos de automatización industrial, TIA Portal, diagnóstico de PLC, SolidWorks y AutoCAD.",
  },
  "/cursos/automatizacion-desde-cero": {
    title: "Automatización industrial desde cero · Nivel 0 | BOJ",
    description: "Prueba 8 lecciones gratis en una fábrica virtual. Aprende a programar una llenadora con TIA Portal y obtén tu certificado BOJ al completar las 59 lecciones.",
  },
  "/cursos/s7-300-400": {
    title: "Curso diagnóstico industrial PLC Siemens S7-300/400 | BOJ",
    description:
      "Prueba 3 lecciones gratis de diagnóstico de PLC Siemens S7-300/400 con STEP 7 Classic. Curso de 26 lecciones con simulador y manuales en español y portugués.",
  },
  "/cursos/tia-portal": {
    title: "Programación LAD en TIA Portal · Nivel 1 | BOJ",
    description:
      "23 lecciones de LAD con TIA Portal V18 y S7-1200. Prueba gratis el módulo 1, el enclavamiento marcha-paro y el temporizador TON. Incluye guía PDF.",
  },
  [tiaDiagnosisPaths.es]: {
    title: "Diagnóstico de PLC S7-1200 y S7-1500 en TIA Portal | BOJ",
    description: "Investiga una falla en una cinta simulada. Prueba el módulo 1 gratis y dos casos adicionales de diagnóstico de PLC S7-1200 y S7-1500 en TIA Portal V20.",
  },
  [tiaLevelThreePaths.es]: {
    title: "TIA Portal · Nivel 3 · SCL, GRAPH y puesta en marcha | BOJ",
    description: "Programa una estación de bombeo con un S7-1500 simulado. Prueba gratis el módulo 1 y dos prácticas de SCL y GRAPH. Curso de 22 lecciones con guía PDF.",
  },
  [tiaLevelTwoPaths.es]: {
    title: "Programación LAD en TIA Portal · Nivel 2 | BOJ",
    description:
      "LAD en TIA Portal V18 para S7-1200. Prueba 4 lecciones gratis. Señales analógicas, FC, FB y secuencias en 22 lecciones con guía PDF.",
  },
  "/cursos/solidworks": {
    title: "Curso de SolidWorks Nivel 1 · USD 29 | BOJ",
    description:
      "Prueba 3 lecciones de SolidWorks gratis. Curso con manual de 222 páginas. En Argentina, Mercado Pago incluye el taller de 30 lecciones con certificado BOJ.",
  },
  "/cursos/autocad": {
    title: "Curso de AutoCAD Nivel 1 · Dibujo 2D · USD 29 | BOJ",
    description:
      "Prueba 4 lecciones gratis de AutoCAD en español. Aprende dibujo 2D a escala con 30 lecciones interactivas, un manual de 73 páginas y 19 archivos DWG.",
  },
  "/app": {
    title: "BOJ S7-PLC PRO | App de diagnóstico PLC Siemens S7-300/400",
    description:
      "BOJ S7-PLC PRO: herramienta web de asistencia técnica para diagnóstico orientativo en PLC Siemens S7-300/400, con prueba inicial de 14 días y licencias PRO.",
  },
  "/recursos-tecnicos": {
    title: "Guías de diagnóstico y recursos Siemens | BOJ",
    description:
      "Guías de diagnóstico de fallas para PLC Siemens S7-300/400 y recursos sobre STEP 7, TIA Portal, MicroWIN, LOGO! Soft Comfort y WinCC para mantenimiento industrial.",
  },
  "/recursos-tecnicos/simatic-manager": {
    title: "STEP 7 SIMATIC Manager | PLC Siemens S7-300/400 | BOJ",
    description:
      "STEP 7 SIMATIC Manager para PLC Siemens S7-300 y S7-400: hardware, Diagnostic Buffer, PROFIBUS, diagnóstico online y mantenimiento industrial.",
  },
  "/recursos-tecnicos/tia-portal": {
    title: "STEP 7 TIA Portal | PLC Siemens S7-1200/1500 | BOJ",
    description:
      "Recurso técnico sobre TIA Portal para PLC Siemens S7-1200/1500, HMI WinCC, PROFINET, drives, diagnóstico online, puesta en marcha y mantenimiento industrial.",
  },
  "/recursos-tecnicos/microwin": {
    title: "STEP 7 MicroWIN | PLC Siemens S7-200 | BOJ",
    description:
      "Recurso técnico sobre STEP 7 MicroWIN para PLC Siemens S7-200, máquinas compactas, automatismos simples y mantenimiento de equipos legacy.",
  },
  "/recursos-tecnicos/logo-soft-comfort": {
    title: "LOGO! Soft Comfort | Relés inteligentes Siemens LOGO | BOJ",
    description:
      "Recurso técnico sobre LOGO! Soft Comfort para relés inteligentes Siemens LOGO, bombeo, iluminación, automatismos simples y control horario.",
  },
  "/recursos-tecnicos/wincc": {
    title: "SIMATIC WinCC | HMI SCADA Siemens | BOJ",
    description:
      "Recurso técnico sobre SIMATIC WinCC, HMI, SCADA, alarmas, tendencias, operación de procesos, visualización de variables y mantenimiento industrial.",
  },
  "/recursos-tecnicos/cpu-s7-300-en-stop": {
    title: "CPU S7-300 en STOP: causas y verificación | BOJ",
    description:
      "Guía de diagnóstico: qué revisar cuando una CPU Siemens S7-300 queda en STOP. LEDs, Diagnostic Buffer, HW Config, causas ordenadas y pasos antes de intervenir.",
  },
  "/recursos-tecnicos/bf-profibus-dp": {
    title: "BF en PROFIBUS DP: fijo, intermitente y cómo aislarlo | BOJ",
    description:
      "Guía de diagnóstico del LED BF en PLC Siemens S7-300/400: qué indica cada estado, causas probables, terminación, conectores y verificación por tramos.",
  },
  "/recursos-tecnicos/sf-con-cpu-en-run": {
    title: "SF con CPU en RUN: módulos, periferia y señales | BOJ",
    description:
      "Guía de diagnóstico del LED SF en Siemens S7-300/400 con la CPU en RUN: alarmas de módulo, tensión de carga, rotura de hilo, ET200 y verificación en campo.",
  },
  "/obras": {
    title: "Obras y trabajos realizados | BOJ Automatización",
    description:
      "Casos reales de automatización industrial, ingeniería, PLC Siemens, HMI, SCADA, tableros, migraciones, instrumentación y puesta en marcha.",
  },
  "/contacto": {
    title: "Contacto técnico | BOJ Automatización y Control",
    description:
      "Contacto técnico en Ciudad Autónoma de Buenos Aires para automatización industrial, diagnóstico de fallas, cursos PLC Siemens, TIA Portal y PROFIBUS.",
  },
  "/privacidad": {
    title: "Política de privacidad | BOJ Automatización y Control",
    description: "Información sobre datos personales, formularios, analítica y derechos de privacidad en el sitio de BOJ.",
  },
  "/terminos": {
    title: "Términos y condiciones | BOJ Automatización y Control",
    description: "Condiciones generales de uso del sitio, contratación de servicios y acceso a productos digitales BOJ.",
  },
  "/licencias": {
    title: "Condiciones de licencia | BOJ S7-PLC PRO",
    description: "Condiciones de acceso y uso de BOJ S7-PLC PRO según el plan de licencia contratado.",
  },
  "/reembolsos": {
    title: "Gestiones de compra y reembolsos | BOJ Automatización y Control",
    description: "Recupera el acceso a tu curso, consulta un pago y gestiona reembolsos de Mercado Pago o Hotmart. Ayuda para cursos y licencias BOJ S7-PLC PRO.",
  },
  "/gracias": {
    title: "Procesando tu operación | BOJ Automatización y Control",
    description: "Consulta cómo acceder al curso de diagnóstico S7-300/400 en Hotmart y abrir el simulador cuando se confirme el pago.",
  },
  "/en": {
    title: "BOJ Automation and Control | Siemens PLC diagnostics",
    description:
      "Industrial automation, Siemens PLC troubleshooting, technical training and BOJ S7-PLC diagnostic support for maintenance teams.",
  },
  "/en/services": {
    title: "Industrial automation and diagnostics services | BOJ",
    description:
      "Technical services for Siemens PLCs, HMI, SCADA, PROFIBUS, PROFINET, migrations, instrumentation and industrial commissioning.",
  },
  [turbineAssistantPaths.en]: {
    title: "Turbine Assistant | Gas turbine instrumentation | BOJ",
    description:
      "Explore the turbine in 3D and view the P&ID. Search by instrument tag for readings, calibration history and maintenance records.",
  },
  "/en/courses": {
    title: "Siemens PLC, SolidWorks and AutoCAD courses | BOJ",
    description:
      "Compare three TIA Portal levels, Siemens PLC diagnostics, 3D design in SolidWorks and 2D drafting in AutoCAD. Explore the lessons and course materials.",
  },
  "/en/courses/s7-300-400": {
    title: "Siemens S7-300/400 industrial diagnostics course | BOJ",
    description:
      "Siemens S7-300/400 diagnostics with STEP 7 Classic and PROFIBUS. 26 lessons with a simulator and PDF manuals in Spanish and Brazilian Portuguese.",
  },
  "/en/courses/tia-portal": {
    title: "LAD programming in TIA Portal · Level 1 | BOJ",
    description:
      "23 interactive LAD lessons in Spanish with TIA Portal V18 or later and S7-1200. Includes a 46-page PDF. Try start/stop seal-in circuits and TON timers.",
  },
  [tiaDiagnosisPaths.en]: {
    title: "S7-1200 and S7-1500 PLC diagnostics in TIA Portal | BOJ",
    description: "Diagnose faults on a simulated conveyor. Try the first module and two extra cases for free in Spanish. Includes 20 lessons and a 47-page PDF guide.",
  },
  [tiaLevelThreePaths.en]: {
    title: "TIA Portal · Level 3 · SCL, GRAPH and commissioning | BOJ",
    description: "Learn SCL, GRAPH and PID control with a simulated S7-1500 pumping station. Try the first module and two extra exercises for free. Includes 22 lessons and a 35-page PDF in Spanish.",
  },
  [tiaLevelTwoPaths.en]: {
    title: "LAD programming in TIA Portal · Level 2 | BOJ",
    description:
      "Level 2 LAD for TIA Portal V18 and S7-1200. Explore analog signals, FCs, FBs, diagnostics and sequences in 22 interactive Spanish lessons. Includes a PDF guide.",
  },
  "/en/courses/solidworks": {
    title: "SolidWorks Level 1 course · USD 29 | BOJ",
    description:
      "Learn SolidWorks in Spanish with 6 modules and a 222-page PDF manual. In Argentina, purchases through Mercado Pago include a 30-lesson interactive workshop.",
  },
  "/en/courses/autocad": {
    title: "AutoCAD Level 1 course · 2D drafting · USD 29 | BOJ",
    description:
      "Learn AutoCAD from scratch and prepare a drawing to scale. Includes 30 interactive lessons in Spanish, a 73-page manual and 19 DWG files.",
  },
  "/en/app": {
    title: "BOJ S7-PLC PRO | Siemens S7-300/400 diagnostics app",
    description:
      "Guided first-line diagnostic support for Siemens S7-300/400 systems, with prioritized technical hypotheses and field verification steps.",
  },
  "/en/projects": {
    title: "Industrial automation projects | BOJ",
    description:
      "Selected projects from Walter Adrián Boj’s professional experience in industrial engineering, Siemens PLC, HMI, SCADA, migrations and commissioning.",
  },
  "/en/contact": {
    title: "Technical contact | BOJ Automation and Control",
    description:
      "Contact BOJ for industrial diagnostics, Siemens PLC automation, technical training and BOJ S7-PLC licensing.",
  },
  "/pt": {
    title: "BOJ Automação e Controle | Diagnóstico de PLC Siemens",
    description:
      "Automação industrial, diagnóstico de falhas em PLC Siemens, formação técnica e suporte BOJ S7-PLC para equipes de manutenção.",
  },
  "/pt/servicos": {
    title: "Serviços de automação e diagnóstico industrial | BOJ",
    description:
      "Serviços técnicos para PLC Siemens, IHM, SCADA, PROFIBUS, PROFINET, migrações, instrumentação e comissionamento industrial.",
  },
  [turbineAssistantPaths.pt]: {
    title: "Turbine Assistant | Instrumentação de turbinas a gás | BOJ",
    description:
      "Explore a turbina em 3D e consulte o P&ID. Busque pela TAG o histórico de leituras, calibrações e intervenções de cada instrumento.",
  },
  "/pt/cursos": {
    title: "Cursos de CLP Siemens, SolidWorks e AutoCAD | BOJ",
    description:
      "Compare os três níveis de TIA Portal, os cursos de diagnóstico de CLPs Siemens, a modelagem 3D no SolidWorks e o desenho 2D no AutoCAD.",
  },
  "/pt/cursos/s7-300-400": {
    title: "Curso de diagnóstico industrial Siemens S7-300/400 | BOJ",
    description:
      "Diagnóstico de CLPs Siemens S7-300/400 com STEP 7 Classic e PROFIBUS. 26 aulas com simulador e manuais em português do Brasil e espanhol.",
  },
  "/pt/cursos/tia-portal": {
    title: "Programação LAD no TIA Portal · Nível 1 | BOJ",
    description:
      "23 lições de LAD em espanhol com TIA Portal V18 ou superior e S7-1200. Guia PDF de 46 páginas. Experimente o selo de partida e parada e o temporizador TON.",
  },
  [tiaDiagnosisPaths.pt]: {
    title: "Diagnóstico de CLPs S7-1200 e S7-1500 no TIA Portal | BOJ",
    description: "Investigue falhas em uma esteira simulada. Experimente o módulo 1 e dois casos extras grátis em espanhol. Inclui 20 aulas e um guia de 47 páginas.",
  },
  [tiaLevelThreePaths.pt]: {
    title: "TIA Portal · Nível 3 · SCL, GRAPH e comissionamento | BOJ",
    description: "Programe e teste uma estação de bombeamento com um S7-1500 simulado. Experimente o módulo 1 grátis e pratique SCL e GRAPH. Inclui 22 lições e um guia em espanhol.",
  },
  [tiaLevelTwoPaths.pt]: {
    title: "Programação LAD no TIA Portal · Nível 2 | BOJ",
    description:
      "LAD no TIA Portal V18 para S7-1200. Nível 2 com 22 lições em espanhol sobre sinais analógicos, FC, FB, diagnóstico e sequências. Inclui guia em PDF.",
  },
  "/pt/cursos/solidworks": {
    title: "Curso de SolidWorks Nível 1 · USD 29 | BOJ",
    description:
      "Aprenda SolidWorks em espanhol com 6 módulos e um manual em PDF de 222 páginas. Na Argentina, a compra pelo Mercado Pago inclui uma oficina interativa de 30 aulas.",
  },
  "/pt/cursos/autocad": {
    title: "Curso de AutoCAD Nível 1 · Desenho 2D · USD 29 | BOJ",
    description:
      "Aprenda a desenhar no AutoCAD do zero e prepare uma prancha em escala. Inclui 30 aulas interativas em espanhol, um manual de 73 páginas e 19 arquivos DWG.",
  },
  "/pt/app": {
    title: "BOJ S7-PLC PRO | App de diagnóstico Siemens S7-300/400",
    description:
      "Suporte guiado de primeira linha para diagnosticar sistemas Siemens S7-300/400, com hipóteses técnicas priorizadas e verificações em campo.",
  },
  "/pt/projetos": {
    title: "Projetos de automação industrial | BOJ",
    description:
      "Projetos selecionados da experiência profissional de Walter Adrián Boj em engenharia industrial, PLC Siemens, IHM, SCADA, migrações e comissionamento.",
  },
  "/pt/contato": {
    title: "Contato técnico | BOJ Automação e Controle",
    description:
      "Entre em contato com a BOJ para diagnóstico industrial, automação com PLC Siemens, formação técnica e licenças BOJ S7-PLC.",
  },
});

export const publicRoutePaths = Object.freeze(
  Object.keys(routeMetadata).filter((route) => route !== "/inicio")
);

export const indexableRoutePaths = Object.freeze(
  publicRoutePaths.filter((route) => route !== "/gracias")
);

const indexableRouteSet = new Set(indexableRoutePaths);
const appRouteSet = new Set(["/app", "/en/app", "/pt/app"]);
const s7CourseRouteSet = new Set([
  "/cursos/s7-300-400",
  "/en/courses/s7-300-400",
  "/pt/cursos/s7-300-400",
]);
function canonicalPath(route) {
  return route === "/inicio" ? "/" : route;
}

function absoluteUrl(route) {
  return `${SITE_ORIGIN}${route === "/" ? "/" : route}`;
}

export function getRouteLanguage(route) {
  if (route === "/en" || route.startsWith("/en/")) return "en";
  if (route === "/pt" || route.startsWith("/pt/")) return "pt";
  return "es";
}

export function getLocalizedPath(route, language) {
  if (route === "/inicio" && language === "es") return "/";
  const normalizedLanguage = language === "pt-BR" ? "pt" : language;
  if (route === "/cursos/automatizacion-desde-cero") return normalizedLanguage === "es" ? route : normalizedLanguage === "pt" ? "/pt/cursos" : "/en/courses";
  const pair = languageRoutePairs.find((item) => Object.values(item).includes(route));
  if (pair) return pair[normalizedLanguage];
  return normalizedLanguage === "es" ? "/" : `/${normalizedLanguage}`;
}

export function getRouteAlternates(route) {
  const pair = languageRoutePairs.find((item) => Object.values(item).includes(route));
  if (!pair) return [];
  return [
    { hreflang: "es", href: absoluteUrl(pair.es === "/inicio" ? "/" : pair.es) },
    { hreflang: "en", href: absoluteUrl(pair.en) },
    { hreflang: "pt-BR", href: absoluteUrl(pair.pt) },
    { hreflang: "x-default", href: absoluteUrl(pair.es === "/inicio" ? "/" : pair.es) },
  ];
}

function ownerNode() {
  return {
    "@type": "Person",
    "@id": `${SITE_ORIGIN}/#owner`,
    name: commercialIdentity.owner,
    taxID: commercialIdentity.taxId,
    email: commercialIdentity.institutionalEmail,
    telephone: "+5493815327469",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Marcos Paz 913",
      addressLocality: "San Miguel de Tucumán",
      addressRegion: "Tucumán",
      addressCountry: "AR",
    },
    description: `${commercialIdentity.owner} es titular de ${commercialIdentity.ownedBrands} y vende los productos digitales BOJ S7-PLC PRO y el curso de diagnóstico S7-300/400.`,
    sameAs: [contact.linkedin],
  };
}

function brandNode() {
  return {
    "@type": "Brand",
    "@id": `${SITE_ORIGIN}/#brand`,
    name: contact.brand,
    url: `${SITE_ORIGIN}/`,
    sameAs: [contact.linktree],
  };
}

function webPageNode(metadata) {
  return {
    "@type": "WebPage",
    "@id": `${metadata.canonical}#webpage`,
    url: metadata.canonical,
    name: metadata.title,
    description: metadata.description,
    inLanguage: metadata.lang,
    isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
  };
}

export function getRouteJsonLd(route, metadata) {
  if (!metadata.indexable) return null;

  const graph = [];
  if (route === "/") {
    graph.push(ownerNode());
    graph.push(brandNode());
    graph.push({
      "@type": "WebSite",
      "@id": `${SITE_ORIGIN}/#website`,
      url: `${SITE_ORIGIN}/`,
      name: contact.brand,
      inLanguage: ["es", "en", "pt-BR"],
    });
  }

  graph.push(webPageNode(metadata));

  const isDiagnosis = Object.values(tiaDiagnosisPaths).includes(route);
  if (s7CourseRouteSet.has(route) || isDiagnosis) {
    graph.push({
      "@type": "Course",
      "@id": `${metadata.canonical}#course`,
      name: metadata.title,
      url: metadata.canonical,
      description: metadata.description,
      inLanguage: isDiagnosis ? "es" : ["es", "pt-BR"],
      provider: { "@id": `${SITE_ORIGIN}/#owner` },
      hasCourseInstance: {
        "@type": "CourseInstance",
        instructor: { "@id": `${SITE_ORIGIN}/#owner` },
      },
      offers: {
        "@type": "Offer",
        price: String(isDiagnosis ? tiaDiagnosisOffer.priceValue : offer.course.priceValue),
        priceCurrency: "USD",
        category: "Paid",
        url: isDiagnosis ? tiaDiagnosisOffer.checkoutUrl : offer.course.checkout.checkoutUrl,
        seller: { "@id": `${SITE_ORIGIN}/#owner` },
      },
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}

function getNotFoundMetadata(route) {
  const language = getRouteLanguage(route);
  const lang = language === "pt" ? "pt-BR" : language;
  const localized = language === "en"
    ? {
        title: "Page not found | BOJ Automation and Control",
        description: "The requested page does not exist on the BOJ website.",
      }
    : language === "pt"
      ? {
          title: "Página não encontrada | BOJ Automação e Controle",
          description: "A página solicitada não existe no site da BOJ.",
        }
      : {
          title: "Página no encontrada | BOJ Automatización y Control",
          description: "La página solicitada no existe en el sitio de BOJ.",
        };

  return {
    route,
    ...localized,
    lang,
    locale: lang === "en" ? "en_US" : lang === "pt-BR" ? "pt_BR" : "es_AR",
    ogType: "website",
    ...getSocialImageMetadata(route, lang),
    canonical: null,
    robots: "noindex, follow",
    indexable: false,
    alternates: [],
    jsonLd: null,
  };
}

// Nodos de navegación y de artículo técnico. Viven fuera del bloque protegido
// (ownerNode … getRouteJsonLd) y solo amplían el @graph de rutas anidadas.
const breadcrumbRoots = Object.freeze({
  es: { home: { name: "Inicio", path: "/" }, sections: { "/cursos": "Cursos", "/recursos-tecnicos": "Recursos técnicos" } },
  en: { home: { name: "Home", path: "/en" }, sections: { "/en/courses": "Courses" } },
  pt: { home: { name: "Início", path: "/pt" }, sections: { "/pt/cursos": "Cursos" } },
});
const techArticlePrefix = "/recursos-tecnicos/";

function shortTitle(title) {
  return title.split(" | ")[0].trim();
}

function breadcrumbNode(route, metadata) {
  const roots = breadcrumbRoots[getRouteLanguage(route)] || breadcrumbRoots.es;
  const parentPath = route.slice(0, route.lastIndexOf("/"));
  const sectionName = roots.sections[parentPath];
  if (!sectionName) return null;
  const trail = [
    { name: roots.home.name, item: absoluteUrl(roots.home.path) },
    { name: sectionName, item: absoluteUrl(parentPath) },
    { name: shortTitle(metadata.title), item: metadata.canonical },
  ];
  return {
    "@type": "BreadcrumbList",
    "@id": `${metadata.canonical}#breadcrumb`,
    itemListElement: trail.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.name,
      item: entry.item,
    })),
  };
}

function publisherNode() {
  return {
    "@type": "Organization",
    "@id": `${SITE_ORIGIN}/#publisher`,
    name: contact.brand,
    url: `${SITE_ORIGIN}/`,
  };
}

function techArticleNode(route, metadata) {
  if (!route.startsWith(techArticlePrefix)) return null;
  return {
    "@type": "TechArticle",
    "@id": `${metadata.canonical}#article`,
    headline: shortTitle(metadata.title),
    description: metadata.description,
    url: metadata.canonical,
    inLanguage: metadata.lang,
    mainEntityOfPage: { "@id": `${metadata.canonical}#webpage` },
    author: { "@id": `${SITE_ORIGIN}/#publisher` },
    publisher: { "@id": `${SITE_ORIGIN}/#publisher` },
  };
}

function withNavigationNodes(route, metadata, jsonLd) {
  if (!jsonLd) return jsonLd;
  const extras = [breadcrumbNode(route, metadata), techArticleNode(route, metadata)].filter(Boolean);
  if (!extras.length) return jsonLd;
  const graph = [...jsonLd["@graph"], ...extras];
  if (extras.some((node) => node["@type"] === "TechArticle")) graph.push(publisherNode());
  return { ...jsonLd, "@graph": graph };
}

export function getRouteMetadata(route) {
  const normalizedRoute = route.length > 1 ? route.replace(/\/+$/, "") : route;
  const base = routeMetadata[normalizedRoute];
  if (!base) return getNotFoundMetadata(normalizedRoute);

  const path = canonicalPath(normalizedRoute);
  const language = getRouteLanguage(path);
  const lang = language === "pt" ? "pt-BR" : language;
  const indexable = indexableRouteSet.has(path) || normalizedRoute === "/inicio";
  const metadata = {
    route: path,
    ...base,
    lang,
    locale: lang === "en" ? "en_US" : lang === "pt-BR" ? "pt_BR" : "es_AR",
    ogType: appRouteSet.has(path) ? "product" : "website",
    ...getSocialImageMetadata(path, lang),
    canonical: absoluteUrl(path),
    robots: indexable ? "index, follow" : "noindex, follow",
    indexable,
    alternates: getRouteAlternates(normalizedRoute),
  };
  metadata.jsonLd = withNavigationNodes(path, metadata, getRouteJsonLd(path, metadata));
  return metadata;
}
