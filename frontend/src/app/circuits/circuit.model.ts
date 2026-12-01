import { Ksar } from '../ksour/ksar.model';

export type Difficulte = 'facile' | 'moyen' | 'difficile';

// Une étape : sa position dans le circuit et le ksar visité (GET /circuits : champ « etapes »).
export interface Etape {
  ordre: number;
  ksar: Ksar;
}

// Reflète exactement la réponse de l'API (snake_case). Les NUMERIC arrivent déjà en nombres.
export interface Circuit {
  id: number;
  titre: string;
  description: string;
  difficulte: Difficulte;
  prix_par_personne: number;
  duree_minutes: number;
  distance_km: number;
  cree_le: string;
  etapes: Etape[];
}

// Corps envoyé en création / modification : les étapes sont une liste d'identifiants de ksour dans l'ordre.
export interface CircuitInput {
  titre: string;
  description?: string;
  difficulte?: Difficulte;
  prix_par_personne?: number;
  duree_minutes?: number;
  distance_km?: number;
  ksour: number[];
}

// Filtres de la liste : paramètres ?difficulte= et ?duree_max= (minutes).
export interface CircuitFiltres {
  difficulte?: Difficulte;
  duree_max?: number;
}
