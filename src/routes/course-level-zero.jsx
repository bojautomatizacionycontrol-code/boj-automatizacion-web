import { useEffect, useRef, useState } from "react";
import { ArrowRight, Award, ChevronDown, CircleCheck, Expand, Play, RotateCcw, X } from "lucide-react";
import certificate from "../assets/certificado-nivel-0.webp";
import initialFiller from "../assets/llenadora-nivel-0.svg";
import { baseLinea, cuadro, duracion } from "./nivel-cero-llenadora.js";
import { zeroLevel, zeroName, zeroOfferEnd, zeroPriceAt, zeroUsd } from "../../shared/tia-prices.js";
import { useZeroTime, ZeroOfferTerms } from "./nivel-cero-oferta.jsx";
import { returnUnavailable, useCourseCheckout } from "./use-course-checkout.js";
import { useZeroSample, zeroHotmartUrl } from "./nivel-cero-enlaces.js";
import { routeFamilies } from "./route-families.js";

const internationalPrice = "USD " + zeroUsd;
const purchase = {
  title: zeroName,
  companionPdf: "12 módulos interactivos, proyecto final y certificado BOJ al completar las 59 lecciones.",
  purchaseId: "precio", includesId: "programa", pdfLink: "Ver el programa",
  checkout: {
    intro: "Cuando Mercado Pago confirme el pago, recibirás por correo el enlace para descargar el curso en ZIP. Extrae el archivo y abre el HTML en tu navegador.",
    directMaterial: "Curso en ZIP por correo",
    ...(zeroHotmartUrl ? {} : { hotmart: "Pago único · Curso en español", hotmartHint: null }),
  },
};
const lessons = [
  "Bienvenido al mundo industrial", "¿Qué significa automatizar?",
  "¿Qué hay detrás de una máquina automática?", "Aprender a pensar en secuencias",
  "Conociendo el tablero eléctrico", "Las personas detrás de la automatización",
  "Seguridad industrial", "Mi primera máquina automática",
];
const blocks = [
  ["02 – 04", "Electricidad y planos", "13", "Arma un circuito de 24 V en el simulador. Sigue el recorrido de la señal en un plano y descubre por qué una lámpara no enciende."],
  ["05 – 08", "Sensores y movimiento", "16", "Detecta una caja, mide el nivel del depósito y ajusta la velocidad de la cinta. Después, usa aire comprimido para separar una caja."],
  ["09 – 11", "Control, pantallas y robots", "14", "Aprende cómo un controlador programable (PLC) recibe señales y da órdenes. Practica la lógica Ladder y coordina un robot con la línea."],
  ["12", "Tu primer programa en TIA Portal", "8", "Crea un proyecto, asigna nombres a las señales y programa la llenadora. Comprueba qué sucede si falta la botella o si ya está llena."],
];
const questions = [
  ["¿Puedo comenzar sin saber electricidad ni programación?", "Sí. Primero recorrerás la planta y verás cómo funciona cada máquina. En el segundo módulo comenzarás con un circuito eléctrico sencillo."],
  ["¿Necesito instalar programas para hacer las 8 lecciones gratis?", "Solo necesitas un navegador actualizado. Puedes practicar desde tu celular o computadora, sin registrarte ni ingresar datos de pago."],
  ["¿Cómo abro el curso completo?", "Descarga el ZIP y extrae su contenido en una carpeta de tu computadora. Abre Automatizacion-Nivel-0.html con Chrome o Edge. Puedes estudiar sin conexión. Cada lección reúne la explicación, la práctica y las preguntas."],
  ["¿Cómo continúo desde el módulo 2?", "En «Contenido» de la muestra, elige «Guardar mi avance». Si practicaste en el celular, pasa el archivo a la computadora donde abrirás el curso completo. Pulsa «Ya hice la muestra» y selecciona ese archivo. Al completar las 8 lecciones podrás seguir desde el módulo 2."],
  ["¿Qué necesito para el proyecto final?", "Los ejercicios del simulador BOJ se hacen en el navegador, sin equipos físicos. Para repetir el proyecto en el software de Siemens necesitas una PC compatible, TIA Portal con STEP 7 y S7-PLCSIM. El proyecto de referencia usa V20. Las licencias se obtienen por separado."],
  ["¿Qué acredita el certificado?", "Es un certificado de capacitación de BOJ Automatización y Control. Lo puedes generar cuando termines las 59 lecciones, incluidas las prácticas y evaluaciones. La muestra gratuita por sí sola no otorga un certificado."],
];

