import { m2ImageSpecs, registerM2Images } from "../app/shared-eager.jsx";
import tiaHeroBackdrop from "../assets/m2/tia-portal-v18-1366.webp";

registerM2Images(import.meta.glob("../assets/m2/tia-portal-v18-*.webp", { eager: true, import: "default" }));
m2ImageSpecs.set(tiaHeroBackdrop, {
  stem: "tia-portal-v18",
  width: 1366,
  height: 704,
  widths: [640, 1366],
  formats: ["webp"],
  sizes: "100vw",
});

export { tiaHeroBackdrop };
