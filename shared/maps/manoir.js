// Le Manoir des Ombres : rez-de-chaussée, étage, et chambre sous les étoiles. Coordonnées en cases.
// Les étages sont posés loin les uns des autres sur la même grille ; les escaliers font passer de l'un à l'autre.
// Salle : [nom, x, y, largeur, hauteur, couleur, { cut: coins arrondis, style: sol, rail: balustrade au lieu des murs }]
const rooms = {
  // Rez-de-chaussée
  torture: ['Salle des supplices', 7, 2, 16, 14, '#6b4a48', { cut: 3, style: 'stone' }],
  prison: ['Prison', 30, 2, 16, 14, '#5d6470', { cut: 3, style: 'stone' }],
  couloir: ['Grand couloir', 24, 5, 5, 48, '#7a5b4a', { style: 'carpet' }],
  biblio1: ['Bibliothèque ancienne', 14, 19, 9, 8, '#8a5f3c', { style: 'planks' }],
  biblio2: ['Bibliothèque interdite', 30, 19, 9, 8, '#7b5645', { style: 'planks' }],
  escalier: ['Salle de l’escalier', 14, 29, 9, 8, '#8b7a8f', { style: 'marble' }],
  biblio3: ['Bibliothèque volante', 30, 29, 9, 8, '#86653f', { style: 'planks' }],
  alchimie: ['Antre de l’alchimiste', 2, 40, 21, 17, '#4f6e62', { cut: 4, style: 'stone' }],
  atelier: ['Atelier du savant fou', 30, 40, 21, 17, '#a58a66', { cut: 4, style: 'planks' }],
  // Étage
  palier: ['Palier', 68, 13, 7, 9, '#8b7a8f', { style: 'marble' }],
  galerie: ['Galerie de l’étage', 75, 16, 34, 3, '#6a4a5c', { style: 'runner' }],
  musique: ['Salle de musique', 78, 4, 12, 10, '#85505c', { style: 'planks' }],
  serre: ['Serre carnivore', 95, 4, 12, 10, '#4f7a4c', { style: 'grass' }],
  poupees: ['Chambre des poupées', 78, 21, 12, 10, '#a0708a', { style: 'marble' }],
  guet: ['Salle du guet', 95, 21, 12, 10, '#4d5a86', { style: 'stone' }],
  // Dernier étage
  terrasse: ['Terrasse aux étoiles', 74, 40, 18, 5, '#7d86a6', { style: 'marble', rail: true }],
  chambre: ['Chambre', 76, 46, 14, 11, '#8a5a52', { style: 'planks' }],
};
const halls = [
  [23, 9, 23, 10], [29, 9, 29, 10], [23, 22, 23, 23], [29, 22, 29, 23], [23, 32, 23, 33], [29, 32, 29, 33], [23, 46, 23, 48], [29, 46, 29, 48],
  [83, 14, 84, 15], [100, 14, 101, 15], [83, 19, 84, 20], [100, 19, 101, 20], [82, 45, 83, 45],
];
const line = (x1, y1, x2, y2) => { const r = []; for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) r.push([x, y]); return r; };
const doors = {
  torture: [line(23, 9, 23, 10)], prison: [line(29, 9, 29, 10)], biblio1: [line(23, 22, 23, 23)], biblio2: [line(29, 22, 29, 23)], biblio3: [line(29, 32, 29, 33)],
  alchimie: [line(23, 46, 23, 48)], atelier: [line(29, 46, 29, 48)], musique: [line(83, 14, 84, 14)], poupees: [line(83, 20, 84, 20)],
};

