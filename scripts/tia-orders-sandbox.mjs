// Explicit sandbox smoke test. Server-side only. No real course files, recipients or cloud database.
import { buyerFinanced, createGateway, checkoutOrder, matchesOrder, paymentState, validId } from "../server/tia/mercadopago.js";
import { prices } from "../shared/tia-prices.js";
import { randomUUID } from "node:crypto";

async function run() {
  const [command,levelArg,reference,mpOrderId]=process.argv.slice(2);
  const level=Number(levelArg);
  if (!["create","verify"].includes(command) || ![1,2,3].includes(level) ||
      (command==="verify" && (!validId(reference) || !/^ORDTST[A-Z0-9]{12,58}$/.test(mpOrderId)))) {
    throw Error("Uso: create <nivel> o verify <nivel> <UUID> <ORDTST…>");
  }
  const e=process.env;
  if (e.VERCEL || e.TIA_MODE!=="test" || !e.MP_TEST_ACCESS_TOKEN ||
      !/^\d+$/.test(e.MP_TEST_SELLER_ID||"") || !/^\d+$/.test(e.MP_TEST_APPLICATION_ID||""))
    throw Error("Requiere TIA_MODE=test y las tres variables MP_TEST específicas del vendedor de prueba.");
  const config={token:e.MP_TEST_ACCESS_TOKEN,mode:"test",collector:e.MP_TEST_SELLER_ID,appId:e.MP_TEST_APPLICATION_ID};
  // Both test and production credentials can begin with APP_USR. Do not rely on the prefix.
  const check=await fetch("https://api.mercadolibre.com/users/me",{
    headers:{Authorization:"Bearer "+config.token},redirect:"error",signal:AbortSignal.timeout(8000)
  });
  if (!check.ok) throw Error("No se pudo verificar el vendedor de prueba. HTTP "+check.status);
  const seller=await check.json();
  if (String(seller.id)!==config.collector || seller.site_id!=="MLA" || !Array.isArray(seller.tags) || !seller.tags.includes("test_user"))
    throw Error("El vendedor no está identificado como cuenta argentina de prueba. Operación bloqueada.");
  const gateway=createGateway(config);
  const order={id:command==="create"?randomUUID():reference,level,amount:prices[level],mp_order_id:mpOrderId};
  let redirect;
  if(command==="create") {
    const origin=e.TIA_ORIGIN;
    if(origin && (!/^https:\/\/[a-z0-9.-]+$/.test(origin) || /(?:^|[./])bojautomatizacion\.com$/.test(origin)))
      throw Error("Se admite únicamente el origen HTTPS de la prueba.");
    const body=checkoutOrder(order,"es",origin,"test");
    if (!origin) delete body.config.online; // A loopback address is not a valid MP redirect.
    const started=await gateway.start(body);
    order.mp_order_id=started.id;
    redirect=started.url;
  }
  const remote=await gateway.read(order.mp_order_id);
  if(!matchesOrder(order,remote,config)) throw Error("Falló la verificación de la orden.");
  const plan=remote.config?.payment_method;
  if (!buyerFinanced(plan))
    throw Error("Mercado Pago no confirmó el límite de tres cuotas y el costo a cargo del comprador.");
  console.log("Nivel",level,"ARS",order.amount,"·",paymentState(remote),"·",remote.status,remote.status_detail);
  if (redirect) {
    console.log("Abrir en una ventana privada sin iniciar sesión. Usar solo tarjetas oficiales de prueba.");
    console.log(redirect);
    console.log("node scripts/tia-orders-sandbox.mjs verify",level,order.id,order.mp_order_id);
  }
}
run().catch(err=>{
  console.error(err instanceof TypeError ? "No se obtuvo una respuesta válida. Revisar la conexión de prueba." : err.message);
  process.exitCode=1;
});
