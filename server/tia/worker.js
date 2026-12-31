import { randomUUID } from "node:crypto";
import manifest from "./assets.json" with { type: "json" };
import { createD1Store } from "./d1.js";
import { createFiles } from "./kv.js";
import { createGateway, same } from "./mercadopago.js";
import { createRelayMailer } from "./relay.js";
import { createMailer } from "./mail.js";
import { createService } from "./service.js";
import { createFunnelStore } from "./funnel.js";

const site = "https://www.bojautomatizacion.com";
const hostname = /^https:\/\/(?:[a-z0-9][a-z0-9-]*\.)+[a-z]{2,}$/;
const privateRoutes = new Map([["config","GET"],["status","GET"],["recover","POST"],["checkout","POST"],["sample-open","POST"]]);
const reply = (status, data = {error:"Servicio no disponible."}) => {
  const text = typeof data === "string";
  return new Response(text ? data : JSON.stringify(data), {status, headers:{
    "Content-Type": (text ? "text/plain" : "application/json") + "; charset=utf-8",
    "Cache-Control":"private, no-store", "X-Content-Type-Options":"nosniff",
    "Referrer-Policy":"no-referrer", "X-Robots-Tag":"noindex, nofollow",
    "Content-Security-Policy":"default-src 'none'; sandbox",
  }});
};

function setup(env,ctx,{product,filesFor,validateSeller}) {
  const config = {
    product,
    mode:env.TIA_MODE, origin:env.TIA_ORIGIN, downloadOrigin:env.TIA_WORKER_ORIGIN,
    appId:env.MP_APPLICATION_ID, collector:env.MP_COLLECTOR_ID, owner:env.TIA_MAIL_SECRET ? "seller@boj.invalid" : env.CONTACT_TO_EMAIL,
    secret:env.TIA_SIGNING_SECRET, webhook:env.MP_WEBHOOK_SECRET,
    // Each invocation has its own internal retry capability. No HTTP retry route.
    cron:randomUUID(),
  };
  const live = config.mode==="live";
  const token = env.MP_ACCESS_TOKEN;
  const relay = env.TIA_MAIL_SECRET;
  if (relay && (typeof relay!=="string" || relay.length<32 ||
      [config.secret,config.webhook,env.TIA_PROXY_SECRET,token].includes(relay))) return null;
  const mailEnv=relay ? [relay] : [env.RESEND_API_KEY,env.CONTACT_FROM_EMAIL];
  if (!["test","live"].includes(config.mode) || !env.ORDERS || !env.FILES ||
      ![...Object.values(config),token,env.TIA_PROXY_SECRET,...mailEnv]
        .every(value=>typeof value==="string" && value.trim()) ||
      !hostname.test(config.origin) || !hostname.test(config.downloadOrigin) ||
      !(config.downloadOrigin.endsWith(".workers.dev") || config.downloadOrigin==="https://descargas.bojautomatizacion.com") ||
      live !== (config.origin===site) || (!live && config.downloadOrigin==="https://descargas.bojautomatizacion.com") ||
      (live && token.startsWith("TEST-")) ||
      !/^\d+$/.test(config.appId) || !/^\d+$/.test(config.collector) ||
      config.secret.length<32 || env.TIA_PROXY_SECRET.length<32 ||
      new Set([config.secret,env.TIA_PROXY_SECRET,config.webhook]).size!==3 ||
      (!live && !/^[^@\s,;<>]+@[^@\s,;<>]+\.[a-z]{2,}$/i.test(env.TIA_TEST_EMAIL||""))) return null;

  config.diagnosis = product === "tia" && env.TIA_DIAGNOSIS_ENABLED === "1";
  config.s7 = product === "tia" && env.TIA_S7_ENABLED === "1";
  const includeS7 = config.s7 || (product === "tia" && env.TIA_S7_ENABLED === "delivery");
  config.autocad = product === "tia" && env.TIA_AUTOCAD_ENABLED === "1";
  const includeAutocad = config.autocad || (product === "tia" && env.TIA_AUTOCAD_ENABLED === "delivery");
  config.zero = product === "tia" && env.TIA_ZERO_ENABLED === "1";
  const includeZero = config.zero || (product === "tia" && env.TIA_ZERO_ENABLED === "delivery");
  const files = filesFor(env.FILES);
  const gateway = createGateway({mode:config.mode,token,collector:config.collector,appId:config.appId});
  const start = gateway.start;
  // A test credential can also start with APP_USR. Verify who owns it before any POST.
  if (!live || validateSeller) gateway.start = async body=>{
    const response = await fetch("https://api.mercadolibre.com/users/me",{
      headers:{Authorization:"Bearer "+token},redirect:"manual",signal:AbortSignal.timeout(4000)
    });
    if (!response.ok) throw Error("No se pudo validar la cuenta");
    const account = await response.json();
    if (String(account.id)!==config.collector || account.site_id!=="MLA" ||
        !Array.isArray(account.tags) || account.tags.includes("test_user")===live ||
        (validateSeller && !validateSeller(account,env))) throw Error("Cuenta de cobro incorrecta");
    return start(body);
  };
  const service = createService({
    config, gateway, defer:task=>ctx.waitUntil(task),
    store:{...createD1Store(env.ORDERS,product,config.diagnosis,includeS7,includeAutocad,includeZero), check:files.check, sign:files.response},
    funnel: product === "tia" ? createFunnelStore(env.ORDERS) : undefined,
    mail:relay ? createRelayMailer({config,secret:relay}) : createMailer({resend:env.RESEND_API_KEY, from:env.CONTACT_FROM_EMAIL, mode:config.mode, testEmail:env.TIA_TEST_EMAIL}),
  });
  return {service,config};
}

