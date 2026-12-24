import { hydrateRoot } from "react-dom/client";
import { landingFor } from "./cursos.js";
import { loadLanding } from "./Portada.jsx";

const root = document.getElementById("root");
const course = landingFor(root.dataset.bojRoute);
if (course) {
  loadLanding(course.id)
    .then(Page => hydrateRoot(root, <Page />))
    .catch(error => console.error("No se pudo iniciar la práctica", error));
}
