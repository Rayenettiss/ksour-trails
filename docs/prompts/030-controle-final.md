# Prompt 030 — Contrôle final

**Agent** : docker — skills : docker-compose-deploy, prompt-journal, git-pr-workflow, kanban-issues
**Branche** : fix/final-check
**Issue** : #35
**Date** : 2026-12-03

## Prompt
Reprends le prompt 026 : clone propre, `docker compose up --build`, parcours complet de la démonstration, corrige les défauts bloquants. Vérifie qu'aucun secret n'est dans le dépôt. Terminé quand : le scénario de démonstration passe.

Consignes complémentaires de la session : Docker Hub est inaccessible, aucun contournement, pas de `docker compose up` ; tout le reste est vérifié dans un clone neuf de la branche.

## Résultat
Aucun défaut bloquant trouvé : aucun fichier de code ni de configuration n'a été modifié. Ajouts : ce journal et une entrée dans `docs/prompts/BLOCAGES.md`.

Le scénario `presentation/demo.md` n'est pas présent sur cette branche (il est sur `feature/presentation`, non fusionnée) ; je l'ai lu avec `git show feature/presentation:presentation/demo.md` et rejoué ses six étapes.

### Vérification réelle
Clone neuf de `fix/final-check` (commit 4914e29) dans un dossier jetable, `cp .env.example .env`.

| Contrôle | Résultat |
|---|---|
| `docker compose config -q` | valide |
| Cohérence compose, Dockerfiles, `.env.example` (lecture) | variables du compose toutes présentes dans `.env.example` ; hôte `db` dans `DATABASE_URL` ; migrations dans `src/db/migrations` copiées par `COPY src` ; sortie Angular `dist/frontend/browser` = chemin copié par le Dockerfile frontend ; `nginx.conf` avec `try_files` ; `.dockerignore` excluent `node_modules`, `dist`, `.env` |
| Backend `npm ci`, `npm test` | 43 tests, 43 réussis |
| Frontend `npm ci`, `npx ng build` | build réussi |
| Frontend `npx ng test --watch=false` | 4 fichiers, 23 tests réussis |
| PostgreSQL 16 local jetable + API (`node src/server.js`) | `/health` 200, `/api-docs/` 200, en-tête CORS `*`, base supprimée ensuite |
| Scénario curl, étape 1 visiteur | 5 ksour, recherche `?q=Douiret` : 1 résultat, fiche Chenini, 3 circuits avec étapes ; `POST /ksour` sans jeton : 401 |
| Étape 3 réservation | connexion voyageur : jeton ; 12 personnes pour 10 places : 409 « Il ne reste que 10 places » ; 2 personnes : 201 |
| Étape 4 annulation | départ à J+7 : 200 statut `annulee` ; départ créé à +3 h puis réservé : annulation refusée 409 « Annulation impossible à moins de 24h du départ » |
| Étape 5 guide | départ à la même date qu'un départ existant : 409 « se chevauche (départ n° 1) » ; date passée : 400 |
| Étape 6 admin | `POST /ksour` voyageur : 403 ; admin : 201, 6 ksour ensuite |
| Frontend statique (build servi sur :4200 par un petit serveur Python avec repli `index.html`, Chromium via Playwright) | liste des ksour, recherche, fiche, circuits, constructeur (35,90 TND pour 3 ksour), garde de connexion, connexion voyageur, capacité 12 refusée (message + bouton bloqué) puis 2 valide, réservation créée, annulation, guide : chevauchement refusé (message + bouton bloqué), admin : ksar ajouté ; aucune erreur console |
| Secrets, arbre (`git grep`) | seules les valeurs factices de `.env.example` ; aucun `.env` suivi (`.gitignore` contient `.env`) |
| Secrets, historique (199 révisions au moment du contrôle, toutes branches) | seul `.env.example` a été commité, jamais `.env` ; aucun jeton JWT, clé privée, clé AWS, jeton GitHub ; les seules URL de connexion sont `postgres://ksour:change_me@...` ; mots de passe trouvés : valeurs factices de `.env.example` et secret de test des tests unitaires |

Non vérifié : Docker indisponible.
- Build des images (`docker compose build`) : non vérifié : Docker indisponible.
- `docker compose up --build` : non vérifié : Docker indisponible.
- `docker compose down -v` puis redémarrage à froid : non vérifié : Docker indisponible.
- Nginx sur :4200 (service du build et repli `index.html` par `nginx.conf`) : non vérifié : Docker indisponible ; remplacé par un serveur statique Python, qui ne prouve rien sur Nginx.

## Difficultés et décisions
- Docker Hub reste bloqué : pas de contournement (ni miroir ni proxy), pas de `docker compose up`.
- Dans l'interface, le validateur de chevauchement bloque le bouton avant tout envoi : la réponse 409 de l'API n'est donc visible que par curl ou Swagger ; les deux couches ont été vérifiées séparément.
- Le serveur statique de test n'est pas Nginx : seule la lecture de `nginx.conf` couvre le routage Angular dans l'image.

- Verdict du reviewer (lecture seule) : prêt à fusionner, aucun problème bloquant. Docker clairement « non vérifié ». Mineurs : nombre de révisions (199 au moment du contrôle, 201 ensuite avec les commits de journal) ; la base du clone est 4914e29 (docs seulement).

## Ce que j'ai compris / modifié
À compléter par l'étudiant.
