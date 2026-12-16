// Meubles et paysage de la base polaire.
import { iso, shade, poly, box, disc, cyl } from './draw.js';

export function drawProp(c, p, t) {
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

export function tree(c, x, y, rnd) {
  const [i, j] = iso(x, y), s = .8 + rnd() * .6; c.fillStyle = '#0b162499'; c.beginPath(); c.ellipse(i, j, 16 * s, 7 * s, 0, 0, 7); c.fill();
  for (let k = 0; k < 3; k++) { const w = (17 - k * 4) * s, b = j - 5 - k * 12 * s; poly(c, [[i - w, b], [i + w, b], [i, b - 21 * s]], ['#17394a', '#1c4556', '#225263'][k]); poly(c, [[i - w * .55, b - 10 * s], [i, b - 21 * s], [i + w * .2, b - 14 * s], [i - w * .1, b - 9 * s]], '#cfe3f4cc'); }
}
export function rock(c, x, y, rnd) { const [i, j] = iso(x, y), s = .7 + rnd() * .8; poly(c, [[i - 16 * s, j], [i - 9 * s, j - 13 * s], [i + 5 * s, j - 16 * s], [i + 16 * s, j - 2], [i + 4 * s, j + 5 * s]], '#3b4f68'); poly(c, [[i - 9 * s, j - 13 * s], [i + 5 * s, j - 16 * s], [i + 9 * s, j - 9 * s], [i - 4 * s, j - 8 * s]], '#d3e4f3'); }
