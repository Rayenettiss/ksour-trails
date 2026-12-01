import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { messageErreur } from '../../auth/auth-formulaire';
import { Guide, GuideCreation, GuideModification } from '../../guides/guide.model';
import { GuideService } from '../../guides/guide.service';
import { GuideForm } from '../../guides/guide-form/guide-form';
import { AdminTable, ColonneAdmin, LigneAdmin } from '../../shared/admin-table/admin-table';
import { MessageService } from '../../shared/messages/message.service';

// /admin/guides : tous les guides (actifs et inactifs), création, modification (dont activation) et suppression.
@Component({
  selector: 'app-admin-guides',
  imports: [AdminTable, GuideForm],
  templateUrl: './admin-guides.html',
  styleUrl: './admin-guides.scss',
})
export class AdminGuides implements OnInit {
  private readonly service = inject(GuideService);
  private readonly messages = inject(MessageService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly colonnes: ColonneAdmin[] = [
    { cle: 'nom', libelle: 'Nom' },
    { cle: 'email', libelle: 'Email' },
    { cle: 'langues', libelle: 'Langues' },
    { cle: 'statut', libelle: 'Statut' },
  ];

  protected readonly guides = signal<Guide[]>([]);
  protected readonly chargement = signal(true);
  protected readonly erreur = signal(false);

  protected readonly enModification = signal<Guide | null>(null);
  protected readonly envoiForm = signal(false);
  protected readonly erreurForm = signal<string | null>(null);
  protected readonly reinitForm = signal(0);

  protected readonly suppressionId = signal<number | null>(null);
  protected readonly envoiSuppression = signal(false);
  protected readonly erreurSuppression = signal<{ id: number; texte: string } | null>(null);

  protected readonly lignes = computed<LigneAdmin[]>(() =>
    this.guides().map((g) => ({
      id: g.id,
      nom: g.nom,
      cellules: {
        nom: g.nom,
        email: g.email,
        langues: g.langues.length > 0 ? g.langues.join(', ') : '-',
        statut: g.actif ? 'Actif' : 'Inactif',
      },
    })),
  );

  ngOnInit(): void {
    this.charger(true);
  }

  protected charger(avecChargement: boolean): void {
    if (avecChargement) this.chargement.set(true);
    this.erreur.set(false);
    this.service
      .listerTous()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (liste) => {
          this.guides.set(liste);
          this.chargement.set(false);
        },
        error: () => {
          this.erreur.set(true);
          this.chargement.set(false);
        },
      });
  }

  protected modifierLigne(id: number): void {
    this.erreurForm.set(null);
    this.enModification.set(this.guides().find((g) => g.id === id) ?? null);
  }

  protected abandonnerModification(): void {
    this.erreurForm.set(null);
    this.enModification.set(null);
  }

  protected creer(donnees: GuideCreation): void {
    this.enregistrer(this.service.creer(donnees), 'Guide créé.');
  }

  protected modifier(donnees: GuideModification): void {
    const guide = this.enModification();
    if (guide) this.enregistrer(this.service.modifier(guide.id, donnees), 'Guide modifié.');
  }

  // Création et modification suivent le même déroulement : envoi, message, rechargement ou erreur serveur.
  private enregistrer(requete: ReturnType<GuideService['creer']>, confirmation: string): void {
    if (this.envoiForm()) return;
    this.envoiForm.set(true);
    this.erreurForm.set(null);
    requete.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.envoiForm.set(false);
        this.enModification.set(null);
        this.reinitForm.update((n) => n + 1);
        this.messages.info(confirmation);
        this.charger(false);
      },
      error: (err: HttpErrorResponse) => {
        this.envoiForm.set(false);
        // 400 (compte inconnu) et 409 (compte déjà guide) : message du serveur sous le formulaire.
        this.erreurForm.set(messageErreur(err));
      },
    });
  }

  protected demanderSuppression(id: number): void {
    this.erreurSuppression.set(null);
    this.suppressionId.set(id);
  }

  protected abandonnerSuppression(): void {
    this.suppressionId.set(null);
  }

  protected supprimer(id: number): void {
    if (this.envoiSuppression()) return;
    this.envoiSuppression.set(true);
    this.service
      .supprimer(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.envoiSuppression.set(false);
          this.suppressionId.set(null);
          if (this.enModification()?.id === id) this.enModification.set(null);
          this.messages.info('Guide supprimé.');
          this.charger(false);
        },
        error: (err: HttpErrorResponse) => {
          this.envoiSuppression.set(false);
          this.suppressionId.set(null);
          this.erreurSuppression.set({ id, texte: messageErreur(err) });
        },
      });
  }
}
