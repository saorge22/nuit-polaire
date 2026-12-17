// Petits sons générés, sans fichier.
let ac = null;
export const audio = () => (ac ||= new (window.AudioContext || window.webkitAudioContext)());
function tone(f, d = .12, type = 'sine', vol = .12, to = f, delay = 0) {
  if (!ac || ac.state !== 'running') return;
  const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
}
export const sfx = {
  click: () => tone(620, .06, 'triangle', .1), bad: () => tone(180, .2, 'sawtooth', .07, 110), crack: () => tone(1500, .09, 'square', .05, 500),
  note: (i) => tone(300 + i * 60, .22, 'triangle', .12), done: () => [520, 660, 880].forEach((f, i) => tone(f, .18, 'triangle', .11, f, i * .08)),
  kill: () => { tone(220, .5, 'sawtooth', .18, 40); tone(900, .12, 'square', .08, 200); }, meeting: () => [440, 440, 660].forEach((f, i) => tone(f, .22, 'square', .08, f, i * .2)),
  whistle: () => [0, .55].forEach((d, i) => [523, 659, 784].forEach((f) => tone(f, i ? 1.1 : .4, 'triangle', .06, f * .97, d))), boing: () => { tone(160, .5, 'sine', .2, 720); tone(90, .2, 'square', .08, 50); }, pouf: () => tone(260, .35, 'sawtooth', .1, 50),
  alarm: () => tone(520, .45, 'sawtooth', .045, 380), reveal: () => [130, 196, 261].forEach((f) => tone(f, 1.6, 'triangle', .09)), vent: () => tone(120, .25, 'square', .07, 60), vote: () => tone(760, .1, 'triangle', .1, 980),
};
