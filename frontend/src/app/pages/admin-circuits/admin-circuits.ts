import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { forkJoin } from 'rxjs';
import { messageErreur } from '../../auth/auth-formulaire';
import { Circuit, CircuitInput } from '../../circuits/circuit.model';
import { CircuitService } from '../../circuits/circuit.service';
import { CircuitForm } from '../../circuits/circuit-form/circuit-form';
import { Ksar } from '../../ksour/ksar.model';
import { KsarService } from '../../ksour/ksar.service';
import { AdminTable, ColonneAdmin, LigneAdmin } from '../../shared/admin-table/admin-table';
import { MessageService } from '../../shared/messages/message.service';
import { DureePipe } from '../../shared/pipes/duree.pipe';
import { PrixTndPipe } from '../../shared/pipes/prix-tnd.pipe';

// /admin/circuits : tableau, création, modification (étapes ordonnées) et suppression avec confirmation.
@Component({
  selector: 'app-admin-circuits',
  imports: [AdminTable, CircuitForm],
  providers: [DureePipe, PrixTndPipe],
  templateUrl: './admin-circuits.html',
  styleUrl: './admin-circuits.scss',
})
export class AdminCircuits implements OnInit {
  private readonly service = inject(CircuitService);
  private readonly ksarService = inject(KsarService);
  private readonly messages = inject(MessageService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly duree = inject(DureePipe);
  private readonly prix = inject(PrixTndPipe);

  protected readonly colonnes: ColonneAdmin[] = [
    { cle: 'titre', libelle: 'Titre' },
    { cle: 'difficulte', libelle: 'Difficulté' },
    { cle: 'duree', libelle: 'Durée' },
    { cle: 'prix', libelle: 'Prix' },
    { cle: 'etapes', libelle: 'Étapes' },
  ];

  protected readonly circuits = signal<Circuit[]>([]);
  protected readonly ksour = signal<Ksar[]>([]);
  protected readonly chargement = signal(true);
  protected readonly erreur = signal(false);

  protected readonly enModification = signal<Circuit | null>(null);
  protected readonly envoiForm = signal(false);
  protected readonly erreurForm = signal<string | null>(null);
  protected readonly reinitForm = signal(0);

  protected readonly suppressionId = signal<number | null>(null);
  protected readonly envoiSuppression = signal(false);
  protected readonly erreurSuppression = signal<{ id: number; texte: string } | null>(null);

  protected readonly lignes = computed<LigneAdmin[]>(() =>
    this.circuits().map((c) => ({
      id: c.id,
      nom: c.titre,
      cellules: {
        titre: c.titre,
        difficulte: c.difficulte,
        duree: this.duree.transform(c.duree_minutes),
        prix: this.prix.transform(c.prix_par_personne),
        etapes: [...c.etapes].sort((a, b) => a.ordre - b.ordre).map((e) => e.ksar.nom).join(' > '),
      },
    })),
  );

  ngOnInit(): void {
    this.charger(true);
  }

  protected charger(avecChargement: boolean): void {
    if (avecChargement) this.chargement.set(true);
    this.erreur.set(false);
    forkJoin({ circuits: this.service.lister(), ksour: this.ksarService.lister() })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ circuits, ksour }) => {
          this.circuits.set(circuits);
          this.ksour.set(ksour);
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
    this.enModification.set(this.circuits().find((c) => c.id === id) ?? null);
  }

  protected abandonnerModification(): void {
    this.erreurForm.set(null);
    this.enModification.set(null);
  }

  protected enregistrer(donnees: CircuitInput): void {
    if (this.envoiForm()) return;
    this.envoiForm.set(true);
    this.erreurForm.set(null);
    const modifie = this.enModification();
    const requete = modifie ? this.service.modifier(modifie.id, donnees) : this.service.creer(donnees);
    requete.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.envoiForm.set(false);
        this.enModification.set(null);
        this.reinitForm.update((n) => n + 1);
        this.messages.info(modifie ? 'Circuit modifié.' : 'Circuit créé.');
        this.charger(false);
      },
      error: (err: HttpErrorResponse) => {
        this.envoiForm.set(false);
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
          this.messages.info('Circuit supprimé.');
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
