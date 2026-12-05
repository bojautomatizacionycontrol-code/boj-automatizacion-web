import { useState } from "react";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import { contact } from "../content.js";
import { sendContactRequest } from "../app/shared-eager.jsx";
import heroCursoTia from "../assets/hero-curso-tia.jpg";
import contactCapture from "../assets/course-tia-preview/contacto-na.jpg";
import timerCapture from "../assets/course-tia-preview/temporizador-ton.jpg";
import trafficCapture from "../assets/course-tia-preview/semaforo-peatonal.jpg";
import { PageShell } from "./shared.jsx";
import { tiaLevelOne, tiaPreviewAnchors as anchors } from "./course-tia-content.js";

const coursePreparationCopy = {
  es: {
    ariaLabel: "Estado del curso",
    eyebrow: "INSCRIPCIÓN AÚN NO ABIERTA",
    title: "Ya puedes ver el temario y probar una muestra.",
    text: "Deja tus datos para recibir el aviso de apertura del Nivel 1.",
  },
  en: {
    ariaLabel: "Course status",
    eyebrow: "ENROLLMENT NOT OPEN YET",
    title: "The syllabus and a free preview are ready to explore.",
    text: "Leave your details to hear when Level 1 opens.",
  },
  pt: {
    ariaLabel: "Status do curso",
    eyebrow: "INSCRIÇÕES AINDA NÃO ABERTAS",
    title: "Você já pode ver o conteúdo e testar uma amostra.",
    text: "Deixe seus dados para receber o aviso de abertura do Nível 1.",
  },
};


const courseWaitlistCopy = {
  es: {
    title: "Avísame cuando esté disponible",
    text: "Deja tu correo y te avisamos cuando abra la inscripción. Sin publicidad.",
    name: "Nombre",
    email: "Correo electrónico",
    level: "Nivel actual",
    levels: ["Sin experiencia en TIA Portal", "Uso básico de TIA Portal", "Vengo de STEP 7 Classic"],
    submit: "Quiero recibir el aviso",
    sending: "Enviando…",
    success: "Listo. Te avisaremos cuando la inscripción esté abierta.",
    invalid: "Ingresa tu nombre y un correo electrónico válido.",
    error: `No se pudo enviar. Puedes escribirnos a ${contact.email}.`,
    interest: "Lista de espera · TIA Portal · Nivel 1",
    subject: "Lista de espera: TIA Portal S7-1200 · Nivel 1",
    message: (level) => `Quiero recibir el aviso cuando el curso TIA Portal esté disponible. Nivel actual: ${level}. Idioma del sitio: español.`,
  },
  en: {
    title: "Tell me when it opens",
    text: "Leave your email and we will let you know when enrollment opens. No advertising.",
    name: "Name",
    email: "Email",
    level: "Current level",
    levels: ["No TIA Portal experience", "Basic TIA Portal use", "Coming from STEP 7 Classic"],
    submit: "Notify me",
    sending: "Sending…",
    success: "Done. We will let you know when enrollment opens.",
    invalid: "Enter your name and a valid email address.",
    error: `The request could not be sent. You can write to ${contact.email}.`,
    interest: "Waitlist · TIA Portal · Level 1",
    subject: "Waitlist: TIA Portal S7-1200 Level 1",
    message: (level) => `I want to be notified when the TIA Portal course becomes available. Current level: ${level}. Site language: English.`,
  },
  pt: {
    title: "Avise-me quando estiver disponível",
    text: "Deixe seu e-mail e avisaremos quando as inscrições abrirem. Sem publicidade.",
    name: "Nome",
    email: "E-mail",
    level: "Nível atual",
    levels: ["Sem experiência em TIA Portal", "Uso básico do TIA Portal", "Venho do STEP 7 Classic"],
    submit: "Quero receber o aviso",
    sending: "Enviando…",
    success: "Pronto. Avisaremos quando as inscrições abrirem.",
    invalid: "Informe seu nome e um e-mail válido.",
    error: `Não foi possível enviar. Você pode escrever para ${contact.email}.`,
    interest: "Lista de espera · TIA Portal · Nível 1",
    subject: "Lista de espera: TIA Portal S7-1200 · Nível 1",
    message: (level) => `Quero receber o aviso quando o curso TIA Portal estiver disponível. Nível atual: ${level}. Idioma do site: português.`,
  },
};

