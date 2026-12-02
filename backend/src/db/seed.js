require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('./pool');
const migrate = require('./migrate');

// Données de démonstration : ksour du Sud tunisien, circuits, comptes et départs.
// Le seed est idempotent : on peut le relancer sans créer de doublons.
const ksour = [
  ['Chenini', 'Village berbère perché avec maisons troglodytes et ghorfas.', 32.9167, 10.2833, 'Médiévale', 'Tataouine'],
  ['Douiret', 'Ksar de montagne aux ruelles de pierre et à la mosquée ancienne.', 32.8833, 10.3, 'Médiévale', 'Tataouine'],
  ['Ksar Ouled Soltane', 'Ksar fortifié aux ghorfas sur plusieurs étages.', 32.8, 10.4, 'XVe siècle', 'Tataouine'],
  ['Ksar Hadada', 'Ksar aux ghorfas en alignement, village de la région de Tataouine.', 32.7667, 10.55, 'XIVe siècle', 'Tataouine'],
  ['Ghomrassen', 'Ville de la région de Tataouine connue pour ses maisons troglodytes.', 32.9, 10.35, 'Médiévale', 'Ghomrassen'],
];

// [titre, description, difficulté, prix, durée (min), distance (km), noms des étapes dans l'ordre]
const circuits = [
  ['Les ksour de la montagne', 'De Chenini à Douiret, deux villages perchés reliés par une route panoramique.', 'facile', 45, 240, 18, ['Chenini', 'Douiret']],
  ['La route des ghorfas', 'Trois ksour aux greniers fortifiés, des plus célèbres aux plus discrets.', 'moyen', 70, 360, 42, ['Ksar Ouled Soltane', 'Ksar Hadada', 'Ghomrassen']],
  ['Grand tour du Sud', 'Les cinq ksour de la région en une journée complète.', 'difficile', 95, 540, 85, ['Chenini', 'Douiret', 'Ghomrassen', 'Ksar Ouled Soltane', 'Ksar Hadada']],
];

// Les mots de passe viennent de l'environnement (valeurs factices dans .env.example).
function comptes() {
  const e = process.env;
  return [
    ['Administrateur', e.ADMIN_EMAIL || 'admin@ksour.tn', e.ADMIN_PASSWORD || 'admin-demo-2024', 'admin'],
    ['Karim Guide', e.GUIDE_EMAIL || 'guide@ksour.tn', e.GUIDE_PASSWORD || 'guide-demo-2024', 'guide'],
    ['Amina Voyageuse', e.VOYAGEUR_EMAIL || 'voyageur@ksour.tn', e.VOYAGEUR_PASSWORD || 'voyageur-demo-2024', 'voyageur'],
  ];
}

// Crée le compte, ou remet son mot de passe et son rôle à la valeur du .env.
async function creerCompte(nom, email, motDePasse, role) {
  const hash = await bcrypt.hash(motDePasse, 10);
  const { rows } = await pool.query(
    `INSERT INTO utilisateurs (nom, email, mot_de_passe, role)
     VALUES ($1, lower($2), $3, $4)
     ON CONFLICT (email) DO UPDATE SET mot_de_passe = $3, role = $4
     RETURNING id`,
    [nom, email, hash, role],
  );
  return rows[0].id;
}

// Suppose que les migrations ont déjà été exécutées (voir server.js et la commande seed plus bas).
async function seedDemo() {
  for (const [nom, description, latitude, longitude, periode, ville] of ksour) {
    await pool.query(
      `INSERT INTO ksour (nom, description, latitude, longitude, periode, ville)
       VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (nom) DO NOTHING`,
      [nom, description, latitude, longitude, periode, ville],
    );
  }

  // Un circuit n'est créé que si son titre n'existe pas encore.
  const circuitIds = [];
  for (const [titre, description, difficulte, prix, duree, distance, etapes] of circuits) {
    let { rows } = await pool.query('SELECT id FROM circuits WHERE titre = $1', [titre]);
    if (rows.length === 0) {
      ({ rows } = await pool.query(
        `INSERT INTO circuits (titre, description, difficulte, prix_par_personne, duree_minutes, distance_km)
         VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
        [titre, description, difficulte, prix, duree, distance],
      ));
      for (const [i, nomKsar] of etapes.entries()) {
        await pool.query(
          `INSERT INTO circuit_ksour (circuit_id, ksar_id, ordre)
           SELECT $1, id, $2 FROM ksour WHERE nom = $3`,
          [rows[0].id, i + 1, nomKsar],
        );
      }
    }
    circuitIds.push(rows[0].id);
  }

  const emailGuide = comptes()[1][1];
  for (const compte of comptes()) {
    const id = await creerCompte(...compte);
    if (compte[3] === 'guide') {
      await pool.query(
        `INSERT INTO guides (utilisateur_id, bio, langues)
         VALUES ($1, $2, ARRAY['français','arabe','anglais']) ON CONFLICT (utilisateur_id) DO NOTHING`,
        [id, 'Guide local, passionné par le patrimoine berbère du Sud tunisien.'],
      );
    }
  }

  // Départs de démonstration (dans le futur), créés une seule fois : seulement si aucun départ n'existe.
  const { rows: existants } = await pool.query('SELECT 1 FROM departs LIMIT 1');
  if (existants.length === 0) {
    const { rows: g } = await pool.query(
      'SELECT g.id FROM guides g JOIN utilisateurs u ON u.id = g.utilisateur_id WHERE u.email = lower($1)',
      [emailGuide],
    );
    // Un départ par circuit, à 9 h, dans 7, 14 et 21 jours.
    for (const [i, circuitId] of circuitIds.entries()) {
      const date = new Date();
      date.setUTCDate(date.getUTCDate() + 7 * (i + 1));
      date.setUTCHours(9, 0, 0, 0);
      await pool.query(
        'INSERT INTO departs (circuit_id, guide_id, date_heure, places_max) VALUES ($1,$2,$3,$4)',
        [circuitId, g[0].id, date, 10],
      );
    }
  }
}

module.exports = seedDemo;

// Lancé directement (`npm run seed`) : migrations puis seed, puis fermeture de la connexion.
if (require.main === module) {
  migrate()
    .then(seedDemo)
    .then(() => console.log('Seed terminé'))
    .catch((err) => { console.error(err); process.exitCode = 1; })
    .finally(() => pool.end());
}
