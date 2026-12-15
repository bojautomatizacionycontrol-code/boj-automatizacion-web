import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Mail, Maximize2, X, ZoomIn, ZoomOut } from "lucide-react";
import AccessibleDialog from "../AccessibleDialog.jsx";
import { contact, copilotCommercialIdentity } from "../content.js";
import { whatsappUrl } from "../app/shared-eager.jsx";
import cutaway from "../assets/turbine-sgt3d.jpg";
import turbine from "../assets/turbine-general.jpg";
import sensor from "../assets/turbine-instrumentos.jpg";
import diagram from "../assets/turbine-pid.jpg";
import readings from "../assets/turbine-ficha.jpg";
import packageView from "../assets/turbine-tren.jpg";

const screens = [
  { src: cutaway, width: 1308, height: 412 },
  { src: turbine, width: 1308, height: 412 },
  { src: sensor, width: 1310, height: 390 },
  { src: diagram, width: 1280, height: 571 },
  { src: readings, width: 1342, height: 715 },
  { src: packageView, width: 1308, height: 412 },
];

const copyByLanguage = {
  es: {
    lead: "Del modelo 3D de la turbina al historial de cada instrumento.",
    description: "Localiza un sensor, identifica su símbolo en el diagrama de tuberías e instrumentación (P&ID) y consulta las lecturas, calibraciones e intervenciones asociadas a su TAG.",
    demo: "Solicitar demostración",
    explore: "Ver un ejemplo",
    demoMessage: "Hola, quiero solicitar una demostración de Turbine Assistant con datos de ejemplo para evaluar su aplicación en nuestra planta. Empresa: ",
    demoCaption: "Demostración con datos de ejemplo. No representa una instalación de cliente.",
    gallery: "Vistas de Turbine Assistant",
    expand: "Ampliar", close: "Cerrar", previous: "Anterior", next: "Siguiente", zoom: "Acercar", fit: "Ajustar",
    views: [
      ["SGT-800 · Corte 3D", "Corte didáctico de la SGT-800 con puntos de medición de velocidad, presión y temperatura."],
      ["LM2500 · Instrumentación 3D", "El marcador VIB GG indica la zona del sensor de vibración del generador de gas."],
      ["LM2500 · Sensor de vibración", "Acelerómetro CA303 de referencia y zona de montaje en el bastidor trasero del compresor."],
      ["LM2500 · Diagrama P&ID", "El diagrama de referencia resalta el punto M07 bajo el compresor axial."],
      ["LM2500 · Ficha del instrumento", "La ficha del TAG SIM-VE-M07 incluye la tendencia de vibración y los documentos relacionados."],
      ["SGT-800 · Tren y auxiliares", "Vista orientativa del conjunto de generación y sus equipos auxiliares."],
    ],
    exampleTitle: "Un sensor de vibración en la LM2500",
    exampleText: "En la unidad de ejemplo, el marcador VIB GG identifica el punto M07. Sigue ese mismo instrumento desde la referencia física hasta el registro de la última ronda.",
    steps: [
      ["Identifica el sensor", "Compara el acelerómetro de referencia con el instrumento de campo. La foto de la turbina indica dónde buscarlo."],
      ["Ubícalo en el P&ID", "El plano resalta M07 junto al compresor. Confirma el TAG y el montaje con los planos de tu unidad."],
      ["Consulta su historial", "Abre la ficha SIM-VE-M07 para comparar las tres lecturas de vibración y consultar los documentos del equipo."],
    ],
    scopeTitle: "El trabajo de cada turno",
    scopeText: "Desde el navegador, el equipo registra rondas, alarmas y calibraciones por unidad. Puede buscar en los manuales y abrir el PDF en la página correspondiente.",
    scopeNote: "Cada lectura se ingresa manualmente y conserva su origen. Turbine Assistant no adquiere señales en tiempo real ni reemplaza el sistema de control o el historiador.",
    closeTitle: "¿Cómo se aplicaría en tu planta?",
    closeText: "En la demostración revisamos qué unidades, instrumentos y documentos necesitas incorporar. El alcance y la cotización se acuerdan por separado.",
    providerLabel: "Proveedor y facturador de Turbine Assistant",
    email: "Consultar por correo",
    emailSubject: "Consulta B2B - Turbine Assistant",
    related: "¿Buscas diagnóstico guiado para PLC Siemens?",
    relatedLabel: "Ver BOJ S7-PLC PRO",
    relatedPath: "/app",
  },
  en: {
    lead: "From the 3D turbine model to each instrument’s history.",
    description: "Locate a sensor, find its symbol on the piping and instrumentation diagram (P&ID), then check readings, calibrations and maintenance records by tag.",
    demo: "Request a demonstration",
    explore: "See an example",
    demoMessage: "Hello, I would like a Turbine Assistant demonstration with sample data to assess it for our plant. Company: ",
    demoCaption: "Demonstration with sample data. This is not a customer installation.",
    gallery: "Turbine Assistant views",
    expand: "Enlarge", close: "Close", previous: "Previous", next: "Next", zoom: "Zoom in", fit: "Fit to screen",
    views: [
      ["SGT-800 · 3D cutaway", "SGT-800 cutaway showing speed, pressure and temperature measurement points."],
      ["LM2500 · 3D instrumentation", "The VIB GG marker indicates the location of the gas generator vibration sensor."],
      ["LM2500 · Vibration sensor", "CA303 reference accelerometer and mounting area on the compressor rear frame."],
      ["LM2500 · P&ID", "The reference diagram highlights M07 below the axial compressor."],
      ["LM2500 · Instrument record", "The SIM-VE-M07 record shows the vibration trend and related documents."],
      ["SGT-800 · Train and auxiliaries", "Reference view of the generating set and auxiliary equipment."],
    ],
    exampleTitle: "A vibration sensor on the LM2500",
    exampleText: "On the demo unit, VIB GG marks point M07. Follow the same instrument from its physical location to the latest inspection round.",
    steps: [
      ["Identify the sensor", "Compare the reference accelerometer with the field instrument. The turbine photo shows where to look."],
      ["Find it on the P&ID", "The diagram highlights M07 near the compressor. Check the tag and mounting against your unit’s drawings."],
      ["Review its history", "Open SIM-VE-M07 to compare three vibration readings and review the equipment documentation."],
    ],
    scopeTitle: "On every shift",
    scopeText: "The team records rounds, alarms and calibrations by unit in a browser. Technicians can search manuals and open a PDF at the relevant page.",
    scopeNote: "Each reading is entered manually with its source. Turbine Assistant does not acquire live signals or replace the control system or historian.",
    closeTitle: "How would it work at your plant?",
    closeText: "During the demo we review which units, instruments and documents you need. Scope and quotation are agreed separately.",
    providerLabel: "Turbine Assistant provider and invoicing entity",
    email: "Contact us by email",
    emailSubject: "B2B inquiry - Turbine Assistant",
    related: "Looking for guided Siemens PLC diagnostics?",
    relatedLabel: "View BOJ S7-PLC PRO",
    relatedPath: "/en/app",
  },
  pt: {
    lead: "Do modelo 3D da turbina ao histórico de cada instrumento.",
    description: "Localize um sensor, identifique seu símbolo no diagrama de tubulação e instrumentação (P&ID) e consulte leituras, calibrações e intervenções pela TAG.",
    demo: "Solicitar demonstração",
    explore: "Ver exemplo",
    demoMessage: "Olá, gostaria de solicitar uma demonstração do Turbine Assistant com dados de exemplo para avaliar seu uso em nossa planta. Empresa: ",
    demoCaption: "Demonstração com dados de exemplo. Não representa uma instalação de cliente.",
    gallery: "Telas do Turbine Assistant",
    expand: "Ampliar", close: "Fechar", previous: "Anterior", next: "Próxima", zoom: "Aproximar", fit: "Ajustar",
    views: [
      ["SGT-800 · Corte 3D", "Corte didático da SGT-800 com pontos de medição de velocidade, pressão e temperatura."],
      ["LM2500 · Instrumentação 3D", "O marcador VIB GG indica a região do sensor de vibração do gerador de gás."],
      ["LM2500 · Sensor de vibração", "Acelerômetro CA303 de referência e área de montagem na estrutura traseira do compressor."],
      ["LM2500 · Diagrama P&ID", "O diagrama de referência destaca o ponto M07 abaixo do compressor axial."],
      ["LM2500 · Ficha do instrumento", "A ficha da TAG SIM-VE-M07 mostra a tendência de vibração e documentos relacionados."],
      ["SGT-800 · Conjunto e auxiliares", "Vista de referência do conjunto de geração e dos equipamentos auxiliares."],
    ],
    exampleTitle: "Um sensor de vibração na LM2500",
    exampleText: "Na unidade de demonstração, o marcador VIB GG identifica o ponto M07. Acompanhe o instrumento desde sua localização física até a última ronda.",
    steps: [
      ["Identifique o sensor", "Compare o acelerômetro de referência com o instrumento de campo. A foto da turbina mostra onde procurar."],
      ["Localize no P&ID", "O diagrama destaca M07 junto ao compressor. Confirme a TAG e a montagem nos desenhos da unidade."],
      ["Consulte o histórico", "Abra a ficha SIM-VE-M07 para comparar as três leituras de vibração e consultar os documentos do equipamento."],
    ],
    scopeTitle: "O trabalho de cada turno",
    scopeText: "Pelo navegador, a equipe registra rondas, alarmes e calibrações por unidade. Os técnicos podem pesquisar nos manuais e abrir o PDF na página correspondente.",
    scopeNote: "Cada leitura é registrada manualmente com sua origem. O Turbine Assistant não adquire sinais em tempo real nem substitui o sistema de controle ou o historiador.",
    closeTitle: "Como funcionaria na sua planta?",
    closeText: "Durante a demonstração, avaliamos as unidades, os instrumentos e os documentos necessários. Escopo e orçamento são acordados separadamente.",
    providerLabel: "Fornecedor e emissor da fatura do Turbine Assistant",
    email: "Consultar por e-mail",
    emailSubject: "Consulta B2B - Turbine Assistant",
    related: "Procura diagnóstico guiado para PLC Siemens?",
    relatedLabel: "Ver BOJ S7-PLC PRO",
    relatedPath: "/pt/app",
  },
};

