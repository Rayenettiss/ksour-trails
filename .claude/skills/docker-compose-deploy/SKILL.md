---
name: docker-compose-deploy
description: Conteneuriser Ksour Trails (Dockerfile Angular multi-étapes Node puis Nginx, Dockerfile API, docker-compose avec base PostgreSQL, .env.example) et vérifier le démarrage depuis un clone propre.
---

# Conteneurisation

## Exigence du cours
`docker compose up --build` doit démarrer **tout** le projet. Livrables : Dockerfile frontend (multi-étapes Node puis Nginx), Dockerfile API, `docker-compose.yml` (frontend, API, base), `.dockerignore`, `.env.example` sans secret.

## Dockerfile API (`backend/Dockerfile`)
`node:22-alpine`, `WORKDIR /app`, copier `package*.json` puis `npm ci --omit=dev`, ensuite le code (cache de couches), `EXPOSE 5000`, `CMD ["node","src/server.js"]`, utilisateur non root (`USER node`).

## Dockerfile frontend (`frontend/Dockerfile`)
Étape 1 : `node:22-alpine AS build`, `npm ci`, `npm run build`. Étape 2 : `nginx:alpine`, copier le dossier `dist/.../browser` vers `/usr/share/nginx/html`, copier `nginx.conf` avec `try_files $uri $uri/ /index.html;` (routage Angular). L'URL de l'API est lue au build ou injectée par proxy `/api` ; choisir un seul mécanisme et le documenter.

## docker-compose.yml
- `db` : `postgres:16-alpine`, variables depuis `.env`, volume nommé, `healthcheck` avec `pg_isready -U $POSTGRES_USER -d $POSTGRES_DB`.
- `api` : `build: ./backend`, `depends_on: db: condition: service_healthy`, `DATABASE_URL`, `JWT_SECRET`, port `5000:5000`. Les migrations tournent au démarrage de l'API.
- `frontend` : `build: ./frontend`, port `4200:80`, `depends_on: api`.
- `.env.example` complet, valeurs factices ; `.env` jamais commité.

## Vérification (obligatoire avant chaque PR Docker)
1. Cloner le dépôt dans un dossier neuf.
2. `cp .env.example .env`.
3. `docker compose up --build`.
4. Ouvrir l'application (http://localhost:4200) et Swagger (http://localhost:5000/api-docs), faire un parcours : liste des ksour, connexion, réservation.
5. `docker compose down -v` puis relancer pour vérifier le démarrage à froid.

## Pièges fréquents
API qui démarre avant la base (healthcheck), `localhost` utilisé dans un conteneur à la place du nom de service `db`, CORS entre `4200` et `5000`, `node_modules` copié par erreur (`.dockerignore`), fichier `.env` absent.
