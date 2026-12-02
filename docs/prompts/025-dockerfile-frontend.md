# Prompt 025 — Dockerfile frontend et Compose complet

**Agent** : docker — skills : docker-compose-deploy, git-pr-workflow, prompt-journal, kanban-issues
**Branche** : feature/docker-front
**Issue** : #30
**Date** : 2026-12-02

## Prompt

Dockerfile multi-étapes (Node pour le build, Nginx pour servir, configuration de repli vers `index.html`), service `frontend` dans `docker-compose.yml`, `.dockerignore` du frontend. Terminé quand : `docker compose up --build` expose l'application sur http://localhost:4200 et l'API sur http://localhost:5000.

## Résultat

- `frontend/Dockerfile` : étape `build` (`node:22-alpine`, `npm ci` avant la copie du code, `npm run build`), puis `nginx:1.27-alpine` qui reçoit `dist/frontend/browser` dans `/usr/share/nginx/html` et `nginx.conf`.
- `frontend/nginx.conf` : `try_files $uri $uri/ /index.html;` pour le routage Angular (un chemin comme `/ksour/1` renvoie `index.html`).
- `frontend/.dockerignore` : `node_modules`, `dist`, `.angular`, `.git`, `.env`, `*.log`.
- `docker-compose.yml` : service `frontend` (`build: ./frontend`, `depends_on: api`, port `${FRONTEND_PORT:-4200}:80`).
- `.env.example` : commentaire du port frontend mis à jour (la variable existait déjà).
- Mécanisme d'URL de l'API : fixée au build dans `environment.ts` (`http://localhost:5000`), le navigateur appelle l'API directement. CORS est ouvert côté API (`cors()`), aucun changement de code.

## Vérifications

**Non vérifié : Docker Hub inaccessible depuis cet environnement.**
- `docker compose config -q` avec `.env` copié depuis `.env.example` : OK (syntaxe et interpolation).
- Démon Docker démarré (`dockerd`), mais `docker compose up --build -d` échoue au téléchargement de `postgres:16-alpine` : « Forbidden (agent proxy: no rule or network setting allows this host) ». Donc aucun `up`, aucun `curl` sur http://localhost:4200, sur `/ksour/1` ni sur http://localhost:5000/api-docs, aucun démarrage à froid.
- `npm ci` puis `npm run build` dans `frontend/` : réussi, `dist/frontend/browser/index.html` présent (le chemin copié par le Dockerfile existe).
- Nginx non installable ici (paquet introuvable) : `nginx.conf` non testée avec `nginx -t`.
- À refaire sur une machine avec accès à Docker Hub : clone neuf, `cp .env.example .env`, `docker compose up --build -d`, `curl -i http://localhost:4200/` et `/ksour/1` (200, HTML), `curl http://localhost:5000/api-docs/`, `docker compose down -v`, relancer à froid.

## Difficultés et décisions

- Verdict de l'agent reviewer : OK, aucun problème bloquant (relecture statique ; le démarrage Docker reste non vérifié, Docker Hub inaccessible depuis ce sandbox).

- Registre Docker bloqué par le proxy : vérification des conteneurs impossible, signalée plutôt que supposée.
- Version d'image Nginx fixée (`1.27-alpine`) plutôt que `nginx:alpine`, pour respecter la règle « pas de `latest` ».
- Pas de proxy `/api` : un seul mécanisme (URL au build) pour rester simple.
- `.env` temporaire supprimé, non commité.

## Ce que j'ai compris / modifié

À compléter par l'étudiant.
