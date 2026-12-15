-- Private aggregate for the last 30 days of lesson-opening cohorts.
-- Query from the TIA D1 console. This query returns no customer or order identifiers.
SELECT
  v.utm_source, v.utm_medium, v.utm_campaign,
  count(DISTINCT v.visit_hash) AS visits,
  count(DISTINCT CASE WHEN v.enclavamiento_at IS NOT NULL THEN v.visit_hash END) AS enclavamiento,
  count(DISTINCT CASE WHEN v.temporizador_ton_at IS NOT NULL THEN v.visit_hash END) AS temporizador_ton,
  count(DISTINCT CASE WHEN o.mp_order_id IS NOT NULL THEN v.visit_hash END) AS checkout_visits,
  count(o.mp_order_id) AS checkout_orders,
  count(DISTINCT CASE WHEN o.paid_at IS NOT NULL AND o.payment_id IS NOT NULL THEN v.visit_hash END) AS purchase_visits,
  count(CASE WHEN o.paid_at IS NOT NULL AND o.payment_id IS NOT NULL THEN 1 END) AS paid_orders,
  count(CASE WHEN o.paid_at IS NOT NULL AND o.payment_id IS NOT NULL AND o.status = 'approved' THEN 1 END) AS approved_orders,
  count(CASE WHEN o.paid_at IS NOT NULL AND o.payment_id IS NOT NULL AND o.status IN ('refunded', 'charged_back') THEN 1 END) AS refunds,
  coalesce(sum(CASE WHEN o.paid_at IS NOT NULL AND o.payment_id IS NOT NULL AND o.status = 'approved' THEN o.amount END), 0) AS approved_ars
FROM tia_n1_visits v
LEFT JOIN tia_n1_checkout_visits a ON a.visit_hash = v.visit_hash
LEFT JOIN tia_orders o ON o.id = a.order_id AND o.level = 1
WHERE v.first_opened_at >= unixepoch() - 2592000
GROUP BY v.utm_source, v.utm_medium, v.utm_campaign
ORDER BY visits DESC, v.utm_source, v.utm_medium, v.utm_campaign;
