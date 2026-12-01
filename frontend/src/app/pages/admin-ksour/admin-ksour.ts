import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { messageErreur } from '../../auth/auth-formulaire';
import { Ksar, KsarInput } from '../../ksour/ksar.model';
import { KsarService } from '../../ksour/ksar.service';
import { KsarForm } from '../../ksour/ksar-form/ksar-form';
import { MessageService } from '../../shared/messages/message.service';
import { AdminTable, ColonneAdmin, LigneAdmin } from '../../shared/admin-table/admin-table';

// /admin/ksour : tableau, création, modification et suppression avec confirmation.
// La page orchestre : le service charge, les signals gardent l'état, les composants affichent.
@Component({
  selector: 'app-admin-ksour',
  imports: [AdminTable, KsarForm],
  templateUrl: './admin-ksour.html',
  styleUrl: './admin-ksour.scss',
})
export class AdminKsour implements OnInit {
  private readonly service = inject(KsarService);
  private readonly messages = inject(MessageService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly colonnes: ColonneAdmin[] = [
    { cle: 'nom', libelle: 'Nom' },
    { cle: 'ville', libelle: 'Ville' },
    { cle: 'periode', libelle: 'Période' },
    { cle: 'position', libelle: 'Latitude, longitude' },
  ];

  protected readonly ksour = signal<Ksar[]>([]);
  protected readonly chargement = signal(true);
  protected readonly erreur = signal(false);

  // Formulaire : ksar en cours de modification, envoi, erreur serveur, compteur de remise à zéro.
  protected readonly enModification = signal<Ksar | null>(null);
  protected readonly envoiForm = signal(false);
  protected readonly erreurForm = signal<string | null>(null);
  protected readonly reinitForm = signal(0);

  // Suppression avec confirmation dans l'interface.
  protected readonly suppressionId = signal<number | null>(null);
  protected readonly envoiSuppression = signal(false);
  protected readonly erreurSuppression = signal<{ id: number; texte: string } | null>(null);

  // computed : les lignes du tableau se recalculent seules quand la liste change.
  protected readonly lignes = computed<LigneAdmin[]>(() =>
    this.ksour().map((k) => ({
      id: k.id,
      nom: k.nom,
      cellules: {
        nom: k.nom,
        ville: k.ville ?? '-',
        periode: k.periode ?? '-',
        position: k.latitude !== null && k.longitude !== null ? `${k.latitude}, ${k.longitude}` : '-',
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
      .lister()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (liste) => {
          this.ksour.set(liste);
          this.chargement.set(false);
        },
        error: () => {
          this.erreur.set(true);
          this.chargement.set(false);
        },
      });
  }

  protected modifier(id: number): void {
    this.erreurForm.set(null);
    this.enModification.set(this.ksour().find((k) => k.id === id) ?? null);
  }

  protected abandonnerModification(): void {
    this.erreurForm.set(null);
    this.enModification.set(null);
  }

  protected enregistrer(donnees: KsarInput): void {
    if (this.envoiForm()) return; // évite le double clic
    this.envoiForm.set(true);
    this.erreurForm.set(null);
    const modifie = this.enModification();
    const requete = modifie ? this.service.modifier(modifie.id, donnees) : this.service.creer(donnees);
    requete.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.envoiForm.set(false);
        this.enModification.set(null);
        this.reinitForm.update((n) => n + 1);
        this.messages.info(modifie ? 'Ksar modifié.' : 'Ksar créé.');
        this.charger(false);
      },
      error: (err: HttpErrorResponse) => {
        this.envoiForm.set(false);
        // 400 (données) et 409 (nom déjà pris) : le message du serveur s'affiche sous le formulaire.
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
          this.messages.info('Ksar supprimé.');
          this.charger(false);
        },
        error: (err: HttpErrorResponse) => {
          this.envoiSuppression.set(false);
          this.suppressionId.set(null);
          // 409 « Ce ksar est utilisé dans un circuit » : message de l'API tel quel.
          this.erreurSuppression.set({ id, texte: messageErreur(err) });
        },
      });
  }
}
