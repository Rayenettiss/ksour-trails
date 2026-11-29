# Prompt 011 — CRUD Réservation avec capacité

**Agent** : Claude (agent backend)
**Skills appliqués** : api-crud-resource, business-rules, auth-roles-jwt, swagger-openapi-docs, git-pr-workflow, prompt-journal, kanban-issues
**Branche** : feature/api-reservations (créée depuis feature/api-departs, PR #42 non fusionnée : la table `departs` n'existe que là)
**Issue** : #16
**Date** : 2026-11-28

## Prompt

Table `reservations` (depart_id, voyageur_id, nb_personnes, statut, remarque). Règles : pas plus que les places restantes (409), pas de date passée, annulation seulement jusqu'à 24h avant, le départ passe à « complet » quand les places sont prises et revient à « ouvert » après annulation. Un voyageur voit seulement ses réservations ; le guide voit celles de ses départs. Terminé quand : les trois règles sont vérifiées sur une base de test.

## Résultat

- Migration `backend/src/db/migrations/006_reservations.sql` (statut en_attente, confirmee, refusee, annulee ; défaut en_attente). Rejouée deux fois sans erreur.
- Règles pures `backend/src/rules/reservations.js` (capacité, message de capacité, réservation active, annulation 24h, statut du départ) et 13 tests `node:test` dans `reservations.test.js` : capacité, dernière place, annulation exactement 24h (acceptée) et 1 seconde de moins (refusée), départ passé, départ annulé jamais modifié. `npm test` passe (22/22 avec les tests de 010).
- `routes/departs.js` : la constante provisoire `PLACES_RESERVEES = '0'` est remplacée par la vraie somme des `nb_personnes` des réservations actives (en_attente ou confirmee). `places_restantes` des départs (et de `GET /circuits/{id}/departs`) est donc exact.
- Routes `backend/src/routes/reservations.js` montées sur `/reservations` : `POST` (voyageur), `GET` (voyageur : les siennes ; guide : celles de ses départs ; admin : toutes ; filtres `depart_id`, `statut`), `GET /{id}`, `PUT /{id}`, `PATCH /{id}/annuler`. Création, modification et annulation se font dans une transaction avec `SELECT ... FOR UPDATE` sur le départ, puis le statut du départ est recalculé (complet / ouvert ; un départ annulé n'est jamais touché).
- Swagger : tag Réservations, schémas `Reservation` et `ReservationInput`, 5 opérations documentées avec tous les codes (`/api-docs` répond 200 et contient `/reservations`, `/reservations/{id}`, `/reservations/{id}/annuler`).
- Vérifié avec curl sur une base PostgreSQL 16 locale temporaire (supprimée ensuite) :
  - Sécurité : sans token 401, faux token 401, guide qui réserve 403.
  - Validation : nb_personnes 0 400, depart_id absent 400, départ inconnu 400.
  - Capacité : 3 places sur un départ de 5 puis 3 de plus 409 (« Il ne reste que 2 places »), 2 places (dernière) 201 et le départ passe à `complet` (places_restantes 0), une place de plus 409 (« Ce départ est complet »).
  - Annulation : une réservation annulée libère ses places et le départ repasse à `ouvert` (complet puis annulation puis ouvert, vérifié sur `GET /departs/1`). Annulation à moins de 24h (départ dans 10h) 409 ; l'admin peut annuler quand même ; ré-annuler 409 ; annuler celle d'un autre 403 ; id inconnu 404.
  - Date passée : réservation sur un départ passé 400 ; départ annulé 409 (le statut du départ reste `annule` après annulation d'une réservation).
  - Visibilité : voyageur A voit seulement ses réservations, B seulement les siennes, A sur la réservation de B 403 ; le guide du départ voit les réservations de ses départs, l'autre guide voit une liste vide et reçoit 403 sur le détail ; l'admin voit tout ; id inexistant ou non numérique 404.
  - Modification : voyageur qui passe de 3 à 4 personnes sans place 409, qui réduit à 2 200 et libère une place (départ de nouveau `ouvert`), qui change le statut 403 ; guide qui confirme 200, refuse 200 (places libérées), statut absent ou invalide 400, guide d'un autre départ 403 ; admin qui dépasse la capacité 409.
  - Concurrence : 10 réservations simultanées d'une place sur un départ de 3 places donnent 3 réponses 201 et 7 réponses 409.
  - `GET /circuits/1/departs` et `GET /departs/{id}` renvoient les vraies `places_restantes` et le bon statut.

## Difficultés et décisions

- La branche part de `feature/api-departs` (PR #42 non fusionnée). La PR de ce prompt dépend donc de la fusion de celle de 010.
- Seules les réservations `en_attente` et `confirmee` occupent des places ; `annulee` et `refusee` les libèrent. La même liste sert dans la requête de `routes/departs.js`, dans `routes/reservations.js` et dans `rules/reservations.js`.
- Annulation par `PATCH /reservations/{id}/annuler` (et non `DELETE`) : la réservation est conservée avec le statut `annulee`, ce qui garde l'historique. Elle renvoie 200 avec la réservation. L'admin n'est pas soumis à la règle des 24h.
- La règle des 24h utilise l'heure du serveur (`new Date()` côté Node) ; exactement 24h avant le départ l'annulation est encore acceptée.
- Droits sur `PUT` : le voyageur modifie `nb_personnes` et `remarque` (403 s'il envoie `statut`), le guide change seulement le statut en `confirmee` ou `refusee` (403 s'il envoie `nb_personnes` ou `remarque`), l'admin modifie tout. Le re-contrôle de capacité se fait quand la réservation grossit ou redevient active (par exemple un guide qui re-confirme une réservation refusée) ; le calcul exclut la réservation modifiée.
- Un voyageur et un guide ne peuvent plus modifier une réservation annulée ou refusée (409, sauf le guide sur une refusée qu'il peut re-confirmer) ni sur un départ déjà passé (400). L'admin n'a pas ces limites.
- Le cahier des charges ne dit rien sur plusieurs réservations du même voyageur sur un même départ : je les autorise, sans inventer de règle.
- Si un guide diminue `places_max` d'un départ sous le nombre de personnes déjà réservées (via `PUT /departs`), rien ne l'empêche aujourd'hui : cas non demandé par le prompt, à traiter plus tard si besoin.
- Un départ passé en `complet` à la main par le guide repasse `ouvert` à la prochaine annulation si des places restent : le statut suit les places réelles.
- Le message du `PUT` voyageur quand la capacité est dépassée a été reformulé après le test curl (« ne peut pas dépasser N personnes ») car « Il ne reste que N places » portait à confusion quand la réservation compte déjà ses propres places ; cette reformulation n'a pas été rejouée en curl (l'application a été démarrée ensuite, le fichier se charge sans erreur, `npm test` passe).
- `initdb` refuse de tourner en root : base temporaire lancée avec l'utilisateur système `postgres`, port 55433, dossier sous `/tmp`, secrets (JWT, mots de passe) générés dans les variables d'environnement du shell seulement. Base et dossier supprimés à la fin.

## Ce que j'ai compris / modifié

À compléter.

## Verdict du reviewer

Agent reviewer : **OK**, aucun problème bloquant. Remarques mineures laissées telles quelles : pas de contrôle de date passée pour l'admin au PUT, filtres GET invalides ignorés au lieu de 400, pas de tests d'intégration des routes (seules les règles pures sont testées), statuts actifs écrits en dur dans le SQL. La branche part de feature/api-departs (PR #42 à fusionner d'abord).
