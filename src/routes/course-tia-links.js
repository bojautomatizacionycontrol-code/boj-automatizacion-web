import { tiaLevelTwoAnchor } from "../content.js";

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
