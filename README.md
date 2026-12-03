# Ksour Trails

Plateforme de circuits patrimoniaux dans les ksour du Sud tunisien (Chenini, Douiret, Ouled Soltane, Hadada, Ghomrassen). Le visiteur explore les ksour, compose un circuit avec le constructeur, puis le voyageur réserve un départ avec un guide local.

Projet individuel du module Développement Angular, par Ettiss Mohamed Rayen. Cahier des charges : [docs/cahier-des-charges.md](docs/cahier-des-charges.md).

## Fonctionnalités par rôle

| Rôle | Ce qu'il peut faire (pages réelles de l'application) |
|---|---|
| Visiteur (non connecté) | Liste des ksour avec recherche (`/ksour`), fiche d'un ksar (`/ksour/:id`), liste et fiche des circuits (`/circuits`, `/circuits/:id`), constructeur de circuit avec durée, distance et prix en direct (`/constructeur`), liste des guides (`/guides`), inscription et connexion |
| Voyageur | Réserver un départ (`/departs/:id/reserver`), consulter et annuler ses réservations (`/mes-reservations`) |
| Guide | Espace guide (`/guide/departs`) : créer, modifier et supprimer ses départs, voir les voyageurs de chaque départ, confirmer ou refuser une réservation |
| Admin | Espace admin (`/admin`) : gérer les ksour, les circuits (étapes ordonnées) et les guides |

Règles métier appliquées par l'API (`backend/src/rules/`) : places limitées par départ, pas de chevauchement de départs pour un guide, pas de date passée, annulation jusqu'à 24 h avant le départ, circuit d'au moins 2 ksour sans doublon, avertissement non bloquant pour un départ entre 12 h et 16 h en été.

## Stack

- Frontend : Angular 22 (composants standalone, Signals, formulaires réactifs, HttpClient, guards et interceptor), tests avec Vitest.
- Backend : Node.js 22, Express 5, PostgreSQL (module `pg`), authentification JWT (`jsonwebtoken`) et mots de passe hachés (`bcryptjs`), documentation OpenAPI avec `swagger-jsdoc` et `swagger-ui-express`.
- Déploiement : Docker et Docker Compose (trois services : `db`, `api`, `frontend` servi par Nginx).

## Prérequis

- Git
- Docker et Docker Compose (pour la commande de lancement ci-dessous)
- Pour le lancement sans Docker et les tests : Node.js 22 et un PostgreSQL local (voir plus bas)

## Lancement

```bash
git clone https://github.com/Rayenettiss/ksour-trails.git
cd ksour-trails
cp .env.example .env
docker compose up --build
```

> **Non vérifié ici.** Le démarrage avec Docker n'a pas pu être testé dans l'environnement où ce README a été rédigé (le registre Docker Hub y est inaccessible). Seule la validité du fichier `docker-compose.yml` a été contrôlée (`docker compose config`, prompt 026). Le lancement complet reste à confirmer par Mohamed sur une machine avec accès à Docker Hub. En attendant, le lancement sans Docker ci-dessous a, lui, été exécuté.

Au démarrage, l'API applique les migrations puis crée les données de démonstration (5 ksour, 3 circuits, un guide, 3 départs, 3 comptes).

Pour tout effacer et repartir d'une base vide : `docker compose down -v`.

## URL d'accès

| Service | URL |
|---|---|
| Application | http://localhost:4200 |
| API | http://localhost:5000 (santé : `/health`) |
| Swagger UI | http://localhost:5000/api-docs |

Les ports se changent avec `FRONTEND_PORT` et `API_PORT` dans `.env`. L'URL de l'API (`http://localhost:5000`) est fixée dans `frontend/src/environments/environment.ts` au moment de la compilation.

## Comptes de démonstration

Valeurs factices de `.env.example`, créées par le seed au démarrage de l'API :

| Rôle | E-mail | Mot de passe |
|---|---|---|
| Admin | `admin@ksour.tn` | `admin-demo-2024` |
| Guide | `guide@ksour.tn` | `guide-demo-2024` |
| Voyageur | `voyageur@ksour.tn` | `voyageur-demo-2024` |

Attention : à chaque démarrage, le seed remet le mot de passe et le rôle de ces trois comptes à leurs valeurs du `.env`. Pour désactiver le seed, mettre `SEED_DEMO=false` dans `.env`. Les départs de démonstration ne sont créés que si la table `departs` est vide. Hors démonstration, changer ces valeurs et `JWT_SECRET`.

## Swagger UI

L'API documente ses 29 endpoints (Auth, Ksour, Circuits, Guides, Départs, Réservations) avec description, paramètres, corps et codes de réponse.

![Swagger UI](docs/swagger.png)

## Captures de l'application

Captures réelles, prises sans Docker sur les données de démonstration (navigateur Chromium sans interface, 1280 px de large). Elles sont dans [docs/captures/](docs/captures/) :

| Écran | Fichier |
|---|---|
| Accueil | `01-accueil.png` |
| Liste des ksour | `02-liste-ksour.png` |
| Fiche d'un ksar | `03-detail-ksar.png` |
| Liste des circuits | `04-liste-circuits.png` |
| Fiche d'un circuit | `05-detail-circuit.png` |
| Constructeur de circuit | `06-constructeur-circuit.png` |
| Liste des guides | `07-liste-guides.png` |
| Connexion | `08-connexion.png` |
| Départs d'un circuit | `09-departs-circuit.png` |
| Réservation d'un départ | `10-reservation-depart.png` |
| Mes réservations (voyageur) | `11-mes-reservations.png` |
| Espace guide | `12-espace-guide.png` |
| Admin : ksour | `13-admin-ksour.png` |
| Admin : circuits | `14-admin-circuits.png` |
| Admin : guides | `15-admin-guides.png` |
| Réservation : capacité dépassée (message et bouton bloqué) | `16-reservation-capacite.png` |
| Espace guide : chevauchement de départs refusé | `17-depart-chevauchement.png` |
| Mes réservations : annulation à moins de 24 h impossible | `18-annulation-24h.png` |

