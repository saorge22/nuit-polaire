// La base polaire : salles, couloirs, portes, conduits, meubles et postes. Utilisé par le serveur ET le navigateur.
// Les coordonnées sont en cases. « n » = panneau sur le mur du haut-droite, « w » = mur du haut-gauche, « f » = au sol.
export const W = 59, H = 41;

// id: [nom, x, y, largeur, hauteur, couleur du sol]
export const ROOMS = {
  refectoire: ['Réfectoire', 22, 2, 13, 10, '#b98d5f'],
  infirmerie: ['Infirmerie', 11, 5, 8, 7, '#7fb8b4'],
  gennord: ['Générateur nord', 1, 5, 7, 7, '#a8776a'],
  chaufferie: ['Chaufferie', 1, 17, 7, 9, '#b0654f'],
  securite: ['Sécurité', 11, 17, 6, 6, '#7d86a8'],
  gensud: ['Générateur sud', 1, 31, 7, 7, '#a8776a'],
  electricite: ['Électricité', 12, 28, 8, 7, '#b5a052'],
  entrepot: ['Entrepôt', 23, 29, 10, 11, '#94846f'],
  admin: ['Administration', 31, 17, 8, 7, '#8d9c63'],
  radio: ['Radio', 36, 34, 7, 6, '#6f93b8'],
  degivrage: ['Dégivrage', 43, 2, 8, 7, '#8fa3b5'],
  ventilation: ['Ventilation', 42, 13, 6, 5, '#6fa585'],
  observatoire: ['Observatoire', 52, 16, 6, 8, '#8577ab'],
  labo: ['Laboratoire', 46, 28, 8, 7, '#6f9fa8'],
};
export const ROOM_IDS = Object.keys(ROOMS);

// Couloirs : x1, y1, x2, y2 (compris)
const HALLS = [
  [3, 13, 28, 14], [4, 12, 5, 12], [14, 12, 15, 12], [4, 15, 5, 16], [13, 15, 14, 16], [8, 19, 10, 20],
  [4, 26, 5, 30], [8, 36, 22, 37], [15, 35, 16, 35], [27, 12, 28, 28], [29, 20, 30, 21],
  [35, 5, 42, 6], [49, 9, 50, 27], [48, 15, 48, 16], [51, 19, 51, 20], [33, 31, 45, 32], [39, 33, 40, 33],
];

// Portes que l'assassin peut fermer, par salle : liste de cases
const line = (x1, y1, x2, y2) => { const r = []; for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) r.push([x, y]); return r; };
export const DOORS = {
  refectoire: [line(27, 12, 28, 12), line(35, 5, 35, 6)],
  infirmerie: [line(14, 12, 15, 12)],
  gennord: [line(4, 12, 5, 12)],
  securite: [line(13, 16, 14, 16), line(10, 19, 10, 20)],
  gensud: [line(4, 30, 5, 30), line(8, 36, 8, 37)],
  electricite: [line(15, 35, 16, 35)],
  entrepot: [line(22, 36, 22, 37), line(27, 28, 28, 28), line(33, 31, 33, 32)],
};

// Meubles : x, y, largeur, hauteur, type (ils bloquent le passage, pas la vue)
export const PROPS = [
  [27, 5, 3, 3, 'bigtable'], [23, 4, 2, 2, 'table'], [32, 4, 2, 2, 'table'], [23, 8, 2, 2, 'table'], [32, 8, 2, 2, 'table'],
  [11, 6, 1, 2, 'bed'], [14, 6, 1, 2, 'bed'], [18, 8, 1, 1, 'cabinet'], [18, 9, 1, 1, 'cabinet'],
  [3, 7, 3, 3, 'gen'], [3, 33, 3, 3, 'gen'],
  [3, 20, 3, 3, 'boiler'], [7, 25, 1, 1, 'crate'],
  [15, 19, 1, 2, 'desk'], [12, 22, 1, 1, 'plant'],
  [14, 31, 1, 2, 'rack'], [17, 31, 1, 2, 'rack'], [19, 34, 1, 1, 'crate'],
  [26, 32, 2, 2, 'crate'], [29, 33, 2, 2, 'crate'], [26, 36, 2, 2, 'crate'], [31, 30, 1, 1, 'crate'], [32, 38, 1, 1, 'crate'], [30, 37, 1, 1, 'crate'],
  [34, 20, 2, 2, 'holotable'], [38, 23, 1, 1, 'plant'],
  [40, 37, 2, 1, 'desk'], [42, 39, 1, 1, 'plant'],
  [46, 5, 2, 2, 'cannon'], [43, 8, 1, 1, 'crate'],
  [44, 15, 2, 1, 'planter'], [42, 17, 1, 1, 'plant'],
  [55, 19, 2, 2, 'telescope'], [52, 23, 1, 1, 'plant'],
  [50, 31, 2, 2, 'labtable'], [53, 34, 1, 1, 'cabinet'],
];