// Cap even a chunked request before JSON parsing.
async function readBody(request,limit) {
  if (Number(request.headers.get("content-length"))>limit) throw Error();
  if (!request.body) return {};
  const reader=request.body.getReader();
  const decoder=new TextDecoder("utf-8",{fatal:true});
  let text="", size=0;
  for (;;) {
    const {done,value}=await reader.read();
    if (done) break;
    size+=value.byteLength;
    if (size>limit) {await reader.cancel();throw Error();}
    text+=decoder.decode(value,{stream:true});
  }
  text+=decoder.decode();
  return text ? JSON.parse(text) : {};
}

export function courseWorker(options) {
  const path = "/api/" + options.product;
  return {
    async fetch(request,bindings,ctx) {
      const env = options.environment(bindings);
      try {
        const url=new URL(request.url);
        const query=url.searchParams, method=request.method, action=query.get("action");
        if (url.origin!==env.TIA_WORKER_ORIGIN || url.pathname!==path) return reply(404);
        if (query.getAll("action").length!==1) return reply(400);
        const headers=Object.fromEntries(request.headers);
        const isProxy=privateRoutes.has(action);
        if (isProxy) {
          if (method!==privateRoutes.get(action) && !(action==="status" && method==="POST")) return reply(405);
          if (!env.TIA_PROXY_SECRET || !same(headers.authorization,"Bearer "+env.TIA_PROXY_SECRET) ||
             headers["x-boj-mode"]!==env.TIA_MODE || headers.origin!==env.TIA_ORIGIN) return reply(403);
        } else if (!(action==="webhook" && method==="POST") && !(action==="download" && method==="GET")) {
          return reply(404);
        }
        if ((action==="checkout" || action==="config") && env.checkoutDisabled) return reply(503);
        const app=setup(env,ctx,options);
        if (!app) return reply(503);
        let body;
        if (method==="POST") {
          try {body=await readBody(request,isProxy ? 4096 : 32768);}
          catch {return reply(400);}
        }
        const result=await app.service({method,query,headers,body,ip:isProxy ? headers["x-boj-ip"] || "unknown" : undefined});
        return result.response || reply(result.code,result.text || result.data);
      } catch {
        // Retryable without returning upstream bodies, credentials or buyer data.
        return reply(503);
      }
    },

    async scheduled(_event,bindings,ctx) {
      const app=setup(options.environment(bindings),ctx,options);
      if (!app) throw Error("Configuración incompleta");
      const result=await app.service({method:"POST",query:new URLSearchParams({action:"retry"}),
        headers:{authorization:"Bearer "+app.config.cron}});
      if (result.code!==200) throw Error("Quedan entregas pendientes");
    },
  };
}

export default courseWorker({
  product:"tia", environment:env=>env, filesFor:kv=>createFiles(kv,manifest),
});
