import { Pipe, PipeTransform } from '@angular/core';

// Pipe pur : 35 -> « 35 TND », 12.5 -> « 12,50 TND » (virgule française).
@Pipe({ name: 'prixTND' })
export class PrixTndPipe implements PipeTransform {
  transform(prix: number | null | undefined): string {
    if (prix == null || !Number.isFinite(prix)) return '';
    const texte = Number.isInteger(prix) ? String(prix) : prix.toFixed(2).replace('.', ',');
    return `${texte} TND`;
  }
}
