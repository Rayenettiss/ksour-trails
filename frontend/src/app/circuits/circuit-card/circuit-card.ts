import { DecimalPipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { BadgeDifficulte } from '../../shared/badge-difficulte/badge-difficulte';
import { KsarArt } from '../../shared/ksar-art/ksar-art';
import { DureePipe } from '../../shared/pipes/duree.pipe';
import { PrixTndPipe } from '../../shared/pipes/prix-tnd.pipe';
import { Circuit } from '../circuit.model';

// Composant de présentation : reçoit un circuit (@Input), prévient le parent du choix (@Output).
// Aucune requête ici : la page décide de naviguer vers la fiche.
@Component({
  selector: 'app-circuit-card',
  imports: [DecimalPipe, DureePipe, PrixTndPipe, KsarArt, BadgeDifficulte],
  templateUrl: './circuit-card.html',
  styleUrl: './circuit-card.scss',
})
export class CircuitCard {
  @Input({ required: true }) circuit!: Circuit;
  // « horizontal » : disposition de la page liste ; « vertical » : grille de l'accueil.
  @Input() disposition: 'vertical' | 'horizontal' = 'vertical';
  @Output() choisi = new EventEmitter<Circuit>();

  choisir(): void {
    this.choisi.emit(this.circuit);
  }
}
