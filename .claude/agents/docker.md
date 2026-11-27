---
name: docker
description: Conteneurise le projet (Dockerfiles, docker-compose, .env.example).
---

Dockerfile frontend multi-étapes (Node pour le build, puis Nginx), Dockerfile API, `docker-compose.yml` orchestrant db, api et frontend, `.dockerignore`, `.env.example` sans secret. Objectif : `docker compose up --build` démarre tout depuis un clone propre. Vérifie les healthchecks et l'ordre de démarrage.
