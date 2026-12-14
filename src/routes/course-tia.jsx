import { ArrowRight } from "lucide-react";
import { tiaLevelOnePrice } from "../content.js";
import simulation from "../assets/tia-portal-nivel-1-hero.webp";
import timerSimulation from "../assets/tia-portal-nivel-1-ton.webp";
import latchSimulation from "../assets/tia-portal-nivel-1-enclavamiento.webp";
import counterSimulation from "../assets/tia-portal-nivel-1-ctu.webp";
import motorStarterSimulation from "../assets/tia-portal-nivel-1-estrella-triangulo.webp";
import guide from "../assets/tia-portal-nivel-1-guia.webp";
import guideIndex from "../assets/tia-guide-preview/level-1/page-03.jpg";
import guideUsage from "../assets/tia-guide-preview/level-1/page-04.jpg";
import guideAddresses from "../assets/tia-guide-preview/level-1/page-08.jpg";
import guideTimers from "../assets/tia-guide-preview/level-1/page-10.jpg";
import guideExercise from "../assets/tia-guide-preview/level-1/page-16.jpg";
import contactCapture from "../assets/course-tia-preview/contacto-na.jpg";
import timerCapture from "../assets/course-tia-preview/temporizador-ton.jpg";
import trafficCapture from "../assets/course-tia-preview/semaforo-peatonal.jpg";
import { getTiaCheckoutUrl, tiaLevelOne, tiaPreviewAnchors as anchors } from "./course-tia-content.js";
import { tiaLevelOneSamples } from "./course-tia-samples.js";
import { CourseTiaPage } from "./course-tia-shared.jsx";
import { tiaLevelTwoPaths } from "./route-families.js";

const captureImages = [contactCapture, timerCapture, trafficCapture].map((src) => ({ src, width: 1366, height: 704 }));
const course = {
  level: 1,
  price: tiaLevelOnePrice,
  checkoutUrl: getTiaCheckoutUrl(import.meta.env.VITE_TIA_LEVEL_ONE_CHECKOUT_URL),
  heroImages: [
    { src: timerSimulation, width: 1672, height: 931 },
    { src: simulation, width: 1440, height: 810 },
    { src: latchSimulation, width: 1621, height: 1139 },
    { src: counterSimulation, width: 1621, height: 1139 },
    { src: motorStarterSimulation, width: 1621, height: 1139 },
  ],
  guidePreview: [guide, guideIndex, guideUsage, guideAddresses, guideTimers, guideExercise],
  captures: captureImages,
  samples: [
    { path: tiaLevelOneSamples[0].path, image: { src: tiaLevelOneSamples[0].images[0], width: 1366, height: 704 } },
    { path: tiaLevelOneSamples[1].path, image: captureImages[1] },
  ],
};

const nextCourse = {
  es: "Ver el curso de Nivel 2",
  en: "Explore the Level 2 course",
  pt: "Conheça o curso de Nível 2",
};

export default function CourseTiaRoutes({ route }) {
  const language = route.startsWith("/en/") ? "en" : route.startsWith("/pt/") ? "pt" : "es";

  return (
    <CourseTiaPage
      course={course}
      copy={tiaLevelOne[language]}
      language={language}
      continuation={(
        <p id={anchors.levelTwo} className="tia-course-continuation">
          <a href={tiaLevelTwoPaths[language]}>{nextCourse[language]} <ArrowRight size={17} aria-hidden="true" /></a>
        </p>
      )}
    />
  );
}
