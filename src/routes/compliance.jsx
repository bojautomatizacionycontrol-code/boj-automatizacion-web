import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { commercialIdentity, contact, contactChecklist, copilotCommercialIdentity } from "../content.js";
import heroContacto from "../assets/hero-contacto.jpg";
import { track, whatsappUrl } from "../app/shared-eager.jsx";
import { Icon, PageShell, appLicensePlans } from "./shared.jsx";
import { CheckItem, NotFound, PrimaryLink, SecondaryLink } from "./route-actions.jsx";
import { contactAddresses } from "../contact-addresses.js";
import { hotmartLinks } from "../hotmart-links.js";
import { tiaDiagnosisPaths, tiaLevelThreePaths, tiaLevelTwoPaths } from "./route-families.js";

const contactAddressValue = contactAddresses.personal;

const quickServices = [
  "Diagnóstico de fallas",
  "Automatización industrial",
  "Cursos técnicos",
  "Capacitaciones in-company",
  "Migraciones",
  "Redes industriales",
  "App de diagnóstico",
];

const contactDecisionPaths = [
  {
    title: "Falla o línea detenida",
    description:
      "Si la producción está afectada, comparte el síntoma, el equipo involucrado y la prioridad. Coordinamos la disponibilidad y el siguiente paso.",
    action: "Priorizar por WhatsApp",
    icon: "TriangleAlert",
    tone: "urgent",
    href: whatsappUrl(
      "Hola, necesito consultar por una falla o línea detenida. El equipo involucrado y el síntoma son:",
    ),
    external: true,
  },
  {
    title: "Proyecto, migración o tablero",
    description:
      "Cuéntanos cuál es la instalación actual, el alcance y el objetivo para organizar una primera revisión técnica sin perder contexto.",
    action: "Completar formulario",
    icon: "Wrench",
    tone: "project",
    interest: "Automatización industrial",
    href: "#consulta-tecnica",
  },
  {
    title: "Curso, App PRO o licencias",
    description:
      "Indica si buscas formación, acceso individual o una solución para un equipo técnico y te orientaremos hacia la opción adecuada.",
    action: "Completar formulario",
    icon: "GraduationCap",
    tone: "training",
    interest: "Cursos técnicos",
    href: "#consulta-tecnica",
  },
];

const legalAppOffers = appLicensePlans.filter(({ contract }) => contract);

async function sendContactForm(payload) {
  const response = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "No se pudo enviar la consulta.");
  return result;
}

function validateContactValues(values, messages, { requireSubject = false } = {}) {
  const errors = {};
  if (!String(values.name || "").trim()) errors.name = messages.name;
  const email = String(values.email || "").trim();
  if (!email) errors.email = messages.email;
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = messages.emailInvalid;
  if (requireSubject && !String(values.subject || "").trim()) errors.subject = messages.subject;
  if (!String(values.message || "").trim()) errors.message = messages.message;
  return errors;
}

function clearContactFieldError(setErrors, field, value) {
  const normalizedValue = String(value || "").trim();
  const isValid = field === "email"
    ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedValue)
    : Boolean(normalizedValue);
  if (!isValid) return;
  setErrors((current) => {
    if (!current[field]) return current;
    const next = { ...current };
    delete next[field];
    return next;
  });
}

function ContactFieldError({ id, message }) {
  return message ? <span className="field-error" id={id}>{message}</span> : null;
}

function ContactErrorSummary({ errors, fields, title, summaryRef }) {
  const entries = Object.entries(errors);
  if (!entries.length) return null;
  return (
    <div className="form-error-summary" role="alert" tabIndex={-1} ref={summaryRef}>
      <h3>{title}</h3>
      <ul>
        {entries.map(([field, message]) => (
          <li key={field}><a href={`#${fields[field]}`}>{message}</a></li>
        ))}
      </ul>
    </div>
  );
}

function EnglishNotFound() {
  return (
    <PageShell
      eyebrow="Error 404"
      title="Page not found"
      subtitle="The page you requested does not exist or has moved. Return to the English home page to continue."
      heroPrimary={{ label: "Back to home", href: "/en" }}
    />
  );
}

function PortugueseNotFound() {
  return (
    <PageShell
      eyebrow="Erro 404"
      title="Página não encontrada"
      subtitle="A página solicitada não existe ou mudou de endereço. Volte ao início em português para continuar."
      heroPrimary={{ label: "Voltar ao início", href: "/pt" }}
    />
  );
}

const localizedContactCopy = {
  en: {
    quickTitle: "You can also contact us about",
    quickServices: ["Fault diagnostics", "Industrial automation", "Technical courses", "In-company training", "Migrations", "Industrial networks", "Diagnostics app"],
    paths: [
      {
        title: "Fault or stopped line",
        description: "If production is affected, share the symptom, equipment involved and priority so we can coordinate availability and the next step.",
        action: "Prioritize on WhatsApp",
        icon: "TriangleAlert",
        tone: "urgent",
        href: whatsappUrl("Hello, I need support with a plant fault or stopped line. The equipment and symptom are:"),
        external: true,
      },
      {
        title: "Project, migration or control panel",
        description: "Describe the current installation, scope and objective so we can organize a useful first technical review.",
        action: "Complete the form",
        icon: "Wrench",
        tone: "project",
        interest: "Industrial automation",
        href: "#en-contact-form",
      },
      {
        title: "Course, PRO App or licenses",
        description: "Tell us whether you need training, individual access or a solution for a technical team.",
        action: "Complete the form",
        icon: "GraduationCap",
        tone: "training",
        interest: "Technical training",
        href: "#en-contact-form",
      },
    ],
  },
  pt: {
    quickTitle: "Você também pode consultar sobre",
    quickServices: ["Diagnóstico de falhas", "Automação industrial", "Cursos técnicos", "Capacitação in-company", "Migrações", "Redes industriais", "App de diagnóstico"],
    paths: [
      {
        title: "Falha ou linha parada",
        description: "Se a produção foi afetada, informe o sintoma, o equipamento envolvido e a prioridade para coordenarmos a disponibilidade e o próximo passo.",
        action: "Priorizar pelo WhatsApp",
        icon: "TriangleAlert",
        tone: "urgent",
        href: whatsappUrl("Olá, preciso de suporte para uma falha ou linha parada. O equipamento e o sintoma são:"),
        external: true,
      },
      {
        title: "Projeto, migração ou painel",
        description: "Descreva a instalação atual, o escopo e o objetivo para organizarmos uma primeira análise técnica útil.",
        action: "Preencher o formulário",
        icon: "Wrench",
        tone: "project",
        interest: "Automação industrial",
        href: "#pt-formulario-contato",
      },
      {
        title: "Curso, App PRO ou licenças",
        description: "Informe se procura formação, acesso individual ou uma solução para uma equipe técnica.",
        action: "Preencher o formulário",
        icon: "GraduationCap",
        tone: "training",
        interest: "Formação técnica",
        href: "#pt-formulario-contato",
      },
    ],
  },
};

