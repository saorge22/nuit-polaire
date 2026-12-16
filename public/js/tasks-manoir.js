// Mini-jeux du Manoir des Ombres : un par pièce ou presque, tous dessinés sur une toile de 420 × 270.
import { sfx } from './audio.js';
import { glow, flame, skull, eyes, ell, ln, hash } from './art-manoir.js';
import { poly, shade } from './draw.js';

const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, hyp = Math.hypot;
const rnd = (a, b) => a + Math.random() * (b - a), int = (n) => Math.floor(Math.random() * n);
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = int(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const W = 420, H = 270;

/** Toile animée : draw(c, t, dt, m) à chaque image ; on.down / on.move / on.up pour la souris ou le doigt (m.x, m.y, m.down). */
export function stage(el, hint, draw, on = {}) {
  const p = document.createElement('p'), cv = document.createElement('canvas'); p.className = 'hint'; p.textContent = hint; cv.className = 'play'; cv.width = W * 2; cv.height = H * 2; el.append(p, cv);
  const c = cv.getContext('2d'), m = { x: W / 2, y: H / 2, down: false }; let live = true, last = performance.now(), t = 0;
  const pos = (e) => { const r = cv.getBoundingClientRect(); m.x = (e.clientX - r.left) / r.width * W; m.y = (e.clientY - r.top) / r.height * H; };
  cv.onpointerdown = (e) => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch { /* pointeur déjà relâché */ } pos(e); m.down = true; on.down?.(m); };
  cv.onpointermove = (e) => { pos(e); on.move?.(m); };
  cv.onpointerup = cv.onpointercancel = (e) => { if (!m.down) return; pos(e); m.down = false; on.up?.(m); };
  const loop = (now) => { if (!live) return; const dt = Math.min(.05, Math.max(0, now - last) / 1000); last = now; t += dt; c.setTransform(2, 0, 0, 2, 0, 0); c.globalAlpha = 1; c.textAlign = 'center'; c.lineJoin = 'round'; c.clearRect(0, 0, W, H); draw(c, t, dt, m); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  return { say: (s) => { p.textContent = s; }, stop: () => { live = false; } };
}
export const once = (f) => { let d = false; return () => { if (!d) { d = true; f(); } }; };
export const back = (c, a, b) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H); };
export const rect = (c, x, y, w, h, col, r = 0, stroke) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (col) { c.fillStyle = col; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2; c.stroke(); } };
export const text = (c, s, x, y, col, size = 16, font = 'Georgia, serif') => { c.fillStyle = col; c.font = `700 ${size}px ${font}`; c.fillText(s, x, y); };
const bricks = (c, col) => { back(c, shade(col, -.45), shade(col, -.7)); c.strokeStyle = '#0004'; c.lineWidth = 2; for (let y = 0; y < 9; y++) for (let x = -1; x < 8; x++) c.strokeRect(x * 60 + (y % 2) * 30, y * 30, 60, 30); };
const COL = ['#e5483f', '#f2d83b', '#3f7bea'], ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'];

