# Plan des prompts — Ksour Trails

Échéance : samedi 5 décembre 2026. Deux exécutions planifiées par jour (15:00 et 21:00, heure de Tunis). Chaque exécution démarre sans mémoire : elle lit ce fichier, `CLAUDE.md` et `docs/cahier-des-charges.md`, trouve son étape, la réalise, puis s'arrête.

## Consigne commune (début de chaque exécution)

> Tu travailles sur Ksour Trails (repo `Rayenettiss/ksour-trails`). Lis `CLAUDE.md`, `docs/cahier-des-charges.md` et `docs/prompts/PLAN.md`. Regarde `git log` et `docs/prompts/` pour voir les prompts déjà faits. Réalise uniquement les prompts de l'étape demandée, dans l'ordre. Pour chaque prompt : crée ou reprends la branche `feature/...` indiquée, écris le code simple et lisible, lance les tests ou démarre le service pour vérifier, journalise le prompt dans `docs/prompts/NNN-sujet.md` (prompt, résultat, section « Ce que j'ai compris / modifié » laissée à compléter par l'étudiant), fais des commits petits et clairs `type(scope): résumé (prompt NNN)`, pousse la branche et ouvre une Pull Request vers `main`. Si une étape est bloquée (accès, erreur non résolue), n'improvise pas : note le blocage dans `docs/prompts/BLOCAGES.md`, committe-le et arrête-toi. Ne commence jamais l'étape suivante. N'ajoute aucun secret au dépôt.

## Calendrier (heure de Tunis)

Deux tâches planifiées récurrentes, à 15:00 et 21:00 chaque jour, avec la même consigne. Chaque exécution cherche le premier prompt de ce fichier qui n'a pas encore de journal dans `docs/prompts/` (hors 001 à 003), réalise les 2 prompts suivants de l'étape en cours, puis s'arrête. Si une exécution échoue, la suivante reprend au même endroit.

| Date | 15:00 | 21:00 |
|---|---|---|
| Ven 27 nov | E0 : 004, 005 (déjà faits à la main) puis E1 : 006, 007 | E2 : 008, 009 |
| Sam 28 | E3 : 010, 011 | E4 : 012, 013 |
| Dim 29 | E5 : 014, 015 | E6 : 016, 017 |
| Lun 30 | E7 : 018, 019 | E8 : 020, 021 |
| Mar 1 déc | E9 : 022, 023 | E10 : 024, 025 |
| Mer 2 | E11 : 026, 027 | E12 : 028 |
| Jeu 3 | E13 : 029, 030 | E14 : 031 |
| Ven 4 | Créneau de réserve : reprendre ce qui a échoué | Contrôle final puis désactiver les tâches |
| Sam 5 | Échéance : aucun nouveau développement | |

Les étapes E0 à E14 ci-dessous gardent leur numérotation d'origine ; seule leur date change. Si les journaux montrent que tout est fini, l'exécution ne fait rien.

---|---|---|
| E0 | Ven 27 nov, soir | 004, 005 |
| E1 | Sam 28, matin | 006, 007 |
| E2 | Sam 28, soir | 008, 009 |
| E3 | Dim 29, matin | 010, 011 |
| E4 | Dim 29, soir | 012, 013 |
| E5 | Lun 30, matin | 014, 015 |
| E6 | Lun 30, soir | 016, 017 |
| E7 | Mar 1 déc, matin | 018, 019 |
| E8 | Mar 1 déc, soir | 020, 021 |
| E9 | Mer 2, matin | 022, 023 |
| E10 | Mer 2, soir | 024, 025 |
| E11 | Jeu 3, matin | 026, 027 |
| E12 | Jeu 3, soir | 028 |
| E13 | Ven 4, matin | 029, 030 |
| E14 | Ven 4, soir | 031 |
| E15 | Ven 4, soir (ajout) | 032 |
| — | Sam 5 | Marge : aucun nouveau développement |