function ContactDecisionCard({ path, setForm }) {
  function selectInterest(event) {
    if (!path.interest || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    setForm((current) => ({ ...current, interest: path.interest }));
  }

  return (
    <a
      className={`contact-route-card contact-route-card--${path.tone}`}
      href={path.href}
      onClick={selectInterest}
      target={path.external ? "_blank" : undefined}
      rel={path.external ? "noreferrer" : undefined}
    >
      <span className="contact-route-icon" aria-hidden="true"><Icon name={path.icon} size={22} /></span>
      <h3>{path.title}</h3>
      <p>{path.description}</p>
      <span className="contact-route-action">{path.action} <ArrowRight size={17} aria-hidden="true" /></span>
    </a>
  );
}

function LocalizedContactDecisionGrid({ language, setForm }) {
  const copy = localizedContactCopy[language];
  return (
    <div className="contact-route-grid" aria-label={copy.quickTitle}>
      {copy.paths.map((path) => (
        <ContactDecisionCard key={path.title} path={path} setForm={setForm} />
      ))}
    </div>
  );
}

function LocalizedContactQuickServices({ language }) {
  const copy = localizedContactCopy[language];
  return (
    <section className="inner-section">
      <h2>{copy.quickTitle}</h2>
      <div className="function-grid">
        {copy.quickServices.map((item) => <CheckItem key={item}>{item}</CheckItem>)}
      </div>
    </section>
  );
}

const englishContactServices = ["Industrial fault diagnostics", "Industrial automation", "PLC migration", "Technical training", "BOJ S7-PLC licensing", "Other inquiry"];

function EnglishContactForm({ form, setForm }) {
  const [status, setStatus] = useState("idle");
  const [feedback, setFeedback] = useState("");
  const [errors, setErrors] = useState({});
  const summaryRef = useRef(null);
  const fields = { name: "en-contact-name", company: "en-contact-company", email: "en-contact-email", phone: "en-contact-phone", interest: "en-contact-interest", message: "en-contact-message" };
  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    clearContactFieldError(setErrors, event.target.name, event.target.value);
  };

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validateContactValues(form, {
      name: "Enter your name.",
      email: "Enter your email address.",
      emailInvalid: "Enter a valid email address.",
      message: "Describe your inquiry.",
    });
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      setStatus("idle");
      setFeedback("");
      window.requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setErrors({});
    setStatus("sending");
    setFeedback("");
    try {
      await sendContactForm({ ...form, subject: `English website inquiry: ${form.interest}` });
      setStatus("success");
      setFeedback("Your inquiry has been sent. We normally reply within two business days.");
      setForm({ name: "", company: "", email: "", phone: "", interest: englishContactServices[0], message: "", website: "" });
      track("contact_form_submit", { location: "contact_page", language: "en", interest: form.interest });
    } catch (error) {
      setStatus("error");
      setFeedback(error.message || "The message could not be sent. You can also contact us on WhatsApp.");
    }
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit} noValidate aria-labelledby="en-contact-form">
      <h2 id="en-contact-form" tabIndex={-1}>Tell us about your case</h2>
      <p>Provide the essential context so we can route your inquiry correctly. Urgent plant faults are coordinated through WhatsApp and depend on availability.</p>
      <ContactErrorSummary errors={errors} fields={fields} title="Check the highlighted fields" summaryRef={summaryRef} />
      <label htmlFor={fields.name}>Name</label><input id={fields.name} name="name" autoComplete="name" value={form.name} onChange={updateField} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? `${fields.name}-error` : undefined} required /><ContactFieldError id={`${fields.name}-error`} message={errors.name} />
      <label htmlFor={fields.company}>Company</label><input id={fields.company} name="company" autoComplete="organization" value={form.company} onChange={updateField} />
      <div className="form-row"><div><label htmlFor={fields.email}>Email</label><input id={fields.email} name="email" type="email" autoComplete="email" value={form.email} onChange={updateField} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? `${fields.email}-error` : undefined} required /><ContactFieldError id={`${fields.email}-error`} message={errors.email} /></div><div><label htmlFor={fields.phone}>Phone</label><input id={fields.phone} name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={updateField} /></div></div>
      <label htmlFor={fields.interest}>Area of interest</label><select id={fields.interest} name="interest" value={form.interest} onChange={updateField}>{englishContactServices.map((service) => <option key={service}>{service}</option>)}</select>
      <label htmlFor={fields.message}>Message</label><textarea id={fields.message} name="message" rows="5" value={form.message} onChange={updateField} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? `${fields.message}-error` : undefined} placeholder="Describe the symptom, equipment, PLC or industrial network involved, or the training you need." required /><ContactFieldError id={`${fields.message}-error`} message={errors.message} />
      <input className="form-honeypot" name="website" value={form.website} onChange={updateField} tabIndex="-1" autoComplete="off" aria-hidden="true" />
      <div className="button-row"><button className="btn primary" type="submit" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send inquiry"}<ArrowRight size={18} /></button><a className="btn secondary" href={whatsappUrl("Hello, I am contacting BOJ from the English website.")}>Contact us on WhatsApp</a></div>
      <p className="form-privacy-note">See how these details are handled in the <a href="/privacidad" hrefLang="es">privacy policy (Spanish)</a>.</p>
      {feedback ? <p className={`form-feedback ${status}`} role={status === "error" ? "alert" : "status"}>{feedback}</p> : null}
    </form>
  );
}

