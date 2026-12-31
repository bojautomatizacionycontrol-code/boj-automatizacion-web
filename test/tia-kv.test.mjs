import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { assetSpec, createFiles, maxAssetBytes } from "../server/tia/kv.js";
import { autocadLevel, diagnosisLevel, s7Level, zeroLevel } from "../shared/tia-prices.js";

const manifest = JSON.parse(readFileSync(new URL("../server/tia/assets.json", import.meta.url)));
const levels = [1, 2, 3, diagnosisLevel];
const kinds = ["zip", "pdf"];

test("TIA KV · el manifiesto contiene doce huellas distintas y tamaños válidos", () => {
  assert.deepEqual(Object.keys(manifest), [...levels, s7Level, autocadLevel, zeroLevel].map(String));
  const hashes = new Set();
  for (const level of levels) {
    assert.deepEqual(Object.keys(manifest[level]).sort(), ["pdf", "zip"]);
    for (const kind of kinds) {
      const { sha256, bytes } = manifest[level][kind];
      assert.deepEqual(manifest[level][kind], { sha256, bytes });
      assert.match(sha256, /^[a-f0-9]{64}$/);
      assert.ok(Number.isSafeInteger(bytes) && bytes > 0 && bytes <= 25 * 1024 * 1024);
      hashes.add(sha256);
      assert.deepEqual(assetSpec(level, kind, manifest), {
        key: `tia/${level === diagnosisLevel ? "diagnostico" : level}/${sha256}.${kind}`, metadata: { sha256, bytes },
      });
    }
  }
  const sha256 = "1ae9e2f26db6f325c9bb97adfb823a8410d5949e2d1d65623ae4d6ece4424dfd";
  const metadata = { sha256, bytes: 14016926 };
  assert.deepEqual(manifest[s7Level], { zip: metadata });
  assert.deepEqual(assetSpec(s7Level, "zip", manifest), { key: "tia/s7-300-400/" + sha256 + ".zip", metadata });
  hashes.add(sha256);
  assert.deepEqual(Object.keys(manifest[autocadLevel]).sort(), ["pdf", "zip"]);
  for (const kind of kinds) {
    const metadata = manifest[autocadLevel][kind];
    assert.deepEqual(assetSpec(autocadLevel, kind, manifest), {
      key: "tia/autocad/" + metadata.sha256 + "." + kind, metadata,
    });
    hashes.add(metadata.sha256);
  }
  const zero = { sha256:"7db95f9bdf2ff5ab6a07b1a5b5e5df5b3ad41061662f38acb5b0d3f5d82b77f9", bytes:3900151 };
  assert.deepEqual(manifest[zeroLevel], { zip:zero });
  assert.deepEqual(assetSpec(zeroLevel, "zip", manifest), {
    key: "tia/automatizacion-desde-cero/" + zero.sha256 + ".zip", metadata:zero,
  });
  assert.throws(() => assetSpec(zeroLevel, "pdf", manifest), /Material inválido/);
  hashes.add(zero.sha256);
  assert.equal(hashes.size, 12);
});

test("TIA KV · antes de cobrar se cancelan los flujos sin consumir el material", async () => {
  let reads = 0, cancellations = 0;
  for (const level of levels) {
    for (const kind of kinds) {
      const metadata = manifest[level][kind];
      const files = createFiles({
        async getWithMetadata(key, type) {
          const folder = level === diagnosisLevel ? "diagnostico" : level;
          assert.equal(key, `tia/${folder}/${metadata.sha256}.${kind}`);
          assert.equal(type, "stream");
          return { metadata, value: new ReadableStream({
            pull() { reads++; },
            cancel() { cancellations++; },
          }, { highWaterMark: 0 }) };
        },
      }, manifest);
      assert.equal(await files.check(level, kind), true);
    }
  }
  assert.equal(reads, 0);
  assert.equal(cancellations, 8);
});

