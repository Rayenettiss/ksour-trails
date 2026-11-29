const test = require('node:test');
const assert = require('node:assert');
const {
  departsSeChevauchent,
  trouverChevauchement,
  estDatePassee,
  avertissementChaleur,
  placesRestantes,
} = require('../../src/rules/departs');

const a = { debut: '2030-05-10T08:00:00Z', dureeMinutes: 240 };

test('départs qui se recouvrent : chevauchement', () => {
  assert.strictEqual(departsSeChevauchent(a, { debut: '2030-05-10T10:00:00Z', dureeMinutes: 60 }), true);
});

test('départ qui commence exactement à la fin de l\'autre : pas de chevauchement', () => {
  assert.strictEqual(departsSeChevauchent(a, { debut: '2030-05-10T12:00:00Z', dureeMinutes: 60 }), false);
});

test('un départ commençant une minute avant la fin chevauche', () => {
  assert.strictEqual(departsSeChevauchent(a, { debut: '2030-05-10T11:59:00Z', dureeMinutes: 60 }), true);
});

test('départ contenu ou contenant : chevauchement dans les deux sens', () => {
  const petit = { debut: '2030-05-10T09:00:00Z', dureeMinutes: 30 };
  assert.strictEqual(departsSeChevauchent(a, petit), true);
  assert.strictEqual(departsSeChevauchent(petit, a), true);
});

test('jour différent : pas de chevauchement', () => {
  assert.strictEqual(departsSeChevauchent(a, { debut: '2030-05-11T08:00:00Z', dureeMinutes: 240 }), false);
});

test('trouverChevauchement renvoie le départ en conflit', () => {
  const autre = { id: 2, debut: '2030-05-10T09:00:00Z', dureeMinutes: 60 };
  assert.strictEqual(trouverChevauchement(a, [{ id: 1, debut: '2030-05-12T08:00:00Z', dureeMinutes: 60 }, autre]), autre);
  assert.strictEqual(trouverChevauchement(a, []), undefined);
});

test('date passée et date égale à maintenant refusées, future acceptée', () => {
  const maintenant = new Date('2030-01-01T10:00:00Z');
  assert.strictEqual(estDatePassee('2029-12-31T10:00:00Z', maintenant), true);
  assert.strictEqual(estDatePassee('2030-01-01T10:00:00Z', maintenant), true);
  assert.strictEqual(estDatePassee('2030-01-01T10:01:00Z', maintenant), false);
});

test('avertissement chaleur : juillet 13h oui, juillet 16h non, mars 13h non', () => {
  assert.ok(avertissementChaleur('2030-07-10T12:00:00Z')); // 13h à Tunis
  assert.strictEqual(avertissementChaleur('2030-07-10T15:00:00Z'), null); // 16h à Tunis
  assert.strictEqual(avertissementChaleur('2030-07-10T10:59:00Z'), null); // 11h59 à Tunis
  assert.ok(avertissementChaleur('2030-07-10T11:00:00Z')); // 12h pile
  assert.strictEqual(avertissementChaleur('2030-03-10T12:00:00Z'), null);
});

test('places restantes : jamais négatif', () => {
  assert.strictEqual(placesRestantes(10, 3), 7);
  assert.strictEqual(placesRestantes(10), 10);
  assert.strictEqual(placesRestantes(2, 5), 0);
});

test('départ de 4h suivi d\'un départ d\'1 minute après la fin : pas de chevauchement dans les deux sens', () => {
  const suivant = { debut: '2030-05-10T12:01:00Z', dureeMinutes: 60 };
  assert.strictEqual(departsSeChevauchent(a, suivant), false);
  assert.strictEqual(departsSeChevauchent(suivant, a), false);
});

test('départ qui se termine exactement quand l\'autre commence : pas de chevauchement', () => {
  const avant = { debut: '2030-05-10T06:00:00Z', dureeMinutes: 120 };
  assert.strictEqual(departsSeChevauchent(a, avant), false);
});

test('deux départs au même instant : chevauchement', () => {
  assert.strictEqual(departsSeChevauchent(a, { ...a }), true);
});

test('trouverChevauchement ignore les départs qui se touchent seulement', () => {
  const touche = { id: 3, debut: '2030-05-10T12:00:00Z', dureeMinutes: 60 };
  assert.strictEqual(trouverChevauchement(a, [touche]), undefined);
});
