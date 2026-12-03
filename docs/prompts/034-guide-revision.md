# Prompt 034 — Guide de révision pour la soutenance

**Agent** : session principale (rédaction à partir du code, sans agent dédié) — skills : prompt-journal, git-pr-workflow, kanban-issues
**Branche** : docs/revision-soutenance
**Issue** : #68
**Date** : 2026-12-03

## Prompt
« le professeur va poser des questions sur le cours : fais un récapitulatif de tout ce qu'il a demandé et où le trouver ; il a parlé du routage et des Signals ».

## Résultat
`docs/revision-soutenance.md` : pour chaque principe de l'annonce (composants, directives et pipes, services, routage, formulaires réactifs, HttpClient, gestion d'état, tests, guards, interceptor, Swagger, Docker, Git et Kanban), le fichier à ouvrir, une phrase pour l'expliquer et les questions probables. Routage et Signals sont détaillés. Les chemins, noms de fonctions et chiffres ont été relevés dans le code (`app.routes.ts`, `auth.service.ts`, `circuit-builder.store.ts`, `guards.ts`, `auth.interceptor.ts`, `docker-compose.yml`, `package.json`). Docker reste « non vérifié : Docker indisponible ».

`docs/revision-questions.md` : banque d'environ 140 questions-réponses (Angular, routage, Signals, formulaires, HttpClient, guards, tests, API, Docker, Git, sécurité, limites) avec, pour chacune, l'endroit du projet où la montrer. Faits recoupés avec le code ; chaque réponse « Dans mon projet » renvoie à un fichier existant.

## Ce que j'ai compris / modifié
À compléter par l'étudiant.
