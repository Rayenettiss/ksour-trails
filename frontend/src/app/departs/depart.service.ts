import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Depart, DepartFiltres, DepartInput } from './depart.model';

// Seul endroit qui parle HTTP pour les départs : les composants appellent ce service.
@Injectable({ providedIn: 'root' })
export class DepartService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/departs`;

  lister(filtres: DepartFiltres = {}): Observable<Depart[]> {
    // HttpParams n'envoie que les filtres renseignés.
    let params = new HttpParams();
    if (filtres.guide_id) params = params.set('guide_id', filtres.guide_id);
    if (filtres.circuit_id) params = params.set('circuit_id', filtres.circuit_id);
    return this.http.get<Depart[]>(this.url, { params });
  }

  obtenir(id: number): Observable<Depart> {
    return this.http.get<Depart>(`${this.url}/${id}`);
  }

  // Création, modification et suppression : réservées au guide et à l'admin (jeton ajouté par l'interceptor).
  creer(depart: DepartInput): Observable<Depart> {
    return this.http.post<Depart>(this.url, depart);
  }

  modifier(id: number, depart: Partial<DepartInput>): Observable<Depart> {
    return this.http.put<Depart>(`${this.url}/${id}`, depart);
  }

  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
