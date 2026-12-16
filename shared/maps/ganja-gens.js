// Les habitants de l'île, leurs histoires et les secrets à trouver.
// [id, nom, lieu, angle, rayon, apparence, ce qu'ils racontent quand on leur parle]
// Apparence : b habit, t bande, h coiffure, hc couleur de cheveux, s peau, x accessoire, sit assis, w marche sur place, tour fait le tour de l'île (degrés par seconde)
const S = ['#e6c3a2', '#8a5a3c', '#6b4330', '#c99a73', '#f2d6bd', '#a8714b'];
export const NPCS = [
  // ── Tacos : la file qui n'avance pas ──
  ['momo', 'Momo l’Affamé', 'tacos', 134.5, 29.8, { b: '#c8493f', t: '#f2d83b', h: 'court', hc: '#2a1c16', s: S[3] }, ['Je suis PREMIER. Depuis mardi.', 'Paco est parti chercher des citrons. Il a dit « deux minutes ».', 'Si je quitte la file, Ginette me vole ma place. Je connais Ginette.']],
  ['ginette', 'Ginette', 'tacos', 132.2, 30, { b: '#b65fa8', t: '#fff', h: 'chignon', hc: '#d8d3dc', s: S[4], x: '👜' }, ['J’attends que Momo craque. Il a cligné des yeux hier.', 'J’ai tricoté trois écharpes dans cette file.', 'Un citron qui roule, un grand cri, puis plus de Paco. Je dis ça, je dis rien.']],
  ['kevin', 'Kévin', 'tacos', 129.4, 30, { b: '#3f7bea', t: '#dfe9ff', h: 'casquette', hc: '#222', s: S[0], x: '📱' }, ['J’ai mis une étoile. La file est bien, mais il n’y a pas de tacos.', 'En vrai je sais pas pourquoi je fais la queue. J’ai vu du monde.']],
  ['odette', 'Docteure Odette', 'tacos', 126.6, 30, { b: '#f4f7f8', t: '#63c2b0', h: 'afro', hc: '#2a1c16', s: S[2] }, ['Je suis la médecin de l’hôpital. C’est ma pause déjeuner.', 'Il y a un monsieur avec la jambe cassée qui m’attend. Dès que j’ai mangé, j’y vais !', 'Non, je n’ai pas demandé son métier. Pourquoi ?']],
  ['raoul', 'Raoul', 'tacos', 123.8, 30, { b: '#5b8a3f', t: '#f2d83b', h: 'tam', hc: '#3b2416', s: S[1] }, ['On est devenus une famille, dans cette file. On fête Noël ensemble.', 'J’ai demandé sa main à Simone entre la 5e et la 6e place.']],
  ['simone', 'Simone', 'tacos', 121, 30, { b: '#e58aae', t: '#fff', h: 'long', hc: '#8a4b2c', s: S[0] }, ['J’ai dit oui à Raoul ! Le mariage se fera dans la file.', 'Le traiteur ? Euh… Paco.']],
  ['rene', 'René le Dernier', 'tacos', 117.6, 30, { b: '#8f8a78', t: '#5d5a4c', h: 'chauve', s: S[4] }, ['Je suis dernier. Quelqu’un arrive, je le laisse passer. C’est ma nature.', 'On m’a dit d’aller voir le coiffeur. Il paraît que j’ai le profil.']],
  ['mouette', 'Mouette Suspecte', 'tacos', 147, 29.8, { kind: 'mouette' }, ['Kraa. (Elle a une miette de taco sur le bec.)', 'Kraa ! (Elle surveille le camion. Elle prépare un coup.)']],
  // ── Hôpital : Paco est là ──
  ['paco', 'Paco', 'hopital', 172, 30.4, { b: '#e8d9b8', t: '#c8493f', h: 'sombrero', hc: '#2a1c16', s: S[3], sit: 1, x: 'platre' }, ['Aïe ! J’ai glissé sur un citron. Un CITRON. Moi, Paco !', 'J’attends la docteure depuis des heures. Elle est partie manger un taco, paraît-il.', 'Quelqu’un garde mon camion, j’espère ? Il doit y avoir deux ou trois clients…', 'Dis à Momo que sa commande est presque prête. Ça le calmera.']],
  ['infirmier', 'Infirmier Tranquille', 'hopital', 160, 30, { b: '#63c2b0', t: '#fff', h: 'dread', hc: '#3b2416', s: S[1], x: '📋' }, ['Numéro 4 ! … Le 4 ? … On en est au 4, monsieur a le 812.', 'Ici on soigne d’abord le stress. Après, on voit pour la jambe.']],
  ['berthe', 'Berthe', 'hopital', 168, 30.6, { b: '#8a6fb5', t: '#e9dff5', h: 'chignon', hc: '#eee', s: S[4], sit: 1 }, ['Je ne suis pas malade. Je viens pour les magazines.', 'Le monsieur au sombrero parle de citrons en dormant.']],
  ['hoquet', 'Hugo Hoquet', 'hopital', 176.5, 30.6, { b: '#ee7d1b', t: '#fff', h: 'court', hc: '#c98b45', s: S[0], sit: 1 }, ['J’ai le ho— le hoquet depuis deux ho— deux mois.', 'On m’a fait peur avec la facture. Ça n’a pas mar— marché.']],
  ['momie', 'Monsieur Momie', 'hopital', 188, 30, { b: '#efe9d8', t: '#cfc7b0', h: 'momie', s: '#efe9d8' }, ['Mmmf mmf. (Il voulait juste un pansement au doigt.)', 'Mmf ! (L’infirmier était très motivé ce jour-là.)']],
  // ── Coiffeur pour chauves ──
  ['figaro', 'Figaro', 'barbier', 98, 30, { b: '#d8342f', t: '#fff', h: 'perruque', hc: '#1c1418', s: S[0], x: '✂' }, ['Je coiffe uniquement les chauves. C’est un art. C’est rapide, aussi.', 'Mes cheveux ? Très vrais. Ne tire pas dessus. N’y pense même pas.', 'Coupe, lustrage, polissage : 30 feuilles. Le peigne est offert.']],
  ['boule', 'Boule', 'barbier', 92, 30.2, { b: '#3f7bea', t: '#f2d83b', h: 'chauve', s: S[0] }, ['Juste les pointes, comme d’habitude.', 'Je veux la même coupe que mon frère.']],
  ['bille', 'Bille', 'barbier', 94.6, 30.2, { b: '#3f9a55', t: '#f2d83b', h: 'chauve', s: S[0] }, ['Mon frère me copie toujours. Regarde, même coupe.', 'Boule dit qu’il a plus de volume. C’est faux.']],
  ['chevelu', 'Axel le Chevelu', 'barbier', 103, 26.8, { b: '#7338bd', t: '#fff', h: 'long', hc: '#e0ab45', s: S[4] }, ['On m’a refusé l’entrée. MOI ! Avec CES cheveux !', 'J’attends de les perdre. J’ai pris un ticket.', 'J’ai vu les cheveux de Figaro bouger. Tout seuls.']],
  ['ampoule', 'Madame Ampoule', 'barbier', 107.5, 29.8, { b: '#f2d83b', t: '#e5483f', h: 'chauve', s: S[1], x: '✨' }, ['Après le polissage, on me voit depuis la plage.', 'Les bateaux me prennent pour un phare. J’en ai sauvé deux.']],
  // ── Magasin ──
  ['lila', 'Lila', 'shop', 68, 33, { b: '#7cc25a', t: '#fff', h: 'dread', hc: '#6b2f8a', s: S[1] }, ['Bienvenue au Bon Bourgeon ! Tout est bio, même la vendeuse.', 'J’ai un bocal qui a disparu. Le Bourgeon Doré. Le plus beau.', 'Zion passe tous les jours acheter une seule feuille. Il est bizarre, non ?']],
  ['zion', 'Zion le Timide', 'shop', 72, 29.8, { b: '#2f9a58', t: '#f2d83b', h: 'tam', hc: '#2a1c16', s: S[2], x: '💌' }, ['Je viens lui dire que je l’aime. … Je vais reprendre une feuille.', 'J’ai 212 feuilles chez moi. Elle croit que je fais un herbier.', 'La lettre est prête depuis avril. C’est ma main qui tremble.']],
  ['inspecteur', 'Inspecteur Gérard', 'shop', 60, 30, { b: '#6b5a45', t: '#3b3128', h: 'chapeau', hc: '#4b3a2a', s: S[0], x: '🔍' }, ['J’enquête sur le Bourgeon Doré. Tout le monde est suspect. Surtout la poule.', 'Indice n°1 : une plume. Indice n°2 : une autre plume. Je sèche.', 'Ma loupe sent la menthe. C’est louche aussi.']],
  ['tatiana', 'Tatiana l’Indécise', 'shop', 77, 29.8, { b: '#e5483f', t: '#ffd1c9', h: 'afro', hc: '#8a3b2c', s: S[5] }, ['La verte ou la verte ? Il y a trop de choix.', 'Je suis entrée en mars. On est quel mois ?']],
  // ── Université ──
  ['prof', 'Professeure Verveine', 'univ', 36, 30.4, { b: '#5b3a82', t: '#f2d83b', h: 'chignon', hc: '#bfc7d1', s: S[4], x: '🎓' }, ['La botanique, c’est l’art d’être patient avec des gens qui ne répondent pas.', 'Interrogation surprise ! … Non ? Tant pis, la surprise était jolie.', 'Le doyen n’est pas venu depuis 1974. Son bureau pousse très bien sans lui.']],
  ['tarik', 'Tarik, étudiant (11e année)', 'univ', 32, 27, { b: '#ee7d1b', t: '#fff', h: 'afro', hc: '#1c1418', s: S[2], x: '📚' }, ['Ma thèse s’appelle « Pourquoi ? ». J’ai la moitié du titre.', 'J’ai presque fini. Ça fait onze ans que j’ai presque fini.']],
  ['noemie', 'Noémie la Major', 'univ', 38.5, 27, { b: '#3fb7c9', t: '#fff', h: 'long', hc: '#1c1418', s: S[3], x: '📖' }, ['J’ai fini la thèse de Tarik à sa place. Ne lui dis pas, ça l’occupe.', 'La forêt pousse en cercle. Personne ne l’a plantée. J’ai vérifié les archives.']],
  ['dort', 'Doudou', 'univ', 47.5, 29.8, { b: '#8f7bc9', t: '#fff', h: 'tam', hc: '#3b2416', s: S[1], x: '💤' }, ['Zzz… présent… zzz…', 'Il a eu 18 à l’examen de sieste. La meilleure note de l’histoire.']],
  // ── Place du Reggae ──
  ['marley', 'Papy Skank', 'reggae', 353, 29.4, { b: '#2f9a58', t: '#e5483f', h: 'dreadlong', hc: '#cfcfcf', s: S[2], x: '🎸' }, ['On répète pour le concert. Depuis 41 ans. On tient la première note.', 'Le secret du reggae ? C’est ce que tu ne joues pas. Alors je ne joue presque rien.']],
  ['rosa', 'Rosa des Basses', 'reggae', 6, 29.6, { b: '#e5483f', t: '#f2d83b', h: 'dread', hc: '#3b2416', s: S[5], x: '🎵' }, ['Si tu sens ton ventre vibrer, c’est ma basse. Ou tu as faim, va voir Paco.', 'Notre batteur a disparu. Il est parti s’acheter un taco…']],
  ['danseur', 'Jojo les Hanches', 'reggae', 10, 27.4, { b: '#f2d83b', t: '#2f9a58', h: 'afro', hc: '#2a1c16', s: S[1], w: 3 }, ['Je danse depuis samedi. Quel samedi ? Bonne question.', 'Gauche, droite, on respire. Voilà, tu sais tout.']],
  ['vieille', 'Mamie Vinyle', 'reggae', 346.5, 27.4, { b: '#8a3f6a', t: '#f0c4dc', h: 'chignon', hc: '#e9e9e9', s: S[2], w: 2 }, ['J’étais choriste ! Puis fermière, puis pirate. Surtout pirate.', 'La bouteille à la mer, sur la plage… c’est moi qui l’ai lancée en 1962.']],
  // ── Plantation ──
  ['jardinier', 'Ti-Jean Jardin', 'serre', 209, 30, { b: '#6b8a3f', t: '#3b4a22', h: 'paille', hc: '#5b3a22', s: S[2], x: '🌱' }, ['Je parle aux plantes. Celle du fond répond. Elle est malpolie.', 'La grande, au milieu, elle s’appelle Jacqueline. Dis bonjour à Jacqueline.']],
  ['fourmi', 'Mirabelle', 'serre', 236, 30.2, { b: '#e0c27a', t: '#8a5f3c', h: 'long', hc: '#c8493f', s: S[4], x: '🧺' }, ['J’ai compté les feuilles : 48 212. Puis il y a eu du vent.', 'Germaine vient pondre dans mes plants. Ses œufs sentent le basilic.']],
  ['epouv', 'Epou, l’épouvantail', 'serre', 217, 27, { b: '#b5843a', t: '#7a3f22', h: 'paille', hc: '#e0c27a', s: '#e0cf9a' }, ['… (Il n’a pas bougé. Mais tout à l’heure, il était à gauche.)', 'Chut. Je travaille.']],
  // ── Temple ──
  ['jah', 'Sage Ezéchiel', 'temple', 261, 29.8, { b: '#f4efe0', t: '#2f9a58', h: 'dreadlong', hc: '#e9e9e9', s: S[2], x: '🕊' }, ['La paix commence quand tu poses tes valises. Pas sur mon pied, merci.', 'Le Lion rugit une fois par siècle. C’est jeudi.', 'Un assassin sur l’île ? Invite-le à s’asseoir. Loin de toi.']],
  ['apprentie', 'Salomé', 'temple', 266, 27.2, { b: '#f2d83b', t: '#e5483f', h: 'tam', hc: '#2a1c16', s: S[5], x: '🥁' }, ['J’apprends le silence. C’est dur, j’ai plein de choses à raconter !', 'Le Sage ronfle pendant la méditation. Ça fait partie du chant.']],
  ['touriste', 'Bernard, touriste', 'temple', 251, 29.8, { b: '#5fc9e0', t: '#fff', h: 'bob', hc: '#e9dcae', s: '#f2a98f', x: '📷' }, ['Je cherche la tour Eiffel. On m’a dit tout droit.', 'J’ai 900 photos de mon pouce.']],
  // ── Plage ──
  ['marin', 'Capitaine Marée-Basse', 'plage', 297, 30, { b: '#2f4f8a', t: '#fff', h: 'marin', hc: '#e9e9e9', s: S[4], x: '⚓' }, ['Mon bateau ne flotte pas. Mais il ne coule pas non plus.', 'Une lumière m’a guidé ici. Elle était chauve.']],
  ['sirene', 'Nadia Nageoire', 'plage', 303, 29.6, { b: '#3fb7a9', t: '#b8ffe9', h: 'long', hc: '#2f8a9a', s: S[3], x: '🐚' }, ['Sirène, moi ? Ha ha. Ha. Non. C’est un pantalon.', 'L’eau est bonne. Enfin, j’imagine.']],
  ['dormeur', 'Léon du Hamac', 'plage', 291.5, 27, { b: '#ee7d1b', t: '#f2d83b', h: 'bob', hc: '#c98b45', s: S[0], x: '🥥' }, ['Je gère une grosse entreprise. Enfin, je gérais. Enfin, chut.', 'Réveille-moi si le concert commence.']],
  // ── Radio ──
  ['dj', 'DJ Nuage', 'radio', 327, 30.4, { b: '#23283a', t: '#b65fd6', h: 'dread', hc: '#3bd8dc', s: S[1], x: '🎧' }, ['Vous écoutez Radio Ganja FM, la radio qui prend son temps… … … voilà.', 'Info trafic : une poule sur l’anneau. Roulez doucement.', 'Petite annonce : file d’attente cherche vendeur de tacos.']],
  ['stagiaire', 'Pim le Stagiaire', 'radio', 320.5, 29.8, { b: '#f2d83b', t: '#3f7bea', h: 'casquette', hc: '#c8493f', s: S[0], x: '📼' }, ['J’ai rembobiné toute la discothèque. À la main. Dans le mauvais sens.', 'On m’a dit de faire la météo. J’ai regardé dehors. J’ai dit « oui ».']],
  // ── Forêt ──
  ['fee', 'Fée Clopinette', 'foret', 100, 6, { kind: 'fee', c: '#ff9ae0' }, ['Psst ! Les pierres chantent quand personne n’écoute.', 'J’exauce un vœu par jour. Celui d’aujourd’hui, c’était une sieste.']],
  ['fee2', 'Fée Lumignon', 'foret', 285, 6, { kind: 'fee', c: '#8fe4ff' }, ['Le vieil arbre fait semblant de dormir. Regarde ses yeux.', 'C’est nous qui avons caché le Bourgeon Doré. Il avait froid.']],
  ['lutin', 'Lutin Grognon', 'foret', 215, 7.6, { b: '#8e2f35', t: '#f2d83b', h: 'lutin', hc: '#2f9a58', s: S[4], small: 1 }, ['Poussez-vous, j’habite là.', 'Qui a marché sur ma cheminée ?']],
  ['lutin2', 'Lutin Ravi', 'lutins', 224, 17, { b: '#2f5a8e', t: '#fff', h: 'lutin', hc: '#e5483f', s: S[0], small: 1, w: 2 }, ['Bonjour ! Bonjour ! Encore bonjour !', 'Grognon est mon frère. Il rit une fois par an. J’ai pris une photo.']],
  ['ermite', 'L’Ermite du Brouillard', 'brouillard', 180, 17, { b: '#5d6a6f', t: '#9ab0b5', h: 'capuche', hc: '#3b464a', s: S[4], x: '🏮' }, ['Tu es perdu ? Moi aussi. Depuis vingt ans. On s’y fait.', 'J’ai vu un homme au sombrero passer en criant « mon citron ! ».']],
  ['murmure', 'Voix sans Visage', 'murmures', 135, 18, { kind: 'esprit', c: '#b9a2ff' }, ['… il y en a un, parmi vous, qui ne finit jamais ses missions …', '… suis le citron … tout a commencé par le citron …']],
  // ── Toujours en route ──
  ['germaine', 'Germaine la Poule', null, 40, 28.2, { kind: 'poule', tour: 4.6 }, ['Cot. (Elle porte quelque chose de doré sous l’aile.)', 'COT ! (Elle nie tout.)']],
  ['facteur', 'Facteur Flash', null, 200, 29.2, { b: '#f2d83b', t: '#2f5a8e', h: 'casquette', hc: '#2f5a8e', s: S[3], x: '✉', tour: 2.4 }, ['J’ai une lettre pour « le dernier de la file ». Elle change de destinataire tous les jours.', 'L’île est ronde. Ma tournée ne finit jamais. Jamais !']],
  ['joggeur', 'Sportif Sylvain', null, 300, 28.9, { b: '#e5483f', t: '#fff', h: 'bandeau', hc: '#3b2416', s: S[5], tour: -3.8 }, ['Pas le temps ! Je fais… hhh… le logo… hhh… en entier !', 'J’ai perdu la poule de vue. Elle court mieux que moi.']],
  ['chien', 'Biscuit', null, 36, 28.8, { kind: 'chien', tour: 4.6 }, ['Ouaf ! (Il suit la poule. C’est sa meilleure amie.)', 'Ouaf. (Il sait où est Paco. Personne ne lui demande.)']],
];

