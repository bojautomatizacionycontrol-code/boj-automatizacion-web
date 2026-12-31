export const turbineAssistantPaths = Object.freeze({
  es: "/servicios/turbine-assistant",
  en: "/en/services/turbine-assistant",
  pt: "/pt/servicos/turbine-assistant",
});

export const tiaLevelTwoPaths = Object.freeze({
  es: "/cursos/tia-portal-nivel-2",
  en: "/en/courses/tia-portal-level-2",
  pt: "/pt/cursos/tia-portal-nivel-2",
});

export const tiaLevelThreePaths = Object.freeze({
  es: "/cursos/tia-portal-nivel-3",
  en: "/en/courses/tia-portal-level-3",
  pt: "/pt/cursos/tia-portal-nivel-3",
});

export const tiaDiagnosisPaths = Object.freeze({
  es: "/cursos/diagnostico-tia-portal",
  en: "/en/courses/tia-portal-diagnostics",
  pt: "/pt/cursos/diagnostico-tia-portal",
});

export const routeFamilies = Object.freeze({
  home: Object.freeze(["/", "/inicio", "/en", "/pt"]),
  services: Object.freeze([
    "/servicios",
    "/obras",
    "/en/services",
    "/en/projects",
    "/pt/servicos",
    "/pt/projetos",
  ]),
  copilot: Object.freeze(Object.values(turbineAssistantPaths)),
  coursesIndex: Object.freeze(["/cursos", "/en/courses", "/pt/cursos"]),
  courseLevelZero: Object.freeze(["/cursos/automatizacion-desde-cero"]),
  courseS7: Object.freeze([
    "/cursos/s7-300-400",
    "/en/courses/s7-300-400",
    "/pt/cursos/s7-300-400",
  ]),
  courseTia: Object.freeze([
    "/cursos/tia-portal",
    "/en/courses/tia-portal",
    "/pt/cursos/tia-portal",
  ]),
  courseTiaLevelTwo: Object.freeze(Object.values(tiaLevelTwoPaths)),
  courseTiaLevelThree: Object.freeze(Object.values(tiaLevelThreePaths)),
  courseTiaDiagnosis: Object.freeze(Object.values(tiaDiagnosisPaths)),
  courseSolidworks: Object.freeze([
    "/cursos/solidworks",
    "/en/courses/solidworks",
    "/pt/cursos/solidworks",
  ]),
  courseAutocad: Object.freeze([
    "/cursos/autocad",
    "/en/courses/autocad",
    "/pt/cursos/autocad",
  ]),
  app: Object.freeze(["/app", "/en/app", "/pt/app"]),
  resources: Object.freeze([
    "/recursos-tecnicos",
    "/recursos-tecnicos/simatic-manager",
    "/recursos-tecnicos/tia-portal",
    "/recursos-tecnicos/microwin",
    "/recursos-tecnicos/logo-soft-comfort",
    "/recursos-tecnicos/wincc",
    "/recursos-tecnicos/cpu-s7-300-en-stop",
    "/recursos-tecnicos/bf-profibus-dp",
    "/recursos-tecnicos/sf-con-cpu-en-run",
  ]),
  compliance: Object.freeze([
    "/contacto",
    "/privacidad",
    "/terminos",
    "/licencias",
    "/reembolsos",
    "/gracias",
    "/en/contact",
    "/pt/contato",
  ]),
});

export const routeFamilyByPath = Object.freeze(
  Object.fromEntries(
    Object.entries(routeFamilies).flatMap(([family, routes]) =>
      routes.map((route) => [route, family])
    )
  )
);

export function getRouteFamily(route) {
  return routeFamilyByPath[route] || "compliance";
}
