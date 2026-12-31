import { useEffect, useState } from "react";
import FreeModule from "../components/FreeModule.jsx";
import { keepCampaignOnSite } from "../marketing-attribution.js";
import {
  ArrowRight, BookOpenText, CheckCircle2, CirclePlay, Download, DraftingCompass,
  FileText, FolderOpen, Languages, Layers3, Mail, Monitor, PencilRuler, Printer, ShoppingCart,
} from "lucide-react";

import { contact } from "../content.js";
import { autocadLevel, autocadUsd } from "../../shared/tia-prices.js";
import { returnUnavailable, useCourseCheckout } from "./use-course-checkout.js";
import { coursePriceAction } from "./course-tia-links.js";
import CourseWorkshop from "../components/CourseWorkshop.jsx";
import DeferredManualFlipbook from "../components/DeferredManualFlipbook.jsx";
import hero from "../assets/autocad-hero.webp";
import { manualSelection, manualPreviewImages } from "./autocad-preview.js";
import { autocadCopy } from "./autocad-copy.js";

const samples = [
  ["01", "/muestras/autocad/modulo-1#interfaz", Monitor],
  ["05", "/muestras/autocad/taller#coordenadas", DraftingCompass],
  ["16", "/muestras/autocad/taller#brida", PencilRuler],
];
const moduleIcons = [Monitor, DraftingCompass, PencilRuler, Layers3, FileText, Printer];
const factIcons = [BookOpenText, Layers3, PencilRuler, Languages];
const materialIcons = [Monitor, BookOpenText, FolderOpen, Download];

// Hotmart BOJ 9400066. Mercado Pago uses BOJ's shared course service.
const checkoutUrl = "https://pay.hotmart.com/E109158070C";
// Enable only after the public checkout shows the approved BOJ product.
export const autocadHotmartActive = true;
const price = "USD " + autocadUsd;

export default function AutoCADCoursePage({ route }) {
  const { checkout, unavailable } = useCourseCheckout("tia", "autocad");
  return <AutoCADCourseContent route={route} checkout={checkout} unavailable={unavailable} />;
}