const one = (k, ...l) => l.map(([x, y, v]) => [x, y, 1, 1, k, v]);
const props = [
  // couloir
  ...one('bell', [26, 26]), ...one('candelabra', [24, 12], [28, 12], [24, 38], [28, 38], [24, 52], [28, 52]), ...one('armor', [24, 16], [28, 16], [24, 42], [28, 42], [24, 29], [28, 29]),
  // supplices
  [13, 7, 2, 2, 'slab'], [18, 4, 2, 2, 'wheel'], [9, 11, 2, 2, 'vat', '#8fd13f'], ...one('guillotine', [10, 5]), ...one('maiden', [16, 3], [17, 3]), ...one('cage', [14, 12], [18, 9]), ...one('bones', [19, 13], [8, 8]), ...one('brazier', [17, 12]),
  // prison
  [34, 2, 3, 3, 'cell', 0], [39, 2, 3, 3, 'cell', 1], [42, 8, 3, 3, 'cell', 2], [34, 11, 3, 3, 'cell', 3], ...one('barrel', [31, 12], [40, 13]), ...one('brazier', [39, 9]), ...one('bones', [41, 12]),
  // bibliothèques
  ...one('bookcase', [14, 19], [15, 19], [16, 19], [18, 19], [19, 19], [21, 19], [22, 19], [14, 20], [14, 21], [14, 24], [14, 25]), ...one('lectern', [18, 23]), ...one('candelabra', [22, 26]),
  ...one('bookcase', [30, 19], [31, 19], [32, 19], [34, 19], [35, 19], [37, 19], [38, 19], [30, 20], [30, 25], [30, 26]), [34, 22, 2, 2, 'orrery'],
  ...one('bookcase', [30, 29], [31, 29], [32, 29], [34, 29], [35, 29], [36, 29], [38, 29], [30, 30], [30, 36]), ...one('lectern', [35, 33]), ...one('armchair', [37, 35]),
  // escalier
  [14, 29, 3, 3, 'stairup'], ...one('clock', [20, 29]), ...one('candelabra', [14, 35]), ...one('armor', [22, 36]),
  // alchimiste
  [10, 46, 2, 2, 'cauldron'], [15, 43, 2, 2, 'alembic'], [5, 49, 2, 2, 'alembic'], ...one('potions', [7, 40], [8, 40], [11, 40], [12, 40], [15, 40], [16, 40], [3, 46], [3, 47]), ...one('alchemist', [9, 47]), ...one('crystal', [19, 43, '#b06bff'], [5, 44, '#5fe0ff'], [20, 51, '#ff7bd0']), ...one('barrel', [18, 54], [17, 54]), ...one('brazier', [10, 52]),
  // savant fou
  ...one('easel', [39, 45, 0], [44, 44, 1], [35, 43, 2], [47, 48, 3], [42, 52, 4]), ...one('painter', [40, 47]), ...one('paints', [35, 50], [45, 51], [40, 42]), ...one('statue', [33, 45], [47, 53], [37, 54]), [42, 48, 2, 2, 'tesla'],
  // palier et galerie
  [68, 13, 3, 3, 'stairup'], [68, 18, 3, 3, 'stairdown'], ...one('candelabra', [74, 13], [92, 16], [108, 16]), ...one('armor', [87, 16], [97, 16], [79, 18], [105, 18]),
  // musique
  [83, 4, 2, 2, 'organ'], [80, 9, 2, 2, 'piano'], ...one('candelabra', [78, 4], [89, 4]), ...one('harp', [87, 9]),
  // serre
  [102, 7, 2, 2, 'bigplant'], ...one('carnivore', [96, 5], [99, 4], [105, 10], [96, 11]), ...one('planter', [98, 9], [99, 9], [103, 12], [104, 12]), ...one('mushroom', [106, 5], [95, 13]),
  // poupées
  ...one('dolls', [79, 21], [80, 21], [86, 21], [87, 21], [78, 24], [78, 25]), ...one('crib', [82, 27]), ...one('musicbox', [86, 26]), ...one('chest', [88, 29]),
  // guet
  [98, 24, 2, 2, 'orb'], ...one('mirror', [96, 21], [97, 21], [104, 21], [105, 21], [95, 24], [95, 26]), ...one('armchair', [103, 28]),
  // chambre et terrasse
  [85, 47, 3, 3, 'bed'], [76, 51, 3, 3, 'stairdown'], ...one('wardrobe', [77, 46], [78, 46]), ...one('armchair', [88, 54]), ...one('chest', [85, 55]), ...one('candelabra', [89, 46], [80, 56]), [87, 41, 2, 2, 'scope'], ...one('planter', [74, 40], [91, 44], [74, 44]),
];

