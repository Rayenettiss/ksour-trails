---
name: angular-signals-store
description: Gérer l'état partagé avec des services et des Signals (signal, computed, effect) : session utilisateur, constructeur de circuit, listes. À utiliser pour tout état partagé entre composants.
---

# État avec Signals

## Règle du cours
Gestion d'état au minimum via des **services** et des **Signals**.

## Modèle de store
```ts
@Injectable({ providedIn: 'root' })
export class CircuitBuilderStore {
  private readonly _ksour = signal<Ksar[]>([]);
  readonly ksour = this._ksour.asReadonly();

  readonly dureeTotale = computed(() => this._ksour().reduce((s, k) => s + k.duree_visite, 0));
  readonly prixTotal  = computed(() => this.dureeTotale() * 0.5);

  ajouter(k: Ksar) { this._ksour.update(l => l.some(x => x.id === k.id) ? l : [...l, k]); }
  retirer(id: number) { this._ksour.update(l => l.filter(x => x.id !== id)); }
}
```

## Règles
- Le signal d'écriture est **privé** ; on expose une version en lecture seule.
- Les valeurs dérivées sont des `computed`, jamais copiées à la main.
- Mutations par `update` avec une **nouvelle** valeur (pas de `push` sur le tableau interne).
- `effect` seulement pour un effet de bord (par exemple écrire le token dans `localStorage`), pas pour calculer une valeur.
- Dans les templates : `store.dureeTotale()` (appel de fonction), `@for (k of store.ksour(); track k.id)`.
- `AuthService` expose `utilisateur`, `estConnecte = computed(...)`, `role = computed(...)`.
- Un signal n'est pas une requête : les données serveur arrivent par le service HttpClient, puis sont placées dans le signal.

## Définition de terminé
Les totaux se mettent à jour en direct, aucun état dupliqué, le store est testé sans composant (instanciation directe ou `TestBed.inject`).
