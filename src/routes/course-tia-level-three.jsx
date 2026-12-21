import { tiaLevelThreePrice } from "../content.js";
import { getTiaCheckoutUrl } from "./course-tia-links.js";
import { tiaLevelThree } from "./course-tia-level-three-content.js";
import { tiaLevelThreeSamples } from "./course-tia-samples.js";
import { CourseTiaPage } from "./course-tia-shared.jsx";

const root = "/images/tia-nivel-3";
const editor = (number) => ({ src: `${root}/tia-${number}.jpg`, width: 1366, height: 739 });

const course = {
  level: 3,
  price: tiaLevelThreePrice,
  checkoutUrl: getTiaCheckoutUrl(import.meta.env.VITE_TIA_LEVEL_THREE_CHECKOUT_URL),
  heroBackdrop: editor(2),
  heroImages: [1, 2, 3, 4, 5].map((number) => ({
    src: `${root}/sim-${number}.webp`, width: 1600, height: 900,
  })),
  workshop: { media: "/videos/tia-portal/taller-nivel-3", duration: 25, chapterStarts: [0, 8, 16], sampleIndex: 1 },
  // PDF pages 1, 3, 6, 9, 10, 11, 18, 19, 24 and 33. Preserve existing image URLs.
  guidePreview: [1, 2, 3, 6, 4, 7, 5, 8, 9, 10].map((number) => `${root}/guia-${number}.webp`),
  captures: [1, 2, 3].map(editor),
  samples: tiaLevelThreeSamples.map(({ path }, index) => ({ path: path + ".html", image: editor(index + 4) })),
};

export default function CourseTiaLevelThree({ route }) {
  const language = route.startsWith("/en/") ? "en" : route.startsWith("/pt/") ? "pt" : "es";
  return <CourseTiaPage course={course} copy={tiaLevelThree[language]} language={language} />;
}
