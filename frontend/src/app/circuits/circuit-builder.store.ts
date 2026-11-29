import { Injectable, computed, signal } from '@angular/core';
import { Ksar } from '../ksour/ksar.model';
import { distanceKm, dureeMinutes, prixParPersonne } from './circuit-estimation';

// État du constructeur partagé entre la page et le StepsPicker.
// Le signal d'écriture est privé ; les totaux sont des computed : jamais copiés à la main.
@Injectable({ providedIn: 'root' })
export class CircuitBuilderStore {
  private readonly _ksour = signal<Ksar[]>([]);
  readonly ksour = this._ksour.asReadonly();

  readonly nombre = computed(() => this._ksour().length);
  readonly ids = computed(() => this._ksour().map((k) => k.id));
  readonly distance = computed(() => distanceKm(this._ksour()));
  readonly duree = computed(() => dureeMinutes(this._ksour()));
  readonly prix = computed(() => prixParPersonne(this._ksour()));
  // Règle métier : au moins 2 ksour (le doublon est rendu impossible par ajouter()).
  readonly valide = computed(() => this.nombre() >= 2);

  estChoisi(id: number): boolean {
    return this._ksour().some((k) => k.id === id);
  }

  // Ajout en fin de liste ; un ksar déjà présent est ignoré (pas de doublon).
  ajouter(ksar: Ksar): void {
    this._ksour.update((l) => (l.some((k) => k.id === ksar.id) ? l : [...l, ksar]));
  }

  retirer(id: number): void {
    this._ksour.update((l) => l.filter((k) => k.id !== id));
  }

  basculer(ksar: Ksar): void {
    if (this.estChoisi(ksar.id)) this.retirer(ksar.id);
    else this.ajouter(ksar);
  }

  // Échange avec le voisin ; nouvelle liste à chaque fois pour que le signal notifie.
  deplacer(id: number, sens: -1 | 1): void {
    this._ksour.update((l) => {
      const i = l.findIndex((k) => k.id === id);
      const j = i + sens;
      if (i < 0 || j < 0 || j >= l.length) return l;
      const copie = [...l];
      [copie[i], copie[j]] = [copie[j], copie[i]];
      return copie;
    });
  }

  vider(): void {
    this._ksour.set([]);
  }
}
