// Guide renvoyé par GET /guides (schéma Guide de Swagger). utilisateur_id relie le profil au compte connecté.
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
