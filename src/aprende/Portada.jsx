import { useEffect, useState, useRef } from "react";
import { Analytics } from "@vercel/analytics/react";
import { Maximize2, Play } from "lucide-react";
import { track } from "../app/shared-eager.jsx";
import { keepCampaignOnSite } from "../marketing-attribution.js";
import { requestCourse } from "../routes/course-tia-checkout.js";
import { checkoutAvailable } from "../routes/use-course-checkout.js";
import { products, ars } from "./cursos.js";
import { tiaLevelOneSamples, tiaLevelTwoSamples, tiaLevelThreeSamples, tiaDiagnosisSamples } from "../routes/course-tia-samples.js";
import { tiaPreviewAnchors } from "../routes/course-tia-links.js";
import { s7PurchaseIds } from "../tia-return.js";
import s7Simulator from "../assets/course-s7-simulator-es.webp";
import n1Cover from "../assets/tia-portal-nivel-1-guia.webp";
import n2Cover from "../assets/tia-portal-nivel-2-guia.webp";
import s7Cover from "../assets/manual-preview/manual-01.jpg";
import swCover from "../assets/solidworks-manual-preview/cover.webp";
import cadCover from "../assets/autocad-manual-preview/cover.webp";
import "./campana.css";
import CursoGuiado from "./CursoGuiado.jsx";

const campaigns = {
  n1: {
    label: "TIA Portal · Nivel 1",
    sample: tiaLevelOneSamples[1].path,
    extra: ["Marcha y paro", tiaLevelOneSamples[0].path],
    media: "tia-portal/temporizador-ton", seconds: 25, caption: "Lección 14 · Arranque con retardo",
    cover: n1Cover,
    features: ["23 lecciones interactivas", "6 módulos", "Guía PDF de 46 páginas"],
  },
  n2: {
    label: "TIA Portal · Nivel 2",
    sample: tiaLevelTwoSamples[0].path,
    extra: ["FB y DB de instancia", tiaLevelTwoSamples[1].path],
    media: "tia-portal/entradas-analogicas", seconds: 25, caption: "Lección 8 · De voltios a metros",
    cover: n2Cover,
    features: ["22 lecciones interactivas", "7 módulos", "Guía PDF de 44 páginas"],
  },
  n3: {
    label: "TIA Portal · Nivel 3",
    sample: tiaLevelThreeSamples[1].path,
    extra: ["De LAD a SCL", tiaLevelThreeSamples[0].path],
    media: "tia-portal/taller-nivel-3", seconds: 25, caption: "Lección 6 · Taladro automático",
    cover: "/images/tia-nivel-3/guia-1.webp",
    features: ["22 lecciones interactivas", "101 misiones", "Guía PDF de 35 páginas"],
  },
  diag: {
    label: "Diagnóstico · S7-1200 y S7-1500",
    sample: tiaDiagnosisSamples[0].path,
    extra: ["Falla en el turno de noche", tiaDiagnosisSamples[1].path],
    media: "diagnostico-tia-portal/led-cpu", seconds: 24, caption: "Lección 3 · Indicadores de la CPU",
    cover: "/images/diagnostico-tia-portal/guia-1.webp",
    features: ["20 lecciones interactivas", "98 misiones", "Guía PDF de 47 páginas"],
  },
  s7: {
    label: "STEP 7 Classic · S7-300/400",
    still: s7Simulator, caption: "Lección 1 · Cinta detenida",
    alt: "Vista del simulador con una CPU 313C-2 DP y una cinta detenida.",
    cover: s7Cover,
    features: ["26 lecciones interactivas", "140 misiones", "Manual en español de 186 páginas"],
    priceAnchor: s7PurchaseIds.es,
  },
  sw: {
    label: "SolidWorks · Nivel 1",
    media: "solidworks/brida", seconds: 27, caption: "Lección 20 · Modificar una brida",
    cover: swCover,
    features: ["6 módulos", "Ejercicios con soluciones", "Manual PDF de 222 páginas"],
    priceAnchor: "sw-compra",
  },
  cad: {
    label: "AutoCAD · Nivel 1",
    sample: "/muestras/autocad/taller#brida",
    extra: ["Ver las tres lecciones", "#lecciones"],
    media: "autocad/brida", seconds: 25, caption: "Lección 16 · Brida con chavetero",
    cover: cadCover,
    features: ["30 lecciones interactivas", "19 archivos DWG", "Manual PDF de 73 páginas"],
    priceAnchor: "ac-compra",
  },
};


