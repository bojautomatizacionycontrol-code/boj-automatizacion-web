const support = "contacto@bojautomatizacion.com";
const logo = "https://www.bojautomatizacion.com/recursos/lm2500-visor/assets/boj-logo.png";

export const escape = string => String(string).replace(/[<>&"']/g, char =>
  ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&#39;" })[char]);

function downloadButton(label, url, primary) {
  const colors = primary
    ? "background:#00698b;color:#ffffff;border:1px solid #00698b"
    : "background:#edf6fb;color:#0e4566;border:1px solid #BCD9E9";
  return `<a href="${escape(url)}" class="${primary ? "primary" : "secondary"}"
    style="display:block;text-align:center;padding:13px 16px;border-radius:6px;
           font:700 15px/20px Arial,sans-serif;text-decoration:none;${colors}">${escape(label)}</a>`;
}

function downloads(item, course, multiple) {
  return `
    ${multiple ? `<h2 style="margin:22px 0 12px;font-size:18px;line-height:24px;">${escape(item.title)}</h2>` : ""}
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:14px;">
      <tr><td style="padding-bottom:8px;">${downloadButton("Descargar " + course.zip + " · ZIP", item.zip, true)}</td></tr>
      ${item.pdf ? `<tr><td>${downloadButton("Descargar " + course.pdf + " · PDF", item.pdf, false)}</td></tr>` : ""}
    </table>`;
}

export function renderStudentEmail({ items, course, intro, linkNotice }) {
  const multiple = items.length > 1;
  const title = multiple ? "Tus cursos de " + course.name : items[0].title;
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <title>${escape(title)}</title>
  <style>
    :root { color-scheme: light dark; supported-color-schemes: light dark; }
    @media (prefers-color-scheme: dark) {
      .email-shell { background-color: #111820 !important; }
      .email-body { background-color: #152430 !important; color: #edf5fb !important; }
      .email-step { background-color: #1c3344 !important; color: #edf5fb !important; border-color: #385466 !important; }
      .email-note { color: #bed0de !important; }
      .email-footer { background-color: #0a1b28 !important; color: #bed0de !important; border-color: #385466 !important; }
      .email-footer a { color: #9ae9ff !important; }
      .secondary { background: #203d51 !important; color: #edf5fb !important; border-color: #53758d !important; }
    }
  </style>
</head>
<body class="email-shell" style="margin:0;padding:0;background:#edf3f8;">
  <table class="email-shell" role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0"
         bgcolor="#edf3f8" style="background:#edf3f8;">
    <tr><td align="center" style="padding:22px 12px;">
      <!--[if mso]><table role="presentation" width="600" align="center" cellspacing="0" cellpadding="0" border="0"><tr><td><![endif]-->
      <table role="presentation" align="center" width="100%" border="0" cellspacing="0" cellpadding="0"
             style="max-width:600px;border-collapse:separate;">
        <tr><td bgcolor="#0a2032" style="background:#0a2032;border-top:4px solid #18b9e6;
                border-radius:12px 12px 0 0;padding:24px 24px 25px;color:#ffffff;font-family:Arial,sans-serif;">
          <img src="${logo}" width="150" height="41" alt="BOJ Automatización y Control"
               style="display:block;width:150px;height:41px;color:#ffffff;font-size:12px;border:0;">
          <p style="margin:22px 0 6px;color:#94e7ff;font-size:11px;line-height:16px;font-weight:700;letter-spacing:1.3px;">
            MATERIAL DEL CURSO
          </p>
          <h1 style="margin:0;color:#ffffff;font-size:29px;line-height:35px;">${escape(title)}</h1>
        </td></tr>
        <tr><td class="email-body" bgcolor="#ffffff" style="background:#ffffff;color:#142b40;padding:22px 24px 24px;
                font:15px/23px Arial,sans-serif;">
          <p style="margin:0 0 18px;">${escape(intro)}</p>
          ${items.map(item => downloads(item, item.labels ?? course, multiple)).join("")}
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-top:8px;">
            <tr><td class="email-step" bgcolor="#f2f7fb" style="background:#f2f7fb;color:#142b40;padding:14px 16px;
                    border:1px solid #d7e8f1;border-left:3px solid #00a6d6;border-radius:6px;
                    font:14px/21px Arial,sans-serif;">
              <h2 style="margin:0 0 4px;font-size:15px;line-height:21px;">Cómo empezar</h2>
              <p style="margin:0;">${escape(course.instructions).replaceAll("\n","<br><br>")}</p>
            </td></tr>
          </table>
          <p class="email-note" style="margin:15px 0 0;color:#3e586d;font-size:13px;line-height:20px;">
            ${escape(linkNotice)}
          </p>
        </td></tr>
        <tr><td class="email-footer" bgcolor="#f6f9fc" style="background:#f6f9fc;border-top:1px solid #dae8f0;
                border-radius:0 0 12px 12px;padding:17px 24px;color:#3e586d;font:13px/20px Arial,sans-serif;">
          <strong>¿Necesitas ayuda?</strong><br>
          <a href="mailto:${support}" style="color:#005f80;text-decoration:underline;overflow-wrap:anywhere;">${support}</a>
        </td></tr>
      </table>
      <!--[if mso]></td></tr></table><![endif]-->
    </td></tr>
  </table>
</body>
</html>`;
}
