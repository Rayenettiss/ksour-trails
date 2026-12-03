---
title: "Ksour Trails — Rapport et guide du projet"
subtitle: "Plateforme de circuits patrimoniaux dans les ksour du Sud tunisien"
author: "Ettiss Mohamed Rayen — module Développement Angular"
date: "2 décembre 2026"
lang: fr
---

# 1. Présentation

## 1.1 Contexte et problème

Les ksour du Sud tunisien (Chenini, Douiret, Ouled Soltane, Hadada, Ghomrassen) sont des villages fortifiés à greniers collectifs (les *ghorfas*). Les visites sont dispersées : il est difficile de comparer les sites, de composer un parcours et de réserver une place avec un guide local.

Ksour Trails répond à ce problème. Le visiteur explore les ksour, compose un circuit avec un constructeur qui estime durée, distance et prix, puis le voyageur réserve un départ animé par un guide.

## 1.2 Objectifs

- Proposer une application web complète : interface Angular, API REST Express, base PostgreSQL.
- Appliquer les principes Angular du cours (composants, pipes, services, routage, formulaires réactifs, HttpClient, Signals, tests) et deux bonus (guards, interceptor).
- Appliquer des règles métier réelles et testées.
- Rendre le projet lançable avec `docker compose up --build`, documenté et traçable (journal des prompts, agents, Pull Requests).

## 1.3 Rôles

| Rôle | Ce qu'il fait |
|---|---|
| Visiteur (non connecté) | Consulte les ksour, les circuits et les guides, utilise le constructeur, s'inscrit, se connecte |
| Voyageur | Réserve un départ, consulte et annule ses réservations |
| Guide | Crée, modifie et supprime ses départs, voit ses voyageurs, confirme ou refuse leurs réservations |
| Admin | Gère les ksour, les circuits (étapes ordonnées) et les guides ; voit tous les départs |

L'inscription (`POST /auth/register`) crée toujours un compte voyageur. Un guide est un compte existant qu'un admin transforme en guide (`POST /guides`).

## 1.4 Périmètre et hors-périmètre

Le périmètre est celui du cahier des charges (`docs/cahier-des-charges.md`) : sept entités, 29 endpoints, 17 pages. Sont hors périmètre : le Passeport des ksour, les avis et la carte interactive (Leaflet). Les limites réelles de la réalisation sont listées au chapitre 9.

## 1.5 Règles métier

| N° | Règle | Où elle est appliquée |
|---|---|---|
| 1 | Une réservation ne dépasse pas les places restantes | `backend/src/rules/reservations.js`, validateur `capaciteMax` |
| 2 | Un guide n'a pas deux départs qui se chevauchent | `backend/src/rules/departs.js`, validateur `pasDeChevauchement` |
| 3 | Pas de départ ni de réservation à une date passée | `rules/departs.js` (`estDatePassee`), validateur `dateFuture` |
| 4 | Annulation possible jusqu'à 24 h avant le départ | `rules/reservations.js` (`annulationPossible`), `reservations/annulation.ts` |
| 5 | Un départ passe en « complet » quand toutes les places sont prises | `rules/reservations.js` (`statutDepart`) |
| 6 | Un circuit contient au moins 2 ksour, sans doublon | `rules/circuits.js`, validateur `etapesValides` |
| 7 | Avertissement non bloquant : départ entre 12 h et 16 h en juin, juillet, août (heure de Tunis) | `rules/departs.js` (`avertissementChaleur`) |

L'API applique toujours la règle. Le frontend la répète seulement pour donner un retour immédiat à l'utilisateur.

# 2. Guide d'utilisation par rôle

Tous les comptes ci-dessous existent après le démarrage de l'API (le *seed* les crée). Les mots de passe sont les valeurs **factices** de `.env.example`, à changer hors démonstration.

| Rôle | E-mail | Mot de passe de démonstration |
|---|---|---|
| Admin | `admin@ksour.tn` | `admin-demo-2024` |
| Guide | `guide@ksour.tn` | `guide-demo-2024` |
| Voyageur | `voyageur@ksour.tn` | `voyageur-demo-2024` |

Le seed remet le mot de passe et le rôle de ces trois comptes à ces valeurs à chaque démarrage de l'API (`SEED_DEMO=false` le désactive). Il crée aussi 5 ksour, 3 circuits, le profil du guide et 3 départs de 10 places, à J+7, J+14 et J+21 à 9 h UTC.

> **Note sur les captures.** Elles viennent de l'application lancée sans Docker : API Node.js, base PostgreSQL locale jetable, build Angular servi par un petit serveur statique (et non par Nginx), navigateur Chromium sans interface. Elles montrent donc l'application réelle sur les données de démonstration, mais pas la chaîne Docker complète. Les captures 16 à 18 ont été prises à partir d'une base où une réservation et un départ proche (dans 5 h) avaient été créés pour illustrer les erreurs ; c'est pourquoi elles montrent quelques places déjà prises.

## 2.1 Visiteur

**Explorer les ksour.** Page `/ksour` : liste avec recherche par nom. Un clic ouvre la fiche (`/ksour/:id`) : description, période, ville, coordonnées.

![Liste des ksour (capture 02)](../docs/captures/02-liste-ksour.png){width=85%}

