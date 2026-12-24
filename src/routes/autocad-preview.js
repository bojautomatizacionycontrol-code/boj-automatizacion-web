import manualCover from "../assets/autocad-manual-preview/cover.webp";
import manualGoals from "../assets/autocad-manual-preview/goals.webp";
import manualInterface from "../assets/autocad-manual-preview/interface.webp";
import manualObjectSelection from "../assets/autocad-manual-preview/selection.webp";
import manualCoordinates from "../assets/autocad-manual-preview/coordinates.webp";
import manualTracking from "../assets/autocad-manual-preview/tracking.webp";
import manualMirrorScale from "../assets/autocad-manual-preview/mirror-scale.webp";
import manualFilletChamfer from "../assets/autocad-manual-preview/fillet-chamfer.webp";
import manualFlange from "../assets/autocad-manual-preview/flange.webp";
import manualLayers from "../assets/autocad-manual-preview/layers.webp";
import manualHatching from "../assets/autocad-manual-preview/hatching.webp";
import manualDimensions from "../assets/autocad-manual-preview/dimensions.webp";
import manualAnnotation from "../assets/autocad-manual-preview/annotation.webp";
import manualViewports from "../assets/autocad-manual-preview/viewports.webp";
import manualSupport from "../assets/autocad-manual-preview/support.webp";

export const manualSelection = [
  { page: 1, image: manualCover, es: "Portada", en: "Cover", pt: "Capa" },
  { page: 3, image: manualGoals, es: "Objetivos del nivel", en: "Learning goals", pt: "Objetivos do nível" },
  { page: 10, image: manualInterface, es: "Interfaz de AutoCAD", en: "AutoCAD interface", pt: "Interface do AutoCAD" },
  { page: 18, image: manualObjectSelection, es: "Selección de objetos", en: "Object selection", pt: "Seleção de objetos" },
  { page: 22, image: manualCoordinates, es: "Sistemas de coordenadas", en: "Coordinate systems", pt: "Sistemas de coordenadas" },
  { page: 26, image: manualTracking, es: "Orto y rastreo polar", en: "Ortho and polar tracking", pt: "Modo ortogonal e rastreamento polar" },
  { page: 35, image: manualMirrorScale, es: "Simetría y escala", en: "Mirroring and scaling", pt: "Espelhamento e escala" },
  { page: 38, image: manualFilletChamfer, es: "Empalme y chaflán", en: "Fillet and chamfer", pt: "Concordância e chanfro" },
  { page: 40, image: manualFlange, es: "Brida con chavetero", en: "Flange with a keyway", pt: "Flange com rasgo de chaveta" },
  { page: 45, image: manualLayers, es: "Organización por capas", en: "Organizing layers", pt: "Organização por camadas" },
  { page: 48, image: manualHatching, es: "Sombreados", en: "Hatching", pt: "Hachuras" },
  { page: 56, image: manualDimensions, es: "Cotas en cadena", en: "Chain dimensions", pt: "Cotas em cadeia" },
  { page: 59, image: manualAnnotation, es: "Anotación a escala 1:20", en: "Annotation at 1:20", pt: "Anotação em escala 1:20" },
  { page: 64, image: manualViewports, es: "Ventanas gráficas", en: "Layout viewports", pt: "Janelas de visualização" },
  { page: 70, image: manualSupport, es: "Plano final del soporte", en: "Final bracket drawing", pt: "Desenho final do suporte" },
];

export const manualPreviewImages = manualSelection.map(({ image }) => image);
