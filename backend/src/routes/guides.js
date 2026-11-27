const express = require('express');
const pool = require('../db/pool');
const { authentifier, exigerRole } = require('../middleware/auth');

const router = express.Router();

// Requête commune : un guide avec le nom et l'email de son compte.
const SELECT_GUIDE = `
  SELECT g.id, g.utilisateur_id, u.nom, u.email, u.telephone, g.bio, g.langues, g.actif
  FROM guides g JOIN utilisateurs u ON u.id = g.utilisateur_id`;

/**
 * @openapi
 * components:
 *   schemas:
 *     Guide:
 *       type: object
 *       properties:
 *         id: { type: integer, example: 1 }
 *         utilisateur_id: { type: integer, example: 4 }
 *         nom: { type: string, example: Mohamed Ben Ali }
 *         email: { type: string, example: mohamed.guide@exemple.tn }
 *         telephone: { type: string, example: "+216 98 765 432" }
 *         bio: { type: string, example: Guide à Tataouine depuis 10 ans, spécialiste des ksour. }
 *         langues: { type: array, items: { type: string }, example: [français, arabe, anglais] }
 *         actif: { type: boolean, example: true }
 *     GuideInput:
 *       type: object
 *       required: [utilisateur_id]
 *       properties:
 *         utilisateur_id: { type: integer, description: Compte existant à transformer en guide (création seulement), example: 4 }
 *         bio: { type: string, example: Guide à Tataouine depuis 10 ans. }
 *         langues: { type: array, items: { type: string }, example: [français, arabe] }
 *         actif: { type: boolean, default: true }
 */

// Un identifiant qui n'est pas un entier ne peut correspondre à aucun guide.
router.param('id', (req, res, next, id) => {
  if (!/^\d+$/.test(id)) return res.status(404).json({ message: 'Guide introuvable' });
  next();
});

// Valide le corps de la requête (creation = true : utilisateur_id obligatoire).
function validate(body, creation) {
  const errors = [];
  if (creation && !Number.isInteger(body.utilisateur_id)) {
    errors.push('utilisateur_id est obligatoire (entier)');
  }
  if (body.bio != null && typeof body.bio !== 'string') errors.push('bio doit être un texte');
  if (body.langues != null) {
    const ok = Array.isArray(body.langues) && body.langues.every((l) => typeof l === 'string');
    if (!ok) errors.push('langues doit être une liste de textes');
  }
  if (body.actif != null && typeof body.actif !== 'boolean') errors.push('actif doit être un booléen');
  return errors;
}

/**
 * @openapi
 * /guides:
 *   get:
 *     tags: [Guides]
 *     summary: Lister les guides actifs
 *     description: Route publique. Renvoie seulement les guides actifs, triés par nom.
 *     responses:
 *       200:
 *         description: Liste des guides actifs
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Guide' }
 */
router.get('/', async (req, res) => {
  const { rows } = await pool.query(`${SELECT_GUIDE} WHERE g.actif ORDER BY u.nom`);
  res.json(rows);
});

/**
 * @openapi
 * /guides/tous:
 *   get:
 *     tags: [Guides]
 *     summary: Lister tous les guides (actifs et inactifs)
 *     description: Réservé à l'admin, pour activer ou désactiver les comptes guide.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste complète des guides
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Guide' }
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
 */
router.get('/tous', authentifier, exigerRole('admin'), async (req, res) => {
  const { rows } = await pool.query(`${SELECT_GUIDE} ORDER BY u.nom`);
  res.json(rows);
});

/**
 * @openapi
 * /guides/{id}:
 *   get:
 *     tags: [Guides]
 *     summary: Détail d'un guide actif
 *     description: Route publique. Un guide inactif est introuvable (404).
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Le guide demandé
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Guide' }
 *       404:
 *         description: Guide introuvable ou inactif
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 */
router.get('/:id', async (req, res) => {
  const { rows } = await pool.query(`${SELECT_GUIDE} WHERE g.id = $1 AND g.actif`, [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ message: 'Guide introuvable' });
  res.json(rows[0]);
});

