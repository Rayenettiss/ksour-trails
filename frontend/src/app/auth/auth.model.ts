// Formes exactes des réponses de l'API (snake_case comme le backend, voir /auth dans Swagger).
export type Role = 'voyageur' | 'guide' | 'admin';

export interface Utilisateur {
  id: number;
  nom: string;
  email: string;
  role: Role;
  telephone: string | null;
}

// Réponse de POST /auth/login.
export interface ReponseConnexion {
  token: string;
  utilisateur: Utilisateur;
}

// Corps de POST /auth/register (la confirmation reste dans le formulaire, elle n'est jamais envoyée).
export interface InscriptionInput {
  nom: string;
  email: string;
  mot_de_passe: string;
  telephone?: string;
}
