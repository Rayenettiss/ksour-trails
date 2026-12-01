import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Fabrique de validateur : refuse un nombre de personnes supérieur aux places restantes.
// On passe une fonction (et non un nombre) : les places restantes arrivent après le chargement
// du départ, le validateur lit toujours la valeur du moment.
export function capaciteMax(restantes: () => number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const demandees = Number(control.value);
    return demandees > restantes() ? { capacite: { restantes: restantes() } } : null;
  };
}
