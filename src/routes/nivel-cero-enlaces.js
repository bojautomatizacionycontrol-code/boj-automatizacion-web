import { useEffect, useState } from "react";
import { keepCampaignOnSite } from "../marketing-attribution.js";

// BOJ · Hotmart 9522109. Activar solo cuando el checkout público muestre el curso a USD 29.
export const zeroHotmartActive = false;
export const zeroHotmartUrl = zeroHotmartActive ? "https://pay.hotmart.com/M109328792J" : "";
export const zeroSample = "/muestras/automatizacion-desde-cero/modulo-1";

export function useZeroSample() {
  const [url, setUrl] = useState(zeroSample);
  useEffect(() => {
    const update = () => setUrl(keepCampaignOnSite(zeroSample, window.location.search));
    update();
    window.addEventListener("popstate", update);
    return () => window.removeEventListener("popstate", update);
  }, []);
  return url;
}
