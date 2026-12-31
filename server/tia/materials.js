import { s7Level, zeroLevel } from "../../shared/tia-prices.js";

export const s7Filename = "BOJ-S7-300-400-STEP7-Classic-ES-PT-BR.zip";
export const zeroFilename = "BOJ-Automatizacion-Industrial-Nivel-0.zip";

export const autocadFilenames = Object.freeze({
  zip: "BOJ-AutoCAD-Nivel-1-Taller-y-practicas.zip",
  pdf: "BOJ-AutoCAD-Nivel-1-Manual.pdf",
});

// S7 and Nivel 0 bundle all their materials in one ZIP.
// The other courses issue separate links for their PDFs.
export const materialKinds = level => level === s7Level || level === zeroLevel ? ["zip"] : ["zip", "pdf"];
