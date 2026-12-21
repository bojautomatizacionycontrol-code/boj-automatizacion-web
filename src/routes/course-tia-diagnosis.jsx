import { tiaDiagnosisOffer, tiaDiagnosisPrice } from "../content.js";
import { diagnosisLevel } from "../../shared/tia-prices.js";
import { tiaDiagnosis } from "./course-tia-diagnosis-content.js";
import { getTiaCheckoutUrl } from "./course-tia-links.js";
import { tiaDiagnosisSamples } from "./course-tia-samples.js";
import { CourseTiaPage } from "./course-tia-shared.jsx";

const root = "/images/diagnostico-tia-portal";
const image = (name, width, height) => ({ src: `${root}/${name}.webp`, width, height });
const captures = [1, 2, 3].map((n) => image(`tia-${n}`, 1920, 992));
const course = {
  id: "diagnosis",
  level: diagnosisLevel,
  price: tiaDiagnosisPrice,
  checkoutUrl: getTiaCheckoutUrl(tiaDiagnosisOffer.checkoutUrl),
  heroBackdrop: captures[0],
  heroImages: [1, 2, 3, 4, 5].map((n) => image(`sim-${n}`, 1600, 900)),
  workshop: { media: "/videos/diagnostico-tia-portal/led-cpu", duration: 24, sampleIndex: 0 },
  // PDF pages 1, 7, 11, 22, 26, 29, 31, 33, 38 and 44. Keep existing image URLs.
  guidePreview: [1, 2, 3, 4, 6, 5, 7, 8, 9, 10].map((n) => `${root}/guia-${n}.webp`),
  captures,
  samples: tiaDiagnosisSamples.map(({ path }) => ({
    path,
    image: image(path.split("/").pop(), 960, 540),
  })),
};

export default function CourseTiaDiagnosis({ route }) {
  const language = route.startsWith("/en/") ? "en" : route.startsWith("/pt/") ? "pt" : "es";
  return <CourseTiaPage course={course} copy={tiaDiagnosis[language]} language={language} />;
}
