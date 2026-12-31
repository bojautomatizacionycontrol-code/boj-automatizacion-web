import { createHash } from "node:crypto";
import { createRecoveries } from "../solidworks/recoveries.js";
import { autocadLevel, diagnosisLevel, s7Level, zeroLevel } from "../../shared/tia-prices.js";

const editable = new Set(["status", "mp_order_id", "payment_id", "paid_at", "sent_at", "notified_at"]);
const columns = `id, level, amount, name, email, status, mp_order_id, payment_id,
  paid_at, sent_at, notified_at, created_at, version`;

// One atomic claim, independent of the version used by webhooks. retry_at is Unix time.
// Prefer newly approved orders, then the oldest due work. A handful of
// permanently failing mailboxes must not starve every pending payment.
const claim = `
  UPDATE tia_orders SET retry_at = unixepoch() + CASE
    WHEN status = 'approved' OR unixepoch(created_at) > unixepoch() - 600 THEN 60
    WHEN unixepoch(created_at) > unixepoch() - 3600 THEN 600
    WHEN unixepoch(created_at) > unixepoch() - 21600 THEN 1800
    ELSE 7200 END
  WHERE id IN (
    SELECT id FROM (
      SELECT id, retry_at, created_at, 0 AS priority FROM tia_orders
      WHERE status = 'approved' AND (sent_at IS NULL OR notified_at IS NULL)
        AND retry_at <= unixepoch()
      UNION ALL
      SELECT id, retry_at, created_at, 1 AS priority FROM tia_orders
      WHERE status IN ('pending', 'cancelled', 'rejected') AND mp_order_id IS NOT NULL
        AND created_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-2 days')
        AND retry_at <= unixepoch()
    ) ORDER BY CASE WHEN priority = 0 AND retry_at = 0 THEN 0 ELSE 1 END,
      retry_at, priority, created_at, id LIMIT ?
  ) RETURNING ${columns}`;

const takeLimit = `
  INSERT INTO tia_limits (key_hash, attempts, expires_at) VALUES (?, 1, unixepoch() + ?)
  ON CONFLICT (key_hash) DO UPDATE SET
    attempts = CASE WHEN expires_at <= unixepoch() THEN 1 ELSE attempts + 1 END,
    expires_at = CASE WHEN expires_at <= unixepoch() THEN excluded.expires_at ELSE expires_at END
  WHERE attempts < ? OR expires_at <= unixepoch()
  RETURNING attempts, expires_at`;

function validOrder(id) {
  if (typeof id !== "string" || !/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(id)) {
    throw new TypeError("Identificador de pedido inválido");
  }
}

// Never propagate provider diagnostics or IDs into HTTP responses and logs.
async function safe(run) {
  try {
    return await run();
  } catch (cause) {
    const error = new Error("Almacenamiento D1 no disponible");
    if (/UNIQUE constraint failed: (?:tia|tia_diagnosis|s7|autocad|zero|sw)_orders\.(mp_order_id|payment_id)/i.test(cause?.message)) {
      error.code = "payment_conflict";
    }
    throw error;
  }
}

