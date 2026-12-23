import { useEffect, useRef, useState } from "react";
import { ArrowRight, Cog, Play, Square } from "lucide-react";
import { idleMotor, scanMotor } from "./tia-motor.js";
import "./TiaMotorPractice.css";

function MotorButton({ input, label, pressed, onChange, Icon }) {
  const owner = useRef(null);
  useEffect(() => () => clearTimeout(owner.current?.timer), []);

  const press = (key, touch = false) => {
    if (owner.current !== null) return;
    const button = { key, timer: null };
    owner.current = button;
    const activate = () => {
      button.timer = null;
      onChange(input, true);
    };
    // En una pantalla táctil puede empezar un desplazamiento sobre el pulsador.
    // Un toque breve se confirma al soltarlo y uno sostenido activa la entrada.
    if (touch && input === "start") button.timer = setTimeout(activate, 100);
    else activate();
  };
  const release = (key, cancelled = false) => {
    const button = owner.current;
    if (!button || button.key !== key) return;
    owner.current = null;
    if (button.timer !== null) {
      clearTimeout(button.timer);
      if (cancelled) return;
      onChange(input, true);
    }
    onChange(input, false);
  };

  return (
    <button
      type="button"
      className={`tia-motor-switch tia-motor-${input}`}
      data-down={pressed}
      onPointerDown={(event) => {
        if (event.button !== 0 || owner.current !== null) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        press(event.pointerId, event.pointerType === "touch");
      }}
      onPointerUp={(event) => release(event.pointerId)}
      onPointerCancel={(event) => release(event.pointerId, true)}
      onLostPointerCapture={(event) => release(event.pointerId, true)}
      onKeyDown={(event) => {
        if (event.key !== " " && event.key !== "Enter") return;
        event.preventDefault();
        if (!event.repeat) press(event.key);
      }}
      onKeyUp={(event) => release(event.key)}
      onBlur={() => {
        if (typeof owner.current?.key === "string") release(owner.current.key);
      }}
      onClick={(event) => {
        // Los lectores de pantalla pueden activar el botón sin pulsaciones físicas.
        if (event.detail === 0 && owner.current === null) {
          press("click");
          release("click");
        }
      }}
    >
      <Icon size={17} fill="currentColor" aria-hidden="true" />
      {label}
    </button>
  );
}

function MotorRung({ start, stop, running }) {
  const live = (conducts) => conducts ? "is-live" : undefined;
  return (
    <div className="tia-motor-monitor">
      <div className="tia-motor-readout">
        <span className={live(running)}>
          <Cog size={22} aria-hidden="true" />
          M1 · {running ? "En marcha" : "Detenido"}
        </span>
        <span>LAD · Red 1</span>
      </div>
      <svg
        className="tia-motor-rung"
        viewBox="0 0 302 148"
        role="img"
        aria-label="Marcha %I0.0 y retención %Q0.0 en paralelo, en serie con el contacto normalmente cerrado de Paro %I0.1 y la bobina del motor %Q0.0."
      >
        <g fill="none" strokeWidth="2.5">
          <path className="is-live" d="M10 16V132 M10 56H57 M24 56V118H57" />
          <path className={live(start)} d="M57 45V67 M71 45V67 M71 56H107" />
          <path className={live(running)} d="M57 107V129 M71 107V129 M71 118H107V56" />
          <path className={live(start || running)} d="M107 56H147" />
          <path className={live(running)} d="M147 45V67 M161 45V67 M144 67L164 45 M161 56H226 M255 56H292" />
          <path className={live(running)} d="M233 43Q219 56 233 69 M248 43Q262 56 248 69" />
          <circle className="is-live" cx="24" cy="56" r="2" />
          <circle className={live(start || running)} cx="107" cy="56" r="2" />
        </g>
        <g textAnchor="middle">
          <text x="64" y="21">Marcha</text><text x="64" y="38">%I0.0</text>
          <text x="154" y="21">Paro</text><text x="154" y="38">%I0.1</text>
          <text x="241" y="21">Motor M1</text><text x="241" y="38">%Q0.0</text>
          <text x="64" y="84">Retención</text><text x="64" y="101">%Q0.0</text>
        </g>
      </svg>
    </div>
  );
}

function guide({ start, stop, running, completed }) {
  if (stop && start) return "Paro tiene prioridad. Suelta Marcha y luego Paro.";
  if (stop) return "Paro interrumpe las dos ramas del circuito.";
  if (start) return "Suelta Marcha y observa si el motor se detiene.";
  if (running) return <>El contacto <strong>%Q0.0</strong> mantiene el motor en marcha. Pulsa <strong>Paro</strong>.</>;
  if (completed) return <>¡Lo lograste! <strong>Paro</strong> desactivó la retención. Puedes volver a probar.</>;
  return <>Pulsa y suelta <strong>Marcha</strong>. ¿Qué mantiene el motor encendido?</>;
}

export default function TiaMotorPractice({ onStart, onComplete, lessonHref, timerHref, priceHref }) {
  const circuit = useRef(idleMotor);
  const [motor, setMotor] = useState(idleMotor);

  function changeInput(input, pressed) {
    // Un toque breve puede activar y soltar una entrada antes del siguiente render.
    const previous = circuit.current;
    const next = scanMotor(previous, input, pressed);
    circuit.current = next;
    setMotor(next);
    if (!previous.started && next.started) onStart?.();
    if (!previous.completed && next.completed) onComplete?.();
  }

  return (
    <div className="tia-motor">
      <div className="tia-motor-heading">
        <span>TIA Portal · Nivel 1 · Práctica gratis</span>
        <h2 id="tia-preview-title">Prueba el motor en el simulador</h2>
      </div>
      <MotorRung {...motor} />
      <div className="tia-motor-controls" role="group" aria-label="Pulsadores del motor M1">
        <MotorButton input="start" label="Marcha" Icon={Play} pressed={motor.start} onChange={changeInput} />
        <MotorButton input="stop" label="Paro" Icon={Square} pressed={motor.stop} onChange={changeInput} />
      </div>
      <p className="tia-motor-guide" role="status" aria-atomic="true">
        <span className="tia-motor-sr">Motor {motor.running ? "en marcha" : "detenido"}. </span>
        {guide(motor)}
      </p>
      <div className="tia-motor-next">
        <a href={lessonHref}>Continuar la lección <ArrowRight size={17} aria-hidden="true" /></a>
        <a href={timerHref}>Probar el temporizador TON</a>
        <a href={priceHref}>Ver precio</a>
      </div>
    </div>
  );
}
