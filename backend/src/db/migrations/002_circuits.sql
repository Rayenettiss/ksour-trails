CREATE TABLE IF NOT EXISTS circuits (
  id                SERIAL PRIMARY KEY,
  titre             VARCHAR(150) NOT NULL,
  description       TEXT NOT NULL DEFAULT '',
  difficulte        VARCHAR(10) NOT NULL DEFAULT 'facile'
                    CHECK (difficulte IN ('facile', 'moyen', 'difficile')),
  prix_par_personne NUMERIC(8,2) NOT NULL DEFAULT 0 CHECK (prix_par_personne >= 0),
  duree_minutes     INTEGER NOT NULL DEFAULT 60 CHECK (duree_minutes > 0),
  distance_km       NUMERIC(6,1) NOT NULL DEFAULT 0 CHECK (distance_km >= 0),
  cree_le           TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Étapes d'un circuit : un ksar ne peut apparaître qu'une fois par circuit,
-- et l'ordre est unique dans le circuit.
CREATE TABLE IF NOT EXISTS circuit_ksour (
  circuit_id INTEGER NOT NULL REFERENCES circuits(id) ON DELETE CASCADE,
  ksar_id    INTEGER NOT NULL REFERENCES ksour(id) ON DELETE RESTRICT,
  ordre      INTEGER NOT NULL CHECK (ordre >= 1),
  PRIMARY KEY (circuit_id, ksar_id),
  UNIQUE (circuit_id, ordre) DEFERRABLE INITIALLY IMMEDIATE
);
