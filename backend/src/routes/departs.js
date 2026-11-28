const express = require('express');
const pool = require('../db/pool');
const { authentifier, exigerRole } = require('../middleware/auth');
const { trouverChevauchement, estDatePassee, avertissementChaleur } = require('../rules/departs');

const router = express.Router();

const STATUTS = ['ouvert', 'complet', 'annule'];

// Nombre de personnes déjà réservées sur un départ : somme des réservations actives
// (en attente ou confirmées ; les annulées et refusées libèrent leurs places).
const PLACES_RESERVEES = `(SELECT COALESCE(SUM(r.nb_personnes), 0) FROM reservations r
   WHERE r.depart_id = d.id AND r.statut IN ('en_attente', 'confirmee'))`;

// Requête commune : un départ avec son circuit, son guide et ses places restantes.
const SELECT_DEPART = `
  SELECT d.id, d.circuit_id, c.titre AS circuit_titre, c.duree_minutes,
         d.guide_id, u.nom AS guide_nom, d.date_heure, d.places_max,
         GREATEST(0, d.places_max - ${PLACES_RESERVEES})::int AS places_restantes,
         d.statut, d.cree_le
  FROM departs d
  JOIN circuits c ON c.id = d.circuit_id
  JOIN guides g ON g.id = d.guide_id
  JOIN utilisateurs u ON u.id = g.utilisateur_id`;

/**
 * @openapi
 * components:
 *   schemas:
 *     Depart:
 *       type: object
 *       properties:
 *         id: { type: integer, example: 1 }
 *         circuit_id: { type: integer, example: 1 }
 *         circuit_titre: { type: string, example: Boucle des ksour de Tataouine }
 *         duree_minutes: { type: integer, description: Durée du circuit, example: 240 }
 *         guide_id: { type: integer, example: 1 }
 *         guide_nom: { type: string, example: Mohamed Ben Ali }
 *         date_heure: { type: string, format: date-time, example: "2030-05-10T08:00:00.000Z" }
 *         places_max: { type: integer, example: 12 }
 *         places_restantes: { type: integer, example: 12 }
 *         statut: { type: string, enum: [ouvert, complet, annule], example: ouvert }
 *         cree_le: { type: string, format: date-time }
 *         avertissement:
 *           type: string
 *           nullable: true
 *           description: Avertissement non bloquant (départ entre 12h et 16h en juin, juillet ou août).
 *           example: "Départ entre 12h et 16h en été : forte chaleur, prévoir eau et protection."
 *     DepartInput:
 *       type: object
 *       required: [circuit_id, date_heure, places_max]
 *       properties:
 *         circuit_id: { type: integer, example: 1 }
 *         guide_id:
 *           type: integer
 *           description: Obligatoire pour l'admin. Pour un guide, doit être son propre profil (ou être omis).
 *           example: 1
 *         date_heure: { type: string, format: date-time, description: Doit être dans le futur, example: "2030-05-10T08:00:00Z" }
 *         places_max: { type: integer, minimum: 1, example: 12 }
 *         statut: { type: string, enum: [ouvert, complet, annule], default: ouvert }
 */

// Un identifiant qui n'est pas un entier ne peut correspondre à aucun départ.
router.param('id', (req, res, next, id) => {
  if (!/^\d+$/.test(id)) return res.status(404).json({ message: 'Départ introuvable' });
  next();
});

// Ajoute l'avertissement chaleur (non bloquant) à une ligne de départ.
function enrichir(depart) {
  return { ...depart, avertissement: avertissementChaleur(depart.date_heure) };
}

