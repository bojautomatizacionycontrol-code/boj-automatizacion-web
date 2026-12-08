import { ArrowRight, MonitorPlay } from "lucide-react";
import { tiaLevelTwoPrice, tiaLevelTwoSamplePath } from "../content.js";
import heroCursoTia from "../assets/hero-curso-tia.jpg";
import simulation from "../assets/tia-portal-nivel-2-hero.webp";
import guide from "../assets/tia-portal-nivel-2-guia.webp";
import { getTiaCheckoutUrl, tiaPreviewAnchors as anchors } from "./course-tia-content.js";
import { tiaLevelTwo } from "./course-tia-level-two-content.js";
import { CourseCaptures, CourseFacts, CourseFaq, CoursePdf, CourseProgram, CoursePurchaseStrip, CourseSample, CourseScope } from "./course-tia-shared.jsx";
import { PageShell } from "./shared.jsx";

const checkoutUrl = getTiaCheckoutUrl(import.meta.env.VITE_TIA_LEVEL_TWO_CHECKOUT_URL);
const captures = ["escalado-analogico", "bloque-fb-motor", "estacion-de-llenado"].map((name) => ({
  src: `/imagenes/cursos/tia-portal-nivel-2/${name}.webp`, width: 1366, height: 704,
}));
const guideCover = { src: guide, width: 849, height: 1200 };
const contactPaths = { es: "/contacto", en: "/en/contact", pt: "/pt/contato" };

function CourseTiaLevelTwo({ route }) {
  const language = route.startsWith("/en/") ? "en" : route.startsWith("/pt/") ? "pt" : "es";
  const copy = tiaLevelTwo[language];

  return (
    <div className="tia-level-two-page">
      <PageShell
        eyebrow={copy.eyebrow}
        title={copy.title}
        subtitle={copy.subtitle}
        heroImage={heroCursoTia}
        heroPrimary={{ href: `#${anchors.sample}`, label: copy.heroSample }}
        heroSecondary={{ href: `#${anchors.purchase}`, label: copy.heroPurchase }}
        heroAside={(
          <figure className="tia-level-two-hero-figure">
            <img src={simulation} alt={copy.heroImageAlt} width="1440" height="662" decoding="async" />
            <figcaption><MonitorPlay size={16} aria-hidden="true" />{copy.heroCaption}</figcaption>
          </figure>
        )}
        afterHero={<CoursePurchaseStrip copy={copy} price={tiaLevelTwoPrice} checkoutUrl={checkoutUrl} />}
      >
        <div className="tia-course tia-level-two-course">
          <CourseFacts facts={copy.facts} />
          <CourseSample copy={copy} path={tiaLevelTwoSamplePath} image={captures[0]} />
          <CourseCaptures copy={copy} language={language} images={captures} />
          <CourseProgram copy={copy} />
          <CoursePdf copy={copy} cover={guideCover} />
          <CourseScope scope={copy.scope} />
          <CourseFaq copy={copy} />
          <section className="tia-level-two-support" aria-labelledby="tia-support-title">
            <div>
              <h2 id="tia-support-title">{copy.supportTitle}</h2>
              <p>{copy.support}</p>
            </div>
            <a className="mock-btn mock-btn-outline" href={contactPaths[language]}>
              {copy.supportAction} <ArrowRight size={17} aria-hidden="true" />
            </a>
          </section>
        </div>
      </PageShell>
    </div>
  );
}

export default CourseTiaLevelTwo;
