import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Ksar } from '../../ksour/ksar.model';
import { etapesValides } from '../../shared/validators/etapes-valides';
import { Circuit, CircuitInput, Difficulte } from '../circuit.model';
import { StepsPicker } from '../steps-picker/steps-picker';

// Formulaire de création / modification d'un circuit (admin). Réutilise StepsPicker pour choisir les ksour ;
// l'ordre des étapes est celui de la liste « ksour » du formulaire (boutons Monter / Descendre).
@Component({
  selector: 'app-circuit-form',
  imports: [ReactiveFormsModule, StepsPicker],
  templateUrl: './circuit-form.html',
  styleUrl: './circuit-form.scss',
})
export class CircuitForm implements OnChanges {
  // Tous les ksour proposés comme étapes.
  @Input({ required: true }) ksourDisponibles: Ksar[] = [];
  // Circuit à modifier ; null = création.
  @Input() circuit: Circuit | null = null;
  @Input() envoi = false;
  // Message de l'API (400 : ksar inconnu, règles du circuit) affiché sous le formulaire.
  @Input() erreurServeur: string | null = null;
  // Compteur incrémenté par la page après un enregistrement réussi : vide le formulaire.
  @Input() reinit = 0;

  @Output() enregistrer = new EventEmitter<CircuitInput>();
  @Output() annuler = new EventEmitter<void>();

  private readonly fb = inject(FormBuilder);

  protected readonly difficultes: { valeur: Difficulte; libelle: string }[] = [
    { valeur: 'facile', libelle: 'Facile' },
    { valeur: 'moyen', libelle: 'Moyen' },
    { valeur: 'difficile', libelle: 'Difficile' },
  ];

  protected readonly form = this.fb.nonNullable.group({
    titre: ['', [Validators.required, Validators.minLength(2)]],
    description: [''],
    difficulte: ['facile' as Difficulte],
    prix_par_personne: [0, [Validators.required, Validators.min(0)]],
    duree_minutes: [60, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]],
    distance_km: [0, [Validators.required, Validators.min(0)]],
    // Liste ordonnée des identifiants : le validateur personnalisé vérifie « au moins 2, sans doublon ».
    ksour: [[] as number[], [etapesValides]],
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['circuit'] || changes['reinit']) this.remplir();
  }

  private remplir(): void {
    const c = this.circuit;
    this.form.reset({
      titre: c?.titre ?? '',
      description: c?.description ?? '',
      difficulte: c?.difficulte ?? 'facile',
      prix_par_personne: c?.prix_par_personne ?? 0,
      duree_minutes: c?.duree_minutes ?? 60,
      distance_km: c?.distance_km ?? 0,
      ksour: c ? [...c.etapes].sort((a, b) => a.ordre - b.ordre).map((e) => e.ksar.id) : [],
    });
  }

  // Étapes choisies, dans l'ordre, avec leur nom (un identifiant inconnu est ignoré à l'affichage).
  protected get etapes(): Ksar[] {
    return this.form.controls.ksour.value
      .map((id) => this.ksourDisponibles.find((k) => k.id === id))
      .filter((k): k is Ksar => k !== undefined);
  }

  protected get erreurEtapes(): string | null {
    const e = this.form.controls.ksour.errors;
    if (e?.['etapesMin']) {
      const manque = (e['etapesMin'] as { manquantes: number }).manquantes;
      return `Un circuit doit contenir au moins 2 ksour (il en manque ${manque}).`;
    }
    if (e?.['etapesDoublon']) return 'Un ksar ne peut apparaître qu\'une seule fois dans un circuit.';
    return null;
  }

  // Nouvelle liste à chaque changement : le contrôle et le validateur voient la modification.
  private changerEtapes(ids: number[]): void {
    this.form.controls.ksour.setValue(ids);
    this.form.controls.ksour.markAsDirty();
  }

  protected basculer(ksar: Ksar): void {
    const ids = this.form.controls.ksour.value;
    this.changerEtapes(ids.includes(ksar.id) ? ids.filter((id) => id !== ksar.id) : [...ids, ksar.id]);
  }

  protected retirer(id: number): void {
    this.changerEtapes(this.form.controls.ksour.value.filter((i) => i !== id));
  }

  protected deplacer(id: number, sens: -1 | 1): void {
    const copie = [...this.form.controls.ksour.value];
    const i = copie.indexOf(id);
    const j = i + sens;
    if (i < 0 || j < 0 || j >= copie.length) return;
    [copie[i], copie[j]] = [copie[j], copie[i]];
    this.changerEtapes(copie);
  }

  protected soumettre(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.envoi) return;
    const v = this.form.getRawValue();
    this.enregistrer.emit({
      titre: v.titre.trim(),
      description: v.description,
      difficulte: v.difficulte,
      prix_par_personne: Number(v.prix_par_personne),
      duree_minutes: Number(v.duree_minutes),
      distance_km: Number(v.distance_km),
      ksour: v.ksour,
    });
  }
}
