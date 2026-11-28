---
name: prompt-journal
description: Journaliser chaque prompt dans docs/prompts/NNN-sujet.md (prompt exact, agent, résultat, ce que l'étudiant a compris). Le professeur lit ces fichiers pour juger le travail avec les agents.
---

# Journal des prompts

## Pourquoi
Le professeur évalue la régularité des commits **et** les prompts donnés aux agents. Le journal est la preuve du travail avec les agents.

## Fichier `docs/prompts/NNN-sujet.md`
```md
# Prompt NNN — Titre

**Agent** : backend (ou frontend, docker, tests, docs) — skills : api-crud-resource, swagger-openapi-docs
**Branche** : feature/...
**Issue** : #N
**Date** : AAAA-MM-JJ

## Prompt
(le texte exact du prompt, copié de PLAN.md)

## Résultat
(ce qui a été produit : fichiers, routes, écrans ; vérifications faites et leur résultat réel)

## Difficultés et décisions
(erreurs rencontrées, choix faits et pourquoi)

## Ce que j'ai compris / modifié
À compléter par l'étudiant.
```

## Règles
- Le texte du prompt est **exact**, pas résumé.
- Le résultat ne mentionne que des vérifications réellement faites (« testé avec curl : 201, 400, 409 »), jamais « devrait fonctionner ».
- La section « Ce que j'ai compris / modifié » reste vide pour l'agent : c'est l'étudiant qui l'écrit, avec ses mots (le code doit pouvoir être expliqué en soutenance).
- Un journal par prompt, commité dans le même PR que le code.
