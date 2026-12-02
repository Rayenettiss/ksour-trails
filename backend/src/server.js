require('dotenv').config();
const app = require('./app');
const migrate = require('./db/migrate');
const seedDemo = require('./db/seed');

const port = process.env.API_PORT || 5000;

// Au démarrage : migrations, puis données de démonstration (idempotentes, désactivables
// avec SEED_DEMO=false), puis écoute des requêtes.
async function demarrer() {
  await migrate();
  if (process.env.SEED_DEMO !== 'false') {
    await seedDemo();
  }
  app.listen(port, () => {
    console.log(`API sur http://localhost:${port} — Swagger sur /api-docs`);
  });
}

demarrer().catch((err) => {
  console.error('Échec du démarrage', err);
  process.exit(1);
});
