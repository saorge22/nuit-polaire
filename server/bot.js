// Bots simples : ils font des missions, réparent, signalent les corps, votent, et tuent s'ils sont assassins.
import { SPEED, KILL_DIST, VISUAL } from '../shared/rules.js';

const rnd = (a, b) => a + Math.random() * (b - a);
const any = (a) => a[Math.floor(Math.random() * a.length)];
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/** Une place libre au hasard dans le train. */
function berth(g) { for (let i = 0; i < 40; i++) { const x = 3 + Math.floor(Math.random() * 25) + .5, y = 3 + Math.floor(Math.random() * 4) + .5; if (g.map.free(x, y)) return [x, y]; } return g.map.seat(0, 1); }
const here = (g, t) => !!g.map.stations[t.steps[t.step][0]]; // mission faisable à cet arrêt
/** Pendant le trajet, les bots se promènent dans les wagons. */
export function botRide(g, p, dt) { const ai = p.ai; if (ai.way?.length) return walk(g, p, ai.way, dt); if (g.t < (ai.restUntil ?? 0)) return; ai.restUntil = g.t + rnd(1, 7); ai.way = g.map.path(p.x, p.y, ...berth(g)) || []; }
function goTo(g, p, st, then) { p.ai.goal = { st, then, at: 0, path: g.map.path(p.x, p.y, g.map.stations[st].x, g.map.stations[st].y, g.doors) }; }

export function botTick(g, p, dt) {
  const ai = p.ai;
  ai.waitStart ??= g.t + rnd(0, 2);
  if (g.t < ai.waitStart) return;
  const seen = g.living().filter((q) => q !== p && q.vent === null && g.sees(p, q));

  // Un corps en vue : le signaler (l'assassin le fait rarement)
  const body = g.bodies.find((b) => g.sees(p, b));
  if (body && !(p.killer && ai.ignore === body.n)) {
    if (ai.body !== body.n) {
      ai.body = body.n; ai.bodyAt = g.t + rnd(.6, 1.8);
      if (p.killer && Math.random() < .8) { ai.ignore = body.n; return; }
      ai.suspect = any(seen.filter((q) => dist(q, body) < 4))?.n ?? null;
    }
    if (g.t >= ai.bodyAt) {
      if (dist(p, body) < 2.4) { p.suspect = ai.suspect; p.saw = true; return g.act(p, { t: 'report' }); }
      const way = g.map.path(p.x, p.y, body.x, body.y, g.doors);
      if (way) return walk(g, p, way, dt);
    }
    return;
  }

  if (p.killer) {
    const prey = seen.filter((q) => !q.killer);
    if (p.kill <= 0 && prey.length === 1 && g.t > (ai.hunt ?? 0)) {
      if (dist(p, prey[0]) < KILL_DIST[g.opt.killDist]) {
        g.act(p, { t: 'kill', n: prey[0].n });
        ai.ignore = prey[0].n; ai.goal = null; ai.hunt = g.t + 3;
        return;
      }
      const way = g.map.path(p.x, p.y, prey[0].x, prey[0].y, g.doors);
      if (way) return walk(g, p, way, dt);
    }
    if (!g.sab && g.sabCd <= 0 && Math.random() < dt / 25) g.act(p, { t: 'sab', k: any(Object.keys(g.map.sabotages)) });
    if (Math.random() < dt / 60) g.act(p, { t: 'door', k: any(Object.keys(g.map.doors)) });
  }

  // Sabotage : une partie des bots va réparer
  if (g.sab && ai.sab !== g.sab) {
    ai.sab = g.sab;
    if (!p.killer && Math.random() < (g.map.sabotages[g.sab.k].crisis ? .95 : .5)) { ai.goal = null; p.opened = p.vis = null; goTo(g, p, g.map.sabotages[g.sab.k].st[p.n % g.map.sabotages[g.sab.k].st.length], 'fix'); }
  }

  // Train : remonter à temps, ou dès qu'il n'y a plus rien à faire ici
  if (g.train && !g.sab) {
    const idle = !p.tasks.some((t) => t.step < t.steps.length && here(g, t)), soon = g.departAt - g.t < 20 + (p.n % 6);
    if (soon || (idle && g.t > g.arrivedAt + (p.killer ? 55 : 12))) {
      if (!ai.home) { ai.home = true; ai.goal = null; p.opened = p.vis = null; ai.way = g.map.path(p.x, p.y, ...berth(g), g.doors); }
      if (ai.way?.length) return walk(g, p, ai.way, dt); if (!g.map.aboard(p.x, p.y)) ai.way = g.map.path(p.x, p.y, ...berth(g), g.doors); return;
    }
  }
  const goal = ai.goal;
  if (!goal) {
    const i = p.tasks.findIndex((t) => t.step < t.steps.length && t.wait <= g.t && here(g, t));
    if (p.killer) goTo(g, p, any(p.tasks.flatMap((t) => t.steps).filter((s) => g.map.stations[s[0]]))?.[0] || any(Object.keys(g.map.stations).filter((s) => g.map.stations[s].side !== 'b')), 'fake');
    else if (i >= 0) { goTo(g, p, p.tasks[i].steps[p.tasks[i].step][0], 'task'); ai.goal.i = i; }
    else goTo(g, p, any(Object.keys(g.map.stations).filter((s) => g.map.stations[s].side !== 'b')), 'fake');
    return;
  }
  if (!goal.path) { if (g.t > (goal.retry ?? 0)) { goal.retry = g.t + 1; goal.path = g.map.path(p.x, p.y, g.map.stations[goal.st].x, g.map.stations[goal.st].y, g.doors); } return; }
  if (goal.path.length) return walk(g, p, goal.path, dt);

  // Arrivé au poste
  if (goal.then === 'fix') {
    const s = g.sab;
    if (!s || !g.map.sabotages[s.k].st.includes(goal.st)) { ai.goal = null; return; }
    goal.at ||= g.t + rnd(1.5, 3);
    if (s.k === 'chaudiere') { p.hold = goal.st; return; }
    if (g.t < goal.at) return;
    if (s.k === 'air') {
      if (!s.done[goal.st]) g.act(p, { t: 'fix', st: goal.st, code: s.code });
      else { const other = goal.st === 'code1' ? 'code2' : 'code1'; if (!s.done[other]) goTo(g, p, other, 'fix'); }
    } else if (s.k === 'lumiere') { goal.at = g.t + .5; g.act(p, { t: 'fix', st: goal.st, i: s.sw.indexOf(0) }); } else g.act(p, { t: 'fix', st: goal.st });
    return;
  }
  if (!goal.at) {
    goal.at = g.t + rnd(3, 8);
    if (goal.then === 'task') { g.act(p, { t: 'open', i: goal.i }); if (VISUAL.has(p.vis)) goal.at = g.t + 9.5; else goal.at = g.t + rnd(7.2, 11); }
  }
  if (g.t >= goal.at) { if (goal.then === 'task') g.act(p, { t: 'task', i: goal.i }); ai.goal = null; }
}

