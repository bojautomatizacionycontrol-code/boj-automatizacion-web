import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { s7Course } from "../src/content.js";

const [appSource, appPageSource, i18nSource, flipbookSource] = await Promise.all([
  readFile(new URL("../src/App.jsx", import.meta.url), "utf8"),
  readFile(new URL("../src/routes/app.jsx", import.meta.url), "utf8"),
  readFile(new URL("../src/i18n.js", import.meta.url), "utf8"),
  readFile(new URL("../src/components/DeferredManualFlipbook.jsx", import.meta.url), "utf8"),
]);

test("la FAQ explica la descarga y el acceso permanente al curso independiente", () => {
  const faq = s7Course.faq.map(({ answer }) => answer).join(" ");
  assert.match(faq, /Hotmart[\s\S]*descarga el ZIP[\s\S]*El acceso al curso es permanente/);
  assert.doesNotMatch(faq, /app pro|S7-PLC PRO|un mes|1 mes/i);
});

test("las FAQ inglesa y portuguesa distinguen los dos planes que incluyen formación", () => {
  assert.match(i18nSource, /Professional and Business include permanent access/);
  assert.match(i18nSource, /Profissional e Empresarial incluem acesso permanente/);
  assert.doesNotMatch(i18nSource, /Course \+ 1-month PRO App|Curso \+ App PRO por 1 mês/i);
  assert.match(i18nSource, /Monthly subscription and One-time monthly license include the PRO App only/);
  assert.match(i18nSource, /Assinatura Mensal e a licença mensal avulsa incluem somente o App PRO/);
});

test("los grupos con nombre accesible tienen un rol reconocido", () => {
  assert.match(appSource, /className="mock-footer-contact" role="group" aria-label=/);
  assert.match(appSource, /className="floating-contact" role="group" aria-label=/);
  assert.match(flipbookSource, /data-deferred-manual-flipbook=""\s+role="group"\s+aria-label=/);
  assert.equal((appPageSource.match(/className="app-pro-positioning-route" role="group" aria-label=/g) || []).length, 3);
});

test("la prueba social no afirma una cantidad de fallas sin respaldo visible", () => {
  assert.match(appPageSource, /title: "Diagnóstico con evidencia"/);
  assert.doesNotMatch(appPageSource, /Miles de fallas/);
});
