// Mini-jeux du Grand Express : mêmes mécaniques que l'île, avec les décors et les histoires des quatre régions.
import { E, BG, ic } from './tasks-ganja.js';
import { back, rect, text } from './tasks-manoir.js';
import { glow, flame, ell, ln, hash } from './art-manoir.js';
import { poly } from './draw.js';

const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, W = 420, H = 270;
Object.assign(BG, {
  sapins(c, t) { back(c, '#5fa7a0', '#2f5a3a'); for (let k = 0; k < 2; k++) for (let i = 0; i < 12; i++) { const x = i * 40 + k * 18, h = 70 + hash(i, k) * 60, y = 190 + k * 40; poly(c, [[x - 24, y], [x + 24, y], [x, y - h]], k ? '#1f4a30' : '#2f6a48'); } rect(c, 0, 228, W, 42, '#3f6a35'); },
  chalet(c) { back(c, '#8a5a36', '#5b3820'); for (let i = 0; i < 8; i++) { rect(c, 0, i * 35, W, 33, i % 2 ? '#8f6040' : '#845636'); ell(c, hash(i) * W, i * 35 + 16, 6, 3, '#6a4228'); } },
  neige(c, t) { back(c, '#6fa4cc', '#dceaf4'); for (let i = 0; i < 4; i++) poly(c, [[i * 130 - 70, 200], [i * 130 + 90, 200], [i * 130 + 10, 70 + hash(i) * 50]], '#a9c8e0'); ell(c, 210, 280, 330, 90, '#f4faff'); for (let i = 0; i < 40; i++) ell(c, (hash(i) * W + sin(t + i) * 12) % W, (hash(i, 2) * H + t * 34) % H, 2, 2, '#fff'); },
  glace(c, t) { back(c, '#2f6a94', '#123352'); for (let i = 0; i < 10; i++) poly(c, [[i * 46 - 10, 0], [i * 46 + 26, 0], [i * 46 + 8, 34 + hash(i) * 46]], '#9fdcf2'); for (let i = 0; i < 12; i++) glow(c, hash(i, 3) * W, 60 + hash(i, 5) * 200, 12, '#8fe4ff', .3 + sin(t * 2 + i) * .25); },
  desert(c, t) { back(c, '#f2b45a', '#f7dda0'); ell(c, 340, 54, 30, 30, '#fff3c0'); ell(c, 90, 270, 220, 80, '#e0a85a'); ell(c, 340, 286, 240, 80, '#cf944a'); for (let i = 0; i < 3; i++) ln(c, Array.from({ length: 15 }, (_, j) => [j * 30, 150 + i * 12 + sin(t * 4 + j + i) * 2]), '#ffffff44', 2); },
  pyramide(c, t) { back(c, '#8a6434', '#46301a'); for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) rect(c, x * 66 - (y % 2) * 33 + 1, y * 40 + 1, 64, 38, '#a87c4233', 3); for (const x of [28, 392]) { rect(c, x - 4, 70, 8, 40, '#4b3020'); flame(c, x, 70, 1, t, x); } },
  ville(c, t) { back(c, '#8b7a80', '#4a4650'); for (let i = 0; i < 9; i++) { const h = 70 + hash(i) * 110, x = i * 50 - 10; poly(c, [[x, 270], [x + 44, 270], [x + 44, 270 - h], [x + 30, 250 - h], [x + 18, 278 - h], [x, 262 - h]], i % 2 ? '#3a3640' : '#45414c'); for (let j = 0; j < 5; j++) if (hash(i, j) > .55) rect(c, x + 8 + (j % 2) * 18, 290 - h + j * 17, 9, 10, hash(i, j, 2) > .8 ? '#ffd65c' : '#25222a'); } },
  atelier(c, t) { back(c, '#4a5664', '#262e38'); for (let i = 0; i < 6; i++) { c.save(); c.translate(40 + i * 70, 30 + (i % 2) * 200); c.rotate(t * (i % 2 ? .5 : -.5)); for (let k = 0; k < 8; k++) { c.rotate(TAU / 8); rect(c, -5, -30, 10, 12, '#ffffff12'); } c.beginPath(); c.arc(0, 0, 22, 0, TAU); c.strokeStyle = '#ffffff12'; c.lineWidth = 8; c.stroke(); c.restore(); } },
  noir(c, t) { back(c, '#1a1c26', '#0a0b10'); for (let i = 0; i < 5; i++) glow(c, 40 + i * 85, 20, 40, '#ffb45e', sin(t * 7 + i * 3) > .2 ? .35 : .1); rect(c, 0, 246, W, 24, '#15161c'); },
});
const PIC = {
  os(c) { back(c, '#e9c98a', '#c99a5a'); ic(c, '☀', 60, 50, 60); c.save(); c.translate(0, 10); ln(c, [[90, 150], [160, 120], [250, 120], [330, 160], [390, 200]], '#fff6df', 14); for (let i = 0; i < 6; i++) ln(c, [[165 + i * 20, 120], [158 + i * 20, 180 - abs(i - 2) * 6]], '#fff6df', 8); ln(c, [[175, 130], [165, 225]], '#fff6df', 12); ln(c, [[270, 130], [280, 225]], '#fff6df', 12); ell(c, 70, 140, 46, 30, '#fff6df'); ell(c, 60, 132, 8, 8, '#3a2416'); for (let i = 0; i < 4; i++) poly(c, [[34 + i * 14, 160], [44 + i * 14, 160], [39 + i * 14, 172]], '#fff'); c.restore(); },
  billet(c) { back(c, '#7a2f2a', '#4b1a1a'); rect(c, 24, 30, 372, 210, '#f2dfae', 10); for (let i = 0; i < 9; i++) { ell(c, 24, 48 + i * 22, 6, 6, '#6a2824'); ell(c, 396, 48 + i * 22, 6, 6, '#6a2824'); } text(c, 'GRAND EXPRESS', 210, 80, '#8a2f2a', 32); text(c, 'BILLET N° 1', 210, 225, '#3a2416', 24); ic(c, '🚂', 120, 148, 90); ic(c, '🌲', 220, 130, 46); ic(c, '❄', 276, 170, 46); ic(c, '🌵', 330, 130, 46); },
};
const masque = (c, t, u) => { // momie qu'on enroule
  rect(c, 178, 60, 64, 170, '#8a6b4a', 28); ell(c, 210, 62, 34, 34, '#a8845c');
  for (let i = 0; i < Math.floor(u * 15); i++) { c.save(); c.translate(210, 40 + i * 13); c.rotate((i % 2 ? 1 : -1) * .12); rect(c, -38, -7, 76, 14, i % 2 ? '#f4ecd6' : '#ded3b6', 5); c.restore(); }
  for (const k of [-1, 1]) ell(c, 210 + k * 12, 62, 5, sin(t * 2) > .9 ? 1 : 5, '#c8ff6b');
};

