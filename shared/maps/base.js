// La base polaire : salles, couloirs, portes, conduits, meubles, postes et missions. Coordonnées en cases.
// Postes : « n » = mur du haut-droite, « w » = mur du haut-gauche, « f » = au sol, « p » = devant un meuble, « b » = autour d'un équipement.
const ROOMS = {
  refectoire: ['Réfectoire', 22, 2, 13, 10, '#b98d5f'],
  infirmerie: ['Infirmerie', 11, 5, 8, 7, '#7fb8b4'],
  gennord: ['Générateur nord', 1, 5, 7, 7, '#a8776a'],
  chaufferie: ['Chaufferie', 1, 17, 7, 9, '#b0654f'],
  securite: ['Sécurité', 11, 17, 6, 6, '#7d86a8'],
  gensud: ['Générateur sud', 1, 31, 7, 7, '#a8776a'],
  electricite: ['Électricité', 12, 28, 8, 7, '#b5a052'],
  entrepot: ['Entrepôt', 23, 29, 10, 11, '#94846f'],
  admin: ['Administration', 31, 17, 8, 7, '#8d9c63'],
  radio: ['Radio', 36, 34, 7, 6, '#6f93b8'],
  degivrage: ['Dégivrage', 43, 2, 8, 7, '#8fa3b5'],
  ventilation: ['Ventilation', 42, 13, 6, 5, '#6fa585'],
  observatoire: ['Observatoire', 52, 16, 6, 8, '#8577ab'],
  labo: ['Laboratoire', 46, 28, 8, 7, '#6f9fa8'],
};

const HALLS = [
  [3, 13, 28, 14], [4, 12, 5, 12], [14, 12, 15, 12], [4, 15, 5, 16], [13, 15, 14, 16], [8, 19, 10, 20],
  [4, 26, 5, 30], [8, 36, 22, 37], [15, 35, 16, 35], [27, 12, 28, 28], [29, 20, 30, 21],
  [35, 5, 42, 6], [49, 9, 50, 27], [48, 15, 48, 16], [51, 19, 51, 20], [33, 31, 45, 32], [39, 33, 40, 33],
];

const line = (x1, y1, x2, y2) => { const r = []; for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) r.push([x, y]); return r; };
const DOORS = {
  refectoire: [line(27, 12, 28, 12), line(35, 5, 35, 6)],
  infirmerie: [line(14, 12, 15, 12)],
  gennord: [line(4, 12, 5, 12)],
  securite: [line(13, 16, 14, 16), line(10, 19, 10, 20)],
  gensud: [line(4, 30, 5, 30), line(8, 36, 8, 37)],
  electricite: [line(15, 35, 16, 35)],
  entrepot: [line(22, 36, 22, 37), line(27, 28, 28, 28), line(33, 31, 33, 32)],
};


const PROPS = [
  [27, 5, 3, 3, 'bigtable'], [23, 4, 2, 2, 'table'], [32, 4, 2, 2, 'table'], [23, 8, 2, 2, 'table'], [32, 8, 2, 2, 'table'],
  [11, 6, 1, 2, 'bed'], [14, 6, 1, 2, 'bed'], [18, 8, 1, 1, 'cabinet'], [18, 9, 1, 1, 'cabinet'],
  [3, 7, 3, 3, 'gen'], [3, 33, 3, 3, 'gen'],
  [3, 20, 3, 3, 'boiler'], [7, 25, 1, 1, 'crate'],
  [15, 19, 1, 2, 'desk'], [12, 22, 1, 1, 'plant'],
  [14, 31, 1, 2, 'rack'], [17, 31, 1, 2, 'rack'], [19, 34, 1, 1, 'crate'],
  [26, 32, 2, 2, 'crate'], [29, 33, 2, 2, 'crate'], [26, 36, 2, 2, 'crate'], [31, 30, 1, 1, 'crate'], [32, 38, 1, 1, 'crate'], [30, 37, 1, 1, 'crate'],
  [34, 20, 2, 2, 'holotable'], [38, 23, 1, 1, 'plant'],
  [40, 37, 2, 1, 'desk'], [42, 39, 1, 1, 'plant'],
  [46, 5, 2, 2, 'cannon'], [43, 8, 1, 1, 'crate'],
  [44, 15, 2, 1, 'planter'], [42, 17, 1, 1, 'plant'],
  [55, 19, 2, 2, 'telescope'], [52, 23, 1, 1, 'plant'],
  [50, 31, 2, 2, 'labtable'], [53, 34, 1, 1, 'cabinet'],
];


