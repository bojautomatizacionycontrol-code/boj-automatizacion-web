// Windows / Node 22+. No Wrangler login or global Cloudflare API key.
// node scripts/tia-kv-upload.mjs --dry-run          (default, local, no secrets)
// node scripts/tia-kv-upload.mjs --upload-test=<namespace-id>
// node scripts/tia-kv-upload.mjs --verify-test=<namespace-id>  (read-only)
// Set TIA_MODE=test, CLOUDFLARE_ACCOUNT_ID, TIA_KV_TEST_NAMESPACE_ID and
// TIA_KV_TEST_API_TOKEN in this process only. Restrict the token to the test
// account and Workers KV Storage Write (Read alone suffices for --verify-test).
// Use a new, unbound, classic KV namespace with a single writer. KV PUT is not
// atomic create-if-absent. Never run a second uploader against this namespace.
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { extname, isAbsolute } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { pathToFileURL } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { assetSpec } from "../server/tia/kv.js";

const title = "boj-tia-assets-test";
const local = new URL("../.local-tia/manifest.json", import.meta.url);
const committed = new URL("../server/tia/assets.json", import.meta.url);
const hash = bytes => createHash("sha256").update(bytes).digest("hex");

class UploadError extends Error {}
function requireCheck(pass, message) {
  if (!pass) throw new UploadError(message);
}

async function prepare(read) {
  const paths = JSON.parse(await read(local, "utf8"));
  const manifest = JSON.parse(await read(committed, "utf8"));
  const files = new Map();
  const seen = new Set();
  // Pin the verified bytes in memory so no later filesystem change can replace them.
  for (const level of [1, 2, 3]) {
    for (const kind of ["zip", "pdf"]) {
      const { key, metadata } = assetSpec(level, kind, manifest);
      const path = paths[level]?.[kind];
      requireCheck(typeof path === "string" && isAbsolute(path) && extname(path).toLowerCase() === "." + kind,
        "Falta un archivo local del material.");
      const bytes = await read(path);
      requireCheck(bytes.length === metadata.bytes && hash(bytes) === metadata.sha256 && !seen.has(metadata.sha256),
        "Los seis originales deben coincidir con el manifiesto y ser distintos.");
      seen.add(metadata.sha256);
      files.set(key, { metadata, bytes });
    }
  }
  return files;
}

export async function stageTestKV(args, env, { read = readFile, request = fetch, sleep = wait } = {}) {
  const [arg = "--dry-run"] = args;
  const target = /^--(upload|verify)-test=([a-f0-9]{32})$/.exec(arg);
  requireCheck(args.length <= 1 && (arg === "--dry-run" || target),
    "Usa --dry-run, --upload-test=<id> o --verify-test=<id>.");
  if (!target) {
    const files = await prepare(read);
    return { dryRun: true, localVerified: files.size, uploaded: 0, remoteVerified: 0 };
  }

  const [, action, namespaceId] = target;
  requireCheck(env.TIA_MODE === "test" && !env.VERCEL && env.NODE_ENV !== "production" &&
    namespaceId === env.TIA_KV_TEST_NAMESPACE_ID && /^[a-f0-9]{32}$/.test(env.CLOUDFLARE_ACCOUNT_ID ?? ""),
    "Se requiere un entorno local de prueba, la cuenta y el ID confirmado del espacio KV.");
  const token = env.TIA_KV_TEST_API_TOKEN;
  requireCheck(typeof token === "string" && /^\S+$/.test(token), "Falta el token restringido de KV de prueba.");
  const files = await prepare(read);
  const base = `https://api.cloudflare.com/client/v4/accounts/${env.CLOUDFLARE_ACCOUNT_ID}/storage/kv/namespaces/${namespaceId}`;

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
      "Se requiere el espacio KV clásico y exclusivo boj-tia-assets-test con el ID confirmado.");
    const { result: keys, result_info: info } = await call("/keys?limit=10");
    requireCheck(Array.isArray(keys) && !info?.cursor && keys.length <= files.size,
      "El espacio KV contiene más objetos de los esperados.");
    const found = new Set();
    for (const item of keys) {
      const file = files.get(item.name);
      requireCheck(file && !found.has(item.name) && item.expiration == null &&
        isDeepStrictEqual(item.metadata, file.metadata),
        "Se encontró una clave ajena, con vencimiento o con metadatos distintos. No se reemplazará.");
      found.add(item.name);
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
    throw new UploadError("Verificación incompleta. Espera la propagación de KV y ejecuta --verify-test con el mismo ID.");
  }
  requireCheck(existing.size === files.size, "Faltan archivos en el espacio KV de prueba.");
  return { dryRun: false, localVerified: files.size, uploaded, remoteVerified: existing.size };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(JSON.stringify(await stageTestKV(process.argv.slice(2), process.env)));
  } catch (error) {
    // Never print a token, customer data, API payload, source path or stack trace.
    console.error(error instanceof UploadError ? error.message :
      "No se completó la verificación de KV. Revisa el manifiesto, los archivos y la conexión.");
    process.exitCode = 1;
  }
}
