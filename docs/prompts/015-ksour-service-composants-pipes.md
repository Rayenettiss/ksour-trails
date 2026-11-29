# Prompt 015 — Ksour : service, composants, pipes

**Agent** : frontend — skills : angular-feature, git-pr-workflow, prompt-journal, kanban-issues (angular-reactive-forms : seulement des `FormControl` pour la recherche, sans validateur ; angular-signals-store et angular-guards-interceptors : non utilisés ici)
**Branche** : feature/front-ksour (créée à partir de feature/front-base)
**Issue** : #20
**Date** : 2026-11-29

## Prompt

`Ksar` (interface), `KsarService` (HttpClient, CRUD), composants `KsarCard` (@Input/@Output), pages liste (recherche et filtre) et fiche (`/ksour/:id`, paramètre de route). Utilise `@for` et `@if`. Crée le pipe personnalisé `duree` (150 devient « 2h30 ») et le pipe `prixTND`. Terminé quand : la liste et la fiche s'affichent depuis l'API.

## Résultat

- `src/app/ksour/ksar.model.ts` : interfaces `Ksar` (champs en snake_case comme l'API, `cree_le` inclus), `KsarInput`, `KsarFiltres`.
- `src/app/ksour/ksar.service.ts` : `KsarService` (`inject(HttpClient)`, URL `environment.apiUrl + '/ksour'`) : `lister({q, periode})`, `obtenir(id)`, `creer`, `modifier`, `supprimer`. Les trois dernières ne sont pas encore utilisées par un écran (admin, prompt ultérieur).
- `src/app/ksour/ksar-card/` : `KsarCard`, `@Input() ksar`, `@Output() choisi`. Aucune requête.
- `src/app/pages/ksour-list/` : liste avec champ de recherche et filtre de période (réactifs, `FormControl`). Les filtres vivent dans l'URL (`/ksour?q=...&periode=...`) ; `@for ... track k.id` pour les cartes, `@if` pour chargement / erreur / vide. Les périodes proposées viennent de l'API (liste complète chargée une fois).
- `src/app/pages/ksar-detail/` : fiche sur `/ksour/:id` (lecture via `ActivatedRoute.paramMap`), états chargement, introuvable (404 ou id invalide), erreur.
- `src/app/shared/pipes/` : `duree` (150 -> « 2h30 », 120 -> « 2h », 45 -> « 45 min ») et `prixTND` (35 -> « 35 TND », 12.5 -> « 12,50 TND »).
- `app.config.ts` : `provideHttpClient()`.
- Vérifications réelles :
  - Base PostgreSQL 16 locale de test (port 55432, hors dépôt, `trust` sur localhost, aucun secret), `node src/db/seed.js` (migrations + 5 ksour), API lancée sur le port 5000. `curl` : `/ksour?q=dou` renvoie Douiret, `/ksour?periode=...` filtre, `/ksour/99` renvoie 404.
  - `ng build` : réussi (chunks lazy `ksour-list` et `ksar-detail`).
  - `ng serve` + Chrome headless (`--dump-dom`) : `/ksour` affiche 5 cartes (« 5 ksar trouvés ») et les options de période ; `/ksour?q=dou` affiche « 1 ksar trouvé » : Douiret ; `/ksour?periode=XVe siècle` affiche Ksar Ouled Soltane ; `/ksour?q=zzz` affiche « Aucun ksar ne correspond à votre recherche » ; `/ksour/3` affiche nom, ville, période, coordonnées et description depuis l'API ; `/ksour/99` et `/ksour/abc` affichent « Ksar introuvable ». API arrêtée : `/ksour` et `/ksour/3` affichent le message d'erreur ; l'état « Chargement » est dans le template mais n'a pas été capturé (trop bref).
  - Pipes : vérifiés par un script esbuild + node (valeurs ci-dessus, `null` donne une chaîne vide).
- Non fait / limites : pas de clic ni de saisie réels dans le navigateur (Playwright absent : la navigation par bouton « Voir la fiche » et la saisie avec délai de 300 ms ne sont pas testées en interaction) ; pas de tests unitaires (prompt de tests frontend) ; les pipes ne sont pas encore affichés dans une page car `Ksar` n'a ni durée ni prix (premier usage : circuits, prompt suivant).

## Difficultés et décisions

- **PR 014 non fusionnée** : la branche part de `feature/front-base`, donc la PR contient aussi les commits du 014 tant qu'elle n'est pas fusionnée.
- **CORS** : aucun changement nécessaire, l'API utilise `cors()` sans restriction (le frontend sur le port 4200 appelle l'API sur le port 5000).
- **Filtre de période** : l'API compare la période exactement (`periode = $2`) ; j'utilise donc un `<select>` alimenté par les périodes réelles plutôt qu'un texte libre. Manque noté : pas d'endpoint dédié aux périodes, je les déduis de la liste complète.
- **Filtres dans l'URL** : `queryParamMap` pilote la requête (`switchMap` annule la précédente) ; la saisie met à jour l'URL après 300 ms.
- `cree_le` ajouté à l'interface car l'API le renvoie (absent du schéma Swagger `Ksar`) : écart mineur à signaler au backend.
- Pour lancer PostgreSQL en root, un utilisateur système `pgtest` et un dossier `/var/tmp/pgtest` (hors dépôt) ont été utilisés.

- Verdict du reviewer (agent en lecture seule) : prêt à fusionner, aucun point bloquant. Remarques mineures : pipes `duree` et `prixTND` pas encore utilisés (prévus au prompt 016), carte ouverte par un bouton plutôt qu'un `routerLink`, liste chargée deux fois, interactions (saisie, clic) non testées en navigateur. Fusionner la PR 014 avant la 015.

## Ce que j'ai compris / modifié

À compléter par l'étudiant.