// The three details below open the corresponding full screen in the same gallery.
const exampleScreens = [2, 3, 4];

// Fractions of the original screen where the sensor, M07 symbol or trend appears.
const zoomCenters = new Map([
  [sensor, [0.25, 0.4]],
  [diagram, [0.43, 0.53]],
  [readings, [0.36, 0.82]],
]);

function Screen({ copy, index, open, priority = false }) {
  const [title, alt] = copy.views[index];
  return (
    <button type="button" className={exampleScreens.includes(index) ? "ta-shot ta-detail" : "ta-shot"} data-diagram={screens[index].src === diagram || undefined} aria-label={`${copy.expand} · ${title}`} aria-haspopup="dialog" onClick={() => open(index)}>
      <img {...screens[index]} alt={alt} loading={priority ? "eager" : "lazy"} decoding="async" />
      <Maximize2 size={17} aria-hidden="true" />
    </button>
  );
}

function Navigation({ copy, index, move }) {
  return (
    <div className="ta-nav">
      <strong aria-live="polite" aria-atomic="true">{copy.views[index][0]}</strong>
      <span>{index + 1} / {screens.length}</span>
      <button type="button" onClick={() => move(-1)} aria-label={copy.previous}><ChevronLeft aria-hidden="true" /></button>
      <button type="button" onClick={() => move(1)} aria-label={copy.next}><ChevronRight aria-hidden="true" /></button>
    </div>
  );
}

