// Une partie : le serveur décide de tout (rôles, meurtres, votes) et n'envoie à chacun que ce qu'il peut voir.
import { randomInt } from 'node:crypto';
import { MAPS, CAM_R } from '../shared/map.js';
import { OPTIONS, defaults, cleanOption, maxAssassins, COLORS, VISUAL, MIN_TIME, SPEED, VISION, LIGHTS_OUT, KILL_DIST, HEAR, HEAR_FULL,
  FIRST_KILL_CD, SAB_CD, CRISIS, DOOR_TIME, SAMPLE_WAIT, STOP_MIN, BOARD, EJECT_SHOW, MIN_PLAYERS, MAX_PLAYERS } from '../shared/rules.js';
import { botTick, botMeeting, botRide } from './bot.js';

const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const BOTS = ['Igloo', 'Pingouin', 'Flocon', 'Banquise', 'Morse', 'Yéti', 'Husky', 'Moufle', 'Glaçon', 'Phoque', 'Blizzard', 'Renard', 'Traîneau', 'Harfang'];

export class Game {
  /** send(joueur, message) envoie à un joueur connecté. */
  constructor(send) {
    this.send = send; this.t = 0; this.players = []; this.opt = defaults(); this.nextN = 1; this.dirty = true;
    this.phase = 'lobby'; this.bodies = []; this.doors = {}; this.doorCd = {}; this.sab = null; this.snapAt = 0; this.stop = -1; this.riding = true;
  }

  // ── Joueurs ──
  get map() { const m = MAPS[this.opt.map]; return m.legs && !this.riding ? m.legs[this.stop] : m; }
  /** Carte du train : on s'arrête de région en région, et les réunions ont lieu à bord. */
  get train() { return !!MAPS[this.opt.map].legs; }
  get humans() { return this.players.filter((p) => !p.bot && p.on); }
  get active() { return this.players.filter((p) => !p.spec && !p.gone); }
  living(role) { return this.active.filter((p) => p.alive && (role === undefined || p.killer === role)); }
  byN(n) { return this.players.find((p) => p.n === n); }
  get host() { return this.humans[0]; }

  add(user) {
    const old = this.players.find((p) => p.id === user.id);
    if (old) { old.on = true; old.name = user.name; this.dirty = true; return old; }
    if (this.players.length >= MAX_PLAYERS) {
      const b = this.phase === 'lobby' && this.players.find((p) => p.bot);
      if (!b) return null;
      this.players = this.players.filter((p) => p !== b);
    }
    const used = new Set(this.players.map((p) => p.color));
    const free = COLORS.map((_, i) => i).filter((i) => !used.has(i));
    const p = { id: user.id, name: user.name, bot: !!user.bot, n: this.nextN++, color: free[randomInt(free.length)], on: true, dir: 1, voice: 0, mic: false };
    [p.x, p.y] = this.map.seat(p.n % 12, 12);
    this.reset(p);
    if (this.phase !== 'lobby') { p.spec = true; p.alive = false; }
    this.players.push(p); this.dirty = true;
    return p;
  }
  reset(p) {
    Object.assign(p, { alive: true, killer: false, spec: false, gone: false, known: false, tasks: [], vent: null, kill: 0, calls: 0, vote: null, hold: null, vis: null, view: null, ai: {}, moveAt: this.t, opened: null });
  }
  leave(p) {
    p.on = false; p.voice = 0; p.hold = p.vis = p.view = null; p.offAt = this.t; this.dirty = true;
    if (this.phase === 'lobby' || p.spec) this.drop(p);
  }
  drop(p) {
    if (this.phase === 'lobby' || this.phase === 'end' || p.spec) this.players = this.players.filter((q) => q !== p);
    else { p.gone = true; p.alive = false; p.known = true; this.checkWin(); }
    this.dirty = true;
  }

