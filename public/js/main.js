// Client : connexion, déplacement, boucle d'affichage et interface.
import { MAPS } from '/shared/map.js';
import { OPTIONS, COLORS, SPEED, VISION, LIGHTS_OUT, KILL_DIST, MIN_TIME, MIN_PLAYERS, MAX_PLAYERS, maxAssassins } from '/shared/rules.js';
import { M, setMap, prepare, setQuality, scene, vision, backdrop, pins, questLayer, unproject, drawMap, portrait, mapPos } from './render.js';
import { iso } from './draw.js';
import * as Q from './quests.js';
import { GAMES as BASE_GAMES, FIX_GAME } from './tasks.js';
import { GAMES as MANOR_GAMES } from './tasks-manoir.js';
import { GAMES as GANJA_GAMES } from './tasks-ganja.js';
import { GAMES as TRAIN_GAMES } from './tasks-train.js';
import { trip, cutscene, CUES } from './art-train.js';
import { life, speak, where } from './art-ganja.js';
import { Voice } from './voice.js';
import { audio, sfx } from './audio.js';

const GAMES = { ...BASE_GAMES, ...MANOR_GAMES, ...GANJA_GAMES, ...TRAIN_GAMES };
const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter((k) => k !== null && k !== undefined && k !== false)); return e; };
const qs = new URLSearchParams(location.search), touch = matchMedia('(pointer: coarse)').matches;
const store = { get(k) { try { return localStorage.getItem('np_' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('np_' + k, v); } catch { /* stockage bloqué */ } } };

for (const k of ['found', 'met']) try { JSON.parse(store.get(k) || '[]').forEach((v) => life[k].add(v)); } catch { /* carnet illisible */ }
let ws = null, G = null, gAt = 0, room = '', stopped = false, snap = {}, tp = -1, dead = false;
const me = { x: 28.5, y: 9.5, dir: 1, moving: false }, ents = new Map();
let bodies = [], fadeAt = -9;
const send = (m) => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); };
const voice = new Voice(send);
const now = () => performance.now() / 1000;
const since = () => now() - gAt; // secondes depuis le dernier état reçu
const left = (v) => Math.max(0, v - since());
const P = (n) => G?.players.find((p) => p.n === n);
const doors = () => Object.fromEntries((G?.doors || []).map((d) => [d, 1]));
function toast(t) { $('toast').textContent = t; $('toast').classList.add('show'); clearTimeout(toast.id); toast.id = setTimeout(() => $('toast').classList.remove('show'), 2800); }

Q.init({ saved: store.get('quests'), onSave: (s) => { store.set('quests', s); questList(); }, onEvent: (k, q) => {
  if (k === 'line') sfx.note(Math.floor(Math.random() * 8)); else if (k === 'left') toast('Tu es parti trop loin : reviens lui parler');
  else { sfx.done(); toast(k === 'start' ? 'Nouvelle quête : ' + q.name : k === 'end' ? `Quête terminée : ${q.name} (${Q.finished()}/${Q.QUESTS.length})` : 'Suite : ' + q.steps[Q.state(q)].go); }
  store.set('met', JSON.stringify([...life.met]));
} });

// ── Accueil ──
$('name').value = store.get('name') || '';
const invited = (qs.get('salon') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
if (invited) { $('code').value = invited; $('create').textContent = 'Rejoindre la partie ' + invited; document.querySelector('.joinrow').hidden = true; }
const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');
document.querySelector('.homebox').onsubmit = (e) => { e.preventDefault(); enter(invited || newCode()); };
$('join').onclick = () => { const c = $('code').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length < 3) return toast('Entre le code donné par ton ami'); if ($('name').reportValidity()) enter(c); };
let guest = store.get('guest');
if (!guest || qs.has('nouveau')) { guest = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join(''); if (!qs.has('nouveau')) store.set('guest', guest); }

async function enter(code) {
  room = code; const name = $('name').value.trim(); store.set('name', name);
  $('create').disabled = $('join').disabled = true; audio().resume?.();
  history.replaceState(null, '', '?salon=' + code + (qs.has('nouveau') ? '&nouveau' : ''));
  open(name);
  const { ice } = await fetch('/api/config').then((r) => r.json()).catch(() => ({ ice: [] }));
  if (!await voice.start(ice)) toast(voice.error);
  if (G) voice.announce();
}
let tries = 0;
function open(name) {
  ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`);
  let first = true;
  ws.onopen = () => { send({ t: 'join', guest, name, room }); tp = -1; };
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.t === 'g') { state(m); if (first) { first = false; tries = 0; voice.announce(); } }
    else if (m.t === 's') snapshot(m);
    else if (m.t === 'rtc') voice.signal(m.from, m.d);
    else if (m.t === 'chat') chat(m);
    else if (m.t === 'killed') killed(m.by);
    else if (m.t === 'err') { toast(m.msg); if (m.fatal) { stopped = true; setTimeout(() => location.assign('/'), 2500); } }
    else if (m.t === 'kicked') { stopped = true; toast('Tu as été retiré du salon'); setTimeout(() => location.assign('/'), 2000); }
  };
  ws.onclose = (e) => {
    if (stopped) return;
    if (e.code === 4001) { stopped = true; return toast('Le jeu est ouvert dans une autre fenêtre'); }
    toast('Connexion perdue, nouvelle tentative…'); setTimeout(() => open(name), Math.min(5000, 600 * 2 ** tries++));
  };
}

// ── Le train ──
const region = (i) => MAPS[G.opt.map].legs[i];
const aboard = () => !!G.train && M.aboard(me.x, me.y);
/** Réunion à bord : on peut marcher pendant qu'on discute. */
const riding = () => !!G?.train && G.phase === 'meeting';
let cut = null, whistled = false;
function rails(old) {
  const T = G.train; if (!T) return; const start = T.riding && (!old?.train || !old.train.riding || (trip.tour && G.phase !== 'lobby'));
  trip.tour = T.stop < 0 && G.phase === 'lobby'; if (start) trip.t0 = now(); trip.next = T.next; trip.from = T.stop < 0 ? 3 : T.stop;
  if (!T.riding && old?.train?.riding !== false) { whistled = false; toast('Arrêt : ' + M.region); }
  if (T.riding && G.phase !== 'lobby') setTimeout(() => { if (G?.train?.riding) prepare(region(G.train.next)); }, 900);
}
/** Compte à rebours du départ, en haut de l'écran. */
function departure() {
  const T = G.train, on = !!T && G.phase === 'play'; if ($('depart').hidden === on) $('depart').hidden = !on; if (!on) return;
  const s = Math.ceil(left(T.out)), late = s <= 20 && !aboard() && !dead; if (s <= 15 && !whistled) { whistled = true; sfx.whistle(); }
  $('depart').className = (late ? 'late' : '') + (G.sab ? ' low' : ''); $('depart').firstElementChild.textContent = `Départ dans ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  $('depart').lastElementChild.textContent = late ? 'Remonte dans le train !' : T.boarding ? 'Tout le monde est à bord' : `${M.region}, puis ${region(T.next).region}`;
}

