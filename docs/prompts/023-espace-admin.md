# Prompt 023 — Espace admin

**Agent** : frontend — skills : angular-feature, angular-reactive-forms, angular-signals-store, angular-guards-interceptors, git-pr-workflow, prompt-journal, kanban-issues
**Branche** : feature/front-admin (créée depuis feature/front-guide : les PR #50 à #54 ne sont pas fusionnées, cette branche en dépend)
**Issue** : #28
**Date** : 2026-12-01

## Prompt
Espace admin (`feature/front-admin`) — Pages d'administration pour ksour, circuits (avec choix des étapes) et guides : tableau, création, modification, suppression avec confirmation. Réutilise les composants existants. Terminé quand : un CRUD complet fonctionne depuis l'interface.

## Résultat
Fichiers (dans `frontend/src/app/`) :
- `guides/guide.model.ts`, `guides/guide.service.ts` : ajout de `listerTous()` (GET /guides/tous, inclut les inactifs), `creer`, `modifier`, `supprimer`, et des types `GuideCreation` / `GuideModification`. Les services `KsarService` et `CircuitService` avaient déjà creer / modifier / supprimer.
- `shared/validators/etapes-valides.ts` : validateur personnalisé sur la liste ordonnée d'identifiants de ksour, erreurs `etapesMin` (au moins 2) et `etapesDoublon`, même règle que l'API.
- `shared/admin-table/` : tableau réutilisé par les trois pages (@Input colonnes, lignes, id à confirmer, erreur ; @Output modifier, demanderSuppression, confirmerSuppression, annulerSuppression). `shared/confirmation-suppression/` : confirmation « Oui / Non » dans la page, sans `window.confirm`.
- `ksour/ksar-form/`, `circuits/circuit-form/`, `guides/guide-form/` : formulaires réactifs de présentation (@Input envoi, erreur serveur, élément à modifier, compteur de remise à zéro ; @Output enregistrer / annuler). Ksar : nom obligatoire (2 caractères), latitude -90..90, longitude -180..180. Circuit : titre, difficulté, prix, durée entière, distance, étapes avec `StepsPicker` réutilisé (cases à cocher) et boutons Monter / Descendre / Retirer, validateur `etapesValides`. Guide : numéro du compte (création seulement), présentation, langues séparées par des virgules, case « actif ».
- `pages/admin-espace/` : coquille de `/admin` avec sous-navigation Ksour / Circuits / Guides et `<router-outlet>`. `pages/admin-ksour/`, `pages/admin-circuits/`, `pages/admin-guides/` : une page par ressource (signals pour la liste, l'envoi, l'erreur, la suppression ; états chargement, vide, erreur avec Réessayer ; message de l'API affiché tel quel).
- `app.routes.ts` : `/admin` avec routes enfants `ksour`, `circuits`, `guides` (`/admin` redirige vers `ksour`, guards `authGuard` + `roleGuard('admin')` sur le parent). Le lien « Administration » de la barre existait déjà (visible pour l'admin seulement).

Vérifications réelles : base PostgreSQL 16 jetable (port 55435, auth trust, dans /tmp, supprimée à la fin), API lancée avec `node src/server.js` (variables d'environnement factices), admin créé avec `create-admin`, comptes et données de départ créés par l'API, `ng build` sans erreur, build servi par un petit serveur statique, puis script Playwright (Chromium) contre l'API réelle : 82 contrôles réussis, 0 échec, dont :
- accès : visiteur redirigé vers `/connexion?retour=...`, voyageur sans lien « Administration » et redirigé vers l'accueil avec « Accès refusé », admin : lien présent, `/admin` redirige vers `/admin/ksour`, 3 onglets ;
- ksour : tableau (ville, position), nom vide signalé, latitude 95 et longitude -181 signalées avant l'envoi (bouton désactivé, aucune requête), création POST 201 (base vérifiée), nom en double POST 409 avec « Un ksar porte déjà ce nom » affiché et saisie conservée, formulaire prérempli en modification, renommage vers un nom existant PUT 409 (« Un autre ksar porte déjà ce nom »), PUT 200 (base vérifiée), suppression : « Non » sans requête, ksar utilisé par un circuit DELETE 409 avec « Ce ksar est utilisé dans un circuit » affiché tel quel (ksar toujours en base), ksar libre « Non » puis « Oui » DELETE 204 (base vérifiée) ;
- circuits : 0 ksar (« il en manque 2 ») et 1 ksar (« il en manque 1 ») bloqués avant l'envoi (bouton désactivé, Entrée sans requête), durée 0 et prix négatif signalés, cocher / décocher / recocher ne crée pas de doublon, ordre modifié avec Monter (corps du POST `ksour` dans l'ordre choisi, ordres 1 et 2 vérifiés en base), POST 201, formulaire prérempli en modification avec l'ordre, retrait d'un ksar qui repasse sous 2 et bloque, PUT 200 avec nouvel ordre vérifié en base, ksar supprimé après le chargement de la page : POST 400 et message de l'API affiché, suppression « Non » puis « Oui » DELETE 204 (base vérifiée) ;
- guides : tableau avec guide inactif (absent de la liste publique), numéro de compte invalide signalé, compte inconnu POST 400 (« utilisateur_id inconnu »), compte déjà guide POST 409 (« Ce compte est déjà guide »), création POST 201 avec langues nettoyées et `actif` à false (base : rôle du compte devenu guide), modification (compte affiché, pas de champ numéro, champs préremplis), activation puis désactivation (PUT 200, base vérifiée, présence dans la liste publique), suppression « Non » puis « Oui » DELETE 204 (base : le compte redevient voyageur) ;
- états : chargement (réponse retardée), vide (réponse simulée `[]`) et erreur avec « Réessayer » pour les guides ; vide et erreur pour les ksour et les circuits ; téléphone 375 px sans défilement horizontal de la page (le tableau défile dans son bloc) sur la page circuits.
- Validateur `etapesValides` exécuté seul (TypeScript compilé à la main) : [] et [1] refusés, [1,2] accepté, [1,2,1] et [3,3] refusés comme doublons.

Non vérifié : tests unitaires (prompt de tests dédié), écran téléphone sur les pages ksour et guides, Docker/Nginx, un doublon dans l'interface (voir ci-dessous), erreur 401 d'un jeton expiré dans l'espace admin.

## Difficultés et décisions
- Les PR #50 à #54 ne sont pas fusionnées : la branche part de `feature/front-guide`.
- **Pas de liste des utilisateurs dans l'API** (aucune route pour lister les comptes). Pour créer un guide l'admin saisit donc le numéro du compte (identifiant renvoyé à l'inscription), avec une aide sous le champ. Limite : il doit connaître ce numéro. Une route `GET /utilisateurs` (admin) permettrait un menu déroulant ; le backend n'est pas modifié.
- **Suppression d'un circuit avec départs** : l'API ne la refuse pas (clé étrangère `ON DELETE CASCADE`) ; elle renvoie 204 et supprime les départs et leurs réservations. Il n'y a donc pas de message d'API à afficher dans ce cas : la confirmation de l'interface prévient à la place (« Ses départs et leurs réservations seront aussi supprimés »). Même chose pour un guide (ses départs sont supprimés, le compte redevient voyageur). À signaler à l'étudiant : c'est un choix du backend, pas du frontend.
- Les doublons d'étapes sont rendus impossibles par construction (cases à cocher : cocher deux fois retire le ksar). Le validateur `etapesDoublon` reste comme sécurité et a été vérifié seul, mais le message ne peut pas apparaître depuis l'interface.
- Le `CircuitBuilderStore` n'est pas réutilisé : c'est un singleton partagé avec `/constructeur`, l'utiliser dans l'admin aurait mélangé les deux états. Le formulaire garde la liste ordonnée dans son propre contrôle (`ksour`), `StepsPicker` (présentation) est réutilisé tel quel.
- Un seul tableau (`AdminTable`) et une seule confirmation (`ConfirmationSuppression`) pour les trois pages : les pages préparent des lignes de texte (`computed`), le tableau ne connaît pas les modèles.
- PUT /ksour et PUT /circuits remplacent toute la ressource : le formulaire envoie tous les champs ; les champs vides d'un ksar sont omis (l'API les met à null).
- Pas de bouton d'activation rapide dans le tableau : l'activation d'un guide se fait par la case « actif » du formulaire.
- Les routes enfants héritent des guards du parent `/admin` ; la vraie protection reste l'API (401, 403).
- Pas de modification du backend.

- Verdict du reviewer (agent en lecture seule) : prêt à fusionner, aucun bloquant. `ng build` relancé par lui, Playwright non relancé. Remarques : suppression d'un circuit ou d'un guide en cascade côté API (départs et réservations supprimés), création de guide par numéro de compte (pas de GET /utilisateurs), `etapesDoublon` garde-fou rarement atteignable, pas de tests unitaires (prompt 024). Dépend des PR #50 à #54.

## Ce que j'ai compris / modifié
À compléter par l'étudiant.
