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
import { requireCheck, transferKV, UploadError } from "./tia-kv-transfer.mjs";
import { assetSpec } from "../server/tia/kv.js";

const title = "boj-tia-assets-test";
const local = new URL("../.local-tia/manifest.json", import.meta.url);
const committed = new URL("../server/tia/assets.json", import.meta.url);
const hash = bytes => createHash("sha256").update(bytes).digest("hex");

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
  return transferKV({ account: env.CLOUDFLARE_ACCOUNT_ID, namespaceId, token, title,
    files, request, sleep, action });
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
