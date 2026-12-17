// Moteur d'affichage isométrique, commun à toutes les cartes.
import { MAPS } from '/shared/map.js';
import { iso, at, shade, poly, box, disc, TW, TH } from './draw.js';
import * as BASE from './art-base.js';
import * as MANOIR from './art-manoir.js';
import * as GANJA from './art-ganja.js';
import * as TRAIN from './art-train.js';
import { drawCrew, drawBody, label } from './crew.js';
import { COLORS } from '/shared/rules.js';
export { portrait } from './crew.js';

const SKINS = {
  base: { wall: '#8fa2b8', H: 40, cap: '#dcebf8', lip: ['#26384f', '#192940'], hall: '#6d7d90', cam: '#1b2838', door: ['#9fb0c2', '#d8813c'], fog: 'rgba(5,11,22,.8)' },
  manoir: { wall: '#6a5674', H: 46, cap: '#2a1d33', lip: ['#1d1424', '#130c19'], hall: '#6b5060', cam: '#c99b3c', door: ['#6b432a', '#c99b3c'], fog: 'rgba(8,4,14,.8)' },
  ganja: { wall: '#c9a05f', H: 44, cap: '#6b4527', lip: ['#6b4a30', '#4b3322'], hall: '#b98a56', cam: '#c99b3c', door: ['#8a5c36', '#f2c43b'], fog: 'rgba(5,18,20,.74)' },
};
const BG = { jungle: '#1a7288', snow: '#263c58', grave: '#141c22', attic: '#0f0c19' };

export let M = MAPS[0];
let skin = SKINS.base, layers = [], pieces = [], quality = 2, timer = 0;
export const setQuality = (q) => { quality = q; };
const kept = new Map(); // décors du train déjà prêts : le trajet et la prochaine gare
const skinFor = (m) => SKINS[m.id] || TRAIN.skinOf(m.leg);
/** Prépare la prochaine gare pendant le trajet, pour arriver sans attente. */
export function prepare(m) { if (kept.has(m)) return; const was = [M, skin, layers]; M = m; skin = skinFor(m); layers = []; layer(0); kept.set(m, layers); [M, skin, layers] = was; }
/** Change de carte (numéro, ou étape du train). Les décors de chaque étage sont préparés à l'avance, un par un. */
export function setMap(i) {
  const m = typeof i === 'object' ? i : MAPS[i] || MAPS[0]; if (m === M && pieces.length) return false;
  if (M.id === 'train') kept.set(M, layers); for (const k of kept.keys()) if (m.id !== 'train' || (k.leg !== 'trajet' && k !== m)) kept.delete(k);
  M = m; skin = skinFor(m); layers = kept.get(m) || []; bases.length = 0; pieces = [];
  for (const [x, y, w, h, k, v] of M.props) { const s = Math.min(w, h); for (let j = 0; j < h; j += s) for (let q = 0; q < w; q += s) pieces.push({ x: x + q, y: y + j, s, k, v, first: !q && !j, key: x + q + y + j + s }); } // carrés : tri de profondeur exact
  clearTimeout(timer); let f = 0; const next = () => { if (f < M.floors.length) { layer(f++); timer = setTimeout(next, 60); } }; timer = setTimeout(next, 30);
  return true;
}

