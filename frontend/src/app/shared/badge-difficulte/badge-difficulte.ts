import { Component, computed, input } from '@angular/core';
import { Difficulte } from '../../circuits/circuit.model';

// Pastille de difficulté : Facile (vert clair), Intermédiaire (beige), Difficile (ocre).
// Le texte est toujours écrit en toutes lettres : la couleur seule ne porte pas l'information.
const LIBELLES: Record<Difficulte, string> = { facile: 'Facile', moyen: 'Intermédiaire', difficile: 'Difficile' };

@Component({
  selector: 'app-badge-difficulte',
  template: `<span class="badge-diff" [class]="difficulte()">{{ libelle() }}</span>`,
  styles: `
    .badge-diff {
      display: inline-block;
      padding: 0.35rem 0.75rem;
      border-radius: 999px;
      background: var(--palmier-clair);
      color: var(--palmier-hover);
      font: 600 0.8rem/1.2 var(--police-texte);
    }
    .moyen {
      background: var(--ocre-clair);
      color: var(--ocre-fonce);
    }
    .difficile {
      background: var(--ocre);
      color: var(--blanc);
    }
  `,
})
export class BadgeDifficulte {
  readonly difficulte = input.required<Difficulte>();
  protected readonly libelle = computed(() => LIBELLES[this.difficulte()] ?? this.difficulte());
}
