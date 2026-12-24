import { useEffect, useState } from "react";
import {
  ArrowRight,
  Brain,
  Building2,
  Cable,
  CheckCircle2,
  CircuitBoard,
  Clock,
  ClipboardCheck,
  Cpu,
  ExternalLink,
  Factory,
  FileSearch,
  Gauge,
  GraduationCap,
  Globe,
  Landmark,
  Mail,
  MapPin,
  MonitorCog,
  Network,
  Phone,
  RefreshCcw,
  ScanSearch,
  Settings,
  ShieldCheck,
  Smartphone,
  TriangleAlert,
  WifiOff,
  Wrench,
  Zap,
} from "lucide-react";
import { offer, s7ProofClients, s7Testimonials } from "../content.js";
import heroRecursos from "../assets/hero-recursos.jpg";
import { M2Picture } from "../app/shared-eager.jsx";

const icons = {
  ArrowRight,
  Brain,
  Building2,
  Cable,
  CheckCircle2,
  CircuitBoard,
  Clock,
  ClipboardCheck,
  Cpu,
  ExternalLink,
  Factory,
  FileSearch,
  Gauge,
  GraduationCap,
  Globe,
  Landmark,
  Mail,
  MapPin,
  MonitorCog,
  Network,
  Phone,
  RefreshCcw,
  ScanSearch,
  Settings,
  ShieldCheck,
  Smartphone,
  TriangleAlert,
  WifiOff,
  Wrench,
  Zap,
};

const appProductUrl = offer.app.productUrl;

const appLicensePlans = offer.app.proPlans;

function Icon({ name, size = 22, className = "" }) {
  const Component = icons[name] || Wrench;
  return <Component size={size} className={className} aria-hidden="true" />;
}

function HeroAction({ action, variant }) {
  if (!action) return null;
  const extra = action.external ? { target: "_blank", rel: "noreferrer" } : {};
  return (
    <a className={`mock-btn ${variant}`} href={action.href} onClick={action.onClick} {...extra}>
      {action.label} <ArrowRight size={18} />
    </a>
  );
}

function HeroTitle({ title }) {
  if (typeof title !== "string" || !title.includes("S7-300/400")) return title;
  const [before, ...after] = title.split("S7-300/400");
  return <>{before}<span className="nowrap-technical-token">S7-300/400</span>{after.join("S7-300/400")}</>;
}

function Hero({ image, eyebrow, title, subtitle, primary, secondary, note, aside }) {
  const content = (
    <>
      {eyebrow ? <p className="boj-hero-eyebrow">{eyebrow}</p> : null}
      <h1 className="boj-hero-title"><HeroTitle title={title} /></h1>
      {subtitle ? <p className="boj-hero-subtitle">{subtitle}</p> : null}
      {primary || secondary ? (
        <div className="boj-hero-actions">
          <HeroAction action={primary} variant="mock-btn-primary" />
          <HeroAction action={secondary} variant="mock-btn-outline" />
        </div>
      ) : null}
      {note ? (
        <p className="boj-hero-note">
          <ShieldCheck size={16} aria-hidden="true" />
          <span>{note}</span>
        </p>
      ) : null}
    </>
  );

  return (
    <section className="boj-hero">
      {image ? (
        <M2Picture
          className="boj-hero-bg"
          {...(typeof image === "string" ? { src: image } : image)}
          alt=""
          aria-hidden="true"
          loading="eager"
          fetchPriority="high"
        />
      ) : null}
      <div className="boj-hero-shade" aria-hidden="true" />
      <div className={`mock-home-container boj-hero-inner${aside ? " boj-hero-inner--with-aside" : ""}`}>
        {aside ? (
          <>
            <div className="boj-hero-copy">{content}</div>
            <div className="boj-hero-aside">{aside}</div>
          </>
        ) : content}
      </div>
    </section>
  );
}

const s7ProofCopy = {
  es: { label: "Un método nacido en planta, no en un aula. Trabajos reales para:", link: "Ver obras reales", href: "/obras" },
  en: { label: "A method built in industrial plants, not only in a classroom. Real work for:", link: "View completed projects", href: "/en/projects" },
  pt: { label: "Um método desenvolvido em planta, não apenas em sala de aula. Trabalhos reais para:", link: "Ver projetos realizados", href: "/pt/projetos" },
};

