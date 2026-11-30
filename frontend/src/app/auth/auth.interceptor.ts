import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { MessageService } from '../shared/messages/message.service';
import { AuthService } from './auth.service';

// Un seul endroit pour le jeton et les erreurs HTTP, au lieu de le répéter dans chaque service.
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const messages = inject(MessageService);
  const router = inject(Router);

  // Le jeton part seulement vers notre API, jamais vers un autre site.
  // Avec « / » final : « http://localhost:5000.evil.com » ne doit pas recevoir le jeton.
  const versApi = req.url.startsWith(environment.apiUrl + '/');
  const token = auth.token();
  const requete = versApi && token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(requete).pipe(
    catchError((err: HttpErrorResponse) => {
      if (!versApi) return throwError(() => err);

      if (err.status === 0) {
        messages.erreur('Impossible de joindre le serveur. Vérifiez votre connexion et réessayez.');
      } else if (err.status === 401 && !req.url.endsWith('/auth/login')) {
        // Jeton absent, invalide ou expiré (le login a son propre message « identifiants incorrects »).
        const retour = router.url;
        auth.deconnexion();
        messages.erreur('Votre session a expiré ou est invalide. Veuillez vous reconnecter.');
        router.navigate(['/connexion'], { queryParams: retour.startsWith('/connexion') ? {} : { retour } });
      } else if (err.status === 403) {
        messages.erreur('Accès refusé : vous n\'avez pas les droits pour cette action.');
      } else if (err.status >= 500) {
        messages.erreur('Erreur du serveur. Réessayez dans un instant.');
      }
      // 400, 404, 409 : le composant affiche lui-même le message de l'API.
      return throwError(() => err);
    }),
  );
};
