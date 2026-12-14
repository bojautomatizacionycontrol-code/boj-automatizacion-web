import { mac, same, validId } from "./mercadopago.js";

export const escape = string => String(string).replace(/[<>&"']/g,c=>({"<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;","'":"&#39;"}[c]));
const day = 86400000;

export function ticket(order, file, until, config) {
  const payload = [config.mode,order.id,order.payment_id,order.level,file,until].join(".");
  return order.id + "." + file + "." + until + "." + mac(config.secret,payload);
}

export async function download(token, store, config, now, confirm) {
  const [id,file,until] = String(token).split(".");
  if (!validId(id) || !["zip","pdf"].includes(file) || !/^\d{13}$/.test(until) || Number(until) < now) return null;
  const order = await store.get(id);
  if (!order || order.status !== "approved" || !order.payment_id || !same(ticket(order,file,until,config),token)) return null;
  if (!await confirm(order)) return null;
  return store.sign(order.level, file);
}

export function studentMessage(orders,config,sentTime) {
  const until = sentTime + 7*day;
  const base = config.downloadOrigin ? config.downloadOrigin + "/api/tia?action=download&token=" : config.origin + "/api/tia?action=download&t=";
  const link = (order,file) => base + (config.issuedToken ? config.issuedToken(order,file) : ticket(order,file,until,config));
  const items = orders.map(o=>({title:"TIA Portal · Nivel " + o.level,zip:link(o,"zip"),pdf:link(o,"pdf")}));
  const subject = orders.length === 1 ? "Tu curso de TIA Portal · Nivel " + orders[0].level : "Tus cursos de TIA Portal";
  const intro = "Hola, " + orders[0].name + ". Ya puedes descargar el material de tu compra.";
  const help = "Descomprime el ZIP y abre el archivo HTML en tu navegador. Los enlaces son personales y vencen en 7 días. Puedes solicitar otros desde «Recuperar mi acceso» en la página del curso.";
  const action = (label,url,color) => '<a style="display:inline-block;margin:4px 6px 4px 0;padding:13px 17px;background:'+color+';color:#fff;font-weight:bold;border-radius:8px;text-decoration:none" href="'+escape(url)+'">'+label+'</a>';
  const html = '<div lang="es" style="background:#edf4f8;padding:18px;font:16px/1.6 Arial,sans-serif;color:#0b253b">' +
    '<div style="max-width:570px;margin:auto;background:white;border-radius:16px;overflow:hidden">' +
    '<div style="background:#071d30;padding:26px;color:white;border-top:4px solid #05b5e6"><b style="color:#60dcff;letter-spacing:1px">BOJ &nbsp; AUTOMATIZACIÓN Y CONTROL</b><h1 style="margin:14px 0 0;font-size:26px">Tu material está listo</h1></div>' +
    '<div style="padding:24px">' + escape(intro) +
    items.map(t=>'<div style="padding:20px 0;border-bottom:1px solid #ccdee9"><h2 style="font-size:20px;margin:0 0 10px">'+t.title+'</h2>'+ action("Descargar curso · ZIP",t.zip,"#006b91")+action("Descargar guía · PDF",t.pdf,"#102f47")+'</div>').join("")+
    '<p>'+help+'</p><a style="color:#006b91" href="mailto:contacto@bojautomatizacion.com">contacto@bojautomatizacion.com</a></div></div></div>';
  return {to:orders[0].email,subject,html,text:[intro,...items.map(t=>[t.title,"Curso ZIP: "+t.zip,"Guía PDF: "+t.pdf].join("\n")),help,"contacto@bojautomatizacion.com"].join("\n\n")};
}

export function ownerMessage(order,config) {
  return {to:config.owner,subject:"Venta confirmada · TIA Portal · Nivel " + order.level,
    text:["Cobro aprobado en Mercado Pago.","Nivel " + order.level + " · ARS " + order.amount.toLocaleString("es-AR"),
      "Pedido " + order.id, "Pago " + order.payment_id, "Acceso enviado a " + order.email].join("\n")};
}

export function createMailer({resend,from,mode,testEmail,fetchImpl=fetch}) {
  return async (key,message) => {
    const payload = {from,...message};
    if (mode === "test") {
      payload.to = testEmail;
      payload.subject = "[PRUEBA] " + payload.subject;
    }
    const response = await fetchImpl("https://api.resend.com/emails",{
      method:"POST",redirect:"manual",signal:AbortSignal.timeout(6000),
      headers:{Authorization:"Bearer "+resend,"Content-Type":"application/json","Idempotency-Key":key},
      body:JSON.stringify(payload),
    });
    if (!response.ok || !(await response.json()).id) throw new Error("Correo pendiente " + response.status);
  };
}
