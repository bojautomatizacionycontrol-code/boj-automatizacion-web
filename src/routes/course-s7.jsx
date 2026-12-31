import FreeModule from "../components/FreeModule.jsx";
import { lazy, Suspense, useState } from "react";
import { ArrowRight, CheckCircle2, ChevronDown, ScanSearch, ShieldCheck, TriangleAlert } from "lucide-react";
import { s7Level } from "../../shared/tia-prices.js";
import { focusHashTarget } from "../accessibility.js";
import { contact, offer, s7Course, s7ManualPages } from "../content.js";
import { englishS7Course, portugueseS7Course } from "../i18n.js";
import walterBojAvatar from "../assets/walter-boj-avatar-field.jpeg";
import heroCursoS7 from "../assets/hero-curso-s7.jpg";
import courseS7Photo from "../assets/course-s7-400-planta.webp";
import simulatorEs from "../assets/course-s7-simulator-es.webp";
import simulatorPt from "../assets/course-s7-simulator-pt.webp";
import { track, whatsappUrl } from "../app/shared-eager.jsx";
import ManualFlipbook from "../components/DeferredManualFlipbook.jsx";
import { Hero, Icon, S7ProofStrip } from "./shared.jsx";
import { coursePriceAction } from "./course-tia-links.js";
import { returnUnavailable, useCourseCheckout } from "./use-course-checkout.js";
import { courseS7Copy } from "./course-s7-copy.js";
import "../ProjectPhotoGallery.css";
import "./course-s7.css";

const ProjectPhotoDialog = lazy(() => import("../ProjectPhotoDialog.jsx"));

const manualPreviewModules = import.meta.glob("../assets/manual-preview/*.jpg", {
  eager: true,
  import: "default",
});
const portuguesePreviewModules = import.meta.glob("../assets/manual-preview-pt/*.jpg", {
  eager: true,
  import: "default",
});

function manualImages(modules) {
  return Object.keys(modules).sort().map((key) => modules[key]);
}

const manualPreviewImages = manualImages(manualPreviewModules);
const portuguesePreviewImages = manualImages(portuguesePreviewModules);
const learningIcons = ["Clock", "MonitorCog", "Cpu", "ClipboardCheck", "Network", "Gauge", "CircuitBoard", "RefreshCcw"];
const audienceIcons = ["Wrench", "Gauge", "Cpu", "MonitorCog", "Building2", "GraduationCap"];
const methodIcons = ["Clock", "Settings", "CircuitBoard", "Cpu", "ClipboardCheck"];
const problemIcons = ["Zap", "Cpu", "Gauge", "Network", "Settings", "FileSearch"];

function CourseHeroPhoto({ alt }) {
  return (
    <img
      className="course-hero-photo"
      src={courseS7Photo}
      alt={alt}
      width="1152"
      height="648"
      loading="eager"
      decoding="async"
    />
  );
}

function SimulatorPreview({ copy, language }) {
  const [open, setOpen] = useState(false);
  const src = language === "pt" ? simulatorPt : simulatorEs;
  return (
    <>
      <button
        className="s7-simulator-preview"
        type="button"
        aria-haspopup="dialog"
        aria-label={copy.simulatorPreview}
        onClick={() => setOpen(true)}
      >
        <img src={src} alt={copy.simulatorAlt} width="1500" height="1060" loading="lazy" decoding="async" />
        <span className="s7-flip-zoom" aria-hidden="true"><ScanSearch size={16} /> {copy.zoom}</span>
      </button>
      {open && (
        <Suspense fallback={null}>
          <ProjectPhotoDialog
            title={copy.simulatorTitle}
            photo={{ src, alt: copy.simulatorAlt }}
            index={0}
            total={1}
            language={language}
            onClose={() => setOpen(false)}
          />
        </Suspense>
      )}
    </>
  );
}

