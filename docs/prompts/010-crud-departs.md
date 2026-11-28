# Prompt 010 — CRUD Départ avec chevauchement

**Agent** : Claude (agent backend)
**Skills appliqués** : api-crud-resource, business-rules, auth-roles-jwt, swagger-openapi-docs, git-pr-workflow, prompt-journal, kanban-issues
**Branche** : feature/api-departs
**Issue** : #15
**Date** : 2026-11-28

## Prompt

Table `departs` (circuit_id, guide_id, date_heure, places_max, statut). Règles : pas de date passée (400), un guide ne peut pas avoir deux départs qui se chevauchent, durée prise dans le circuit (409). Un guide ne gère que ses départs ; l'admin gère tout. `GET /circuits/:id/departs` liste les départs avec places restantes. Terminé quand : un chevauchement est refusé avec 409.

## Résultat

- Migration `backend/src/db/migrations/005_departs.sql` (statut ouvert/complet/annule, défaut ouvert, `date_heure` en TIMESTAMPTZ). Rejouée deux fois sans erreur.
- Fonctions pures `backend/src/rules/departs.js` (chevauchement, date passée, avertissement chaleur 12h-16h en juin, juillet et août à l'heure de Tunis, places restantes) et 9 tests `node:test` : `npm test` passe (9/9).
- Routes `backend/src/routes/departs.js` montées sur `/departs` : `GET /` (filtres `guide_id`, `circuit_id`) et `GET /{id}` publics ; `POST`, `PUT`, `DELETE` réservés au guide et à l'admin. `GET /circuits/{id}/departs` ajouté dans `routes/circuits.js`. Chaque départ renvoie `places_restantes` et un champ `avertissement` (null s'il n'y a rien à signaler).
- Swagger : tag Départs, schémas `Depart` et `DepartInput`, 6 opérations documentées avec tous les codes ; schéma de sécurité `bearerAuth` ajouté à `swagger.js` (il manquait).
- Vérifié avec curl sur une base PostgreSQL 16 locale temporaire (supprimée ensuite) : sans token 401, voyageur 403, guide 201 sur son départ, date passée 400 (création et modification), données invalides 400, chevauchement 409 (départ qui commence pendant l'autre et départ qui finit pendant l'autre), départ qui commence juste à la fin de l'autre 201, même créneau pour un autre guide 201, guide qui vise un autre guide_id 403, guide qui modifie ou supprime le départ d'un autre 403, admin sans guide_id 400, admin avec guide_id 201 et 409, guide inconnu 400, PUT 200 et 409, id inexistant 404, DELETE 204, `GET /circuits/1/departs` avec `places_restantes`, circuit inconnu 404, avertissement chaleur présent pour un départ à 12h UTC en juillet (13h à Tunis). `/api-docs` répond 200 et contient `/departs`, `/departs/{id}` et `/circuits/{id}/departs`.

## Difficultés et décisions

- La table `reservations` n'existe pas encore (prompt 011) : les places restantes valent `places_max`. La requête passe par une constante `PLACES_RESERVEES` (`0`) à remplacer par la somme des `nb_personnes` des réservations, sans toucher au reste.
- Le chevauchement compare `[début, début + durée du circuit[` : un départ qui commence exactement à la fin d'un autre est accepté. Les départs annulés sont ignorés. Le guide est verrouillé (`SELECT ... FOR UPDATE`) dans une transaction pour que deux créations simultanées ne passent pas toutes les deux.
- Un guide dont le `guide_id` du corps n'est pas le sien reçoit 403 ; sans `guide_id` on prend celui de son profil. L'admin doit toujours fournir `guide_id` (400 sinon).
- Au `PUT`, les champs absents sont conservés ; la règle « date passée » ne s'applique que si la date change, pour pouvoir encore modifier les places ou le statut d'un départ déjà commencé.
- Un token JWT garde le rôle du moment de la connexion : il faut se reconnecter après avoir été promu guide (constaté pendant les tests, comportement existant du prompt 008, non modifié).
- `initdb` refuse de tourner en root : la base temporaire a été lancée avec l'utilisateur système `postgres`, port 55432, dossier sous `/tmp`.
- Les helpers `SELECT_DEPART` et `enrichir` sont exposés par `routes/departs.js` pour que `circuits.js` les réutilise (un seul endroit pour la requête).

## Ce que j'ai compris / modifié

À compléter.

## Verdict du reviewer

Agent reviewer : **OK**, aucun problème bloquant. Remarques mineures : corps absent (corrigé : `req.body ?? {}` au POST), guide désactivé non bloqué (laissé tel quel), helpers partagés via le routeur (à expliquer en soutenance), places restantes provisoires en attendant le prompt 011.