Déjà faits (E0 bis) : 001, 002 et 003, repris en détail ci-dessous.

---

## E0 bis — Vendredi midi : Fondations (terminé)

### Prompt 001 — Initialisation du dépôt (`main`) — terminé
Crée la structure du dépôt Ksour Trails selon la consigne du cours : `frontend/`, `backend/`, `docs/`, `rapport/`, `presentation/`, un `.gitignore`, un `.dockerignore`, un `.env.example` sans secret, et un README de départ (prérequis, commande de lancement, URL d'accès). Prévois un dossier `docs/prompts/` pour journaliser les prompts. Terminé quand : l'arborescence est conforme à la consigne et ne contient aucun secret.

### Prompt 002 — CLAUDE.md et agents (`feature/docs-agents`) — terminé
Écris le `CLAUDE.md` du projet (stack, règles de travail, rôles, règles métier) et un fichier par sous-agent dans `.claude/agents/` : backend, frontend, docker, tests, docs. Chaque agent a un périmètre précis et des consignes courtes. Terminé quand : les six fichiers existent et se complètent sans se contredire.

### Prompt 003 — Cahier des charges et Issues (`feature/docs-agents`) — terminé
À partir de la spécification validée (rôles, fonctionnalités, entités, règles métier, API), rédige `docs/cahier-des-charges.md` et la liste des tâches du Kanban dans `docs/issues.md`. Terminé quand : le cahier des charges couvre rôles, fonctionnalités, entités, règles et API, et la liste contient une tâche par étape du projet.

---

## E0 — Vendredi soir : API et Ksar

### Prompt 004 — API Express et Swagger (`feature/api-ksour`)
Dans `backend/`, crée une API Express 5 avec `pg`, `cors`, `dotenv`, `swagger-ui-express` et `swagger-jsdoc`. Pool PostgreSQL via `DATABASE_URL`, migrations SQL exécutées au démarrage, route `/health`, gestion centralisée des erreurs (404 et 500), Swagger UI sur `/api-docs`. Terminé quand : `npm start` démarre l'API et `/api-docs` s'affiche.

### Prompt 005 — CRUD Ksar (`feature/api-ksour`)
Crée la table `ksour` et les 5 endpoints (GET liste avec `?q=` et `?periode=`, GET par id, POST, PUT, DELETE). Validation (nom obligatoire, latitude et longitude dans les bornes), codes 200, 201, 204, 400, 404, 409 (nom unique). Chaque endpoint est documenté en JSDoc OpenAPI : description, paramètres, corps, réponses. Ajoute un script de seed avec 5 ksour réels (Chenini, Douiret, Ouled Soltane, Hadada, Ghomrassen). Terminé quand : les 5 endpoints répondent correctement sur une base de test.

## E1 — Samedi matin : Circuits

### Prompt 006 — CRUD Circuit et étapes (`feature/api-circuits`)
Tables `circuits` et `circuit_ksour` (circuit_id, ksar_id, ordre). Endpoints CRUD pour les circuits ; à la création et à la modification, le circuit reçoit une liste ordonnée d'ids de ksour. Règle : au moins 2 ksour, sans doublon (400 sinon). GET renvoie les étapes avec les infos du ksar. Terminé quand : créer un circuit avec 1 ksour ou un doublon est refusé.

### Prompt 007 — Documentation Swagger des circuits (`feature/api-circuits`)
Documente tous les endpoints des circuits (schémas `Circuit`, `CircuitInput`, étapes, codes de réponse). Ajoute le tag Circuits. Ajoute des exemples réalistes. Terminé quand : chaque endpoint de `/api-docs` a description, paramètres, corps et réponses.

## E2 — Samedi soir : Authentification et guides

### Prompt 008 — Utilisateurs et authentification JWT (`feature/api-auth`)
Table `utilisateurs` (nom, email unique, mot de passe haché avec bcrypt, rôle voyageur/guide/admin, téléphone). Endpoints `POST /auth/register` (rôle voyageur par défaut) et `POST /auth/login` (renvoie un JWT signé avec `JWT_SECRET`). Middlewares `authentifier` et `exigerRole(...roles)`. Protège les routes d'écriture des ksour et circuits (admin). Terminé quand : un POST sans token donne 401 et avec un voyageur 403.

### Prompt 009 — CRUD Guide (`feature/api-guides`)
Table `guides` (utilisateur_id, bio, langues, actif). CRUD complet ; création et modification réservées à l'admin, lecture publique des guides actifs. Documentation Swagger complète. Terminé quand : les rôles sont respectés sur chaque endpoint.

## E3 — Dimanche matin : Départs et réservations

### Prompt 010 — CRUD Départ avec chevauchement (`feature/api-departs`)
Table `departs` (circuit_id, guide_id, date_heure, places_max, statut). Règles : pas de date passée (400), un guide ne peut pas avoir deux départs qui se chevauchent, durée prise dans le circuit (409). Un guide ne gère que ses départs ; l'admin gère tout. `GET /circuits/:id/departs` liste les départs avec places restantes. Terminé quand : un chevauchement est refusé avec 409.

### Prompt 011 — CRUD Réservation avec capacité (`feature/api-reservations`)
Table `reservations` (depart_id, voyageur_id, nb_personnes, statut, remarque). Règles : pas plus que les places restantes (409), pas de date passée, annulation seulement jusqu'à 24h avant, le départ passe à « complet » quand les places sont prises et revient à « ouvert » après annulation. Un voyageur voit seulement ses réservations ; le guide voit celles de ses départs. Terminé quand : les trois règles sont vérifiées sur une base de test.

## E4 — Dimanche soir : Tests API et Docker backend

### Prompt 012 — Tests des règles métier de l'API (`feature/api-tests`)
Avec `node --test`, teste : circuit à 1 ksar refusé, chevauchement de départs, dépassement de capacité, annulation à moins de 24h, contrôle des rôles. Extrais d'abord la logique pure dans de petites fonctions testables sans base. Terminé quand : `npm test` passe.

### Prompt 013 — Dockerfile API et Compose de base (`feature/docker-api`)
`backend/Dockerfile` (Node alpine, dépendances de production seulement), `docker-compose.yml` avec `db` (postgres:16, volume, healthcheck) et `api` (dépend de la base saine), variables via `.env`. Mets à jour `.env.example`. Terminé quand : `docker compose up --build` démarre db et api et `/api-docs` répond sur http://localhost:5000.

## E5 — Lundi matin : Angular, base et ksour

### Prompt 014 — Projet Angular, routage, navigation (`feature/front-base`)
Dans `frontend/`, crée un projet Angular (standalone, routage, SCSS). Définis les routes du cahier des charges (pages vides), un composant `NavBar`, un fichier d'environnement pour l'URL de l'API. Terminé quand : `ng build` réussit et la navigation fonctionne.

### Prompt 015 — Ksour : service, composants, pipes (`feature/front-ksour`)
`Ksar` (interface), `KsarService` (HttpClient, CRUD), composants `KsarCard` (@Input/@Output), pages liste (recherche et filtre) et fiche (`/ksour/:id`, paramètre de route). Utilise `@for` et `@if`. Crée le pipe personnalisé `duree` (150 devient « 2h30 ») et le pipe `prixTND`. Terminé quand : la liste et la fiche s'affichent depuis l'API.

## E6 — Lundi soir : Circuits et constructeur

### Prompt 016 — Circuits : service et pages (`feature/front-circuits`)
`CircuitService`, `CircuitCard`, pages liste (filtre difficulté et durée) et fiche avec ses étapes et ses départs. Terminé quand : la fiche d'un circuit affiche ses ksour dans l'ordre.

### Prompt 017 — Constructeur de circuit avec Signals (`feature/front-constructeur`)
`CircuitBuilderStore` (service avec Signals) : liste de ksour choisis, `computed()` pour durée, distance et prix, ordre modifiable. Page `/constructeur` avec `StepsPicker`. Terminé quand : cocher un ksar met à jour les totaux en direct.

## E7 — Mardi matin : Auth côté Angular

### Prompt 018 — Connexion et inscription (`feature/front-auth`)
`AuthService` avec Signals (`utilisateur`, `estConnecte`, `role`), formulaires réactifs de connexion et d'inscription avec validateurs (email, mot de passe 8 caractères minimum, confirmation identique avec validateur personnalisé). Token conservé dans `localStorage`. Terminé quand : se connecter change la barre de navigation.

### Prompt 019 — Interceptor et guards (`feature/front-guards`)
Interceptor HTTP qui ajoute le token et centralise les erreurs (401 redirige vers la connexion, message d'erreur affiché). Guards `authGuard` et `roleGuard(roles)` sur les routes voyageur, guide et admin. Terminé quand : une route admin refuse un voyageur.

## E8 — Mardi soir : Réservation

### Prompt 020 — Départs et formulaire de réservation (`feature/front-reservation`)
`DepartService`, `ReservationService`, composant `PlacesSelector` (@Input/@Output), page `/departs/:id/reserver` en formulaire réactif avec validateur personnalisé de capacité (places restantes) et date non passée, avertissement chaleur (12h à 16h en juin, juillet, août). Terminé quand : dépasser la capacité bloque l'envoi.

### Prompt 021 — Mes réservations (`feature/front-mes-reservations`)
Page `/mes-reservations` : liste, annulation avec confirmation, bouton désactivé à moins de 24h. Terminé quand : l'annulation met à jour la liste et les places.

## E9 — Mercredi matin : Espaces guide et admin

### Prompt 022 — Espace guide (`feature/front-guide`)
Page `/guide/departs` : planning, création et modification d'un départ avec un validateur personnalisé de chevauchement (comparaison avec ses départs existants), liste des voyageurs, confirmation ou refus. Terminé quand : un chevauchement est signalé avant l'envoi.

### Prompt 023 — Espace admin (`feature/front-admin`)
Pages d'administration pour ksour, circuits (avec choix des étapes) et guides : tableau, création, modification, suppression avec confirmation. Réutilise les composants existants. Terminé quand : un CRUD complet fonctionne depuis l'interface.

## E10 — Mercredi soir : Tests Angular et Docker frontend

### Prompt 024 — Tests unitaires Angular (`feature/front-tests`)
Un test de service (`CircuitService` avec `HttpTestingController`) et un test de composant (`CircuitCard`), plus un test du pipe `duree`. Terminé quand : `ng test --watch=false` passe.

### Prompt 025 — Dockerfile frontend et Compose complet (`feature/docker-front`)
Dockerfile multi-étapes (Node pour le build, Nginx pour servir, configuration de repli vers `index.html`), service `frontend` dans `docker-compose.yml`, `.dockerignore` du frontend. Terminé quand : `docker compose up --build` expose l'application sur http://localhost:4200 et l'API sur http://localhost:5000.

## E11 — Jeudi matin : Vérification et README

### Prompt 026 — Vérification depuis un clone propre (`fix/docker-clean-clone`)
Clone le dépôt dans un dossier neuf, copie `.env.example` vers `.env`, lance `docker compose up --build`, corrige tout ce qui échoue (ordre de démarrage, migrations, seed, CORS, URL de l'API). Ajoute des données de démonstration (ksour, circuits, un guide, un admin). Terminé quand : l'application fonctionne de bout en bout sans manipulation manuelle.

### Prompt 027 — README complet (`feature/readme`)
README : présentation, fonctionnalités par rôle, stack, prérequis, commande de lancement, URL d'accès, comptes de démonstration, capture de Swagger UI (`docs/swagger.png`), structure du dépôt, lien vers les prompts, sources externes. Terminé quand : un lecteur peut lancer le projet seul.

## E12 — Jeudi soir : Rapport

### Prompt 028 — Rapport : guide du projet (`feature/rapport`)
Applique le skill `rapport-guide-projet`. Rédige `rapport/rapport.md` puis exporte `rapport/rapport.pdf` comme un guide du projet en trois parties : (1) guide d'utilisation par rôle avec captures et comptes de démonstration, (2) architecture (schéma des 3 conteneurs, flux d'une requête, modèle de données, API, structure Angular, sécurité, Docker, choix techniques justifiés), (3) guide d'installation vérifié depuis un clone propre (prérequis, `docker compose up --build`, URLs, lancement sans Docker, tests, dépannage). Ajoute la réalisation Angular principe par principe, les tests, la gestion de projet (Kanban, PR, journal, agents et skills) et les limites. Terminé quand : le PDF est généré et relu, et chaque commande du guide d'installation a été exécutée.

## E13 — Vendredi matin : Présentation et dernière vérification

### Prompt 029 — Présentation du site (`feature/presentation`)
Applique le skill `presentation-site`. Crée la présentation de soutenance qui présente le site : 12 diapositives maximum (problème, solution, utilisateurs, aperçu avec captures réelles, démonstration, architecture simple, principes Angular, API et Swagger, Docker, gestion de projet et agents, limites) avec notes d'orateur, dans `presentation/ksour-trails.pptx` et un PDF de secours. Ajoute `presentation/demo.md` : scénario de démonstration minuté (visiteur, constructeur, réservation, annulation, guide, admin) et plan B. Terminé quand : le fichier s'ouvre, les captures viennent de l'application lancée avec Docker et le scénario a été rejoué une fois.

### Prompt 030 — Contrôle final (`fix/final-check`)
Reprends le prompt 026 : clone propre, `docker compose up --build`, parcours complet de la démonstration, corrige les défauts bloquants. Vérifie qu'aucun secret n'est dans le dépôt. Terminé quand : le scénario de démonstration passe.

## E14 — Vendredi soir : Finitions

### Prompt 031 — Finitions (`fix/polish`)
Vérifie les messages d'erreur, les états vides et le responsive de base ; relis le README et le journal des prompts ; liste les Pull Requests restantes à fusionner dans le README ou `docs/`. Aucune nouvelle fonctionnalité. Terminé quand : `main` contient tout et démarre avec Docker.

## E15 — Refonte du design

### Prompt 032 — Refonte du design d'après les maquettes (`feature/refonte-design`)
Refonte visuelle complète du frontend Angular d'après les maquettes validées (palette sable, vert palmier et ocre ; polices Space Grotesk et Inter ; hero avec illustration SVG de ksar ; boutons arrondis ; plan schématique des ksour ; responsive à 360 px). Aucune logique métier, aucun service, aucune route modifiés ; messages d'erreur identiques. Terminé quand : 23 tests réussis, `ng build` sans erreur, scénario de `docs/TESTS-VENDREDI.md` rejoué avec Chromium, captures de `docs/captures` régénérées. Texte exact : `docs/prompts/032-refonte-design.md`.

## E16 — Mise à jour des documents après la refonte

### Prompt 033 — Rapport, présentation et images à jour avec le nouveau design (`docs/regeneration-rapport-presentation`)
Mise à jour de `rapport/rapport.md` et du PDF (guide d'utilisation avec les nouvelles captures, composants d'affichage, charte graphique), de `presentation/ksour-trails.pptx` et du PDF (12 diapositives dont une sur le processus de design), de `presentation/demo.md`, du README, de `docs/TESTS-VENDREDI.md`, des captures (dont une capture mobile à 360 px) et des schémas. Aucun code frontend ni backend modifié ; Docker non vérifié. Dépend de la PR #65 (prompt 032). Texte exact : `docs/prompts/033-mise-a-jour-docs.md`.
