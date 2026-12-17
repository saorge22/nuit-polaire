// Les quatre régions du Grand Express : lieux, décors, habitants et missions. Le train lui-même est dans train.js.
// Lieu : [nom, x, y, largeur, hauteur, couleur, { cut: coins arrondis, in: bâtiment }]   Décor : [lieu, position 0..1, position 0..1, taille, objet, variante]
// Mission : [identifiant, nom, lieu, objet devant lequel elle se fait, 1 = commune]
export const REGIONS = [
  {
    key: 'foret', name: 'Forêt Profonde', gare: 'Gare des Sapins', icon: '🌲', col: '#7a6a45', vent: 'Terrier',
    rooms: {
      f_clairiere: ['Clairière des Cerfs', 13, 14, 11, 8, '#5f8a3f', { cut: 3 }], f_cabane: ['Cabane du Bûcheron', 2, 15, 8, 7, '#9a6b42', { in: 1 }], f_riviere: ['Rivière aux Castors', 28, 14, 12, 8, '#4f8a4a', { cut: 3 }],
      f_creux: ['Arbre Creux', 3, 26, 10, 9, '#4f7a3a', { cut: 3 }], f_camp: ['Campement', 17, 26, 11, 9, '#6f8a42', { cut: 3 }], f_grotte: ['Grotte aux Ours', 32, 26, 10, 9, '#6b6a72', { cut: 2, in: 2 }],
    },
    halls: [[17, 12, 19, 13], [5, 12, 6, 14], [27, 12, 29, 14], [10, 18, 12, 19], [24, 17, 27, 18], [6, 22, 8, 26], [19, 22, 21, 25], [34, 22, 36, 25], [13, 30, 16, 31], [28, 30, 31, 31]],
    doors: { f_cabane: [[5, 14, 6, 14], [10, 18, 10, 19]], f_grotte: [[34, 25, 36, 25], [31, 30, 31, 31]] },
    props: [
      ['f_clairiere', .5, .45, 2, 'souche'], ['f_clairiere', .15, .6, 1, 'cerf'], ['f_clairiere', .85, .4, 1, 'champi', 0], ['f_clairiere', .75, .85, 1, 'champi', 1], ['f_clairiere', .2, .2, 1, 'fleurs'],
      ['f_cabane', .1, .1, 1, 'poele'], ['f_cabane', .9, .1, 2, 'lit', '#b5483a'], ['f_cabane', .55, .5, 1, 'billot'], ['f_cabane', .1, .9, 1, 'buches'], ['f_cabane', .3, .9, 1, 'buches'],
      ['f_riviere', .55, .35, 2, 'etang', 0], ['f_riviere', .85, .6, 2, 'barrage'], ['f_riviere', .2, .75, 2, 'canoe'], ['f_riviere', .45, .9, 1, 'roseaux'], ['f_riviere', .3, .1, 1, 'roseaux'],
      ['f_creux', .5, .35, 3, 'creux'], ['f_creux', .9, .55, 1, 'ruche'], ['f_creux', .2, .75, 1, 'champi', 1], ['f_creux', .7, .9, 1, 'fleurs'],
      ['f_camp', .5, .5, 2, 'feu'], ['f_camp', .15, .3, 2, 'tente', '#d9733a'], ['f_camp', .85, .7, 2, 'tente', '#3f8f9a'], ['f_camp', .5, .95, 1, 'buches'], ['f_camp', .8, .15, 1, 'guitare'],
      ['f_grotte', .5, .4, 2, 'ours'], ['f_grotte', .1, .6, 1, 'cristal', '#7fd8ff'], ['f_grotte', .9, .8, 1, 'cristal', '#c79bff'], ['f_grotte', .85, .1, 1, 'cristal', '#7cf2a8'],
    ],
    shorts: [['f_bois', 'Fendre les bûches', 'f_cabane', 'billot'], ['f_miel', 'Suivre l’abeille jusqu’au miel', 'f_creux', 'ruche'], ['f_champi', 'Trier les champignons', 'f_clairiere', 'champi'], ['f_castor', 'Aider les castors à finir leur barrage', 'f_riviere', 'barrage'], ['f_grille', 'Griller des guimauves', 'f_camp', 'feu'], ['f_ours', 'Passer devant l’ours sans le réveiller', 'f_grotte', 'ours'], ['f_cerf', 'Retrouver le faon caché', 'f_clairiere', 'souche', 1]],
    extra: { f_tente: ['f_camp', 'tente'], f_canoe: ['f_riviere', 'canoe'], f_fleur: ['f_creux', 'fleurs'] },
    vents: [['f_quai', .1, .8], ['f_clairiere', .85, .7], ['f_creux', .15, .4], ['f_riviere', .5, .75], ['f_grotte', .2, .9], ['f_camp', .3, .85]], nets: [[0, 1, 2], [3, 4, 5]],
    npcs: [['bucheron', 'Boris le bûcheron', 'f_cabane', .5, .8, { b: '#c8392f', t: '#3b2a20', h: 'dreadlong', hc: '#a8562c', s: '#e6c3a2', x: '🪓' }, ['J’ai promis aux castors de ne plus couper. Alors je range. Je range des bûches.', 'Le train siffle ? Cours ! Enfin, moi je reste.']], ['scout', 'Lison la scoute', 'f_camp', .35, .4, { b: '#5b8a3f', t: '#f2d83b', h: 'casquette', hc: '#3b2416', s: '#a8714b', x: '🔦' }, ['J’ai monté la tente en deux minutes. Le sens, on verra plus tard.', 'Si l’ours ronfle, tout va bien. S’il ne ronfle plus, on court.']]],
    cams: [[20, 18, 'Clairière'], [22, 30, 'Campement']],
  },
  {
    key: 'neige', name: 'Grand Nord', gare: 'Gare du Yéti', icon: '❄', col: '#a9c4d8', vent: 'Tunnel',
    rooms: {
      n_igloos: ['Village Igloo', 2, 14, 12, 8, '#c4dcec', { cut: 3 }], n_lac: ['Lac Gelé', 17, 14, 12, 9, '#8fc6e0', { cut: 4 }], n_chalet: ['Chalet à Raclette', 33, 14, 8, 7, '#a8713f', { in: 1 }],
      n_sommet: ['Repaire du Yéti', 2, 26, 11, 9, '#b4cde2', { cut: 3 }], n_luge: ['Piste de Luge', 17, 27, 11, 8, '#cfe2f0', { cut: 3 }], n_glace: ['Grotte de Glace', 32, 25, 11, 10, '#7fb0d4', { cut: 3, in: 2 }],
    },
    halls: [[7, 12, 9, 13], [21, 12, 23, 13], [29, 12, 30, 12], [29, 13, 36, 13], [14, 17, 16, 18], [29, 18, 32, 19], [6, 22, 8, 25], [21, 23, 23, 26], [36, 21, 37, 24], [13, 30, 16, 31], [28, 30, 31, 31]],
    doors: { n_chalet: [[33, 13, 36, 13], [32, 18, 32, 19]], n_glace: [[36, 24, 37, 24], [31, 30, 31, 31]] },
    props: [
      ['n_igloos', .2, .3, 2, 'igloo'], ['n_igloos', .85, .35, 2, 'igloo'], ['n_igloos', .5, .55, 1, 'bonhomme'], ['n_igloos', .15, .8, 1, 'sapinneige'], ['n_igloos', .75, .9, 1, 'pingouin'],
      ['n_lac', .5, .45, 1, 'peche'], ['n_lac', .8, .7, 1, 'pingouin'], ['n_lac', .25, .7, 1, 'pingouin'], ['n_lac', .85, .25, 1, 'patins'],
      ['n_chalet', .5, .45, 2, 'raclette'], ['n_chalet', .1, .1, 1, 'poele'], ['n_chalet', .9, .9, 1, 'buches'], ['n_chalet', .1, .95, 1, 'skis'],
      ['n_sommet', .5, .35, 2, 'yeti'], ['n_sommet', .15, .7, 1, 'sapinneige'], ['n_sommet', .85, .75, 1, 'os'], ['n_sommet', .9, .3, 1, 'glacon'],
      ['n_luge', .25, .4, 2, 'luge'], ['n_luge', .8, .25, 1, 'drapeau'], ['n_luge', .85, .8, 1, 'sapinneige'], ['n_luge', .5, .9, 1, 'drapeau'],
      ['n_glace', .5, .4, 3, 'mammouth'], ['n_glace', .1, .6, 1, 'glacon'], ['n_glace', .9, .75, 1, 'glacon'], ['n_glace', .85, .15, 1, 'cristal', '#8fe4ff'],
    ],
    shorts: [['n_bonhomme', 'Habiller le bonhomme de neige', 'n_igloos', 'bonhomme'], ['n_peche', 'Pêcher sous la glace', 'n_lac', 'peche'], ['n_raclette', 'Couler la raclette', 'n_chalet', 'raclette'], ['n_yeti', 'Chatouiller le yéti', 'n_sommet', 'yeti'], ['n_luge', 'Descendre la piste de luge', 'n_luge', 'luge'], ['n_mammouth', 'Dégivrer le mammouth', 'n_glace', 'mammouth'], ['n_moufles', 'Retrouver les moufles par paires', 'n_igloos', 'igloo', 1]],
    extra: { n_patins: ['n_lac', 'patins'], n_poele: ['n_chalet', 'poele'], n_os: ['n_sommet', 'os'] },
    vents: [['n_quai', .1, .8], ['n_igloos', .6, .2], ['n_sommet', .3, .85], ['n_lac', .5, .85], ['n_luge', .6, .55], ['n_glace', .25, .85]], nets: [[0, 1, 2], [3, 4, 5]],
    npcs: [['nanouk', 'Nanouk', 'n_igloos', .4, .85, { b: '#2f6a9a', t: '#fff', h: 'capuche', hc: '#f1ead9', s: '#c99a73', x: '🐟' }, ['Mon igloo a trois pièces. Elles sont toutes froides.', 'Les pingouins ? Ils attendent le train aussi. Ils n’ont pas de billet.']], ['raclette', 'Tante Gisèle', 'n_chalet', .3, .75, { b: '#b5483a', t: '#fff', h: 'chignon', hc: '#e9e9e9', s: '#f2d6bd', x: '🧀' }, ['Encore une part ? … Ce n’était pas une question.', 'Le yéti vient tous les mardis. Il fait la vaisselle, lui.']]],
    cams: [[23, 18, 'Lac gelé'], [8, 18, 'Village']],
  },
  {
    key: 'desert', name: 'Désert Brûlant', gare: 'Gare du Cactus', icon: '🌵', col: '#c99a5a', vent: 'Puits',
    rooms: {
      d_oasis: ['Oasis', 14, 14, 12, 9, '#c9b060', { cut: 4 }], d_saloon: ['Saloon Vide', 2, 14, 8, 8, '#8f5f3a', { in: 1 }], d_pyramide: ['Pyramide', 30, 14, 11, 9, '#c9a055', { in: 2 }],
      d_canyon: ['Canyon Rouge', 2, 26, 11, 9, '#c0714a', { cut: 3 }], d_os: ['Cimetière des Géants', 17, 27, 11, 8, '#d8b878', { cut: 3 }], d_camp: ['Caravane', 32, 27, 11, 8, '#d0a560', { cut: 3 }],
    },
    halls: [[18, 12, 20, 13], [5, 12, 6, 13], [29, 12, 30, 12], [29, 13, 35, 13], [10, 17, 13, 18], [26, 18, 29, 19], [5, 22, 7, 25], [20, 23, 22, 26], [35, 23, 37, 26], [13, 30, 16, 31], [28, 30, 31, 31]],
    doors: { d_saloon: [[5, 13, 6, 13], [10, 17, 10, 18]], d_pyramide: [[33, 13, 35, 13], [29, 18, 29, 19], [35, 23, 37, 23]] },
    props: [
      ['d_oasis', .5, .45, 2, 'etang', 1], ['d_oasis', .2, .4, 1, 'palmier'], ['d_oasis', .8, .35, 1, 'palmier'], ['d_oasis', .3, .8, 1, 'palmier'], ['d_oasis', .8, .8, 2, 'chameau'],
      ['d_saloon', .5, .1, 1, 'comptoir'], ['d_saloon', .65, .1, 1, 'comptoir'], ['d_saloon', .1, .5, 1, 'piano'], ['d_saloon', .6, .6, 1, 'tableronde'], ['d_saloon', .1, .95, 1, 'tonneau'], ['d_saloon', .9, .9, 1, 'tonneau'],
      ['d_pyramide', .5, .45, 2, 'sarcophage'], ['d_pyramide', .1, .1, 1, 'torche'], ['d_pyramide', .9, .1, 1, 'torche'], ['d_pyramide', .9, .9, 1, 'jarre'], ['d_pyramide', .1, .9, 1, 'jarre'], ['d_pyramide', .85, .5, 1, 'coffre'],
      ['d_canyon', .25, .35, 2, 'rocher'], ['d_canyon', .8, .3, 1, 'cactus'], ['d_canyon', .55, .6, 1, 'serpent'], ['d_canyon', .2, .85, 1, 'cactus'], ['d_canyon', .85, .8, 1, 'vautour'],
      ['d_os', .3, .35, 2, 'crane'], ['d_os', .7, .55, 2, 'cotes'], ['d_os', .4, .9, 1, 'cactus'], ['d_os', .9, .2, 1, 'os'],
      ['d_camp', .25, .35, 2, 'tente', '#b5483a'], ['d_camp', .75, .3, 2, 'tente', '#3f5f9a'], ['d_camp', .5, .75, 1, 'tapis'], ['d_camp', .85, .8, 1, 'jarre'],
    ],
    shorts: [['d_eau', 'Amener l’eau à l’oasis', 'd_oasis', 'etang'], ['d_chameau', 'Ne pas perdre le chameau de vue', 'd_oasis', 'chameau'], ['d_piano', 'Jouer du piano au saloon', 'd_saloon', 'piano'], ['d_momie', 'Rembobiner la momie', 'd_pyramide', 'sarcophage'], ['d_serpent', 'Charmer le serpent', 'd_canyon', 'serpent'], ['d_os', 'Remonter le squelette du géant', 'd_os', 'crane'], ['d_tapis', 'Trouver le bon tapis volant', 'd_camp', 'tapis', 1]],
    extra: { d_coffre: ['d_pyramide', 'coffre'], d_cotes: ['d_os', 'cotes'], d_bar: ['d_saloon', 'comptoir'] },
    vents: [['d_quai', .1, .8], ['d_oasis', .15, .6], ['d_canyon', .5, .85], ['d_pyramide', .25, .7], ['d_camp', .15, .75], ['d_os', .6, .9]], nets: [[0, 1, 2], [3, 4, 5]],
    npcs: [['sherif', 'Shérif Poussière', 'd_saloon', .4, .8, { b: '#8a6b42', t: '#f2c43b', h: 'chapeau', hc: '#4b3a2a', s: '#c99a73', x: '⭐' }, ['Dans cette ville, c’est moi la loi. Et la population. Et le barman.', 'J’ai un suspect : toi. Non ? Alors toi, derrière.']], ['marchande', 'Yasmine', 'd_camp', .5, .5, { b: '#b5486a', t: '#f2c43b', h: 'long', hc: '#1c1418', s: '#a8714b', x: '🫖' }, ['Ce tapis vole. Celui-là aussi, mais il ne revient pas.', 'Un thé ? Le train est toujours en retard. Sauf quand tu l’es.']]],
    cams: [[20, 18, 'Oasis'], [35, 18, 'Pyramide']],
  },
  {
    key: 'ville', name: 'Ville Détruite', gare: 'Gare Centrale (ce qu’il en reste)', icon: '🏚', col: '#63656b', vent: 'Égout',
    rooms: {
      v_rue: ['Carrefour', 14, 14, 12, 9, '#565a62', { cut: 1 }], v_super: ['Supermarché Pillé', 2, 14, 9, 8, '#8f9a98', { in: 1 }], v_metro: ['Station de Métro', 30, 14, 11, 8, '#7d8894', { in: 1 }],
      v_immeuble: ['Immeuble Penché', 3, 26, 10, 9, '#8a7360', { in: 1 }], v_parc: ['Parc d’Attractions', 17, 27, 11, 8, '#6a6f5a', { cut: 3 }], v_labo: ['Atelier des Robots', 32, 26, 10, 9, '#6b7684', { in: 1 }],
    },
    halls: [[18, 12, 20, 13], [6, 12, 7, 13], [29, 12, 30, 12], [29, 13, 35, 13], [11, 17, 13, 18], [26, 17, 29, 18], [6, 22, 8, 25], [20, 23, 22, 26], [35, 22, 37, 25], [13, 30, 16, 31], [28, 30, 31, 31]],
    doors: { v_super: [[6, 13, 7, 13], [11, 17, 11, 18]], v_metro: [[33, 13, 35, 13], [29, 17, 29, 18], [35, 22, 37, 22]], v_immeuble: [[6, 25, 8, 25], [13, 30, 13, 31]], v_labo: [[35, 25, 37, 25], [31, 30, 31, 31]] },
    props: [
      ['v_rue', .2, .25, 2, 'voiture', '#b5483a'], ['v_rue', .8, .75, 2, 'voiture', '#4b7a9a'], ['v_rue', .55, .5, 1, 'feurouge'], ['v_rue', .85, .2, 1, 'lampadaire'], ['v_rue', .15, .85, 1, 'gravats'],
      ['v_super', .2, .15, 1, 'rayon', 0], ['v_super', .35, .15, 1, 'rayon', 1], ['v_super', .5, .15, 1, 'rayon', 2], ['v_super', .7, .7, 1, 'caisse'], ['v_super', .15, .75, 1, 'caddie'], ['v_super', .35, .75, 1, 'caddie'],
      ['v_metro', .25, .3, 2, 'rame'], ['v_metro', .45, .3, 2, 'rame'], ['v_metro', .85, .2, 1, 'distributeur'], ['v_metro', .85, .85, 1, 'gravats'], ['v_metro', .15, .9, 1, 'rat'],
      ['v_immeuble', .15, .15, 2, 'lit', '#5f7a9a'], ['v_immeuble', .85, .2, 1, 'tele'], ['v_immeuble', .5, .5, 1, 'tableronde'], ['v_immeuble', .9, .85, 1, 'gravats'], ['v_immeuble', .1, .8, 1, 'mur'],
      ['v_parc', .4, .35, 3, 'granderoue'], ['v_parc', .85, .65, 2, 'autotamp'], ['v_parc', .2, .85, 1, 'peluche'], ['v_parc', .75, .2, 1, 'baril'],
      ['v_labo', .45, .35, 2, 'robot'], ['v_labo', .1, .1, 1, 'armoire'], ['v_labo', .9, .2, 1, 'armoire'], ['v_labo', .85, .8, 1, 'baril'], ['v_labo', .15, .85, 1, 'engrenages'],
    ],
    shorts: [['v_feu', 'Réparer le feu tricolore', 'v_rue', 'feurouge'], ['v_courses', 'Faire les courses avec la liste', 'v_super', 'caisse'], ['v_metro', 'Traverser le métro dans le noir', 'v_metro', 'rame'], ['v_robot', 'Rebrancher le robot', 'v_labo', 'robot'], ['v_roue', 'Arrêter la grande roue', 'v_parc', 'granderoue'], ['v_rat', 'Attraper les rats du métro', 'v_metro', 'rat'], ['v_tag', 'Nettoyer le mur tagué', 'v_immeuble', 'mur', 1]],
    extra: { v_tele: ['v_immeuble', 'tele'], v_outils: ['v_labo', 'engrenages'], v_rayon: ['v_super', 'rayon'] },
    vents: [['v_quai', .1, .8], ['v_rue', .45, .85], ['v_immeuble', .5, .85], ['v_metro', .6, .75], ['v_labo', .5, .85], ['v_parc', .55, .85]], nets: [[0, 1, 2], [3, 4, 5]],
    npcs: [['mamie', 'Mamie Béton', 'v_immeuble', .6, .75, { b: '#7a4f8a', t: '#f0c4dc', h: 'chignon', hc: '#cfcfcf', s: '#e6c3a2', x: '🪴' }, ['L’immeuble penche ? Non, c’est la ville qui est de travers.', 'Au moins, il n’y a plus de voisins du dessus. Ni de dessus.']], ['mecano', 'Zed le bricoleur', 'v_labo', .7, .6, { b: '#ee7d1b', t: '#3b3b3b', h: 'bandeau', hc: '#23283a', s: '#8a5a3c', x: '🔧' }, ['J’ai réparé ce robot onze fois. Il m’a cassé douze fois.', 'Si tu trouves une vis par terre, elle est à moi. Elles sont toutes à moi.']]],
    cams: [[20, 18, 'Carrefour'], [22, 31, 'Parc d’attractions']],
  },
];

