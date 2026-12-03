import { Component, computed, input } from '@angular/core';

// Illustration d'un ksar au coucher du soleil, dessinée en SVG (aucune image externe).
// Composant de présentation : « mode » choisit le grand décor (hero), le bandeau des fiches ou la vignette (carte),
// « variante » change les couleurs du ciel pour que les cartes ne se ressemblent pas toutes.
const CIELS = [
  { haut: '#5b3a3f', milieu: '#a5533a', bas: '#efc27a', colline: '#8a4b2f' },
  { haut: '#2b2a3a', milieu: '#5b3a3f', bas: '#d98b4a', colline: '#6e3a25' },
  { haut: '#3a4a3b', milieu: '#8a6a3f', bas: '#efc27a', colline: '#8a4b2f' },
];

@Component({
  selector: 'app-ksar-art',
  templateUrl: './ksar-art.html',
  styles: `
    :host {
      display: block;
      width: 100%;
      height: 100%;
    }
    svg {
      display: block;
      width: 100%;
      height: 100%;
    }
  `,
})
export class KsarArt {
  readonly mode = input<'hero' | 'bandeau' | 'carte'>('carte');
  readonly variante = input(0);

  // computed : les couleurs suivent la variante sans code supplémentaire dans le gabarit.
  protected readonly ciel = computed(() => CIELS[Math.abs(this.variante()) % CIELS.length]);
}
