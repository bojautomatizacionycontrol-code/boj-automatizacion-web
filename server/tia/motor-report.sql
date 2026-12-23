-- Informe privado por fecha de primera visualización, hora de Argentina.
-- Un recorrido por navegador y campaña, con vigencia de siete días.
SELECT date(m.viewed_at, 'unixepoch', '-3 hours') AS dia_arg,
  m.utm_source AS origen, m.utm_medium AS medio, m.utm_campaign AS campana,
  count(*) AS controles_visibles,
  count(m.started_at) AS arranques,
  count(m.completed_at) AS arranque_y_paro,
  round(100.0 * count(m.started_at) / count(*), 1) AS porcentaje_que_prueba,
  count(CASE WHEN v.enclavamiento_at >= m.viewed_at THEN 1 END) AS abren_leccion_8,
  count(CASE WHEN v.temporizador_ton_at >= m.viewed_at THEN 1 END) AS abren_leccion_14
FROM tia_n1_motor m
LEFT JOIN tia_n1_visits v ON v.visit_hash = m.visit_hash
WHERE m.viewed_at >= unixepoch() - 2592000
  AND coalesce(m.utm_source, '') <> 'qa_boj'
GROUP BY 1, 2, 3, 4
ORDER BY dia_arg DESC, controles_visibles DESC, origen, medio, campana;
