import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";

import { copilotCommercialIdentity, navItems } from "../src/content.js";
import { englishNavItems, languageRoutePairs, portugueseNavItems } from "../src/i18n.js";
import { getRouteMetadata, getSocialImageFamily } from "../src/route-metadata.js";
import { getRouteFamily } from "../src/routes/route-families.js";

const routes = [
  "/servicios/turbine-assistant",
  "/en/services/turbine-assistant",
  "/pt/servicos/turbine-assistant",
];

test("Turbine Assistant tiene rutas B2B propias sin reemplazar la App S7-PLC", () => {
  assert.deepEqual(
    languageRoutePairs.find((pair) => pair.es === routes[0]),
    { es: routes[0], en: routes[1], pt: routes[2] }
  );

  for (const [index, items] of [navItems, englishNavItems, portugueseNavItems].entries()) {
    const services = items.find((item) => item.children?.some((child) => child.path === routes[index]));
    assert.equal(services?.children.find((item) => item.path === routes[index])?.label, "Turbine Assistant");
    assert.ok(services, `Falta entrada de Servicios para ${routes[index]}`);
    assert.ok(items.some((item) => item.path === ["/app", "/en/app", "/pt/app"][index]));
  }

  for (const route of routes) {
    assert.equal(getRouteFamily(route), "copilot");
    assert.equal(getSocialImageFamily(route), "services");
    assert.match(getRouteMetadata(route).title, /^Turbine Assistant/);
  }
});

test("Turbine Assistant identifica las capturas como demostración y evita promesas no verificadas", async () => {
  const source = await readFile(new URL("../src/routes/copilot.jsx", import.meta.url), "utf8");
  assert.equal(copilotCommercialIdentity.seller, "Hexa Group Holding SAS");
  assert.equal(copilotCommercialIdentity.taxId, "30-71955124-2");
  assert.match(source, /providerLabel: "Proveedor y facturador de Turbine Assistant"/);
  assert.match(source, /copilotCommercialIdentity\.seller/);
  assert.match(source, /copilotCommercialIdentity\.taxId/);
  assert.match(source, /No representa una instalación de cliente/);
  assert.match(source, /does not acquire live signals/);
  assert.match(source, /no adquiere señales en tiempo real/);
  assert.match(source, /não adquire sinais em tempo real/);
  assert.match(source, /El alcance y la cotización se acuerdan por separado/);
  assert.doesNotMatch(source, /Hotmart|checkout|precio fijo|implantad[oa] en una semana/i);

  assert.doesNotMatch(source, /Copiloto de Turbinas|Turbine Copilot|copiloto-demo/i);
  assert.match(source, /SIM-VE-M07/);
  assert.match(source, /P&ID/);
  assert.match(source, /CC BY-SA 4\.0/);
  for (const id of ["sgt3d", "general", "instrumentos", "pid", "ficha", "tren"]) {
    const filename = `turbine-${id}.jpg`;
    assert.ok(source.includes(filename), `Falta ${filename} en la galería`);
    const asset = await stat(new URL(`../src/assets/${filename}`, import.meta.url));
    assert.ok(asset.size > 10_000 && asset.size < 250_000, `${filename}: tamaño fuera de rango`);
  }
});