  // ── Début et fin ──
  start() {
    const all = this.players;
    if (all.length < MIN_PLAYERS) return `Il faut au moins ${MIN_PLAYERS} joueurs (ajoute des bots pour essayer)`;
    all.forEach((p) => this.reset(p));
    const killers = pick(all, Math.min(this.opt.assassins, maxAssassins(all.length)));
    killers.forEach((p) => { p.killer = true; });
    const ids = (type) => Object.keys(this.map.tasks).filter((k) => this.map.tasks[k].type === type);
    const make = (id) => ({ id, step: 0, wait: 0, steps: this.map.tasks[id].steps(pick) });
    const common = pick(ids('common'), this.opt.common).map(make);
    const zones = this.train ? [0, 1, 2, 3] : null, T = this.map.tasks, shorts = () => (zones ? zones.flatMap((z) => pick(ids('short').filter((k) => T[k].zone === z), this.opt.short)) : pick(ids('short'), this.opt.short)); // train : des missions à chaque arrêt
    this.stop = -1; this.riding = true;
    for (const p of all) {
      p.tasks = [...common.map((t) => ({ ...t })), ...pick(ids('long'), this.opt.long).map(make), ...shorts().map(make)];
      p.kill = FIRST_KILL_CD;
    }
    this.bodies = []; this.doors = {}; this.doorCd = {}; this.sab = null; this.sabCd = FIRST_KILL_CD; this.emergencyAt = this.t + 6 + this.opt.emergencyCd;
    this.meeting = null; this.result = null; this.shownBar = 0;
    this.gather();
    this.go('reveal', 6);
  }
  gather() {
    const a = this.active;
    a.forEach((p, i) => { [p.x, p.y] = this.map.seat(i, a.length); p.vent = null; p.hold = p.vis = p.view = p.opened = null; p.tp = (p.tp || 0) + 1; p.moveAt = this.t; p.ai = {}; });
  }
  go(phase, secs) { this.phase = phase; this.until = secs ? this.t + secs : 0; this.dirty = true; }
  bar() {
    let done = 0, total = 0;
    for (const p of this.active) if (!p.killer) for (const t of p.tasks) { total += t.steps.length; done += t.step; }
    return total ? done / total : 0;
  }
  checkWin() {
    if (!['play', 'meeting', 'eject'].includes(this.phase)) return false;
    const k = this.living(true).length, c = this.living(false).length;
    if (!k) return this.end('crew', 'Tous les assassins sont éliminés');
    if (k >= c) return this.end('killers', 'Les assassins sont aussi nombreux que les équipiers');
    if (this.bar() >= 1) return this.end('crew', 'Toutes les missions sont terminées');
    return false;
  }
  end(winner, why) {
    this.result = { winner, why, roles: this.active.concat(this.players.filter((p) => p.gone)).map((p) => [p.n, p.name, p.color, p.killer]) };
    this.sab = null; this.doors = {}; this.meeting = null;
    this.go('end', 30);
    return true;
  }
  toLobby() {
    this.players = this.players.filter((p) => p.on && !p.gone);
    this.players.forEach((p) => this.reset(p));
    this.bodies = []; this.result = null; this.riding = true; this.stop = -1; this.gather(); this.go('lobby');
  }

  // ── Le train ──
  /** Arrivée à la gare suivante : chacun garde sa place à bord. */
  arrive() {
    this.riding = false; this.stop = (this.stop + 1) % 4; this.arrivedAt = this.t; this.departAt = this.t + this.opt.stop; this.boarding = false;
    for (const p of this.active) { p.ai = {}; p.moveAt = this.t; if (p.alive && !this.map.aboard(p.x, p.y)) this.sit(p); }
    this.go('play');
  }
  sit(p) { const i = this.active.indexOf(p); [p.x, p.y] = this.map.seat(i, this.active.length); p.tp = (p.tp || 0) + 1; p.moveAt = this.t; }
  /** Tout le monde remonte : ceux qui sont déjà à bord restent où ils sont. */
  board() {
    this.riding = true; this.sab = null; this.late = [];
    for (const p of this.active) { if (!this.map.aboard(p.x, p.y) || p.vent !== null || !p.alive) { if (p.alive && p.vent === null) this.late.push(p.n); this.sit(p); } p.vent = null; p.hold = p.vis = p.view = p.opened = null; p.ai = {}; p.moveAt = this.t; }
  }
  tickStop() {
    const all = this.living().every((p) => p.vent === null && this.map.aboard(p.x, p.y));
    if (all && !this.sab && this.t > this.arrivedAt + STOP_MIN) { if (!this.boarding) { this.boarding = true; this.beforeBoard = this.departAt; this.departAt = Math.min(this.departAt, this.t + BOARD); this.dirty = true; } } else if (this.boarding) { this.boarding = false; this.departAt = this.beforeBoard; this.dirty = true; }
    if (this.t >= this.departAt) this.meet(null, null);
  }

