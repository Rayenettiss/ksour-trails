import { FormControl } from '@angular/forms';
import { etapesValides } from './etapes-valides';

describe('etapesValides', () => {
  const erreur = (ids: number[]) => etapesValides(new FormControl(ids));

  it('refuse une liste vide (il en manque 2)', () => {
    expect(erreur([])).toEqual({ etapesMin: { manquantes: 2 } });
  });

  it('refuse un seul ksar (il en manque 1)', () => {
    expect(erreur([1])).toEqual({ etapesMin: { manquantes: 1 } });
  });

  it('accepte deux ksour différents', () => {
    expect(erreur([1, 2])).toBeNull();
  });

  it('refuse un ksar répété', () => {
    expect(erreur([1, 2, 1])).toEqual({ etapesDoublon: { ids: [1] } });
  });
});
