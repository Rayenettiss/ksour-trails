import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Circuit } from '../../circuits/circuit.model';
import { dateFuture } from '../../shared/validators/date-future';
import { pasDeChevauchement } from '../../shared/validators/pas-de-chevauchement';
import { Depart, DepartInput } from '../depart.model';

// Format attendu par <input type="datetime-local"> : « 2026-12-05T10:00 » en heure locale.
function versChampLocal(iso: string): string {
  const d = new Date(iso);
  const deux = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}T${deux(d.getHours())}:${deux(d.getMinutes())}`;
}

// Formulaire de création / modification d'un départ. Composant de présentation : les données arrivent par
// @Input, le départ saisi repart par @Output ; c'est la page qui appelle l'API.
@Component({
  selector: 'app-depart-form',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './depart-form.html',
  styleUrl: './depart-form.scss',
})
export class DepartForm implements OnChanges {
  @Input({ required: true }) circuits: Circuit[] = [];
  // Départs du guide : sert au validateur de chevauchement.
  @Input() departsDuGuide: Depart[] = [];
  // Départ à modifier ; null = création.
  @Input() depart: Depart | null = null;
  @Input() envoi = false;
  // Message de l'API (400, 403, 409) affiché sous le formulaire.
  @Input() erreurServeur: string | null = null;
  // Compteur incrémenté par la page après un enregistrement réussi : vide le formulaire.
  @Input() reinit = 0;

  @Output() enregistrer = new EventEmitter<DepartInput>();
  @Output() annuler = new EventEmitter<void>();

  private readonly fb = inject(FormBuilder);

  protected readonly form = this.fb.nonNullable.group(
    {
      circuit_id: [0, [Validators.required, Validators.min(1)]],
      date_heure: ['', [Validators.required, dateFuture]],
      places_max: [8, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]],
    },
    {
      // Les getters lisent les @Input du moment : le validateur reste juste quand les données changent.
      validators: [
        pasDeChevauchement({
          departsDuGuide: () => this.departsDuGuide,
          dureeCircuit: (id) => this.circuits.find((c) => c.id === id)?.duree_minutes ?? null,
          departModifie: () => this.depart?.id ?? null,
        }),
      ],
    },
  );

  ngOnChanges(changes: SimpleChanges): void {
    // On ne remet le formulaire à zéro que si le départ édité ou le compteur change :
    // un simple changement d'état d'envoi ou d'erreur ne doit pas effacer la saisie.
    if (changes['depart'] || changes['reinit']) this.remplir();
    // Les départs ou les circuits ont pu changer : on recalcule le chevauchement.
    this.form.updateValueAndValidity();
  }

  private remplir(): void {
    if (this.depart) {
      this.form.reset({
        circuit_id: this.depart.circuit_id,
        date_heure: versChampLocal(this.depart.date_heure),
        places_max: this.depart.places_max,
      });
    } else {
      this.form.reset({ circuit_id: 0, date_heure: '', places_max: 8 });
    }
  }

  // Erreur de groupe : visible dès qu'un circuit et une date sont choisis, donc avant l'envoi.
  protected get chevauchement(): Depart | null {
    const e = this.form.errors?.['chevauchement'] as { avec: Depart } | undefined;
    return e ? e.avec : null;
  }

  protected soumettre(): void {
    if (this.form.invalid || this.envoi) return;
    const v = this.form.getRawValue();
    // datetime-local est en heure locale : new Date(...).toISOString() donne l'instant exact attendu par l'API.
    this.enregistrer.emit({
      circuit_id: Number(v.circuit_id),
      date_heure: new Date(v.date_heure).toISOString(),
      places_max: Number(v.places_max),
    });
  }
}