/**
 * @openapi
 * /guides:
 *   post:
 *     tags: [Guides]
 *     summary: Créer un guide
 *     description: Réservé à l'admin. Transforme un compte existant en guide (son rôle devient guide).
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/GuideInput' }
 *     responses:
 *       201:
 *         description: Guide créé
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Guide' }
 *       400:
 *         description: Données invalides ou compte inexistant
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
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
 *       409:
 *         description: Ce compte est déjà guide
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 */
router.post('/', authentifier, exigerRole('admin'), async (req, res) => {
  const errors = validate(req.body, true);
  if (errors.length > 0) return res.status(400).json({ message: errors.join(' ; ') });

  const { utilisateur_id, bio = '', langues = [], actif = true } = req.body;
  const user = await pool.query('SELECT id, role FROM utilisateurs WHERE id = $1', [utilisateur_id]);
  if (user.rows.length === 0) return res.status(400).json({ message: 'utilisateur_id inconnu' });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(
      `INSERT INTO guides (utilisateur_id, bio, langues, actif) VALUES ($1,$2,$3,$4) RETURNING id`,
      [utilisateur_id, bio, langues, actif],
    );
    // Un admin garde son rôle ; un voyageur devient guide.
    await client.query(`UPDATE utilisateurs SET role = 'guide' WHERE id = $1 AND role = 'voyageur'`, [
      utilisateur_id,
    ]);
    await client.query('COMMIT');
    const guide = await pool.query(`${SELECT_GUIDE} WHERE g.id = $1`, [rows[0].id]);
    res.status(201).json(guide.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23505') return res.status(409).json({ message: 'Ce compte est déjà guide' });
    throw err;
  } finally {
    client.release();
  }
});

/**
 * @openapi
 * /guides/{id}:
 *   put:
 *     tags: [Guides]
 *     summary: Modifier un guide
 *     description: Réservé à l'admin. Modifie bio, langues et actif ; les champs absents sont conservés.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/GuideInput' }
 *     responses:
 *       200:
 *         description: Guide modifié
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Guide' }
 *       400:
 *         description: Données invalides
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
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
 *       404:
 *         description: Guide introuvable
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 */
router.put('/:id', authentifier, exigerRole('admin'), async (req, res) => {
  const errors = validate(req.body, false);
  if (errors.length > 0) return res.status(400).json({ message: errors.join(' ; ') });

  const { bio, langues, actif } = req.body;
  const { rowCount } = await pool.query(
    `UPDATE guides SET bio = COALESCE($1, bio), langues = COALESCE($2, langues), actif = COALESCE($3, actif)
     WHERE id = $4`,
    [bio ?? null, langues ?? null, actif ?? null, req.params.id],
  );
  if (rowCount === 0) return res.status(404).json({ message: 'Guide introuvable' });
  const { rows } = await pool.query(`${SELECT_GUIDE} WHERE g.id = $1`, [req.params.id]);
  res.json(rows[0]);
});

/**
 * @openapi
 * /guides/{id}:
 *   delete:
 *     tags: [Guides]
 *     summary: Supprimer un guide
 *     description: Réservé à l'admin. Le compte redevient voyageur (sauf s'il est admin).
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       204:
 *         description: Guide supprimé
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
 *       404:
 *         description: Guide introuvable
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 */
router.delete('/:id', authentifier, exigerRole('admin'), async (req, res) => {
  const { rows } = await pool.query('DELETE FROM guides WHERE id = $1 RETURNING utilisateur_id', [
    req.params.id,
  ]);
  if (rows.length === 0) return res.status(404).json({ message: 'Guide introuvable' });
  await pool.query(`UPDATE utilisateurs SET role = 'voyageur' WHERE id = $1 AND role = 'guide'`, [
    rows[0].utilisateur_id,
  ]);
  res.status(204).end();
});

module.exports = router;
