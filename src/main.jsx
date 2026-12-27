import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.jsx";
import { readBrowserRoute } from "./routes/browser-route.js";
import { loadRouteComponent, preloadRouteFamily } from "./routes/manifest.jsx";
import { prepareTiaReturn } from "./tia-return.js";
import "./styles.css";
import "./audit.css";
import "./m1-accessibility.css";

// Compatibilidad con enlaces antiguos de hash-routing (#/ruta). ANTES de montar
// React: si la URL trae un hash de RUTA legacy, lo convierte a una URL limpia con
// history.replaceState (sin recarga). No toca anclas intra-página (#planes-pro,
// #servicios-principales, etc.), conserva y combina los query strings, y no genera
// bucles (tras el replaceState el hash de ruta desaparece y no vuelve a entrar).
async function migrateLegacyHash() {
  const { hash, search } = window.location;
  if (!hash.startsWith("#/")) return; // solo hashes de RUTA; anclas "#ancla" intactas

  const [route, ...query] = hash.slice(1).split("?");
  const path = route === "/inicio" ? "/" : route.replace(/\/+$/, "") || "/";

  // Combinar el query actual (?...) con el que pudiera venir dentro del hash.
  // Ante conflicto de clave, prevalece el valor del hash legacy.
  const params = new URLSearchParams(search);
  for (const [key, value] of new URLSearchParams(query.join("?"))) params.set(key, value);
  // Solo el favorito histórico puede necesitar la lógica específica del curso.
  let bio;
  if (route === "/inicio" && window.location.pathname === "/") {
    try {
      const course = await preloadRouteFamily("/cursos/tia-portal");
      bio = course.legacyTiaBioPath(window.location, document.referrer, navigator.userAgent);
    } catch { /* Sin el módulo se conserva el destino histórico. */ }
  }
  const qs = params.toString();
  window.history.replaceState(!bio && hash === "#/inicio" && !qs ? { legacyHome: true } : null, "", bio || path + (qs ? "?" + qs : ""));
}

async function bootstrap() {
  await migrateLegacyHash();
  prepareTiaReturn(window);
  const rootElement = document.getElementById("root");
  const prerenderedRoute = rootElement.dataset.bojRoute;
  const browserRoute = readBrowserRoute(window);
  const legacyRouteMismatch = Boolean(
    rootElement.hasChildNodes() &&
    prerenderedRoute &&
    prerenderedRoute !== "/__boj_not_found__" &&
    prerenderedRoute !== browserRoute
  );
  const initialRoute = legacyRouteMismatch || !prerenderedRoute ? browserRoute : prerenderedRoute;
  const buildYear = Number(rootElement.dataset.bojBuildYear) || new Date().getFullYear();
  const InitialRouteComponent = await loadRouteComponent(initialRoute);
  const tree = (
    <React.StrictMode>
      <App initialRoute={initialRoute} initialRouteComponent={InitialRouteComponent} buildYear={buildYear} />
    </React.StrictMode>
  );

  if (rootElement.hasChildNodes() && !legacyRouteMismatch) {
    hydrateRoot(rootElement, tree, {
      onRecoverableError(error) {
        console.error("WEB-M3 hydration recovery", error);
      },
    });
    return;
  }

  if (legacyRouteMismatch) rootElement.replaceChildren();
  createRoot(rootElement).render(tree);
}

bootstrap().catch((error) => {
  console.error("WEB-M3 bootstrap failed", error);
});
