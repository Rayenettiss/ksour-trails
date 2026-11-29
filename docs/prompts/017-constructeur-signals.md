# Prompt 017 — Constructeur de circuit : store Signals et StepsPicker

**Agent** : frontend — skills : angular-feature, angular-signals-store, git-pr-workflow, prompt-journal, kanban-issues (angular-reactive-forms et angular-guards-interceptors : non utilisés ici)
**Branche** : feature/front-constructeur (créée à partir de feature/front-circuits)
**Issue** : #22
**Date** : 2026-11-29

## Prompt

`CircuitBuilderStore` (service avec Signals) : liste de ksour choisis, `computed()` pour durée, distance et prix, ordre modifiable. Page `/constructeur` avec `StepsPicker`. Terminé quand : cocher un ksar met à jour les totaux en direct.

Contrainte ajoutée : un circuit a au moins 2 ksour sans doublon, à signaler à l'écran. Vérifier dans backend/src ce que l'API fournit pour durée/distance/prix ; sinon estimation simple et documentée, sans modifier le backend.

## Résultat

- Constat backend : `GET /ksour` ne renvoie ni durée, ni distance, ni prix (seulement latitude et longitude, éventuellement null). Ces champs n'existent que sur le circuit (`duree_minutes`, `distance_km`, `prix_par_personne`), saisis à la création. Le constructeur calcule donc une estimation côté frontend.
- `circuits/circuit-estimation.ts` : fonctions pures + constantes : distance = somme des haversine entre ksour consécutifs x 1,3 ; durée = distance / 40 km/h + 45 min par ksar ; prix = 0,50 TND/km + 10 TND par ksar. Un ksar sans coordonnées ajoute 0 km.
- `circuits/circuit-builder.store.ts` : `CircuitBuilderStore` (`providedIn: 'root'`), signal privé `_ksour`, lecture seule `ksour`, `computed` : `nombre`, `ids`, `distance`, `duree`, `prix`, `valide` (>= 2). Méthodes `ajouter` (ignore un doublon), `retirer`, `basculer`, `deplacer(id, -1|1)`, `vider`, toujours avec une nouvelle liste.
- `circuits/steps-picker/` : `StepsPicker` (présentation) : `input` ksour et selectionnes, `output` basculer ; cases à cocher dans un `fieldset` / `legend`.
- `pages/circuit-builder/` : page `/constructeur` : charge les ksour via `KsarService` (états chargement / erreur avec « Réessayer » / vide), parcours en `<ol>` avec boutons Monter / Descendre / Retirer (désactivés aux extrémités, `aria-label` par ksar), totaux avec pipes `duree`, `prixTND` et `number`, message d'erreur « au moins 2 ksour » (`role="alert"`) et rappel « une seule fois ».
- Vérifications réelles : `ng build` sans erreur ni avertissement. Playwright (Chromium, vrais clics) sur `/constructeur` avec l'API réelle (5 ksour) :
  - 0 ksour : 0 min / 0 km / 0 TND, message « il en manque 2 » ; 1 coché (Chenini) : 45 min, 10 TND, message « il en manque 1 » ; 2 cochés (+ Douiret) : 1h38, 5,2 km, 22,60 TND, message disparu ; 3 cochés (+ Ghomrassen) : 2h33, 11,8 km, 35,90 TND.
  - Monter Ghomrassen : ordre Chenini > Ghomrassen > Douiret, totaux 2h38, 15 km, 37,50 TND (l'ordre change la distance) ; Descendre : retour à 2h33 / 11,8 km ; « Monter » du premier désactivé.
  - Décocher Douiret : 2 ksour, 8,4 km, 24,20 TND ; Retirer Ghomrassen depuis le parcours : la case se décoche, message < 2 ksour revient ; cocher / décocher / recocher Chenini plusieurs fois : une seule entrée ; « Tout effacer » : retour à zéro.
- Non fait / limites : pas de test unitaire du store (prompt de tests frontend) ; l'état « Chargement » et les états erreur / vide de la page n'ont pas été simulés ; pas de bouton « Enregistrer le circuit » (le `CircuitService.creer` existe, mais cet enregistrement n'est pas dans ce prompt) ; ordre modifiable par boutons, pas par glisser-déposer ; l'estimation n'est pas celle de l'API (les circuits du catalogue ont leurs propres valeurs).

## Difficultés et décisions

- **Pas de doublon par construction** : le choix se fait par cases à cocher et `ajouter` ignore un ksar déjà présent ; le doublon est donc impossible, il n'y a pas de message d'erreur à afficher, seulement un rappel de la règle. L'API revalide de toute façon (400).
- **Estimation côté frontend** : durée et prix ne peuvent pas venir de l'API ; constantes en tête de `circuit-estimation.ts` pour les ajuster facilement.
- **StepsPicker sans store** : il reçoit ses données par `input()` et notifie par `output()` ; la page fait le lien avec le store. Syntaxe `input()` / `output()` (signaux) au lieu de `@Input` / `@Output` décorateurs : même principe, API récente d'Angular.
- **Test Playwright** : la première exécution lisait les totaux avant la mise à jour du DOM (décalage d'un clic) ; ajout d'une courte attente dans le script, pas un défaut de l'application.
- Séparateur décimal : `5.2 km` corrigé en `5,2 km` avec le pipe `number` (locale française déjà enregistrée au prompt 016).

- Verdict du reviewer (agent en lecture seule) : prêt à fusionner, aucun point bloquant. Remarques mineures : pas de test unitaire du store ni de `circuit-estimation.ts` (prompt 024), `input()`/`output()` utilisés à la place des décorateurs `@Input`/`@Output` (même principe), pas de bouton d'enregistrement (hors périmètre). Fusionner les PR 046, 047, 048 avant celle-ci.

## Ce que j'ai compris / modifié

