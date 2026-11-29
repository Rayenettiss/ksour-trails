const express = require('express');
const pool = require('../db/pool');
const { authentifier, exigerRole } = require('../middleware/auth');

const departs = require('./departs');

const router = express.Router();

const DIFFICULTES = ['facile', 'moyen', 'difficile'];

/**
 * @openapi
 * components:
 *   schemas:
 *     Etape:
 *       type: object
 *       description: Une étape du circuit, à une position donnée.
 *       properties:
 *         ordre: { type: integer, minimum: 1, example: 1 }
 *         ksar: { $ref: '#/components/schemas/Ksar' }
 *     Circuit:
 *       type: object
 *       properties:
 *         id: { type: integer, example: 1 }
 *         titre: { type: string, example: Boucle des ksour de Tataouine }
 *         description: { type: string, example: Trois ksour du Sud-Est en une demi-journée. }
 *         difficulte: { type: string, enum: [facile, moyen, difficile], example: moyen }
 *         prix_par_personne: { type: number, description: Prix en TND, example: 85 }
 *         duree_minutes: { type: integer, example: 240 }
 *         distance_km: { type: number, example: 42.5 }
 *         cree_le: { type: string, format: date-time }
 *         etapes:
 *           type: array
 *           description: Étapes triées par ordre, avec les infos du ksar.
 *           items: { $ref: '#/components/schemas/Etape' }
 *     CircuitInput:
 *       type: object
 *       required: [titre, ksour]
 *       properties:
 *         titre: { type: string, minLength: 2, example: Boucle des ksour de Tataouine }
 *         description: { type: string, example: Trois ksour du Sud-Est en une demi-journée. }
 *         difficulte: { type: string, enum: [facile, moyen, difficile], default: facile }
 *         prix_par_personne: { type: number, minimum: 0, default: 0, example: 85 }
 *         duree_minutes: { type: integer, minimum: 1, default: 60, example: 240 }
 *         distance_km: { type: number, minimum: 0, default: 0, example: 42.5 }
 *         ksour:
 *           type: array
 *           description: Ids des ksour dans l'ordre de visite (au moins 2, sans doublon).
 *           minItems: 2
 *           items: { type: integer }
 *           example: [3, 1, 2]
 */

// Un identifiant qui n'est pas un entier ne peut correspondre à aucun circuit.
router.param('id', (req, res, next, id) => {
  if (!/^\d+$/.test(id)) return res.status(404).json({ message: 'Circuit introuvable' });
  next();
});

// Valide le corps de la requête et renvoie la liste des erreurs trouvées.
function validate(body) {
  const errors = [];
  if (typeof body.titre !== 'string' || body.titre.trim().length < 2) {
    errors.push('titre est obligatoire (2 caractères minimum)');
  }
  if (body.difficulte != null && !DIFFICULTES.includes(body.difficulte)) {
    errors.push('difficulte doit être facile, moyen ou difficile');
  }
  if (body.prix_par_personne != null && !(body.prix_par_personne >= 0)) {
    errors.push('prix_par_personne doit être un nombre positif ou nul');
  }
  if (body.duree_minutes != null && !(Number.isInteger(body.duree_minutes) && body.duree_minutes > 0)) {
    errors.push('duree_minutes doit être un entier strictement positif');
  }
  if (body.distance_km != null && !(body.distance_km >= 0)) {
    errors.push('distance_km doit être un nombre positif ou nul');
  }
  // Règle métier : au moins 2 ksour, sans doublon.
  const ksour = body.ksour;
  if (!Array.isArray(ksour) || !ksour.every(Number.isInteger)) {
    errors.push('ksour doit être une liste ordonnée d\'identifiants de ksour');
  } else if (ksour.length < 2) {
    errors.push('un circuit doit contenir au moins 2 ksour');
  } else if (new Set(ksour).size !== ksour.length) {
    errors.push('un ksar ne peut apparaître qu\'une seule fois dans un circuit');
  }
  return errors;
}

// Requête commune : un circuit avec ses étapes (ordre + infos du ksar).
const SELECT_CIRCUITS = `
  SELECT c.*,
         COALESCE(json_agg(json_build_object('ordre', cs.ordre, 'ksar', to_jsonb(k))
                           ORDER BY cs.ordre) FILTER (WHERE cs.ksar_id IS NOT NULL), '[]') AS etapes
  FROM circuits c
  LEFT JOIN circuit_ksour cs ON cs.circuit_id = c.id
  LEFT JOIN ksour k ON k.id = cs.ksar_id`;

