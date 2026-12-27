import { bios } from "../tia-social-entry.js";

export function legacyTiaBioPath({ pathname, hash, search }, referrer, userAgent) {
  if (pathname !== "/" || !/^#\/inicio(?:\?[^#]*)?$/.test(hash)) return null;
  // document.referrer llega normalizado. Exigir el dominio completo evita aceptar URL de terceros.
  const host = /^https:\/\/(?:[\w-]+\.)*(?:(instagram|tiktok)\.com|linktr\.ee)(?:[/?#]|$)/.exec(referrer);
  if (referrer && !host) return null;
  const source = host?.[1] || (/\bInstagram[ /]\d/i.test(userAgent) ? "instagram"
    : /\b(?:TikTok[ /]|musical_ly_|trill_)\d/i.test(userAgent) ? "tiktok" : host && "linktree");
  if (!source) return null;
  const campaign = new URLSearchParams({ utm_source: source, utm_medium: "organic_social", utm_campaign: bios[source] });
  // Respetar otras campañas, incluso si las etiquetas vienen dentro del hash.
  for (const query of [search, hash.slice("#/inicio".length)]) {
    for (const [key, value] of new URLSearchParams(query)) {
      if (/^utm_/i.test(key) && campaign.get(key) !== value) return null;
    }
  }
  // La URL solo contiene constantes públicas. No se copia el referente ni ningún identificador.
  return "/cursos/tia-portal?" + campaign;
}
