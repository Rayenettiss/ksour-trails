# Agents et skills du projet

Ce document décrit comment le projet Ksour Trails est réalisé avec des agents Claude : qui fait quoi, avec quelles compétences (skills), et comment le travail est contrôlé. Tout est versionné dans le dépôt : agents dans `.claude/agents/`, skills dans `.claude/skills/`, règles générales dans `CLAUDE.md`, prompts dans `docs/prompts/`.

## 1. Principe de travail

1. Le plan (`docs/prompts/PLAN.md`) découpe le projet en 31 prompts courts, auxquels se sont ajoutés le prompt 032 (refonte du design) et le prompt 033 (mise à jour du rapport, de la présentation et des images).
2. Deux tâches planifiées (15:00 et 21:00, heure de Tunis) lancent une session qui prend les deux prochains prompts non faits.
3. Pour chaque prompt, la session **délègue à l'agent spécialisé** et applique ses skills.
4. Chaque prompt produit : une branche `feature/...`, de petits commits, un journal `docs/prompts/NNN-*.md`, une Pull Request liée à une Issue (`Closes #N`).
5. L'étudiant relit, complète « Ce que j'ai compris / modifié », fusionne la PR. L'agent `reviewer` peut faire une relecture indépendante avant la fusion.

## 2. Les agents

| Agent | Rôle | Périmètre | Prompts | Skills |
|---|---|---|---|---|
| `backend` | API Express, base, règles métier, auth, Swagger | `backend/` | 004 à 011 | api-crud-resource, swagger-openapi-docs, business-rules, auth-roles-jwt |
| `frontend` | Application Angular | `frontend/` | 014 à 023, 032 | angular-feature, angular-reactive-forms, angular-signals-store, angular-guards-interceptors |
| `docker` | Conteneurisation et vérification à froid | fichiers Docker | 013, 025, 026, 030 | docker-compose-deploy |
| `tests` | Tests unitaires | `backend/test/`, `*.spec.ts` | 012, 024 | api-testing, angular-testing, business-rules |
| `docs` | README, rapport, présentation | `README.md`, `docs/`, `rapport/`, `presentation/` | 027 à 031, 033 | readme-report, rapport-guide-projet, presentation-site, prompt-journal |
| `reviewer` | Relecture indépendante, lecture seule | tout le dépôt | après chaque PR | git-pr-workflow, swagger-openapi-docs, business-rules |

Tous les agents utilisent aussi `git-pr-workflow`, `prompt-journal` et `kanban-issues`.

## 3. Les skills

| Skill | Ce qu'il apporte |
|---|---|
| `api-crud-resource` | Méthode pour ajouter une ressource REST complète (migration, routes, codes HTTP) |
| `swagger-openapi-docs` | Documenter chaque endpoint en OpenAPI (description, paramètres, corps, réponses) |
| `business-rules` | Règles métier en fonctions pures testables (capacité, chevauchement, 24h) |
| `auth-roles-jwt` | JWT, bcrypt, contrôle des rôles et de la propriété des ressources |
| `api-testing` | Tests avec `node:test` des règles et des rôles |
| `angular-feature` | Modèle, service, composants, page, route, pipe |
| `angular-reactive-forms` | Formulaires réactifs et validateurs personnalisés |
| `angular-signals-store` | État partagé avec Signals (`signal`, `computed`) |
| `angular-guards-interceptors` | Guards de route et interceptor HTTP (bonus) |
| `angular-testing` | Tests Angular (service, composant, pipe) |
| `docker-compose-deploy` | Dockerfiles, compose, vérification depuis un clone propre |
| `git-pr-workflow` | Branches, commits, Pull Requests, identité de l'auteur |
| `prompt-journal` | Format du journal de chaque prompt |
| `readme-report` | Structure du README |
| `rapport-guide-projet` | Rapport en guide du projet : utilisation par rôle, architecture, installation vérifiée |
| `presentation-site` | Présentation de soutenance centrée sur la démonstration du site |
| `kanban-issues` | Issues liées aux prompts, commentaires d'avancement, blocages |

## 4. Garde-fous

- **Vérification réelle** : un agent n'écrit « testé » que si la commande a été exécutée (curl, `npm test`, `ng build`, `docker compose up`).
- **Blocage** : en cas de problème, l'agent écrit dans `docs/prompts/BLOCAGES.md` et s'arrête au lieu d'improviser.
- **Pas de fusion automatique** : seul l'étudiant fusionne les PR.
- **Pas de secret** dans le dépôt (`.env.example` uniquement).
- **Compréhension** : la section « Ce que j'ai compris / modifié » de chaque journal est rédigée par l'étudiant, qui doit pouvoir expliquer et justifier chaque choix en soutenance.

## 5. Traçabilité

| Preuve | Où |
|---|---|
| Prompts exacts donnés aux agents | `docs/prompts/NNN-*.md` et `docs/prompts/PLAN.md` |
| Instructions des agents | `.claude/agents/*.md` |
| Compétences des agents | `.claude/skills/*/SKILL.md` |
| Régularité du travail | historique des commits et des Pull Requests |
| Suivi des tâches | Issues « Prompt NNN — … » et tableau GitHub Projects |
