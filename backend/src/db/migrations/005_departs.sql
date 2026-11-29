-- Départs : un guide propose un circuit à une date et une heure données.
-- La durée du départ vient du circuit (circuits.duree_minutes).
CREATE TABLE IF NOT EXISTS departs (
  id         SERIAL PRIMARY KEY,
  circuit_id INTEGER NOT NULL REFERENCES circuits(id) ON DELETE CASCADE,
  guide_id   INTEGER NOT NULL REFERENCES guides(id) ON DELETE CASCADE,
  date_heure TIMESTAMPTZ NOT NULL,
  places_max INTEGER NOT NULL CHECK (places_max > 0),
  statut     VARCHAR(10) NOT NULL DEFAULT 'ouvert'
             CHECK (statut IN ('ouvert', 'complet', 'annule')),
  cree_le    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_departs_guide_date ON departs (guide_id, date_heure);
CREATE INDEX IF NOT EXISTS idx_departs_circuit ON departs (circuit_id);
