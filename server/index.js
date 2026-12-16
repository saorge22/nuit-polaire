// Serveur : fichiers du jeu, WebSocket et salons. Même principe que l'auto-battler.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { Game } from './game.js';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
try { process.loadEnvFile(join(ROOT, '.env')); } catch { /* pas de .env : réglages par défaut */ }
const env = process.env;
const PORT = Number(env.PORT) || 3020;
const SPEED = Number(env.GAME_SPEED) || 1; // > 1 : temps accéléré, pour les tests

// Vocal : les voix passent directement entre joueurs. Un serveur TURN (facultatif) aide les réseaux très fermés.
const ice = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
if (env.TURN_URL) ice.push({ urls: env.TURN_URL.split(',').map((s) => s.trim()), username: env.TURN_USER, credential: env.TURN_PASS });

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = http.createServer(async (req, res) => {
  const json = (code, o) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); };
  try {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path === '/api/config') return json(200, { ice });
    if (path === '/') path = '/index.html';
    const shared = path.startsWith('/shared/'), base = join(ROOT, shared ? 'shared' : 'public');
    const file = normalize(join(base, shared ? path.slice(7) : path));
    if (!file.startsWith(base + sep) || !MIME[extname(file)]) return json(404, { error: 'introuvable' });
    const data = await readFile(file);
    res.writeHead(200, { 'Content-Type': MIME[extname(file)], 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
    res.end(data);
  } catch { json(404, { error: 'introuvable' }); }
});

const cleanName = (n) => String(n || '').replace(/[\p{C}]/gu, '').trim().slice(0, 14) || 'Joueur';
const rooms = new Map();
function getRoom(code) {
  let r = rooms.get(code);
  if (r) return r;
  r = { code, sockets: new Map(), emptySince: Date.now() };
  r.send = (p, o) => { const ws = r.sockets.get(p.id); if (ws?.readyState === 1) ws.send(typeof o === 'string' ? o : JSON.stringify(o)); };
  r.game = new Game(r.send);
  let last = performance.now();
  r.timer = setInterval(() => {
    const now = performance.now(), dt = Math.min(.25, (now - last) / 1000) * SPEED; last = now;
    try { r.game.tick(dt); } catch (e) { console.error('Erreur dans le salon', code, e); }
    if (r.sockets.size) r.emptySince = Date.now();
    else if (Date.now() - r.emptySince > 60e3) { clearInterval(r.timer); rooms.delete(code); }
  }, 1000 / 30);
  rooms.set(code, r);
  return r;
}

const wss = new WebSocketServer({ server, maxPayload: 16384 }); // 16 Ko : place pour la mise en relation vocale
wss.on('connection', (ws) => {
  let room = null, me = null, budget = 80;
  ws.alive = true;
  ws.on('pong', () => { ws.alive = true; });
  const refill = setInterval(() => { budget = 80; }, 1000);
  ws.on('error', () => {});
  ws.on('message', (raw) => {
    if (--budget < 0) return;
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== 'object') return;
    const err = (msg, fatal) => ws.send(JSON.stringify({ t: 'err', msg, fatal }));
    if (m.t === 'join' && !room) {
      const code = String(m.room || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
      if (typeof m.guest !== 'string' || m.guest.length < 8 || code.length < 3) return err('Code de salon invalide', true);
      if (!rooms.has(code) && rooms.size >= 200) return err('Le serveur est plein', true);
      const r = getRoom(code), id = createHash('sha256').update(m.guest).digest('hex').slice(0, 16);
      const p = r.game.add({ id, name: cleanName(m.name) });
      if (!p) return err('Ce salon est plein (15 joueurs)', true);
      const old = r.sockets.get(id);
      if (old) { old.replaced = true; old.close(4001); }
      room = r; me = p; me.sentFull = false;
      r.sockets.set(id, ws);
    } else if (room && me) {
      if (m.t === 'rtc') { // relais de mise en relation vocale, jamais du son
        const q = room.game.byN(m.to);
        if (q && q !== me && q.voice && me.voice) room.send(q, { t: 'rtc', from: me.n, d: m.d });
        return;
      }
      try { const e = room.game.act(me, m); if (typeof e === 'string') err(e); } catch (e) { console.error('Action', m.t, e); }
    }
  });
  ws.on('close', () => {
    clearInterval(refill);
    if (!room || ws.replaced) return;
    room.sockets.delete(me.id);
    if (room.game.players.includes(me)) room.game.leave(me);
  });
});
setInterval(() => wss.clients.forEach((ws) => { if (!ws.alive) return ws.terminate(); ws.alive = false; ws.ping(); }), 20000);

server.on('error', (e) => {
  console.error(e.code === 'EADDRINUSE' ? `Le port ${PORT} est déjà utilisé : le jeu tourne peut-être déjà.` : e);
  process.exit(1);
});
server.listen(PORT, () => console.log(`\n  Jeu prêt  →  http://localhost:${PORT}\n`));
