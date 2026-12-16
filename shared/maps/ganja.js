// L'île Peace & Ganja : un anneau et quatre sentiers qui dessinent le logo « peace and love » vu à l'écran.
// Tout est placé en coordonnées polaires : angle en degrés (0 = haut de l'écran, sens des aiguilles d'une montre) et rayon en cases.
import { NPCS, SECRETS } from './ganja-gens.js';
import { SHORT, LONG } from './ganja-missions.js';
import { QUESTS } from './ganja-quetes.js';

const SIZE = 76, C = SIZE / 2, K = Math.SQRT1_2, D = Math.PI / 180;
const q = (v) => Math.round(v * 1e6) / 1e6; // même résultat sur le serveur et dans tous les navigateurs
export const RING = [23.5, 34.5], MID = 28.6, SPOKES = { fees: 0, murmures: 135, brouillard: 180, lutins: 225 };
export const polar = (x, y) => { const a = x - C, b = y - C; return [q(Math.hypot(a, b)), q((Math.atan2(a - b, -(a + b)) / D + 360) % 360)]; };
export const XY = (deg, r) => { const u = r * Math.sin(deg * D), v = -r * Math.cos(deg * D); return [q(C + (u + v) * K), q(C + (v - u) * K)]; };

// Lieux de l'anneau : [nom, angle de début, angle de fin, couleur, options]
const PLACES = {
  reggae: ['Place du Reggae', 342, 18, '#b5713f', { style: 'planks' }],
  univ: ['Université de la Weed', 18, 54, '#8f9a78', { style: 'marble' }],
  shop: ['Au Bon Bourgeon', 54, 84, '#8a5f9a', { style: 'planks' }],
  barbier: ['Coiffeur pour Chauves', 84, 112, '#5f9aa8', { style: 'marble' }],
  tacos: ['Tacos Paco', 112, 152, '#d08a45', { style: 'marble' }],
  hopital: ['Hôpital Bob', 152, 196, '#9cc4bd', { style: 'marble' }],
  serre: ['Grande Plantation', 196, 244, '#5b8a3f', { style: 'grass', hedge: true }],
  temple: ['Temple du Lion', 244, 278, '#a8793f', { style: 'stone' }],
  plage: ['Plage de la Détente', 278, 312, '#e0c27a', { style: 'sand', hedge: true }],
  radio: ['Radio Ganja FM', 312, 342, '#4f6f9a', { style: 'planks' }],
};
const PATHS = { fees: 'Sentier des Fées', murmures: 'Sentier des Murmures', brouillard: 'Sentier du Brouillard', lutins: 'Sentier des Lutins' };
const ids = ['foret', ...Object.keys(PATHS), ...Object.keys(PLACES)];
const gap = (a, b) => Math.abs((a - b + 540) % 360 - 180);
const inside = (a, [, f, t]) => (f < t ? a >= f && a < t : a >= f || a < t);
/** Position par rapport à un sentier : [distance le long, écart sur le côté]. */
const along = (r, a, deg) => [r * Math.cos((a - deg) * D), Math.abs(r * Math.sin((a - deg) * D))];

/** Nature d'une case : identifiant de lieu, 'porte' ou null (dehors). */
export function kind(x, y) {
  const [r, a] = polar(x + .5, y + .5);
  if (r <= 10.6) return 'foret';
  if (r >= RING[0] && r <= RING[1]) {
    for (const p of Object.values(PLACES)) if (gap(a, p[1]) * D * r < .85) return Math.abs(r - MID) < 2.3 ? 'porte' : null;
    return Object.keys(PLACES).find((k) => inside(a, PLACES[k]));
  }
  if (r < RING[0]) for (const [k, deg] of Object.entries(SPOKES)) { const [l, s] = along(r, a, deg); if (l > 0 && s <= 2.6) return k; }
  return null;
}
const KIND = []; for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) KIND.push(kind(x, y));
const kd = (x, y) => (x < 0 || y < 0 || x >= SIZE || y >= SIZE ? null : KIND[y * SIZE + x]);