// ── Décor fixe d'un étage ──
const bg0 = (f) => M.floors[f].bg;
function layer(f) {
  if (layers[f]) return layers[f];
  const [x0, y0, x1, y1] = M.floors[f].rect, ride = M.id === 'train', pad = M.id === 'base' ? 0 : ride && bg0(f) !== 'trajet' ? 8 : 5, X0 = x0 - pad, Y0 = y0 - pad, X1 = x1 + pad + 1, Y1 = y1 + pad + 1, WALL = skin.H;
  const island = M.id === 'ganja'; let ox = (Y1 - X0) * TW + 60, oy = -(X0 + Y0) * TH + WALL + 60, w = (X1 - X0 + Y1 - Y0) * TW + 120, h = (X1 - X0 + Y1 - Y0) * TH + WALL + 120;
  if (island) { w = 3760; h = 1960; ox = w / 2; oy = h / 2 - M.w * TH; } // au plus près de l'île : image plus nette
  const sc = Math.min(quality, Math.sqrt((quality < 2 ? 9e6 : ride ? 18e6 : 24e6) / (w * h))), cv = document.createElement('canvas'); cv.width = Math.ceil(w * sc); cv.height = Math.ceil(h * sc);
  const c = cv.getContext('2d'); c.scale(sc, sc); c.translate(ox, oy); c.lineJoin = 'round';
  let seed = 7 + f * 31; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, any = () => iso(X0 + rnd() * (X1 - X0), Y0 + rnd() * (Y1 - Y0)), bg = M.floors[f].bg, cell = M.cell;
  const clear = (x, y) => { for (let j = -2; j <= 3; j++) for (let i = -2; i <= 3; i++) if (cell(x + i, y + j) >= 0) return false; return true; };
  if (island) GANJA.ground(c, rnd);
  if (bg === 'snow') {
    for (let i = 0; i < 900; i++) { const [x, y] = any(); c.fillStyle = rnd() < .5 ? '#34506f55' : '#1f334d66'; c.beginPath(); c.ellipse(x, y, 10 + rnd() * 46, 3 + rnd() * 10, 0, 0, 7); c.fill(); }
    for (let i = 0; i < 1500; i++) { const [x, y] = any(); c.fillStyle = '#b9d4ee' + (rnd() < .3 ? 'aa' : '44'); c.fillRect(x, y, 1.4, 1.4); }
  } else if (bg === 'grave') {
    for (let i = 0; i < 900; i++) { const [x, y] = any(); c.fillStyle = rnd() < .5 ? '#1f2c2a66' : '#0d131a88'; c.beginPath(); c.ellipse(x, y, 10 + rnd() * 50, 4 + rnd() * 11, 0, 0, 7); c.fill(); }
    for (let i = 0; i < 2200; i++) { const [x, y] = any(); c.strokeStyle = '#33463b88'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + rnd() * 4 - 2, y - 4 - rnd() * 4); c.stroke(); }
  } else if (bg === 'attic') for (let i = 0; i < 260; i++) { const [x, y] = any(); c.fillStyle = '#1b162a88'; c.fillRect(x - 24, y, 48, 2); }

  const floor = (x, y, r) => {
    const k = cell(x, y), id = k === 99 ? null : M.roomIds[k], d = id && M.rooms[id], col = d ? d[5] : skin.hall, st = d?.[6]?.style, a = iso(x, y), b = iso(x + 1, y), e = iso(x + 1, y + 1), g = iso(x, y + 1), dim = M.id === 'base' ? 0 : .06;
    const q = (u0, v0, u1, v1, f2, s2) => poly(c, [iso(x + u0, y + v0), iso(x + u1, y + v0), iso(x + u1, y + v1), iso(x + u0, y + v1)], f2, s2);
    c.lineWidth = .7;
    if (ride) TRAIN.tile(c, M, q, x, y, col, rnd, id); else if (island && GANJA.tile(c, st, q, x, y, col, rnd)) { /* sol dessiné */ } else if (st === 'planks') for (let i = 0; i < 3; i++) q(0, i / 3, 1, (i + 1) / 3, shade(col, -.18 - rnd() * .14), shade(col, -.45));
    else if (st === 'stone') { q(0, 0, 1, 1, shade(col, -.3)); const u = .35 + rnd() * .3; for (const z of [[.03, .03, u, .48], [u + .03, .03, .97, .48], [.03, .52, .97 - u, .97], [1 - u, .52, .97, .97]]) q(...z, shade(col, -.1 - rnd() * .16)); } else if (st === 'marble') { q(0, 0, 1, 1, shade(col, (x + y) % 2 ? -.02 : -.36)); c.strokeStyle = '#ffffff18'; c.beginPath(); c.moveTo(...iso(x + rnd(), y)); c.lineTo(...iso(x + rnd(), y + 1)); c.stroke(); } else if (st === 'grass') { q(0, 0, 1, 1, shade(col, -.25 - rnd() * .1)); for (let i = 0; i < 9; i++) { const p = iso(x + rnd(), y + rnd()); c.strokeStyle = i % 2 ? '#6fa75c' : '#2f5a34'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(...p); c.lineTo(p[0] + rnd() * 4 - 2, p[1] - 5 - rnd() * 4); c.stroke(); } } else if (st === 'carpet' || st === 'runner') {
      q(0, 0, 1, 1, shade('#6d5a68', (x + y) % 2 ? -.22 : -.3), '#0003'); const [, rx, ry, rw, rh] = d, u = st === 'carpet' ? x - rx : y - ry, n = st === 'carpet' ? rw : rh; // tapis rouge à liserés dorés
      const strip = (v0, v1, f2) => (st === 'carpet' ? q(v0, 0, v1, 1, f2) : q(0, v0, 1, v1, f2)); if (u > 0 && u < n - 1 || n === 3 && u === 1) { strip(0, 1, shade('#8e1f35', -.05 - rnd() * .06)); if (u === 1) strip(.06, .16, '#c99b3c'); if (u === n - 2) strip(.84, .94, '#c99b3c'); if (u === (n - 1) / 2 && (x + y) % 3 === 0) { const p = iso(x + .5, y + .5); poly(c, [[p[0] - 12, p[1]], [p[0], p[1] - 6], [p[0] + 12, p[1]], [p[0], p[1] + 6]], '#c99b3c'); poly(c, [[p[0] - 7, p[1]], [p[0], p[1] - 3.5], [p[0] + 7, p[1]], [p[0], p[1] + 3.5]], '#8e1f35'); } }
    } else { poly(c, [a, b, e, g], shade(col, ((x + y) % 2 ? -.2 : -.25) - rnd() * .02 - dim)); c.strokeStyle = shade(col, -.36); c.stroke(); }
    return { a, b, e, g, col, rail: d?.[6]?.rail, id, hedge: d?.[6]?.hedge };
  };
  for (let s = X0 + Y0; s < X1 + Y1; s++) for (let x = Math.max(X0, s - Y1 + 1); x <= Math.min(X1 - 1, s - Y0); x++) {
    const y = s - x;
    if (cell(x, y) < 0) { if (ride) { if (rnd() < .3 && clear(x, y)) TRAIN.drawOutside(c, M, x + .5, y + .5, rnd); else if (rnd() < .16) TRAIN.drawLow(c, M, x + .5, y + .5, rnd); } if (bg === 'snow' && rnd() < .1 && clear(x, y)) (rnd() < .65 ? BASE.tree : BASE.rock)(c, x + .5, y + .5, rnd); if (island) { if (rnd() < .26 && clear(x, y)) GANJA.drawOutside(c, x + .5, y + .5, rnd); else if (rnd() < .2) GANJA.drawLow(c, x + .5, y + .5, rnd); } if (bg === 'grave' && rnd() < .085 && clear(x, y)) MANOIR.drawOutside(c, x + .5, y + .5, rnd); continue; }
    const { a, b, e, g, col, rail, id, hedge } = floor(x, y), side = ride && TRAIN.lipOf(M, id, y), lip = side ? side[0] : rail ? 16 : 9;
    if (cell(x, y + 1) < 0) poly(c, [g, e, [e[0], e[1] + lip], [g[0], g[1] + lip]], side ? side[1] : skin.lip[0]);
    if (cell(x + 1, y) < 0) poly(c, [b, e, [e[0], e[1] + lip], [b[0], b[1] + lip]], side ? side[2] : skin.lip[1]);
    const up = (r, z) => [r[0], r[1] - z];
    const wall = (p, q, light) => {
      if (ride) { TRAIN.wall(c, M, p, q, light, id, col, x, y, q === a); return; }
      if (rail) { balustrade(c, p, q); return; }
      if (island) { GANJA.wall(c, p, q, light, WALL, id, col, hedge, x, y); return; }
      poly(c, [p, q, up(q, WALL), up(p, WALL)], shade(skin.wall, light));
      if (M.id === 'base') { poly(c, [up(p, 5), up(q, 5), q, p], shade(skin.wall, light - .28)); poly(c, [up(p, WALL - 9), up(q, WALL - 9), up(q, WALL - 5), up(p, WALL - 5)], shade(col, light + .05)); } else {
        for (let i = 0; i < 4; i++) { const m = (u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; poly(c, [m(i / 4 + .02), m(i / 4 + .23), up(m(i / 4 + .23), 13), up(m(i / 4 + .02), 13)], shade('#5d3a28', light + .1)); if (i % 2 === 0) { const v = m(i / 4 + .12); c.fillStyle = '#ffffff0d'; c.beginPath(); c.ellipse(v[0], v[1] - 27, 3.5, 6, 0, 0, 7); c.fill(); } }
        poly(c, [up(p, 13), up(q, 13), up(q, 16), up(p, 16)], shade('#a87a3a', light)); poly(c, [up(p, WALL - 5), up(q, WALL - 5), up(q, WALL), up(p, WALL)], shade('#7a5233', light));
      }
      c.lineWidth = 3; c.strokeStyle = skin.cap; c.beginPath(); c.moveTo(...up(p, WALL)); c.lineTo(...up(q, WALL)); c.stroke();
    };
    if (cell(x - 1, y) < 0) { wall(g, a, -.42); if (!rail) poly(c, [a, g, iso(x + .3, y + 1), iso(x + .3, y)], '#0a142233'); }
    if (cell(x, y - 1) < 0) { wall(a, b, -.22); if (!rail) poly(c, [a, b, iso(x + 1, y + .22), iso(x, y + .22)], '#0a142222'); }
  }
  for (const d of M.flat) if (M.floorOf(d[1], d[2]) === f) MANOIR.drawFlat(c, d);
  for (const [n, x, y, rw, rh] of Object.values(M.rooms)) if (M.floorOf(x, y) === f && rw > 5 && rh > 3) { // nom des salles peint au sol
    c.save(); const [i, j] = iso(x + rw / 2, y + rh - 1); c.transform(1, .5, -1, .5, i, j);
    c.font = `700 ${Math.min(22, rw * 30 / n.length)}px "Trebuchet MS", sans-serif`; c.textAlign = 'center'; c.fillStyle = M.id === 'base' ? '#0b182833' : '#0b061066'; c.fillText(n.toUpperCase(), 0, 0); c.restore();
  }
  for (const v of M.vents) if (M.floorOf(v.x, v.y) === f) ride ? TRAIN.vent(c, M, v) : (island ? GANJA.vent : vent)(c, v);
  for (const s of Object.values(M.stations)) if (s.side !== 'b' && s.side !== 'p' && M.floorOf(s.x, s.y) === f) panel(c, s);
  if (!island && !ride) for (const [x, y] of M.cams) if (M.floorOf(x, y) === f) { const [i, j] = iso(x, y - 1); c.fillStyle = skin.cam; c.fillRect(i - 5, j - WALL + 4, 10, 6); }
  return (layers[f] = { cv, sc, ox, oy, w, h });
}
function balustrade(c, p, q) {
  for (let i = 0; i <= 4; i++) { const x = p[0] + (q[0] - p[0]) * i / 4, y = p[1] + (q[1] - p[1]) * i / 4; c.fillStyle = '#a9b2cf'; c.beginPath(); c.ellipse(x, y - 7, 2.6, 6, 0, 0, 7); c.fill(); }
  poly(c, [[p[0], p[1] - 13], [q[0], q[1] - 13], [q[0], q[1] - 18], [p[0], p[1] - 18]], '#cdd4ea');
}
function vent(c, v) {
  const q = (a) => [iso(v.x - a, v.y - a), iso(v.x + a, v.y - a), iso(v.x + a, v.y + a), iso(v.x - a, v.y + a)], old = M.id !== 'base';
  poly(c, q(.42), old ? '#4a2f1f' : '#98a6b5'); poly(c, q(.34), old ? '#7a5233' : '#131c28');
  c.strokeStyle = old ? '#2a1710' : '#7d8b9b'; c.lineWidth = 2; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(...iso(v.x - .34, v.y + k * .13)); c.lineTo(...iso(v.x + .34, v.y + k * .13)); c.stroke(); }
  if (old) { c.strokeStyle = '#d0a243'; c.beginPath(); c.ellipse(...iso(v.x + .12, v.y + .12), 5, 3, 0, 0, 7); c.stroke(); }
}
const FIX = { vanne1: 1, vanne2: 1, code1: 1, code2: 1, disjoncteur: 1, antenne: 1 };
function panelShape(s, m = 0) {
  const X = s.x - .5, Y = s.y - .5, [p, q] = s.side === 'n' ? [iso(X + .14 - m, Y), iso(X + .86 + m, Y)] : [iso(X, Y + .86 + m), iso(X, Y + .14 - m)];
  return [[p[0], p[1] - 8 + m * 20], [q[0], q[1] - 8 + m * 20], [q[0], q[1] - 31 - m * 20], [p[0], p[1] - 31 - m * 20]];
}
function panel(c, s) {
  if (s.side === 'f') { disc(c, s.x, s.y, 0, .62, '#33505a'); disc(c, s.x, s.y, 0, .48, '#63d6c9'); disc(c, s.x, s.y, 0, .36, '#2c6b6f'); return; }
  const Q = panelShape(s), mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], pt = (u, v) => mix(mix(Q[0], Q[1], u), mix(Q[3], Q[2], u), v), r = (u0, v0, u1, v1, col) => poly(c, [pt(u0, v0), pt(u1, v0), pt(u1, v1), pt(u0, v1)], col), red = FIX[s.id];
  if (M.id !== 'base') { // plaque ancienne gravée
    poly(c, Q, '#c99b3c'); r(.08, .08, .92, .92, red ? '#5a1620' : '#2a1c33'); const o = pt(.5, .5), col = red ? '#ff8a6b' : '#b9a2ff'; c.strokeStyle = col; c.lineWidth = 1.6; c.beginPath(); c.ellipse(o[0], o[1], 7, 7.5, 0, 0, 7); c.stroke(); poly(c, [[o[0], o[1] - 6], [o[0] + 5.2, o[1] + 4], [o[0] - 5.2, o[1] + 4]], null, col); return;
  }
  poly(c, Q, red ? '#7d3330' : '#2c3b4e'); r(.1, .32, .9, .9, red ? '#ffb45e' : '#7fe0e6'); r(.18, .45, .55, .52, '#17354a'); r(.18, .65, .75, .72, '#17354a'); r(.12, .1, .3, .22, '#e5534b'); r(.4, .1, .58, .22, '#f3d25c');
}

