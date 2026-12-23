import { validId } from "./mercadopago.js";

const utmKeys = ["utm_source", "utm_medium", "utm_campaign"];
const acceptedKeys = new Set(["visit", "sample", ...utmKeys]);
const sampleNames = new Set(["enclavamiento", "temporizador-ton", "motor-view", "motor-start", "motor-complete"]);
const campaignValue = /^[a-z][a-z0-9_-]{0,47}$/i;
const attributionSeconds = 7 * 86400;

export function readSampleOpen(body) {
  if (!validId(body?.visit) || !sampleNames.has(body.sample) ||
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
