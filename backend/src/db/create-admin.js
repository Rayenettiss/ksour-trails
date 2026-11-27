require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('./pool');
const migrate = require('./migrate');

// Crée (ou met à jour) un compte admin : ADMIN_EMAIL et ADMIN_PASSWORD viennent de l'environnement.
async function createAdmin() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error('Définir ADMIN_EMAIL et ADMIN_PASSWORD (voir .env.example)');
    process.exit(1);
  }
  await migrate();
  const hash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  await pool.query(
    `INSERT INTO utilisateurs (nom, email, mot_de_passe, role)
     VALUES ('Administrateur', lower($1), $2, 'admin')
     ON CONFLICT (email) DO UPDATE SET mot_de_passe = $2, role = 'admin'`,
    [ADMIN_EMAIL, hash],
  );
  console.log(`Admin prêt : ${ADMIN_EMAIL}`);
  await pool.end();
}

createAdmin();
