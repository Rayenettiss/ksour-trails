import { HttpErrorResponse } from '@angular/common/http';

// Aide commune aux pages Connexion et Inscription.

// Message à afficher pour une erreur HTTP : celui du serveur (400, 401, 409) sinon un texte général.
export function messageErreur(err: HttpErrorResponse): string {
  if (err.status === 0) return "Impossible de joindre le serveur. Vérifiez votre connexion et réessayez.";
  const message = (err.error as { message?: unknown } | null)?.message;
  return typeof message === 'string' ? message : 'Une erreur est survenue. Réessayez plus tard.';
}

// Le paramètre `retour` vient de l'URL : on n'accepte qu'un chemin interne (pas de redirection vers un autre site).
export function urlRetour(retour: string | null): string {
  return retour && retour.startsWith('/') && !retour.startsWith('//') ? retour : '/';
}
