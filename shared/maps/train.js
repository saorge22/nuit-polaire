// Le Grand Express : un train qui va de région en région. Les cinq étapes (quatre arrêts + le trajet) ont le MÊME train aux mêmes coordonnées :
// on passe donc de l'une à l'autre sans déplacer personne.
import { REGIONS, LONG } from './train-regions.js';

const W = 46, H = 38;
/** Le bas du train : au-dessus de cette ligne, on est à bord. */
export const EDGE = 7;
const WAGONS = { t_loco: ['Locomotive', 2, 2, 5, 5, '#6b5a4a'], t_salon: ['Wagon-salon', 8, 2, 10, 5, '#8e3f3a'], t_bar: ['Wagon-restaurant', 19, 2, 10, 5, '#3f6a6f'] };
const LINKS = [[7, 4, 7, 5], [18, 4, 18, 5]], STEPS = [[11, 7, 12, 7], [23, 7, 24, 7]]; // soufflets et portes vers le quai
const INSIDE = [
  [2, 3, 2, 2, 'chaudiere'], [4, 2, 1, 1, 'manettes'], [6, 2, 1, 1, 'ecrans'], [2, 6, 1, 1, 'charbon'], [3, 6, 1, 1, 'charbon'],
  [12, 4, 2, 1, 'tablevote'], [8, 2, 1, 1, 'banquette'], [10, 2, 1, 1, 'banquette'], [15, 2, 1, 1, 'banquette'], [17, 2, 1, 1, 'lampe'],
  [21, 2, 1, 1, 'comptoirbar', 0], [22, 2, 1, 1, 'comptoirbar', 1], [23, 2, 1, 1, 'comptoirbar', 2], [25, 2, 1, 1, 'jukebox'], [28, 2, 1, 1, 'fusibles'], [26, 5, 1, 1, 'tablebar'], [21, 5, 1, 1, 'tablebar'], [19, 2, 1, 1, 'registre'],
];
const CREW = [['controleur', 'Le Contrôleur', 9.5, 3.5, { b: '#23305a', t: '#f2c43b', h: 'marin', hc: '#8d97a3', s: '#e6c3a2', x: '🎫' }, ['Le train part à l’heure. Avec ou sans ta chaussure.', 'On ne se penche pas par la fenêtre. Sauf si les autres votent pour.', 'Forêt, neige, désert, ville… et on recommence. Comme ma vie.']],
  ['barmaid', 'Suzy du bar', 22.5, 3.5, { b: '#f4f7f8', t: '#c8392f', h: 'afro', hc: '#8a3b2c', s: '#8a5a3c', x: '🥤' }, ['Un jus ? Attention, ça secoue dans les virages.', 'Les meilleurs potins sont ici, entre deux gares.']]];

const line = ([x1, y1, x2, y2]) => { const r = []; for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) r.push([x, y]); return r; };