// ── Placement ── chaque objet prend la place libre la plus proche de l'endroit voulu
const used = new Set();
function spot(id, px, py, w, test) {
  let best = null, bd = 1e9; const x0 = Math.floor(px), y0 = Math.floor(py);
  for (let y = y0 - 9; y <= y0 + 9; y++) for (let x = x0 - 9; x <= x0 + 9; x++) {
    const d = q(Math.hypot(x + w / 2 - px, y + w / 2 - py)); if (d >= bd) continue;
    let ok = true; for (let j = 0; ok && j < w; j++) for (let i = 0; ok && i < w; i++) ok = kd(x + i, y + j) === id && !used.has((y + j) * SIZE + x + i) && test(x + i, y + j);
    if (ok) { best = [x, y]; bd = d; }
  }
  if (!best) throw new Error(`plus de place : ${id} ${px} ${py}`);
  for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) used.add((best[1] + j) * SIZE + best[0] + i);
  return best;
}
/** Les meubles laissent libres l'allée de l'anneau, l'entrée des sentiers et la clairière. */
const clear = (x, y) => {
  const [r, a] = polar(x + .5, y + .5), s = Math.min(...Object.values(SPOKES).map((deg) => { const [l, e] = along(r, a, deg); return l > 0 ? e : 99; }));
  if (r <= 10.6) return r > 6.2 && s > 1.7;
  if (r < RING[0]) return s > 1.6;
  if (r < MID && s < 3.4) return false;
  return Math.abs(r - MID) > 1.5;
};
const props = [[C - 1, C - 1, 2, 2, 'sacred']], where = { sacred: [[C, C]] };
for (let j = -1; j < 1; j++) for (let i = -1; i < 1; i++) used.add((C + j) * SIZE + C + i);
const put = (id, w, k, ...l) => { for (const [deg, r, v] of l) { const [px, py] = XY(deg, r), [x, y] = spot(id, px, py, w, clear); props.push([x, y, w, w, k, v]); (where[k] ||= []).push([x + w / 2, y + w / 2]); } };

put('foret', 2, 'oldtree', [310, 8.6, 0], [50, 8.6, 1], [270, 8.4, 2]); put('foret', 2, 'pond', [92, 8.3]); put('foret', 1, 'runestone', [335, 8.8, 0], [25, 8.8, 1], [158, 8.6, 2], [203, 8.6, 3]);
put('foret', 1, 'glowshroom', [290, 9.6, '#5fffd8'], [72, 9.8, '#ff8ae0'], [112, 9.6, '#8fb4ff'], [248, 9.4, '#ffd65c'], [345, 9.8, '#b8ff6b'], [15, 9.8, '#5fffd8'], [170, 9.8, '#ff8ae0'], [192, 9.8, '#8fb4ff']); put('foret', 1, 'fairyhouse', [118, 8], [245, 7.4]);
put('fees', 1, 'glowshroom', [6, 15, '#ff8ae0'], [352, 19, '#5fffd8']); put('fees', 1, 'lantern', [353, 13], [7, 21]);
put('murmures', 1, 'lantern', [128, 14], [141, 20]); put('murmures', 1, 'runestone', [141, 15, 1]);
put('brouillard', 1, 'glowshroom', [172, 14, '#8fb4ff'], [187, 20, '#b8ff6b']); put('brouillard', 1, 'lantern', [188, 14], [174, 20]);
put('lutins', 1, 'fairyhouse', [216, 14], [231, 20]); put('lutins', 1, 'lantern', [233, 14], [219, 20]);

