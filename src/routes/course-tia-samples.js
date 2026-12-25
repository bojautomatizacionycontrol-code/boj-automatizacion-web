export const tiaSampleMenuStylesheet = "/muestras/menu-lecciones.css";
const sampleMenuScript = "/muestras/tia-portal/menu-lecciones.js";
const levelOneHeadScripts = ["/muestras/tia-portal/recorrido.js", sampleMenuScript];
export const tiaLevelOneSamples = [
  {
    path: "/muestras/tia-portal/enclavamiento",
    headScripts: levelOneHeadScripts,
    stylesheet: "/muestras/tia-portal/enclavamiento.css",
    images: [
      "/muestras/tia-portal/img/tia-enclavamiento.jpg",
      "/muestras/tia-portal/img/tia-enclavamiento-2.jpg",
    ],
  },
  {
    path: "/muestras/tia-portal/temporizador-ton",
    headScripts: levelOneHeadScripts,
    stylesheet: "/muestras/tia-portal/enclavamiento.css",
    images: ["/muestras/tia-portal/img/tia-ton.jpg"],
  },
];

const levelTwoHeadScripts = ["/muestras/tia-portal-nivel-2/tema.js", sampleMenuScript];
export const tiaLevelTwoSamples = [
  {
    path: "/muestras/tia-portal-nivel-2/entradas-analogicas",
    headScripts: levelTwoHeadScripts,
    stylesheet: "/muestras/tia-portal-nivel-2/entradas-analogicas.css",
    images: [
      "/muestras/tia-portal-nivel-2/img/tia-analog-entrada.jpg",
      "/muestras/tia-portal-nivel-2/img/tia-analog-entrada-2.jpg",
    ],
  },
  {
    path: "/muestras/tia-portal-nivel-2/fb-db-instancia",
    headScripts: levelTwoHeadScripts,
    stylesheet: "/muestras/tia-portal-nivel-2/entradas-analogicas.css",
    images: [
      "/muestras/tia-portal-nivel-2/img/tia-fb.jpg",
      "/muestras/tia-portal-nivel-2/img/tia-fb-2.jpg",
      "/muestras/tia-portal-nivel-2/img/tia-fb-3.jpg",
    ],
  },
];

const levelThreeRoot = "/muestras/tia-portal-nivel-3";
const levelThreeLicenses = ["barlow", "barlowsemicondensed", "jetbrainsmono"].map(
  (font) => levelThreeRoot + "/fonts/" + font + "-OFL.txt"
);
export const tiaLevelThreeSamples = [
  {
    path: levelThreeRoot + "/scl-intro",
    headScripts: [sampleMenuScript],
    stylesheet: levelThreeRoot + "/muestra.css",
    licenses: levelThreeLicenses,
    images: [levelThreeRoot + "/img/tia-scl-intro.jpg"],
  },
  {
    path: levelThreeRoot + "/graph-intro",
    headScripts: [sampleMenuScript],
    stylesheet: levelThreeRoot + "/muestra.css",
    licenses: levelThreeLicenses,
    images: [levelThreeRoot + "/img/tia-graph-intro.jpg", levelThreeRoot + "/img/tia-graph-intro-2.jpg"],
  },
];

const diagnosisRoot = "/muestras/diagnostico-tia-portal";
export const tiaDiagnosisSamples = ["led-cpu", "bufer"].map((lesson) => ({
  path: `${diagnosisRoot}/${lesson}`,
  headScripts: [sampleMenuScript],
  stylesheet: diagnosisRoot + "/muestra.css",
  licenses: levelThreeLicenses,
  images: [],
}));

export const tiaSamplePages = [
  ...tiaLevelOneSamples, ...tiaLevelTwoSamples, ...tiaLevelThreeSamples, ...tiaDiagnosisSamples,
];