![Constructeur de circuit](docs/captures/06-constructeur-circuit.png)


## Pull Requests

Les 28 Pull Requests ouvertes jusqu'ici (n° 1 à 5, 40 à 62 ; les autres numéros sont des Issues) sont toutes fusionnées (vérifié avec l'API GitHub : aucune PR ouverte avant celle de ce prompt). Reste à fusionner par Mohamed :

| PR | Branche | Contenu |
|---|---|---|
| #63 | `fix/polish` | Finitions (prompt 031) : page Guides, README, journal, `docs/TESTS-VENDREDI.md` |
| #65 | `feature/refonte-design` | Refonte du design d'après les maquettes (prompt 032) : styles, composants d'affichage, captures régénérées |

Liste de contrôle pour le vendredi : [docs/TESTS-VENDREDI.md](docs/TESTS-VENDREDI.md).

## Lancement sans Docker (développement)

Il faut un PostgreSQL local avec une base vide et un utilisateur. Dans `.env`, remplacer l'hôte `db` de `DATABASE_URL` par `localhost` (ou le port de votre base).

```bash
# API (http://localhost:5000) : migrations et seed au démarrage
cd backend
npm ci
set -a; . ../.env; set +a      # charge les variables du .env dans le shell
npm start

# Frontend (dans un autre terminal), http://localhost:4200
cd frontend
npm ci
npx ng serve
```

Autres commandes du backend : `npm run seed` (rejoue le seed), `npm run create-admin` (crée ou met à jour le compte admin à partir de `ADMIN_EMAIL` et `ADMIN_PASSWORD`).

## Polices

L'interface utilise Space Grotesk et Inter, chargées depuis Google Fonts (lien dans `frontend/src/index.html`). Sans accès à Internet, le navigateur affiche des polices de remplacement : l'application reste utilisable, seule l'apparence change légèrement.

## Tests

```bash
cd backend  && npm ci && npm test              # node --test
cd frontend && npm ci && npx ng test --watch=false
npx ng build                                    # dans frontend/ : compilation de production
```

Résultats lors de la rédaction : 43 tests backend réussis (règles métier et middleware d'authentification), 23 tests frontend réussis (service des circuits avec `HttpTestingController`, composant `circuit-card`, pipe `duree`, validateur `etapes-valides`), et `ng build` sans erreur.

## Structure du dépôt

```
backend/                API Express
  src/app.js            application Express, Swagger sur /api-docs
  src/server.js         démarrage : migrations, seed, écoute
  src/routes/           auth, ksour, circuits, guides, departs, reservations
  src/rules/            règles métier (circuits, départs, réservations)
  src/middleware/       authentification JWT et rôles
  src/db/               migrations SQL, seed, create-admin
  test/                 tests node:test
frontend/               application Angular (+ Dockerfile, nginx.conf)
  src/app/pages/        une page par route
  src/app/ksour|circuits|departs|reservations|guides/   modèles, services, composants
  src/app/auth/         service de session, interceptor, guards
  src/app/shared/       pipes, validateurs, composants réutilisables
docs/                   cahier des charges, issues, prompts, captures, swagger.png
rapport/                rapport (prompt 028)
presentation/           support de soutenance (prompt 029)
docker-compose.yml      db, api, frontend
.env.example            modèle de configuration
```

## Prompts, agents et skills

- Journal des prompts donnés aux agents : [docs/prompts/](docs/prompts/) (un fichier par tâche, numéroté).
- Rôle de chaque agent et de chaque skill, avec l'attribution prompt par prompt : [docs/agents-et-skills.md](docs/agents-et-skills.md).
- Instructions des agents : `CLAUDE.md`, `.claude/agents/`, `.claude/skills/`.

## Sources externes

Bibliothèques et documentations utilisées (versions des fichiers `package.json`) :

- Angular 22 : https://angular.dev (documentation et API)
- RxJS : https://rxjs.dev
- Vitest : https://vitest.dev
- Node.js 22 : https://nodejs.org
- Express 5 : https://expressjs.com
- node-postgres (`pg`) : https://node-postgres.com ; PostgreSQL : https://www.postgresql.org/docs/
- bcryptjs : https://github.com/dcodeIO/bcrypt.js
- jsonwebtoken : https://github.com/auth0/node-jsonwebtoken
- cors : https://github.com/expressjs/cors ; dotenv : https://github.com/motdotla/dotenv
- swagger-jsdoc : https://github.com/Surnet/swagger-jsdoc ; swagger-ui-express : https://github.com/scottie1984/swagger-ui-express ; spécification OpenAPI 3.0 : https://spec.openapis.org/oas/v3.0.3
- Docker et Docker Compose : https://docs.docker.com ; Nginx : https://nginx.org/en/docs/
- Playwright (captures d'écran) : https://playwright.dev

Images : l'application n'embarque aucune photo ni illustration externe (police système, pas d'image dans `frontend/public` hors `favicon.ico`). Les captures de `docs/` sont des copies d'écran de l'application elle-même.
