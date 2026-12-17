// Mini-jeux de l'île Peace & Ganja : 26 mécaniques, déclinées en scènes différentes (une par mission).
import { sfx } from './audio.js';
import { stage, once, back, rect, text } from './tasks-manoir.js';
import { glow, flame, ell, ln, hash } from './art-manoir.js';
import { leaf } from './art-ganja.js';
import { poly, shade } from './draw.js';

const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, hyp = Math.hypot, W = 420, H = 270;
const rnd = (a, b) => a + Math.random() * (b - a), int = (n) => Math.floor(Math.random() * n), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = int(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const VERT = '#2f9a58', JAUNE = '#f2c43b', ROUGE = '#d8342f';

/** Dessine une icône : 'weed' = feuille, '#couleur' = boule, sinon un émoji ou un mot. */
export function ic(c, s, x, y, z = 30, rot = 0) {
  if (s === 'weed' || s === 'or') return leaf(c, x, y + z * .3, z * .62, s === 'or' ? '#f2c43b' : '#3fa04a', rot);
  if (s[0] === '#') { ell(c, x, y, z * .4, z * .4, s); return ell(c, x - z * .12, y - z * .14, z * .1, z * .07, '#ffffff99'); }
  c.save(); c.translate(x, y); c.rotate(rot); c.font = `${z}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(s, 0, z * .05); c.restore();
}
const tri = (c, y, h = 4) => [VERT, JAUNE, ROUGE].forEach((k, i) => { c.fillStyle = k; c.fillRect(0, y + i * h, W, h); });
export const BG = {
  foret(c, t) { back(c, '#16433b', '#0b1f22'); for (let i = 0; i < 9; i++) { c.fillStyle = '#0a1a1c'; c.fillRect(i * 52 + hash(i) * 20, 0, 12 + hash(i, 2) * 12, 270); } for (let i = 0; i < 14; i++) glow(c, hash(i, 4) * W, 40 + hash(i, 5) * 210 + sin(t + i) * 6, 9, i % 2 ? '#b8ff6b' : '#8fe4ff', .4 + sin(t * 2 + i) * .3); },
  scene(c, t) { back(c, '#4a1f3f', '#1d0f22'); for (let i = 0; i < 4; i++) { c.globalAlpha = .16; poly(c, [[60 + i * 100, 0], [20 + i * 100 + sin(t + i) * 40, 270], [100 + i * 100 + sin(t + i) * 40, 270]], [VERT, JAUNE, ROUGE, '#b65fd6'][i]); } c.globalAlpha = 1; tri(c, 258); },
  classe(c) { back(c, '#2f5a48', '#1d3a2f'); c.strokeStyle = '#ffffff10'; c.lineWidth = 1; for (let i = 0; i < 12; i++) ln(c, [[0, i * 25], [W, i * 25]], '#ffffff0d', 1); rect(c, 0, 256, W, 14, '#8a5c36'); },
  bois(c) { back(c, '#7a5233', '#4a2f1d'); for (let i = 0; i < 8; i++) ln(c, [[0, i * 36], [W, i * 36]], '#0003', 2); tri(c, 0, 3); },
  salon(c) { back(c, '#5fa9b8', '#2f6a7a'); for (let y = 0; y < 7; y++) for (let x = 0; x < 11; x++) if ((x + y) % 2) rect(c, x * 40, y * 40, 40, 40, '#ffffff10'); },
  cuisine(c) { back(c, '#e09a4a', '#a85f2c'); for (let i = 0; i < 11; i++) poly(c, [[i * 40, 0], [i * 40 + 40, 0], [i * 40 + 40, 18], [i * 40 + 20, 28], [i * 40, 18]], [VERT, '#fff6df', ROUGE][i % 3]); },
  soin(c) { back(c, '#cfe6e0', '#8fc0b6'); for (let y = 0; y < 7; y++) for (let x = 0; x < 11; x++) { c.strokeStyle = '#ffffff55'; c.lineWidth = 1; c.strokeRect(x * 40, y * 40, 40, 40); } },
  champ(c, t) { back(c, '#7fc0d8', '#cfe6a8'); ell(c, 360, 46, 24, 24, '#fff0a8'); rect(c, 0, 190, W, 80, '#5b3f24'); for (let i = 0; i < 14; i++) leaf(c, 15 + i * 30, 196, 17, i % 2 ? '#3f8a3f' : '#2f7336', sin(t + i) * .08); },
  temple(c, t) { back(c, '#6a4326', '#2d1a10'); for (const x of [20, 370]) { rect(c, x, 0, 30, 270, '#a8793f'); tri2(c, x); } glow(c, 210, 40, 160, '#ffb84a', .25 + sin(t * 2) * .05); },
  plage(c, t) { back(c, '#7fd0e6', '#4aa8c8'); for (let i = 0; i < 4; i++) ln(c, Array.from({ length: 15 }, (_, j) => [j * 30, 130 + i * 14 + sin(t * 2 + j + i) * 3]), '#ffffff66', 2); c.fillStyle = '#ecd08a'; c.beginPath(); c.ellipse(210, 282, 330, 92, 0, 0, TAU); c.fill(); },
  studio(c, t) { back(c, '#23283a', '#12141f'); for (let i = 0; i < 28; i++) { const h = 10 + abs(sin(t * 3 + i * .7)) * 36; rect(c, i * 15 + 2, 270 - h, 11, h, [VERT, JAUNE, ROUGE][Math.floor(i / 9.4)] + '66'); } },
  nuit(c, t) { back(c, '#0f1a3f', '#1d4a5a'); for (let i = 0; i < 60; i++) { c.globalAlpha = .5 + sin(t * 2 + i) * .4; ell(c, hash(i) * W, hash(i, 3) * 170, 1.2, 1.2, '#fff'); } c.globalAlpha = 1; },
};
function tri2(c, x) { [VERT, JAUNE, ROUGE].forEach((k, i) => rect(c, x, 60 + i * 14, 30, 14, k)); }
const score = (c, n, g) => { rect(c, 358, 8, 54, 24, '#0008', 8); text(c, `${n}/${g}`, 385, 25, '#fff', 14, 'sans-serif'); };
/** Lance un jeu : q est son état (aussi lu par les tests). */
function play(el, o, q, draw, on) { const s = stage(el, o.h, (c, t, dt, m) => { BG[o.bg](c, t); draw(c, t, dt, m); }, on); s.stop.q = q; q.say = s.say; return s.stop; }

// ── Les mécaniques ──
export const E = {
  /** Attraper ce qui tombe, éviter le reste. */
  tombe: (o) => (el, done) => { done = once(done); const q = { n: 0, L: [], next: 0 };
    return play(el, o, q, (c, t, dt, m) => { q.next -= dt; if (q.next <= 0 && q.n < o.n) { q.next = .55; const bad = Math.random() < .28; q.L.push({ s: bad ? o.bad : o.good[int(o.good.length)], bad, x: rnd(30, 390), y: -20, r: rnd(0, 6) }); } const bx = clamp(m.x, 34, 386);
      for (const i of q.L) { i.y += (120 + q.n * 5) * dt; ic(c, i.s, i.x, i.y, 32, sin(t * 2 + i.r) * .4); if (!i.k && i.y > 218 && i.y < 246 && abs(i.x - bx) < 38) { i.k = i.y = 999; if (i.bad) { q.n = Math.max(0, q.n - 2); sfx.bad(); } else { q.n++; sfx.note(q.n); if (q.n >= o.n) done(); } } } q.L = q.L.filter((i) => i.y < 300); ic(c, o.tool || '🧺', bx, 236, 54); score(c, q.n, o.n); }); },
  /** Taper ce qui sort des trous. */
  trous: (o) => (el, done) => { done = once(done); const q = { n: 0, on: -1, bad: false, left: 0, hit: 0 }, P = [0, 1, 2, 3, 4, 5].map((i) => [80 + (i % 3) * 130, 112 + (i / 3 | 0) * 104]); q.P = P;
    return play(el, o, q, (c, t, dt) => { q.left -= dt; q.hit = Math.max(0, q.hit - dt); if (q.left <= 0) { let k; do k = int(6); while (k === q.on); q.on = k; q.bad = !!o.no && Math.random() < .25; q.left = 1.15; } P.forEach(([x, y], i) => { ell(c, x, y, 46, 15, '#0007'); if (i === q.on && q.n < o.n) { const u = Math.min(1, (1.15 - q.left) * 6, q.left * 6); c.save(); c.beginPath(); c.rect(x - 60, y - 90, 120, 94); c.clip(); ic(c, q.bad ? o.no : o.s, x, y + 30 - u * 50, 52, sin(t * 12) * .08); c.restore(); } if (q.hit && i === q.hi) ic(c, '💥', x, y - 18, 46); }); score(c, q.n, o.n); },
      { down(m) { if (q.n >= o.n) return; const p = P[q.on]; if (p && hyp(m.x - p[0], m.y - p[1] + 18) < 48) { q.hi = q.on; q.hit = .2; if (q.bad) { q.n = Math.max(0, q.n - 1); sfx.bad(); } else { sfx.crack(); q.n++; if (q.n >= o.n) done(); } q.left = 0; } } }); },
  /** Ranger chaque objet dans le bon panier. */
  trier: (o) => (el, done) => { done = once(done); const n = o.bins.length, q = { h: null, L: shuffle(o.items).map(([s, b], i) => ({ s, b, x: 45 + i * (330 / (o.items.length - 1)), y: 62 + (i % 2) * 44, ok: false })), bx: (b) => W / n * (b + .5) }; for (const i of q.L) { i.hx = i.x; i.hy = i.y; }
    return play(el, o, q, (c, t) => { o.bins.forEach((b, i) => { const x = q.bx(i), w = W / n - 24; poly(c, [[x - w / 2, 180], [x + w / 2, 180], [x + w / 2 - 12, 262], [x - w / 2 + 12, 262]], ['#7a5233', '#8a4b5c', '#4b6a7a'][i]); text(c, b, x, 252, '#fff', 14, 'sans-serif'); }); for (const i of q.L) ic(c, i.s, i.ok ? i.x : i.x, i.y + (i.ok ? 0 : sin(t * 2 + i.hx) * 2), i === q.h ? 44 : 36); },
      { down(m) { q.h = q.L.find((i) => !i.ok && hyp(i.x - m.x, i.y - m.y) < 26) || null; }, move(m) { if (q.h && m.down) { q.h.x = m.x; q.h.y = m.y; } }, up() { const i = q.h; q.h = null; if (!i) return; if (i.y > 160 && Math.floor(i.x / (W / n)) === i.b) { i.ok = true; i.y = 205 + int(16); sfx.click(); if (q.L.every((k) => k.ok)) done(); } else { if (i.y > 160) sfx.bad(); i.x = i.hx; i.y = i.hy; } } }); },
  /** Suivre une recette dans l'ordre. */
  recette: (o) => (el, done) => { done = once(done); const q = { k: 0, R: shuffle(o.items).slice(0, o.n || 5), I: shuffle(o.items), p: 0 }; q.pos = (i) => [W / (q.I.length + 1) * (i + 1), 226];
    return play(el, o, q, (c, t, dt) => { q.p = Math.max(0, q.p - dt * 3); rect(c, 50, 12, 320, 56, '#fff6df', 8); q.R.forEach((s, i) => { c.globalAlpha = i < q.k ? .25 : 1; ic(c, s, 85 + i * 62, 40, i === q.k ? 36 : 28); c.globalAlpha = 1; if (i) text(c, '›', 54 + i * 62, 47, '#8a5c36', 20); }); ic(c, o.pot, 210, 132 - q.p * 10, 74); q.R.slice(0, q.k).forEach((s, i) => ic(c, s, 172 + i * 25, 96 - abs(sin(t * 3 + i)) * 7, 20)); q.I.forEach((s, i) => { const [x, y] = q.pos(i); rect(c, x - 25, y - 25, 50, 50, '#0005', 10); ic(c, s, x, y, 34); }); },
      { down(m) { if (q.k >= q.R.length) return; const i = q.I.findIndex((_, j) => hyp(q.pos(j)[0] - m.x, 226 - m.y) < 30); if (i < 0) return; if (q.I[i] === q.R[q.k]) { q.p = 1; sfx.note(q.k * 2); if (++q.k === q.R.length) done(); } else { q.k = 0; sfx.bad(); } } }); },
  /** Attraper ce qui bouge. */
  chasse: (o) => (el, done) => { done = once(done); const q = { n: 0, L: Array.from({ length: o.n }, (_, i) => ({ x: rnd(40, 380), y: rnd(50, 230), a: rnd(0, TAU), i })) }, v = o.v || 70;
    return play(el, o, q, (c, t, dt) => { o.under?.(c, t); for (const b of q.L) { b.a += sin(t * 2 + b.i * 3) * dt * 4; b.x += cos(b.a) * v * dt; b.y += sin(b.a) * v * dt; if (b.x < 26 || b.x > 394) { b.a = Math.PI - b.a; b.x = clamp(b.x, 26, 394); } if (b.y < 34 || b.y > 244) { b.a = -b.a; b.y = clamp(b.y, 34, 244); } if (o.lum) glow(c, b.x, b.y, 34, o.lum, .9); ic(c, o.s, b.x, b.y, o.z || 34, o.spin ? b.a : sin(t * 9 + b.i) * .2); } score(c, q.n, o.n); },
      { down(m) { const b = q.L.map((k) => [hyp(k.x - m.x, k.y - m.y), k]).sort((a, k) => a[0] - k[0])[0]; if (b && b[0] < 32) { q.L.splice(q.L.indexOf(b[1]), 1); sfx.note(++q.n); if (!q.L.length) done(); } } }); },
  /** Garder une jauge dans la zone verte en maintenant. */
  jauge: (o) => (el, done) => { done = once(done); const q = { T: 10, ok: 0 };
    return play(el, o, q, (c, t, dt, m) => { q.T = clamp(q.T + (m.down ? 46 : -32) * dt + sin(t * 2.7) * 10 * dt, 0, 100); const good = q.T > 56 && q.T < 80; q.ok = clamp(q.ok + (good ? dt : -dt * .4), 0, 3.5); if (q.ok >= 3.5) done(); glow(c, 180, 130, 60 + q.T, o.lum || '#ffb84a', q.T / 110); ic(c, o.s, 180 + (q.T > 80 ? rnd(-3, 3) : 0), 130, 84 + q.T * .35, good ? sin(t * 4) * .06 : 0); rect(c, 340, 24, 34, 200, '#0007', 12); rect(c, 344, 24 + 200 * .2, 26, 200 * .24, '#7cf29a88', 6); rect(c, 346, 224 - q.T * 2, 22, q.T * 2, good ? '#7cf29a' : q.T >= 80 ? ROUGE : '#5fc9e0', 6); rect(c, 60, 244, 240, 12, '#0007', 6); rect(c, 60, 244, 240 * q.ok / 3.5, 12, '#7cf29a', 6); }); },
  /** Arrêter le curseur au bon endroit. */
  arret: (o) => (el, done) => { done = once(done); const q = { k: 0, ph: 0, z: rnd(110, 310), x: 0 };
    return play(el, o, q, (c, t, dt) => { q.ph += dt * (1.7 + q.k * .35); q.x = 210 + sin(q.ph) * 170; ic(c, o.s, 210, 96, 96, sin(q.ph) * (o.swing || .12)); rect(c, 34, 190, 352, 34, '#0008', 12); if (q.k < o.n) rect(c, q.z - 24, 190, 48, 34, '#7cf29a', 8); rect(c, q.x - 3, 182, 6, 50, '#fff', 3); for (let i = 0; i < o.n; i++) ell(c, 210 + (i - (o.n - 1) / 2) * 24, 248, 7, 7, i < q.k ? '#7cf29a' : '#0007'); },
      { down() { if (q.k >= o.n) return; if (abs(q.x - q.z) < 27) { sfx.note(q.k * 3); q.k++; q.z = rnd(90, 330); if (q.k === o.n) done(); } else sfx.bad(); } }); },
  /** Suivre un tracé sans s'en écarter. */
  trace: (o) => (el, done) => { done = once(done); const P = []; o.pts.forEach((p, i) => { if (!i) return P.push(p); const a = o.pts[i - 1], n = Math.ceil(hyp(p[0] - a[0], p[1] - a[1]) / 6); for (let j = 1; j <= n; j++) P.push([a[0] + (p[0] - a[0]) * j / n, a[1] + (p[1] - a[1]) * j / n]); }); const q = { k: 0, P };
    const go = (m) => { if (q.k >= P.length) return; let best = -1; for (let j = q.k; j < Math.min(P.length, q.k + 8); j++) if (hyp(m.x - P[j][0], m.y - P[j][1]) < 17) best = j; if (best >= 0) { q.k = best + 1; if (q.k === P.length) { sfx.click(); done(); } } else if (q.k && hyp(m.x - P[q.k - 1][0], m.y - P[q.k - 1][1]) > 34) { q.k = 0; sfx.bad(); q.say('Trop loin du tracé, recommence au début'); } };
    return play(el, o, q, (c, t) => { o.under?.(c, t); c.lineJoin = 'round'; ln(c, P, '#0005', 26); c.setLineDash([3, 9]); ln(c, P, '#ffffffcc', 3); c.setLineDash([]); if (q.k > 1) ln(c, P.slice(0, q.k), o.col, o.w || 14); const e = P[P.length - 1]; if (o.end) ic(c, o.end, e[0], e[1] - 4, 30); const p = P[Math.max(0, q.k - 1)]; glow(c, p[0], p[1], 26, '#ffe36b', .6 + sin(t * 5) * .3); ic(c, o.s, p[0] + 6, p[1] - 10, 32); }, { down: go, move(m) { if (m.down) go(m); } }); },
  /** Frotter toute une surface. */
  frotte: (o) => (el, done) => { done = once(done); const G = []; for (let y = 0; y < 9; y++) for (let x = 0; x < 14; x++) { const a = 25 + x * 28.5, b = 25 + y * 27; if (!o.rond || hyp((a - 210) / 118, (b - 132) / 104) < 1) G.push({ x: a, y: b, v: 1 }); } const q = { G };
    const go = (m) => { let w = 0; for (const g of G) if (g.v && hyp(g.x - m.x, g.y - m.y) < 34) { g.v = 0; w = 1; } if (w && Math.random() < .3) sfx.note(int(6)); if (!q.d && G.filter((g) => g.v).length <= G.length * .03) { q.d = 1; done(); } };
    return play(el, o, q, (c, t, dt, m) => { o.under(c, t, 1 - G.filter((g) => g.v).length / G.length); for (const g of G) if (g.v) { c.globalAlpha = .82; ell(c, g.x, g.y, 21, 19, o.dirt); c.globalAlpha = 1; } ic(c, o.s, m.x, m.y, 44, sin(t * 10) * (m.down ? .3 : 0)); }, { down: go, move(m) { if (m.down) go(m); } }); },
  /** Retrouver les paires. */
  paires: (o) => (el, done) => { done = once(done); const n = o.items.length, cols = n > 4 ? 4 : n, q = { C: shuffle([...o.items, ...o.items]).map((s, i) => ({ s, i, up: 0, ok: false })), sel: [], w: 0 }, rows = q.C.length / cols; q.pos = (i) => [W / cols * (i % cols + .5), 264 / rows * ((i / cols | 0) + .5) + 2];
    return play(el, o, q, (c, t, dt) => { if (q.w > 0 && (q.w -= dt) <= 0) { q.sel.forEach((k) => { k.up = 0; }); q.sel = []; } for (const k of q.C) { const [x, y] = q.pos(k.i); k.a = (k.a || 0) + ((k.up ? 1 : 0) - (k.a || 0)) * Math.min(1, dt * 12); const w = abs(cos(k.a * Math.PI)) * 32 + 2; rect(c, x - w, y - 34, w * 2, 68, k.ok ? '#2f9a58' : k.a > .5 ? '#fff6df' : '#6a3f8a', 8, '#ffffff55'); if (k.a > .5) ic(c, k.s, x, y, 38); else if (w > 16) leaf(c, x, y + 8, 16, '#b98be0'); } },
      { down(m) { if (q.w > 0) return; const k = q.C.find((e) => abs(q.pos(e.i)[0] - m.x) < 35 && abs(q.pos(e.i)[1] - m.y) < 35); if (!k || k.up) return; k.up = 1; sfx.click(); q.sel.push(k); if (q.sel.length === 2) { if (q.sel[0].s === q.sel[1].s) { q.sel.forEach((e) => { e.ok = true; }); q.sel = []; sfx.note(8); if (q.C.every((e) => e.ok)) done(); } else q.w = .75; } } }); },
  /** Relier ce qui va ensemble. */
  relier: (o) => (el, done) => { done = once(done); const n = o.p.length, q = { L: shuffle([...o.p.keys()]), R: shuffle([...o.p.keys()]), ok: {}, h: null }; q.y = (i) => 38 + i * (200 / (n - 1));
    return play(el, o, q, (c, t, dt, m) => { for (const k in q.ok) ln(c, [[96, q.y(q.L.indexOf(+k))], [320, q.y(q.R.indexOf(+k))]], ['#e5483f', '#f2d83b', '#3f7bea', '#7cf29a', '#d65fd0'][k], 7); if (q.h !== null) ln(c, [[96, q.y(q.L.indexOf(q.h))], [m.x, m.y]], '#fff', 5); q.L.forEach((k, i) => { rect(c, 34, q.y(i) - 23, 62, 46, '#0007', 10); ic(c, o.p[k][0], 65, q.y(i), 34); if (o.p[k][1][0] === '#') rect(c, 36, q.y(i) - 21, 58, 42, null, 8, o.p[k][1]); }); q.R.forEach((k, i) => { rect(c, 320, q.y(i) - 23, 88, 46, '#0007', 10); if (/^[a-zé]/i.test(o.p[k][1]) && o.p[k][1] !== 'weed') text(c, o.p[k][1], 364, q.y(i) + 5, '#fff', 13, 'sans-serif'); else ic(c, o.p[k][1], 364, q.y(i), 34); }); },
      { down(m) { if (m.x > 130) return; const i = q.L.findIndex((_, j) => abs(q.y(j) - m.y) < 24); if (i >= 0 && !q.ok[q.L[i]]) q.h = q.L[i]; }, up(m) { if (q.h === null) return; const i = q.R.findIndex((_, j) => abs(q.y(j) - m.y) < 26); if (m.x > 290 && i >= 0) { if (q.R[i] === q.h) { q.ok[q.h] = 1; sfx.click(); if (Object.keys(q.ok).length === n) done(); } else sfx.bad(); } q.h = null; } }); },
  /** Trouver l'intrus, plusieurs fois. */
  intrus: (o) => (el, done) => { done = once(done); const q = { k: 0, at: int(32), w: 0 }; q.pos = (i) => [32 + (i % 8) * 51, 44 + (i / 8 | 0) * 61];
    return play(el, o, q, (c, t, dt) => { q.w = Math.max(0, q.w - dt); for (let i = 0; i < 32; i++) { const [x, y] = q.pos(i), is = i === q.at; ic(c, is ? o.b : o.a, x + (hash(i, q.k) - .5) * 14, y + (hash(i, q.k, 3) - .5) * 14, is ? (o.zb || 30) : 36 + hash(i, 4) * 8, (hash(i, q.k, 7) - .5) * (o.rot ?? .5)); } if (q.w) { const [x, y] = q.pos(q.last); c.strokeStyle = '#7cf29a'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, 28, 0, TAU); c.stroke(); } score(c, q.k, o.n || 3); },
      { down(m) { if (q.k >= (o.n || 3)) return; const [x, y] = q.pos(q.at); if (hyp(m.x - x, m.y - y) < 30) { sfx.note(q.k * 3); q.last = q.at; q.w = .3; if (++q.k === (o.n || 3)) done(); else { let n; do n = int(32); while (n === q.at); q.at = n; } } else sfx.bad(); } }); },
  /** Frapper en rythme quand l'anneau se referme. */
  rythme: (o) => (el, done) => { done = once(done); const q = { n: 0, u: 0, hit: 0, v: .85 };
    return play(el, o, q, (c, t, dt) => { q.u += dt * q.v; if (q.u > 1.18) { q.u = 0; q.v = .8 + q.n * .04; } q.hit = Math.max(0, q.hit - dt * 4); const r = 150 - q.u * 100; ell(c, 210, 135, 58, 58, '#0006'); ic(c, o.s, 210, 135, 74 + q.hit * 26, sin(t * 3) * .05); c.lineWidth = 6; c.strokeStyle = '#ffffff55'; c.beginPath(); c.arc(210, 135, 54, 0, TAU); c.stroke(); c.strokeStyle = abs(r - 54) < 17 ? '#7cf29a' : o.col || JAUNE; c.beginPath(); c.arc(210, 135, Math.max(1, r), 0, TAU); c.stroke(); score(c, q.n, o.n); },
      { down() { if (q.n >= o.n) return; if (abs(150 - q.u * 100 - 54) < 19) { q.hit = 1; q.u = 0; sfx.note(q.n % 2 ? 2 : 6); if (++q.n === o.n) done(); } else { sfx.bad(); q.n = Math.max(0, q.n - 1); } } }); },
  /** Tourner les tuyaux pour faire passer l'eau. */
  tuyaux: (o) => (el, done) => { done = once(done); const C = 6, R = 4, T = Array.from({ length: C * R }, () => ({ k: int(2), r: int(4), a: 0 })), q = { T }; let y = int(R), from = 3; const y0 = y; // 0 haut, 1 droite, 2 bas, 3 gauche
    const set = (i, a, b) => { T[i].k = (a + 2) % 4 === b ? 0 : 1; }; q.sol = [];
    for (let x = 0; x < C; x++) { const ty = x === C - 1 ? y : int(R); while (y !== ty) { const d = ty > y ? 2 : 0; set(y * C + x, from, d); q.sol.push([y * C + x, from, d]); y += d === 2 ? 1 : -1; from = (d + 2) % 4; } set(y * C + x, from, 1); q.sol.push([y * C + x, from, 1]); from = 3; } const y1 = y;
    const open = (g) => (g.k ? [g.r, (g.r + 1) % 4] : [g.r % 2, g.r % 2 + 2]), flow = () => { const S = new Set(); let x = 0, b = y0, f = 3; for (let n = 0; n < 60; n++) { if (x === C && b === y1) return [S, true]; if (x < 0 || b < 0 || x >= C || b >= R) break; const g = T[b * C + x], p = open(g); if (!p.includes(f) || S.has(b * C + x)) break; S.add(b * C + x); const d = p[0] === f ? p[1] : p[0]; x += [0, 1, 0, -1][d]; b += [-1, 0, 1, 0][d]; f = (d + 2) % 4; } return [S, false]; };
    if (flow()[1]) T[q.sol[0][0]].r++; q.open = open;
    return play(el, o, q, (c, t) => { const [S, ok] = flow(), Y = (b) => 30 + b * 56 + 24; for (let i = 0; i < T.length; i++) { const x = 48 + (i % C) * 56 + 26, b = Y(i / C | 0), g = T[i], col = S.has(i) ? o.col : '#8d97a3'; rect(c, x - 26, b - 26, 52, 52, '#0005', 6); for (const d of open(g)) ln(c, [[x, b], [x + [0, 26, 0, -26][d], b + [-26, 0, 26, 0][d]]], '#22303a', 18); for (const d of open(g)) ln(c, [[x, b], [x + [0, 26, 0, -26][d], b + [-26, 0, 26, 0][d]]], col, 12); } ic(c, o.s, 24, Y(y0), 34); ic(c, o.end, 398, Y(y1), ok ? 44 + sin(t * 6) * 4 : 32); q.ok = ok; },
      { down(m) { if (q.d) return; const x = Math.floor((m.x - 48) / 56), b = Math.floor((m.y - 28) / 56); if (x < 0 || x >= C || b < 0 || b >= R) return; T[b * C + x].r = (T[b * C + x].r + 1) % 4; sfx.click(); if (flow()[1]) { q.d = 1; done(); } } }); },
  /** Remettre une image en ordre. */
  puzzle: (o) => (el, done) => { done = once(done); const P = document.createElement('canvas'); P.width = W; P.height = H; const k = P.getContext('2d'); k.textAlign = 'center'; k.lineJoin = 'round'; o.pic(k); const q = { o: shuffle([0, 1, 2, 3, 4, 5]), s: -1 }; if (q.o.every((v, i) => v === i)) q.o.reverse(); q.pos = (i) => [70 + (i % 3) * 140, 67 + (i / 3 | 0) * 135];
    return play(el, o, q, (c, t) => { const ok = q.o.every((v, i) => v === i); q.o.forEach((v, i) => { const x = (i % 3) * 140, y = (i / 3 | 0) * 135, g = ok ? 0 : q.s === i ? 8 + sin(t * 8) * 2 : 2; c.drawImage(P, (v % 3) * 140, (v / 3 | 0) * 135, 140, 135, x + g, y + g, 140 - g * 2, 135 - g * 2); if (q.s === i) { c.strokeStyle = '#fff'; c.lineWidth = 4; c.strokeRect(x + 5, y + 5, 130, 125); } }); },
      { down(m) { if (q.o.every((v, i) => v === i)) return; const i = clamp(Math.floor(m.y / 135), 0, 1) * 3 + clamp(Math.floor(m.x / 140), 0, 2); sfx.click(); if (q.s < 0) q.s = i; else { [q.o[q.s], q.o[i]] = [q.o[i], q.o[q.s]]; q.s = -1; if (q.o.every((v, j) => v === j)) done(); } } }); },
  /** Compter des objets. */
  compte: (o) => (el, done) => { done = once(done); const q = { k: 0 }; const gen = () => { const n = 5 + int(6); q.n = n; q.S = shuffle([...Array(n).fill(o.s), ...Array(9).fill(0).map((_, i) => o.others[i % o.others.length])]).map((s, i) => ({ s, x: 34 + (i % 7) * 58 + rnd(-9, 9), y: 40 + (i / 7 | 0) * 54 + rnd(-8, 8) })); q.A = shuffle([n, n + 1, n - 1]); }; gen();
    return play(el, o, q, (c, t) => { q.S.forEach((i, j) => ic(c, i.s, i.x, i.y + sin(t * 2 + j) * 2, 34, sin(t + j) * .12)); q.A.forEach((a, i) => { rect(c, 60 + i * 110, 208, 80, 50, '#fff6df', 10); text(c, a, 100 + i * 110, 242, '#3a2416', 26); }); score(c, q.k, 2); },
      { down(m) { if (q.k > 1 || m.y < 200) return; const i = Math.floor((m.x - 45) / 110); if (q.A[i] === q.n) { sfx.click(); if (++q.k === 2) done(); else gen(); } else if (q.A[i] !== undefined) { sfx.bad(); gen(); } } }); },
  /** Répondre à des questions. */
  quiz: (o) => (el, done) => { done = once(done); const q = { k: 0, Q: shuffle(o.q).slice(0, 3).map(([t, a]) => ({ t, good: a[0], a: shuffle(a) })), bad: 0 };
    return play(el, o, q, (c, t, dt) => { q.bad = Math.max(0, q.bad - dt); const k = q.Q[Math.min(2, q.k)], words = k.t.split(' '), L = ['']; for (const w of words) if ((L[L.length - 1] + w).length > 38) L.push(w); else L[L.length - 1] += (L[L.length - 1] ? ' ' : '') + w; L.forEach((l, i) => text(c, l, 200, 40 + i * 22, '#fff', 17)); k.a.forEach((a, i) => { rect(c, 40, 100 + i * 52, 340, 42, q.bad && i === q.bi ? ROUGE : '#fff6df', 10); text(c, a, 210, 127 + i * 52, '#2a3a2f', 15, 'sans-serif'); }); score(c, q.k, 3); },
      { down(m) { if (q.k > 2) return; const i = Math.floor((m.y - 98) / 52), a = q.Q[q.k].a[i]; if (m.y < 98 || !a) return; if (a === q.Q[q.k].good) { sfx.note(q.k * 4); if (++q.k === 3) done(); } else { sfx.bad(); q.bad = .4; q.bi = i; } } }); },
  /** Empiler sans faire tomber. */
  pile: (o) => (el, done) => { done = once(done); const q = { L: [], x: 0, fall: 0, n: o.l.length };
    return play(el, o, q, (c, t, dt) => { const k = q.L.length; q.x = 210 + sin(t * (1.6 + k * .18)) * 150; const bx = q.L.length ? q.L[0].x : 210; rect(c, 120, 246, 180, 14, '#fff6df', 7); q.L.forEach((i) => layer(c, i.s, i.x, i.y)); if (k < q.n) { layer(c, o.l[k], q.x, 30); ln(c, [[q.x, 0], [q.x, 14]], '#fff8', 2); ln(c, [[(q.L[k - 1]?.x ?? bx), 50], [(q.L[k - 1]?.x ?? bx), 238 - k * 24]], '#ffffff22', 60); } score(c, k, q.n); },
      { down() { const k = q.L.length; if (k >= q.n) return; const p = q.L[k - 1]?.x ?? 210; if (abs(q.x - p) < 34) { q.L.push({ s: o.l[k], x: q.x * .35 + p * .65, y: 234 - k * 25 }); sfx.note(k); if (q.L.length === q.n) done(); } else { sfx.bad(); q.L.pop(); } } });
    function layer(c, [col, s], x, y) { rect(c, x - 48, y - 12, 96, 24, col, 12); ell(c, x - 20, y - 7, 20, 3, '#ffffff44'); if (s) ic(c, s, x, y, 24); } },
  /** Verser jusqu'au trait. */
  verse: (o) => (el, done) => { done = once(done); const q = { k: 0, v: 0, g: rnd(.5, .85), on: false };
    return play(el, o, q, (c, t, dt, m) => { if (q.on && m.down) { q.v += dt * .42; if (q.v > 1.05) { q.v = 0; q.on = false; sfx.bad(); } for (let i = 0; i < 8; i++) { const u = (t * 2 + i / 8) % 1; ic(c, o.s, 210 + (hash(i) - .5) * 30, 40 + u * (170 - q.v * 130), 18, t * 4 + i); } } ic(c, o.tool, 246, 34, 52, m.down && q.on ? -.9 : 0); rect(c, 150, 66, 120, 170, '#ffffff22', 14, '#ffffffaa'); rect(c, 155, 232 - q.v * 158, 110, q.v * 158, o.col, 8); ln(c, [[140, 232 - q.g * 158], [280, 232 - q.g * 158]], '#7cf29a', 5); text(c, o.unit, 326, 236 - q.g * 158, '#fff', 14, 'sans-serif'); score(c, q.k, 2); },
      { down() { if (q.k < 2) { q.v = 0; q.on = true; } }, up() { if (!q.on) return; q.on = false; if (abs(q.v - q.g) < .07) { sfx.click(); if (++q.k === 2) done(); else { q.g = rnd(.35, .85); q.v = 0; } } else { sfx.bad(); q.v = 0; } } }); },
  /** Retenir et répéter une suite. */
  suite: (o) => (el, done) => { done = once(done); const q = { S: [int(4), int(4)], k: 0, show: 0, f: -1, fa: 0 }, N = o.n || 5; q.pos = (i) => [75 + i * 90, 158];
    return play(el, o, q, (c, t, dt) => { q.fa = Math.max(0, q.fa - dt); if (q.show >= 0) { const b = Math.floor(q.show / .5); q.show += dt; const a = Math.floor(q.show / .5); if (a !== b && a <= q.S.length) { q.f = q.S[a - 1]; q.fa = .34; sfx.note(q.f * 3); } if (q.show > (q.S.length + 1) * .5 + .1) q.show = -1; } o.s.forEach((s, i) => { const [x, y] = q.pos(i), on = q.f === i && q.fa > 0; if (on) glow(c, x, y, 80, ['#7cf29a', '#ffe36b', '#ff8a6b', '#b98bff'][i], 1); rect(c, x - 38, y - 44 - (on ? 8 : 0), 76, 88, on ? '#fff' : '#0007', 14); ic(c, s, x, y - (on ? 8 : 0), on ? 56 : 46); }); text(c, q.show >= 0 ? 'Regarde bien…' : 'À toi !', 200, 70, '#fff', 20); score(c, q.S.length - 1, N - 1); },
      { down(m) { if (q.show >= 0 || q.d) return; const i = o.s.findIndex((_, j) => abs(q.pos(j)[0] - m.x) < 42 && abs(158 - m.y) < 56); if (i < 0) return; q.f = i; q.fa = .3; if (i === q.S[q.k]) { sfx.note(i * 3); if (++q.k === q.S.length) { if (q.S.length === N) { q.d = 1; done(); } else { q.S.push(int(4)); q.k = 0; q.show = 0; } } } else { sfx.bad(); q.S = [int(4), int(4)]; q.k = 0; q.show = 0; } } }); },
  /** Guider un personnage dans un labyrinthe. */
  laby: (o) => (el, done) => { done = once(done); const C = 8, R = 5, w = new Set(), seen = new Set([0]), st = [0]; while (st.length) { const i = st[st.length - 1], x = i % C, y = i / C | 0, n = shuffle([[1, 0], [-1, 0], [0, 1], [0, -1]]).map(([a, b]) => [x + a, y + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < C && b < R && !seen.has(b * C + a))[0]; if (!n) { st.pop(); continue; } const j = n[1] * C + n[0]; w.add(Math.min(i, j) + ':' + Math.max(i, j)); seen.add(j); st.push(j); }
    const q = { at: 0, x: 0, w, C, R }, X = (i) => 34 + (i % C) * 50, Y = (i) => 35 + (i / C | 0) * 50, go = (m) => { for (let n = 0; n < 12; n++) { const x = clamp(Math.round((m.x - 34) / 50), 0, C - 1), y = clamp(Math.round((m.y - 35) / 50), 0, R - 1), cx = q.at % C, cy = q.at / C | 0, t = [[Math.sign(x - cx), 0], [0, Math.sign(y - cy)]].filter(([a, b]) => a || b).map(([a, b]) => (cy + b) * C + cx + a).find((j) => w.has(Math.min(q.at, j) + ':' + Math.max(q.at, j))); if (t === undefined) return; q.at = t; if (t === C * R - 1) { if (!q.d) { q.d = 1; sfx.click(); done(); } return; } } };
    q.X = X; q.Y = Y; return play(el, o, q, (c, t) => { rect(c, 6, 6, 408, 254, o.wall, 12); for (let i = 0; i < C * R; i++) rect(c, X(i) - 19, Y(i) - 19, 38, 38, o.path, 9); for (const k of w) { const [a, b] = k.split(':').map(Number); rect(c, Math.min(X(a), X(b)) - 19, Math.min(Y(a), Y(b)) - 19, abs(X(a) - X(b)) + 38, abs(Y(a) - Y(b)) + 38, o.path, 9); } ic(c, o.end, X(C * R - 1), Y(C * R - 1), 36 + sin(t * 4) * 3); ic(c, o.s, X(q.at), Y(q.at), 34); }, { down: go, move(m) { if (m.down) go(m); } }); },
  /** Tourner, tourner, tourner. */
  tourne: (o) => (el, done) => { done = once(done); const q = { v: 0, a: 0, last: null };
    return play(el, o, q, (c, t) => { const u = Math.min(1, q.v / (o.n * TAU)); o.under(c, t, u, q.a); c.setLineDash([6, 10]); c.lineWidth = 3; c.strokeStyle = '#ffffff66'; c.beginPath(); c.arc(210, 128, 84, 0, TAU); c.stroke(); c.setLineDash([]); ic(c, o.s, 210 + cos(q.a) * 84, 128 + sin(q.a) * 84, 36); rect(c, 100, 246, 220, 12, '#0007', 6); rect(c, 100, 246, 220 * u, 12, '#7cf29a', 6); },
      { down(m) { q.last = q.a = Math.atan2(m.y - 128, m.x - 210); }, move(m) { if (!m.down || q.last === null || q.d) return; const a = Math.atan2(m.y - 128, m.x - 210); let d = a - q.last; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; q.v += abs(d); q.last = q.a = a; if (q.v > o.n * TAU) { q.d = 1; done(); } } }); },
  /** Viser au lance-pierre. */
  lance: (o) => (el, done) => { done = once(done); const q = { n: 0, b: null, tx: 320, ty: 80, d: null }, O = [70, 200];
    return play(el, o, q, (c, t, dt, m) => { o.under?.(c, t); q.tx = 320 + sin(t * .9) * 44; q.ty = 88 + cos(t * 1.3) * 34; if (q.hit > 0) { q.hit -= dt; ic(c, '💥', q.hx, q.hy, 56); } ic(c, o.t, q.tx, q.ty, 52, sin(t * 4) * .1); ln(c, [[58, 262], [66, 214], [52, 186]], '#7a4b2c', 8); ln(c, [[66, 214], [84, 186]], '#7a4b2c', 8); const p = q.d ? [clamp(m.x, 10, 130), clamp(m.y, 150, 262)] : O; if (!q.b) { if (q.d) { ln(c, [[52, 186], p, [84, 186]], '#e9dcae', 4); let [x, y] = O, vx = (O[0] - p[0]) * 8, vy = (O[1] - p[1]) * 8; for (let i = 0; i < 13; i++) { x += vx * .05; y += vy * .05; vy += 300 * .05; ell(c, x, y, 3, 3, '#ffffffaa'); } } ic(c, o.s, p[0], p[1], 28); } else { const b = q.b; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 300 * dt; ic(c, o.s, b.x, b.y, 28, t * 9); if (hyp(b.x - q.tx, b.y - q.ty) < 38) { q.hx = q.tx; q.hy = q.ty; q.hit = .3; q.b = null; sfx.crack(); if (++q.n === o.n) done(); } else if (b.y > 290 || b.x > 440 || b.x < -20) q.b = null; } score(c, q.n, o.n); },
      { down() { if (!q.b && q.n < o.n) q.d = 1; }, up(m) { if (!q.d) return; q.d = null; const vx = (O[0] - clamp(m.x, 10, 130)) * 8, vy = (O[1] - clamp(m.y, 150, 262)) * 8; if (hyp(vx, vy) > 90) { q.b = { x: O[0], y: O[1], vx, vy }; sfx.vent(); } } }); },
  /** Poser chaque chose au bon endroit. */
  place: (o) => (el, done) => { done = once(done); const q = { h: null, L: o.p.map(([s, gx, gy, z], i) => ({ s, gx, gy, z: z || 34, x: 380 - (i % 2) * 340, y: 45 + (i >> 1) * 60 + (i % 2) * 10, ok: false })) }; for (const i of q.L) { i.hx = i.x; i.hy = i.y; }
    return play(el, o, q, (c, t) => { o.under(c, t); for (const i of q.L) if (!i.ok) { c.strokeStyle = '#ffffffaa'; c.lineWidth = 2; c.setLineDash([4, 4]); c.beginPath(); c.arc(i.gx, i.gy, 15, 0, TAU); c.stroke(); c.setLineDash([]); if (o.ghost !== 0) { c.globalAlpha = .3; ic(c, i.s, i.gx, i.gy, i.z); c.globalAlpha = 1; } } for (const i of q.L) ic(c, i.s, i.x, i.y, i.z); },
      { down(m) { q.h = q.L.find((i) => !i.ok && hyp(i.x - m.x, i.y - m.y) < 28) || null; }, move(m) { if (q.h && m.down) { q.h.x = m.x; q.h.y = m.y; } }, up() { const i = q.h; q.h = null; if (!i) return; const g = q.L.find((k) => !k.ok && k.s === i.s && hyp(k.gx - i.x, k.gy - i.y) < 26); if (g) { [g.gx, i.gx] = [i.gx, g.gx]; [g.gy, i.gy] = [i.gy, g.gy]; i.x = i.gx; i.y = i.gy; i.ok = true; sfx.click(); if (q.L.every((k) => k.ok)) done(); } else { i.x = i.hx; i.y = i.hy; } } }); },
  /** Rester sur une cible qui se promène. */
  suivre: (o) => (el, done) => { done = once(done); const q = { v: 0 };
    return play(el, o, q, (c, t, dt, m) => { const x = q.x = 210 + sin(t * .9) * 130 + sin(t * 2.1) * 30, y = q.y = 130 + cos(t * 1.2) * 70, on = hyp(m.x - x, m.y - y) < 40; if (!q.d) { q.v = clamp(q.v + (on ? dt : -dt * .3), 0, o.n); if (q.v >= o.n) { q.d = 1; done(); } } for (let i = 0; i < 16; i++) { const u = t - i * .06; glow(c, 210 + sin(u * .9) * 130 + sin(u * 2.1) * 30, 130 + cos(u * 1.2) * 70, 34 - i * 1.6, o.lum, .28); } ic(c, o.s, x, y, 44); c.strokeStyle = on ? '#7cf29a' : '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(m.x, m.y, 38, 0, TAU); c.stroke(); rect(c, 100, 246, 220, 12, '#0007', 6); rect(c, 100, 246, 220 * q.v / o.n, 12, '#7cf29a', 6); }); },
  /** Écrire un mot lettre par lettre. */
  mot: (o) => (el, done) => { done = once(done); const w = o.w[int(o.w.length)], q = { w, k: 0, K: shuffle([...w]).map((l, i) => ({ l, i, u: false })) }; q.pos = (i) => [W / (w.length + 1) * (i + 1), 206];
    return play(el, o, q, (c, t) => { [...w].forEach((l, i) => { const x = W / (w.length + 1) * (i + 1), on = i < q.k, col = [VERT, JAUNE, ROUGE][i % 3]; if (on) glow(c, x, 90, 44, col, .8 + sin(t * 8 + i) * .2); text(c, l, x, 106, on ? col : '#ffffff30', 46); }); text(c, o.sub || '', 210, 34, '#ffffffcc', 15, 'sans-serif'); for (const k of q.K) if (!k.u) { const [x, y] = q.pos(k.i); rect(c, x - 21, y - 25 + sin(t * 2 + k.i) * 2, 42, 48, '#fff6df', 8); text(c, k.l, x, y + 9 + sin(t * 2 + k.i) * 2, '#3a2416', 27); } },
      { down(m) { const k = q.K.find((e) => !e.u && abs(q.pos(e.i)[0] - m.x) < 23 && abs(206 - m.y) < 30); if (!k) return; if (k.l === w[q.k]) { k.u = true; sfx.note(q.k * 2); if (++q.k === w.length) done(); } else { sfx.bad(); q.k = 0; q.K.forEach((e) => { e.u = false; }); } } }); },
  /** Souffler ou gonfler : appuis rapides. */
  vite: (o) => (el, done) => { done = once(done); const q = { v: 0, p: 0 };
    return play(el, o, q, (c, t, dt) => { if (!q.d) q.v = Math.max(0, q.v - dt * 2.2); q.p = Math.max(0, q.p - dt * 5); o.under(c, t, Math.min(1, q.v / o.n), q.p); rect(c, 100, 246, 220, 12, '#0007', 6); rect(c, 100, 246, 220 * Math.min(1, q.v / o.n), 12, '#7cf29a', 6); }, { down() { if (q.d) return; q.v++; q.p = 1; sfx.note(Math.floor(q.v / 2)); if (q.v >= o.n) { q.d = 1; done(); } } }); },
};

// ── Petits dessins de fond ──
const tete = (c, x, y, r, skin = '#e6c3a2', mou = true) => { ell(c, x, y, r, r * .92, skin); for (const k of [-1, 1]) { ell(c, x + k * r, y + r * .1, r * .17, r * .24, shade(skin, -.12)); ell(c, x + k * r * .36, y + r * .34, r * .07, r * .09, '#20141a'); } if (mou) { ln(c, [[x - r * .3, y + r * .62], [x, y + r * .68], [x + r * .3, y + r * .62]], '#8a3f3a', 3); } };
const crane = (eclat) => (c, t, u) => { tete(c, 210, 140, 112); if (eclat) { glow(c, 170, 80, 40 + u * 70, '#ffffff', u * .9); if (u > .5) ic(c, '✨', 150 + sin(t * 3) * 8, 72, 30 * u); } };
const peace = (c, x, y, r, col, w = 8) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.moveTo(x, y - r); c.lineTo(x, y + r); for (const k of [-1, 1]) { c.moveTo(x, y); c.lineTo(x + k * r * .707, y + r * .707); } c.stroke(); };
const PIC = {
  affiche(c) { back(c, VERT, '#14522f'); c.fillStyle = JAUNE; c.fillRect(0, 90, W, 90); c.fillStyle = ROUGE; c.fillRect(0, 180, W, 90); ic(c, '🎸', 90, 140, 120); ic(c, '🎤', 330, 140, 100); text(c, 'CONCERT', 210, 60, '#fff', 44); text(c, '41 ans de répétition', 210, 240, '#fff', 24); peace(c, 210, 138, 44, '#fff'); },
  lion(c) { back(c, '#e0a03a', '#a8562c'); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; ell(c, 210 + cos(a) * 84, 138 + sin(a) * 84, 34, 34, [VERT, JAUNE, ROUGE][i % 3]); } ell(c, 210, 138, 80, 78, '#e9b45a'); for (const k of [-1, 1]) { ell(c, 210 + k * 30, 120, 10, 12, '#2a1a10'); ell(c, 210 + k * 16, 168, 22, 17, '#f6d79a'); } poly(c, [[194, 146], [226, 146], [210, 162]], '#4b2a1a'); text(c, '★', 210, 92, '#fff3b0', 40); },
  plan(c) { back(c, '#4aa8c8', '#2f7f9f'); peace(c, 210, 135, 104, '#e9d49a', 34); peace(c, 210, 135, 104, '#5ba04a', 22); ell(c, 210, 135, 30, 30, '#2f7f4f'); [['🌮', 282, 208], ['🏥', 210, 238], ['🎓', 290, 78], ['🎸', 210, 30], ['🏖', 112, 92], ['🦁', 108, 160], ['📻', 148, 46], ['💈', 314, 140]].forEach(([s, x, y]) => ic(c, s, x, y, 36)); },
  carte(c) { back(c, '#e9d9ae', '#c9a86a'); ln(c, [[40, 220], [110, 160], [170, 200], [240, 110], [330, 90]], '#8a3f2a', 5); ic(c, '🌴', 80, 80, 80); ic(c, '🏴', 200, 60, 50); ic(c, '❌', 345, 90, 60); ic(c, '🦀', 310, 210, 60); ic(c, '🧭', 200, 225, 56); },
};
const Z = (n, a, b, y0, y1) => Array.from({ length: n }, (_, i) => [a + (b - a) * i / (n - 1), i % 2 ? y1 : y0]);

// ── Une scène par mission ──
const C = {
  // Forêt
  lucioles: E.chasse({ h: 'Attrape les 9 lucioles', bg: 'foret', s: '✨', n: 9, lum: '#b8ff6b' }),
  champis: E.trier({ h: 'Range les champignons, les baies et les feuilles', bg: 'foret', items: [['🍄', 0], ['🍓', 1], ['weed', 2], ['🍄', 0], ['🍇', 1], ['🍃', 2], ['🍒', 1]], bins: ['Champignons', 'Baies', 'Feuilles'] }),
  chouette: E.intrus({ h: 'La chouette se cache parmi les arbres, 3 fois', bg: 'foret', a: '🌲', b: '🦉', zb: 24 }),
  herisson: E.laby({ h: 'Guide le hérisson jusqu’à sa maison', bg: 'foret', s: '🦔', end: '🏡', wall: '#1d4a2f', path: '#8a6b42' }),
  philtre: E.recette({ h: 'Ajoute les ingrédients dans l’ordre de la recette', bg: 'foret', pot: '🍯', items: ['🌸', '🍄', '💧', '🌙', '🍃', '⭐'] }),
  esprit: E.suivre({ h: 'Reste auprès de l’esprit pour l’apaiser', bg: 'foret', s: '👻', n: 4.5, lum: '#b9a2ff' }),
  // Reggae
  tambour: E.rythme({ h: 'Frappe quand l’anneau touche le tambour', bg: 'scene', s: '🥁', n: 8 }),
  sono: E.relier({ h: 'Branche chaque instrument sur sa prise', bg: 'scene', p: [['🎸', '#e5483f'], ['🎤', '#f2d83b'], ['🎹', '#3f7bea'], ['🎺', '#7cf29a']].map(([a, b]) => [a, b]) }),
  danse: E.suite({ h: 'Répète les pas de Jojo', bg: 'scene', s: ['👈', '👆', '👇', '👉'] }),
  affiche: E.puzzle({ h: 'Échange les morceaux pour recoller l’affiche', bg: 'scene', pic: PIC.affiche }),
  guitare: E.arret({ h: 'Arrête chaque corde sur la bonne note', bg: 'scene', s: '🎸', n: 5 }),
  // Université
  quiz: E.quiz({ h: 'Trois bonnes réponses et tu as ton diplôme', bg: 'classe', q: [['De quelle famille de plantes vient le cannabis ?', ['Les cannabacées', 'Les cactus', 'Les pizzas']], ['Quelle plante est sa proche cousine ?', ['Le houblon', 'La banane', 'Le sapin']], ['Que fabrique-t-on avec les fibres de chanvre ?', ['Des cordes', 'Des téléphones', 'De la neige']], ['Que font les feuilles avec la lumière ?', ['La photosynthèse', 'Des selfies', 'La sieste']], ['Dans quel pays est né le reggae ?', ['La Jamaïque', 'La Belgique', 'La Lune']], ['Combien de branches au centre du logo de la paix ?', ['Quatre', 'Douze', 'Zéro']]] }),
  diplome: E.trace({ h: 'Signe en suivant le tracé', bg: 'classe', s: '🖋', col: '#3a4fa8', w: 6, under: (c) => { rect(c, 24, 16, 372, 232, '#fff6df', 6); text(c, 'DIPLÔME', 210, 50, '#8a5c36', 24); ic(c, '🎓', 360, 50, 34); }, pts: [[60, 170], [90, 100], [110, 180], [140, 120], [165, 180], [195, 130], [220, 185], [260, 130], [290, 190], [355, 150]] }),
  microscope: E.intrus({ h: 'Trouve la graine mutante qui te regarde, 3 fois', bg: 'classe', a: '🌰', b: '👁', zb: 24 }),
  botanique: E.relier({ h: 'Relie chaque plante à son nom', bg: 'classe', p: [['weed', 'Cannabis'], ['🌵', 'Cactus'], ['🌻', 'Tournesol'], ['🍀', 'Trèfle'], ['🌴', 'Palmier']] }),
  ardoise: E.frotte({ h: 'Efface tout le tableau', bg: 'classe', s: '🧽', dirt: '#e9efe9', under: (c, t) => { back(c, '#1f4a38', '#143226'); text(c, 'COURS ANNULÉ', 210, 110, '#fff', 34); text(c, 'sieste obligatoire', 210, 150, '#ffe9b8', 22); ic(c, '💤', 210, 205 + sin(t * 2) * 5, 44); } }),
  // Magasin
  bocaux: E.compte({ h: 'Combien de bocaux de miel ?', bg: 'bois', s: '🍯', others: ['☕', '🏺', '🍵'] }),
  balance: E.verse({ h: 'Maintiens pour verser, lâche au trait vert', bg: 'bois', s: 'weed', tool: '🛍', col: '#3fa04a', unit: 'Commande' }),
  etiquettes: E.relier({ h: 'Colle la bonne étiquette sur chaque parfum', bg: 'bois', p: [['🍋', 'Citronnelle'], ['🍇', 'Raisin Zen'], ['🍍', 'Tropicale'], ['🍓', 'Fraise Cool']] }),
  enseigne: E.mot({ h: 'Rallume les lettres de l’enseigne dans l’ordre', bg: 'nuit', w: ['PEACE', 'BOURGEON', 'ZEN'], sub: 'Recopie le mot éteint' }),
  // Coiffeur
  crane: E.frotte({ h: 'Lustre ce crâne jusqu’à ce qu’il brille', bg: 'salon', s: '🧽', dirt: '#8a7a5c', rond: 1, under: crane(true) }),
  cire: E.jauge({ h: 'Maintiens pour chauffer, reste dans le vert', bg: 'salon', s: '🍯', lum: '#ffd65c' }),
  mouche: E.chasse({ h: 'Chasse les 7 mouches qui glissent sur les crânes', bg: 'salon', s: '🦟', n: 7, v: 115, under: (c) => { tete(c, 120, 175, 80); tete(c, 300, 175, 80, '#8a5a3c'); } }),
  perruques: E.paires({ h: 'Retrouve les paires de perruques et d’accessoires', bg: 'salon', items: ['💇', '👒', '🎩', '👓', '🎀', '🧢'] }),
  moustache: E.place({ h: 'Maquille le mannequin chauve', bg: 'salon', under: (c) => tete(c, 210, 140, 100, '#f2d6bd', false), p: [['👓', 210, 168, 92], ['🎩', 210, 44, 78], ['👄', 210, 208, 38], ['🌸', 128, 78, 38]] }),
  // Tacos
  commande: E.recette({ h: 'Prépare le taco de Momo, dans l’ordre', bg: 'cuisine', pot: '🌮', items: ['🥩', '🧀', '🍅', '🥑', '🌶', '🥬'] }),
  pile: E.pile({ h: 'Appuie pour poser chaque étage du taco géant', bg: 'cuisine', l: [['#e0b04a', ''], ['#8a4b2c', '🥩'], ['#5fae4a', '🥬'], ['#f2c43b', '🧀'], ['#d8342f', '🍅'], ['#e0b04a', '🌮']] }),
  piments: E.trous({ h: 'Tape les piments, épargne les avocats', bg: 'cuisine', s: '🌶', no: '🥑', n: 8 }),
  sauce: E.trace({ h: 'Verse la sauce en suivant le zigzag', bg: 'cuisine', s: '🍶', col: '#c8291f', under: (c) => ell(c, 210, 145, 185, 98, '#e9bf62'), pts: Z(8, 55, 365, 95, 195) }),
  mouettes: E.lance({ h: 'Tire en arrière et lâche : vise la mouette avec un piment', bg: 'plage', s: '🌶', t: '🐦', n: 3 }),
  // Hôpital
  platre: E.tourne({ h: 'Tourne autour de la jambe pour enrouler le plâtre', bg: 'soin', s: '🩹', n: 5, under: (c, t, u) => { rect(c, 184, 40, 52, 176, '#c99a73', 24); ell(c, 222, 216, 44, 20, '#c99a73'); for (let i = 0; i < Math.floor(u * 12); i++) { c.save(); c.translate(210, 60 + i * 13); c.rotate((i % 2 ? 1 : -1) * .14); rect(c, -32, -8, 64, 17, i % 2 ? '#fbf8ee' : '#e6e1d0', 5); c.restore(); } if (u > .95) text(c, 'PACO', 210, 140, ROUGE, 18); } }),
  coeur: E.rythme({ h: 'Appuie à chaque battement du cœur', bg: 'soin', s: '❤', n: 9, col: '#ff8a9a' }),
  pansements: E.place({ h: 'Pose les pansements au bon endroit', bg: 'soin', under: (c) => { tete(c, 210, 90, 58, '#efe9d8'); rect(c, 160, 142, 100, 110, '#efe9d8', 26); for (let i = 0; i < 7; i++) ln(c, [[158, 152 + i * 15], [262, 158 + i * 15]], '#cfc7b0', 2); }, p: [['🩹', 180, 66], ['🩹', 244, 100], ['🩹', 186, 180], ['🩹', 238, 214]] }),
  microbes: E.trous({ h: 'Tape les microbes, pas les pilules', bg: 'soin', s: '👾', no: '💊', n: 8 }),
  ordonnance: E.paires({ h: 'Retrouve les médicaments par paires', bg: 'soin', items: ['💊', '💉', '🌡', '🩹', '🍵', '🍯'] }),
  // Plantation
  arrosage: E.tuyaux({ h: 'Tourne les tuyaux pour amener l’eau aux plantes', bg: 'champ', s: '💧', end: 'weed', col: '#4ab8f0' }),
  limaces: E.trier({ h: 'Limaces et escargots au pré, coccinelles sur les plantes', bg: 'champ', items: [['🐌', 0], ['🐞', 1], ['🐛', 0], ['🐞', 1], ['🐌', 0], ['🐞', 1]], bins: ['Au pré', 'Sur les plantes'] }),
  lampes: E.jauge({ h: 'Maintiens pour monter la lumière, reste dans le vert', bg: 'nuit', s: '💡', lum: '#ff9ae0' }),
  recolte: E.tombe({ h: 'Attrape 10 feuilles, évite les araignées', bg: 'champ', good: ['weed', '🍃'], bad: '🕷', n: 10 }),
  // Temple
  braise: E.vite({ h: 'Appuie vite pour souffler sur les braises', bg: 'temple', n: 18, under: (c, t, u, p) => { ic(c, '💨', 90 + p * 40, 150, 40 + p * 20); for (let i = 0; i < 5; i++) ln(c, [[150 + i * 10, 222], [250 - i * 10, 206]], '#5b3a22', 12); for (let i = 0; i < 5; i++) if (u > i * .12) flame(c, 170 + i * 20, 210, .6 + u * 4, t, i); } }),
  mosaique: E.puzzle({ h: 'Échange les morceaux pour refaire le Lion', bg: 'temple', pic: PIC.lion }),
  encens: E.suivre({ h: 'Suis la volute d’encens sans la perdre', bg: 'temple', s: '🕊', n: 4.5, lum: '#ffd98a' }),
  offrandes: E.trier({ h: 'Fruits, fleurs et musique : chaque offrande à sa place', bg: 'temple', items: [['🍍', 0], ['🌺', 1], ['🥁', 2], ['🍌', 0], ['🌼', 1], ['🎺', 2], ['🥥', 0]], bins: ['Fruits', 'Fleurs', 'Musique'] }),
  // Plage
  coco: E.lance({ h: 'Tire en arrière et lâche pour toucher la noix de coco', bg: 'plage', s: '🏐', t: '🥥', n: 3, under: (c) => ic(c, '🌴', 340, 150, 190) }),
  crabes: E.trous({ h: 'Attrape les crabes, laisse les coquillages', bg: 'plage', s: '🦀', no: '🐚', n: 8 }),
  hamac: E.arret({ h: 'Pousse le hamac juste au bon moment', bg: 'plage', s: '😴', n: 4, swing: .5 }),
  bouteille: E.laby({ h: 'Guide la bouteille entre les rochers', bg: 'plage', s: '🍾', end: '🏝', wall: '#5d6a6f', path: '#4ab0d0' }),
  // Radio
  disques: E.paires({ h: 'Remets les vinyles par paires', bg: 'studio', items: ['🎷', '🎺', '🎸', '🥁', '🎻', '🎹'] }),
  frequence: E.jauge({ h: 'Maintiens pour monter en fréquence, reste dans le vert', bg: 'studio', s: '📡', lum: '#3bd8dc' }),
  jingle: E.suite({ h: 'Rejoue le jingle de la radio', bg: 'studio', s: ['🎵', '🥁', '🎺', '🔔'] }),
  cassette: E.tourne({ h: 'Tourne le crayon pour rembobiner la cassette', bg: 'studio', s: '✏', n: 6, under: (c, t, u, a) => { rect(c, 110, 62, 200, 130, '#e9dcae', 12); rect(c, 126, 76, 168, 40, '#fff', 4); text(c, 'RASTA MIX 1984', 210, 102, ROUGE, 15); for (const [x, r] of [[160, 12 + u * 14], [260, 26 - u * 14]]) { ell(c, x, 152, r, r, '#4b2f22'); ell(c, x, 152, 9, 9, '#fff'); for (let i = 0; i < 3; i++) ln(c, [[x, 152], [x + cos(a + i * 2.1) * 8, 152 + sin(a + i * 2.1) * 8]], '#222', 2); } } }),

  // ── Étapes propres aux missions longues ──
  indice: E.intrus({ h: 'Trouve le citron parmi les noix de coco, 3 fois', bg: 'cuisine', a: '🥥', b: '🍋', zb: 26 }),
  indice2: E.intrus({ h: 'Trouve l’empreinte de poule parmi les bocaux, 3 fois', bg: 'bois', a: '🍯', b: '🐾', zb: 26 }),
  indice3: E.intrus({ h: 'Trouve l’étiquette cachée dans la perruque, 3 fois', bg: 'salon', a: '💇', b: '🏷', zb: 26 }),
  cheveu: E.suivre({ h: 'Ne perds pas LE cheveu de vue', bg: 'salon', s: '〰', n: 3.5, lum: '#ffe36b' }),
  livresT: E.trier({ h: 'Range les livres de Tarik', bg: 'classe', items: [['📕', 0], ['📗', 1], ['📘', 2], ['📕', 0], ['📘', 2], ['📗', 1]], bins: ['Rouges', 'Verts', 'Bleus'] }),
  semis: E.compte({ h: 'Combien de jeunes pousses ?', bg: 'champ', s: '🌱', others: ['🌾', '🍂', '🌼'] }),
  quiz2: E.quiz({ h: 'La soutenance de Tarik : aide-le à répondre', bg: 'classe', q: [['Quel est le sujet de votre thèse ?', ['Pourquoi ?', 'Parce que', 'Euh…']], ['Combien d’années de travail ?', ['Onze', 'Deux', 'Mille']], ['Qui remerciez-vous ?', ['Noémie', 'La poule', 'Personne']], ['Comment s’appelle la plante du milieu ?', ['Jacqueline', 'Germaine', 'Micheline']]] }),
  plumes: E.tombe({ h: 'Attrape 10 plumes de Germaine, évite les œufs', bg: 'champ', good: ['🪶'], bad: '🥚', n: 10 }),
  tresor: E.frotte({ h: 'Écarte les feuilles pour trouver le Bourgeon Doré', bg: 'foret', s: '🖐', dirt: '#3f7a3a', under: (c, t) => { back(c, '#3b2a1a', '#24180e'); glow(c, 210, 140, 130, '#ffd65c', .7 + sin(t * 3) * .2); ic(c, 'or', 210, 135, 130); } }),
  lettre: E.trace({ h: 'Dessine le cœur de la lettre, sans trembler', bg: 'bois', s: '🖋', col: '#e5486b', w: 8, under: (c) => rect(c, 70, 10, 280, 250, '#fff6df', 6), pts: Array.from({ length: 22 }, (_, i) => { const a = i / 21 * TAU; return [210 + 6.4 * 16 * sin(a) ** 3, 130 - 6.4 * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a))]; }) }),
  serenade: E.rythme({ h: 'Joue la sérénade, note par note', bg: 'scene', s: '🎵', n: 7, col: '#ff8fbf' }),
  coeurs: E.tombe({ h: 'Attrape 10 cœurs, évite les cœurs brisés', bg: 'nuit', good: ['💚', '💛', '❤'], bad: '💔', n: 10, tool: '💌' }),
  batterie: E.suite({ h: 'Remplace le batteur : répète le motif', bg: 'scene', s: ['🥁', '🛢', '🔔', '👏'] }),
  poule: E.chasse({ h: 'Attrape la poule… 5 fois, elle s’échappe !', bg: 'champ', s: '🐔', n: 5, v: 150, z: 42 }),
  poule2: E.suivre({ h: 'Approche Germaine tout doucement', bg: 'temple', s: '🐔', n: 4, lum: '#ffd65c' }),
  oeufs: E.compte({ h: 'Combien d’œufs au basilic ?', bg: 'plage', s: '🥚', others: ['🐚', '🥥', '⚪'] }),
  rugir: E.vite({ h: 'Appuie vite pour aider le Lion à rugir', bg: 'temple', n: 20, under: (c, t, u, p) => { for (let i = 0; i < 3; i++) { c.globalAlpha = u * .5; c.strokeStyle = JAUNE; c.lineWidth = 5; c.beginPath(); c.arc(210, 130, 70 + ((t * 60 + i * 40) % 120) * u, 0, TAU); c.stroke(); } c.globalAlpha = 1; ic(c, '🦁', 210, 130, 90 + u * 60 + p * 12, sin(t * 30) * u * .06); } }),
  carteT: E.puzzle({ h: 'Reconstitue la carte au trésor', bg: 'plage', pic: PIC.carte }),
  guitareP: E.frotte({ h: 'Enlève le sable de la vieille guitare', bg: 'plage', s: '🖌', dirt: '#e0c27a', under: (c) => { back(c, '#8a6b3f', '#5b4426'); ic(c, '🎸', 210, 135, 190); } }),
  ailes: E.place({ h: 'Recouds les ailes de Clopinette', bg: 'foret', under: (c, t) => { glow(c, 210, 140, 110, '#ff9ae0', .5); ic(c, '🧚', 210, 145, 110 + sin(t * 2) * 3); }, p: [['🦋', 140, 110, 56], ['🦋', 280, 110, 56], ['⭐', 210, 60, 34], ['🌸', 210, 226, 34]] }),
  runesF: E.suite({ h: 'Répète le chant des pierres', bg: 'foret', s: ['🌙', '☀', '⭐', '🔥'] }),
  remede: E.recette({ h: 'Prépare le remède de l’arbre dans l’ordre', bg: 'classe', pot: '🧪', items: ['🍯', '🌿', '🍋', '🧄', '💧', '🌼'] }),
  sirop: E.verse({ h: 'Verse deux cuillères de sirop, jusqu’au trait', bg: 'foret', s: '🍯', tool: '🥄', col: '#e0a03a', unit: 'Dose' }),
  invites: E.paires({ h: 'Remets les invités en couples', bg: 'bois', items: ['💃', '🕺', '👵', '👴', '🐔', '🐶'] }),
  gateau: E.pile({ h: 'Monte le gâteau de mariage', bg: 'nuit', l: [['#f2d6bd', ''], ['#ff9ac4', '🍓'], ['#fff6df', '🌮'], ['#ff9ac4', '🍒'], ['#fff6df', '🌸'], ['#f2c43b', '💍']] }),
  colle: E.verse({ h: 'Dose la colle à perruque jusqu’au trait', bg: 'salon', s: '💧', tool: '🧴', col: '#bfe6f0', unit: 'Colle' }),
  vent: E.vite({ h: 'Souffle fort : la perruque doit tenir', bg: 'salon', n: 18, under: (c, t, u, p) => { tete(c, 250, 155, 70); c.save(); c.translate(250, 98); c.rotate(p * .2 + sin(t * 20) * u * .05); ell(c, 0, 0, 78, 34, '#1c1418'); for (let i = 0; i < 6; i++) ell(c, -60 + i * 24, 14, 17, 22, '#1c1418'); c.restore(); ic(c, '💨', 80 + p * 40, 130, 50 + p * 30); } }),
  graines: E.tombe({ h: 'Remplis le panier de Watt : 10 graines, pas de cailloux', bg: 'champ', good: ['🌰', '🌻'], bad: '🌑', n: 10 }),
  hamster: E.laby({ h: 'Guide Watt jusqu’à sa roue', bg: 'studio', s: '🐹', end: '🎡', wall: '#3a4260', path: '#d9b98a' }),
  roue: E.tourne({ h: 'Fais tourner la roue de Watt', bg: 'studio', s: '🐹', n: 7, under: (c, t, u, a) => { c.save(); c.translate(210, 128); c.rotate(a); for (let i = 0; i < 8; i++) ln(c, [[0, 0], [cos(i * .785) * 66, sin(i * .785) * 66]], '#b9c4ce', 4); c.restore(); ic(c, '⚡', 210, 128, 30 + u * 50); } }),
  phare: E.lance({ h: 'Vise le bateau avec un rayon de lumière', bg: 'nuit', s: '✨', t: '⛵', n: 3 }),
  bateau: E.trace({ h: 'Guide le bateau jusqu’à la plage', bg: 'plage', s: '⛵', end: '🏝', col: '#ffffff', w: 5, pts: [[40, 60], [110, 110], [190, 60], [260, 130], [200, 190], [300, 215], [375, 150]] }),
  berceuse: E.arret({ h: 'Joue la berceuse de Doudou tout doucement', bg: 'nuit', s: '🌙', n: 4, swing: .3 }),
  photo: E.arret({ h: 'Appuie quand le touriste ne tremble plus', bg: 'temple', s: '📷', n: 3, swing: .4 }),
  plan: E.puzzle({ h: 'Reconstitue le plan de l’île', bg: 'bois', pic: PIC.plan }),
  cadeau: E.recette({ h: 'Emballe le souvenir du touriste dans l’ordre', bg: 'nuit', pot: '🎁', items: ['🗼', '🎀', '📷', '🐚', '💌', '🌺'] }),
  couronne: E.place({ h: 'Décore la couronne du roi des crabes', bg: 'temple', under: (c) => { ic(c, '🦀', 210, 190, 120); ic(c, '👑', 210, 96, 120); }, p: [['💎', 168, 116, 26], ['💎', 252, 116, 26], ['🐚', 210, 116, 26], ['⭐', 210, 46, 28]] }),
  lanterne: E.tourne({ h: 'Tourne la manivelle de la lanterne', bg: 'nuit', s: '🖐', n: 5, under: (c, t, u) => { glow(c, 210, 128, 40 + u * 150, '#ffd98a', u); ic(c, '🏮', 210, 128, 80); } }),
  sentier: E.laby({ h: 'Trouve le bon sentier dans le brouillard', bg: 'nuit', s: '🧙', end: '🔥', wall: '#56666b', path: '#b7c4bd' }),
  ronde: E.rythme({ h: 'Fais avancer la ronde, tous ensemble', bg: 'scene', s: '☮', n: 10, col: '#7cf29a' }),
  colombes: E.chasse({ h: 'Libère les 10 colombes', bg: 'temple', s: '🕊', n: 10, v: 85, lum: '#ffffff' }),
};
export const GAMES = Object.fromEntries(Object.entries(C).map(([k, f]) => ['g_' + k, f]));
