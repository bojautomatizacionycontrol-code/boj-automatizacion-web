// BOJ · ARS por dólar vendedor BNA del 14/12/2026. El pedido congela el importe.
export const arsPerUsd = 1655;
// El identificador de pedido existente se guarda como entero. Diagnóstico es un curso independiente.
export const diagnosisLevel = 4;
export const diagnosisUsd = 49;
export const diagnosisName = "Diagnóstico y mantenimiento en TIA Portal";
export const s7Level = 5;
export const s7Usd = 49;
export const s7Name = "Diagnóstico S7-300/400 con STEP 7 Classic";
export const autocadLevel = 6;
export const autocadUsd = 29;
export const autocadName = "Dibujo en AutoCAD · Nivel 1";
// El 7 identifica este producto en los pedidos. El nivel que ve el alumno es 0.
export const zeroLevel = 7;
export const zeroUsd = 29;
// El lanzamiento en Argentina termina al comenzar el 18 de enero (UTC−3).
export const zeroOfferEnd = Date.parse("2027-01-18T03:00:00Z");
export const zeroBaseArs = 50995;
export const zeroLaunchArs = 40796;
export function zeroPriceAt(now = Date.now()) {
  return now < zeroOfferEnd ? zeroLaunchArs : zeroBaseArs;
}
export const zeroName = "Automatización industrial desde cero · Nivel 0";
export const prices = Object.freeze({
  1: 29 * arsPerUsd, 2: 29 * arsPerUsd, 3: 49 * arsPerUsd,
  [diagnosisLevel]: diagnosisUsd * arsPerUsd,
  [s7Level]: s7Usd * arsPerUsd,
  [autocadLevel]: autocadUsd * arsPerUsd,
  get [zeroLevel]() { return zeroPriceAt(); },
});
