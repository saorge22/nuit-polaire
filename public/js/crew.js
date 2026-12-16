// Personnages : petits explorateurs en parka.
import { shade } from './draw.js';
import { COLORS } from '/shared/rules.js';

// ── Personnages ── petits explorateurs en parka
export function drawCrew(c, x, y, color, o = {}) {
  const col = COLORS[color]?.[1] || '#888', dark = shade(col, -.32), light = shade(col, .25), st = o.walk ? Math.sin(o.walk * 11) : 0;
  c.save(); c.translate(x, y);
  if (o.ghost) { c.globalAlpha *= .5; c.translate(0, -5 + Math.sin(o.t * 2.5 + color) * 3); } else { c.fillStyle = '#06101c66'; c.beginPath(); c.ellipse(0, 0, 14, 6.5, 0, 0, 7); c.fill(); }
  if (!o.dir) c.scale(-1, 1);
  if (!o.ghost) { // bottes
    c.fillStyle = '#2b2f3a';
    c.beginPath(); c.roundRect(-9, -8 - Math.max(0, st) * 4, 8, 9, 3); c.roundRect(1, -8 - Math.max(0, -st) * 4, 8.5, 9, 3); c.fill();
  }
  c.translate(0, -Math.abs(st) * 1.8);
  c.fillStyle = dark; c.beginPath(); c.roundRect(-15, -28, 9, 17, 4); c.fill(); // sac
  c.beginPath(); c.moveTo(-12, -7); c.quadraticCurveTo(-13, -27, -8, -31); c.lineTo(9, -31); c.quadraticCurveTo(13, -27, 12.5, -7);
  if (o.ghost) { c.lineTo(8, -1); c.lineTo(4, -6); c.lineTo(0, -1); c.lineTo(-4, -6); c.lineTo(-8, -1); } c.closePath();
  const g = c.createLinearGradient(-12, 0, 13, 0); g.addColorStop(0, dark); g.addColorStop(.5, col); g.addColorStop(1, light); c.fillStyle = g; c.fill();
  c.fillStyle = '#f1ead9'; c.beginPath(); c.roundRect(-12.5, -10, 25.5, 4, 2); c.fill(); // fourrure
  c.strokeStyle = dark; c.lineWidth = 1.3; c.beginPath(); c.moveTo(3, -27); c.lineTo(3.5, -11); c.stroke();
  c.fillStyle = dark; c.beginPath(); c.ellipse(-4 - st * 3, -18, 4, 7.5, .15 + st * .3, 0, 7); c.fill(); // bras
  c.fillStyle = col; c.beginPath(); c.ellipse(1, -35, 12.5, 12, 0, 0, 7); c.fill(); // capuche
  c.fillStyle = '#f1ead9'; c.beginPath(); c.ellipse(4, -34.5, 9.6, 9, 0, 0, 7); c.fill();
  c.fillStyle = '#1d2431'; c.beginPath(); c.ellipse(5, -34.5, 7.6, 6.9, 0, 0, 7); c.fill();
  c.fillStyle = '#8fe4f5'; c.beginPath(); c.roundRect(-1.5, -38.5, 13.5, 6.5, 3.2); c.fill(); // masque
  c.fillStyle = '#ffffffcc'; c.beginPath(); c.roundRect(6, -37.5, 4, 2, 1); c.fill();
  c.restore();
}
export function drawBody(c, x, y, color) {
  const col = COLORS[color][1];
  c.save(); c.translate(x, y);
  c.fillStyle = '#7f1420cc'; c.beginPath(); c.ellipse(3, 3, 23, 9, 0, 0, 7); c.fill();
  c.fillStyle = '#2b2f3a'; c.beginPath(); c.roundRect(-24, -5, 9, 6, 3); c.roundRect(-22, 1, 9, 6, 3); c.fill();
  c.fillStyle = shade(col, -.15); c.beginPath(); c.ellipse(-4, -2, 14, 9.5, 0, 0, 7); c.fill();
  c.fillStyle = col; c.beginPath(); c.ellipse(13, -2, 10.5, 9.5, 0, 0, 7); c.fill();
  c.fillStyle = '#f1ead9'; c.beginPath(); c.ellipse(14, -4, 7.5, 6.5, 0, 0, 7); c.fill();
  c.strokeStyle = '#1d2431'; c.lineWidth = 2; c.beginPath(); for (const k of [11, 17]) { c.moveTo(k - 2, -6); c.lineTo(k + 2, -2); c.moveTo(k + 2, -6); c.lineTo(k - 2, -2); } c.stroke();
  c.restore();
}
const faces = new Map();
export function portrait(color, ghost) {
  const k = color + (ghost ? 'g' : ''); if (faces.has(k)) return faces.get(k);
  const cv = document.createElement('canvas'); cv.width = 96; cv.height = 112; const c = cv.getContext('2d'); c.scale(2.1, 2.1); drawCrew(c, 22, 50, color, { dir: 1, ghost, t: 0 });
  faces.set(k, cv.toDataURL()); return faces.get(k);
}

export function label(c, text, x, y, col) { c.font = '700 11px "Trebuchet MS", sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = '#0a1422cc'; c.strokeText(text, x, y); c.fillStyle = col; c.fillText(text, x, y); }

