import { DureePipe } from './duree.pipe';

describe('DureePipe', () => {
  const pipe = new DureePipe();

  it('affiche « 2h30 » pour 150 minutes', () => {
    expect(pipe.transform(150)).toBe('2h30');
  });

  it('affiche « 0 min » pour 0 minute', () => {
    expect(pipe.transform(0)).toBe('0 min');
  });

  it('affiche seulement les minutes sous une heure', () => {
    expect(pipe.transform(45)).toBe('45 min');
  });

  it('affiche seulement les heures quand il n\'y a pas de minutes', () => {
    expect(pipe.transform(120)).toBe('2h');
  });

  it('complète les minutes avec un zéro (1h05)', () => {
    expect(pipe.transform(65)).toBe('1h05');
  });

  it('renvoie un texte vide pour une valeur absente ou négative', () => {
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
    expect(pipe.transform(-5)).toBe('');
  });
});
