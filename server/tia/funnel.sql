-- Run alongside the existing TIA order schema. Neither table stores buyer data.
CREATE TABLE IF NOT EXISTS tia_n1_visits (
  visit_hash TEXT PRIMARY KEY NOT NULL CHECK (length(visit_hash) = 64),
  utm_source TEXT CHECK (length(utm_source) BETWEEN 1 AND 48),
  utm_medium TEXT CHECK (length(utm_medium) BETWEEN 1 AND 48),
  utm_campaign TEXT CHECK (length(utm_campaign) BETWEEN 1 AND 48),
  first_opened_at INTEGER NOT NULL,
  enclavamiento_at INTEGER,
  temporizador_ton_at INTEGER,
  CHECK ((utm_source IS NULL AND utm_medium IS NULL AND utm_campaign IS NULL)
      OR (utm_source IS NOT NULL AND utm_medium IS NOT NULL AND utm_campaign IS NOT NULL)),
  CHECK (enclavamiento_at IS NOT NULL OR temporizador_ton_at IS NOT NULL)
) STRICT;

CREATE INDEX IF NOT EXISTS tia_n1_visits_date ON tia_n1_visits (first_opened_at);

CREATE TABLE IF NOT EXISTS tia_n1_checkout_visits (
  order_id TEXT PRIMARY KEY NOT NULL REFERENCES tia_orders(id) ON DELETE CASCADE,
  visit_hash TEXT NOT NULL REFERENCES tia_n1_visits(visit_hash) ON DELETE CASCADE
) STRICT;

CREATE INDEX IF NOT EXISTS tia_n1_checkout_visits_by_visit ON tia_n1_checkout_visits (visit_hash);

-- La práctica integrada tiene su propia cohorte. Ver los controles no abre una lección.
CREATE TABLE IF NOT EXISTS tia_n1_motor (
  visit_hash TEXT PRIMARY KEY NOT NULL CHECK (length(visit_hash) = 64),
  utm_source TEXT CHECK (length(utm_source) BETWEEN 1 AND 48),
  utm_medium TEXT CHECK (length(utm_medium) BETWEEN 1 AND 48),
  utm_campaign TEXT CHECK (length(utm_campaign) BETWEEN 1 AND 48),
  viewed_at INTEGER NOT NULL,
  started_at INTEGER,
  completed_at INTEGER,
  CHECK ((utm_source IS NULL AND utm_medium IS NULL AND utm_campaign IS NULL)
      OR (utm_source IS NOT NULL AND utm_medium IS NOT NULL AND utm_campaign IS NOT NULL)),
  CHECK (completed_at IS NULL OR started_at IS NOT NULL)
) STRICT;

CREATE INDEX IF NOT EXISTS tia_n1_motor_date ON tia_n1_motor (viewed_at);
