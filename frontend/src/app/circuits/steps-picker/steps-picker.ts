import { Component, input, output } from '@angular/core';
import { Ksar } from '../../ksour/ksar.model';

// Composant de présentation : liste de cases à cocher. Il ne connaît ni le store ni l'API,
// il reçoit les ksour et les identifiants cochés, et signale le clic.
@Component({
  selector: 'app-steps-picker',
  templateUrl: './steps-picker.html',
  styleUrl: './steps-picker.scss',
})
export class StepsPicker {
  readonly ksour = input.required<Ksar[]>();
  readonly selectionnes = input<number[]>([]);
  readonly basculer = output<Ksar>();

  estCoche(id: number): boolean {
    return this.selectionnes().includes(id);
  }
}