async function trouverCircuit(id) {
  const { rows } = await pool.query(`${SELECT_CIRCUITS} WHERE c.id = $1 GROUP BY c.id`, [id]);
  return rows[0];
}

// Enregistre les étapes d'un circuit dans l'ordre de la liste (ordre = position + 1).
async function enregistrerEtapes(client, circuitId, ksour) {
  await client.query('DELETE FROM circuit_ksour WHERE circuit_id = $1', [circuitId]);
  for (let i = 0; i < ksour.length; i++) {
    await client.query(
      'INSERT INTO circuit_ksour (circuit_id, ksar_id, ordre) VALUES ($1, $2, $3)',
      [circuitId, ksour[i], i + 1],
    );
  }
}

// Gère les erreurs PostgreSQL courantes lors de l'écriture d'un circuit.
function erreurEcriture(err, res) {
  if (err.code === '23503') return res.status(400).json({ message: 'Un des ksour indiqués n\'existe pas' });
  throw err;
}

/**
 * @openapi
 * /circuits:
 *   get:
 *     tags: [Circuits]
 *     summary: Lister les circuits
 *     description: Renvoie tous les circuits avec leurs étapes, filtrables par difficulté et par durée maximale.
 *     parameters:
 *       - in: query
 *         name: difficulte
 *         schema: { type: string, enum: [facile, moyen, difficile] }
 *         description: Ne garder que les circuits de cette difficulté
 *       - in: query
 *         name: duree_max
 *         schema: { type: integer }
 *         description: Durée maximale en minutes
 *         example: 300
 *     responses:
 *       200:
 *         description: Liste des circuits (vide si aucun ne correspond)
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Circuit' }
 */
router.get('/', async (req, res) => {
  const { difficulte, duree_max } = req.query;
  const { rows } = await pool.query(
    `${SELECT_CIRCUITS}
     WHERE ($1::text IS NULL OR c.difficulte = $1)
       AND ($2::int IS NULL OR c.duree_minutes <= $2)
     GROUP BY c.id ORDER BY c.titre`,
    [difficulte || null, duree_max ? Number(duree_max) : null],
  );
  res.json(rows);
});

/**
 * @openapi
 * /circuits/{id}:
 *   get:
 *     tags: [Circuits]
 *     summary: Détail d'un circuit
 *     description: Renvoie un circuit avec ses étapes dans l'ordre de visite, chaque étape contenant les infos du ksar.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *         description: Identifiant du circuit
 *     responses:
 *       200:
 *         description: Le circuit demandé
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Circuit' }
 *       404:
 *         description: Circuit introuvable
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *             example: { message: "Circuit introuvable" }
 */
router.get('/:id', async (req, res) => {
  const circuit = await trouverCircuit(req.params.id);
  if (!circuit) return res.status(404).json({ message: 'Circuit introuvable' });
  res.json(circuit);
});

/**
 * @openapi
 * /circuits/{id}/departs:
 *   get:
 *     tags: [Circuits]
 *     summary: Départs d'un circuit
 *     description: >
 *       Route publique. Liste les départs de ce circuit, triés par date, avec les places restantes
 *       (places_restantes) et un avertissement chaleur éventuel. Les départs annulés sont inclus (statut annule).
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *         description: Identifiant du circuit
 *     responses:
 *       200:
 *         description: Départs du circuit (liste vide s'il n'y en a pas)
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Depart' }
 *       404:
 *         description: Circuit introuvable
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 */
router.get('/:id/departs', async (req, res) => {
  const circuit = await pool.query('SELECT id FROM circuits WHERE id = $1', [req.params.id]);
  if (circuit.rows.length === 0) return res.status(404).json({ message: 'Circuit introuvable' });
  const { rows } = await pool.query(`${departs.SELECT_DEPART} WHERE d.circuit_id = $1 ORDER BY d.date_heure`, [
    req.params.id,
  ]);
  res.json(rows.map(departs.enrichir));
});

