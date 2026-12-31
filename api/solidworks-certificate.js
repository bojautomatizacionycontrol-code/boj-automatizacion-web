const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const SUPPORT = "contacto@bojautomatizacion.com";

function certificateRequest(body) {
  const { name, email, exercise, reference = "", completed } = body;
  if (completed !== true || ![name, email, exercise, reference].every(value => typeof value === "string")) return null;
  if (!name.trim() || name.length > 120 || /[\x00-\x1f\x7f]/.test(name)) return null;
  if (email.length > 200 || !EMAIL_PATTERN.test(email.trim()) || /[\x00-\x1f\x7f,;<>]/.test(email)) return null;
  if (exercise.trim().length < 12 || exercise.length > 1200 || !/^[a-z0-9_-]{0,60}$/i.test(reference.trim())) return null;
  return {
    email: email.trim(),
    subject: "Certificado de SolidWorks · Hotmart · Solicitud de revisión",
    message: [
      "SOLICITUD PENDIENTE · SolidWorks · Nivel Principiante (Hotmart)",
      "Verificar la compra vigente y la finalización de los seis módulos. Si falta evidencia, pedirla al titular.",
      "Enviar el PDF solo al correo de compra confirmado en Hotmart.",
      "",
      "Datos declarados por el alumno",
      "Nombre para el certificado: " + name.trim(),
      "Correo de compra: " + email.trim(),
      "Referencia: " + (reference.trim() || "Sin indicar"),
      "Declara haber completado los seis módulos.",
      "Ejercicio o respuesta del módulo 6:",
      exercise.trim(),
    ].join("\n"),
  };
}

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ error: "Método no permitido." });
  }

  const body = request.body || {};
  if (body.website) return response.status(200).json({ ok: true });
  const payload = body.kind === "solidworks-hotmart-certificate" && certificateRequest(body);
  if (!payload) return response.status(400).json({ error: "Revisa los datos de la solicitud." });
  if (!process.env.RESEND_API_KEY) {
    return response.status(503).json({ error: "Solicita el certificado por correo." });
  }

  const from = process.env.CONTACT_FROM_EMAIL || "BOJ Web <onboarding@resend.dev>";
  try {
    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [SUPPORT],
        reply_to: payload.email,
        subject: payload.subject,
        text: payload.message,
      }),
    });

    if (!resendResponse.ok) throw new Error("Resend rechazó el envío.");
    return response.status(200).json({ ok: true });
  } catch {
    return response.status(502).json({ error: "No se pudo enviar la solicitud." });
  }
}