export const GAMES = {
  // ── Couloir ──
  bougies(el, done) {
    done = once(done); const C = Array.from({ length: 5 }, (_, i) => ({ x: 50 + i * 80, y: 148 - [0, 18, 34, 18, 0][i], lit: false })); let puff = 0, gx = -60, hit = null;
    const s = stage(el, 'Passe l’allumette sur les 5 mèches, avant que le fantôme ne souffle', (c, t, dt, m) => {
      bricks(c, '#5b4268'); ln(c, [[50, 205], [370, 205]], '#b98c36', 7); ln(c, [[210, 120], [210, 262]], '#b98c36', 9);
      C.forEach((q, i) => { ln(c, [[q.x, 205], [q.x, q.y + 45]], '#d0a243', 6); rect(c, q.x - 9, q.y, 18, 48, '#f1e7cf', 3); ln(c, [[q.x, q.y], [q.x, q.y - 7]], '#2a1c22', 2); if (q.lit) flame(c, q.x, q.y - 4, 1.7, t, i); });
      if (!C.every((q) => q.lit)) { puff += dt; if (puff > 4.5) { gx += 260 * dt; hit ??= C.filter((q) => q.lit)[0] || C[0]; if (hit.lit && gx > hit.x - 34) { hit.lit = false; sfx.vent(); } if (gx > 480) { gx = -60; puff = 0; hit = null; } } }
      c.globalAlpha = .75; const y = 80 + sin(t * 4) * 6; ell(c, gx, y, 24, 27, '#dfefff'); c.fillRect(gx - 24, y, 48, 24); ell(c, gx + 4, y - 4, 3, 5, '#1c2640'); ell(c, gx + 15, y - 4, 3, 5, '#1c2640'); ell(c, gx + 12, y + 9, 5, 4, '#1c2640'); c.globalAlpha = 1;
      ln(c, [[m.x, m.y], [m.x + 26, m.y + 44]], '#c99a63', 5); flame(c, m.x, m.y + 4, 1.1, t, 9);
    }, { move: go, down: go });
    function go(m) { for (const q of C) if (!q.lit && hyp(m.x - q.x, m.y - q.y + 4) < 17) { q.lit = true; sfx.click(); if (C.every((k) => k.lit)) done(); } }
    return s.stop;
  },
  sceau(el, done) {
    done = once(done); let r = 0, ph = 0, stamp = 0, hold = false;
    const s = stage(el, 'Maintiens pour verser la cire, et lâche entre les deux cercles', (c, t, dt, m) => {
      back(c, '#4a2f22', '#2b1a13'); c.save(); c.translate(210, 140); c.rotate(-.04); rect(c, -150, -88, 300, 176, '#efe0bd', 4); poly(c, [[-150, -88], [150, -88], [0, 18]], '#e2cfa3', '#b79e6b'); c.restore();
      if (hold && !ph) { r += 21 * dt; if (r > 62) { r = 0; hold = false; sfx.bad(); s.say('Trop de cire ! Recommence'); } }
      c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, k = r * (1 + sin(a * 5) * .06 + sin(a * 3 + 1) * .05); c.lineTo(210 + cos(a) * k, 150 + sin(a) * k); } c.fillStyle = '#a81f2c'; c.fill(); ell(c, 210 - r * .3, 150 - r * .35, r * .25, r * .12, '#ffffff33');
      if (!ph) { c.setLineDash([6, 5]); for (const k of [36, 48]) { c.strokeStyle = '#2f8a4c'; c.lineWidth = 2.5; c.beginPath(); c.arc(210, 150, k, 0, TAU); c.stroke(); } c.setLineDash([]); ln(c, [[285, 40], [236, 100]], '#8a6b3b', 9); ell(c, 232, 104, 15, 11, '#6a7480'); if (hold) ln(c, [[226, 110], [211, 150]], '#c42a38', 6); } else {
        if (ph === 2) { stamp += dt * 3; if (stamp > 1) skull(c, 210, 146, 3.4, '#7d111d'); } const y = ph === 2 ? 60 + sin(Math.min(1, stamp / 2) * Math.PI) * 60 : 60 + sin(t * 4) * 5; rect(c, 194, y - 50, 32, 62, '#6b3f25', 10); rect(c, 182, y + 8, 56, 16, '#d0a243', 4); if (ph === 2 && stamp > 2) done(); }
    }, { down() { if (!ph) { r = 0; hold = true; } else if (ph === 1) { ph = 2; sfx.crack(); } }, up() { if (ph || !hold) return; hold = false; if (r >= 35 && r <= 49) { ph = 1; sfx.click(); s.say('Parfait. Appuie pour poser le sceau'); } else { sfx.bad(); s.say(r < 35 ? 'Pas assez de cire, recommence' : 'Trop de cire, recommence'); r = 0; } } });
    return s.stop;
  },
  // ── Salle des supplices ──
  squelette(el, done) {
    done = once(done); const B = [['crâne', 210, 50], ['côtes', 210, 108], ['bassin', 210, 158], ['bras', 160, 112], ['bras', 260, 112], ['jambe', 190, 214], ['jambe', 232, 214]].map(([n, gx, gy], i) => ({ n, gx, gy, x: i % 2 ? rnd(330, 390) : rnd(30, 92), y: 46 + i * 31, ok: false })); let h = null;
    const bone = (c, b, x, y, col) => { if (b.n === 'crâne') skull(c, x, y, 3.4, col); else if (b.n === 'côtes') { ln(c, [[x, y - 24], [x, y + 24]], col, 6); for (let i = 0; i < 4; i++) { c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.ellipse(x, y - 15 + i * 11, 25 - i * 3, 6, 0, 0, TAU); c.stroke(); } } else if (b.n === 'bassin') { ell(c, x - 12, y, 14, 11, col, .4); ell(c, x + 12, y, 14, 11, col, -.4); } else { const l = b.n === 'bras' ? 30 : 38; ln(c, [[x, y - l], [x, y + l]], col, 7); for (const k of [-l, 0, l]) { ell(c, x - 4, y + k, 5, 5, col); ell(c, x + 4, y + k, 5, 5, col); } } };
    const s = stage(el, 'Remets chaque os à sa place', (c, t) => { bricks(c, '#6b4a48'); rect(c, 118, 8, 184, 254, '#4d3626', 6); for (const b of B) if (!b.ok) bone(c, b, b.gx, b.gy, '#00000055'); for (const b of B) if (b.ok) bone(c, b, b.gx, b.gy + sin(t * 3) * .6, '#e9e2cf'); for (const b of B) if (!b.ok) bone(c, b, b.x, b.y, b === h ? '#fff8e2' : '#cfc7b0'); if (B.every((b) => b.ok)) for (const k of [-8, 8]) glow(c, 210 + k, 50, 22, '#ff3a2a', 1); }, {
      down(m) { h = B.filter((b) => !b.ok).sort((a, b) => hyp(a.x - m.x, a.y - m.y) - hyp(b.x - m.x, b.y - m.y))[0]; if (h && hyp(h.x - m.x, h.y - m.y) > 45) h = null; }, move(m) { if (h && m.down) { h.x = m.x; h.y = m.y; } },
      up() { if (!h) return; const f = B.find((b) => !b.ok && b.n === h.n && hyp(b.gx - h.x, b.gy - h.y) < 30); if (f) { if (f !== h) { [f.gx, h.gx] = [h.gx, f.gx]; [f.gy, h.gy] = [h.gy, f.gy]; } h.ok = true; sfx.click(); if (B.every((b) => b.ok)) { sfx.crack(); done(); } } h = null; } });
    return s.stop;
  },
  pendule(el, done) {
    done = once(done); let n = 0, ph = 0, bad = 0;
    const s = stage(el, 'Appuie quand la lame passe dans l’encoche, 3 fois', (c, t, dt) => {
      bricks(c, '#6b4a48'); if (n < 3) ph += dt * (1.9 + n * .55); bad = Math.max(0, bad - dt); const a = n < 3 ? sin(ph) * .95 : 0, x = 210 + sin(a) * 172, y = 14 + cos(a) * 172;
      rect(c, 130, 226, 160, 30, '#4d3626', 5); rect(c, 189, 220, 42, 12, n === 3 ? '#7cf29a' : '#ffe046', 3); for (let i = 0; i < 3; i++) { ell(c, 160 + i * 50, 243, 8, 8, i < n ? '#7cf29a' : '#1d120c'); }
      ln(c, [[210, 14], [x, y]], '#8d97a3', 7); c.save(); c.translate(x, y); c.rotate(-a); c.fillStyle = bad ? '#ff8a80' : '#d5dde4'; c.beginPath(); c.moveTo(-44, 0); c.quadraticCurveTo(0, 52, 44, 0); c.quadraticCurveTo(0, 14, -44, 0); c.fill(); ln(c, [[-30, 14], [0, 26], [30, 14]], '#fff', 2); c.restore(); ell(c, 210, 14, 12, 12, '#d0a243');
    }, { down() { if (n >= 3) return; if (abs(sin(ph) * .95) < .17) { sfx.crack(); ph += .4; s.say(`${++n} sur 3`); if (n === 3) done(); } else { sfx.bad(); bad = .3; n = Math.max(0, n - 1); } } });
    return s.stop;
  },
  // ── Prison ──
  crochet(el, done) {
    done = once(done); let k = 0, t0 = 0, bad = 0; const P = Array.from({ length: 4 }, () => ({ s: rnd(2, 3.3), o: rnd(0, 6), y: 0 }));
    const s = stage(el, 'Appuie quand la goupille dorée touche la ligne verte', (c, t, dt, m) => {
      back(c, '#2a3038', '#14181d'); rect(c, 60, 34, 300, 150, '#b98c36', 14); rect(c, 76, 50, 268, 118, '#3a2a12', 8); t0 = t; bad = Math.max(0, bad - dt);
      P.forEach((q, i) => { if (i === k) q.y = (sin(t * q.s + q.o) + 1) / 2 * 84; else if (i > k) q.y = 0; const x = 112 + i * 65, y = 152 - q.y; for (let j = 0; j < 6; j++) ln(c, [[x - 9, 56 + j * (y - 88) / 6], [x + 9, 61 + j * (y - 88) / 6]], '#8d97a3', 2); rect(c, x - 13, y - 32, 26, 44, i < k ? '#7cf29a' : i === k ? '#ffd65c' : '#a8741f', 5); });
      ln(c, [[76, 96], [344, 96]], bad ? '#ff5246' : '#7cf29a', 3); const x = 112 + Math.min(3, k) * 65; ln(c, [[x, 168 - (P[k]?.y || 0)], [x, 212], [W, 246]], '#d5dde4', 5); if (k === 4) skull(c, 210, 222, 3, '#7cf29a');
    }, { down() { if (k > 3) return; if (abs(P[k].y - 40) < 13) { P[k].y = 40; sfx.click(); if (++k === 4) { sfx.crack(); done(); } } else { sfx.bad(); bad = .3; k = Math.max(0, k - 1); } } });
    return s.stop;
  },
  gamelle(el, done) {
    done = once(done); const want = shuffle([0, 1, 2]), F = shuffle([0, 1, 2]).map((k, i) => ({ k, x: 120 + i * 90, y: 236, hx: 120 + i * 90, ok: false })); let h = null; const fed = [0, 0, 0];
    const food = (c, k, x, y, z = 1) => { if (k === 0) { ell(c, x, y, 19 * z, 11 * z, '#c98b45'); for (const d of [-9, 0, 9]) ln(c, [[x + d * z - 3, y - 5 * z], [x + d * z + 3, y + 2 * z]], '#8a5a26', 2); } else if (k === 1) { ell(c, x, y, 12 * z, 12 * z, '#d8342f'); ln(c, [[x, y - 10 * z], [x + 4, y - 17 * z]], '#5b3a22', 3); ell(c, x + 8 * z, y - 14 * z, 6 * z, 3 * z, '#4fa553', -.4); } else { ln(c, [[x - 12 * z, y + 5 * z], [x + 10 * z, y - 5 * z]], '#f0e8d4', 6 * z); for (const [a, b] of [[-13, 2], [-11, 9], [10, -10], [13, -3]]) ell(c, x + a * z, y + b * z, 4.5 * z, 4.5 * z, '#f0e8d4'); } };
    const s = stage(el, 'Donne à chaque prisonnier ce qu’il réclame', (c, t) => {
      bricks(c, '#5d6470'); for (let i = 0; i < 3; i++) { const x = 70 + i * 140, sh = fed[i] ? 0 : sin(t * 9 + i * 2) * 1.5; ell(c, x + sh, 168, 34, 44, ['#8f6b43', '#5f7f8f', '#8a5570'][i]); ell(c, x + sh, 112, 24, 27, '#e6c3a2'); ell(c, x + sh, 94, 25, 13, '#4a3527'); eyes(c, x + sh, 112, t, i * 3, '#fff', 2.1); c.strokeStyle = '#7a3128'; c.lineWidth = 3; c.beginPath(); fed[i] ? c.arc(x, 122, 8, .2, 2.9) : c.arc(x + sh, 132, 7, 3.4, 6); c.stroke(); for (const d of [-24, 24]) ell(c, x + d + sh, 160, 7, 9, '#e6c3a2'); if (!fed[i]) { rect(c, x - 30, 22, 60, 44, '#f6f1e2', 12); poly(c, [[x - 6, 64], [x + 8, 64], [x, 76]], '#f6f1e2'); food(c, want[i], x, 45, .95); } else text(c, '♥', x, 60 + sin(t * 4) * 4, '#ff6b81', 28); }
      for (let x = 12; x < W; x += 28) ln(c, [[x, 78], [x, 206]], '#59616c', 5); for (const y of [78, 206]) ln(c, [[0, y], [W, y]], '#707a86', 8); rect(c, 60, 218, 300, 48, '#4d3626', 8); for (const f of F) if (!f.ok) food(c, f.k, f.x, f.y);
    }, { down(m) { h = F.find((f) => !f.ok && hyp(f.x - m.x, f.y - m.y) < 30) || null; }, move(m) { if (h && m.down) { h.x = m.x; h.y = m.y; } }, up() { if (!h) return; const i = Math.round((h.x - 70) / 140); if (h.y < 205 && want[i] === h.k && !fed[i]) { h.ok = true; fed[i] = 1; sfx.click(); if (fed.every(Boolean)) done(); } else { if (h.y < 205) sfx.bad(); h.x = h.hx; h.y = 236; } h = null; } });
    return s.stop;
  },
  // ── Bibliothèques ──
  livres(el, done) {
    done = once(done); let o; do o = shuffle([0, 1, 2, 3, 4, 5]); while (o.every((v, i) => v === i)); let sel = -1; const X = [0, 1, 2, 3, 4, 5].map((v) => 60 + o.indexOf(v) * 60), cols = ['#8e2f35', '#2f5a8e', '#3f7a4a', '#b5842f', '#5b3a82', '#2d6f72'];
    const s = stage(el, 'Échange les livres pour ranger les tomes de I à VI', (c, t, dt) => {
      back(c, '#3b2416', '#1d100a'); rect(c, 18, 40, 384, 200, '#5a3822', 6); rect(c, 30, 52, 360, 176, '#24140d'); for (let v = 0; v < 6; v++) { const i = o.indexOf(v), gx = 60 + i * 60; X[v] += (gx - X[v]) * Math.min(1, dt * 12); const h = 138 + hash(v) * 26, y = 228 - h - (sel === i ? 14 + sin(t * 6) * 3 : 0); rect(c, X[v] - 24, y, 48, h, cols[v], 5); for (const z of [.14, .2, .8]) { c.fillStyle = '#e0b552'; c.fillRect(X[v] - 24, y + h * z, 48, 4); } text(c, ROMAN[v], X[v], y + h * .56, '#ffe9b8', 24); } ln(c, [[18, 232], [402, 232]], '#7a4f30', 10);
    }, { down(m) { const i = Math.round((m.x - 60) / 60); if (i < 0 || i > 5 || o.every((v, j) => v === j)) return; sfx.click(); if (sel < 0) sel = i; else { [o[sel], o[i]] = [o[i], o[sel]]; sel = -1; if (o.every((v, j) => v === j)) done(); } } });
    return s.stop;
  },
  volants(el, done) {
    done = once(done); let n = 0; const B = Array.from({ length: 8 }, (_, i) => ({ x: rnd(50, 370), y: rnd(40, 220), a: rnd(0, 6), i, net: 0 }));
    const s = stage(el, 'Attrape les 8 livres volants', (c, t, dt) => {
      back(c, '#3d2b1c', '#1a100b'); for (let y = 0; y < 3; y++) for (let x = 0; x < 21; x++) rect(c, x * 20 + 2, 18 + y * 86, 16, 66, shade(['#8e2f35', '#2f5a8e', '#3f7a4a', '#b5842f', '#5b3a82'][int1(x, y)], -.62), 2);
      for (const b of B) { if (b.net) { b.net += dt * 3; if (b.net > 2) continue; c.globalAlpha = Math.max(0, 2 - b.net); } else { b.a += sin(t * 1.7 + b.i * 2) * dt * 4; b.x += cos(b.a) * 78 * dt; b.y += sin(b.a) * 62 * dt; if (b.x < 30 || b.x > 390) { b.a = Math.PI - b.a; b.x = Math.max(30, Math.min(390, b.x)); } if (b.y < 28 || b.y > 240) { b.a = -b.a; b.y = Math.max(28, Math.min(240, b.y)); } } const w = sin(t * 13 + b.i) * 13, q = ['#d24c55', '#4c86d2', '#5fb072', '#e0ab45'][b.i % 4]; poly(c, [[b.x, b.y], [b.x - 27, b.y - 8 - w], [b.x - 27, b.y + 10 - w], [b.x, b.y + 18]], q); poly(c, [[b.x, b.y], [b.x + 27, b.y - 8 - w], [b.x + 27, b.y + 10 - w], [b.x, b.y + 18]], shade(q, .2)); poly(c, [[b.x, b.y - 2], [b.x - 23, b.y - 9 - w], [b.x - 23, b.y + 5 - w], [b.x, b.y + 13]], '#f3e7c8'); poly(c, [[b.x, b.y - 2], [b.x + 23, b.y - 9 - w], [b.x + 23, b.y + 5 - w], [b.x, b.y + 13]], '#fff6dc'); if (b.net) glow(c, b.x, b.y, 50, '#ffe36b', 1); c.globalAlpha = 1; }
    }, { down(m) { const b = B.filter((q) => !q.net).sort((a, q) => hyp(a.x - m.x, a.y - m.y) - hyp(q.x - m.x, q.y - m.y))[0]; if (b && hyp(b.x - m.x, b.y - m.y) < 34) { b.net = .01; sfx.click(); s.say(`${++n} sur 8`); if (n === 8) done(); } } });
    function int1(x, y) { return Math.floor(hash(x, y) * 5); }
    return s.stop;
  },
  runes(el, done) {
    done = once(done); const word = ['MANOIR', 'SPECTRE', 'CRYPTE', 'POTION', 'CORBEAU', 'VAMPIRE'][int(6)], abc = [...new Set(word)]; for (const l of shuffle([...'ABDEGILNOSTU'])) if (abc.length < 10 && !abc.includes(l)) abc.push(l); shuffle(abc); let k = 0, bad = 0;
    const G = abc.map((_, i) => Array.from({ length: 4 }, (_, j) => [Math.floor(hash(i + 3, j) * 3) - 1, Math.floor(hash(j, i + 9) * 3) - 1])), rune = (c, i, x, y, z, col) => { ln(c, [[x, y - z], [x, y + z]], col, 3); ln(c, G[i].map(([a, b]) => [x + a * z * .7, y + b * z]), col, 3); ell(c, x + cos(i * 2.2) * z * .9, y + sin(i * 2.2) * z * .9, 3, 3, col); };
    const s = stage(el, 'Traduis le mot : appuie sur les lettres dans l’ordre', (c, t, dt) => {
      back(c, '#2b1c3a', '#140b1e'); bad = Math.max(0, bad - dt); rect(c, 24, 12, 372, 92, '#e9d9ae', 6); ln(c, [[210, 12], [210, 104]], '#b79e6b', 2); const w = 360 / word.length; [...word].forEach((l, i) => { const x = 30 + w * (i + .5); rune(c, abc.indexOf(l), x, 44, 17, i === k ? '#a81f2c' : '#3a2416'); text(c, i < k ? l : '_', x, 94, i < k ? '#2f7a45' : '#8a6b3b', 22); });
      abc.forEach((l, i) => { const x = 44 + (i % 5) * 83, y = 146 + (i / 5 | 0) * 74; rect(c, x - 36, y - 30, 72, 64, bad ? '#6b2330' : '#46315f', 8, '#8f7bc9'); rune(c, i, x - 15, y + 2, 17, '#cdb8ff'); text(c, l, x + 17, y + 10, '#fff', 24); });
    }, { down(m) { const i = abc.findIndex((_, j) => abs(m.x - 44 - (j % 5) * 83) < 37 && abs(m.y - 148 - (j / 5 | 0) * 74) < 34); if (i < 0 || k >= word.length) return; if (abc[i] === word[k]) { sfx.note(k); if (++k === word.length) done(); } else { sfx.bad(); bad = .25; k = 0; } } });
    return s.stop;
  },
  // ── Escalier ──
  horloge(el, done) {
    done = once(done); const goal = (1 + int(11)) * 60 + int(12) * 5; let now = goal + (Math.random() < .5 ? -1 : 1) * rnd(50, 110), last = null, fin = false; const txt = `${goal / 60 | 0} h ${String(goal % 60).padStart(2, '0')}`;
    const ang = (m) => Math.atan2(m.y - 135, m.x - 210);
    const s = stage(el, `Tourne la grande aiguille pour mettre l’horloge à ${txt}`, (c, t) => {
      back(c, '#4a2c1b', '#24130b'); ell(c, 210, 135, 128, 128, '#d0a243'); ell(c, 210, 135, 116, 116, '#f3e7c8'); for (let i = 1; i <= 12; i++) { const a = i / 12 * TAU - TAU / 4; text(c, ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][i - 1], 210 + cos(a) * 93, 141 + sin(a) * 93, '#3a2416', 17); } for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; ln(c, [[210 + cos(a) * 109, 135 + sin(a) * 109], [210 + cos(a) * 114, 135 + sin(a) * 114]], '#8a6b3b', i % 5 ? 1 : 3); }
      skull(c, 210, 88, 2.2, '#cdb98a'); const M = now / 60 * TAU - TAU / 4, h = now / 720 * TAU - TAU / 4; ln(c, [[210, 135], [210 + cos(h) * 54, 135 + sin(h) * 54]], '#2a1710', 8); ln(c, [[210, 135], [210 + cos(M) * 86, 135 + sin(M) * 86]], fin ? '#2f9a58' : '#a81f2c', 5); ell(c, 210 + cos(M) * 86, 135 + sin(M) * 86, 8, 8, fin ? '#2f9a58' : '#a81f2c'); ell(c, 210, 135, 8, 8, '#d0a243'); rect(c, 8, 8, 92, 34, '#f3e7c8', 6); text(c, txt, 54, 32, '#2a1710', 20); const w = (now % 720 + 720) % 720; rect(c, 320, 8, 92, 34, '#2a1710', 6); text(c, `${(w / 60 | 0) || 12} h ${String(Math.floor(w % 60)).padStart(2, '0')}`, 366, 32, '#ffd470', 20);
    }, { down(m) { last = ang(m); }, move(m) { if (!m.down || fin || last === null) return; const a = ang(m); let d = a - last; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; now += d / TAU * 60; last = a; }, up() { if (!fin && abs(((now - goal + 360) % 720 + 720) % 720 - 360) < 2.5) { now = goal; fin = true; sfx.meeting(); done(); } } });
    return s.stop;
  },
  // ── Atelier ──
  couleurs(el, done) {
    done = once(done); const R = [['Orange', [0, 1], '#ee7d1b'], ['Vert', [1, 2], '#4fae4f'], ['Violet', [0, 2], '#8a45c9']], todo = shuffle([0, 1, 2]); let k = 0, mix = [], show = 0;
    const s = stage(el, 'Mélange deux couleurs pour obtenir celle demandée', (c, t, dt) => {
      back(c, '#6a563b', '#3b2e1e'); const g = R[todo[Math.min(k, 2)]]; text(c, g[0], 60, 34, '#fff', 18); ell(c, 60, 78, 33, 30, g[2]); for (let i = 0; i < 3; i++) ell(c, 34 + i * 26, 128, 8, 8, i < k ? '#7cf29a' : '#0006');
      ell(c, 225, 96, 100, 66, '#c99a63'); ell(c, 275, 122, 13, 10, '#4b3a26'); const ok = mix.length === 2 && show > 0; if (ok) { const r = R.find(([, q]) => q.every((x) => mix.includes(x))); c.save(); c.beginPath(); c.arc(215, 88, 38, 0, TAU); c.clip(); c.fillStyle = r[2]; c.fillRect(170, 45, 90, 90); for (let i = 0; i < 5; i++) { c.strokeStyle = COL[mix[i % 2]]; c.globalAlpha = Math.max(0, show - .3); c.lineWidth = 7; c.beginPath(); c.arc(215, 88, 5 + i * 8, t * 7 + i, t * 7 + i + 3); c.stroke(); } c.restore(); show -= dt; if (show <= 0) { if (r === g) { sfx.click(); if (++k === 3) done(); } else sfx.bad(); mix = []; } } else mix.forEach((q) => ell(c, 203, 92, 26, 22, COL[q]));
      COL.forEach((q, i) => { const x = 90 + i * 120; rect(c, x - 34, 186, 68, 66, '#dfe5ea', 8); rect(c, x - 34, 206, 68, 26, q); ell(c, x, 186, 34, 11, '#aeb8c2'); ell(c, x, 186, 28, 8, q); ell(c, x, 186 + sin(t * 2 + i) * 1.5, 14, 3, shade(q, .35)); });
    }, { down(m) { const i = COL.findIndex((_, j) => abs(m.x - 90 - j * 120) < 42); if (m.y < 165 || i < 0 || k > 2 || mix.length > 1 || mix.includes(i)) return; mix.push(i); sfx.note(i * 2); if (mix.length === 2) show = .9; } });
    return s.stop;
  },
  tableau(el, done) {
    done = once(done); const C = ['#e5483f', '#f2d83b', '#3f7bea'], pic = ['0110122112211001', '2002022000001111', '0100111001002222', '1001200220021111', '0220211221120220'][int(5)].split('').map(Number), mine = Array(16).fill(-1), N = [...C]; let sel = 0;
    const s = stage(el, 'Choisis une couleur et recopie le tableau de gauche', (c, t, dt, m) => {
      back(c, '#6a563b', '#3b2e1e'); for (const [x, A, n] of [[22, pic, 'Modèle'], [214, mine, 'Ta toile']]) { rect(c, x - 8, 26, 182, 182, '#c99b3c', 5); rect(c, x, 34, 166, 166, '#f5eeda'); text(c, n, x + 83, 20, '#fff', 14); A.forEach((v, i) => { if (v >= 0) { const a = x + 3 + (i % 4) * 41, b = 37 + (i >> 2) * 41; rect(c, a, b, 38, 38, N[v], 6); c.globalAlpha = .25; for (let j = 0; j < 3; j++) ln(c, [[a + 5, b + 9 + j * 10], [a + 32, b + 6 + j * 10 + hash(i, j) * 6]], '#fff', 3); c.globalAlpha = 1; } else { c.strokeStyle = '#0002'; c.lineWidth = 1; c.strokeRect(x + 3 + (i % 4) * 41, 37 + (i >> 2) * 41, 38, 38); } }); }
      N.forEach((q, i) => { const x = 130 + i * 80; ell(c, x, 238, sel === i ? 25 : 19, sel === i ? 21 : 16, q); if (sel === i) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); } }); ln(c, [[m.x, m.y], [m.x + 20, m.y + 30]], '#8a5c36', 5); ell(c, m.x, m.y, 6, 6, N[sel]);
    }, { down: go, move(m) { if (m.down) go(m); } });
    function go(m) { if (m.y > 212) { const i = Math.round((m.x - 130) / 80); if (i >= 0 && i < 3 && sel !== i) { sel = i; sfx.click(); } return; } const a = Math.floor((m.x - 217) / 41), b = Math.floor((m.y - 37) / 41); if (a < 0 || a > 3 || b < 0 || b > 3 || mine[b * 4 + a] === sel) return; mine[b * 4 + a] = sel; sfx.note(sel); if (mine.every((v, i) => v === pic[i])) done(); }
    return s.stop;
  },
  // ── Alchimiste ──
  feu(el, done) {
    done = once(done); let T = 12, ok = 0;
    const s = stage(el, 'Maintiens pour souffler, et garde la chaleur dans la zone verte', (c, t, dt, m) => {
      bricks(c, '#4f6e62'); T = Math.max(0, Math.min(100, T + (m.down ? 46 : -30) * dt + sin(t * 2.3) * 9 * dt)); const good = T > 58 && T < 80; ok = good ? Math.min(4, ok + dt) : Math.max(0, ok - dt * .5); if (ok >= 4) done();
      for (let i = 0; i < 7; i++) flame(c, 130 + i * 20, 226, .8 + T / 42, t, i, good ? ['#2fbf6a', '#9dff8a', '#f2ffd8'] : undefined, good ? '#4dff8a' : '#ff8a2a'); ell(c, 190, 138, 84, 58, '#2c2933'); ell(c, 190, 100, 72, 22, '#17151c'); ell(c, 190, 99, 62, 17, good ? '#58d68a' : T >= 80 ? '#ff7a3a' : '#4a7fb5'); for (let i = 0; i < 12; i++) { const u = (t * (.3 + T / 60) + i / 12) % 1; c.globalAlpha = 1 - u; ell(c, 140 + hash(i) * 100, 96 - u * 50, 3 + hash(i, 2) * 5, 3 + hash(i, 2) * 5, '#d9ffe5'); } c.globalAlpha = 1;
      rect(c, 346, 24, 30, 190, '#e8f1f8', 15); rect(c, 352, 30 + 178 * .2, 18, 178 * .22, '#7cf29a'); rect(c, 356, 208 - T * 1.78, 10, T * 1.78 + 10, '#d8342f', 5); ell(c, 361, 224, 21, 21, '#d8342f'); rect(c, 60, 250, 260, 12, '#0007', 6); rect(c, 60, 250, 260 * ok / 4, 12, '#7cf29a', 6);
      const b = m.down ? sin(t * 14) * 6 : 0; poly(c, [[20, 196 + b], [80, 214], [20, 236 - b]], '#8a4b2c'); ln(c, [[78, 214], [108, 216]], '#b9c4ce', 6);
    });
    return s.stop;
  },
  potion(el, done) {
    done = once(done); const I = [['Œil', '#f4f4f4'], ['Champignon', '#4fd6c0'], ['Os', '#e9e2cf'], ['Cristal', '#b06bff'], ['Plume', '#3a3550'], ['Rose', '#d8342f']], rec = shuffle([0, 1, 2, 3, 4, 5]).slice(0, 4); let k = 0, h = null, turn = 0, last = null, splash = 0, hue = 130;
    const item = (c, i, x, y, t) => { const q = I[i][1]; if (i === 0) { ell(c, x, y, 13, 13, q); ell(c, x + sin(t * 2) * 3, y, 6, 6, '#3f8a43'); ell(c, x + sin(t * 2) * 3, y, 3, 3, '#111'); } else if (i === 1) { rect(c, x - 4, y - 2, 8, 15, '#efe4cf', 3); c.fillStyle = q; c.beginPath(); c.ellipse(x, y, 15, 13, 0, Math.PI, TAU); c.fill(); ell(c, x - 5, y - 6, 3, 2, '#eafff9'); } else if (i === 2) { ln(c, [[x - 9, y + 5], [x + 9, y - 5]], q, 6); for (const [a, b] of [[-11, 2], [-8, 9], [8, -9], [11, -2]]) ell(c, x + a, y + b, 4, 4, q); } else if (i === 3) { poly(c, [[x - 9, y + 12], [x - 5, y - 12], [x, y + 12]], shade(q, -.2)); poly(c, [[x - 2, y + 12], [x + 4, y - 16], [x + 10, y + 12]], shade(q, .3)); } else if (i === 4) { ell(c, x, y, 5, 16, q, .5); ln(c, [[x - 10, y + 15], [x + 7, y - 13]], '#9aa3ad', 1.5); } else { ln(c, [[x, y], [x, y + 16]], '#3f8a43', 3); for (let j = 0; j < 5; j++) ell(c, x + cos(j * 1.26) * 6, y - 3 + sin(j * 1.26) * 6, 7, 7, shade(q, j * .07)); } };
    const s = stage(el, 'Suis la recette : glisse les ingrédients dans le chaudron, dans l’ordre', (c, t, dt, m) => {
      bricks(c, '#4f6e62'); rect(c, 8, 10, 112, 138, '#e9d9ae', 5); text(c, 'Recette', 64, 30, '#3a2416', 15); rec.forEach((r, i) => { c.globalAlpha = i < k ? .35 : 1; item(c, r, 30, 50 + i * 27, t); c.textAlign = 'left'; text(c, I[r][0], 50, 55 + i * 27, i === k ? '#a81f2c' : '#3a2416', 11.5); c.textAlign = 'center'; }); c.globalAlpha = 1;
      for (let i = 0; i < 5; i++) flame(c, 190 + i * 24, 190, 1.2, t, i, ['#2fbf6a', '#9dff8a', '#f2ffd8'], '#4dff8a'); ell(c, 238, 128, 82, 56, '#2c2933'); ell(c, 238, 92, 72, 23, '#17151c'); const col = `hsl(${hue + turn * 14} 70% 50%)`; ell(c, 238, 91, 63, 18, col); for (let i = 0; i < 4; i++) { const a = turn + i * 1.57 + t * .4; ell(c, 238 + cos(a) * 33, 91 + sin(a) * 9, 15, 4, `hsl(${hue + turn * 14 + 35} 90% 70%)`, a); } for (let i = 0; i < 10; i++) { const u = (t * .6 + i / 10) % 1; c.globalAlpha = 1 - u; ell(c, 190 + hash(i) * 96, 88 - u * 56, 3 + hash(i, 3) * 4, 3 + hash(i, 3) * 4, `hsl(${hue + 30} 90% 78%)`); } c.globalAlpha = 1; splash = Math.max(0, splash - dt * 2); if (splash) for (let i = 0; i < 9; i++) { const a = -Math.PI * i / 8, r = 70 * (1 - splash); ell(c, 238 + cos(a) * r, 84 + sin(a) * r, 5 * splash, 5 * splash, col); }
      if (k === 4) { const a = last ?? t; ln(c, [[238 + cos(a) * 40, 91 + sin(a) * 12], [238 + cos(a) * 62, 14]], '#8a5c36', 8); rect(c, 140, 210, 200, 12, '#0007', 6); rect(c, 140, 210, 200 * Math.min(1, turn / 20), 12, '#7cf29a', 6); } else { rect(c, 8, 204, 404, 58, '#5a3822', 6); for (let i = 0; i < 6; i++) if (h !== i) item(c, i, 42 + i * 67, 232, t); if (h !== null) item(c, h, m.x, m.y, t); }
    }, {
      down(m) { if (k < 4 && m.y > 196) { const i = Math.round((m.x - 42) / 67); h = i >= 0 && i < 6 ? i : null; } else if (k === 4) last = Math.atan2(m.y - 91, m.x - 238); },
      move(m) { if (k === 4 && m.down && last !== null && turn < 20) { const a = Math.atan2(m.y - 91, m.x - 238); let d = a - last; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; turn += abs(d); last = a; if (turn >= 20) done(); } },
      up(m) { if (h === null || k === 4) return; if (hyp(m.x - 238, (m.y - 105) * 1.2) < 92) { if (h === rec[k]) { hue += 65; splash = 1; sfx.vent(); if (++k === 4) s.say('Maintenant, remue en tournant dans le chaudron'); } else { sfx.bad(); k = 0; hue = 130; s.say('Mauvais ingrédient ! On recommence la recette'); } } h = null; } });
    return s.stop;
  },
  // ── Étage : guet, musique, serre, poupées ──
  cristal(el, done) {
    done = once(done); const R = [44, 74, 104], a = [1 + int(7), 1 + int(7), 1 + int(7)], v = [...a]; let fin = 0;
    const s = stage(el, 'Tourne les anneaux pour laisser sortir la lumière vers le haut', (c, t, dt) => {
      back(c, '#1b2350', '#0b0d26'); for (let i = 0; i < 40; i++) ell(c, hash(i) * W, hash(i, 2) * H, 1, 1, '#ffffff66'); let open = 0; while (open < 3 && a[open] % 8 === 0) open++; const top = open === 3 ? 0 : 135 - R[open] + 8; const g = c.createLinearGradient(0, 135, 0, top); g.addColorStop(0, '#e9f0ff'); g.addColorStop(1, '#8aa0ff'); c.fillStyle = g; c.globalAlpha = .55 + sin(t * 6) * .15; c.fillRect(202, top, 16, 135 - top); c.globalAlpha = 1;
      R.forEach((r, i) => { v[i] += (a[i] - v[i]) * Math.min(1, dt * 12); const z = v[i] / 8 * TAU - TAU / 4; c.strokeStyle = a[i] % 8 === 0 ? '#ffe36b' : ['#8f7bff', '#6a8cff', '#5fc9e0'][i]; c.lineWidth = 18; c.lineCap = 'butt'; c.beginPath(); c.arc(210, 135, r, z + .3, z + TAU - .3); c.stroke(); for (let j = 1; j < 8; j++) { const q = z + j / 8 * TAU; ell(c, 210 + cos(q) * r, 135 + sin(q) * r, 3, 3, '#ffffffaa'); } }); glow(c, 210, 135, 50, '#8aa0ff', 1); ell(c, 210, 135, 20, 20, '#cfdcff'); ell(c, 204, 129, 6, 4, '#fff');
    }, { down(m) { if (fin) return; const d = hyp(m.x - 210, m.y - 135), i = d < 59 ? 0 : d < 89 ? 1 : d < 125 ? 2 : -1; if (i < 0) return; a[i]++; if (i === 0) a[1]++; sfx.note(i * 3 + a[i] % 8); if (a.every((q) => q % 8 === 0)) { fin = 1; done(); } } });
    if (a.every((q) => q % 8 === 0)) a[2]++;
    return s.stop;
  },
  orgue(el, done) {
    done = once(done); const C = ['#ff7a8a', '#ffd65c', '#7cf29a', '#8fb4ff'], N = []; let next = .6, hit = 0; const press = [0, 0, 0, 0], GOAL = 12;
    const s = stage(el, 'Appuie sur la touche quand la note arrive sur la ligne', (c, t, dt) => {
      back(c, '#33182b', '#170a14'); for (let i = 0; i < 9; i++) { const h = 96 + (4 - abs(i - 4)) * 16 + press[i % 4] * 8; rect(c, 14 + i * 45, 170 - h - 30, 30, h + 30, i % 2 ? '#6b5226' : '#7d6130', 8); rect(c, 22 + i * 45, 128, 14, 18, '#1d120a', 3); } next -= dt; if (next <= 0 && hit < GOAL) { next = rnd(.42, .72); N.push({ i: int(4), y: -12 }); }
      for (let i = 0; i < 4; i++) { const x = 60 + i * 100; c.fillStyle = '#0005'; c.fillRect(x - 36, 0, 72, 200); press[i] = Math.max(0, press[i] - dt * 4); rect(c, x - 40, 208 + press[i] * 5, 80, 54, shade(C[i], press[i] ? .4 : -.15), 8); } ln(c, [[10, 186], [410, 186]], '#fff', 3);
      for (const n of N) { n.y += 118 * dt; text(c, '♪', 60 + n.i * 100, n.y + 12, C[n.i], 36); if (abs(n.y - 186) < 24) glow(c, 60 + n.i * 100, n.y, 34, C[n.i], .8); if (n.y > 226) n.dead = true; } for (let i = N.length - 1; i >= 0; i--) if (N[i].dead) N.splice(i, 1); text(c, `${hit} / ${GOAL}`, 388, 24, '#fff', 15);
    }, { down(m) { const i = Math.floor((m.x - 10) / 100); if (i < 0 || i > 3 || hit >= GOAL) return; press[i] = 1; const n = N.find((q) => q.i === i && abs(q.y - 186) < 32); if (n) { n.dead = true; sfx.note(i * 3 + hit % 3); if (++hit === GOAL) done(); } else { sfx.bad(); hit = Math.max(0, hit - 1); } } });
    return s.stop;
  },
  arroser(el, done) {
    done = once(done); const P = Array.from({ length: 5 }, (_, i) => ({ x: 48 + i * 81, v: rnd(0, .25) }));
    const s = stage(el, 'Maintiens l’arrosoir au-dessus de chaque plante assoiffée', (c, t, dt, m) => {
      back(c, '#24503f', '#122a20'); for (let i = 0; i < 5; i++) ln(c, [[i * 105, 0], [i * 105, 270]], '#ffffff12', 5); rect(c, 0, 232, W, 40, '#5a3a22');
      P.forEach((p, i) => { if (m.down && abs(m.x - 34 - p.x) < 30 && m.y < 190) { const o = p.v; p.v = Math.min(1, p.v + dt * 1.1); if (o < 1 && p.v === 1) { sfx.click(); if (P.every((q) => q.v === 1)) done(); } } const b = p.v, y = 220 - 30 - b * 66, dr = (1 - b) * 18, g = p.v === 1 ? abs(sin(t * 5 + i)) : .2; rect(c, p.x - 20, 214, 40, 34, '#a0573c', 5); c.strokeStyle = shade('#3f9a55', -.3 * (1 - b)); c.lineWidth = 7; c.beginPath(); c.moveTo(p.x, 216); c.quadraticCurveTo(p.x - 10, (216 + y) / 2, p.x + dr, y + dr); c.stroke(); for (const q of [-1, 1]) { ell(c, p.x + q * 13, 190 - b * 10, 13, 5, '#4fa553', q * -.5); c.save(); c.translate(p.x + dr, y + dr); c.rotate(q * (.1 + g * .4)); c.fillStyle = q < 0 ? '#d23f6b' : '#b32f59'; c.beginPath(); c.ellipse(0, 0, 24 * (.6 + b * .4), 17, 0, q < 0 ? Math.PI : 0, q < 0 ? TAU : Math.PI); c.fill(); for (let j = -2; j < 3; j++) poly(c, [[j * 8 - 3, 0], [j * 8 + 3, 0], [j * 8, -q * 7]], '#fff3d8'); c.restore(); } rect(c, p.x - 24, 254, 48, 9, '#0007', 4); rect(c, p.x - 24, 254, 48 * b, 9, b === 1 ? '#7cf29a' : '#5fc9e0', 4); });
      if (m.down) for (let i = 0; i < 14; i++) { const u = (t * 2 + i / 14) % 1; ell(c, m.x - 34 + (hash(i) - .5) * 22, m.y + 12 + u * (215 - m.y), 1.8, 4, '#8fd8ff'); } c.save(); c.translate(m.x, m.y); c.rotate(m.down ? -.35 : 0); rect(c, -14, -18, 40, 34, '#8fa3b5', 6); ln(c, [[-12, 8], [-34, -6]], '#8fa3b5', 8); ell(c, -36, -6, 5, 11, '#b9c8d6'); c.strokeStyle = '#8fa3b5'; c.lineWidth = 5; c.beginPath(); c.arc(26, -2, 13, -1.5, 1.5); c.stroke(); c.restore();
    });
    return s.stop;
  },
  poupees(el, done) {
    done = once(done); let k = 0, live = int(6), wait = 0, boo = 0;
    const s = stage(el, 'Une poupée te suit des yeux : trouve-la, 3 fois', (c, t, dt, m) => {
      back(c, '#5d3a55', '#2c1827'); for (const y of [128, 252]) { rect(c, 0, y, W, 11, '#a0708a'); } wait = Math.max(0, wait - dt); boo = Math.max(0, boo - dt);
      for (let i = 0; i < 6; i++) { const x = 72 + (i % 3) * 138, y = 62 + (i / 3 | 0) * 124, is = i === live && k < 3, d = Math.atan2(m.y - y, m.x - x), far = Math.min(1, hyp(m.x - x, m.y - y) / 30), l = is ? [cos(d) * 3 * far, sin(d) * 2.6 * far] : [0, 0], h = hash(i, k); poly(c, [[x - 28, y + 66], [x, y + 8], [x + 28, y + 66]], ['#e58aae', '#8ab6e5', '#e5d08a', '#a88ae5'][Math.floor(h * 4)]); ell(c, x, y - 2, 31, 31, ['#5a3320', '#d9a441', '#2a1c18'][Math.floor(hash(i, k, 3) * 3)]); ell(c, x, y + 3, 24, 25, '#f9e3d3'); const shut = is && sin(t * 1.7) > .97 || wait > 0; for (const q of [-9, 9]) { if (shut) ln(c, [[x + q - 5, y], [x + q + 5, y]], '#5a3320', 2); else { ell(c, x + q, y, 6.5, 7, '#fff'); ell(c, x + q + l[0], y + l[1], 3.6, 4, boo && is ? '#ff2a2a' : '#231018'); } } ell(c, x - 15, y + 10, 4, 3, '#f0a7b4'); ell(c, x + 15, y + 10, 4, 3, '#f0a7b4'); ln(c, [[x - 5, y + 15], [x, y + 17], [x + 5, y + 15]], '#a8404f', 2); ln(c, [[x + 8, y - 20], [x + 13, y - 10], [x + 9, y - 5]], '#c9a894', 1.2); }
      for (let i = 0; i < 3; i++) ell(c, 394, 20 + i * 18, 6, 6, i < k ? '#7cf29a' : '#0006');
    }, { down(m) { if (wait || k > 2) return; const i = Math.floor(m.y / 135) * 3 + Math.max(0, Math.min(2, Math.round((m.x - 72) / 138))); if (i === live) { sfx.click(); if (++k === 3) done(); else { let n; do n = int(6); while (n === live); live = n; } } else { sfx.bad(); boo = .5; } wait = .9; } });
    return s.stop;
  },
  // ── Chambre et terrasse ──
  lampe(el, done) {
    done = once(done); const spots = shuffle([[60, 190], [130, 224], [205, 178], [285, 220], [360, 184], [95, 120], [320, 118], [210, 236]]).slice(0, 4), B = spots.map(([x, y], i) => ({ x, y, i, v: 0 })); const dark = document.createElement('canvas'); dark.width = W; dark.height = H; const k = dark.getContext('2d');
    const s = stage(el, 'Éclaire sous le lit et garde la lampe sur les 4 monstres', (c, t, dt, m) => {
      back(c, '#4a3040', '#2a1a22'); rect(c, 0, 0, W, 64, '#6b2f5a'); for (let i = 0; i < 11; i++) poly(c, [[i * 40 - 10, 60], [i * 40 + 30, 60], [i * 40 + 10, 88 + sin(t * 1.5 + i) * 3]], '#8a3a70'); for (let i = 0; i < 6; i++) ln(c, [[0, 140 + i * 26], [W, 140 + i * 26]], '#0003', 2); ell(c, 250, 250, 24, 7, '#3a5f8a'); rect(c, 30, 238, 26, 12, '#b5843a', 3); ell(c, 388, 246, 12, 12, '#d8342f');
      for (const b of B) { if (b.v >= 1) { b.v += dt * 2; if (b.v < 2) for (let i = 0; i < 8; i++) ell(c, b.x + cos(i * .785) * (b.v - 1) * 44, b.y + sin(i * .785) * (b.v - 1) * 30, 9 * (2 - b.v), 9 * (2 - b.v), '#b7a0c9'); continue; } const on = hyp(m.x - b.x, m.y - b.y) < 40, j = on ? sin(t * 40) * 2.5 : 0; if (on) { b.v += dt * 1.6; if (b.v >= 1) { sfx.crack(); if (B.every((q) => q.v >= 1)) done(); } } const q = ['#5b8a4a', '#8a4a6b', '#4a6b9a', '#a86b35'][b.i]; ell(c, b.x + j, b.y, 24, 21, q); for (const z of [-1, 1]) poly(c, [[b.x + z * 17 + j, b.y - 10], [b.x + z * 25 + j, b.y - 32], [b.x + z * 6 + j, b.y - 18]], q); eyes(c, b.x + j, b.y - 4, t, b.i, '#ffe35c', 2); ell(c, b.x + j, b.y + 11, 9, 5, '#1a0b12'); for (const z of [-5, 0, 5]) poly(c, [[b.x + z - 2 + j, b.y + 7], [b.x + z + 2 + j, b.y + 7], [b.x + z + j, b.y + 12]], '#fff'); }
      k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, W, H); k.fillStyle = '#05020af5'; k.fillRect(0, 0, W, H); k.globalCompositeOperation = 'destination-out'; const g = k.createRadialGradient(m.x, m.y, 20, m.x, m.y, 58); g.addColorStop(0, '#000'); g.addColorStop(1, '#0000'); k.fillStyle = g; k.fillRect(0, 0, W, H); c.drawImage(dark, 0, 0); glow(c, m.x, m.y, 70, '#ffe9a8', .25); for (const b of B) if (b.v < 1 && sin(t * .8 + b.i * 2) > .55) eyes(c, b.x, b.y - 4, t, b.i, '#ffe35c', 2); text(c, `${B.filter((b) => b.v >= 1).length} / 4`, 392, 24, '#fff', 15);
    });
    return s.stop;
  },
  etoiles(el, done) {
    done = once(done); const F = [['La Chauve-souris', [[60, 90], [120, 60], [170, 110], [210, 80], [250, 110], [300, 60], [360, 90], [290, 170], [210, 200], [130, 170]]], ['Le Chat', [[110, 60], [150, 100], [250, 100], [290, 60], [300, 150], [250, 210], [150, 210], [100, 150]]], ['La Couronne', [[90, 200], [80, 90], [150, 140], [210, 60], [270, 140], [340, 90], [330, 200]]], ['Le Fantôme', [[130, 210], [130, 110], [210, 50], [290, 110], [290, 210], [250, 180], [210, 215], [170, 180]]]][int(4)], S = F[1]; let k = 0, fin = 0;
    const s = stage(el, 'Relie les étoiles dans l’ordre, sans lâcher', (c, t, dt, m) => {
      back(c, '#070a24', '#2f2560'); for (let i = 0; i < 110; i++) { c.globalAlpha = .4 + sin(t * 2 + i) * .35; ell(c, hash(i) * W, hash(i, 5) * H, 1.1, 1.1, '#fff'); } c.globalAlpha = 1; if (fin) { fin += dt; c.globalAlpha = Math.min(.4, fin * .4); poly(c, S, '#8fb4ff'); c.globalAlpha = 1; text(c, F[0], 210, 258, '#ffe9b8', 19); }
      const L = S.slice(0, k); if (fin) L.push(S[0]); if (L.length > 1) { ln(c, L, '#8fb4ff88', 6); ln(c, L, '#fff', 2); } if (k && !fin && m.down) ln(c, [S[k - 1], [m.x, m.y]], '#8fb4ff', 2); S.forEach(([x, y], i) => { glow(c, x, y, i === k || (i === 0 && k === S.length) ? 30 + sin(t * 6) * 6 : 18, i < k ? '#8fb4ff' : '#ffe36b', .9); ell(c, x, y, 5, 5, i < k ? '#fff' : '#ffe36b'); if (!fin) text(c, i + 1, x + 13, y - 9, '#ffffffcc', 13); });
    }, { down(m) { if (!fin) { k = 0; go(m); } }, move(m) { if (m.down && !fin) go(m); }, up() { if (!fin && k) { k = 0; sfx.bad(); } } });
    function go(m) { const q = S[k === S.length ? 0 : k]; if (hyp(m.x - q[0], m.y - q[1]) < 19) { if (k === S.length) { fin = .01; done(); } else { sfx.note(k); k++; } } }
    return s.stop;
  },
};
