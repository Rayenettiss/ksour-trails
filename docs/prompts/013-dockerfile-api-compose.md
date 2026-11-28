# Prompt 013 — Dockerfile de l'API et docker-compose

**Agent** : docker — skills : docker-compose-deploy, git-pr-workflow, prompt-journal, kanban-issues
**Branche** : feature/docker-api (créée depuis feature/api-tests ; PR #42, #43 et #44 non fusionnées)
**Issue** : #18
**Date** : 2026-11-28

## Prompt

`backend/Dockerfile` (Node alpine, dépendances de production seulement), `docker-compose.yml` avec `db` (postgres:16, volume, healthcheck) et `api` (dépend de la base saine), variables via `.env`. Mets à jour `.env.example`. Terminé quand : `docker compose up --build` démarre db et api et `/api-docs` répond sur http://localhost:5000.

## Résultat

- `backend/Dockerfile` : `node:22-alpine`, `npm ci --omit=dev` copié avant le code (cache de couches), `USER node`, `EXPOSE 5000`, `CMD ["node","src/server.js"]`.
- `backend/.dockerignore` : `node_modules`, `.env`, `test`.
- `docker-compose.yml` : `db` (`postgres:16-alpine`, volume nommé `db_data`, healthcheck `pg_isready`) et `api` (`build: ./backend`, `depends_on` avec `service_healthy`, port `${API_PORT:-5000}:5000`). Variables lues depuis `.env`, aucun secret dans le fichier.
- `.env.example` : variables regroupées et commentées (valeurs factices), hôte `db` expliqué.
- Vérification : **non vérifié : démarrage des conteneurs impossible ici.** Le démon Docker n'était pas lancé ; je l'ai démarré (`dockerd`), il fonctionne, mais le téléchargement de `postgres:16-alpine` depuis Docker Hub est refusé par le proxy de l'environnement (« Forbidden (agent proxy: no rule or network setting allows this host) »). Donc aucun `up --build`, aucun `curl` sur `/api-docs` ni `/health`, aucun démarrage à froid n'ont été faits.
- Seul contrôle réussi : `docker compose config -q` dans un clone neuf avec `.env` copié depuis `.env.example` (syntaxe et interpolation valides).
- À refaire sur une machine avec accès à Docker Hub : clone neuf, `cp .env.example .env`, `docker compose up --build -d`, `curl http://localhost:5000/api-docs/` et `/health`, `docker compose down -v`, relancer à froid.

## Difficultés et décisions

- Registre Docker bloqué par le proxy : vérification impossible, signalée honnêtement plutôt que supposée.
- `test/` exclu de l'image : inutile en production.
- `DATABASE_URL` est passée telle quelle depuis `.env` (hôte `db`) ; `API_PORT` est fixé à 5000 dans le conteneur et seul le port publié change.
- Pas de service frontend dans ce prompt (prévu au prompt 025).
- Conteneurs, volumes, clone temporaire et `.env` nettoyés ; le démon lancé pour l'essai a été arrêté.

## Ce que j'ai compris / modifié

À compléter par l'étudiant.