function createOrderStore(binding, product) {
  // Fixed SQL identifiers as a second boundary if the wrong D1 binding is supplied.
  const [courseLevel, table] = {
    diagnosis: [diagnosisLevel, "tia_diagnosis_orders"],
    s7: [s7Level, "s7_orders"],
    autocad: [autocadLevel, "autocad_orders"],
    zero: [zeroLevel, "zero_orders"],
  }[product] ?? [];
  const db = courseLevel ? {
    prepare: sql => binding.prepare(sql.replaceAll("tia_orders",table)),
    batch: statements => binding.batch(statements),
  } : product === "solidworks" ? {
    prepare: sql => binding.prepare(sql.replaceAll("tia_orders","sw_orders").replaceAll("tia_limits","sw_limits")),
    batch: statements => binding.batch(statements),
  } : binding;
  return {
    ...(product === "solidworks" ? {recoveries:createRecoveries(db,safe)} : {}),
    async create(order) {
      validOrder(order.id);
      const created = new Date(order.created_at ?? Date.now()).toISOString();
      return safe(() => db.prepare(`
        INSERT INTO tia_orders (${columns}) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        RETURNING ${columns}`).bind(
          order.id, order.level, order.amount, order.name, order.email.trim().toLowerCase(),
          order.status ?? "pending", order.mp_order_id ?? null, order.payment_id ?? null,
          order.paid_at ?? null, order.sent_at ?? null, order.notified_at ?? null, created, order.version ?? 0,
        ).first());
    },

    async get(id) {
      validOrder(id);
      return safe(() => db.prepare(`SELECT ${columns} FROM tia_orders WHERE id = ?`).bind(id).first());
    },

    async update(id, version, changes) {
      validOrder(id);
      const keys = Object.keys(changes);
      if (!Number.isSafeInteger(version) || version < 0 || !keys.length || keys.some(k => !editable.has(k))) {
        throw new TypeError("Actualización de pedido inválida");
      }
      // Only allowlisted column names enter the SQL. Values always use bound parameters.
      const assignments = keys.map(key => key + " = ?");
      if (changes.status === "approved") assignments.push("retry_at = 0");
      return safe(() => db.prepare(`
        UPDATE tia_orders SET ${assignments.join(", ")}, version = version + 1
        WHERE id = ? AND version = ? RETURNING ${columns}`
      ).bind(...keys.map(k => changes[k]), id, version).first());
    },

    async byEmail(email) {
      // One indexed lookup per course keeps distinct purchases recoverable.
      const levels = courseLevel ? `(${courseLevel})` : "(1), (2), (3)";
      return safe(async () => (await db.prepare(`
        WITH levels(n) AS (VALUES ${levels})
        SELECT ${columns} FROM tia_orders WHERE id IN (
          SELECT (SELECT id FROM tia_orders WHERE lower(email) = ? AND level = levels.n
            AND status = 'approved' ORDER BY created_at DESC, id LIMIT 1)
          FROM levels
        ) ORDER BY created_at DESC, id`
      ).bind(email.trim().toLowerCase()).all()).results);
    },

    async limit(key, max, seconds) {
      if (!Number.isSafeInteger(max) || !Number.isSafeInteger(seconds) || max < 1 || seconds < 1) return false;
      const hash = createHash("sha256").update(key).digest("hex");
      return safe(async () => !!(await db.prepare(takeLimit).bind(hash, seconds, max).first()));
    },

    // One sender across Worker invocations, including concurrent cron and
    // Webhook requests. Expiry also recovers a crashed sender. Reuse the
    // existing TTL table so this works on the already provisioned database.
    async claimMail(key) {
      const hash = createHash("sha256").update("mail:" + key).digest("hex");
      const lease = await safe(() => db.prepare(takeLimit).bind(hash, 60, 1).first());
      if (!lease) return null;
      // Only release a failed attempt. A late failure must not release a
      // newer sender's lease. Successful claims expire without another write.
      return () => safe(() => db.prepare(
        "DELETE FROM tia_limits WHERE key_hash = ? AND expires_at = ? RETURNING attempts"
      ).bind(hash, lease.expires_at).first());
    },

    async due(batchSize = 20) {
      if (!Number.isInteger(batchSize) || batchSize < 1 || batchSize > 20) throw new RangeError("Lote inválido");
      return safe(async () => {
        const [, claimed] = await db.batch([
          db.prepare(`DELETE FROM tia_limits WHERE key_hash IN (
            SELECT key_hash FROM tia_limits WHERE expires_at <= unixepoch() LIMIT 256
          )`),
          db.prepare(claim).bind(batchSize),
        ]);
        return claimed.results;
      });
    },
  };
}

export function createD1Store(binding, product="tia", includeDiagnosis=false, includeS7=false, includeAutocad=false, includeZero=false) {
  const primary = createOrderStore(binding,product);
  if (product !== "tia" || (!includeDiagnosis && !includeS7 && !includeAutocad && !includeZero)) return primary;

  // Separate tables leave the original course constraints and purchases intact.
  const extra = new Map();
  if (includeDiagnosis) extra.set(diagnosisLevel, createOrderStore(binding,"diagnosis"));
  if (includeS7) extra.set(s7Level, createOrderStore(binding,"s7"));
  if (includeAutocad) extra.set(autocadLevel, createOrderStore(binding,"autocad"));
  if (includeZero) extra.set(zeroLevel, createOrderStore(binding,"zero"));
  const stores = [primary, ...extra.values()];
  return {
    ...primary,
    create: order => (extra.get(order.level) ?? primary).create(order),
    async get(id) {
      for (const store of stores) {
        const row = await store.get(id);
        if (row) return row;
      }
      return null;
    },
    async update(id, version, changes) {
      for (const store of stores) {
        const row = await store.update(id,version,changes);
        if (row) return row;
      }
      return null;
    },
    async byEmail(email) {
      return (await Promise.all(stores.map(store => store.byEmail(email)))).flat();
    },
    async due(size = 20) {
      if (!Number.isInteger(size) || size < 1 || size > 20) throw new RangeError("Lote inválido");
      // Reserve a share for each extra course, then use the balance for TIA.
      const rows = [];
      const share = Math.max(1, Math.floor(size / stores.length));
      for (const store of extra.values()) {
        rows.push(...await store.due(share));
        if (rows.length === size) return rows;
      }
      return [...await primary.due(size - rows.length), ...rows];
    },
  };
}
