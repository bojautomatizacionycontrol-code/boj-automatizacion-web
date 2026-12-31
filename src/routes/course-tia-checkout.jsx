import { moduleStep } from "../module-funnel.js";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, BookOpen, CheckCircle2, Clock, CreditCard, Globe, Mail, RefreshCcw, ShieldCheck, TriangleAlert, X } from "lucide-react";
import { autocadLevel, diagnosisLevel, prices, s7Level, zeroLevel } from "../../shared/tia-prices.js";
import { solidworksPrice } from "../../shared/solidworks.js";
import { focusHashTarget } from "../accessibility.js";
import { hotmartLinks } from "../hotmart-links.js";
import { checkoutSampleVisit } from "../tia-level-one-visit.js";
import { tiaPreviewAnchors as anchors } from "./course-tia-links.js";
import { autocadCheckoutCopy, checkoutCopy } from "./course-tia-checkout-copy.js";
import { checkoutDestination, demoInbox, paymentResult, requestCourse } from "./course-tia-checkout.js";

const contact = { es: "/contacto", en: "/en/contact", pt: "/pt/contato" };
const retryAfter = [2000, 4000, 8000, 12000, 16000];

function Inbox({ url, mode, labels }) {
  if (mode !== "demo") return null;
  const destination = demoInbox(url, window.location.origin);
  if (!destination) return null;
  return (
    <button type="button" className="mock-btn mock-btn-primary" onClick={() => window.location.assign(destination)}>
      <Mail size={18} aria-hidden="true" /> {labels.inbox}
    </button>
  );
}

function PaymentStatus({ order, level, mode, labels, language, navigate, product }) {
  const [result, setResult] = useState({ state: order ? "checking" : "unknown" });
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!order) return;
    let timer;
    const controller = new AbortController();
    async function check(attempt) {
      try {
        // Keep each lookup out of GET caches and send only the opaque order ID.
        const response = await requestCourse("status", controller.signal, { order }, product);
        if (controller.signal.aborted) return;
        const state = response.level === level ? paymentResult(response) : "unknown";
        if (state === "sending" || state === "sent") moduleStep(window, product, level, mode, "pago_aprobado");
        setResult({ state, inbox: response.inbox });
        if (["sending", "pending"].includes(state) && attempt < retryAfter.length) {
          timer = setTimeout(() => check(attempt + 1), retryAfter[attempt]);
        }
      } catch {
        if (!controller.signal.aborted) setResult({ state: "unknown" });
      }
    }
    check(0);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [retry, order, level, product, mode]);

  const { state, inbox } = result;
  const [Icon, title, note] = {
    checking: [Clock, labels.checking],
    pending: [Clock, labels.pending, labels.pendingNote],
    sending: [CheckCircle2, labels.approved, labels.sending],
    sent: [CheckCircle2, labels.approved, labels.sent],
    declined: [TriangleAlert, labels.declined, labels.declinedNote],
    reversed: [TriangleAlert, labels.reversed, labels.reversedNote],
    unknown: [TriangleAlert, labels.unknown, labels.unknownNote],
  }[state];

  return (
    <div className="tia-mp-result">
      <div role="status">
        <Icon size={32} aria-hidden="true" />
        <h2 id="tia-mp-title">{title}</h2>
        {note && <p>{note}</p>}
      </div>
      {state === "sent" && <Inbox url={inbox} mode={mode} labels={labels} />}
      {state === "sent" && <button className="tia-mp-link" type="button" onClick={() => navigate("recover")}>{labels.recover}</button>}
      {state === "declined" && <button className="mock-btn mock-btn-primary" type="button" onClick={() => navigate("checkout")}>{labels.retryPay}</button>}
      {order && ["pending", "sending", "unknown"].includes(state) && (
        <button className="tia-mp-link" type="button" onClick={() => { setResult({ state: "checking" }); setRetry((n) => n + 1); }}>
          <RefreshCcw size={16} aria-hidden="true" /> {labels.retry}
        </button>
      )}
      {["reversed", "unknown", "sending"].includes(state) && <a className="tia-mp-link" href={contact[language]}>{labels.contact}</a>}
    </div>
  );
}

