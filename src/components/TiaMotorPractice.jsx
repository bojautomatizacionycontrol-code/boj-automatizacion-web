import { useEffect, useRef, useState } from "react";
import { ArrowRight, CircleCheck, Fan, Play, Square } from "lucide-react";
import { idleMotor, scanMotor } from "./tia-motor.js";
import "./TiaMotorPractice.css";

function MotorButton({ input, label, pressed, suggested, onChange, Icon }) {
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
      data-suggested={suggested}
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
          <Fan size={28} aria-hidden="true" />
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
  if (stop && start) return <>Suelta <strong>Marcha</strong> y luego <strong>Paro</strong>. Paro tiene prioridad.</>;
  if (stop && !completed) return <>Primero pulsa <strong>Marcha</strong> para arrancar el motor.</>;
  if (start) return <>Suelta <strong>Marcha</strong> y observa el contacto de retención.</>;
  if (running) return <><strong>Pulsa Paro.</strong> La retención mantiene el motor en marcha.</>;
  if (completed) return <><strong>¡Lo lograste!</strong> Paro cortó la retención y detuvo el motor.</>;
  return <><strong>Pulsa y suelta Marcha.</strong> Observa la línea verde del circuito.</>;
}

export default function TiaMotorPractice({ onStart, onComplete, lessonHref, timerHref, priceHref, localPrice, internationalPrice }) {
  const circuit = useRef(idleMotor);
  const [motor, setMotor] = useState(idleMotor);
  const offer = useRef(null);
  const revealed = useRef(false);

  // Esperar a que se suelten los pulsadores. En pantallas bajas, mostrar
  // la propuesta sin quitar el foco del botón ni desplazar cada repetición.
  useEffect(() => {
    if (revealed.current || !motor.completed || motor.start || motor.stop || !offer.current) return;
    revealed.current = true;
    if (offer.current.getBoundingClientRect().bottom > window.innerHeight) {
      offer.current.scrollIntoView({
        block: "nearest",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      });
    }
  }, [motor.completed, motor.start, motor.stop]);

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
    <div className="tia-motor" data-running={motor.running}>
      <div className="tia-motor-heading">
        <span>Simulador gratis · TIA Portal Nivel 1</span>
        <h2 id="tia-preview-title">¿El motor seguirá girando al soltar Marcha?</h2>
      </div>
      <MotorRung {...motor} />
      <p className="tia-motor-guide" role="status" aria-atomic="true">
        <span className="tia-motor-step" aria-hidden="true">
          {motor.completed && !motor.running ? <CircleCheck size={23} /> : motor.running ? "2/2" : "1/2"}
        </span>
        <span className="tia-motor-sr">Motor {motor.running ? "en marcha" : "detenido"}. </span>
        <span>{guide(motor)}</span>
      </p>
      <div className="tia-motor-controls" role="group" aria-label="Pulsadores del motor M1">
        <MotorButton input="start" label="Marcha" Icon={Play} pressed={motor.start} suggested={!motor.running && !motor.completed} onChange={changeInput} />
        <MotorButton input="stop" label="Paro" Icon={Square} pressed={motor.stop} suggested={motor.running} onChange={changeInput} />
      </div>
      <div className="tia-motor-next">
        {motor.completed && (
          <div className="tia-motor-offer" ref={offer}>
            <h3>Ahora programa un arranque estrella-triángulo</h3>
            <p>Aprende LAD en tu computadora con 23 lecciones interactivas y una guía PDF de 46 páginas.</p>
            <div className="tia-motor-prices">
              {localPrice && <span>Argentina <strong>{localPrice}</strong></span>}
              <span>Internacional <strong>{internationalPrice}</strong></span>
            </div>
            <a href={priceHref}>Comprar Nivel 1 <ArrowRight size={18} aria-hidden="true" /></a>
          </div>
        )}
        <a href={lessonHref}>Ver la lección completa</a>
        <a href={timerHref}>Probar el temporizador TON</a>
        {!motor.completed && <a href={priceHref}>Ver precio</a>}
      </div>
    </div>
  );
}
