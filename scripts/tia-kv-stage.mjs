// Offline only. No Cloudflare credentials, remote client, copied files or source paths in output.
//   node scripts/tia-kv-stage.mjs --dry-run   verify six originals against the committed manifest
//   node scripts/tia-kv-stage.mjs --manifest  print a candidate for review when materials change
//   node scripts/tia-kv-stage.mjs --init      create the first manifest, never overwrite an existing one
import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { readFile, stat, writeFile } from "node:fs/promises";
import { isAbsolute, extname } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { assetSpec, maxAssetBytes } from "../server/tia/kv.js";

const local = new URL("../.local-tia/manifest.json", import.meta.url);
const committed = new URL("../server/tia/assets.json", import.meta.url);

async function inspect(path, kind) {
  if (typeof path !== "string" || !isAbsolute(path) || extname(path).toLowerCase() !== "." + kind) {
    throw new Error("source");
  }
  const before = await stat(path);
  if (!before.isFile() || before.size > maxAssetBytes || before.size < 5) throw new Error("size");
  const hash = createHash("sha256");
  const signature = kind === "zip" ? Buffer.from([0x50, 0x4b, 3, 4]) : Buffer.from("%PDF-");
  let bytes = 0;
  for await (const chunk of createReadStream(path)) {
    if (!bytes && !chunk.subarray(0, signature.length).equals(signature)) throw new Error("signature");
    bytes += chunk.length;
    if (bytes > before.size) throw new Error("changed");
    hash.update(chunk);
  }
  if (bytes !== before.size || (await stat(path)).mtimeMs !== before.mtimeMs) throw new Error("changed");
  return { sha256: hash.digest("hex"), bytes };
}

async function main(args) {
  const [command = "--dry-run"] = args;
  if (args.length > 1 || !["--dry-run", "--manifest", "--init"].includes(command)) {
    throw new Error("usage");
  }
  const paths = JSON.parse(await readFile(local, "utf8"));
  const manifest = {};
  const plan = [];
  const seen = new Set();
  for (const level of [1, 2, 3]) {
    manifest[level] = {};
    for (const kind of ["zip", "pdf"]) {
      const entry = await inspect(paths[level]?.[kind], kind);
      if (seen.has(entry.sha256)) throw new Error("duplicate");
      seen.add(entry.sha256);
      manifest[level][kind] = entry;
      plan.push(assetSpec(level, kind, manifest));
    }
  }
  const json = JSON.stringify(manifest, null, 2);
  if (command === "--manifest") return console.log(json);
  if (command === "--init") await writeFile(committed, json + "\n", { flag: "wx" });
  if (!isDeepStrictEqual(manifest, JSON.parse(await readFile(committed, "utf8")))) {
    throw new Error("mismatch");
  }
  // Immutable keys: review any new hashes, stage new keys with the metadata
  // below, then deploy the matching manifest. Never delete previous versions.
  console.log(JSON.stringify({ dryRun: true, entries: plan }, null, 2));
}

main(process.argv.slice(2)).catch(error => {
  const messages = {
    usage: "Solo se admiten --dry-run, --manifest o --init.",
    duplicate: "Dos materiales tienen contenido idéntico. Revisa los originales.",
    mismatch: "Los materiales difieren de assets.json. Usa --manifest para revisar las nuevas versiones.",
    changed: "Un original cambió durante la lectura. Repite la verificación.",
  };
  // File system error messages can contain private local paths.
  console.error(error.code === "EEXIST" ? "El manifiesto ya existe. No se reemplazó." :
    messages[error.message] ?? "No se pudieron verificar los seis archivos locales y el manifiesto.");
  process.exitCode = 1;
});
