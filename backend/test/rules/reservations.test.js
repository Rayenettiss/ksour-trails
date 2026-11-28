const test = require('node:test');
const assert = require('node:assert');
const {
  estActive,
  capaciteSuffisante,
  messageCapacite,
  annulationPossible,
  statutDepart,
} = require('../../src/rules/reservations');
const { estDatePassee } = require('../../src/rules/departs');

test('capacité : une demande qui rentre est acceptée', () => {
  assert.strictEqual(capaciteSuffisante(5, 3), true);
});

test('capacité : dépasser les places restantes est refusé', () => {
  assert.strictEqual(capaciteSuffisante(3, 4), false);
});

test('capacité : la dernière place est réservable', () => {
  assert.strictEqual(capaciteSuffisante(1, 1), true);
  assert.strictEqual(capaciteSuffisante(0, 1), false);
});

test('messages de capacité en français', () => {
  assert.strictEqual(messageCapacite(0), 'Ce départ est complet');
  assert.strictEqual(messageCapacite(1), 'Il ne reste que 1 place');
  assert.strictEqual(messageCapacite(3), 'Il ne reste que 3 places');
});

test('statuts actifs : annulée et refusée ne comptent pas', () => {
  assert.strictEqual(estActive('en_attente'), true);
  assert.strictEqual(estActive('confirmee'), true);
  assert.strictEqual(estActive('annulee'), false);
  assert.strictEqual(estActive('refusee'), false);
});

const depart = '2030-05-10T08:00:00Z';

test('annulation : à plus de 24h, possible', () => {
  assert.strictEqual(annulationPossible(depart, '2030-05-09T07:00:00Z'), true);
});

test('annulation : exactement 24h avant, encore possible', () => {
  assert.strictEqual(annulationPossible(depart, '2030-05-09T08:00:00Z'), true);
});

test('annulation : une seconde de moins que 24h, refusée', () => {
  assert.strictEqual(annulationPossible(depart, '2030-05-09T08:00:01Z'), false);
});

test('annulation : départ déjà passé, refusée', () => {
  assert.strictEqual(annulationPossible(depart, '2030-05-11T08:00:00Z'), false);
});

test('date passée : un départ passé est détecté (400 côté route)', () => {
  assert.strictEqual(estDatePassee('2020-01-01T08:00:00Z', new Date('2030-01-01T00:00:00Z')), true);
  assert.strictEqual(estDatePassee(depart, new Date('2030-01-01T00:00:00Z')), false);
});

test('statut du départ : complet quand toutes les places sont prises', () => {
  assert.strictEqual(statutDepart('ouvert', 12, 12), 'complet');
  assert.strictEqual(statutDepart('ouvert', 12, 11), 'ouvert');
});

test('statut du départ : revient ouvert après annulation', () => {
  assert.strictEqual(statutDepart('complet', 12, 9), 'ouvert');
});

test('statut du départ : un départ annulé n\'est jamais modifié', () => {
  assert.strictEqual(statutDepart('annule', 12, 12), 'annule');
  assert.strictEqual(statutDepart('annule', 12, 0), 'annule');
});
