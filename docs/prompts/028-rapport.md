# Prompt 028 — Rapport : guide du projet

**Agent** : docs — skills : rapport-guide-projet, pdf, prompt-journal, git-pr-workflow, kanban-issues
**Branche** : feature/rapport
**Issue** : #33
**Date** : 2026-12-02

## Prompt
Applique le skill `rapport-guide-projet`. Rédige `rapport/rapport.md` puis exporte `rapport/rapport.pdf` comme un guide du projet en trois parties : (1) guide d'utilisation par rôle avec captures et comptes de démonstration, (2) architecture (schéma des 3 conteneurs, flux d'une requête, modèle de données, API, structure Angular, sécurité, Docker, choix techniques justifiés), (3) guide d'installation vérifié depuis un clone propre (prérequis, `docker compose up --build`, URLs, lancement sans Docker, tests, dépannage). Ajoute la réalisation Angular principe par principe, les tests, la gestion de projet (Kanban, PR, journal, agents et skills) et les limites. Terminé quand : le PDF est généré et relu, et chaque commande du guide d'installation a été exécutée.

## Résultat
- `rapport/rapport.md` : 10 chapitres (présentation, guide d'utilisation par rôle, architecture avec choix techniques justifiés, guide d'installation, réalisation Angular principe par principe avec fichier concerné, tests et qualité, gestion de projet, difficultés, limites et évolutions, sources externes).
- `rapport/rapport.pdf` (34 pages, A4) et `rapport/rapport.css` (mise en page). Génération : Pandoc (Markdown vers HTML autonome) puis Chrome sans interface (impression PDF).
- `docs/schemas/` : trois schémas Mermaid (`.mmd`) rendus en SVG et PNG : architecture des 3 conteneurs, flux d'une requête, modèle entité-relation (rendus avec `mmdc`).
- `docs/captures/` : les 15 captures et `docs/swagger.png` (copiés de la branche `feature/readme`, premier commit), plus trois nouvelles captures des règles métier : `16-reservation-capacite.png` (capacité dépassée), `17-depart-chevauchement.png` (chevauchement refusé par le validateur), `18-annulation-24h.png` (annulation refusée à moins de 24 h et confirmation d'annulation).
- Contenu vérifié contre le dépôt : tables et contraintes des 6 migrations, 29 endpoints (comptés dans `backend/src/routes/`), routes et guards de `app.routes.ts`, interceptor, pipes, validateurs, stores, tests (43 backend, 23 frontend).

### Vérification réelle
Clone neuf de `feature/rapport` dans un dossier jetable, `cp .env.example .env` (hôte de `DATABASE_URL` remplacé par `localhost:55432`), PostgreSQL 16 jetable lancé avec l'utilisateur système `postgres`.

| Commande | Résultat |
|---|---|
| `docker compose config -q` | valide (code 0) |
| `docker compose config` sans `.env` | avertissements « variable is not set. Defaulting to a blank string. » |
| `npm ci` puis `npm test` (backend) | 43 tests, 43 réussis |
| `npm start` (backend, variables du `.env`) | migrations, seed, écoute sur :5000 |
| `curl /health`, `/api-docs/`, `/ksour` | `{"status":"ok"}`, 200, 5 ksour |
| `POST /auth/login` (voyageur de démo) | jeton reçu |
| `npm run seed`, `npm run create-admin` | « Seed terminé », « Admin prêt : admin@ksour.tn » |
| `npm ci` puis `npx ng test --watch=false` (frontend) | 4 fichiers, 23 tests réussis |
| `npx ng build` | réussi |
| `npx ng serve` | page d'accueil servie (HTTP 200) |
| démarrage de l'API sans base | « Échec du démarrage … ECONNREFUSED », code de sortie 1 |

Captures 16 à 18 : prises avec Playwright (Chrome sans interface, 1280 px, échelle 2) sur `ng serve` et l'API locale, après création par l'API d'une réservation sur le départ de démo n° 1 et d'un départ dans 5 h avec une réservation.
PDF : converti en images (`pdftoppm`) et relu ; le schéma du flux de requête, trop petit au premier rendu, a été refait avec moins de participants ; aucune page vide. `pdftotext` ne trouve aucune section « à compléter » dans le rapport.
Nettoyage : base jetable arrêtée et supprimée, serveurs arrêtés, aucun `.env` ni fichier jetable commité.

**Non vérifié** :
- `docker compose up --build` : registre Docker Hub inaccessible (voir `BLOCAGES.md` et le prompt 026). Le rapport le dit dans l'encadré du chapitre 4 et dans les limites ; à confirmer par Mohamed. Idem pour `docker compose down -v`, Nginx sur :4200 et la détection de port occupé (lus dans `docker-compose.yml`, non exécutés).
- Les captures viennent d'un build servi en statique ou de `ng serve`, pas de Nginx.
- Un port API déjà occupé n'a pas été testé : le dépannage l'indique comme « lu, non exécuté ».

## Difficultés et décisions
- PostgreSQL refuse de démarrer en root et l'utilisateur `postgres` ne peut pas lire le dossier de travail : base placée dans `/var/tmp`, supprimée ensuite.
- Aucune directive personnalisée dans le projet : le rapport le dit (directives intégrées seulement) au lieu d'en inventer une.
- Les captures 16 à 18 montrent quelques places déjà prises (créées pour la démonstration des erreurs) ; une note dans le rapport l'explique.
- Les tests de routes HTTP n'existent pas (vérifiés à la main aux prompts 005 à 011) : indiqué dans « Tests et qualité ».
- Verdict du reviewer (lecture seule) : prêt à fusionner, aucun problème bloquant. Réserve : `docker compose up --build` n’a pas été exécuté (Docker Hub bloqué), à confirmer par Mohamed. Mineurs corrigés : numérotation Issues/PR du chapitre 7.

## Ce que j'ai compris / modifié
À compléter par l'étudiant.