function EnglishContactPage() {
  const [form, setForm] = useState({ name: "", company: "", email: "", phone: "", interest: englishContactServices[0], message: "", website: "" });
  const checklist = ["PLC or HMI brand and model", "CPU state and visible LEDs", "Main symptom", "Whether the fault is permanent or intermittent", "Photos or online screenshots, if available"];
  return (
    <PageShell
      title="Tell us about the technical problem or solution you need"
      subtitle="Contact BOJ about plant faults, automation projects, technical training or BOJ S7-PLC licensing."
      heroImage={heroContacto}
      heroPrimary={{ label: "Contact us on WhatsApp", href: whatsappUrl("Hello, I am contacting BOJ from the English website."), external: true }}
      heroSecondary={{ label: "Complete the form", href: "#en-contact-form" }}
    >
      <section className="contact-direct contact-decision-intro"><div><h2>Share the context that best describes your situation</h2><p>A short description helps us separate an urgent plant fault from an engineering, training or licensing inquiry.</p></div></section>
      <LocalizedContactDecisionGrid language="en" setForm={setForm} />
      <div className="contact-grid">
        <div className="contact-panel">
          <h2>Contact details</h2><p className="contact-panel-intro">Use the form, email or WhatsApp. The information reaches the same technical team.</p>
          <ContactLine icon="Wrench" label="Technical contact" value={contact.responsible} />
          <ContactLine icon="MapPin" label="Personal contact address" value={contactAddressValue} />
          <ContactLine icon="Globe" label="Coverage" value="All of Argentina · on site and remote" />
          <ContactLine icon="Mail" label="Email" value={contact.email} href={`mailto:${contact.email}`} />
          <ContactLine icon="Phone" label="WhatsApp" value={contact.whatsappDisplay} href={whatsappUrl("Hello, I am contacting BOJ from the English website.")} />
          <div className="social-placeholders"><a href={contact.linktree} target="_blank" rel="noreferrer">BOJ Linktree</a><a href={contact.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></div>
          <div className="diagnostic-checklist"><h3>Information that helps us give a useful first response</h3>{checklist.map((item) => <CheckItem key={item}>{item}</CheckItem>)}</div>
          <div className="button-row"><PrimaryLink href={whatsappUrl("Hello, I am contacting BOJ from the English website.")}>Contact us on WhatsApp</PrimaryLink><SecondaryLink href={`mailto:${contact.email}`}>Send email</SecondaryLink></div>
        </div>
        <EnglishContactForm form={form} setForm={setForm} />
      </div>
      <LocalizedContactQuickServices language="en" />
    </PageShell>
  );
}

const portugueseContactServices = ["Diagnóstico de falhas industriais", "Automação industrial", "Migração de PLC", "Formação técnica", "Licenças BOJ S7-PLC", "Outra consulta"];

function PortugueseContactForm({ form, setForm }) {
  const [status, setStatus] = useState("idle");
  const [feedback, setFeedback] = useState("");
  const [errors, setErrors] = useState({});
  const summaryRef = useRef(null);
  const fields = { name: "pt-contact-name", company: "pt-contact-company", email: "pt-contact-email", phone: "pt-contact-phone", interest: "pt-contact-interest", message: "pt-contact-message" };
  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    clearContactFieldError(setErrors, event.target.name, event.target.value);
  };
  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validateContactValues(form, {
      name: "Informe seu nome.",
      email: "Informe seu e-mail.",
      emailInvalid: "Informe um e-mail válido.",
      message: "Descreva sua consulta.",
    });
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors); setStatus("idle"); setFeedback("");
      window.requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setErrors({}); setStatus("sending"); setFeedback("");
    try {
      await sendContactForm({ ...form, subject: `Consulta do site em português: ${form.interest}` });
      setStatus("success"); setFeedback("Sua consulta foi enviada. Normalmente respondemos em até dois dias úteis.");
      setForm({ name: "", company: "", email: "", phone: "", interest: portugueseContactServices[0], message: "", website: "" });
      track("contact_form_submit", { location: "contact_page", language: "pt", interest: form.interest });
    } catch (error) { setStatus("error"); setFeedback(error.message || "Não foi possível enviar a mensagem. Você também pode falar conosco pelo WhatsApp."); }
  }
  return (
    <form className="contact-form" onSubmit={handleSubmit} noValidate aria-labelledby="pt-formulario-contato">
      <h2 id="pt-formulario-contato" tabIndex={-1}>Conte-nos sobre seu caso</h2>
      <p>Informe o contexto essencial para encaminharmos sua consulta corretamente. Falhas urgentes de planta são coordenadas pelo WhatsApp e dependem de disponibilidade.</p>
      <ContactErrorSummary errors={errors} fields={fields} title="Revise os campos indicados" summaryRef={summaryRef} />
      <label htmlFor={fields.name}>Nome</label><input id={fields.name} name="name" autoComplete="name" value={form.name} onChange={updateField} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? `${fields.name}-error` : undefined} required /><ContactFieldError id={`${fields.name}-error`} message={errors.name} />
      <label htmlFor={fields.company}>Empresa</label><input id={fields.company} name="company" autoComplete="organization" value={form.company} onChange={updateField} />
      <div className="form-row"><div><label htmlFor={fields.email}>E-mail</label><input id={fields.email} name="email" type="email" autoComplete="email" value={form.email} onChange={updateField} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? `${fields.email}-error` : undefined} required /><ContactFieldError id={`${fields.email}-error`} message={errors.email} /></div><div><label htmlFor={fields.phone}>Telefone</label><input id={fields.phone} name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={updateField} /></div></div>
      <label htmlFor={fields.interest}>Área de interesse</label><select id={fields.interest} name="interest" value={form.interest} onChange={updateField}>{portugueseContactServices.map((service) => <option key={service}>{service}</option>)}</select>
      <label htmlFor={fields.message}>Mensagem</label><textarea id={fields.message} name="message" rows="5" value={form.message} onChange={updateField} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? `${fields.message}-error` : undefined} placeholder="Descreva o sintoma, equipamento, PLC ou rede industrial envolvida, ou a formação necessária." required /><ContactFieldError id={`${fields.message}-error`} message={errors.message} />
      <input className="form-honeypot" name="website" value={form.website} onChange={updateField} tabIndex="-1" autoComplete="off" aria-hidden="true" />
      <div className="button-row"><button className="btn primary" type="submit" disabled={status === "sending"}>{status === "sending" ? "Enviando…" : "Enviar consulta"}<ArrowRight size={18} /></button><a className="btn secondary" href={whatsappUrl("Olá, estou entrando em contato com a BOJ pelo site em português.")}>Falar pelo WhatsApp</a></div>
      <p className="form-privacy-note">Veja como tratamos estes dados na <a href="/privacidad" hrefLang="es">política de privacidade (em espanhol)</a>.</p>
      {feedback ? <p className={`form-feedback ${status}`} role={status === "error" ? "alert" : "status"}>{feedback}</p> : null}
    </form>
  );
}

