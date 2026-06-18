# jarvis-dev-demo

Démo : traitement de la soumission d'un formulaire de contact avec validation côté serveur.

## Lancer

```bash
npm start          # serveur sur http://localhost:3000 (variable PORT pour changer)
```

Ouvrir `http://localhost:3000/` pour le formulaire, puis soumettre.

## Tests

```bash
npm test           # node --test : validation, handler, et e2e HTTP
```

## Architecture

| Fichier | Rôle |
|---|---|
| `src/validation.js` | Validation serveur pure des 3 champs (nom, email, message), réutilisable. |
| `src/handler.js` | Handler agnostique du transport : reçoit un payload, renvoie `{ status, body }`. Livraison d'email injectable (simulée/loggée pour la démo). |
| `src/server.js` | Serveur HTTP natif : `POST /api/contact` + service du front statique. |
| `public/index.html` | Formulaire de contact consommant l'endpoint et affichant succès/erreurs. |

## Endpoint : `POST /api/contact`

Corps attendu (JSON) : `{ "name": string, "email": string, "message": string }`

Réponses normalisées :

```jsonc
// 200 — succès
{ "ok": true,  "message": "Votre message a bien été envoyé. Merci !", "data": { ... } }

// 400 — validation échouée (erreurs par champ)
{ "ok": false, "message": "Certains champs sont invalides.", "errors": { "email": "L'email n'est pas valide." } }
```

Autres codes : `405` (mauvaise méthode), `413` (corps trop volumineux), `502` (échec de livraison).

## Règles de validation

- **name** : requis, 2 à 100 caractères (après trim).
- **email** : requis, format valide, ≤ 254 caractères.
- **message** : requis, 10 à 2000 caractères (après trim).
