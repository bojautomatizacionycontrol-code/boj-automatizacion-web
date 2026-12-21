import { mac } from "./mercadopago.js";
import { materialKinds } from "./materials.js";
import { mailCourse, ticket } from "./mail.js";

// The Worker signs each required link. Vercel keeps its provider key and renders
// the mail from structured data. Neither side needs the other's signing key.
export function createRelayMailer({config, secret, fetchImpl = fetch}) {
  const course = mailCourse(config.product);
  return async (key, _message, {orders,time}) => {
    if (!key.startsWith(course.id + "-") || !orders.length || orders.length > course.levels.length ||
        orders.some(o => !course.levels.includes(o.level))) throw Error("Pedido de otro curso");
    const owner = key.includes("-notified_at-");
    const items = orders.map(o => ({
      id:o.id, level:o.level,
      ...(owner ? {payment_id:o.payment_id, amount:o.amount} : Object.fromEntries(
        materialKinds(o.level).map(file => [file,ticket(o,file,time+604800000,config)])
      )),
    }));
    const payload = JSON.stringify({product:course.id, mode:config.mode, downloadOrigin:config.downloadOrigin, key, time, items,
      email:orders[0].email, ...(owner ? {} : {name:orders[0].name})});
    const timestamp = String(Date.now());
    const response = await fetchImpl(config.origin + "/api/" + course.id + "-delivery",{
      method:"POST", redirect:"manual", signal:AbortSignal.timeout(14000),
      headers:{"content-type":"application/json","x-boj-time":timestamp,
        "x-boj-signature":mac(secret,timestamp+"."+payload)},
      body:JSON.stringify({payload}),
    });
    if (!response.ok || (await response.json()).ok !== true) throw Error("Correo pendiente");
  };
}
