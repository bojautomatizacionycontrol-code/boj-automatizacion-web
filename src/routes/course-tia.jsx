import { useState } from "react";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import { contact, tiaLevelOnePrice } from "../content.js";
import { sendContactRequest } from "../app/shared-eager.jsx";
import heroCursoTia from "../assets/hero-curso-tia.jpg";
import { PageShell } from "./shared.jsx";
import { tiaLevelOne, tiaPreviewAnchors as anchors, tiaSamplePath } from "./course-tia-content.js";

const coursePreparationCopy = {
  es: {
    ariaLabel: "Estado del curso",
    eyebrow: "INSCRIPCIÓN AÚN NO ABIERTA",
    payment: "Pago único",
    text: "PDF de apoyo incluido al lanzamiento."
  },
  en: {
    ariaLabel: "Course status",
    eyebrow: "ENROLLMENT NOT OPEN YET",
    payment: "One-time payment",
    text: "A companion PDF will be included at launch."
  },
  pt: {
    ariaLabel: "Status do curso",
    eyebrow: "INSCRIÇÕES AINDA NÃO ABERTAS",
    payment: "Pagamento único",
    text: "PDF de apoio incluído no lançamento."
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
          <strong>{tiaLevelOnePrice} · {copy.payment}</strong>
          <p>{copy.text}</p>
        </div>
        <CourseWaitlist language={language} />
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