function walk(g, p, way, dt) {
  if (way[0][2]) { [p.x, p.y] = way.shift(); return; } // escalier
  const [tx, ty] = way[0], d = Math.hypot(tx - p.x, ty - p.y), step = SPEED * g.opt.speed * .9 * dt;
  if (d < Math.max(.12, step)) { p.x = tx; p.y = ty; way.shift(); return; }
  const ox = p.x, oy = p.y;
  [p.x, p.y] = g.map.slide(p.x, p.y, (tx - p.x) / d * step, (ty - p.y) / d * step, g.doors);
  if (p.x - p.y !== ox - oy) p.dir = p.x - p.y > ox - oy ? 1 : 0;
  if (Math.hypot(p.x - ox, p.y - oy) < step * .2 && p.ai.goal) p.ai.goal.path = null; // bloqué : recalcul
}

export function botMeeting(g, p) {
  const others = g.living().filter((q) => q !== p), s = p.suspect && g.byN(p.suspect);
  const target = s?.alive ? s : Math.random() < .3 ? any(others.filter((q) => !(p.killer && q.killer))) : null;
  p.ai = { vote: target ? target.n : 0, voteAt: g.meeting.voteAt + rnd(2, 12), sayAt: g.t + rnd(5, 11) };
  if (s?.alive) p.ai.say = `J’ai vu ${s.name} près du corps`;
  else if (p.saw) p.ai.say = 'J’ai trouvé le corps, personne autour';
  else if (Math.random() < .3) p.ai.say = any(['Je faisais mes missions', 'Rien vu de mon côté', 'Qui était seul ?', 'Je passe mon vote']);
  p.suspect = null; p.saw = false;
}
