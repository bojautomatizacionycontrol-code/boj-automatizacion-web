import { s7Level } from "../../shared/tia-prices.js";

export const s7Filename = "BOJ-S7-300-400-STEP7-Classic-ES-PT-BR.zip";

// S7 bundles both manuals, the simulator and the optional project in one ZIP.
// TIA Portal and SolidWorks still issue separate links for their PDFs.
export const materialKinds = level => level === s7Level ? ["zip"] : ["zip", "pdf"];
