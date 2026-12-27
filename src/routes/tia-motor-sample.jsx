import { useEffect, useRef } from "react";
import { prices } from "../../shared/tia-prices.js";
import { tiaLevelOnePrice } from "../content.js";
import TiaMotorPractice from "../components/TiaMotorPractice.jsx";
import { keepCampaignOnSite } from "../marketing-attribution.js";
import { createMotorTracking } from "../tia-level-one-visit.js";
import { tiaPreviewAnchors as anchors } from "./course-tia-links.js";

export default function MotorSample({ samples, campaignSearch, localCheckout }) {
  const section = useRef(null);
  const tracker = useRef(null);
  function record(step) {
    tracker.current ??= createMotorTracking(window);
    tracker.current(step);
  }

  useEffect(() => {
    const controls = section.current.querySelector(".tia-motor-controls");
    if (!controls || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= 0.75 && document.visibilityState === "visible") {
        record("view");
        observer.disconnect();
      }
    }, { threshold: 0.75 });
    const observe = () => {
      observer.disconnect();
      if (document.visibilityState === "visible") observer.observe(controls);
    };
    observe();
    document.addEventListener("visibilitychange", observe);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", observe);
    };
  }, [campaignSearch]);

  return (
    <div ref={section}>
      <TiaMotorPractice
        lessonHref={keepCampaignOnSite(samples[0].path, campaignSearch)}
        timerHref={keepCampaignOnSite(samples[1].path, campaignSearch)}
        priceHref={`#${anchors.purchase}`}
        localPrice={localCheckout ? "ARS " + prices[1].toLocaleString("es-AR") : null}
        internationalPrice={tiaLevelOnePrice}
        onStart={() => record("start")}
        onComplete={() => record("complete")}
      />
    </div>
  );
}
