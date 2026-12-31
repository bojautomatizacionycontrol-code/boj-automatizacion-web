import { useEffect, useRef, useState } from "react";
import { focusHashTarget } from "../accessibility.js";
import "./solidworks-certificate.css";

const texts = {
  es: {
    heading: "Tu certificado de SolidWorks",
    intro: "BOJ emite una constancia privada de finalización en español, con tu nombre y la firma del instructor. Puedes imprimir el PDF o compartirlo en LinkedIn.",
    faq: [
      ["¿Compraste por Mercado Pago o Impultienda?", "Completa las 30 lecciones del taller. Abre «Certificado», pulsa «Generar certificado», escribe tu nombre y guarda el PDF. No necesitas enviar una solicitud."],
      ["¿Compraste en Hotmart?", "Completa los 6 módulos de «Nivel Principiante» con sus ejercicios y cuestionarios. Esta edición no incluye el taller interactivo. Solicita el certificado aquí. BOJ revisará tu compra y la actividad final antes de enviarlo al correo verificado."],
      ["¿El módulo gratuito incluye el certificado?", "El certificado corresponde al curso completo. Es una constancia de BOJ, sin validez de título oficial ni de certificación del fabricante."],
    ],
    action: "Solicitar certificado por soporte",
    caption: "Solo para la edición de Hotmart",
    name: "Nombre y apellido para el certificado", email: "Correo de compra en Hotmart",
    reference: "N.º de transacción de Hotmart (opcional)",
    exercise: "Cuéntanos qué hiciste en el módulo 6",
    hint: "Describe las vistas y cotas de tu plano o explica una respuesta del último cuestionario. No incluyas documentos, contraseñas ni datos de pago.",
    completed: "Completé los 6 módulos, los ejercicios y los cuestionarios.",
    privacy: "Cómo usamos tus datos", send: "Enviar solicitud", sending: "Enviando…",
    success: "Solicitud recibida. BOJ verificará tu compra y la finalización del curso. Tras la aprobación, recibirás el PDF en el correo de compra.",
    error: "No se pudo confirmar el envío. Inténtalo de nuevo o envía estos datos por correo a soporte.",
    alternate: "También puedes solicitarlo por correo",
  },
  en: {
    heading: "Your SolidWorks certificate",
    intro: "BOJ issues a private certificate of completion in Spanish with your name and the instructor’s signature. Print the PDF or share it on LinkedIn.",
    faq: [
      ["Purchased via Mercado Pago or Impultienda?", "Complete all 30 workshop lessons, open “Certificado”, select “Generar certificado”, enter your name and save the PDF. No support request is needed."],
      ["Purchased on Hotmart?", "Complete all 6 modules of “Nivel Principiante”, including exercises and quizzes. This edition does not include the interactive workshop. Apply here. BOJ will check the purchase and final activity before sending the PDF to the verified email."],
      ["Does the free module include a certificate?", "The BOJ certificate is for the full course. It is not an official degree or a software vendor certification."],
    ],
    action: "Request a certificate from support", caption: "Hotmart edition only",
    name: "Full name for the certificate", email: "Email used for your Hotmart purchase",
    reference: "Hotmart transaction ID (optional)", exercise: "What did you do in module 6?",
    hint: "Describe the views and dimensions in your drawing or explain an answer to the last quiz. Do not include ID documents, passwords or payment details.",
    completed: "I completed all 6 modules, exercises and quizzes.",
    privacy: "How we use your data", send: "Send request", sending: "Sending…",
    success: "Request received. BOJ will verify your purchase and course completion. Once approved, we will send the PDF to your purchase email.",
    error: "We could not confirm delivery. Try again or email these details to support.", alternate: "You can also apply by email",
  },
  pt: {
    heading: "Seu certificado de SolidWorks",
    intro: "A BOJ emite um certificado privado de conclusão em espanhol com seu nome e a assinatura do instrutor. Você pode imprimir o PDF ou compartilhá-lo no LinkedIn.",
    faq: [
      ["Comprou pelo Mercado Pago ou pela Impultienda?", "Conclua as 30 aulas da oficina. Abra «Certificado», selecione «Generar certificado», digite seu nome e salve o PDF. Não é preciso solicitar ao suporte."],
      ["Comprou pela Hotmart?", "Conclua os 6 módulos de «Nivel Principiante», com exercícios e questionários. Essa edição não inclui a oficina interativa. Solicite aqui. A BOJ verificará a compra e a atividade final antes de enviar o PDF ao e-mail confirmado."],
      ["O módulo grátis inclui o certificado?", "O certificado da BOJ é exclusivo do curso completo. Não equivale a um diploma oficial nem a uma certificação do fabricante."],
    ],
    action: "Solicitar certificado ao suporte", caption: "Somente para a edição da Hotmart",
    name: "Nome completo para o certificado", email: "E-mail da compra na Hotmart",
    reference: "Número da transação na Hotmart (opcional)", exercise: "O que você fez no módulo 6?",
    hint: "Descreva as vistas e cotas do desenho ou explique uma resposta do último questionário. Não inclua documentos, senhas nem dados de pagamento.",
    completed: "Concluí os 6 módulos, exercícios e questionários.",
    privacy: "Como usamos seus dados", send: "Enviar solicitação", sending: "Enviando…",
    success: "Solicitação recebida. A BOJ verificará a compra e a conclusão do curso. Após a aprovação, enviaremos o PDF ao e-mail da compra.",
    error: "Não foi possível confirmar o envio. Tente novamente ou envie esses dados por e-mail ao suporte.", alternate: "Você também pode solicitar por e-mail",
  },
};