function PortugueseContactPage() {
  const [form, setForm] = useState({ name: "", company: "", email: "", phone: "", interest: portugueseContactServices[0], message: "", website: "" });
  const checklist = ["Marca e modelo do PLC ou da IHM", "Estado da CPU e LEDs visíveis", "Sintoma principal", "Se a falha é permanente ou intermitente", "Fotos ou capturas online, se disponíveis"];
  return (
    <PageShell
      title="Conte-nos qual problema técnico ou solução você precisa"
      subtitle="Entre em contato com a BOJ sobre falhas de planta, projetos de automação, formação técnica ou licenças BOJ S7-PLC."
      heroImage={heroContacto}
      heroPrimary={{ label: "Falar pelo WhatsApp", href: whatsappUrl("Olá, estou entrando em contato com a BOJ pelo site em português."), external: true }}
      heroSecondary={{ label: "Preencher formulário", href: "#pt-formulario-contato" }}
    >
      <section className="contact-direct contact-decision-intro">
        <div>
          <h2>Compartilhe o contexto que melhor descreve sua situação</h2>
          <p>Uma breve descrição nos ajuda a diferenciar uma falha urgente de planta de uma consulta de engenharia, formação ou licenciamento.</p>
        </div>
      </section>
      <LocalizedContactDecisionGrid language="pt" setForm={setForm} />
      <div className="contact-grid">
        <div className="contact-panel">
          <h2>Dados de contato</h2>
          <p className="contact-panel-intro">Use o formulário, e-mail ou WhatsApp. As informações chegam à mesma equipe técnica.</p>
          <ContactLine icon="Wrench" label="Responsável técnico" value={contact.responsible} />
          <ContactLine icon="MapPin" label="Endereço de contato pessoal" value={contactAddressValue} />
          <ContactLine icon="Globe" label="Cobertura" value="Toda a Argentina · em planta e à distância" />
          <ContactLine icon="Mail" label="E-mail" value={contact.email} href={`mailto:${contact.email}`} />
          <ContactLine icon="Phone" label="WhatsApp" value={contact.whatsappDisplay} href={whatsappUrl("Olá, estou entrando em contato com a BOJ pelo site em português.")} />
          <div className="social-placeholders">
            <a href={contact.linktree} target="_blank" rel="noreferrer">Linktree BOJ</a>
            <a href={contact.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          </div>
          <div className="diagnostic-checklist">
            <h3>Informações que ajudam a oferecer uma primeira resposta útil</h3>
            {checklist.map((item) => <CheckItem key={item}>{item}</CheckItem>)}
          </div>
          <div className="button-row">
            <PrimaryLink href={whatsappUrl("Olá, estou entrando em contato com a BOJ pelo site em português.")}>Falar pelo WhatsApp</PrimaryLink>
            <SecondaryLink href={`mailto:${contact.email}`}>Enviar e-mail</SecondaryLink>
          </div>
        </div>
        <PortugueseContactForm form={form} setForm={setForm} />
      </div>
      <LocalizedContactQuickServices language="pt" />
    </PageShell>
  );
}

function GraciasPage() {
  useEffect(() => {
    // Métrica de la página de retorno. La conversión "purchase" real se define
    // en el bloque 3B (con fuente única y dedupe); aquí no se registra purchase
    // ni begin_checkout.
    track("thank_you_page_view", { item: "curso_s7_300_400" });
  }, []);

  return (
    <PageShell
      title="Estamos procesando tu operación"
      subtitle="Revisa el correo electrónico utilizado durante la compra. Si el pago todavía está pendiente, recibirás las instrucciones cuando se confirme."
    >
      <div className="gracias-steps">
        <article className="gracias-step">
          <h2>1 · Revisa tu correo electrónico</h2>
          <p>
            Las instrucciones de acceso al material se envían al correo electrónico que utilizaste en la compra. Si no las ves, revisa
            la carpeta de spam o promociones.
          </p>
        </article>
        <article className="gracias-step">
          <h2>2 · Descarga el curso en Hotmart</h2>
          <p>
            Cuando se confirme el pago, ingresa en Hotmart y abre el curso S7-300/400 en <strong>Mis compras</strong>.
            Descarga el ZIP, extrae el contenido en una carpeta y abre el simulador en tu navegador.
          </p>
        </article>
        <article className="gracias-step">
          <h2>3 · ¿Problemas con el acceso?</h2>
          <p>
            Escríbenos a <a href={`mailto:${contact.email}`}>{contact.email}</a> o por WhatsApp{" "}
            <a href={whatsappUrl("Hola, acabo de comprar el curso S7-300/400 y tengo un problema con el acceso.")}>
              {contact.whatsappDisplay}
            </a>
            .
          </p>
        </article>
      </div>
      <div className="gracias-actions">
        <a className="btn primary" href={hotmartLinks.subscriptionManagementUrl} target="_blank" rel="noreferrer">
          Ver mis compras en Hotmart
        </a>
        <SecondaryLink href="/">Volver al inicio</SecondaryLink>
      </div>
    </PageShell>
  );
}

function ContactPage() {
  const [form, setForm] = useState({ name: "", company: "", email: "", phone: "", interest: quickServices[0], message: "" });
  return (
    <PageShell
      title="Hablemos del problema técnico o la solución que necesitas"
      subtitle="Elige el tipo de consulta y comparte el contexto esencial. Atendemos urgencias de planta, proyectos de automatización, cursos y licencias BOJ S7-PLC PRO."
      heroImage={heroContacto}
      heroPrimary={{ label: "Escribir por WhatsApp", href: whatsappUrl("Hola, escribo desde la web de BOJ para realizar una consulta técnica."), external: true }}
      heroSecondary={{ label: "Completar formulario", href: "#consulta-tecnica" }}
    >
      <section className="contact-direct contact-decision-intro">
        <div>
          <h2>Elige la consulta que mejor describe tu situación</h2>
          <p>
            Así llegamos a la primera conversación con el contexto correcto, sin hacerte repetir
            información ni mezclar una urgencia de planta con una consulta comercial.
          </p>
        </div>
      </section>

      <div className="contact-route-grid" aria-label="Tipos de consulta">
        {contactDecisionPaths.map((path) => (
          <ContactDecisionCard key={path.title} path={path} setForm={setForm} />
        ))}
      </div>

      <div className="contact-grid">
        <div className="contact-panel">
          <h2>Contacto y datos útiles</h2>
          <p className="contact-panel-intro">
            Si la consulta no es urgente, utiliza el formulario o escríbenos por el canal que te resulte
            más cómodo. La información llega al mismo equipo técnico.
          </p>
          <ContactLine icon="Wrench" label="Responsable" value={contact.responsible} />
          <ContactLine icon="MapPin" label="Domicilio de contacto personal" value={contactAddressValue} />
          <ContactLine icon="Globe" label="Cobertura" value="Toda Argentina · en planta y a distancia" />
          <ContactLine icon="Mail" label="Correo electrónico" value={contact.email} href={`mailto:${contact.email}`} />
          <ContactLine
            icon="Phone"
            label="WhatsApp"
            value={contact.whatsappDisplay}
            href={whatsappUrl("Hola, escribo desde la web de BOJ para consultar por una falla de planta, automatización, cursos o migración.")}
          />
          <div className="social-placeholders">
            <a href={contact.linktree} target="_blank" rel="noreferrer">Linktree BOJ</a>
            <a href={contact.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          </div>
          <div className="diagnostic-checklist">
            <h3>Para darte una primera respuesta útil</h3>
            {contactChecklist.map((item) => (
              <CheckItem key={item}>{item}</CheckItem>
            ))}
          </div>
          <div className="button-row">
            <PrimaryLink href={whatsappUrl("Hola, escribo desde la web de BOJ para realizar una consulta técnica.")}>
              Contactar por WhatsApp
            </PrimaryLink>
            <SecondaryLink href={`mailto:${contact.email}`}>Enviar correo</SecondaryLink>
          </div>
        </div>

        <ContactForm form={form} setForm={setForm} />
      </div>

      <section className="inner-section">
        <h2>También puedes consultar por</h2>
        <div className="function-grid">
          {quickServices.map((item) => (
            <CheckItem key={item}>{item}</CheckItem>
          ))}
        </div>
      </section>
    </PageShell>
  );
}

function ContactForm({ form, setForm }) {
  const [status, setStatus] = useState("idle");
  const [feedback, setFeedback] = useState("");
  const [errors, setErrors] = useState({});
  const summaryRef = useRef(null);
  const fields = { name: "es-contact-name", company: "es-contact-company", email: "es-contact-email", phone: "es-contact-phone", interest: "es-contact-interest", message: "es-contact-message" };

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    clearContactFieldError(setErrors, name, value);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validateContactValues(form, {
      name: "Ingresa tu nombre.",
      email: "Ingresa tu correo electrónico.",
      emailInvalid: "Ingresa un correo electrónico válido.",
      message: "Describe tu consulta.",
    });
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      setStatus("idle");
      setFeedback("");
      window.requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setErrors({});
    setStatus("sending");
    setFeedback("");
    try {
      await sendContactForm({ ...form, subject: `Consulta: ${form.interest}` });
      setStatus("success");
      setFeedback("Consulta enviada. Respondemos dentro de 48 horas hábiles.");
      setForm({ name: "", company: "", email: "", phone: "", interest: "Diagnóstico de fallas", message: "" });
      track("contact_form_submit", { location: "contact_page", interest: form.interest });
    } catch (error) {
      setStatus("error");
      setFeedback(error.message || "No se pudo enviar. También puede escribirnos por WhatsApp.");
    }
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit} noValidate aria-labelledby="consulta-tecnica">
      <h2 id="consulta-tecnica" tabIndex={-1}>Cuéntanos el caso</h2>
      <p>
        Completa los datos esenciales para derivar correctamente la consulta. Respondemos dentro de 48 horas hábiles;
        las fallas urgentes se coordinan por WhatsApp y están sujetas a disponibilidad.
      </p>
      <ContactErrorSummary errors={errors} fields={fields} title="Revisa los campos indicados" summaryRef={summaryRef} />
      <label htmlFor={fields.name}>Nombre</label>
      <input id={fields.name} name="name" autoComplete="name" value={form.name} onChange={updateField} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? `${fields.name}-error` : undefined} required />
      <ContactFieldError id={`${fields.name}-error`} message={errors.name} />
      <label htmlFor={fields.company}>Empresa</label>
      <input id={fields.company} name="company" autoComplete="organization" value={form.company} onChange={updateField} />
      <div className="form-row">
        <div>
          <label htmlFor={fields.email}>Correo electrónico</label>
          <input id={fields.email} name="email" type="email" autoComplete="email" value={form.email} onChange={updateField} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? `${fields.email}-error` : undefined} required />
          <ContactFieldError id={`${fields.email}-error`} message={errors.email} />
        </div>
        <div>
          <label htmlFor={fields.phone}>Teléfono</label>
          <input id={fields.phone} name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={updateField} />
        </div>
      </div>
      <label htmlFor={fields.interest}>Servicio de interés</label>
      <select id={fields.interest} name="interest" value={form.interest} onChange={updateField}>
        {quickServices.map((service) => (
          <option key={service}>{service}</option>
        ))}
      </select>
      <label htmlFor={fields.message}>Mensaje</label>
      <textarea
        id={fields.message}
        name="message"
        rows="5"
        value={form.message}
        onChange={updateField}
        aria-invalid={Boolean(errors.message)}
        aria-describedby={errors.message ? `${fields.message}-error` : undefined}
        placeholder="Describe el síntoma, el equipo involucrado, el PLC o la red industrial, o la formación requerida."
        required
      />
      <ContactFieldError id={`${fields.message}-error`} message={errors.message} />
      <div className="button-row">
        <button className="btn primary" type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Enviando…" : "Enviar consulta"}
          <ArrowRight size={18} />
        </button>
        <a className="btn secondary" href={whatsappUrl("Hola, escribo desde la web de BOJ para realizar una consulta técnica.")}>
          Contactar por WhatsApp
        </a>
      </div>
      <p className="form-privacy-note">Consulta cómo tratamos estos datos en la <a href="/privacidad">Política de privacidad</a>.</p>
      {feedback ? <p className={`form-feedback ${status}`} role={status === "error" ? "alert" : "status"}>{feedback}</p> : null}
    </form>
  );
}

