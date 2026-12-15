import assets from "./assets.json" with { type: "json" };

// Keep sufficient space under KV's per-value limit. Each immutable key identifies
// one part of one revision. The requested URL never supplies a path or part number.
export const swChunkBytes = 20 * 1024 * 1024;
const validHash = value => typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
const unavailable = () => new Error("Material no disponible");

export function swParts(level, kind) {
  if (level !== 1 || !["zip", "pdf"].includes(kind)) throw new TypeError("Material inválido");
  const { sha256, bytes, chunks } = assets[kind];
  if (!validHash(sha256) || !Number.isSafeInteger(bytes) || bytes < 1 ||
      !Array.isArray(chunks) || chunks.length !== Math.ceil(bytes / swChunkBytes)) {
    throw new TypeError("Manifiesto inválido");
  }
  return chunks.map((part, index) => {
    if (!validHash(part.sha256) || part.bytes !== Math.min(swChunkBytes, bytes - index * swChunkBytes)) {
      throw new TypeError("Fragmento inválido");
    }
    return {
      key: "solidworks/1/" + sha256 + "." + kind + "/" + String(index + 1).padStart(3, "0"),
      metadata: { sha256: part.sha256, bytes: part.bytes },
    };
  });
}

// Do not hold a KV stream open when a client disconnects or a part is invalid.
async function cancel(stream) {
  try { await stream?.cancel(); } catch { /* Already closed or failed. */ }
}

// In workerd, keep the bytes inside native streams. KV objects are pinned by
// their metadata and checked on upload. FixedLengthStream sets Content-Length
// and enforces the aggregate byte count without a JS callback per KV packet.
function nativeBody(parts, first, open, bytes) {
  const { readable, writable } = new FixedLengthStream(bytes);
  async function pump() {
    try {
      for (let i = 0; i < parts.length; i++) {
        const source = i === 0 ? first : await open(parts[i]);
        // A client disconnect cancels the active KV stream through pipeTo.
        // Keep the sink open only between parts. Sanitize any error below.
        await source.pipeTo(writable, { preventClose: i + 1 < parts.length, preventAbort: true });
      }
    } catch {
      try { await writable.abort(unavailable()); } catch { /* Client disconnected. */ }
    }
  }
  // The response reader provides backpressure, so don't await the pump here.
  void pump();
  return readable;
}

// Portable fallback for Node and runtimes without Workers' FixedLengthStream.
function webBody(parts, first, open) {
  let reader = first.getReader();
  let index = 0, received = 0, cancelled = false;
  return new ReadableStream({
    async pull(controller) {
      try {
        while (!cancelled) {
          if (!reader) {
            const stream = await open(parts[index]);
            if (cancelled) return cancel(stream);
            reader = stream.getReader();
          }
          const { done, value } = await reader.read();
          if (cancelled) return;
          const expected = parts[index].metadata.bytes;
          if (!done) {
            if (!(value instanceof Uint8Array) || received + value.byteLength > expected) throw unavailable();
            received += value.byteLength;
            controller.enqueue(value);
            return;
          }
          reader.releaseLock();
          reader = null;
          if (received !== expected) throw unavailable();
          received = 0;
          if (++index === parts.length) return controller.close();
        }
      } catch {
        await cancel(reader);
        if (!cancelled) controller.error(unavailable());
      }
    },
    async cancel() {
      cancelled = true;
      await cancel(reader);
    },
  }, { highWaterMark: 0 });
}

export function createSWFiles(namespace) {
  async function open({ key, metadata: expected }) {
    let entry;
    try {
      entry = await namespace.getWithMetadata(key, "stream");
    } catch {
      throw unavailable();
    }
    const { value, metadata } = entry ?? {};
    if (!(value instanceof ReadableStream) || value.locked || metadata?.bytes !== expected.bytes ||
        metadata.sha256 !== expected.sha256) {
      if (value instanceof ReadableStream) await cancel(value);
      throw unavailable();
    }
    return value;
  }

  return {
    async check(level, kind) {
      // No HEAD operation in KV. Release each stream without reading the bytes.
      for (const part of swParts(level, kind)) {
        const stream = await open(part);
        try { await stream.cancel(); } catch { throw unavailable(); }
      }
      return true;
    },

    async response(level, kind) {
      const parts = swParts(level, kind);
      // Fail before sending the headers if the first part is unavailable.
      const first = await open(parts[0]);
      const body = typeof FixedLengthStream === "function"
        ? nativeBody(parts, first, open, assets[kind].bytes)
        : webBody(parts, first, open);
      const name = kind === "zip" ? "Taller-y-practicas.zip" : "Manual.pdf";
      return new Response(body, {
        headers: {
          "Content-Type": "application/" + kind,
          "Content-Disposition": 'attachment; filename="BOJ-SolidWorks-Nivel-1-' + name + '"',
          "Content-Length": String(assets[kind].bytes),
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
