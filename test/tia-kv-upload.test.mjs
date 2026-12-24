import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { stageTestKV } from "../scripts/tia-kv-upload.mjs";
import { stageAutocadKV } from "../scripts/tia-kv-autocad.mjs";
import { autocadFilenames } from "../server/tia/materials.js";

const account = "a".repeat(32);
const id = "b".repeat(32);
const env = {
  TIA_MODE: "test", CLOUDFLARE_ACCOUNT_ID: account,
  TIA_KV_TEST_NAMESPACE_ID: id, TIA_KV_TEST_API_TOKEN: "fixture",
};
const upload = ["--upload-test=" + id];
const verify = ["--verify-test=" + id];
const base = `https://api.cloudflare.com/client/v4/accounts/${account}/storage/kv/namespaces/${id}`;
const success = result => Response.json({ success: true, result });

function fixture(autocad = false) {
  const local = {}, manifest = {}, disk = new Map(), remote = new Map(), expected = new Map();
  for (const level of autocad ? [6] : [1, 2, 3]) {
    local[level] = {};
    manifest[level] = {};
    for (const kind of ["zip", "pdf"]) {
      const bytes = Buffer.from([255, 0, level, kind.charCodeAt(0), 3]);
      const sha256 = createHash("sha256").update(bytes).digest("hex");
      const metadata = { sha256, bytes: bytes.length };
      const path = autocad ? resolve(autocadFilenames[kind]) : resolve("ficticio " + level + "." + kind);
      local[level][kind] = path;
      manifest[level][kind] = metadata;
      disk.set(path, bytes);
      expected.set(`tia/${autocad ? "autocad" : level}/${sha256}.${kind}`, { bytes, metadata });
    }
  }
  const state = {
    expected, remote, disk, calls: [], puts: [], sleeps: [],
    ns: { id, title: autocad ? "boj-tia-assets-prod" : "boj-tia-assets-test", supports_url_encoding: true },
    async read(file) {
      if (file instanceof URL) return JSON.stringify(file.pathname.endsWith("/assets.json") ? manifest : local);
      return disk.get(file);
    },
    async sleep(delay) { state.sleeps.push(delay); },
    async request(url, { method, headers, body, redirect, cache }) {
      assert.ok(url.startsWith(base));
      assert.equal(headers.Authorization, "Bearer fixture");
      assert.equal(redirect, "error");
      assert.equal(cache, "no-store");
      const path = url.slice(base.length);
      state.calls.push({ method, path });
      if (!path) return success(state.ns);
      if (autocad && path.startsWith("/keys?limit=10&prefix=")) {
        const key = new URL(url).searchParams.get("prefix");
        assert.ok(expected.has(key));
        return success(remote.has(key) ? [{ name:key, metadata:remote.get(key).metadata }] : []);
      }
      if (path === "/keys?limit=10") {
        assert.ok(!autocad);
        const entries = [...remote].map(([name, obj]) => ({ name, metadata: obj.metadata, expiration: obj.expiration }));
        return success(state.lag && entries.length === 6 ? entries.slice(0, 5) : entries);
      }
      assert.match(path, autocad ? /^\/values\/tia%2Fautocad%2F[a-f0-9]{64}\.(pdf|zip)$/ : /^\/values\/tia%2F[123]%2F[a-f0-9]{64}\.(pdf|zip)$/);
      const key = decodeURIComponent(path.slice(8));
      if (method === "GET") {
        if (state.race && key === state.race) remote.set(key, expected.get(key));
        if (!remote.has(key)) return new Response("missing", { status: 404 });
        return new Response(remote.get(key).bytes);
      }
      assert.equal(method, "PUT");
      assert.ok(body instanceof FormData);
      assert.ok(!remote.has(key));
      const bytes = Buffer.from(await body.get("value").arrayBuffer());
      const metadata = JSON.parse(body.get("metadata"));
      assert.deepEqual({ bytes, metadata }, expected.get(key));
      state.puts.push(key);
      remote.set(key, { bytes, metadata });
      if (state.stopAfter === state.puts.length) throw new Error("interrupt");
      if (state.corrupt) bytes[0] = 2;
      return success({});
    },
  };
  return state;
}

test("AutoCAD KV · valida y carga únicamente los dos originales con lecturas limitadas por clave", async () => {
  const state = fixture(true);
  const environment = { TIA_MODE:"live", TIA_KV_PROD_NAMESPACE_ID:id, TIA_KV_PROD_API_TOKEN:"fixture", CLOUDFLARE_ACCOUNT_ID:account };
  const upload = ["--upload-prod=" + id, "."];
  const verify = ["--verify-prod=" + id, "."];
  const plan = await stageAutocadKV(["--dry-run","."], {}, state);
  assert.equal(plan.localVerified, 2);
  assert.deepEqual(plan.entries.map(e => e.filename), Object.values(autocadFilenames));
  for (const bad of [env, {...environment, VERCEL:"1"}, {...environment, TIA_KV_PROD_NAMESPACE_ID:account}]) {
    await assert.rejects(stageAutocadKV(upload, bad, state));
  }
  assert.equal(state.calls.length,0);
  state.ns.title = "boj-sw-assets-prod";
  await assert.rejects(stageAutocadKV(upload, environment, state), /espacio KV/);
  state.ns.title = "boj-tia-assets-prod";
  state.remote.set("tia/1/anterior.zip", { bytes:Buffer.from("anterior") });
  const [zip,pdf] = [...state.expected.keys()];
  state.remote.set(pdf, { ...state.expected.get(pdf), metadata:{} });
  await assert.rejects(stageAutocadKV(upload, environment, state), /metadatos/);
  state.remote.delete(pdf);
  await assert.rejects(stageAutocadKV(verify, environment, state), /Faltan/);
  assert.equal(state.puts.length, 0);
  assert.equal((await stageAutocadKV(upload, environment, state)).uploaded, 2);
  assert.equal((await stageAutocadKV(upload, environment, state)).uploaded, 0);
  assert.equal((await stageAutocadKV(verify, environment, state)).remoteVerified, 2);
  assert.deepEqual(state.puts, [zip,pdf]);
  assert.equal(state.remote.get("tia/1/anterior.zip").bytes.toString(), "anterior");
  const mismatch = fixture(true);
  mismatch.disk.values().next().value[0] = 0;
  await assert.rejects(stageAutocadKV(upload, environment, mismatch), /difiere/);
  assert.equal(mismatch.calls.length,0);
});

