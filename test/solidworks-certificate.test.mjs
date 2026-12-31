import test from "node:test";
import assert from "node:assert/strict";
import handler from "../api/solidworks-certificate.js";

const request = {
  kind: "solidworks-hotmart-certificate",
  name: " Alumno de prueba ",
  email: "test@example.com",
  completed: true,
  exercise: "En el plano usé vistas frontal y lateral para indicar el diámetro.",
  reference: "HP-TEST_123",
};

async function send(body) {
  let status;
  return handler({ method: "POST", body }, {
    status(value) { status = value; return this; },
    json(data) { return { status, data }; },
  });
}

test("SolidWorks · solo se envía la solicitud al buzón de BOJ para validación manual", async t => {
  const key = process.env.RESEND_API_KEY;
  const dest = process.env.CONTACT_TO_EMAIL;
  t.after(() => {
    if (key == null) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = key;
    if (dest == null) delete process.env.CONTACT_TO_EMAIL;
    else process.env.CONTACT_TO_EMAIL = dest;
  });
  const calls = [];
  let ok = true;
  t.mock.method(globalThis, "fetch", async (url, init) => {
    calls.push([url, JSON.parse(init.body)]);
    return { ok };
  });
  process.env.CONTACT_TO_EMAIL = "general@example.com";
  delete process.env.RESEND_API_KEY;
  assert.equal((await send(request)).status, 503);
  process.env.RESEND_API_KEY = "dummy";
  for (const invalid of [
    { name: " " }, { name: "x".repeat(121) }, { name: "A\nB" }, { name: {} },
    { email: "mal" }, { email: "a@b.com,x@y.com" }, { email: "a@b.com\n" },
    { completed: false }, { completed: "true" }, { exercise: "corto" }, { exercise: "a".repeat(1201) },
    { reference: "HP\n123" }, { reference: "x".repeat(61) },
  ]) assert.equal((await send({ ...request, ...invalid })).status, 400);
  assert.equal((await send({ ...request, website: "spam" })).status, 200);
  assert.equal(calls.length, 0);
  assert.deepEqual(await send({ ...request, to: "nobody@example.com", subject: "replace", message: "replace" }),
    { status: 200, data: { ok: true } });
  assert.equal(calls.length, 1);
  const [url, message] = calls[0];
  assert.equal(url, "https://api.resend.com/emails");
  assert.deepEqual(message.to, ["contacto@bojautomatizacion.com"]);
  assert.equal(message.reply_to, request.email);
  assert.match(message.subject, /SolidWorks.*Hotmart/);
  assert.match(message.text, /Verificar.*seis módulos/);
  assert.match(message.text, /HP-TEST_123/);
  assert.ok(message.text.includes(request.exercise));
  assert.doesNotMatch(message.text, /replace/);
  assert.equal((await send({ ...request, reference: undefined })).status, 200);
  assert.match(calls[1][1].text, /Sin indicar/);
  ok = false;
  assert.equal((await send(request)).status, 502);
  ok = true;
  assert.equal((await send({ name: "Consulta", email: request.email, message: "Hola" })).status, 400);
  assert.equal(calls.length, 3);
});