import { arsPerUsd } from "./tia-prices.js";

export const solidworksPrice = 29 * arsPerUsd;

export function solidworksPath(language) {
  const base = language === "pt" ? "/pt/cursos/" : language === "en" ? "/en/courses/" : "/cursos/";
  return base + "solidworks";
}
