import { Component, EventEmitter, Input, Output } from '@angular/core';
import { KsarArt } from '../../shared/ksar-art/ksar-art';
import { Ksar } from '../ksar.model';

// Composant de présentation : reçoit un ksar (@Input), prévient le parent du choix (@Output).
// Aucune requête ici : c'est la page qui décide quoi faire (naviguer vers la fiche).
@Component({
  selector: 'app-ksar-card',
  imports: [KsarArt],
  templateUrl: './ksar-card.html',
  styleUrl: './ksar-card.scss',
})
export class KsarCard {
  @Input({ required: true }) ksar!: Ksar;
  @Output() choisi = new EventEmitter<Ksar>();

  choisir(): void {
    this.choisi.emit(this.ksar);
  }
}
