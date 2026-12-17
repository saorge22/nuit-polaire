# Nuit Polaire

Jeu multijoueur isométrique de 4 à 15 joueurs, dans l'esprit d'Among Us : des équipiers font des missions, un ou plusieurs assassins les éliminent. Vocal de proximité intégré.

## Cartes

L'hôte choisit la carte dans les réglages du salon :

- **Base polaire** : la station dans la neige.
- **Manoir des Ombres** : salle des supplices, prison, trois bibliothèques, alchimiste, savant fou, puis deux étages par les escaliers (`E` pour monter ou descendre). 20 mini-jeux à lui.
- **Île Peace & Ganja** : une île en forme de logo peace and love, forêt enchantée au centre. 51 missions simples, 22 missions longues, 51 habitants à qui parler (`E`), 12 secrets à trouver. 11 quêtes scénarisées : parle à un habitant qui porte un « ? » violet, cherche le « ! », l'histoire continue.
- **Le Grand Express** : un train qui s'arrête dans quatre régions (forêt, neige, désert, ville détruite), puis recommence. À chaque arrêt on descend faire ses missions, puis on remonte avant le départ. La discussion et le vote se font à bord, en se promenant dans les wagons pendant que le paysage défile. Un joueur éliminé est éjecté par la fenêtre. 28 missions simples et 6 histoires qui traversent plusieurs régions. Durée des arrêts : réglage du salon.

## Essayer sur ton PC

Double-clique sur `start.bat` : le jeu s'ouvre sur http://localhost:3020. Crée une partie et ajoute des bots pour jouer seul.

## Mettre en ligne (GitHub + Render)

1. Si tu as modifié le jeu, lance `npm run heberger` : cela refait le dossier `a-heberger`.
2. Sur https://github.com/new, crée un dépôt `nuit-polaire`. Clique **uploading an existing file**, glisse **le contenu** du dossier `a-heberger` (pas le dossier lui-même), puis **Commit changes**.
3. Sur https://dashboard.render.com, **New > Web Service**, choisis le dépôt. Build Command : `npm install`. Start Command : `npm start`. Instance : **Free**.
4. Render donne une adresse en `https://….onrender.com`. C'est le lien du jeu ; le bouton **Copier le lien** du salon invite directement dans ta partie.

À savoir :
- GitHub garde le code, Render fait tourner le serveur. GitHub Pages seul ne suffit pas pour un jeu multijoueur.
- L'offre gratuite s'endort quand personne ne joue : la première ouverture peut prendre environ une minute.
- Un redémarrage du serveur efface les parties en cours.
- Le micro exige une adresse en `https` (Render) ou `localhost`.

## Vocal

Les voix passent directement entre joueurs (WebRTC). Sur certains réseaux fermés (4G, entreprise), deux joueurs peuvent ne pas s'entendre. Un serveur TURN règle ce cas : renseigne `TURN_URL`, `TURN_USER` et `TURN_PASS` dans les variables d'environnement de Render.

- En jeu et dans le salon : on n'entend que les joueurs qu'on voit, très faiblement de loin et à 100 % côte à côte. Rien à travers les murs ni les conduits. Une panne de courant ne change pas la portée de la voix. Portée : `HEAR` et `HEAR_FULL` dans `shared/rules.js`.
- En réunion : tous les vivants s'entendent. Les fantômes entendent aussi les autres, les vivants n'entendent jamais les fantômes.

## Règles

- **Équipiers** : gagnent en finissant toutes les missions ou en éjectant tous les assassins.
- **Assassins** : gagnent quand ils sont aussi nombreux que les équipiers, ou si une crise (chaudière ou gaz) n'est pas réparée en 30 s. Ils ont les conduits, les sabotages, les portes et de fausses missions.
- **Réunion** : corps signalé ou bouton d'urgence (réfectoire ou grand couloir) (bloqué pendant un sabotage). Discussion, puis vote. Égalité ou majorité de « passer » : personne ne sort.
- **Fantômes** : traversent les murs, finissent leurs missions ; un assassin mort peut encore saboter.
- 1 assassin jusqu'à 6 joueurs, 2 au maximum à 7 ou 8, 3 à partir de 9. L'hôte change les réglages dans le salon.

Commandes : ZQSD ou flèches, `E` utiliser, `R` signaler, `F` tuer, `V` conduit, `C` saboter, `M` plan, `B` micro, `J` quêtes, `F` valider une quête. Sur téléphone : glisser le doigt.

## Modifier le jeu

| Fichier | Contenu |
|---|---|
| `shared/rules.js` | Réglages, couleurs, équilibrage |
| `shared/maps/base.js`, `shared/maps/manoir.js`, `shared/maps/ganja.js`, `shared/maps/train.js` | Une carte par fichier : salles, portes, conduits, meubles, missions, sabotages |
| `shared/maps/ganja-gens.js` | Habitants de l'île, dialogues, secrets |
| `shared/maps/ganja-quetes.js` | Les 11 quêtes scénarisées : dialogues, objets, ce qui change à la fin |
| `public/js/quests.js` | Moteur des quêtes |
| `shared/maps/ganja-missions.js` | Les 73 missions de l'île |
| `shared/maps/train-regions.js` | Les quatre régions du train : lieux, décors, habitants, missions |
| `shared/map.js` | Moteur commun aux cartes |
| `server/game.js` | Règles et déroulement |
| `server/bot.js` | Bots |
| `public/js/render.js` | Affichage isométrique |
| `public/js/art-base.js`, `public/js/art-manoir.js`, `public/js/art-ganja.js`, `public/js/art-train.js` | Décors de chaque carte (et vidéo d’éjection du train) |
| `public/js/tasks.js`, `public/js/tasks-manoir.js`, `public/js/tasks-ganja.js`, `public/js/tasks-train.js` | Mini-jeux |
| `public/js/voice.js` | Vocal |

Tests : `npm test`.