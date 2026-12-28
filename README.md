# Restaurant L'Arc-en-ciel — Menu numérique

Site statique responsive du Restaurant L'Arc-en-ciel, Deux-Plateaux Vallon, Cocody, Abidjan. Le dépôt est organisé autour de fichiers HTML, CSS et JavaScript dédiés, de données JSON, de ressources PWA et de tests automatisés.

## Organisation du dépôt

- `index.html` : page d'accueil, navigation et menu numérique.
- `styles.css` : charte graphique, composants, responsive et animations.
- `app.js` : navigation, recherche, filtres, panier et commande WhatsApp.
- `data/restaurant-menu.json` : 21 catégories et 148 articles restaurant.
- `data/lounge-menu.json` : 12 catégories et 79 références cave, bar lounge, cafétéria et shisha.
- `data/restaurant.json` : coordonnées, horaires, informations et liens sociaux officiels de l'établissement.
- `assets/` : logo et favicon vectoriel.
- `manifest.webmanifest` et `sw.js` : installation PWA et fonctionnement hors ligne.
- `tests/` : tests d'intégrité HTML, CSS, JavaScript, catalogue et PWA.
- `.github/workflows/pages.yml` : validation et publication GitHub Pages.

## Contrôles qualité

Node.js 20 ou supérieur est requis. Aucune dépendance externe n'est utilisée.

```bash
npm test
npm run check
```

GitHub Actions exécute ces contrôles avant chaque publication.

## Développement local

Aucun framework ni build n'est nécessaire :

```bash
python -m http.server 8080
```

Ouvrir ensuite http://localhost:8080.

## Publication

Une seule branche de production est utilisée : `main`.

https://mountaga-tall.github.io/arcenciel/

## Mise à jour de la carte

Modifier `data/restaurant-menu.json` ou `data/lounge-menu.json`. Les catégories, prix, formats et références sans tarif communiqué sont conservés séparément. Ne pas inventer de descriptions ou de prix absents de la carte validée.