const stations = {
  // missions
  squelette: [15, 8, 'p'], pendule: [13, 2, 'n'], crochet: [38, 2, 'n'], gamelle: [40, 5, 'p'], livres: [17, 19, 'n'], runes: [33, 19, 'n'], volants: [33, 29, 'n'], horloge: [20, 30, 'p'],
  bougies1: [25, 12, 'p'], bougies2: [27, 38, 'p'], bougies3: [15, 35, 'p'], bougies4: [92, 17, 'p'], sceau: [26, 5, 'n'],
  tableau: [44, 45, 'p'], couleurs: [36, 50, 'p'], potion: [12, 47, 'p'], feu: [13, 40, 'n'], cristal: [102, 21, 'n'], orgue: [83, 6, 'p'], arroser: [101, 4, 'n'], poupees: [82, 21, 'n'], lampe: [84, 49, 'p'], etoiles: [86, 42, 'p'],
  // réparations
  vanne1: [9, 40, 'n'], vanne2: [2, 51, 'w'], code1: [37, 40, 'n'], code2: [30, 6, 'w'], disjoncteur: [22, 29, 'n'], antenne: [87, 4, 'n'],
  // équipements
  bouton: [26, 26, 'b'], carte: [34.5, 22.5, 'b'], cameras: [98.5, 24.5, 'b'],
};

const sabotages = {
  chaudiere: { name: 'Chaudron instable', room: 'alchimie', btn: 'Faire déborder', crisis: true, st: ['vanne1', 'vanne2'], help: 'Deux personnes doivent tenir les deux vannes chez l’alchimiste' },
  air: { name: 'Gaz toxique', room: 'atelier', btn: 'Lâcher le gaz', crisis: true, st: ['code1', 'code2'], help: 'Tapez le code dans l’Atelier et dans la Prison' },
  lumiere: { name: 'Bougies soufflées', room: 'escalier', btn: 'Souffler les bougies', st: ['disjoncteur'], help: 'Relevez les leviers dans la Salle de l’escalier' },
  radio: { name: 'Malédiction', room: 'musique', btn: 'Maudire', st: ['antenne'], help: 'Brisez le sort dans la Salle de musique, à l’étage' },
};

const tasks = {
  bougies: { name: 'Rallumer les chandeliers', type: 'common', steps: (pick) => pick(['bougies1', 'bougies2', 'bougies3', 'bougies4'], 3).map((s) => [s, 'bougies']) },
  sceau: { name: 'Cacheter la lettre', type: 'common', steps: () => [['sceau', 'sceau']] },
  squelette: { name: 'Remonter le squelette', type: 'short', steps: () => [['squelette', 'squelette']] },
  crochet: { name: 'Crocheter la serrure', type: 'short', steps: () => [['crochet', 'crochet']] },
  gamelle: { name: 'Nourrir les prisonniers', type: 'short', steps: () => [['gamelle', 'gamelle']] },
  livres: { name: 'Ranger les vieux livres', type: 'short', steps: () => [['livres', 'livres']] },
  volants: { name: 'Attraper les livres volants', type: 'short', steps: () => [['volants', 'volants']] },
  horloge: { name: 'Remettre l’horloge à l’heure', type: 'short', steps: () => [['horloge', 'horloge']] },
  couleurs: { name: 'Mélanger les couleurs', type: 'short', steps: () => [['couleurs', 'couleurs']] },
  feu: { name: 'Doser le feu', type: 'short', steps: () => [['feu', 'feu']] },
  cristal: { name: 'Aligner les anneaux du cristal', type: 'short', steps: () => [['cristal', 'cristal']] },
  arroser: { name: 'Abreuver les plantes', type: 'short', steps: () => [['arroser', 'arroser']] },
  poupees: { name: 'Trouver la poupée vivante', type: 'short', steps: () => [['poupees', 'poupees']] },
  lampe: { name: 'Chasser les monstres du lit', type: 'short', steps: () => [['lampe', 'lampe']] },
  pendule: { name: 'Bloquer la lame du pendule', type: 'long', steps: () => [['pendule', 'pendule']] },
  runes: { name: 'Déchiffrer le grimoire', type: 'long', steps: () => [['runes', 'runes'], ['livres', 'livres']] },
  tableau: { name: 'Copier le tableau du savant', type: 'long', steps: () => [['couleurs', 'couleurs'], ['tableau', 'tableau']] },
  potion: { name: 'Préparer la potion', type: 'long', steps: () => [['feu', 'feu'], ['potion', 'potion']] },
  orgue: { name: 'Jouer de l’orgue hanté', type: 'long', steps: () => [['orgue', 'orgue']] },
  etoiles: { name: 'Relier la constellation', type: 'long', steps: () => [['etoiles', 'etoiles']] },
};