put('reggae', 3, 'stage', [0, 32.6]); put('reggae', 1, 'speaker', [352.5, 32], [7.5, 32]); put('reggae', 1, 'drum', [346, 32.4], [14, 25], [13, 32.6]); put('reggae', 1, 'lantern', [347, 25], [10, 25.5]); put('reggae', 1, 'fusebox', [349.5, 25]); put('reggae', 1, 'poster', [16, 31]);
put('univ', 2, 'blackboard', [36, 32.8]); put('univ', 2, 'labtable', [26, 32.8]); put('univ', 2, 'globe', [46, 25.3]); put('univ', 1, 'bookcase', [21.5, 33], [49, 33], [51, 33], [23, 33.4]); put('univ', 1, 'desk', [31, 25.5], [34, 25.5], [37, 25.5], [40, 25.5]); put('univ', 1, 'keypad', [43, 32.6]); put('univ', 1, 'weedpot', [22, 25], [51, 25]);
put('shop', 1, 'counter', [64, 31.6], [66, 31.6], [68, 31.6], [70, 31.6], [72, 31.6]); put('shop', 1, 'jars', [59, 33.2], [61, 33.4], [76, 33.4], [78, 33.2], [58, 25], [80, 25]); put('shop', 2, 'neon', [69, 25.4]); put('shop', 1, 'weedpot', [63, 25], [75, 25]); put('shop', 1, 'scale', [74.5, 31.8]);
put('barbier', 2, 'barberchair', [92, 32.4, 0], [98, 32.4, 1], [104, 32.4, 2]); put('barbier', 1, 'pole', [86.8, 31.6], [109.4, 31.6]); put('barbier', 1, 'wigs', [94, 25], [96, 25]); put('barbier', 1, 'waitchair', [100, 25], [102, 25], [104, 25]); put('barbier', 1, 'polisher', [89, 25]);
put('tacos', 3, 'tacotruck', [144, 32.4]); put('tacos', 2, 'parasol', [119, 25.6], [143.5, 25.4]); put('tacos', 1, 'crates', [150, 32.8], [137.5, 33.4], [129, 33.4]); put('tacos', 1, 'cactus', [115, 32.8], [149.5, 26]); put('tacos', 1, 'grill', [132.5, 32.8]); put('tacos', 1, 'saucebar', [125, 32.2]);
put('hopital', 2, 'reception', [160, 32.6]); put('hopital', 1, 'waitchair', [167, 32], [169, 32], [171, 32], [173, 32], [175, 32], [177, 32]); put('hopital', 2, 'hospbed', [184, 32.6, 0], [190, 32.6, 1]); put('hopital', 1, 'cabinet', [157, 25], [159, 25]); put('hopital', 1, 'monitor', [164, 25.6]); put('hopital', 1, 'pump', [192, 25]); put('hopital', 1, 'cabinet', [194, 32]);
put('serre', 2, 'bigweed', [225, 32.4]); put('serre', 1, 'weedpot', ...[200, 203, 206, 209, 212, 215, 218, 232, 235, 238, 241].map((d) => [d, 33]), ...[200, 204, 208, 212, 237, 241].map((d) => [d, 25])); put('serre', 1, 'growlamp', [207.5, 31.4], [236.5, 31.4]); put('serre', 1, 'pump', [240, 31.4]); put('serre', 1, 'scarecrow', [215, 25.4]);
put('temple', 2, 'lion', [261, 32.4]); put('temple', 2, 'campfire', [261, 25.5]); put('temple', 1, 'drum', [255, 25.5], [267, 25.5]); put('temple', 1, 'totem', [249, 32.6], [273, 32.6]); put('temple', 1, 'lantern', [254, 32.6], [268, 32.6]); put('temple', 1, 'incense', [247.5, 25.4], [274.5, 25.4]);
put('plage', 1, 'palm', [282, 32.6], [307, 33], [283, 25], [308, 25]); put('plage', 2, 'hammock', [288, 25.6]); put('plage', 2, 'boat', [297, 32.6]); put('plage', 1, 'surfboard', [290.5, 32.8], [303, 32.8]); put('plage', 1, 'coconuts', [300, 25.2]); put('plage', 1, 'sandcastle', [293, 25]);
put('radio', 2, 'studio', [327, 32.6]); put('radio', 2, 'screens', [318, 25.5]); put('radio', 2, 'bigantenna', [335.5, 32.4]); put('radio', 1, 'vinyls', [320, 33], [322, 33]); put('radio', 1, 'speaker', [316, 32.4], [332, 25.4]); put('radio', 1, 'keypad', [328, 25.4]); put('radio', 1, 'armchair', [336.5, 25.4]);

