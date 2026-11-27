# Cahier des charges — Ksour Trails

## 1. Objectif
Plateforme web de circuits patrimoniaux dans les ksour du Sud tunisien. Le visiteur explore les ksour, compose un circuit et réserve un départ avec un guide local.

## 2. Utilisateurs
| Rôle | Accès |
|---|---|
| Visiteur | consulte ksour, circuits, guides ; s'inscrit |
| Voyageur | réserve un départ, gère ses réservations |
| Guide | gère ses départs, voit les réservations de ses départs |
| Admin | gère ksour, circuits, guides et toutes les réservations |

## 3. Fonctionnalités
**Visiteur** : liste et fiche des ksour (recherche, filtre par période), liste et fiche des circuits (filtre difficulté/durée), liste des guides, inscription et connexion.
**Voyageur** : constructeur de circuit (durée, distance et prix en direct), départs avec places restantes, réservation, mes réservations (modifier, annuler jusqu'à 24h avant).
**Guide** : planning de ses départs, création/modification/suppression d'un départ, liste des voyageurs, confirmation ou refus d'une réservation.
**Admin** : CRUD ksour, circuits (étapes ordonnées) et guides, gestion de toutes les réservations, activation des comptes guide.

## 4. Entités
- Utilisateur : id, nom, email, motDePasse (haché), rôle, téléphone
- Ksar : id, nom, description, latitude, longitude, photoUrl, période, ville
- Circuit : id, titre, description, difficulté, prixParPersonne, dureeMinutes, distanceKm
- CircuitKsar : circuitId, ksarId, ordre
- Guide : id, utilisateurId, bio, langues, actif
- Départ : id, circuitId, guideId, dateHeure, placesMax, statut
- Réservation : id, departId, voyageurId, nbPersonnes, statut, remarque, creeLe

## 5. Règles métier
1. Une réservation ne dépasse pas les places restantes.
2. Un guide n'a pas deux départs qui se chevauchent.
3. Pas de départ ni de réservation à une date passée.
4. Annulation possible jusqu'à 24h avant le départ.
5. Un départ passe en « complet » quand toutes les places sont prises.
6. Un circuit contient au moins 2 ksour, sans doublon.
7. Avertissement (non bloquant) pour un départ entre 12h et 16h en juin, juillet et août.

## 6. API REST (Swagger sur `/api-docs`)
Auth (`/auth/register`, `/auth/login`), Ksour, Circuits (+ `/circuits/:id/departs`), Guides, Départs, Réservations : CRUD complet, codes 200, 201, 400, 401, 403, 404, 409.

## 7. Principes Angular couverts
Composants @Input/@Output, `@if`/`@for`, pipes personnalisés (`duree`, `prixTND`), services et injection de dépendances, routage avec paramètres, formulaires réactifs avec validateurs personnalisés, HttpClient, Signals, tests unitaires. Bonus : guards par rôle et interceptor JWT.

## 8. Hors périmètre (évolutions)
Passeport des ksour, avis, carte Leaflet.
