export type StatutReservation = 'en_attente' | 'confirmee' | 'refusee' | 'annulee';

// Réservation renvoyée par l'API (schéma Reservation de Swagger).
export interface Reservation {
  id: number;
  depart_id: number;
  voyageur_id: number;
  voyageur_nom: string;
  nb_personnes: number;
  statut: StatutReservation;
  remarque: string;
  cree_le: string;
  guide_id: number;
  depart_date_heure: string;
  depart_statut: string;
  circuit_titre: string;
}

// Corps de POST /reservations.
export interface ReservationInput {
  depart_id: number;
  nb_personnes: number;
  remarque?: string;
}

// Corps de PUT /reservations/:id : le voyageur change nb_personnes / remarque, le guide le statut.
export interface ReservationModification {
  nb_personnes?: number;
  remarque?: string;
  statut?: StatutReservation;
}