export default function SolidWorksCertificate({ language, email }) {
  const copy = texts[language];
  const panel = useRef(null);
  const [status, setStatus] = useState("idle");
  useEffect(() => {
    function reveal() {
      if (window.location.hash === "#certificado-hotmart") {
        panel.current.open = true;
        focusHashTarget(window.location.hash);
      }
    }
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (status === "sending" || status === "success") return;
    const fields = new FormData(event.currentTarget);
    const data = { kind: "solidworks-hotmart-certificate", completed: fields.has("completed") };
    for (const key of ["name", "email", "reference", "exercise", "website"]) {
      data[key] = fields.get(key).trim();
    }
    setStatus("sending");
    try {
      const result = await fetch("/api/solidworks-certificate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout?.(20000),
      });
      setStatus(result.ok && (await result.json()).ok === true ? "success" : "error");
    } catch {
      setStatus("error");
    }
  }

  return <div className="sw-cert">
    <div>
      <h2>{copy.heading}</h2>
      <p>{copy.intro}</p>
      {copy.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
    </div>
    <details className="sw-cert-panel" ref={panel}>
      <summary><small>{copy.caption}</small>{copy.action}</summary>
      {status === "success" ? <p role="status">{copy.success}</p> : <>
        <form onSubmit={submit} aria-busy={status === "sending"}>
          <label>{copy.name}<input name="name" autoComplete="name" required maxLength={120} pattern=".*\S.*" /></label>
          <label>{copy.email}<input name="email" type="email" autoComplete="email" required maxLength={200} pattern=".+@.+\..+" /></label>
          <label>{copy.reference}<input name="reference" maxLength={60} pattern="[a-zA-Z0-9_\-]*" /></label>
          <label>{copy.exercise}<span id="sw-exercise-hint">{copy.hint}</span>
            <textarea name="exercise" rows={4} minLength={12} maxLength={1200} required aria-describedby="sw-exercise-hint" />
          </label>
          <input name="website" type="text" hidden tabIndex={-1} autoComplete="off" />
          <label className="sw-check"><input type="checkbox" required name="completed" />{copy.completed}</label>
          <a href="/privacidad" target="_blank" rel="noreferrer">{copy.privacy}</a>
          <button type="submit" disabled={status === "sending"}>{status === "sending" ? copy.sending : copy.send}</button>
          {status === "error" && <p role="alert">{copy.error}</p>}
        </form>
        <p>{copy.alternate}<br /><a href={"mailto:" + email + "?subject=Certificado%20SolidWorks%20Hotmart"}>{email}</a></p>
      </>}
    </details>
  </div>;
}