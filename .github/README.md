# Yggdrasil | The Invariant Trap

Application de présentation React + Vite + Tailwind CSS, sans page Remote ni service externe de télécommande.

## Développement

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Verrouiller les pages depuis GitHub

Le fichier à modifier est **`public/page-locks.json`**. Dans GitHub, ouvrez ce fichier, cliquez sur le crayon, modifiez les valeurs, puis validez le commit. GitHub Actions republiera le site.

Chaque valeur utilise le format numérique :
- `0` = fermé / désactivé
- `1` = ouvert / activé

Exemple :

```json
{
  "proof": 1,
  "reveal": 0,
  "firstblood": 1,
  "hint": 1,
  "solution": 0
}
```

Les deux boutons **ACTIVER HINT** et **ACTIVER SOLUTION** apparaissent dans First Blood uniquement si `hint` ou `solution` vaut `1`. Ils permettent ensuite d'afficher ou masquer leur contenu pendant la cérémonie.

Après une modification GitHub, attendez la fin du déploiement puis rechargez le site. Le navigateur doit être en ligne pour récupérer le JSON.

## Contrôle local pendant la cérémonie

Sur l'ordinateur de présentation, utilisez **Ctrl + Shift + U** :
- Au premier usage, choisissez et confirmez un code organisateur.
- Aux usages suivants, saisissez ce code.
- Entrez `proof`, `reveal`, `firstblood`, `hint` ou `solution` pour basculer l'accès correspondant.
- Entrez `all-lock` pour tout verrouiller, ou `all-open` pour tout ouvrir.

Le code de secours est conservé dans le navigateur de présentation. Les changements faits avec ce raccourci sont temporaires : au rechargement, la configuration du fichier `page-locks.json` est réappliquée.

## Déploiement sur GitHub Pages

1. Poussez le contenu de ce dossier sur la branche `main`.
2. Dans GitHub : **Settings → Pages → Build and deployment → Source : GitHub Actions**.
3. Le workflow `.github/workflows/deploy.yml` construit et publie le site.

`vite.config.js` utilise `base: "./"` pour les chemins relatifs.

## Raccourcis

`1-4` changer de scène · `Ctrl + Shift + U` contrôle organisateur local · `U` annuler · `R` reset · `M` muet · `D` ambiance · `F` plein écran
