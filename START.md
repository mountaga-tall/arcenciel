# Démarrage — L'Arc-en-ciel

## Développement local

Aucun framework ni outil de compilation n'est requis :

```bash
python -m http.server 8080
```

Ouvrir http://localhost:8080.

## Tests et contrôle du code

```bash
npm test
npm run check
```

Les tests utilisent le module natif `node:test`. Aucune dépendance externe n'est nécessaire.

## Organisation

- `index.html` : structure et contenu de la page.
- `styles.css` : présentation, responsive, animations et identité visuelle.
- `app.js` : navigation, interactions, menu, panier et WhatsApp.
- `data/` : catalogue et coordonnées au format JSON.
- `assets/` : logo et icône vectorielle.
- `tests/` : contrôles automatiques.
- `.github/workflows/pages.yml` : validation et déploiement GitHub Pages.

Les styles et scripts applicatifs sont conservés dans leurs fichiers dédiés ; aucun style ou script inline n'est requis dans la page d'accueil.
