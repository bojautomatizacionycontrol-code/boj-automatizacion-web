import { useEffect, useState } from "react";
import { keepCampaignOnSite } from "../marketing-attribution.js";
import { firstModules } from "../first-modules.js";
import "./FreeModule.css";

export default function ModuleDetails({ slug, language = "es", guided = false, onStart }) {
  const { count, topic, description } = firstModules[slug];
  const [progress, setProgress] = useState(0);
  const [query, setQuery] = useState(() => location.search);
  useEffect(() => {
    function update() {
      setQuery(location.search);
      try {
        const info = JSON.parse(localStorage.getItem("boj-m1-v1-" + slug));
        setProgress(info?.total === count && Number.isInteger(info.resueltas) &&
          info.resueltas >= 0 && info.resueltas <= count ? info.resueltas : 0);
      } catch { setProgress(0); }
    }
    update();
    window.addEventListener("pageshow", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("pageshow", update);
      window.removeEventListener("storage", update);
    };
  }, [slug, count]);
  const labels = {
    es: ["Módulo 1 gratis", "lecciones", "Empezar gratis", "Continuar", "Repasar", "Sin registro ni tarjeta", description],
    en: ["Free module 1", "lessons", "Start for free", "Continue", "Review", "No sign-up or card needed", "Explore the complete first module in Spanish in your browser."],
    pt: ["Módulo 1 grátis", "aulas", "Começar grátis", "Continuar", "Revisar", "Sem cadastro nem cartão", "Experimente todo o primeiro módulo em espanhol no navegador."],
  }[language];
  if (language !== "es") return (
    <a id="modulo-gratis" className="boj-free-translation" hrefLang="es" href={keepCampaignOnSite("/muestras/" + slug + "/modulo-1", query)}>
      {labels[0]} · {count} {labels[1]} {language === "en" ? "in Spanish" : "em espanhol"} →
    </a>
  );
  return (
    <div className={"boj-free" + (guided ? " boj-free--guided" : "")} id="modulo-gratis">
      <div className="boj-free-copy">
        <div className="boj-free-tag">{labels[0]} · {count} {labels[1]}</div>
        <h2 lang="es">{topic}</h2>
        <p>{labels[6]}</p>
      </div>
      <div className="boj-free-actions">
        <a onClick={onStart} hrefLang="es" href={keepCampaignOnSite("/muestras/" + slug + "/modulo-1", query)}>
          {labels[progress === count ? 4 : progress ? 3 : 2]} →
        </a>
        <small>{progress ? progress + " / " + count + " " + labels[1] : labels[5]}</small>
      </div>
    </div>
  );
}