  // ── Réunions ──
  meet(p, body) {
    const lost = this.active.filter((q) => !q.alive && !q.known).map((q) => q.n);
    this.players.forEach((q) => { q.known = q.spec ? false : !q.alive; q.vote = null; });
    this.bodies = []; this.doors = {};
    if (this.sab && this.map.sabotages[this.sab.k].crisis) this.fixed();
    if (this.train) this.board(); else this.gather();
    this.shownBar = this.bar();
    const t = this.t + 4;
    this.meeting = { by: p ? p.n : 0, lost, late: this.train ? this.late : [], body: body ? body.n : null, voteAt: t + this.opt.discussion, endAt: t + this.opt.discussion + this.opt.voting, votes: null };
    this.go('meeting');
    this.living().filter((b) => b.bot).forEach((b) => botMeeting(this, b));
  }
  closeVote() {
    const m = this.meeting, count = new Map();
    for (const p of this.living()) if (p.vote !== null) count.set(p.vote, (count.get(p.vote) || 0) + 1);
    const top = Math.max(0, ...count.values()), first = [...count].filter(([, c]) => c === top).map(([n]) => n);
    const out = first.length === 1 && first[0] !== 0 ? this.byN(first[0]) : null;
    m.votes = this.living().map((p) => [this.opt.anonymous ? -1 : p.n, p.vote]);
    m.out = out?.alive ? out.n : null;
    m.tie = first.length > 1;
    m.resultAt = this.t + 6;
    this.dirty = true;
  }
  eject() {
    const m = this.meeting, out = m.out && this.byN(m.out);
    if (out) { out.alive = false; out.known = true; }
    this.ejected = { n: out?.n || 0, name: out?.name, color: out?.color, tie: m.tie, killer: this.opt.confirm && out ? out.killer : null, left: this.opt.confirm ? this.living(true).length : null };
    this.meeting = null;
    this.go('eject', this.train ? (out ? EJECT_SHOW : 5) : 7);
  }
  resume() {
    if (this.checkWin()) return;
    for (const p of this.players) p.kill = this.opt.killCd;
    this.sabCd = Math.max(this.sabCd, 10); this.emergencyAt = this.t + this.opt.emergencyCd;
    if (this.train) return this.arrive();
    this.gather();
    this.go('play');
  }

  // ── Sabotages ──
  sabotage(k) {
    if (this.sab || this.sabCd > 0) return 'Sabotage en recharge';
    const d = this.map.sabotages[k];
    this.sab = { k, endAt: d.crisis ? this.t + CRISIS : 0, done: {} };
    if (k === 'air') this.sab.code = String(randomInt(10000, 100000));
    if (k === 'lumiere') { this.sab.sw = Array.from({ length: 5 }, () => randomInt(2)); this.sab.sw[randomInt(5)] = 0; }
    this.dirty = true;
  }
  fixed() { this.sab = null; this.sabCd = SAB_CD; this.players.forEach((p) => { p.hold = null; }); this.dirty = true; }
  near(p, st) { return !!this.map.stations[st] && dist(p, this.map.stations[st]) <= this.map.reach(st) + .4; }

