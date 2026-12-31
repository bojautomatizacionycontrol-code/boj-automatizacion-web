import { useEffect, useState } from "react";
import { zeroBaseArs, zeroLaunchArs, zeroOfferEnd } from "../../shared/tia-prices.js";

const countdownStart = zeroOfferEnd - 72 * 60 * 60 * 1000;
const ars = value => "ARS " + value.toLocaleString("es-AR");

// El HTML prerenderizado no debe conservar una promoción vencida.
// Al habilitar Mercado Pago usamos la hora de su servicio, aun si el reloj del alumno difiere.
export function useZeroTime(checkout) {
  const offset = checkout?.zeroOffset ?? 0;
  const [time, setTime] = useState(() => checkout ? Date.now() : null);
  useEffect(() => {
    let timer;
    function tick() {
      clearTimeout(timer);
      const local = Date.now();
      const now = local + offset;
      setTime(local);
      if (now >= zeroOfferEnd || document.hidden) return;
      const delay = now < countdownStart
        ? Math.min(countdownStart - now, 3600000)
        : (zeroOfferEnd - now - 1) % 1000 + 1;
      timer = setTimeout(tick, delay);
    }
    tick();
    window.addEventListener("pageshow", tick);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pageshow", tick);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [offset]);
  return time === null ? null : time + offset;
}

function Countdown({ now }) {
  if (now < countdownStart || now >= zeroOfferEnd) return null;
  const total = Math.ceil((zeroOfferEnd - now) / 1000);
  const hours = Math.floor(total / 3600), minutes = Math.floor(total / 60) % 60, seconds = total % 60;
  return <span className="n0-countdown" role="timer" aria-live="off"
    aria-label={`Quedan ${hours} horas, ${minutes} minutos y ${seconds} segundos`}>
    Termina en <strong>{[hours, minutes, seconds].map(n => String(n).padStart(2, "0")).join(":")}</strong>
  </span>;
}

export function ZeroOfferTerms({ now }) {
  if (now === null || now >= zeroOfferEnd) return "Pago único";
  return <span className="n0-offer">
    <strong>20 % de descuento · Ahorras {ars(zeroBaseArs - zeroLaunchArs)}</strong>
    <span>Hasta el 17 de enero inclusive (hora argentina).</span>
    <span>Desde el 18 de enero, <del>{ars(zeroBaseArs)}</del></span>
    <Countdown now={now} />
  </span>;
}
