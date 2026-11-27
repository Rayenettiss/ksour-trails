# Prompt 009 — CRUD Guide

**Agent** : Claude (agent backend)
**Branche** : feature/api-guides (partie de feature/api-auth, PR non fusionnée à ce moment)

## Prompt

Table `guides` (utilisateur_id, bio, langues, actif). CRUD complet ; création et modification réservées à l'admin, lecture publique des guides actifs. Documentation Swagger complète. Terminé quand : les rôles sont respectés sur chaque endpoint.

## Résultat

Migration `004_guides.sql` et routes `backend/src/routes/guides.js` : `GET /guides` et `GET /guides/{id}` publics (guides actifs seulement), `GET /guides/tous` (admin, actifs et inactifs), `POST`, `PUT` et `DELETE` réservés à l'admin. Créer un guide passe le compte voyageur au rôle guide ; supprimer le guide le remet voyageur. Vérifié avec curl sur une base locale : sans token 401, voyageur et guide 403, admin 201, 200, 204, doublon 409, compte inconnu 400, guide inactif 404 en public. Les 6 opérations sont décrites dans `/api-docs`.

## Ce que j'ai compris / modifié

À compléter.
