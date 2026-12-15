import { mac, same, validId } from "./mercadopago.js";
import { diagnosisLevel, diagnosisName } from "../../shared/tia-prices.js";
import { escape, renderStudentEmail } from "./student-email.js";

export { escape } from "./student-email.js";
const day = 86400000;
const previousBody = Symbol("previous student email");

const tia = {
  id:"tia", name:"TIA Portal", levels:[1,2,3,diagnosisLevel],
  zip:"curso", pdf:"guía", textZip:"Curso ZIP", textPdf:"Guía PDF",
  instructions:"Descomprime el ZIP y abre el archivo HTML en tu navegador.",
};
const solidworks = {
  id:"solidworks", name:"SolidWorks", levels:[1],
  zip:"taller y prácticas", pdf:"manual", textZip:"Taller y prácticas (ZIP)", textPdf:"Manual (PDF)",
  instructions:"Descarga el manual de 222 páginas y extrae todo el ZIP en tu computadora. Abre «Taller SolidWorks - Nivel 1.html» en un navegador actualizado con WebGL 2. Mantén la hoja de referencia junto al taller. En Ejercicios_NivelPrincipiante encontrarás las guías y los solucionarios de los seis módulos.",
};

const titleFor = (course, level) => course === tia && level === diagnosisLevel ? diagnosisName : course.name + " · Nivel " + level;

// The original TIA worker has no product field. Reject unknown products.
export function mailCourse(product = "tia") {
  if (product === "solidworks") return solidworks;
  if (product === "tia") return tia;
  throw Error("Curso desconocido");
}

export function ticket(order, file, until, config) {
  const course = mailCourse(config.product);
  if (!course.levels.includes(order.level)) throw Error("Nivel inválido");
  const fields = [config.mode,order.id,order.payment_id,order.level,file,until];
  // Preserve existing TIA links and domain-separate new signatures.
  if (course !== tia) fields.unshift(course.id);
  return order.id + "." + file + "." + until + "." + mac(config.secret,fields.join("."));
}

export async function download(token, store, config, now, confirm) {
  const [id,file,until] = String(token).split(".");
  if (!validId(id) || !["zip","pdf"].includes(file) || !/^\d{13}$/.test(until) || Number(until) < now) return null;
  const order = await store.get(id);
  if (!order || !mailCourse(config.product).levels.includes(order.level) || order.status !== "approved" || !order.payment_id || !same(ticket(order,file,until,config),token)) return null;
  if (!await confirm(order)) return null;
  return store.sign(order.level, file);
}

function legacyStudentHtml(items, course, intro, help) {
  // Keep the original bytes for an in-flight delivery with the same provider key.
  const action = (label,url,color) => '<a style="display:inline-block;margin:4px 6px 4px 0;padding:13px 17px;background:'+color+';color:#fff;font-weight:bold;border-radius:8px;text-decoration:none" href="'+escape(url)+'">'+label+'</a>';
  return '<div lang="es" style="background:#edf4f8;padding:18px;font:16px/1.6 Arial,sans-serif;color:#0b253b">' +
    '<div style="max-width:570px;margin:auto;background:white;border-radius:16px;overflow:hidden">' +
    '<div style="background:#071d30;padding:26px;color:white;border-top:4px solid #05b5e6"><b style="color:#60dcff;letter-spacing:1px">BOJ &nbsp; AUTOMATIZACIÓN Y CONTROL</b><h1 style="margin:14px 0 0;font-size:26px">Tu material está listo</h1></div>' +
    '<div style="padding:24px">' + escape(intro) +
    items.map(t=>'<div style="padding:20px 0;border-bottom:1px solid #ccdee9"><h2 style="font-size:20px;margin:0 0 10px">'+t.title+'</h2>'+ action("Descargar "+course.zip+" · ZIP",t.zip,"#006b91")+action("Descargar "+course.pdf+" · PDF",t.pdf,"#102f47")+'</div>').join("")+
    '<p>'+help+'</p><a style="color:#006b91" href="mailto:contacto@bojautomatizacion.com">contacto@bojautomatizacion.com</a></div></div></div>';
}

export function studentMessage(orders,config,sentTime) {
  const course = mailCourse(config.product);
  if (!orders.length || orders.length > course.levels.length || orders.some(o => !course.levels.includes(o.level))) {
    throw Error("Niveles inválidos");
  }
  const until = sentTime + 7*day;
  const base = (config.downloadOrigin || config.origin) + "/api/" + course.id +
    "?action=download&" + (config.downloadOrigin ? "token=" : "t=");
  const link = (order,file) => base + (config.issuedToken ? config.issuedToken(order,file) : ticket(order,file,until,config));
  const items = orders.map(o=>({title:titleFor(course,o.level),zip:link(o,"zip"),pdf:link(o,"pdf")}));
  const subject = orders.length === 1 ? "Tu curso de " + items[0].title : "Tus cursos de " + course.name;
  const intro = "Hola, " + orders[0].name + ". Ya puedes descargar el material de tu compra.";
  const linkNotice = "Los enlaces son personales y vencen en 7 días. Puedes solicitar otros desde «Recuperar mi acceso» en la página del curso.";
  const help = course.instructions + " " + linkNotice;
  const html = renderStudentEmail({ items, course, intro, linkNotice });
  const message = {to:orders[0].email,subject,html,text:[intro,...items.map(t=>[t.title,course.textZip+": "+t.zip,course.textPdf+": "+t.pdf].join("\n")),help,"contacto@bojautomatizacion.com"].join("\n\n")};
  return Object.defineProperty(message, previousBody, {value: () => legacyStudentHtml(items, course, intro, help)});
}

export function ownerMessage(order,config) {
  const course = mailCourse(config.product);
  if (!course.levels.includes(order.level)) throw Error("Nivel inválido");
  const title = titleFor(course,order.level);
  const detail = course === tia && order.level === diagnosisLevel ? title : "Nivel " + order.level;
  return {to:config.owner,subject:"Venta confirmada · " + title,
    text:["Cobro aprobado en Mercado Pago.",detail + " · ARS " + order.amount.toLocaleString("es-AR"),
      "Pedido " + order.id, "Pago " + order.payment_id, "Acceso enviado a " + order.email].join("\n")};
}

export function createMailer({resend,from,mode,testEmail,fetchImpl=fetch}) {
  return async (key,message) => {
    const payload = {from,...message};
    if (mode === "test") {
      payload.to = testEmail;
      payload.subject = "[PRUEBA] " + payload.subject;
    }
    const signal = AbortSignal.timeout(6000);
    const send = data => fetchImpl("https://api.resend.com/emails", {
      method: "POST", redirect: "manual", signal,
      headers: {Authorization: "Bearer "+resend, "Content-Type": "application/json", "Idempotency-Key": key},
      body: JSON.stringify(data),
    });
    let response = await send(payload);
    if (response.status === 409 && message[previousBody]) {
      const error = await response.json().catch(() => null);
      if (error?.name === "invalid_idempotent_request") {
        response = await send({...payload, html: message[previousBody]()});
      }
    }
    if (!response.ok || !(await response.json()).id) throw new Error("Correo pendiente " + response.status);
  };
}
