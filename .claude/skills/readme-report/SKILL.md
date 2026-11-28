---
name: readme-report
description: Rédiger le README (prérequis, commande, URL, capture Swagger, sources) et le rapport du projet Ksour Trails selon les critères d'évaluation du cours.
---

# README et rapport

## README.md (critères du cours)
Sections : présentation ; fonctionnalités par rôle ; stack ; **prérequis** (Docker, Docker Compose, Git) ; **commande de lancement** (`cp .env.example .env` puis `docker compose up --build`) ; **URL** (application http://localhost:4200, Swagger UI http://localhost:5000/api-docs) ; comptes de démonstration ; **capture de Swagger UI** (`docs/swagger.png`) ; structure du dépôt ; tests (`npm test`, `ng test --watch=false`) ; lien vers `docs/prompts/` et vers `docs/agents-et-skills.md` ; **sources externes citées** (bibliothèques, documentation, images avec leur auteur).

## Rapport (`rapport/rapport.md` puis PDF)
1. Contexte et objectifs
2. Analyse des besoins (rôles, fonctionnalités, règles métier)
3. Conception (entités, schéma de base, API, écrans)
4. Réalisation Angular : un paragraphe par principe obligatoire avec **le fichier concerné** (composants, directives et pipes, services, routage, formulaires réactifs, HttpClient, Signals, tests) et les bonus (guards, interceptor)
5. API et Swagger
6. Docker
7. Tests
8. Gestion de projet : Kanban, Issues, branches, PR, journal des prompts, travail avec les agents et les skills
9. Difficultés, limites, évolutions

## Règles
Français clair, phrases courtes, chaque affirmation vérifiable dans le dépôt (chemin de fichier). Ne rien affirmer qui n'a pas été testé. Schémas en SVG ou Mermaid. Exporter en PDF et relire le PDF.