  // ── Actions des joueurs ──
  act(p, m) {
    const play = this.phase === 'play', alive = p.alive && !p.spec;
    switch (m.t) {
      case 'mv': return this.move(p, m);
      case 'opt': {
        if (p !== this.host || this.phase !== 'lobby') return;
        const v = cleanOption(m.k, m.v); if (v !== null && v !== this.opt[m.k]) { this.opt[m.k] = v; this.dirty = true; if (m.k === 'map') { this.riding = true; this.stop = -1; this.gather(); } } return;
      }
      case 'color':
        if (this.phase === 'lobby' && COLORS[m.c] && !this.players.some((q) => q.color === m.c)) { p.color = m.c; this.dirty = true; } return;
      case 'stairs': {
        const s = this.map.stairs[m.i];
        if (!s || !['play', 'lobby', 'end'].includes(this.phase) || p.vent !== null || this.t - (p.stairAt ?? -9) < .7 || dist(p, s) > 2) return;
        const o = this.map.stairs[s.to];
        p.x = o.x; p.y = o.y; p.tp = (p.tp || 0) + 1; p.moveAt = p.stairAt = this.t; p.hold = p.view = p.opened = p.vis = null; return;
      }
      case 'bot':
        if (p !== this.host || this.phase !== 'lobby') return;
        if (m.add) {
          if (this.players.length >= MAX_PLAYERS) return 'Le salon est plein';
          const name = BOTS.find((b) => !this.players.some((q) => q.name === b)) || 'Bot';
          this.add({ id: 'bot' + this.nextN, name, bot: true });
        } else { const b = this.players.findLast((q) => q.bot); if (b) this.drop(b); }
        return;
      case 'kick': { const q = this.byN(m.n); if (p === this.host && this.phase === 'lobby' && q && q !== p) { if (!q.bot) this.send(q, { t: 'kicked' }); this.drop(q); } return; }
      case 'start': if (p === this.host && this.phase === 'lobby') return this.start(); return;
      case 'again': if (p === this.host && this.phase === 'end') this.toLobby(); return;
      case 'voice': if (m.on) { p.voice = ++this.voiceSeq || (this.voiceSeq = 1); p.mic = !!m.mic; } else p.voice = 0; this.dirty = true; return;
      case 'mic': p.mic = !!m.on; this.dirty = true; return;
      case 'chat': return this.chat(p, m);
      case 'vote': {
        if (this.phase !== 'meeting' || !alive || p.vote !== null || this.meeting.votes || this.t < this.meeting.voteAt) return;
        const q = this.byN(m.n);
        if (m.n !== 0 && !(q?.alive && !q.spec)) return;
        p.vote = m.n; this.dirty = true; return;
      }
    }
    if (!play || p.spec || p.gone) return;
    switch (m.t) {
      case 'kill': return this.doKill(p, this.byN(m.n));
      case 'report': {
        if (!alive || p.vent !== null) return;
        const b = this.bodies.find((c) => dist(c, p) < 2.6 && this.map.sight(p.x, p.y, c.x, c.y, this.doors));
        if (b) this.meet(p, b); return;
      }
      case 'button':
        if (!alive || p.vent !== null || !this.near(p, 'bouton')) return;
        if (this.sab) return 'Bouton bloqué pendant un sabotage';
        if (this.t < this.emergencyAt) return `Bouton disponible dans ${Math.ceil(this.emergencyAt - this.t)} s`;
        if (p.calls >= this.opt.meetings) return 'Tu as utilisé toutes tes réunions';
        p.calls++; this.meet(p, null); return;
      case 'vent': {
        if (!alive || !p.killer) return;
        if (p.vent === null) {
          const v = this.map.vents.find((q) => dist(q, p) < 1.3);
          if (!v) return;
          p.vent = v.i; p.x = v.x; p.y = v.y;
        } else if (Number.isInteger(m.to)) {
          if (!this.map.vents[p.vent].to.includes(m.to)) return;
          p.vent = m.to; p.x = this.map.vents[m.to].x; p.y = this.map.vents[m.to].y;
        } else p.vent = null;
        p.tp = (p.tp || 0) + 1; p.moveAt = this.t; return;
      }
      case 'sab': if (p.killer && Object.hasOwn(this.map.sabotages, m.k)) return this.sabotage(m.k); return;
      case 'door':
        if (!p.killer || !Object.hasOwn(this.map.doors, m.k) || this.sab) return;
        if (this.doorCd[m.k] > this.t) return 'Portes en recharge';
        this.doors[m.k] = this.t + DOOR_TIME; this.doorCd[m.k] = this.t + SAB_CD; this.dirty = true; return;
      case 'hold': p.hold = alive && this.sab?.k === 'chaudiere' && ['vanne1', 'vanne2'].includes(m.st) && this.near(p, m.st) ? m.st : null; return;
      case 'fix': {
        const s = this.sab;
        if (!s || !alive || p.vent !== null || !this.map.sabotages[s.k].st.includes(m.st) || !this.near(p, m.st)) return;
        if (s.k === 'air') { if (m.code !== s.code) return 'Mauvais code'; s.done[m.st] = 1; this.dirty = true; if (s.done.code1 && s.done.code2) this.fixed(); }
        if (s.k === 'lumiere' && m.i >= 0 && m.i < 5 && Number.isInteger(m.i)) { s.sw[m.i] ^= 1; this.dirty = true; if (s.sw.every(Boolean)) this.fixed(); }
        if (s.k === 'radio') this.fixed();
        return;
      }
      case 'open': { // ouverture d'un mini-jeu
        const t = p.tasks[m.i], st = t?.steps[t.step];
        p.opened = null; p.vis = null;
        if (st && !p.killer && this.near(p, st[0])) { p.opened = { i: m.i, at: this.t }; if (alive && VISUAL.has(st[1]) && this.opt.visual) p.vis = st[1]; }
        return;
      }
      case 'close': p.opened = p.vis = null; return;
      case 'task': return this.doTask(p, m.i);
      case 'view': p.view = ['carte', 'cameras'].includes(m.k) && this.near(p, m.k) ? m.k : null; return;
    }
  }
  move(p, m) {
    if (!(['play', 'lobby', 'end'].includes(this.phase) || (this.train && this.phase === 'meeting')) || p.vent !== null || m.tp !== (p.tp || 0)) return;
    const x = Number(m.x) / 100, y = Number(m.y) / 100;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const dt = Math.min(1, this.t - p.moveAt), ghost = !p.alive, d = Math.hypot(x - p.x, y - p.y);
    const max = SPEED * this.opt.speed * 1.25 * dt + .5;
    const ok = d <= max && x > -3 && y > -3 && x < this.map.w + 3 && y < this.map.h + 3 && (ghost || (this.map.free(x, y, this.doors, p.x, p.y, .24) && this.map.sight(p.x, p.y, x, y)));
    if (!ok) { p.tp = (p.tp || 0) + 1; p.moveAt = this.t; return; } // ramené à sa dernière position valable
    if (d > .01) p.view = p.hold = null;
    if (Math.abs((x - y) - (p.x - p.y)) > .01) p.dir = x - y > p.x - p.y ? 1 : 0;
    p.x = x; p.y = y; p.moveAt = this.t - Math.max(0, Math.min(.1, dt - d / (SPEED * this.opt.speed * 1.25)));
  }
  doKill(p, q) {
    if (!p.alive || !p.killer || p.vent !== null || p.kill > 0 || !q?.alive || q.spec || q.killer || q.vent !== null) return;
    if (dist(p, q) > KILL_DIST[this.opt.killDist] + .4 || !this.map.sight(p.x, p.y, q.x, q.y, this.doors)) return;
    q.alive = false; q.hold = q.vis = q.view = q.opened = null;
    this.bodies.push({ n: q.n, x: q.x, y: q.y, color: q.color, at: this.t });
    p.x = q.x; p.y = q.y; p.tp = (p.tp || 0) + 1; p.kill = this.opt.killCd;
    this.send(q, { t: 'killed', by: p.n });
    this.dirty = true;
    this.checkWin();
  }
  doTask(p, i) {
    const t = p.tasks[i], st = t?.steps[t.step];
    if (!st || p.killer || !this.near(p, st[0]) || p.opened?.i !== i) return;
    if (this.t - p.opened.at < (MIN_TIME[st[1]] || .4) || t.wait > this.t) return;
    t.step++; p.opened = p.vis = null;
    if (st[1] === 'lancer') t.wait = this.t + SAMPLE_WAIT;
    this.dirty = true;
    this.checkWin();
  }
  chat(p, m) {
    const text = String(m.m || '').replace(/[\p{C}]/gu, ' ').trim().slice(0, 200), ghost = !p.alive && this.phase !== 'lobby' && this.phase !== 'end';
    if (!text || (p.alive && (this.phase === 'play' || this.phase === 'reveal' || this.phase === 'eject'))) return;
    if (this.t - (p.chatAt ?? -9) < .7) return 'Doucement !';
    p.chatAt = this.t;
    this.humans.forEach((q) => { if (!ghost || !q.alive) this.send(q, { t: 'chat', n: p.n, name: p.name, color: p.color, m: text, ghost }); });
  }

