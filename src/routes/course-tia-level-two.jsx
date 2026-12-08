import { tiaLevelTwoPrice } from "../content.js";
import simulation from "../assets/tia-portal-nivel-2-hero.webp";
import guide from "../assets/tia-portal-nivel-2-guia.webp";
import { getTiaCheckoutUrl } from "./course-tia-content.js";
import { tiaLevelTwo } from "./course-tia-level-two-content.js";
import { tiaLevelTwoSamples } from "./course-tia-samples.js";
import { CourseTiaPage } from "./course-tia-shared.jsx";

const captureImages = ["escalado-analogico", "bloque-fb-motor", "estacion-de-llenado"].map((name) => ({
  src: `/imagenes/cursos/tia-portal-nivel-2/${name}.webp`, width: 1366, height: 704,
}));
const course = {
  price: tiaLevelTwoPrice,
  checkoutUrl: getTiaCheckoutUrl(import.meta.env.VITE_TIA_LEVEL_TWO_CHECKOUT_URL),
  hero: { src: simulation, width: 1440, height: 810 },
  guide: { src: guide, width: 849, height: 1200 },
  captures: captureImages,
  samples: tiaLevelTwoSamples.map(({ path }, index) => ({ path, image: captureImages[index] })),
};

export default function CourseTiaLevelTwo({ route }) {
  const language = route.startsWith("/en/") ? "en" : route.startsWith("/pt/") ? "pt" : "es";
  return <CourseTiaPage course={course} copy={tiaLevelTwo[language]} language={language} />;
}
