// Outils de dessin isométrique partagés.
export const TW = 32, TH = 16;
export const iso = (x, y) => [(x - y) * TW, (x + y) * TH];
/** Point de l'écran pour une position de la carte, à la hauteur z. */
export const at = (x, y, z = 0) => [(x - y) * TW, (x + y) * TH - z];
export function shade(hex, k) { // k < 0 : plus sombre, k > 0 : plus clair
  if (hex[0] !== '#') hex = '#' + hex.match(/\d+/g).slice(0, 3).map((v) => (+v).toString(16).padStart(2, '0')).join(''); else if (hex.length === 4) hex = '#' + [...hex.slice(1)].map((v) => v + v).join('');
  const n = parseInt(hex.slice(1, 7), 16), f = (c) => Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k);
  return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`;
}
export function poly(c, pts, fill, stroke) {
  c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.stroke(); }
}
/** Boîte isométrique posée au sol, de z0 à z1. */
export function box(c, x, y, w, h, z0, z1, col) {
  const P = (a, b, z) => { const [i, j] = iso(a, b); return [i, j - z]; };
  poly(c, [P(x, y + h, z0), P(x + w, y + h, z0), P(x + w, y + h, z1), P(x, y + h, z1)], shade(col, -.18));
  poly(c, [P(x + w, y, z0), P(x + w, y + h, z0), P(x + w, y + h, z1), P(x + w, y, z1)], shade(col, -.38));
  poly(c, [P(x, y, z1), P(x + w, y, z1), P(x + w, y + h, z1), P(x, y + h, z1)], col);
}
export function disc(c, x, y, z, r, col, stroke) { const [i, j] = iso(x, y); c.beginPath(); c.ellipse(i, j - z, r * 1.41 * TW, r * 1.41 * TH, 0, 0, 7); c.fillStyle = col; c.fill(); if (stroke) { c.strokeStyle = stroke; c.stroke(); } }
export function cyl(c, x, y, z0, z1, r, col) {
  const [i, j] = iso(x, y), a = r * 1.41 * TW, b = a / 2;
  const g = c.createLinearGradient(i - a, 0, i + a, 0); g.addColorStop(0, shade(col, -.05)); g.addColorStop(.35, shade(col, .15)); g.addColorStop(1, shade(col, -.45));
  c.beginPath(); c.ellipse(i, j - z0, a, b, 0, 0, Math.PI); c.lineTo(i - a, j - z1); c.ellipse(i, j - z1, a, b, 0, Math.PI, 0, true); c.closePath(); c.fillStyle = g; c.fill();
  disc(c, x, y, z1, r, shade(col, .22));
}