function S7ProofStrip({ language = "es" }) {
  const copy = s7ProofCopy[language] || s7ProofCopy.es;
  return (
    <section className="s7-proof">
      <div className="s7-sales-container s7-proof-inner">
        <p className="s7-proof-label">
          <Factory size={17} aria-hidden="true" />
          {copy.label}
        </p>
        <ul className="s7-proof-list">
          {s7ProofClients.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
        <a className="s7-proof-link" href={copy.href}>
          {copy.link} <ArrowRight size={15} />
        </a>
      </div>
    </section>
  );
}

const s7TestimonialsCopy = {
  es: { title: "Experiencias reales en planta.", previous: "Anterior", next: "Siguiente", pause: "Pausar", resume: "Reanudar" },
  en: { title: "Real experience in the field.", source: "Original testimonial in Spanish", previous: "Previous", next: "Next", pause: "Pause", resume: "Resume" },
  pt: { title: "Experiências reais em campo.", source: "Depoimento original em espanhol", previous: "Anterior", next: "Próximo", pause: "Pausar", resume: "Retomar" },
};

function S7Testimonials({ background = "light", language = "es", limit }) {
  const copy = s7TestimonialsCopy[language] || s7TestimonialsCopy.es;
  const items = limit ? s7Testimonials.slice(0, limit) : s7Testimonials;
  const [activeIndex, setActiveIndex] = useState(0);
  const item = items[activeIndex];
  const [manuallyPaused, setManuallyPaused] = useState(false);
  useEffect(() => {
    if (manuallyPaused || items.length < 2) return undefined;
    const timer = window.setInterval(() => {
      if (!document.hidden && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setActiveIndex((index) => (index + 1) % items.length);
      }
    }, 12000);
    return () => window.clearInterval(timer);
  }, [manuallyPaused, items.length]);

  function showTestimonial(direction) {
    setActiveIndex((index) => (index + direction + items.length) % items.length);
    setManuallyPaused(true);
  }

  const initials = (name) =>
    name
      .split(" ")
      .filter((part) => part && !part.endsWith("."))
      .slice(-2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();

  return (
    <section
      className={`s7-sales-section s7-testimonials s7-testimonials-${background}`}
      data-surface={background}
      onFocusCapture={() => setManuallyPaused(true)}
    >
      <div className="s7-sales-container">
        <div className="s7-sales-centered-heading">
          <h2>{copy.title}</h2>
        </div>
        <div className="s7-testimonials-stage" aria-live={manuallyPaused ? "polite" : "off"}>
          <figure className="s7-testimonial-card is-active">
            <span className="s7-testimonial-mark" aria-hidden="true">“</span>
            <blockquote>{item.quote}</blockquote>
            {copy.source ? <small className="s7-testimonial-language-note">{copy.source}</small> : null}
            <figcaption>
              <span className="s7-testimonial-avatar" aria-hidden="true">{initials(item.name)}</span>
              <span className="s7-testimonial-id">
                <strong>{item.name}</strong>
                <em>{item.role}</em>
              </span>
            </figcaption>
          </figure>
        </div>
        {items.length > 1 ? (
          <div className="s7-testimonial-controls">
            <button className="s7-testimonial-nav" type="button" onClick={() => showTestimonial(-1)} aria-label={copy.previous}>
              <span aria-hidden="true">‹</span>
            </button>
            <span className="s7-testimonial-count">{activeIndex + 1} / {items.length}</span>
            <button className="s7-testimonial-nav" type="button" onClick={() => showTestimonial(1)} aria-label={copy.next}>
              <span aria-hidden="true">›</span>
            </button>
            <button className="s7-testimonial-toggle" type="button" onClick={() => setManuallyPaused((value) => !value)} aria-label={manuallyPaused ? copy.resume : copy.pause}>
              <span aria-hidden="true">{manuallyPaused ? "▶" : "Ⅱ"}</span>
              {manuallyPaused ? copy.resume : copy.pause}
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function PageShell({ eyebrow, title, subtitle, heroImage, heroPrimary, heroSecondary, heroAside, afterHero, children }) {
  return (
    <>
      <Hero
        image={heroImage || heroRecursos}
        eyebrow={eyebrow}
        title={title}
        subtitle={subtitle}
        primary={heroPrimary}
        secondary={heroSecondary}
        aside={heroAside}
      />
      {afterHero}
      <section className="section boj-shell-body">
        <div className="section-container">{children}</div>
      </section>
    </>
  );
}

export { Hero, HeroAction, HeroTitle, Icon, PageShell, S7ProofStrip, S7Testimonials, appLicensePlans, appProductUrl, icons, s7ProofCopy, s7TestimonialsCopy };