const C = {
  // Forêt
  f_bois: E.arret({ h: 'Appuie quand la hache est bien au-dessus de la bûche', bg: 'sapins', s: '🪓', n: 4, swing: .5 }),
  f_miel: E.suivre({ h: 'Suis l’abeille : elle rentre à sa ruche', bg: 'sapins', s: '🐝', n: 4.5, lum: '#ffd65c' }),
  f_champi: E.trier({ h: 'Les bons dans la poêle, les rouges à la sorcière', bg: 'foret', items: [['🍄', 1], ['🌰', 0], ['🍄', 1], ['🫐', 0], ['🌰', 0], ['🍄', 1]], bins: ['La poêle', 'La sorcière'] }),
  f_castor: E.pile({ h: 'Pose les troncs pour finir le barrage', bg: 'sapins', l: [['#7a4b2c', ''], ['#8a5a34', ''], ['#6b4226', '🍃'], ['#8a5a34', ''], ['#7a4b2c', '🦫']] }),
  f_grille: E.jauge({ h: 'Maintiens pour approcher la guimauve du feu, reste dans le vert', bg: 'nuit', s: '🍡', lum: '#ff9a3a' }),
  f_ours: E.laby({ h: 'Contourne l’ours et sors de la grotte sans bruit', bg: 'noir', s: '🤫', end: '🚪', wall: '#4a4650', path: '#9a8f84' }),
  f_cerf: E.intrus({ h: 'Le faon se cache derrière les sapins, 3 fois', bg: 'sapins', a: '🌲', b: '🦌', zb: 26, rot: .15 }),
  // Grand Nord
  n_bonhomme: E.place({ h: 'Habille le bonhomme de neige', bg: 'neige', under: (c) => { ell(c, 210, 222, 62, 48, '#fff'); ell(c, 210, 146, 46, 42, '#f6fbff'); ell(c, 210, 82, 34, 32, '#fff'); for (const k of [-1, 1]) ell(c, 210 + k * 12, 78, 4, 5, '#22303a'); }, p: [['🥕', 214, 90, 28], ['🎩', 210, 42, 60], ['🧣', 210, 116, 54], ['🧤', 132, 150, 36]] }),
  n_peche: E.trous({ h: 'Attrape les poissons, pas la vieille botte', bg: 'neige', s: '🐟', no: '👢', n: 7 }),
  n_raclette: E.verse({ h: 'Maintiens pour couler le fromage, lâche au trait vert', bg: 'chalet', s: '#ffd65c', tool: '🧀', col: '#ffcf4a', unit: 'Assez !' }),
  n_yeti: E.vite({ h: 'Appuie vite pour chatouiller le yéti', bg: 'glace', n: 20, under: (c, t, u, p) => { const j = sin(t * 30) * u * 6; ell(c, 210 + j, 190, 86, 76, '#eaf4fb'); ell(c, 210 + j, 106, 58, 52, '#f6fbff'); ell(c, 210 + j, 112, 38, 34, '#9fc4e0'); for (const k of [-1, 1]) { ell(c, 210 + j + k * 14, 102, 6, 8 * (1 - u * .7), '#1d2a3a'); ell(c, 210 + j + k * 86, 170 - p * 20, 20, 34, '#eaf4fb'); } ell(c, 210 + j, 126, 8 + u * 14, 3 + u * 13, '#3a1f2a'); ic(c, '🪶', 128 + p * 26, 206, 46, p); if (u > .4) text(c, 'HI HI HI', 330, 70, '#fff', 14 + u * 12); } }),
  n_luge: E.trace({ h: 'Descends la piste sans sortir des bosses', bg: 'neige', s: '🛷', col: '#5fc9e0', end: '🏁', w: 8, pts: [[40, 40], [120, 70], [200, 50], [270, 100], [180, 140], [90, 160], [130, 215], [250, 200], [380, 225]] }),
  n_mammouth: E.frotte({ h: 'Frotte pour dégivrer le mammouth', bg: 'glace', s: '🔥', dirt: '#bfe6f5', under: (c, t, u) => { back(c, '#4a7fa5', '#22455f'); ic(c, '🦣', 210, 140, 190, sin(t * 3) * u * .05); if (u > .6) text(c, 'Merci, j’avais froid', 210, 252, '#fff', 18); } }),
  n_moufles: E.paires({ h: 'Les pingouins ont tout mélangé : refais les paires', bg: 'neige', items: ['🧤', '🧦', '🧣', '🧢', '⛸', '🎿'] }),
  // Désert
  d_eau: E.tuyaux({ h: 'Tourne les tuyaux pour remplir l’oasis', bg: 'desert', s: '💧', end: '🌴', col: '#3fb0f0' }),
  d_chameau: E.suivre({ h: 'Garde le chameau à l’œil, il adore s’enfuir', bg: 'desert', s: '🐪', n: 4.5, lum: '#fff0a8' }),
  d_piano: E.suite({ h: 'Rejoue l’air du saloon', bg: 'chalet', s: ['🎵', '🎶', '🎹', '🤠'] }),
  d_momie: E.tourne({ h: 'Tourne autour de la momie pour la rembobiner', bg: 'pyramide', s: '🧻', n: 5, under: masque }),
  d_serpent: E.rythme({ h: 'Souffle dans la flûte quand l’anneau se referme', bg: 'desert', s: '🐍', n: 8, col: '#7cf29a' }),
  d_os: E.puzzle({ h: 'Échange les morceaux pour remonter le géant', bg: 'desert', pic: PIC.os }),
  d_tapis: E.relier({ h: 'Rends chaque objet volant à son propriétaire', bg: 'nuit', p: [['🧞', '🪔'], ['🧙', '🧹'], ['🎅', '🛷'], ['🧑‍🚀', '🚀']] }),
  // Ville détruite
  v_feu: E.relier({ h: 'Rebranche les trois lampes du feu, et la sonnette', bg: 'ville', p: [['🔴', '#e5483f'], ['🟡', '#f2d83b'], ['🟢', '#3fc96a'], ['🔔', '#3f7bea']] }),
  v_courses: E.recette({ h: 'Scanne les courses dans l’ordre de la liste', bg: 'ville', pot: '🛒', items: ['🥫', '🧻', '🧃', '🍝', '🔋', '🧼'] }),
  v_metro: E.laby({ h: 'Suis le tunnel jusqu’à la lumière', bg: 'noir', s: '🔦', end: '💡', wall: '#20222c', path: '#5c5f6b' }),
  v_robot: E.mot({ h: 'Tape le mot de passe du robot', bg: 'atelier', w: ['BOULON', 'TURBO', 'ROBOT', 'PILE'], sub: 'Mot de passe oublié : le voilà' }),
  v_roue: E.arret({ h: 'Arrête la grande roue quand la nacelle est en bas', bg: 'ville', s: '🎡', n: 4, swing: .6 }),
  v_rat: E.chasse({ h: 'Attrape les 7 rats, ils ont mangé les billets', bg: 'noir', s: '🐀', n: 7, v: 120, z: 38 }),
  v_tag: E.frotte({ h: 'Nettoie le mur pour lire le message', bg: 'ville', s: '🧽', dirt: '#7a3f9a', under: (c) => { back(c, '#9a6a52', '#7a4f3c'); for (let y = 0; y < 9; y++) for (let x = 0; x < 8; x++) rect(c, x * 60 - (y % 2) * 30 + 1, y * 30 + 1, 57, 27, '#ffffff0f', 2); text(c, 'LE TRAIN', 210, 120, '#fff6df', 44); text(c, 'REVIENT TOUJOURS', 210, 170, '#fff6df', 30); } }),

  // ── Le colis qui gigote ──
  colis1: E.chasse({ h: 'Attrape le colis, il s’échappe tout le temps !', bg: 'sapins', s: '📦', n: 5, v: 140, z: 42 }),
  colis2: E.tombe({ h: 'Le colis a faim : attrape 9 friandises, pas les glaçons', bg: 'chalet', good: ['🍪', '🥕', '🍎'], bad: '🧊', n: 9, tool: '📦' }),
  colis3: E.place({ h: 'Ouvre le colis et aide le bébé chameau à s’habiller', bg: 'desert', under: (c, t) => ic(c, '🐫', 210, 160 + sin(t * 4) * 3, 150), p: [['🎀', 150, 96, 34], ['🧢', 190, 62, 40], ['🧣', 168, 140, 36], ['🍼', 120, 200, 34]] }),
  // ── Le concert du train ──
  concert1: E.trace({ h: 'Découpe la guitare dans la planche', bg: 'chalet', s: '🪚', col: '#3a2416', w: 6, under: (c) => rect(c, 30, 20, 360, 230, '#d9a66a', 8), pts: [[60, 135], [90, 70], [150, 70], [190, 105], [240, 115], [370, 115], [370, 155], [240, 155], [190, 165], [150, 205], [90, 200], [62, 145]] }),
  concert2: E.rythme({ h: 'Accorde les cordes du shérif, une par une', bg: 'chalet', s: '🎸', n: 7, col: '#ffd65c' }),
  concert3: E.suite({ h: 'Joue en direct à la télé', bg: 'ville', s: ['🎸', '🥁', '🎤', '👏'] }),
  // ── La soupe de Mamie Béton ──
  soupe1: E.trier({ h: 'Les herbes dans le panier, les orties ailleurs', bg: 'sapins', items: [['🌿', 0], ['🌵', 1], ['🌿', 0], ['🍀', 0], ['🌵', 1], ['🍀', 0]], bins: ['Le panier', 'Ça pique'] }),
  soupe2: E.verse({ h: 'Fais fondre la glace jusqu’au trait', bg: 'glace', s: '💧', tool: '🧊', col: '#7fd0f0', unit: 'Eau pure' }),
  soupe3: E.recette({ h: 'Suis la recette de Mamie, dans l’ordre', bg: 'ville', pot: '🍲', items: ['🌿', '💧', '🥔', '🥕', '🧅', '🧂'] }),
  // ── Le trésor du contrôleur ──
  tresor1: E.frotte({ h: 'Gratte la glace : il y a une carte dessous', bg: 'glace', s: '⛏', dirt: '#cfeefa', under: (c) => { back(c, '#e9d9ae', '#c9a86a'); ln(c, [[40, 220], [120, 160], [190, 190], [260, 110], [330, 90]], '#8a3f2a', 5); ic(c, '🔺', 340, 78, 70); ic(c, '❌', 340, 92, 34); ic(c, '🚂', 60, 200, 54); } }),
  tresor2: E.suite({ h: 'Le coffre répète un code : refais-le', bg: 'pyramide', s: ['🐱', '👁', '🐍', '☀'] }),
  tresor3: E.puzzle({ h: 'Recolle le tout premier billet', bg: 'ville', pic: PIC.billet }),
  // ── L'œuf mystérieux ──
  oeuf1: E.suivre({ h: 'L’œuf flotte sur la rivière : reste au-dessus', bg: 'plage', s: '🥚', n: 4, lum: '#c9fff6' }),
  oeuf2: E.tourne({ h: 'Enroule l’œuf dans les écharpes', bg: 'neige', s: '🧣', n: 5, under: (c, t, u) => { ell(c, 210, 135, 44, 58, '#f6efdc'); for (let i = 0; i < Math.floor(u * 8); i++) rect(c, 164, 90 + i * 12, 92, 11, ['#e5483f', '#3f7bea', '#f2c43b'][i % 3], 5); if (u > .7) ic(c, '💓', 210 + sin(t * 20) * 3, 60, 30); } }),
  oeuf3: E.vite({ h: 'Appuie vite pour aider l’œuf à éclore', bg: 'desert', n: 18, under: (c, t, u, p) => { const j = sin(t * 34) * (p * 5 + u * 3); if (u > .92) return ic(c, '🦕', 210, 140, 130); ell(c, 210 + j, 145, 62, 80, '#f6efdc'); for (let i = 0; i < 6; i++) ell(c, 210 + j + (hash(i) - .5) * 84, 145 + (hash(i, 2) - .5) * 100, 7, 6, '#c9d8a0'); if (u > .25) ln(c, [[160 + j, 130], [185 + j, 145], [200 + j, 122]], '#5b4426', 3); if (u > .5) ln(c, [[200 + j, 122], [225 + j, 146], [245 + j, 124], [264 + j, 140]], '#5b4426', 4); } }),
  // ── Réveiller Boulon ──
  robot1: E.trous({ h: 'Casse la glace pour sortir la batterie, pas les flocons', bg: 'glace', s: '🔋', no: '❄', n: 7 }),
  robot2: E.arret({ h: 'Prends la vis quand le serpent dort vraiment', bg: 'desert', s: '🐍', n: 3, swing: .35 }),
  robot3: E.place({ h: 'Remonte Boulon, pièce par pièce', bg: 'atelier', under: (c, t) => { rect(c, 160, 110, 100, 96, '#8fa2b8', 12); rect(c, 172, 46, 76, 58, '#a9bccf', 10); rect(c, 168, 206, 24, 40, '#6b7a8c', 5); rect(c, 228, 206, 24, 40, '#6b7a8c', 5); ell(c, 210, 30 + sin(t * 5) * 2, 6, 6, '#e5483f'); }, p: [['💡', 192, 74, 26], ['💡', 228, 74, 26], ['🔋', 210, 156, 44], ['🔩', 146, 130, 34]] }),
};
export const GAMES = Object.fromEntries(Object.entries(C).map(([k, f]) => ['t_' + k, f]));
