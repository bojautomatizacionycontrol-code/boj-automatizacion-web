import { autocadFilenames, materialKinds, s7Filename, zeroFilename } from "./materials.js";
import { autocadLevel, diagnosisLevel, s7Level, zeroLevel } from "../../shared/tia-prices.js";

// Only the Worker receives the private KV binding. The signed order determines
// level and kind. No key, filename or metadata ever comes from a download URL.
export const maxAssetBytes = 25 * 1024 * 1024;

export function assetSpec(level, kind, manifest) {
  if (![1, 2, 3, diagnosisLevel, s7Level, autocadLevel, zeroLevel].includes(level) || !materialKinds(level).includes(kind)) {
    throw new TypeError("Material inválido");
  }
  const { sha256, bytes } = manifest?.[level]?.[kind] ?? {};
  if (typeof sha256 !== "string" || !/^[0-9a-f]{64}$/.test(sha256) ||
      !Number.isSafeInteger(bytes) || bytes < 1 || bytes > maxAssetBytes) {
    throw new TypeError("Manifiesto de material inválido");
  }
  // Upload contract: namespace.put(key, originalBytes, { metadata }).
  const folder = level === zeroLevel ? "automatizacion-desde-cero" : level === autocadLevel ? "autocad" : level === s7Level ? "s7-300-400" : level === diagnosisLevel ? "diagnostico" : level;
  return { key: `tia/${folder}/${sha256}.${kind}`, metadata: { sha256, bytes } };
}

export function createFiles(namespace, manifest) {
  async function open(level, kind) {
    const expected = assetSpec(level, kind, manifest);
    const file = await namespace.getWithMetadata(expected.key, "stream");
    const { value, metadata } = file ?? {};
    if (!(value instanceof ReadableStream) || metadata?.sha256 !== expected.metadata.sha256 ||
        metadata.bytes !== expected.metadata.bytes) {
      if (value instanceof ReadableStream) await value.cancel();
      throw new Error("Material no disponible");
    }
    return value;
  }

  return {
    async check(level, kind) {
      // KV doesn't have a HEAD operation. Cancel immediately after the metadata
      // check so starting a checkout never buffers or consumes the course body.
      const stream = await open(level, kind);
      await stream.cancel();
      return true;
    },

    async response(level, kind) {
      const stream = await open(level, kind);
      const name = kind === "zip" ? "curso.zip" : "guia.pdf";
      const label = level === diagnosisLevel ? "Diagnostico" : `Nivel-${level}`;
      const filename = level === zeroLevel ? zeroFilename : level === autocadLevel ? autocadFilenames[kind] : level === s7Level ? s7Filename : `BOJ-TIA-${label}-${name}`;
      return new Response(stream, {
        headers: {
          "Content-Type": "application/" + kind,
          "Content-Disposition": `attachment; filename="${filename}"`,
          "Cache-Control": "private, no-store",
          "X-Content-Type-Options": "nosniff",
          "Referrer-Policy": "no-referrer",
          "X-Robots-Tag": "noindex, nofollow",
          "Content-Security-Policy": "default-src 'none'; sandbox",
        },
      });
    },
  };
}
