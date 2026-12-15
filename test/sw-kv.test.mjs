import test from "node:test";
import assert from "node:assert/strict";
import { createSWFiles, swChunkBytes, swParts } from "../server/solidworks/kv.js";
import assets from "../server/solidworks/assets.json" with { type: "json" };

// No paid materials or real KV required. Reuse one small buffer for all reads.
const buffer = new Uint8Array(65536);
function fake(kind, transform = async (_part, entry) => entry) {
  const parts = swParts(1, kind);
  const stats = { opened: 0, active: 0, cancelled: 0, reads: 0 };
  const files = createSWFiles({
    async getWithMetadata(key, type) {
      assert.equal(type, "stream");
      assert.equal(stats.active, 0);
      const index = stats.opened++;
      const part = parts[index];
      assert.equal(key, part.key);
      stats.active++;
      let left = part.metadata.bytes;
      const value = new ReadableStream({
        pull(controller) {
          if (!left) {
            stats.active--;
            return controller.close();
          }
          stats.reads++;
          const length = Math.min(buffer.length, left);
          left -= length;
          controller.enqueue(buffer.subarray(0, length));
        },
        cancel() {
          stats.active--;
          stats.cancelled++;
        },
      }, { highWaterMark: 0 });
      return transform(index, { value, metadata: { ...part.metadata } });
    },
  });
  return { files, stats, parts };
}

test("SolidWorks accepts only the two pinned level-1 assets", async () => {
  const { files, stats } = fake("zip");
  for (const [level, kind] of [[2, "zip"], ["1", "pdf"], [1, "ZIP"], [1, "../pdf"], [1, "__proto__"]]) {
    assert.throws(() => swParts(level, kind));
    await assert.rejects(files.check(level, kind));
    await assert.rejects(files.response(level, kind));
  }
  assert.equal(stats.opened, 0);
  for (const asset of Object.values(assets)) {
    assert.deepEqual(Object.keys(asset).sort(), ["bytes", "chunks", "sha256"]);
    for (const chunk of asset.chunks) assert.deepEqual(Object.keys(chunk).sort(), ["bytes", "sha256"]);
  }
});

for (const kind of ["zip", "pdf"]) {
  test("SolidWorks checks and cancels every " + kind + " part without reading the body", async () => {
    const { files, stats, parts } = fake(kind);
    assert.equal(await files.check(1, kind), true);
    assert.deepEqual(stats, { opened: parts.length, active: 0, cancelled: parts.length, reads: 0 });
    assert.equal(parts.length, Math.ceil(assets[kind].bytes / (20 * 1024 * 1024)));
    assert.equal(new Set(parts.map(part => part.key)).size, parts.length);
    for (const [index, part] of parts.entries()) {
      assert.equal(part.key, "solidworks/1/" + assets[kind].sha256 + "." + kind + "/" + String(index + 1).padStart(3, "0"));
      assert.deepEqual(part.metadata, assets[kind].chunks[index]);
    }
  });

  test("SolidWorks streams a complete " + kind + " sequentially with private headers", async () => {
    const { files, stats, parts } = fake(kind);
    const res = await files.response(1, kind);
    assert.equal(stats.opened, 1);
    assert.equal(stats.reads, 0);
    assert.equal(res.headers.get("content-type"), "application/" + kind);
    assert.equal(res.headers.get("content-length"), String(assets[kind].bytes));
    assert.equal(res.headers.get("cache-control"), "private, no-store");
    assert.match(res.headers.get("content-disposition"), /^attachment; filename="BOJ-SolidWorks-Nivel-1-(?:Taller-y-practicas\.zip|Manual\.pdf)"$/);
    let size = 0;
    for await (const block of res.body) size += block.byteLength;
    assert.equal(size, assets[kind].bytes);
    assert.equal(stats.opened, parts.length);
    assert.equal(stats.active, 0);
    assert.equal(stats.cancelled, 0);
  });
}

test("SolidWorks rejects missing assets, metadata mismatches and hides storage errors", async () => {
  for (const metadata of [null, { ...assets.zip.chunks[0], bytes: 1 }, { ...assets.zip.chunks[0], sha256: "0".repeat(64) }]) {
    const { files, stats } = fake("zip", (_, entry) => ({ ...entry, metadata }));
    await assert.rejects(files.response(1, "zip"), /Material no disponible/);
    assert.equal(stats.cancelled, 1);
    assert.equal(stats.reads, 0);
  }
  for (const getWithMetadata of [() => ({ value: null, metadata: null }), () => { throw Error("internal storage path"); }]) {
    const files = createSWFiles({ getWithMetadata });
    await assert.rejects(files.check(1, "pdf"), { message: "Material no disponible" });
    await assert.rejects(files.response(1, "pdf"), { message: "Material no disponible" });
  }
  const broken = createSWFiles({ getWithMetadata: () => ({
    value: new ReadableStream({ cancel() { throw Error("internal storage path"); } }),
    metadata: assets.pdf.chunks[0],
  }) });
  await assert.rejects(broken.check(1, "pdf"), { message: "Material no disponible" });
  const { files, stats } = fake("zip", (i, entry) => i === 4 ? { ...entry, metadata: null } : entry);
  await assert.rejects(files.check(1, "zip"), /Material no disponible/);
  assert.equal(stats.opened, 5);
  assert.equal(stats.cancelled, 5);
});

