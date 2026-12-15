// A recovery belongs to a verified order in the dedicated SolidWorks database.
// The row is both the rate limit and an outbox. A retry reuses the original
// timestamp so that its download links, payload and provider key stay identical.
const minute = 60000, hour = 60 * minute, lifetime = 23 * hour;
export function createRecoveries(db, safe) {
  return {
    reserve(id) {
      const now = Date.now();
      return safe(() => db.prepare(`
        INSERT INTO sw_recoveries (order_id, requested_at, next_attempt, pending, window_start, requests)
        SELECT id, ?, ?, 1, ?, 1 FROM sw_orders WHERE id = ? AND status = 'approved'
        ON CONFLICT (order_id) DO UPDATE SET
          requested_at = excluded.requested_at, next_attempt = excluded.next_attempt, pending = 1,
          window_start = CASE WHEN window_start <= ? THEN excluded.window_start ELSE window_start END,
          requests = CASE WHEN window_start <= ? THEN 1 ELSE requests + 1 END
        WHERE ((pending = 0 AND next_attempt <= ?) OR requested_at <= ?)
          AND (requests < 3 OR window_start <= ?)
        RETURNING order_id, requested_at
      `).bind(now, now + minute, now, id, now - hour, now - hour, now, now - lifetime, now - hour).first());
    },
    due() {
      const now = Date.now();
      return safe(async () => {
        const [, claimed] = await db.batch([
          db.prepare(`DELETE FROM sw_recoveries WHERE order_id IN
            (SELECT order_id FROM sw_recoveries WHERE requested_at <= ? LIMIT 64)`).bind(now - lifetime),
          db.prepare(`UPDATE sw_recoveries SET next_attempt = ?
            WHERE order_id IN (SELECT order_id FROM sw_recoveries
              WHERE pending = 1 AND next_attempt <= ? AND requested_at > ?
              ORDER BY next_attempt, order_id LIMIT 2)
            RETURNING order_id, requested_at`).bind(now + 5 * minute, now, now - lifetime),
        ]);
        return claimed.results;
      });
    },
    finish(job) {
      return safe(() => db.prepare(`UPDATE sw_recoveries SET pending = 0, next_attempt = ?
        WHERE order_id = ? AND requested_at = ? AND pending = 1 RETURNING order_id`)
        .bind(Date.now() + minute, job.order_id, job.requested_at).first());
    },
  };
}
