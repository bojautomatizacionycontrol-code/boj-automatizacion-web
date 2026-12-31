import { useEffect, useState } from "react";

// Keep the sample link usable while the optional progress panel loads.
export default function FreeModule({ language = "es", slug, ...rest }) {
  const [Details, setDetails] = useState(null);
  useEffect(() => {
    let active = true;
    import("./ModuleDetails.jsx").then(m => { if (active) setDetails(() => m.default); }).catch(() => {});
    return () => { active = false; };
  }, []);
  if (Details) return <Details slug={slug} language={language} {...rest} />;
  if (language !== "es") return null;
  return <a id="modulo-gratis" className="mock-btn mock-btn-primary" href={"/muestras/" + slug + "/modulo-1"}>Empezar el módulo 1 gratis →</a>;
}
