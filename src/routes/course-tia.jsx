import { useState } from "react";
import { ArrowRight, BookOpen, ChevronDown, ShoppingCart, ZoomIn } from "lucide-react";
import { tiaLevelOnePrice } from "../content.js";
import ProjectPhotoDialog from "../ProjectPhotoDialog.jsx";
import "../ProjectPhotoGallery.css";
import heroCursoTia from "../assets/hero-curso-tia.jpg";
import contactCapture from "../assets/course-tia-preview/contacto-na.jpg";
import timerCapture from "../assets/course-tia-preview/temporizador-ton.jpg";
import trafficCapture from "../assets/course-tia-preview/semaforo-peatonal.jpg";
import { PageShell } from "./shared.jsx";
import { getTiaLevelOneCheckoutUrl, tiaLevelOne, tiaPreviewAnchors as anchors, tiaSamplePath } from "./course-tia-content.js";

const checkoutUrl = getTiaLevelOneCheckoutUrl(import.meta.env.VITE_TIA_LEVEL_ONE_CHECKOUT_URL);

function CoursePurchaseStrip({ copy }) {
  return (
    <section id={anchors.purchase} className="tia-purchase" aria-label={copy.heroPurchase}>
      <div className="section-container tia-purchase-inner">
        <div>
          <h2>{tiaLevelOnePrice} <span>· {copy.payment}</span></h2>
          <p>{copy.companionPdf} <a className="tia-purchase-guide" href={`#${anchors.pdf}`}>{copy.pdfLink}</a></p>
        </div>
        <div className="tia-purchase-controls">
          {checkoutUrl ? (
            <a className="mock-btn mock-btn-primary tia-purchase-action" href={checkoutUrl}>
              {copy.buyAction} <ShoppingCart size={17} aria-hidden="true" />
            </a>
          ) : (
            <>
              <button className="mock-btn mock-btn-primary tia-purchase-action" type="button" disabled>
                {copy.buyAction} <ShoppingCart size={17} aria-hidden="true" />
              </button>
              <p className="tia-purchase-pending">{copy.buyPending}</p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function CourseSample({ copy }) {
  return (
    <section id={anchors.sample} className="tia-section tia-lesson-preview" aria-labelledby="tia-preview-title">
      <div className="tia-lesson-preview-copy">
        <span className="tia-kicker">{copy.previewKicker}</span>
        <h2 id="tia-preview-title">{copy.previewTitle}</h2>
        <p>{copy.previewIntro}</p>
        <a className="mock-btn mock-btn-primary" href={tiaSamplePath} target="_blank" rel="noopener">
          {copy.openLesson}
          <ArrowRight size={17} aria-hidden="true" />
          <span className="visually-hidden"> ({copy.openNewTab})</span>
        </a>
      </div>
      <img
        src="/muestras/tia-portal/img/tia-enclavamiento.jpg"
        alt={copy.sampleImageAlt}
        width="1366"
        height="704"
        loading="lazy"
        decoding="async"
      />
    </section>
  );
}

const captureImages = [contactCapture, timerCapture, trafficCapture];

function CourseCaptures({ copy, language }) {
  const [activeIndex, setActiveIndex] = useState(null);
  const captures = copy.captures;

  function moveCapture(offset) {
    setActiveIndex((index) => index === null
      ? null
      : (index + offset + captures.length) % captures.length);
  }

  function handleGalleryKeyDown(event) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    moveCapture(event.key === "ArrowLeft" ? -1 : 1);
  }

  return (
    <section className="tia-section" aria-labelledby="tia-captures-title">
      <div className="tia-section-heading">
        <h2 id="tia-captures-title">{copy.galleryTitle}</h2>
      </div>
      <div className="tia-captures">
        {captures.map((capture, index) => (
          <figure className="tia-capture" key={capture.title}>
            <button
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-haspopup="dialog"
              aria-label={`${copy.openImage} · ${capture.title}`}
            >
              <img src={captureImages[index]} alt={capture.alt} width="1366" height="704" loading="lazy" decoding="async" />
              <span className="tia-capture-zoom"><ZoomIn size={17} aria-hidden="true" /> {copy.openImage}</span>
            </button>
            <figcaption>
              <h3>{capture.title}</h3>
              <p>{capture.text}</p>
            </figcaption>
          </figure>
        ))}
      </div>
      {activeIndex !== null ? (
        <ProjectPhotoDialog
          title={copy.galleryTitle}
          photo={{ src: captureImages[activeIndex], alt: captures[activeIndex].alt, caption: captures[activeIndex].title }}
          index={activeIndex}
          total={captures.length}
          language={language}
          onClose={() => setActiveIndex(null)}
          onMove={moveCapture}
          onDialogKeyDown={handleGalleryKeyDown}
        />
      ) : null}
    </section>
  );
}

function CourseProgram({ copy }) {
  return (
    <section id={anchors.program} className="tia-section" aria-labelledby="tia-program-title">
      <div className="tia-section-heading">
        <span className="tia-kicker">{copy.programKicker}</span>
        <h2 id="tia-program-title">{copy.programTitle}</h2>
        <p>{copy.programIntro}</p>
      </div>
      <ol className="tia-blocks">
        {copy.blocks.map(([title, lessons], index) => (
          <li key={title} className="tia-block">
            <div className="tia-block-head">
              <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <h3>{title}</h3>
            </div>
            <ul>{lessons.map((lesson) => <li key={lesson}>{lesson}</li>)}</ul>
          </li>
        ))}
      </ol>
    </section>
  );
}

function CoursePdf({ copy }) {
  return (
    <section id={anchors.pdf} className="tia-section tia-pdf" aria-labelledby="tia-pdf-title">
      <div className="tia-section-heading">
        <h2 id="tia-pdf-title">{copy.pdfTitle}</h2>
        <p>{copy.pdfIntro}</p>
      </div>
      <ul className="tia-pdf-topics">
        {copy.pdfContents.map(([title, text]) => (
          <li key={title}>
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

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
      afterHero={<CoursePurchaseStrip copy={copy} />}
    >
      <div className="tia-level-one">
        <dl className="tia-facts">
          {copy.facts.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
        <CourseSample copy={copy} />
        <CourseCaptures copy={copy} language={language} />
        <CourseProgram copy={copy} />
        <CoursePdf copy={copy} />
        <div className="tia-scope">
          {copy.scope.map(([title, text]) => <section key={title}><h2>{title}</h2><p>{text}</p></section>)}
        </div>
        <section className="tia-next">
          <BookOpen size={24} aria-hidden="true" />
          <div>
            <span className="tia-kicker">{copy.nextKicker}</span>
            <h2>{copy.nextTitle}</h2>
            <p>{copy.nextText}</p>
          </div>
        </section>
        <section id="tia-preguntas" className="tia-section" aria-labelledby="tia-faq-title">
          <div className="tia-section-heading">
            <h2 id="tia-faq-title">{copy.faqTitle}</h2>
          </div>
          <div className="tia-faq">
            {copy.faq.map(([question, answer]) => (
              <details key={question}>
                <summary>
                  <span>{question}</span>
                  <ChevronDown size={18} aria-hidden="true" />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </PageShell>
  );
}

export default CourseTiaRoutes;
