import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Depart } from '../../departs/depart.model';
import { Reservation } from '../reservation.model';

// Composant de présentation : reçoit tout par @Input, prévient la page par @Output. Aucun appel HTTP.
@Component({
  selector: 'app-reservation-card',
  imports: [DatePipe],
  templateUrl: './reservation-card.html',
  styleUrl: './reservation-card.scss',
})
export class ReservationCard {
  @Input({ required: true }) reservation!: Reservation;
  // Départ correspondant (pour les places restantes) : peut manquer si le chargement a échoué.
  @Input() depart: Depart | null = null;
  // false pour un guide : l'API refuse (403), on n'affiche donc aucun bouton.
  @Input() annulationPermise = true;
  // false à moins de 24h du départ : le bouton est affiché mais désactivé.
  @Input() annulable = false;
  @Input() enConfirmation = false;
  @Input() envoi = false;
  @Input() erreur: string | null = null;

  @Output() demanderAnnulation = new EventEmitter<number>();
  @Output() confirmerAnnulation = new EventEmitter<number>();
  @Output() abandonner = new EventEmitter<void>();

  protected readonly libelles = {
    en_attente: 'En attente',
    confirmee: 'Confirmée',
    refusee: 'Refusée',
    annulee: 'Annulée',
  } as const;

  protected get estActive(): boolean {
    return this.reservation.statut === 'en_attente' || this.reservation.statut === 'confirmee';
  }
}