// ── Messages du serveur ──
function state(m) {
  const old = G; G = m; gAt = now(); dead = !m.alive;
  const before = M, at = MAPS[m.opt.map]; if (setMap(m.train && !m.train.riding ? at.legs[m.train.stop] : at)) { if (before.id !== M.id) ents.clear(); bodies = []; } rails(old);
  voice.sync(m.you, m.players);
  if (!old) { $('home').hidden = true; $('hud').hidden = false; }
  if (old?.phase !== m.phase) {
    closeModal(); over.hidden = true;
    if (m.phase === 'reveal') { reveal(); ents.clear(); bodies = []; $('log').replaceChildren(); }
    if (m.phase === 'meeting') { picked = null; if (m.train && !m.meeting.by) sfx.whistle(); else sfx.meeting(); }
    if (m.phase === 'eject') ejected();
    if (m.phase === 'end') ending();
  }
  if (m.sab && !old?.sab && m.killer === false) sfx.alarm();
  if (modal?.sab && (!m.sab || m.sab.k !== modal.sab)) { sfx.done(); closeModal(); }
  if (modal?.map) modal.map();
  lobby(); meeting(); hud(true); placeChat();
}
function snapshot(m) {
  snap = m;
  if (m.me) { if (M.legs ? Math.hypot(me.x - m.me[0] / 100, me.y - m.me[1] / 100) > 6 : M.floorOf(me.x, me.y) !== M.floorOf(m.me[0] / 100, m.me[1] / 100)) fadeAt = now(); me.x = m.me[0] / 100; me.y = m.me[1] / 100; if (modal && !modal.map && tp !== -1) closeModal(); tp = m.tp; }
  const seen = new Set();
  for (const [n, x, y, f, vis] of m.p) {
    seen.add(n); const e = ents.get(n) || { n, x: x / 100, y: y / 100, alpha: 0 }; ents.set(n, e);
    Object.assign(e, { tx: x / 100, ty: y / 100, dir: f & 1, ghost: !!(f & 2), vent: !!(f & 8), vis: vis || null, gone: false });
    if (Math.hypot(e.tx - e.x, e.ty - e.y) > 3) { e.x = e.tx; e.y = e.ty; }
  }
  for (const [n, e] of ents) if (!seen.has(n)) e.gone = true;
  bodies = m.b.map(([n, x, y, color]) => ({ n, x: x / 100, y: y / 100, color }));
  voice.volumes(m.v);
}

// ── Entrées ──
const keys = new Set(); let stick = null;
const typing = () => /INPUT|SELECT/.test(document.activeElement?.tagName) && document.activeElement.type !== 'range';
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') return closeModal();
  if (typing() || !G || e.ctrlKey || e.metaKey || e.altKey) return;
  keys.add(e.code); if (e.code.startsWith('Arrow')) e.preventDefault(); if (e.repeat) return;
  if (e.key.toLowerCase() === 'f' && ($('bKill').hidden || $('bKill').disabled)) return quest()?.go(); // F valide aussi les quêtes, sauf quand il sert à tuer
  const a = { e: 'bUse', r: 'bRep', f: 'bKill', v: 'bVent', c: 'bSab', m: 'bMap', b: 'bMic', j: 'bQuest' }[e.key.toLowerCase()];
  if (a && !$(a).hidden && !$(a).disabled && !$('hud').hidden) { if (modal && (a === 'bUse' || a === 'bMap' || a === 'bSab' || a === 'bQuest')) closeModal(); else $(a).click(); }
});
addEventListener('keyup', (e) => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
const cv = $('game'); let tapAt = null;
const zoomNow = () => Math.max(W / 1090, H / 600);
const questing = () => !!G && M.id === 'ganja' && !modal && (G.phase === 'lobby' || (G.phase === 'play' && snap.vent == null));
/** Quête à portée : parler, regarder un objet, ou passer à la phrase suivante. */
const quest = () => (questing() ? Q.action(me.x, me.y, now()) : null);
function tap(e, mouse) { if (questing()) Q.click(...unproject(e.clientX, e.clientY, W, H, zoomNow(), me.x, me.y), iso, me.x, me.y, now(), mouse); }
cv.onpointerdown = (e) => { document.activeElement?.blur(); if (e.pointerType === 'mouse' && !touch) return void tap(e, true); tapAt = { x: e.clientX, y: e.clientY, t: now() }; cv.setPointerCapture(e.pointerId); stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; $('stick').hidden = false; $('stick').style.left = e.clientX + 'px'; $('stick').style.top = e.clientY + 'px'; };
cv.onpointermove = (e) => { if (stick?.id !== e.pointerId) return; let x = (e.clientX - stick.x) / 46, y = (e.clientY - stick.y) / 46; const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; } stick.dx = x; stick.dy = y; $('stick').firstElementChild.style.transform = `translate(${x * 40}px,${y * 40}px)`; };
cv.onpointerup = cv.onpointercancel = (e) => { if (e?.type === 'pointerup' && tapAt && now() - tapAt.t < .3 && Math.hypot(e.clientX - tapAt.x, e.clientY - tapAt.y) < 12) tap(e, false); tapAt = null; stick = null; $('stick').hidden = true; $('stick').firstElementChild.style.transform = ''; };

