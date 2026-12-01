import { Component, EventEmitter, Input, Output } from '@angular/core';

// Confirmation de suppression affichée dans la page (pas de window.confirm : on peut la tester et la styler).
// Composant de présentation : la page décide de l'afficher et appelle l'API.
@Component({
  selector: 'app-confirmation-suppression',
  templateUrl: './confirmation-suppression.html',
  styleUrl: './confirmation-suppression.scss',
})
export class ConfirmationSuppression {
  @Input({ required: true }) question = '';
  @Input() envoi = false;

  @Output() confirmer = new EventEmitter<void>();
  @Output() annuler = new EventEmitter<void>();
}
