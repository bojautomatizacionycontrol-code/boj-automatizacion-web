export const idleMotor = { start: false, stop: false, running: false, started: false, completed: false };

// M1, red 1 de la lección de enclavamiento. Paro corta las dos ramas.
export function scanMotor(previous, input, pressed) {
  const start = input === "start" ? pressed : previous.start;
  const stop = input === "stop" ? pressed : previous.stop;
  const running = (start || previous.running) && !stop;
  return {
    start, stop, running,
    started: previous.started || running,
    completed: previous.completed || (previous.running && stop),
  };
}
