# Yggdrasil | The Invariant Trap

Outil de présentation / démo mathématique, en React + Tailwind CSS (Vite).

## Développement

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # génère dist/
```

Le contenu (valeurs de la grille, nombre de coups, question First Blood) se modifie dans `src/config.js`.

## Déploiement sur GitHub Pages

1. Créez un dépôt GitHub (par ex. `yggdrasil`) et poussez ce dossier sur la branche `main` :
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/<utilisateur>/<depot>.git
   git push -u origin main
   ```
2. Sur GitHub : **Settings → Pages → Build and deployment → Source : GitHub Actions**.
3. Chaque push sur `main` lance `.github/workflows/deploy.yml` et publie le site sur
   `https://<utilisateur>.github.io/<depot>/`.

`vite.config.js` utilise `base: "./"`, donc aucun réglage n'est nécessaire selon le nom du dépôt.

## Raccourcis

`1-4` changer de scène · `U` annuler · `R` reset · `M` muet · `D` ambiance · `Espace` étape / minuteur · `A` réponse · `F` plein écran

## Verrouillage des scènes et télécommande

- Au premier lancement, seul **The Turn** est accessible. Les états des cinq accès (Proof, Reveal, First Blood, Hint, Solution) sont conservés dans le `localStorage` de l'écran de présentation.
- La page `#/unlock` propose les cinq interrupteurs indépendants et **LOCK ALL**.
- Hint et Solution sont commandés uniquement depuis la télécommande (ou le mode de secours local). Ils sont indépendants de First Blood.
- Mode de secours sur l'ordinateur de présentation : `Ctrl + Shift + U`. Au premier usage, choisissez et confirmez un code organisateur. Ensuite, saisissez ce code puis le nom de l'élément à basculer (`proof`, `reveal`, `firstblood`, `hint`, `solution`) ou `all-lock`.
- Le lien avec `?k=...` est un secret de type *bearer token* : toute personne qui possède ce lien peut commander la télécommande. Ne le partagez pas avec les participants et gardez-le privé. Le transport ntfy est public et ne constitue pas une authentification forte.
- Le code de secours est enregistré localement sur le navigateur de présentation. Configurez-le avant l'événement et gardez l'accès à ce navigateur ; il ne se synchronise pas entre appareils.

L'interface limite les accès accidentels et les raccourcis évidents. Comme le contenu du jeu est livré au navigateur, ce verrouillage n'est pas une protection cryptographique contre une personne techniquement déterminée.


### Télécommande depuis un autre appareil (téléphone → écran)

Le téléphone et l’ordinateur doivent être connectés à Internet. Les deux pages communiquent via le même sujet ntfy ; `BroadcastChannel` ne sert qu’aux onglets du même navigateur.

- Déployez cette version du projet après modification de `src/remote.js`, `src/components/Remote.jsx` et `src/App.jsx`.
- Donnez aux participants uniquement l’URL publique normale du site.
- Sur le téléphone de l’organisateur, ouvrez `https://VOTRE-SITE/#/unlock?k=bk175DfupTsgi3oyl8nfQEXpZT37YLGg` (remplacez seulement `https://VOTRE-SITE` par l’adresse réelle du site).
- Laissez l’application principale ouverte sur l’ordinateur. Dans Remote, vérifiez le statut « Canal ntfy connecté », puis testez un déverrouillage.
- Le message « Commande reçue par l’écran principal ✓ » confirme que l’ordinateur a bien reçu la commande. « Message publié · attente de l’écran principal… » signifie que ntfy a accepté le message, mais que l’écran n’a pas encore accusé réception.

L’envoi utilise un POST navigateur sans en-tête `Content-Type` personnalisé afin d’éviter le preflight CORS. Remote demande aussi l’état actuel à l’écran à sa connexion et affiche un accusé de réception pour les commandes.

Attention : ntfy.sh utilise un sujet public difficile à deviner, pas une authentification forte. La clé est incluse dans le code envoyé au navigateur principal ; cette solution décourage les accès accidentels mais ne résiste pas à une inspection technique du site.