const canMove = () => G && (['play', 'lobby', 'end'].includes(G.phase) || riding()) && !modal && (snap.vent === null || snap.vent === undefined);
let sentAt = 0, lastSent = '';
function movement(dt) {
  const k = (...c) => c.some((x) => keys.has(x));
  let sx = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft'), sy = k('KeyS', 'ArrowDown') - k('KeyW', 'ArrowUp');
  if (stick) { sx = stick.dx; sy = stick.dy; }
  me.moving = false;
  if (canMove() && Math.hypot(sx, sy) > .15) {
    const d = Math.hypot(sx, sy), wx = (sx + sy) / Math.SQRT2 / Math.max(1, d), wy = (sy - sx) / Math.SQRT2 / Math.max(1, d), v = SPEED * G.opt.speed * dt, ox = me.x, oy = me.y;
    if (dead) { const [a, b, c, e] = M.floors[M.floorOf(me.x, me.y)].rect; me.x = Math.max(a - 2, Math.min(c + 3, me.x + wx * v)); me.y = Math.max(b - 2, Math.min(e + 3, me.y + wy * v)); } else [me.x, me.y] = M.slide(me.x, me.y, wx * v, wy * v, doors());
    me.moving = Math.hypot(me.x - ox, me.y - oy) > v * .1; if (sx) me.dir = sx > 0 ? 1 : 0;
  }
  if (now() - sentAt > .05) { const s = `${Math.round(me.x * 100)},${Math.round(me.y * 100)},${tp}`; if (s !== lastSent && tp >= 0 && canMove()) { sentAt = now(); lastSent = s; send({ t: 'mv', x: Math.round(me.x * 100), y: Math.round(me.y * 100), tp }); } }
}

// ── Ce que le joueur peut faire ici ──
const near = (id) => Math.hypot(M.stations[id].x - me.x, M.stations[id].y - me.y) <= M.reach(id);
const todo = () => (G.killer || G.spec || (G.sab?.k === 'radio' && !dead) ? [] : G.tasks.map((t, i) => ({ t, i, s: t.steps[t.step] })).filter((o) => o.s && M.stations[o.s[0]]));
function usable() {
  if (modal) return null; const q = quest();
  const s = M.stairs.find((q) => Math.hypot(q.x - me.x, q.y - me.y) < 1.3), climb = s ? { label: s.dir > 0 ? 'Monter' : 'Descendre', go: () => { sfx.vent(); send({ t: 'stairs', i: s.i }); } } : null;
  if (G.phase !== 'play' || G.spec) return G.phase === 'play' || G.phase === 'lobby' || riding() ? climb || q || curious() : null;
  if (!dead && G.sab) for (const st of M.sabotages[G.sab.k].st) if (near(st) && !(G.sab.k === 'air' && G.sab.done[st])) return { label: 'Réparer', go: () => openFix(st) };
  const t = todo().filter((o) => near(o.s[0])).sort((a, b) => Math.hypot(M.stations[a.s[0]].x - me.x, M.stations[a.s[0]].y - me.y) - Math.hypot(M.stations[b.s[0]].x - me.x, M.stations[b.s[0]].y - me.y))[0];
  if (q && (!t || q.d < Math.hypot(M.stations[t.s[0]].x - me.x, M.stations[t.s[0]].y - me.y))) return q;
  if (t) return { label: 'Utiliser', go: () => openTask(t) };
  if (climb && snap.vent == null) return climb;
  if (near('carte')) return { label: 'Présences', go: () => openMap('carte') };
  if (near('cameras')) return { label: 'Caméras', go: openCams };
  if (!dead && near('bouton')) return { label: `Urgence (${G.calls})`, go: () => send({ t: 'button' }) };
  return snap.vent == null ? curious() : null;
}
/** Secrets à ramasser et habitants à qui parler : chacun les découvre pour soi. */
function curious() {
  const s = M.secrets?.find((q) => !life.found.has(q.name) && Math.hypot(q.x - me.x, q.y - me.y) < 1.5); if (s) return { label: 'Fouiller', go: () => openSecret(s) };
  let best = null, bd = 1.9; for (const n of M.npcs || []) { const [x, y] = where(n, now()), d = Math.hypot(x - me.x, y - me.y); if (d < bd) { best = n; bd = d; } }
  return best && { label: 'Parler', go: () => { sfx.note(Math.floor(Math.random() * 8)); speak(best, now()); store.set('met', JSON.stringify([...life.met])); } };
}
const notebook = () => `Secrets trouvés : ${M.secrets.filter((s) => life.found.has(s.name)).length}/${M.secrets.length}. Habitants rencontrés : ${M.npcs.filter((n) => life.met.has(n.id)).length}/${M.npcs.length}.`;
function openSecret(s) { life.found.add(s.name); store.set('found', JSON.stringify([...life.found])); const b = openModal('Secret découvert'); sfx.done(); b.append(el('div', { className: 'secret', textContent: s.icon }), el('h3', { textContent: s.name }), el('p', { className: 'tale', textContent: s.text }), el('p', { className: 'small', textContent: notebook() })); }
function target() {
  if (!G.killer || dead || G.phase !== 'play' || snap.vent !== null) return null;
  let best = null, bd = KILL_DIST[G.opt.killDist]; const d = doors();
  for (const e of ents.values()) { const q = Math.hypot(e.x - me.x, e.y - me.y); if (!e.gone && !e.ghost && !e.vent && !G.mates.includes(e.n) && q < bd && M.sight(me.x, me.y, e.x, e.y, d)) { best = e; bd = q; } }
  return best;
}
$('bUse').onclick = () => usable()?.go();
$('bRep').onclick = () => send({ t: 'report' });
$('bKill').onclick = () => { const t = target(); if (t) { send({ t: 'kill', n: t.n }); sfx.kill(); } };
$('bVent').onclick = () => { sfx.vent(); send({ t: 'vent' }); };
$('bSab').onclick = () => openMap('sabotage'); $('bMap').onclick = $('mini').onclick = () => openMap('plan'); $('bQuest').onclick = openQuests; $('bMic').onclick = () => { if (!voice.mic) toast(voice.error || 'Micro en attente'); voice.toggle(); hud(true); };
$('bGhost').onclick = () => { ghostChat = !ghostChat; placeChat(); };