test("SolidWorks aborts the response on corrupt later metadata or mismatched stream length", async () => {
  const { files, stats } = fake("pdf", (i, entry) => i === 1 ? { ...entry, metadata: null } : entry);
  const response = await files.response(1, "pdf");
  let bytes = 0;
  await assert.rejects(async () => {
    for await (const block of response.body) bytes += block.byteLength;
  }, /Material no disponible/);
  assert.equal(bytes, swChunkBytes);
  assert.equal(stats.opened, 2);
  assert.equal(stats.cancelled, 1);
  for (const length of [swChunkBytes - 1, swChunkBytes + 1]) {
    let left = length;
    const value = new ReadableStream({
      pull(c) {
        if (!left) return c.close();
        const size = Math.min(buffer.length, left);
        left -= size;
        c.enqueue(buffer.subarray(0, size));
      },
    });
    const bad = createSWFiles({ getWithMetadata: () => ({ value, metadata: assets.pdf.chunks[0] }) });
    const res = await bad.response(1, "pdf");
    await assert.rejects(res.body.pipeTo(new WritableStream()), /Material no disponible/);
  }
});

test("SolidWorks handles cancellation both during a read and while opening another stream", async () => {
  const first = fake("zip");
  const reader = (await first.files.response(1, "zip")).body.getReader();
  await reader.read();
  await reader.cancel();
  assert.equal(first.stats.cancelled, 1);
  assert.equal(first.stats.active, 0);
  assert.equal(first.stats.opened, 1);

  let signal, release;
  const opening = new Promise(resolve => { signal = resolve; });
  const unblock = new Promise(resolve => { release = resolve; });
  const { files, stats } = fake("zip", async (i, entry) => {
    if (i === 1) {
      signal();
      await unblock;
    }
    return entry;
  });
  const stream = (await files.response(1, "zip")).body.getReader();
  for (let n = 0; n < swChunkBytes; n += buffer.length) await stream.read();
  const pending = stream.read();
  await opening;
  await stream.cancel();
  release();
  assert.equal((await pending).done, true);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(stats.opened, 2);
  assert.equal(stats.active, 0);
  assert.equal(stats.cancelled, 1);
});

// Emulate the Workers-only byte contract. Real workerd is tested separately
// with the private assets. This test does not require Miniflare or storage.
test("SolidWorks native pipeTo enforces the total and stops on disconnect or invalid metadata", async t => {
  const prior = Object.getOwnPropertyDescriptor(globalThis, "FixedLengthStream");
  const lengths = [];
  class MockFixedLengthStream extends TransformStream {
    constructor(bytes) {
      lengths.push(bytes);
      let missing = bytes;
      super({
        transform(value, controller) {
          missing -= value.byteLength;
          if (missing < 0) throw new Error("overflow");
          controller.enqueue(value);
        },
        flush() {
          if (missing !== 0) throw new Error("truncated");
        },
      });
    }
  }
  Object.defineProperty(globalThis, "FixedLengthStream", { configurable: true, value: MockFixedLengthStream });
  t.after(() => {
    if (prior) Object.defineProperty(globalThis, "FixedLengthStream", prior);
    else delete globalThis.FixedLengthStream;
  });

  for (const kind of ["zip", "pdf"]) {
    const { files, stats, parts } = fake(kind);
    const res = await files.response(1, kind);
    assert.equal(lengths.at(-1), assets[kind].bytes);
    assert.equal(res.headers.get("content-length"), String(assets[kind].bytes));
    let bytes = 0;
    for await (const block of res.body) bytes += block.byteLength;
    assert.equal(bytes, assets[kind].bytes);
    assert.equal(stats.opened, parts.length);
    assert.equal(stats.active, 0);
  }

  const disconnect = fake("zip");
  const reader = (await disconnect.files.response(1, "zip")).body.getReader();
  await reader.read();
  await reader.cancel();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(disconnect.stats.active, 0);
  assert.equal(disconnect.stats.opened, 1);
  assert.equal(disconnect.stats.cancelled, 1);

  const wrong = fake("pdf", (i, entry) => i === 1 ? { ...entry, metadata: null } : entry);
  const failed = await wrong.files.response(1, "pdf");
  await assert.rejects(failed.body.pipeTo(new WritableStream()), /Material no disponible/);
  assert.equal(wrong.stats.opened, 2);
  assert.equal(wrong.stats.active, 0);

  for (const delta of [-1, 1]) {
    const altered = fake("pdf", async (i, entry) => {
      if (i !== assets.pdf.chunks.length - 1) return entry;
      await entry.value.cancel();
      const value = new ReadableStream({
        start(c) {
          c.enqueue(new Uint8Array(entry.metadata.bytes + delta));
          c.close();
        },
      });
      return { ...entry, value };
    });
    const res = await altered.files.response(1, "pdf");
    await assert.rejects(res.body.pipeTo(new WritableStream()), delta < 0 ? /truncated/ : /overflow/);
  }
});
