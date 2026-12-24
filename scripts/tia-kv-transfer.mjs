// Single writer only. Read and verify all previous objects before writing a missing one.
import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
export class UploadError extends Error {}
export function requireCheck(pass, message) {
  if (!pass) throw new UploadError(message);
}

export async function transferKV({ account, namespaceId, token, title, files, request, sleep, action, scoped = false }) {
  const base = `https://api.cloudflare.com/client/v4/accounts/${account}/storage/kv/namespaces/${namespaceId}`;

  async function call(suffix, body) {
    const response = await request(base + suffix, {
      method: body ? "PUT" : "GET", body, signal: AbortSignal.timeout(90000),
      headers: { Authorization: "Bearer " + token }, redirect: "error", cache: "no-store",
    });
    if (!body && response.status === 404 && suffix.startsWith("/values/")) {
      await response.body?.cancel();
      return null;
    }
    requireCheck(response.ok, `Cloudflare rechazó la solicitud de KV (HTTP ${response.status}).`);
    if (!body && suffix.startsWith("/values/")) return response;
    const json = await response.json();
    requireCheck(json.success === true, "Cloudflare no confirmó la operación de KV.");
    return json;
  }

  async function inventory() {
    const { result: ns } = await call("");
    requireCheck(ns?.id === namespaceId && ns.title === title && ns.mode !== "instant" && ns.supports_url_encoding === true,
      "Se requiere el espacio KV clásico " + title + " con el ID confirmado.");
    const found = new Set();
    // A shared namespace must be inspected only for the intended immutable keys.
    for (const prefix of scoped ? files.keys() : [""]) {
      const filter = prefix ? "&prefix=" + encodeURIComponent(prefix) : "";
      const { result: keys, result_info: info } = await call("/keys?limit=10" + filter);
      requireCheck(Array.isArray(keys) && !info?.cursor && keys.length <= files.size,
        "El espacio KV contiene más objetos de los esperados.");
      for (const item of keys) {
        const file = files.get(item.name);
        requireCheck(file && (!prefix || prefix === item.name) && !found.has(item.name) &&
          item.expiration == null && isDeepStrictEqual(item.metadata, file.metadata),
          "Se encontró una clave ajena, con vencimiento o con metadatos distintos. No se reemplazará.");
        found.add(item.name);
      }
    }
    return found;
  }

  async function verifyValue(key) {
    const reply = await call("/values/" + encodeURIComponent(key));
    if (!reply) return false;
    const { metadata } = files.get(key);
    const digest = createHash("sha256");
    let count = 0;
    for await (const chunk of reply.body) {
      count += chunk.length;
      requireCheck(count <= metadata.bytes, "El archivo remoto tiene un tamaño inesperado.");
      digest.update(chunk);
    }
    requireCheck(!reply.headers.has("expiration") && count === metadata.bytes && digest.digest("hex") === metadata.sha256,
      "El archivo remoto difiere del original o tiene vencimiento. No se reemplazará.");
    return true;
  }

  // Check every existing key before the first PUT. A retry may skip previously
  // verified files, but never repairs, deletes or overwrites a mismatched one.
  const existing = await inventory();
  for (const key of existing) {
    requireCheck(await verifyValue(key), "El inventario de KV aún no coincide con sus archivos. Vuelve a verificar.");
  }
  let uploaded = 0;
  if (action === "upload") {
    for (const [key, { bytes, metadata }] of files) {
      if (existing.has(key)) continue;
      requireCheck(!await verifyValue(key), "Apareció una clave durante la carga. Revisa el inventario antes de continuar.");
      const form = new FormData();
      form.set("value", new Blob([bytes]), "asset");
      form.set("metadata", JSON.stringify(metadata));
      await call("/values/" + encodeURIComponent(key), form);
      uploaded++;
    }
  }

  // Reads can lag behind writes. Retry verification only, never retry a PUT.
  if (uploaded) {
    for (const delay of [0, 1500, 4000, 10000, 20000, 30000]) {
      if (delay) await sleep(delay);
      const current = await inventory();
      if (current.size !== files.size) continue;
      let checked = 0;
      for (const key of current) {
        if (await verifyValue(key)) checked++;
      }
      if (checked === files.size) return { dryRun: false, localVerified: files.size, uploaded, remoteVerified: checked };
    }
    throw new UploadError("Verificación incompleta. Espera la propagación de KV y ejecuta la verificación con el mismo ID.");
  }
  requireCheck(existing.size === files.size, "Faltan archivos en el espacio KV.");
  return { dryRun: false, localVerified: files.size, uploaded, remoteVerified: existing.size };
}
