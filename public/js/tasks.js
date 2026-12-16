// Mini-jeux des missions et des réparations. Chacun reçoit la zone de jeu et appelle done() quand c'est réussi.
import { sfx } from './audio.js';

const mk = (tag, cls, text, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = (a, b) => a + Math.random() * (b - a);
/** Glisser un élément avec la souris ou le doigt. */
function drag(el, box, move, end) {
  el.style.touchAction = 'none';
  el.onpointerdown = (e) => {
    e.preventDefault(); el.setPointerCapture(e.pointerId);
    const go = (ev) => { const r = box.getBoundingClientRect(); move((ev.clientX - r.left) / r.width * 100, (ev.clientY - r.top) / r.height * 100, ev); };
    el.onpointermove = go; go(e);
    el.onpointerup = el.onpointercancel = () => { el.onpointermove = el.onpointerup = el.onpointercancel = null; end?.(); };
  };
}
function progress(el, secs, text, done) {
  mk('p', 'hint', text, el); const b = mk('div', 'pbar', undefined, el), f = mk('i', '', undefined, b), n = mk('p', 'big', '0 %', el); const t0 = performance.now();
  const id = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / secs / 1000); f.style.width = k * 100 + '%'; n.textContent = Math.round(k * 100) + ' %'; if (k >= 1) { clearInterval(id); done(); } }, 60);
  return () => clearInterval(id);
}
function holdFill(el, secs, text, label, done) {
  mk('p', 'hint', text, el); const tank = mk('div', 'tank', undefined, el), f = mk('i', '', undefined, tank), b = mk('button', 'round', label, el); let k = 0, on = false, fin = false;
  b.style.touchAction = 'none'; b.onpointerdown = (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); on = true; b.classList.add('on'); }; b.onpointerup = b.onpointercancel = () => { on = false; b.classList.remove('on'); };
  const id = setInterval(() => { if (on && !fin) { k += .04 / secs; f.style.height = Math.min(100, k * 100) + '%'; if (k >= 1) { fin = true; done(); } } }, 40);
  return () => clearInterval(id);
}

