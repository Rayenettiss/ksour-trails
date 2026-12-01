export type StatutDepart = 'ouvert' | 'complet' | 'annule';

// Départ renvoyé par GET /departs, GET /departs/:id et GET /circuits/:id/departs (schéma Depart de Swagger).
export interface Depart {
  id: number;
  circuit_id: number;
  circuit_titre: string;
  duree_minutes: number;
  guide_id: number;
  guide_nom: string;
  date_heure: string;
  places_max: number;
  places_restantes: number;
  statut: StatutDepart;
  cree_le: string;
  // Texte d'avertissement chaleur calculé par l'API (12h à 16h en juin, juillet, août), sinon null.
  avertissement: string | null;
}

// Corps de POST /departs et PUT /departs/:id (guide_id : obligatoire pour un admin seulement).
export interface DepartInput {
  circuit_id: number;
  guide_id?: number;
  date_heure: string;
  places_max: number;
  statut?: StatutDepart;
}

// Filtres de GET /departs : ?guide_id= et ?circuit_id=.
export interface DepartFiltres {
  guide_id?: number;
  circuit_id?: number;
}