const legalContent = {
  privacy: {
    title: "Política de privacidad",
    intro: "Explica qué datos recopilamos en este sitio, para qué se utilizan, con qué proveedores se comparten y cómo puede ejercer sus derechos.",
    updated: "23 de diciembre de 2026",
    sections: [
      ["Responsable del tratamiento", `${commercialIdentity.owner}, CUIT ${commercialIdentity.taxId}, titular de ${commercialIdentity.ownedBrands}, administra los datos de usuarios de BOJ S7-PLC PRO, compras, licencias y soporte, así como las consultas recibidas en este sitio. Domicilio: ${commercialIdentity.address}. Contacto: ${commercialIdentity.supportEmail}.`],
      ["Marco legal", "El tratamiento de datos personales se rige por la Ley 25.326 de Protección de los Datos Personales de la República Argentina y sus normas complementarias. El órgano de control es la Agencia de Acceso a la Información Pública."],
      ["Datos que recopilamos", "El formulario puede solicitar nombre, empresa, correo, teléfono, servicio de interés y mensaje. La lista de espera de cursos solicita nombre, correo y nivel. Para el certificado de SolidWorks en Hotmart, BOJ recibe por Resend el nombre, el correo de compra, la referencia opcional y una descripción de la actividad final para verificar la compra y la finalización del curso y tramitar el certificado. También podemos registrar métricas anónimas o seudónimas de navegación y conversiones mediante Vercel Web Analytics, que no utiliza cookies de seguimiento."],
      ["Finalidad y base legal", "Usamos los datos para responder consultas, coordinar servicios, avisar sobre cursos solicitados, facilitar acceso a productos adquiridos y mejorar el funcionamiento del sitio. La base es el consentimiento que otorga al enviar cada formulario y la ejecución de la relación contractual o precontractual. No vendemos datos personales ni enviamos publicidad sin pedido previo."],
      ["Cursos de TIA Portal, S7-300/400 y SolidWorks en Argentina", "Si elige Mercado Pago, BOJ solicita su nombre y correo antes de iniciar el pago. El sitio en Vercel transmite la solicitud a Cloudflare, donde BOJ registra el pedido con esos datos, el curso elegido, el importe, los identificadores y el estado del pago y las fechas de compra y envío. Usamos la dirección IP y el correo para limitar solicitudes repetidas."],
      ["Medición de las muestras de TIA Portal Nivel 1", "Cuando ve los controles del simulador o abre una muestra, BOJ guarda en el navegador un código de recorrido válido durante siete días. Registramos si se muestran los controles, si arranca y detiene el motor simulado, qué lecciones abre y los códigos de campaña del enlace, si los hay. Si inicia un pago del Nivel 1 con Mercado Pago desde ese navegador, usamos el código para vincular el recorrido con el pedido. El informe muestra resultados agrupados por campaña. Puede practicar aunque su navegador bloquee esta medición."],
      ["Pago y acceso al curso", "Mercado Pago recibe el correo, los datos del curso, el importe y la referencia del pedido para procesar el pago. Los datos de la tarjeta se ingresan en Mercado Pago. En SolidWorks, la cuenta de cobro corresponde a Sabrina Daniela Chaile, autora del curso. Ella recibe el aviso de venta con el correo de entrega, el importe y los identificadores de la operación. BOJ verifica el estado de la operación y utiliza Resend para enviar los enlaces personales de descarga. Para solicitar enlaces nuevos, indique el correo registrado en BOJ al comprar. Si compró en Hotmart, acceda a su cuenta en esa plataforma con el correo de la compra."],
      ["Proveedores y transferencias internacionales", "El sitio se aloja en Vercel. Los mensajes del formulario de contacto se envían mediante Resend. Hotmart procesa las compras que se realizan en su plataforma y la activación de la app puede vincular el correo de compra con Supabase. Los proveedores mencionados pueden tratar datos en servidores ubicados fuera de Argentina. Cada proveedor aplica sus propias condiciones de privacidad."],
      ["Conservación", "Las consultas y solicitudes de aviso se conservan hasta 24 meses desde el último contacto. Podrán eliminarse antes a pedido del titular cuando no exista una obligación legal, contractual o un reclamo pendiente que justifique su conservación. Los datos vinculados con compras, facturación o reclamos se conservan por los plazos legales aplicables."],
      ["Derechos", `Puede solicitar acceso, rectificación, actualización o supresión de sus datos escribiendo a ${contact.email}. El titular de los datos personales tiene la facultad de ejercer el derecho de acceso a los mismos en forma gratuita a intervalos no inferiores a seis meses, salvo que se acredite un interés legítimo al efecto, conforme a lo establecido en el artículo 14, inciso 3, de la Ley 25.326. La Agencia de Acceso a la Información Pública, órgano de control de la Ley 25.326, tiene la atribución de atender las denuncias y reclamos que se interpongan con relación al incumplimiento de las normas sobre protección de datos personales.`],
    ],
  },
  terms: {
    title: "Términos y condiciones",
    intro: "Condiciones generales para utilizar el sitio y contratar servicios o productos digitales de BOJ.",
    updated: "21 de diciembre de 2026",
    showCommercialIdentity: true,
    showAppOffers: true,
    offerIntro: "Estas son las cuatro ofertas de BOJ S7-PLC PRO publicadas para compra. Los precios se expresan en dólares estadounidenses y el checkout muestra la modalidad antes de confirmar el pago.",
    sections: [
      ["Uso del sitio", "La información técnica es orientativa y no reemplaza procedimientos de planta, evaluación de riesgos, normativa aplicable ni intervención de personal autorizado."],
      ["Servicios técnicos", `Alcance, agenda, entregables, costos y condiciones se confirman por propuesta. La propuesta identifica al prestador y a quien emitirá el comprobante. Los servicios que correspondan a la actividad personal podrán contratarse con ${commercialIdentity.owner}; Turbine Assistant se ofrece por ${copilotCommercialIdentity.seller}. La atención urgente es coordinada y está sujeta a disponibilidad.`],
      ["Prueba y alcance de BOJ S7-PLC PRO", "Las nuevas pruebas gratuitas duran 14 días desde su activación, funcionan en línea y tienen funciones limitadas. Las pruebas activadas anteriormente conservan el vencimiento indicado en Mi licencia. El alcance técnico de BOJ S7-PLC PRO se limita a sistemas Siemens S7-300/400 compatibles. La app organiza síntomas, evidencias, hipótesis priorizadas y verificaciones; no se conecta al PLC, no controla equipos y no reemplaza STEP 7, los procedimientos de seguridad ni el criterio de personal autorizado."],
      [
        "Cursos de TIA Portal, S7-300/400 y SolidWorks",
        <>
          En Argentina, cuando Mercado Pago aprueba la operación, BOJ envía los enlaces de descarga al correo indicado en este sitio antes de pagar. En SolidWorks, la cuenta de cobro corresponde a Sabrina Daniela Chaile, autora del curso. Si compró en Hotmart, acceda con el correo que utilizó en esa plataforma. Para recuperar el acceso o consultar sobre un reembolso, siga las instrucciones de su medio de compra en{" "}
          <a href="/reembolsos#mercado-pago">Mercado Pago</a> o <a href="/reembolsos#hotmart">Hotmart</a>.
        </>,
      ],
      ["Compra, activación y Hotmart", `${commercialIdentity.seller} vende y factura los productos digitales BOJ S7-PLC PRO y el curso de diagnóstico S7-300/400. Hotmart procesa las compras realizadas en su plataforma. En Argentina, el curso también se puede pagar en pesos cuando está disponible la opción de Mercado Pago. BOJ proporciona soporte de acceso y, según el producto adquirido, los materiales del curso o la licencia de la app con los contenidos de su plan. El acceso se vincula al correo informado durante la compra. Si necesita ayuda, escriba a ${contact.email} desde ese mismo correo.`],
      [
        "Suscripción, cancelación y vigencia",
        <>
          La Suscripción Mensual BOJ S7-PLC PRO (producto Hotmart 8278808) es la única oferta que se renueva automáticamente hasta su cancelación. La cancelación se realiza desde la cuenta de comprador en Hotmart, en el{" "}
          <HotmartLink href={hotmartLinks.subscriptionManagementUrl}>portal del comprador</HotmartLink>, siguiendo las{" "}
          <HotmartLink href={hotmartLinks.subscriptionCancellationHelpUrl}>instrucciones oficiales de Hotmart</HotmartLink>. Cancelar evita cobros futuros y no revoca de inmediato el período ya pagado: el acceso continúa hasta su fecha de vencimiento. Cancelar la renovación es un trámite distinto de solicitar un reembolso. Las otras tres ofertas de BOJ S7-PLC PRO y el curso son pagos únicos sin renovación automática.
        </>,
      ],
      ["Licencia mensual de pago único", "Su vigencia es de un mes calendario. En una licencia nueva o vencida, comienza cuando BOJ procesa la confirmación de pago de Hotmart y activa la licencia; si ya existe una licencia vigente, el mes se suma a su vencimiento actual. Finaliza en la fecha y hora UTC equivalente del mes siguiente; si ese día no existe, finaliza el último día de ese mes a la misma hora UTC. La activación posterior en un dispositivo no reinicia ni extiende el plazo. Es un pago único, no se renueva automáticamente y una nueva vigencia requiere una nueva compra."],
      ["Curso de diagnóstico S7-300/400", "La compra independiente del curso incluye acceso permanente al simulador, los manuales y el proyecto de práctica, sin licencia de la app. Las licencias Profesional y Empresarial también incluyen acceso permanente al curso. La suscripción mensual y la licencia mensual de pago único no incluyen el curso. Para las compras anteriores se conservan las condiciones de la oferta contratada."],
      [
        "Garantía y reembolsos",
        <>
          Los cuatro checkouts de BOJ S7-PLC PRO muestran una garantía de 7 días. La solicitud de reembolso se inicia en el{" "}
          <HotmartLink href={hotmartLinks.refundRequestUrl}>portal de reembolsos de Hotmart</HotmartLink> y su estado puede consultarse en el{" "}
          <HotmartLink href={hotmartLinks.refundTrackingUrl}>seguimiento de reembolsos de Hotmart</HotmartLink>. En una suscripción, la posibilidad de reembolso corresponde a la transacción inicial de adhesión; cancelar la renovación no equivale a solicitar un reembolso, y un reembolso aprobado afecta a la compra correspondiente. La aprobación y el procesamiento siguen el flujo de Hotmart.
        </>,
      ],
      ["Idioma", "Interfaz disponible en seis idiomas. El contenido técnico especializado y los documentos legales se proporcionan actualmente en español."],
      ["Propiedad intelectual", "La compra concede un derecho personal de uso y no autoriza redistribución, reventa, publicación o copia masiva."],
      ["Marcas de terceros", "Siemens, SIMATIC, STEP 7, TIA Portal, S7-300 y S7-400 son marcas de sus respectivos titulares. BOJ es independiente y no está afiliada, patrocinada ni certificada por Siemens."],
    ],
  },
  licenses: {
    title: "Condiciones de licencia de BOJ S7-PLC PRO",
    intro: "Reglas principales de acceso y uso de la herramienta de diagnóstico.",
    updated: "27 de septiembre de 2026",
    showCommercialIdentity: true,
    showAppOffers: true,
    offerIntro: "Cada oferta define una duración, un límite de dispositivos, una modalidad de renovación y una ventana de funcionamiento sin conexión.",
    sections: [
      ["Prueba gratuita", "Las nuevas pruebas duran 14 días desde su activación, funcionan sólo en línea y ofrecen funciones limitadas. Las pruebas activadas anteriormente conservan su vencimiento original. La prueba no constituye una licencia paga ni habilita funcionamiento sin conexión."],
      ["Activación", "Las licencias pagas se vinculan al correo registrado en Hotmart. La duración y el límite de dispositivos dependen de la oferta adquirida."],
      [
        "Duración, renovación y cancelación",
        <>
          La suscripción se renueva cada mes hasta su cancelación. Cancelarla en la cuenta de comprador de Hotmart (
          <HotmartLink href={hotmartLinks.subscriptionManagementUrl}>portal del comprador</HotmartLink>) evita cobros futuros y mantiene el acceso hasta el final del período ya pagado. La licencia mensual de pago único dura un mes calendario: en una licencia nueva o vencida, comienza cuando BOJ procesa la confirmación de pago de Hotmart y activa la licencia; si existe una licencia vigente, el mes se suma a su vencimiento actual. Finaliza en la fecha y hora UTC equivalente del mes siguiente o, si ese día no existe, el último día de ese mes a la misma hora UTC. Una activación posterior en un dispositivo no reinicia ni extiende el plazo. Es un pago único sin renovación automática y una nueva vigencia requiere una nueva compra. Profesional y Empresarial también vencen al finalizar su plazo y no se renuevan automáticamente.
        </>,
      ],
      ["Dispositivos y funcionamiento sin conexión", "La suscripción y la licencia mensual de pago único admiten 1 dispositivo; Profesional admite hasta 2 y Empresarial hasta 10. Las tres primeras licencias pueden funcionar sin conexión hasta 2 días desde la última validación en línea correcta; Empresarial, hasta 7 días. Al agotarse esa ventana, la app requiere volver a validar en línea."],
      ["Alcance de uso", "La licencia es limitada, no exclusiva e intransferible."],
      ["Limitación técnica", "El alcance técnico de BOJ S7-PLC PRO se limita a sistemas Siemens S7-300/400 compatibles. La app organiza síntomas, evidencias, hipótesis priorizadas y verificaciones. No se conecta al PLC, no controla equipos y no sustituye STEP 7, los procedimientos de seguridad ni un diagnóstico profesional."],
      ["Reembolso o contracargo", "Cuando Hotmart confirma un reembolso o contracargo y el backend de BOJ recibe y valida el evento correspondiente, se revoca el acceso vinculado a esa compra. Abrir el portal de reembolsos o el portal del comprador no modifica por sí mismo ninguna licencia."],
      ["Soporte e idioma", `El soporte cubre acceso, activación y uso general de la app por correo: ${contact.email}. La interfaz está disponible en seis idiomas; el contenido técnico especializado y los documentos legales se proporcionan actualmente en español.`],
    ],
  },
  refunds: {
    title: "Gestiones de compra y reembolsos",
    intro: "Elige dónde pagaste para recuperar tu curso, solicitar un reembolso o gestionar tu suscripción.",
    heroPrimary: { label: "Pagué con Mercado Pago", href: "#mercado-pago" },
    heroSecondary: { label: "Compré en Hotmart", href: "#hotmart" },
    updated: "21 de diciembre de 2026",
    showCommercialIdentity: true,
    showAppOffers: true,
    offerIntro: "Las cuatro ofertas de BOJ S7-PLC PRO en Hotmart tienen una garantía comercial de 7 días, sin limitar los derechos que correspondan por ley.",
    sections: [
      ["Ofertas de BOJ S7-PLC PRO", "Puede solicitar un reembolso dentro del período de garantía de 7 días configurado para la oferta adquirida, mediante el flujo de Hotmart. En la suscripción mensual, esa posibilidad corresponde a la transacción inicial de adhesión y no a cada renovación posterior."],
      [
        "Cancelación no es reembolso",
        <>
          Cancelar la suscripción mensual desde el{" "}
          <HotmartLink href={hotmartLinks.subscriptionManagementUrl}>portal del comprador de Hotmart</HotmartLink> detiene los cobros futuros y conserva el acceso hasta el final del período ya pagado; no devuelve automáticamente el pago. El reembolso debe solicitarse por separado dentro del período aplicable.
        </>,
      ],
      [
        "Cómo solicitarlo",
        <>
          La solicitud autónoma de reembolso se inicia en el{" "}
          <HotmartLink href={hotmartLinks.refundRequestUrl}>portal de reembolsos de Hotmart</HotmartLink> con los datos de la compra. Puede consultar posteriormente su estado mediante el{" "}
          <HotmartLink href={hotmartLinks.refundTrackingUrl}>seguimiento de reembolsos de Hotmart</HotmartLink>. Para dudas operativas sobre la plataforma, utilice el{" "}
          <HotmartLink href={hotmartLinks.hotmartBuyerSupportUrl}>soporte de Hotmart para compradores</HotmartLink>. El soporte de BOJ (<a href={`mailto:${contact.email}`}>{contact.email}</a>) brinda ayuda técnica y de acceso, pero no sustituye el trámite formal de reembolso. La aprobación y el procesamiento siguen el flujo de Hotmart.
        </>,
      ],
      ["Suscripción y Mensual", "Si Hotmart aprueba el reembolso, se revoca la licencia BOJ S7-PLC PRO vinculada a esa compra. Estas dos ofertas no incluyen curso ni materiales; la licencia mensual de pago único tampoco incluye acceso permanente."],
      ["Profesional y Empresarial", "Si Hotmart aprueba el reembolso, se revocan la licencia BOJ S7-PLC PRO y el acceso permanente al curso y sus materiales vinculados a esa compra."],
      ["Curso S7-300/400", "La compra independiente del curso en Hotmart tiene una garantía de 7 días. Para las compras con Mercado Pago, consulte las instrucciones de esa sección. Si se aprueba el reembolso, se revoca el acceso al curso y a sus materiales. Para las compras anteriores se aplican las condiciones de la oferta contratada."],
      ["Servicios técnicos", "Los servicios profesionales se rigen por la propuesta aceptada y por el trabajo coordinado o realizado."],
      ["Ayuda con el acceso en Hotmart", <>Escriba a <a href={`mailto:${contact.email}`}>{contact.email}</a> desde el correo utilizado en Hotmart.</>],
    ],
  },
};

