import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, of, switchMap, tap } from 'rxjs';
import { Circuit, Etape } from '../../circuits/circuit.model';
import { CircuitService } from '../../circuits/circuit.service';
import { Depart } from '../../departs/depart.model';
import { DureePipe } from '../../shared/pipes/duree.pipe';
import { PrixTndPipe } from '../../shared/pipes/prix-tnd.pipe';

// Page fiche : lit :id, charge le circuit (étapes incluses) puis ses départs.
import { BadgeDifficulte } from '../../shared/badge-difficulte/badge-difficulte';
import { KsarArt } from '../../shared/ksar-art/ksar-art';

@Component({
  selector: 'app-circuit-detail',
  imports: [RouterLink, DatePipe, DecimalPipe, DureePipe, PrixTndPipe, KsarArt, BadgeDifficulte],
  templateUrl: './circuit-detail.html',
  styleUrl: './circuit-detail.scss',
})
export class CircuitDetail implements OnInit {
  private readonly service = inject(CircuitService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly circuit = signal<Circuit | null>(null);
  readonly departs = signal<Depart[]>([]);
  readonly chargement = signal(true);
  readonly introuvable = signal(false);
  readonly erreur = signal(false);
  // Erreur séparée : un échec des départs ne doit pas cacher la fiche.
  readonly erreurDeparts = signal(false);

  ngOnInit(): void {
    // paramMap émet à chaque changement d'id (navigation /circuits/1 -> /circuits/2 sans recréer la page).
    this.route.paramMap
      .pipe(
        tap(() => {
          this.chargement.set(true);
          this.introuvable.set(false);
          this.erreur.set(false);
          this.erreurDeparts.set(false);
          this.circuit.set(null);
          this.departs.set([]);
        }),
        switchMap((params) => {
          const id = Number(params.get('id'));
          if (!Number.isInteger(id) || id < 1) {
            this.introuvable.set(true);
            return of(null);
          }
          return this.service.obtenir(id).pipe(
            tap((c) => {
              // Les départs se chargent après l'affichage de la fiche.
              this.service
                .departs(c.id)
                .pipe(
                  catchError(() => {
                    this.erreurDeparts.set(true);
                    return of<Depart[]>([]);
                  }),
                  takeUntilDestroyed(this.destroyRef),
                )
                .subscribe((d) => this.departs.set(d));
            }),
            catchError((e: HttpErrorResponse) => {
              if (e.status === 404) this.introuvable.set(true);
              else this.erreur.set(true);
              return of(null);
            }),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((circuit) => {
        this.circuit.set(circuit);
        this.chargement.set(false);
      });
  }

  // Étapes triées par « ordre » : l'ordre est une donnée métier, on ne le suppose pas du tableau.
  etapesOrdonnees(circuit: Circuit): Etape[] {
    return [...circuit.etapes].sort((a, b) => a.ordre - b.ordre);
  }

  reservable(depart: Depart): boolean {
    return depart.statut === 'ouvert' && depart.places_restantes > 0;
  }
}
