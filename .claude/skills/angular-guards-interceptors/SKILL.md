---
name: angular-guards-interceptors
description: Protéger les routes avec des guards fonctionnels (connexion, rôle) et centraliser le jeton et les erreurs avec un interceptor HTTP. Bonus valorisé du cours.
---

# Guards et interceptors

## Interceptor (`HttpInterceptorFn`)
- Ajoute `Authorization: Bearer <token>` aux requêtes vers l'API seulement (vérifier l'URL de base).
- Intercepte les erreurs : 401 supprime la session et redirige vers `/connexion`, 403 affiche « Accès refusé », réseau coupé affiche un message clair. Les erreurs 400 et 409 sont renvoyées au composant pour affichage dans le formulaire.
- Enregistrement : `provideHttpClient(withInterceptors([authInterceptor]))` dans `app.config.ts`.

```ts
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).token();
  const requete = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;
  return next(requete).pipe(catchError(err => { /* 401 -> déconnexion */ return throwError(() => err); }));
};
```

## Guards (`CanActivateFn`)
- `authGuard` : connecté, sinon `router.createUrlTree(['/connexion'], { queryParams: { retour: state.url } })`.
- `roleGuard(...roles)` : fabrique qui lit `AuthService.role()`.
- Appliqués dans les routes : `canActivate: [authGuard, roleGuard('admin')]`.

## Règles
- Le guard améliore l'expérience ; **la vraie protection reste l'API** (401 et 403). Le dire dans le rapport.
- Pas de rôle codé en dur dans les composants : tout passe par `AuthService`.
- Message clair quand une route est refusée.

## Définition de terminé
Un voyageur ne peut pas ouvrir une route admin, un token expiré renvoie à la connexion, les requêtes de l'API portent le jeton. Chaque comportement est testé ou vérifié à la main et noté dans le journal.
