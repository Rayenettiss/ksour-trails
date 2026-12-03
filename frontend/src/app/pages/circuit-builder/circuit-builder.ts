import { DecimalPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { CircuitBuilderStore } from '../../circuits/circuit-builder.store';
import { StepsPicker } from '../../circuits/steps-picker/steps-picker';
import { Ksar } from '../../ksour/ksar.model';
import { KsarService } from '../../ksour/ksar.service';
import { PageEntete } from '../../shared/page-entete/page-entete';
import { PlanKsour } from '../../shared/plan-ksour/plan-ksour';
import { DureePipe } from '../../shared/pipes/duree.pipe';
import { PrixTndPipe } from '../../shared/pipes/prix-tnd.pipe';

// Page /constructeur : charge les ksour via le service, l'état du circuit vit dans le store.
@Component({
  selector: 'app-circuit-builder',
  imports: [StepsPicker, DureePipe, PrixTndPipe, DecimalPipe, PageEntete, PlanKsour],
  templateUrl: './circuit-builder.html',
  styleUrl: './circuit-builder.scss',
})
export class CircuitBuilder implements OnInit {
  private readonly service = inject(KsarService);
  readonly store = inject(CircuitBuilderStore);

  readonly tous = signal<Ksar[]>([]);
  readonly chargement = signal(true);
  readonly erreur = signal(false);

  ngOnInit(): void {
    this.charger();
  }

  charger(): void {
    this.chargement.set(true);
    this.erreur.set(false);
    this.service.lister().subscribe({
      next: (l) => {
        this.tous.set(l);
        this.chargement.set(false);
      },
      error: () => {
        this.erreur.set(true);
        this.chargement.set(false);
      },
    });
  }
}