test("TIA KV · la simulación no consulta credenciales, archivos de cuenta ni servicios", async () => {
  const state = fixture();
  const noEnv = new Proxy({}, { get() { throw new Error("unexpected"); } });
  assert.deepEqual(await stageTestKV([], noEnv, state), {
    dryRun: true, localVerified: 6, uploaded: 0, remoteVerified: 0,
  });
  await assert.rejects(stageTestKV(["--remote"], noEnv, state));
  await assert.rejects(stageTestKV([...upload, "--force"], noEnv, state));
  assert.equal(state.calls.length, 0);
});

test("TIA KV · detiene un destino incorrecto o un original modificado antes del primer PUT", async () => {
  const state = fixture();
  for (const changed of [{ TIA_MODE: "live" }, { NODE_ENV: "production" }, { VERCEL: "1" },
    { CLOUDFLARE_ACCOUNT_ID: "abc" }, { TIA_KV_TEST_NAMESPACE_ID: account }, { TIA_KV_TEST_API_TOKEN: "" }]) {
    await assert.rejects(stageTestKV(upload, { ...env, ...changed }, state));
  }
  state.disk.values().next().value[0] = 0;
  await assert.rejects(stageTestKV(upload, env, state), /originales/);
  assert.equal(state.calls.length, 0);
  for (const wrong of [{ id: account }, { title: "boj-tia-assets-prod" }, { mode: "instant" }]) {
    const other = fixture();
    Object.assign(other.ns, wrong);
    await assert.rejects(stageTestKV(upload, env, other), /espacio KV/);
    assert.equal(other.puts.length, 0);
  }
});

test("TIA KV · carga seis binarios con metadatos, comprueba la descarga y omite copias idénticas", async () => {
  const state = fixture();
  state.lag = true;
  state.sleep = async delay => { state.sleeps.push(delay); state.lag = false; };
  assert.deepEqual(await stageTestKV(upload, env, state), {
    dryRun: false, localVerified: 6, uploaded: 6, remoteVerified: 6,
  });
  assert.equal(state.sleeps.length, 1);
  assert.equal(state.calls.filter(c => c.method === "GET" && c.path.startsWith("/values/")).length, 12);
  assert.deepEqual(state.remote, state.expected);
  for (const args of [upload, verify]) {
    assert.deepEqual(await stageTestKV(args, env, state), {
      dryRun: false, localVerified: 6, uploaded: 0, remoteVerified: 6,
    });
  }
  assert.equal(state.puts.length, 6);
});

test("TIA KV · si la conexión se corta se reanuda sin reescribir un archivo ya aceptado", async () => {
  const state = fixture();
  state.stopAfter = 2;
  await assert.rejects(stageTestKV(upload, env, state), /interrupt/);
  await assert.rejects(stageTestKV(verify, env, state), /Faltan/);
  assert.equal(state.puts.length, 2);
  assert.equal((await stageTestKV(upload, env, state)).uploaded, 4);
  assert.equal(new Set(state.puts).size, 6);
  assert.equal(state.puts.length, 6);
});

test("TIA KV · detecta claves ajenas, datos diferentes, vencimiento o metadatos inconsistentes sin escribir", async () => {
  for (const different of [{ foreign: true }, { bytes: Buffer.alloc(5) }, { expiration: 1234 },
    { metadata: {} }, { metadata: null }]) {
    const state = fixture();
    const [key, original] = [...state.expected].at(-1);
    state.remote.set(different.foreign ? "otra-clave" : key, { ...original, ...different });
    await assert.rejects(stageTestKV(upload, env, state), /no se reemplazará/i);
    assert.equal(state.puts.length, 0);
  }
  const race = fixture();
  race.race = race.expected.keys().next().value;
  await assert.rejects(stageTestKV(upload, env, race), /Apareció/);
  assert.equal(race.puts.length, 0);
});

test("TIA KV · un archivo corrupto o una respuesta HTTP ambigua no cuenta como carga satisfactoria", async () => {
  const state = fixture();
  state.corrupt = true;
  await assert.rejects(stageTestKV(upload, env, state), /difiere/);
  const failed = fixture();
  const request = failed.request;
  failed.request = (url, options) => url.includes("/values/") ?
    new Response("no exponer el cuerpo", { status: 403 }) : request(url, options);
  await assert.rejects(stageTestKV(upload, env, failed), { message: "Cloudflare rechazó la solicitud de KV (HTTP 403)." });
  assert.equal(failed.puts.length, 0);
});