export function AutoCADCourseContent({ route = "/cursos/autocad", checkout, unavailable, international = autocadHotmartActive }) {
  const language = route.startsWith("/en/") ? "en" : route.startsWith("/pt/") ? "pt" : "es";
  const c = autocadCopy[language];
  const [campaignSearch, setCampaignSearch] = useState("");
  useEffect(() => {
    const update = () => setCampaignSearch(window.location.search);
    update();
    window.addEventListener("popstate", update);
    return () => window.removeEventListener("popstate", update);
  }, [route]);
  const delivery = international ? (checkout ? c.delivery : c.deliveryHotmart) : c.deliveryLocal;
  const hotmartLink = international ? (
    <a className="mock-btn mock-btn-primary solidworks-purchase-link" href={checkoutUrl} target="_blank" rel="noopener noreferrer">{c.buy}<ShoppingCart size={18} aria-hidden="true" /></a>
  ) : (
    <span className="ac-upcoming">{c.soon}</span>
  );
  const pages = manualSelection.map(sample => ({
    label: (language === "en" ? "p. " : "pág. ") + sample.page + " · " + sample[language],
  }));
  const contactUrl = "mailto:" + contact.email + "?subject=" + encodeURIComponent(c.title);
  const priceLink = <a className="mock-btn mock-btn-primary solidworks-purchase-link" href="#ac-compra">{coursePriceAction[language]}<ArrowRight size={18} aria-hidden="true" /></a>;
  return (
    <div className="solidworks-course-page autocad-course-page">
      <section className="solidworks-hero" aria-labelledby="ac-title">
        <div className="section-container solidworks-hero-grid">
          <div className="solidworks-hero-copy">
            <h1 id="ac-title">{c.title}</h1>
            <p className="solidworks-product-format">{c.format}</p>
            <p className="solidworks-hero-lead">{c.lead}</p>
            <ul className="solidworks-hero-facts">
              {c.facts.map(fact => <li key={fact}><CheckCircle2 size={16} aria-hidden="true" />{fact}</li>)}
            </ul>
            <div className="solidworks-hero-actions">
              <a className="mock-btn mock-btn-primary" href="#lecciones">{c.try}<ArrowRight size={18} aria-hidden="true" /></a>
              <a className="mock-btn mock-btn-outline" href="#material"><BookOpenText size={19} aria-hidden="true" />{c.sample}</a>
              <a className="ac-price-link" href="#ac-compra">{c.priceLink}<ArrowRight size={16} aria-hidden="true" /></a>
            </div>
          </div>
          <figure className="solidworks-cover">
            <div className="solidworks-cover-frame"><img src={hero} width="1500" height="1000" alt={c.heroAlt} loading="eager" decoding="async" /></div>
            <figcaption>{c.caption}</figcaption>
          </figure>
        </div>
      </section>

      <section className="ac-lessons" id="lecciones" aria-labelledby="ac-samples">
        <div className="section-container">
          <FreeModule slug="autocad" language={language} />
          <div className="solidworks-section-heading"><h2 id="ac-samples">{c.free}</h2><p>{c.freeIntro}</p></div>
          <div className="ac-lessons-grid">
            {samples.map(([number, path, Icon], i) => (
              <article key={path}>
                <span><Icon size={21} aria-hidden="true" />{c.lesson} {number}</span>
                <h3>{c.samples[i][0]}</h3>
                <p>{c.samples[i][1]}</p>
                <a className="mock-btn mock-btn-primary" hrefLang="es" href={keepCampaignOnSite(path, campaignSearch)}
                  aria-label={c.start + " · " + c.samples[i][0]}>{c.start}<ArrowRight size={17} aria-hidden="true" /></a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="solidworks-preview" id="material" aria-labelledby="ac-manual">
        <div className="section-container solidworks-preview-grid">
          <div className="solidworks-preview-copy">
            <h2 id="ac-manual">{c.manual}</h2>
            <p>{c.excerpt}</p>
            <dl className="solidworks-preview-facts">
              {c.details.map(([label, value], i) => {
                const Icon = factIcons[i];
                return <div key={label}><Icon size={20} aria-hidden="true" /><dt>{label}</dt><dd>{value}</dd></div>;
              })}
            </dl>
            <a className="solidworks-demo-link" href="#ac-taller"><CirclePlay size={20} aria-hidden="true" />{c.watch}</a>
          </div>
          <div className="solidworks-preview-viewer">
            <DeferredManualFlipbook images={manualPreviewImages} pages={pages} variant="full" altPrefix={c.manual} language={language} />
          </div>
        </div>
      </section>

      <div className="solidworks-workshop">
        <div className="section-container">
          <CourseWorkshop prefix="ac" copy={c.demo} media="/videos/autocad/brida" duration={25}>
            <a className="mock-btn mock-btn-primary" href="#programa">{c.programLink}<ArrowRight size={18} aria-hidden="true" /></a>
          </CourseWorkshop>
        </div>
      </div>

      <section className="solidworks-offer" id="incluye">
        <div className="section-container">
          <div className="solidworks-section-heading"><h2>{c.included}</h2><p>{delivery}</p></div>
          <div className="solidworks-offer-grid">
            <div className="solidworks-includes-list">
              {c.materials.map(([title, text], i) => {
                const Icon = materialIcons[i];
                return <article className="solidworks-include-card" key={title}><span><Icon size={22} aria-hidden="true" /></span><div><h3>{title}</h3><p>{text}</p></div></article>;
              })}
            </div>
            <aside className="solidworks-purchase-help">
              <h3>{c.faqTitle}</h3>
              <p className="solidworks-methods-note"><strong>{c.requirements}</strong><br />{c.software}</p>
              <p className="solidworks-methods-note"><strong>{c.certificateQuestion}</strong><br />{c.certificateAnswer}</p>
              {priceLink}
              <a className="solidworks-support-link" href={contactUrl}><Mail size={17} aria-hidden="true" /><span><strong>{c.help}</strong>{contact.email}</span></a>
            </aside>
          </div>
        </div>
      </section>

      <section className="solidworks-program" id="programa">
        <div className="section-container">
          <div className="solidworks-section-heading"><h2>{c.program}</h2><p>{c.programIntro}</p></div>
          <div className="solidworks-module-list">
            {c.modules.map(([title, summary, ...topics], i) => {
              const Icon = moduleIcons[i];
              return (
                <details className="solidworks-module" key={title} open={i === 0}>
                  <summary>
                    <span className="solidworks-module-number">0{i + 1}</span>
                    <span className="solidworks-module-icon"><Icon size={22} aria-hidden="true" /></span>
                    <span className="solidworks-module-heading"><strong>{title}</strong><small>{summary}</small></span>
                    <span className="solidworks-module-toggle">{c.topics}<span aria-hidden="true">+</span></span>
                  </summary>
                  <ul>{topics.map(t => <li key={t}><CheckCircle2 size={16} aria-hidden="true" />{t}</li>)}</ul>
                </details>
              );
            })}
          </div>
        </div>
      </section>

      {checkout ? (
        <checkout.Component product="tia" mode={checkout.mode} payment={checkout.payment}
          copy={{ title: c.title, companionPdf: c.purchase, pdfLink: c.sample }}
          international={international} price={price} language={language} level={autocadLevel}>
          {hotmartLink}
        </checkout.Component>
      ) : (
        <section className="solidworks-status" id="ac-compra" aria-labelledby="ac-price">
          <div className="section-container solidworks-status-inner">
            <span className="solidworks-status-mark" aria-hidden="true" />
            <div className="solidworks-status-copy">
              <h2 id="ac-price">{c.title}</h2><p>{c.purchase}</p>
              {unavailable && <p role="alert">{returnUnavailable[language]}</p>}
            </div>
            <div className="solidworks-status-price">
              <span>{c.payment}</span><strong>{price}</strong>
              {hotmartLink}
            </div>
          </div>
        </section>
      )}
      <section className="solidworks-close">
        <div className="section-container solidworks-close-inner">
          <h2>{c.close}</h2>
          <p>{c.closeText}</p>
          <div className="solidworks-hero-actions">
            <a className="mock-btn mock-btn-primary" href={contactUrl}>{c.ask}<Mail size={18} aria-hidden="true" /></a>
            <a className="mock-btn mock-btn-outline" href={c.allPath}>{c.all}<ArrowRight size={18} aria-hidden="true" /></a>
          </div>
          <small>{c.independent}</small>
        </div>
      </section>
    </div>
  );
}
