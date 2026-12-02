
## Prompt 026 — 2 décembre 2026 (exécution du soir)
Blocage : `docker compose up --build` n'a pas pu être exécuté dans l'environnement planifié. Le démon Docker démarre, mais le téléchargement de `postgres:16-alpine` échoue (registry-1.docker.io : « Forbidden, agent proxy: no rule or network setting allows this host »).
Fait : seed de démonstration idempotent lancé au démarrage de l'API, vérifié hors Docker (clone neuf, Node + PostgreSQL local jetable : /health, /api-docs, ksour, circuits, départs, connexion admin/guide/voyageur, CORS, deuxième démarrage identique).
Non vérifié : build des images, Nginx sur :4200, `down -v` puis redémarrage à froid.
À faire par Mohamed : sur une machine avec accès à Docker Hub, `cp .env.example .env && docker compose up --build`, puis confirmer. Le prompt 027 n'a pas été commencé.