// ── Postes ── à côté de l'objet indiqué
const stations = {}, yes = () => true, lane = (x, y) => { const [r] = polar(x + .5, y + .5); return r < RING[0] || Math.abs(r - MID) < 3; };
const post = (id, room, k, n = 0) => { const l = where[k], p = l.filter(([x, y]) => kd(Math.floor(x), Math.floor(y)) === room), [x, y] = p[n % p.length], [r, a] = polar(x, y), [tx, ty] = XY(a, r > MID ? r - 1.4 : r > RING[0] ? r + 1.4 : Math.max(5, r - 1.6)); stations[id] = [...spot(room, tx, ty, 1, lane), 'p']; };
for (const [id, room, k, n] of [['vanne1', 'serre', 'pump'], ['vanne2', 'hopital', 'pump'], ['code1', 'univ', 'keypad'], ['code2', 'radio', 'keypad'], ['disjoncteur', 'reggae', 'fusebox'], ['antenne', 'radio', 'bigantenna']]) post(id, room, k, n);
for (const [id, , room, k, n] of SHORT) post(id, room, k, n);
stations.bouton = [C - .5, C - .5, 'b']; stations.carte = [where.globe[0][0] - .5, where.globe[0][1] - .5, 'b']; stations.cameras = [where.screens[0][0] - .5, where.screens[0][1] - .5, 'b'];

const tasks = {};
SHORT.forEach(([id, name, , , , common]) => { tasks[id] = { name, type: common ? 'common' : 'short', steps: () => [[id, 'g_' + id]] }; });
LONG.forEach(([id, name, steps]) => { tasks[id] = { name, type: 'long', tale: steps.map((s) => s[2]), steps: () => steps.map(([st, g]) => [st, 'g_' + g]) }; });

// ── Habitants, secrets, terriers ──
const chairs = [...where.waitchair];
const npcs = NPCS.map(([id, name, room, deg, r, look, lines]) => {
  if (look.tour) return { id, name, look, lines, deg, r };
  const [px, py] = XY(deg, r);
  if (look.sit) { const d = (q) => Math.hypot(q[0] - px, q[1] - py), [x, y] = chairs.splice(chairs.indexOf(chairs.reduce((a, b) => (d(b) < d(a) ? b : a))), 1)[0]; return { id, name, look, lines, x, y }; }
  const [x, y] = spot(room, px, py, 1, yes); return { id, name, look, lines, x: x + .5, y: y + .5 };
});
const secrets = SECRETS.map(([name, room, deg, r, icon, text]) => { const [px, py] = XY(deg, r), [x, y] = spot(room, px, py, 1, yes); return { name, icon, text, x: x + .5, y: y + .5 }; });
const vents = [['foret', 70, 6.6], ['reggae', 354, 25.5], ['univ', 29, 26], ['tacos', 122, 31], ['barbier', 107, 26], ['hopital', 169, 26], ['serre', 220, 26.4], ['foret', 258, 6.6], ['temple', 257, 31], ['plage', 303, 26.4], ['radio', 323, 26.4], ['shop', 82, 31]].map(([room, deg, r]) => spot(room, ...XY(deg, r), 1, yes));

