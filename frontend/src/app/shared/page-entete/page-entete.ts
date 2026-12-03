import { Component, input } from '@angular/core';

// Bandeau vert en tête de page : un seul <h1> par page, avec un sous-titre facultatif.
@Component({
  selector: 'app-page-entete',
  template: `
    <section>
      <div class="conteneur">
        <h1>{{ titre() }}</h1>
        @if (sousTitre()) {
          <p>{{ sousTitre() }}</p>
        }
      </div>
    </section>
  `,
  styles: `
    section {
      background: var(--palmier);
    }
    .conteneur {
      padding-block: 2.5rem;
    }
    h1 {
      margin: 0;
      color: var(--blanc);
      font-size: clamp(1.9rem, 5vw, 2.5rem);
    }
    p {
      margin: 0.5rem 0 0;
      color: var(--palmier-clair);
      font-size: 1.05rem;
    }
  `,
})
export class PageEntete {
  readonly titre = input.required<string>();
  readonly sousTitre = input('');
}
