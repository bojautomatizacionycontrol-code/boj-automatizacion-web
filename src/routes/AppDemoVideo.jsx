import { useEffect, useState } from "react";
import { Play } from "lucide-react";
import CourseWorkshop from "../components/CourseWorkshop.jsx";

const copy = {
  es: {
    label: "Demostración en video",
    title: "Diagnóstico de una ET 200 en PROFIBUS",
    intro: "Sigue al técnico desde los LED de la CPU hasta la comprobación de los 24 V en campo.",
    play: "Ver el diagnóstico en video",
    video: "Caso simulado en BOJ S7-PLC PRO",
    chaptersLabel: "Capítulos",
    chapters: ["LED de la CPU", "HW Config", "Medición"],
  },
  en: {
    label: "Video demo",
    title: "Troubleshooting an ET 200 on PROFIBUS",
    intro: "Follow the technician from the CPU LEDs to the 24 V supply check.",
    play: "Watch the diagnosis",
    video: "Simulated case · English subtitles",
    chaptersLabel: "Chapters",
    chapters: ["CPU LEDs", "HW Config", "Measurement"],
  },
  pt: {
    label: "Demonstração em vídeo",
    title: "Diagnóstico de uma ET 200 em PROFIBUS",
    intro: "Acompanhe o técnico desde os LEDs da CPU até a verificação dos 24 V em campo.",
    play: "Ver o diagnóstico em vídeo",
    video: "Caso simulado · Legendas em português",
    chaptersLabel: "Capítulos",
    chapters: ["LEDs da CPU", "HW Config", "Medição"],
  },
};

export function AppDemoLink({ language }) {
  function playFromCover(event) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const player = document.querySelector(".app-demo-module video");
    // The anchor still takes the visitor to the inline play button if playback is declined.
    player?.play().catch(() => {});
  }

  return (
    <a className="app-demo-play" href="#video" onClick={playFromCover}>
      <Play size={17} fill="currentColor" aria-hidden="true" />
      {copy[language].play}
      <time dateTime="PT1M1S">1:01</time>
    </a>
  );
}

export default function AppDemoVideo({ language }) {
  const [portrait, setPortrait] = useState(false);

  useEffect(() => {
    const screen = window.matchMedia("(max-width: 600px) and (orientation: portrait)");
    function chooseFormat() {
      // Keep playback and the current position when the phone is rotated.
      if (!document.querySelector(".app-demo-module video")?.played.length) setPortrait(screen.matches);
    }
    chooseFormat();
    screen.addEventListener("change", chooseFormat);
    return () => screen.removeEventListener("change", chooseFormat);
  }, []);

  return (
    <div className="app-demo-module mock-home-container">
      <CourseWorkshop
        prefix="app"
        playerId="video"
        copy={copy[language]}
        media={portrait ? "/videos/boj-s7-plc/et200-mobile" : "/videos/boj-s7-plc/et200"}
        duration={61}
        chapterStarts={[0, 22, 36]}
        tracks={
          <>
            <track kind="subtitles" src="/videos/boj-s7-plc/et200-en.vtt" srcLang="en" label="English" default={language === "en"} />
            <track kind="subtitles" src="/videos/boj-s7-plc/et200-pt.vtt" srcLang="pt" label="Português" default={language === "pt"} />
          </>
        }
      />
    </div>
  );
}
