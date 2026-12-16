// Quêtes scénarisées : « ? » au-dessus d'un habitant, dialogue, objet à trouver (« ! »), puis la suite. Chacun suit les siennes.
import { MAPS } from '/shared/map.js';
import { QUESTS } from '/shared/maps/ganja-quetes.js';
import { SCENES } from '/shared/maps/ganja-gens.js';
import { life, where } from './art-ganja.js';

export { QUESTS };
export const REACH = 2; // distance en cases où le « ! » apparaît
const G = MAPS.find((m) => m.id === 'ganja'), by = Object.fromEntries(G.npcs.map((n) => [n.id, n]));
const origin = new Map(G.npcs.map((n) => [n.id, { look: n.look, lines: n.lines, x: n.x, y: n.y }]));
const dist = (a, b, c, d) => Math.hypot(a - c, b - d);

/** Avancement : absente = pas commencée, 0..n = étape en cours, -1 = terminée. */
let prog = {}, save = () => {}, say = () => {};
export function init({ saved, onSave, onEvent }) {
  save = () => onSave(JSON.stringify(prog)); say = onEvent;
  try { const p = JSON.parse(saved || '{}'); for (const q of QUESTS) if (Number.isInteger(p[q.id]) && p[q.id] >= -1 && p[q.id] < q.steps.length) prog[q.id] = p[q.id]; } catch { /* carnet illisible */ }
  apply(true);
}
export const state = (q) => prog[q.id];
export const active = () => QUESTS.filter((q) => prog[q.id] >= 0);
export const finished = () => QUESTS.filter((q) => prog[q.id] === -1).length;
export function restart() { prog = {}; life.dlg = null; life.talk = null; save(); apply(true); }

/** Ce que les quêtes finies changent sur l'île : apparence, phrases, scènes et place des habitants. */
function apply(now) {
  for (const n of G.npcs) { const o = origin.get(n.id); n.look = o.look; n.lines = o.lines; n.home = [o.x, o.y]; }
  const scenes = [...SCENES];
  for (const q of QUESTS) if (prog[q.id] === -1) {
    for (const [id, e] of Object.entries(q.end.npcs || {})) { const n = by[id]; if (e.look) n.look = { ...n.look, ...e.look }; if (e.lines) { n.lines = e.lines; n.said = -1; } if (e.at) n.home = G.questSpots[q.id].moves[id]; }
    for (const [i, s] of Object.entries(q.end.scenes || {})) scenes[i] = s;
  }
  life.scenes = scenes;
  if (now) for (const n of G.npcs) if (n.deg === undefined) [n.x, n.y] = n.home;
}

const item = (q, i) => G.questSpots[q.id].items[i];
const step = (q) => q.steps[prog[q.id]];
/** Personnes et objets qui comptent en ce moment. */
function targets(t) {
  const out = [];
  for (const q of active()) { const s = step(q); if (s.item) { const [x, y] = item(q, prog[q.id]); out.push({ q, x, y, s: '!', icon: s.item[0] }); } else { const n = by[s.npc], [x, y] = where(n, t); out.push({ q, n, x, y, s: '!' }); } }
  for (const q of QUESTS) if (prog[q.id] === undefined) { const n = by[q.giver], [x, y] = where(n, t); if (!out.some((o) => o.n === n)) out.push({ q, n, x, y, s: '?' }); }
  return out;
}
const far = (o, x, y) => dist(o.x, o.y, x, y);

// ── Dialogue ──
const dur = (s) => 1.9 + s.length * .062;
function begin(o, t) {
  const start = o.s === '?', s = !start && step(o.q); life.talk = null;
  life.dlg = { q: o.q, n: o.n, lines: start ? o.q.intro : s.say, i: 0, at: t, start }; face(); say('line');
}
/** L'habitant qui parle dans la ligne en cours (null = le joueur). */
function face() { const d = life.dlg; d.who = by[d.lines[d.i][0]] || null; d.text = d.lines[d.i][1].replace(/« /g, '«\u00a0').replace(/ ([»?!:;])/g, '\u00a0$1'); if (d.who) life.met.add(d.who.id); }
export function next(t) {
  const d = life.dlg; if (!d) return; if (t - d.at < .25) return;
  if (++d.i < d.lines.length) { d.at = t; face(); say('line'); return; }
  life.dlg = null; const q = d.q;
  if (d.start) { prog[q.id] = 0; save(); return say('start', q); }
  if (++prog[q.id] >= q.steps.length) { prog[q.id] = -1; save(); apply(false); life.party = { at: t, x: life.me[0], y: life.me[1] }; return say('end', q); }
  save(); say('step', q);
}

