# Guide de révision pour la soutenance

Ce guide répond à la question « où est-ce dans mon code, et comment l'expliquer ? » pour chaque principe du cours. Tous les chemins sont relatifs à `frontend/src/app/` sauf indication contraire. Les phrases en italique sont des réponses courtes à dire à l'oral.

Le professeur évalue (annonce, section 8) : les principes Angular obligatoires, les bonus guards et interceptors, la qualité du code, Swagger UI, Docker, la gestion de projet, la régularité des commits, le README, le rapport, la soutenance, et surtout **la maîtrise personnelle du code** : il faut pouvoir expliquer et justifier chaque choix.

## 0. Ce que fait le projet en trois phrases

*Ksour Trails permet de découvrir les ksour du Sud tunisien, de composer ou choisir un circuit, et de réserver une place sur un départ avec un guide local. L'application Angular consomme une API REST Node/Express et PostgreSQL, documentée avec Swagger UI. Le tout se lance avec `docker compose up --build`.*

Rôles : visiteur (non connecté), voyageur, guide, admin. Règles métier : capacité d'un départ, pas de chevauchement de départs pour un guide, pas de date passée, annulation jusqu'à 24 h avant, circuit d'au moins 2 ksour sans doublon.

## 1. Le routage (question probable)

**Où** : `app.routes.ts` (toutes les routes), `app.config.ts` (`provideRouter(routes)`), `layout/nav-bar/nav-bar.html` (liens), `auth/guards.ts` (protection).

**Ce qu'il faut savoir expliquer**

| Notion | Dans le projet | À dire |
|---|---|---|
| Configuration | `provideRouter(routes)` dans `app.config.ts` | *Pas de module : l'application est en composants standalone, le routeur se déclare dans la configuration.* |
| Table de routes | `export const routes: Routes` dans `app.routes.ts` | *Chaque objet associe un chemin à un composant.* |
| Chargement paresseux | `loadComponent: () => import('./pages/...')` | *Chaque page est chargée à la demande : le premier chargement est plus léger.* |
| Paramètre de route | `ksour/:id`, `circuits/:id`, `departs/:id/reserver` | *`:id` est un segment variable, lu dans le composant.* |
| Lire le paramètre | `route.snapshot.paramMap.get('id')` dans `pages/reservation-form/reservation-form.ts` (ligne 66) ; `route.paramMap.pipe(...)` (flux) dans `pages/ksar-detail/ksar-detail.ts` et `pages/circuit-detail/circuit-detail.ts` | *`snapshot` lit la valeur une fois. `paramMap` est un flux qui émet à chaque changement d'id, utile quand on passe de `/circuits/1` à `/circuits/2` sans recréer la page.* |
| Paramètres de requête | `/ksour?q=Douiret` (envoi : `pages/accueil/accueil.ts` ligne 81 ; lecture : `route.queryParamMap` dans `pages/ksour-list/ksour-list.ts` et `pages/circuits-list/circuits-list.ts`) | *Les filtres sont dans l'URL : on peut partager ou recharger la page.* |
| Routes enfants | `admin` avec `children` (ksour, circuits, guides) | *Le parent `AdminEspace` affiche un `<router-outlet>` pour les enfants ; les guards du parent s'appliquent aux enfants.* |
| Redirections | `{ path: 'guide', redirectTo: 'guide/departs', pathMatch: 'full' }` ; `admin` vers `admin/ksour` | *`pathMatch: 'full'` : on redirige seulement si l'URL est exactement ce chemin.* |
| Route joker | `{ path: '**' }` vers `pages/not-found/not-found.ts` | *Attrape toute URL inconnue (page 404), elle doit être en dernier.* |
| Titre de page | propriété `title` sur chaque route | *Le titre de l'onglet change selon la page.* |
| Navigation par lien | `routerLink`, `routerLinkActive="actif"` dans `nav-bar.html` | *`routerLinkActive` ajoute une classe au lien de la page courante.* |
| Navigation par code | `router.navigate([...], { queryParams })`, `router.navigateByUrl('/mes-reservations')` | *Après une réservation, on redirige par code.* |
| Retour après connexion | `?retour=/departs/3/reserver` (guards, interceptor, `connexion.ts`) | *Un visiteur qui veut réserver passe par la connexion puis revient à sa page.* |

**Questions probables**