/**
 * @openapi
 * /circuits:
 *   post:
 *     tags: [Circuits]
 *     security:
 *       - bearerAuth: []
 *     summary: Créer un circuit
 *     description: >
 *       Crée un circuit avec une liste ordonnée d'ids de ksour. Règle métier : au moins 2 ksour,
 *       sans doublon, et chaque ksar doit exister.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CircuitInput' }
 *           example:
 *             titre: Boucle des ksour de Tataouine
 *             description: Trois ksour du Sud-Est en une demi-journée.
 *             difficulte: moyen
 *             prix_par_personne: 85
 *             duree_minutes: 240
 *             distance_km: 42.5
 *             ksour: [3, 1, 2]
 *     responses:
 *       401:
 *         description: Jeton absent ou invalide
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       403:
 *         description: Réservé au rôle admin
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       201:
 *         description: Circuit créé, avec ses étapes
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Circuit' }
 *       400:
 *         description: Données invalides (titre manquant, moins de 2 ksour, doublon, ksar inexistant)
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *             example: { message: un circuit doit contenir au moins 2 ksour }
 */
router.post('/', authentifier, exigerRole('admin'), async (req, res) => {
  const errors = validate(req.body);
  if (errors.length) return res.status(400).json({ message: errors.join(', ') });
  const { titre, description = '', difficulte = 'facile', prix_par_personne = 0, duree_minutes = 60, distance_km = 0, ksour } = req.body;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(
      `INSERT INTO circuits (titre, description, difficulte, prix_par_personne, duree_minutes, distance_km)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [titre.trim(), description, difficulte, prix_par_personne, duree_minutes, distance_km],
    );
    await enregistrerEtapes(client, rows[0].id, ksour);
    await client.query('COMMIT');
    res.status(201).json(await trouverCircuit(rows[0].id));
  } catch (err) {
    await client.query('ROLLBACK');
    erreurEcriture(err, res);
  } finally {
    client.release();
  }
});

/**
 * @openapi
 * /circuits/{id}:
 *   put:
 *     tags: [Circuits]
 *     security:
 *       - bearerAuth: []
 *     summary: Modifier un circuit
 *     description: Remplace les informations du circuit et toutes ses étapes. Mêmes règles que la création.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *         description: Identifiant du circuit
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CircuitInput' }
 *           example:
 *             titre: Boucle des ksour de Tataouine
 *             difficulte: facile
 *             prix_par_personne: 70
 *             duree_minutes: 180
 *             distance_km: 30
 *             ksour: [2, 3]
 *     responses:
 *       401:
 *         description: Jeton absent ou invalide
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       403:
 *         description: Réservé au rôle admin
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       200:
 *         description: Circuit modifié, avec ses nouvelles étapes
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Circuit' }
 *       400:
 *         description: Données invalides (moins de 2 ksour, doublon, ksar inexistant...)
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *             example: { message: un ksar ne peut apparaître qu'une seule fois dans un circuit }
 *       404:
 *         description: Circuit introuvable
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *             example: { message: "Circuit introuvable" }
 */
router.put('/:id', authentifier, exigerRole('admin'), async (req, res) => {
  const errors = validate(req.body);
  if (errors.length) return res.status(400).json({ message: errors.join(', ') });
  const { titre, description = '', difficulte = 'facile', prix_par_personne = 0, duree_minutes = 60, distance_km = 0, ksour } = req.body;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rowCount } = await client.query(
      `UPDATE circuits SET titre = $1, description = $2, difficulte = $3,
              prix_par_personne = $4, duree_minutes = $5, distance_km = $6
       WHERE id = $7`,
      [titre.trim(), description, difficulte, prix_par_personne, duree_minutes, distance_km, req.params.id],
    );
    if (rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Circuit introuvable' });
    }
    await enregistrerEtapes(client, req.params.id, ksour);
    await client.query('COMMIT');
    res.json(await trouverCircuit(req.params.id));
  } catch (err) {
    await client.query('ROLLBACK');
    erreurEcriture(err, res);
  } finally {
    client.release();
  }
});

/**
 * @openapi
 * /circuits/{id}:
 *   delete:
 *     tags: [Circuits]
 *     security:
 *       - bearerAuth: []
 *     summary: Supprimer un circuit
 *     description: Supprime le circuit et ses étapes. Les ksour eux-mêmes ne sont pas supprimés.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *         description: Identifiant du circuit
 *     responses:
 *       401:
 *         description: Jeton absent ou invalide
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       403:
 *         description: Réservé au rôle admin
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       204:
 *         description: Circuit supprimé
 *       404:
 *         description: Circuit introuvable
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *             example: { message: "Circuit introuvable" }
 */
router.delete('/:id', authentifier, exigerRole('admin'), async (req, res) => {
  const { rowCount } = await pool.query('DELETE FROM circuits WHERE id = $1', [req.params.id]);
  if (rowCount === 0) return res.status(404).json({ message: 'Circuit introuvable' });
  res.status(204).end();
});

module.exports = router;
