const test = require('node:test');
const assert = require('node:assert');
const { erreursEtapes } = require('../../src/rules/circuits');

test('circuit sans aucun ksar : refusé', () => {
  assert.deepStrictEqual(erreursEtapes([]), ['un circuit doit contenir au moins 2 ksour']);
});

test('circuit à 1 ksar : refusé', () => {
  assert.deepStrictEqual(erreursEtapes([3]), ['un circuit doit contenir au moins 2 ksour']);
});

test('circuit à 2 ksour (minimum) : accepté', () => {
  assert.deepStrictEqual(erreursEtapes([3, 1]), []);
});

test('circuit à 3 ksour distincts : accepté, quel que soit l\'ordre', () => {
  assert.deepStrictEqual(erreursEtapes([3, 1, 2]), []);
});

test('même ksar deux fois : refusé', () => {
  assert.deepStrictEqual(erreursEtapes([1, 2, 1]), ['un ksar ne peut apparaître qu\'une seule fois dans un circuit']);
  assert.deepStrictEqual(erreursEtapes([5, 5]), ['un ksar ne peut apparaître qu\'une seule fois dans un circuit']);
});

test('ksour absent, pas une liste ou ids non entiers : refusé', () => {
  const message = 'ksour doit être une liste ordonnée d\'identifiants de ksour';
  assert.deepStrictEqual(erreursEtapes(undefined), [message]);
  assert.deepStrictEqual(erreursEtapes('1,2'), [message]);
  assert.deepStrictEqual(erreursEtapes([1, '2']), [message]);
  assert.deepStrictEqual(erreursEtapes([1, 2.5]), [message]);
});