- *Quelle différence entre `routerLink` et `router.navigate` ?* `routerLink` s'utilise dans le template (lien), `navigate` dans le code TypeScript (après une action, comme une réservation).
- *Pourquoi `loadComponent` ?* Chargement paresseux, sans module.
- *À quoi sert `pathMatch: 'full'` ?* À ne rediriger que si l'URL correspond entièrement au chemin, sinon `''` correspondrait à tout.
- *Comment tu récupères l'identifiant dans l'URL ?* Avec `ActivatedRoute` injecté : `paramMap` (voir tableau).
- *Pourquoi l'ordre des routes compte ?* Le routeur prend la première qui correspond : `**` va en dernier.

## 2. Les Signals (question probable)

**Où** : `auth/auth.service.ts` (session), `circuits/circuit-builder.store.ts` (constructeur), les pages (`chargement`, `erreur`), `shared/*` (inputs).

**Les trois briques**

| Brique | Exemple dans le projet | À dire |
|---|---|---|
| `signal()` : valeur modifiable | `private readonly _token = signal<string \| null>(null);` dans `auth.service.ts` | *Un signal contient une valeur ; on la lit en l'appelant (`token()`), on la change avec `set` ou `update`.* |
| `computed()` : valeur dérivée | `estConnecte = computed(() => this._token() !== null && ...)` et `role` (`auth.service.ts` lignes 23-24) ; `distance`, `duree`, `prix`, `valide` dans `circuit-builder.store.ts` | *Un `computed` se recalcule seul quand les signaux qu'il lit changent, et il est mémorisé.* |
| `effect()` | non utilisé dans le projet | *Je n'en ai pas eu besoin : les `computed` et le template suffisent. Un `effect` sert aux effets de bord, par exemple écrire dans le stockage.* |
| `input()` : entrée en signal | `readonly ksour = input.required<Ksar[]>();` dans `shared/plan-ksour/plan-ksour.ts` ; `badge-difficulte`, `ksar-art`, `page-entete`, `places-selector` | *Version signal de `@Input` ; on la lit avec `ksour()` et elle fonctionne avec `computed`.* |
| `asReadonly()` | `utilisateur = this._utilisateur.asReadonly();` | *Je n'expose que la lecture : seul le service peut modifier l'état.* |
| `toSignal()` | `nbPersonnes = toSignal(this.form.controls.nbPersonnes.valueChanges, { initialValue: 1 })` dans `reservation-form.ts` ligne 60 | *Transforme un flux RxJS en signal, pour calculer le total à partir du formulaire.* |

**Le bon exemple à montrer : le constructeur de circuit** (`circuits/circuit-builder.store.ts`).
Le store garde la liste des ksour choisis dans un signal privé. Distance, durée, prix et validité sont des `computed` : ils se mettent à jour dès qu'on coche un ksar, sans copier les valeurs à la main. Les composants `StepsPicker` et la page `circuit-builder` lisent le même store.

**Mise à jour d'un signal qui contient un tableau** : on crée un nouveau tableau (`update((l) => [...l, ksar])`) au lieu de modifier l'ancien, sinon le signal ne notifie pas (commentaire dans le store).

**Questions probables**

