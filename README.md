# Restaurant L'Arc-en-ciel — Menu numérique

Site statique responsive du Restaurant L'Arc-en-ciel, Deux-Plateaux Vallon, Cocody, Abidjan.

## Contenu
- Carte restaurant complète : 21 rubriques, 148 articles (jus naturels détaillés par parfum).
- Cave, spiritueux, bar lounge, cafétéria et shisha : 12 rubriques, 79 articles (vodka, whisky, cognac et autres spiritueux en catégories distinctes).
- Recherche, filtres par catégorie (sélecteur déroulant sur mobile), tarifs FCFA et formats (pizzas, verre/bouteille, etc.).
- Identité graphique inspirée du logo fourni : arc-en-ciel, noir et blanc.
- Mode clair/sombre, navigation mobile et PWA installable.
- Une seule branche main et workflow de publication GitHub Pages.

## Modifier la carte
Les données sont séparées dans data/restaurant-menu.json et data/lounge-menu.json. Chaque fichier contient des rubriques et des articles. Un article conserve son nom, sa description, ses différents tarifs et les notes éventuelles. Les références sans prix affiché restent sans prix.

Les prix marqués comme corrigés dans le document source ont été repris avec la valeur corrigée. L'eau minérale 0,5 L est retranscrite à 500 FCFA, avec une note dans les données car la carte source portait la mention « 5.00 ».

## Développement local
Aucun build n'est requis : lancer python -m http.server 8080 puis ouvrir http://localhost:8080.

## Publication
GitHub Actions vérifie les fichiers et publie le dossier racine via GitHub Pages. Dans Settings → Pages, sélectionner GitHub Actions comme source de déploiement. URL prévue : https://mountaga-tall.github.io/arcenciel/.

## Expérience menu & commande (v4 — catalogue complet)
- Catégories visuellement regroupées avec compteur d'articles et filtres.
- Cartes produits avec boutons d'ajout par format/prix.
- Panier persistant dans le navigateur, quantités, suppression et total.
- Formulaire de commande (nom, téléphone, sur place / à emporter / livraison).
- Génération du récapitulatif et transfert vers WhatsApp du restaurant (+225 01 40 49 04 90).
- Bouton WhatsApp flottant, panier mobile flottant, navigation hamburger, animations discrètes et effets glassmorphism.
