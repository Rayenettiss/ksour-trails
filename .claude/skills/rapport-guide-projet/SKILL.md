---
name: rapport-guide-projet
description: Rédiger le rapport de Ksour Trails comme un vrai guide du projet : guide d'utilisation par rôle, architecture (schémas, base, API, frontend, sécurité, Docker) et guide d'installation vérifié. À utiliser pour le prompt 028.
---

# Rapport = guide du projet

Le rapport (`rapport/rapport.md`, puis `rapport/rapport.pdf`) sert à trois lecteurs : le professeur qui évalue, un utilisateur qui veut se servir de l'application, un développeur qui veut l'installer et la comprendre. Il contient donc trois parties principales : **utiliser**, **comprendre l'architecture**, **installer**.

## Plan
1. **Présentation** : problème, objectifs, rôles (visiteur, voyageur, guide, admin), périmètre et hors-périmètre.
2. **Guide d'utilisation** (une sous-partie par rôle)
   - Parcours pas à pas avec captures d'écran numérotées : explorer les ksour, construire un circuit, réserver un départ, annuler une réservation ; côté guide : créer un départ, voir ses voyageurs ; côté admin : gérer ksour, circuits, guides.
   - Comptes de démonstration (email, rôle ; les mots de passe de démonstration sont ceux de `.env.example` ou du seed, jamais de vrais mots de passe).
   - Règles que l'utilisateur rencontre (places limitées, annulation jusqu'à 24h avant, avertissement de chaleur) et leurs messages d'erreur.
3. **Architecture**
   - Vue d'ensemble : schéma 3 conteneurs (frontend Nginx, API Express, PostgreSQL) avec les ports.
   - Flux d'une requête (navigateur, interceptor, API, middleware auth, route, base).
   - Modèle de données : diagramme entité-relation (Utilisateur, Ksar, Circuit, CircuitKsar, Guide, Départ, Réservation) et clés étrangères.
   - API : tableau des ressources et endpoints, codes de réponse, lien vers `/api-docs`, capture de Swagger UI.
   - Frontend : arborescence `src/app/`, routes, services, composants réutilisables, store à Signals.
   - Sécurité : JWT, bcrypt, rôles, guards (confort) et API (vraie protection).
   - Déploiement : docker-compose, healthcheck, variables d'environnement.
   - **Choix techniques justifiés** : pourquoi Express, PostgreSQL, Signals, un pipe, un validateur personnalisé (à expliquer en soutenance).
4. **Guide d'installation**
   - Prérequis (Docker, Docker Compose, Git, versions testées).
   - Lancement : `git clone`, `cp .env.example .env`, `docker compose up --build`, URLs (application http://localhost:4200, Swagger http://localhost:5000/api-docs).
   - Données de démonstration (seed) et création du compte admin.
   - Lancement **sans Docker** pour développer : base PostgreSQL locale, `npm install` et `npm start` dans `backend/`, `npm install` et `ng serve` dans `frontend/`.
   - Tests : `npm test`, `ng test --watch=false`.
   - Dépannage : port occupé, base pas prête, CORS, `.env` manquant, réinitialiser avec `docker compose down -v`.
5. **Réalisation Angular, principe par principe** : composants @Input/@Output, directives et pipes, services, routage, formulaires réactifs et validateur personnalisé, HttpClient, Signals, tests, bonus guards et interceptor ; pour chacun, le fichier concerné.
6. **Tests et qualité**
7. **Gestion de projet** : Kanban, Issues, branches, PR, journal des prompts, agents et skills (renvoi à `docs/agents-et-skills.md`).
8. **Limites et évolutions** (Passeport des ksour, avis, carte).
9. **Sources externes**.

## Méthode
- Parcourir le dépôt réel avant d'écrire ; chaque nom de fichier, route et commande doit exister.
- **Tester chaque commande du guide d'installation depuis un clone propre** ; ne rien écrire qui n'a pas été exécuté.
- Schémas en Mermaid ou SVG (versionnés dans `docs/`), captures dans `docs/captures/`.
- Générer le PDF (skill `pdf`), l'ouvrir et relire : titres, schémas lisibles, aucune page vide.

## Définition de terminé
`rapport/rapport.md` et `rapport/rapport.pdf` présents, les trois guides (utilisation, architecture, installation) complets, commandes vérifiées, figures lisibles.