function CourseWaitlist({ language = "es" }) {
  const copy = courseWaitlistCopy[language] || courseWaitlistCopy.es;
  const [form, setForm] = useState({ name: "", email: "", level: copy.levels[0], website: "" });
  const [status, setStatus] = useState("idle");
  const [feedback, setFeedback] = useState("");
  const idPrefix = `tia-waitlist-${language}`;

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const name = form.name.trim();
    const email = form.email.trim();
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus("error");
      setFeedback(copy.invalid);
      return;
    }
    setStatus("sending");
    setFeedback("");
    try {
      await sendContactRequest({
        name,
        email,
        company: "",
        phone: "",
        interest: copy.interest,
        subject: copy.subject,
        message: copy.message(form.level),
        website: form.website,
      });
      setStatus("success");
      setFeedback(copy.success);
      setForm({ name: "", email: "", level: copy.levels[0], website: "" });
    } catch (_) {
      setStatus("error");
      setFeedback(copy.error);
    }
  }

  return (
    <form className="course-waitlist" onSubmit={handleSubmit} noValidate aria-labelledby={`${idPrefix}-title`}>
      <div className="course-waitlist-intro">
        <strong id={`${idPrefix}-title`}>{copy.title}</strong>
        <p>{copy.text}</p>
      </div>
      <div className="course-waitlist-fields">
        <label htmlFor={`${idPrefix}-name`}>
          {copy.name}
          <input id={`${idPrefix}-name`} name="name" autoComplete="name" value={form.name} onChange={updateField} required />
        </label>
        <label htmlFor={`${idPrefix}-email`}>
          {copy.email}
          <input id={`${idPrefix}-email`} name="email" type="email" autoComplete="email" value={form.email} onChange={updateField} required />
        </label>
        <label htmlFor={`${idPrefix}-level`}>
          {copy.level}
          <select id={`${idPrefix}-level`} name="level" value={form.level} onChange={updateField}>
            {copy.levels.map((level) => <option key={level} value={level}>{level}</option>)}
          </select>
        </label>
        <input className="visually-hidden" name="website" value={form.website} onChange={updateField} tabIndex="-1" autoComplete="off" aria-hidden="true" />
        <button className="mock-btn mock-btn-primary" type="submit" disabled={status === "sending"}>
          {status === "sending" ? copy.sending : copy.submit} <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>
      {feedback ? <p className={`form-feedback ${status}`} role={status === "error" ? "alert" : "status"}>{feedback}</p> : null}
    </form>
  );
}

function CoursePreparationStrip({ language = "es" }) {
  const copy = coursePreparationCopy[language] || coursePreparationCopy.es;
  return (
    <section id={anchors.waitlist} className="course-preparation-strip" aria-label={copy.ariaLabel}>
      <div className="section-container course-preparation-strip-inner">
        <span className="course-preparation-strip-icon" aria-hidden="true">
          <Clock size={21} />
        </span>
        <div className="course-preparation-strip-copy">
          <span>{copy.eyebrow}</span>
          <strong>{copy.title}</strong>
          <p>{copy.text}</p>
        </div>
        <CourseWaitlist language={language} />
      </div>
    </section>
  );
}


const captureImages = [contactCapture, timerCapture, trafficCapture];

function LadderDemo({ copy }) {
  const [active, setActive] = useState(false);

  return (
    <div className="tia-demo" data-active={active}>
      <div className="tia-demo-copy">
        <span className="tia-kicker">{copy.demoKicker}</span>
        <h3>{copy.demoTitle}</h3>
        <p>{copy.demoText}</p>
        <button className="mock-btn mock-btn-primary" type="button" aria-pressed={active} onClick={() => setActive((previous) => !previous)}>
          {copy.demoButton}
        </button>
        <small>{copy.demoNote}</small>
      </div>
      <div className="tia-demo-panel">
        <svg viewBox="0 0 480 158" aria-hidden="true" focusable="false">
          <g className="tia-ladder-label">
            <text x="146" y="38" textAnchor="middle">%I0.0 / S1</text>
            <text x="351" y="38" textAnchor="middle">%Q0.0 / H1</text>
          </g>
          <path className="tia-ladder-rail" d="M30 49v76m420-76v76" />
          <path className="tia-ladder-feed" d="M30 87h102" />
          <path className="tia-ladder-contact" d="M132 68v38m28-38v38" />
          {active ? <path className="tia-ladder-output" d="M132 87h28" /> : null}
          <path className="tia-ladder-output" d="M160 87h176m30 0h84M342 68q-20 19 0 38m18-38q20 19 0 38" />
        </svg>
        <p className="tia-demo-state" role="status"><span aria-hidden="true" />{active ? copy.demoOn : copy.demoOff}</p>
      </div>
    </div>
  );
}

function CourseSample({ copy }) {
  return (
    <section id={anchors.sample} className="tia-section" aria-labelledby="tia-preview-title">
      <div className="tia-section-heading">
        <span className="tia-kicker">{copy.previewKicker}</span>
        <h2 id="tia-preview-title">{copy.previewTitle}</h2>
        <p>{copy.previewIntro}</p>
      </div>
      <LadderDemo copy={copy} />
      <div className="tia-captures">
        {copy.captures.map((capture, index) => (
          <figure className="tia-capture" key={capture.title}>
            <img src={captureImages[index]} alt={capture.alt} width="1366" height="704" loading="lazy" decoding="async" />
            <figcaption>
              <h3>{capture.title}</h3>
              <p>{capture.text}</p>
              <a href={captureImages[index]} target="_blank" rel="noopener" aria-label={`${copy.openImage} · ${capture.title}`}>
                {copy.openImage} <ArrowRight size={14} aria-hidden="true" />
              </a>
            </figcaption>
          </figure>
        ))}
      </div>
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
      heroSecondary={{ href: `#${anchors.program}`, label: copy.heroProgram }}
      afterHero={<CoursePreparationStrip language={language} />}
    >
      <div className="tia-level-one">
        <dl className="tia-facts">
          {copy.facts.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
        <CourseSample copy={copy} />
        <CourseProgram copy={copy} />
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
          <a className="mock-btn mock-btn-primary" href={`#${anchors.waitlist}`}>{copy.notify}<ArrowRight size={16} aria-hidden="true" /></a>
        </section>
      </div>
    </PageShell>
  );
}

export default CourseTiaRoutes;
