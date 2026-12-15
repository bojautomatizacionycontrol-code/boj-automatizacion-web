// BOJ · ARS por dólar vendedor BNA del 14/12/2026. El pedido congela el importe.
export const arsPerUsd = 1655;
// El identificador de pedido existente se guarda como entero. Diagnóstico es un curso independiente.
export const diagnosisLevel = 4;
export const diagnosisUsd = 49;
export const diagnosisName = "Diagnóstico y mantenimiento en TIA Portal";
export const prices = Object.freeze({ 1: 29 * arsPerUsd, 2: 29 * arsPerUsd, 3: 49 * arsPerUsd, [diagnosisLevel]: diagnosisUsd * arsPerUsd });
