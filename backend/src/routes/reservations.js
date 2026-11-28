const express = require('express');
const pool = require('../db/pool');
const { authentifier, exigerRole } = require('../middleware/auth');
const { estDatePassee } = require('../rules/departs');
const {
  estActive,
  capaciteSuffisante,
  messageCapacite,
  annulationPossible,
  statutDepart,
} = require('../rules/reservations');

const router = express.Router();

const STATUTS = ['en_attente', 'confirmee', 'refusee', 'annulee'];

// Requête commune : une réservation avec son départ, son circuit et son voyageur.
const SELECT_RESERVATION = `
  SELECT r.id, r.depart_id, r.voyageur_id, u.nom AS voyageur_nom,
         r.nb_personnes, r.statut, r.remarque, r.cree_le,
         d.guide_id, d.date_heure AS depart_date_heure, d.statut AS depart_statut,
         c.titre AS circuit_titre
  FROM reservations r
  JOIN departs d ON d.id = r.depart_id
  JOIN circuits c ON c.id = d.circuit_id
  JOIN utilisateurs u ON u.id = r.voyageur_id`;

/**
 * @openapi
 * components:
 *   schemas:
 *     Reservation:
 *       type: object
 *       properties:
 *         id: { type: integer, example: 1 }
 *         depart_id: { type: integer, example: 1 }
 *         voyageur_id: { type: integer, example: 4 }
 *         voyageur_nom: { type: string, example: Sarra Trabelsi }
 *         nb_personnes: { type: integer, example: 3 }
 *         statut: { type: string, enum: [en_attente, confirmee, refusee, annulee], example: en_attente }
 *         remarque: { type: string, example: "Une personne se déplace difficilement." }
 *         cree_le: { type: string, format: date-time }
 *         guide_id: { type: integer, description: Guide du départ, example: 1 }
 *         depart_date_heure: { type: string, format: date-time, example: "2030-05-10T08:00:00.000Z" }
 *         depart_statut: { type: string, enum: [ouvert, complet, annule], example: ouvert }
 *         circuit_titre: { type: string, example: Boucle des ksour de Tataouine }
 *     ReservationInput:
 *       type: object
 *       properties:
 *         depart_id:
 *           type: integer
 *           description: Obligatoire à la création, ignoré à la modification.
 *           example: 1
 *         nb_personnes: { type: integer, minimum: 1, example: 3 }
 *         remarque: { type: string, maxLength: 500, example: "Une personne se déplace difficilement." }
 *         statut:
 *           type: string
 *           enum: [en_attente, confirmee, refusee, annulee]
 *           description: >
 *             Modification seulement. Le guide du départ peut mettre confirmee ou refusee ; l'admin peut tout
 *             mettre ; le voyageur n'a pas le droit de changer le statut (il annule avec PATCH /reservations/{id}/annuler).
 *           example: confirmee
 */

// Un identifiant qui n'est pas un entier ne peut correspondre à aucune réservation.
router.param('id', (req, res, next, id) => {
  if (!/^\d+$/.test(id)) return res.status(404).json({ message: 'Réservation introuvable' });
  next();
});

// Valide nb_personnes et remarque (communs à la création et à la modification).
function validerChamps(body) {
  const errors = [];
  if (!(Number.isInteger(body.nb_personnes) && body.nb_personnes > 0)) {
    errors.push('nb_personnes doit être un entier strictement positif');
  }
  if (body.remarque != null && (typeof body.remarque !== 'string' || body.remarque.length > 500)) {
    errors.push('remarque doit être un texte de 500 caractères au maximum');
  }
  return errors;
}

// Profil guide du compte connecté (ou undefined).
async function profilGuide(utilisateurId) {
  const { rows } = await pool.query('SELECT id FROM guides WHERE utilisateur_id = $1', [utilisateurId]);
  return rows[0];
}

// L'utilisateur a-t-il le droit de voir cette réservation ? (propriétaire, guide du départ, admin)
async function peutVoir(utilisateur, reservation) {
  if (utilisateur.role === 'admin') return true;
  if (utilisateur.role === 'voyageur') return reservation.voyageur_id === utilisateur.id;
  if (utilisateur.role === 'guide') {
    const profil = await profilGuide(utilisateur.id);
    return Boolean(profil) && profil.id === reservation.guide_id;
  }
  return false;
}

// Verrouille le départ (les réservations simultanées attendent leur tour).
async function verrouillerDepart(client, departId) {
  const { rows } = await client.query(
    'SELECT id, date_heure, places_max, statut FROM departs WHERE id = $1 FOR UPDATE',
    [departId],
  );
  return rows[0];
}

