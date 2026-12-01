import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Règle métier d'un circuit : au moins 2 ksour, sans doublon (même règle que l'API).
// Le contrôle contient la liste ordonnée des identifiants de ksour.
// Erreurs possibles : { etapesMin: { manquantes } } ou { etapesDoublon: { ids } }.
export const etapesValides: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const ids = Array.isArray(control.value) ? (control.value as number[]) : [];
  if (ids.length < 2) return { etapesMin: { manquantes: 2 - ids.length } };
  const doublons = ids.filter((id, i) => ids.indexOf(id) !== i);
  return doublons.length > 0 ? { etapesDoublon: { ids: [...new Set(doublons)] } } : null;
};
