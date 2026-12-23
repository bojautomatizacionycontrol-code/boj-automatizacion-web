import { readCampaign } from "./marketing-attribution.js";

const visitCode = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const ttl = 7 * 24 * 60 * 60 * 1000;
const key = "boj-tia-n1-visit";
const maxVisits = 8;

// El recorrido activo conserva el formato anterior. Los demás se guardan sin
// anidar su historial. Mantener en sincronía con el HTML autónomo (recorrido.js).
function readVisits(browser, now) {
  let stored;
  try {
    stored = JSON.parse(browser.localStorage.getItem(key));
  } catch {
    return [];
  }
  const others = Array.isArray(stored?.others) ? stored.others.slice(0, maxVisits - 1) : [];
  return [stored, ...others].filter(item =>
    typeof item?.visit === "string" && visitCode.test(item.visit) &&
    Number.isSafeInteger(item.firstOpened) && item.firstOpened <= now && now - item.firstOpened < ttl &&
    typeof item.campaign === "string" && item.campaign === (readCampaign(item.campaign)?.toString() ?? "")
  ).map(({ visit, firstOpened, campaign }) => ({ visit, firstOpened, campaign }));
}

function currentCampaign(browser, visits) {
  const current = readCampaign(browser.location.search);
  if (current) return current.toString();
  try {
    const tabVisit = browser.sessionStorage?.getItem(key);
    // Una pestaña vencida no debe adoptar el anuncio de otra pestaña.
    if (tabVisit) return visits.find(item => item.visit === tabVisit)?.campaign ?? "";
  } catch {
    // Si se bloquea el almacenamiento de sesión se puede usar la última visita.
  }
  return visits[0]?.campaign ?? "";
}

export function checkoutSampleVisit(browser, now = Date.now()) {
  if (browser.navigator.globalPrivacyControl === true || browser.navigator.doNotTrack === "1") return null;
  try {
    const visits = readVisits(browser, now);
    const campaign = currentCampaign(browser, visits);
    return visits.find(item => item.campaign === campaign)?.visit ?? null;
  } catch {
    return null;
  }
}

// Conserva el mismo recorrido en la práctica, las lecciones y el pago de Nivel 1.
// La actividad del motor nunca depende de que se permita o se consiga medir.
export function createMotorTracking(browser) {
  const sent = new Set();
  return function record(step) {
    if (!["view", "start", "complete"].includes(step)) return;
    try {
      if (browser.navigator.globalPrivacyControl === true || browser.navigator.doNotTrack === "1") return;
      const now = Date.now();
      const visits = readVisits(browser, now);
      const campaign = currentCampaign(browser, visits);
      const journey = visits.find(item => item.campaign === campaign) ??
        { visit: browser.crypto.randomUUID(), campaign, firstOpened: now };
      const { visit } = journey;
      const others = visits.filter(item => item.campaign !== campaign).slice(0, maxVisits - 1);
      browser.localStorage.setItem(key, JSON.stringify({ ...journey, others }));
      try {
        browser.sessionStorage?.setItem(key, visit);
      } catch { /* La sesión de pestaña es opcional. */ }
      const eventKey = visit + ":" + step;
      if (sent.has(eventKey)) return;
      const data = { visit, sample: "motor-" + step, ...Object.fromEntries(new URLSearchParams(campaign)) };
      sent.add(eventKey);
      browser.fetch("/api/tia?action=sample-open", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
        credentials: "same-origin", cache: "no-store", redirect: "error", referrerPolicy: "no-referrer", keepalive: true,
      }).then(response => {
        if (!response.ok) sent.delete(eventKey);
      }).catch(() => sent.delete(eventKey));
    } catch {
      // Privacidad, almacenamiento desactivado o navegador sin UUID seguro.
    }
  };
}
