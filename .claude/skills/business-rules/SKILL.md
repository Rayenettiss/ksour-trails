---
name: business-rules
description: Implémenter et tester les règles métier de Ksour Trails (capacité, chevauchement de départs, dates passées, annulation 24h, circuit d'au moins 2 ksour). À utiliser pour Départ, Réservation et Circuit.
---

# Règles métier

## Liste (source : `docs/cahier-des-charges.md`)
1. Une réservation ne dépasse pas les places restantes du départ.
2. Un guide n'a pas deux départs qui se chevauchent (durée du circuit comprise).
3. Pas de départ ni de réservation à une date passée.
4. Annulation possible jusqu'à 24h avant le départ.
5. Un départ passe en « complet » quand les places sont prises, et revient « ouvert » après annulation.
6. Un circuit a au moins 2 ksour, sans doublon.
7. Avertissement non bloquant : départ entre 12h et 16h en juin, juillet et août.

## Méthode
- **Séparer la logique de la route** : écrire des fonctions pures dans `backend/src/rules/<nom>.js` (par exemple `placesRestantes(placesMax, reservations)`, `departsSeChevauchent(a, b)`, `annulationPossible(dateDepart, maintenant)`). Elles ne touchent pas à la base et se testent seules.
- La route appelle la fonction et traduit l'échec en code HTTP : 409 pour un conflit (capacité, chevauchement), 400 pour une donnée invalide (date passée).
- **Concurrence** : pour la capacité, vérifier et insérer dans une même transaction (`BEGIN`, `SELECT ... FOR UPDATE` sur le départ, `INSERT`, `COMMIT`) afin que deux réservations simultanées ne dépassent pas les places.
- **Dates** : stocker en `TIMESTAMPTZ`, comparer en UTC, ne jamais faire confiance à l'heure envoyée par le client pour la règle des 24h (utiliser `now()` côté serveur).
- Messages d'erreur en français, précis (« Il ne reste que 3 places »).

## Tests
Chaque règle a au moins un test positif et un test limite (exactement 24h, dernière place). Voir le skill `api-testing`.