function LegalPage({ type }) {
  const page = legalContent[type];
  return (
    <PageShell
      eyebrow="Información legal"
      title={page.title}
      subtitle={page.intro}
      heroPrimary={page.heroPrimary}
      heroSecondary={page.heroSecondary}
    >
      {type === "refunds" ? <PurchaseHelp /> : null}
      <article className="legal-page">
        <p className="legal-updated">Última actualización: {page.updated}.</p>
        {page.showCommercialIdentity ? (
          <section className="legal-business" aria-labelledby={`${type}-business-title`}>
            <h2 id={`${type}-business-title`}>Identidad comercial y atención</h2>
            <p>
              <strong>Vendedor y facturador de los productos digitales BOJ S7-PLC PRO y el curso S7-300/400:</strong>
              {" "}{commercialIdentity.seller}, titular de {commercialIdentity.ownedBrands}.
            </p>
            <dl className="legal-business-facts">
              <dt>CUIT</dt><dd>{commercialIdentity.taxId}</dd>
              <dt>Domicilio comercial y de contacto</dt><dd>{commercialIdentity.address}</dd>
              <dt>Marca comercial</dt><dd>{commercialIdentity.brand}</dd>
              <dt>Producto asociado</dt><dd>{commercialIdentity.product}</dd>
              <dt>Soporte, privacidad, reclamos y reembolsos</dt><dd><a href={`mailto:${commercialIdentity.supportEmail}`}>{commercialIdentity.supportEmail}</a></dd>
              <dt>Teléfono y WhatsApp</dt><dd>{commercialIdentity.phone}</dd>
              <dt>Atención</dt><dd>{commercialIdentity.hours}</dd>
              <dt>Respuesta</dt><dd>{commercialIdentity.responseTime}</dd>
              <dt>Responsable interno de soporte</dt><dd>{commercialIdentity.supportOwner}</dd>
              <dt>Condición fiscal declarada</dt><dd>{commercialIdentity.taxStatus}</dd>
              <dt>Facturación</dt><dd>{commercialIdentity.invoicing}</dd>
              <dt>Sitio</dt><dd>{commercialIdentity.website}</dd>
            </dl>
          </section>
        ) : null}
        {page.showAppOffers ? (
          <section className="legal-offers" aria-labelledby={`${type}-offers-title`}>
            <h2 id={`${type}-offers-title`}>Ofertas BOJ S7-PLC PRO publicadas</h2>
            <p>{page.offerIntro}</p>
            <div className="legal-offer-grid">
              {legalAppOffers.map((plan) => (
                <section className="legal-offer-card" aria-label={plan.contract.checkoutName} key={plan.contract.checkoutName}>
                  <h3>{plan.contract.checkoutName}</h3>
                  <p className="legal-offer-price">{plan.price}</p>
                  <dl className="legal-offer-facts">
                    <dt>Duración</dt><dd>{plan.contract.duration}</dd>
                    <dt>Dispositivos</dt><dd>{plan.contract.devices}</dd>
                    <dt>Renovación</dt><dd>{plan.contract.renewal}</dd>
                    <dt>Curso</dt><dd>{plan.contract.course}</dd>
                    <dt>Sin conexión</dt><dd>{plan.contract.offline}</dd>
                    <dt>Garantía</dt><dd>{plan.contract.warranty}</dd>
                    <dt>Cancelación</dt><dd>{plan.contract.cancellation}</dd>
                  </dl>
                </section>
              ))}
            </div>
          </section>
        ) : null}
        {page.sections.map(([title, text]) => (
          <section key={title}><h2>{title}</h2><p>{text}</p></section>
        ))}
        <p className="legal-contact">Consultas legales o de privacidad: <a href={`mailto:${contact.email}`}>{contact.email}</a>.</p>
      </article>
    </PageShell>
  );
}