// All SVG markup comes from the local lesson renderer and numeric state.
function FactoryTour() {
  const player = useRef(null);
  useEffect(() => {
    const video = player.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function respectMotion() {
      if (motion.matches) video.pause();
      else video.play()?.catch(() => {}); // Los controles siguen disponibles con ahorro de batería.
    }
    respectMotion();
    motion.addEventListener("change", respectMotion);
    return () => motion.removeEventListener("change", respectMotion);
  }, []);
  return <figure className="n0-tour">
    <video ref={player} muted loop playsInline controls preload="metadata"
      src="/videos/nivel-0/portada-nivel-0.mp4?v=2" poster="/videos/nivel-0/portada-nivel-0.webp"
      width="960" height="540" aria-label="Recorrido sin audio por la embotelladora, el llenado de 500 mL y el robot que mueve las cajas. Al final, observa cómo el programa Ladder controla la llenadora en la simulación." />
    <figcaption className="n0-caption"><span>Embotelladora BOJ</span><span>0:36</span></figcaption>
  </figure>;
}

function Filler() {
  const [mode, setMode] = useState("idle");
  const frame = useRef(null);
  const running = mode === "running";
  const done = mode === "done";
  useEffect(() => {
    if (!running) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let start, request, previous = -100;
    function update(now) {
      start ??= now;
      const ms = now - start;
      if (ms >= duracion) {
        setMode("done");
        return;
      }
      if (ms - previous >= 32 && frame.current) {
        const time = reduced ? (ms < 1000 ? 0 : ms < 1420 ? 1100 : ms < 3050 ? 2300 : 3200) : ms;
        frame.current.innerHTML = cuadro({ enCurso: true }, time);
        previous = ms;
      }
      request = requestAnimationFrame(update);
    }
    request = requestAnimationFrame(update);
    return () => cancelAnimationFrame(request);
  }, [running]);
  return <div className="n0-machine">
    <div className="n0-caption"><span>Simulador BOJ</span><span>Llenadora</span></div>
    {mode === "idle" ? <img src={initialFiller} width="560" height="367" alt="Llenadora en espera. Inicia el ciclo para observar el sensor, la cinta y la válvula." /> :
    <svg viewBox="0 0 560 367" fontFamily="Arial,sans-serif" role="img" aria-label="Una cinta lleva la botella hasta el sensor. La válvula dosifica 500 mL.">
      <g dangerouslySetInnerHTML={{ __html: baseLinea }} />
      <g ref={frame} dangerouslySetInnerHTML={{ __html: cuadro(done ? { fase: 7, n: 1 } : { fase: 0 }, 0) }} />
    </svg>}
    <div className="n0-controls">
      <button type="button" aria-disabled={running} onClick={() => !running && setMode("running")}>
        {done ? <RotateCcw size={17} /> : <Play size={17} />}
        {done ? "Repetir ciclo" : running ? "En marcha" : "Llenar botella"}
      </button>
      <span role="status">{done ? "¡500 mL! La válvula se cerró y la botella salió." : running ? "Cuando el sensor detecta la botella, la cinta se detiene." : "¿Cómo sabe la máquina cuándo abrir la válvula?"}</span>
    </div>
  </div>;
}