![Fiche d'un ksar (capture 03)](../docs/captures/03-detail-ksar.png){width=85%}

**Consulter les circuits.** Page `/circuits` : liste filtrable par difficulté et par durée maximale. La fiche (`/circuits/:id`) montre les étapes dans l'ordre et les prochains départs avec leurs places restantes.

![Liste des circuits (capture 04)](../docs/captures/04-liste-circuits.png){width=85%}

![Départs d'un circuit (capture 09)](../docs/captures/09-departs-circuit.png){width=85%}

**Construire un circuit.** Page `/constructeur` : cocher au moins 2 ksour, les réordonner. Durée, distance et prix par personne se recalculent à chaque changement. Ce sont des **estimations** calculées dans le navigateur à partir des coordonnées (voir 3.8) ; elles ne sont pas enregistrées.

![Constructeur de circuit avec 3 ksour (capture 06)](../docs/captures/06-constructeur-circuit.png){width=85%}

**Voir les guides.** Page `/guides` : guides actifs, leurs langues et leur présentation.

**S'inscrire et se connecter.** Pages `/inscription` et `/connexion`. L'inscription demande un nom, un e-mail, un mot de passe d'au moins 8 caractères et sa confirmation (qui doit être identique). Après l'inscription, la connexion se fait automatiquement. Un compte inscrit est toujours un voyageur.

![Connexion (capture 08)](../docs/captures/08-connexion.png){width=70%}

## 2.2 Voyageur

**Réserver un départ.** Depuis la fiche d'un circuit, le bouton « Réserver » d'un départ ouvre `/departs/:id/reserver`. Le voyageur choisit un nombre de personnes (boutons − et +, ou saisie) et peut ajouter une remarque (500 caractères au plus). Si le départ a lieu entre 12 h et 16 h en été, un avertissement de chaleur s'affiche, sans bloquer.

![Réservation d'un départ (capture 10)](../docs/captures/10-reservation-depart.png){width=85%}

**Capacité dépassée.** Si le nombre saisi dépasse les places restantes, le formulaire affiche « Il ne reste que N place(s) : réduisez le nombre de personnes. » (ou « Ce départ est complet. ») et ne s'envoie pas. Si la demande arrivait quand même à l'API (par exemple deux voyageurs en même temps), l'API répond 409 avec le même type de message.

![Message de capacité dépassée (capture 16) : 12 personnes demandées, 8 places restantes](../docs/captures/16-reservation-capacite.png){width=85%}

**Gérer ses réservations.** Page `/mes-reservations` : chaque réservation montre son statut (en attente, confirmée, refusée, annulée), la date du départ et le nombre de personnes. Le bouton « Annuler la réservation » demande une confirmation (« Annuler cette réservation ? Les places seront libérées. »). À moins de 24 h du départ, le bouton est désactivé et le texte « Annulation impossible à moins de 24h du départ. » apparaît ; l'API refuse aussi (409).

![Mes réservations : annulation refusée à moins de 24 h (haut) et confirmation d'annulation (bas) (capture 18)](../docs/captures/18-annulation-24h.png){width=85%}

![Mes réservations (capture 11)](../docs/captures/11-mes-reservations.png){width=85%}

Seul un compte voyageur peut réserver : un guide ou un admin connecté qui ouvre la page de réservation voit « Seul un compte voyageur peut réserver un départ ».

## 2.3 Guide

La page `/guide/departs` regroupe le formulaire « Nouveau départ » et le planning. Pour chaque départ, le guide voit les voyageurs et peut **confirmer** ou **refuser** chaque réservation active, **modifier** ou **supprimer** le départ (avec confirmation).

**Créer un départ.** Le guide choisit un circuit, une date et une heure, et un nombre de places. Le formulaire refuse une date passée (« Cette date est passée : choisissez un départ dans le futur. ») et un chevauchement avec un autre de ses départs : « Chevauche le départ du … Un guide ne peut pas avoir deux départs en même temps. » La durée d'un départ est celle de son circuit. Un départ qui commence pile à la fin d'un autre ne chevauche pas.

![Planning du guide, avec le chevauchement refusé par le validateur (capture 17). Le départ du 3 décembre existe parce qu'il a été créé pour la capture 18.](../docs/captures/17-depart-chevauchement.png){width=85%}

![Espace guide (capture 12)](../docs/captures/12-espace-guide.png){width=85%}

## 2.4 Admin

L'espace `/admin` a trois onglets : ksour, circuits et guides. Chaque onglet liste les enregistrements dans un tableau avec création, modification et suppression (confirmation avant suppression). Un circuit se crée avec ses étapes ordonnées ; le formulaire refuse moins de 2 ksour ou un doublon. L'admin peut aussi activer ou désactiver un guide et transformer un compte existant en guide.

![Admin : ksour (capture 13)](../docs/captures/13-admin-ksour.png){width=85%}

![Admin : circuits (capture 14)](../docs/captures/14-admin-circuits.png){width=85%}

![Admin : guides (capture 15)](../docs/captures/15-admin-guides.png){width=85%}

L'admin voit dans l'espace guide les départs de tous les guides et peut confirmer ou refuser les réservations, mais pas créer de départ (réservé aux guides).

## 2.5 Messages que l'utilisateur peut rencontrer

| Situation | Message | Origine |
|---|---|---|
| Identifiants faux | « Email ou mot de passe incorrect » (401) | API `/auth/login` |
| Session expirée (jeton de 8 h) | « Votre session a expiré ou est invalide. Veuillez vous reconnecter. » puis renvoi vers `/connexion` | interceptor |
| Page réservée à un autre profil | « Accès refusé : cette page est réservée à un autre profil. » | `roleGuard` |
| API injoignable | « Impossible de joindre le serveur. Vérifiez votre connexion et réessayez. » | interceptor |
| Départ complet ou trop de personnes | « Ce départ est complet » / « Il ne reste que N places » (409) | API et validateur |
| Annulation tardive | « Annulation impossible à moins de 24h du départ » (409) | API et page |
| Départ déjà passé | « Ce départ a déjà eu lieu : impossible de réserver à une date passée » (400) | API et validateur |
| Chevauchement de départs | « Ce guide a déjà un départ qui se chevauche (départ n° X) » (409) | API |
| E-mail déjà inscrit | « Email déjà utilisé » (409) | API `/auth/register` |

# 3. Architecture

## 3.1 Vue d'ensemble : trois conteneurs

![Les trois services de `docker-compose.yml` (source : `docs/schemas/architecture.mmd`)](../docs/schemas/architecture.png){width=100%}

| Service | Image ou build | Port publié | Rôle |
|---|---|---|---|
| `frontend` | `./frontend` (Node 22 pour compiler, puis Nginx 1.27) | 4200 → 80 | Sert l'application Angular compilée ; toute URL inconnue renvoie `index.html` (`frontend/nginx.conf`) |
| `api` | `./backend` (Node 22 Alpine) | 5000 → 5000 | API Express, Swagger sur `/api-docs`, migrations et seed au démarrage |
| `db` | `postgres:16-alpine` | aucun (réseau interne) | Base PostgreSQL, volume `db_data` |

Le navigateur appelle l'API **directement** sur `http://localhost:5000` : Nginx ne fait pas de proxy. L'URL de l'API est fixée à la compilation dans `frontend/src/environments/environment.ts`. Le CORS est ouvert (`cors()` dans `backend/src/app.js`).

## 3.2 Flux d'une requête

![Réservation d'un départ, du composant à la base (source : `docs/schemas/flux-requete.mmd`)](../docs/schemas/flux-requete.png){width=100%}

1. Le composant appelle une méthode du service (par exemple `ReservationService`), qui utilise `HttpClient`.
2. `authInterceptor` ajoute l'en-tête `Authorization: Bearer <jeton>`, seulement pour les URL de notre API.
3. Express traite la requête : `express.json()`, puis, sur les routes protégées, `authentifier` vérifie le jeton et `exigerRole(...)` vérifie le rôle (401 ou 403).
4. La route valide le corps (400), applique les règles de `backend/src/rules/` et interroge PostgreSQL avec des requêtes paramétrées.
5. La réponse (201, 409…) revient en JSON. L'interceptor traite les erreurs communes (401, 403, 5xx, réseau) ; pour 400, 404 et 409, le composant affiche le message de l'API.

## 3.3 Modèle de données

![Modèle entité-relation (source : `docs/schemas/modele-donnees.mmd`)](../docs/schemas/modele-donnees.png){width=90%}

Six migrations dans `backend/src/db/migrations/` (`001_ksour.sql` à `006_reservations.sql`) créent sept tables. Elles s'exécutent dans l'ordre alphabétique à chaque démarrage de l'API (`migrate.js`) ; chaque script utilise `IF NOT EXISTS`.

| Table | Contraintes notables |
|---|---|
| `ksour` | `nom` unique |
| `circuits` | `difficulte` dans (facile, moyen, difficile) ; prix, distance ≥ 0 ; durée > 0 |
| `circuit_ksour` | clé primaire (`circuit_id`, `ksar_id`) : pas de doublon ; `ordre` unique par circuit ; suppression d'un circuit en cascade, suppression d'un ksar utilisé refusée (`ON DELETE RESTRICT`) |
| `utilisateurs` | `email` unique ; `role` dans (voyageur, guide, admin) ; mot de passe haché |
| `guides` | `utilisateur_id` unique, clé étrangère vers `utilisateurs` |
| `departs` | clés étrangères vers `circuits` et `guides` ; `places_max` > 0 ; `statut` dans (ouvert, complet, annule) ; index sur (`guide_id`, `date_heure`) |
| `reservations` | clés étrangères vers `departs` et `utilisateurs` ; `nb_personnes` > 0 ; `statut` dans (en_attente, confirmee, refusee, annulee) |

Le rôle « visiteur » n'existe pas en base : c'est l'absence de jeton. Les réservations annulées ou refusées ne comptent pas dans les places prises.

## 3.4 API

L'API compte **29 endpoints** répartis en 6 ressources, tous documentés en OpenAPI par des commentaires JSDoc (`swagger-jsdoc`, `backend/src/swagger.js`). Swagger UI est sur http://localhost:5000/api-docs.

| Ressource | Endpoints | Qui | Codes documentés dans le code |
|---|---|---|---|
| Auth | `POST /auth/register`, `POST /auth/login` | public | 200, 201, 400, 401, 409 |
| Ksour | `GET /ksour` (`q`, `periode`), `GET /ksour/:id` ; `POST`, `PUT /:id`, `DELETE /:id` | lecture publique, écriture admin | 200, 201, 204, 400, 401, 403, 404, 409 |
| Circuits | `GET /circuits` (`difficulte`, `duree_max`), `GET /circuits/:id`, `GET /circuits/:id/departs` ; `POST`, `PUT /:id`, `DELETE /:id` | lecture publique, écriture admin | 200, 201, 204, 400, 401, 403, 404 |
| Guides | `GET /guides` (actifs), `GET /guides/tous`, `GET /guides/:id` ; `POST`, `PUT /:id`, `DELETE /:id` | lecture publique (sauf `/tous`), écriture admin | 200, 201, 204, 400, 401, 403, 404, 409 |
| Départs | `GET /departs` (`guide_id`, `circuit_id`), `GET /departs/:id` ; `POST`, `PUT /:id`, `DELETE /:id` | lecture publique, écriture guide propriétaire ou admin | 200, 201, 204, 400, 401, 403, 404, 409 |
| Réservations | `GET /reservations` (`depart_id`, `statut`), `GET /reservations/:id`, `POST`, `PUT /:id`, `PATCH /:id/annuler` | connecté ; `POST` voyageur ; `PUT` voyageur, guide ou admin ; `PATCH` voyageur ou admin | 200, 201, 400, 401, 403, 404, 409 |

`GET /health` renvoie `{"status":"ok"}`. Une route inconnue renvoie 404 JSON, une erreur non prévue 500 (`app.js`).

![Swagger UI sur /api-docs (capture `docs/swagger.png`)](../docs/swagger.png){width=100%}

## 3.5 Structure du frontend

```
frontend/src/app/
  app.config.ts      providers : routeur, HttpClient + interceptor, locale fr
  app.routes.ts      toutes les routes (chargement paresseux), guards
  auth/              auth.service.ts (session en Signals), auth.interceptor.ts, guards.ts
  ksour/ circuits/ departs/ reservations/ guides/
                     modèle, service HttpClient, composants réutilisables
                     (ksar-card, circuit-card, steps-picker, places-selector,
                      reservation-card, formulaires d'administration)
  circuits/circuit-builder.store.ts   état du constructeur (Signals)
  pages/             17 pages, une par route
  layout/nav-bar/    barre de navigation selon le rôle
  shared/            pipes (duree, prixTND), validateurs, tableau d'admin,
                     confirmation de suppression, service de messages
```

| Route | Accès |
|---|---|
| `/`, `/ksour`, `/ksour/:id`, `/circuits`, `/circuits/:id`, `/constructeur`, `/guides`, `/connexion`, `/inscription` | public |
| `/departs/:id/reserver`, `/mes-reservations` | `authGuard` + `roleGuard('voyageur','guide','admin')` |
| `/guide/departs` (`/guide` redirige) | `authGuard` + `roleGuard('guide','admin')` |
| `/admin` et enfants `ksour`, `circuits`, `guides` | `authGuard` + `roleGuard('admin')` |
| `**` | page introuvable |

## 3.6 Sécurité

- **Mots de passe** : hachés avec `bcryptjs` (coût 10) ; l'API ne renvoie jamais le hachage (`routes/auth.js`).
- **JWT** : signé avec `JWT_SECRET` (variable d'environnement), valable 8 heures, contient l'identifiant et le rôle. Le middleware `authentifier` (`backend/src/middleware/auth.js`) le vérifie sur l'en-tête `Authorization: Bearer`.
- **Rôles** : `exigerRole('admin')` ou `exigerRole('guide','admin')` protège chaque route d'écriture ; les routes de départs et de réservations vérifient aussi que la ressource appartient à l'utilisateur (403 sinon).
- **Guards Angular** : ils améliorent le confort (pas d'écran inutile), mais **ne protègent rien** : un utilisateur peut les contourner. La vraie protection est l'API, qui renvoie 401 ou 403 selon le jeton.
- **Interceptor** : le jeton n'est envoyé qu'à l'URL de l'API (`environment.apiUrl + '/'`), jamais vers un autre site.
- **SQL** : requêtes paramétrées (`$1`, `$2`…) avec `pg`.
- **Secrets** : aucun dans le dépôt ; `.env` est ignoré par Git, seul `.env.example` (valeurs factices) est versionné.
- **Stockage du jeton** : `localStorage` (clés `ksour_token` et `ksour_utilisateur`). C'est simple mais exposé à une faille XSS : voir les limites (chapitre 9).

## 3.7 Docker et configuration

- `docker-compose.yml` : `db` a un *healthcheck* (`pg_isready`) ; `api` attend que `db` soit « healthy » (`depends_on` avec `condition: service_healthy`) ; `frontend` dépend de `api`.
- `backend/Dockerfile` : image `node:22-alpine`, `npm ci --omit=dev`, exécution avec l'utilisateur `node`.
- `frontend/Dockerfile` : construction en deux étapes (Node compile Angular, Nginx sert `dist/frontend/browser`).
- Variables (`.env.example`) : `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `DATABASE_URL` (hôte `db` dans Docker), `JWT_SECRET`, `API_PORT`, `FRONTEND_PORT`, `SEED_DEMO` et les e-mails et mots de passe des trois comptes de démonstration.
- Au démarrage, `backend/src/server.js` exécute les migrations, puis le seed (sauf `SEED_DEMO=false`), puis écoute sur `API_PORT`.

## 3.8 Choix techniques justifiés

| Choix | Pourquoi | Alternative écartée |
|---|---|---|
| **Express 5** | Minimal et lisible : chaque route est une fonction que l'étudiant peut expliquer ; le cours se concentre sur Angular, pas sur un framework serveur | NestJS : plus de concepts à expliquer |
| **PostgreSQL** | Données très relationnelles (circuit, étapes, départs, réservations) ; contraintes `CHECK`, `UNIQUE` et clés étrangères font respecter une partie des règles dans la base | MongoDB : pas de contraintes relationnelles |
| **Module `pg` sans ORM** | SQL visible, requêtes paramétrées, pas de couche à apprendre | Sequelize, Prisma |
| **Règles métier en fonctions pures** (`backend/src/rules/`) | Testables sans base ni serveur (43 tests `node:test`) ; la route ne fait qu'orchestrer | Règles écrites dans les routes |
| **Signals** (`signal`, `computed`) pour la session et le constructeur | État partagé simple : les totaux (`distance`, `duree`, `prix`, `valide`) sont des `computed`, donc jamais incohérents ; pas de bibliothèque d'état | NgRx : trop lourd ici |
| **Pipes `duree` et `prixTND`** | Formatage d'affichage réutilisé dans plusieurs templates (150 → « 2h30 », 12,5 → « 12,50 TND »), sans logique dans les composants ; purs, donc peu coûteux | Fonctions appelées dans le template |
| **Validateurs personnalisés** (`capaciteMax`, `dateFuture`, `pasDeChevauchement`, `etapesValides`, `motsDePasseIdentiques`) | Retour immédiat sans aller-retour réseau, même règle que l'API ; les validateurs à paramètres reçoivent une *fonction* (getter) car les données arrivent après le chargement | Vérifier seulement côté API (message tardif) |
| **Interceptor fonctionnel** | Un seul endroit pour le jeton et les erreurs HTTP au lieu de le répéter dans chaque service | Gérer le jeton dans chaque service |
| **JWT et non sessions** | API sans état, simple à appeler depuis Angular et depuis Swagger (bouton Authorize) | Sessions côté serveur |
| **Chargement paresseux** (`loadComponent`) | Chaque page est un fragment chargé à la demande | Tout dans un seul paquet |
| **Estimations du constructeur côté client** | L'API ne fournit ni durée, ni distance, ni prix pour un ksar ; formule de haversine, facteur de route 1,3, 40 km/h, 45 min par ksar, 0,5 TND/km + 10 TND par ksar (`circuit-estimation.ts`) | Appel d'un service de routage externe (hors périmètre) |
| **API appelée directement par le navigateur** | Configuration Nginx minimale ; l'URL est en dur à la compilation | Proxy Nginx `/api` (voir évolutions) |

# 4. Guide d'installation

> **État de la vérification.** La commande `docker compose up --build` **n'a pas pu être exécutée** dans l'environnement de rédaction : le registre Docker Hub y est inaccessible (téléchargement de `postgres:16-alpine` refusé par le proxy, voir `docs/prompts/BLOCAGES.md` et `docs/prompts/026-verification-clone-propre.md`). Le démarrage Docker est donc **non vérifié et à confirmer par Mohamed** sur une machine avec accès à Docker Hub. Seule la validité de `docker-compose.yml` a été contrôlée (`docker compose config -q`, sans erreur). Toutes les autres commandes de ce guide (lancement sans Docker, seed, création d'admin, tests, build) ont été exécutées depuis un clone neuf le 2 décembre 2026 ; leurs résultats sont donnés dans le tableau 4.7.

## 4.1 Prérequis

| Pour | Outil |
|---|---|
| Lancement avec Docker | Git, Docker et Docker Compose |
| Lancement sans Docker et tests | Git, Node.js 22 (version utilisée pour la vérification : 22.23.5, npm 10), PostgreSQL 16 local |

## 4.2 Lancement avec Docker (non vérifié ici)

```bash
git clone https://github.com/Rayenettiss/ksour-trails.git
cd ksour-trails
cp .env.example .env
docker compose up --build
```

URL, une fois les trois services démarrés :

| Service | URL |
|---|---|
| Application | http://localhost:4200 |
| API (santé : `/health`) | http://localhost:5000 |
| Swagger UI | http://localhost:5000/api-docs |

Les ports se changent avec `FRONTEND_PORT` et `API_PORT` dans `.env`. Si `API_PORT` change, il faut aussi adapter `frontend/src/environments/environment.ts` (URL de l'API fixée à la compilation) puis reconstruire.

## 4.3 Données de démonstration et compte admin

Au démarrage de l'API, le seed crée 5 ksour, 3 circuits, les comptes admin, guide et voyageur (voir le chapitre 2), le profil du guide et 3 départs (seulement si la table `departs` est vide). Il est idempotent : un deuxième démarrage ne crée pas de doublon (vérifié au prompt 026).

Deux commandes manuelles existent dans `backend/` (variables d'environnement chargées) :

- `npm run seed` : migrations puis seed.
- `npm run create-admin` : crée ou met à jour le compte admin à partir de `ADMIN_EMAIL` et `ADMIN_PASSWORD` (refuse de s'exécuter si l'une manque).

## 4.4 Lancement sans Docker (développement)

Il faut une base PostgreSQL vide et un utilisateur. Exemple (adapter le port et le mot de passe) :

```bash
createuser ksour --pwprompt          # mot de passe : celui du .env
createdb ksour --owner ksour
```

Dans `.env`, remplacer l'hôte `db` de `DATABASE_URL` par `localhost` (et le port si besoin), par exemple `postgres://ksour:change_me@localhost:5432/ksour`.

```bash
cp .env.example .env
# API sur http://localhost:5000 : migrations et seed au démarrage
cd backend
npm ci
set -a; . ../.env; set +a      # charge les variables du .env dans le shell
npm start

# Frontend, dans un autre terminal : http://localhost:4200
cd frontend
npm ci
npx ng serve
```

`npm install` fonctionne aussi à la place de `npm ci`. Pour une version compilée : `npx ng build` (résultat dans `frontend/dist/frontend/browser`).

## 4.5 Tests

```bash
cd backend  && npm ci && npm test                 # node --test
cd frontend && npm ci && npx ng test --watch=false
cd frontend && npx ng build                       # compilation de production
```

## 4.6 Dépannage

Chaque ligne a été vérifiée dans le code ou par une exécution (colonne « Vérifié par »).

| Symptôme | Cause et remède | Vérifié par |
|---|---|---|
| `.env` manquant | Compose affiche « The "X" variable is not set. Defaulting to a blank string. » pour chaque variable. Faire `cp .env.example .env` | exécution de `docker compose config` sans `.env` |
| Port déjà utilisé (4200 ou 5000) | Changer `FRONTEND_PORT` ou `API_PORT` dans `.env` (le mappage est `${FRONTEND_PORT:-4200}:80` et `${API_PORT:-5000}:5000`) | lecture de `docker-compose.yml` ; non exécuté |
| Base injoignable ou pas prête | Sans Docker, l'API affiche « Échec du démarrage … ECONNREFUSED » et s'arrête avec le code 1 : démarrer PostgreSQL puis relancer. Avec Docker, `api` attend le *healthcheck* de `db` | exécution du serveur sans base (code 1 observé) ; partie Docker : lecture de `docker-compose.yml` |
| Mauvais hôte dans `DATABASE_URL` | `db` n'existe que dans Docker ; sans Docker, utiliser `localhost` | lecture de `.env.example` |
| Erreur CORS | L'API autorise toutes les origines (`cors()`), donc ce n'est pas la cause d'un échec de connexion. Vérifier plutôt que l'API tourne sur l'URL de `environment.ts` | lecture de `app.js` ; en-tête `Access-Control-Allow-Origin: *` observé au prompt 026 |
| Le frontend ne joint pas l'API | L'URL (`http://localhost:5000`) est fixée à la compilation dans `frontend/src/environments/environment.ts` ; la modifier puis recompiler. L'application affiche « Impossible de joindre le serveur » | lecture du code |
| « Votre session a expiré » | Le jeton dure 8 h ; se reconnecter | lecture de `routes/auth.js` et de l'interceptor |
| Repartir d'une base vide | `docker compose down -v` supprime le volume `db_data` | lecture de `docker-compose.yml` ; non exécuté |
| Comptes de démo « réinitialisés » | Le seed remet mot de passe et rôle à chaque démarrage ; mettre `SEED_DEMO=false` pour l'éviter | lecture de `seed.js` et `server.js` |

## 4.7 Commandes exécutées et résultats

Environnement : clone neuf de la branche `feature/rapport`, Node.js 22.23.5, PostgreSQL 16 jetable (port 55432, supprimé ensuite), Chromium pour les captures.

| Commande | Résultat |
|---|---|
| `cp .env.example .env` puis `docker compose config -q` | valide (code 0) |
| `docker compose up --build` | **non exécuté** : registre Docker Hub inaccessible |
| `npm ci` (backend) | réussi |
| `npm test` (backend) | 43 tests, 43 réussis, 0 échec |
| `npm start` (backend, variables du `.env`) | migrations, seed, écoute sur :5000 |
| `curl /health` | `{"status":"ok"}` |
| `curl /api-docs/` | HTTP 200 |
| `curl /ksour` | liste des ksour (5) |
| `POST /auth/login` (voyageur de démonstration) | jeton reçu |
| `npm run seed` | « Seed terminé » |
| `npm run create-admin` | « Admin prêt : admin@ksour.tn » |
| `npm ci` (frontend) | réussi |
| `npx ng test --watch=false` | 4 fichiers, 23 tests réussis |
| `npx ng build` | réussi |
| `npx ng serve` | page d'accueil servie, HTTP 200 |
| démarrage de l'API sans base | « Échec du démarrage », code de sortie 1 |

# 5. Réalisation Angular, principe par principe

Le frontend utilise Angular 22 avec des composants *standalone* (sans NgModule), `@angular/forms` pour les formulaires réactifs et Vitest pour les tests.

| Principe | Comment il est réalisé | Fichier concerné |
|---|---|---|
| **Composants, `@Input` et `@Output`** | `CircuitCard` reçoit un circuit par `@Input({ required: true })` et prévient le parent par `@Output() choisi`. `ReservationCard` émet `demanderAnnulation` et `confirmerAnnulation`. `PlacesSelector` utilise la version à base de Signals (`input()`) | `frontend/src/app/circuits/circuit-card/circuit-card.ts`, `reservations/reservation-card/reservation-card.ts`, `departs/places-selector/places-selector.ts` |
| **Directives** | Le projet utilise les directives et blocs intégrés : `@if`, `@else`, `@for … track`, `routerLink`, `routerLinkActive`, `formControlName`. Il n'y a **pas de directive personnalisée** (voir les limites) | `pages/reservation-form/reservation-form.html`, `layout/nav-bar/nav-bar.html`, `pages/guide-espace/guide-espace.html` |
| **Pipes personnalisés** | `duree` (150 → « 2h30 ») et `prixTND` (12,5 → « 12,50 TND »), purs ; le pipe `date` intégré est configuré en français (`LOCALE_ID` `fr-FR`) | `shared/pipes/duree.pipe.ts`, `shared/pipes/prix-tnd.pipe.ts`, `app.config.ts` |
| **Services et injection de dépendances** | Un service par ressource (`KsarService`, `CircuitService`, `DepartService`, `ReservationService`, `GuideService`), plus `AuthService` et `MessageService` ; tous `providedIn: 'root'`, injectés avec `inject()` | `circuits/circuit.service.ts`, `auth/auth.service.ts`, `shared/messages/message.service.ts` |
| **Routage** | Routes avec paramètre (`ksour/:id`, `departs/:id/reserver`), chargement paresseux (`loadComponent`), titre par page, redirection (`guide` → `guide/departs`), routes enfants (`admin`), route `**` | `app.routes.ts`, `app.config.ts` |
| **Formulaires réactifs** | `FormBuilder` et `formGroup` dans l'inscription, la connexion, la réservation, le départ, le circuit, le ksar, le guide ; messages d'erreur par champ avec `role="alert"` | `pages/inscription/inscription.ts`, `pages/reservation-form/reservation-form.ts`, `departs/depart-form/depart-form.ts`, `circuits/circuit-form/circuit-form.ts` |
| **Validateurs personnalisés** | `capaciteMax` (places restantes), `dateFuture`, `pasDeChevauchement` (groupe, avec la fonction pure `trouverChevauchement`), `etapesValides` (au moins 2 ksour, sans doublon), `motsDePasseIdentiques` (groupe) | `shared/validators/*.ts` |
| **HttpClient** | `HttpClient` injecté dans les services ; `HttpParams` pour les filtres ; `provideHttpClient(withInterceptors([...]))` | `circuits/circuit.service.ts`, `app.config.ts` |
| **Signals** | `signal`, `computed` et `asReadonly` dans la session (`estConnecte`, `role`), le constructeur (`distance`, `duree`, `prix`, `valide`) et les messages ; `toSignal` pour lire `valueChanges` dans le formulaire de réservation. Le projet n'utilise pas `effect()` | `auth/auth.service.ts`, `circuits/circuit-builder.store.ts`, `shared/messages/message.service.ts`, `pages/reservation-form/reservation-form.ts` |
| **Bonus : guards** | `authGuard` (renvoie vers `/connexion?retour=…`) et `roleGuard(...roles)` (fabrique de guard fonctionnel), appliqués sur les routes protégées | `auth/guards.ts`, `app.routes.ts` |
| **Bonus : interceptor** | `authInterceptor` ajoute le jeton, déconnecte et redirige sur 401, affiche un message sur 403, 5xx et réseau | `auth/auth.interceptor.ts` |
| **Tests** | 23 tests Vitest (voir chapitre 6) | fichiers `*.spec.ts` |

# 6. Tests et qualité

## 6.1 Backend

43 tests `node:test` (commande `npm test`), sans base de données : ils portent sur les fonctions pures et le middleware.

| Fichier | Tests | Contenu |
|---|---|---|
| `backend/test/rules/reservations.test.js` | 13 | capacité (dernière place réservable), annulation à exactement 24 h, à 24 h moins une seconde, départ passé, statut du départ |
| `backend/test/rules/departs.test.js` | 13 | chevauchement (dont départs bout à bout), date passée, avertissement de chaleur, places restantes |
| `backend/test/rules/circuits.test.js` | 6 | au moins 2 ksour, doublons, entrées invalides |
| `backend/test/middleware/auth.test.js` | 11 | jeton absent, invalide ou valide ; rôle autorisé ou refusé (le secret de test est défini dans le test) |

## 6.2 Frontend

23 tests Vitest (commande `npx ng test --watch=false`).

| Fichier | Tests | Contenu |
|---|---|---|
| `circuits/circuit.service.spec.ts` | 7 | service avec `HttpTestingController` : liste, filtres, détail, création, suppression, erreur 409 transmise |
| `circuits/circuit-card/circuit-card.spec.ts` | 6 | composant : titre, durée « 2h30 », prix, nombre de ksour, description, émission de `choisi` |
| `shared/pipes/duree.pipe.spec.ts` | 6 | pipe `duree` |
| `shared/validators/etapes-valides.spec.ts` | 4 | validateur : moins de 2 ksour, doublons, liste valide |

## 6.3 Limites des tests

- Les routes HTTP de l'API (SQL, codes de réponse) ne sont pas couvertes par des tests automatiques : elles ont été vérifiées à la main avec `curl` lors des prompts 005 à 011 (voir `docs/prompts/`).
- Les composants, hors `circuit-card`, et les autres services Angular n'ont pas de test.
- Il n'y a pas de test de bout en bout automatisé ; les captures ont été prises avec un script Playwright jetable, non versionné.

# 7. Gestion de projet

## 7.1 Kanban, Issues et branches

Le suivi se fait avec le tableau GitHub Projects « Suivi du projet - Ksour Trails » (colonnes Backlog, À faire, En cours, En revue, Terminé), alimenté par les Issues et les Pull Requests.

- Chaque prompt du plan a une Issue « Prompt NNN — Titre » (Issues #6 à #36 pour les prompts 001 à 031 ; l'Issue du présent prompt est la **#33**). Des Issues réservées à l'étudiant existent : #37 (maquettes) et #38 (compléter le journal).
- Une branche par fonctionnalité (`feature/...`, `fix/...`), une Pull Request par prompt vers `main`, avec `Closes #N`. Issues et Pull Requests partagent la numérotation (#1 à #59 ; la PR #59, README, est ouverte à la date de rédaction) ; Mohamed les relit et les fusionne, les agents ne fusionnent jamais.
- Messages de commit au format `type(scope): résumé (prompt NNN)`, par petits commits.

## 7.2 Journal des prompts

`docs/prompts/` contient un fichier par prompt (`001-init-repo.md` à `026-verification-clone-propre.md`, puis `028-rapport.md` pour ce travail), plus `PLAN.md` (le plan complet) et `BLOCAGES.md` (les arrêts). Chaque fichier donne : l'agent, les skills, la branche, l'Issue, le texte exact du prompt, le résultat avec les vérifications réellement faites, les difficultés, et une section « Ce que j'ai compris / modifié » rédigée par l'étudiant. Le journal du prompt 027 (README) est sur la branche `feature/readme` (Pull Request #59, ouverte à la date de rédaction).

## 7.3 Agents et skills

Le travail est délégué à six agents (`backend`, `frontend`, `docker`, `tests`, `docs`, `reviewer`, dans `.claude/agents/`) qui appliquent des skills (`.claude/skills/`) : par exemple `api-crud-resource`, `swagger-openapi-docs`, `business-rules` pour l'API, `angular-feature`, `angular-reactive-forms`, `angular-signals-store`, `angular-guards-interceptors` pour le frontend, `docker-compose-deploy`, `readme-report`, `rapport-guide-projet`. L'attribution de chaque prompt à un agent et à ses skills est dans [`docs/agents-et-skills.md`](../docs/agents-et-skills.md).

Garde-fous : un agent n'écrit « testé » que si la commande a été exécutée ; en cas de blocage, il écrit dans `BLOCAGES.md` et s'arrête ; aucun agent ne fusionne une Pull Request ; l'agent `reviewer` relit en lecture seule. Le blocage du registre Docker (prompts 026 et 027) en est un exemple réel : il est consigné, non contourné.

# 8. Difficultés rencontrées

- **Docker Hub inaccessible** dans l'environnement de rédaction : la vérification de bout en bout par Docker est restée impossible ; elle a été remplacée par une vérification sans Docker (Node et PostgreSQL locaux).
- **Seed et comptes de démonstration** : le seed remet mot de passe et rôle des trois comptes à chaque démarrage ; c'est voulu pour une démonstration reproductible, mais à désactiver en dehors (`SEED_DEMO=false`).
- **Validateurs dépendant de données asynchrones** (places restantes, départs du guide) : ils reçoivent une fonction (getter) plutôt qu'une valeur.
- **Serveur statique pour les captures** : un serveur de fichiers simple ne gère pas le repli `index.html` des routes Angular ; un petit serveur Node hors dépôt l'a remplacé pour la prise de captures.

# 9. Limites et évolutions

## 9.1 Limites connues

- **Docker non vérifié ici** : à confirmer par Mohamed (commande du 4.2). Les captures ne viennent pas de Nginx.
- **Pas de directive personnalisée** : seules les directives et blocs intégrés sont utilisés.
- **Estimations du constructeur** : durée, distance et prix sont calculés à vol d'oiseau avec des constantes simples ; un ksar sans coordonnées ajoute 0 km. Ce n'est pas un calcul d'itinéraire.
- **Constructeur non relié à la réservation** : un circuit composé n'est pas enregistré ; seuls les circuits créés par l'admin ont des départs.
- **Jeton dans `localStorage`** : simple, mais lisible par un script injecté ; une évolution serait un cookie `HttpOnly`.
- **Pas de rafraîchissement de jeton** : au bout de 8 h, l'utilisateur doit se reconnecter.
- **Pas de limitation de débit** sur la connexion.
- **URL de l'API fixée à la compilation** (`environment.ts`).
- **Tests** : voir 6.3.
- **Photos** : l'application n'affiche aucune photo de ksar (la colonne `photo_url` existe mais n'est pas exploitée dans les écrans).
- **Compatibilité** : l'application a été vue seulement dans Chromium, à 1280 px de large ; l'adaptation aux petits écrans n'a pas été vérifiée.

## 9.2 Évolutions

Passeport des ksour (tampons après une visite), avis des voyageurs, carte interactive (Leaflet), proxy Nginx pour l'API (une seule origine, plus de CORS ouvert), tests de routes avec une base de test, cookie `HttpOnly` pour le jeton, directive personnalisée (par exemple un indicateur de places restantes).

# 10. Sources externes

Bibliothèques et documentations utilisées (versions dans les `package.json`) :

- Angular 22 : https://angular.dev ; RxJS : https://rxjs.dev ; Vitest : https://vitest.dev
- Node.js 22 : https://nodejs.org ; Express 5 : https://expressjs.com
- node-postgres (`pg`) : https://node-postgres.com ; PostgreSQL : https://www.postgresql.org/docs/
- bcryptjs : https://github.com/dcodeIO/bcrypt.js ; jsonwebtoken : https://github.com/auth0/node-jsonwebtoken
- cors : https://github.com/expressjs/cors ; dotenv : https://github.com/motdotla/dotenv
- swagger-jsdoc : https://github.com/Surnet/swagger-jsdoc ; swagger-ui-express : https://github.com/scottie1984/swagger-ui-express ; spécification OpenAPI 3.0 : https://spec.openapis.org/oas/v3.0.3
- Docker et Docker Compose : https://docs.docker.com ; Nginx : https://nginx.org/en/docs/
- Playwright (captures d'écran) : https://playwright.dev ; Mermaid (schémas) : https://mermaid.js.org ; Pandoc (génération du PDF) : https://pandoc.org

Images : l'application n'embarque aucune photo ni illustration externe. Les captures de `docs/captures/` et `docs/swagger.png` sont des copies d'écran de l'application elle-même ; les schémas de `docs/schemas/` sont produits à partir des fichiers Mermaid (`.mmd`) du dépôt.