function Workshop({ content, onPractice }) {
  const player = useRef(null);
  const [started, setStarted] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const src = content.media && "/videos/" + content.media;

  function play() {
    const video = player.current;
    if (!video) return;
    video.focus({ preventScroll: true });
    video.play().catch(() => setStarted(true));
  }

  return (
    <figure className="boj-camp-media">
      {content.still ? (
        <a href={content.still} target="_blank" rel="noopener noreferrer" onClick={() => onPractice()}
          aria-label="Ampliar la captura del simulador en otra pestaña" className="boj-camp-still">
          <img decoding="async" loading="lazy" src={content.still} width="1500" height="1060" alt={content.alt} />
          <span><Maximize2 size={16} aria-hidden="true" />Ampliar captura</span>
        </a>
      ) : (
        <div className="boj-camp-screen">
          <video src={src + ".mp4"} poster={src + ".webp"} ref={player} preload="none" playsInline
            controls={started} tabIndex={started ? 0 : -1} aria-label={content.caption}
            onPlay={() => setStarted(true)} onEnded={() => setStarted(false)}
            onError={() => setUnavailable(true)} />
          {unavailable ? (
            <p role="status">Video no disponible. Puedes abrir la muestra del curso.</p>
          ) : !started && (
            <button type="button" className="boj-camp-play" onClick={play} aria-label={"Reproducir " + content.caption}>
              <span><Play size={26} aria-hidden="true" fill="currentColor" /></span>
            </button>
          )}
        </div>
      )}
      <figcaption>
        <span>{content.caption}</span>
        {content.seconds && <time dateTime={"PT" + content.seconds + "S"}>0:{content.seconds}</time>}
      </figcaption>
    </figure>
  );
}


const levels=()=>import("./DemoNiveles.jsx");
const diagnostics=()=>import("./DemoDiagnosticos.jsx");
const design=()=>import("./DemoDiseno.jsx");
const loaders={
  n1:[()=>import("./DemoNivelUno.jsx"),()=>import("../routes/course-tia-content.js").then(m=>m.tiaLevelOne.es)],
  n2:[levels,()=>import("../routes/course-tia-level-two-content.js").then(m=>m.tiaLevelTwo.es)],
  n3:[levels,()=>import("../routes/course-tia-level-three-content.js").then(m=>m.tiaLevelThree.es)],
  diag:[diagnostics,()=>import("../routes/course-tia-diagnosis-content.js").then(m=>m.tiaDiagnosis.es)],
  s7:[diagnostics], sw:[design], cad:[design],
};

// The server and client resolve the same interactive exercise before rendering.
export async function loadLanding(id) {
  const [demo, copy]=loaders[id];
  const [{default:Demo},syllabus]=await Promise.all([demo(),copy?.()]);
  const content=campaigns[id];
  const course=products[id];
  function Landing() {
    const [search,setSearch]=useState("");
    const [checkout,setCheckout]=useState(null);
    const [open,setOpen]=useState(false);
    const url=path=>keepCampaignOnSite(path.startsWith("#")?course.url+path:path,search);
    const onPractice=()=>track("curso_muestra",{curso:course.slug,origen:"portada"});
    const onBuy=()=>{track("curso_compra_inicio",{curso:course.slug,origen:"portada"});setOpen(true)};
    useEffect(()=>{
      setSearch(window.location.search);
      const controller=new AbortController();
      async function load() {
        const config=await requestCourse("config",controller.signal,undefined,course.product);
        if(config?.mode!=="live" || !checkoutAvailable(config,course.feature,location.hostname))return;
        const { default:Form }=await import("./Compra.jsx");
        if(!controller.signal.aborted)setCheckout(()=>Form);
      }
      // Until the live seller is available the button points at the full course offer.
      load().catch(()=>{});
      return ()=>controller.abort();
    },[]);
    const Form=checkout;
    return <>
      <CursoGuiado id={id} url={url} content={content} onPractice={onPractice}
        onBuy={Form?onBuy:null} Demo={Demo} syllabus={syllabus}
        video={<Workshop content={content} onPractice={onPractice}/>}/>
      {open && Form && <Form course={course} amount={ars(course.ars)} close={()=>setOpen(false)}/>}
      <Analytics/>
    </>;
  }
  Landing.demoName=({n1:"DemoNivelUno",n2:"DemoNiveles",n3:"DemoNiveles",diag:"DemoDiagnosticos",s7:"DemoDiagnosticos",sw:"DemoDiseno",cad:"DemoDiseno"})[id];
  return Landing;
}
