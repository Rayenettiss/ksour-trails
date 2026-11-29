# Prompt 014 — Projet Angular, routage, navigation

**Agent** : frontend — skills : angular-feature, angular-reactive-forms, angular-signals-store, angular-guards-interceptors (non utilisés ici : pas encore de formulaire, d'état ni de guard), git-pr-workflow, prompt-journal, kanban-issues
**Branche** : feature/front-base
**Issue** : #19
**Date** : 2026-11-29

## Prompt

Dans `frontend/`, crée un projet Angular (standalone, routage, SCSS). Définis les routes du cahier des charges (pages vides), un composant `NavBar`, un fichier d'environnement pour l'URL de l'API. Terminé quand : `ng build` réussit et la navigation fonctionne.

## Résultat

- Projet créé avec Angular CLI 22.3 (`ng new`, SCSS, routage, sans SSR, composants standalone, `lang="fr"`).
- `src/environments/environment.ts` (production) et `environment.development.ts` (remplacé via `fileReplacements` dans `angular.json` pendant `ng serve`) : `apiUrl: 'http://localhost:5000'` (l'API n'a pas de préfixe, routes `/ksour`, `/circuits`...). Aucun secret.
- `src/app/layout/nav-bar/` : `NavBar` (liens générés avec `@for`, `routerLinkActive`, focus visible). Intégré dans `app.html` avec `<router-outlet />`.
- `src/app/app.routes.ts` : 14 routes en `loadComponent` (chargement à la demande) : `/`, `/ksour`, `/ksour/:id`, `/circuits`, `/circuits/:id`, `/constructeur`, `/guides`, `/connexion`, `/inscription`, `/departs/:id/reserver`, `/mes-reservations`, `/guide`, `/admin`, `**` (page introuvable). Chaque page est un composant vide dans `src/app/pages/<nom>/` avec un titre d'onglet.
- Vérifications réelles :
  - `ng build` : réussi, 14 chunks lazy.
  - `tsc --noEmit` sur l'application et sur les deux fichiers d'environnement : sans erreur.
  - `ng serve` + `curl` : HTTP 200 sur `/`, `/ksour`, `/ksour/3`, `/circuits/2`, `/constructeur`, `/departs/4/reserver`, `/mes-reservations`, `/xyz` (200 attendu : l'application est une SPA, le curl seul ne prouve pas le routage).
  - Chrome headless (`--dump-dom`) : `/ksour/3`, `/departs/4/reserver` et `/xyz` affichent bien la barre de navigation et respectivement « Fiche d'un ksar », « Réserver un départ », « Page introuvable » avec le bon titre d'onglet.
- Non fait ici : clic réel sur les liens de la barre (pas de test interactif), `environment.apiUrl` pas encore utilisé (premier usage au prompt 015), tests unitaires (`--skip-tests`, prévus au prompt de tests frontend), guards (prompt 022).

## Difficultés et décisions

- Angular 22 génère des fichiers sans suffixe (`app.ts`, `nav-bar.ts`) ; j'ai gardé cette convention.
- Pages créées comme composants à template inline minimal : elles seront remplacées par les vraies pages sans changer les routes.
- `/mes-reservations`, `/guide` et `/admin` ne sont pas encore protégées : le guard arrive avec la session (prompts 018 et 022). La vraie protection restera l'API (401 et 403).
- `node_modules/` et `dist/` ignorés par le `.gitignore` généré (`/node_modules`, `/dist`) ; dossier `.vscode/` généré supprimé.
- `frontend/.gitkeep` supprimé, remplacé par le projet.

- Verdict du reviewer (agent en lecture seule) : prêt à fusionner, aucun point bloquant. Remarques mineures : lien « Mes réservations » visible pour un visiteur tant que les guards n'existent pas ; `frontend/.gitkeep` à retirer.

## Ce que j'ai compris / modifié

À compléter par l'étudiant.
