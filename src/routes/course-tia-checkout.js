export function checkoutDestination(value, mode, origin) {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const url = new URL(value, origin);
    if (url.username || url.password) return null;
    if (mode === "demo") {
      if (url.origin !== origin || !/^https?:$/.test(url.protocol) || url.search || url.hash) return null;
      return /^\/simulador\/ORDTST[A-Z0-9]{12,61}$/.test(url.pathname) ? url.href : null;
    }
    if (mode !== "live" && mode !== "test") return null;
    const redirect = "https://www.mercadopago.com.ar/checkout/v1/redirect";
    if (!value.startsWith(redirect + "?") || url.origin + url.pathname !== redirect || value.includes("#")) return null;
    const id = url.searchParams.get("order_id");
    if (url.searchParams.size !== 1 || !/^ORD[A-Z0-9]{12,61}$/.test(id) || id.startsWith("ORDTST") !== (mode === "test")) return null;
    return redirect + "?order_id=" + id;
  } catch {
    return null;
  }
}

export function demoInbox(value, origin) {
  if (typeof value !== "string" || !value.startsWith(origin + "/buzon/")) return null;
  return /^[a-f0-9]{64}$/.test(value.slice((origin + "/buzon/").length)) ? value : null;
}

export function paymentResult({ status, delivery } = {}) {
  switch (status) {
    case "approved": return delivery === "sent" ? "sent" : "sending";
    case "pending": return "pending";
    case "cancelled":
    case "rejected": return "declined";
    case "refunded":
    case "charged_back": return "reversed";
    default: return "unknown";
  }
}

export async function requestTia(action, signal, data) {
  const request = data
    ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }
    : {};
  const controller = new AbortController();
  const abort = () => controller.abort();
  const timeout = setTimeout(abort, data ? 25000 : 15000);
  signal.addEventListener("abort", abort);
  try {
    const response = await fetch("/api/tia?action=" + action, {
      ...request, signal: controller.signal, cache: "no-store", redirect: "error", referrerPolicy: "origin",
    });
    if (!response.ok) throw new Error(response.status === 429 ? "rate" : "error");
    return await response.json();
  } finally {
    signal.removeEventListener("abort", abort);
    clearTimeout(timeout);
  }
}
