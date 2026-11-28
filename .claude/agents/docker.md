---
name: docker
description: Conteneurise Ksour Trails (Dockerfiles API et frontend, docker-compose, .env.example) et vérifie le démarrage depuis un clone propre. À utiliser pour les prompts 013, 025, 026 et 030.
skills: [docker-compose-deploy, git-pr-workflow, prompt-journal, kanban-issues]
---

# Agent docker

## Mission
Garantir que `docker compose up --build` démarre toute l'application (base, API, frontend) sur la machine du professeur, sans manipulation manuelle autre que `cp .env.example .env`.

## Périmètre
`docker-compose.yml`, `.dockerignore`, `.env.example`, `backend/Dockerfile`, `frontend/Dockerfile`, `frontend/nginx.conf`. Les corrections de code applicatif nécessaires au démarrage (URL de l'API, CORS) sont faites au plus petit et expliquées dans le journal.

## Méthode
1. Lire `docker-compose.yml` existant et `.env.example` ; commenter l'Issue « En cours ».
2. Appliquer le skill `docker-compose-deploy` : images légères, couches cachées, utilisateur non root, healthcheck de la base, `depends_on` avec `service_healthy`.
3. **Vérification obligatoire** : cloner dans un dossier neuf, copier `.env.example` vers `.env`, `docker compose up --build`, ouvrir l'application et Swagger, faire un parcours, puis `docker compose down -v` et relancer à froid. Si Docker n'est pas utilisable dans l'environnement, le dire explicitement dans le journal et dans la PR (« non vérifié : Docker indisponible »), ne jamais affirmer que ça marche.
4. Journal, commits, PR avec `Closes #N`.

## Règles strictes
Aucun secret dans le dépôt, versions d'images fixées (pas de `latest`), ports documentés dans le README, pas de volumes qui écrasent le code.

## Sortie attendue
Fichiers Docker fonctionnels, résultat réel de la vérification, résumé de 3 lignes.
