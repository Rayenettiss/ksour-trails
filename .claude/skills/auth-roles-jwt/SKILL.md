---
name: auth-roles-jwt
description: Authentification JWT, hachage bcrypt et contrôle des rôles (visiteur, voyageur, guide, admin) côté API. À utiliser pour protéger les routes et gérer les comptes.
---

# Authentification et rôles

## Éléments existants
- Table `utilisateurs` (nom, email unique, mot de passe haché, rôle, téléphone).
- `POST /auth/register` (rôle `voyageur` par défaut, jamais `admin` depuis l'API publique) et `POST /auth/login` (renvoie un JWT).
- Middleware `backend/src/middleware/auth.js` : `authentifier` (vérifie `Authorization: Bearer <token>`, place `req.utilisateur = { id, role }`) et `exigerRole(...roles)`.

## Règles
- Mots de passe hachés avec `bcrypt` (jamais en clair, jamais renvoyés dans une réponse).
- `JWT_SECRET` vient de l'environnement, jamais du code ; durée de vie limitée (par exemple 8h).
- Message de connexion identique pour « email inconnu » et « mauvais mot de passe » (pas de fuite d'information).
- Ordre des middlewares : `authentifier` puis `exigerRole(...)` puis la route.
- Lecture publique pour ksour, circuits, guides actifs ; écriture réservée à l'admin ; départs réservés au guide propriétaire ou à l'admin ; réservations visibles par leur voyageur, par le guide du départ et par l'admin.
- Vérifier **la propriété** de la ressource (un voyageur ne modifie pas la réservation d'un autre) : 403, pas seulement le rôle.

## Tests manuels à faire
Sans token : 401. Token d'un voyageur sur une route admin : 403. Token expiré ou falsifié : 401. Voyageur sur la réservation d'un autre : 403.
