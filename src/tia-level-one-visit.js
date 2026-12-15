import { readCampaign } from "./marketing-attribution.js";

const visitCode = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const ttl = 7 * 24 * 60 * 60 * 1000;

export function checkoutSampleVisit(browser, now = Date.now()) {
  if (browser.navigator.globalPrivacyControl === true || browser.navigator.doNotTrack === "1") return null;
  try {
    // The independent Level 1 lessons store only an opaque visit and campaign codes.
    const stored = JSON.parse(browser.localStorage.getItem("boj-tia-n1-visit"));
    if (!stored || typeof stored.visit !== "string" || !visitCode.test(stored.visit) || !Number.isSafeInteger(stored.firstOpened) ||
        stored.firstOpened > now || now - stored.firstOpened >= ttl || typeof stored.campaign !== "string") {
      return null;
    }
    const normalized = readCampaign(stored.campaign)?.toString() ?? "";
    if (stored.campaign !== normalized) return null;
    const current = readCampaign(browser.location.search);
    if (current && current.toString() !== stored.campaign) return null;
    return stored.visit;
  } catch {
    return null;
  }
}
