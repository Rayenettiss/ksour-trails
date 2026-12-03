import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, of, switchMap, tap } from 'rxjs';
import { Circuit, Difficulte } from '../../circuits/circuit.model';
import { CircuitService } from '../../circuits/circuit.service';
import { CircuitCard } from '../../circuits/circuit-card/circuit-card';
import { Ksar } from '../../ksour/ksar.model';
import { KsarService } from '../../ksour/ksar.service';
import { PageEntete } from '../../shared/page-entete/page-entete';
import { DureePipe } from '../../shared/pipes/duree.pipe';
import { PlanKsour } from '../../shared/plan-ksour/plan-ksour';

// Page liste : les filtres vivent dans l'URL (?difficulte=...&duree_max=...),
// donc un lien ou un rechargement garde le filtre.
@Component({
  selector: 'app-circuits-list',
  imports: [ReactiveFormsModule, RouterLink, CircuitCard, DureePipe, PageEntete, PlanKsour],
  templateUrl: './circuits-list.html',
  styleUrl: './circuits-list.scss',
})
export class CircuitsList implements OnInit {
  private readonly service = inject(CircuitService);
  private readonly ksarService = inject(KsarService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly difficultes: Difficulte[] = ['facile', 'moyen', 'difficile'];
  // Durées maximales proposées, en minutes (affichées avec le pipe duree).
  readonly durees = [120, 240, 480];

  // signals : le template se met à jour sans rechargement
  readonly circuits = signal<Circuit[]>([]);
  readonly ksour = signal<Ksar[]>([]); // pour le plan schématique
  readonly chargement = signal(true);
  readonly erreur = signal(false);
  readonly sousTitre = computed(() =>
    this.chargement() || this.erreur() ? 'À parcourir avec un guide local.' : `${this.circuits().length} circuit${this.circuits().length > 1 ? 's' : ''} à parcourir avec un guide local.`,
  );

  readonly difficulte = new FormControl('', { nonNullable: true });
  readonly dureeMax = new FormControl('', { nonNullable: true });

  ngOnInit(): void {
    // Le plan est un décor : si la liste des ksour échoue, la page des circuits reste utilisable.
    this.ksarService
      .lister()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({ next: (liste) => this.ksour.set(liste), error: () => this.ksour.set([]) });

    // Chaque changement des paramètres d'URL relance la requête (switchMap annule la précédente).
    this.route.queryParamMap
      .pipe(
        tap((params) => {
          this.difficulte.setValue(params.get('difficulte') ?? '', { emitEvent: false });
          this.dureeMax.setValue(params.get('duree_max') ?? '', { emitEvent: false });
          this.chargement.set(true);
          this.erreur.set(false);
        }),
        switchMap((params) => {
          const d = params.get('difficulte');
          const duree = Number(params.get('duree_max'));
          return this.service
            .lister({
              difficulte: this.difficultes.find((x) => x === d),
              duree_max: Number.isInteger(duree) && duree > 0 ? duree : undefined,
            })
            .pipe(
              catchError(() => {
                this.erreur.set(true);
                return of<Circuit[]>([]);
              }),
            );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((liste) => {
        this.circuits.set(liste);
        this.chargement.set(false);
      });

    this.difficulte.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.appliquerFiltres());
    this.dureeMax.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.appliquerFiltres());
  }

  reinitialiser(): void {
    this.difficulte.setValue('', { emitEvent: false });
    this.dureeMax.setValue('', { emitEvent: false });
    this.appliquerFiltres();
  }

  ouvrirFiche(circuit: Circuit): void {
    this.router.navigate(['/circuits', circuit.id]);
  }

  private appliquerFiltres(): void {
    this.router.navigate([], {
      queryParams: { difficulte: this.difficulte.value || null, duree_max: this.dureeMax.value || null },
    });
  }
}