export const GAMES = {
  fils(el, done) {
    mk('p', 'hint', 'Relie chaque fil à sa couleur', el); const a = mk('div', 'arena', undefined, el), cols = ['#e5483f', '#3f7bea', '#f2d83b', '#d65fd0'];
    const L = shuffle([0, 1, 2, 3]), R = shuffle([0, 1, 2, 3]), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none'); a.append(svg);
    let ok = 0; const Y = (i) => 14 + i * 24;
    R.forEach((c, i) => { const d = mk('div', 'plug right', undefined, a); d.style.cssText = `top:${Y(i)}%;background:${cols[c]}`; });
    L.forEach((c, i) => {
      const d = mk('div', 'plug', undefined, a); d.style.cssText = `top:${Y(i)}%;background:${cols[c]}`; const l = document.createElementNS('http://www.w3.org/2000/svg', 'path'); l.setAttribute('stroke', cols[c]); svg.append(l); let x = 8, y = Y(i), fixed = false;
      const put = () => l.setAttribute('d', `M6 ${Y(i)} C40 ${Y(i)} ${x - 30} ${y} ${x} ${y}`);
      drag(d, a, (px, py) => { if (!fixed) { x = px; y = py; put(); } }, () => { if (fixed) return; const j = R.indexOf(c); if (x > 78 && Math.abs(y - Y(j)) < 12) { fixed = true; x = 94; y = Y(j); put(); sfx.click(); if (++ok === 4) done(); } else l.removeAttribute('d'); });
    });
  },
  badge(el, done) {
    const msg = mk('p', 'hint', 'Glisse le badge vers la droite, ni trop vite ni trop lentement', el), a = mk('div', 'arena swipe', undefined, el), c = mk('div', 'card', 'ÉQUIPAGE', a); let t0 = 0, x = 12;
    const put = (v) => { x = v; c.style.left = v + '%'; }; put(12);
    drag(c, a, (px) => { if (!t0) t0 = performance.now(); put(Math.max(12, Math.min(88, px))); }, () => { const t = (performance.now() - t0) / 1000; t0 = 0; if (x > 84 && t > .35 && t < 1.6) { msg.textContent = 'Accepté'; done(); } else { msg.textContent = x <= 84 ? 'Mauvaise lecture, va jusqu’au bout' : t <= .35 ? 'Trop rapide, recommence' : 'Trop lent, recommence'; sfx.bad(); put(12); } });
  },
  telecharger: (el, done) => progress(el, 8, 'Téléchargement des données…', done),
  envoyer: (el, done) => progress(el, 8, 'Envoi des données…', done),
  scanner: (el, done) => progress(el, 10, 'Analyse médicale, reste immobile…', done),
  numeros(el, done) {
    mk('p', 'hint', 'Appuie sur les nombres de 1 à 10, dans l’ordre', el); const g = mk('div', 'grid5', undefined, el); let next = 1;
    shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).forEach((n) => { const b = mk('button', 'key', n, g); b.onclick = () => { if (n === next) { b.classList.add('ok'); sfx.click(); if (++next > 10) done(); } else if (n > next) { next = 1; sfx.bad(); g.querySelectorAll('.ok').forEach((x) => x.classList.remove('ok')); } }; });
  },
  calibrer(el, done) {
    mk('p', 'hint', 'Arrête chaque aiguille dans la zone verte', el); const rows = [0, 1, 2].map(() => { const r = mk('div', 'track', undefined, el), z = mk('b', '', undefined, r), i = mk('i', '', undefined, r), s = rnd(25, 75); z.style.left = s - 9 + '%'; return { r, i, s, x: 0 }; }); const b = mk('button', 'main', 'Arrêter', el); let k = 0; const t0 = performance.now();
    const id = setInterval(() => { const q = rows[k]; if (q) { q.x = 50 + Math.sin((performance.now() - t0) / 1000 * (1.9 + k * .5)) * 50; q.i.style.left = q.x + '%'; } }, 16);
    b.onclick = () => { const q = rows[k]; if (!q) return; if (Math.abs(q.x - q.s) < 10) { q.r.classList.add('ok'); sfx.click(); if (++k === 3) done(); } else { sfx.bad(); k = 0; rows.forEach((o) => o.r.classList.remove('ok')); } };
    return () => clearInterval(id);
  },
  curseur(el, done) { mk('p', 'hint', 'Pousse le curseur allumé jusqu’en haut', el); const g = mk('div', 'sliders', undefined, el), k = Math.floor(rnd(0, 5)); for (let i = 0; i < 5; i++) { const t = mk('div', 'vs', undefined, g), h = mk('i', i === k ? 'lit' : '', undefined, t); h.style.top = '60%'; let y = 60; if (i === k) drag(h, t, (_, py) => { y = Math.max(4, Math.min(92, py)); h.style.top = y + '%'; }, () => { if (y < 10) { h.onpointerdown = null; done(); } }); } },
  fusible(el, done) { mk('p', 'hint', 'Appuie pour accepter le courant', el); const b = mk('button', 'round', 'Connecter', el); b.onclick = () => { b.classList.add('on'); b.disabled = true; done(); }; },
  viser(el, done) {
    mk('p', 'hint', 'Place la mire sur l’étoile', el); const a = mk('div', 'arena sky', undefined, el), s = mk('div', 'star', undefined, a), c = mk('div', 'cross', undefined, a), tx = rnd(15, 85), ty = rnd(15, 85); s.style.left = tx + '%'; s.style.top = ty + '%'; let x = 50, y = 50, fin = false; if (Math.hypot(tx - 50, ty - 50) < 25) { x = 12; y = 88; } const put = () => { c.style.left = x + '%'; c.style.top = y + '%'; }; put();
    drag(c, a, (px, py) => { if (!fin) { x = px; y = py; put(); } }, () => { if (!fin && Math.hypot(x - tx, y - ty) < 6) { fin = true; done(); } });
  },
  filtre(el, done) {
    mk('p', 'hint', 'Glisse les flocons dans la bouche d’air, à gauche', el); const a = mk('div', 'arena', undefined, el); mk('div', 'hole', undefined, a); let left = 6;
    for (let i = 0; i < 6; i++) { const f = mk('div', 'flake', '❄', a); let x = rnd(35, 92); f.style.left = x + '%'; f.style.top = rnd(12, 88) + '%'; drag(f, a, (px, py) => { x = px; f.style.left = px + '%'; f.style.top = py + '%'; }, () => { if (x < 18) { f.remove(); sfx.click(); if (!--left) done(); } }); }
  },
  balises(el, done) { mk('p', 'hint', 'Allume toutes les balises', el); const g = mk('div', 'hexes', undefined, el); const bs = Array.from({ length: 7 }, () => { const b = mk('button', 'hex' + (Math.random() < .35 ? ' ok' : ''), undefined, g); b.setAttribute('aria-label', 'Balise'); b.onclick = () => { b.classList.toggle('ok'); sfx.click(); if (bs.every((q) => q.classList.contains('ok'))) { bs.forEach((q) => { q.disabled = true; }); done(); } }; return b; }); bs[0].classList.remove('ok'); },
  regler(el, done) { mk('p', 'hint', 'Aligne le repère sur la ligne', el); const t = mk('div', 'vs tall', undefined, el), g = mk('b', '', undefined, t), h = mk('i', 'lit', undefined, t); g.style.top = '50%'; let y = Math.random() < .5 ? rnd(5, 25) : rnd(75, 95), fin = false; h.style.top = y + '%'; drag(h, t, (_, py) => { if (!fin) { y = Math.max(3, Math.min(97, py)); h.style.top = y + '%'; } }, () => { if (!fin && Math.abs(y - 50) < 3) { fin = true; done(); } }); },
  verser: (el, done) => holdFill(el, 3, 'Maintiens pour remplir', 'Verser', done),
  levier: (el, done) => holdFill(el, 2, 'Maintiens pour vider les déchets', 'Vider', done),
  lancer(el, done) { mk('p', 'hint', 'Lance l’analyse, puis reviens dans 60 secondes', el); const b = mk('button', 'main', 'Lancer l’analyse', el); b.onclick = () => { b.disabled = true; done(); }; },
  analyse(el, done, o) {
    const p = mk('p', 'hint', '', el), g = mk('div', 'tubes', undefined, el), k = Math.floor(rnd(0, 5)); const bs = Array.from({ length: 5 }, (_, i) => { const b = mk('button', 'tube', undefined, g); b.setAttribute('aria-label', 'Tube ' + (i + 1)); b.onclick = () => { if (o.wait() > 0) return; if (i === k) { bs.forEach((q) => { q.disabled = true; }); done(); } else sfx.bad(); }; return b; });
    const up = () => { const w = Math.ceil(o.wait()); p.textContent = w > 0 ? `Analyse en cours, reviens dans ${w} s` : 'Choisis l’échantillon anormal'; bs[k].classList.toggle('red', w <= 0); }; up(); const id = setInterval(up, 250); return () => clearInterval(id);
  },
  memoire(el, done) {
    const p = mk('p', 'hint', 'Observe, puis répète la suite', el), g = mk('div', 'grid3', undefined, el); let seq = [], at = 0, lock = true, dead = false;
    const bs = Array.from({ length: 9 }, (_, i) => { const b = mk('button', 'pad', undefined, g); b.setAttribute('aria-label', 'Touche ' + (i + 1)); b.onclick = () => { if (lock) return; flash(i); if (i !== seq[at]) { sfx.bad(); seq = []; lock = true; p.textContent = 'Raté, on recommence'; setTimeout(next, 900); } else if (++at === seq.length) { lock = true; if (seq.length === 5) done(); else setTimeout(next, 600); } }; return b; });
    const flash = (i) => { bs[i].classList.add('on'); sfx.note(i); setTimeout(() => bs[i].classList.remove('on'), 260); };
    const next = () => { if (dead) return; at = 0; seq.push(Math.floor(Math.random() * 9)); p.textContent = `Étape ${seq.length} sur 5`; seq.forEach((v, i) => setTimeout(() => { if (!dead) flash(v); }, 300 + i * 480)); setTimeout(() => { lock = false; }, 300 + seq.length * 480); };
    setTimeout(next, 400); return () => { dead = true; };
  },
  glace(el, done) {
    const p = mk('p', 'hint', 'Touche les 15 stalactites', el), a = mk('div', 'arena sky', undefined, el); let n = 0; const all = new Set();
    const id = setInterval(() => { if (all.size < 4 && Math.random() < .12) { const f = mk('button', 'icicle', undefined, a); f.setAttribute('aria-label', 'Stalactite'); const o = { f, x: rnd(8, 92), y: -8, v: rnd(1, 2) }; f.style.left = o.x + '%'; f.onpointerdown = () => { f.remove(); all.delete(o); sfx.crack(); p.textContent = `${++n} sur 15`; if (n === 15) { clearInterval(id); done(); } }; all.add(o); } for (const o of all) { o.y += o.v; o.f.style.top = o.y + '%'; if (o.y > 105) { o.f.remove(); all.delete(o); } } }, 33);
    return () => clearInterval(id);
  },
  // ── réparations ──
  vanne(el, _, o) {
    const p = mk('p', 'hint', '', el), b = mk('button', 'round huge', 'Tenir la vanne', el); b.style.touchAction = 'none';
    b.onpointerdown = (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('on'); o.send({ t: 'hold', st: o.st }); }; b.onpointerup = b.onpointercancel = () => { b.classList.remove('on'); o.send({ t: 'hold' }); };
    const other = o.st === 'vanne1' ? 'vanne2' : 'vanne1', up = () => { p.textContent = o.sab()?.done[other] ? 'L’autre vanne est tenue, maintiens celle-ci !' : 'Maintiens, et attends quelqu’un sur l’autre vanne'; }; up(); const id = setInterval(up, 200); return () => { clearInterval(id); o.send({ t: 'hold' }); };
  },
  code(el, _, o) {
    const p = mk('p', 'hint', '', el), note = mk('p', 'code', o.sab()?.code, el), d = mk('p', 'big', '-----', el), g = mk('div', 'grid3', undefined, el); let v = ''; note.title = 'Code'; p.textContent = 'Tape le code affiché';
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', 'OK'].forEach((k) => { const b = mk('button', 'key', k, g); b.onclick = () => { sfx.click(); if (k === '⌫') v = v.slice(0, -1); else if (k === 'OK') { if (v === o.sab()?.code) { o.send({ t: 'fix', st: o.st, code: v }); p.textContent = 'Code accepté'; } else sfx.bad(); v = ''; } else if (v.length < 5) v += k; d.textContent = v.padEnd(5, '-'); }; });
    const id = setInterval(() => { if (o.sab()?.done[o.st]) p.textContent = 'Ce clavier est validé, il manque l’autre'; }, 200); return () => clearInterval(id);
  },
  disjoncteur(el, _, o) { mk('p', 'hint', 'Mets tous les interrupteurs en haut', el); const g = mk('div', 'switches', undefined, el), bs = Array.from({ length: 5 }, (_, i) => { const b = mk('button', 'sw', undefined, g); b.setAttribute('aria-label', 'Interrupteur ' + (i + 1)); b.onclick = () => { sfx.click(); o.send({ t: 'fix', st: o.st, i }); }; return b; }); const up = () => o.sab()?.sw?.forEach((s, i) => bs[i].classList.toggle('up', !!s)); up(); const id = setInterval(up, 60); return () => clearInterval(id); },
  antenne(el, _, o) {
    const p = mk('p', 'hint', 'Cherche le signal, puis ne bouge plus', el), cv = mk('canvas', 'wave', undefined, el); cv.width = 320; cv.height = 110; const r = mk('input', '', undefined, el); r.type = 'range'; r.min = 0; r.max = 100; r.value = 0; r.setAttribute('aria-label', 'Fréquence'); const goal = rnd(30, 92); let ok = 0; const c = cv.getContext('2d');
    const id = setInterval(() => { const e = Math.min(1, Math.abs(r.value - goal) / 25); c.clearRect(0, 0, 320, 110); c.strokeStyle = e < .14 ? '#7cf29a' : '#ffb45e'; c.lineWidth = 2; c.beginPath(); for (let x = 0; x < 320; x += 3) c.lineTo(x, 55 + Math.sin(x / 14 + performance.now() / 160) * 26 * (1 - e) + (Math.random() - .5) * 84 * e); c.stroke(); if (e < .14) { p.textContent = 'Signal trouvé, ne bouge plus…'; if (++ok === 45) o.send({ t: 'fix', st: o.st }); } else { ok = 0; p.textContent = 'Cherche le signal, puis ne bouge plus'; } }, 33); return () => clearInterval(id);
  },
};
export const FIX_GAME = { vanne1: 'vanne', vanne2: 'vanne', code1: 'code', code2: 'code', disjoncteur: 'disjoncteur', antenne: 'antenne' };
