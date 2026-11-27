const { Pool } = require('pg');

// La connexion vient de DATABASE_URL (voir .env.example).
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

module.exports = pool;
