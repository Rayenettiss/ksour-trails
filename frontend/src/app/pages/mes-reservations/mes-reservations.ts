import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { messageErreur } from '../../auth/auth-formulaire';
import { AuthService } from '../../auth/auth.service';
import { Depart } from '../../departs/depart.model';
import { DepartService } from '../../departs/depart.service';
import { annulationPossible } from '../../reservations/annulation';
import { Reservation } from '../../reservations/reservation.model';
import { ReservationCard } from '../../reservations/reservation-card/reservation-card';
import { ReservationService } from '../../reservations/reservation.service';
import { MessageService } from '../../shared/messages/message.service';

// Page /mes-reservations : liste, annulation avec confirmation, bouton désactivé à moins de 24h.
// Les données serveur arrivent par les services, puis vivent dans des signals.
import { PageEntete } from '../../shared/page-entete/page-entete';

@Component({
  selector: 'app-mes-reservations',
  imports: [RouterLink, ReservationCard, PageEntete],
  templateUrl: './mes-reservations.html',
  styleUrl: './mes-reservations.scss',
})
export class MesReservations implements OnInit {
  private readonly reservationService = inject(ReservationService);
  private readonly departService = inject(DepartService);
  private readonly auth = inject(AuthService);
  private readonly messages = inject(MessageService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly reservations = signal<Reservation[]>([]);
  private readonly departs = signal<Depart[]>([]);
  protected readonly chargement = signal(true);
  protected readonly erreur = signal(false);
  // Heure du navigateur, remise à jour à chaque chargement : sert seulement à griser le bouton.
  protected readonly maintenant = signal(new Date());

  protected readonly confirmationId = signal<number | null>(null);
  protected readonly envoiId = signal<number | null>(null);
  protected readonly erreurId = signal<number | null>(null);
  protected readonly erreurServeur = signal<string | null>(null);

  // Un guide ne peut pas annuler (403 de l'API) : on ne lui propose pas le bouton.
  protected readonly peutAnnuler = computed(() => this.auth.role() !== 'guide');
  // Dérivé : départ par identifiant, pour afficher les places restantes à jour.
  private readonly departsParId = computed(() => new Map(this.departs().map((d) => [d.id, d])));

  ngOnInit(): void {
    this.charger(true);
  }

  protected departDe(reservation: Reservation): Depart | null {
    return this.departsParId().get(reservation.depart_id) ?? null;
  }

  protected annulable(reservation: Reservation): boolean {
    return annulationPossible(reservation.depart_date_heure, this.maintenant());
  }

  protected demander(id: number): void {
    this.erreurId.set(null);
    this.confirmationId.set(id);
  }

  protected abandonner(): void {
    this.confirmationId.set(null);
  }

  protected confirmer(id: number): void {
    if (this.envoiId() !== null) return; // évite le double clic
    this.envoiId.set(id);
    this.erreurId.set(null);
    this.reservationService
      .annuler(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.envoiId.set(null);
          this.confirmationId.set(null);
          this.messages.info('Réservation annulée. Les places ont été libérées.');
          // On recharge la liste et les places : le serveur reste la source de vérité.
          this.charger(false);
        },
        error: (err: HttpErrorResponse) => {
          this.envoiId.set(null);
          this.confirmationId.set(null);
          this.erreurId.set(id);
          this.erreurServeur.set(messageErreur(err));
          // 409 (moins de 24h, déjà annulée) : on recharge pour afficher l'état réel.
          if (err.status === 409) this.charger(false);
        },
      });
  }

  // Réservations et départs ensemble : les places restantes viennent des départs.
  private charger(avecChargement: boolean): void {
    if (avecChargement) this.chargement.set(true);
    this.erreur.set(false);
    forkJoin({ reservations: this.reservationService.lister(), departs: this.departService.lister() })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ reservations, departs }) => {
          this.maintenant.set(new Date());
          this.reservations.set(reservations);
          this.departs.set(departs);
          this.chargement.set(false);
        },
        error: () => {
          this.erreur.set(true);
          this.chargement.set(false);
        },
      });
  }

  protected recharger(): void {
    this.charger(true);
  }
}
