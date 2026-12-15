import { tiaLevelTwoAnchor } from "../content.js";
import { tiaPortalResourcePath, tiaV20DownloadAnchor } from "./tia-portal-links.js";

export const coursePriceAction = {
  es: "Precio y formas de pago",
  en: "Price and payment options",
  pt: "Preço e formas de pagamento",
};

const tiaV20Path = `${tiaPortalResourcePath}#${tiaV20DownloadAnchor}`;
export const tiaV20Resources = {
  es: { path: tiaV20Path, lang: "es", label: "Descargas de TIA Portal V20" },
  en: { path: tiaV20Path, lang: "es", label: "TIA Portal V20 downloads (Spanish)" },
  pt: { path: tiaV20Path, lang: "es", label: "Downloads do TIA Portal V20 (em espanhol)" },
};

export const tiaPreviewAnchors = {
  sample: "tia-muestra",
  program: "tia-temario",
  purchase: "tia-comprar",
  pdf: "tia-pdf",
  levelTwo: tiaLevelTwoAnchor,
};

export function getTiaCheckoutUrl(value) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.origin !== "https://pay.hotmart.com" || url.pathname === "/" || url.username || url.password) return null;
    return url.href;
  } catch {
    return null;
  }
}
