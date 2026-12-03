import { Component } from '@angular/core';

// Pied de page commun, affiché sous toutes les pages.
@Component({
  selector: 'app-pied-de-page',
  template: `
    <footer>
      <div class="conteneur">
        <span class="marque">Ksour Trails</span>
        <span>Circuits patrimoniaux dans les ksour du Sud tunisien</span>
        <span>Projet universitaire · Module Développement Angular</span>
      </div>
    </footer>
  `,
  styles: `
    footer {
      background: var(--encre);
      color: var(--bordure);
      font-size: 0.9rem;
    }
    .conteneur {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 1rem;
      padding-block: 2rem;
    }
    .marque {
      color: var(--blanc);
      font: 700 1.1rem var(--police-titre);
    }
  `,
})
export class PiedDePage {}