// Postes : id: [x, y, côté]
const S = {
  fils_elec: [13, 28, 'n'], fils_entrepot: [24, 29, 'n'], fils_admin: [33, 17, 'n'], fils_refectoire: [24, 2, 'n'], fils_obs: [57, 16, 'n'], fils_secu: [11, 22, 'w'],
  badge: [35, 17, 'n'],
  donnees_refectoire: [30, 2, 'n'], donnees_degivrage: [45, 2, 'n'], donnees_elec: [16, 28, 'n'], donnees_radio: [37, 34, 'n'], donnees_obs: [53, 16, 'n'], envoi: [38, 17, 'n'],
  bidon: [23, 33, 'w'], plein_nord: [1, 8, 'w'], plein_sud: [1, 35, 'w'],
  echantillon: [17, 5, 'n'], scanner: [12, 10, 'f'],
  console: [1, 21, 'w'], numeros: [2, 17, 'n'], calibrer: [19, 28, 'n'],
  glace: [48, 2, 'n'], poubelle: [33, 2, 'n'], broyeur: [23, 39, 'w'],
  courant: [12, 31, 'w'], relais_nord: [3, 5, 'n'], relais_sud: [1, 37, 'w'], relais_degivrage: [50, 2, 'n'], relais_radio: [41, 34, 'n'], relais_labo: [47, 28, 'n'],
  viser: [55, 16, 'n'], filtre: [46, 13, 'n'], regler_nord: [1, 6, 'w'], regler_sud: [1, 32, 'w'], balises: [46, 34, 'w'],
  // réparations
  vanne1: [1, 18, 'w'], vanne2: [1, 24, 'w'], code1: [43, 13, 'n'], code2: [31, 23, 'w'], disjoncteur: [12, 33, 'w'], antenne: [36, 37, 'w'],
  // équipements
  bouton: [28, 6, 'b'], carte: [34.5, 20.5, 'b'], cameras: [16, 17, 'n'],
};
export const STATIONS = Object.fromEntries(Object.entries(S).map(([id, [x, y, side]]) => [id, { id, x: x + .5, y: y + .5, side }]));
export const REACH = (id) => STATIONS[id].side === 'b' ? 2.9 : 1.5;

// Conduits : réseaux reliés entre eux
export const VENTS = [[13, 9], [12, 18], [18, 30], [7, 5], [7, 18], [7, 31], [6, 25], [22, 10], [37, 22], [49, 22], [44, 3], [53, 18], [52, 29], [56, 23]]
  .map(([x, y], i) => ({ i, x: x + .5, y: y + .5 }));
const NETS = [[0, 1, 2], [3, 4], [5, 6], [7, 8, 9], [10, 11], [12, 13]];
for (const n of NETS) for (const i of n) VENTS[i].to = n.filter((j) => j !== i);

export const CAMERAS = [[39, 6, 'Couloir dégivrage'], [10, 14, 'Couloir ouest'], [28, 20, 'Couloir central'], [50, 15, 'Couloir est']];
export const CAM_R = 5;

