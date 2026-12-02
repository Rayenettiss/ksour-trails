import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { Circuit, CircuitInput } from './circuit.model';
import { CircuitService } from './circuit.service';

const url = `${environment.apiUrl}/circuits`;

function unCircuit(id: number): Circuit {
  return {
    id,
    titre: `Circuit ${id}`,
    description: '',
    difficulte: 'facile',
    prix_par_personne: 35,
    duree_minutes: 150,
    distance_km: 12,
    cree_le: '2026-01-01T00:00:00Z',
    etapes: [],
  };
}

describe('CircuitService', () => {
  let service: CircuitService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CircuitService);
    http = TestBed.inject(HttpTestingController);
  });

  // Vérifie qu'aucune requête inattendue n'est restée en attente.
  afterEach(() => http.verify());

  it('charge la liste des circuits avec GET /circuits', () => {
    let reçus: Circuit[] = [];
    service.lister().subscribe((c) => (reçus = c));

    const req = http.expectOne(url);
    expect(req.request.method).toBe('GET');
    req.flush([unCircuit(1), unCircuit(2)]);

    expect(reçus.length).toBe(2);
    expect(reçus[0].titre).toBe('Circuit 1');
  });

  it('n\'envoie que les filtres renseignés', () => {
    service.lister({ difficulte: 'moyen' }).subscribe();

    const req = http.expectOne((r) => r.url === url);
    expect(req.request.params.get('difficulte')).toBe('moyen');
    expect(req.request.params.has('duree_max')).toBe(false);
    req.flush([]);
  });

  it('envoie la durée maximale en paramètre duree_max', () => {
    service.lister({ duree_max: 180 }).subscribe();

    const req = http.expectOne((r) => r.url === url);
    expect(req.request.params.get('duree_max')).toBe('180');
    req.flush([]);
  });

  it('charge un circuit par son identifiant', () => {
    let reçu: Circuit | undefined;
    service.obtenir(7).subscribe((c) => (reçu = c));

    http.expectOne(`${url}/7`).flush(unCircuit(7));

    expect(reçu?.id).toBe(7);
  });

  it('crée un circuit avec POST et la liste ordonnée des ksour', () => {
    const corps: CircuitInput = { titre: 'Nouveau', ksour: [3, 1] };
    service.creer(corps).subscribe();

    const req = http.expectOne(url);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(corps);
    req.flush(unCircuit(9), { status: 201, statusText: 'Created' });
  });

  it('supprime un circuit avec DELETE', () => {
    service.supprimer(4).subscribe();

    const req = http.expectOne(`${url}/4`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('transmet l\'erreur de l\'API au composant (409)', () => {
    let statut = 0;
    service.supprimer(4).subscribe({ error: (e) => (statut = e.status) });

    http.expectOne(`${url}/4`).flush({ erreur: 'Conflit' }, { status: 409, statusText: 'Conflict' });

    expect(statut).toBe(409);
  });
});
