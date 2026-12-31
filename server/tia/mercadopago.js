import { solidworksPath } from "../../shared/solidworks.js";
import { autocadLevel, autocadName, diagnosisLevel, diagnosisName, s7Level, s7Name, zeroLevel, zeroName } from "../../shared/tia-prices.js";
import { tiaDiagnosisPaths, routeFamilies } from "../../src/routes/route-families.js";
import { Buffer } from "node:buffer";
import { createHmac, timingSafeEqual } from "node:crypto";

export const validId = id => typeof id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id);
const orderId = id => typeof id === "string" && /^ORD[A-Z0-9]{12,61}$/.test(id);
const inMode = (id, mode) => orderId(id) && id.startsWith("ORDTST") === (mode !== "live");
export const mac = (key, message) => createHmac("sha256", key).update(message).digest("hex");
export function same(a, b) {
  return typeof a === "string" && typeof b === "string" && !!a &&
    Buffer.byteLength(a) === Buffer.byteLength(b) && timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

export function signedId(query, headers, key, now = Date.now()) {
  const id = query.get("data.id");
  const request = headers["x-request-id"];
  if (!orderId(id) || query.getAll("data.id").length !== 1 || !/^[\w-]{1,150}$/.test(request || "")) return null;
  const parts = String(headers["x-signature"] || "").split(",").map(v => v.trim().split("="));
  if (parts.filter(([k])=>k==="ts").length!==1 || parts.filter(([k])=>k==="v1").length!==1) return null;
  const { ts, v1 } = Object.fromEntries(parts);
  if (!/^(?:\d{10}|\d{13})$/.test(ts || "") || !/^[a-f0-9]{64}$/.test(v1 || "")) return null;
  const stamped = Number(ts) * (ts.length === 10 ? 1000 : 1);
  if (Math.abs(now - stamped) > 300000) return null;
  // MP documents lowercase manifests for alphanumeric data.id. Some SDKs use
  // the original case. Both map to the very same, strictly uppercase order ID.
  const verify=value=>same(v1,mac(key,"id:"+value+";request-id:"+request+";ts:"+ts+";"));
  return verify(id.toLowerCase()) || verify(id) ? id : null;
}

export function coursePath(level, language = "es") {
  const lang = ["en", "pt"].includes(language) ? language : "es";
  if (level === diagnosisLevel) return tiaDiagnosisPaths[lang];
  if (level === zeroLevel) return routeFamilies.courseLevelZero[0];
  if (level === autocadLevel) return routeFamilies.courseAutocad[{ es: 0, en: 1, pt: 2 }[lang]];
  if (level === s7Level) return routeFamilies.courseS7[{ es: 0, en: 1, pt: 2 }[lang]];
  const path = {es:"/cursos/", en:"/en/courses/", pt:"/pt/cursos/"}[lang] + "tia-portal";
  return level === 1 ? path : path + (lang === "en" ? "-level-" : "-nivel-") + level;
}

export function checkoutOrder(order, language, origin, mode, product = "tia") {
  const sw = product === "solidworks";
  if (sw && order.level !== 1) throw new Error("Nivel de SolidWorks inválido");
  const autocad = order.level === autocadLevel;
  const zero = order.level === zeroLevel;
  const back = origin + (sw ? solidworksPath(language) : coursePath(order.level,language)) + "?pedido=" + order.id + (zero ? "#precio" : autocad ? "#ac-compra" : "");
  const price=order.amount.toFixed(2);
  const diagnosis = order.level === diagnosisLevel;
  const title = zero ? zeroName : autocad ? autocadName : sw ? "SolidWorks · Nivel 1" : order.level === s7Level ? s7Name : diagnosis ? diagnosisName : "TIA Portal · Nivel " + order.level;
  const description = sw ? "SolidWorks · Nivel 1, taller de 30 lecciones, manual PDF y prácticas"
    : zero ? zeroName + " · 59 lecciones interactivas, proyecto de práctica y certificado al completar las evaluaciones"
    : autocad ? autocadName + " · Taller de 30 lecciones, manual PDF y prácticas con archivos DWG"
    : order.level === s7Level ? s7Name + " · Simulador de 26 lecciones, manuales en español y portugués y proyecto de práctica"
    : diagnosis ? diagnosisName + " · 20 lecciones interactivas y guía PDF"
    : "Curso interactivo de TIA Portal Nivel " + order.level + " y guía de ejercicios en PDF";
  return {
    type:"online", processing_mode:"manual", external_reference:order.id, total_amount:price,
    payer:{email: mode==="test" ? "test_boj_pago@testuser.com" : order.email},
    items:[{title:"BOJ · " + title, quantity:1, unit_price:price}],
    description,
    config:{
      online:{success_url:back, failure_url:back, pending_url:back, auto_return:"approved"},
      payment_method:{max_installments:3,installments:{interest_free:{type:"none"}}},
    },
  };
}

// Compare exact decimal values, including when two transactions fund a single order.
function cents(value) {
  if (!/^\d{1,10}(?:\.\d{1,2})?$/.test(String(value))) return NaN;
  const [whole,part=""]=String(value).split(".");
  return Number(whole)*100+Number(part.padEnd(2,"0"));
}

export function matchesOrder(order, remote, {mode,collector,appId}) {
  return inMode(remote.id, mode) && remote.id === order.mp_order_id &&
    remote.type === "online" && remote.processing_mode === "manual" &&
    remote.external_reference===order.id && String(remote.user_id)===collector &&
    remote.currency==="ARS" && remote.country_code==="ARG" &&
    (remote.live_mode == null || remote.live_mode === (mode==="live")) &&
    (!appId || String(remote.integration_data?.application_id)===appId) &&
    cents(remote.total_amount)===order.amount*100;
}

export function paymentState(remote) {
  const payments=remote.transactions?.payments || [];
  const refunds=remote.transactions?.refunds || [];
  if (remote.status==="charged_back" || payments.some(p=>p.status==="charged_back")) return "charged_back";
  if ([remote,...payments].some(p=>p.status==="refunded" || p.status_detail==="partially_refunded" ||
      Number(p.refunded_amount)>0) || refunds.some(r=>r.status==="processed")) return "refunded";
  if (["canceled","cancelled","expired"].includes(remote.status)) return "cancelled";
  if (["failed","rejected"].includes(remote.status)) return "rejected";
  const accredited = o=>o.status==="processed" && o.status_detail==="accredited";
  const paid=payments.filter(accredited);
  const amount=cents(remote.total_amount);
  if (!accredited(remote) || !paid.length || paid.some(p=>!p.id || !(cents(p.amount)>0)) ||
     new Set(paid.map(p=>p.id)).size!==paid.length ||
     paid.reduce((v,p)=>v+cents(p.amount),0)!==amount || !(cents(remote.total_paid_amount)>=amount)) return "pending";
  return "approved";
}

export function buyerFinanced(method) {
  const free=method?.installments?.interest_free?.type;
  // Orders may omit installments_cost in both POST and GET. The explicit "none"
  // confirms that the merchant has not configured interest-free installments.
  const cost=method?.installments_cost;
  if (method?.max_installments!==3 || (free!=null && free!=="none") ||
      (cost!=null && cost!=="buyer") || (method?.installments?.interest_free?.values?.length ?? 0)>0) return false;
  return free==="none" || cost==="buyer";
}

export function createGateway({token,mode,collector,appId,fetchImpl = fetch}) {
  async function request(path, body) {
    const response = await fetchImpl("https://api.mercadopago.com/v1/orders" + path, {
      method:body ? "POST" : "GET", redirect:"manual", signal:AbortSignal.timeout(7500),
      headers:{Authorization:"Bearer " + token, "Content-Type":"application/json",
        ...(body ? {"X-Idempotency-Key":body.external_reference} : {})},
      body:body ? JSON.stringify(body) : undefined
    });
    if (!response.ok) throw new Error("Mercado Pago " + response.status);
    return response.json();
  }
  return {
    async start(body) {
      if (!validId(body.external_reference)) throw new Error("Pedido inválido");
      const data = await request("",body);
      const order={mp_order_id:data.id,id:body.external_reference,amount:Number(body.total_amount)};
      const valid=remote=>matchesOrder(order,remote,{mode,collector,appId}) && remote.status==="created";
      if (!valid(data)) throw new Error("La orden no coincide con las condiciones solicitadas");
      let method=data.config?.payment_method;
      if (method?.installments_cost == null || method?.max_installments == null) {
        if (method?.installments_cost==="seller" || method?.max_installments>3 ||
            ["list","range"].includes(method?.installments?.interest_free?.type)) throw new Error("Financiación incompatible");
        const verified=await request("/"+data.id);
        if (!valid(verified)) throw new Error("Orden inconsistente");
        method=verified.config?.payment_method;
      }
      if (!buyerFinanced(method)) throw new Error("No se confirmaron las condiciones de financiación");
      const url = new URL(data.checkout_url);
      if (url.origin!=="https://www.mercadopago.com.ar" || url.username || url.password || url.hash ||
          url.pathname!=="/checkout/v1/redirect" || url.searchParams.getAll("order_id").length!==1 ||
          url.searchParams.get("order_id")!==data.id) throw new Error("Destino de pago inválido");
      return {id:data.id,url:url.href};
    },
    async read(id) {
      if (!inMode(id,mode)) throw new Error("Orden inválida");
      const order = await request("/" + id);
      if (order.id!==id) throw new Error("Orden inconsistente");
      return order;
    },
  };
}
