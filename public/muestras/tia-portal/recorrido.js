(() => {
  const sample = document.body.dataset.n1Sample;
  const samples = ["enclavamiento", "temporizador-ton"];
  if (!samples.includes(sample)) return;

  const key = "boj-tia-n1-visit";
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
  let previous = null;
  try {
    if (trackingAllowed) {
      const stored = JSON.parse(localStorage.getItem(key));
      if (stored && typeof stored.visit === "string" && visitCode.test(stored.visit) && Number.isSafeInteger(stored.firstOpened) &&
          stored.firstOpened <= now && now - stored.firstOpened < ttl &&
          typeof stored.campaign === "string" && stored.campaign === campaignFrom(stored.campaign)) {
        previous = stored;
      }
    }
  } catch {
    // The sample and its links work without browser storage.
  }

  const campaign = campaignFrom(location.search) || previous?.campaign || "";
  const allowedLinks = new Set(["/cursos/tia-portal", ...samples.map(id => "/muestras/tia-portal/" + id)]);
  globalThis.bojN1CampaignLinks = () => {
    if (!campaign) return;
    for (const link of document.querySelectorAll('a[href^="/cursos/tia-portal"],a[href^="/muestras/tia-portal/"]')) {
      const url = new URL(link.href, location.origin);
      if (url.origin === location.origin && allowedLinks.has(url.pathname)) {
        link.setAttribute("href", url.pathname + "?" + campaign + url.hash);
      }
    }
  };
  globalThis.bojN1CampaignLinks();

  if (!trackingAllowed || typeof globalThis.crypto?.randomUUID !== "function") return;
  const journey = previous?.campaign === campaign ? previous : {
    visit: globalThis.crypto.randomUUID(),
    firstOpened: now,
    campaign,
  };
  try {
    localStorage.setItem(key, JSON.stringify(journey));
  } catch {
    // Without a stored visit code the checkout cannot join this opening.
    return;
  }

  const body = JSON.stringify({ visit: journey.visit, sample, ...Object.fromEntries(new URLSearchParams(campaign)) });
  fetch("/api/tia?action=sample-open", {
    method: "POST", headers: { "Content-Type": "application/json" }, body,
    credentials: "same-origin", cache: "no-store", redirect: "error",
    referrerPolicy: "no-referrer", keepalive: true,
  }).catch(() => {
    // Measurement must never interrupt the practice.
  });
})();
