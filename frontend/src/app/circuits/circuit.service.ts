import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Depart } from '../departs/depart.model';
import { Circuit, CircuitFiltres, CircuitInput } from './circuit.model';

// Seul endroit qui parle HTTP pour les circuits : les composants appellent ce service.
@Injectable({ providedIn: 'root' })
export class CircuitService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/circuits`;

  lister(filtres: CircuitFiltres = {}): Observable<Circuit[]> {
    // HttpParams n'envoie que les filtres renseignés.
    let params = new HttpParams();
    if (filtres.difficulte) params = params.set('difficulte', filtres.difficulte);
    if (filtres.duree_max) params = params.set('duree_max', filtres.duree_max);
    return this.http.get<Circuit[]>(this.url, { params });
  }

  obtenir(id: number): Observable<Circuit> {
    return this.http.get<Circuit>(`${this.url}/${id}`);
  }

  departs(id: number): Observable<Depart[]> {
    return this.http.get<Depart[]>(`${this.url}/${id}/departs`);
  }

  // Création, modification et suppression : réservées à l'admin (jeton ajouté par l'interceptor, prompt 022).
  creer(circuit: CircuitInput): Observable<Circuit> {
    return this.http.post<Circuit>(this.url, circuit);
  }

  modifier(id: number, circuit: CircuitInput): Observable<Circuit> {
    return this.http.put<Circuit>(`${this.url}/${id}`, circuit);
  }

  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