// Personnes déjà réservées (réservations actives), éventuellement sans compter une réservation.
async function personnesActives(client, departId, ignorerId = null) {
  const { rows } = await client.query(
    `SELECT COALESCE(SUM(nb_personnes), 0)::int AS total FROM reservations
     WHERE depart_id = $1 AND statut IN ('en_attente', 'confirmee') AND ($2::int IS NULL OR id <> $2)`,
    [departId, ignorerId],
  );
  return rows[0].total;
}

// Remet le statut du départ à jour : complet quand les places sont prises, ouvert sinon.
async function majStatutDepart(client, depart) {
  const total = await personnesActives(client, depart.id);
  const statut = statutDepart(depart.statut, depart.places_max, total);
  if (statut !== depart.statut) {
    await client.query('UPDATE departs SET statut = $1 WHERE id = $2', [statut, depart.id]);
  }
}

async function chargerReservation(id) {
  const { rows } = await pool.query(`${SELECT_RESERVATION} WHERE r.id = $1`, [id]);
  return rows[0];
}

/**
 * @openapi
 * /reservations:
 *   get:
 *     tags: [Réservations]
 *     summary: Lister les réservations visibles par l'utilisateur
 *     description: >
 *       Un voyageur voit seulement ses réservations ; un guide voit celles de ses départs ; l'admin les voit toutes.
 *       Les plus récentes d'abord.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: depart_id
 *         schema: { type: integer }
 *         description: Garder seulement les réservations de ce départ
 *       - in: query
 *         name: statut
 *         schema: { type: string, enum: [en_attente, confirmee, refusee, annulee] }
 *         description: Garder seulement ce statut
 *     responses:
 *       200:
 *         description: Liste des réservations
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Reservation' }
 *       401:
 *         description: Jeton absent ou invalide
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       403:
 *         description: Compte guide sans profil guide
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 */
router.get('/', authentifier, async (req, res) => {
  let voyageurId = null;
  let guideId = null;
  if (req.utilisateur.role === 'voyageur') {
    voyageurId = req.utilisateur.id;
  } else if (req.utilisateur.role === 'guide') {
    const profil = await profilGuide(req.utilisateur.id);
    if (!profil) return res.status(403).json({ message: 'Aucun profil guide pour ce compte' });
    guideId = profil.id;
  }
  const departId = /^\d+$/.test(req.query.depart_id || '') ? Number(req.query.depart_id) : null;
  const statut = STATUTS.includes(req.query.statut) ? req.query.statut : null;
  const { rows } = await pool.query(
    `${SELECT_RESERVATION}
     WHERE ($1::int IS NULL OR r.voyageur_id = $1) AND ($2::int IS NULL OR d.guide_id = $2)
       AND ($3::int IS NULL OR r.depart_id = $3) AND ($4::text IS NULL OR r.statut = $4)
     ORDER BY r.cree_le DESC, r.id DESC`,
    [voyageurId, guideId, departId, statut],
  );
  res.json(rows);
});

/**
 * @openapi
 * /reservations/{id}:
 *   get:
 *     tags: [Réservations]
 *     summary: Détail d'une réservation
 *     description: Visible par le voyageur qui l'a faite, par le guide du départ et par l'admin (403 pour les autres).
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: La réservation demandée
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Reservation' }
 *       401:
 *         description: Jeton absent ou invalide
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       403:
 *         description: Réservation d'un autre voyageur ou d'un départ d'un autre guide
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       404:
 *         description: Réservation introuvable
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 */
router.get('/:id', authentifier, async (req, res) => {
  const reservation = await chargerReservation(req.params.id);
  if (!reservation) return res.status(404).json({ message: 'Réservation introuvable' });
  if (!(await peutVoir(req.utilisateur, reservation))) {
    return res.status(403).json({ message: 'Cette réservation ne vous concerne pas' });
  }
  res.json(reservation);
});