let hudAt = 0;
function hud(force) {
  if (!G || (!force && now() - hudAt < .1)) return; hudAt = now();
  const play = G.phase === 'play', K = play && G.killer, show = (id, v) => { if ($(id).hidden === !!v) $(id).hidden = !v; };
  const isle = M.id === 'ganja' && (play || G.phase === 'lobby'), withQ = isle && Q.active().length > 0; show('left', (!['lobby', 'end'].includes(G.phase) && !(G.train && ['meeting', 'eject'].includes(G.phase))) || withQ); departure(); show('tasks', G.phase !== 'lobby'); show('quests', withQ); show('bQuest', isle); show('bar', G.bar !== null); if (G.bar !== null) $('bar').firstElementChild.style.width = G.bar * 100 + '%';
  const u = usable(), vent = K && !dead && (snap.vent !== null && snap.vent !== undefined || M.vents.some((v) => Math.hypot(v.x - me.x, v.y - me.y) < 1.2)), t = target();
  const set = (id, text, key) => { const s = text + '|' + key; if ($(id).dataset.s !== s) { $(id).dataset.s = s; $(id).replaceChildren(...(Array.isArray(text) ? [text[0], el('b', { textContent: text[1] })] : [text]), el('kbd', { textContent: key })); } };
  show('bUse', (play && !G.spec) || u); $('bUse').disabled = !u; set('bUse', u?.label || 'Utiliser', 'E');
  show('bRep', play && !dead); $('bRep').disabled = (snap.vent !== null && snap.vent !== undefined) || !bodies.some((b) => Math.hypot(b.x - me.x, b.y - me.y) < 2.5);
  show('bKill', K && !dead); $('bKill').disabled = !t || snap.k > 0; set('bKill', snap.k > 0 ? ['Tuer', snap.k] : 'Tuer', 'F');
  show('bVent', K && !dead); $('bVent').disabled = !vent; set('bVent', snap.vent !== null && snap.vent !== undefined ? 'Sortir' : 'Conduit', 'V'); show('bSab', K);
  const vk = K && snap.vent !== null && snap.vent !== undefined ? String(snap.vent) : ''; if ($('vents').dataset.k !== vk) { $('vents').dataset.k = vk; $('vents').replaceChildren(...(vk ? M.vents[vk].to.map((i) => el('button', { textContent: 'Vers ' + (M.rooms[M.roomAt(M.vents[i].x, M.vents[i].y)]?.[0] || 'Couloir'), onclick: () => { sfx.vent(); send({ t: 'vent', to: i }); } })) : [])); }
  const r = M.roomAt(me.x, me.y); $('place').textContent = play ? (r ? M.rooms[r][0] : M.cell(me.x, me.y) === 99 ? M.hall || 'Couloir' : 'Dehors') : '';
  const s = G.sab; show('alert', play && s); if (s) { const d = M.sabotages[s.k]; $('alert').replaceChildren(d.name + (s.left ? ` : ${Math.ceil(left(s.left))} s` : ''), el('small', { textContent: d.help })); if (d.crisis && now() - (hud.beep || 0) > 1) { hud.beep = now(); sfx.alarm(); } }
  $('bMic').textContent = !voice.mic ? 'Pas de micro' : voice.muted ? 'Micro coupé' : 'Micro ouvert'; $('bMic').className = !voice.mic || voice.muted ? 'off' : voice.myLevel > .06 ? 'talk' : ''; show('bMap', play || G.phase === 'lobby');
  $('acts').style.right = $('top').style.right = G.phase === 'lobby' && !$('lobby').classList.contains('min') && innerWidth > 760 ? '362px' : ''; if (G.phase === 'lobby' && $('lobby').classList.contains('min')) $('top').style.right = '146px'; show('bGhost', dead && !['lobby', 'end', 'meeting', 'eject'].includes(G.phase));
  document.querySelectorAll('[data-n]').forEach((c) => c.classList.toggle('talk', voice.talking(+c.dataset.n)));
  show('mini', play); if (play) drawMap($('mini').firstElementChild, { me, color: P(G.you)?.color ?? 0, marks: marks(), mini: true, floor: M.floorOf(me.x, me.y) });
  if (G.phase === 'meeting') meetingClock();
  if (force) taskList();
  else if (G.tasks.some((q) => q.wait && since() < q.wait + 1)) taskList();
}
function taskList() {
  const box = $('tasks'); const line = (text, cls) => el('p', { textContent: text, className: cls || '' }); const out = [];
  if (G.spec) out.push(line('Partie en cours : tu joueras à la prochaine'));
  else { const hide = (t) => G.train && t.step < t.steps.length && M.stopOf[t.steps[t.step][0]][0] !== (G.train.riding ? G.train.next : G.train.stop); let away = 0; if (G.killer) out.push(line(dead ? 'Tu es mort, mais tu peux encore saboter' : 'Élimine les équipiers sans te faire prendre', 'red'), line('Fausses missions :')); else if (dead) out.push(line('Tu es mort : finis tes missions pour aider', 'red'));
    if (G.sab?.k === 'radio' && !G.killer && !dead) out.push(line(M.sabotages.radio.name + ' : missions illisibles', 'red'));
    else for (const t of G.tasks) { if (G.train && (hide(t) || t.step >= t.steps.length)) { away += hide(t) ? 1 : 0; continue; } const end = t.step >= t.steps.length, s = M.stations[(t.steps[t.step] || t.steps.at(-1))[0]], w = Math.ceil(left(t.wait)), n = t.steps.length; out.push(line(`${M.stopOf ? M.stopOf[t.steps[t.step][0]][1] : M.rooms[M.roomAt(s.x, s.y)][0]} : ${M.tasks[t.id].name}${n > 1 ? ` (${t.step}/${n})` : ''}${w && !end ? ` ${w} s` : ''}`, end ? 'ok' : t.step ? 'mid' : '')); } if (G.train && !(G.sab?.k === 'radio' && !G.killer && !dead)) { if (away === G.tasks.filter((t) => t.step < t.steps.length).length) out.push(line(away ? 'Plus rien à faire ici : remonte dans le train' : 'Toutes tes missions sont finies', 'ok')); if (away) out.push(line(`Aux autres arrêts : ${away} mission${away > 1 ? 's' : ''}`)); } }
  box.replaceChildren(...out);
}

