-- Réservations : un voyageur réserve des places sur un départ.
-- Les réservations annulées ou refusées ne comptent pas dans les places prises.
CREATE TABLE IF NOT EXISTS reservations (
  id           SERIAL PRIMARY KEY,
  depart_id    INTEGER NOT NULL REFERENCES departs(id) ON DELETE CASCADE,
  voyageur_id  INTEGER NOT NULL REFERENCES utilisateurs(id) ON DELETE CASCADE,
  nb_personnes INTEGER NOT NULL CHECK (nb_personnes > 0),
  statut       VARCHAR(12) NOT NULL DEFAULT 'en_attente'
               CHECK (statut IN ('en_attente', 'confirmee', 'refusee', 'annulee')),
  remarque     TEXT NOT NULL DEFAULT '',
  cree_le      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_reservations_depart ON reservations (depart_id);
CREATE INDEX IF NOT EXISTS idx_reservations_voyageur ON reservations (voyageur_id);
