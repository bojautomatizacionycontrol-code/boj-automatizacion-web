// Sólo la muestra pública. No se comparten respuestas, datos del alumno, URLs ni identificadores de Meta.
(() => {
  "use strict";
  if (location.origin !== "https://www.bojautomatizacion.com" ||
      navigator.globalPrivacyControl || navigator.doNotTrack === "1") return;
  const params = new URLSearchParams(location.search);
  const field = key => {
    const values = params.getAll(key);
    return values.length === 1 ? values[0].toLowerCase().trim() : "";
  };
  const canal = field("origen") === "impultienda" ? "impultienda" : "boj";
  const source = field("utm_source"), content = field("utm_content");
  const campaign = field("utm_campaign"), medium = field("utm_medium");
  const prueba = ["utm_source","utm_medium","utm_content","utm_campaign"].some(key =>
    params.getAll(key).some(v => /^(?:boj_qa|qa_boj|qa|prueba|test)(?:$|[_-])/i.test(v.trim())));
  const tags = prueba ? { fuente: "qa", medio: "prueba", campana: "prueba", pieza: "prueba" } : {
    fuente: /^(?:facebook|fb)$/.test(source) ? "fb" : /^(?:instagram|ig)$/.test(source) ? "ig" :
      params.has("utm_source") ? "otra" : "directo",
    medio: ["paid_social","organic_social"].includes(medium) ? medium : "otro",
    campana: campaign === "nivel0_lanzamiento" ? campaign : params.has("utm_campaign") ? "otra" : "directo",
    pieza: content === "reel" ? "reel" : /^carrusel(?:_[1-4])?$/.test(content) ? "carrusel" :
      content === "primer_paso_industria" ? "imagen" : "otra"
  };

  // Un recorrido por pestaña y procedencia, incluso si se recarga la página.
  // El avance de las lecciones se guarda de manera independiente.
  const key = ["boj-n0-v1",canal,...Object.values(tags)].join(":");
  let state;
  try {
    const saved = JSON.parse(sessionStorage.getItem(key));
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(saved?.visit) &&
        saved.at <= Date.now() && Date.now() - saved.at < 86400000 && Array.isArray(saved.sent)) state = saved;
  } catch {}
  if (!state) {
    if (!window.crypto?.randomUUID) return;
    state = {visit:window.crypto.randomUUID(),at:Date.now(),sent:[]};
  }
  const guardar = () => {
    try { sessionStorage.setItem(key,JSON.stringify(state)); } catch {}
  };
  guardar();
  const pending = new Set();
  let practica = Number(state.sent.find(id => /^(inicio|completa)[1-8]$/.test(id))?.slice(-1)) || 0;
  const send = async (hito, leccion) => {
    if (navigator.globalPrivacyControl || navigator.doNotTrack === "1") return;
    if (hito === "inicio" || hito === "completa") practica ||= leccion;
    const id = hito === "precio" ? (practica ? "precio-tras-practica" : "precio") + (leccion || "") : hito + (leccion || "");
    if (pending.has(id) || state.sent.includes(id)) return;
    pending.add(id);
    try {
      const body = JSON.stringify({ sample:"nivel-0",visit:state.visit,hito,leccion,canal,...tags,...(hito === "precio" ? {desde:practica} : {}) });
      const r = await fetch("/api/tia?action=sample-open", {
        method:"POST",headers:{"content-type":"application/json"},body,
        keepalive:true,credentials:"omit",redirect:"error",referrerPolicy:"origin"
      });
      if (r.ok && (await r.json())?.ok === true) {
        state.sent.push(id);
        guardar();
      }
    } catch {} finally { pending.delete(id); }
  };
  let waiting = false;
  window.bojNivel0 = (hito,leccion) => {
    if (!["apertura","inicio","completa","modulo","precio"].includes(hito)) return;
    if (["inicio","completa"].includes(hito) && (!Number.isInteger(leccion) || leccion < 1 || leccion > 8)) return;
    if (hito === "apertura" && document.visibilityState === "hidden") {
      if (!waiting) {
        waiting = true;
        document.addEventListener("visibilitychange",function visible(){
          if (document.visibilityState !== "visible") return;
          document.removeEventListener("visibilitychange",visible);
          send("apertura");
        });
      }
      return;
    }
    return send(hito,leccion);
  };
})();
