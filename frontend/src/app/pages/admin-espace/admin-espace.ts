import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

// Coquille de /admin : sous-navigation (Ksour, Circuits, Guides) et zone où s'affiche la page enfant.
import { PageEntete } from '../../shared/page-entete/page-entete';

@Component({
  selector: 'app-admin-espace',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, PageEntete],
  templateUrl: './admin-espace.html',
  styleUrl: './admin-espace.scss',
})
export class AdminEspace {
  protected readonly onglets = [
    { chemin: '/admin/ksour', libelle: 'Ksour' },
    { chemin: '/admin/circuits', libelle: 'Circuits' },
    { chemin: '/admin/guides', libelle: 'Guides' },
  ];
}
