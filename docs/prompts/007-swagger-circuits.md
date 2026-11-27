# Prompt 007 — Documentation Swagger des circuits

**Agent** : Claude (agent backend)
**Branche** : feature/api-circuits

## Prompt

Documente tous les endpoints des circuits (schémas `Circuit`, `CircuitInput`, étapes, codes de réponse). Ajoute le tag Circuits. Ajoute des exemples réalistes. Terminé quand : chaque endpoint de `/api-docs` a description, paramètres, corps et réponses.

## Résultat

Schémas `Etape`, `Circuit` et `CircuitInput`, tag `Circuits` et JSDoc OpenAPI sur les 5 endpoints (`GET /circuits`, `GET/PUT/DELETE /circuits/{id}`, `POST /circuits`) avec exemples de corps et d'erreurs. Vérifié : `swagger-jsdoc` génère la spécification, les 10 opérations (ksour et circuits) ont description, paramètres, corps et réponses, et `/api-docs` répond 200.

## Ce que j'ai compris / modifié

À compléter.
