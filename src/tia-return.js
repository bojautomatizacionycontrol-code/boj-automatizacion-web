import { readCampaign } from "./marketing-attribution.js";
import { getRouteFamily } from "./routes/route-families.js";

export const s7PurchaseIds = Object.freeze({ es: "curso-s7-compra", en: "en-course-purchase", pt: "pt-compra-curso" });

let pending;

export function orderFromSearch(search) {
  const ids = new URLSearchParams(search).getAll("pedido");
  return ids.length === 1 && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(ids[0]) ? ids[0] : null;
}

// Run before mounting analytics or fetching the course. Keep the opaque order
// reference only in memory. The payment status always comes from BOJ's API.
export function prepareTiaReturn({ location, history }) {
  const path = location.pathname.replace(/\/$/, "");
  const family = getRouteFamily(path);
  const solidworks = family === "courseSolidworks";
  const s7 = family === "courseS7";
  const autocad = family === "courseAutocad";
  const zero = family === "courseLevelZero";
  if (!solidworks && !s7 && !autocad && !zero && !["courseTia", "courseTiaLevelTwo", "courseTiaLevelThree", "courseTiaDiagnosis"].includes(family)) return;
  const params = new URLSearchParams(location.search);
  if (!["pedido", "payment_id", "order_id", "external_reference", "collection_id"].some(key => params.has(key))) return;
  const campaign = readCampaign(location.search);
  const language = path.startsWith("/en/") ? "en" : path.startsWith("/pt/") ? "pt" : "es";
  const anchor = zero ? "#precio" : s7 ? "#" + s7PurchaseIds[language] : solidworks ? "#sw-compra" : autocad ? "#ac-compra" : "#tia-compra";
  history.replaceState(history.state, "", path + (campaign ? "?" + campaign : "") + anchor);
  pending = { path, order: orderFromSearch(params) };
}

export function takeTiaReturn(pathname) {
  const payment = pending;
  pending = undefined;
  return payment?.path === pathname.replace(/\/$/, "") ? payment : undefined;
}