function questList() { const l = Q.active(), n = innerHeight < 520 || innerWidth < 760 ? 1 : 3; $('quests').replaceChildren(...l.slice(-n).flatMap((q) => [el('b', { textContent: q.name }), el('p', { textContent: q.steps[Q.state(q)].go })]), ...(l.length > n ? [el('p', { className: 'small', textContent: `et ${l.length - n} autre${l.length - n > 1 ? 's' : ''} (bouton Quêtes)` })] : [])); }
function openQuests() {
  const b = openModal(`Quêtes : ${Q.finished()}/${Q.QUESTS.length} terminées`), name = (id) => M.npcs.find((n) => n.id === id).name;
  b.append(el('div', { className: 'qlist' }, ...[...Q.QUESTS].sort((a, c) => (Q.state(c) >= 0) - (Q.state(a) >= 0)).map((q) => { const s = Q.state(q), end = s === -1; return el('div', { className: 'qrow' + (end ? ' ok' : s >= 0 ? ' go' : '') }, el('span', { textContent: end ? 'Terminée' : s >= 0 ? `Étape ${s + 1}/${q.steps.length}` : 'À découvrir' }), el('b', { textContent: q.name }), el('p', { textContent: end ? `${name(q.giver)} te remercie.` : s >= 0 ? q.steps[s].go : `Parle à ${name(q.giver)} (cherche le « ? »)` })); })));
  if (Q.finished() || Q.active().length) { let sure = 0; const r = el('button', { textContent: 'Recommencer toutes les quêtes', onclick: () => { if (!sure++) { r.textContent = 'Sûr ? Clique encore pour tout effacer'; return; } Q.restart(); closeModal(); toast('Les quêtes repartent de zéro'); } }); b.append(r); }
}

// ── Fenêtres ──
let modal = null;
function closeModal() { if (!modal) return; const m = modal; modal = null; m.stop?.(); $('modal').hidden = true; send({ t: 'close' }); if (m.view) send({ t: 'view' }); }
function openModal(title, wide) { closeModal(); document.activeElement?.blur(); keys.clear(); cv.onpointerup(); $('modal').hidden = false; const p = $('modal').firstElementChild; p.classList.toggle('wide', !!wide); p.querySelector('h2').textContent = title; const b = p.querySelector('.body'); b.replaceChildren(); modal = {}; return b; }
document.querySelector('#modal .x').onclick = closeModal; $('modal').onclick = (e) => { if (e.target === $('modal')) closeModal(); };
function openTask({ t, i, s }) {
  const b = openModal(M.tasks[t.id].name), m = modal, t0 = now(), tale = M.tasks[t.id].tale?.[t.step]; send({ t: 'open', i });
  m.stop = GAMES[s[1]](b, () => { sfx.done(); setTimeout(() => { if (modal !== m) return; b.replaceChildren(el('p', { className: 'finish', textContent: 'Terminé !' }), ...(tale ? [el('p', { className: 'tale', textContent: tale })] : [])); send({ t: 'task', i }); setTimeout(() => { if (modal === m) closeModal(); }, tale ? 3200 : 650); }, Math.max(250, ((MIN_TIME[s[1]] || .4) + .2 - (now() - t0)) * 1000)); }, { wait: () => left(G.tasks[i]?.wait || 0) });
}
function openFix(st) { const b = openModal(M.sabotages[G.sab.k].name); modal.sab = G.sab.k; modal.stop = GAMES[FIX_GAME[st]](b, () => {}, { st, send, sab: () => G.sab }); }
/** Endroits où aller. Quand c'est à un autre étage, l'escalier à prendre est signalé aussi. */
function marks() {
  const list = [...todo().map((o) => ({ id: o.s[0], name: M.tasks[o.t.id].name })), ...(G.sab ? M.sabotages[G.sab.k].st.map((id) => ({ id, red: 1, name: 'À réparer' })) : [])], f = M.floorOf(me.x, me.y), up = {};
  for (const m of list) { const s = M.stations[m.id], g = M.floorOf(s.x, s.y); if (g !== f) { const k = Math.sign(g - f); up[k] = { at: M.stairs.find((q) => q.f === f && q.dir === k), name: k > 0 ? 'Monter' : 'Descendre', red: m.red || up[k]?.red }; } }
  if (G.train && !dead && !aboard() && (left(G.train.out) < 25 || (!list.length && !G.killer))) { const x = Math.abs(me.x - 12) < Math.abs(me.x - 24) ? 12 : 24; list.push({ at: { x, y: 7.2 }, name: 'Remonter dans le train', red: left(G.train.out) < 25 }); }
  return list.concat(Object.values(up).filter((m) => m.at));
}
function openMap(kind) {
  const adm = kind === 'carte', sab = kind === 'sabotage', b = openModal((adm ? 'Présences : ' : sab ? 'Saboter : ' : 'Plan : ') + M.name, true), w = el('div', { className: 'mapwrap' }), c = el('canvas'); let fl = M.floorOf(me.x, me.y); w.append(c);
  const tabs = el('div', { className: 'floors' }, ...M.floors.map((q, i) => el('button', { textContent: q.name, onclick: () => { fl = i; up(); } }))); if (M.floors.length > 1) b.append(tabs); b.append(w);
  if (adm) { send({ t: 'view', k: 'carte' }); modal.view = 1; b.append(el('p', { className: 'hint', textContent: 'Un point par personne, sans dire qui. Les corps comptent aussi.' })); }
  const btns = []; if (sab) {
    const at = (r, dy, text, f, cls) => { const [, x, y, rw, h] = M.rooms[r], q = el('button', { textContent: text, className: cls || '', onclick: () => { send(f); closeModal(); } }); const g = M.floorOf(x, y), [px, py] = mapPos(x + rw / 2, y + h / 2, g); q.style.left = px + '%'; q.style.top = `calc(${py}% + ${dy}px)`; w.append(q); btns.push([q, f, g]); };
    for (const [k, d] of Object.entries(M.sabotages)) at(d.room, 10, d.btn, { t: 'sab', k });
    for (const r in M.doors) at(r, -36, 'Fermer', { t: 'door', k: r }, 'door');
  }
  function up() { [...tabs.children].forEach((q, i) => q.classList.toggle('main', i === fl)); drawMap(c, { me, floor: fl, color: P(G.you).color, marks: adm ? [] : G.phase === 'play' ? marks() : [], counts: adm ? snap.adm || {} : null }); for (const [q, f, g] of btns) { q.hidden = g !== fl; q.disabled = !!G.sab || (f.t === 'sab' && snap.sc > 0); if (f.t === 'sab') { q.dataset.l ||= q.textContent; q.textContent = q.dataset.l + (snap.sc > 0 ? ` ${snap.sc}` : ''); } } if (adm && G.sab?.k === 'radio') $('modal').querySelector('h2').textContent = M.sabotages.radio.name + ' : pas de données'; }
  if (kind === 'plan' && M.secrets) b.append(el('p', { className: 'hint', textContent: notebook() }));
  up(); modal.map = up; const id = setInterval(up, 200); modal.stop = () => clearInterval(id);
}
function openCams() {
  const b = openModal('Caméras', true), g = el('div', { className: 'cams' }); b.append(g); send({ t: 'view', k: 'cameras' }); modal.view = 1;
  const cs = M.cams.map(([x, y, n]) => { const c = el('canvas', { width: 420, height: 230 }); g.append(el('figure', {}, c, el('figcaption', { textContent: n }))); return { x, y, c }; });
  const id = setInterval(() => { for (const q of cs) { const c = q.c.getContext('2d'); if (G.sab?.k === 'radio') { c.fillStyle = '#111a26'; c.fillRect(0, 0, 420, 230); c.fillStyle = '#a9bfd4'; c.textAlign = 'center'; c.font = '16px sans-serif'; c.fillText('Pas de signal', 210, 118); continue; } scene(c, 420, 230, 1, q.x, q.y, { t: now(), doors: G.doors, ents: (snap.cam || []).map(([n, x, y, f]) => ({ n, x: x / 100, y: y / 100, dir: f & 1, color: P(n)?.color || 0 })) }); } }, 100); modal.stop = () => clearInterval(id);
}