/**
 * @openapi
 * /reservations:
 *   post:
 *     tags: [Réservations]
 *     summary: Réserver des places sur un départ
 *     description: >
 *       Réservé au voyageur. La réservation commence en_attente. Règles : date du départ dans le futur (400) ;
 *       refusé avec 409 si le départ est annulé ou si le nombre de personnes dépasse les places restantes
 *       (« Il ne reste que 3 places »). Quand la dernière place est prise, le départ passe à « complet ».
 *       La vérification et l'enregistrement se font dans une transaction qui verrouille le départ : deux
 *       réservations simultanées ne peuvent pas dépasser la capacité.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/ReservationInput' }
 *           example:
 *             depart_id: 1
 *             nb_personnes: 3
 *             remarque: "Une personne se déplace difficilement."
 *     responses:
 *       201:
 *         description: Réservation créée
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Reservation' }
 *       400:
 *         description: Données invalides, départ inconnu ou départ à une date passée
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       401:
 *         description: Jeton absent ou invalide
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       403:
 *         description: Seul un voyageur peut réserver
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       409:
 *         description: Plus assez de places, ou départ annulé
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 */
router.post('/', authentifier, exigerRole('voyageur'), async (req, res) => {
  const body = req.body ?? {};
  const errors = validerChamps(body);
  if (!Number.isInteger(body.depart_id)) errors.push('depart_id est obligatoire (entier)');
  if (errors.length > 0) return res.status(400).json({ message: errors.join(' ; ') });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const depart = await verrouillerDepart(client, body.depart_id);
    if (!depart) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'depart_id inconnu' });
    }
    if (estDatePassee(depart.date_heure)) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'Ce départ a déjà eu lieu : impossible de réserver à une date passée' });
    }
    if (depart.statut === 'annule') {
      await client.query('ROLLBACK');
      return res.status(409).json({ message: 'Ce départ est annulé' });
    }
    const restantes = depart.places_max - (await personnesActives(client, depart.id));
    if (!capaciteSuffisante(restantes, body.nb_personnes)) {
      await client.query('ROLLBACK');
      return res.status(409).json({ message: messageCapacite(restantes) });
    }
    const { rows } = await client.query(
      `INSERT INTO reservations (depart_id, voyageur_id, nb_personnes, remarque)
       VALUES ($1,$2,$3,$4) RETURNING id`,
      [depart.id, req.utilisateur.id, body.nb_personnes, body.remarque ?? ''],
    );
    await majStatutDepart(client, depart);
    await client.query('COMMIT');
    res.status(201).json(await chargerReservation(rows[0].id));
  } catch (err) {
    await client.query('ROLLBACK');
    // 23503 : le voyageur du jeton n'existe plus (compte supprimé).
    if (err.code === '23503') return res.status(400).json({ message: 'Compte voyageur introuvable' });
    throw err;
  } finally {
    client.release();
  }
});

/**
 * @openapi
 * /reservations/{id}:
 *   put:
 *     tags: [Réservations]
 *     summary: Modifier une réservation
 *     description: >
 *       Les champs absents sont conservés. Le voyageur modifie nb_personnes et remarque de sa propre réservation
 *       (encore active, départ dans le futur) ; la capacité est revérifiée (409 s'il ne reste pas assez de places) et
 *       il ne peut pas changer le statut (403). Le guide du départ confirme ou refuse (statut confirmee ou refusee)
 *       les réservations de ses départs ; refuser libère les places. L'admin peut tout modifier. Le statut du départ
 *       (complet ou ouvert) est mis à jour automatiquement.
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
 *           schema: { $ref: '#/components/schemas/ReservationInput' }
 *           example:
 *             nb_personnes: 2
 *             remarque: "Finalement deux personnes."
 *     responses:
 *       200:
 *         description: Réservation modifiée
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Reservation' }
 *       400:
 *         description: Données invalides ou départ à une date passée
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       401:
 *         description: Jeton absent ou invalide
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       403:
 *         description: Réservation d'un autre, ou champ interdit pour ce rôle
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       404:
 *         description: Réservation introuvable
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       409:
 *         description: Plus assez de places, départ annulé ou réservation déjà annulée ou refusée
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 */
router.put('/:id', authentifier, exigerRole('voyageur', 'guide', 'admin'), async (req, res) => {
  const reservation = await chargerReservation(req.params.id);
  if (!reservation) return res.status(404).json({ message: 'Réservation introuvable' });
  if (!(await peutVoir(req.utilisateur, reservation))) {
    return res.status(403).json({ message: 'Cette réservation ne vous concerne pas' });
  }
  const role = req.utilisateur.role;
  const body = req.body ?? {};

  // Ce que chaque rôle a le droit de changer.
  if (role === 'voyageur' && body.statut != null) {
    return res.status(403).json({ message: 'Un voyageur ne peut pas changer le statut : utilisez l\'annulation' });
  }
  if (role === 'guide' && (body.nb_personnes != null || body.remarque != null)) {
    return res.status(403).json({ message: 'Un guide peut seulement confirmer ou refuser une réservation' });
  }
  if (role === 'guide' && !['confirmee', 'refusee'].includes(body.statut)) {
    return res.status(400).json({ message: 'statut doit valoir : confirmee, refusee' });
  }
  if (body.statut != null && !STATUTS.includes(body.statut)) {
    return res.status(400).json({ message: `statut doit valoir : ${STATUTS.join(', ')}` });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // Même ordre de verrouillage partout : le départ d'abord, puis la réservation.
    const depart = await verrouillerDepart(client, reservation.depart_id);
    const { rows } = await client.query('SELECT * FROM reservations WHERE id = $1 FOR UPDATE', [reservation.id]);
    const actuelle = rows[0];

    const fusion = {
      nb_personnes: body.nb_personnes ?? actuelle.nb_personnes,
      remarque: body.remarque ?? actuelle.remarque,
      statut: body.statut ?? actuelle.statut,
    };
    const errors = validerChamps(fusion);
    if (errors.length > 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: errors.join(' ; ') });
    }
    if (role !== 'admin') {
      if (estDatePassee(depart.date_heure)) {
        await client.query('ROLLBACK');
        return res.status(400).json({ message: 'Ce départ a déjà eu lieu : modification impossible' });
      }
      if (!estActive(actuelle.statut) && !(role === 'guide' && actuelle.statut === 'refusee')) {
        await client.query('ROLLBACK');
        return res.status(409).json({ message: 'Cette réservation est déjà annulée ou refusée' });
      }
    }
    // Capacité revérifiée quand la réservation occupe des places après la modification
    // et qu'elle en demande plus qu'avant (ou qu'elle en reprenait aucune).
    const reprend = estActive(fusion.statut) && !estActive(actuelle.statut);
    const grossit = estActive(fusion.statut) && fusion.nb_personnes > actuelle.nb_personnes;
    if (reprend || grossit) {
      if (depart.statut === 'annule') {
        await client.query('ROLLBACK');
        return res.status(409).json({ message: 'Ce départ est annulé' });
      }
      const restantes = depart.places_max - (await personnesActives(client, depart.id, actuelle.id));
      if (!capaciteSuffisante(restantes, fusion.nb_personnes)) {
        await client.query('ROLLBACK');
        const message = restantes > 0
          ? `Cette réservation ne peut pas dépasser ${restantes} personne${restantes > 1 ? 's' : ''} sur ce départ`
          : messageCapacite(restantes);
        return res.status(409).json({ message });
      }
    }
    await client.query(
      'UPDATE reservations SET nb_personnes = $1, remarque = $2, statut = $3 WHERE id = $4',
      [fusion.nb_personnes, fusion.remarque, fusion.statut, actuelle.id],
    );
    await majStatutDepart(client, depart);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
  res.json(await chargerReservation(reservation.id));
});

