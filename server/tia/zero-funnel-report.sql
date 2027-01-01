-- Consulta privada. Cada fila de la tabla equivale a un recorrido, no a una persona.
-- El primer hito recibido fija la fecha y las categorías de atribución.
-- El clic en precio abre las dos opciones de compra y no confirma un pago.
-- El navegador indica desde qué lección se empezó a practicar antes del clic.
SELECT date(opened_at, 'unixepoch', '-3 hours') AS dia_arg,
  canal, fuente, medio, campana, pieza,
  count(*) AS aperturas,
  sum(started_mask <> 0) AS iniciaron,
  sum(completed_mask <> 0) AS completaron_una,
  sum((started_mask & 1) <> 0) AS iniciaron_1,
  sum((completed_mask & 1) <> 0) AS completaron_1,
  sum((started_mask & 2) <> 0) AS iniciaron_2,
  sum((completed_mask & 2) <> 0) AS completaron_leccion_2,
  sum((started_mask & 4) <> 0) AS iniciaron_3,
  sum((completed_mask & 4) <> 0) AS completaron_leccion_3,
  sum((started_mask & 8) <> 0) AS iniciaron_4,
  sum((completed_mask & 8) <> 0) AS completaron_leccion_4,
  sum((started_mask & 16) <> 0) AS iniciaron_5,
  sum((completed_mask & 16) <> 0) AS completaron_leccion_5,
  sum((started_mask & 32) <> 0) AS iniciaron_6,
  sum((completed_mask & 32) <> 0) AS completaron_leccion_6,
  sum((started_mask & 64) <> 0) AS iniciaron_7,
  sum((completed_mask & 64) <> 0) AS completaron_leccion_7,
  sum((started_mask & 128) <> 0) AS iniciaron_8,
  sum((completed_mask & 128) <> 0) AS completaron_leccion_8,
  count(module_at) AS completaron_8,
  count(price_at) AS ver_precio,
  count(price_after_practice_at) AS precio_tras_practica
FROM tia_n0_visits
WHERE opened_at >= unixepoch() - 2592000
  AND is_test = 0
GROUP BY 1, 2, 3, 4, 5, 6
ORDER BY dia_arg DESC, aperturas DESC, canal, fuente, medio, campana, pieza;
