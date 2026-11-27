# Prompt 005 — CRUD Ksar

**Agent** : Claude (agent backend)
**Branche** : feature/api-ksour

## Prompt

Crée la table `ksour` et les 5 endpoints (GET liste avec `?q=` et `?periode=`, GET par id, POST, PUT, DELETE). Validation (nom obligatoire, latitude et longitude dans les bornes), codes 200, 201, 204, 400, 404, 409 (nom unique). Chaque endpoint est documenté en JSDoc OpenAPI. Ajoute un script de seed avec 5 ksour (Chenini, Douiret, Ouled Soltane, Hadada, Ghomrassen).

## Résultat

Les 5 endpoints répondent avec les bons codes (testés avec curl : 200, 201, 204, 400, 404, 409). `npm run seed` insère 5 ksour. Les coordonnées du seed sont approximatives et à vérifier.

## Ce que j'ai compris / modifié

À compléter.
