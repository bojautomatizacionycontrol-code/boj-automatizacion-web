import { useEffect, useState } from "react";
import { takeTiaReturn } from "../tia-return.js";
import { requestCourse } from "./request-course.js";

export const returnUnavailable = {
  es: "No pudimos consultar tu pago. Revisa tu correo y el estado de la operación en Mercado Pago antes de volver a comprar.",
  en: "We couldn’t check your payment. Check your email and the payment status in Mercado Pago before buying again.",
  pt: "Não foi possível consultar o pagamento. Confira seu e-mail e o status da operação no Mercado Pago antes de comprar novamente.",
};

export function checkoutAvailable(config, requiredFeature, hostname) {
  // Never offer an internal payment flow on the public storefront.
  if ((hostname === "www.bojautomatizacion.com" || hostname === "bojautomatizacion.com") && config?.mode !== "live") return false;
  return ["demo", "test", "live"].includes(config?.mode) && (!requiredFeature || config[requiredFeature] === true);
}

export function useCourseCheckout(product, requiredFeature) {
  const [checkout, setCheckout] = useState(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    // The static offer remains usable until the checkout is available.
    const controller = new AbortController();
    async function loadCheckout() {
      const config = await requestCourse("config", controller.signal, undefined, product);
      if (!checkoutAvailable(config, requiredFeature, window.location.hostname)) throw new Error();
      const zeroOffset = requiredFeature === "zero" && Number.isSafeInteger(config.zeroNow)
        ? config.zeroNow - Date.now() : 0;
      const { default: Component } = await import("./course-tia-checkout.jsx");
      if (!controller.signal.aborted) setCheckout({ Component, mode: config.mode, product, zeroOffset, payment: takeTiaReturn(window.location.pathname) });
    }
    loadCheckout().catch(() => {
      if (!controller.signal.aborted && takeTiaReturn(window.location.pathname)) setUnavailable(true);
    });
    return () => controller.abort();
  }, [product, requiredFeature]);

  return { checkout, unavailable };
}
