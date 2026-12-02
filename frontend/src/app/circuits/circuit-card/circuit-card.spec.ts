import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Circuit } from '../circuit.model';
import { CircuitCard } from './circuit-card';

function unCircuit(): Circuit {
  return {
    id: 5,
    titre: 'Route des ksour de Tataouine',
    description: 'Trois ksour en une journée.',
    difficulte: 'moyen',
    prix_par_personne: 12.5,
    duree_minutes: 150,
    distance_km: 42,
    cree_le: '2026-01-01T00:00:00Z',
    etapes: [
      { ordre: 1, ksar: { id: 1, nom: 'Ksar Ouled Soltane' } as Circuit['etapes'][0]['ksar'] },
      { ordre: 2, ksar: { id: 2, nom: 'Ksar Hadada' } as Circuit['etapes'][0]['ksar'] },
    ],
  };
}

describe('CircuitCard', () => {
  let fixture: ComponentFixture<CircuitCard>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CircuitCard] }).compileComponents();
    fixture = TestBed.createComponent(CircuitCard);
    fixture.componentRef.setInput('circuit', unCircuit());
    fixture.detectChanges();
    element = fixture.nativeElement;
  });

  it('affiche le titre du circuit', () => {
    expect(element.querySelector('h2')?.textContent).toContain('Route des ksour de Tataouine');
  });

  it('affiche la durée au format « 2h30 »', () => {
    expect(element.textContent).toContain('2h30');
  });

  it('affiche le prix avec une virgule et la devise', () => {
    expect(element.querySelector('.prix')?.textContent).toContain('12,50 TND');
  });

  it('affiche le nombre de ksour du circuit', () => {
    expect(element.textContent).toContain('2 ksour');
  });

  it('affiche la description quand elle existe et la masque sinon', () => {
    expect(element.querySelector('.description')?.textContent).toContain('Trois ksour');

    fixture.componentRef.setInput('circuit', { ...unCircuit(), description: '' });
    fixture.detectChanges();

    expect(element.querySelector('.description')).toBeNull();
  });

  it('émet le circuit choisi quand on clique sur « Voir le circuit »', () => {
    let choisi: Circuit | undefined;
    fixture.componentInstance.choisi.subscribe((c) => (choisi = c));

    element.querySelector('button')!.click();

    expect(choisi?.id).toBe(5);
  });
});
