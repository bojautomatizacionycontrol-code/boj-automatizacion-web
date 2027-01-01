import { validId } from "./mercadopago.js";

const utmKeys = ["utm_source", "utm_medium", "utm_campaign"];
const acceptedKeys = new Set(["visit", "sample", ...utmKeys]);
const sampleNames = new Set(["enclavamiento", "temporizador-ton", "motor-view", "motor-start", "motor-complete"]);
const campaignValue = /^[a-z][a-z0-9_-]{0,47}$/i;
const attributionSeconds = 7 * 86400;

// La muestra introductoria solo acepta categorías conocidas, nunca URL, textos
// de campaña, identificadores de anuncios ni respuestas del alumno.
const zeroFields = {
  hito: ["apertura", "inicio", "completa", "modulo", "precio"],
  canal: ["impultienda", "boj"],
  fuente: ["fb", "ig", "otra", "directo", "qa"],
  medio: ["paid_social", "organic_social", "otro", "prueba"],
  campana: ["nivel0_lanzamiento", "otra", "directo", "prueba"],
  pieza: ["reel", "carrusel", "imagen", "otra", "prueba"],
};
const zeroKeys = new Set(["visit", "sample", "leccion", "desde", ...Object.keys(zeroFields)]);

function readZeroOpen(body) {
  if (Object.keys(body).some(key => !zeroKeys.has(key))) return null;
  const clean = { sample: "nivel-0", visit: body.visit };
  for (const [field, values] of Object.entries(zeroFields)) {
    if (!Object.hasOwn(body, field) || !values.includes(body[field])) return null;
    clean[field] = body[field];
  }
  // El envío al abrir el precio puede adelantarse al primer clic en una red lenta.
  if (Object.hasOwn(body, "desde")) {
    if (clean.hito !== "precio" || !Number.isInteger(body.desde) || body.desde < 0 || body.desde > 8) return null;
    clean.desde = body.desde;
  }
  const needsLesson = clean.hito === "inicio" || clean.hito === "completa";
  if (Object.hasOwn(body, "leccion")) {
    if ((!needsLesson && clean.hito !== "precio") || !Number.isInteger(body.leccion) ||
        body.leccion < 1 || body.leccion > 8) return null;
    clean.leccion = body.leccion;
  } else if (needsLesson) return null;
  return clean;
}

export function readSampleOpen(body) {
  if (!validId(body?.visit)) return null;
  if (body.sample === "nivel-0") return readZeroOpen(body);
  if (!sampleNames.has(body.sample) ||
      Object.keys(body).some(key => !acceptedKeys.has(key))) return null;

  const values = utmKeys.map(key => body[key]);
  const direct = values.every(value => value === undefined);
  if (!direct && !values.every(value => typeof value === "string" && campaignValue.test(value))) return null;
  const { visit, sample } = body;
  return direct ? { visit, sample } : {
    visit, sample,
    ...Object.fromEntries(utmKeys.map((key, index) => [key, values[index].toLowerCase()])),
  };
}

export function createFunnelStore(db) {
  return {
    async openZero(visitHash, { hito, leccion, canal, fuente, medio, campana, pieza, desde }) {
      // Bit 0 = lección 1, bit 7 = lección 8. Un único UPSERT conserva el
      // primer origen aunque lleguen dos hitos a la vez o se reintenten.
      const bit = leccion ? 1 << (leccion - 1) : 0;
      const started = hito === "inicio" || hito === "completa" ? bit : desde ? 1 << (desde - 1) : 0;
      const completed = hito === "completa" ? bit : 0;
      const test = fuente === "qa" || [medio, campana, pieza].includes("prueba");
      await db.prepare(`
        INSERT INTO tia_n0_visits
          (visit_hash, canal, fuente, medio, campana, pieza, is_test, opened_at,
           started_mask, completed_mask, module_at, price_at, price_mask, price_after_practice_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, unixepoch(), ?, ?,
                CASE WHEN ? THEN unixepoch() END, CASE WHEN ? THEN unixepoch() END, ?,
                CASE WHEN ? THEN unixepoch() END)
        ON CONFLICT(visit_hash) DO UPDATE SET
          is_test = is_test | excluded.is_test,
          started_mask = started_mask | excluded.started_mask,
          completed_mask = completed_mask | excluded.completed_mask,
          module_at = coalesce(module_at, excluded.module_at,
            CASE WHEN (completed_mask | excluded.completed_mask) = 255 THEN unixepoch() END),
          price_at = coalesce(price_at, excluded.price_at),
          price_mask = price_mask | excluded.price_mask,
          price_after_practice_at = coalesce(price_after_practice_at, excluded.price_after_practice_at,
            CASE WHEN ? AND started_mask <> 0 THEN excluded.price_at END)
      `).bind(visitHash, canal, fuente, medio, campana, pieza, test ? 1 : 0, started, completed,
        hito === "modulo" ? 1 : 0, hito === "precio" ? 1 : 0, hito === "precio" ? bit : 0,
        desde ? 1 : 0, desde === undefined ? 1 : 0).run();
    },

    async open(visitHash, sample, { source, medium, campaign }) {
      if (sample.startsWith("motor-")) {
        // Un toque puede llegar antes que el aviso de visibilidad. Cada paso
        // acredita los anteriores sin duplicarlos ni sobrescribir la campaña.
        await db.prepare(`
          INSERT INTO tia_n1_motor
            (visit_hash, utm_source, utm_medium, utm_campaign, viewed_at, started_at, completed_at)
          VALUES (?, ?, ?, ?, unixepoch(), CASE WHEN ? THEN unixepoch() END, CASE WHEN ? THEN unixepoch() END)
          ON CONFLICT(visit_hash) DO UPDATE SET
            started_at = coalesce(tia_n1_motor.started_at, excluded.started_at),
            completed_at = coalesce(tia_n1_motor.completed_at, excluded.completed_at)
        `).bind(visitHash, source, medium, campaign, sample !== "motor-view" ? 1 : 0, sample === "motor-complete" ? 1 : 0).run();
        return;
      }
      await db.prepare(`
        INSERT INTO tia_n1_visits
          (visit_hash, utm_source, utm_medium, utm_campaign, first_opened_at, enclavamiento_at, temporizador_ton_at)
        VALUES (?, ?, ?, ?, unixepoch(), CASE WHEN ? THEN unixepoch() END, CASE WHEN ? THEN unixepoch() END)
        ON CONFLICT(visit_hash) DO UPDATE SET
          enclavamiento_at = coalesce(tia_n1_visits.enclavamiento_at, excluded.enclavamiento_at),
          temporizador_ton_at = coalesce(tia_n1_visits.temporizador_ton_at, excluded.temporizador_ton_at)
      `).bind(visitHash, source, medium, campaign, sample === "enclavamiento" ? 1 : 0, sample === "temporizador-ton" ? 1 : 0).run();
    },

    async link(orderId, visitHash) {
      await db.prepare(`
        INSERT INTO tia_n1_checkout_visits (order_id, visit_hash)
        SELECT o.id, v.visit_hash
          FROM tia_orders o JOIN tia_n1_visits v ON v.visit_hash = ?
         WHERE o.id = ? AND o.level = 1 AND v.first_opened_at BETWEEN unixepoch() - ? AND unixepoch()
        ON CONFLICT(order_id) DO NOTHING
      `).bind(visitHash, orderId, attributionSeconds).run();
    },
  };
}