function HotmartLink({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

const courseRecoveryLinks = [
  ["TIA Portal · Nivel 1", "/cursos/tia-portal#tia-comprar"],
  ["TIA Portal · Nivel 2", `${tiaLevelTwoPaths.es}#tia-comprar`],
  ["TIA Portal · Nivel 3", `${tiaLevelThreePaths.es}#tia-comprar`],
  ["Diagnóstico en TIA Portal", `${tiaDiagnosisPaths.es}#tia-comprar`],
  ["Diagnóstico S7-300/400", "/cursos/s7-300-400#curso-s7-compra"],
  ["SolidWorks · Nivel 1", "/cursos/solidworks#sw-compra"],
];

function PurchaseHelp() {
  return (
    <div className="course-help">
      <section aria-labelledby="mercado-pago">
        <h2 id="mercado-pago" tabIndex={-1}><Icon name="RefreshCcw" />Compras con Mercado Pago</h2>
        <p>Si el pago ya se aprobó, revisa tu correo y la carpeta de spam. Para recibir nuevos enlaces, elige tu curso y pulsa <strong>Recuperar mi acceso</strong>. Usa el correo que escribiste en BOJ antes de pagar.</p>
        <div className="course-help-links">
          {courseRecoveryLinks.map(([course, href]) => (
            <a key={href} href={href}>{course}<ArrowRight size={18} aria-hidden="true" /></a>
          ))}
        </div>
        <h3>Ayuda y reembolsos</h3>
        <p>Si el pago está pendiente, revisa su estado en Mercado Pago antes de volver a pagar. Si falta el botón de acceso, tienes problemas con la descarga o quieres solicitar un reembolso, escríbenos con el nombre del curso y el número de operación. Omite los datos de tu tarjeta.</p>
        <a href={`mailto:${contact.email}?subject=Curso%20BOJ%20-%20Mercado%20Pago`}><Icon name="Mail" size={18} />{contact.email}</a>
      </section>
      <section aria-labelledby="hotmart">
        <h2 id="hotmart" tabIndex={-1}><Icon name="Globe" />Compras en Hotmart</h2>
        <p>Inicia sesión con el correo que usaste al comprar en Hotmart. En <strong>Mis compras</strong>, elige tu curso para acceder al material. Para solicitar un reembolso, consulta el plazo de garantía de tu compra.</p>
        <div className="course-help-links">
          <a href="/cursos/solidworks#certificado-hotmart">Solicitar certificado de SolidWorks</a>
          <HotmartLink href={hotmartLinks.subscriptionManagementUrl}>Ver mis compras en Hotmart<Icon name="ExternalLink" size={17} /></HotmartLink>
          <HotmartLink href={hotmartLinks.refundRequestUrl}>Solicitar un reembolso<Icon name="ExternalLink" size={17} /></HotmartLink>
          <HotmartLink href={hotmartLinks.refundTrackingUrl}>Consultar mi reembolso<Icon name="ExternalLink" size={17} /></HotmartLink>
          <HotmartLink href={hotmartLinks.hotmartBuyerSupportUrl}>Pedir ayuda a Hotmart<Icon name="ExternalLink" size={17} /></HotmartLink>
        </div>
        <h3>Suscripción de BOJ S7-PLC PRO</h3>
        <p>Si contrataste la suscripción mensual, puedes cancelar la renovación desde tu cuenta. Conservarás el acceso hasta que termine el período pagado. Si también deseas un reembolso, debes solicitarlo por separado.</p>
        <HotmartLink href={hotmartLinks.subscriptionCancellationHelpUrl}>Cómo cancelar la suscripción<Icon name="ExternalLink" size={17} /></HotmartLink>
      </section>
    </div>
  );
}

function ContactLine({ icon, label, value, href }) {
  const content = (
    <>
      <Icon name={icon} />
      <span>
        <small>{label}</small>
        <strong>{value}</strong>
      </span>
    </>
  );

  if (href) {
    return (
      <a className="contact-line" href={href}>
        {content}
      </a>
    );
  }

  return <div className="contact-line">{content}</div>;
}

function ComplianceRoutes({ route }) {
  if (route === "/contacto") return <ContactPage />;
  if (route === "/en/contact") return <EnglishContactPage />;
  if (route === "/pt/contato") return <PortugueseContactPage />;
  if (route === "/gracias") return <GraciasPage />;
  if (route === "/privacidad") return <LegalPage type="privacy" />;
  if (route === "/terminos") return <LegalPage type="terms" />;
  if (route === "/licencias") return <LegalPage type="licenses" />;
  if (route === "/reembolsos") return <LegalPage type="refunds" />;
  if (route.startsWith("/en")) return <EnglishNotFound />;
  if (route.startsWith("/pt")) return <PortugueseNotFound />;
  return <NotFound />;
}

export default ComplianceRoutes;