function ScreenDialog({ copy, index, move, close }) {
  const [zoom, setZoom] = useState(false);
  const [title, alt] = copy.views[index];

  const stage = useRef(null);

  useEffect(() => {
    if (!zoom) return;
    const viewport = stage.current;
    const [x, y] = zoomCenters.get(screens[index].src) ?? [0.5, 0.5];
    viewport.scrollLeft = viewport.scrollWidth * x - viewport.clientWidth / 2;
    viewport.scrollTop = viewport.scrollHeight * y - viewport.clientHeight / 2;
    viewport.focus({ preventScroll: true });
  }, [index, zoom]);

  function navigate(delta) {
    setZoom(false);
    move(delta);
  }

  return (
    <AccessibleDialog
      open ariaLabel={copy.gallery} onClose={close}
      className="ta-overlay" panelClassName="ta-panel"
      onDialogKeyDown={(event) => {
        if (zoom || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
        event.preventDefault();
        navigate(event.key === "ArrowLeft" ? -1 : 1);
      }}
    >
      <header>
        <span>{copy.gallery}</span>
        <button type="button" onClick={() => setZoom(!zoom)} aria-label={zoom ? copy.fit : copy.zoom} title={zoom ? copy.fit : copy.zoom}>
          {zoom ? <ZoomOut /> : <ZoomIn />}
        </button>
        <button type="button" onClick={close} aria-label={copy.close} data-dialog-initial-focus><X /></button>
      </header>
      <div ref={stage} className={zoom ? "ta-stage is-zoomed" : "ta-stage"} data-diagram={screens[index].src === diagram || undefined} key={index} tabIndex={zoom ? 0 : undefined} role="group" aria-label={title}>
        <img {...screens[index]} alt={alt} decoding="async" />
      </div>
      <div className="ta-description">
        {alt}
        {screens[index].src === sensor && (
          <small>
            <a href="https://www.istec.com/wp-content/uploads/2017/07/Vibro-Meter-CA-303-product-sheet.pdf#page=1" target="_blank" rel="noopener noreferrer">Vibro-Meter CA303</a>
            {" · "}<a href="https://commons.wikimedia.org/wiki/File:Installation_of_a_LM2500_gas_turbine.JPG" target="_blank" rel="noopener noreferrer">LM2500 © Jan Huisman · Wikimedia Commons</a>
            {" · "}<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>
          </small>
        )}
      </div>
      <Navigation copy={copy} index={index} move={navigate} />
    </AccessibleDialog>
  );
}

function TurbineAssistantPage({ route }) {
  const language = route.startsWith("/en/") ? "en" : route.startsWith("/pt/") ? "pt" : "es";
  const copy = copyByLanguage[language];
  const demoHref = whatsappUrl(copy.demoMessage);
  const emailHref = `mailto:${contact.email}?subject=${encodeURIComponent(copy.emailSubject)}`;
  const [slide, setSlide] = useState(0);
  const [active, setActive] = useState(null);
  const shift = (setIndex) => (delta) => setIndex((i) => (i + delta + screens.length) % screens.length);

  return (
    <div className="copilot-page">
      <section className="copilot-hero" aria-labelledby="copilot-title">
        <div className="copilot-container copilot-hero-grid">
          <div>
            <h1 id="copilot-title">Turbine Assistant</h1>
            <p className="copilot-hero-lead">{copy.lead}</p>
            <p className="copilot-hero-description">{copy.description}</p>
            <div className="copilot-actions">
              <a className="copilot-button copilot-button-primary" href={demoHref} target="_blank" rel="noopener noreferrer">{copy.demo}<ArrowRight size={18} aria-hidden="true" /></a>
              <a className="copilot-button copilot-button-quiet" href="#copilot-workflow">{copy.explore}</a>
            </div>
          </div>
          <figure className="ta-gallery" aria-label={copy.gallery}>
            <div className="ta-viewer">
              <Screen copy={copy} index={slide} open={setActive} priority />
              <Navigation copy={copy} index={slide} move={shift(setSlide)} />
            </div>
            <figcaption>{copy.demoCaption}</figcaption>
          </figure>
        </div>
      </section>

      <section id="copilot-workflow" className="copilot-section ta-example" aria-labelledby="ta-example-title" tabIndex="-1">
        <div className="copilot-container">
          <h2 id="ta-example-title">{copy.exampleTitle}</h2>
          <p>{copy.exampleText}</p>
          <div className="ta-cards">
            {copy.steps.map(([title, text], i) => (
              <article key={title}>
                <Screen copy={copy} index={exampleScreens[i]} open={setActive} />
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {active !== null && <ScreenDialog copy={copy} index={active} move={shift(setActive)} close={() => setActive(null)} />}

      <section className="copilot-section copilot-scope" aria-labelledby="copilot-scope-title">
        <div className="copilot-container copilot-scope-grid">
          <div><h2 id="copilot-scope-title">{copy.scopeTitle}</h2></div>
          <div><p>{copy.scopeText}</p><p>{copy.scopeNote}</p></div>
        </div>
      </section>

      <section className="copilot-close" aria-labelledby="copilot-close-title">
        <div className="copilot-container copilot-close-grid">
          <div>
            <h2 id="copilot-close-title">{copy.closeTitle}</h2>
            <p>{copy.closeText}</p>
            <p className="copilot-provider">{copy.providerLabel}: {copilotCommercialIdentity.seller}, CUIT {copilotCommercialIdentity.taxId}. {copilotCommercialIdentity.address}.</p>
          </div>
          <div className="copilot-close-actions">
            <a className="copilot-button copilot-button-primary" href={demoHref} target="_blank" rel="noopener noreferrer">{copy.demo}<ArrowRight size={18} aria-hidden="true" /></a>
            <a className="copilot-button copilot-button-outline" href={emailHref}>{copy.email}<Mail size={16} aria-hidden="true" /></a>
          </div>
        </div>
      </section>

      <aside className="copilot-related"><div className="copilot-container"><p>{copy.related}</p><a href={copy.relatedPath}>{copy.relatedLabel}<ArrowRight size={16} aria-hidden="true" /></a></div></aside>
    </div>
  );
}

export default TurbineAssistantPage;
