const fs = require('fs');
const path = require('path');
const pool = require('./pool');

// Exécute les fichiers .sql du dossier migrations dans l'ordre alphabétique.
// Chaque script utilise IF NOT EXISTS, on peut donc le relancer sans risque.
async function migrate() {
  const dir = path.join(__dirname, 'migrations');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
  for (const file of files) {
    await pool.query(fs.readFileSync(path.join(dir, file), 'utf8'));
  }
}

module.exports = migrate;
