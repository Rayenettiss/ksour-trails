
## Prompt 026 — 2 décembre 2026 (exécution du soir)
Blocage : `docker compose up --build` n'a pas pu être exécuté dans l'environnement planifié. Le démon Docker démarre, mais le téléchargement de `postgres:16-alpine` échoue (registry-1.docker.io : « Forbidden, agent proxy: no rule or network setting allows this host »).
Fait : seed de démonstration idempotent lancé au démarrage de l'API, vérifié hors Docker (clone neuf, Node + PostgreSQL local jetable : /health, /api-docs, ksour, circuits, départs, connexion admin/guide/voyageur, CORS, deuxième démarrage identique).
Non vérifié : build des images, Nginx sur :4200, `down -v` puis redémarrage à froid.
À faire par Mohamed : sur une machine avec accès à Docker Hub, `cp .env.example .env && docker compose up --build`, puis confirmer. Le prompt 027 n'a pas été commencé.

## Prompt 030 — 3 décembre 2026 (contrôle final)
Docker reste à confirmer par Mohamed : Docker Hub est toujours inaccessible depuis l'environnement des agents, donc `docker compose up --build` n'a jamais été exécuté (build des images, Nginx sur :4200, `down -v` puis redémarrage à froid non vérifiés).
Fait sans Docker, dans un clone neuf : `docker compose config` valide, tests backend (43) et frontend (23) réussis, build Angular réussi, scénario de démonstration rejoué par curl et par Chromium sur le build statique contre l'API et un PostgreSQL 16 local jetable, recherche de secrets dans l'arbre et l'historique : rien d'autre que les valeurs factices de `.env.example`. Aucun défaut bloquant trouvé.
À faire par Mohamed : sur une machine avec accès à Docker Hub, `cp .env.example .env && docker compose up --build`, ouvrir http://localhost:4200 et http://localhost:5000/api-docs, rejouer `presentation/demo.md`, puis `docker compose down -v` et relancer à froid, puis confirmer.

## Prompt 031 — 3 décembre 2026 (finitions)
Docker reste non vérifié : Docker Hub est inaccessible depuis l'environnement des agents. Tout le reste a été contrôlé sans Docker (tests, build, responsive à 360 px, messages de l'API). La liste de contrôle `docs/TESTS-VENDREDI.md` indique à Mohamed les étapes Docker à confirmer.
