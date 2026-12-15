-- Add this table to the TIA database before enabling orders for Diagnóstico.
-- Programming levels retain their existing table, constraints, and data.
CREATE TABLE IF NOT EXISTS tia_diagnosis_orders (
  id TEXT PRIMARY KEY NOT NULL,
  level INTEGER NOT NULL CHECK (level = 4),
  amount INTEGER NOT NULL CHECK (amount > 0),
  name TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 180),
  email TEXT NOT NULL CHECK (length(email) BETWEEN 3 AND 320),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'approved', 'rejected', 'cancelled', 'refunded', 'charged_back')
  ),
  mp_order_id TEXT UNIQUE CHECK (trim(mp_order_id) <> ''),
  payment_id TEXT UNIQUE CHECK (trim(payment_id) <> ''),
  paid_at TEXT,
  sent_at TEXT,
  notified_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  version INTEGER NOT NULL DEFAULT 0 CHECK (version >= 0),
  retry_at INTEGER NOT NULL DEFAULT 0,
  CHECK (status <> 'approved' OR (mp_order_id IS NOT NULL AND payment_id IS NOT NULL))
) STRICT;

CREATE INDEX IF NOT EXISTS tia_diagnosis_orders_recovery ON tia_diagnosis_orders (lower(email), level, created_at DESC, id)
  WHERE status = 'approved';
CREATE INDEX IF NOT EXISTS tia_diagnosis_orders_unsent ON tia_diagnosis_orders (retry_at, created_at, id)
  WHERE status = 'approved' AND (sent_at IS NULL OR notified_at IS NULL);
CREATE INDEX IF NOT EXISTS tia_diagnosis_orders_recent ON tia_diagnosis_orders (created_at, retry_at, id)
  WHERE status IN ('pending', 'cancelled', 'rejected') AND mp_order_id IS NOT NULL;