function leg(R) { // R = région, ou null pour le trajet
  const q = R && R.key[0] + '_quai', rooms = { ...WAGONS, ...(R ? { [q]: [R.gare, 3, 8, 27, 4, R.col], ...R.rooms } : {}) }, ids = Object.keys(rooms), grid = new Int8Array(W * H).fill(-1);
  for (const l of [...LINKS, ...(R ? [...STEPS, ...R.halls] : [])]) for (const [x, y] of line(l)) grid[y * W + x] = 99;
  ids.forEach((id, i) => { const [, x0, y0, w, h, , o = {}] = rooms[id]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (Math.min(x, w - 1 - x) + Math.min(y, h - 1 - y) >= (o.cut || 0)) grid[(y0 + y) * W + x0 + x] = i; });
  const cellAt = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? -1 : grid[y * W + x]), used = new Set(), key = (x, y) => y * W + x;
  const props = INSIDE.map((p) => [...p]); if (R) props.push([4, 8, 2, 2, 'guichet'], [8, 8, 1, 1, 'pompe'], [28, 8, 1, 1, 'telegraphe'], [14, 10, 1, 1, 'horloge'], [20, 8, 1, 1, 'banc'], [17, 8, 1, 1, 'banc'], [25, 11, 1, 1, 'bagages']);
  for (const [x, y, w, h] of props) for (const [a, b] of line([x, y, x + w - 1, y + h - 1])) used.add(key(a, b));
  const hall = (x, y) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (cellAt(x + i, y + j) === 99) return true; return false; };
  /** Place libre la plus proche du point voulu, sans gêner les passages. */
  const spot = (id, fx, fy, w, near = 0) => {
    const [, x0, y0, rw, rh] = rooms[id], k = ids.indexOf(id), px = x0 + fx * (rw - w), py = y0 + fy * (rh - w); let best = null, bd = 1e9;
    for (let y = y0; y <= y0 + rh - w; y++) for (let x = x0; x <= x0 + rw - w; x++) { const d = Math.hypot(x - px, y - py); if (d >= bd) continue; if (line([x, y, x + w - 1, y + w - 1]).every(([a, b]) => cellAt(a, b) === k && !used.has(key(a, b)) && (near || !hall(a, b)))) { best = [x, y]; bd = d; } }
    if (!best) throw new Error('plus de place : ' + id); for (const [a, b] of line([...best, best[0] + w - 1, best[1] + w - 1])) used.add(key(a, b)); return best;
  };
  const where = {}; for (const [x, y, w, , k] of props) (where[k] ||= []).push([x, y, w]);
  for (const [id, fx, fy, w, k, v] of R?.props || []) { const [x, y] = spot(id, fx, fy, w); props.push([x, y, w, w, k, v]); (where[id + k] ||= []).push([x, y, w]); }
  /** Case libre collée à un objet, plutôt devant (bas de l'écran). */
  const beside = ([x, y, w]) => { const l = []; for (let j = -1; j <= w; j++) for (let i = -1; i <= w; i++) { const a = x + i, b = y + j, c = cellAt(a, b); if ((i < 0 || j < 0 || i === w || j === w) && c >= 0 && c < 99 && !used.has(key(a, b))) l.push([a, b, (i === w || j === w ? 0 : 3) + ((i < 0 || i === w) && (j < 0 || j === w) ? 2 : 0) + Math.abs(i - (w - 1) / 2) * .1 + Math.abs(j - (w - 1) / 2) * .1]); } l.sort((a, b) => a[2] - b[2]); if (!l.length) throw new Error('objet entouré'); used.add(key(l[0][0], l[0][1])); return [l[0][0], l[0][1], 'p']; };
  const stations = { bouton: [12.5, 4, 'b'], carte: [19, 2, 'b'], cameras: [6, 2, 'b'] };
  if (R) {
    Object.assign(stations, { vanne1: beside(where.chaudiere[0]), code1: beside(where.manettes[0]), disjoncteur: beside(where.fusibles[0]), vanne2: beside(where.pompe[0]), code2: beside(where.guichet[0]), antenne: beside(where.telegraphe[0]) });
    for (const [id, , room, k] of R.shorts) stations[id] = beside(where[room + k][0]);
    for (const [id, [room, k]] of Object.entries(R.extra)) stations[id] = beside(where[room + k].at(-1));
  }
  const npcs = [...CREW.map(([id, name, x, y, look, lines]) => ({ id, name, look, lines, x, y })), ...(R?.npcs || []).map(([id, name, room, fx, fy, look, lines]) => { const [x, y] = spot(room, fx, fy, 1); return { id, name, look, lines, x: x + .5, y: y + .5 }; })];
  const vents = R ? R.vents.map(([id, fx, fy]) => spot(id, fx, fy, 1)) : [[27, 3], [5, 5]], doors = Object.fromEntries(Object.entries(R?.doors || {}).map(([id, l]) => [id, l.map(line)]));
  return {
    id: 'train', leg: R?.key || 'trajet', name: 'Le Grand Express', region: R?.name || 'En route', icon: R?.icon || '🚂', w: W, h: H, rooms, halls: [], cellAt, doors, props, stations, npcs, vents, nets: R ? R.nets : [[0, 1]],
    sabotages: {
      chaudiere: { name: 'La chaudière va exploser', room: 't_loco', btn: 'Surchauffe', crisis: true, st: ['vanne1', 'vanne2'], help: 'Deux personnes doivent tenir la chaudière du train et la pompe du quai' },
      air: { name: 'Freins bloqués', room: 't_salon', btn: 'Bloquer les freins', crisis: true, st: ['code1', 'code2'], help: 'Tapez le code dans la locomotive et au guichet de la gare' },
      lumiere: { name: 'Nuit noire', room: 't_bar', btn: 'Couper la lumière', st: ['disjoncteur'], help: 'Remettez les fusibles au fond du wagon-restaurant' },
      radio: { name: 'Télégraphe brouillé', room: q || 't_salon', btn: 'Brouiller', st: ['antenne'], help: 'Réglez le télégraphe au bout du quai' },
    },
    cams: [[13, 5, 'Wagon-salon'], [23, 5, 'Wagon-restaurant'], ...(R?.cams || [])],
    floors: [{ name: R?.name || 'Train', rect: R ? [0, 0, W - 1, H - 1] : [1, 1, 29, 7], bg: R?.key || 'trajet' }], stairs: [], decor: [], flat: [], vent: R?.vent,
    seats: [13, 4.5, 3.6, 1.2], home: [14, 4.5, 8, 0], ejected: 'éjecté par la fenêtre', hall: R ? 'Chemin' : 'Soufflet',
    aboard: (x, y) => y < EDGE,
  };
}

const tasks = {};
REGIONS.forEach((R, zone) => R.shorts.forEach(([id, name, , , common]) => { tasks[id] = { name, zone, type: common ? 'common' : 'short', steps: () => [[id, 't_' + id]] }; }));
for (const [id, name, steps] of LONG) tasks[id] = { name, type: 'long', tale: steps.map((s) => s[2]), steps: () => steps.map(([st, g]) => [st, 't_' + g]) };

/** Étapes 0 à 3 : les arrêts. Étape 4 : le trajet, dans le train qui roule. */
export const RIDE = REGIONS.length;
export const legs = [...REGIONS, null].map(leg);
/** Où se trouve chaque poste : [numéro d'arrêt, nom du lieu]. */
export const STOP_OF = {};
legs.slice(0, RIDE).forEach((l, i) => { for (const [id, [x, y]] of Object.entries(l.stations)) if (tasks[id] || LONG.some((t) => t[2].some((s) => s[0] === id))) STOP_OF[id] = [i, l.rooms[Object.keys(l.rooms)[l.cellAt(x, y)]][0]]; });
for (const l of legs) Object.assign(l, { tasks, stopOf: STOP_OF });
