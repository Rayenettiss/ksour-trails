import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../auth/auth.service';

// Barre de navigation commune : liens publics, puis liens et bouton selon la session (signaux de AuthService).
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
  ];

  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  // computed : la liste se recalcule seule quand la session change. Pas de rôle en dur dans le gabarit.
  protected readonly liensSession = computed(() => {
    const role = this.auth.role();
    if (role === null) return [];
    const liens = [{ chemin: '/mes-reservations', libelle: 'Mes réservations' }];
    if (role === 'guide' || role === 'admin') liens.push({ chemin: '/guide/departs', libelle: 'Espace guide' });
    if (role === 'admin') liens.push({ chemin: '/admin', libelle: 'Administration' });
    return liens;
  });

  // signal : le menu mobile s'ouvre et se replie sans manipuler le DOM.
  protected readonly ouvert = signal(false);

  protected basculer(): void {
    this.ouvert.update((o) => !o);
  }

  protected fermer(): void {
    this.ouvert.set(false);
  }

  protected deconnecter(): void {
    this.fermer();
    this.auth.deconnexion();
    this.router.navigateByUrl('/');
  }
}
