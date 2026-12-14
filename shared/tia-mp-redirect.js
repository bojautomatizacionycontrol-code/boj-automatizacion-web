const endpoint = "https://www.mercadopago.com.ar/checkout/v1/redirect";

// Orders can supply a preference alongside the order ID in production.
// Keep both identifiers intact and apply the same allowlist on Vercel and in the browser.
export function mercadoPagoRedirect(value, mode) {
  if ((mode !== "live" && mode !== "test") || typeof value !== "string" ||
      !value.startsWith(endpoint + "?") || value.includes("#")) return null;
  const params = new URL(value).searchParams;
  const order = params.get("order_id");
  if (!/^ORD[A-Z0-9]{12,61}$/.test(order) || order.startsWith("ORDTST") !== (mode === "test")) return null;
  const preference = params.get("pref_id");
  if (params.size !== (preference === null ? 1 : 2)) return null;
  if (preference !== null && !/^[A-Za-z0-9_-]{1,128}$/.test(preference)) return null;
  return endpoint + "?order_id=" + order + (preference === null ? "" : "&pref_id=" + preference);
}
