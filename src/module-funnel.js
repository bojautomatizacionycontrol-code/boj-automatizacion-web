// A session flag connects the free module CTA with a return to this same tab.
// It is not an order ID or an entitlement. The API alone confirms a payment.
const courses = ["", "tia-portal", "tia-portal-nivel-2", "tia-portal-nivel-3",
  "diagnostico-tia-portal", "s7-300-400", "autocad"];
export function moduleStep(browser, product, level, mode, stage, now = Date.now()) {
  const curso = product === "solidworks" && level === 1 ? "solidworks" :
    product === "tia" ? courses[level] : null;
  if (!curso || mode !== "live" || !["pago_inicio", "pago_aprobado"].includes(stage)) return;
  try {
    if (browser.navigator.globalPrivacyControl || browser.navigator.doNotTrack === "1") return;
    const key = "boj-m1-out-" + curso;
    const data = JSON.parse(browser.sessionStorage.getItem(key));
    if (!Number.isSafeInteger(data?.time) || data.time > now || now - data.time > 86400000) {
      browser.sessionStorage.removeItem(key);
      return;
    }
    if (stage === "pago_inicio") {
      browser.sessionStorage.setItem(key, JSON.stringify({ time: now, stage }));
    } else {
      if (data.stage !== "pago_inicio") return;
      browser.sessionStorage.removeItem(key);
    }
    browser.va?.("event", { name: "m1_" + stage, data: { curso, canal: "boj" } });
  } catch {
    // A browser without storage or analytics must still complete the purchase.
  }
}