/** Ce que le joueur peut faire ici : { label, go, d } ou null. */
export function action(x, y, t) {
  if (life.dlg) return { label: 'Suite', go: () => next(t), d: -1, dlg: 1 };
  let best = null, bd = 9; for (const o of targets(t)) { const d = far(o, x, y); if (d <= (o.n ? 2.2 : REACH) && d < bd) { best = o; bd = d; } }
  return best && { label: best.n ? 'Parler' : 'Regarder', go: () => begin(best, t), d: bd };
}
/** Clic en (x, y), coordonnées du monde dessiné ; pos(x, y) donne la place à l'écran du décor. Renvoie vrai si le clic a servi. */
export function click(px, py, iso, x, y, t, mouse) {
  if (life.dlg) { if (mouse || py < iso(x, y)[1]) { next(t); return true; } return false; }
  let best = null, bd = 34; for (const o of targets(t)) { const [a, b] = iso(o.x, o.y), top = o.n ? b - 95 : b - 48, d = Math.hypot(px - a, py - Math.max(top, Math.min(b, py))); if (d < bd) { best = o; bd = d; } }
  if (!best) return false;
  const d = far(best, x, y); if (!best.n && d > REACH) return false; // on n'indique pas où est l'objet
  if (d > 2.6) { say('far'); return true; }
  begin(best, t); return true;
}

/** Fait vivre les quêtes : lignes qui passent seules, habitants qui s'arrêtent ou changent de place. */
export function update(dt, t, x, y, on) {
  life.me = [x, y];
  const d = life.dlg;
  if (d && !on) life.dlg = null; // réunion, fenêtre… : la conversation reprendra du début
  else if (d) { if (d.n) { const [a, b] = where(d.n, t); if (dist(a, b, x, y) > 6) { life.dlg = null; say('left', d); } } if (life.dlg && t - d.at > dur(d.text)) next(t); }
  const list = on ? targets(t) : [];
  life.marks = life.dlg || !on ? [] : list.filter((o) => o.n || far(o, x, y) <= REACH); life.items = list.filter((o) => !o.n && !(life.dlg && life.dlg.q === o.q));
  for (const n of G.npcs) {
    if (n.deg !== undefined) { // les coureurs s'arrêtent quand on a besoin d'eux
      const [a, b] = where(n, t), hold = life.dlg?.n === n || (list.some((o) => o.n === n) && dist(a, b, x, y) < 2.6), v = n.look.tour; n.off ||= 0; n.held = hold;
      if (hold) n.off -= v * dt; else if (n.off) { const k = Math.abs(v) * .5 * dt; n.off = Math.abs(n.off) <= k ? 0 : n.off - Math.sign(n.off) * k; }
      if (Math.abs(n.off) > 360) n.off %= 360;
    } else if (n.home && (n.x !== n.home[0] || n.y !== n.home[1])) {
      const [a, b] = n.home, e = dist(n.x, n.y, a, b), k = 1.8 * dt;
      if (e > 8) { if (dist(n.x, n.y, x, y) > 14 && dist(a, b, x, y) > 14) [n.x, n.y] = n.home; n.walk = 0; } // loin : il se déplace hors de la vue
      else if (e <= k) { [n.x, n.y] = n.home; n.walk = 0; } else { n.walk = a - n.x > b - n.y ? 1 : -1; n.x += (a - n.x) / e * k; n.y += (b - n.y) / e * k; }
    }
  }
}
/** Repères pour le plan : objets = zone où chercher, habitants = point. */
export function mapMarks(t, mini) {
  return targets(t).filter((o) => !mini || o.s === '!').map((o) => { if (o.n) return { x: o.x, y: o.y, s: o.s }; const k = o.q.id.length * 2.4; return { x: o.x + Math.cos(k) * 1.8, y: o.y + Math.sin(k) * 1.8, s: o.s, zone: 4 }; });
}