// ── Scène ──
/** Dessine la scène centrée sur (cx, cy) : décor, meubles, portes, joueurs. s.late : le ciel sera posé derrière ensuite. */
export function scene(c, w, h, zoom, cx, cy, s) {
  const [ix, iy] = iso(cx, cy), f = M.floorOf(cx, cy), L = layer(f), bg = M.floors[f].bg, t = s.t;
  c.save(); c.clearRect(0, 0, w, h);
  if (bg !== 'sky') { c.fillStyle = BG[bg] || TRAIN.groundOf(bg); c.fillRect(0, 0, w, h); } else if (!s.late) c.drawImage(MANOIR.paintSky(w, h, t, ix, iy), 0, 0, w, h);
  c.translate(w / 2, h / 2); c.scale(zoom, zoom); c.translate(-ix, -iy + 18); c.lineJoin = 'round';
  const vw = w / zoom, vh = h / zoom, sx = Math.max(0, ix - vw / 2 + L.ox), sy = Math.max(0, iy - 18 - vh / 2 + L.oy), ex = Math.min(L.w, ix + vw / 2 + L.ox), ey = Math.min(L.h, iy + vh / 2 + L.oy);
  if (M.id === 'train') TRAIN.drawUnder(c, M, t, cx, cy);
  if (ex > sx && ey > sy) c.drawImage(L.cv, sx * L.sc, sy * L.sc, (ex - sx) * L.sc, (ey - sy) * L.sc, sx - L.ox, sy - L.oy, ex - sx, ey - sy);
  const on = (x, y) => { if (M.floorOf(x, y) !== f) return false; const [a, b] = iso(x, y); return Math.abs(a - ix) < vw / 2 + 110 && iy - b < vh / 2 + 120 && b - iy < vh / 2 + 170; };
  if (M.id === 'manoir') { if (f === 0 || f === 1) MANOIR.drawUnder(c, M, t); for (const d of M.decor) if (on(d[1], d[2])) MANOIR.drawDecor(c, d, t); }
  if (M.id === 'ganja') { GANJA.life.view = [cx, cy]; GANJA.drawUnder(c, M, t, on); }
  if (M.id === 'train') GANJA.life.view = [cx, cy];
  for (const st of s.marks || []) { // missions à faire
    const q = st.at || M.stations[st.id], pulse = .55 + Math.sin(t * 4) * .3; c.lineWidth = 3; c.strokeStyle = st.red ? `rgba(255,80,70,${pulse + .15})` : `rgba(255,222,70,${pulse})`;
    if (st.at || q.side === 'f' || q.side === 'p') { const [a, b] = iso(q.x, q.y); c.beginPath(); c.ellipse(a, b, 26, 13, 0, 0, 7); c.stroke(); } else if (q.side !== 'b') poly(c, panelShape(q, .05), null, c.strokeStyle);
  }
  const prop = { base: BASE, manoir: MANOIR, ganja: GANJA, train: TRAIN }[M.id].drawProp, list = pieces.filter((p) => on(p.x, p.y)).map((p) => [p.key, () => prop(c, p, t)]);
  if (M.npcs) list.push(...GANJA.actors(c, M, t, on));
  for (const r of s.doors || []) for (const d of M.doors[r] || []) for (const [x, y] of d) if (on(x, y)) {
    const vert = d.length > 1 && d[0][0] === d[1][0], [A, B] = skin.door; // porte dans l'axe y
    list.push([x + y + 1, () => { vert ? box(c, x + .35, y, .3, 1, 0, 38, A) : box(c, x, y + .35, 1, .3, 0, 38, A); vert ? box(c, x + .33, y, .34, 1, 16, 22, B) : box(c, x, y + .33, 1, .34, 16, 22, B); }]);
  }
  for (const b of s.bodies || []) if (on(b.x, b.y)) list.push([b.x + b.y - .2, () => drawBody(c, ...iso(b.x, b.y), b.color)]);
  for (const e of s.ents) if (on(e.x, e.y)) list.push([e.x + e.y, () => {
    const [x, y] = iso(e.x, e.y); c.globalAlpha = e.alpha ?? 1;
    drawCrew(c, x, y, e.color, { dir: e.dir, walk: e.moving ? t + e.n : 0, ghost: e.ghost, t });
    if (e.vis === 'scanner') { const z = (Math.sin(t * 3) + 1) * 22; c.strokeStyle = '#6dfbd0'; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y - z, 20, 9, 0, 0, 7); c.stroke(); c.fillStyle = '#6dfbd022'; c.fillRect(x - 20, y - 46, 40, 46); }
    else if (e.vis) for (let i = 0; i < 6; i++) { const u = (t * 1.4 + i / 6) % 1; c.fillStyle = `rgba(${{ glace: '190,235,255', levier: '190,170,140', potion: '125,255,150', orgue: '190,150,255', g_lucioles: '200,255,110', g_recolte: '90,210,100', g_tambour: '255,220,80' }[e.vis] || '255,190,80'},${1 - u})`; c.beginPath(); c.arc(x + Math.sin(i * 2.4) * 22 * u, y - 30 - 40 * u, 4 * (1 - u) + 1, 0, 7); c.fill(); }
    if (e.name) label(c, e.name, x, y - 54, e.nameCol || '#eef5fb');
    if (e.talk) { c.fillStyle = '#7cf29a'; for (let i = 0; i < 3; i++) { const z = 3 + Math.abs(Math.sin(t * 9 + i)) * 6; c.fillRect(x - 5 + i * 4, y - 66 - z, 2.5, z); } }
    c.globalAlpha = 1;
  }]);
  list.sort((a, b) => a[0] - b[0]).forEach((l) => l[1]());
  if (M.id === 'manoir') MANOIR.drawOver(c, f, t, on); else if (M.id === 'ganja') GANJA.drawOver(c, M, t, on); else if (M.id === 'train') TRAIN.drawOver(c, M, t, cx, cy, on);
  c.restore();
}
const isSky = (x, y) => M.floors[M.floorOf(x, y)].bg === 'sky';
/** Pose le ciel étoilé derrière la scène : il reste clair même hors de la zone de vue. */
export function backdrop(c, w, h, x, y, t) { if (!isSky(x, y)) return; const [ix, iy] = iso(x, y); c.save(); c.globalCompositeOperation = 'destination-over'; c.drawImage(MANOIR.paintSky(w, h, t, ix, iy), 0, 0, w, h); c.restore(); }

