# Prompt 008 — Utilisateurs et authentification JWT

**Agent** : Claude (agent backend)
**Branche** : feature/api-auth (partie de feature/api-circuits, PR #3 non fusionnée à ce moment)

## Prompt

Table `utilisateurs` (nom, email unique, mot de passe haché avec bcrypt, rôle voyageur/guide/admin, téléphone). Endpoints `POST /auth/register` (rôle voyageur par défaut) et `POST /auth/login` (renvoie un JWT signé avec `JWT_SECRET`). Middlewares `authentifier` et `exigerRole(...roles)`. Protège les routes d'écriture des ksour et circuits (admin). Terminé quand : un POST sans token donne 401 et avec un voyageur 403.

## Résultat

Migration `003_utilisateurs.sql`, routes `/auth/register` et `/auth/login` documentées dans Swagger (schéma de sécurité `bearerAuth`), middlewares dans `backend/src/middleware/auth.js`. Les POST, PUT et DELETE des ksour et des circuits exigent un admin. Script `npm run create-admin` (variables `ADMIN_EMAIL` et `ADMIN_PASSWORD`) pour créer le premier admin. Vérifié avec curl sur une base PostgreSQL locale : POST sans token 401, avec voyageur 403, avec admin 201, email déjà pris 409, mot de passe faux 401, GET publics 200.

## Ce que j'ai compris / modifié

À compléter.
