// Navegación de la muestra HTML. Una vista por pantalla y pestaña, sin contar cada redibujado del simulador.
(() => {
  "use strict";
  const base = "/muestras/automatizacion-desde-cero/modulo-1";
  const privada = () => navigator.globalPrivacyControl || navigator.doNotTrack === "1";
  if (location.origin !== "https://www.bojautomatizacion.com" || privada()) return;
  const q = new URLSearchParams(location.search);
  if (["utm_source","utm_medium","utm_campaign","utm_content"].some(k =>
    q.getAll(k).some(v => /^(?:qa_boj|boj_qa|qa|prueba|test)(?:$|[_-])/i.test(v.trim())))) return;
  const unico = k => q.getAll(k).length === 1 ? q.get(k).toLowerCase().trim() : "";
  const canal = unico("origen") === "impultienda" ? "impultienda" : "boj";
  // Lista cerrada. Se omiten fbclid, parámetros libres, correo, respuestas y avance.
  const etiquetas = new URLSearchParams();
  for (const [k, patron] of Object.entries({
    utm_source: /^(?:fb|ig|facebook|instagram|tiktok|linktree)$/,
    utm_medium: /^(?:paid_social|organic_social)$/,
    utm_campaign: /^nivel0_lanzamiento$/,
    utm_content: /^(?:reel|carrusel_[1-4]|primer_paso_industria)$/
  })) {
    const valor = unico(k);
    if (patron.test(valor)) etiquetas.set(k,valor);
  }
  const marca = "boj-n0-vistas-" + canal + "-" + etiquetas;
  const pantallas = new Set(["bienvenida","inicio","recorrido","practica","desafio","logro","curso-completo"]);
  const vistas = new Set();
  try {
    const previo = JSON.parse(sessionStorage.getItem(marca));
    if (Array.isArray(previo)) previo.forEach(ruta => vistas.add(ruta));
  } catch {}

  function cargar() {
    window.va = window.va || ((...args) => (window.vaq = window.vaq || []).push(args));
    window.va("beforeSend", vista => {
      if (privada() || vista.type !== "pageview") return null;
      const url = new URL(vista.url);
      if (!url.pathname.startsWith(base + "/")) return null;
      url.hash = "";
      url.search = etiquetas.toString();
      return { ...vista, url: url.href };
    });
    const js = document.createElement("script");
    js.defer = true;
    js.dataset.disableAutoTrack = "1";
    js.src = "/_vercel/insights/script.js";
    document.head.append(js);
  }

  let pendiente, listo = false;
  function mostrar() {
    if (!pendiente || document.visibilityState !== "visible" || privada()) return;
    const path = pendiente;
    pendiente = null;
    if (vistas.has(path)) return;
    if (!listo) { cargar(); listo = true; }
    window.va("pageview",{route:path,path});
    vistas.add(path);
    try { sessionStorage.setItem(marca,JSON.stringify([...vistas])); } catch {}
  }
  document.addEventListener("visibilitychange", mostrar);
  window.bojVistaN0 = (numero, seccion, final, previa) => {
    if (!Number.isInteger(numero) || numero < 1 || numero > 8 || !pantallas.has(seccion)) return;
    // Una pantalla de logro recuperada es un repaso. Las ocho pueden completarse en cualquier orden.
    const leccion = base + "/" + canal + "/leccion-" + numero + "/";
    if (seccion === "logro") {
      if (previa) seccion = "repaso";
      else if (vistas.has(leccion+"logro") || vistas.has(leccion+"modulo-completo")) return;
      else if (final) seccion = "modulo-completo";
    }
    pendiente = leccion + seccion;
    mostrar();
  };
})();
