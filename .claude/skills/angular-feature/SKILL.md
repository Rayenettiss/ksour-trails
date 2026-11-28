---
name: angular-feature
description: Construire une fonctionnalité Angular complète de Ksour Trails (interface, service HttpClient, composants réutilisables, pages, route, pipe). À utiliser pour chaque écran du frontend.
---

# Fonctionnalité Angular

## Principes du cours à respecter
Composants réutilisables avec `@Input` / `@Output`, directives de contrôle `@if` / `@for`, au moins un pipe personnalisé, logique et accès aux données dans des **services**, routage avec paramètres, HttpClient pour le CRUD complet, état via Signals.

## Structure par fonctionnalité (`frontend/src/app/`)
```
ksour/
  ksar.model.ts          interface Ksar
  ksar.service.ts        HttpClient (get, getById, create, update, delete)
  ksar-card/             composant de présentation (@Input ksar, @Output choisi)
  ksour-list/            page liste (recherche, filtre)
  ksar-detail/           page fiche, lit :id dans la route
shared/pipes/
  duree.pipe.ts          150 -> « 2h30 »
  prix-tnd.pipe.ts       35 -> « 35 TND »
```

## Étapes
1. **Modèle** : une `interface` qui reflète exactement la réponse de l'API (noms en `snake_case` comme le backend, ou une fonction de conversion unique).
2. **Service** : `@Injectable({ providedIn: 'root' })`, `private http = inject(HttpClient)`, URL de base depuis `environment.apiUrl`. Aucune requête HTTP dans un composant.
3. **Composant de présentation** : `standalone: true`, reçoit ses données par `@Input`, notifie par `@Output` (EventEmitter), aucune logique d'accès aux données.
4. **Page** : injecte le service, garde les données dans un `signal`, utilise `@if` pour les états (chargement, vide, erreur) et `@for ... track item.id` pour les listes.
5. **Route** : `app.routes.ts`, chemin avec paramètre (`'ksour/:id'`), lecture avec `inject(ActivatedRoute)` ou `withComponentInputBinding()`.
6. **Pipe** : `@Pipe({ name: 'duree', standalone: true })`, fonction pure, testée.
7. **Vérification** : `ng build` sans erreur, la page affiche les données de l'API réelle.

## Commentaires
Quelques commentaires courts en français sur le **pourquoi** (par exemple « signal : la liste se met à jour sans recharger »). L'étudiant doit pouvoir expliquer chaque fichier.

## Définition de terminé
`ng build` passe, aucun `any`, aucune requête dans un composant, l'état vide et l'erreur sont gérés, le journal du prompt est écrit.
