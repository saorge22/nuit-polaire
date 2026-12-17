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
  map: ['Carte', 0, [[0, 'Base polaire'], [1, 'Manoir des Ombres'], [2, 'Île Peace & Ganja'], [3, 'Le Grand Express']]],
  assassins: ['Assassins', 1, 1, 3, 1, ''],
  confirm: ['Révéler le rôle des éjectés', 1, YN],
  meetings: ['Réunions d’urgence par joueur', 1, 0, 9, 1, ''],
  emergencyCd: ['Attente du bouton d’urgence', 15, 0, 60, 5, ' s'],
  discussion: ['Temps de discussion', 15, 0, 120, 15, ' s'],
  voting: ['Temps de vote', 120, 15, 300, 15, ' s'],
  anonymous: ['Votes anonymes', 0, YN],
  speed: ['Vitesse des joueurs', 1, .5, 3, .25, '×'],
  crewVision: ['Vision des équipiers', 1, .25, 5, .25, '×'],
  killerVision: ['Vision des assassins', 1.75, .25, 5, .25, '×'],
  killCd: ['Recharge du meurtre', 30, 10, 60, 2.5, ' s'],
  killDist: ['Distance du meurtre', 1, [[0, 'Courte'], [1, 'Normale'], [2, 'Longue']]],
  bar: ['Barre de missions', 0, [[0, 'Toujours'], [1, 'En réunion'], [2, 'Jamais']]],
  visual: ['Missions visibles', 1, YN],
  common: ['Missions communes', 1, 0, 2, 1, ''],
  long: ['Missions longues', 1, 0, 3, 1, ''],
  short: ['Missions courtes', 2, 0, 5, 1, ''],
  stop: ['Train : durée des arrêts', 90, 45, 240, 15, ' s'],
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

export const SPEED = 4, VISION = 7, LIGHTS_OUT = .15, /* vue normale en cases, et part qu’il en reste en panne de courant */ KILL_DIST = [1.2, 1.8, 2.6], HEAR = 7, HEAR_FULL = 1.2; // voix : portée maximale, et distance où on s’entend à 100 %
export const STOP_MIN = 30, BOARD = 5, EJECT_SHOW = 10; // train : arrêt minimal, délai de départ quand tout le monde est monté, durée de la vidéo
export const FIRST_KILL_CD = 10, SAB_CD = 30, CRISIS = 30, DOOR_TIME = 10, SAMPLE_WAIT = 60;

/** Mini-jeux qui se voient de l'extérieur : ils innocentent le joueur. */
export const VISUAL = new Set(['scanner', 'glace', 'levier', 'balises', 'potion', 'orgue', 'g_lucioles', 'g_tambour', 'g_braise', 'g_recolte', 't_f_grille', 't_n_yeti', 't_d_serpent', 't_v_robot']);
/** Durée minimale côté serveur (secondes), contre la triche. */
export const MIN_TIME = { scanner: 9, telecharger: 7, envoyer: 7, verser: 2, memoire: 5, glace: 3, levier: 1.5, fils: 1, badge: .5,
  potion: 5, orgue: 6, runes: 2, tableau: 3, etoiles: 1.5, pendule: 1.5, feu: 4, poupees: 3, lampe: 1, arroser: 1.5, gamelle: 1.5 };
