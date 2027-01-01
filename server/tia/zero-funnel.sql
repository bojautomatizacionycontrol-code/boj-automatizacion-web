-- Migración aditiva para el módulo gratuito del Nivel 0.
-- Un recorrido por navegador y campaña, sin identificar al alumno ni al pedido.
CREATE TABLE IF NOT EXISTS tia_n0_visits (
  visit_hash TEXT PRIMARY KEY NOT NULL CHECK (length(visit_hash) = 64),
  canal TEXT NOT NULL CHECK (canal IN ('impultienda', 'boj')),
  fuente TEXT NOT NULL CHECK (fuente IN ('fb', 'ig', 'otra', 'directo', 'qa')),
  medio TEXT NOT NULL CHECK (medio IN ('paid_social', 'organic_social', 'otro', 'prueba')),
  campana TEXT NOT NULL CHECK (campana IN ('nivel0_lanzamiento', 'otra', 'directo', 'prueba')),
  pieza TEXT NOT NULL CHECK (pieza IN ('reel', 'carrusel', 'imagen', 'otra', 'prueba')),
  is_test INTEGER NOT NULL CHECK (is_test IN (0, 1)),
  opened_at INTEGER NOT NULL,
  started_mask INTEGER NOT NULL CHECK (started_mask BETWEEN 0 AND 255),
  completed_mask INTEGER NOT NULL CHECK (completed_mask BETWEEN 0 AND 255),
  module_at INTEGER,
  price_at INTEGER,
  price_mask INTEGER NOT NULL CHECK (price_mask BETWEEN 0 AND 255),
  price_after_practice_at INTEGER,
  CHECK ((completed_mask & started_mask) = completed_mask),
  CHECK (price_after_practice_at IS NULL OR (price_at IS NOT NULL AND started_mask <> 0))
) STRICT;

CREATE INDEX IF NOT EXISTS tia_n0_visits_date ON tia_n0_visits (opened_at);
