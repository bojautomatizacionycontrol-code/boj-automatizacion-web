(() => {
  const sample = document.body.dataset.n1Sample;
  const samples = ["enclavamiento", "temporizador-ton"];
  if (!samples.includes(sample)) return;

  const key = "boj-tia-n1-visit";
  const maxVisits = 8;
  const ttl = 7 * 24 * 60 * 60 * 1000;
  const campaignKeys = ["utm_source", "utm_medium", "utm_campaign"];
  const campaignCode = /^[a-z][a-z0-9_-]{0,47}$/i;
  const visitCode = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
  const now = Date.now();
  // Use only the three campaign codes, never the raw query string or referrer.
  function campaignFrom(search) {
    const incoming = new URLSearchParams(search);
    const result = new URLSearchParams();
    for (const field of campaignKeys) {
      const values = incoming.getAll(field);
      if (values.length !== 1 || !campaignCode.test(values[0])) return "";
      result.set(field, values[0].toLowerCase());
    }
    return result.toString();
  }

  const trackingAllowed = navigator.globalPrivacyControl !== true && navigator.doNotTrack !== "1";
  // Mismo formato que src/tia-level-one-visit.js. Sin dependencias de la SPA.
  function readVisits() {
    let stored;
    try {
      stored = JSON.parse(localStorage.getItem(key));
    } catch {
      return [];
    }
    const others = Array.isArray(stored?.others) ? stored.others.slice(0, maxVisits - 1) : [];
    return [stored, ...others].filter(item =>
      typeof item?.visit === "string" && visitCode.test(item.visit) &&
      Number.isSafeInteger(item.firstOpened) && item.firstOpened <= now && now - item.firstOpened < ttl &&
      typeof item.campaign === "string" && item.campaign === campaignFrom(item.campaign)
    ).map(({ visit, firstOpened, campaign }) => ({ visit, firstOpened, campaign }));
  }

  const visits = trackingAllowed ? readVisits() : [];
  let tabVisit;
  try {
    if (trackingAllowed) tabVisit = globalThis.sessionStorage?.getItem(key);
  } catch { /* La sesión de pestaña es opcional. */ }
  const active = tabVisit ? visits.find(item => item.visit === tabVisit) : visits[0];
  const campaign = campaignFrom(location.search) || active?.campaign || "";
  const query = new URLSearchParams(location.search);
  const destinations = query.getAll("checkout");
  const impultiendaOrigin = destinations.length === 1 && destinations[0] === "impultienda";
  const legacyImpultiendaOrigin = destinations.length === 0 &&
    campaignFrom(location.search) === "utm_source=impultienda&utm_medium=referral&utm_campaign=tia_n1";
  const fromImpultienda = impultiendaOrigin || legacyImpultiendaOrigin;
  const samplePaths = new Set(samples.map(id => "/muestras/tia-portal/" + id));
  const coursePath = "/cursos/tia-portal";
  const storeOrigin = "https://bojautomatizacion.impultienda.ar";
  const transferKeys = [...campaignKeys, "utm_content", "utm_term", "utm_id"];
  const transferValue = /^[\p{L}\p{N}][\p{L}\p{N} _|.#()+-]{0,99}$/u;
  const transferred = new URLSearchParams();
  if (fromImpultienda) {
    for (const field of transferKeys) {
      const values = query.getAll(field);
      if (values.length === 1 && transferValue.test(values[0])) transferred.set(field, values[0]);
    }
  }
  globalThis.bojN1CampaignLinks = () => {
    if (!campaign && !fromImpultienda) return;
    for (const link of document.querySelectorAll('a[href^="/cursos/tia-portal"],a[href^="/muestras/tia-portal/"]')) {
      const url = new URL(link.href, location.origin);
      const isSample = samplePaths.has(url.pathname);
      if (url.origin !== location.origin || (!isSample && url.pathname !== coursePath)) continue;
      if (fromImpultienda && isSample) {
        const next = new URLSearchParams(transferred);
        next.set("checkout", "impultienda");
        link.setAttribute("href", url.pathname + "?" + next + url.hash);
      } else if (fromImpultienda && (url.hash === "#tia-compra" || url.hash === "#tia-muestra")) {
        const checkout = url.hash === "#tia-compra";
        const destination = new URL(checkout ? "/checkout" : "/#practicas", storeOrigin);
        destination.search = transferred.toString();
        link.setAttribute("href", destination.href);
        link.setAttribute("referrerpolicy", "no-referrer");
        if (checkout && link.firstChild?.nodeType === 3) {
          link.firstChild.textContent = "Comprar Nivel 1 en Impultienda ";
        }
      } else if (campaign) {
        link.setAttribute("href", url.pathname + "?" + campaign + url.hash);
      }
    }
  };
  globalThis.bojN1CampaignLinks();

  if (!trackingAllowed || typeof globalThis.crypto?.randomUUID !== "function") return;
  const journey = visits.find(item => item.campaign === campaign) ?? {
    visit: globalThis.crypto.randomUUID(),
    firstOpened: now,
    campaign,
  };
  try {
    const others = visits.filter(item => item.campaign !== campaign).slice(0, maxVisits - 1);
    localStorage.setItem(key, JSON.stringify({ ...journey, others }));
  } catch {
    // Without a stored visit code the checkout cannot join this opening.
    return;
  }
  try {
    globalThis.sessionStorage?.setItem(key, journey.visit);
  } catch { /* La sesión de pestaña es opcional. */ }

  const body = JSON.stringify({ visit: journey.visit, sample, ...Object.fromEntries(new URLSearchParams(campaign)) });
  fetch("/api/tia?action=sample-open", {
    method: "POST", headers: { "Content-Type": "application/json" }, body,
    credentials: "same-origin", cache: "no-store", redirect: "error",
    referrerPolicy: "no-referrer", keepalive: true,
  }).catch(() => {
    // Measurement must never interrupt the practice.
  });
})();
