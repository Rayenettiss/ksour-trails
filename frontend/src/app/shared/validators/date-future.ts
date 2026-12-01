import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Refuse une date passée (même règle que l'API : un départ qui commence maintenant est déjà passé).
// Valeur vide ou illisible : on ne dit rien, c'est « required » qui s'en occupe.
export const dateFuture: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  if (!control.value) return null;
  const date = new Date(control.value as string).getTime();
  if (Number.isNaN(date)) return null;
  return date <= Date.now() ? { datePassee: true } : null;
};
