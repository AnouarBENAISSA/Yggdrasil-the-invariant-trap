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
