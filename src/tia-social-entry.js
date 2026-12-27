import { readCampaign } from "./marketing-attribution.js";

const levelOne = "/cursos/tia-portal";
export const bios = { instagram: "tia_n1_bio_ig", tiktok: "tia_n1_bio_tt", linktree: "tia_n1_bio_linktree" };

// Las únicas campañas orgánicas que entran al simulador son las de los perfiles.
export function opensTiaSample(route, { search, hash }) {
  if (route !== levelOne || (hash && hash !== "#tia-muestra")) return false;
  const campaign = readCampaign(search);
  const medium = campaign?.get("utm_medium");
  return medium === "paid_social" || (
    medium === "organic_social" && bios[campaign.get("utm_source")] === campaign.get("utm_campaign")
  );
}
