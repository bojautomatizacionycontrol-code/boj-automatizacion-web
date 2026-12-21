import { useId } from "react";
import { ArrowUpRight } from "lucide-react";

const purchaseAccessCopy = {
  es: {
    heading: "Cómo comprar y activar tu licencia",
    steps: [
      ["Elige tu plan", "Completa la compra en Hotmart desde la tarjeta de la licencia que elijas."],
      ["Entra a BOJ S7-PLC", "Abre la app en el navegador e inicia sesión con el mismo correo que usaste en Hotmart."],
      ["Comprueba el acceso", "Abre Mi licencia para verificar el estado PRO y la vigencia de tu plan."],
    ],
    note: "Cada licencia tiene la vigencia y renovación indicadas en su tarjeta. Si tu plan incluye el curso, su acceso es permanente.",
    link: "Ya compré, abrir la app",
  },
  en: {
    heading: "How to buy and activate your license",
    steps: [
      ["Choose your plan", "Select a license above and complete your purchase through Hotmart."],
      ["Open BOJ S7-PLC", "Open the app in your browser and sign in with the same email you used on Hotmart."],
      ["Check your access", "Open My license to check your PRO status and your plan’s expiry date."],
    ],
    note: "Each license follows the term and renewal rules shown on its card. If your plan includes the course, you keep permanent access to it.",
    link: "Already purchased? Open the app",
  },
  pt: {
    heading: "Como comprar e ativar sua licença",
    steps: [
      ["Escolha seu plano", "Selecione uma licença e finalize a compra pela Hotmart."],
      ["Abra o BOJ S7-PLC", "Abra o app no navegador e entre com o mesmo e-mail que usou na Hotmart."],
      ["Confira seu acesso", "Abra Minha licença para conferir o status PRO e a validade do plano."],
    ],
    note: "Cada licença tem a duração e a renovação indicadas no cartão do plano. Se o plano inclui o curso, o acesso ao curso é permanente.",
    link: "Já comprei, abrir o app",
  },
};

export default function AppPurchaseAccess({ language = "es", appUrl }) {
  const copy = purchaseAccessCopy[language] ?? purchaseAccessCopy.es;
  const headingId = useId();

  return (
    <section className="app-purchase-access" aria-labelledby={headingId}>
      <h3 id={headingId}>{copy.heading}</h3>
      <ol className="app-purchase-access-steps">
        {copy.steps.map(([title, detail]) => (
          <li key={title}>
            <strong>{title}</strong>
            <p>{detail}</p>
          </li>
        ))}
      </ol>
      <div className="app-purchase-access-footer">
        <p>{copy.note}</p>
        {appUrl && (
          <a className="app-purchase-access-link" href={appUrl}>
            {copy.link} <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        )}
      </div>
    </section>
  );
}
