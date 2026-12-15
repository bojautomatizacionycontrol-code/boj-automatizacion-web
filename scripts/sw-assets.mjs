// Local-only. No network calls. Keep the private paths out of the Worker.
import { createHash } from "node:crypto";
import { open, readFile, realpath, writeFile } from "node:fs/promises";
import { dirname, extname, isAbsolute } from "node:path";
import { pathToFileURL } from "node:url";

const source = new URL("../.local-tia/sw/", import.meta.url);
const destination = new URL("../server/solidworks/assets.json", import.meta.url);
const kinds = ["zip", "pdf"];
const invalid = () => new Error("Archivos de SolidWorks ausentes o distintos del manifiesto");

async function files() {
  const data = JSON.parse(await readFile(new URL("manifest.json", source), "utf8"));
  const root = await realpath(source);
  for (const kind of kinds) {
    const file = data[kind];
    if (!isAbsolute(file.path) || dirname(await realpath(file.path)) !== root ||
        extname(file.path).toLowerCase() !== "." + kind ||
        !Number.isSafeInteger(file.bytes) || file.bytes <= 0 ||
        !/^[a-f0-9]{64}$/.test(file.sha256)) throw invalid();
  }
  return data;
}

async function* readParts(file, kind, chunkBytes) {
  const handle = await open(file.path, "r");
  try {
    const stat = await handle.stat();
    if (!stat.isFile() || stat.size !== file.bytes) throw invalid();
    const hash = createHash("sha256");
    for (let offset = 0; offset < file.bytes; offset += chunkBytes) {
      const value = Buffer.allocUnsafe(Math.min(chunkBytes, file.bytes - offset));
      for (let pos = 0; pos < value.length;) {
        const { bytesRead } = await handle.read(value, pos, value.length - pos, offset + pos);
        if (!bytesRead) throw invalid();
        pos += bytesRead;
      }
      if (!offset && (kind === "zip" ? value.toString("hex", 0, 4) !== "504b0304" :
        value.toString("ascii", 0, 5) !== "%PDF-")) throw invalid();
      hash.update(value);
      const sha256 = createHash("sha256").update(value).digest("hex");
      yield { value, metadata: { sha256, bytes: value.length }, kind, index: offset / chunkBytes };
    }
    const end = await handle.stat();
    if (end.size !== stat.size || end.mtimeMs !== stat.mtimeMs || hash.digest("hex") !== file.sha256) {
      throw invalid();
    }
  } finally {
    await handle.close();
  }
}

async function buildManifest() {
  const inputs = await files();
  const output = {};
  for (const kind of kinds) {
    const { sha256, bytes } = inputs[kind];
    const chunks = [];
    // Bootstrap without importing KV, which itself imports the pinned manifest.
    for await (const { metadata } of readParts(inputs[kind], kind, 20 * 1024 * 1024)) chunks.push(metadata);
    output[kind] = { sha256, bytes, chunks };
  }
  return JSON.stringify(output, null, 2) + "\n";
}

// for await (const {key, value, metadata} of swChunks()) await binding.put(key, value, {metadata});
// Each yielded Buffer is already checked against the manifest shipped with the Worker.
export async function* swChunks() {
  try {
    const { swParts, swChunkBytes } = await import("../server/solidworks/kv.js");
    const pinned = JSON.parse(await readFile(destination, "utf8"));
    const inputs = await files();
    for (const kind of kinds) {
      const expected = swParts(1, kind);
      const file = inputs[kind];
      if (file.sha256 !== pinned[kind].sha256 || file.bytes !== pinned[kind].bytes) throw invalid();
      for await (const chunk of readParts(file, kind, swChunkBytes)) {
        const { key, metadata } = expected[chunk.index];
        if (chunk.metadata.sha256 !== metadata.sha256 || chunk.metadata.bytes !== metadata.bytes) throw invalid();
        yield { ...chunk, key };
      }
    }
  } catch {
    throw invalid();
  }
}

async function main(command = "--dry-run") {
  if (command === "--manifest") return process.stdout.write(await buildManifest());
  if (command === "--init") return writeFile(destination, await buildManifest(), { flag: "wx" });
  if (command !== "--dry-run") throw invalid();
  let parts = 0, bytes = 0;
  for await (const { metadata } of swChunks()) {
    parts += 1;
    bytes += metadata.bytes;
  }
  console.log(JSON.stringify({ parts, bytes }));
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  main(process.argv[2]).catch(() => {
    console.error("No se pudo verificar el material de SolidWorks. Uso: --dry-run | --manifest | --init (solo una vez).");
    process.exitCode = 1;
  });
}