function SampleButton({ sample, children }) {
  return <a className="n0-button" href={sample}>{children} <ArrowRight size={18} aria-hidden="true" /></a>;
}

function Certificate() {
  const dialog = useRef(null);
  return <section className="n0-cert" id="certificado">
    <div className="n0-inner n0-split">
      <div>
        <div className="n0-kicker">Curso completo</div>
        <h2>Tu certificado BOJ</h2>
        <p>Al completar las 59 lecciones con sus prácticas y evaluaciones, podrás generar a tu nombre el certificado de capacitación de BOJ Automatización y Control con la mención «Nivel introductorio».</p>
        <p>Abre «Contenido» y elige «Certificado de capacitación». Puedes descargarlo en PDF o imprimirlo.</p>
        <a className="n0-link" href="#precio">Ver precio del curso <ArrowRight size={17} /></a>
      </div>
      <button type="button" className="n0-example" onClick={() => dialog.current.showModal()} aria-haspopup="dialog">
        <img src={certificate} alt="Modelo de certificado de capacitación de BOJ · Nivel introductorio" width="1200" height="849" loading="lazy" />
        <span><Expand size={16} /> Ampliar modelo</span>
      </button>
      <dialog ref={dialog} aria-label="Modelo de certificado BOJ" onClick={e => { if(e.target === dialog.current) dialog.current.close(); }}>
        <button type="button" onClick={() => dialog.current.close()}><X size={18} /> Cerrar</button>
        <img src={certificate} alt="Certificado de ejemplo sin firma · Nivel introductorio" width="1200" height="849" loading="lazy" />
      </dialog>
    </div>
  </section>;
}

export function ZeroPurchase({ checkout, unavailable }) {
  const now = useZeroTime(checkout);
  const amount = now === null ? null : zeroPriceAt(now);
  const installments = <ZeroOfferTerms now={now} />;
  const base = now !== null && now < zeroOfferEnd ? "Precio de lanzamiento" : "Precio del curso";
  const international = zeroHotmartUrl
    ? <a className="mock-btn mock-btn-primary" href={zeroHotmartUrl} target="_blank" rel="noopener noreferrer">Comprar en Hotmart <ArrowRight size={17} aria-hidden="true" /></a>
    : <a className="mock-btn mock-btn-primary" href="/contacto">Consultar compra en USD</a>;
  return checkout ? (
    <checkout.Component product="tia" mode={checkout.mode} payment={checkout.payment}
      copy={{ ...purchase, checkout: { ...purchase.checkout, base, installments } }} localAmount={amount}
      language="es" level={zeroLevel} price={internationalPrice} international={Boolean(zeroHotmartUrl)}>
      {international}
    </checkout.Component>
  ) : (
    <div className="n0">
      <section className="n0-inner n0-pricing" id="precio">
        {unavailable && <p role="alert">{returnUnavailable.es}</p>}
        <div className="n0-panes">
          <div>
            <div className="n0-kicker">Nivel 0 · Pago único</div>
            <h2>Curso completo</h2>
            <p>{purchase.companionPdf}</p>
          </div>
          <div>
            <strong>Argentina</strong>
            <b>{amount === null ? "En pesos" : "ARS " + amount.toLocaleString("es-AR")}</b>
            <small>{installments}</small>
            <a className="mock-btn mock-btn-primary" href="/contacto">Consultar por Mercado Pago</a>
          </div>
          <div>
            <strong>Internacional</strong>
            <b>{internationalPrice}</b>
            <small>Curso en español</small>
            {international}
          </div>
        </div>
      </section>
    </div>
  );
}

