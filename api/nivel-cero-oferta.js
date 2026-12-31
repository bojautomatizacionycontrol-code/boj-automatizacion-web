import { zeroBaseArs, zeroLaunchArs, zeroOfferEnd, zeroPriceAt } from "../shared/tia-prices.js";

const countdownMs = 72 * 3600000;
const cyan = "#55e1ff";
const ars = value => "ARS " + value.toLocaleString("es-AR");
const savings = zeroBaseArs - zeroLaunchArs;
const discount = Math.round(savings * 100 / zeroBaseArs);
const regular = '<text x="175" y="57" font-size="22">Precio regular · Pago único</text>';
const switchAt = (opacity, ms) =>
  `<set attributeName="opacity" to="${opacity}" begin="${ms}ms" fill="freeze"/>`;

// Each column is a short strip of digits. Advance by a single discrete step
// at the first rollover, then every unit. All six strips stop at the same cutoff.
function column(x, radix, unit, remaining, delay) {
  const value = Math.floor(Math.ceil(remaining / 1000) / unit) % radix;
  const step = unit * 1000;
  const first = (remaining + 999) % step + 1;
  let digits = "", offsets = [];
  for (let i = 0; i < radix; i++) {
    digits += `<text x="8" y="${22 + i * 28}">${(value - i + radix) % radix}</text>`;
    offsets.push("0 " + (-28 * ((i + 1) % radix)));
  }
  const motion = first >= remaining ? "" :
    `<animateTransform attributeName="transform" type="translate" calcMode="discrete" values="${offsets.join(";")}" begin="${delay + first}ms" dur="${radix * step}ms" end="${delay + remaining}ms" repeatCount="${Math.ceil(remaining / (radix * step))}"/>`;
  return `<svg x="${x}" y="70" width="16" height="28" overflow="hidden"><g>${digits}${motion}</g></svg>`;
}

function offer(ms) {
  const remaining = Math.min(ms, countdownMs);
  const delay = ms - remaining;
  const digits = [[159,10,36000],[174,10,3600],[198,6,600],[213,10,60],[237,6,10],[252,10,1]];
  // A static reader sees the date. An open page switches to countdown and
  // then to regular pricing without loading another resource or running JS.
  return `<g>${switchAt(0,ms)}
    <text x="175" y="22" font-size="23" fill="${cyan}">${discount} % de lanzamiento</text>
    <text x="175" y="45" font-size="20">Ahorra ${ars(savings)}</text>
    <text x="175" y="65" font-size="16" font-weight="400">Desde el 18 de enero, ${ars(zeroBaseArs)}</text>
    <text x="175" y="90" font-size="17" fill="${cyan}">Hasta el 17/01 inclusive${switchAt(0,delay)}</text>
    <g opacity="0" transform="translate(12 0)" fill="${cyan}" font-size="25">${switchAt(1,delay)}
      <text x="146" y="90" text-anchor="end" font-size="17">Finaliza en</text>
      <text x="193" y="91">:</text><text x="232" y="91">:</text>
      ${digits.map(([x,radix,unit]) => column(x,radix,unit,remaining,delay)).join("")}
    </g>
  </g><g opacity="0">${switchAt(1,ms)}${regular}</g>`;
}

export default function levelZeroOffer(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
  if (!["GET", "HEAD"].includes(req.method)) {
    res.statusCode = 405;
    res.setHeader("Allow", "GET, HEAD");
    return res.end();
  }
  res.statusCode = 200;
  res.setHeader("Content-Type", "image/svg+xml; charset=utf-8");
  if (req.method === "HEAD") return res.end();
  const now = Date.now();
  const content = zeroPriceAt(now) === zeroLaunchArs ? offer(zeroOfferEnd - now) : regular;
  return res.end(`<svg xmlns="http://www.w3.org/2000/svg" width="350" height="100" viewBox="0 0 350 100" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" fill="#fff">
  <rect width="350" height="100" fill="#061d2e"/>${content}
</svg>`);
}
