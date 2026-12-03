import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Circuit, Difficulte } from '../../circuits/circuit.model';
import { CircuitService } from '../../circuits/circuit.service';
import { CircuitCard } from '../../circuits/circuit-card/circuit-card';
import { Ksar } from '../../ksour/ksar.model';
import { KsarService } from '../../ksour/ksar.service';
import { KsarArt } from '../../shared/ksar-art/ksar-art';
import { DureePipe } from '../../shared/pipes/duree.pipe';
import { PlanKsour } from '../../shared/plan-ksour/plan-ksour';

// Page d'accueil : hero, filtres qui mènent à la liste des circuits, circuits à la une, plan des ksour.
// Les données viennent des services existants ; la page ne fait aucune requête elle-même.
@Component({
  selector: 'app-accueil',
  imports: [ReactiveFormsModule, RouterLink, CircuitCard, KsarArt, PlanKsour, DureePipe],
  templateUrl: './accueil.html',
  styleUrl: './accueil.scss',
})
export class Accueil implements OnInit {
  private readonly circuitService = inject(CircuitService);
  private readonly ksarService = inject(KsarService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly difficultes: { valeur: Difficulte; libelle: string }[] = [
    { valeur: 'facile', libelle: 'Facile' },
    { valeur: 'moyen', libelle: 'Intermédiaire' },
    { valeur: 'difficile', libelle: 'Difficile' },
  ];
  readonly durees = [120, 240, 480];

  readonly recherche = new FormControl('', { nonNullable: true });
  readonly difficulte = new FormControl('', { nonNullable: true });
  readonly dureeMax = new FormControl('', { nonNullable: true });

  // signals : chaque bloc de la page a ses propres états chargement / erreur.
  readonly circuits = signal<Circuit[]>([]);
  readonly chargementCircuits = signal(true);
  readonly erreurCircuits = signal(false);
  readonly ksour = signal<Ksar[]>([]);
  readonly chargementKsour = signal(true);
  readonly erreurKsour = signal(false);

  // Seuls les trois premiers circuits sont mis en avant.
  readonly aLaUne = computed(() => this.circuits().slice(0, 3));

  ngOnInit(): void {
    this.circuitService
      .lister()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (liste) => {
          this.circuits.set(liste);
          this.chargementCircuits.set(false);
        },
        error: () => {
          this.erreurCircuits.set(true);
          this.chargementCircuits.set(false);
        },
      });
    this.ksarService
      .lister()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (liste) => {
          this.ksour.set(liste);
          this.chargementKsour.set(false);
        },
        error: () => {
          this.erreurKsour.set(true);
          this.chargementKsour.set(false);
        },
      });
  }

  // La recherche du hero ouvre la liste des ksour avec ?q=... (la page liste lit déjà ce paramètre).
  rechercher(): void {
    this.router.navigate(['/ksour'], { queryParams: { q: this.recherche.value.trim() || null } });
  }

  // Les filtres ouvrent la liste des circuits avec les mêmes paramètres d'URL que cette page.
  voirCircuits(): void {
    this.router.navigate(['/circuits'], {
      queryParams: { difficulte: this.difficulte.value || null, duree_max: this.dureeMax.value || null },
    });
  }

  ouvrirCircuit(circuit: Circuit): void {
    this.router.navigate(['/circuits', circuit.id]);
  }
}
