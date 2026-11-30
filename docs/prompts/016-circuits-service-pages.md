# Prompt 016 — Circuits : service, carte, pages liste et fiche

**Agent** : frontend — skills : angular-feature, git-pr-workflow, prompt-journal, kanban-issues (angular-reactive-forms : seulement des `FormControl` pour les filtres, sans validateur ; angular-signals-store et angular-guards-interceptors : non utilisés ici)
**Branche** : feature/front-circuits (créée à partir de feature/front-ksour)
**Issue** : #21
**Date** : 2026-11-29

## Prompt

`CircuitService`, `CircuitCard`, pages liste (filtre difficulté et durée) et fiche avec ses étapes et ses départs. Terminé quand : la fiche d'un circuit affiche ses ksour dans l'ordre.

## Résultat

- `src/app/circuits/circuit.model.ts` : interfaces `Circuit` (champs en snake_case, `etapes: Etape[]` = `{ ordre, ksar }`), `Etape`, `Depart` (schéma Swagger `Depart`, avec `avertissement`), `CircuitInput`, `CircuitFiltres`.
- `src/app/circuits/circuit.service.ts` : `CircuitService` (`inject(HttpClient)`) : `lister({difficulte, duree_max})`, `obtenir(id)`, `departs(id)` (`GET /circuits/:id/departs`), `creer`, `modifier`, `supprimer` (les trois derniers pas encore utilisés : admin / constructeur, prompts suivants).
- `src/app/circuits/circuit-card/` : `CircuitCard`, `@Input() circuit`, `@Output() choisi` ; affiche difficulté, durée (pipe `duree`), distance, nombre de ksour, prix (pipe `prixTND`). Aucune requête.
- `src/app/pages/circuits-list/` : filtres difficulté et durée maximale (`FormControl` + `<select>`), stockés dans l'URL (`/circuits?difficulte=...&duree_max=...`) ; `@for ... track c.id`, `@if` pour chargement / erreur / vide.
- `src/app/pages/circuit-detail/` : fiche `/circuits/:id` (`ActivatedRoute.paramMap`) : infos, étapes dans une `<ol>` triée par `ordre` avec lien vers `/ksour/:id`, départs (date, guide, places restantes, avertissement chaleur, lien « Réserver » vers `/departs/:id/reserver` seulement si le départ est ouvert avec des places). États : chargement, introuvable (404 ou id invalide), erreur ; l'erreur des départs est séparée pour ne pas cacher la fiche.
- `app.config.ts` : locale française (`registerLocaleData` + `LOCALE_ID`) pour le pipe `date`. Les pipes `duree` et `prixTND` sont maintenant utilisés (cartes et fiche).
- Vérifications réelles :
  - Base PostgreSQL 16 locale de test (port 55432, dossier `/var/tmp/pgtest`, utilisateur système `pgtest`, `trust` sur localhost, aucun secret), `node src/db/seed.js` (5 ksour), puis jeu de test en SQL hors dépôt (`/var/tmp/pgtest/jeu-test.sql`) : 1 guide, 4 circuits, 3 départs, étapes insérées dans un ordre différent des identifiants de ksour. API sur le port 5000. `curl /circuits/1` et `/circuits/1/departs` : formes JSON conformes aux interfaces.
  - `npm ci` puis `ng build` : réussi.
  - `ng serve` (port 4200) + Playwright (Chromium headless, vrais clics et sélections) : `/circuits` affiche 4 cartes avec « 4h », « 12,50 TND », « 1h30 » ; filtre difficulté « difficile » : URL `?difficulte=difficile`, 1 circuit ; durée « Jusqu'à 4h » : 3 circuits ; combinaison difficile + 4h : « Aucun circuit ne correspond à vos filtres » ; « Réinitialiser » : URL `/circuits`. Clic sur « Voir le circuit » : `/circuits/1` ; étapes affichées dans l'ordre Ksar Ouled Soltane, Chenini, Douiret (ids 3, 1, 2, donc bien l'ordre du circuit et non l'ordre des ids) ; deux départs avec places restantes ; clic sur « Réserver » : `/departs/1/reserver`. `/circuits/4` (sans départ) : « Aucun départ n'est planifié » ; `/circuits/99` et `/circuits/abc` : « Circuit introuvable ».
  - États simulés avec Playwright (interception des requêtes) : liste vide renvoyée par l'API, requêtes coupées (message d'erreur sur la liste et sur la fiche), départs en HTTP 500 (fiche affichée, message « Impossible de charger les départs »).
- Non fait / limites : l'état « Chargement » n'a pas été capturé (trop bref) ; pas de test avec un départ complet ou annulé (aucune réservation créée dans le jeu de test) ; pas de tests unitaires (prompt de tests frontend) ; la page `/departs/:id/reserver` est encore vide (prompt 018) ; heures affichées dans le fuseau du navigateur.

## Difficultés et décisions

- **PR 015 non fusionnée** : la branche part de `feature/front-ksour`, donc la PR contient aussi les commits du 015 tant qu'elle n'est pas fusionnée.
- **Étapes** : l'API renvoie déjà `etapes` triées (`ORDER BY cs.ordre`) ; la fiche trie quand même sur `ordre` car l'ordre est la règle métier de cette page.
- **Filtre durée** : l'API attend `duree_max` en minutes (`<=`) ; trois seuils fixes (2h, 4h, 8h) plutôt qu'un champ libre, libellés avec le pipe `duree`.
- **Filtres dans l'URL** : même choix qu'au prompt 015 (`queryParamMap` + `switchMap`), sans délai car ce sont des listes déroulantes.
- **Locale** : sans `registerLocaleData`, le pipe `date` affiche en anglais ; ajout minimal dans `app.config.ts`.
- **Dates** : `text-transform: capitalize` mettait des majuscules à chaque mot (« À », « Décembre ») ; remplacé par `::first-letter`.
- Écart API mineur : `etapes[].ksar.cree_le` est une chaîne au format PostgreSQL (`to_jsonb`), différent du format ISO des autres champs ; non utilisé par le frontend.

- Verdict du reviewer (agent en lecture seule) : prêt à fusionner, aucun point bloquant. Remarques mineures : `creer`/`modifier`/`supprimer` pas encore utilisés (admin, prompt 023), tests unitaires reportés au prompt 024, `subscribe` imbriqué dans `tap` de `circuit-detail.ts` moins lisible qu'un `forkJoin`, départ complet ou annulé non testé en réel. Fusionner la PR 047 (prompt 015) avant celle-ci.

## Ce que j'ai compris / modifié

À compléter par l'étudiant.
