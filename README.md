# Ksour Trails

Plateforme de circuits patrimoniaux dans les ksour du Sud tunisien (Chenini, Douiret, Ouled Soltane, Hadada, Ghomrassen) : les voyageurs composent leur circuit ou réservent un départ avec un guide local.

Projet individuel du module Développement Angular — Ettiss Mohamed Rayen.

## Stack

- Frontend : Angular (Signals, formulaires réactifs, HttpClient)
- Backend : Node.js / Express, PostgreSQL, documentation OpenAPI / Swagger UI
- Déploiement : Docker et Docker Compose

## Structure

```
frontend/       Angular + Dockerfile
backend/        API Express + Dockerfile
docs/           cahier des charges, issues, prompts
rapport/        rapport (PDF)
presentation/   support de soutenance
```

## Lancement (en cours de mise en place)

```
cp .env.example .env
docker compose up --build
```

URL prévues : application http://localhost:4200, Swagger UI http://localhost:5000/api-docs

## Prompts et agents

Les prompts donnés aux agents sont versionnés dans `docs/prompts/` (un fichier par tâche, numéroté), et les instructions des agents dans `CLAUDE.md` et `.claude/agents/`.

## Sources externes

À compléter au fil du projet.
