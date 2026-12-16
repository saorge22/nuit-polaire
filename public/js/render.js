// Dessin isométrique : tout est tracé en code, aucune image à charger.
import { W, H, ROOMS, PROPS, STATIONS, VENTS, DOORS, CAMERAS, cell, ray } from '/shared/map.js';
import { COLORS, TASKS } from '/shared/rules.js';

const TW = 32, TH = 16, WALL = 40, PAD = 60;
export const iso = (x, y) => [(x - y) * TW, (x + y) * TH];
const OX = H * TW + PAD, OY = WALL + PAD, SW = (W + H) * TW + PAD * 2, SH = (W + H) * TH + WALL + PAD * 2;

export function shade(hex, k) { // k < 0 : plus sombre, k > 0 : plus clair
  const n = parseInt(hex.slice(1), 16), f = (c) => Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k);
  return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`;
}
function poly(c, pts, fill, stroke) {
  c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.stroke(); }
}
/** Boîte isométrique posée au sol, de z0 à z1. */
function box(c, x, y, w, h, z0, z1, col) {
  const P = (a, b, z) => { const [i, j] = iso(a, b); return [i, j - z]; };
  poly(c, [P(x, y + h, z0), P(x + w, y + h, z0), P(x + w, y + h, z1), P(x, y + h, z1)], shade(col, -.18));
  poly(c, [P(x + w, y, z0), P(x + w, y + h, z0), P(x + w, y + h, z1), P(x + w, y, z1)], shade(col, -.38));
  poly(c, [P(x, y, z1), P(x + w, y, z1), P(x + w, y + h, z1), P(x, y + h, z1)], col);
}
function disc(c, x, y, z, r, col, stroke) { const [i, j] = iso(x, y); c.beginPath(); c.ellipse(i, j - z, r * 1.41 * TW, r * 1.41 * TH, 0, 0, 7); c.fillStyle = col; c.fill(); if (stroke) { c.strokeStyle = stroke; c.stroke(); } }
function cyl(c, x, y, z0, z1, r, col) {
  const [i, j] = iso(x, y), a = r * 1.41 * TW, b = a / 2;
  const g = c.createLinearGradient(i - a, 0, i + a, 0); g.addColorStop(0, shade(col, -.05)); g.addColorStop(.35, shade(col, .15)); g.addColorStop(1, shade(col, -.45));
  c.beginPath(); c.ellipse(i, j - z0, a, b, 0, 0, Math.PI); c.lineTo(i - a, j - z1); c.ellipse(i, j - z1, a, b, 0, Math.PI, 0, true); c.closePath(); c.fillStyle = g; c.fill();
  disc(c, x, y, z1, r, shade(col, .22));
}

// ── Décor fixe ──
let staticLayer = null, staticScale = 1;
export function buildStatic(scale) {
  staticScale = scale;
  const cv = document.createElement('canvas'); cv.width = SW * scale; cv.height = SH * scale;
  const c = cv.getContext('2d'); c.scale(scale, scale); c.translate(OX, OY); c.lineJoin = 'round';
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const void3 = (x, y) => { for (let j = -2; j <= 3; j++) for (let i = -2; i <= 3; i++) if (cell(x + i, y + j) >= 0) return false; return true; };
  // neige
  for (let i = 0; i < 900; i++) { const [x, y] = iso(rnd() * W, rnd() * H); c.fillStyle = rnd() < .5 ? '#34506f55' : '#1f334d66'; c.beginPath(); c.ellipse(x, y, 10 + rnd() * 46, 3 + rnd() * 10, 0, 0, 7); c.fill(); }
  for (let i = 0; i < 1500; i++) { const [x, y] = iso(rnd() * W, rnd() * H); c.fillStyle = '#b9d4ee' + (rnd() < .3 ? 'aa' : '44'); c.fillRect(x, y, 1.4, 1.4); }
  const names = Object.keys(ROOMS);
  const floorCol = (x, y) => { const k = cell(x, y); return k === 99 ? '#6d7d90' : ROOMS[names[k]][5]; };
  for (let s = 0; s < W + H; s++) for (let x = Math.max(0, s - H + 1); x <= Math.min(W - 1, s); x++) {
    const y = s - x;
    if (cell(x, y) < 0) { if (rnd() < .1 && void3(x, y)) (rnd() < .65 ? tree : rock)(c, x + .5, y + .5, rnd); continue; }
    const col = floorCol(x, y), a = iso(x, y), b = iso(x + 1, y), d = iso(x + 1, y + 1), e = iso(x, y + 1);
    poly(c, [a, b, d, e], shade(col, ((x + y) % 2 ? -.2 : -.25) - rnd() * .02));
    c.strokeStyle = shade(col, -.36); c.lineWidth = .7; c.stroke();
    // rebords avant
    if (cell(x, y + 1) < 0) poly(c, [e, d, [d[0], d[1] + 9], [e[0], e[1] + 9]], '#26384f');
    if (cell(x + 1, y) < 0) poly(c, [b, d, [d[0], d[1] + 9], [b[0], b[1] + 9]], '#192940');
    // murs arrière
    const wall = (p, q, light) => {
      const up = (r, z) => [r[0], r[1] - z];
      poly(c, [p, q, up(q, WALL), up(p, WALL)], shade('#8fa2b8', light));
      poly(c, [up(p, 5), up(q, 5), q, p], shade('#8fa2b8', light - .28));
      poly(c, [up(p, WALL - 9), up(q, WALL - 9), up(q, WALL - 5), up(p, WALL - 5)], shade(col, light + .05));
      c.lineWidth = 3; c.strokeStyle = '#dcebf8'; c.beginPath(); c.moveTo(p[0], p[1] - WALL); c.lineTo(q[0], q[1] - WALL); c.stroke(); // neige sur le mur
      // ombre au pied du mur
    };
    if (cell(x - 1, y) < 0) { wall(e, a, -.42); poly(c, [a, e, iso(x + .3, y + 1), iso(x + .3, y)], '#0a142233'); }
    if (cell(x, y - 1) < 0) { wall(a, b, -.22); poly(c, [a, b, iso(x + 1, y + .22), iso(x, y + .22)], '#0a142222'); }
  }
  // nom des salles peint au sol
  for (const [n, x, y, w, h] of Object.values(ROOMS)) {
    c.save(); const [i, j] = iso(x + w / 2, y + h - 1); c.transform(1, .5, -1, .5, i, j);
    c.font = `700 ${Math.min(22, w * 30 / n.length)}px "Trebuchet MS", sans-serif`; c.textAlign = 'center'; c.fillStyle = '#0b182833'; c.fillText(n.toUpperCase(), 0, 0); c.restore();
  }
  for (const v of VENTS) vent(c, v);
  for (const s of Object.values(STATIONS)) if (s.side !== 'b') panel(c, s);
  for (const [x, y] of CAMERAS) { const [i, j] = iso(x, y - 1); c.fillStyle = '#1b2838'; c.fillRect(i - 5, j - WALL + 4, 10, 6); }
  staticLayer = cv;
}
function tree(c, x, y, rnd) {
  const [i, j] = iso(x, y), s = .8 + rnd() * .6; c.fillStyle = '#0b162499'; c.beginPath(); c.ellipse(i, j, 16 * s, 7 * s, 0, 0, 7); c.fill();
  for (let k = 0; k < 3; k++) { const w = (17 - k * 4) * s, b = j - 5 - k * 12 * s; poly(c, [[i - w, b], [i + w, b], [i, b - 21 * s]], ['#17394a', '#1c4556', '#225263'][k]); poly(c, [[i - w * .55, b - 10 * s], [i, b - 21 * s], [i + w * .2, b - 14 * s], [i - w * .1, b - 9 * s]], '#cfe3f4cc'); }
}
function rock(c, x, y, rnd) { const [i, j] = iso(x, y), s = .7 + rnd() * .8; poly(c, [[i - 16 * s, j], [i - 9 * s, j - 13 * s], [i + 5 * s, j - 16 * s], [i + 16 * s, j - 2], [i + 4 * s, j + 5 * s]], '#3b4f68'); poly(c, [[i - 9 * s, j - 13 * s], [i + 5 * s, j - 16 * s], [i + 9 * s, j - 9 * s], [i - 4 * s, j - 8 * s]], '#d3e4f3'); }
function vent(c, v) {
  const q = (a) => [iso(v.x - a, v.y - a), iso(v.x + a, v.y - a), iso(v.x + a, v.y + a), iso(v.x - a, v.y + a)];
  poly(c, q(.42), '#98a6b5'); poly(c, q(.34), '#131c28');
  c.strokeStyle = '#7d8b9b'; c.lineWidth = 2; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(...iso(v.x - .34, v.y + k * .13)); c.lineTo(...iso(v.x + .34, v.y + k * .13)); c.stroke(); }
}
const FIX = { vanne1: 1, vanne2: 1, code1: 1, code2: 1, disjoncteur: 1, antenne: 1 };
function panelShape(s, m = 0) {
  const X = s.x - .5, Y = s.y - .5;
  const [p, q] = s.side === 'n' ? [iso(X + .14 - m, Y), iso(X + .86 + m, Y)] : [iso(X, Y + .86 + m), iso(X, Y + .14 - m)];
  return [[p[0], p[1] - 8 + m * 20], [q[0], q[1] - 8 + m * 20], [q[0], q[1] - 31 - m * 20], [p[0], p[1] - 31 - m * 20]];
}
function panel(c, s) {
  if (s.side === 'f') { disc(c, s.x, s.y, 0, .62, '#33505a'); disc(c, s.x, s.y, 0, .48, '#63d6c9'); disc(c, s.x, s.y, 0, .36, '#2c6b6f'); return; }
  const P = panelShape(s), mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  poly(c, P, FIX[s.id] ? '#7d3330' : '#2c3b4e');
  const at = (u, v) => mix(mix(P[0], P[1], u), mix(P[3], P[2], u), v);
  poly(c, [at(.1, .32), at(.9, .32), at(.9, .9), at(.1, .9)], FIX[s.id] ? '#ffb45e' : '#7fe0e6');
  poly(c, [at(.18, .45), at(.55, .45), at(.55, .52), at(.18, .52)], '#17354a'); poly(c, [at(.18, .65), at(.75, .65), at(.75, .72), at(.18, .72)], '#17354a');
  poly(c, [at(.12, .1), at(.3, .1), at(.3, .22), at(.12, .22)], '#e5534b'); poly(c, [at(.4, .1), at(.58, .1), at(.58, .22), at(.4, .22)], '#f3d25c');
}

// ── Meubles ── découpés en carrés pour un tri de profondeur exact
const pieces = [];
for (const [x, y, w, h, k] of PROPS) { const s = Math.min(w, h); for (let j = 0; j < h; j += s) for (let i = 0; i < w; i += s) pieces.push({ x: x + i, y: y + j, s, k, first: !i && !j, key: x + i + y + j + s }); }
function drawProp(c, p, t) {
  const { x, y, s, k } = p, m = x + s / 2, n = y + s / 2;
  switch (k) {
    case 'bigtable': cyl(c, m, n, 0, 15, 1.1, '#5d4a3b'); cyl(c, m, n, 15, 21, 1.42, '#8fa8bf'); cyl(c, m, n, 21, 27, .34, '#39424f'); disc(c, m, n, 28, .24, Math.sin(t * 3) > 0 ? '#ff5246' : '#c9332b'); break;
    case 'table': cyl(c, m, n, 0, 14, .35, '#5d4a3b'); cyl(c, m, n, 14, 18, .92, '#c08d58'); cyl(c, m + .3, n - .2, 18, 24, .12, '#e8f1f8'); cyl(c, m - .35, n + .25, 18, 24, .12, '#d8534a'); break;
    case 'bed': box(c, x + .08, y, .84, 1, 0, 13, '#dfe9f0'); if (p.first) box(c, x + .18, y + .1, .64, .4, 13, 18, '#ffffff'); else box(c, x + .06, y, .88, .95, 13, 15, '#4fa7a3'); break;
    case 'cabinet': box(c, x + .06, y + .06, .88, .88, 0, 36, '#c9d8e2'); box(c, x + .3, y + .94, .4, .02, 15, 27, '#e5534b'); break;
    case 'gen': box(c, x + .1, y + .1, s - .2, s - .2, 0, 20, '#58677a'); cyl(c, m, n, 20, 50, 1, '#b5623f'); for (let i = 0; i < 3; i++) cyl(c, m, n, 24 + i * 9, 26 + i * 9, 1.04, '#f0b04f'); cyl(c, m, n, 50, 58, .4, '#39424f'); break;
    case 'boiler': { cyl(c, m, n, 0, 46, 1.25, '#7b3f35'); cyl(c, m, n, 10, 14, 1.29, '#c9a15a'); cyl(c, m, n, 34, 38, 1.29, '#c9a15a'); cyl(c, m, n, 46, 66, .35, '#4b5563'); const [i, j] = iso(m, n); const g = .75 + Math.sin(t * 5) * .2; c.fillStyle = '#2a1512'; c.beginPath(); c.ellipse(i, j + 1, 18, 12, 0, 0, 7); c.fill(); c.fillStyle = `rgba(255,${140 + g * 40 | 0},50,${g})`; c.beginPath(); c.ellipse(i, j + 2, 13, 8, 0, 0, 7); c.fill(); break; }
    case 'crate': { const z = s === 2 ? 34 : 22; box(c, x + .06, y + .06, s - .12, s - .12, 0, z, '#a77b49'); const [a, b] = iso(x + .06, y + s - .06), [d, e] = iso(x + s - .06, y + s - .06); c.strokeStyle = '#6d4c2b'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(a, b - 2); c.lineTo(d, e - z + 2); c.moveTo(a, b - z + 2); c.lineTo(d, e - 2); c.stroke(); break; }
    case 'desk': box(c, x + .05, y + .05, .9, .9, 0, 17, '#58677a'); box(c, x + .25, y + .3, .5, .12, 17, 33, '#25303d'); { const [a, b] = iso(x + .27, y + .42), [d, e] = iso(x + .73, y + .42); poly(c, [[a, b - 20], [d, e - 20], [d, e - 31], [a, b - 31]], '#74dbe8'); } break;
    case 'rack': box(c, x + .05, y + .05, .9, .9, 0, 44, '#39475a'); for (let i = 0; i < 5; i++) { const [a, b] = iso(x + .25 + (i % 2) * .3, y + .95); c.fillStyle = Math.sin(t * (3 + i) + x + y * 2) > 0 ? '#f7d24f' : '#5c5635'; c.fillRect(a, b - 10 - i * 7, 5, 2.5); } break;
    case 'plant': cyl(c, m, n, 0, 10, .26, '#b0674a'); for (let i = 0; i < 6; i++) { const [a, b] = iso(m, n), an = i / 6 * 6.28; c.fillStyle = i % 2 ? '#3f9a62' : '#318050'; c.beginPath(); c.ellipse(a + Math.cos(an) * 7, b - 20 + Math.sin(an) * 4, 9, 5, an, 0, 7); c.fill(); } break;
    case 'planter': box(c, x + .03, y + .05, .94, .9, 0, 13, '#8a6542'); for (let i = 0; i < 4; i++) { const [a, b] = iso(x + .25 + (i % 2) * .5, y + .25 + (i >> 1) * .5); c.fillStyle = '#4bb072'; c.beginPath(); c.arc(a, b - 18, 8, 0, 7); c.fill(); c.fillStyle = '#e5534b'; c.beginPath(); c.arc(a + 3, b - 19, 2.2, 0, 7); c.fill(); } break;
    case 'holotable': box(c, x + .1, y + .1, 1.8, 1.8, 0, 18, '#4a5a41'); poly(c, [iso(x + .25, y + .25), iso(x + 1.75, y + .25), iso(x + 1.75, y + 1.75), iso(x + .25, y + 1.75)].map(([a, b]) => [a, b - 18]), '#173a2c'); c.strokeStyle = '#74f0a5'; c.lineWidth = 1.5; for (let i = 1; i < 4; i++) { const u = .25 + i * .375; const [a, b] = iso(x + u, y + .3), [d, e] = iso(x + u, y + 1.7), [f, g] = iso(x + .3, y + u), [h, l] = iso(x + 1.7, y + u); c.globalAlpha = .5; c.beginPath(); c.moveTo(a, b - 18); c.lineTo(d, e - 18); c.moveTo(f, g - 18); c.lineTo(h, l - 18); c.stroke(); c.globalAlpha = 1; } break;
    case 'cannon': { cyl(c, m, n, 0, 14, .95, '#58677a'); cyl(c, m, n, 14, 26, .5, '#8fa3b5'); const [a, b] = iso(m, n); c.strokeStyle = '#d8813c'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(a, b - 28); c.lineTo(a + 24, b - 54); c.stroke(); c.lineWidth = 5; c.strokeStyle = '#ffd08a'; c.beginPath(); c.moveTo(a + 22, b - 52); c.lineTo(a + 25, b - 55); c.stroke(); break; }
    case 'telescope': { cyl(c, m, n, 0, 12, .9, '#584d78'); cyl(c, m, n, 12, 24, .3, '#39424f'); const [a, b] = iso(m, n); c.lineCap = 'round'; c.strokeStyle = '#dfe6f2'; c.lineWidth = 13; c.beginPath(); c.moveTo(a - 12, b - 24); c.lineTo(a + 22, b - 56); c.stroke(); c.strokeStyle = '#7fb9ff'; c.lineWidth = 8; c.beginPath(); c.moveTo(a + 23, b - 57); c.lineTo(a + 24, b - 58); c.stroke(); break; }
    case 'labtable': box(c, x + .1, y + .1, 1.8, 1.8, 0, 17, '#dbe7ec'); ['#67d4b1', '#e88ad2', '#f2c94f'].forEach((q, i) => cyl(c, x + .5 + i * .45, y + 1.2 - i * .3, 17, 29 + i * 3, .15, q)); break;
  }
}

// ── Personnages ── petits explorateurs en parka
export function drawCrew(c, x, y, color, o = {}) {
  const col = COLORS[color]?.[1] || '#888', dark = shade(col, -.32), light = shade(col, .25), st = o.walk ? Math.sin(o.walk * 11) : 0;
  c.save(); c.translate(x, y);
  if (o.ghost) { c.globalAlpha *= .5; c.translate(0, -5 + Math.sin(o.t * 2.5 + color) * 3); } else { c.fillStyle = '#06101c66'; c.beginPath(); c.ellipse(0, 0, 14, 6.5, 0, 0, 7); c.fill(); }
  if (!o.dir) c.scale(-1, 1);
  if (!o.ghost) { // bottes
    c.fillStyle = '#2b2f3a';
    c.beginPath(); c.roundRect(-9, -8 - Math.max(0, st) * 4, 8, 9, 3); c.roundRect(1, -8 - Math.max(0, -st) * 4, 8.5, 9, 3); c.fill();
  }
  c.translate(0, -Math.abs(st) * 1.8);
  c.fillStyle = dark; c.beginPath(); c.roundRect(-15, -28, 9, 17, 4); c.fill(); // sac
  c.beginPath(); c.moveTo(-12, -7); c.quadraticCurveTo(-13, -27, -8, -31); c.lineTo(9, -31); c.quadraticCurveTo(13, -27, 12.5, -7);
  if (o.ghost) { c.lineTo(8, -1); c.lineTo(4, -6); c.lineTo(0, -1); c.lineTo(-4, -6); c.lineTo(-8, -1); } c.closePath();
  const g = c.createLinearGradient(-12, 0, 13, 0); g.addColorStop(0, dark); g.addColorStop(.5, col); g.addColorStop(1, light); c.fillStyle = g; c.fill();
  c.fillStyle = '#f1ead9'; c.beginPath(); c.roundRect(-12.5, -10, 25.5, 4, 2); c.fill(); // fourrure
  c.strokeStyle = dark; c.lineWidth = 1.3; c.beginPath(); c.moveTo(3, -27); c.lineTo(3.5, -11); c.stroke();
  c.fillStyle = dark; c.beginPath(); c.ellipse(-4 - st * 3, -18, 4, 7.5, .15 + st * .3, 0, 7); c.fill(); // bras
  c.fillStyle = col; c.beginPath(); c.ellipse(1, -35, 12.5, 12, 0, 0, 7); c.fill(); // capuche
  c.fillStyle = '#f1ead9'; c.beginPath(); c.ellipse(4, -34.5, 9.6, 9, 0, 0, 7); c.fill();
  c.fillStyle = '#1d2431'; c.beginPath(); c.ellipse(5, -34.5, 7.6, 6.9, 0, 0, 7); c.fill();
  c.fillStyle = '#8fe4f5'; c.beginPath(); c.roundRect(-1.5, -38.5, 13.5, 6.5, 3.2); c.fill(); // masque
  c.fillStyle = '#ffffffcc'; c.beginPath(); c.roundRect(6, -37.5, 4, 2, 1); c.fill();
  c.restore();
}
function drawBody(c, x, y, color) {
  const col = COLORS[color][1];
  c.save(); c.translate(x, y);
  c.fillStyle = '#7f1420cc'; c.beginPath(); c.ellipse(3, 3, 23, 9, 0, 0, 7); c.fill();
  c.fillStyle = '#2b2f3a'; c.beginPath(); c.roundRect(-24, -5, 9, 6, 3); c.roundRect(-22, 1, 9, 6, 3); c.fill();
  c.fillStyle = shade(col, -.15); c.beginPath(); c.ellipse(-4, -2, 14, 9.5, 0, 0, 7); c.fill();
  c.fillStyle = col; c.beginPath(); c.ellipse(13, -2, 10.5, 9.5, 0, 0, 7); c.fill();
  c.fillStyle = '#f1ead9'; c.beginPath(); c.ellipse(14, -4, 7.5, 6.5, 0, 0, 7); c.fill();
  c.strokeStyle = '#1d2431'; c.lineWidth = 2; c.beginPath(); for (const k of [11, 17]) { c.moveTo(k - 2, -6); c.lineTo(k + 2, -2); c.moveTo(k + 2, -6); c.lineTo(k - 2, -2); } c.stroke();
  c.restore();
}
const faces = new Map();
export function portrait(color, ghost) {
  const k = color + (ghost ? 'g' : ''); if (faces.has(k)) return faces.get(k);
  const cv = document.createElement('canvas'); cv.width = 96; cv.height = 112; const c = cv.getContext('2d'); c.scale(2.1, 2.1); drawCrew(c, 22, 50, color, { dir: 1, ghost, t: 0 });
  faces.set(k, cv.toDataURL()); return faces.get(k);
}

function label(c, text, x, y, col) { c.font = '700 11px "Trebuchet MS", sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = '#0a1422cc'; c.strokeText(text, x, y); c.fillStyle = col; c.fillText(text, x, y); }

/** Dessine la scène centrée sur (cx, cy) : décor, meubles, portes, joueurs. */
export function scene(c, w, h, zoom, cx, cy, s) {
  const [ix, iy] = iso(cx, cy);
  c.save(); c.fillStyle = '#263c58'; c.fillRect(0, 0, w, h);
  c.translate(w / 2, h / 2); c.scale(zoom, zoom); c.translate(-ix, -iy + 18); c.lineJoin = 'round';
  // seulement la partie visible du décor
  const vw = w / zoom, vh = h / zoom, sx = Math.max(0, ix - vw / 2 + OX), sy = Math.max(0, iy - 18 - vh / 2 + OY), ex = Math.min(SW, ix + vw / 2 + OX), ey = Math.min(SH, iy + vh / 2 + OY);
  if (ex > sx && ey > sy) c.drawImage(staticLayer, sx * staticScale, sy * staticScale, (ex - sx) * staticScale, (ey - sy) * staticScale, sx - OX, sy - OY, ex - sx, ey - sy);
  const on = (x, y) => { const [a, b] = iso(x, y); return Math.abs(a - ix) < vw / 2 + 110 && Math.abs(b - iy) < vh / 2 + 110; };
  for (const st of s.marks || []) { // missions à faire
    const q = STATIONS[st.id], pulse = .55 + Math.sin(s.t * 4) * .3; c.lineWidth = 3; c.strokeStyle = st.red ? `rgba(255,80,70,${pulse + .15})` : `rgba(255,222,70,${pulse})`;
    if (q.side === 'f') { const [a, b] = iso(q.x, q.y); c.beginPath(); c.ellipse(a, b, 29, 14.5, 0, 0, 7); c.stroke(); } else if (q.side !== 'b') poly(c, panelShape(q, .05), null, c.strokeStyle);
  }
  const list = pieces.filter((p) => on(p.x, p.y)).map((p) => [p.key, () => drawProp(c, p, s.t)]);
  for (const r of s.doors || []) for (const d of DOORS[r]) for (const [x, y] of d) if (on(x, y)) {
    const vert = d.length > 1 && d[0][0] === d[1][0]; // porte dans l'axe y
    list.push([x + y + 1, () => { vert ? box(c, x + .35, y, .3, 1, 0, 38, '#9fb0c2') : box(c, x, y + .35, 1, .3, 0, 38, '#9fb0c2'); vert ? box(c, x + .33, y, .34, 1, 16, 22, '#d8813c') : box(c, x, y + .33, 1, .34, 16, 22, '#d8813c'); }]);
  }
  for (const b of s.bodies || []) if (on(b.x, b.y)) list.push([b.x + b.y - .2, () => drawBody(c, ...iso(b.x, b.y), b.color)]);
  for (const e of s.ents) if (on(e.x, e.y)) list.push([e.x + e.y, () => {
    const [x, y] = iso(e.x, e.y); c.globalAlpha = e.alpha ?? 1;
    drawCrew(c, x, y, e.color, { dir: e.dir, walk: e.moving ? s.t + e.n : 0, ghost: e.ghost, t: s.t });
    if (e.vis === 'scanner') { const z = (Math.sin(s.t * 3) + 1) * 22; c.strokeStyle = '#6dfbd0'; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y - z, 20, 9, 0, 0, 7); c.stroke(); c.fillStyle = '#6dfbd022'; c.fillRect(x - 20, y - 46, 40, 46); }
    else if (e.vis) for (let i = 0; i < 5; i++) { const u = (s.t * 1.4 + i / 5) % 1; c.fillStyle = `rgba(${e.vis === 'glace' ? '190,235,255' : e.vis === 'levier' ? '190,170,140' : '255,190,80'},${1 - u})`; c.beginPath(); c.arc(x + Math.sin(i * 2.4) * 22 * u, y - 30 - 40 * u, 4 * (1 - u) + 1, 0, 7); c.fill(); }
    if (e.name) label(c, e.name, x, y - 54, e.nameCol || '#eef5fb');
    if (e.talk) { c.fillStyle = '#7cf29a'; for (let i = 0; i < 3; i++) { const z = 3 + Math.abs(Math.sin(s.t * 9 + i)) * 6; c.fillRect(x - 5 + i * 4, y - 66 - z, 2.5, z); } }
    c.globalAlpha = 1;
  }]);
  list.sort((a, b) => a[0] - b[0]).forEach((l) => l[1]());
  c.restore();
}

// ── Zone de vue ── tout ce qui est hors de la ligne de vue est assombri
const fog = document.createElement('canvas');
export function vision(c, w, h, zoom, x, y, r, doors) {
  const k = .5, f = fog.getContext('2d'); if (fog.width !== Math.ceil(w * k) || fog.height !== Math.ceil(h * k)) { fog.width = Math.ceil(w * k); fog.height = Math.ceil(h * k); }
  f.setTransform(1, 0, 0, 1, 0, 0); f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, fog.width, fog.height); f.fillStyle = 'rgba(5,11,22,.8)'; f.fillRect(0, 0, fog.width, fog.height);
  f.globalCompositeOperation = 'destination-out';
  const pts = []; for (let i = 0; i < 260; i++) { const a = i / 260 * Math.PI * 2, d = ray(x, y, a, r, doors); const [px, py] = iso(Math.cos(a) * d, Math.sin(a) * d); pts.push([px, py * 2]); }
  const z = zoom * k, R = r * 1.41 * TW;
  for (const up of [0, 13, 26, 39]) { // la zone monte sur les murs
    f.setTransform(z, 0, 0, z / 2, w * k / 2, h * k / 2 + (18 - up) * z);
    const g = f.createRadialGradient(0, 0, R * .55, 0, 0, R); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
    poly(f, pts, g);
  }
  c.drawImage(fog, 0, 0, w, h);
}

// ── Plan ── même orientation que l'écran
const MK = 12, MW = (W + H) * MK + 24, MH = (W + H) * MK / 2 + 24;
const onMap = (x, y) => [(x - y + H) * MK + 12, (x + y) * MK / 2 + 12];
/** Position d'un point de la base sur le plan, en pourcentage. */
export const mapPos = (x, y) => { const [a, b] = onMap(x, y); return [a / MW * 100, b / MH * 100]; };
export function drawMap(cv, { me, color, marks = [], counts }) {
  const c = cv.getContext('2d'); cv.width = MW; cv.height = MH;
  const rooms = Object.entries(ROOMS);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const g = cell(x, y); if (g >= 0) { const q = g === 99 ? '#4d6380' : shade(rooms[g][1][5], -.3); c.lineWidth = .8; poly(c, [onMap(x, y), onMap(x + 1, y), onMap(x + 1, y + 1), onMap(x, y + 1)], q, q); } }
  c.textAlign = 'center';
  for (const [id, [n, x, y, w, h]] of rooms) {
    const [a, b] = onMap(x + w / 2, y + h / 2), k = counts?.[id] || 0;
    c.font = '700 15px "Trebuchet MS", sans-serif'; c.lineWidth = 4; c.strokeStyle = '#0c1a2bcc'; c.strokeText(n, a, b + (counts ? -6 : 5)); c.fillStyle = '#f4f9ff'; c.fillText(n, a, b + (counts ? -6 : 5));
    for (let i = 0; i < k; i++) { c.fillStyle = '#ffe36b'; c.beginPath(); c.arc(a + (i % 6 - (Math.min(k, 6) - 1) / 2) * 13, b + 9 + (i / 6 | 0) * 13, 5, 0, 7); c.fill(); }
  }
  for (const m of marks) { const [a, b] = onMap(STATIONS[m.id].x, STATIONS[m.id].y); c.fillStyle = m.red ? '#ff5246' : '#ffe046'; c.strokeStyle = '#10202f'; c.lineWidth = 2; c.beginPath(); c.arc(a, b, 9, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#10202f'; c.font = '700 13px sans-serif'; c.fillText('!', a, b + 5); }
  if (me) { const [a, b] = onMap(me.x, me.y); c.fillStyle = COLORS[color][1]; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(a, b, 8, 0, 7); c.fill(); c.stroke(); }
}