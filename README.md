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

## Serveur (verrous + télécommande)

Le dossier `server/` contient un serveur Express + WebSocket. Il garde l'état des verrous dans `state.json`
et ne l'envoie qu'aux pages qui connaissent la clé `ADMIN_KEY` (ordinateur de présentation et téléphone).
Les autres visiteurs voient seulement « The Turn ».

### En local
```bash
cd server && npm install && ADMIN_KEY=monsecret npm start     # port 3000
# autre terminal, à la racine :
cp .env.example .env && npm run dev
# ordinateur : http://localhost:5173/?k=monsecret
# téléphone  : http://<ip-du-pc>:5173/#/unlock?k=monsecret  (ajoutez &ws=ws://<ip-du-pc>:3000 si besoin)
```

### Hébergement sur Render (gratuit)
1. Render → **New → Blueprint** → choisissez votre dépôt (`render.yaml` est détecté), ou **New → Web Service**
   avec Root Directory `server`, Build `npm install`, Start `npm start`.
2. Variable `ADMIN_KEY` : générée par le blueprint (visible dans Environment), ou choisissez un long secret.
3. Notez l'URL du service, par ex. `https://yggdrasil-server.onrender.com`.
4. GitHub → Settings → Secrets and variables → Actions → **Variables** → `WS_URL` = `wss://yggdrasil-server.onrender.com`
   puis relancez le workflow (Actions → Run workflow).
5. Ordinateur : ouvrez une fois `https://VOTRE-NOM.github.io/yggdrasil/?k=VOTRE_ADMIN_KEY`.
   Téléphone : `https://VOTRE-NOM.github.io/yggdrasil/#/unlock?k=VOTRE_ADMIN_KEY`.

Notes : l'offre gratuite de Render s'endort après ~15 min sans trafic (réveil ≈ 1 min) : ouvrez la page quelques minutes
avant. Son disque est éphémère : après un redémarrage, tout est reverrouillé (ce qui est sûr). Secours si le serveur
est injoignable : touche `L` sur l'ordinateur, puis le code `emergencyCode` de `src/config.js`.
