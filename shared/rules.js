// Réglages, couleurs et missions : le fichier à modifier pour équilibrer le jeu.
export const TITLE = 'Nuit Polaire';
export const MIN_PLAYERS = 4, MAX_PLAYERS = 15;

export const COLORS = [
  ['Rouge', '#d8342f'], ['Bleu', '#2f55d4'], ['Vert', '#23803a'], ['Rose', '#ec6bb8'], ['Orange', '#ee7d1b'], ['Jaune', '#f2d83b'],
  ['Noir', '#3e444d'], ['Blanc', '#e4ebf2'], ['Violet', '#7338bd'], ['Marron', '#75502f'], ['Cyan', '#3bd8dc'], ['Citron', '#62e33f'],
  ['Bordeaux', '#6f2036'], ['Beige', '#c9b48f'], ['Corail', '#f08a80'],
];

// clé: [libellé, défaut, min, max, pas, unité]  ou  [libellé, défaut, [[valeur, texte], …]]
const YN = [[1, 'Oui'], [0, 'Non']];
export const OPTIONS = {
  assassins: ['Assassins', 1, 1, 3, 1, ''],
  confirm: ['Révéler le rôle des éjectés', 1, YN],
  meetings: ['Réunions d’urgence par joueur', 1, 0, 9, 1, ''],
  emergencyCd: ['Attente du bouton d’urgence', 15, 0, 60, 5, ' s'],
  discussion: ['Temps de discussion', 15, 0, 120, 15, ' s'],
  voting: ['Temps de vote', 120, 15, 300, 15, ' s'],
  anonymous: ['Votes anonymes', 0, YN],
  speed: ['Vitesse des joueurs', 1, .5, 3, .25, '×'],
  crewVision: ['Vision des équipiers', 1, .25, 5, .25, '×'],
  killerVision: ['Vision des assassins', 1.5, .25, 5, .25, '×'],
  killCd: ['Recharge du meurtre', 30, 10, 60, 2.5, ' s'],
  killDist: ['Distance du meurtre', 1, [[0, 'Courte'], [1, 'Normale'], [2, 'Longue']]],
  bar: ['Barre de missions', 0, [[0, 'Toujours'], [1, 'En réunion'], [2, 'Jamais']]],
  visual: ['Missions visibles', 1, YN],
  common: ['Missions communes', 1, 0, 2, 1, ''],
  long: ['Missions longues', 1, 0, 3, 1, ''],
  short: ['Missions courtes', 2, 0, 5, 1, ''],
};
export const defaults = () => Object.fromEntries(Object.entries(OPTIONS).map(([k, o]) => [k, o[1]]));
export function cleanOption(k, v) {
  const o = Object.hasOwn(OPTIONS, k) && OPTIONS[k]; v = Number(v);
  if (!o || !Number.isFinite(v)) return null;
  if (Array.isArray(o[2])) return o[2].some(([x]) => x === v) ? v : null;
  return Math.min(o[3], Math.max(o[2], Math.round(v / o[4]) * o[4]));
}
/** Nombre d'assassins possible selon le nombre de joueurs. */
export const maxAssassins = (n) => (n >= 9 ? 3 : n >= 7 ? 2 : 1);

export const SPEED = 4, VISION = 5.5, KILL_DIST = [1.2, 1.8, 2.6], HEAR = 7;
export const FIRST_KILL_CD = 10, SAB_CD = 30, CRISIS = 30, DOOR_TIME = 10, SAMPLE_WAIT = 60;

export const SABOTAGES = {
  chaudiere: { name: 'Chaudière en surchauffe', room: 'chaufferie', crisis: true, st: ['vanne1', 'vanne2'], help: 'Deux personnes doivent tenir les deux vannes en même temps' },
  air: { name: 'Ventilation coupée', room: 'ventilation', crisis: true, st: ['code1', 'code2'], help: 'Tapez le code en Ventilation et en Administration' },
  lumiere: { name: 'Panne de courant', room: 'electricite', st: ['disjoncteur'], help: 'Remettez les interrupteurs en Électricité' },
  radio: { name: 'Radio brouillée', room: 'radio', st: ['antenne'], help: 'Réglez l’antenne en Radio' },
};

// Missions. steps(pick) renvoie la suite de [poste, mini-jeu].
export const TASKS = {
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
/** Mini-jeux qui se voient de l'extérieur : ils innocentent le joueur. */
export const VISUAL = new Set(['scanner', 'glace', 'levier', 'balises']);
/** Durée minimale côté serveur (secondes), contre la triche. */
export const MIN_TIME = { scanner: 9, telecharger: 7, envoyer: 7, verser: 2, memoire: 5, glace: 3, levier: 1.5, fils: 1, badge: .5 };
