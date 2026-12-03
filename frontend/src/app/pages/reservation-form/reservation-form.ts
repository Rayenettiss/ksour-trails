import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { messageErreur } from '../../auth/auth-formulaire';
import { AuthService } from '../../auth/auth.service';
import { Depart } from '../../departs/depart.model';
import { DepartService } from '../../departs/depart.service';
import { PlacesSelector } from '../../departs/places-selector/places-selector';
import { ReservationService } from '../../reservations/reservation.service';
import { MessageService } from '../../shared/messages/message.service';
import { DureePipe } from '../../shared/pipes/duree.pipe';
import { capaciteMax } from '../../shared/validators/capacite-max';
import { dateFuture } from '../../shared/validators/date-future';

// Page /departs/:id/reserver : charge le départ, puis un formulaire réactif dont les règles
// (capacité, date non passée) reprennent celles de l'API. L'API revalide de toute façon.
import { PageEntete } from '../../shared/page-entete/page-entete';

@Component({
  selector: 'app-reservation-form',
  imports: [ReactiveFormsModule, RouterLink, DatePipe, DureePipe, PlacesSelector, PageEntete],
  templateUrl: './reservation-form.html',
  styleUrl: './reservation-form.scss',
})
export class ReservationForm implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly departs = inject(DepartService);
  private readonly reservations = inject(ReservationService);
  private readonly auth = inject(AuthService);
  private readonly messages = inject(MessageService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly depart = signal<Depart | null>(null);
  protected readonly chargement = signal(true);
  protected readonly introuvable = signal(false);
  protected readonly erreur = signal(false);

  // Places restantes : dérivées du départ, jamais recopiées à la main.
  protected readonly restantes = computed(() => this.depart()?.places_restantes ?? 0);
  // L'API n'autorise la réservation qu'au voyageur (403 sinon) : on le dit avant de remplir le formulaire.
  protected readonly peutReserver = computed(() => this.auth.role() === 'voyageur');
  protected readonly annule = computed(() => this.depart()?.statut === 'annule');

  protected readonly form = this.fb.nonNullable.group({
    // Champ non affiché : il porte la date du départ pour que dateFuture la contrôle dans le formulaire.
    dateDepart: ['', [Validators.required, dateFuture]],
    nbPersonnes: [
      1,
      [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/), capaciteMax(() => this.restantes())],
    ],
    remarque: ['', [Validators.maxLength(500)]],
  });

  // Signal : le sélecteur de places se met à jour à chaque saisie.
  protected readonly nbPersonnes = toSignal(this.form.controls.nbPersonnes.valueChanges, { initialValue: 1 });

  protected readonly envoi = signal(false);
  protected readonly erreurServeur = signal<string | null>(null);

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(id) || id < 1) {
      this.introuvable.set(true);
      this.chargement.set(false);
      return;
    }
    this.charger(id);
  }

  private charger(id: number): void {
    this.departs
      .obtenir(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (depart) => {
          this.depart.set(depart);
          this.form.controls.dateDepart.setValue(depart.date_heure);
          // Les places restantes ont changé : on refait le contrôle de capacité.
          this.form.controls.nbPersonnes.updateValueAndValidity();
          this.chargement.set(false);
        },
        error: (err: HttpErrorResponse) => {
          if (err.status === 404) this.introuvable.set(true);
          else this.erreur.set(true);
          this.chargement.set(false);
        },
      });
  }

  protected changerPlaces(nombre: number): void {
    const champ = this.form.controls.nbPersonnes;
    champ.setValue(nombre);
    champ.markAsDirty();
  }

  protected soumettre(): void {
    const depart = this.depart();
    if (!depart || !this.peutReserver() || this.envoi()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { nbPersonnes, remarque } = this.form.getRawValue();
    this.envoi.set(true);
    this.erreurServeur.set(null);
    this.reservations
      .creer({ depart_id: depart.id, nb_personnes: nbPersonnes, remarque })
      .subscribe({
        next: () => {
          this.messages.info('Votre réservation est enregistrée. Elle est en attente de confirmation par le guide.');
          this.router.navigateByUrl('/mes-reservations');
        },
        error: (err: HttpErrorResponse) => {
          this.erreurServeur.set(messageErreur(err));
          this.envoi.set(false);
          // 409 : les places ont changé entre-temps, on recharge pour afficher le vrai nombre.
          if (err.status === 409) this.charger(depart.id);
        },
      });
  }
}