// Valide le corps (déjà fusionné avec l'existant pour une modification).
function validate(body) {
  const errors = [];
  if (!Number.isInteger(body.circuit_id)) errors.push('circuit_id est obligatoire (entier)');
  if (body.guide_id != null && !Number.isInteger(body.guide_id)) errors.push('guide_id doit être un entier');
  if (typeof body.date_heure !== 'string' && !(body.date_heure instanceof Date)) {
    errors.push('date_heure est obligatoire (date ISO 8601)');
  } else if (Number.isNaN(new Date(body.date_heure).getTime())) {
    errors.push('date_heure n\'est pas une date valide');
  }
  if (!(Number.isInteger(body.places_max) && body.places_max > 0)) {
    errors.push('places_max doit être un entier strictement positif');
  }
  if (body.statut != null && !STATUTS.includes(body.statut)) {
    errors.push(`statut doit valoir : ${STATUTS.join(', ')}`);
  }
  return errors;
}

// Profil guide du compte connecté (ou undefined).
async function profilGuide(utilisateurId) {
  const { rows } = await pool.query('SELECT id, actif FROM guides WHERE utilisateur_id = $1', [utilisateurId]);
  return rows[0];
}

// Vérifie le circuit, le guide et le chevauchement dans la transaction du client
// (le guide est verrouillé pour que deux créations simultanées ne se chevauchent pas).
// Renvoie { status, message } en cas d'échec, ou null si tout est bon.
async function verifierCreneau(client, { guideId, circuitId, dateHeure, ignorerDepartId = null }) {
  const guide = await client.query('SELECT id FROM guides WHERE id = $1 FOR UPDATE', [guideId]);
  if (guide.rows.length === 0) return { status: 400, message: 'guide_id inconnu' };
  const circuit = await client.query('SELECT duree_minutes FROM circuits WHERE id = $1', [circuitId]);
  if (circuit.rows.length === 0) return { status: 400, message: 'circuit_id inconnu' };

  // Départs actifs du guide, avec la durée de leur circuit.
  const { rows } = await client.query(
    `SELECT d.id, d.date_heure AS debut, c.duree_minutes AS "dureeMinutes"
     FROM departs d JOIN circuits c ON c.id = d.circuit_id
     WHERE d.guide_id = $1 AND d.statut <> 'annule' AND ($2::int IS NULL OR d.id <> $2)`,
    [guideId, ignorerDepartId],
  );
  const nouveau = { debut: dateHeure, dureeMinutes: circuit.rows[0].duree_minutes };
  const conflit = trouverChevauchement(nouveau, rows);
  if (conflit) {
    return { status: 409, message: `Ce guide a déjà un départ qui se chevauche (départ n° ${conflit.id})` };
  }
  return null;
}

/**
 * @openapi
 * /departs:
 *   get:
 *     tags: [Départs]
 *     summary: Lister les départs
 *     description: Route publique. Triés par date. Chaque départ indique ses places restantes et, si besoin, un avertissement chaleur.
 *     parameters:
 *       - in: query
 *         name: guide_id
 *         schema: { type: integer }
 *         description: Garder seulement les départs de ce guide
 *       - in: query
 *         name: circuit_id
 *         schema: { type: integer }
 *         description: Garder seulement les départs de ce circuit
 *     responses:
 *       200:
 *         description: Liste des départs
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Depart' }
 */
router.get('/', async (req, res) => {
  const guideId = /^\d+$/.test(req.query.guide_id || '') ? Number(req.query.guide_id) : null;
  const circuitId = /^\d+$/.test(req.query.circuit_id || '') ? Number(req.query.circuit_id) : null;
  const { rows } = await pool.query(
    `${SELECT_DEPART}
     WHERE ($1::int IS NULL OR d.guide_id = $1) AND ($2::int IS NULL OR d.circuit_id = $2)
     ORDER BY d.date_heure`,
    [guideId, circuitId],
  );
  res.json(rows.map(enrichir));
});

/**
 * @openapi
 * /departs/{id}:
 *   get:
 *     tags: [Départs]
 *     summary: Détail d'un départ
 *     description: Route publique, avec les places restantes.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Le départ demandé
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Depart' }
 *       404:
 *         description: Départ introuvable
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 */
router.get('/:id', async (req, res) => {
  const { rows } = await pool.query(`${SELECT_DEPART} WHERE d.id = $1`, [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ message: 'Départ introuvable' });
  res.json(enrichir(rows[0]));
});