// ── Salon ──
let lobbyKey = '';
function lobby() {
  const L = $('lobby'); L.hidden = G.phase !== 'lobby'; if (L.hidden) { lobbyKey = ''; return; }
  const host = G.host === G.you, key = JSON.stringify([G.players, G.opt, G.host]); if (key === lobbyKey || L.contains(document.activeElement) && document.activeElement.tagName === 'SELECT' && lobbyKey === '') return; lobbyKey = key; const scroll = L.scrollTop;
  const fold = el('button', { className: 'fold', textContent: L.classList.contains('min') ? 'Ouvrir le salon' : 'Réduire', onclick: () => { L.classList.toggle('min'); lobbyKey = ''; lobby(); hud(true); } });
  const link = location.origin + '/?salon=' + room, copy = el('button', { textContent: 'Copier le lien', onclick: () => navigator.clipboard.writeText(link).then(() => toast('Lien copié, envoie-le à tes amis'), () => toast(link)) });
  const opts = el('div', { className: 'opts' }, el('h3', { textContent: 'Réglages' }));
  for (const [k, o] of Object.entries(OPTIONS)) {
    const vals = Array.isArray(o[2]) ? o[2] : Array.from({ length: Math.round((o[3] - o[2]) / o[4]) + 1 }, (_, i) => { const v = o[2] + i * o[4]; return [v, String(v).replace('.', ',') + o[5]]; });
    const cur = vals.find(([v]) => v === G.opt[k])?.[1] ?? G.opt[k]; let c;
    if (host) { c = el('select', { onchange: () => send({ t: 'opt', k, v: c.value }) }, ...vals.map(([v, t]) => el('option', { value: v, textContent: t, selected: v === G.opt[k] }))); } else c = el('b', { textContent: cur });
    opts.append(el('label', {}, o[0], c));
  }
  const n = G.players.length, mine = P(G.you).color, max = maxAssassins(n);
  L.replaceChildren(fold, el('div', { className: 'codebox' }, el('div', {}, el('span', { className: 'small', textContent: 'Code du salon' }), el('br'), el('strong', { textContent: room })), copy),
    el('div', { className: 'plist' }, el('h3', { textContent: `Joueurs ${n}/${MAX_PLAYERS}` }), ...G.players.map((p) => { const r = el('div', { className: 'prow' }, el('img', { src: portrait(p.color), alt: '' }), el('span', { textContent: p.name }), el('em', { textContent: p.n === G.host ? 'hôte' : p.bot ? 'bot' : p.voice ? (p.mic ? 'vocal' : 'muet') : 'sans vocal' }), host && p.n !== G.you && el('button', { textContent: 'Retirer', onclick: () => send({ t: 'kick', n: p.n }) })); r.dataset.n = p.n; return r; })),
    host && el('div', { className: 'two' }, el('button', { textContent: 'Ajouter un bot', disabled: n >= MAX_PLAYERS, onclick: () => send({ t: 'bot', add: 1 }) }), el('button', { textContent: 'Enlever un bot', disabled: !G.players.some((p) => p.bot), onclick: () => send({ t: 'bot' }) })),
    el('div', { className: 'colors' }, ...COLORS.map(([name, c], i) => { const b = el('button', { title: name, ariaLabel: name, disabled: G.players.some((p) => p.color === i), className: i === mine ? 'me' : '', onclick: () => send({ t: 'color', c: i }) }); b.style.background = c; return b; })),
    opts, el('div', { className: 'go' }, G.opt.assassins > max && el('p', { className: 'small', textContent: `À ${n} joueurs, ${max} assassin${max > 1 ? 's' : ''} au maximum` }), host ? el('button', { className: 'main', textContent: n < MIN_PLAYERS ? `Il manque ${MIN_PLAYERS - n} joueur${MIN_PLAYERS - n > 1 ? 's' : ''}` : 'Lancer la partie', disabled: n < MIN_PLAYERS, onclick: () => send({ t: 'start' }) }) : el('p', { textContent: 'En attente de l’hôte…' })));
  L.scrollTop = scroll;
}