// ── Grille ──  -1 = dehors, 0..13 = salle, 99 = couloir
export const grid = new Int8Array(W * H).fill(-1);
for (const [x1, y1, x2, y2] of HALLS) for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) grid[y * W + x] = 99;
ROOM_IDS.forEach((id, i) => { const [, x0, y0, w, h] = ROOMS[id]; for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) grid[y * W + x] = i; });
const solid = new Uint8Array(W * H);
for (const [x, y, w, h] of PROPS) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) solid[j * W + i] = 1;
const doorAt = new Map(); // case → salle dont la porte occupe la case
for (const [room, list] of Object.entries(DOORS)) for (const d of list) for (const [x, y] of d) doorAt.set(y * W + x, room);

export const cell = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? -1 : grid[Math.floor(y) * W + Math.floor(x)]);
export const roomAt = (x, y) => { const c = cell(x, y); return c >= 0 && c < 99 ? ROOM_IDS[c] : null; };
export const isSolid = (x, y) => cell(x, y) < 0 || !!solid[Math.floor(y) * W + Math.floor(x)];
const shut = (x, y, closed) => { const d = doorAt.get(Math.floor(y) * W + Math.floor(x)); return d && closed[d] ? d : null; };

const R = .27;
const corners = (x, y, r = R) => [[x - r, y - r], [x + r, y - r], [x - r, y + r], [x + r, y + r]];
/** Peut-on se tenir en (x,y) ? Une porte qui se ferme sur quelqu'un ne le bloque pas. */
export function free(x, y, closed = {}, fromX = x, fromY = y, r = R) {
  const ignore = new Set(corners(fromX, fromY).map(([a, b]) => shut(a, b, closed)));
  return corners(x, y, r).every(([a, b]) => { if (isSolid(a, b)) return false; const d = shut(a, b, closed); return !d || ignore.has(d); });
}
/** Déplacement avec glissement le long des murs. */
export function slide(x, y, dx, dy, closed) {
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / .2));
  for (let i = 0; i < n; i++) {
    if (free(x + dx / n, y, closed, x, y)) x += dx / n;
    if (free(x, y + dy / n, closed, x, y)) y += dy / n;
  }
  return [x, y];
}
const opaque = (x, y, closed) => cell(x, y) < 0 || !!shut(x, y, closed);
export function sight(ax, ay, bx, by, closed = {}) {
  const n = Math.ceil(Math.hypot(bx - ax, by - ay) / .12);
  for (let i = 1; i < n; i++) if (opaque(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, closed)) return false;
  return true;
}
/** Distance libre dans une direction, pour dessiner la zone de vue. */
export function ray(x, y, ang, max, closed) {
  const dx = Math.cos(ang), dy = Math.sin(ang);
  let d = 0;
  while (d < max) { d += .08; if (opaque(x + dx * d, y + dy * d, closed)) return d; }
  return max;
}
/** Chemin le plus court entre deux points (pour les bots). Renvoie des centres de cases. */
export function path(ax, ay, bx, by, closed = {}) {
  const s = Math.floor(ay) * W + Math.floor(ax), g = Math.floor(by) * W + Math.floor(bx);
  const prev = new Int32Array(W * H).fill(-1); prev[s] = s;
  const q = [s];
  const ok = (x, y) => !isSolid(x, y) && !shut(x, y, closed);
  for (let k = 0; k < q.length && prev[g] < 0; k++) {
    const c = q[k], x = c % W, y = (c - x) / W;
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const n = (y + j) * W + x + i;
      if (x + i < 0 || x + i >= W || y + j < 0 || y + j >= H || prev[n] >= 0 || !ok(x + i, y + j)) continue;
      if (i && j && (!ok(x + i, y) || !ok(x, y + j))) continue;
      prev[n] = c; q.push(n);
    }
  }
  if (prev[g] < 0) return null;
  const out = [];
  for (let c = g; c !== s; c = prev[c]) out.push([c % W + .5, Math.floor(c / W) + .5]);
  return out.reverse();
}
/** Places autour de la grande table, pour le départ et les réunions. */
export const seat = (i, n) => { const a = i / Math.max(n, 1) * Math.PI * 2; return [28.5 + Math.cos(a) * 2.6, 6.5 + Math.sin(a) * 2.6]; };
