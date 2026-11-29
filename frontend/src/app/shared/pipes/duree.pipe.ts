import { Pipe, PipeTransform } from '@angular/core';

// Pipe pur : 150 -> « 2h30 », 45 -> « 45 min », 120 -> « 2h ».
@Pipe({ name: 'duree' })
export class DureePipe implements PipeTransform {
  transform(minutes: number | null | undefined): string {
    if (minutes == null || !Number.isFinite(minutes) || minutes < 0) return '';
    const total = Math.round(minutes);
    const h = Math.floor(total / 60);
    const m = total % 60;
    if (h === 0) return `${m} min`;
    return m === 0 ? `${h}h` : `${h}h${m.toString().padStart(2, '0')}`;
  }
}
