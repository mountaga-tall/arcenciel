# Restaurant L'Arc-en-ciel — Site menu

Site web statique et responsive pour le Restaurant L'Arc-en-ciel, Deux-Plateaux Vallon, Cocody, Abidjan.

## Fonctionnalités

- Menu par rubriques avec filtres et recherche.
- Français / English.
- Mode clair / sombre.
- Interface responsive pour téléphone, tablette et ordinateur.
- PWA installable avec cache hors ligne des fichiers essentiels.
- Coordonnées, horaires, accès Google Maps et appels directs.
- Publication automatique avec GitHub Actions sur la branche unique `main`.

## Démarrer en local

Aucun outil de compilation n'est nécessaire :

```bash
python -m http.server 8080
```

Ouvrir ensuite http://localhost:8080.

## Mettre à jour la carte

Modifier `data/menu.json`. Les rubriques reprennent uniquement les offres transmises par le restaurant. Ajouter les plats, descriptions, prix en FCFA et photos vérifiés dans le tableau `items` de chaque catégorie.

**Important :** aucun plat ni tarif n'a été inventé. La carte détaillée reste en attente du menu officiel.

## Identité visuelle

Les couleurs sont centralisées en début de `styles.css`. Le monogramme et l'icône actuels sont provisoires : le logo original et sa charte doivent être intégrés pour finaliser fidèlement les couleurs, formes et choix typographiques.

## Déploiement

Le workflow `.github/workflows/pages.yml` publie le site à chaque push sur `main`. Dans les paramètres GitHub du dépôt, choisir **Settings → Pages → Build and deployment → Source: GitHub Actions** si cette source n'est pas déjà sélectionnée.

URL GitHub Pages attendue, sans domaine personnalisé :

https://mountaga-tall.github.io/arcenciel/

Aucun service Vercel n'est utilisé.
