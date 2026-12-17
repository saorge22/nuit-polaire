// Moteur de carte, utilisé par le serveur ET le navigateur. Les cartes elles-mêmes sont dans shared/maps/.
import { base } from './maps/base.js';
import { manoir } from './maps/manoir.js';
import { ganja } from './maps/ganja.js';
import { legs, RIDE } from './maps/train.js';

export const CAM_R = 5;
const RAD = .27;

function makeMap(d) {
  const W = d.w, H = d.h, roomIds = Object.keys(d.rooms);
  const stations = Object.fromEntries(Object.entries(d.stations).map(([id, [x, y, side]]) => [id, { id, x: x + .5, y: y + .5, side }]));
  const vents = d.vents.map(([x, y], i) => ({ i, x: x + .5, y: y + .5, to: d.nets.find((n) => n.includes(i)).filter((j) => j !== i) }));
  const floorOf = (x, y) => { const f = d.floors.findIndex(({ rect: [a, b, c, e] }) => x >= a - 5 && x <= c + 6 && y >= b - 5 && y <= e + 6); return Math.max(0, f); };
  // Escaliers : [x, y, numéro de l'autre bout, 1 = monte / -1 = descend]
  const stairs = d.stairs.map(([x, y, to, dir], i) => ({ i, x: x + .5, y: y + .5, to, dir, f: floorOf(x, y) }));

  // ── Grille ──  -1 = dehors, 0..98 = salle, 99 = passage
  const grid = new Int8Array(W * H).fill(-1);
  for (const [x1, y1, x2, y2] of d.halls) for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) grid[y * W + x] = 99;
  if (d.cellAt) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) grid[y * W + x] = d.cellAt(x, y); // forme libre
  else roomIds.forEach((id, i) => {
    const [, x0, y0, w, h, , o = {}] = d.rooms[id], cut = o.cut || 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (Math.min(x, w - 1 - x) + Math.min(y, h - 1 - y) >= cut) grid[(y0 + y) * W + x0 + x] = i; // cut : coins arrondis
  });
  const solid = new Uint8Array(W * H), doorAt = new Map();
  for (const [x, y, w, h] of d.props) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) solid[j * W + i] = 1;
  for (const [room, list] of Object.entries(d.doors)) for (const l of list) for (const [x, y] of l) doorAt.set(y * W + x, room);

  const cell = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? -1 : grid[Math.floor(y) * W + Math.floor(x)]);
  const roomAt = (x, y) => { const c = cell(x, y); return c >= 0 && c < 99 ? roomIds[c] : null; };
  const isSolid = (x, y) => cell(x, y) < 0 || !!solid[Math.floor(y) * W + Math.floor(x)];
  const shut = (x, y, closed) => { const k = doorAt.get(Math.floor(y) * W + Math.floor(x)); return k && closed[k] ? k : null; };
  const corners = (x, y, r = RAD) => [[x - r, y - r], [x + r, y - r], [x - r, y + r], [x + r, y + r]];
  const opaque = (x, y, closed) => cell(x, y) < 0 || !!shut(x, y, closed);

  /** Peut-on se tenir en (x,y) ? Une porte qui se ferme sur quelqu'un ne le bloque pas. */
  function free(x, y, closed = {}, fromX = x, fromY = y, r = RAD) {
    const ignore = new Set(corners(fromX, fromY).map(([a, b]) => shut(a, b, closed)));
    return corners(x, y, r).every(([a, b]) => { if (isSolid(a, b)) return false; const k = shut(a, b, closed); return !k || ignore.has(k); });
  }
  /** Déplacement avec glissement le long des murs. */
  function slide(x, y, dx, dy, closed) {
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / .2));
    for (let i = 0; i < n; i++) {
      if (free(x + dx / n, y, closed, x, y)) x += dx / n;
      if (free(x, y + dy / n, closed, x, y)) y += dy / n;
    }
    return [x, y];
  }
  function sight(ax, ay, bx, by, closed = {}) {
    const n = Math.ceil(Math.hypot(bx - ax, by - ay) / .12);
    for (let i = 1; i < n; i++) if (opaque(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, closed)) return false;
    return true;
  }
  /** Distance libre dans une direction, pour dessiner la zone de vue. */
  function ray(x, y, ang, max, closed) {
    const dx = Math.cos(ang), dy = Math.sin(ang);
    let k = 0;
    while (k < max) { k += .08; if (opaque(x + dx * k, y + dy * k, closed)) return k; }
    return max;
  }
  /** Chemin le plus court, escaliers compris (pour les bots). Renvoie [x, y, 1 si on prend un escalier]. */
  const links = new Map(stairs.map((s) => [Math.floor(s.y) * W + Math.floor(s.x), Math.floor(stairs[s.to].y) * W + Math.floor(stairs[s.to].x)]));
  function path(ax, ay, bx, by, closed = {}) {
    const s = Math.floor(ay) * W + Math.floor(ax), g = Math.floor(by) * W + Math.floor(bx);
    const prev = new Int32Array(W * H).fill(-1); prev[s] = s;
    const q = [s], ok = (x, y) => !isSolid(x, y) && !shut(x, y, closed);
    for (let k = 0; k < q.length && prev[g] < 0; k++) {
      const c = q[k], x = c % W, y = (c - x) / W, l = links.get(c);
      if (l !== undefined && prev[l] < 0) { prev[l] = c; q.push(l); }
      for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const n = (y + j) * W + x + i;
        if (x + i < 0 || x + i >= W || y + j < 0 || y + j >= H || prev[n] >= 0 || !ok(x + i, y + j)) continue;
        if (i && j && (!ok(x + i, y) || !ok(x, y + j))) continue;
        prev[n] = c; q.push(n);
      }
    }
    if (prev[g] < 0) return null;
    const out = [];
    for (let c = g; c !== s; c = prev[c]) out.push([c % W + .5, Math.floor(c / W) + .5, links.get(prev[c]) === c ? 1 : 0]);
    return out.reverse();
  }
  /** Places de départ et de réunion. */
  const seat = (i, n) => { const a = i / Math.max(n, 1) * Math.PI * 2, [x, y, rx, ry] = d.seats; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; };
  const reach = (id) => (stations[id].side === 'b' ? 2.9 : 1.5);

  return { ...d, roomIds, stations, vents, stairs, floorOf, cell, roomAt, isSolid, free, slide, sight, ray, path, seat, reach };
}

/** Le train a plusieurs étapes : une carte par arrêt, plus une pour le trajet. */
const express = legs.map(makeMap); for (const l of express) Object.assign(l, { legs: express, ride: RIDE });
export const MAPS = [makeMap(base), makeMap(manoir), makeMap(ganja), express[RIDE]];
