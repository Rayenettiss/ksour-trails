---
name: swagger-openapi-docs
description: Documenter chaque endpoint de l'API en OpenAPI via des commentaires JSDoc (swagger-jsdoc) pour que Swagger UI sur /api-docs soit complet. À utiliser à chaque nouvelle route.
---

# Documentation Swagger / OpenAPI

La consigne du cours exige que **chaque endpoint** ait : description, paramètres, corps de requête et codes de réponse, avec Swagger UI accessible sur `/api-docs`.

## Règles
- Un bloc `@openapi` JSDoc juste au-dessus de chaque route, dans le fichier de la route. `swagger.js` lit `./src/routes/*.js`.
- Un `tags: [Nom]` par ressource, déclaré dans `src/swagger.js`.
- Schémas réutilisables dans `components.schemas` : `Ressource` (lecture), `RessourceInput` (écriture, avec `required`), et `Error` (déjà défini).
- Chaque route contient : `summary` (court), `description` (règles métier incluses), `parameters` (chemin et query avec type et description), `requestBody` (avec `required: true` et exemple), `responses` pour **tous** les codes possibles avec leur schéma.
- Routes protégées : ajouter `security: [{ bearerAuth: [] }]` et documenter 401 et 403. Le schéma `bearerAuth` (http, bearer, JWT) se déclare dans `components.securitySchemes` de `src/swagger.js` ; l'ajouter s'il n'existe pas encore.
- Ajouter des `example` réalistes (ksour de Tataouine, dates futures).
- Décrire les règles métier dans la description (« refusé avec 409 si le guide a déjà un départ à ce moment »).

## Modèle
```js
/**
 * @openapi
 * /ksour/{id}:
 *   get:
 *     tags: [Ksour]
 *     summary: Détail d'un ksar
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Le ksar demandé
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Ksar' }
 *       404:
 *         description: Ksar introuvable
 */
```

## Vérification
Ouvrir `/api-docs`, tester « Try it out » sur une route, et vérifier qu'aucun endpoint n'a de réponse manquante. Une capture de Swagger UI doit figurer dans le README.