// Décor accroché aux murs : [type, x, y, mur, détail]
const on = (k, side, ...l) => l.map(([x, y, v]) => [k, x, y, side, v]);
const decor = [
  ...on('torch', 'w', [24, 7], [24, 19], [24, 25], [24, 35], [24, 50], [30, 12]), ...on('torch', 'n', [11, 2], [18, 2], [33, 2], [42, 2], [81, 16], [89, 16], [105, 16], [95, 21], [106, 21], [17, 40], [34, 40], [46, 40]),
  ...on('torch', 'w', [7, 7], [7, 11], [2, 45]),
  ...on('portrait', 'w', [24, 14, 0], [24, 21, 1], [24, 31, 2], [24, 40, 3], [24, 44, 4], [30, 44, 5], [30, 50, 0], [14, 33, 3]), ...on('portrait', 'n', [78, 16, 1], [86, 16, 2], [94, 16, 4], [103, 16, 5], [39, 40, 2], [41, 40, 5], [43, 40, 3], [45, 40, 1], [18, 29, 4]),
  ...on('chains', 'n', [12, 2], [14, 2], [37, 2]), ...on('chains', 'w', [7, 6], [7, 9], [30, 8]), ...on('tools', 'n', [15, 2]),
  ...on('window', 'n', [80, 4], [86, 4], [97, 4], [104, 4], [80, 46], [84, 46], [86, 46], [88, 46], [72, 13], [73, 13]), ...on('window', 'w', [78, 7], [78, 10], [95, 8], [76, 48], [76, 50]),
  ...on('banner', 'n', [25, 5, '#8e1f3b'], [27, 5, '#8e1f3b']), ...on('banner', 'w', [24, 27, '#5b2a7a'], [24, 36, '#5b2a7a'], [68, 17, '#8e1f3b']),
  ...on('web', 'n', [10, 2], [34, 19], [22, 19]), ...on('web', 'w', [14, 26], [2, 44]),
];
// Décor au sol : [type, x, y, taille, couleur]
const flat = [
  ['blood', 14, 10, 1.1], ['blood', 11, 7, .7], ['blood', 17, 6, .6], ['blood', 20, 11, .9], ['blood', 12, 13, .6], ['straw', 33, 8, 1], ['straw', 38, 12, .9], ['straw', 41, 6, .8],
  ['rug', 17, 22, 3, '#7a2f3d'], ['rug', 33, 25, 2.4, '#3f3a73'], ['rug', 34.5, 34, 3, '#2f6a5d'], ['rug', 84.5, 11, 3, '#4a2f6b'], ['rug', 84, 26, 3.4, '#c9799f'], ['rug', 100.5, 27, 3, '#2f3f7a'], ['rug', 83.5, 52, 3.6, '#7a2f3d'],
  ['paint', 38, 48, 1, '#e5483f'], ['paint', 41, 50, .8, '#3f7bea'], ['paint', 37, 45, .7, '#f2d83b'], ['paint', 45, 47, .9, '#62c25a'], ['paint', 43, 42, .7, '#b65fd6'], ['paint', 34, 48, .8, '#ee7d1b'], ['paint', 40, 53, 1, '#3bd8dc'],
  ['pages', 20, 24, 1], ['pages', 36, 31, 1], ['pages', 32, 22, .8],
];
const circles = [[15.5, 50.5, 2.3, '#7dffb0'], [34.9, 22.9, 0, '#8fb4ff'], [99, 25, 2.1, '#9a8bff']];

export const manoir = {
  id: 'manoir', name: 'Manoir des Ombres', w: 112, h: 62, rooms, halls, doors, props, stations, sabotages, tasks, decor, flat, circles,
  vents: [[20, 7], [80, 29], [16, 25], [19, 49], [32, 8], [37, 25], [33, 52], [31, 34], [88, 12], [96, 8], [88, 51], [105, 29]],
  nets: [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9], [10, 11]],
  cams: [[26.5, 10, 'Couloir nord'], [26.5, 46, 'Couloir sud'], [92, 17.5, 'Galerie de l’étage'], [19, 33, 'Escalier']],
  floors: [{ name: 'Rez-de-chaussée', rect: [2, 2, 50, 56], bg: 'grave' }, { name: 'Étage', rect: [68, 4, 108, 30], bg: 'attic' }, { name: 'Dernier étage', rect: [74, 40, 91, 56], bg: 'sky' }],
  stairs: [[17, 30, 1, 1], [71, 19, 0, -1], [71, 14, 3, 1], [79, 52, 2, -1]],
  seats: [26.5, 26.5, 1.5, 3.3], home: [26.5, 34, 11, 13],
};
