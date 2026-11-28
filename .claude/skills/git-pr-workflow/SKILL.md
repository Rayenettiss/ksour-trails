---
name: git-pr-workflow
description: Appliquer le workflow Git du cours (branche par fonctionnalité, petits commits clairs, Pull Request liée à l'Issue, auteur correct). À utiliser à chaque prompt avant de pousser.
---

# Workflow Git

## Règles du cours
Une branche par fonctionnalité, commits réguliers avec messages clairs, Pull Requests pour intégrer, aucun gros commit de dernière minute.

## Identité et trailers
- `git config user.name "Ettiss Mohamed Rayen"` et `user.email "ettissmohamedrayen123@gmail.com"`.
- Terminer chaque message de commit par `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` (et la ligne de session si connue).

## Branches
`feature/<sujet>` (par exemple `feature/api-departs`), `fix/<sujet>`, `docs/<sujet>`. Créer depuis `main` à jour, ou depuis la branche d'une PR non fusionnée dont dépend le travail.

## Commits
Format `type(scope): résumé (prompt NNN)`, types : `feat`, `fix`, `docs`, `test`, `chore`, `refactor`. Un commit = une idée (migration, route, doc Swagger, journal). Viser 3 à 6 petits commits par prompt plutôt qu'un seul gros.

## Pull Request
- Ouverte par l'API REST (GraphQL indisponible) : `gh api repos/Rayenettiss/ksour-trails/pulls -f title=... -f head=<branche> -f base=main -f body=...`.
- Description : ce qui change, comment c'est vérifié, `Closes #N` (Issue du prompt).
- Ne jamais fusionner soi-même : c'est Mohamed qui relit puis fusionne.

## Interdits
Pas de `git push --force` sur `main`, pas de secret (`.env`, clés, jetons) dans un commit, pas de fichier généré ou `node_modules`.