// ── Réunion ──
let picked = null, clock = null, skipBtn = null, okBtn = null;
function meeting() {
  const M = $('meeting'), m = G.meeting; M.hidden = G.phase !== 'meeting'; if (M.hidden) { document.body.append($('chatbox')); M.replaceChildren(); M.className = 'screen'; return; }
  const say = $('say').firstElementChild, focused = document.activeElement === say; // garde le clavier pendant qu'on écrit
  document.body.append($('chatbox'));
  const by = P(m.by), body = m.body && P(m.body), can = () => !dead && m.mine === null && !m.votes && left(m.voteIn) <= 0, dots = (n) => el('div', { className: 'dots' }, ...(m.votes || []).filter((v) => v[1] === n).map(([w]) => { const i = el('i'); i.style.background = w < 0 ? '#9fb0c2' : COLORS[P(w)?.color ?? 7][1]; return i; }));
  clock = el('b'); okBtn = el('button', { className: 'main', textContent: 'Confirmer', hidden: true, onclick: () => { sfx.vote(); send({ t: 'vote', n: picked }); picked = null; } }); skipBtn = el('button', { textContent: 'Passer le vote', onclick: () => { if (can()) { picked = 0; mark(); } } });
  const cards = G.players.filter((p) => !p.spec).sort((a, b) => a.dead - b.dead).map((p) => { const c = el('button', { className: 'pc' + (p.dead ? ' dead' : '') + (G.mates.includes(p.n) ? ' mate' : ''), onclick: () => { if (can() && !p.dead) { picked = p.n; mark(); } } }, el('img', { src: portrait(p.color, p.dead), alt: '' }), el('div', {}, el('strong', { textContent: p.name + (p.n === G.you ? ' (toi)' : '') }), el('small', { className: p.voted ? 'voted' : '', textContent: p.dead ? 'Mort' : p.voted && !m.votes ? 'A voté' : p.n === m.by ? 'A lancé la réunion' : '' }), m.votes && dots(p.n))); c.dataset.n = p.n; return c; });
  const mark = () => { cards.forEach((c) => c.classList.toggle('sel', +c.dataset.n === picked)); skipBtn.classList.toggle('main', picked === 0); okBtn.hidden = picked === null; okBtn.textContent = picked === 0 ? 'Confirmer : passer' : 'Voter contre ' + (P(picked)?.name || ''); };
  if (G.train) return trainVote(M, m, cards, dots, mark, focused && say);
  M.replaceChildren(el('div', { className: 'mbox' }, el('div', { className: 'mleft' }, el('div', { className: 'mhead' }, el('h2', { textContent: body ? `${by?.name} a trouvé le corps de ${body.name}` : `${by?.name} a appelé une réunion d’urgence` }), clock), el('div', { className: 'cards' }, ...cards), el('div', { className: 'mfoot' }, skipBtn, m.votes && dots(0), okBtn)), el('div', { className: 'mchat' }, $('chatbox'))));
  if (focused) say.focus({ preventScroll: true });
  mark(); meetingClock();
}
/** À bord : un petit panneau sur le côté, pour continuer à se promener en discutant. */
function trainVote(box, m, cards, dots, mark, say) {
  const who = (l) => l.map((n) => P(n)?.name).filter(Boolean).join(', '), by = P(m.by), body = m.body && P(m.body), lost = m.lost.filter((n) => n !== m.body);
  box.className = 'screen ride'; box.replaceChildren(el('div', { className: 'mbox' }, el('div', { className: 'mhead' }, el('h2', { textContent: body ? `${by?.name} a trouvé le corps de ${body.name}` : by ? `${by.name} a tiré l’alarme` : 'En route : ' + region(G.train.next).region }), clock),
    lost.length ? el('p', { className: 'lost', textContent: (lost.length > 1 ? 'Ils ne sont jamais remontés : ' : 'N’est jamais remonté : ') + who(lost) }) : !body && el('p', { className: 'small', textContent: 'Tout le monde est là. Pour l’instant.' }), m.late.length > 0 && !by && el('p', { className: 'small', textContent: 'Rattrapé au vol : ' + who(m.late) }),
    el('div', { className: 'cards' }, ...cards), el('div', { className: 'mfoot' }, skipBtn, m.votes && dots(0), okBtn), $('chatbox')));
  if (say) say.focus({ preventScroll: true }); mark(); meetingClock();
}
function meetingClock() { const m = G.meeting; if (!m || !clock) return; if (G.train) $('meeting').classList.toggle('talking', left(m.voteIn) > 0 && !m.votes); const d = left(m.voteIn), v = left(m.endIn); clock.textContent = m.votes ? 'Résultat du vote' : d > 0 ? `Discussion : ${Math.ceil(d)} s` : `Vote : ${Math.ceil(v)} s`; skipBtn.disabled = dead || m.mine !== null || !!m.votes || d > 0; }

// ── Discussion écrite ──
let ghostChat = false;
function placeChat() { const c = $('chatbox'), m = G.phase === 'meeting', f = !m && ((G.phase === 'lobby' && innerWidth > 760) || (dead && ghostChat && G.phase === 'play')); c.hidden = !(m || f); c.classList.toggle('float', f); }
function chat(m) { const b = el('b', { textContent: m.name }); b.style.color = COLORS[m.color][1] === '#3e444d' ? '#93a0b0' : COLORS[m.color][1]; const l = $('log'); l.append(el('p', { className: m.ghost ? 'ghost' : '' }, b, m.m)); while (l.children.length > 120) l.firstChild.remove(); l.scrollTop = l.scrollHeight; if (m.ghost && $('chatbox').hidden) toast(m.name + ' (fantôme) : ' + m.m); }
$('say').onsubmit = (e) => { e.preventDefault(); const i = $('say').firstElementChild; if (i.value.trim()) send({ t: 'chat', m: i.value }); i.value = ''; };

