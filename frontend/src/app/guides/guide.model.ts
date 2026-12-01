// Guide renvoyé par GET /guides et GET /guides/tous (schéma Guide de Swagger). utilisateur_id relie le profil au compte connecté.
export interface Guide {
  id: number;
  utilisateur_id: number;
  nom: string;
  email: string;
  telephone: string | null;
  bio: string | null;
  langues: string[];
  actif: boolean;
}

// Corps de POST /guides (admin) : utilisateur_id désigne un compte existant.
export interface GuideCreation {
  utilisateur_id: number;
  bio: string;
  langues: string[];
  actif: boolean;
}

// Corps de PUT /guides/:id : le compte lié ne change pas.
export interface GuideModification {
  bio: string;
  langues: string[];
  actif: boolean;
}