/** Grandes histoires qui traversent plusieurs régions : [identifiant, nom, [[poste, mini-jeu, ce qui arrive ensuite], …]] */
export const LONG = [
  ['L_colis', 'Le colis qui gigote', [['f_tente', 'colis1', 'Le colis est attrapé. Il grogne un peu. Prochain arrêt : la neige.'], ['n_poele', 'colis2', 'Il a mangé, il ronronne. L’adresse dit : « au chameau du désert ».'], ['d_chameau', 'colis3', 'C’était un bébé chameau ! Sa maman te lèche le visage.']]],
  ['L_concert', 'Le concert du train', [['f_bois', 'concert1', 'Une belle planche de sapin. Ça fera une guitare.'], ['d_bar', 'concert2', 'Le shérif t’a donné ses cordes. Il jouait faux de toute façon.'], ['v_tele', 'concert3', 'La télé s’allume : toute la ville t’écoute jouer.']]],
  ['L_soupe', 'La soupe de Mamie Béton', [['f_fleur', 'soupe1', 'Un bouquet d’herbes qui sent le dimanche.'], ['n_raclette', 'soupe2', 'De l’eau de glacier, pure depuis dix mille ans.'], ['v_rayon', 'soupe3', 'La soupe est prête. Mamie dit qu’il manque du sel.']]],
  ['L_tresor', 'Le trésor du contrôleur', [['n_os', 'tresor1', 'Une carte gelée ! Elle montre une pyramide.'], ['d_coffre', 'tresor2', 'Dans le coffre : une clé, marquée « ville ».'], ['v_tag', 'tresor3', 'Derrière le mur : le premier billet jamais vendu. Le contrôleur pleure.']]],
  ['L_oeuf', 'L’œuf mystérieux', [['f_canoe', 'oeuf1', 'Un œuf énorme flottait près du canoë. Il est glacé.'], ['n_patins', 'oeuf2', 'Enroulé dans trois écharpes, l’œuf a bougé !'], ['d_cotes', 'oeuf3', 'Crac ! Un petit dinosaure. Il te prend pour sa mère.']]],
  ['L_robot', 'Réveiller Boulon', [['n_mammouth', 'robot1', 'Une vieille batterie était prise dans la glace.'], ['d_serpent', 'robot2', 'Il manquait une vis. Le serpent dormait dessus.'], ['v_outils', 'robot3', '« BIP. BONJOUR. J’AI RATÉ LE TRAIN ? » Boulon est vivant !']]],
];