// ── Zone de vue ── tout ce qui est hors de la ligne de vue est assombri
const fog = document.createElement('canvas');
export function vision(c, w, h, zoom, x, y, r, doors) {
  const k = .5, f = fog.getContext('2d'); if (fog.width !== Math.ceil(w * k) || fog.height !== Math.ceil(h * k)) { fog.width = Math.ceil(w * k); fog.height = Math.ceil(h * k); }
  f.setTransform(1, 0, 0, 1, 0, 0); f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, fog.width, fog.height); f.fillStyle = skin.fog; f.fillRect(0, 0, fog.width, fog.height);
  f.globalCompositeOperation = 'destination-out';
  const pts = []; for (let i = 0; i < 260; i++) { const a = i / 260 * Math.PI * 2, d = M.ray(x, y, a, r, doors), [px, py] = iso(Math.cos(a) * d, Math.sin(a) * d); pts.push([px, py * 2]); }
  const z = zoom * k, R = r * 1.41 * TW;
  for (let up = 0; up < skin.H; up += 13) { // la zone monte sur les murs
    f.setTransform(z, 0, 0, z / 2, w * k / 2, h * k / 2 + (18 - up) * z);
    const g = f.createRadialGradient(0, 0, R * .55, 0, 0, R); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
    poly(f, pts, g);
  }
  c.save(); if (isSky(x, y)) c.globalCompositeOperation = 'source-atop'; c.drawImage(fog, 0, 0, w, h); c.restore();
}

