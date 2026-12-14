-- One-time schema for a dedicated D1 database. Access only through the Worker binding.
CREATE TABLE tia_orders (
  id TEXT PRIMARY KEY NOT NULL,
  level INTEGER NOT NULL CHECK (level IN (1, 2, 3)),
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

CREATE INDEX tia_orders_recovery ON tia_orders (lower(email), level, created_at DESC, id)
  WHERE status = 'approved';
CREATE INDEX tia_orders_unsent ON tia_orders (retry_at, created_at, id)
  WHERE status = 'approved' AND (sent_at IS NULL OR notified_at IS NULL);
CREATE INDEX tia_orders_recent ON tia_orders (created_at, retry_at, id)
  WHERE status IN ('pending', 'cancelled', 'rejected') AND mp_order_id IS NOT NULL;

CREATE TABLE tia_limits (
  key_hash TEXT PRIMARY KEY NOT NULL CHECK (length(key_hash) = 64),
  attempts INTEGER NOT NULL CHECK (attempts > 0),
  expires_at INTEGER NOT NULL
) STRICT;

CREATE INDEX tia_limits_expiry ON tia_limits (expires_at);
