const test = require('node:test');
const assert = require('node:assert');
const jwt = require('jsonwebtoken');
const { authentifier, exigerRole } = require('../../src/middleware/auth');

// Secret propre aux tests, défini ici : aucun secret dans le dépôt.
const SECRET_TEST = 'secret-de-test-uniquement';
const ancienSecret = process.env.JWT_SECRET;
test.before(() => { process.env.JWT_SECRET = SECRET_TEST; });
test.after(() => {
  if (ancienSecret === undefined) delete process.env.JWT_SECRET;
  else process.env.JWT_SECRET = ancienSecret;
});

// Faux res qui retient le code et le corps ; chaque test crée les siens.
function faireRes() {
  return {
    code: null,
    corps: null,
    status(c) { this.code = c; return this; },
    json(c) { this.corps = c; return this; },
  };
}

// Exécute un middleware et dit s'il a appelé next().
function lancer(middleware, req) {
  const res = faireRes();
  let suivant = false;
  middleware(req, res, () => { suivant = true; });
  return { res, suivant };
}

function jeton(payload, secret = SECRET_TEST, options = {}) {
  return jwt.sign(payload, secret, options);
}

test('sans en-tête Authorization : 401', () => {
  const { res, suivant } = lancer(authentifier, { headers: {} });
  assert.strictEqual(res.code, 401);
  assert.strictEqual(res.corps.message, 'Authentification requise');
  assert.strictEqual(suivant, false);
});

test('en-tête qui n\'est pas de type Bearer : 401', () => {
  const { res, suivant } = lancer(authentifier, { headers: { authorization: `Basic ${jeton({ id: 1, role: 'admin' })}` } });
  assert.strictEqual(res.code, 401);
  assert.strictEqual(suivant, false);
});

test('Bearer sans jeton : 401', () => {
  const { res, suivant } = lancer(authentifier, { headers: { authorization: 'Bearer' } });
  assert.strictEqual(res.code, 401);
  assert.strictEqual(suivant, false);
});

test('jeton invalide : 401', () => {
  const { res, suivant } = lancer(authentifier, { headers: { authorization: 'Bearer pas-un-jwt' } });
  assert.strictEqual(res.code, 401);
  assert.strictEqual(res.corps.message, 'Jeton invalide ou expiré');
  assert.strictEqual(suivant, false);
});

test('jeton signé avec un autre secret : 401', () => {
  const faux = jeton({ id: 1, role: 'admin' }, 'un-autre-secret');
  const { res, suivant } = lancer(authentifier, { headers: { authorization: `Bearer ${faux}` } });
  assert.strictEqual(res.code, 401);
  assert.strictEqual(suivant, false);
});

test('jeton expiré : 401', () => {
  const expire = jeton({ id: 1, role: 'voyageur' }, SECRET_TEST, { expiresIn: -10 });
  const { res, suivant } = lancer(authentifier, { headers: { authorization: `Bearer ${expire}` } });
  assert.strictEqual(res.code, 401);
  assert.strictEqual(suivant, false);
});

test('jeton valide : next() appelé et utilisateur placé dans la requête', () => {
  const req = { headers: { authorization: `Bearer ${jeton({ id: 7, role: 'guide' })}` } };
  const { res, suivant } = lancer(authentifier, req);
  assert.strictEqual(suivant, true);
  assert.strictEqual(res.code, null);
  assert.deepStrictEqual(req.utilisateur, { id: 7, role: 'guide' });
});

test('exigerRole : un voyageur sur une route admin reçoit 403', () => {
  const { res, suivant } = lancer(exigerRole('admin'), { utilisateur: { id: 2, role: 'voyageur' } });
  assert.strictEqual(res.code, 403);
  assert.strictEqual(res.corps.message, 'Accès refusé pour ce rôle');
  assert.strictEqual(suivant, false);
});

test('exigerRole : un admin sur une route admin passe', () => {
  const { res, suivant } = lancer(exigerRole('admin'), { utilisateur: { id: 1, role: 'admin' } });
  assert.strictEqual(suivant, true);
  assert.strictEqual(res.code, null);
});

test('exigerRole : plusieurs rôles autorisés, les autres refusés', () => {
  const garde = exigerRole('guide', 'admin');
  assert.strictEqual(lancer(garde, { utilisateur: { role: 'guide' } }).suivant, true);
  assert.strictEqual(lancer(garde, { utilisateur: { role: 'admin' } }).suivant, true);
  assert.strictEqual(lancer(garde, { utilisateur: { role: 'voyageur' } }).res.code, 403);
});

test('chaîne complète : jeton de voyageur accepté par authentifier puis refusé par exigerRole admin', () => {
  const req = { headers: { authorization: `Bearer ${jeton({ id: 2, role: 'voyageur' })}` } };
  assert.strictEqual(lancer(authentifier, req).suivant, true);
  assert.strictEqual(lancer(exigerRole('admin'), req).res.code, 403);
});
