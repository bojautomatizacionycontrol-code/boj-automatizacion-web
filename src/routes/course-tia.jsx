import { ArrowRight } from "lucide-react";
import { tiaLevelOnePrice } from "../content.js";
import heroCursoTia from "../assets/hero-curso-tia.jpg";
import contactCapture from "../assets/course-tia-preview/contacto-na.jpg";
import timerCapture from "../assets/course-tia-preview/temporizador-ton.jpg";
import trafficCapture from "../assets/course-tia-preview/semaforo-peatonal.jpg";
import { PageShell } from "./shared.jsx";
import { getTiaCheckoutUrl, tiaLevelOne, tiaPreviewAnchors as anchors, tiaSamplePath } from "./course-tia-content.js";
import { CourseCaptures, CourseFacts, CourseFaq, CoursePdf, CourseProgram, CoursePurchaseStrip, CourseSample, CourseScope } from "./course-tia-shared.jsx";
import { tiaLevelTwoPaths } from "./route-families.js";

const checkoutUrl = getTiaCheckoutUrl(import.meta.env.VITE_TIA_LEVEL_ONE_CHECKOUT_URL);
const sampleImage = { src: "/muestras/tia-portal/img/tia-enclavamiento.jpg", width: 1366, height: 704 };
const captureImages = [contactCapture, timerCapture, trafficCapture].map((src) => ({ src, width: 1366, height: 704 }));
const nextCourse = {
  es: "Ver el curso de Nivel 2",
  en: "Explore the Level 2 course",
  pt: "Conheça o curso de Nível 2",
};

function CourseTiaRoutes({ route }) {
  const language = route.startsWith("/en/") ? "en" : route.startsWith("/pt/") ? "pt" : "es";
  const copy = tiaLevelOne[language];

  return (
    <PageShell
      eyebrow={copy.eyebrow}
      title={copy.title}
      subtitle={copy.subtitle}
      heroImage={heroCursoTia}
      heroPrimary={{ href: `#${anchors.sample}`, label: copy.heroSample }}
      heroSecondary={{ href: `#${anchors.purchase}`, label: copy.heroPurchase }}
      afterHero={<CoursePurchaseStrip copy={copy} price={tiaLevelOnePrice} checkoutUrl={checkoutUrl} />}
    >
      <div className="tia-course">
        <CourseFacts facts={copy.facts} />
        <CourseSample copy={copy} path={tiaSamplePath} image={sampleImage} />
        <CourseCaptures copy={copy} language={language} images={captureImages} />
        <CourseProgram copy={copy} />
        <CoursePdf copy={copy} />
        <CourseScope scope={copy.scope} />
        <CourseFaq copy={copy} />
        <p id={anchors.levelTwo} className="tia-course-continuation">
          <a href={tiaLevelTwoPaths[language]}>{nextCourse[language]} <ArrowRight size={17} aria-hidden="true" /></a>
        </p>
      </div>
    </PageShell>
  );
}

export default CourseTiaRoutes;
