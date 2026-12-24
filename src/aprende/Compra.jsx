import { CheckoutDialog, PurchaseForm } from "../routes/course-tia-checkout.jsx";
import { checkoutCopy, autocadCheckoutCopy } from "../routes/course-tia-checkout-copy.js";
import { courseS7Copy } from "../routes/course-s7-copy.js";
import { solidworksCheckoutEs } from "../routes/solidworks-checkout-es.js";

const custom={sw:solidworksCheckoutEs,cad:autocadCheckoutCopy.es,s7:courseS7Copy.es.checkout};

export default function Compra({course, amount, close}) {
  const labels={...checkoutCopy.es,...custom[course.id]};
  return <CheckoutDialog mode="live" labels={labels} course={course.name} close={close}>
    <PurchaseForm product={course.product} mode="live" labels={labels} language="es"
      level={course.level} amount={amount} recovery={false}/>
  </CheckoutDialog>;
}
