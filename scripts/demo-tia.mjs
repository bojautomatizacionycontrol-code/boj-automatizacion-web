// Local-only substitute for external services. Never imported by api/tia.js.
import { randomBytes, randomUUID } from "node:crypto";
import { createService, httpAdapter } from "../server/tia/service.js";
import { escape } from "../server/tia/mail.js";
import { mac, coursePath } from "../server/tia/mercadopago.js";
import { createReadStream } from "node:fs";
import { autocadFilenames, s7Filename, zeroFilename } from "../server/tia/materials.js";
import { autocadLevel, diagnosisLevel, s7Level, zeroLevel } from "../shared/tia-prices.js";

const nonce = () => randomBytes(32).toString("hex");
const money = n => "$" + n.toLocaleString("es-AR");
// Observed with the Argentina test Mastercard. Demo only. The processor rounds
// the total separately, so the last installment may differ by a cent.
function demoPlans(amount) {
  if (amount==="47995.00") return [["47.995","47995.00"],["28.017,08","56034.16"],["19.148,41","57445.22"]];
  if (amount==="81095.00") return [["81.095","81095.00"],["47.339,21","94678.41"],["32.354,20","97062.61"]];
  return [[money(Number(amount)).slice(1),amount]];
}
const plansMarkup = amount=>'<fieldset><legend>Elige un plan de prueba</legend>'+demoPlans(amount).map(([quota,total],i)=>
  '<label><input type="radio" name="cuotas" value="'+(i+1)+'" '+(i?"":"checked")+'><span>'+(i ? (i+1)+' cuotas de $'+quota : 'Un pago de $'+quota)+'</span><b>'+(i ? "Total "+money(Number(total)) : "Sin interés")+'</b></label>'
).join("")+'<p>Ejemplo con Mastercard de prueba de Mercado Pago. La financiación depende de la tarjeta. El total puede incluir un ajuste de un centavo por redondeo.</p></fieldset>';
const frame = (title, inner, sw) => '<!doctype html><html lang="es"><head><meta name="viewport" content="width=device-width, initial-scale=1"><meta charset="utf-8"><title>' + title + ' · BOJ</title><style>' +
  '*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 45% 0,#0c3b52,#04121f 70%);color:#edf8ff;font:16px/1.5 system-ui,sans-serif;min-height:100vh;padding:clamp(16px,5vw,60px) 16px}main{margin:auto;max-width:680px}header{display:flex;align-items:center;justify-content:space-between;gap:20px;margin-bottom:22px}strong{font-size:25px;letter-spacing:-1px}header span{font-size:14px;color:#97e7ff;text-align:right}section{background:#fff;color:#102d46;border-radius:18px;padding:clamp(18px,4vw,36px);border-top:4px solid #1ac2ef;box-shadow:0 18px 48px #00102066}h1,h2,p{margin:0 0 12px}h1{font-size:clamp(23px,4vw,32px);line-height:1.2;letter-spacing:-.7px}h2{font-size:18px}p{color:#36546b}.summary{padding:18px 0;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;border-block:1px solid #ccddea;margin:24px 0;gap:10px}.summary b{font-size:23px}form{display:grid;grid-template-columns:1fr 1fr;gap:12px}button{font:inherit;font-weight:650;padding:14px;border-radius:9px;border:1px solid #b1cddd;color:#133852;background:#f2f8fb;cursor:pointer}fieldset{min-width:0;grid-column:1/-1;border:0;padding:0;margin:0 0 6px}legend{font-size:18px;font-weight:650;margin-bottom:12px}label{display:flex;align-items:center;gap:8px;padding:12px;border:1px solid #c8dbe5;border-radius:10px;cursor:pointer;flex-wrap:wrap;margin-bottom:8px}label:has(:checked){background:#e9f8ff;border-color:#0080aa}label input{margin:0;accent-color:#006e93}label b{font-size:14px;margin-left:auto;color:#005e80}fieldset p{font-size:14px;margin:12px 0 0}button:first-of-type{grid-column:1/-1;background:#006e93;color:#fff;border:0}button:hover{filter:brightness(.93)}small{display:block;font-size:14px;color:#415d71;margin-top:18px}nav{margin-top:24px;display:flex;flex-wrap:wrap;gap:16px}nav a{color:#9ae7ff;font-weight:600}section+section{margin-top:18px}details{margin-top:14px;overflow-wrap:anywhere}summary{cursor:pointer;font-weight:600;color:#0b6082}pre{white-space:pre-wrap}a{overflow-wrap:anywhere} @media(max-width:420px){form{grid-template-columns:1fr}button{padding:10px}header span{font-size:12px}}' +
  '</style></head><body><main><header><strong>BOJ</strong><span>Vista previa local · Sin cobros ni envíos reales</span></header>'+inner+
  '<nav aria-label="Cursos">'+(sw ? '<a href="/cursos/solidworks#sw-compra">Volver a SolidWorks</a>' :
    [1,2,3].map(i=>'<a href="'+coursePath(i)+'#tia-compra">Ver Nivel '+i+'</a>').join(""))+'</nav></main></body></html>';

