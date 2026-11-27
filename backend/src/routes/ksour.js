const express = require('express');
const pool = require('../db/pool');
const { authentifier, exigerRole } = require('../middleware/auth');

const router = express.Router();

/**
 * @openapi
 * components:
 *   schemas:
 *     Ksar:
 *       type: object
 *       properties:
 *         id: { type: integer, example: 1 }
 *         nom: { type: string, example: Ksar Ouled Soltane }
 *         description: { type: string, example: Ksar fortifié avec des ghorfas sur plusieurs étages. }
 *         latitude: { type: number, example: 32.8 }
 *         longitude: { type: number, example: 10.4 }
 *         photo_url: { type: string, example: https://exemple.tn/ksar.jpg }
 *         periode: { type: string, example: XVe siècle }
 *         ville: { type: string, example: Tataouine }
 *     KsarInput:
 *       type: object
 *       required: [nom]
 *       properties:
 *         nom: { type: string, example: Ksar Hadada }
 *         description: { type: string }
 *         latitude: { type: number, minimum: -90, maximum: 90 }
 *         longitude: { type: number, minimum: -180, maximum: 180 }
 *         photo_url: { type: string }
 *         periode: { type: string }
 *         ville: { type: string }
 */

// Valide le corps de la requête et renvoie la liste des erreurs trouvées.
function validate(body) {
  const errors = [];
  if (typeof body.nom !== 'string' || body.nom.trim().length < 2) {
    errors.push('nom est obligatoire (2 caractères minimum)');
  }
  if (body.latitude != null && !(body.latitude >= -90 && body.latitude <= 90)) {
    errors.push('latitude doit être entre -90 et 90');
  }
  if (body.longitude != null && !(body.longitude >= -180 && body.longitude <= 180)) {
    errors.push('longitude doit être entre -180 et 180');
  }
  return errors;
}

/**
 * @openapi
 * /ksour:
 *   get:
 *     tags: [Ksour]
 *     summary: Lister les ksour
 *     description: Renvoie tous les ksour, avec recherche optionnelle par nom et filtre par période.
 *     parameters:
 *       - in: query
 *         name: q
 *         schema: { type: string }
 *         description: Texte recherché dans le nom
 *       - in: query
 *         name: periode
 *         schema: { type: string }
 *         description: Période historique exacte
 *     responses:
 *       200:
 *         description: Liste des ksour
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Ksar' }
 */
router.get('/', async (req, res) => {
  const { q, periode } = req.query;
  const { rows } = await pool.query(
    `SELECT * FROM ksour
     WHERE ($1::text IS NULL OR nom ILIKE '%' || $1 || '%')
       AND ($2::text IS NULL OR periode = $2)
     ORDER BY nom`,
    [q || null, periode || null],
  );
  res.json(rows);
});

/**
 * @openapi
 * /ksour/{id}:
 *   get:
 *     tags: [Ksour]
 *     summary: Détail d'un ksar
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Le ksar demandé
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Ksar' }
 *       404:
 *         description: Ksar introuvable
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 */
router.get('/:id', async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM ksour WHERE id = $1', [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ message: 'Ksar introuvable' });
  res.json(rows[0]);
});

/**
 * @openapi
 * /ksour:
 *   post:
 *     tags: [Ksour]
 *     security:
 *       - bearerAuth: []
 *     summary: Créer un ksar
 *     description: Ajoute un ksar. Le nom doit être unique.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/KsarInput' }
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
 *         description: Ksar créé
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Ksar' }
 *       400:
 *         description: Données invalides
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       409:
 *         description: Un ksar porte déjà ce nom
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 */
router.post('/', authentifier, exigerRole('admin'), async (req, res) => {
  const errors = validate(req.body);
  if (errors.length) return res.status(400).json({ message: errors.join(', ') });
  const { nom, description = '', latitude, longitude, photo_url, periode, ville } = req.body;
  try {
    const { rows } = await pool.query(
      `INSERT INTO ksour (nom, description, latitude, longitude, photo_url, periode, ville)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [nom.trim(), description, latitude ?? null, longitude ?? null, photo_url ?? null, periode ?? null, ville ?? null],
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ message: 'Un ksar porte déjà ce nom' });
    throw err;
  }
});

/**
 * @openapi
 * /ksour/{id}:
 *   put:
 *     tags: [Ksour]
 *     security:
 *       - bearerAuth: []
 *     summary: Modifier un ksar
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/KsarInput' }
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
 *         description: Ksar modifié
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Ksar' }
 *       400:
 *         description: Données invalides
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       404:
 *         description: Ksar introuvable
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       409:
 *         description: Un autre ksar porte déjà ce nom
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 */
router.put('/:id', authentifier, exigerRole('admin'), async (req, res) => {
  const errors = validate(req.body);
  if (errors.length) return res.status(400).json({ message: errors.join(', ') });
  const { nom, description = '', latitude, longitude, photo_url, periode, ville } = req.body;
  try {
    const { rows } = await pool.query(
      `UPDATE ksour SET nom = $1, description = $2, latitude = $3, longitude = $4,
              photo_url = $5, periode = $6, ville = $7
       WHERE id = $8 RETURNING *`,
      [nom.trim(), description, latitude ?? null, longitude ?? null, photo_url ?? null, periode ?? null, ville ?? null, req.params.id],
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Ksar introuvable' });
    res.json(rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ message: 'Un autre ksar porte déjà ce nom' });
    throw err;
  }
});

/**
 * @openapi
 * /ksour/{id}:
 *   delete:
 *     tags: [Ksour]
 *     security:
 *       - bearerAuth: []
 *     summary: Supprimer un ksar
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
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
 *         description: Ksar supprimé
 *       404:
 *         description: Ksar introuvable
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       409:
 *         description: Ksar utilisé dans un circuit
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 */
router.delete('/:id', authentifier, exigerRole('admin'), async (req, res) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM ksour WHERE id = $1', [req.params.id]);
    if (rowCount === 0) return res.status(404).json({ message: 'Ksar introuvable' });
    res.status(204).end();
  } catch (err) {
    // Le ksar est utilisé comme étape d'un circuit
    if (err.code === '23503') return res.status(409).json({ message: 'Ce ksar est utilisé dans un circuit' });
    throw err;
  }
});

module.exports = router;
