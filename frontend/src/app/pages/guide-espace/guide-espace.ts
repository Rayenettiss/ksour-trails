import { HttpErrorResponse } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { forkJoin, of } from 'rxjs';
import { messageErreur } from '../../auth/auth-formulaire';
import { AuthService } from '../../auth/auth.service';
import { Circuit } from '../../circuits/circuit.model';
import { CircuitService } from '../../circuits/circuit.service';
import { Depart, DepartInput } from '../../departs/depart.model';
import { DepartService } from '../../departs/depart.service';
import { DepartForm } from '../../departs/depart-form/depart-form';
import { Guide } from '../../guides/guide.model';
import { GuideService } from '../../guides/guide.service';
import { Reservation } from '../../reservations/reservation.model';
import { ReservationService } from '../../reservations/reservation.service';
import { ChangementStatut, ReservationsDepart } from '../../reservations/reservations-depart/reservations-depart';
import { MessageService } from '../../shared/messages/message.service';

// Page /guide/departs : planning du guide, création et modification d'un départ, voyageurs par départ.
// La page orchestre : les services chargent, les signals gardent l'état, les composants affichent.
import { PageEntete } from '../../shared/page-entete/page-entete';

@Component({
  selector: 'app-guide-espace',
  imports: [DatePipe, DepartForm, ReservationsDepart, PageEntete],
  templateUrl: './guide-espace.html',
  styleUrl: './guide-espace.scss',
})
export class GuideEspace implements OnInit {
  private readonly departService = inject(DepartService);
  private readonly reservationService = inject(ReservationService);
  private readonly circuitService = inject(CircuitService);
  private readonly guideService = inject(GuideService);
  private readonly auth = inject(AuthService);
  private readonly messages = inject(MessageService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly departs = signal<Depart[]>([]);
  protected readonly reservations = signal<Reservation[]>([]);
  protected readonly circuits = signal<Circuit[]>([]);
  protected readonly profil = signal<Guide | null>(null);
  protected readonly chargement = signal(true);
  protected readonly erreur = signal(false);
  protected readonly maintenant = signal(new Date());

  // Création et modification : réservées à un guide avec profil (l'API prend son guide_id du profil).
  // Un admin voit tous les départs et traite les réservations, sans créer.
  protected readonly estAdmin = computed(() => this.auth.role() === 'admin');
  protected readonly peutGerer = computed(() => this.profil() !== null);
  protected readonly sansProfil = computed(() => !this.estAdmin() && !this.chargement() && !this.erreur() && this.profil() === null);

  // Formulaire : départ en cours de modification, envoi, erreur serveur, compteur de remise à zéro.
  protected readonly enModification = signal<Depart | null>(null);
  protected readonly envoiForm = signal(false);
  protected readonly erreurForm = signal<string | null>(null);
  protected readonly reinitForm = signal(0);

  // Suppression avec confirmation dans l'interface.
  protected readonly suppressionId = signal<number | null>(null);
  protected readonly envoiSuppression = signal(false);
  protected readonly erreurSuppression = signal<{ id: number; texte: string } | null>(null);

  // Confirmation / refus d'une réservation.
  protected readonly envoiReservationId = signal<number | null>(null);
  protected readonly erreurReservation = signal<{ id: number; texte: string } | null>(null);

  // Dérivés : à venir d'abord (le plus proche en tête), puis les départs passés (le plus récent en tête).
  protected readonly planning = computed(() => {
    const maintenant = this.maintenant().getTime();
    const temps = (d: Depart) => new Date(d.date_heure).getTime();
    const aVenir = this.departs().filter((d) => temps(d) > maintenant).sort((a, b) => temps(a) - temps(b));
    const passes = this.departs().filter((d) => temps(d) <= maintenant).sort((a, b) => temps(b) - temps(a));
    return [...aVenir, ...passes];
  });

  // Réservations regroupées par départ.
  private readonly reservationsParDepart = computed(() => {
    const groupes = new Map<number, Reservation[]>();
    for (const r of this.reservations()) groupes.set(r.depart_id, [...(groupes.get(r.depart_id) ?? []), r]);
    return groupes;
  });

  ngOnInit(): void {
    this.charger(true);
  }

  protected reservationsDe(depart: Depart): Reservation[] {
    return this.reservationsParDepart().get(depart.id) ?? [];
  }

  protected estPasse(depart: Depart): boolean {
    return new Date(depart.date_heure).getTime() <= this.maintenant().getTime();
  }

  protected libelleStatut(depart: Depart): string {
    return { ouvert: 'Ouvert', complet: 'Complet', annule: 'Annulé' }[depart.statut];
  }

  // Trouve d'abord le profil guide du compte, puis charge départs, réservations et circuits.
  private charger(avecChargement: boolean): void {
    if (avecChargement) this.chargement.set(true);
    this.erreur.set(false);
    this.guideService
      .lister()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (guides) => {
          const moi = this.auth.utilisateur()?.id;
          this.profil.set(guides.find((g) => g.utilisateur_id === moi) ?? null);
          this.chargerDonnees();
        },
        error: () => this.echecChargement(),
      });
  }

  private chargerDonnees(): void {
    const profil = this.profil();
    // Guide sans profil actif : rien à charger, un message l'explique.
    if (profil === null && !this.estAdmin()) {
      this.departs.set([]);
      this.reservations.set([]);
      this.chargement.set(false);
      return;
    }
    forkJoin({
      departs: this.departService.lister(profil ? { guide_id: profil.id } : {}),
      reservations: this.reservationService.lister(),
      circuits: this.circuits().length > 0 ? of(this.circuits()) : this.circuitService.lister(),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ departs, reservations, circuits }) => {
          this.maintenant.set(new Date());
          this.departs.set(departs);
          this.reservations.set(reservations);
          this.circuits.set(circuits);
          this.chargement.set(false);
        },
        error: () => this.echecChargement(),
      });
  }

  private echecChargement(): void {
    this.erreur.set(true);
    this.chargement.set(false);
  }

  protected recharger(): void {
    this.charger(true);
  }

  // --- Création et modification ---

  protected modifier(depart: Depart): void {
    this.erreurForm.set(null);
    this.enModification.set(depart);
  }

  protected abandonnerModification(): void {
    this.erreurForm.set(null);
    this.enModification.set(null);
  }

  protected enregistrer(donnees: DepartInput): void {
    if (this.envoiForm()) return; // évite le double clic
    this.envoiForm.set(true);
    this.erreurForm.set(null);
    const modifie = this.enModification();
    const requete = modifie ? this.departService.modifier(modifie.id, donnees) : this.departService.creer(donnees);
    requete.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.envoiForm.set(false);
        this.enModification.set(null);
        this.reinitForm.update((n) => n + 1);
        this.messages.info(modifie ? 'Départ modifié.' : 'Départ créé.');
        this.charger(false);
      },
      error: (err: HttpErrorResponse) => {
        this.envoiForm.set(false);
        // 400 (date passée, données), 409 (chevauchement), 403 : le message du serveur s'affiche dans le formulaire.
        this.erreurForm.set(messageErreur(err));
      },
    });
  }

  // --- Suppression ---

  protected demanderSuppression(id: number): void {
    this.erreurSuppression.set(null);
    this.suppressionId.set(id);
  }

  protected abandonnerSuppression(): void {
    this.suppressionId.set(null);
  }

  protected supprimer(depart: Depart): void {
    if (this.envoiSuppression()) return;
    this.envoiSuppression.set(true);
    this.departService
      .supprimer(depart.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.envoiSuppression.set(false);
          this.suppressionId.set(null);
          if (this.enModification()?.id === depart.id) this.enModification.set(null);
          this.messages.info('Départ supprimé.');
          this.charger(false);
        },
        error: (err: HttpErrorResponse) => {
          this.envoiSuppression.set(false);
          this.suppressionId.set(null);
          this.erreurSuppression.set({ id: depart.id, texte: messageErreur(err) });
        },
      });
  }

  // --- Voyageurs : confirmer ou refuser ---

  protected changerStatut(changement: ChangementStatut): void {
    if (this.envoiReservationId() !== null) return;
    this.envoiReservationId.set(changement.id);
    this.erreurReservation.set(null);
    this.reservationService
      .modifier(changement.id, { statut: changement.statut })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.envoiReservationId.set(null);
          this.messages.info(changement.statut === 'confirmee' ? 'Réservation confirmée.' : 'Réservation refusée : les places sont libérées.');
          // On recharge : les places restantes et le statut du départ viennent du serveur.
          this.charger(false);
        },
        error: (err: HttpErrorResponse) => {
          this.envoiReservationId.set(null);
          this.erreurReservation.set({ id: changement.id, texte: messageErreur(err) });
        },
      });
  }

  protected erreurReservationId(): number | null {
    return this.erreurReservation()?.id ?? null;
  }
}