/** « ! » flottant au-dessus de chaque endroit où aller ; le nom apparaît quand on s'approche. Dessiné par-dessus l'ombre. */
export function pins(c, w, h, zoom, cx, cy, marks, t) {
  const [ix, iy] = iso(cx, cy);
  c.save(); c.translate(w / 2, h / 2); c.scale(zoom, zoom); c.translate(-ix, -iy + 18); c.textAlign = 'center';
  for (const m of marks) {
    const s = m.at || M.stations[m.id]; let x, y;
    if (s.side !== 'n' && s.side !== 'w') { [x, y] = iso(s.x, s.y); y -= m.at ? 46 : 34; } else { const q = panelShape(s); x = (q[0][0] + q[1][0]) / 2; y = Math.min(q[2][1], q[3][1]) - 12; }
    y += Math.sin(t * 3.2 + s.x) * 4;
    const col = m.red ? '#ff5246' : '#ffe046', ink = m.red ? '#fff' : '#2a1f00';
    c.fillStyle = '#0a142266'; c.beginPath(); c.arc(x, y - 20, 17, 0, 7); c.fill();
    c.fillStyle = col; c.strokeStyle = '#0a1422'; c.lineWidth = 2.5; c.lineJoin = 'round';
    c.beginPath(); c.arc(x, y - 20, 13, Math.PI * .8, Math.PI * .2); c.lineTo(x, y); c.closePath(); c.stroke(); c.fill();
    c.fillStyle = ink; c.beginPath(); c.roundRect(x - 2.2, y - 29, 4.4, 11, 2); c.fill(); c.beginPath(); c.arc(x, y - 13.5, 2.5, 0, 7); c.fill();
    if (m.name && Math.hypot(s.x - cx, s.y - cy) < 4) label(c, m.name, x, y - 39, col);
  }
  c.restore();
}

