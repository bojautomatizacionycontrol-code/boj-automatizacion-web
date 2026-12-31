import { mercadoPagoRedirect } from "../shared/tia-mp-redirect.js";
import { isIP } from "node:net";
import { httpAdapter } from "../server/tia/service.js";
import { validId } from "../server/tia/mercadopago.js";
import { readSampleOpen } from "../server/tia/funnel.js";
import { prices, zeroBaseArs, zeroLaunchArs, zeroLevel, zeroPriceAt } from "../shared/tia-prices.js";

const productionOrigin = "https://www.bojautomatizacion.com";
const downloadOrigin = "https://descargas.bojautomatizacion.com";

function isOrigin(value) {
  if (typeof value !== "string" || !/^https:\/\/[a-z0-9.-]+$/.test(value)) return false;
  try {
    const { origin, hostname } = new URL(value);
    return value === origin && hostname.length <= 253 && !isIP(hostname) &&
      hostname.split(".").every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label));
  } catch {
    return false;
  }
}

const error = code => ({ code, data: { error: "No fue posible completar la solicitud." } });

// Only return the fields used by the page. A worker response cannot supply cookies,
// redirect the proxy or expose the private download or test inbox through this route.
function publicData(action, data, mode) {
  if (!data || typeof data !== "object" || Array.isArray(data)) return null;
  if (action === "config") return data.mode === mode ? {
    mode, ...(data.diagnosis === true ? { diagnosis: true } : {}), ...(data.s7 === true ? { s7: true } : {}),
    ...(data.autocad === true ? { autocad: true } : {}),
    ...(data.zero === true ? { zero: true } : {}),
    ...(data.zero === true && Number.isSafeInteger(data.zeroNow) && data.zeroNow > 0 && data.zeroArs === zeroPriceAt(data.zeroNow)
      ? { zeroNow: data.zeroNow, zeroArs: data.zeroArs } : {}),
  } : null;
  if (action === "recover" || action === "sample-open") return data.ok === true ? { ok: true } : null;
  if (action === "status") {
    const { level, status, delivery } = data;
    if (!Number.isInteger(level) || !Object.hasOwn(prices, level) || !["pending", "sent"].includes(delivery) ||
        !["pending", "approved", "rejected", "cancelled", "refunded", "charged_back"].includes(status)) return null;
    return { level, status, delivery };
  }
  const url = mercadoPagoRedirect(data.url, mode);
  return url ? { url } : null;
}

export function configure(env, fetchImpl = fetch, product = "tia") {
  const sw = product === "solidworks";
  const prefix = sw ? "SW_" : "TIA_";
  const mode = env[prefix+"MODE"], origin = env[prefix+"ORIGIN"];
  const worker = env[prefix+"WORKER_ORIGIN"], secret = env[prefix+"PROXY_SECRET"];
  if (sw && (worker === env.TIA_WORKER_ORIGIN || secret === env.TIA_PROXY_SECRET ||
      !/^https:\/\/boj-sw-[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev$/.test(worker) ||
      !env.SW_MAIL_SECRET || env.SW_MAIL_SECRET.length < 32 || [env.TIA_MAIL_SECRET, env.TIA_PROXY_SECRET, secret].includes(env.SW_MAIL_SECRET) ||
      secret === env.TIA_MAIL_SECRET ||
      (mode === "test" && !/^[^@\s,;<>]+@[^@\s,;<>]+\.[a-z]{2,}$/i.test(env.SW_TEST_EMAIL || "")) ||
      !env.RESEND_API_KEY || !env.CONTACT_FROM_EMAIL || !/^[^@\s,;<>]+@[^@\s,;<>]+\.[a-z]{2,}$/i.test(env.SW_SELLER_EMAIL || ""))) return null;
  if (!["live", "test"].includes(mode) || (mode === "live") !== (env.VERCEL_ENV === "production")) return null;
  if (!isOrigin(origin) || (mode === "live") !== (origin === productionOrigin)) return null;
  if (!isOrigin(worker) || (worker !== downloadOrigin && !worker.endsWith(".workers.dev"))) return null;
  if (typeof secret !== "string" || !/^[\x21-\x7e]{32,}$/.test(secret)) return null;

  return async function proxy({ method, query, headers, body, ip }) {
    const action = query.get("action");
    if (query.getAll("action").length !== 1) return error(400);
    if (!["config", "status", "checkout", "recover", "sample-open"].includes(action) ||
        (sw && action === "sample-open")) return error(404);
    const lookup = action === "status" && method === "POST";
    const post = action === "checkout" || action === "recover" || action === "sample-open" || lookup;
    if (method !== (post ? "POST" : "GET")) return error(405);
    if (query.size !== (action === "status" && !lookup ? 2 : 1)) return error(400);

    const target = new URL(sw ? "/api/solidworks" : "/api/tia", worker);
    target.searchParams.set("action", action);
    if (action === "status") {
      const order = lookup ? body?.order : query.get("order");
      if (!validId(order)) return error(400);
      if (!lookup) target.searchParams.set("order", order);
    }
    let payload;
    if (post) {
      if (headers.origin !== origin || !/^application\/json(?:\s*;|$)/i.test(headers["content-type"] || "")) return error(403);
      if (!body || typeof body !== "object" || Array.isArray(body) || JSON.stringify(body).length > 2048) return error(400);
      const { level, language, name, email } = body;
      if (sw && action === "checkout" && level !== 1) return error(400);
      if (action === "sample-open") {
        const sampleOpen = readSampleOpen(body);
        if (!sampleOpen) return error(400);
        payload = JSON.stringify(sampleOpen);
      } else if (action === "checkout") {
        const visit = !sw && level === 1 && validId(body.visit) ? body.visit : undefined;
        const expectedAmount = !sw && level === zeroLevel ? body.expectedAmount : undefined;
        if (expectedAmount !== undefined && ![zeroLaunchArs, zeroBaseArs].includes(expectedAmount)) return error(400);
        payload = JSON.stringify({ level, language, name, email, visit, expectedAmount });
      } else {
        payload = JSON.stringify(lookup ? { order: body.order } : { email });
      }
    }

    try {
      const response = await fetchImpl(target.href, {
        method, redirect: "error", cache: "no-store", signal: AbortSignal.timeout(20000),
        headers: {
          authorization: "Bearer " + secret, origin, "content-type": "application/json",
          "x-boj-mode": mode, "x-boj-ip": isIP(ip) ? ip : "0.0.0.0",
        },
        body: payload,
      });
      if (response.status === 409 && !sw && action === "checkout" && body.level === zeroLevel &&
          (await response.json())?.error === "price_changed") return { code: 409, data: { error: "price_changed" } };
      if (!response.ok) return error([400, 403, 404, 405, 429].includes(response.status) ? response.status : 503);
      const data = publicData(action, await response.json(), mode);
      if (sw && action === "status" && data?.level !== 1) return error(503);
      return data ? { code: 200, data } : error(503);
    } catch {
      return error(503);
    }
  };
}

export default httpAdapter(configure(process.env));
