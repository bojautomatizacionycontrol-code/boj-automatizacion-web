import { mac, same, validId } from "../server/tia/mercadopago.js";
import { materialKinds } from "../server/tia/materials.js";
import { mailCourse, recoveryTitle, studentMessage, ownerMessage, createMailer } from "../server/tia/mail.js";

const emailOK = s => typeof s==="string" && s.length<=128 && /^[^\s,;<>@]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(s);

function render(payload, settings) {
  const { course } = settings;
  const {product="tia", mode, downloadOrigin, key, time, items, email, name} = JSON.parse(payload);
  if (product!==course.id || mode!==settings.mode || downloadOrigin!==settings.downloadOrigin || !emailOK(email) || !Array.isArray(items) ||
      !items.length || items.length>course.levels.length || new Set(items.map(o=>o.level)).size!==items.length ||
      items.some(o=>!validId(o.id) || !course.levels.includes(o.level)) ||
      typeof key!=="string" || !Number.isSafeInteger(time)) return;
  const config = {product, owner:settings.owner, downloadOrigin, issuedToken:(o,file)=>o[file]};
  const first = items[0];
  const base = course.id+"-"+mode+"-"+first.id+"-";
  if (key===base+"notified_at-0" && items.length===1 && time===0) {
    if (!Number.isSafeInteger(first.amount) || first.amount<=0 ||
        typeof first.payment_id!=="string" || !/^[a-zA-Z0-9_-]{1,96}$/.test(first.payment_id)) return;
    return {key, message:ownerMessage({...first,email},config)};
  }
  const recoveryPrefix = course.id + "-recover-";
  const recovery = key.startsWith(recoveryPrefix) && /^[a-f0-9]{64}$/.test(key.slice(recoveryPrefix.length));
  if (!recovery && (items.length!==1 || !key.startsWith(base) || !/^sent_at-\d+$/.test(key.slice(base.length)))) return;
  if (time>Date.now()+300000 || time+604800000<=Date.now() || typeof name!=="string" ||
      name.length<2 || name.length>80 || /[<>\x00-\x1f\x7f]/.test(name)) return;
  for (const item of items) {
    const files = materialKinds(item.level);
    if (!files.includes("pdf") && Object.hasOwn(item,"pdf")) return;
    for (const f of files) {
      const prefix = item.id+"."+f+"."+(time+604800000)+".";
      if (typeof item[f]!=="string" || !item[f].startsWith(prefix) || !/^[a-f0-9]{64}$/.test(item[f].slice(prefix.length))) return;
    }
  }
  const message = studentMessage(items.map(i=>({...i,email,name})),config,time);
  if (recovery) message.subject="Recuperación de acceso · " + recoveryTitle(course,items);
  return {key,message};
}

// The API endpoint chooses the seller. Never take the destination or credentials from a request.
export function makeCourseHandler(env,product,fetchImpl=fetch) {
  const course = mailCourse(product);
  const settings = course.id==="solidworks" ? {
    course, mode:env.SW_MODE, secret:env.SW_MAIL_SECRET, owner:env.SW_SELLER_EMAIL,
    downloadOrigin:env.SW_WORKER_ORIGIN, testEmail:env.SW_TEST_EMAIL,
  } : {
    course, mode:env.TIA_MODE, secret:env.TIA_MAIL_SECRET, owner:env.CONTACT_TO_EMAIL,
    downloadOrigin:env.TIA_WORKER_ORIGIN, testEmail:env.TIA_TEST_EMAIL,
  };
  const {mode,secret,owner,downloadOrigin,testEmail} = settings;
  return async (req,res)=>{
    res.setHeader("Content-Type","application/json; charset=utf-8");
    res.setHeader("Cache-Control","private, no-store");
    res.setHeader("X-Robots-Tag","noindex, nofollow");
    const end = code => { res.statusCode=code; return res.end(JSON.stringify({ok:code===200})); };
    if (req.method!=="POST" || !["test","live"].includes(mode) ||
        env.VERCEL_ENV!==(mode==="live"?"production":"preview") ||
        typeof secret!=="string" || secret.trim().length<32 || !env.RESEND_API_KEY?.trim() || !env.CONTACT_FROM_EMAIL?.trim() ||
        (course.id==="solidworks" && ([env.TIA_MAIL_SECRET,env.TIA_PROXY_SECRET,env.SW_PROXY_SECRET].includes(secret) ||
          downloadOrigin===env.TIA_WORKER_ORIGIN)) ||
        !emailOK(owner) || (mode==="test" && !emailOK(testEmail)) ||
        !/^https:\/\/(?:[a-z0-9-]+[.][a-z0-9-]+[.]workers[.]dev|descargas[.]bojautomatizacion[.]com)$/.test(downloadOrigin)) return end(404);
    const timestamp=req.headers["x-boj-time"];
    const signature=req.headers["x-boj-signature"];
    const payload=req.body?.payload;
    if (!/^application\/json(?:\s*;|$)/i.test(req.headers["content-type"]||"") ||
        typeof timestamp!=="string" || !/^\d{13}$/.test(timestamp) || Math.abs(Date.now()-Number(timestamp))>300000 ||
        typeof payload!=="string" || payload.length>5000 ||
        !same(signature,mac(secret,timestamp+"."+payload))) return end(401);
    let data;
    try {data=render(payload,settings);} catch {return end(400);}
    if (!data) return end(400);
    const send=createMailer({mode,from:env.CONTACT_FROM_EMAIL.trim(),resend:env.RESEND_API_KEY.trim(),
      testEmail,fetchImpl});
    try { await send(data.key,data.message); }
    catch {return end(502);}
    return end(200);
  };
}

export function makeHandler(env,fetchImpl=fetch) {
  return makeCourseHandler(env,"tia",fetchImpl);
}

export default makeHandler(process.env);
