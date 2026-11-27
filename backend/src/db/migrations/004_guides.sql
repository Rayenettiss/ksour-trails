CREATE TABLE IF NOT EXISTS guides (
  id             SERIAL PRIMARY KEY,
  utilisateur_id INTEGER NOT NULL UNIQUE REFERENCES utilisateurs(id) ON DELETE CASCADE,
  bio            TEXT NOT NULL DEFAULT '',
  langues        TEXT[] NOT NULL DEFAULT '{}',
  actif          BOOLEAN NOT NULL DEFAULT true
);