test("TIA KV · entrega el flujo binario original como adjunto privado, sin rutas ni claves", async () => {
  for (const level of levels) {
    for (const kind of kinds) {
      const data = new Uint8Array([0, 254, level, kind.length, 255]);
      const sha256 = createHash("sha256").update(data).digest("hex");
      const metadata = { sha256, bytes: data.length };
      const value = new ReadableStream({
        start(controller) {
          controller.enqueue(data.subarray(0, 2));
          controller.enqueue(data.subarray(2));
          controller.close();
        },
      });
      const files = createFiles({
        async getWithMetadata(key, type) {
          const folder = level === diagnosisLevel ? "diagnostico" : level;
          assert.equal(key, `tia/${folder}/${sha256}.${kind}`);
          assert.equal(type, "stream");
          return { value, metadata };
        },
      }, { [level]: { [kind]: metadata } });
      const response = await files.response(level, kind);
      assert.equal(response.status, 200);
      assert.equal(response.body, value);
      assert.equal(response.headers.get("content-type"), "application/" + kind);
      const filename = kind === "zip" ? "curso.zip" : "guia.pdf";
      const label = level === diagnosisLevel ? "Diagnostico" : `Nivel-${level}`;
      assert.equal(response.headers.get("content-disposition"), `attachment; filename="BOJ-TIA-${label}-${filename}"`);
      assert.equal(response.headers.get("cache-control"), "private, no-store");
      assert.equal(response.headers.get("x-content-type-options"), "nosniff");
      assert.equal(response.headers.get("referrer-policy"), "no-referrer");
      assert.equal(response.headers.get("location"), null);
      assert.ok(!JSON.stringify([...response.headers]).includes(sha256));
      assert.deepEqual(new Uint8Array(await response.arrayBuffer()), data);
    }
  }
});

test("TIA KV · tanto el control como la descarga bloquean material faltante o de otra versión", async () => {
  const expected = manifest[2].zip;
  for (const method of ["check", "response"]) {
    for (const metadata of [null, {}, manifest[1].zip, { ...expected, bytes: String(expected.bytes) },
      { ...expected, bytes: expected.bytes - 1 }, { ...expected, sha256: manifest[2].pdf.sha256 }]) {
      let cancelled = false;
      const files = createFiles({
        async getWithMetadata() {
          return { metadata, value: new ReadableStream({ cancel() { cancelled = true; } }) };
        },
      }, manifest);
      await assert.rejects(files[method](2, "zip"), /no disponible/);
      assert.equal(cancelled, true);
    }
    for (const result of [null, { value: null, metadata: null }, { value: "texto", metadata: expected }]) {
      const files = createFiles({ async getWithMetadata() { return result; } }, manifest);
      await assert.rejects(files[method](2, "zip"), /no disponible/);
    }
  }
});

test("TIA KV · descarta niveles, extensiones y metadatos inválidos antes de consultar KV", async () => {
  let calls = 0;
  const namespace = { async getWithMetadata() { calls++; } };
  const files = createFiles(namespace, manifest);
  for (const method of ["check", "response"]) {
    for (const args of [[5, "pdf"], [7, "pdf"], [8, "zip"], ["7", "zip"], ["1", "zip"], [1, "__proto__"], [1, "zip/../pdf"], [1, ["pdf"]]]) {
      await assert.rejects(files[method](...args), TypeError);
    }
    const item = manifest[1].pdf;
    for (const metadata of [null, { ...item, sha256: "../secret" }, { ...item, bytes: 0 },
      { ...item, bytes: maxAssetBytes + 1 }, { ...item, bytes: 1.5 }]) {
      await assert.rejects(createFiles(namespace, { 1: { pdf: metadata } })[method](1, "pdf"), TypeError);
    }
  }
  assert.equal(calls, 0);
});

test("S7 · solo entrega el ZIP bilingüe con el nombre original y su versión aprobada", async () => {
  let metadata = manifest[s7Level].zip;
  const files = createFiles({ async getWithMetadata(key, type) {
    assert.equal(key, assetSpec(s7Level, "zip", manifest).key);
    assert.equal(type, "stream");
    return { metadata, value: new ReadableStream() };
  } }, manifest);
  assert.equal(await files.check(s7Level, "zip"), true);
  const res = await files.response(s7Level, "zip");
  assert.equal(res.headers.get("content-disposition"), 'attachment; filename="BOJ-S7-300-400-STEP7-Classic-ES-PT-BR.zip"');
  assert.equal(res.headers.get("content-type"), "application/zip");
  assert.equal(res.headers.get("cache-control"), "private, no-store");
  await res.body.cancel();
  metadata = manifest[diagnosisLevel].zip;
  await assert.rejects(files.check(s7Level, "zip"), /no disponible/);
  await assert.rejects(files.response(s7Level, "zip"), /no disponible/);
});
