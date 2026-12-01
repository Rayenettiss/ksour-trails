# Prompt 020 — Départs et formulaire de réservation

**Agent** : frontend — skills : angular-feature, angular-reactive-forms, angular-signals-store, git-pr-workflow, prompt-journal, kanban-issues
**Branche** : feature/front-reservation (créée depuis feature/front-guards : les PR #50 et #51 ne sont pas fusionnées)
**Issue** : #25
**Date** : 2026-12-01

## Prompt
`DepartService`, `ReservationService`, composant `PlacesSelector` (@Input/@Output), page `/departs/:id/reserver` en formulaire réactif avec validateur personnalisé de capacité (places restantes) et date non passée, avertissement chaleur (12h à 16h en juin, juillet, août). Terminé quand : dépasser la capacité bloque l'envoi.

## Résultat
Fichiers (dans `frontend/src/app/`) :
- `departs/depart.model.ts` (type `Depart` déplacé depuis `circuits/circuit.model.ts`, plus `DepartInput` et `DepartFiltres`) et `departs/depart.service.ts` (lister, obtenir, creer, modifier, supprimer).
- `reservations/reservation.model.ts` et `reservations/reservation.service.ts` (lister, obtenir, creer, modifier).
- `shared/validators/capacite-max.ts` : fabrique `capaciteMax(restantes: () => number)`, erreur `{ capacite: { restantes } }`.
- `shared/validators/date-future.ts` : `dateFuture`, erreur `{ datePassee: true }` (un départ qui commence maintenant est déjà passé, comme l'API).
- `departs/places-selector/` : composant de présentation, entrées `valeur`, `max`, `idChamp`, sorties `valeurChange`, `quitte`. Boutons − / + et saisie directe ; la saisie peut dépasser le maximum, c'est le validateur du formulaire qui bloque.
- `pages/reservation-form/` : page `/departs/:id/reserver` (route et guards existaient déjà). États chargement, introuvable (404), erreur, résumé du départ, avertissement chaleur (champ `avertissement` renvoyé par l'API), formulaire réactif (`dateDepart` non affiché mais validé par `dateFuture`, `nbPersonnes`, `remarque`), signal `envoi`, message d'erreur serveur (400, 409), rechargement du départ après un 409.
- Après un 201 : message d'information puis navigation vers `/mes-reservations`.

Vérifications réelles : base PostgreSQL 16 jetable (port 55432, auth trust, dans /tmp, supprimée à la fin), API lancée avec `node src/server.js` (DATABASE_URL et JWT_SECRET en variables d'environnement), `ng build` sans erreur, puis parcours Playwright (Chromium) contre l'API réelle, tous réussis :
- non connecté : redirection vers `/connexion` ;
- 5 personnes pour 4 places : message « Il ne reste que 4 places », bouton désactivé, touche Entrée sans effet, aucune requête POST envoyée ; 0 personne : bouton désactivé ;
- 2 personnes : POST /reservations renvoie 201 ; puis 2 places restantes, 3 personnes bloquées, 2 personnes acceptées (201) ; le départ s'affiche « Complet », message visible, bouton désactivé ;
- départ du 15 juillet à 14h (heure de Tunis) : avertissement chaleur affiché, bouton actif (non bloquant) ; départ de janvier : pas d'avertissement ;
- départ passé (inséré directement en base, l'API refuse d'en créer) : message « date passée », bouton désactivé ;
- départ 999 : « Départ introuvable » ;
- compte guide : message « Seul un compte voyageur peut réserver », bouton désactivé.

Non vérifié : le chemin 409 côté serveur après un conflit réel entre deux voyageurs (code écrit : message affiché puis rechargement du départ), aucun test unitaire (prompt de tests dédié), pas de test sur téléphone ni sous Docker/Nginx.

## Difficultés et décisions
- Point connu : l'API n'autorise `POST /reservations` qu'au voyageur (403 pour guide et admin) alors que la route `/departs/:id/reserver` est ouverte à tous les rôles connectés. La page lit `AuthService.role()` pour prévenir et désactiver le bouton ; la vraie protection reste l'API.
- L'avertissement chaleur vient du champ `avertissement` de l'API (fuseau Africa/Tunis) au lieu d'être recalculé dans le navigateur : une seule règle, pas de décalage de fuseau.
- `dateFuture` s'applique à un champ du formulaire (`dateDepart`) rempli après le chargement du départ : la date n'est pas saisie par l'utilisateur, mais la règle est bien contrôlée par le formulaire.
- `capaciteMax` reçoit une fonction (les places restantes arrivent après le chargement) ; après chargement ou après un 409, `updateValueAndValidity()` refait le contrôle.
- Le message « complet » s'affiche dès l'ouverture quand il reste 0 place (trouvé pendant le parcours : le bouton était désactivé sans explication).
- Le type `Depart` a changé de fichier : deux imports mis à jour (`circuit.service.ts`, `circuit-detail.ts`).
- Backend non modifié.

- Verdict du reviewer (agent en lecture seule) : prêt, aucun point bloquant. `ng build` relancé par lui ; Playwright non relancé. Remarques mineures : `soumettre()` sans `takeUntilDestroyed` (appel court), `Number('abc')` géré indirectement par les validateurs, `dateDepart` non saisi (choix assumé). Cette PR dépend des PR #50 et #51 (prompts 018 et 019), à fusionner d'abord.

## Ce que j'ai compris / modifié
À compléter par l'étudiant.
