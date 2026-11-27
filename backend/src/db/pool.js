const { Pool, types } = require('pg');

// NUMERIC (latitude, longitude, prix...) arrive en texte par défaut : on les convertit en nombres.
types.setTypeParser(1700, parseFloat);

// La connexion vient de DATABASE_URL (voir .env.example).
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

module.exports = pool;
