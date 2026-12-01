import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Reservation, StatutReservation } from '../reservation.model';

export interface ChangementStatut {
  id: number;
  statut: 'confirmee' | 'refusee';
}

// Liste des voyageurs d'un départ, avec Confirmer / Refuser. Présentation seule : la page appelle l'API.
@Component({
  selector: 'app-reservations-depart',
  templateUrl: './reservations-depart.html',
  styleUrl: './reservations-depart.scss',
})
export class ReservationsDepart {
  @Input({ required: true }) reservations: Reservation[] = [];
  // Réservation en cours d'envoi (boutons désactivés) et erreur de l'API pour une réservation.
  @Input() envoiId: number | null = null;
  @Input() erreurId: number | null = null;
  @Input() erreur: string | null = null;
  @Output() changer = new EventEmitter<ChangementStatut>();

  protected readonly libelles: Record<StatutReservation, string> = {
    en_attente: 'En attente',
    confirmee: 'Confirmée',
    refusee: 'Refusée',
    annulee: 'Annulée',
  };
}
