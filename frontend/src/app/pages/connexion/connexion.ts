import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { messageErreur, urlRetour } from '../../auth/auth-formulaire';
import { KsarArt } from '../../shared/ksar-art/ksar-art';

@Component({
  selector: 'app-connexion',
  imports: [ReactiveFormsModule, RouterLink, KsarArt],
  templateUrl: './connexion.html',
  styleUrl: '../../auth/auth-formulaire.scss',
})
export class Connexion {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    motDePasse: ['', [Validators.required, Validators.minLength(8)]],
  });

  // Signaux : le bouton se bloque pendant l'envoi, l'erreur serveur s'affiche sous le formulaire.
  protected readonly envoi = signal(false);
  protected readonly erreurServeur = signal<string | null>(null);

  protected soumettre(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { email, motDePasse } = this.form.getRawValue();
    this.envoi.set(true);
    this.erreurServeur.set(null);
    this.auth.connexion(email, motDePasse).subscribe({
      next: () => this.router.navigateByUrl(urlRetour(this.route.snapshot.queryParamMap.get('retour'))),
      error: (err: HttpErrorResponse) => {
        this.erreurServeur.set(messageErreur(err));
        this.envoi.set(false);
      },
    });
  }
}