// Quêtes : places des objets à trouver et nouvelles places des habitants
const place = ([room, deg, r]) => { const [x, y] = spot(room, ...XY(deg, r), 1, yes); return [x + .5, y + .5]; };
const questSpots = Object.fromEntries(QUESTS.map((q) => [q.id, { items: q.steps.map((s) => s.item && place(s.item.slice(1))), moves: Object.fromEntries(Object.entries(q.end.npcs || {}).filter(([, e]) => e.at).map(([id, e]) => [id, place(e.at)])) }]));

const doors = {};
for (const [id, p] of Object.entries(PLACES)) {
  const near = (deg) => { const l = []; KIND.forEach((k, i) => { const x = i % SIZE, y = (i - x) / SIZE; if (k === 'porte' && gap(polar(x + .5, y + .5)[1], deg) < 4) l.push([x, y]); }); return l; };
  doors[id] = [near(p[1]), near(p[2])];
  for (const [s, deg] of Object.entries(SPOKES)) if (inside(deg, p)) { const l = []; KIND.forEach((k, i) => { const x = i % SIZE, y = (i - x) / SIZE; if (k === s && polar(x + .5, y + .5)[0] > RING[0] - 1.6) l.push([x, y]); }); doors[id].push(l); }
}
const rooms = { foret: ['Forêt Enchantée', C - 5, C + 1, 10, 9, '#2f6b4f', { style: 'moss', hedge: true }] };
for (const [k, n] of Object.entries(PATHS)) { const [x, y] = XY(SPOKES[k], 17); rooms[k] = [n, Math.round(x) - 2, Math.round(y) - 2, 4, 4, '#6f7a4a', { style: 'moss', hedge: true }]; }
for (const [k, [n, f, t, col, o]] of Object.entries(PLACES)) { const [x, y] = XY(f < t ? (f + t) / 2 : 0, MID); rooms[k] = [n, Math.round(x) - 5, Math.round(y) - 4, 10, 8, col, o]; }

const cam = (deg, r, n) => [...XY(deg, r), n];
export const ganja = {
  id: 'ganja', name: 'Île Peace & Ganja', w: SIZE, h: SIZE, rooms, halls: [], doors, props, stations, tasks, npcs, secrets, questSpots,
  cellAt: (x, y) => { const k = kd(x, y); return k === null ? -1 : k === 'porte' ? 99 : Object.keys(rooms).indexOf(k); },
  sabotages: {
    chaudiere: { name: 'Feu dans la plantation', room: 'serre', btn: 'Mettre le feu', crisis: true, st: ['vanne1', 'vanne2'], help: 'Deux personnes doivent tenir les deux pompes : Grande Plantation et Hôpital' },
    air: { name: 'Nuage de fumée géant', room: 'univ', btn: 'Enfumer l’île', crisis: true, st: ['code1', 'code2'], help: 'Tapez le code à l’Université et à la Radio' },
    lumiere: { name: 'Lucioles endormies', room: 'reggae', btn: 'Endormir les lucioles', st: ['disjoncteur'], help: 'Réveillez-les au boîtier de la Place du Reggae' },
    radio: { name: 'Radio piratée', room: 'radio', btn: 'Pirater la radio', st: ['antenne'], help: 'Réglez la grande antenne à Radio Ganja FM' },
  },
  vents, nets: [[0, 1, 2], [3, 4, 11], [5, 6], [7, 8], [9, 10]],
  cams: [cam(135, 27.6, 'File des tacos'), cam(0, 28, 'Place du Reggae'), cam(180, 28, 'Salle d’attente'), cam(225, 27.8, 'Plantation')],
  floors: [{ name: 'Île', rect: [2, 2, 73, 73], bg: 'jungle' }], stairs: [], decor: [], flat: [], circles: [[C - .5, C - .5, 5.4, '#b8ff6b']],
  seats: [C, C, 3.7, 3.7], home: [C, C, 20, 20], ejected: 'envoyé méditer au large', hall: 'Passage',
};
if (ids.some((i) => !rooms[i])) throw new Error('lieu sans nom');
