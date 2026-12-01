import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { Depart } from '../../departs/depart.model';

const MINUTE_MS = 60 * 1000;

// Ce dont on a besoin d'un départ existant pour comparer les horaires.
export type DepartExistant = Pick<Depart, 'id' | 'date_heure' | 'duree_minutes' | 'statut'>;

// Fonction pure (testable sans formulaire), même règle que l'API (rules/departs.js) :
// deux départs se chevauchent si chacun commence avant la fin de l'autre ;
// un départ qui commence pile à la fin d'un autre ne chevauche pas ; les départs annulés sont ignorés.
// `ignorerId` : le départ en cours de modification ne se compare pas à lui-même.
export function trouverChevauchement(
  debut: string | Date,
  dureeMinutes: number,
  existants: readonly DepartExistant[],
  ignorerId: number | null = null,
): DepartExistant | undefined {
  const debutA = new Date(debut).getTime();
  if (Number.isNaN(debutA)) return undefined;
  const finA = debutA + dureeMinutes * MINUTE_MS;
  return existants.find((e) => {
    if (e.statut === 'annule' || e.id === ignorerId) return false;
    const debutB = new Date(e.date_heure).getTime();
    const finB = debutB + e.duree_minutes * MINUTE_MS;
    return debutA < finB && debutB < finA;
  });
}

// Fabrique de validateur de groupe (champs `circuit_id` et `date_heure`).
// On passe des fonctions (getters) : les départs du guide et la durée du circuit arrivent après le
// chargement des données, le validateur lit toujours la valeur du moment (même idée que capaciteMax).
export function pasDeChevauchement(options: {
  departsDuGuide: () => readonly DepartExistant[];
  dureeCircuit: (circuitId: number) => number | null;
  departModifie: () => number | null;
}): ValidatorFn {
  return (groupe: AbstractControl): ValidationErrors | null => {
    const circuitId = Number(groupe.get('circuit_id')?.value);
    const dateHeure = groupe.get('date_heure')?.value as string | undefined;
    // Rien à comparer tant que le circuit ou la date manque : « required » s'en occupe.
    if (!circuitId || !dateHeure) return null;
    const duree = options.dureeCircuit(circuitId);
    if (duree === null) return null;
    const avec = trouverChevauchement(dateHeure, duree, options.departsDuGuide(), options.departModifie());
    return avec ? { chevauchement: { avec } } : null;
  };
}