export function PurchaseForm({ recovery, mode, labels, language, level, amount, expectedAmount, product = "tia" }) {
  const [sent, setSent] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reviewedAmount, setReviewedAmount] = useState(expectedAmount);
  const changed = !recovery && expectedAmount !== reviewedAmount;
  const request = useRef(null);

  useEffect(() => {
    // Some browsers restore the previous page, including its disabled button, after leaving checkout.
    const reset = () => setBusy(false);
    window.addEventListener("pageshow", reset);
    return () => {
      request.current?.abort();
      window.removeEventListener("pageshow", reset);
    };
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (busy || request.current) return;
    if (changed) {
      setReviewedAmount(expectedAmount);
      setError("");
      return;
    }
    const fields = event.currentTarget.elements;
    const email = fields.email.value.trim();
    const name = fields.fullName?.value.trim();
    if (!recovery && (name.length < 2 || /[<>\x00-\x1f\x7f]/.test(name))) {
      fields.fullName.setCustomValidity(labels.invalid);
      fields.fullName.reportValidity();
      return;
    }
    if (!recovery && email.toLowerCase() !== fields.confirm.value.trim().toLowerCase()) {
      fields.confirm.setCustomValidity(labels.mismatch);
      fields.confirm.reportValidity();
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setError("");
    try {
      const visit = !recovery && product === "tia" && level === 1 ? checkoutSampleVisit(window) : null;
      const data = recovery ? { email } : { level, language, name, email, expectedAmount, ...(visit ? { visit } : {}) };
      const response = await requestCourse(recovery ? "recover" : "checkout", controller.signal, data, product);
      if (controller.signal.aborted) return;
      if (recovery && response.ok === true) {
        setSent(response);
        return;
      }
      const destination = !recovery && checkoutDestination(response.url, mode, window.location.origin);
      if (!destination) throw new Error("error");
      moduleStep(window, product, level, mode, "pago_inicio");
      window.location.assign(destination);
    } catch (err) {
      if (!controller.signal.aborted) {
        setBusy(false);
        setError(err.message === "price_changed" ? "El precio cambió. Actualiza la página para ver el importe vigente."
          : err.message === "rate" ? labels.rate : labels.error);
      }
    } finally {
      request.current = null;
    }
  }

  if (sent) return (
    <div className="tia-mp-result">
      <div role="status">
        <Mail size={30} aria-hidden="true" />
        <h2 id="tia-mp-title">{labels.recovered}</h2>
        <p>{labels.recoverNote}</p>
      </div>
      <Inbox mode={mode} url={sent.inbox} labels={labels} />
    </div>
  );

  const action = recovery ? labels.recoverButton : mode === "demo" ? labels.previewNext : labels.next;
  return (
    <form method="post" className="tia-mp-form" onSubmit={submit} aria-busy={busy}>
      <div>
        <h2 id="tia-mp-title">{recovery ? labels.recoverTitle : labels.title}</h2>
        <p>{recovery ? labels.recoverIntro : labels.intro}</p>
      </div>
      {mode !== "live" && <p className="tia-mp-notice">{mode === "test" && !recovery ? labels.test : labels.sandbox}</p>}
      {!recovery && (
        <label>{labels.name}
          <input name="fullName" autoComplete="name" minLength={2} maxLength={80} required readOnly={busy}
            onInput={(e) => e.currentTarget.setCustomValidity("")} />
        </label>
      )}
      <label>{labels.email}
        <input name="email" type="email" autoComplete="email" maxLength={recovery ? 254 : 128} pattern=".+@.+\.[A-Za-z]{2,}" required readOnly={busy}
          onInput={(e) => e.currentTarget.form.elements.confirm?.setCustomValidity("")} />
      </label>
      {!recovery && (
        <>
          <label>{labels.confirm}
            <input name="confirm" type="email" autoComplete="off" maxLength={128} required readOnly={busy}
              onInput={(e) => e.currentTarget.setCustomValidity("")} />
          </label>
          <div className="tia-mp-total">
            <span>{labels.base}</span><strong>{amount}</strong>
            {mode === "live" && labels.seller && <p>{labels.seller}</p>}
            <p>{labels.finance}</p>
          </div>
        </>
      )}
      {changed ? <p className="tia-mp-notice" role="alert">El precio cambió a {amount}. Revisa el importe para continuar.</p>
        : error && <p className="tia-mp-error" role="alert">{error}</p>}
      <button type="submit" className="mock-btn mock-btn-primary" disabled={busy}>
        {busy ? labels.wait : changed ? "Confirmar nuevo importe" : action} <ArrowRight size={17} aria-hidden="true" />
      </button>
      {recovery && labels.hotmartHint && (
        <p className="tia-mp-other">
          {labels.hotmartHint}{" "}
          <a href={hotmartLinks.subscriptionManagementUrl} target="_blank" rel="noopener noreferrer">{labels.hotmartAccess}</a>
        </p>
      )}
      <a className="tia-mp-privacy" href="/privacidad" hrefLang="es" target="_blank" rel="noreferrer"><ShieldCheck size={16} aria-hidden="true" /> {labels.privacy}</a>
    </form>
  );
}

export function CheckoutDialog({ mode, labels, course, close, children }) {
  const dialog = useRef(null);
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  return (
    <dialog ref={dialog} aria-labelledby="tia-mp-title" className="tia-mp-dialog" onCancel={close}>
      <div className="tia-mp-top">
        <div>
          <strong>{course}</strong>
          <span>Mercado Pago{mode !== "live" && " · " + labels.preview}</span>
        </div>
        <button type="button" aria-label={labels.close} onClick={close}><X size={21} aria-hidden="true" /></button>
      </div>
      {children}
    </dialog>
  );
}

export default function CourseCheckout({ mode, copy, price, localAmount, language, level, children, payment, international = true, product = "tia" }) {
  const solidworks = product === "solidworks";
  const s7 = !solidworks && level === s7Level;
  const autocad = product === "tia" && level === autocadLevel;
  const zero = product === "tia" && level === zeroLevel;
  const overrides = autocad ? autocadCheckoutCopy[language] : (solidworks || s7 || zero) && copy.checkout;
  const labels = overrides ? { ...checkoutCopy[language], ...overrides } : checkoutCopy[language];
  const amountArs = solidworks ? solidworksPrice : zero ? localAmount ?? prices[level] : prices[level];
  const amount = "ARS " + amountArs.toLocaleString(language === "en" ? "en-US" : "es-AR");
  const course = level === diagnosisLevel || s7 || autocad || zero ? copy.title : (solidworks ? "SolidWorks" : "TIA Portal") + " · " + labels.level + " " + level;
  const [flow, navigate] = useState(payment ? "status" : null);
  const opener = useRef(null);
  const purchaseId = s7 || zero ? copy.purchaseId : solidworks ? "sw-compra" : autocad ? "ac-compra" : anchors.purchase;
  const alias = solidworks || s7 || autocad || zero ? undefined : "tia-compra";
  const materialId = s7 || zero ? copy.includesId : solidworks || autocad ? "material" : anchors.pdf;

  useEffect(() => {
    // The checkout replaces the static offer after its configuration loads.
    // Preserve an incoming fragment without stealing focus from another control.
    const { hash } = window.location;
    if (!payment && document.activeElement === document.body &&
        (hash === "#" + purchaseId || (alias && hash === "#" + alias))) {
      focusHashTarget(hash);
    }
  }, [payment, purchaseId, alias]);

  function openDialog(event, next) {
    opener.current = event.currentTarget;
    navigate(next);
  }

  useEffect(() => {
    if (!flow && opener.current) {
      opener.current.focus({ preventScroll: true });
      opener.current = null;
    }
  }, [flow]);

  return (
    <section id={s7 ? undefined : purchaseId} className="tia-purchase" aria-label={labels.methods}>
      <div id={alias} className="section-container">
        <div className="tia-purchase-inner tia-dual">
          <div className="tia-dual-intro">
            <h2>{course}</h2>
            <p>{copy.companionPdf}</p>
            <a className="tia-purchase-guide" href={"#" + materialId}><BookOpen size={16} aria-hidden="true" /> {copy.pdfLink}</a>
          </div>
          <section className="tia-channel">
            <h3><CreditCard size={17} aria-hidden="true" /> Argentina</h3>
            <strong>{amount}</strong>
            <p>{labels.installments} <span className="tia-channel-material">{labels.directMaterial}</span></p>
            <button type="button" className="mock-btn mock-btn-primary tia-mp-buy" aria-haspopup="dialog" onClick={(event) => openDialog(event, "checkout")}>
              {labels.pay} <ArrowRight size={17} aria-hidden="true" />
            </button>
            <button className="tia-purchase-guide tia-recover" type="button" aria-haspopup="dialog" onClick={(event) => openDialog(event, "recover")}>
              <Mail size={16} aria-hidden="true" /> {labels.recover}
            </button>
          </section>
          <section className="tia-channel tia-hotmart">
            <h3><Globe size={17} aria-hidden="true" /> {labels.international}</h3>
            <strong>{price}</strong>
            <p>{labels.hotmart} {international && <span className="tia-channel-material">{labels.hotmartMaterial}</span>}</p>
            {children}
            {international && <a className="tia-purchase-guide" href={hotmartLinks.subscriptionManagementUrl} title={labels.hotmartHint} target="_blank" rel="noopener noreferrer">
              <BookOpen size={16} aria-hidden="true" /> {labels.hotmartAccess}
            </a>}
          </section>
        </div>
      </div>
      {flow && (
        <CheckoutDialog key={flow} labels={labels} mode={mode} course={course} close={() => navigate(null)}>
          {flow === "status"
            ? <PaymentStatus product={product} level={level} mode={mode} labels={labels} order={payment?.order} language={language} navigate={navigate} />
            : <PurchaseForm product={product} mode={mode} labels={labels} language={language} level={level} amount={amount}
                expectedAmount={zero ? amountArs : undefined} recovery={flow === "recover"} />}
        </CheckoutDialog>
      )}
    </section>
  );
}
