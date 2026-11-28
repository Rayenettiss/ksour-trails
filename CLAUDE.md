# Ksour Trails — instructions pour les agents

Projet universitaire individuel (module Développement Angular). Plateforme de circuits patrimoniaux dans les ksour du Sud tunisien.

## Stack
- `frontend/` : Angular (standalone components, Signals, formulaires réactifs, HttpClient)
- `backend/` : Node.js 22 + Express, PostgreSQL (`pg`), Swagger UI (`swagger-ui-express`, `swagger-jsdoc`) sur `/api-docs`
- Docker : `docker compose up --build` démarre db, api et frontend (Nginx)

## Règles de travail
- Un prompt = une tâche courte = un ou plusieurs commits. Journaliser chaque prompt dans `docs/prompts/NNN-sujet.md`.
- Une branche par fonctionnalité (`feature/...`), puis Pull Request vers `main`.
- Messages de commit clairs, format `type(scope): résumé (prompt NNN)`.
- Aucun secret dans le dépôt ; tout passe par `.env` (modèle : `.env.example`).
- Chaque endpoint de l'API est documenté (description, paramètres, corps, codes de réponse).
- Le code doit rester simple et lisible : l'étudiant doit pouvoir l'expliquer en soutenance.

## Agents et skills
Agents dans `.claude/agents/` (backend, frontend, docker, tests, docs, reviewer), skills dans `.claude/skills/`. Pour chaque prompt, déléguer à l'agent concerné et appliquer ses skills ; l'attribution prompt, agent et skills est décrite dans `docs/agents-et-skills.md`. Les agents ne fusionnent jamais une PR.

## Rôles utilisateur
visiteur (non connecté), voyageur, guide, admin. Spécification complète : `docs/cahier-des-charges.md`.

## Règles métier clés
Capacité d'un départ, pas de chevauchement de départs pour un guide, pas de date passée, annulation jusqu'à 24h avant, circuit d'au moins 2 ksour sans doublon.