/**
 * @openapi
 * /reservations/{id}/annuler:
 *   patch:
 *     tags: [Réservations]
 *     summary: Annuler une réservation
 *     description: >
 *       Le voyageur annule sa propre réservation (l'admin peut annuler n'importe laquelle). Refusé avec 409 à moins
 *       de 24h du départ, d'après l'heure du serveur (exactement 24h est encore accepté) et si la réservation est déjà
 *       annulée ou refusée. Les places sont libérées : un départ « complet » repasse à « ouvert ».
 *       La réservation est conservée avec le statut annulee.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Réservation annulée
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Reservation' }
 *       401:
 *         description: Jeton absent ou invalide
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       403:
 *         description: Réservation d'un autre voyageur, ou rôle non autorisé
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       404:
 *         description: Réservation introuvable
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       409:
 *         description: Moins de 24h avant le départ, ou réservation déjà annulée ou refusée
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 */
router.patch('/:id/annuler', authentifier, exigerRole('voyageur', 'admin'), async (req, res) => {
  const reservation = await chargerReservation(req.params.id);
  if (!reservation) return res.status(404).json({ message: 'Réservation introuvable' });
  if (!(await peutVoir(req.utilisateur, reservation))) {
    return res.status(403).json({ message: 'Vous ne pouvez annuler que vos propres réservations' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const depart = await verrouillerDepart(client, reservation.depart_id);
    const { rows } = await client.query('SELECT statut FROM reservations WHERE id = $1 FOR UPDATE', [reservation.id]);
    if (!estActive(rows[0].statut)) {
      await client.query('ROLLBACK');
      return res.status(409).json({ message: 'Cette réservation est déjà annulée ou refusée' });
    }
    // Heure du serveur : on ne fait jamais confiance à l'heure du client.
    if (req.utilisateur.role !== 'admin' && !annulationPossible(depart.date_heure, new Date())) {
      await client.query('ROLLBACK');
      return res.status(409).json({ message: 'Annulation impossible à moins de 24h du départ' });
    }
    await client.query("UPDATE reservations SET statut = 'annulee' WHERE id = $1", [reservation.id]);
    await majStatutDepart(client, depart);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
  res.json(await chargerReservation(reservation.id));
});

module.exports = router;
