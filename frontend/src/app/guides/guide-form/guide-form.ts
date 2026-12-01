import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Guide, GuideCreation, GuideModification } from '../guide.model';

// Formulaire d'un guide (admin). À la création il faut l'identifiant d'un compte existant :
// l'API n'a pas de liste des utilisateurs, donc l'admin saisit le numéro du compte.
@Component({
  selector: 'app-guide-form',
  imports: [ReactiveFormsModule],
  templateUrl: './guide-form.html',
  styleUrl: './guide-form.scss',
})
export class GuideForm implements OnChanges {
  // Guide à modifier ; null = création.
  @Input() guide: Guide | null = null;
  @Input() envoi = false;
  // Message de l'API (400 : compte inconnu, 409 : compte déjà guide) affiché sous le formulaire.
  @Input() erreurServeur: string | null = null;
  @Input() reinit = 0;

  // Le compte (utilisateur_id) n'est envoyé qu'à la création : la page le sait grâce à `guide`.
  @Output() creer = new EventEmitter<GuideCreation>();
  @Output() modifier = new EventEmitter<GuideModification>();
  @Output() annuler = new EventEmitter<void>();

  private readonly fb = inject(FormBuilder);

  protected readonly form = this.fb.nonNullable.group({
    utilisateur_id: [0, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]],
    bio: [''],
    langues: [''], // saisies séparées par des virgules
    actif: [true],
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['guide'] || changes['reinit']) this.remplir();
  }

  private remplir(): void {
    const g = this.guide;
    this.form.reset({
      utilisateur_id: g?.utilisateur_id ?? 0,
      bio: g?.bio ?? '',
      langues: g ? g.langues.join(', ') : '',
      actif: g?.actif ?? true,
    });
    // En modification le compte est fixe : on retire son contrôle de la validation.
    if (g) this.form.controls.utilisateur_id.disable();
    else this.form.controls.utilisateur_id.enable();
  }

  protected soumettre(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.envoi) return;
    const v = this.form.getRawValue();
    const langues = v.langues.split(',').map((l) => l.trim()).filter((l) => l !== '');
    const commun = { bio: v.bio.trim(), langues, actif: v.actif };
    if (this.guide) this.modifier.emit(commun);
    else this.creer.emit({ utilisateur_id: Number(v.utilisateur_id), ...commun });
  }
}
