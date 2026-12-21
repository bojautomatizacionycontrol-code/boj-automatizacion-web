import { useState } from "react";
import { Play, X } from "lucide-react";
import AccessibleDialog from "../AccessibleDialog.jsx";

const copy = {
  es: {
    play: "Ver el diagnóstico en video",
    title: "Diagnóstico de una ET 200 en PROFIBUS",
    close: "Cerrar video",
    description: "Caso simulado en la versión web. El técnico registra los LED, verifica la estación en STEP 7 y comprueba el ramal de 24 V.",
  },
  en: {
    play: "Watch the diagnosis",
    title: "Troubleshooting an ET 200 on PROFIBUS",
    close: "Close video",
    description: "Simulated case in the Spanish web app with English subtitles. The technician checks the CPU LEDs, the station in STEP 7 and the 24 V branch.",
  },
  pt: {
    play: "Ver o diagnóstico em vídeo",
    title: "Diagnóstico de uma ET 200 em PROFIBUS",
    close: "Fechar vídeo",
    description: "Caso simulado na versão web em espanhol, com legendas em português. O técnico verifica os LEDs, a estação no STEP 7 e o ramal de 24 V.",
  },
};

export default function AppDemoVideo({ language }) {
  const [format, setFormat] = useState(null);
  const labels = copy[language];
  const portrait = format === "portrait";
  const media = portrait ? "/videos/boj-s7-plc/et200-mobile" : "/videos/boj-s7-plc/et200";
  const close = () => setFormat(null);

  function showVideo() {
    setFormat(window.matchMedia("(orientation: portrait)").matches ? "portrait" : "landscape");
  }

  return (
    <>
      <button className="app-demo-play" type="button" onClick={showVideo} aria-haspopup="dialog">
        <Play size={17} fill="currentColor" aria-hidden="true" />
        {labels.play}
        <time dateTime="PT1M1S">1:01</time>
      </button>
      <AccessibleDialog
        open={Boolean(format)}
        onClose={close}
        ariaLabel={labels.title}
        className="app-pro-lightbox"
        panelClassName={portrait ? "app-demo-player app-demo-player--portrait" : "app-demo-player"}
      >
        <header>
          <h2>{labels.title}</h2>
          <button type="button" onClick={close} data-dialog-initial-focus aria-label={labels.close}>
            <X size={23} aria-hidden="true" />
          </button>
        </header>
        <video
          aria-label={labels.title}
          aria-description={labels.description}
          src={`${media}.mp4`}
          poster={`${media}.webp`}
          controls
          playsInline
          autoPlay
          muted
        >
          <track kind="subtitles" src="/videos/boj-s7-plc/et200-en.vtt" srcLang="en" label="English" default={language === "en"} />
          <track kind="subtitles" src="/videos/boj-s7-plc/et200-pt.vtt" srcLang="pt" label="Português" default={language === "pt"} />
          <a href={`${media}.mp4`}>{labels.play}</a>
        </video>
      </AccessibleDialog>
    </>
  );
}
