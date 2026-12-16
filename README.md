# Nuit Polaire

Jeu multijoueur isométrique de 4 à 15 joueurs, dans l'esprit d'Among Us : des équipiers font des missions, un ou plusieurs assassins les éliminent. Vocal de proximité intégré.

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

- En jeu : on entend jusqu'à 7 cases, de moins en moins fort ; un mur étouffe la voix.
- En réunion : tous les vivants s'entendent. Les fantômes entendent tout le monde, les vivants n'entendent jamais les fantômes.

## Règles

- **Équipiers** : gagnent en finissant toutes les missions ou en éjectant tous les assassins.
- **Assassins** : gagnent quand ils sont aussi nombreux que les équipiers, ou si une crise (chaudière, ventilation) n'est pas réparée en 30 s. Ils ont les conduits, les sabotages, les portes et de fausses missions.
- **Réunion** : corps signalé ou bouton du réfectoire (bloqué pendant un sabotage). Discussion, puis vote. Égalité ou majorité de « passer » : personne ne sort.
- **Fantômes** : traversent les murs, finissent leurs missions ; un assassin mort peut encore saboter.
- 1 assassin jusqu'à 6 joueurs, 2 au maximum à 7 ou 8, 3 à partir de 9. L'hôte change les réglages dans le salon.

Commandes : ZQSD ou flèches, `E` utiliser, `R` signaler, `F` tuer, `V` conduit, `C` saboter, `M` plan, `B` micro. Sur téléphone : glisser le doigt.

## Modifier le jeu

| Fichier | Contenu |
|---|---|
| `shared/rules.js` | Réglages, couleurs, missions, sabotages |
| `shared/map.js` | Salles, couloirs, portes, conduits, meubles |
| `server/game.js` | Règles et déroulement |
| `server/bot.js` | Bots |
| `public/js/render.js` | Dessin isométrique |
| `public/js/tasks.js` | Mini-jeux |
| `public/js/voice.js` | Vocal |

Tests : `npm test`.