export default function CourseLevelZero() {
  const sample = useZeroSample();
  const offer = useCourseCheckout("tia", "zero");
  return <div className="n0-page">
    <div className="n0">
      <section className="n0-hero">
        <div className="n0-inner n0-split">
          <div>
            <div className="n0-kicker">Nivel 0 · Fábrica virtual</div>
            <h1>Automatización industrial <em>desde cero</em></h1>
            <p>Descubre cómo funciona una embotelladora y crea tu primer programa en TIA Portal. Puedes empezar sin experiencia técnica.</p>
            <div className="n0-actions">
              <SampleButton sample={sample}>Probar 8 lecciones gratis</SampleButton>
              <a className="n0-link" href="#programa">Ver programa <ChevronDown size={17} /></a>
            </div>
            <a className="n0-proof" href="#certificado"><Award size={19} /> Certificado BOJ al completar el curso</a>
          </div>
          <FactoryTour />
        </div>
      </section>
      <section className="n0-inner n0-sample" id="muestra">
        <div className="n0-kicker">Módulo 1 completo · Gratis</div>
        <h2>8 lecciones en la embotelladora</h2>
        <div className="n0-split">
          <div>
            <p>Sigue el recorrido del agua hasta el empaque. Al final del módulo, tu reto será llenar tres botellas de 500 mL en el simulador.</p>
            <ol>{lessons.map((l, i) => <li key={l}><a href={sample + "#1." + (i+1)}><span>1.{i+1}</span> {l}<ArrowRight size={16} aria-hidden="true" /></a></li>)}</ol>
            <SampleButton sample={sample}>Empezar el módulo gratis</SampleButton>
            <small>Sin registro ni tarjeta. Puedes guardar tu avance y continuar en el curso completo.</small>
          </div>
          <Filler />
        </div>
      </section>
      <section className="n0-program" id="programa">
        <div className="n0-inner n0-split">
          <div>
            <div className="n0-kicker">59 lecciones · 12 módulos</div>
            <h2>De la fábrica a tu primer programa</h2>
            <p>Después del módulo gratuito te esperan otras 51 lecciones. Cada tema combina una explicación, una práctica y preguntas para comprobar lo aprendido.</p>
            <div className="n0-progress"><CircleCheck size={20} /><div><strong>Continúa desde el módulo 2</strong><p>Al terminar las 8 lecciones gratis, abre «Contenido» y pulsa «Guardar mi avance». En el curso completo, elige «Ya hice la muestra» para importar el archivo.</p></div></div>
          </div>
          <div>{blocks.map(([m, name, count, body]) =>
            <details key={m}><summary><span><small>{m === "12" ? "Módulo" : "Módulos"} {m} · {count} lecciones</small>{name}</span><ChevronDown size={20} /></summary><p>{body}</p></details>
          )}</div>
        </div>
      </section>
      <Certificate />
    </div>
    <ZeroPurchase {...offer} />
    <div className="n0">
      <section className="n0-inner n0-faq">
        <h2>Preguntas frecuentes</h2>
        {questions.map(([q,a]) => <details key={q}><summary>{q}<ChevronDown size={20} /></summary><p>{a}</p></details>)}
        <SampleButton sample={sample}>Probar 8 lecciones gratis</SampleButton>
      </section>
      <section className="n0-inner n0-next" aria-labelledby="n0-next-title">
        <div className="n0-kicker">Cursos complementarios</div>
        <h2 id="n0-next-title">¿Qué sigue después del Nivel 0?</h2>
        <p>En <strong>TIA Portal Nivel 1</strong> aprenderás a programar la marcha y el paro de un motor y a usar temporizadores. También puedes explorar los cursos de diagnóstico de PLC y diseño técnico. Estos cursos se venden por separado.</p>
        <div className="n0-next-links">
          <a className="n0-link" href={routeFamilies.courseTia[0]}>Ver TIA Portal Nivel 1 <ArrowRight size={17} aria-hidden="true" /></a>
          <a className="n0-link" href={routeFamilies.coursesIndex[0]}>Explorar todos los cursos <ArrowRight size={17} aria-hidden="true" /></a>
        </div>
      </section>
    </div>
  </div>;
}