- *Signal ou RxJS ?* Les services HTTP renvoient des `Observable` (c'est ce que fait `HttpClient`). Dans les pages, j'abonne avec `subscribe` + `takeUntilDestroyed` et je range le résultat dans un signal ; l'état partagé est en signaux.
- *Pourquoi un signal privé `_token` et un public en lecture seule ?* Pour qu'aucun composant ne change l'état directement.
- *Différence `signal` / `computed` ?* Le premier se modifie, le second se calcule et ne se modifie jamais.
- *Qu'est-ce que `takeUntilDestroyed` ?* Il désabonne automatiquement quand le composant est détruit, pour éviter les fuites mémoire.

## 3. Composants et communication (@Input / @Output)

**Où** : composants de présentation, sans appel HTTP :
- `reservations/reservation-card/reservation-card.ts` : `@Input() reservation`, `@Input() depart`, `@Input() annulationPermise`, et trois `@Output` (`demanderAnnulation`, `confirmerAnnulation`, `abandonner`).
- `shared/admin-table/admin-table.ts` : `@Input() colonnes`, `lignes`… et 4 `@Output` (`modifier`, `demanderSuppression`, …).
- `shared/confirmation-suppression/confirmation-suppression.ts` : `@Output() confirmer` et `annuler`.
- `circuits/circuit-card/circuit-card.ts`, `departs/places-selector/places-selector.ts`, `circuits/steps-picker/steps-picker.ts`.
- Composants d'affichage : `shared/ksar-art`, `badge-difficulte`, `page-entete`, `plan-ksour`, `layout/pied-de-page`.

*Le parent envoie des données au fils par `@Input` (ou `input()`), le fils prévient le parent par un `@Output` (un `EventEmitter`). Les composants de présentation ne parlent pas à l'API : les pages (`pages/`) font le travail et passent les données.*

Découpage : `pages/` (écrans routés), composants par fonctionnalité (`circuits/`, `departs/`, …), `shared/` (réutilisables), `layout/` (barre de navigation, pied de page).

Les deux styles coexistent : `@Input()`/`@Output()` classiques (cours) et `input()` (signal). Les deux sont valides ; le cours demande `@Input`/`@Output`, ils sont donc bien présents.

## 4. Directives et pipes

**Directives structurelles** : nouvelle syntaxe de contrôle `@if`, `@for`, `@else` dans les templates `.html` (par exemple `@for (c of circuits(); track c.id)` dans `pages/circuits-list/circuits-list.html`). *`track` aide Angular à ne recréer que les éléments qui changent.* L'annonce accepte `*ngIf`/`*ngFor` ou `@if`/`@for`.

**Pipe personnalisé** : `shared/pipes/duree.pipe.ts` (`150` devient « 2h30 », `45` devient « 45 min ») et `shared/pipes/prix-tnd.pipe.ts`. Utilisation : `{{ circuit.duree_minutes | duree }}` dans `circuit-card.html`. *C'est un pipe pur : il ne se recalcule que si son entrée change.* Pipe prédéfini `date` avec la locale française (`app.config.ts` enregistre `localeFr`, `LOCALE_ID` à `fr-FR`).

## 5. Services et injection de dépendances

**Où** : un service par ressource : `circuits/circuit.service.ts`, `ksour/ksar.service.ts`, `guides/guide.service.ts`, `departs/depart.service.ts`, `reservations/reservation.service.ts`, `auth/auth.service.ts`, `shared/messages/message.service.ts`.

*Un service est une classe `@Injectable({ providedIn: 'root' })` : Angular en crée une seule instance, partagée. Je l'injecte avec `inject(CircuitService)`. Les composants n'ont jamais de `http.get` : seule la couche service parle à l'API.* Avantages : un seul endroit à changer, composants faciles à tester (on remplace le service).

La logique métier côté front est dans des fonctions pures : `circuits/circuit-estimation.ts` (distance par la formule de Haversine, durée, prix) et `reservations/annulation.ts` (règle des 24 h). L'URL de l'API vient de `environment.apiUrl`.

## 6. Formulaires réactifs et validateurs

**Où** : `pages/reservation-form/reservation-form.ts`, `pages/inscription/inscription.ts`, `pages/connexion/connexion.ts`, `departs/depart-form/depart-form.ts`, `circuits/circuit-form`, `ksour/ksar-form`, `guides/guide-form`.

*Formulaire réactif : le formulaire est défini en TypeScript (`FormBuilder`), le template s'y relie avec `[formGroup]` et `formControlName`. On valide côté code.*

Validateurs standard : `Validators.required`, `min`, `pattern`, `email`, `minLength`, `maxLength`.

**Validateurs personnalisés** (dans `shared/validators/`) :

| Fichier | Rôle | Type |
|---|---|---|
| `capacite-max.ts` | nombre de personnes inférieur ou égal aux places restantes | fabrique de validateur sur un champ (reçoit une fonction pour lire les places du moment) |
| `mots-de-passe-identiques.ts` | mot de passe égal à sa confirmation | validateur de **groupe** (erreur `differents`) |
| `date-future.ts` | pas de date passée | champ |
| `pas-de-chevauchement.ts` | un guide n'a pas deux départs qui se chevauchent | fonction pure de comparaison d'horaires (même règle que l'API), utilisée par le formulaire de départ |
| `etapes-valides.ts` | au moins 2 ksour sans doublon | liste (testé dans `etapes-valides.spec.ts`) |

*Un validateur est une fonction qui reçoit un contrôle et renvoie `null` si c'est valide, sinon un objet d'erreur (`{ capacite: { restantes } }`). Le template affiche le message selon l'erreur.*

Les messages d'erreur à connaître : « Il ne reste que N places : réduisez le nombre de personnes. » (capacité) ; « Chevauche le départ du … » (chevauchement) ; « Annulation impossible à moins de 24h du départ. » ; « Accès refusé : cette page est réservée à un autre profil. ».

## 7. HttpClient et CRUD complet

**Où** : un service par ressource. Exemple complet : `circuits/circuit.service.ts` : `lister` (GET avec `HttpParams` pour les filtres), `obtenir` (GET par id), `creer` (POST), `modifier` (PUT), `supprimer` (DELETE). Idem pour ksour et guides (écrans admin : `pages/admin-ksour`, `admin-circuits`, `admin-guides`) et pour les réservations (créer, lister, annuler).

*`HttpClient` renvoie des `Observable` ; rien ne part tant qu'on ne s'abonne pas. `provideHttpClient(withInterceptors([authInterceptor]))` dans `app.config.ts` active le client et l'interceptor.*

## 8. Gestion d'état

*Au minimum services et Signals (exigence du cours).* Deux états partagés : la session (`AuthService`) et le constructeur de circuit (`CircuitBuilderStore`). Le reste est un état local de page (`chargement`, `erreur`, `envoi`) géré par des signaux. Pas de NgRx : *sur un projet de cette taille, ce serait de la complexité inutile.*

## 9. Tests unitaires

**Frontend** (`ng test`) : 23 tests dans 4 fichiers :
- `circuits/circuit.service.spec.ts` : **service** avec `HttpTestingController` et `provideHttpClientTesting` (on vérifie l'URL, la méthode, les paramètres, sans vrai serveur).
- `circuits/circuit-card/circuit-card.spec.ts` : **composant**.
- `shared/pipes/duree.pipe.spec.ts` : **pipe**.
- `shared/validators/etapes-valides.spec.ts` : **validateur**.

**Backend** (`npm test`, `node:test`) : 43 tests dans `backend/test/rules/` (circuits, départs, réservations : règles métier) et `backend/test/middleware/auth.test.js`.

*L'exigence du cours est un service et un composant : les deux sont couverts, avec un pipe et un validateur en plus.* Commande : `cd frontend && npx ng test --watch=false`.

## 10. Bonus : guards et interceptor

**Guards** : `auth/guards.ts`. Ce sont des guards **fonctionnels** (`CanActivateFn`), pas des classes.
- `authGuard` : si l'utilisateur n'est pas connecté, renvoie un `UrlTree` vers `/connexion?retour=…`.
- `roleGuard('guide', 'admin')` : une fabrique qui renvoie un guard autorisant ces rôles ; sinon message « Accès refusé… » et retour à l'accueil.
- Branchement : `canActivate: [authGuard, roleGuard('admin')]` dans `app.routes.ts`.

*Les guards améliorent l'expérience mais ne protègent rien : un utilisateur peut contourner le front. La vraie protection est dans l'API, qui renvoie 401 ou 403 selon le jeton (`backend/src/middleware/auth.js` : `authentifier`, `exigerRole`).* C'est écrit dans le code (commentaire en tête de `guards.ts`), répète-le si on te le demande.

**Interceptor** : `auth/auth.interceptor.ts` (`HttpInterceptorFn`, enregistré dans `app.config.ts`).
- Ajoute `Authorization: Bearer <jeton>` aux requêtes vers notre API seulement (la comparaison utilise `environment.apiUrl + '/'` : le jeton ne part pas vers un autre site).
- Gère les erreurs au même endroit : 0 (serveur injoignable), 401 (session expirée : déconnexion et retour à la connexion), 403 (accès refusé), 5xx (erreur serveur). Les 400, 404 et 409 sont affichés par les composants avec le message de l'API.

## 11. API REST et Swagger UI

**Où** : `backend/src/routes/` (auth, ksour, circuits, guides, departs, reservations), `backend/src/swagger.js` (configuration OpenAPI 3.0.3, schéma de sécurité `bearerAuth`), commentaires JSDoc `@swagger` au-dessus de chaque route. Swagger UI : http://localhost:5000/api-docs. 29 endpoints documentés (description, paramètres, corps, codes de réponse). Capture dans le README (`docs/swagger.png`).

*`swagger-jsdoc` lit les commentaires au-dessus des routes et génère la spécification, `swagger-ui-express` l'affiche.* Authentification : JWT (`jsonwebtoken`) et mots de passe hachés avec `bcryptjs`. Base PostgreSQL, 6 migrations dans `backend/src/db/migrations/`, données de démonstration dans `backend/src/db/seed.js` (rejouable sans doublon). Les codes HTTP utilisés : 200, 201, 204, 400 (validation), 401 (non authentifié), 403 (mauvais rôle), 404, 409 (règle métier : capacité, chevauchement, annulation).

## 12. Docker

**Où** : `docker-compose.yml`, `backend/Dockerfile`, `frontend/Dockerfile`, `.dockerignore`, `.env.example`.
- Frontend : Dockerfile **multi-étapes** : une étape Node construit Angular, une étape Nginx sert les fichiers. *L'image finale ne contient pas Node, elle est petite.*
- API : image Node qui exécute les migrations, le seed puis démarre.
- `docker-compose.yml` : trois services (base PostgreSQL avec healthcheck, API, frontend) ; l'API attend que la base soit prête.
- Secrets dans `.env` (modèle `.env.example`, aucun secret dans le dépôt).
- Lancement : `cp .env.example .env` puis `docker compose up --build`. URL : application http://localhost:4200, API http://localhost:5000, Swagger http://localhost:5000/api-docs.

**Statut honnête** : le démarrage Docker complet n'a **pas été vérifié** par les agents (Docker Hub bloqué dans leur environnement). Il faut le tester sur ta machine avant la soutenance, car le professeur le lancera sur la sienne.

## 13. Git, GitHub et gestion de projet

- Une branche par fonctionnalité (`feature/...`), Pull Requests vers `main` (#1 à #67), messages de commit au format `type(scope): résumé (prompt NNN)`.
- Issues liées aux PR (« Closes #N »), tableau Kanban (colonnes : Backlog, À faire, En cours, En revue, Terminé), suivi dans `docs/issues.md`.
- Journal de chaque prompt dans `docs/prompts/NNN-*.md` ; agents dans `.claude/agents/`, skills dans `.claude/skills/`, attribution dans `docs/agents-et-skills.md`.
- Documents : `README.md`, `rapport/rapport.pdf`, `presentation/ksour-trails.pptx`, `docs/cahier-des-charges.md`.

## 13bis. Agents et skills (à savoir expliquer)

Un agent est un rôle avec un périmètre (`.claude/agents/` : backend, frontend, docker, tests, docs, reviewer). Un skill est une méthode réutilisable (`.claude/skills/`, 17 au total). `CLAUDE.md` fixe les règles communes. Chaque prompt suit : agent, skills, branche, commits, journal `docs/prompts/NNN-*.md`, PR, relecture, fusion par l'étudiant (les agents ne fusionnent jamais). Questions détaillées : `docs/revision-questions.md`, section R ; tableau complet : `docs/agents-et-skills.md`.

## 14. Questions pièges et réponses honnêtes

- **« Pourquoi pas Angular Material ? »** Le sujet ne l'impose pas. J'ai écrit mon propre CSS (variables CSS, composants maison) pour ne pas ajouter de dépendance et pouvoir expliquer chaque ligne. *Si on me demande comment j'utiliserais Material : on importerait les composants dont on a besoin (bouton, champ, tableau) et on les placerait à la place de mes composants.*
- **« Pourquoi des guards si l'API protège déjà ? »** Pour l'expérience (pas d'écran inutile), pas pour la sécurité.
- **« Où est stocké le jeton ? »** Dans un signal et dans `localStorage` (restauré au démarrage). Limite connue : `localStorage` est exposé en cas de faille XSS ; un cookie `HttpOnly` serait plus sûr.
- **« Des `any` ? »** Aucun dans `frontend/src` (contrôlé au prompt 032).
- **« Qu'est-ce que tu as fait toi-même, qu'est-ce qui a été généré ? »** Le travail a été mené avec des agents Claude Code ; tout est journalisé (prompt exact, agent, résultat) dans `docs/prompts/`. Il faut pouvoir expliquer chaque fichier de ce guide, relis-les avant la soutenance et remplis la section « Ce que j'ai compris / modifié » des journaux.
- **« Les polices ? »** Space Grotesk et Inter viennent de Google Fonts ; sans Internet, des polices de remplacement s'affichent.
- **Sources externes** (à citer dans le README, déjà listées) : Angular, Express, `pg`, `swagger-jsdoc`, `swagger-ui-express`, Google Fonts.

## 15. Plan de démonstration (4 min 30)

Voir `presentation/demo.md` et `docs/TESTS-VENDREDI.md`. Ordre : visiteur (recherche, fiche ksar, constructeur 2h33 / 11,8 km / 35,90 TND), voyageur (réservation, refus à 12 personnes, annulation), guide (chevauchement refusé), admin (ajout d'un ksar), Swagger (`POST /auth/login`, Authorize, `POST /ksour` donne 201).

## 16. À relire la veille

1. Routage : tableau du chapitre 1 et `app.routes.ts` (ouvre-le, lis-le ligne par ligne).
2. Signals : `auth.service.ts` et `circuit-builder.store.ts`.
3. Un formulaire complet : `reservation-form.ts` (validateur de capacité, `toSignal`, lecture du paramètre de route).
4. Interceptor et guards.
5. Un test (`circuit.service.spec.ts`) : ce que fait `HttpTestingController`.
6. La commande Docker et les trois URL.
