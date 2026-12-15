import { courseWorker } from "../tia/worker.js";
import { createSWFiles } from "./kv.js";

// Never spread a shared environment here. A missing seller, secret or binding
// disables checkout instead of falling back to the owner of TIA Portal.
export function swEnvironment(env) {
  const live = env.SW_MODE === "live";
  const email = env.SW_MP_ACCOUNT_EMAIL?.trim().toLowerCase();
  const configured = env.SW_ENABLED === "true" &&
    /^https:\/\/boj-sw-[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev$/.test(env.SW_WORKER_ORIGIN) &&
    (!live || /^[^@\s,;<>]+@[^@\s,;<>]+\.[a-z]{2,}$/i.test(email || "")) &&
    !!env.SW_MAIL_SECRET;
  return {
    checkoutDisabled: !configured,
    TIA_MODE:env.SW_MODE, TIA_ORIGIN:env.SW_ORIGIN, TIA_WORKER_ORIGIN:env.SW_WORKER_ORIGIN,
    TIA_PROXY_SECRET:env.SW_PROXY_SECRET, TIA_SIGNING_SECRET:env.SW_SIGNING_SECRET,
    TIA_MAIL_SECRET:env.SW_MAIL_SECRET, TIA_TEST_EMAIL:env.SW_TEST_EMAIL,
    MP_WEBHOOK_SECRET:env.SW_MP_WEBHOOK_SECRET, MP_APPLICATION_ID:env.SW_MP_APPLICATION_ID,
    MP_COLLECTOR_ID:env.SW_MP_COLLECTOR_ID, MP_ACCESS_TOKEN:env.SW_MP_ACCESS_TOKEN,
    expectedSeller:email, ORDERS:env.SW_ORDERS, FILES:env.SW_FILES,
  };
}

export default courseWorker({
  product:"solidworks", environment:swEnvironment, filesFor:createSWFiles,
  // Both ID and site are also checked by the shared gateway on every checkout.
  // Pin the confirmed MP address separately from the email for sale notices.
  validateSeller:(account,env)=>env.TIA_MODE === "test" ||
    (!!env.expectedSeller && account.email?.trim().toLowerCase() === env.expectedSeller),
});
