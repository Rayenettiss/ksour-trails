CREATE TABLE IF NOT EXISTS utilisateurs (
  id            SERIAL PRIMARY KEY,
  nom           VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  mot_de_passe  VARCHAR(100) NOT NULL,
  role          VARCHAR(10) NOT NULL DEFAULT 'voyageur'
                CHECK (role IN ('voyageur', 'guide', 'admin')),
  telephone     VARCHAR(30),
  cree_le       TIMESTAMPTZ NOT NULL DEFAULT now()
);
