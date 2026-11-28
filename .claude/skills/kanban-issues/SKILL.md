---
name: kanban-issues
description: Gérer les Issues GitHub liées au Kanban du projet (retrouver l'Issue d'un prompt, commenter son avancement, la lier à la Pull Request, signaler un blocage).
---

# Kanban et Issues

## Principe
Chaque prompt a une Issue « Prompt NNN — Titre ». Le tableau GitHub Projects `Suivi du projet - Ksour Trails` (📌 Backlog, 📝 À faire, 🔄 En cours, 👀 En revue, ✅ Terminé) est alimenté par les Issues et PR grâce à ses règles automatiques. L'API GraphQL n'est pas disponible : on n'édite **pas** le tableau directement.

## Retrouver l'Issue
`gh api "repos/Rayenettiss/ksour-trails/issues?state=all&per_page=100" --jq '.[] | select(.title | startswith("Prompt 010")) | .number'`

## Cycle d'un prompt
1. **Début** : commentaire `En cours : prompt NNN démarré` sur l'Issue.
2. **Pendant** : commits référencent `(prompt NNN)`.
3. **Fin** : PR avec `Closes #N` dans la description (la fermeture se fait à la fusion par Mohamed).
4. **Blocage** : commentaire sur l'Issue avec la cause, ajout dans `docs/prompts/BLOCAGES.md`, arrêt.

## Règles
- Ne jamais fermer une Issue à la main avant la fusion de sa PR.
- Ne pas créer d'Issues en double : chercher d'abord.
- Les Issues de l'étudiant (`etudiant` : maquettes, journal) ne sont jamais fermées par un agent.
