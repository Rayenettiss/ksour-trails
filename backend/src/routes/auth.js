const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db/pool');

const router = express.Router();

/**
 * @openapi
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *   schemas:
 *     Utilisateur:
 *       type: object
 *       properties:
 *         id: { type: integer, example: 1 }
 *         nom: { type: string, example: Amina Ben Salah }
 *         email: { type: string, example: amina@exemple.tn }
 *         role: { type: string, enum: [voyageur, guide, admin], example: voyageur }
 *         telephone: { type: string, example: "+216 20 123 456" }
 *     RegisterInput:
 *       type: object
 *       required: [nom, email, mot_de_passe]
 *       properties:
 *         nom: { type: string, example: Amina Ben Salah }
 *         email: { type: string, example: amina@exemple.tn }
 *         mot_de_passe: { type: string, minLength: 8, example: motdepasse123 }
 *         telephone: { type: string, example: "+216 20 123 456" }
 *     LoginInput:
 *       type: object
 *       required: [email, mot_de_passe]
 *       properties:
 *         email: { type: string, example: amina@exemple.tn }
 *         mot_de_passe: { type: string, example: motdepasse123 }
 *     AuthResponse:
 *       type: object
 *       properties:
 *         token: { type: string, description: Jeton JWT à envoyer dans l'en-tête Authorization }
 *         utilisateur: { $ref: '#/components/schemas/Utilisateur' }
 */

// Valide le corps de l'inscription et renvoie la liste des erreurs trouvées.
function validerInscription(body) {
  const errors = [];
  if (typeof body.nom !== 'string' || body.nom.trim().length < 2) {
    errors.push('nom est obligatoire (2 caractères minimum)');
  }
  if (typeof body.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
    errors.push('email invalide');
  }
  if (typeof body.mot_de_passe !== 'string' || body.mot_de_passe.length < 8) {
    errors.push('mot_de_passe doit contenir 8 caractères minimum');
  }
  return errors;
}

// Signe un jeton valable 8 heures avec l'id et le rôle.
function creerToken(utilisateur) {
  return jwt.sign({ id: utilisateur.id, role: utilisateur.role }, process.env.JWT_SECRET, {
    expiresIn: '8h',
  });
}

// Ne renvoie jamais le mot de passe haché.
function publique({ id, nom, email, role, telephone }) {
  return { id, nom, email, role, telephone };
}

/**
 * @openapi
 * /auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Créer un compte voyageur
 *     description: Inscrit un nouvel utilisateur avec le rôle voyageur. Le mot de passe est haché avec bcrypt.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/RegisterInput' }
 *     responses:
 *       201:
 *         description: Compte créé
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Utilisateur' }
 *       400:
 *         description: Données invalides
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       409:
 *         description: Email déjà utilisé
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 */
router.post('/register', async (req, res) => {
  const errors = validerInscription(req.body);
  if (errors.length > 0) return res.status(400).json({ message: errors.join(' ; ') });

  const { nom, email, mot_de_passe, telephone } = req.body;
  const hash = await bcrypt.hash(mot_de_passe, 10);
  try {
    const { rows } = await pool.query(
      `INSERT INTO utilisateurs (nom, email, mot_de_passe, telephone)
       VALUES ($1, lower($2), $3, $4) RETURNING *`,
      [nom.trim(), email, hash, telephone || null],
    );
    res.status(201).json(publique(rows[0]));
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ message: 'Email déjà utilisé' });
    throw err;
  }
});

/**
 * @openapi
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Se connecter
 *     description: Vérifie l'email et le mot de passe puis renvoie un jeton JWT (8 h).
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/LoginInput' }
 *     responses:
 *       200:
 *         description: Connexion réussie
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/AuthResponse' }
 *       400:
 *         description: Email ou mot de passe manquant
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       401:
 *         description: Identifiants incorrects
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 */
router.post('/login', async (req, res) => {
  const { email, mot_de_passe } = req.body;
  if (typeof email !== 'string' || typeof mot_de_passe !== 'string') {
    return res.status(400).json({ message: 'email et mot_de_passe sont obligatoires' });
  }
  const { rows } = await pool.query('SELECT * FROM utilisateurs WHERE email = lower($1)', [email]);
  const utilisateur = rows[0];
  const ok = utilisateur && (await bcrypt.compare(mot_de_passe, utilisateur.mot_de_passe));
  if (!ok) return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
  res.json({ token: creerToken(utilisateur), utilisateur: publique(utilisateur) });
});

module.exports = router;
