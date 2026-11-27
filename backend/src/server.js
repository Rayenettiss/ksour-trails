require('dotenv').config();
const app = require('./app');
const migrate = require('./db/migrate');

const port = process.env.API_PORT || 5000;

migrate()
  .then(() => {
    app.listen(port, () => {
      console.log(`API sur http://localhost:${port} — Swagger sur /api-docs`);
    });
  })
  .catch((err) => {
    console.error('Échec de la migration', err);
    process.exit(1);
  });
