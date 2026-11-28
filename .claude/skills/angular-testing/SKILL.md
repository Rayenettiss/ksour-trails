---
name: angular-testing
description: Écrire les tests unitaires Angular exigés par le cours (au moins un service avec HttpTestingController et un composant), plus un pipe et un validateur. À utiliser pour le prompt de tests frontend.
---

# Tests Angular

## Exigence du cours
Tests unitaires d'**au moins un service et un composant**. Commande : `ng test --watch=false`.

## Service avec HTTP
```ts
beforeEach(() => TestBed.configureTestingModule({
  providers: [provideHttpClient(), provideHttpClientTesting()],
}));

it('charge les circuits', () => {
  const service = TestBed.inject(CircuitService);
  const http = TestBed.inject(HttpTestingController);
  service.getAll().subscribe(c => expect(c.length).toBe(2));
  http.expectOne('/circuits').flush([{ id: 1 }, { id: 2 }]);
  http.verify();
});
```

## Composant
Créer avec `TestBed.createComponent`, fixer les `@Input` avec `fixture.componentRef.setInput('circuit', ...)`, `fixture.detectChanges()`, vérifier le texte affiché et l'`@Output` (abonnement avant le clic).

## Pipes et validateurs
Fonctions pures : un test par cas (150 min donne « 2h30 », 0 donne « 0 min », capacité dépassée donne l'erreur attendue).

## Règles
- Tester un comportement, pas l'implémentation (pas de test sur des noms privés).
- Pas d'appel réseau réel : toujours `HttpTestingController`.
- Chaque test a un nom en français qui décrit le résultat attendu.

## Définition de terminé
`ng test --watch=false` passe en local et depuis un clone propre, au moins un test de service, un de composant et un de pipe ou validateur.