// ── Grands écrans ──
const over = $('over');
const team = (list) => el('div', { className: 'team' }, ...list.map((p) => el('div', {}, el('img', { src: portrait(p.color), alt: '' }), p.name)));
function cover(clear, ...kids) { over.className = 'screen' + (clear ? ' clear' : ''); over.replaceChildren(el('div', { className: 'obox' }, ...kids)); over.hidden = false; }
function reveal() { sfx.reveal(); const k = G.killers; cover(false, G.spec ? el('h2', { textContent: 'Partie en cours' }) : el('h2', { className: G.killer ? 'killer' : 'crew', textContent: G.killer ? 'Assassin' : 'Équipier' }), el('p', { textContent: G.killer ? 'Élimine les équipiers. Sabote les lieux et utilise les passages secrets.' : `Finis tes missions. Il y a ${k} assassin${k > 1 ? 's' : ''} parmi vous.` }), team(G.killer ? G.players.filter((p) => G.mates.includes(p.n)) : G.players)); }
function ejected() { const e = G.ejected; cut = null;
  if (G.train && e.n) { // la petite vidéo, puis le résultat
    const c = cut = { at: now(), cue: 0, color: e.color, name: e.name, key: region(G.train.next).leg, n: e.n + G.train.next, crew: G.players.filter((p) => !p.dead && !p.spec && p.n !== e.n).map((p) => p.color) };
    setTimeout(() => { if (G.phase === 'eject' && cut === c) verdict(e); }, 6300); return;
  }
  verdict(e);
}
function verdict(e) { cover(!!G.train, G.train ? null :false, e.n ? el('img', { className: 'fly', src: portrait(e.color), alt: '' }) : null, el('h2', { textContent: e.n ? (e.killer === null ? `${e.name} a été ${M.ejected || (M.id === 'base' ? 'éjecté dans la neige' : 'jeté aux oubliettes')}` : e.killer ? `${e.name} était un assassin` : `${e.name} n’était pas un assassin`) : e.tie ? 'Égalité : personne n’est éjecté' : 'Personne n’est éjecté' }), e.left !== null && el('p', { textContent: `Il reste ${e.left} assassin${e.left > 1 ? 's' : ''}` })); if (G.train && e.n) over.classList.add('band'); }
function ending() { const r = G.result, k = r.roles.filter((x) => x[3]).map(([, name, color]) => ({ name, color })); (r.won ? sfx.done : sfx.reveal)(); cover(true, el('h2', { className: r.winner === 'crew' ? 'crew' : 'killer', textContent: r.won === null ? (r.winner === 'crew' ? 'Les équipiers gagnent' : 'Les assassins gagnent') : r.won ? 'Victoire' : 'Défaite' }), el('p', { textContent: r.why }), el('p', { textContent: k.length > 1 ? 'Les assassins étaient' : 'L’assassin était' }), team(k), G.host === G.you ? el('button', { className: 'main', textContent: 'Retour au salon', onclick: () => send({ t: 'again' }) }) : el('p', { className: 'small', textContent: 'Retour au salon dans quelques secondes' })); }
function killed(by) { closeModal(); sfx.kill(); const k = P(by); cover(true, el('h2', { className: 'killer', textContent: 'Tu es mort' }), team([k]), el('p', { textContent: `${k.name} t’a tué. Les vivants ne t’entendent plus. Finis tes missions en fantôme.` })); setTimeout(() => { if (G.phase === 'play') over.hidden = true; }, 3500); }

// ── Boucle d'affichage ──
let W = 0, H = 0, dpr = 1; const ctx = cv.getContext('2d');
function resize() { dpr = Math.min(devicePixelRatio || 1, touch ? 1.5 : 2); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; }
addEventListener('resize', resize); resize(); setQuality(touch ? 1.4 : 2); setMap(0);
let last = now(), seeR = 5;
function frame() {
  requestAnimationFrame(frame);
  const t = now(), dt = Math.min(.1, t - last); last = t;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); const zoom = zoomNow();
  if (!G) { scene(ctx, W, H, zoom, M.home[0] + Math.sin(t / 14) * M.home[2], M.home[1] + Math.cos(t / 11) * M.home[3], { t, ents: [] }); return; }
  movement(dt); if (M.id === 'ganja') Q.update(dt, t, me.x, me.y, questing());
  if (G.phase === 'eject' && cut) { const u = t - cut.at; while (CUES[cut.cue] && u > CUES[cut.cue][0]) sfx[CUES[cut.cue++][1]](); cutscene(ctx, W, H, u, cut, t); hud(); return; }
  const list = [];
  for (const [n, e] of ents) {
    const p = P(n); if (!p) { ents.delete(n); continue; }
    const k = Math.min(1, dt * 13), dx = e.tx - e.x, dy = e.ty - e.y; e.x += dx * k; e.y += dy * k; if (Math.hypot(dx, dy) > .06) e.mv = t; e.moving = t - (e.mv || 0) < .12;
    e.alpha = Math.max(0, Math.min(1, e.alpha + (e.gone ? -8 : 8) * dt)); if (e.gone && !e.alpha) { ents.delete(n); continue; }
    e.color = p.color; e.name = p.name; e.nameCol = G.mates.includes(n) ? '#ff8a80' : ''; e.talk = voice.talking(n); list.push({ ...e, alpha: e.alpha * (e.vent ? .5 : 1) });
  }
  const mine = P(G.you), inVent = snap.vent !== null && snap.vent !== undefined && G.phase === 'play';
  if (mine) list.push({ n: G.you, x: me.x, y: me.y, dir: me.dir, moving: me.moving, color: mine.color, name: mine.name, nameCol: G.mates.includes(G.you) ? '#ff8a80' : '#ffe57a', ghost: dead && G.phase !== 'lobby', talk: voice.talking(G.you), alpha: inVent ? .4 : 1 });
  const fog = G.phase === 'play' && !dead;
  scene(ctx, W, H, zoom, me.x, me.y, { t, late: fog, ents: list, bodies, doors: G.doors, marks: G.phase === 'play' ? marks() : [] });
  if (fog) { const r = VISION * (G.killer ? G.opt.killerVision : G.opt.crewVision * (G.sab?.k === 'lumiere' ? LIGHTS_OUT : 1)); seeR += (r - seeR) * Math.min(1, dt * 4); vision(ctx, W, H, zoom, me.x, me.y, seeR, doors()); backdrop(ctx, W, H, me.x, me.y, t); }
  if (G.phase === 'play') pins(ctx, W, H, zoom, me.x, me.y, marks(), t);
  questLayer(ctx, W, H, zoom, me.x, me.y, t);
  const dim = 1 - (t - fadeAt) / .6; if (dim > 0) { ctx.globalAlpha = dim; ctx.fillStyle = '#07040c'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  hud();
}
questList(); requestAnimationFrame(frame);
window.__np = { me, ents, voice, get G() { return G; }, get snap() { return snap; } }; // pour les tests
