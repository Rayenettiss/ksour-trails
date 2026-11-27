require('dotenv').config();
const pool = require('./pool');
const migrate = require('./migrate');

// Données de démonstration : quelques ksour du Sud tunisien.
const ksour = [
  ['Chenini', 'Village berbère perché avec maisons troglodytes et ghorfas.', 32.9167, 10.2833, 'Médiévale', 'Tataouine'],
  ['Douiret', 'Ksar de montagne aux ruelles de pierre et à la mosquée ancienne.', 32.8833, 10.3, 'Médiévale', 'Tataouine'],
  ['Ksar Ouled Soltane', 'Ksar fortifié aux ghorfas sur plusieurs étages.', 32.8, 10.4, 'XVe siècle', 'Tataouine'],
  ['Ksar Hadada', 'Ksar aux ghorfas en alignement, village de la région de Tataouine.', 32.7667, 10.55, 'XIVe siècle', 'Tataouine'],
  ['Ghomrassen', 'Ville de la région de Tataouine connue pour ses maisons troglodytes.', 32.9, 10.35, 'Médiévale', 'Ghomrassen'],
];

async function seed() {
  await migrate();
  for (const [nom, description, latitude, longitude, periode, ville] of ksour) {
    await pool.query(
      `INSERT INTO ksour (nom, description, latitude, longitude, periode, ville)
       VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (nom) DO NOTHING`,
      [nom, description, latitude, longitude, periode, ville],
    );
  }
  console.log('Seed terminé');
  await pool.end();
}

seed();
