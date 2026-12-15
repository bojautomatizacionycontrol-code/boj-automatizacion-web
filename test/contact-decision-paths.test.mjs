import { readRuntimeAppSource, readRuntimeStylesSource } from "./helpers/runtime-app-source.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const appSource = await readRuntimeAppSource();
const complianceSource = await readFile(new URL("../src/routes/compliance.jsx", import.meta.url), "utf8");
const stylesSource = await readRuntimeStylesSource();
const decisionPathsSource = complianceSource.slice(
  complianceSource.indexOf("const contactDecisionPaths = ["),
  complianceSource.indexOf("const legalAppOffers ="),
);
const contactPageSource = complianceSource.slice(
  complianceSource.indexOf("function ContactPage()"),
  complianceSource.indexOf("function ContactForm("),
);

test("Contacto presenta tres caminos de decisión claros", () => {
  assert.match(appSource, /const contactDecisionPaths = \[/);
  assert.match(appSource, /title: "Falla o línea detenida"/);
  assert.match(appSource, /title: "Proyecto, migración o tablero"/);
  assert.match(appSource, /title: "Curso, App PRO o licencias"/);
  assert.match(appSource, /aria-label="Tipos de consulta"/);
});

test("la urgencia deriva a WhatsApp y las demás consultas al formulario", () => {
  assert.match(decisionPathsSource, /action: "Priorizar por WhatsApp"[\s\S]*?external: true/);
  assert.equal((decisionPathsSource.match(/action: "Completar formulario"/g) || []).length, 2);
  assert.equal((decisionPathsSource.match(/href: "#consulta-tecnica"/g) || []).length, 2);
  assert.match(appSource, /<h2 id="consulta-tecnica" tabIndex=\{-1\}>Cuéntanos el caso<\/h2>/);
  assert.doesNotMatch(appSource, /className="contact-grid" id="consulta-tecnica"/);
});

test("los accesos de proyectos y cursos seleccionan su área en cada idioma sin borrar el borrador", () => {
  const expected = [
    ["consulta-tecnica", "Automatización industrial", "Cursos técnicos"],
    ["en-contact-form", "Industrial automation", "Technical training"],
    ["pt-formulario-contato", "Automação industrial", "Formação técnica"],
  ];
  for (const [anchor, project, training] of expected) {
    for (const [tone, interest] of [["project", project], ["training", training]]) {
      assert.match(complianceSource, new RegExp(`tone: "${tone}",\\s+interest: "${interest}",\\s+href: "#${anchor}"`));
    }
  }
  assert.match(complianceSource, /onClick=\{selectInterest\}/);
  assert.match(complianceSource, /setForm\(\(current\) => \(\{ \.\.\.current, interest: path\.interest \}\)\)/);
  assert.equal((complianceSource.match(/ContactForm form=\{form\} setForm=\{setForm\}/g) || []).length, 3);
});

test("el hero de Contacto mantiene WhatsApp y deriva la alternativa al formulario real", () => {
  assert.match(contactPageSource, /heroPrimary=\{\{ label: "Escribir por WhatsApp"[\s\S]*?external: true \}\}/);
  assert.match(contactPageSource, /heroSecondary=\{\{ label: "Completar formulario", href: "#consulta-tecnica" \}\}/);
  assert.doesNotMatch(
    contactPageSource.slice(0, contactPageSource.indexOf(">", contactPageSource.indexOf("heroSecondary"))),
    /mailto:/,
  );
});

test("el envío existente y los campos obligatorios permanecen intactos", () => {
  assert.match(appSource, /await sendContactForm\(\{ \.\.\.form, subject:/);
  assert.match(appSource, /name="name"[^>]*autoComplete="name"[^>]*required/);
  assert.match(appSource, /name="email" type="email"[^>]*autoComplete="email"[^>]*required/);
  assert.match(appSource, /name="message"[\s\S]*?required/);
});

test("los caminos tienen foco visible y adaptación móvil", () => {
  assert.match(stylesSource, /\.contact-route-grid\s*\{[\s\S]*?grid-template-columns: repeat\(3, minmax\(0, 1fr\)\)/);
  assert.match(stylesSource, /\.contact-route-card:focus-visible\s*\{/);
  assert.match(stylesSource, /@media \(max-width: 820px\)[\s\S]*?\.contact-route-grid\s*\{[\s\S]*?grid-template-columns: 1fr/);
  assert.match(stylesSource, /@media \(prefers-reduced-motion: reduce\)/);
});

test("los paneles principales de Contacto terminan alineados en escritorio", () => {
  assert.match(
    stylesSource,
    /@media \(min-width: 1181px\) \{[\s\S]*?\.contact-grid\s*\{[\s\S]*?align-items: stretch;[\s\S]*?\.contact-grid > \.contact-panel\s*\{[\s\S]*?display: flex;[\s\S]*?flex-direction: column;[\s\S]*?\.contact-grid > \.contact-panel > \.button-row\s*\{[\s\S]*?margin-top: auto;/,
  );
});