const S = {
  fils_elec: [13, 28, 'n'], fils_entrepot: [24, 29, 'n'], fils_admin: [33, 17, 'n'], fils_refectoire: [24, 2, 'n'], fils_obs: [57, 16, 'n'], fils_secu: [11, 22, 'w'],
  badge: [35, 17, 'n'],
  donnees_refectoire: [30, 2, 'n'], donnees_degivrage: [45, 2, 'n'], donnees_elec: [16, 28, 'n'], donnees_radio: [37, 34, 'n'], donnees_obs: [53, 16, 'n'], envoi: [38, 17, 'n'],
  bidon: [23, 33, 'w'], plein_nord: [1, 8, 'w'], plein_sud: [1, 35, 'w'],
  echantillon: [17, 5, 'n'], scanner: [12, 10, 'f'],
  console: [1, 21, 'w'], numeros: [2, 17, 'n'], calibrer: [19, 28, 'n'],
  glace: [48, 2, 'n'], poubelle: [33, 2, 'n'], broyeur: [23, 39, 'w'],
  courant: [12, 31, 'w'], relais_nord: [3, 5, 'n'], relais_sud: [1, 37, 'w'], relais_degivrage: [50, 2, 'n'], relais_radio: [41, 34, 'n'], relais_labo: [47, 28, 'n'],
  viser: [55, 16, 'n'], filtre: [46, 13, 'n'], regler_nord: [1, 6, 'w'], regler_sud: [1, 32, 'w'], balises: [46, 34, 'w'],
  // réparations
  vanne1: [1, 18, 'w'], vanne2: [1, 24, 'w'], code1: [43, 13, 'n'], code2: [31, 23, 'w'], disjoncteur: [12, 33, 'w'], antenne: [36, 37, 'w'],
  // équipements
  bouton: [28, 6, 'b'], carte: [34.5, 20.5, 'b'], cameras: [16, 17, 'n'],
};

const SABOTAGES = {
  chaudiere: { name: 'Chaudière en surchauffe', room: 'chaufferie', btn: 'Surchauffe', crisis: true, st: ['vanne1', 'vanne2'], help: 'Deux personnes doivent tenir les deux vannes en même temps' },
  air: { name: 'Ventilation coupée', room: 'ventilation', btn: 'Couper l’air', crisis: true, st: ['code1', 'code2'], help: 'Tapez le code en Ventilation et en Administration' },
  lumiere: { name: 'Panne de courant', room: 'electricite', btn: 'Couper la lumière', st: ['disjoncteur'], help: 'Remettez les interrupteurs en Électricité' },
  radio: { name: 'Radio brouillée', room: 'radio', btn: 'Brouiller', st: ['antenne'], help: 'Réglez l’antenne en Radio' },
};


const TASKS = {
  fils: { name: 'Réparer les fils', type: 'common', steps: (pick) => pick(['fils_elec', 'fils_entrepot', 'fils_admin', 'fils_refectoire', 'fils_obs', 'fils_secu'], 3).map((s) => [s, 'fils']) },
  badge: { name: 'Passer le badge', type: 'common', steps: () => [['badge', 'badge']] },
  donnees: { name: 'Transférer les données', type: 'short', steps: (pick) => [[pick(['donnees_refectoire', 'donnees_degivrage', 'donnees_elec', 'donnees_radio', 'donnees_obs'], 1)[0], 'telecharger'], ['envoi', 'envoyer']] },
  numeros: { name: 'Déverrouiller les vannes', type: 'short', steps: () => [['numeros', 'numeros']] },
  calibrer: { name: 'Calibrer le distributeur', type: 'short', steps: () => [['calibrer', 'calibrer']] },
  courant: { name: 'Dévier le courant', type: 'short', steps: (pick) => [['courant', 'curseur'], [pick(['relais_nord', 'relais_sud', 'relais_degivrage', 'relais_radio', 'relais_labo'], 1)[0], 'fusible']] },
  viser: { name: 'Orienter le télescope', type: 'short', steps: () => [['viser', 'viser']] },
  filtre: { name: 'Nettoyer le filtre à air', type: 'short', steps: () => [['filtre', 'filtre']] },
  balises: { name: 'Allumer les balises', type: 'short', steps: () => [['balises', 'balises']] },
  regler: { name: 'Régler les générateurs', type: 'long', steps: () => [['regler_nord', 'regler'], ['regler_sud', 'regler']] },
  plein: { name: 'Remplir les générateurs', type: 'long', steps: () => [['bidon', 'verser'], ['plein_nord', 'verser'], ['bidon', 'verser'], ['plein_sud', 'verser']] },
  echantillon: { name: 'Analyser un échantillon', type: 'long', steps: () => [['echantillon', 'lancer'], ['echantillon', 'analyse']] },
  console: { name: 'Relancer la chaudière', type: 'long', steps: () => [['console', 'memoire']] },
  scanner: { name: 'Passer au scanner', type: 'long', steps: () => [['scanner', 'scanner']] },
  glace: { name: 'Briser la glace du toit', type: 'long', steps: () => [['glace', 'glace']] },
  poubelle: { name: 'Vider les déchets', type: 'long', steps: () => [['poubelle', 'levier'], ['broyeur', 'levier']] },
};

export const base = {
  id: 'base', name: 'Base polaire', w: 59, h: 41, rooms: ROOMS, halls: HALLS, doors: DOORS, props: PROPS, stations: S, sabotages: SABOTAGES, tasks: TASKS,
  vents: [[13, 9], [12, 18], [18, 30], [7, 5], [7, 18], [7, 31], [6, 25], [22, 10], [37, 22], [49, 22], [44, 3], [53, 18], [52, 29], [56, 23]],
  nets: [[0, 1, 2], [3, 4], [5, 6], [7, 8, 9], [10, 11], [12, 13]],
  cams: [[39, 6, 'Couloir dégivrage'], [10, 14, 'Couloir ouest'], [28, 20, 'Couloir central'], [50, 15, 'Couloir est']],
  floors: [{ name: 'Base', rect: [0, 0, 58, 40], bg: 'snow' }], stairs: [], decor: [], flat: [],
  seats: [28.5, 6.5, 2.6, 2.6], home: [28.5, 14, 9, 9],
};
