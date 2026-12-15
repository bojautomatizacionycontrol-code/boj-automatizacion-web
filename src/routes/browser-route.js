import { turbineAssistantPaths } from "./route-families.js";

// Las visitas directas se redirigen en Vercel. También admitimos favoritos
// con #/ruta y navegación por historial sin perder la campaña ni el ancla.
const legacyPaths = new Map([
  ["/servicios/copiloto-de-turbinas", turbineAssistantPaths.es],
  ["/en/services/turbine-copilot", turbineAssistantPaths.en],
  ["/pt/servicos/copiloto-de-turbinas", turbineAssistantPaths.pt],
]);

export function readBrowserRoute({ location, history }) {
  const route = location.pathname.replace(/\/+$/, "") || "/";
  const destination = legacyPaths.get(route);
  if (!destination) return route;
  history.replaceState(history.state, "", destination + location.search + location.hash);
  return destination;
}
