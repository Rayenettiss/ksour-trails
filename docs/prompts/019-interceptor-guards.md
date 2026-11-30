# Prompt 019 — Interceptor HTTP et guards d'accès

**Agent** : frontend — skills : angular-guards-interceptors, angular-signals-store, angular-feature, git-pr-workflow, prompt-journal, kanban-issues
**Branche** : feature/front-guards
**Issue** : #24
**Date** : 2026-11-30

## Prompt

Interceptor HTTP qui ajoute le token et centralise les erreurs (401 redirige vers la connexion, message d'erreur affiché). Guards `authGuard` et `roleGuard(roles)` sur les routes voyageur, guide et admin. Terminé quand : une route admin refuse un voyageur.

## Résultat

- `auth/auth.interceptor.ts` : `authInterceptor` (`HttpInterceptorFn`), enregistré par `provideHttpClient(withInterceptors([authInterceptor]))` dans `app.config.ts`. Ajoute `Authorization: Bearer` seulement si l'URL commence par `environment.apiUrl`. Erreurs : 401 (sauf `/auth/login`) = déconnexion + message + redirection vers `/connexion?retour=<page>` ; 403 = « Accès refusé » ; status 0 = message réseau ; 5xx = message serveur ; 400, 404, 409 renvoyées telles quelles au composant.
- `shared/messages/message.service.ts` : `MessageService` à Signal (`message` en lecture seule, `erreur()`, `info()`, `fermer()`, disparition après 8 s). Affiché dans `app.html` (`role="alert"` pour une erreur, `status` pour une info, bouton « Fermer »), styles dans `app.scss`.
- `auth/guards.ts` : `authGuard` (renvoie vers `/connexion?retour=<url>`) et `roleGuard(...roles)` (fabrique ; mauvais rôle = message « Accès refusé » et redirection vers l'accueil).
- `app.routes.ts` : `/mes-reservations` et `/departs/:id/reserver` = connecté (voyageur, guide, admin) ; `/guide` = guide ou admin ; `/admin` = admin. Commentaire du prompt 022 remplacé.
- NavBar : utilise `auth.estConnecte()` (remarque du reviewer du 018).
- Rappel : les guards servent le confort, la vraie protection reste l'API (401 et 403).
- Vérifications réelles : `ng build` sans erreur. PostgreSQL 16 local jetable (port 55432, authentification `trust`, rien dans le dépôt, supprimé ensuite), API `node src/server.js`, `ng serve`, Playwright (Chromium) :
  - visiteur sur `/admin`, `/guide`, `/mes-reservations`, `/departs/1/reserver` : redirigé vers `/connexion?retour=...` (ex. `?retour=%2Fadmin`).
  - voyageur : `/admin` et `/guide` renvoient à l'accueil avec le message « Accès refusé : cette page est réservée à un autre profil. » (`role="alert"`) ; `/mes-reservations` et `/departs/1/reserver` s'ouvrent ; le message se ferme au clic.
  - guide (rôle changé par `UPDATE` en base) : lien Espace guide visible, `/guide` s'ouvre, `/admin` refusé. Admin : lien Administration visible, `/admin` et `/guide` s'ouvrent.
  - requêtes vers l'API : `GET /ksour` porte l'en-tête Authorization une fois connecté, `POST /auth/login` ne le porte pas (pas de jeton à ce moment).
  - faux jeton dans `localStorage` : un appel réel vers `/reservations` renvoie 401 de l'API, la session est vidée, redirection vers `/connexion?retour=%2Fksour` avec le message « Votre session a expiré ou est invalide ».
  - API arrêtée : message « Impossible de joindre le serveur. Vérifiez votre connexion et réessayez. »
  - mauvais mot de passe : le formulaire affiche « Email ou mot de passe incorrect » (le 401 du login n'est pas traité comme une session expirée).
- Non fait / limites : le fait que l'en-tête ne soit pas envoyé vers un autre domaine n'a pas été vérifié en navigateur (seulement par le code `versApi`) ; le 403 de l'interceptor n'a pas été déclenché en navigateur (aucune page n'appelle encore une route protégée par rôle) ; pas de test unitaire (prompt 024).

## Difficultés et décisions

- **Aucune page n'appelle encore une route protégée** : pour tester le 401 réel, Playwright a redirigé l'appel `GET /ksour` de la liste vers `/reservations` (l'API a répondu 401 pour de vrai, pas de réponse simulée).
- **Boucle de redirection** : l'interceptor n'ajoute pas `retour` si on est déjà sur `/connexion`, et ignore le 401 de `/auth/login`.
- **Après un 401, un message précédent** peut rester affiché sur la page de connexion (le dernier message remplace le précédent, 8 s maximum) : accepté, simple et lisible.
- **Mauvais rôle** : redirection vers l'accueil plutôt qu'une page dédiée, avec un message global (un seul mécanisme d'affichage).
- **Réservation** : l'API n'autorise `POST /reservations` qu'au rôle voyageur, alors que la route `/departs/:id/reserver` est ouverte à guide et admin (consigne du prompt). Un guide qui valide le formulaire recevra donc un 403 affiché par l'interceptor ; à rediscuter lors du formulaire de réservation.
- Le jeton et la session restent dans `localStorage` (lisibles par un script de la page) : acceptable pour ce projet, à signaler dans le rapport.

- Verdict du reviewer (agent en lecture seule) : prêt à fusionner, aucun point bloquant. Remarque corrigée : la comparaison d'URL de l'interceptor utilise maintenant `apiUrl + '/'`. Restent : pas de test unitaire de l'interceptor ni des guards (prompt 024) ; `/departs/:id/reserver` est ouverte au guide et à l'admin alors que l'API n'autorise `POST /reservations` qu'au voyageur (403 possible). Cette PR dépend de la PR #50 (prompt 018) à fusionner d'abord.

## Ce que j'ai compris / modifié