/** Petites scènes que l'on entend en passant : [qui, phrase], en boucle. */
export const SCENES = [
  [['momo', 'Il a dit deux minutes…'], ['ginette', 'C’était mardi.'], ['momo', 'Alors c’est bientôt.'], ['kevin', 'On fait la queue pour quoi ?'], ['raoul', 'Chut, ça avance !'], ['simone', 'Non, c’est René qui a reculé.'], ['rene', 'Pardon, pardon.']],
  [['odette', 'Vivement que le vendeur arrive.'], ['raoul', 'Vous n’avez pas un patient ?'], ['odette', 'Une jambe. Elle ne va pas s’envoler.'], ['simone', 'Il fait quoi dans la vie ?'], ['odette', 'Il parle beaucoup de tacos.'], ['raoul', 'Comme tout le monde ici.']],
  [['paco', 'Mademoiselle, c’est encore long ?'], ['berthe', 'Monsieur, j’ai 74 ans.'], ['paco', 'Ma file doit m’attendre…'], ['hoquet', 'Quelle fi— file ?'], ['infirmier', 'Numéro 5 !'], ['paco', 'J’ai le 812…'], ['berthe', 'Courage, mon petit.']],
  [['boule', 'Tu m’en laisses un peu sur le dessus ?'], ['figaro', 'Du vent, oui.'], ['bille', 'Pareil que lui !'], ['figaro', 'C’est déjà fait.'], ['ampoule', 'Moi je veux briller.'], ['chevelu', 'Et moi alors ?!'], ['figaro', 'Monsieur, ici c’est sérieux.']],
  [['zion', 'Bon… bonjour Lila.'], ['lila', 'Salut Zion ! Une feuille ?'], ['zion', 'Je voulais te dire que…'], ['lila', 'Oui ?'], ['zion', '…une feuille, oui.'], ['tatiana', 'Oh, mais dites-lui !'], ['lila', 'Me dire quoi ?'], ['zion', 'Deux feuilles.']],
  [['inspecteur', 'Où étiez-vous hier soir ?'], ['tatiana', 'Ici. Je choisissais.'], ['inspecteur', 'Et avant-hier ?'], ['tatiana', 'Ici. Je choisissais.'], ['inspecteur', 'Un alibi en béton…']],
  [['prof', 'Qui peut me citer une plante ?'], ['noemie', 'Cannabis sativa, famille des Cannabacées.'], ['tarik', 'La… verte ?'], ['dort', 'Zzz…'], ['prof', 'Bien, Doudou. Très juste.'], ['tarik', 'Il a encore une meilleure note que moi !']],
  [['marley', 'Un, deux…'], ['rosa', 'Trois ?'], ['marley', 'Pas si vite, malheureuse.'], ['vieille', 'De mon temps on allait jusqu’à quatre !'], ['danseur', 'Moi je danse déjà !']],
  [['jardinier', 'Bonjour Jacqueline.'], ['fourmi', 'Elle a encore grandi ?'], ['jardinier', 'Elle boude. Parle moins fort.'], ['epouv', '…'], ['fourmi', 'L’épouvantail a bougé ?'], ['jardinier', 'On n’en parle pas.']],
  [['apprentie', 'Maître, quel est le sens de la vie ?'], ['jah', '…'], ['apprentie', 'Maître ?'], ['jah', 'Ronnn…'], ['touriste', 'Pardon, la tour Eiffel ?'], ['jah', 'Tout droit, mon fils.']],
  [['marin', 'Larguez les amarres !'], ['sirene', 'Il est sur le sable, votre bateau.'], ['marin', 'Marée basse, c’est tout.'], ['sirene', 'Depuis 1988 ?'], ['dormeur', 'Moins fort, je travaille.']],
  [['dj', 'Il est exactement… l’heure qu’il est.'], ['stagiaire', 'Et la météo, chef !'], ['dj', 'Vas-y, Pim.'], ['stagiaire', 'Oui.'], ['dj', 'Merci, Pim.']],
  [['fee', 'On leur dit, pour l’arbre ?'], ['fee2', 'Non, c’est plus drôle.'], ['lutin', 'Moins de bruit, là-haut !'], ['fee', 'Pardon, voisin !'], ['lutin', 'Grmbl.']],
];

