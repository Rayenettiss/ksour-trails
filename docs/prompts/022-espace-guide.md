# Prompt 022 — Espace guide

**Agent** : frontend — skills : angular-feature, angular-reactive-forms, angular-signals-store, angular-guards-interceptors, git-pr-workflow, prompt-journal, kanban-issues
**Branche** : feature/front-guide (créée depuis feature/front-mes-reservations : les PR #50 à #53 ne sont pas fusionnées, cette branche en dépend)
**Issue** : #27
**Date** : 2026-12-01

## Prompt
Espace guide (`feature/front-guide`) — Page `/guide/departs` : planning, création et modification d'un départ avec un validateur personnalisé de chevauchement (comparaison avec ses départs existants), liste des voyageurs, confirmation ou refus. Terminé quand : un chevauchement est signalé avant l'envoi.

## Résultat
Fichiers (dans `frontend/src/app/`) :
- `shared/validators/pas-de-chevauchement.ts` : fonction pure `trouverChevauchement` (même règle que `backend/src/rules/departs.js` : début < fin de l'autre et inverse, départs annulés ignorés, départ qui commence pile à la fin d'un autre accepté, départ en cours de modification ignoré) et fabrique `pasDeChevauchement({ departsDuGuide, dureeCircuit, departModifie })`, validateur de groupe sur `circuit_id` et `date_heure` qui renvoie `{ chevauchement: { avec } }`. Les getters évitent de figer des données qui arrivent après le chargement.
- `guides/guide.model.ts`, `guides/guide.service.ts` : `lister()` minimal (le prompt 023 l'étendra).
- `departs/depart-form/` : formulaire réactif (FormBuilder nonNullable) circuit, date et heure (`datetime-local` converti en ISO), places max (min 1, entier), avec `dateFuture` et `pasDeChevauchement`. @Input : circuits, départs du guide, départ à modifier, envoi, erreur serveur, compteur de remise à zéro ; @Output : `enregistrer`, `annuler`. Messages en français affichés avant l'envoi, bouton désactivé si invalide, erreur serveur (400, 409, 403) affichée sous le formulaire.
- `reservations/reservations-depart/` : liste des voyageurs d'un départ (nom, personnes, remarque, statut), boutons Confirmer (en attente) et Refuser (en attente ou confirmée), @Output `changer`.
- `pages/guide-espace/` : page qui orchestre. Retrouve le profil guide par `utilisateur_id` dans `GET /guides`, charge départs (filtre `guide_id`), réservations et circuits, planning trié (à venir d'abord, puis passés), places restantes, statut, avertissement chaleur, Modifier (désactivé pour un départ passé), Supprimer avec confirmation dans l'interface. États chargement, vide, erreur (Réessayer), guide sans profil.
- `app.routes.ts` : route `guide/departs` (authGuard + roleGuard guide/admin), `/guide` redirige vers `guide/departs`. `nav-bar.ts` : lien « Espace guide » pour guide et admin.
- Un admin voit les départs de tous les guides et peut confirmer ou refuser, mais ne crée ni ne modifie (décision de simplicité : l'API exige un `guide_id` pour lui).

Vérifications réelles : base PostgreSQL 16 jetable (port 55434, auth trust, dans /tmp, supprimée à la fin), API lancée avec `node src/server.js` (variables d'environnement), admin créé avec `create-admin`, comptes guide, voyageurs et profils créés par l'API, deux circuits (120 et 300 min), `ng build` sans erreur, puis script Playwright (Chromium, fuseau Africa/Tunis) contre l'API réelle : 51 contrôles réussis, dont :
- visiteur redirigé vers `/connexion`, voyageur redirigé vers l'accueil sans lien « Espace guide » ; guide sans profil : message clair, pas de formulaire ;
- guide : lien dans la barre, `/guide` redirige vers `/guide/departs`, planning de 5 départs (pas celui d'un autre guide), départ passé en dernier avec « Passé » et Modifier désactivé, avertissement chaleur, voyageurs listés ;
- chevauchement signalé avant l'envoi (message « Chevauche le départ du 10 janvier 2027 à 09h00 », bouton désactivé, aucune requête POST), durée du circuit choisi prise en compte (circuit de 300 min en conflit alors que celui de 120 min ne l'est pas), début pile à la fin d'un autre accepté, date passée signalée, places à 0 refusées ;
- création : POST 201, planning mis à jour, formulaire vidé, horaire en base vérifié ; ce nouveau départ est ensuite signalé comme conflit ;
- modification : formulaire prérempli, pas de faux conflit avec soi-même, PUT 200 (places en base à 7), déplacement vers un horaire en conflit signalé sans requête ;
- erreur serveur : conflit inséré en base après le chargement de la page, POST 409, message du serveur affiché dans le formulaire, saisie conservée ;
- suppression : confirmation affichée, « Non » sans requête DELETE, « Oui » DELETE 204, ligne supprimée en base ;
- confirmation d'une réservation (base : `confirmee`), refus d'une autre (base : `refusee`), places de « 0 sur 4 » à « 2 sur 4 », départ repassé de `complet` à `ouvert` en base ;
- admin : voit les 6 départs de tous les guides, aucun formulaire ni Modifier/Supprimer, confirme une réservation (base) ; API simulée en panne : état erreur avec « Réessayer ».

Non vérifié : refus d'une réservation déjà confirmée par l'interface (bouton présent, non cliqué), 403 d'un guide sur le départ d'un autre (impossible depuis l'interface), double clic réel (protégé par un signal), tests unitaires du validateur (prompt de tests dédié), téléphone, Docker/Nginx.

## Difficultés et décisions
- Les PR #50 à #53 ne sont pas fusionnées : la branche part de `feature/front-mes-reservations`.
- Le formulaire ne se remet à zéro que si le départ édité ou le compteur `reinit` change (via `ngOnChanges`) : sinon un changement d'état d'envoi effaçait la saisie.
- Le validateur est un validateur de groupe car il dépend de deux champs (circuit et date) ; la durée vient du circuit choisi, d'où les getters.
- L'heure `datetime-local` est locale ; `new Date(...).toISOString()` envoie l'instant exact à l'API.
- Pas de `window.confirm` : confirmation de suppression dans la carte.
- Pas de modification du backend.

- Verdict du reviewer (agent en lecture seule) : prêt à fusionner, aucun bloquant. `ng build` relancé par lui, Playwright non relancé. Remarques : un admin ayant aussi un profil guide ne voit que ses départs ; un guide désactivé voit « sans profil » (GET /guides ne liste que les actifs) ; pas de tests unitaires du validateur (prompt 024). Dépend des PR #50 à #53, à fusionner d'abord.

## Ce que j'ai compris / modifié
À compléter par l'étudiant.
