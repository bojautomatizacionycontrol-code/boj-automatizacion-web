import { useEffect, useState } from "react";
import { takeTiaReturn } from "../tia-return.js";
import { requestCourse } from "./course-tia-checkout.js";

export const returnUnavailable = {
  es: "No pudimos consultar tu pago. Revisa tu correo y el estado de la operación en Mercado Pago antes de volver a comprar.",
  en: "We couldn’t check your payment. Check your email and the payment status in Mercado Pago before buying again.",
  pt: "Não foi possível consultar o pagamento. Confira seu e-mail e o status da operação no Mercado Pago antes de comprar novamente.",
};

export function useCourseCheckout(product, requiresDiagnosis = false) {
  const [checkout, setCheckout] = useState(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    // The static page always has a working international offer.
    const controller = new AbortController();
    async function loadCheckout() {
      const { mode, diagnosis } = await requestCourse("config", controller.signal, undefined, product);
      if (!["demo", "test", "live"].includes(mode) || (requiresDiagnosis && diagnosis !== true)) throw new Error();
      const { default: Component } = await import("./course-tia-checkout.jsx");
      if (!controller.signal.aborted) setCheckout({ Component, mode, product, payment: takeTiaReturn(window.location.pathname) });
    }
    loadCheckout().catch(() => {
      if (!controller.signal.aborted && takeTiaReturn(window.location.pathname)) setUnavailable(true);
    });
    return () => controller.abort();
  }, [product, requiresDiagnosis]);

  return { checkout, unavailable };
}
