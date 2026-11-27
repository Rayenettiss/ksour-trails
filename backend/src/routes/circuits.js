const express = require('express');
const pool = require('../db/pool');

const router = express.Router();

const DIFFICULTES = ['facile', 'moyen', 'difficile'];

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

// GET /circuits : liste, avec filtres ?difficulte= et ?duree_max= (minutes)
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

// GET /circuits/:id : un circuit avec ses étapes
router.get('/:id', async (req, res) => {
  const circuit = await trouverCircuit(req.params.id);
  if (!circuit) return res.status(404).json({ message: 'Circuit introuvable' });
  res.json(circuit);
});

// POST /circuits : crée un circuit et ses étapes
router.post('/', async (req, res) => {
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

// PUT /circuits/:id : modifie un circuit et remplace ses étapes
router.put('/:id', async (req, res) => {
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

// DELETE /circuits/:id : supprime un circuit (ses étapes partent avec lui)
router.delete('/:id', async (req, res) => {
  const { rowCount } = await pool.query('DELETE FROM circuits WHERE id = $1', [req.params.id]);
  if (rowCount === 0) return res.status(404).json({ message: 'Circuit introuvable' });
  res.status(204).end();
});

module.exports = router;
