import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Validateur de groupe : compare les champs « motDePasse » et « confirmation ».
// Renvoie { differents: true } sur le groupe (pas sur un champ) si les deux valeurs diffèrent.
export const motsDePasseIdentiques: ValidatorFn = (groupe: AbstractControl): ValidationErrors | null => {
  const motDePasse = groupe.get('motDePasse')?.value;
  const confirmation = groupe.get('confirmation')?.value;
  // Tant que la confirmation est vide, c'est « required » qui parle, pas ce validateur.
  if (!confirmation) return null;
  return motDePasse === confirmation ? null : { differents: true };
};
