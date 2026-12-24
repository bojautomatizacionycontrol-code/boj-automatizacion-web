// AutoCAD only. Requires a verified BOJ namespace and the two named originals.
// node scripts/tia-kv-autocad.mjs --dry-run <directory>
// node scripts/tia-kv-autocad.mjs --upload-prod=<namespace-id> <directory>
// node scripts/tia-kv-autocad.mjs --verify-prod=<namespace-id> <directory>
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { pathToFileURL } from "node:url";
import { assetSpec } from "../server/tia/kv.js";
import { autocadFilenames, materialKinds } from "../server/tia/materials.js";
import { autocadLevel } from "../shared/tia-prices.js";
import { requireCheck, transferKV, UploadError } from "./tia-kv-transfer.mjs";

export async function stageAutocadKV(args, env, { read = readFile, request = fetch, sleep = wait } = {}) {
  const [command, directory] = args;
  const target = /^--(upload|verify)-prod=([a-f0-9]{32})$/.exec(command);
  requireCheck(args.length === 2 && directory && (command === "--dry-run" || target),
    "Indica --dry-run, --upload-prod=<id> o --verify-prod=<id> y el directorio de venta.");
  const manifest = JSON.parse(await read(new URL("../server/tia/assets.json", import.meta.url), "utf8"));
  const files = new Map();
  const entries = [];
  for (const kind of materialKinds(autocadLevel)) {
    const { key, metadata } = assetSpec(autocadLevel, kind, manifest);
    const filename = autocadFilenames[kind];
    const bytes = await read(resolve(directory, filename));
    requireCheck(key.startsWith("tia/autocad/") && bytes.length === metadata.bytes &&
      createHash("sha256").update(bytes).digest("hex") === metadata.sha256,
      "El material de AutoCAD difiere del original aprobado.");
    files.set(key, { metadata, bytes });
    entries.push({ filename, key, metadata });
  }
  requireCheck(files.size === 2, "Se requieren el taller y el manual.");
  if (!target) return { dryRun: true, localVerified: files.size, uploaded: 0, remoteVerified: 0, entries };

  const [, action, namespaceId] = target;
  const account = env.CLOUDFLARE_ACCOUNT_ID;
  const token = env.TIA_KV_PROD_API_TOKEN;
  requireCheck(!env.VERCEL && env.TIA_MODE === "live" && /^[a-f0-9]{32}$/.test(account ?? "") &&
    namespaceId === env.TIA_KV_PROD_NAMESPACE_ID && typeof token === "string" && /^\S+$/.test(token),
    "Se requiere la cuenta de BOJ, el espacio KV de producción confirmado y el permiso temporal.");
  return transferKV({ account, namespaceId, token, title: "boj-tia-assets-prod",
    files, request, sleep, action, scoped: true });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(JSON.stringify(await stageAutocadKV(process.argv.slice(2), process.env), null, 2));
  } catch (error) {
    console.error(error instanceof UploadError ? error.message :
      "No se completó la verificación de los dos archivos de AutoCAD.");
    process.exitCode = 1;
  }
}
