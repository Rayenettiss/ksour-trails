# Prompt 006 — CRUD Circuit et étapes

**Agent** : Claude (agent backend)
**Branche** : feature/api-circuits

## Prompt

Tables `circuits` et `circuit_ksour` (circuit_id, ksar_id, ordre). Endpoints CRUD pour les circuits ; à la création et à la modification, le circuit reçoit une liste ordonnée d'ids de ksour. Règle : au moins 2 ksour, sans doublon (400 sinon). GET renvoie les étapes avec les infos du ksar.

## Résultat

Migration `002_circuits.sql` et routes `backend/src/routes/circuits.js`. Vérifié avec curl sur une base PostgreSQL locale : création d'un circuit à 3 ksour (201, étapes dans l'ordre), 1 seul ksar refusé (400), doublon refusé (400), ksar inexistant refusé (400), PUT qui remplace les étapes (200), id inconnu (404), DELETE (204). Ajout : supprimer un ksar utilisé dans un circuit renvoie 409.

## Ce que j'ai compris / modifié

À compléter.