// [nom, lieu, angle, rayon, icône, texte]
export const SECRETS = [
  ['Le citron coupable', 'tacos', 137.5, 30.5, '🍋', 'Écrasé, avec une trace de semelle et un poil de moustache. C’est donc LUI qui a cassé la jambe de Paco.'],
  ['Le Bourgeon Doré', 'foret', 300, 9.8, '🌟', 'Caché sous des feuilles, bien au chaud. À côté, une plume de poule. L’inspecteur avait raison depuis le début.'],
  ['La perruque de secours', 'barbier', 88, 33, '💇', 'Une étiquette : « Figaro, lundi ». Il y en a sept. Le grand coiffeur des chauves est… chauve.'],
  ['Le carton du mariage', 'tacos', 116.5, 26.8, '💍', '« Raoul et Simone vous invitent dans la file, entre la 5e et la 6e place. Tenue souple. »'],
  ['La thèse terminée', 'univ', 50, 31.5, '📜', '412 pages signées « Tarik ». L’écriture est celle de Noémie. La dédicace dit : « Au plus lent des génies ».'],
  ['La photo du Lutin', 'lutins', 229, 12.5, '🖼', 'On y voit Grognon éclater de rire. Au dos : « Preuve. Ne jamais perdre. »'],
  ['Le message de 1962', 'plage', 286, 31.5, '🍾', '« Si tu lis ceci, ramène-moi ma guitare. » Signé : Capitaine Vinyle, choriste et pirate.'],
  ['L’herbier de Zion', 'shop', 56.5, 31, '💚', '212 feuilles. Sous chacune, un petit mot pour Lila. La dernière dit : « Demain, c’est promis ».'],
  ['Le moteur de l’antenne', 'radio', 339.5, 31, '🐹', 'Un hamster nommé Watt. Il a l’air heureux, et très musclé.'],
  ['La patte du Lion', 'temple', 256, 33.5, '🐾', 'La statue a quatre empreintes neuves devant elle. Les statues ne marchent pas. Normalement.'],
  ['Le ticket 813', 'hopital', 165, 33.3, '🎫', 'Celui juste après Paco. Il est au nom de « Sage Ezéchiel, pied écrasé par une valise ».'],
  ['L’œil de l’arbre', 'foret', 60, 6.4, '👁', 'Gravé dans l’écorce : « J’ai vu naître le cercle. J’ai planté le premier sentier. Faites la paix. »'],
];