  // ── Horloge ──
  tick(dt) {
    this.t += dt;
    for (const p of [...this.players]) if (!p.on && !p.gone && this.t - p.offAt > 25) this.drop(p); // 25 s pour se reconnecter
    if (this.phase === 'reveal' && this.t >= this.until) { if (this.train) this.arrive(); else this.go('play'); }
    else if (this.phase === 'play') this.tickPlay(dt);
    else if (this.phase === 'meeting') {
      const m = this.meeting; if (this.train) for (const b of this.living()) if (b.bot) botRide(this, b, dt);
      if (m.votes) { if (this.t >= m.resultAt) this.eject(); }
      else {
        for (const b of this.living()) if (b.bot && b.ai.voteAt && this.t >= b.ai.voteAt) { this.act(b, { t: 'vote', n: b.ai.vote }); if (b.vote !== null) b.ai.voteAt = 0; }
        for (const b of this.living()) if (b.bot && b.ai.say && this.t >= b.ai.sayAt) { this.chat(b, { m: b.ai.say }); b.ai.say = null; }
        if (this.t >= m.endAt || this.living().every((p) => p.vote !== null || !p.on)) this.closeVote();
      }
    } else if (this.phase === 'eject' && this.t >= this.until) this.resume();
    else if (this.phase === 'end' && this.t >= this.until) this.toLobby();
    if (this.dirty) { this.dirty = false; this.humans.forEach((p) => this.send(p, this.state(p))); }
    if (this.t >= this.snapAt) { this.snapAt = this.t + 1 / 14; this.humans.forEach((p) => this.snap(p)); }
  }
  tickPlay(dt) {
    for (const p of this.players) if (p.killer && p.vent === null) p.kill = Math.max(0, p.kill - dt);
    if (!this.sab) this.sabCd = Math.max(0, this.sabCd - dt);
    for (const k in this.doors) if (this.t >= this.doors[k]) { delete this.doors[k]; this.dirty = true; }
    const s = this.sab;
    if (s?.k === 'chaudiere') {
      const h = new Set(this.living().map((p) => p.hold));
      const key = `${+h.has('vanne1')}${+h.has('vanne2')}`;
      if (key === '11') this.fixed(); else if (s.key !== key) { s.key = key; s.done = { vanne1: +key[0], vanne2: +key[1] }; this.dirty = true; }
    }
    if (this.sab?.endAt && this.t >= this.sab.endAt) return this.end('killers', this.map.sabotages[this.sab.k].name + ' : personne n’a réparé à temps');
    for (const p of this.living()) { if (p.bot) botTick(this, p, dt); if (this.phase !== 'play') return; }
    if (this.train) this.tickStop();
  }

