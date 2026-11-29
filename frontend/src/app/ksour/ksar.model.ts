// Reflète exactement la réponse de l'API (noms en snake_case, comme le backend).
export interface Ksar {
  id: number;
  nom: string;
  description: string | null;
  latitude: number | null;
  longitude: number | null;
  photo_url: string | null;
  periode: string | null;
  ville: string | null;
  cree_le: string;
}

// Corps envoyé en création / modification (KsarInput de Swagger).
export interface KsarInput {
  nom: string;
  description?: string;
  latitude?: number;
  longitude?: number;
  photo_url?: string;
  periode?: string;
  ville?: string;
}

// Filtres de la liste : correspondent aux paramètres ?q= et ?periode=.
export interface KsarFiltres {
  q?: string;
  periode?: string;
}
