import { tiaLevelTwoPrice } from "../content.js";
import simulation from "../assets/tia-portal-nivel-2-hero.webp";
import analogSimulation from "../assets/tia-portal-nivel-2-analogicas.webp";
import pumpSimulation from "../assets/tia-portal-nivel-2-fb.webp";
import drillSimulation from "../assets/tia-portal-nivel-2-secuencia.webp";
import mixerSimulation from "../assets/tia-portal-nivel-2-mezcladora.webp";
import guide from "../assets/tia-portal-nivel-2-guia.webp";
import guideIndex from "../assets/tia-guide-preview/level-2/page-03.jpg";
import guideUsage from "../assets/tia-guide-preview/level-2/page-04.jpg";
import guideData from "../assets/tia-guide-preview/level-2/page-09.jpg";
import guideAnalog from "../assets/tia-guide-preview/level-2/page-11.jpg";
import guideBlocks from "../assets/tia-guide-preview/level-2/page-12.jpg";
import guideExercise from "../assets/tia-guide-preview/level-2/page-16.jpg";
import guideTank from "../assets/tia-guide-preview/level-2/page-18.jpg";
import guideScaling from "../assets/tia-guide-preview/level-2/page-27.jpg";
import guidePlcsim from "../assets/tia-guide-preview/level-2/page-42.jpg";
import { getTiaCheckoutUrl } from "./course-tia-links.js";
import { tiaLevelTwo } from "./course-tia-level-two-content.js";
import { tiaLevelTwoSamples } from "./course-tia-samples.js";
import { tiaLevelThreePaths } from "./route-families.js";
import { ArrowRight } from "lucide-react";
import { CourseTiaPage } from "./course-tia-shared.jsx";

const captureImages = ["escalado-analogico", "bloque-fb-motor", "estacion-de-llenado"].map((name) => ({
  src: `/imagenes/cursos/tia-portal-nivel-2/${name}.webp`, width: 1366, height: 704,
}));
const course = {
  level: 2,
  price: tiaLevelTwoPrice,
  checkoutUrl: getTiaCheckoutUrl(import.meta.env.VITE_TIA_LEVEL_TWO_CHECKOUT_URL),
  heroImages: [simulation, analogSimulation, pumpSimulation, drillSimulation, mixerSimulation]
    .map((src) => ({ src, width: 1600, height: 900 })),
  workshop: { media: "/videos/tia-portal/entradas-analogicas", duration: 25, chapterStarts: [0, 7, 16], sampleIndex: 0 },
  guidePreview: [
    guide, guideIndex, guideUsage, guideData, guideAnalog,
    guideBlocks, guideExercise, guideTank, guideScaling, guidePlcsim,
  ],
  captures: captureImages,
  samples: tiaLevelTwoSamples.map(({ path }, index) => ({ path, image: captureImages[index] })),
};

export default function CourseTiaLevelTwo({ route }) {
  const language = route.startsWith("/en/") ? "en" : route.startsWith("/pt/") ? "pt" : "es";
  const next = {
    es: "Continuar al Nivel 3 · SCL, GRAPH y puesta en marcha",
    en: "Continue to Level 3 · SCL, GRAPH and commissioning",
    pt: "Continuar para o Nível 3 · SCL, GRAPH e comissionamento",
  };
  return (
    <CourseTiaPage course={course} copy={tiaLevelTwo[language]} language={language} continuation={(
      <p className="tia-course-continuation">
        <a href={tiaLevelThreePaths[language]}>{next[language]} <ArrowRight size={17} aria-hidden="true" /></a>
      </p>
    )} />
  );
}
