import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { MessageService } from '../shared/messages/message.service';
import { Role } from './auth.model';
import { AuthService } from './auth.service';

// Les guards améliorent l'expérience (pas d'écran inutile) mais ne protègent rien :
// la vraie protection reste l'API, qui renvoie 401 ou 403 selon le jeton.

// Visiteur non connecté : renvoi vers la connexion, avec la page voulue pour y revenir après.
export const authGuard: CanActivateFn = (_route, state) => {
  const router = inject(Router);
  if (inject(AuthService).estConnecte()) return true;
  return router.createUrlTree(['/connexion'], { queryParams: { retour: state.url } });
};

// Fabrique : roleGuard('guide', 'admin') autorise ces rôles seulement. À placer après authGuard.
export function roleGuard(...roles: Role[]): CanActivateFn {
  return () => {
    const role = inject(AuthService).role();
    if (role !== null && roles.includes(role)) return true;
    inject(MessageService).erreur('Accès refusé : cette page est réservée à un autre profil.');
    return inject(Router).createUrlTree(['/']);
  };
}
