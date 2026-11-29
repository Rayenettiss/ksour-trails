# Prompt 012 — Tests des règles métier

**Agent** : tests — skills : api-testing, business-rules, prompt-journal, git-pr-workflow, kanban-issues
**Branche** : feature/api-tests (créée depuis feature/api-reservations ; PR #42 et #43 non fusionnées)
**Issue** : #17
**Date** : 2026-11-28

## Prompt

Avec `node --test`, teste : circuit à 1 ksar refusé, chevauchement de départs, dépassement de capacité, annulation à moins de 24h, contrôle des rôles. Extrais d'abord la logique pure dans de petites fonctions testables sans base. Terminé quand : `npm test` passe.

## Résultat

- Extraction : la règle « au moins 2 ksour, sans doublon » de `routes/circuits.js` est déplacée dans `backend/src/rules/circuits.js` (`erreursEtapes(ksour)`, mêmes messages) ; la route l'appelle.
- Tests organisés selon le skill api-testing, avec les 22 tests existants déplacés sans perte :
  - `backend/test/rules/circuits.test.js` (6) : 0, 1 et 2 ksour, 3 ksour, doublon, ids invalides.
  - `backend/test/rules/departs.test.js` (13) : chevauchement, départs qui se touchent (fin = début, 1 minute après) sans chevaucher, date passée, avertissement chaleur, places restantes.
  - `backend/test/rules/reservations.test.js` (13) : capacité, dernière place, annulation exactement 24h (acceptée) et 1 seconde de moins (refusée), statut du départ.
  - `backend/test/middleware/auth.test.js` (11) : 401 sans en-tête, mauvais type, sans jeton, jeton invalide, autre secret, expiré ; jeton valide ; 403 voyageur sur route admin ; admin accepté ; plusieurs rôles. `JWT_SECRET` est défini dans le test (secret factice, restauré à la fin).
- `cd backend && npm ci && npm test` : `# tests 43`, `# pass 43`, `# fail 0`.
- `node -e "require('./src/routes/circuits')"` charge sans erreur.
- Route vérifiée avec curl sur une base PostgreSQL 16 locale temporaire (supprimée ensuite, secrets en variables d'environnement seulement) : `POST /circuits` avec 1 ksar 400 (« un circuit doit contenir au moins 2 ksour »), avec un doublon 400 (« un ksar ne peut apparaître qu'une seule fois »), avec 2 ksour 201.
- Aucun test n'a échoué : pas de bug révélé, aucune assertion modifiée.

## Difficultés et décisions

- Extraction minimale de `erreursEtapes` hors de `validate` dans `routes/circuits.js` (seul changement hors tests), pour tester la règle sans base.
- Les tests de règles existants étaient dans `src/rules/` : ils sont déplacés dans `test/rules/` (`git mv`, require mis à jour). `node --test` trouve le dossier `test/` sans configuration.
- Le serveur lit son port dans la configuration de l'application (5000 pendant la vérification), pas dans `PORT`.
- Dans cet environnement, la base temporaire est placée dans `/var/tmp` car l'utilisateur système postgres ne peut pas lire le dossier scratchpad.
- Les tests d'intégration contre une base (`test/api/`) restent optionnels et ne sont pas faits ici.

**Verdict du reviewer** : OK, aucun problème bloquant (43 tests passent, extraction sans changement de comportement, aucun secret).

## Ce que j'ai compris / modifié

À compléter par l'étudiant.
