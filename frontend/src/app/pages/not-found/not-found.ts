import { Component } from '@angular/core';

// Page simple : texte statique.
@Component({
  selector: 'app-not-found',
  template: `
    <h1>Page introuvable</h1>
    <p>Cette page n'existe pas.</p>
  `,
})
export class NotFound {}
