import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

// Barre de navigation commune. Les liens selon le rôle (guide, admin)
// et le bouton de déconnexion seront ajoutés avec la session (prompt 018).
@Component({
  selector: 'app-nav-bar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './nav-bar.html',
  styleUrl: './nav-bar.scss',
})
export class NavBar {
  // Un tableau + @for évite de répéter six fois la même balise <a>.
  protected readonly liens = [
    { chemin: '/ksour', libelle: 'Ksour' },
    { chemin: '/circuits', libelle: 'Circuits' },
    { chemin: '/constructeur', libelle: 'Constructeur' },
    { chemin: '/guides', libelle: 'Guides' },
    { chemin: '/mes-reservations', libelle: 'Mes réservations' },
  ];
}
