import { Component } from '@angular/core';

// Page vide : le contenu arrive dans un prompt suivant.
@Component({
  selector: 'app-not-found',
  template: `
    <h1>Page introuvable</h1>
    <p>Cette page n'existe pas.</p>
  `,
})
export class NotFound {}
