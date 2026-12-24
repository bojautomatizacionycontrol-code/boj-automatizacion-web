import { CheckCircle2 } from "lucide-react";
import { PageShell } from "./shared.jsx";

function NotFound() {
  return (
    <PageShell
      eyebrow="Error 404"
      title="Página no encontrada"
      subtitle="La página que buscas no existe o cambió de dirección. Vuelve al inicio para continuar navegando."
      heroPrimary={{ label: "Volver al inicio", href: "/" }}
    >
      <p className="notfound-help">
        ¿Buscabas algo puntual? Ir a <a href="/servicios">Servicios</a>, <a href="/cursos">Cursos</a>, <a href="/app">la App</a> o <a href="/contacto">Contacto</a>.
      </p>
    </PageShell>
  );
}

function CheckItem({ children }) {
  return (
    <div className="check-item">
      <CheckCircle2 size={18} />
      <span>{children}</span>
    </div>
  );
}

function PrimaryLink({ href, children }) {
  return (
    <a className="btn primary" href={href}>
      {children}
    </a>
  );
}

function SecondaryLink({ href, children }) {
  return (
    <a className="btn secondary" href={href}>
      {children}
    </a>
  );
}

function RouteCTA({ title, text, primaryLabel, primaryHref, secondaryLabel, secondaryHref }) {
  return (
    <section className="route-cta">
      <div>
        <h2>{title}</h2>
        <p>{text}</p>
      </div>
      <div className="button-row">
        <PrimaryLink href={primaryHref}>{primaryLabel}</PrimaryLink>
        {secondaryLabel ? <SecondaryLink href={secondaryHref}>{secondaryLabel}</SecondaryLink> : null}
      </div>
    </section>
  );
}

export { NotFound, CheckItem, PrimaryLink, SecondaryLink, RouteCTA };