/**
 * @openapi
 * /departs:
 *   post:
 *     tags: [Départs]
 *     summary: Créer un départ
 *     description: >
 *       Réservé au guide et à l'admin. Un guide crée seulement ses propres départs (son guide_id est celui
 *       de son profil ; viser un autre guide donne 403). L'admin doit fournir guide_id.
 *       Règles : date dans le futur (400) ; refusé avec 409 si le guide a déjà un départ à ce moment
 *       (durée prise dans le circuit). Un avertissement non bloquant est renvoyé pour un départ entre 12h
 *       et 16h en juin, juillet ou août.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/DepartInput' }
 *           example:
 *             circuit_id: 1
 *             date_heure: "2030-05-10T08:00:00Z"
 *             places_max: 12
 *     responses:
 *       201:
 *         description: Départ créé
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Depart' }
 *       400:
 *         description: Données invalides, date passée, circuit ou guide inconnu
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       401:
 *         description: Jeton absent ou invalide
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       403:
 *         description: Rôle non autorisé, ou guide qui vise le départ d'un autre guide
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       409:
 *         description: Le guide a déjà un départ qui se chevauche
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 */
router.post('/', authentifier, exigerRole('guide', 'admin'), async (req, res) => {
  req.body = req.body ?? {};
  const errors = validate(req.body);
  if (req.utilisateur.role === 'admin' && !Number.isInteger(req.body.guide_id)) {
    errors.push('guide_id est obligatoire pour un admin (entier)');
  }
  if (errors.length > 0) return res.status(400).json({ message: errors.join(' ; ') });

  let guideId = req.body.guide_id;
  if (req.utilisateur.role === 'guide') {
    const profil = await profilGuide(req.utilisateur.id);
    if (!profil) return res.status(403).json({ message: 'Aucun profil guide pour ce compte' });
    if (guideId != null && guideId !== profil.id) {
      return res.status(403).json({ message: 'Vous ne pouvez créer que vos propres départs' });
    }
    guideId = profil.id;
  }
  if (estDatePassee(req.body.date_heure)) {
    return res.status(400).json({ message: 'La date du départ doit être dans le futur' });
  }

  const { circuit_id, date_heure, places_max, statut = 'ouvert' } = req.body;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const echec = await verifierCreneau(client, { guideId, circuitId: circuit_id, dateHeure: date_heure });
    if (echec) {
      await client.query('ROLLBACK');
      return res.status(echec.status).json({ message: echec.message });
    }
    const { rows } = await client.query(
      `INSERT INTO departs (circuit_id, guide_id, date_heure, places_max, statut)
       VALUES ($1,$2,$3,$4,$5) RETURNING id`,
      [circuit_id, guideId, date_heure, places_max, statut],
    );
    await client.query('COMMIT');
    const depart = await pool.query(`${SELECT_DEPART} WHERE d.id = $1`, [rows[0].id]);
    res.status(201).json(enrichir(depart.rows[0]));
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
});

