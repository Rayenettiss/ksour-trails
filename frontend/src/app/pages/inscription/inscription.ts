import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { messageErreur, urlRetour } from '../../auth/auth-formulaire';
import { motsDePasseIdentiques } from '../../shared/validators/mots-de-passe-identiques';
import { KsarArt } from '../../shared/ksar-art/ksar-art';

@Component({
  selector: 'app-inscription',
  imports: [ReactiveFormsModule, RouterLink, KsarArt],
  templateUrl: './inscription.html',
  styleUrl: '../../auth/auth-formulaire.scss',
})
export class Inscription {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  // Le validateur personnalisé est placé sur le groupe : il compare deux champs.
  protected readonly form = this.fb.nonNullable.group(
    {
      nom: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      telephone: [''],
      motDePasse: ['', [Validators.required, Validators.minLength(8)]],
      confirmation: ['', Validators.required],
    },
    { validators: motsDePasseIdentiques },
  );

  protected readonly envoi = signal(false);
  protected readonly erreurServeur = signal<string | null>(null);

  protected soumettre(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { nom, email, telephone, motDePasse } = this.form.getRawValue();
    this.envoi.set(true);
    this.erreurServeur.set(null);
    const tel = telephone.trim();
    this.auth
      .inscription({ nom: nom.trim(), email, mot_de_passe: motDePasse, ...(tel ? { telephone: tel } : {}) })
      .subscribe({
        next: () => this.router.navigateByUrl(urlRetour(this.route.snapshot.queryParamMap.get('retour'))),
        error: (err: HttpErrorResponse) => {
          this.erreurServeur.set(messageErreur(err)); // 400 (données) ou 409 (e-mail déjà utilisé)
          this.envoi.set(false);
        },
      });
  }
}
