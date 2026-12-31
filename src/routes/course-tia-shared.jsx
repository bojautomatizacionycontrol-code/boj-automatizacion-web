import FreeModule from "../components/FreeModule.jsx";
import { lazy, Suspense, useEffect, useState } from "react";
import CourseWorkshop from "../components/CourseWorkshop.jsx";
import DeferredManualFlipbook from "../components/DeferredManualFlipbook.jsx";
import "../ProjectPhotoGallery.css";
import { diagnosisLevel } from "../../shared/tia-prices.js";
import { keepCampaignOnSite } from "../marketing-attribution.js";
import { coursePriceAction, tiaPreviewAnchors as anchors } from "./course-tia-links.js";
import { returnUnavailable, useCourseCheckout } from "./use-course-checkout.js";
import { PageShell } from "./shared.jsx";
import { tiaPortalResourcePath, tiaV18DownloadAnchor, tiaV18OfficialUrl } from "./tia-portal-links.js";
import { tiaHeroBackdrop } from "./tia-portal-visuals.js";

const ProjectPhotoDialog = lazy(() => import("../ProjectPhotoDialog.jsx"));

const sampleTitles = {
  es: "Dos prácticas adicionales gratis",
  en: "Two more free exercises",
  pt: "Duas atividades extras gratuitas",
};

const paymentOptions = {
  es: "Compra este nivel con un solo pago en Hotmart. Los medios de pago dependen de tu país.",
  en: "Buy this level with a one-time payment on Hotmart. Payment methods vary by country.",
  pt: "Compre este nível com um único pagamento na Hotmart. As formas de pagamento variam conforme o país.",
};

const contactPaths = { es: "/contacto", en: "/en/contact", pt: "/pt/contato" };

function CoursePurchaseControls({ checkoutUrl, copy }) {
  return (
    <div className="tia-purchase-controls">
      {checkoutUrl ? (
        <a className="mock-btn mock-btn-primary tia-purchase-action" href={checkoutUrl}>
          {copy.buyAction} <span aria-hidden="true">→</span>
        </a>
      ) : (
        <>
          <button className="mock-btn mock-btn-primary tia-purchase-action" type="button" disabled>
            {copy.buyAction} <span aria-hidden="true">→</span>
          </button>
          <p className="tia-purchase-pending">{copy.buyPending}</p>
        </>
      )}
    </div>
  );
}

function CoursePurchaseStrip({ copy, price, checkoutUrl, language, level, checkout, unavailable }) {
  if (checkout) {
    return (
      <checkout.Component mode={checkout.mode} product={checkout.product} payment={checkout.payment} copy={copy} price={price} language={language} level={level}>
        <CoursePurchaseControls checkoutUrl={checkoutUrl} copy={copy} />
      </checkout.Component>
    );
  }

  return (
    <section id={anchors.purchase} className="tia-purchase" aria-label={copy.buyAction}>
      <div id="tia-compra" className="section-container">
        <div className="tia-purchase-inner">
          <div className="tia-purchase-price">
            <h2>{price}</h2>
            <p>{copy.payment}</p>
          </div>
          <div className="tia-purchase-description">
            {unavailable && <p role="alert">{returnUnavailable[language]}</p>}
            <p>{copy.companionPdf}</p>
            {checkoutUrl && <p>{copy.paymentOptions || paymentOptions[language]}</p>}
            <a className="tia-purchase-guide" href={`#${anchors.pdf}`}>
              {copy.pdfLink} <span aria-hidden="true">↑</span>
            </a>
          </div>
          <CoursePurchaseControls checkoutUrl={checkoutUrl} copy={copy} />
        </div>
      </div>
    </section>
  );
}

