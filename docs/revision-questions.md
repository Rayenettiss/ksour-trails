# Banque de questions pour la soutenance

Pour réviser : cache les réponses, essaie de répondre à voix haute, puis compare. Chaque réponse est courte, comme à l'oral. La mention **Dans mon projet** indique où le montrer (chemins relatifs à `frontend/src/app/`, sauf mention contraire). Le guide « où est quoi » est dans `docs/revision-soutenance.md`.

Niveaux : ⭐ à connaître absolument, ⭐⭐ probable, ⭐⭐⭐ pour aller plus loin.

---

## A. Angular : les bases

**1. ⭐ Qu'est-ce qu'Angular ?**
Un framework TypeScript de Google pour construire des applications web monopages (SPA). Il fournit les composants, le routage, les formulaires, le client HTTP, l'injection de dépendances et les tests.

**2. ⭐ Qu'est-ce qu'une SPA ?**
Une seule page HTML est chargée ; ensuite JavaScript change l'affichage et appelle l'API sans recharger la page. Le routeur Angular simule la navigation.

**3. ⭐ Quelle différence entre un framework et une bibliothèque ?**
Avec une bibliothèque (React) j'appelle le code, avec un framework (Angular) c'est lui qui impose la structure et appelle mon code. Angular inclut routeur, formulaires et HTTP ; React laisse choisir.

**4. ⭐ Pourquoi TypeScript ?**
Il ajoute le typage statique : les erreurs se voient à la compilation (par exemple appeler `circuit.prixx`). Il aide l'éditeur (autocomplétion) et la lisibilité. Les modèles du projet sont dans `circuits/circuit.model.ts`, `ksour/ksar.model.ts`, etc.

**5. ⭐ Qu'est-ce qu'Angular CLI ? Quelles commandes connais-tu ?**
L'outil en ligne de commande : `ng new` (créer), `ng serve` (lancer en développement), `ng build` (construire pour la production), `ng test` (tests), `ng generate component` (générer). Dans mon projet : `npx ng serve`, `npx ng test --watch=false`, `npx ng build`.

**6. ⭐⭐ Que contient le dossier `dist` après `ng build` ?**
Les fichiers statiques (HTML, JS, CSS) optimisés. Dans mon `frontend/Dockerfile`, c'est ce dossier que Nginx sert.

