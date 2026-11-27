CREATE TABLE IF NOT EXISTS ksour (
  id          SERIAL PRIMARY KEY,
  nom         VARCHAR(120) NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  latitude    NUMERIC(9,6),
  longitude   NUMERIC(9,6),
  photo_url   TEXT,
  periode     VARCHAR(80),
  ville       VARCHAR(80),
  cree_le     TIMESTAMPTZ NOT NULL DEFAULT now()
);
