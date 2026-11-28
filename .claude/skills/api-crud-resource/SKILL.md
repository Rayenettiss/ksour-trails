---
name: api-crud-resource
description: Ajouter une ressource REST complète (migration, routes, validation, codes HTTP) à l'API Express de Ksour Trails. À utiliser pour Ksar, Circuit, Guide, Départ, Réservation et toute nouvelle entité.
---

# Ajouter une ressource CRUD à l'API

## Quand l'utiliser
Dès qu'un prompt demande une entité avec création, lecture, modification et suppression.

## Étapes
1. **Migration** : créer `backend/src/db/migrations/NNN_nom.sql` (numéro suivant, `CREATE TABLE IF NOT EXISTS`). Clé `SERIAL PRIMARY KEY`, clés étrangères avec `REFERENCES`, colonnes en `snake_case`. Ne jamais modifier une migration déjà fusionnée : en ajouter une nouvelle.
2. **Routeur** : créer `backend/src/routes/<ressource>.js` avec `express.Router()` et l'enregistrer dans `src/app.js` (`app.use('/<ressource>', require(...))`).
3. **Validation** : une fonction `validate(body)` qui renvoie la liste des erreurs. Répondre 400 avec `{ message }` avant toute requête SQL.
4. **Requêtes** : toujours paramétrées (`$1`, `$2`), jamais de concaténation de texte utilisateur dans le SQL. Utiliser `RETURNING *` pour les INSERT et UPDATE.
5. **Codes HTTP** : 200 lecture et modification, 201 création, 204 suppression, 400 données invalides, 401 non connecté, 403 mauvais rôle, 404 introuvable, 409 conflit (unicité, clé étrangère, règle métier).
6. **Erreurs PostgreSQL** : `23505` (doublon) donne 409 ; `23503` (clé étrangère) donne 409 ou 400 avec un message clair. Express 5 transmet les erreurs async au gestionnaire central.
7. **Documentation** : appliquer le skill `swagger-openapi-docs` à chaque route.
8. **Protection** : appliquer `auth-roles-jwt` pour les routes d'écriture.
9. **Vérification** : démarrer l'API avec une base locale et tester chaque route avec `curl` (cas normal et chaque code d'erreur).

## Modèle de route
```js
router.get('/:id', async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM table WHERE id = $1', [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ message: 'Introuvable' });
  res.json(rows[0]);
});
```

## Définition de terminé
Migration rejouable, 5 routes testées avec les bons codes, Swagger à jour, aucun secret, journal du prompt écrit.