/**
 * @openapi
 * /departs/{id}:
 *   put:
 *     tags: [Départs]
 *     summary: Modifier un départ
 *     description: >
 *       Réservé au guide propriétaire et à l'admin. Les champs absents sont conservés. Un guide ne peut pas
 *       changer le guide_id ni modifier le départ d'un autre (403). Si la date ou le circuit change : date dans
 *       le futur (400) et refus avec 409 en cas de chevauchement avec un autre départ du guide.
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
 *           schema: { $ref: '#/components/schemas/DepartInput' }
 *           example:
 *             date_heure: "2030-05-11T08:00:00Z"
 *             places_max: 10
 *     responses:
 *       200:
 *         description: Départ modifié
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Depart' }
 *       400:
 *         description: Données invalides, date passée, circuit ou guide inconnu
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       401:
 *         description: Jeton absent ou invalide
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       403:
 *         description: Rôle non autorisé ou départ d'un autre guide
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       404:
 *         description: Départ introuvable
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       409:
 *         description: Le guide a déjà un départ qui se chevauche
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 */
router.put('/:id', authentifier, exigerRole('guide', 'admin'), async (req, res) => {
  const existant = await pool.query('SELECT * FROM departs WHERE id = $1', [req.params.id]);
  if (existant.rows.length === 0) return res.status(404).json({ message: 'Départ introuvable' });
  const actuel = existant.rows[0];
  req.body = req.body ?? {};

  if (req.utilisateur.role === 'guide') {
    const profil = await profilGuide(req.utilisateur.id);
    if (!profil || profil.id !== actuel.guide_id) {
      return res.status(403).json({ message: 'Vous ne pouvez modifier que vos propres départs' });
    }
    if (req.body.guide_id != null && req.body.guide_id !== profil.id) {
      return res.status(403).json({ message: 'Vous ne pouvez pas confier votre départ à un autre guide' });
    }
  }

  // Les champs absents gardent leur valeur actuelle.
  const fusion = {
    circuit_id: req.body.circuit_id ?? actuel.circuit_id,
    guide_id: req.body.guide_id ?? actuel.guide_id,
    date_heure: req.body.date_heure ?? actuel.date_heure,
    places_max: req.body.places_max ?? actuel.places_max,
    statut: req.body.statut ?? actuel.statut,
  };
  const errors = validate(fusion);
  if (errors.length > 0) return res.status(400).json({ message: errors.join(' ; ') });

  const dateChangee = new Date(fusion.date_heure).getTime() !== new Date(actuel.date_heure).getTime();
  if (dateChangee && estDatePassee(fusion.date_heure)) {
    return res.status(400).json({ message: 'La date du départ doit être dans le futur' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    if (fusion.statut !== 'annule') {
      const echec = await verifierCreneau(client, {
        guideId: fusion.guide_id,
        circuitId: fusion.circuit_id,
        dateHeure: fusion.date_heure,
        ignorerDepartId: actuel.id,
      });
      if (echec) {
        await client.query('ROLLBACK');
        return res.status(echec.status).json({ message: echec.message });
      }
    }
    await client.query(
      `UPDATE departs SET circuit_id = $1, guide_id = $2, date_heure = $3, places_max = $4, statut = $5
       WHERE id = $6`,
      [fusion.circuit_id, fusion.guide_id, fusion.date_heure, fusion.places_max, fusion.statut, actuel.id],
    );
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
  const { rows } = await pool.query(`${SELECT_DEPART} WHERE d.id = $1`, [actuel.id]);
  res.json(enrichir(rows[0]));
});

/**
 * @openapi
 * /departs/{id}:
 *   delete:
 *     tags: [Départs]
 *     summary: Supprimer un départ
 *     description: Réservé au guide propriétaire et à l'admin.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       204:
 *         description: Départ supprimé
 *       401:
 *         description: Jeton absent ou invalide
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       403:
 *         description: Rôle non autorisé ou départ d'un autre guide
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       404:
 *         description: Départ introuvable
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 */
router.delete('/:id', authentifier, exigerRole('guide', 'admin'), async (req, res) => {
  const existant = await pool.query('SELECT guide_id FROM departs WHERE id = $1', [req.params.id]);
  if (existant.rows.length === 0) return res.status(404).json({ message: 'Départ introuvable' });

  if (req.utilisateur.role === 'guide') {
    const profil = await profilGuide(req.utilisateur.id);
    if (!profil || profil.id !== existant.rows[0].guide_id) {
      return res.status(403).json({ message: 'Vous ne pouvez supprimer que vos propres départs' });
    }
  }
  await pool.query('DELETE FROM departs WHERE id = $1', [req.params.id]);
  res.status(204).end();
});

// Utilisé par routes/circuits.js pour GET /circuits/:id/departs.
router.SELECT_DEPART = SELECT_DEPART;
router.enrichir = enrichir;

module.exports = router;
