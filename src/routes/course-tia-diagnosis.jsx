import { useState } from "react";
import { Play } from "lucide-react";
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
  heroImages: [
    ...captures.map((capture) => ({ ...capture, fit: "contain" })),
    ...[1, 2, 3, 4, 5].map((n) => image(`sim-${n}`, 1600, 900)),
  ],
  // PDF pages 1, 7, 11, 22, 26, 29, 31, 33, 38 and 44. Keep existing image URLs.
  guidePreview: [1, 2, 3, 4, 6, 5, 7, 8, 9, 10].map((n) => `${root}/guia-${n}.webp`),
  captures,
  samples: tiaDiagnosisSamples.map(({ path }) => ({
    path,
    image: image(path.split("/").pop(), 960, 540),
  })),
};

function DiagnosisWorkshop({ copy, openNewTab }) {
  const [player, setPlayer] = useState(null);
  const [started, setStarted] = useState(false);
  const showCover = player && !started;

  function playDemo() {
    player.focus({ preventScroll: true });
    // Fall back to the native controls if the browser declines the first play request.
    player.play().catch(() => setStarted(true));
  }

  return (
    <section id="tia-taller" className="tia-section tia-workshop" aria-labelledby="tia-workshop-title">
      <div className="tia-section-heading">
        <span className="tia-kicker">{copy.label}</span>
        <h2 id="tia-workshop-title">{copy.title}</h2>
        <p>{copy.intro}</p>
        <p>{copy.instructions}</p>
      </div>
      <figure>
        <div>
          <video
            ref={setPlayer}
            controls={!showCover}
            onPlay={() => setStarted(true)}
            playsInline
            preload="none"
            poster="/videos/diagnostico-tia-portal/led-cpu.webp"
            src="/videos/diagnostico-tia-portal/led-cpu.mp4"
            aria-labelledby="tia-demo-title"
            aria-description={copy.description}
            tabIndex={showCover ? -1 : undefined}
          />
          {showCover && (
            <button type="button" aria-label={copy.play} aria-describedby="tia-demo-title" onClick={playDemo}>
              <Play size={29} fill="currentColor" aria-hidden="true" />
            </button>
          )}
        </div>
        <figcaption id="tia-demo-title">
          {copy.video}
          <time dateTime="PT24S">0:24</time>
        </figcaption>
      </figure>
      <a
        className="mock-btn mock-btn-primary"
        href={course.samples[0].path}
        hrefLang="es"
        target="_blank"
        rel="noopener"
        aria-label={`${copy.action} (${openNewTab})`}
      >
        {copy.action}
      </a>
    </section>
  );
}

export default function CourseTiaDiagnosis({ route }) {
  const language = route.startsWith("/en/") ? "en" : route.startsWith("/pt/") ? "pt" : "es";
  const copy = tiaDiagnosis[language];
  return (
    <CourseTiaPage
      course={course}
      copy={copy}
      language={language}
      afterGuide={<DiagnosisWorkshop copy={copy.workshop} openNewTab={copy.openNewTab} />}
    />
  );
}
