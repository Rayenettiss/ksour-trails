import { Component, input, output } from '@angular/core';

// Composant de présentation : choix du nombre de personnes (boutons − / + et saisie directe).
// Il ne connaît ni l'API ni le formulaire : il reçoit la valeur et le maximum, il signale les changements.
// La saisie directe peut dépasser le maximum : c'est le validateur capaciteMax du formulaire qui bloque l'envoi.
@Component({
  selector: 'app-places-selector',
  templateUrl: './places-selector.html',
  styleUrl: './places-selector.scss',
})
export class PlacesSelector {
  readonly valeur = input.required<number>();
  readonly max = input.required<number>(); // places restantes du départ
  readonly idChamp = input('nb-personnes'); // pour relier le <label> de la page à la saisie
  readonly invalide = input(false); // la page indique si la valeur est refusée : bordure rouge + aria-invalid
  readonly valeurChange = output<number>();
  readonly quitte = output<void>(); // le champ perd le focus : la page marque le champ « touché »

  protected changer(nouvelle: number): void {
    this.valeurChange.emit(nouvelle);
  }

  protected saisie(evenement: Event): void {
    const texte = (evenement.target as HTMLInputElement).value;
    // Champ vidé ou illisible : 0, que le formulaire refuse (minimum 1).
    this.valeurChange.emit(texte === '' ? 0 : Number(texte));
  }
}
