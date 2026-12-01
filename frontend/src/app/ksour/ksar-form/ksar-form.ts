import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject } from '@angular/core';
import { FormControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Ksar, KsarInput } from '../ksar.model';

// Formulaire de création / modification d'un ksar (admin). Composant de présentation :
// les données arrivent par @Input, le ksar saisi repart par @Output, la page appelle l'API.
@Component({
  selector: 'app-ksar-form',
  imports: [ReactiveFormsModule],
  templateUrl: './ksar-form.html',
  styleUrl: './ksar-form.scss',
})
export class KsarForm implements OnChanges {
  // Ksar à modifier ; null = création.
  @Input() ksar: Ksar | null = null;
  @Input() envoi = false;
  // Message de l'API (400, 409 : nom déjà pris) affiché sous le formulaire.
  @Input() erreurServeur: string | null = null;
  // Compteur incrémenté par la page après un enregistrement réussi : vide le formulaire.
  @Input() reinit = 0;

  @Output() enregistrer = new EventEmitter<KsarInput>();
  @Output() annuler = new EventEmitter<void>();

  private readonly fb = inject(FormBuilder);

  // Mêmes bornes que l'API : latitude -90..90, longitude -180..180 (champ vide accepté).
  protected readonly form = this.fb.nonNullable.group({
    nom: ['', [Validators.required, Validators.minLength(2)]],
    ville: [''],
    periode: [''],
    description: [''],
    photo_url: [''],
    latitude: new FormControl<number | null>(null, [Validators.min(-90), Validators.max(90)]),
    longitude: new FormControl<number | null>(null, [Validators.min(-180), Validators.max(180)]),
  });

  ngOnChanges(changes: SimpleChanges): void {
    // La saisie n'est remplacée que si le ksar édité ou le compteur change (pas à chaque changement d'envoi).
    if (changes['ksar'] || changes['reinit']) this.remplir();
  }

  private remplir(): void {
    const k = this.ksar;
    this.form.reset({
      nom: k?.nom ?? '',
      ville: k?.ville ?? '',
      periode: k?.periode ?? '',
      description: k?.description ?? '',
      photo_url: k?.photo_url ?? '',
      latitude: k?.latitude ?? null,
      longitude: k?.longitude ?? null,
    });
  }

  protected soumettre(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.envoi) return;
    const v = this.form.getRawValue();
    // PUT remplace tout le ksar : les champs vides sont omis (l'API les enregistre à null).
    const donnees: KsarInput = { nom: v.nom.trim(), description: v.description };
    if (v.ville.trim()) donnees.ville = v.ville.trim();
    if (v.periode.trim()) donnees.periode = v.periode.trim();
    if (v.photo_url.trim()) donnees.photo_url = v.photo_url.trim();
    if (v.latitude !== null) donnees.latitude = Number(v.latitude);
    if (v.longitude !== null) donnees.longitude = Number(v.longitude);
    this.enregistrer.emit(donnees);
  }
}