function renderDemo(res,title,inner,sw) {
  res.setHeader("Content-Type","text/html; charset=utf-8");
  res.setHeader("Content-Security-Policy","default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'");
  res.end(frame(title,inner,sw));
}

export function createDemo(origin, manifest, product = "tia", { storage, funnel } = {}) {
  const sw = product === "solidworks";
  const demoPage=(res,title,inner)=>renderDemo(res,title,inner,sw);
  if (new URL(origin).hostname!=="127.0.0.1") throw new Error("La simulación solo permite acceso local");
  const config = {mode:"demo", product, origin, diagnosis:!sw && !!manifest[diagnosisLevel], s7:!sw && !!manifest[s7Level]?.zip,
    zero:!sw && !!manifest[zeroLevel]?.zip,
    autocad:!sw && !!manifest[autocadLevel]?.zip && !!manifest[autocadLevel]?.pdf, secret:nonce(), webhook:nonce(), collector:sw ? "9000002" : "9000001", owner:sw ? "ventas-sw@boj.invalid" : "ventas@boj.invalid", cron:nonce()};
  const rows = new Map(), prefs = new Map(), payments = new Map(), outbox = new Map(), links = new Map(), limits = new Map();
  const memoryStore = {
    async get(id){return rows.get(id) || null;},
    async create(o){rows.set(o.id,{...o});return o;},
    async update(id,version,changes) {
      if (rows.get(id)?.version!==version) return null;
      const row = {...rows.get(id), ...changes,version:version+1};
      rows.set(id,row);
      return row;
    },
    async byEmail(email) {return [...rows.values()].reverse().filter(o=>o.email===email && o.status==="approved").slice(0,20);},
    async due(){return [...rows.values()].filter(o=>o.status==="pending" || (o.status==="approved" && (!o.sent_at || !o.notified_at)));},
    async limit(key,max,seconds){
      if (!limits.has(key) || limits.get(key).expires<=Date.now()) limits.set(key,{n:0,expires:Date.now()+seconds*1000});
      return ++limits.get(key).n<=max;
    },
  };
  const store = {
    ...(storage ?? memoryStore),
    async sign(level,kind){
      const id=nonce();
      links.set(id,{expires:Date.now()+120000,level,kind});
      return origin+"/archivo/"+id;
    }
  };
  const gateway = {
    async start(body) {
      const id="ORDTST"+randomUUID().replaceAll("-","").toUpperCase().slice(0,26);
      prefs.set(id,body);
      setPayment(id,"pending");
      return {id,url:origin+"/simulador/"+id};
    },
    async read(id) {return payments.get(id);},

  };
  const inbox = email=>origin+"/buzon/"+mac(config.secret,"inbox:"+email);
  const mail = async (key,message)=>{if(!outbox.has(key)) outbox.set(key,message);};
  const service = createService({store,config,mail,inbox,gateway,funnel});
  const api = httpAdapter(service);

  function webhook(payment){
    const id=payment.id;
    payments.set(id,payment);
    const request=randomUUID();
    const ts=Math.floor(Date.now()/1000);
    const signature=mac(config.webhook,"id:"+id+";request-id:"+request+";ts:"+ts+";");
    return {method:"POST",body:{data:{id},type:"order"},headers:{"x-signature":"ts="+ts+",v1="+signature,"x-request-id":request},
      query:new URLSearchParams({action:"webhook","data.id":id,type:"order"})};
  }
  function setPayment(id,status,installments=1) {
    const pref = prefs.get(id);
    const amount=pref.total_amount;
    const processed=status==="approved";
    const payment = {...pref,id,user_id:config.collector,country_code:"ARG",currency:"ARS",live_mode:false,
      status:processed?"processed":status==="rejected"?"failed":status,
      status_detail:processed?"accredited":status,total_paid_amount:processed?demoPlans(amount)[installments-1][1]:"0.00",
      transactions:{payments:processed?[{id:"PAY"+id,amount,status:"processed",status_detail:"accredited"}]:[]}};
    return webhook(payment);
  }

  async function route(req,res,path) {
    const id=path.split("/")[2];
    if (path===(sw ? "/api/solidworks" : "/api/tia")) {await api(req,res);return true;}
    if (path==="/simulador/"+id && prefs.has(id)) {
      const p=prefs.get(id);
      const item=p.items[0];
      if(req.method==="POST") {
        const input=new URLSearchParams(req.body);
        const choice=input.get("estado");
        const n=Number(input.get("cuotas")??1);
        if (!Number.isInteger(n) || !demoPlans(item.unit_price)[n-1]) {res.writeHead(400).end();return true;}
        if(req.headers.origin!==origin || !["approved","rejected","pending"].includes(choice)) {res.writeHead(400).end();return true;}
        const row=await store.get(p.external_reference);
        if(row.status!=="approved") await service(setPayment(id,choice,n));
        const back=new URL(p.config.online.success_url);
        if (![s7Level, autocadLevel, zeroLevel].includes(row.level)) back.hash=sw ? "sw-compra" : "tia-compra";
        res.writeHead(303,{Location:back.href}).end();
      } else {
        demoPage(res,"Simulador de pago",'<section><h1>Simular un pago</h1><p>Elige la respuesta que recibiría BOJ desde Mercado Pago.</p><div class="summary"><span>'+escape(item.title)+'</span><b>'+money(Number(item.unit_price))+' ARS</b></div><form method="post">'+plansMarkup(item.unit_price)+'<button name="estado" value="approved">Aprobar y ver la entrega</button><button name="estado" value="pending">Dejar pendiente</button><button name="estado" value="rejected">Rechazar pago</button></form><small>Simulación local de BOJ. No se solicitan datos de tarjeta ni se realizan cobros.</small></section>');
      }
      return true;
    }
    if(path==="/buzon/"+id && /^[a-f0-9]{64}$/.test(id)) {
      const messages=[...outbox.values()].filter(m=>m.to!==config.owner && inbox(m.to)===origin+path).reverse();
      const last=messages[0];
      const received=last ? last.html : '<section><p>Aún no hay correos de prueba para esta dirección.</p></section>';
      const history=messages.slice(1).map(m=>'<details><summary>'+escape(m.subject)+'</summary>'+m.html+'</details>').join("");
      const notices=[...outbox.values()].filter(m=>m.to===config.owner && last && m.text.endsWith("Acceso enviado a "+last.to));
      demoPage(res,"Correo de prueba",'<h1>Correo de prueba</h1><div style="margin:12px 0 24px;color:#c1dcea">Vista del alumno · Último mensaje</div>'+received+
        (history||notices.length?'<section style="margin-top:22px">'+history+notices.map(m=>'<details><summary>Aviso a '+(sw?"Sabrina":"BOJ")+' · '+escape(m.subject)+'</summary><pre>'+escape(m.text)+'</pre></details>').join("")+'</section>':""));
      return true;
    }
    if (path==="/archivo/"+id && links.has(id)){
      const {level,kind,expires}=links.get(id);
      if (expires<=Date.now()) {res.writeHead(410).end();return true;}
      const file=manifest[level][kind];
      res.setHeader("Content-Type",kind==="zip" ? "application/zip" : "application/pdf");
      const label = level === diagnosisLevel ? "Diagnostico" : "Nivel-" + level;
      res.setHeader("Content-Disposition",level === zeroLevel ? `attachment; filename="${zeroFilename}"` : level === autocadLevel ? `attachment; filename="${autocadFilenames[kind]}"` : level === s7Level ? `attachment; filename="${s7Filename}"` : 'attachment; filename="BOJ-'+(sw?"SolidWorks":"TIA")+'-'+label+'-'+(sw?(kind==="zip"?"Taller-y-practicas.zip":"Manual.pdf"):(kind==="zip"?"curso.zip":"guia.pdf"))+'"');
      createReadStream(file).on("error",()=>res.destroy()).pipe(res);
      return true;
    }
    return false;
  }
  return {route,service,store,config,prefs,payments,outbox,webhook,setPayment};
}
