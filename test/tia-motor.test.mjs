import assert from "node:assert/strict";
import { test } from "node:test";
import { idleMotor, scanMotor } from "../src/components/tia-motor.js";

test("M1 arranca, se retiene al soltar Marcha y se desactiva con Paro", () => {
  const down = scanMotor(idleMotor, "start", true);
  assert.equal(down.running, true);
  assert.equal(down.started, true);
  const latched = scanMotor(down, "start", false);
  assert.equal(latched.running, true);
  assert.equal(latched.completed, false);
  const stop = scanMotor(latched, "stop", true);
  assert.equal(stop.running, false);
  assert.equal(stop.completed, true);
  const reset = scanMotor(stop, "stop", false);
  assert.equal(reset.running, false);
  const again = scanMotor(reset, "start", true);
  assert.equal(again.running && again.started && again.completed, true);
});

test("Paro tiene prioridad sobre Marcha y no cuenta una práctica sin arranque", () => {
  const stop = scanMotor(idleMotor, "stop", true);
  const both = scanMotor(stop, "start", true);
  assert.equal(both.running || both.started || both.completed, false);
  assert.deepEqual(scanMotor(scanMotor(both, "start", false), "stop", false), idleMotor);
  const running = scanMotor(idleMotor, "start", true);
  assert.equal(scanMotor(running, "stop", true).running, false);
});