function CourseMaterial({ kind, number, title, preview, details, note, children }) {
  return (
    <article className={`s7-sales-include-card s7-sales-include-${kind}`}>
      <span className="s7-sales-include-number">{number}</span>
      <h3>{title}</h3>
      <div className="s7-sales-include-body">
        <div className="s7-sales-include-media">
          <p className="s7-sales-include-preview-label">
            <ScanSearch size={16} aria-hidden="true" /> {preview}
          </p>
          {children}
        </div>
        <div className="s7-sales-include-main">
          <div className="s7-sales-include-list">
            {details.map(([heading, text]) => (
              <div className="s7-sales-include-item" key={heading}>
                <CheckCircle2 size={20} aria-hidden="true" />
                <div>
                  <h4>{heading}</h4>
                  <p>{text}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="s7-sales-include-note">{note}</p>
        </div>
      </div>
    </article>
  );
}

function S7MethodStrip({ copy }) {
  return (
    <section className="s7-sales-section s7-method" data-surface="light">
      <div className="s7-sales-container">
        <div className="s7-sales-section-heading">
          <h2>{copy.methodTitle}</h2>
          <p className="s7-method-lead">{copy.methodLead}</p>
        </div>
        <div className="s7-method-grid">
          {copy.method.map(([title, text], index) => (
            <div className="s7-method-step-wrap" key={title}>
              <article className="s7-method-step">
                <span className="s7-method-icon">
                  <Icon name={methodIcons[index]} size={26} />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
              {index < copy.method.length - 1 && (
                <span className="s7-method-arrow" aria-hidden="true">
                  <ArrowRight size={22} />
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function purchaseCtaTarget() {
  const checkout = offer.course.checkout;
  const hasCheckoutUrl = typeof checkout.checkoutUrl === "string" && checkout.checkoutUrl.trim() !== "";
  const isCheckoutLive = checkout.status === "live" && hasCheckoutUrl;
  const isCheckoutFlowValidated = isCheckoutLive && checkout.flowValidated === true;
  return {
    isLive: isCheckoutLive,
    isPreview: checkout.status === "preview",
    isFlowValidated: isCheckoutFlowValidated,
    href: isCheckoutLive ? checkout.checkoutUrl : whatsappUrl(offer.course.purchaseMessage),
    trackPayload: (source) => ({
      item: "curso_s7_300_400",
      value: offer.course.priceValue,
      currency: offer.course.priceCurrency,
      source,
      ...(isCheckoutLive ? { payment: "hotmart" } : {}),
    }),
  };
}

function PurchaseCTA({ action, className }) {
  if (action.href === "#") {
    return <span className={`${className} is-disabled`} aria-disabled="true">{action.label}</span>;
  }
  return (
    <a className={className} href={action.href} target={action.external ? "_blank" : undefined} rel={action.external ? "noreferrer" : undefined} onClick={action.onClick}>
      {action.label}
    </a>
  );
}

function S7SalesLanding({ course, language }) {
  const { checkout, unavailable } = useCourseCheckout("tia", "s7");
  return <S7SalesContent course={course} language={language} checkout={checkout} unavailable={unavailable} />;
}

export function S7SalesContent({ course, language, checkout, unavailable }) {
  const copy = courseS7Copy[language];
  const purchaseTarget = purchaseCtaTarget();
  const dual = checkout && purchaseTarget.isLive;
  const buy = language === "es" ? offer.course.checkout.ctaLabel : copy.buy;
  const guaranteeNote = dual ? copy.dualNote : purchaseTarget.isFlowValidated ? copy.guarantee : copy.access;
  const process = dual ? [...copy.dualProcess, copy.process[2]] : copy.process;
  const manualPages = s7ManualPages.map((page) => ({
    label: language === "es" ? page.label : page[`${language}Label`],
  }));
  const faq = [...course.faq, copy.certificateFaq(dual), ...(dual ? [copy.directFaq] : [])];
  const courseFaqColumns = [
    faq.filter((_, index) => index % 2 === 0),
    faq.filter((_, index) => index % 2 === 1),
  ];

  function purchaseAction(position) {
    if (purchaseTarget.isPreview) {
      return { label: copy.preview, href: "#", onClick: (event) => event.preventDefault() };
    }
    if (dual && position !== "offer") {
      return { label: coursePriceAction[language], ...sectionLink(copy.purchaseId) };
    }
    const label = dual ? copy.buyHotmart : position === "final" ? `${buy} — ${offer.course.price}` : buy;
    return {
      label: purchaseTarget.isLive ? label : copy.contact,
      href: purchaseTarget.href,
      external: true,
      onClick: () => {
        if (language === "es") {
          const source = position === "final" ? "final_cta" : position;
          track("begin_checkout", purchaseTarget.trackPayload(source));
        } else {
          const source = `${language}_course_${position}`;
          track("course_checkout_click", { source, language });
        }
      },
    };
  }

  function sectionLink(id) {
    const href = `#${id}`;
    return {
      href,
      onClick: (event) => {
        event.preventDefault();
        focusHashTarget(href);
      },
    };
  }

  const heroPurchaseAction = purchaseAction("hero");
  const offerAction = (
    <PurchaseCTA action={purchaseAction("offer")} className={dual ? "mock-btn mock-btn-primary" : "s7-sales-btn s7-sales-btn-primary"} />
  );
  return (
    <div className={`s7-sales-page ${copy.pageClass}`.trim()} data-language={language}>
      <Hero
        image={heroCursoS7}
        eyebrow={copy.eyebrow}
        title={copy.title}
        subtitle={copy.subtitle}
        primary={heroPurchaseAction}
        secondary={language === "es" ? { label: "Probar el módulo 1 gratis", ...sectionLink("modulo-gratis") } : { label: copy.viewIncludes, ...sectionLink(copy.includesId) }}
        note={guaranteeNote}
        aside={<CourseHeroPhoto alt={copy.photoAlt} />}
      />

      <S7ProofStrip language={language} />
      <div className="boj-free-shell"><FreeModule slug="s7-300-400" language={language} /></div>

      <section className="s7-sales-section s7-sales-dark s7-sales-learning" data-surface="dark">
        <div className="s7-sales-container">
          <div className="s7-sales-centered-heading">
            <h2 className="s7-sales-kicker">{copy.learningTitle}</h2>
          </div>
          <div className="s7-sales-learning-grid">
            {copy.learning.map(([title, text], index) => (
              <article className="s7-sales-dark-card" key={title}>
                <Icon name={learningIcons[index]} size={34} />
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="s7-sales-section s7-sales-includes" id={copy.includesId} data-surface="light">
        <div className="s7-sales-container">
          <div className="s7-sales-section-heading">
            <h2>{copy.includesTitle}</h2>
          </div>
          <div className="s7-sales-include-grid">
            <CourseMaterial
              kind="simulator"
              number={1}
              title={copy.simulatorTitle}
              preview={copy.simulatorPreview}
              details={copy.simulatorDetails}
              note={copy.simulatorNote}
            >
              <SimulatorPreview copy={copy} language={language} />
            </CourseMaterial>
            <CourseMaterial
              kind="course"
              number={2}
              title={copy.manualTitle}
              preview={copy.manualPreview}
              details={copy.manualDetails}
              note={copy.manualNote}
            >
              <ManualFlipbook
                images={language === "pt" ? portuguesePreviewImages : manualPreviewImages}
                pages={manualPages}
                variant="card"
                language={language}
                altPrefix={copy.manualAlt}
              />
            </CourseMaterial>
          </div>

          {offer.course.demoVideoUrl ? (
            <div className="s7-sales-demo-video">
              <p className="s7-sales-include-preview-label">
                <ScanSearch size={16} aria-hidden="true" /> {copy.videoTitle}
              </p>
              <div className="s7-sales-demo-video-frame">
                <iframe src={offer.course.demoVideoUrl} title={copy.videoTitle} loading="lazy" allowFullScreen />
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <div className="s7-sales-confidence" data-surface="dark">
        <div className="s7-sales-container">
          <Icon name="WifiOff" size={26} />
          <p>{copy.confidence}</p>
        </div>
      </div>

      <section className="s7-sales-section s7-sales-program" id={copy.programId} data-surface="light">
        <div className="s7-sales-container">
          <div className="s7-sales-section-heading">
            <h2>{copy.programTitle}</h2>
          </div>
          <ol className="s7-sales-program-grid">
            {course.modules.map((module, index) => (
              <li className="s7-sales-program-item" key={module}>
                <span className="s7-sales-program-num">{String.fromCharCode(65 + index)}</span>
                <span>{module}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="s7-sales-section s7-sales-dark s7-sales-audience" data-surface="dark">
        <div className="s7-sales-container">
          <div className="s7-sales-section-heading s7-sales-section-heading-compact">
            <h2>{copy.audienceTitle}</h2>
          </div>
          <div className="s7-sales-audience-grid">
            {course.audience.map((item, index) => (
              <article className="s7-sales-audience-card" key={item}>
                <Icon name={audienceIcons[index]} size={42} />
                <h3>{item}</h3>
              </article>
            ))}
          </div>
          <p className="s7-sales-audience-note">{copy.audienceNote}</p>
        </div>
      </section>

      <section className="s7-sales-section s7-sales-instructor" data-surface="light">
        <div className="s7-sales-container s7-sales-instructor-grid">
          <img
            className="s7-sales-instructor-avatar"
            src={walterBojAvatar}
            alt="Walter Adrián Boj"
            width="1086"
            height="1448"
            loading="lazy"
            decoding="async"
          />
          <div className="s7-sales-instructor-copy">
            <h2>Walter Adrián Boj</h2>
            <p>{copy.instructorText}</p>
            <a className="s7-sales-btn s7-sales-btn-secondary" href={contact.linkedin} target="_blank" rel="noreferrer">
              {copy.profile}
            </a>
          </div>
        </div>
      </section>

      <section className="s7-sales-section s7-sales-offer" id={copy.purchaseId} data-surface="dark">
        <div className="s7-sales-container">
          <div className="s7-sales-offer-heading">
            <h2>{copy.offerTitle}</h2>
            {unavailable && <p role="alert">{returnUnavailable[language]}</p>}
          </div>
          <div className="s7-sales-offer-panel">
            {dual ? (
              <checkout.Component mode={checkout.mode} product={checkout.product} payment={checkout.payment}
                copy={copy} price={offer.course.price} language={language} level={s7Level}>
                {offerAction}
              </checkout.Component>
            ) : (
              <div className="s7-sales-offer-summary">
                <div className="s7-sales-offer-product">
                  <h2>{copy.offerProduct}</h2>
                  <span className="s7-sales-offer-tagline">{copy.tagline}</span>
                </div>
                <div className="s7-sales-offer-price">
                  <span className="s7-sales-offer-regular">{copy.oneTime}</span>
                  <strong>{offer.course.price}</strong>
                  <p>{copy.offerAccess}</p>
                </div>
              </div>
            )}

            <div className="s7-sales-offer-content">
              <div className="s7-sales-offer-content-heading">
                <h3>{copy.offerContent}</h3>
              </div>
              <ul className="s7-sales-offer-list">
                {course.includes.map((item) => (
                  <li key={item}>
                    <CheckCircle2 size={18} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
                <li>
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <span>{copy.certificate}</span>
                </li>
              </ul>
            </div>

            {purchaseTarget.isFlowValidated ? (
              <div className="s7-sales-offer-process">
                <div className="s7-sales-offer-process-heading">
                  <h3>{copy.processTitle}</h3>
                </div>
                <ol className="s7-sales-howto">
                  {process.map(([heading, text]) => (
                    <li key={heading}>
                      <strong>{heading}</strong>
                      <span>{text}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}

            {!dual && (
              <div className="s7-sales-offer-decision">
                <div className="s7-sales-offer-actions">
                  {offerAction}
                  <a className="s7-sales-btn s7-sales-btn-secondary" {...sectionLink(copy.programId)}>
                    {copy.viewProgram}
                  </a>
                </div>
                <div className="s7-sales-offer-decision-copy">
                  <p className="s7-sales-offer-guarantee">
                    <ShieldCheck size={18} aria-hidden="true" />
                    {guaranteeNote}
                  </p>
                  <p className="s7-sales-offer-note">{copy.offerNote}</p>
                </div>
              </div>
            )}

            <p className="s7-sales-offer-anchor">
              <TriangleAlert size={18} aria-hidden="true" />
              <span>{copy.safety}</span>
            </p>
          </div>
        </div>
      </section>

      <S7MethodStrip copy={copy} />

      <section className="s7-sales-section s7-sales-dark s7-sales-problem" data-surface="dark">
        <div className="s7-sales-container s7-sales-problem-grid">
          <div className="s7-sales-section-copy">
            <h2>{copy.problemTitle}</h2>
            <p>{copy.problemLead}</p>
          </div>
          <div className="s7-sales-problem-cards">
            {copy.problems.map(([title, text], index) => (
              <article className="s7-sales-light-card" key={title}>
                <Icon name={problemIcons[index]} size={46} />
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="s7-sales-section s7-sales-mistakes s7-sales-mistakes-light" data-surface="light">
        <div className="s7-sales-container s7-sales-problem-grid">
          <div className="s7-sales-section-copy">
            <h2>{copy.mistakesTitle}</h2>
          </div>
          <div className="s7-sales-problem-cards s7-sales-mistakes-cards">
            {copy.mistakes.map((item) => (
              <article className="s7-sales-light-card" key={item}>
                <TriangleAlert size={46} aria-hidden="true" />
                <h3>{item}</h3>
              </article>
            ))}
          </div>
        </div>
      </section>

      <div className="s7-sales-confidence" data-surface="dark">
        <div className="s7-sales-container">
          <Icon name="GraduationCap" size={26} />
          <p>{copy.finalLesson}</p>
        </div>
      </div>

      <section className="s7-sales-section s7-sales-faq" data-surface="light">
        <div className="s7-sales-container">
          <div className="s7-sales-section-heading">
            <h2>{copy.faqTitle}</h2>
          </div>
          <div className="s7-sales-faq-grid">
            {courseFaqColumns.map((column, columnIndex) => (
              <div className="s7-sales-faq-column" key={columnIndex}>
                {column.map((item) => (
                  <details className="s7-sales-faq-item" key={item.question}>
                    <summary>
                      <span>{item.question}</span>
                      <ChevronDown size={18} aria-hidden="true" />
                    </summary>
                    <p>{item.answer}</p>
                  </details>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="s7-sales-final-cta" data-surface="dark">
        <div className="s7-sales-container">
          <div className="s7-sales-final-cta-panel">
            <div className="s7-sales-final-intro">
              <p className="s7-sales-final-headline">{copy.finalText}</p>
              <span className="s7-sales-final-divider" aria-hidden="true" />
              <p className="s7-sales-final-guarantee">
                <ShieldCheck size={18} aria-hidden="true" />
                {guaranteeNote}
              </p>
            </div>
            <div className="s7-sales-final-col">
              <PurchaseCTA action={purchaseAction("final")} className="s7-sales-btn s7-sales-btn-primary s7-sales-final-primary" />
              <div className="s7-sales-final-secondary-row">
                <a className="s7-sales-btn s7-sales-btn-secondary" {...sectionLink(copy.includesId)}>
                  {copy.viewIncludes}
                </a>
                <a className="s7-sales-btn s7-sales-btn-secondary" {...sectionLink(copy.programId)}>
                  {copy.viewProgram}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function CourseS7Routes({ route }) {
  if (route === "/en/courses/s7-300-400") return <S7SalesLanding course={englishS7Course} language="en" />;
  if (route === "/pt/cursos/s7-300-400") return <S7SalesLanding course={portugueseS7Course} language="pt" />;
  return <S7SalesLanding course={s7Course} language="es" />;
}

export default CourseS7Routes;
