# Prompt 027 — README complet

**Agent** : docs — skills : readme-report, prompt-journal, git-pr-workflow, kanban-issues
**Branche** : feature/readme
**Issue** : #32
**Date** : 2026-12-02

## Prompt
README : présentation, fonctionnalités par rôle, stack, prérequis, commande de lancement, URL d'accès, comptes de démonstration, capture de Swagger UI (`docs/swagger.png`), structure du dépôt, lien vers les prompts, sources externes. Terminé quand : un lecteur peut lancer le projet seul.

## Résultat
- `README.md` : présentation, fonctionnalités par rôle (routes réelles de `app.routes.ts`), stack, prérequis, commande de lancement Docker, URL, comptes de démonstration (valeurs de `.env.example`) avec avertissement sur le seed (mot de passe et rôle remis à chaque démarrage, `SEED_DEMO=false` pour désactiver), Swagger UI, tableau des captures, lancement sans Docker, tests, structure du dépôt, liens vers `docs/prompts/` et `docs/agents-et-skills.md`, sources externes.
- `docs/swagger.png` : capture de `/api-docs` (29 endpoints, page entière, 2560 px de large).
- `docs/captures/` : 15 captures à 2x (1280 px de viewport, page entière) : accueil, liste ksour, fiche ksar, liste circuits, fiche circuit, constructeur (3 ksour cochés), guides, connexion, départs d'un circuit, réservation, mes réservations, espace guide, admin ksour, circuits et guides. Elles serviront au rapport (prompt 028).

### Vérification réelle
Exécuté, sans Docker :
- `npm ci` puis `npm test` dans `backend/` : 43 tests réussis.
- `npm ci`, `npx ng test --watch=false` et `npx ng build` dans `frontend/` : 23 tests réussis, build sans erreur.
- PostgreSQL 16 jetable (port 55432), `npm start` du backend (migrations, seed, écoute sur :5000), build Angular servi en statique sur :4200 avec repli `index.html`, puis captures avec Playwright (Chromium sans interface). Connexion réussie avec les trois comptes de démo, une réservation créée et confirmée visible côté guide.
- `npm run seed` et `npm run create-admin` : terminés sans erreur.
- `npx ng serve` : démarre, page d'accueil servie (HTTP 200).
- Base jetable arrêtée et supprimée, processus arrêtés, aucun `.env` ni fichier jetable commité.

**Non vérifié** :
- `docker compose up --build` (registre Docker Hub inaccessible) : à confirmer par Mohamed sur une machine avec accès. Le README le dit explicitement.
- Pas de capture des messages d'erreur (capacité dépassée, chevauchement de départs, annulation) ni du formulaire de création d'un départ rempli : à ajouter par Mohamed si le rapport en a besoin.
- Les captures ont été prises sur le build servi en statique, pas sur Nginx.

## Difficultés et décisions
- PostgreSQL refuse de démarrer en root : base jetable lancée avec l'utilisateur système `postgres`.
- Le build Angular servi par `python -m http.server` n'a pas de repli `index.html` : serveur statique Node minimal (hors dépôt) pour les routes profondes.
- La reservation faite pendant la prise de captures (voyageur, départ J+7) apparaît dans les captures 11 et 12 ; la base a été supprimée ensuite, le seed de démo reste inchangé.
- Aucune image externe dans l'application : la section « Sources » des images le dit, sans inventer d'auteur.
- Verdict du reviewer (lecture seule) : prêt à fusionner, aucun problème bloquant. Réserve : `docker compose up --build` n’a pas été exécuté (Docker Hub bloqué), à confirmer par Mohamed ; la voie sans Docker a été exécutée. Mineur : les nombres de tests (43 et 23) vieilliront ; la capture 12 montre une réservation créée pendant la prise de vue.

## Ce que j'ai compris / modifié
À compléter par l'étudiant.
