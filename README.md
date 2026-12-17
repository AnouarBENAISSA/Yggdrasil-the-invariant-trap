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