/** Repères et dialogues des quêtes de l'île. */
export function questLayer(c, w, h, zoom, cx, cy, t) { if (M.id !== 'ganja') return; const [ix, iy] = iso(cx, cy); c.save(); c.translate(w / 2, h / 2); c.scale(zoom, zoom); c.translate(-ix, -iy + 18); GANJA.drawQuests(c, t); c.restore(); }
/** Point de l'écran vers les coordonnées du dessin. */
export function unproject(px, py, w, h, zoom, cx, cy) { const [ix, iy] = iso(cx, cy); return [(px - w / 2) / zoom + ix, (py - h / 2) / zoom + iy - 18]; }

// ── Plan ── même orientation que l'écran, un étage à la fois
const bases = [];
function baseMap(f) {
  if (bases[f]) return bases[f];
  const [x0, y0, x1, y1] = M.floors[f].rect, e = { l: 1e9, r: -1e9, t: 1e9, b: -1e9 }, all = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (M.cell(x, y) >= 0) { all.push([x, y]); e.l = Math.min(e.l, x - y - 1); e.r = Math.max(e.r, x - y + 1); e.t = Math.min(e.t, x + y); e.b = Math.max(e.b, x + y + 2); }
  // même cadre pour tous les étages d'une carte
  const W = 1240, H = 660, k = Math.min((W - 36) / (e.r - e.l), (H - 36) / ((e.b - e.t) / 2), 24), px = (W - (e.r - e.l) * k) / 2, py = (H - (e.b - e.t) * k / 2) / 2, pos = (x, y) => [(x - y - e.l) * k + px, (x + y - e.t) * k / 2 + py];
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  for (const [x, y] of all) { const g = M.cell(x, y), q = g === 99 ? shade(skin.hall, -.2) : shade(M.rooms[M.roomIds[g]][5], -.25); c.lineWidth = .8; poly(c, [pos(x, y), pos(x + 1, y), pos(x + 1, y + 1), pos(x, y + 1)], q, q); }
  return (bases[f] = { cv, W, H, pos });
}
/** Position d'un point de la base sur le plan, en pourcentage. */
export const mapPos = (x, y, f = 0) => { const b = baseMap(f), [p, q] = b.pos(x, y); return [p / b.W * 100, q / b.H * 100]; };
/** Plan complet, ou mini-carte (mini : sans les noms, avec de plus gros repères). */
export function drawMap(cv, { me, color, marks = [], counts, mini, floor = 0 }) {
  const b = baseMap(floor), s = mini ? .42 : 1, z = mini ? 2.3 : 1, c = cv.getContext('2d'), w = Math.round(b.W * s), h = Math.round(b.H * s), here = (p) => M.floorOf(p.x, p.y) === floor;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  c.setTransform(s, 0, 0, s, 0, 0); c.clearRect(0, 0, b.W, b.H); c.drawImage(b.cv, 0, 0); c.textAlign = 'center';
  for (const q of M.stairs) if (here(q)) { const [x, y] = b.pos(q.x, q.y), r = 8 * z; poly(c, [[x - r, y + r * .6], [x + r, y + r * .6], [x, y - r * .8]].map(([i, j]) => [i, q.dir > 0 ? j : 2 * y - j]), '#8fe4f5', '#10202f'); }
  if (M.npcs && !mini) for (const p of M.npcs) if (p.deg === undefined) { const [x, y] = b.pos(p.x, p.y); c.fillStyle = '#ffffff66'; c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill(); }
  if (!mini) for (const [id, [n, x, y, rw, rh]] of Object.entries(M.rooms)) {
    if (!here({ x, y })) continue;
    const [p, q] = b.pos(x + rw / 2, y + rh / 2), k = counts?.[id] || 0;
    c.font = '700 15px "Trebuchet MS", sans-serif'; c.lineWidth = 4; c.strokeStyle = '#0c1a2bcc'; c.strokeText(n, p, q + (counts ? -6 : 5)); c.fillStyle = '#f4f9ff'; c.fillText(n, p, q + (counts ? -6 : 5));
    for (let i = 0; i < k; i++) { c.fillStyle = '#ffe36b'; c.beginPath(); c.arc(p + (i % 6 - (Math.min(k, 6) - 1) / 2) * 13, q + 9 + (i / 6 | 0) * 13, 5, 0, 7); c.fill(); }
  }
  for (const m of marks) { const q = m.at || M.stations[m.id]; if (!here(q)) continue; const [x, y] = b.pos(q.x, q.y); c.fillStyle = m.red ? '#ff5246' : '#ffe046'; c.strokeStyle = '#10202f'; c.lineWidth = 2 * z; c.beginPath(); c.arc(x, y, 9 * z, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#10202f'; c.font = `700 ${13 * z}px sans-serif`; c.fillText('!', x, y + 5 * z); }
  if (me && here(me)) { const [x, y] = b.pos(me.x, me.y); c.fillStyle = COLORS[color][1]; c.strokeStyle = '#fff'; c.lineWidth = 3 * z; c.beginPath(); c.arc(x, y, 8 * z, 0, 7); c.fill(); c.stroke(); }
  if (mini && M.floors.length > 1) { c.font = '700 34px "Trebuchet MS", sans-serif'; c.textAlign = 'left'; c.fillStyle = '#dbe8f4'; c.fillText(M.floors[floor].name, 18, b.H - 32); }
}
