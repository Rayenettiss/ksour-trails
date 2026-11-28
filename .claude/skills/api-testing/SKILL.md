---
name: api-testing
description: Tester l'API et les règles métier avec node:test (tests unitaires des fonctions pures, et vérifications curl documentées). À utiliser pour le prompt de tests backend.
---

# Tests de l'API

## Outils
`node --test` (intégré à Node 22), sans dépendance supplémentaire. Commande : `npm test` dans `backend/`.

## Organisation
- `backend/test/rules/*.test.js` : tests unitaires des fonctions pures de `src/rules/` (capacité, chevauchement, annulation, circuit).
- `backend/test/api/*.test.js` (optionnel) : tests d'intégration contre une base locale, démarrés avec `app.listen(0)`.

## Écrire un test
```js
const test = require('node:test');
const assert = require('node:assert');
const { annulationPossible } = require('../../src/rules/reservations');

test('annulation refusée à moins de 24h', () => {
  const depart = new Date('2026-12-01T10:00:00Z');
  const maintenant = new Date('2026-12-01T00:00:00Z');
  assert.strictEqual(annulationPossible(depart, maintenant), false);
});
```

## Quoi tester
Chaque règle : un cas normal, un cas refusé, un cas limite (exactement 24h, dernière place, départs qui se touchent sans se chevaucher). Les rôles : 401 et 403 attendus.

## Définition de terminé
`npm test` passe depuis un clone propre, les noms de tests décrivent la règle en français, aucun test ne dépend de l'ordre d'exécution ni d'une donnée laissée par un autre test.