function CourseFacts({ facts }) {
  return (
    <dl className="tia-facts">
      {facts.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>
  );
}

function useTiaCampaignSearch(level, language) {
  const [campaignSearch, setCampaignSearch] = useState("");
  useEffect(() => {
    if (level !== 1) return;
    const syncCampaign = () => setCampaignSearch(window.location.search);
    syncCampaign();
    window.addEventListener("popstate", syncCampaign);
    return () => window.removeEventListener("popstate", syncCampaign);
  }, [level, language]);
  return campaignSearch;
}

function CourseSamples({ copy, language, samples, campaignSearch }) {
  return (
    <>
      <div className="tia-section-heading">
        <h2 id="tia-preview-title">{sampleTitles[language]}</h2>
      </div>
      <div className="tia-sample-grid">
        {samples.map(({ path, image }, index) => {
          const lesson = copy.samples[index];
          return (
            <article className="tia-sample-card" key={path}>
              <div className="tia-sample-image">
                <img src={image.src} alt={lesson.alt} width={image.width} height={image.height} loading="lazy" decoding="async" />
              </div>
              <div className="tia-sample-body">
                <p className="tia-kicker">{lesson.module}</p>
                <h3>{lesson.title}</h3>
                <p className="tia-sample-summary">{lesson.summary}</p>
                <a
                  className="mock-btn mock-btn-primary"
                  href={keepCampaignOnSite(path, campaignSearch)}
                  target="_blank"
                  rel="noopener"
                  aria-label={`${copy.openLesson} · ${lesson.title} (${copy.openNewTab})`}
                >
                  {copy.openLesson} <span aria-hidden="true">→</span>
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}

function navigateImagesByKey(event, move) {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  move(event.key === "ArrowLeft" ? -1 : 1);
}

function ZoomIcon() {
  return (
    <i aria-hidden="true" />
  );
}

function CourseCaptures({ copy, language, images }) {
  const [activeIndex, setActiveIndex] = useState(null);
  const captures = copy.captures;

  function moveCapture(offset) {
    setActiveIndex((index) => index === null
      ? null
      : (index + offset + captures.length) % captures.length);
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
              <img src={images[index].src} alt={capture.alt} width={images[index].width} height={images[index].height} loading="lazy" decoding="async" />
              <span className="tia-capture-zoom"><ZoomIcon /> {copy.openImage}</span>
            </button>
            <figcaption>
              <h3>{capture.title}</h3>
              <p>{capture.text}</p>
            </figcaption>
          </figure>
        ))}
      </div>
      {activeIndex !== null ? (
        <Suspense fallback={null}>
          <ProjectPhotoDialog
            title={copy.galleryTitle}
            photo={{ src: images[activeIndex].src, alt: captures[activeIndex].alt, caption: captures[activeIndex].title }}
            index={activeIndex}
            total={captures.length}
            language={language}
            onClose={() => setActiveIndex(null)}
            onMove={moveCapture}
            onDialogKeyDown={(event) => navigateImagesByKey(event, moveCapture)}
          />
        </Suspense>
      ) : null}
    </section>
  );
}

function CourseProgram({ copy }) {
  return (
    <section id={anchors.program} className="tia-section" aria-labelledby="tia-program-title">
      <div className="tia-section-heading">
        <h2 id="tia-program-title">{copy.programTitle}</h2>
        <p>{copy.programIntro}</p>
      </div>
      <ol className={copy.blocks.length === 8 ? "tia-blocks tia-blocks--eight" : "tia-blocks"}>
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

function CoursePdf({ copy, images, language }) {
  return (
    <section id={anchors.pdf} className="tia-section tia-pdf tia-pdf--with-preview" aria-labelledby="tia-pdf-title">
      <div className="tia-section-heading">
        <h2 id="tia-pdf-title">{copy.pdfTitle}</h2>
        <p>{copy.pdfIntro}</p>
      </div>
      <div className="tia-guide-preview">
        <DeferredManualFlipbook
          images={images}
          pages={copy.pdfSamplePages.map((label) => ({ label }))}
          variant="card"
          language={language}
          altPrefix={copy.pdfTitle}
          placeholderContent={<img src={images[0]} width="849" height="1200" alt="" loading="lazy" decoding="async" />}
        />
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

const practiceLinks = {
  es: { resources: "Recursos de TIA Portal", download: "Descargar TIA Portal V18 en Siemens" },
  en: { resources: "TIA Portal resources (Spanish)", download: "Download TIA Portal V18 from Siemens" },
  pt: { resources: "Recursos do TIA Portal (espanhol)", download: "Baixar TIA Portal V18 na Siemens" },
};

function CourseScope({ scope, language, resources }) {
  const links = practiceLinks[language];
  return (
    <div className="tia-scope">
      {scope.map(([title, text], index) => (
        <section key={title}>
          <h2>{title}</h2>
          <p>{text}</p>
          {resources?.[index] ? (
            <div className="tia-scope-actions">
              <a className="mock-btn" href={resources[index].path} hrefLang={resources[index].lang || language}>
                {resources[index].label} <span aria-hidden="true">→</span>
              </a>
            </div>
          ) : !resources && index === 1 ? (
            <div className="tia-scope-actions">
              <a className="mock-btn" href={`${tiaPortalResourcePath}#${tiaV18DownloadAnchor}`} hrefLang="es">
                {links.resources} <span aria-hidden="true">→</span>
              </a>
              <a className="mock-btn" href={tiaV18OfficialUrl} target="_blank" rel="noreferrer">
                {links.download} <span aria-hidden="true">↗</span>
              </a>
            </div>
          ) : null}
        </section>
      ))}
    </div>
  );
}

function CourseFaq({ copy }) {
  // The progress controls are only available with JavaScript in the interactive workshop.
  const [help, setHelp] = useState([]);
  useEffect(() => {
    let active = true;
    copy.workshopHelp().then(items => { if (active) setHelp(items); }).catch(() => {});
    return () => { active = false; };
  }, [copy.workshopHelp]);
  const questions = [...help, ...copy.faq];
  return (
    <section id="tia-preguntas" className="tia-section" aria-labelledby="tia-faq-title">
      <div className="tia-section-heading">
        <h2 id="tia-faq-title">{copy.faqTitle}</h2>
      </div>
      <div className="tia-faq">
        {questions.map(([question, answer]) => (
          <details key={question}>
            <summary>
              <span>{question}</span>
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

const heroPreviewCopy = {
  es: { label: "Muestras del curso", previous: "Imagen anterior", next: "Imagen siguiente", pause: "Pausar imágenes", play: "Reanudar imágenes" },
  en: { label: "Course previews", previous: "Previous image", next: "Next image", pause: "Pause slideshow", play: "Resume slideshow" },
  pt: { label: "Amostras do curso", previous: "Imagem anterior", next: "Próxima imagem", pause: "Pausar imagens", play: "Retomar imagens" },
};

function CourseHeroPreview({ course, copy, language }) {
  const labels = heroPreviewCopy[language];
  const [interactive, setInteractive] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const slides = [
    ...course.captures.map((capture) => ({ ...capture, fit: "contain" })),
    ...course.heroImages,
  ].map((image, index) => ({ ...image, ...copy.heroSlides[index] }));
  const slideCount = slides.length;
  const slide = slides[activeIndex];
  // The first slide is visible before the slideshow becomes interactive.
  const visibleSlides = interactive ? slides : [slides[0]];

  useEffect(() => {
    setInteractive(true);
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    function respectMotionPreference() {
      if (preference.matches) setPaused(true);
    }
    respectMotionPreference();
    preference.addEventListener("change", respectMotionPreference);
    return () => preference.removeEventListener("change", respectMotionPreference);
  }, []);

  useEffect(() => {
    if (paused || hovered) return undefined;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActiveIndex((index) => (index + 1) % slideCount);
    }, 2000);
    return () => window.clearInterval(timer);
  }, [paused, hovered, slideCount]);

  function move(direction) {
    setPaused(true);
    setActiveIndex((index) => (index + direction + slideCount) % slideCount);
  }

  function expand(event) {
    event.currentTarget.focus({ preventScroll: true });
    setPaused(true);
    setActiveIndex(activeIndex);
    setExpanded(true);
  }

  return (
    <>
      <figure
        className="tia-hero-figure"
        aria-label={labels.label}
        onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
        onPointerLeave={() => setHovered(false)}
        onFocus={(event) => { if (event.target.matches(":focus-visible")) setPaused(true); }}
      >
        <div className="tia-hero-media">
          {visibleSlides.map(({ src, alt, width, height, fit }, index) => (
            <div key={src} className="tia-hero-slide" data-fit={fit} aria-hidden={index !== activeIndex}>
              <img src={src} alt={index === activeIndex ? alt : ""} width={width} height={height} loading={index === 0 ? "eager" : "lazy"} decoding="async" />
            </div>
          ))}
          {interactive && <button type="button" className="tia-hero-zoom" aria-haspopup="dialog" aria-label={`${copy.openImage} · ${slide.caption}`} onClick={expand}>
            <ZoomIcon />
          </button>}
        </div>
        <figcaption>
          <span className="tia-hero-caption" aria-live={paused ? "polite" : "off"}>
            <span className="tia-slide-number">{activeIndex + 1}/{slideCount}</span>
            {slide.caption}
          </span>
          <span className="tia-hero-controls">
            {interactive && <>
              <button type="button" aria-label={paused ? labels.play : labels.pause} onClick={() => setPaused((value) => !value)}>
                <span aria-hidden="true">{paused ? "▶" : "Ⅱ"}</span>
              </button>
              <button type="button" aria-label={labels.previous} onClick={() => move(-1)}>
                <span aria-hidden="true">‹</span>
              </button>
              <button type="button" aria-label={labels.next} onClick={() => move(1)}>
                <span aria-hidden="true">›</span>
              </button>
            </>}
          </span>
        </figcaption>
      </figure>
      {expanded ? (
        <Suspense fallback={null}>
          <ProjectPhotoDialog
            title={labels.label}
            fixedSize
            lightBackground={course.id !== "diagnosis"}
            photo={slide}
            index={activeIndex}
            total={slideCount}
            language={language}
            onClose={() => setExpanded(false)}
            onMove={move}
            onDialogKeyDown={(event) => navigateImagesByKey(event, move)}
          />
        </Suspense>
      ) : null}
    </>
  );
}

export function CourseTiaPage({ course, copy, language, continuation, Practice }) {
  const campaignSearch = useTiaCampaignSearch(course.level, language);
  const purchase = useCourseCheckout("tia", course.level === diagnosisLevel ? "diagnosis" : null);
  const { sampleIndex, media, duration, chapterStarts } = course.workshop;
  return (
    <div className="tia-course-page" data-course={course.id}>
      <PageShell
        eyebrow={copy.eyebrow}
        title={copy.title}
        subtitle={copy.heroProgram ? (
          <>{copy.subtitle} <a className="tia-hero-program" href={`#${anchors.program}`}>{copy.heroProgram}</a></>
        ) : copy.subtitle}
        heroImage={course.heroBackdrop || tiaHeroBackdrop}
        heroPrimary={{ href: `#${anchors.sample}`, label: copy.heroSample }}
        heroSecondary={{ href: `#${anchors.purchase}`, label: coursePriceAction[language] }}
        heroAside={<CourseHeroPreview course={course} copy={copy} language={language} />}
      >
        <div className="tia-course">
          <CourseFacts facts={copy.facts} />
          <section id={anchors.sample} className="tia-section" aria-labelledby="tia-preview-title">
            <FreeModule slug={course.samples[0].path.split("/")[2]} language={language} />
            {Practice ? (
              <Practice samples={course.samples} campaignSearch={campaignSearch} localCheckout={Boolean(purchase.checkout)} />
            ) : (
              <CourseSamples copy={copy} language={language} samples={course.samples} campaignSearch={campaignSearch} />
            )}
          </section>
          <CourseCaptures copy={copy} language={language} images={course.captures} />
          <CourseProgram copy={copy} />
          <CoursePdf copy={copy} images={course.guidePreview} language={language} />
          <CourseWorkshop prefix="tia" copy={copy.workshop} media={media} duration={duration} chapterStarts={chapterStarts}>
            <a
              className="mock-btn mock-btn-primary"
              href={keepCampaignOnSite(course.samples[sampleIndex].path, campaignSearch)}
              hrefLang="es"
              target="_blank"
              rel="noopener"
              aria-label={`${copy.workshop.action} (${copy.openNewTab})`}
            >
              {copy.workshop.action}
            </a>
          </CourseWorkshop>
          <CourseScope scope={copy.scope} language={language} resources={copy.resources} />
          <CoursePurchaseStrip copy={copy} price={course.price} checkoutUrl={course.checkoutUrl} language={language} level={course.level} {...purchase} />
          <CourseFaq copy={copy} />
          {continuation}
          <section className="tia-course-support" aria-labelledby="tia-support-title">
            <div>
              <h2 id="tia-support-title">{copy.supportTitle}</h2>
              <p>{copy.support}</p>
            </div>
            <a className="mock-btn mock-btn-outline" href={contactPaths[language]}>
              {copy.supportAction} <span aria-hidden="true">→</span>
            </a>
          </section>
        </div>
      </PageShell>
    </div>
  );
}