  // ── Ce que voit chaque joueur ──
  vision(p, dark = this.sab?.k === 'lumiere') { return VISION * (p.killer ? this.opt.killerVision : this.opt.crewVision * (dark ? LIGHTS_OUT : 1)); }
  sees(p, o) {
    if (!p.alive || this.phase !== 'play') return true;
    return dist(p, o) <= this.vision(p) + .3 && this.map.sight(p.x, p.y, o.x, o.y, this.doors);
  }
  /** Volume 0 à 100 de q dans les oreilles de p : on n'entend que les gens en vue, de plus en plus fort en s'approchant. Une panne de courant ne change pas la portée. */
  hear(p, q) {
    if (this.phase !== 'lobby' && this.phase !== 'end' && p.alive && !q.alive) return 0; // les vivants n'entendent jamais les morts
    if (this.phase !== 'play' && this.phase !== 'lobby') return 100; // réunion et écrans : tout le monde s'entend
    const fog = this.phase === 'play' && p.alive, range = fog ? Math.min(HEAR, this.vision(p, false)) : HEAR, d = dist(p, q);
    if (d >= range || !this.visible(p, q) || (fog && !this.map.sight(p.x, p.y, q.x, q.y, this.doors))) return 0;
    const k = Math.min(1, (range - d) / Math.max(.1, range - HEAR_FULL));
    return Math.max(4, Math.round(k * k * 100));
  }
  /** Un joueur caché dans un conduit n'est vu que par les fantômes et par un assassin lui aussi dans un conduit. */
  visible(p, q) { return q.vent === null || !p.alive || (p.vent !== null && p.killer && q.killer); }
  snap(p) {
    const r = (v) => Math.round(v * 100), flat = (q) => [q.n, r(q.x), r(q.y), q.dir | (q.alive ? 0 : 2) | (q.vis ? 4 : 0) | (q.vent !== null ? 8 : 0), q.vis || 0];
    const others = this.players.filter((q) => q !== p && !q.gone && (q.on || q.alive));
    const shown = others.filter((q) => (q.alive || !p.alive) && this.visible(p, q) && this.sees(p, q));
    const s = { t: 's', p: shown.map(flat), b: this.bodies.filter((b) => this.sees(p, b)).map((b) => [b.n, r(b.x), r(b.y), b.color]), tp: p.tp || 0, v: {} };
    if (p.sentTp !== s.tp || !p.sentFull) s.me = [r(p.x), r(p.y)];
    if (p.voice) for (const q of others) if (q.voice && q.on) { const v = this.hear(p, q); if (v) s.v[q.n] = Math.round(v / 4) * 4; }
    if (p.killer) { s.k = Math.ceil(p.kill); s.sc = Math.ceil(this.sabCd || 0); s.vent = p.vent; }
    if (p.view && this.sab?.k !== 'radio') {
      if (p.view === 'carte') { s.adm = {}; for (const q of this.living().concat(this.bodies)) { const k = this.map.roomAt(q.x, q.y); if (k) s.adm[k] = (s.adm[k] || 0) + 1; } }
      else s.cam = this.living().filter((q) => q.vent === null && this.map.cams.some(([x, y]) => Math.hypot(q.x - x, q.y - y) < CAM_R)).map(flat);
    }
    if (this.players.some((q) => q.view === 'cameras')) s.rec = 1;
    const str = JSON.stringify(s);
    if (str === p.lastSnap && p.sentFull) return;
    p.lastSnap = s.me ? null : str; p.sentTp = s.tp; p.sentFull = true;
    this.send(p, s);
  }
  state(p) {
    const left = (t) => Math.max(0, Math.round((t - this.t) * 10) / 10), m = this.meeting, dead = !p.alive, secret = ['play', 'meeting', 'eject', 'reveal'].includes(this.phase);
    const o = {
      t: 'g', phase: this.phase, you: p.n, host: this.host?.n, opt: this.opt, left: this.until ? left(this.until) : 0,
      alive: p.alive, spec: p.spec, killer: p.killer, calls: this.opt.meetings - p.calls,
      mates: p.killer && secret ? this.active.filter((q) => q.killer).map((q) => q.n) : [],
      players: this.players.map((q) => ({ n: q.n, name: q.name, color: q.color, bot: q.bot, on: q.on, spec: q.spec, dead: !secret ? false : dead ? !q.alive : q.known, voice: q.on ? q.voice : 0, mic: q.mic, voted: !!m && q.vote !== null })),
      tasks: p.tasks.map((t) => ({ id: t.id, step: t.step, steps: t.steps, wait: left(t.wait) })),
      bar: this.phase === 'lobby' || this.opt.bar === 2 ? null : this.opt.bar === 1 ? this.shownBar : this.bar(),
      doors: Object.keys(this.doors), sab: this.sab && { k: this.sab.k, left: this.sab.endAt ? left(this.sab.endAt) : 0, done: this.sab.done, code: this.sab.code, sw: this.sab.sw },
    };
    if (this.train) o.train = { riding: this.riding, stop: this.stop, next: (this.stop + 1) % 4, out: this.riding || this.phase !== 'play' ? 0 : left(this.departAt), boarding: !!this.boarding };
    if (m) o.meeting = { lost: m.lost, late: m.late, by: m.by, body: m.body, voteIn: left(m.voteAt), endIn: left(m.endAt), votes: m.votes, out: m.out, mine: p.vote };
    if (this.phase === 'eject') o.ejected = this.ejected;
    if (this.phase === 'end') o.result = { ...this.result, won: p.spec ? null : (this.result.winner === 'killers') === p.killer };
    if (this.phase === 'reveal') o.killers = Math.max(1, this.living(true).length);
    return o;
  }
}
