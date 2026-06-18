# jarvis-dev-demo

Démo front-end : **page de contact** avec validation client et états visuels.

## Démarrer

```bash
npm run serve   # http://localhost:3000/contact
npm test        # tests unitaires (validation, envoi, contrôleur DOM)
```

## Structure

| Fichier | Rôle |
| --- | --- |
| `public/contact.html` | Page de contact (route dédiée `/contact`) |
| `styles/contact.css` | Styles + états visuels (erreur, chargement, succès, échec) |
| `src/validation.js` | Validation pure : nom requis, email valide, message requis |
| `src/api.js` | Envoi simulé (transport injectable) |
| `src/contact.js` | Contrôleur DOM : machine d'états du formulaire |
| `scripts/serve.js` | Serveur statique minimal (sans dépendance) |
| `test/` | Tests `node:test` (aucune dépendance externe) |

## États du formulaire (`[data-state]`)

`idle` → `error` (validation) · `loading` (envoi) · `success` · `failure`

## Validation client

- **Nom** : requis (non vide)
- **Email** : requis + format valide
- **Message** : requis (non vide)

Validation au `blur` de chaque champ et à la soumission ; messages d'erreur
accessibles (`aria-invalid`, `aria-describedby`, `aria-live`).

> Astuce démo : un email contenant `fail` déclenche l'état d'échec d'envoi.