**7. ⭐⭐ Quels sont les fichiers importants d'un projet Angular ?**
`angular.json` (configuration du build), `package.json` (dépendances), `src/main.ts` (point d'entrée), `src/app/app.config.ts` (configuration de l'application), `src/app/app.routes.ts` (routes), `src/index.html`, `src/styles.scss` (styles globaux), `environments/` (URL de l'API).

**8. ⭐ Qu'est-ce qu'un composant standalone ? Et un NgModule ?**
Un composant standalone déclare lui-même ses dépendances dans `imports: [...]`, sans module. Avant, il fallait déclarer chaque composant dans un `NgModule`. Depuis les versions récentes, standalone est le choix par défaut. Mon projet n'a aucun NgModule : voir `app.ts` (`imports: [RouterOutlet, NavBar, PiedDePage]`).

**6bis. ⭐⭐ Où démarre l'application ?**
`main.ts` appelle `bootstrapApplication(App, appConfig)`. `App` (`app.ts`) est le composant racine, avec le sélecteur `app-root` placé dans `index.html`.

---

## B. Composants et templates

**9. ⭐ Qu'est-ce qu'un composant ?**
Une classe TypeScript décorée par `@Component` qui associe une logique, un template HTML et des styles. C'est la brique de l'interface. Exemple : `circuits/circuit-card/circuit-card.ts` et son `.html`.

**10. ⭐ Que contient le décorateur `@Component` ?**
`selector` (nom de la balise), `imports` (autres composants, pipes, directives utilisés), `templateUrl` ou `template`, `styleUrl` ou `styles`.

**11. ⭐ Quels types de liaison de données (data binding) existe-t-il ?**
- Interpolation : `{{ circuit.titre }}` (classe vers vue).
- Liaison de propriété : `[disabled]="envoi()"` (classe vers vue).
- Liaison d'événement : `(click)="fermer()"` (vue vers classe).
- Liaison bidirectionnelle : `[(ngModel)]` (dans mon projet je n'en ai pas : formulaires réactifs).

**12. ⭐ Comment un composant parent communique avec un composant enfant ?**
Parent vers enfant : `@Input()` (ou `input()`). Enfant vers parent : `@Output()` avec un `EventEmitter`. Dans mon projet : `reservations/reservation-card/reservation-card.ts` reçoit `reservation`, `depart`, `annulationPermise` et émet `demanderAnnulation`, `confirmerAnnulation`, `abandonner`.

**13. ⭐ Pourquoi des composants « de présentation » ?**
Ils reçoivent tout par `@Input`, n'appellent pas l'API et préviennent la page par `@Output`. Ils sont réutilisables et faciles à tester. Exemples : `shared/admin-table`, `shared/badge-difficulte`, `shared/ksar-art`. Les pages (`pages/`) font l'appel aux services.

**14. ⭐⭐ Quelle différence entre `@Input()` et `input()` ?**
`@Input()` est le décorateur classique ; `input()` est la version en signal (lue avec `valeur()`), utilisable dans `computed`. Les deux existent dans mon projet : `@Input` dans `admin-table`, `reservation-card` ; `input.required<...>()` dans `plan-ksour`, `badge-difficulte`.

**15. ⭐⭐ Que veut dire `required: true` sur un input ?**
Le parent doit obligatoirement le fournir, sinon erreur de compilation.

**16. ⭐⭐ Quel est le cycle de vie d'un composant ?**
Principaux crochets : `ngOnChanges` (un `@Input` change), `ngOnInit` (initialisation, une fois), `ngDoCheck`, `ngAfterViewInit` (vue prête), `ngOnDestroy` (nettoyage). Dans mon projet : `ngOnInit` dans `pages/reservation-form/reservation-form.ts` pour lire l'identifiant et charger le départ ; `ngOnChanges` dans `departs/depart-form/depart-form.ts`.

**17. ⭐⭐ Différence entre le constructeur et `ngOnInit` ?**
Le constructeur sert à l'injection (et à initialiser des champs) ; `ngOnInit` s'exécute après que les `@Input` ont reçu leurs valeurs, c'est là qu'on charge les données.

**18. ⭐⭐ Qu'est-ce que l'encapsulation des styles ?**
Par défaut, le CSS d'un composant ne s'applique qu'à ce composant (attributs générés par Angular). Les styles communs sont dans `src/styles.scss` (variables CSS : couleurs, polices).

**19. ⭐⭐⭐ Qu'est-ce que la détection de changements ?**
Le mécanisme qui met à jour la vue quand les données changent. Les signaux permettent à Angular de savoir précisément quelle partie de la vue dépend de quelle valeur. Mon projet ne définit pas de configuration de zones : `angular.json` ne mentionne pas zone.js (à vérifier avec `npx ng version`, et à confirmer avant la soutenance si tu veux dire « zoneless »).

**20. ⭐⭐ Comment affiche-t-on du contenu conditionnel ou répété ?**
Avec les blocs de contrôle `@if`, `@else`, `@for (x of liste; track x.id)`, `@switch` (ancienne syntaxe : `*ngIf`, `*ngFor`). Voir `pages/circuits-list/circuits-list.html`.

**21. ⭐⭐ À quoi sert `track` dans `@for` ?**
À donner une identité à chaque élément (ici `c.id`) pour qu'Angular ne recrée que ceux qui changent. Il est obligatoire dans `@for`.

**22. ⭐⭐⭐ `@if` ou `*ngIf` ?**
`@if` est la syntaxe moderne intégrée au template, sans import. `*ngIf` est une directive structurelle de l'ancienne API (il faut importer `NgIf`). Le cours accepte les deux.

---

## C. Directives et pipes

**23. ⭐ Les trois types de directives ?**
Composants (directive avec template), directives structurelles (changent la structure du DOM : `*ngIf`, `*ngFor`), directives d'attribut (changent l'apparence ou le comportement : `ngClass`, `ngStyle`).

**24. ⭐ Qu'est-ce qu'un pipe ?**
Une fonction qui transforme une valeur dans le template : `{{ valeur | pipe }}`. Prédéfinis : `date`, `uppercase`, `currency`, `json`, `async`. Personnalisés dans mon projet : `duree` (`shared/pipes/duree.pipe.ts` : 150 devient « 2h30 ») et `prixTND` (`shared/pipes/prix-tnd.pipe.ts`).

**25. ⭐ Comment écrit-on un pipe personnalisé ?**
Une classe avec `@Pipe({ name: 'duree' })` qui implémente `PipeTransform` et une méthode `transform(valeur, ...args)`. On l'ajoute dans `imports` du composant qui l'utilise.

**26. ⭐⭐ Pipe pur ou impur ?**
Un pipe pur (par défaut) ne se recalcule que si son entrée change (nouvelle référence ou nouvelle valeur) : performant. Un pipe impur se recalcule à chaque détection de changement : à éviter. Le mien est pur.

**27. ⭐⭐ À quoi sert le pipe `async` ? L'utilises-tu ?**
Il s'abonne à un `Observable` dans le template et se désabonne tout seul. Je ne l'utilise pas : je m'abonne dans la page avec `subscribe` + `takeUntilDestroyed` et je range le résultat dans un signal.

**28. ⭐⭐ Comment le pipe `date` affiche-t-il en français ?**
`app.config.ts` appelle `registerLocaleData(localeFr)` et fournit `LOCALE_ID` à `fr-FR`. Exemple : `{{ d.date_heure | date: "EEEE d MMMM y 'à' HH'h'mm" }}` dans `reservation-form.html`.

---

## D. Services et injection de dépendances

**29. ⭐ Qu'est-ce qu'un service ?**
Une classe qui contient de la logique réutilisable (accès aux données, état partagé), séparée des composants. Dans mon projet : `circuits/circuit.service.ts`, `auth/auth.service.ts`, etc.

**30. ⭐ Qu'est-ce que l'injection de dépendances ?**
Un composant ne crée pas ses dépendances : il les demande, et Angular les fournit. Avantages : code découplé, une seule instance partagée, tests faciles (on remplace le service).

**31. ⭐ Que fait `@Injectable({ providedIn: 'root' })` ?**
Déclare le service disponible dans toute l'application, avec une seule instance (singleton).

**32. ⭐ Comment injecter un service ?**
Soit avec le constructeur (`constructor(private http: HttpClient)`), soit avec la fonction `inject()`. Je préfère `inject()` : `private readonly http = inject(HttpClient);`.

**33. ⭐⭐ Pourquoi mettre l'appel HTTP dans un service et pas dans le composant ?**
Un seul endroit à modifier si l'API change, composants simples, tests plus faciles, réutilisation par plusieurs pages.

**34. ⭐⭐ Qu'est-ce qu'un provider ? Où les déclares-tu ?**
Une instruction qui dit à Angular comment fournir une dépendance. Dans `app.config.ts` : `provideRouter(routes)`, `provideHttpClient(withInterceptors([authInterceptor]))`, `{ provide: LOCALE_ID, useValue: 'fr-FR' }`.

**35. ⭐⭐⭐ Qu'est-ce qu'un contexte d'injection ? Pourquoi `inject()` ne marche-t-il pas n'importe où ?**
`inject()` fonctionne seulement pendant la construction (champ de classe, constructeur, fonction de guard ou d'interceptor). Mes guards et mon interceptor l'utilisent.

---

## E. Routage

**36. ⭐ À quoi sert le routeur ?**
Associer une URL à un composant et permettre la navigation sans recharger la page.

**37. ⭐ Comment déclarer les routes ?**
Un tableau `Routes` dans `app.routes.ts` (`{ path, component ou loadComponent, canActivate, children, title }`) fourni par `provideRouter(routes)` dans `app.config.ts`. Le composant racine contient `<router-outlet>` (importé via `RouterOutlet` dans `app.ts`).

**38. ⭐ Qu'est-ce que `<router-outlet>` ?**
L'emplacement où le composant de la route active s'affiche.

**39. ⭐ Comment passe-t-on un paramètre dans la route, et comment le lit-on ?**
Chemin `ksour/:id`. Lecture avec `ActivatedRoute` : `route.snapshot.paramMap.get('id')` (valeur au moment du chargement) ou `route.paramMap` (flux qui émet quand l'id change). Voir `pages/reservation-form/reservation-form.ts` (snapshot) et `pages/circuit-detail/circuit-detail.ts` (flux).

**40. ⭐ Quelle différence entre `snapshot` et l'observable `paramMap` ?**
`snapshot` donne la valeur une fois ; si on passe de `/circuits/1` à `/circuits/2`, Angular réutilise le composant et le snapshot ne change pas. L'observable émet de nouveau.

**41. ⭐ Quelle différence entre paramètre de route et paramètre de requête ?**
Paramètre de route : partie du chemin (`/circuits/3`, obligatoire, identifie une ressource). Paramètre de requête : après `?` (`/ksour?q=Douiret`, optionnel, filtres). Le mien : `accueil.ts` ligne 81 envoie `queryParams: { q }`, `ksour-list.ts` lit `queryParamMap`.

**42. ⭐ `routerLink` ou `router.navigate` ?**
`routerLink` dans le template (liens), `navigate`/`navigateByUrl` dans le TypeScript (après une action). Exemple : après une réservation réussie, `router.navigateByUrl('/mes-reservations')`.

**43. ⭐⭐ À quoi sert `routerLinkActive` ?**
Ajoute une classe CSS au lien dont la route est active. Barre de navigation : `routerLinkActive="actif"`.

**44. ⭐⭐ Qu'est-ce que le chargement paresseux (lazy loading) ?**
La page n'est téléchargée que quand on y va, ce qui allège le premier chargement. Dans mon projet : `loadComponent: () => import('./pages/accueil/accueil').then((m) => m.Accueil)`.

**45. ⭐⭐ Que sont les routes enfants ?**
Des routes imbriquées dans une route parente, affichées dans le `<router-outlet>` du parent. Mon espace admin : `/admin` avec les enfants `ksour`, `circuits`, `guides`.

**46. ⭐⭐ À quoi sert `redirectTo` et `pathMatch: 'full'` ?**
`redirectTo` redirige ; `pathMatch: 'full'` impose que l'URL soit exactement le chemin. Sans lui, la redirection du chemin vide s'appliquerait à toutes les URL. Mon projet : `guide` vers `guide/departs`.

**47. ⭐⭐ À quoi sert la route `**` ?**
Elle attrape toute URL inconnue (page 404). Elle doit être en dernier, car le routeur prend la première route qui correspond.

**48. ⭐⭐ Comment change-t-on le titre de l'onglet ?**
La propriété `title` d'une route.

**49. ⭐⭐⭐ Comment fonctionne le retour vers la page demandée après connexion ?**
Le guard renvoie `router.createUrlTree(['/connexion'], { queryParams: { retour: state.url } })`. Après la connexion, `connexion.ts` lit `retour` et appelle `navigateByUrl`. La fonction `urlRetour` (`auth/auth-formulaire.ts`) n'accepte qu'un chemin interne, pas une adresse externe.

**50. ⭐⭐⭐ Pourquoi un guard renvoie-t-il un `UrlTree` plutôt que d'appeler `navigate` ?**
Le routeur sait annuler proprement la navigation en cours et la remplacer par la redirection ; c'est la méthode recommandée.

---

## F. Signaux (Signals) et état

**51. ⭐ Qu'est-ce qu'un signal ?**
Un conteneur de valeur qui prévient Angular quand elle change. On le lit en l'appelant : `token()`.

**52. ⭐ `signal`, `computed`, `effect` : différences ?**
`signal` : valeur modifiable (`set`, `update`). `computed` : valeur calculée à partir d'autres signaux, mémorisée et recalculée seulement si ses dépendances changent, jamais modifiable à la main. `effect` : exécute un effet de bord quand un signal change. Je n'utilise pas `effect` : `computed` et le template suffisent.

**53. ⭐ Donne un exemple de `computed` dans ton projet.**
`auth/auth.service.ts` : `estConnecte` et `role`. `circuits/circuit-builder.store.ts` : `distance`, `duree`, `prix`, `valide`.

**54. ⭐ Pourquoi `asReadonly()` ?**
Pour exposer un signal en lecture seule : seul le service peut modifier l'état (`_token` privé, `token` public).

**55. ⭐ Pourquoi `update((l) => [...l, ksar])` plutôt que `l.push(ksar)` ?**
Le signal notifie quand la référence change ; modifier le tableau en place ne le déclenche pas.

**56. ⭐⭐ Signaux ou RxJS : quelle différence, et quand utiliser quoi ?**
Les signaux représentent une valeur courante, synchrones, simples pour l'état de l'interface. RxJS représente un flux d'événements dans le temps (requêtes HTTP, saisies). Les deux se complètent : `toSignal` convertit un flux en signal (`reservation-form.ts` ligne 60).

**57. ⭐⭐ Comment gères-tu l'état de l'application ?**
Services + signaux. État partagé : session (`AuthService`) et constructeur (`CircuitBuilderStore`). État local de page : `chargement`, `erreur`, `envoi`. Pas de NgRx : trop lourd pour ce projet.

**58. ⭐⭐ Comment évites-tu les fuites mémoire avec les abonnements ?**
`takeUntilDestroyed(this.destroyRef)` dans le `pipe` : désabonnement à la destruction du composant. Les requêtes `HttpClient` se terminent d'elles-mêmes, mais les flux comme `paramMap` ou `valueChanges` doivent être arrêtés.

**59. ⭐⭐⭐ Qu'est-ce qu'un store ?**
Un service qui centralise un état et ses règles. `CircuitBuilderStore` : liste des ksour, ajout sans doublon, déplacement, totaux calculés, validité (au moins 2 ksour).

**60. ⭐⭐⭐ Qu'est-ce que `model()` ?**
Un signal en lecture et écriture pour une liaison bidirectionnelle entre parent et enfant. Non utilisé dans mon projet.

---

## G. Formulaires

**61. ⭐ Formulaire réactif ou piloté par le template (template-driven) ?**
Réactif : défini dans le code TypeScript (`FormBuilder`, `FormGroup`, `FormControl`), plus explicite, testable, validation dans le code. Template-driven : défini dans le HTML avec `ngModel`, plus simple pour de petits formulaires. J'utilise les formulaires réactifs partout (`ReactiveFormsModule`).

**62. ⭐ Comment relie-t-on un formulaire réactif au template ?**
`[formGroup]="form"` sur la balise `<form>` et `formControlName="email"` sur chaque champ.

**63. ⭐ Quels validateurs standard connais-tu ?**
`required`, `minLength`, `maxLength`, `min`, `max`, `email`, `pattern`. Exemple : `pages/inscription/inscription.ts` (`required`, `minLength(8)`, `email`).

**64. ⭐ Comment écris-tu un validateur personnalisé ?**
Une fonction qui reçoit un `AbstractControl` et renvoie `null` (valide) ou un objet d'erreur : `{ capacite: { restantes } }`. Voir `shared/validators/capacite-max.ts`.

**65. ⭐ Validateur de champ ou de groupe ?**
De champ : un contrôle (`capaciteMax`, `dateFuture`). De groupe : compare plusieurs champs, l'erreur est sur le groupe (`motsDePasseIdentiques` compare `motDePasse` et `confirmation`).

**66. ⭐⭐ Pourquoi `capaciteMax` reçoit-il une fonction et non un nombre ?**
Les places restantes arrivent après le chargement du départ : en passant `() => this.restantes()`, le validateur lit la valeur du moment.

**67. ⭐⭐ Comment affiches-tu les messages d'erreur ?**
Le template teste `form.controls.nbPersonnes.errors?.['capacite']` (et `touched` ou `dirty`) et affiche le message ; le bouton est désactivé tant que le formulaire est invalide.

**68. ⭐⭐ États d'un contrôle ?**
`valid`/`invalid`, `touched`/`untouched`, `dirty`/`pristine`, `pending`.

**69. ⭐⭐ Pourquoi un `FormBuilder` ?**
Raccourci pour créer les groupes et contrôles (`fb.group({...})`), version typée avec `nonNullable`.

**70. ⭐⭐ Où est la validation : front ou back ?**
Les deux. Le front améliore l'expérience (retour immédiat), le back est la vraie protection (un client peut contourner le front). Les règles métier sont dans `backend/src/rules/` ; les mêmes règles sont reprises côté front.

---

## H. HttpClient et RxJS

**71. ⭐ Comment appelles-tu l'API ?**
Avec `HttpClient` injecté dans des services : `http.get`, `post`, `put`, `delete`. Exemple complet : `circuits/circuit.service.ts` (`lister`, `obtenir`, `creer`, `modifier`, `supprimer`).

**72. ⭐ Qu'est-ce qu'un `Observable` ?**
Un flux de valeurs dans le temps, paresseux : rien ne part tant qu'on n'appelle pas `subscribe`. Une requête HTTP émet une réponse puis se termine.

**73. ⭐ Que fait `subscribe` ?**
Démarre le flux et reçoit les résultats : `next` (réponse), `error` (échec). Ex. dans `reservation-form.ts`.

**74. ⭐⭐ Comment envoies-tu des paramètres de requête ?**
`HttpParams` : `new HttpParams().set('difficulte', 'facile')`. N'ajoute que les filtres renseignés (`circuit.service.ts`).

**75. ⭐⭐ Comment fournis-tu `HttpClient` ?**
`provideHttpClient(withInterceptors([authInterceptor]))` dans `app.config.ts`.

**76. ⭐⭐ Quels opérateurs RxJS as-tu utilisés ?**
`pipe`, `tap` (effet de bord : ouvrir la session), `switchMap` (enchaîner : après l'inscription, connexion automatique, dans `auth.service.ts`), `catchError` + `throwError` (interceptor), `takeUntilDestroyed`.

**77. ⭐⭐ `switchMap`, `map`, `tap` : différences ?**
`map` transforme la valeur ; `tap` fait un effet de bord sans la changer ; `switchMap` remplace le flux par un autre (un nouvel appel dépendant du résultat), et annule l'ancien s'il y en a un en cours.

**78. ⭐⭐ Comment gères-tu les erreurs HTTP ?**
Deux niveaux : l'interceptor gère les cas communs (0, 401, 403, 5xx) ; la page affiche les messages de l'API pour les 400, 404, 409. États `chargement`, `erreur`, `vide` dans les pages.

**79. ⭐⭐ Qu'est-ce qu'un CRUD ?**
Create, Read, Update, Delete : POST, GET, PUT/PATCH, DELETE. Mon API le fournit pour ksour, circuits, guides ; départs et réservations ont leurs propres règles.

**80. ⭐⭐⭐ Différence `PUT` / `PATCH` ?**
`PUT` remplace toute la ressource, `PATCH` modifie une partie. Mon API utilise `PUT` pour modifier.

---

## I. Guards et interceptor (bonus)

**81. ⭐ À quoi sert un guard ?**
Autoriser ou refuser l'accès à une route. Types : `canActivate`, `canActivateChild`, `canDeactivate`, `canMatch`. J'utilise `canActivate`.

**82. ⭐ Guard fonctionnel ou classe ?**
Fonctionnel : une fonction `CanActivateFn` (la classe avec `CanActivate` est l'ancienne forme). Mes guards : `auth/guards.ts`.

**83. ⭐ Explique `authGuard` et `roleGuard`.**
`authGuard` : si non connecté, renvoie vers `/connexion?retour=…`. `roleGuard('admin')` : fabrique qui renvoie un guard autorisant certains rôles, sinon message « Accès refusé » et retour à l'accueil.

**84. ⭐ Les guards protègent-ils vraiment ?**
Non : ils améliorent l'expérience (pas d'écran inutile). L'API vérifie le jeton et le rôle (401, 403) : `backend/src/middleware/auth.js`.

**85. ⭐ À quoi sert un interceptor ?**
Intercepter toutes les requêtes et réponses HTTP : ajouter un en-tête, gérer les erreurs au même endroit. Le mien : `auth/auth.interceptor.ts`.

**86. ⭐⭐ Que fait ton interceptor exactement ?**
Il ajoute `Authorization: Bearer <jeton>` seulement pour les requêtes vers mon API (`req.url.startsWith(environment.apiUrl + '/')`) ; il gère 0 (serveur injoignable), 401 (session expirée : déconnexion et retour à la connexion), 403, 5xx.

**87. ⭐⭐ Pourquoi vérifier que la requête va vers ton API avant d'ajouter le jeton ?**
Pour ne pas envoyer le jeton à un autre site. Le `/` final empêche `http://localhost:5000.evil.com` de passer.

**88. ⭐⭐ Une requête est-elle modifiable directement ?**
Non, elle est immuable : on la clone avec `req.clone({ setHeaders: ... })`.

---

## J. Tests

**89. ⭐ Quels tests as-tu écrits ?**
Frontend : 23 tests (service avec `HttpTestingController`, composant, pipe, validateur). Backend : 43 tests `node:test` (règles métier et middleware d'authentification).

**90. ⭐ Comment testes-tu un service qui utilise `HttpClient` ?**
`provideHttpClient()` + `provideHttpClientTesting()` ; `HttpTestingController` intercepte la requête, on vérifie l'URL et la méthode, puis on répond avec `flush(...)`. Voir `circuits/circuit.service.spec.ts`.

**91. ⭐ Comment testes-tu un composant ?**
`TestBed.configureTestingModule({ imports: [Composant] })`, `createComponent`, on règle les entrées, `detectChanges`, puis on teste le DOM (`circuits/circuit-card/circuit-card.spec.ts`).

**92. ⭐⭐ Test unitaire, d'intégration, de bout en bout ?**
Unitaire : une unité isolée. Intégration : plusieurs éléments ensemble. De bout en bout : l'application complète dans un navigateur (non fait dans mon projet ; remplacé par le parcours manuel de `docs/TESTS-VENDREDI.md`).

**93. ⭐⭐ Pourquoi des fonctions pures pour les règles métier ?**
Faciles à tester sans formulaire ni serveur : `circuits/circuit-estimation.ts`, `reservations/annulation.ts`, `shared/validators/pas-de-chevauchement.ts`.

**94. ⭐⭐ Quel framework de test ?**
Frontend : celui du projet Angular généré (`ng test`). Backend : `node:test`, intégré à Node. Commandes : `npx ng test --watch=false`, `npm test`.

**95. ⭐⭐⭐ Qu'est-ce qu'un mock ou un espion ?**
Un faux objet qui remplace une dépendance réelle pour isoler le test (`HttpTestingController` joue le serveur).

---

## K. API REST, Express, base de données

**96. ⭐ Qu'est-ce qu'une API REST ?**
Une API qui expose des ressources via des URL et utilise les verbes HTTP (GET, POST, PUT, DELETE), sans état (chaque requête est indépendante), et renvoie en général du JSON.

**97. ⭐ Codes HTTP utilisés ?**
200 OK, 201 créé, 204 sans contenu (suppression), 400 requête invalide, 401 non authentifié, 403 interdit (mauvais rôle), 404 introuvable, 409 conflit (règle métier : capacité, chevauchement, annulation), 500 erreur serveur.

**98. ⭐ Différence 401 / 403 ?**
401 : pas authentifié (pas de jeton ou jeton invalide). 403 : authentifié mais pas le droit.

**99. ⭐ Quelle stack pour l'API ?**
Node.js 22, Express, PostgreSQL via le module `pg`, `jsonwebtoken` pour le JWT, `bcryptjs` pour hacher les mots de passe, `swagger-jsdoc` + `swagger-ui-express` pour la documentation.

**100. ⭐ Comment fonctionne l'authentification ?**
`POST /auth/login` vérifie le mot de passe (bcryptjs) et renvoie un JWT. Le front le stocke et l'envoie dans `Authorization: Bearer`. Le middleware `authentifier` vérifie la signature (`JWT_SECRET`) et place l'utilisateur dans `req.utilisateur` ; `exigerRole(...)` contrôle le rôle.

**101. ⭐ Qu'est-ce qu'un JWT ?**
Un jeton signé en trois parties (en-tête, contenu, signature). Il contient ici l'identifiant et le rôle. La signature empêche de le modifier ; le contenu n'est pas chiffré, donc on n'y met aucun secret.

**102. ⭐ Pourquoi hacher les mots de passe ?**
Pour ne jamais stocker le mot de passe en clair : si la base fuit, les mots de passe restent protégés. Le hachage (bcryptjs avec sel) est à sens unique.

**103. ⭐ Où sont les secrets ?**
Dans `.env` (non versionné), modèle dans `.env.example` ; jamais dans le dépôt. `JWT_SECRET`, identifiants PostgreSQL.

**104. ⭐⭐ Comment documentes-tu l'API ?**
Commentaires `@swagger` au-dessus de chaque route (description, paramètres, corps, réponses) lus par `swagger-jsdoc` ; configuration dans `backend/src/swagger.js` (OpenAPI 3.0.3, schéma `bearerAuth`) ; interface sur `/api-docs`. 29 endpoints documentés.

**105. ⭐⭐ Comment testes-tu une route protégée dans Swagger UI ?**
`POST /auth/login`, copier le jeton, bouton « Authorize », coller le jeton ; les appels suivants portent l'en-tête.

**106. ⭐⭐ Qu'est-ce que CORS ? Dans ton projet ?**
Une protection du navigateur qui bloque les appels entre origines différentes (4200 vers 5000) sauf si le serveur les autorise. Mon API utilise `cors()` (`backend/src/app.js`), c'est-à-dire ouvert à toutes les origines : acceptable pour un projet pédagogique ; en production, on restreindrait à l'origine du front.

**107. ⭐⭐ Qu'est-ce qu'une migration ?**
Un script versionné qui crée ou modifie le schéma de la base. Mes 6 migrations sont dans `backend/src/db/migrations/` et s'exécutent au démarrage de l'API ; `seed.js` ajoute des données de démo sans doublon.

**108. ⭐⭐ Quelles sont les entités et leurs relations ?**
Ksar, Circuit (composé de plusieurs ksour dans un ordre), Utilisateur, Guide, Départ (un circuit, un guide, une date, une capacité), Réservation (un utilisateur, un départ, un nombre de personnes). 7 tables au total, dont la table de liaison circuit-ksour. Schéma : `docs/schemas/`.

**109. ⭐⭐ Comment évites-tu les injections SQL ?**
Requêtes paramétrées avec `pg` (`$1`, `$2`…) : les valeurs ne sont jamais collées dans le texte SQL.

**110. ⭐⭐ Comment valides-tu les données côté API ?**
Chaque route vérifie le corps et renvoie 400 avec un message ; les règles métier renvoient 409.

---

## L. Règles métier (à connaître par cœur)

**111. ⭐ Capacité d'un départ.**
On ne peut pas réserver plus de places qu'il n'en reste. Front : validateur `capaciteMax`, message « Il ne reste que N places : réduisez le nombre de personnes. ». API : 409 « Il ne reste que N places » ou « Ce départ est complet ».

**112. ⭐ Chevauchement de départs pour un guide.**
Deux départs du même guide ne peuvent pas se chevaucher (un départ qui commence pile à la fin d'un autre est accepté ; les départs annulés sont ignorés). Front : `shared/validators/pas-de-chevauchement.ts`. API : 409 « Ce guide a déjà un départ qui se chevauche ».

**113. ⭐ Pas de date passée.**
Validateur `dateFuture` côté front, contrôle côté API.

**114. ⭐ Annulation jusqu'à 24 h avant.**
`reservations/annulation.ts` côté front (bouton désactivé et message « Annulation impossible à moins de 24h du départ. ») ; l'API répond 409.

**115. ⭐ Circuit d'au moins 2 ksour, sans doublon.**
Front : `circuit-builder.store.ts` (`valide`, `ajouter` ignore les doublons), validateur `etapes-valides.ts`. API : règle dans `backend/src/rules/circuits.js`.

**116. ⭐⭐ Comment estimes-tu distance, durée et prix d'un circuit ?**
`circuits/circuit-estimation.ts` : distance entre ksour par la formule de Haversine (coordonnées GPS) multipliée par 1,3 (la route est plus longue que la ligne droite) ; vitesse moyenne 40 km/h, 45 min de visite par ksar ; prix : 0,5 TND par km + 10 TND par ksar. Exemple : Chenini, Douiret, Ghomrassen donnent 2h33, 11,8 km, 35,90 TND.

**117. ⭐⭐ Avertissement de chaleur ?**
Avertissement non bloquant : pour un départ entre 12h et 16h en juin, juillet ou août (heure de Tunis), l'API (`backend/src/rules/departs.js`, `avertissementChaleur`) ajoute un champ `avertissement` que l'interface affiche dans un bandeau.

---

## M. Docker

**118. ⭐ Qu'est-ce que Docker ?**
Un outil qui exécute des applications dans des conteneurs isolés : même environnement partout, sans installer Node ou PostgreSQL à la main.

**119. ⭐ Image ou conteneur ?**
Image : modèle immuable (construit depuis un Dockerfile). Conteneur : une instance en cours d'exécution d'une image.

**120. ⭐ Pourquoi un Dockerfile multi-étapes pour Angular ?**
Étape 1 (Node) : installe et construit (`ng build`). Étape 2 (Nginx) : copie seulement le dossier construit. L'image finale ne contient ni Node ni le code source : plus petite et plus sûre.

**121. ⭐ Que fait `docker-compose.yml` ?**
Décrit et lance plusieurs conteneurs ensemble : base PostgreSQL (avec healthcheck), API, frontend Nginx ; réseau, variables d'environnement, ports, ordre de démarrage (`depends_on` avec `service_healthy`).

**122. ⭐ La commande de lancement ?**
`cp .env.example .env` puis `docker compose up --build`. Application : http://localhost:4200, API : http://localhost:5000, Swagger : http://localhost:5000/api-docs.

**123. ⭐⭐ À quoi sert `.dockerignore` ?**
Exclure `node_modules`, `.git`, etc. du contexte de build : build plus rapide et image plus propre.

**124. ⭐⭐ Pourquoi l'API attend-elle la base ?**
PostgreSQL met du temps à démarrer ; le healthcheck de la base et `depends_on: condition: service_healthy` évitent que l'API plante en essayant de se connecter trop tôt.

**125. ⭐⭐ Comment les données de la base survivent-elles ?**
Un volume Docker. `docker compose down -v` supprime aussi le volume (base vierge au prochain lancement : migrations et seed se rejouent).

**126. ⭐⭐ À quoi sert Nginx ?**
Serveur web qui sert les fichiers statiques d'Angular (port 80 du conteneur, publié sur 4200).

**127. ⭐ As-tu testé Docker ?**
À dire franchement : `docker compose config` valide le fichier ; le démarrage complet n'a pas pu être exécuté dans l'environnement des agents (Docker Hub bloqué) ; teste-le sur ta machine avant la soutenance et réponds avec le résultat réel.

---

## N. Git, GitHub, gestion de projet

**128. ⭐ Pourquoi une branche par fonctionnalité ?**
Isoler le travail, relire avant d'intégrer, garder `main` stable. Branches `feature/...`, `fix/...`, `docs/...`.

**129. ⭐ Qu'est-ce qu'une Pull Request ?**
Une demande d'intégration d'une branche dans `main`, avec relecture. Mes PR #1 à #69 ; les PR mentionnent « Closes #N » pour fermer l'Issue.

**130. ⭐ Format des commits ?**
`type(scope): résumé (prompt NNN)`, par exemple `feat(front): refonte du design d'après les maquettes (prompt 032)`. Types : feat, fix, docs, test, refactor.

**131. ⭐ Comment suis-tu le projet ?**
Issues GitHub (une par tâche) et tableau Kanban GitHub Projects : Backlog, À faire, En cours, En revue, Terminé. Détail dans `docs/issues.md`.

**132. ⭐⭐ Rôle des agents dans ton projet ?** (détail : section R)
Des agents Claude Code spécialisés (`.claude/agents/` : backend, frontend, docker, tests, docs, reviewer) avec des compétences (`.claude/skills/`). Chaque prompt est journalisé dans `docs/prompts/NNN-*.md`. L'agent reviewer relit avant fusion. Je valide et fusionne moi-même : les agents ne fusionnent jamais.

**133. ⭐⭐ Qu'as-tu fait toi-même ?**
Choix du sujet et du cahier des charges, validation des plans, des maquettes et des PR, fusion des PR, tests sur ma machine, compréhension du code. À compléter honnêtement avec ce que tu as vraiment fait.

**134. ⭐⭐ Pourquoi `.env` et pas de secrets dans le dépôt ?**
Un dépôt est copiable : un secret commité doit être considéré comme compromis. `.env.example` donne le modèle avec des valeurs factices.

---

## O. Sécurité, qualité, limites

**135. ⭐⭐ Où stockes-tu le jeton côté front ? Limites ?**
Signal + `localStorage` (restauré au démarrage). `localStorage` est lisible par un script injecté (XSS) ; un cookie `HttpOnly` serait plus sûr, mais demande plus de configuration.

**136. ⭐⭐ Angular protège-t-il contre le XSS ?**
Oui par défaut : les valeurs interpolées sont échappées ; le contenu HTML brut est nettoyé (sanitisation).

**137. ⭐⭐ Accessibilité ?**
Vrais `<button>` et `<a>`, `<label>` reliés aux champs, `aria-label` sur les icônes seules, `role="alert"` pour les erreurs, contraste d'au moins 4,5:1, cibles de 44 px.

**138. ⭐⭐ Responsive ?**
Grilles en une colonne et menu qui se replie sous 64 rem ; vérifié à 360 px.

**139. ⭐⭐⭐ Quelles améliorations feriez-vous ?**
Tests de bout en bout, `HttpOnly` pour le jeton, CORS restreint, pagination des listes, polices hébergées dans le dépôt, internationalisation, tests de composants supplémentaires.

**140. ⭐⭐ Quelles sont les limites de ton projet ?**
Docker non vérifié par les agents, polices Google chargées depuis Internet, filtres « ksar » et « prix maximum » absents de l'interface car l'API ne les gère pas, couverture de tests limitée aux 4 fichiers du cours.

---

## P. Questions de compréhension sur le code (à préparer)

Choisis un fichier et prépare-toi à le lire en entier à voix haute :

1. `app.routes.ts` : chaque route, chaque guard.
2. `auth/auth.service.ts` : signaux, `connexion`, `inscription` (pourquoi `switchMap`), `restaurer`.
3. `auth/auth.interceptor.ts` : chaque branche `if`.
4. `circuits/circuit-builder.store.ts` : chaque `computed`.
5. `pages/reservation-form/reservation-form.ts` : formulaire, validateurs, `toSignal`, lecture de l'id, soumission.
6. `shared/validators/capacite-max.ts` et `mots-de-passe-identiques.ts`.
7. `circuits/circuit.service.spec.ts` : ce que vérifie chaque test.
8. `backend/src/middleware/auth.js` et une route Swagger (`backend/src/routes/circuits.js`).
9. `docker-compose.yml`, `frontend/Dockerfile`, `backend/Dockerfile`.

## R. Agents et skills : comment on les utilise (question probable)

Documents de référence : `docs/agents-et-skills.md`, `CLAUDE.md`, `.claude/agents/`, `.claude/skills/`, `docs/prompts/`.

**141. ⭐ Qu'est-ce qu'un agent Claude dans ton projet ?**
Un assistant spécialisé décrit par un fichier Markdown dans `.claude/agents/` : un nom, une description (quand l'utiliser), la liste de ses skills et ses consignes (mission, périmètre, vérifications). J'en ai 6 : `backend`, `frontend`, `docker`, `tests`, `docs`, `reviewer`. Chacun a un périmètre : le `frontend` ne touche que `frontend/`, le `reviewer` est en lecture seule.

**142. ⭐ Qu'est-ce qu'un skill ?**
Un dossier `.claude/skills/<nom>/SKILL.md` qui contient une méthode pour faire une sorte de tâche : par exemple `business-rules` explique comment écrire les règles métier en fonctions pures testables. L'agent charge le skill quand la tâche correspond. J'en ai 17 (API, Angular, Docker, Git, documentation).

**143. ⭐ Différence entre agent et skill ?**
L'agent est « qui » : un rôle avec un périmètre. Le skill est « comment » : une méthode réutilisable. Un agent déclare les skills qu'il applique (ligne `skills:` en tête de son fichier) ; un skill peut servir plusieurs agents (`git-pr-workflow`, `prompt-journal`, `kanban-issues` servent tous les agents).

**144. ⭐ Pourquoi des agents spécialisés plutôt qu'un seul ?**
Chaque agent reste concentré sur un domaine avec ses règles, produit un travail plus cohérent, et le périmètre limite les dégâts (un agent backend ne modifie pas le front). Le travail est aussi plus facile à tracer et à expliquer.

**145. ⭐ Quel agent a fait quoi ?**
- `backend` : API, base, règles métier, JWT, Swagger (prompts 004 à 011).
- `docker` : Dockerfiles, compose, vérification (013, 025, 026, 030).
- `tests` : tests backend et Angular (012, 024).
- `frontend` : application Angular (014 à 023, puis la refonte 032).
- `docs` : README, rapport, présentation (027 à 031, 033).
- `reviewer` : relecture indépendante après chaque PR importante.
Tableau complet : `docs/agents-et-skills.md`, section 2.

**146. ⭐ Comment se déroule un prompt, de bout en bout ?**
1) Le plan `docs/prompts/PLAN.md` découpe le projet en prompts courts. 2) Pour chaque prompt on délègue à l'agent concerné, qui applique ses skills. 3) Il travaille sur une branche `feature/...`, fait de petits commits au format `type(scope): résumé (prompt NNN)`. 4) Il écrit le journal `docs/prompts/NNN-*.md`. 5) Il ouvre une Pull Request liée à l'Issue (`Closes #N`). 6) Le `reviewer` relit. 7) Moi : je relis, je complète « Ce que j'ai compris / modifié », et je fusionne.

**147. ⭐ Qu'est-ce que `CLAUDE.md` ?**
Le fichier d'instructions du projet, lu par les agents à chaque session : la stack, les règles de travail (un prompt = une tâche courte, une branche par fonctionnalité, format des commits, aucun secret, chaque endpoint documenté, code simple), la délégation aux agents, les rôles et les règles métier clés.

**148. ⭐ Que contient le journal d'un prompt ?**
Le prompt exact donné, l'agent et les skills utilisés, le résultat, les vérifications faites, et une section « Ce que j'ai compris / modifié » que je rédige moi-même. Le professeur peut ainsi suivre le travail prompt par prompt. Le skill correspondant est `prompt-journal`.

**149. ⭐ Comment garantis-tu la qualité du travail des agents ?**
Garde-fous (`docs/agents-et-skills.md`, section 4) : un agent n'écrit « testé » que s'il a exécuté la commande ; en cas de blocage il l'écrit dans `docs/prompts/BLOCAGES.md` et s'arrête ; aucun secret dans le dépôt ; relecture par le `reviewer` ; et seul moi je fusionne les PR.

**150. ⭐ Les agents fusionnent-ils les Pull Requests ?**
Non, jamais : c'est écrit dans `CLAUDE.md`. Je relis et je fusionne moi-même, c'est mon point de contrôle.

**151. ⭐⭐ À quoi sert l'agent `reviewer` ?**
C'est un second regard indépendant : celui qui a écrit le code ne s'évalue pas lui-même. Il est en lecture seule (outils Read, Grep, Glob, Bash) et suit une checklist : cahier des charges, exigences du cours (@Input/@Output, @if/@for, pipe, formulaire réactif, HttpClient, Signals, tests), API (codes HTTP, Swagger complet), sécurité, qualité, Git, vérification réelle des commandes. Il rend un verdict argumenté ; je l'ai lancé sur les PR #65 et #67, et les verdicts sont dans les journaux 032 et 033.

**152. ⭐⭐ Donne un exemple concret de skill et de ce qu'il a produit.**
`business-rules` : les règles métier sont écrites en fonctions pures dans `backend/src/rules/` (`departs.js`, `circuits.js`…), testées avec `node:test` (43 tests), la route traduit l'échec en 409 ou 400. Autre exemple : `swagger-openapi-docs` impose de documenter chaque endpoint (description, paramètres, corps, codes), d'où les 29 endpoints de `/api-docs`.

**153. ⭐⭐ Comment les tâches planifiées interviennent-elles ?**
Deux tâches planifiées (15 h et 21 h, heure de Tunis) lançaient une session qui prenait les deux prochains prompts non faits du plan et les déléguait aux agents. Cela donne un historique de commits régulier.

**154. ⭐⭐ Comment suis-tu l'avancement ?**
Une Issue GitHub « Prompt NNN — … » par prompt, liée à la PR, commentée au fil de l'avancement (skill `kanban-issues`), et un tableau Kanban GitHub Projects.

**155. ⭐⭐ Peux-tu expliquer le code que les agents ont écrit ?**
Oui, c'est le but : `CLAUDE.md` impose que le code reste simple et lisible pour pouvoir l'expliquer en soutenance. J'ai relu chaque PR, testé le résultat et complété les journaux. Prépare 2 ou 3 fichiers que tu sais lire en entier (section P). Réponds honnêtement sur ce que tu as fait toi-même (choix, validations, tests, corrections demandées, refonte du design après avoir rejeté la première version).

**156. ⭐⭐ Qu'est-ce qui a mal fonctionné avec les agents ? (réponse honnête)**
- Docker : les agents n'ont pas pu démarrer la pile (Docker Hub inaccessible dans leur environnement), donc c'est moi qui dois la vérifier sur ma machine.
- Un agent ne peut pas lancer un autre agent : la relecture du `reviewer` est lancée par la session principale.
- Un agent n'a pas pu fermer une Issue (règle du skill) : je le fais à la main.
- Le premier design ne me plaisait pas : je suis passé par des maquettes validées avant de refaire l'interface (prompt 032).

**157. ⭐⭐⭐ Quels sont les risques d'utiliser des agents, et comment les limites-tu ?**
Code non compris, erreurs répétées, secrets commités, « testé » affirmé sans test. Mes réponses : périmètres, consignes dans `CLAUDE.md`, vérification réelle obligatoire, `reviewer`, journal avec ma compréhension, relecture et fusion par moi.

**158. ⭐⭐ Pourquoi un journal de prompts ?**
Preuve de traçabilité : quel prompt, quel agent, quel résultat, et ce que j'ai compris. Le professeur lit ces fichiers pour juger le travail avec les agents (`docs/prompts/README.md` en donne la liste).

**Phrases à retenir** : *un agent = un rôle avec un périmètre ; un skill = une méthode réutilisable ; CLAUDE.md = les règles communes ; je fusionne seul ; tout est tracé dans `docs/prompts/`.*

## Q. Mini-phrases à connaître

- *Standalone : pas de NgModule, chaque composant déclare ses imports.*
- *Les services parlent à l'API, les pages orchestrent, les composants de présentation affichent.*
- *Les signaux portent l'état, RxJS les flux d'événements.*
- *Les guards pour l'expérience, l'API pour la sécurité.*
- *Tout le travail avec les agents est tracé dans `docs/prompts/`.*
