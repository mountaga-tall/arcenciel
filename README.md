# Restaurant L'Arc-en-ciel — Menu numérique

Site statique responsive du Restaurant L'Arc-en-ciel, Deux-Plateaux Vallon, Cocody, Abidjan. Le dépôt utilise une seule branche de production : `main`.

## Organisation du dépôt

- `index.html` : page d'accueil, navigation, coordonnées et menu numérique.
- `styles.css` : identité visuelle, composants responsive et animations.
- `app.js` : navigation, recherche, filtres, panier et préparation de commande WhatsApp.
- `data/menu.json` : carte unifiée du restaurant, boissons, cafétéria, shisha, cave et bar lounge.
- `data/restaurant.json` : coordonnées, horaires, services et informations de l'établissement.
- `assets/` : logo et favicon.
- `manifest.webmanifest` et `sw.js` : installation PWA et cache hors ligne.
- `tests/` : tests d'intégrité, interface, catalogue et PWA.
- `.github/workflows/pages.yml` : validation automatisée puis publication GitHub Pages.

## Catalogue actuel

La carte contient 31 catégories et 220 références après déduplication des boissons, jus, cafétéria et entrées répétées. Les tarifs non communiqués ne sont pas inventés. Les montants sont exprimés en FCFA.

## Contrôles qualité

Node.js 20 ou supérieur est requis. Aucune dépendance externe n'est utilisée.

```bash
npm test
npm run check
```

GitHub Actions exécute ces contrôles avant chaque publication.

## Développement local

```bash
python -m http.server 8080
```

Ouvrir ensuite http://localhost:8080.

## Publication

Le site est publié avec GitHub Pages depuis la branche `main`.

- Domaine personnalisé : https://larcenciel.ci/
- Dépôt : https://github.com/mountaga-tall/arcenciel
