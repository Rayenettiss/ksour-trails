import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ConfirmationSuppression } from '../confirmation-suppression/confirmation-suppression';

export interface ColonneAdmin {
  cle: string;
  libelle: string;
}

// Une ligne : l'identifiant et un texte par colonne (la page prépare les textes, le tableau ne connaît pas les modèles).
export interface LigneAdmin {
  id: number;
  nom: string; // sert aux libellés accessibles (« Modifier X »)
  cellules: Record<string, string>;
}

// Tableau réutilisé par les trois pages d'administration (ksour, circuits, guides).
// Il affiche, signale les clics (@Output) et montre la confirmation sous la ligne concernée.
@Component({
  selector: 'app-admin-table',
  imports: [ConfirmationSuppression],
  templateUrl: './admin-table.html',
  styleUrl: './admin-table.scss',
})
export class AdminTable {
  @Input({ required: true }) legende = '';
  @Input({ required: true }) colonnes: ColonneAdmin[] = [];
  @Input({ required: true }) lignes: LigneAdmin[] = [];
  // Id de la ligne dont on demande la confirmation de suppression (null = aucune).
  @Input() confirmationId: number | null = null;
  @Input() question = 'Supprimer cet élément ?';
  @Input() envoiSuppression = false;
  // Message de l'API (par exemple 409) affiché sous la ligne concernée.
  @Input() erreur: { id: number; texte: string } | null = null;
  // Id de la ligne en cours de modification (mise en évidence).
  @Input() modifieId: number | null = null;

  @Output() modifier = new EventEmitter<number>();
  @Output() demanderSuppression = new EventEmitter<number>();
  @Output() confirmerSuppression = new EventEmitter<number>();
  @Output() annulerSuppression = new EventEmitter<void>();
}
