// Preview only. Run the production queries against isolated in-memory SQLite.
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { createD1Store } from "../server/tia/d1.js";
import { createFunnelStore } from "../server/tia/funnel.js";
import { escape } from "../server/tia/mail.js";

export function createDemoFunnel() {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys = ON");
  for (const file of ["d1.sql", "diagnosis.sql", "s7.sql", "autocad.sql", "zero.sql", "funnel.sql"]) {
    sqlite.exec(readFileSync(new URL("../server/tia/" + file, import.meta.url), "utf8"));
  }
  function statement(sql, args = []) {
    const query = sqlite.prepare(sql);
    return {
      bind: (...values) => statement(sql, values),
      first: async () => query.get(...args) ?? null,
      all: async () => ({ results: query.all(...args) }),
      run: async () => {
        const result = query.run(...args);
        return { success: true, meta: { changes: result.changes } };
      },
      execute: () => ({ results: query.all(...args) }),
    };
  }
  const db = {
    prepare: statement,
    async batch(statements) {
      sqlite.exec("BEGIN");
      try {
        const results = statements.map(query => query.execute());
        sqlite.exec("COMMIT");
        return results;
      } catch (error) {
        sqlite.exec("ROLLBACK");
        throw error;
      }
    },
  };
  const report = sqlite.prepare(readFileSync(new URL("../server/tia/funnel-report.sql", import.meta.url), "utf8"));
  const motor = sqlite.prepare(readFileSync(new URL("../server/tia/motor-report.sql", import.meta.url), "utf8"));
  return {
    binding: db,
    storage: createD1Store(db, "tia", true, true, true, true),
    funnel: { ...createFunnelStore(db), report: async () => report.all(), motor: () => motor.all() },
  };
}

const fields = [
  ["visits", "Recorridos con muestra"],
  ["checkout_visits", "Iniciaron un pago"],
  ["purchase_visits", "Llegaron a un pago aprobado"],
];
const sampleLink = "/cursos/tia-portal?utm_source=facebook&utm_medium=organic_social&utm_campaign=tia_n1_enclavamiento#tia-muestra";
const number = value => Number(value || 0).toLocaleString("es-AR");

export function renderFunnel(rows, activity = []) {
  const cards = fields.map(([key, label]) =>
    `<div><strong>${number(rows.reduce((sum, row) => sum + Number(row[key] || 0), 0))}</strong><span>${label}</span></div>`
  ).join("");
  const body = rows.map(row =>
    `<tr><th scope="row">${escape(row.utm_source || "Directo")}${row.utm_medium ? ` · ${escape(row.utm_medium)}` : ""}<small>${escape(row.utm_campaign || "Sin campaña")}</small></th>
      ${fields.map(([key]) => `<td>${number(row[key])}</td>`).join("")}
      <td>${number(row.approved_orders)}</td><td>${number(row.refunds)}</td></tr>`
  ).join("") || '<tr><td colspan="6">Todavía no hay recorridos en esta sesión de prueba.</td></tr>';
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Piloto de ventas · TIA Portal Nivel 1 | BOJ</title>
<style>
  *{box-sizing:border-box}body{margin:0;background:#eef4f8;color:#102d46;font:16px/1.5 system-ui,sans-serif}
  main{width:min(100% - 32px,980px);margin:clamp(24px,7vw,68px) auto}
  header{padding:clamp(20px,5vw,38px);background:#092337;color:#fff;border-top:4px solid #1eb4df;border-radius:16px}
  header p{margin:0;max-width:59ch;color:#cde8f7}header strong{font-size:14px;color:#7ee2fd;letter-spacing:.09em}
  h1{margin:6px 0 10px;line-height:1.14;font-size:clamp(28px,5vw,42px)}h2{margin:25px 0 10px;font-size:21px}
  .cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:20px 0}
  .cards div{padding:17px;background:#fff;border:1px solid #cfdfeb;border-radius:12px}
  .cards strong{display:block;font-size:38px;line-height:1.1;color:#036488}.cards span{display:block;margin-top:6px}
  .scroll{overflow-x:auto;background:#fff;border:1px solid #cfdfeb;border-radius:12px}
  table{width:100%;min-width:640px;border-collapse:collapse}th,td{padding:12px;text-align:left}
  thead th{background:#daeaf3}tbody tr+tr th,tbody tr+tr td{border-top:1px solid #dde8ef}
  small{display:block;color:#4e687d;font-weight:400}.actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:18px}
  a{padding:10px 14px;border-radius:8px;background:#006b91;color:white;font-weight:700;text-decoration:none}
  .refresh{background:white;color:#03526f;border:1px solid #c0d9e7}
  @media(max-width:600px){.cards{grid-template-columns:1fr}.cards strong{font-size:29px}}
</style></head><body><main>
  <header><strong>BOJ · VISTA PREVIA</strong><h1>Piloto de ventas del Nivel 1</h1>
  <p>Comprueba el recorrido desde la primera lección hasta el pago aprobado con datos de prueba. Los resultados pertenecen a esta sesión local.</p></header>
  <div class="cards">${cards}</div>
  <h2>Práctica del motor</h2>
  <div class="scroll" tabindex="0" role="region" aria-label="Práctica por campaña">
    <table><thead><tr><th>Campaña</th><th>Visible</th><th>Marcha</th><th>Marcha y paro</th><th>Lección 8</th><th>Lección 14</th></tr></thead>
    <tbody>${activity.map(r => `<tr><th>${escape(r.origen || "Directo")} · ${escape(r.campana || "Sin campaña")}</th>
    <td>${r.controles_visibles}</td><td>${r.arranques}</td><td>${r.arranque_y_paro}</td>
    <td>${r.abren_leccion_8}</td><td>${r.abren_leccion_14}</td></tr>`).join("")}</tbody></table>
  </div>
  <h2>Resultados por campaña</h2>
  <div class="scroll" tabindex="0" role="region" aria-label="Tabla de resultados por campaña">
    <table><thead><tr><th scope="col">Origen</th><th scope="col">Muestra</th><th scope="col">Inicio de pago</th><th scope="col">Pago aprobado</th><th scope="col">Pedidos vigentes</th><th scope="col">Reversiones</th></tr></thead>
    <tbody>${body}</tbody></table>
  </div>
  <nav class="actions" aria-label="Prueba del recorrido">
    <a href="${escape(sampleLink)}">Abrir ficha con campaña de prueba</a>
    <a class="refresh" href="/vista-piloto-n1">Actualizar resultados</a>
  </nav>
</main></body></html>`;
}
