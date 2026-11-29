import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Ksar, KsarFiltres, KsarInput } from './ksar.model';

// Seul endroit qui parle HTTP pour les ksour : les composants appellent ce service.
@Injectable({ providedIn: 'root' })
export class KsarService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/ksour`;

  lister(filtres: KsarFiltres = {}): Observable<Ksar[]> {
    // HttpParams n'envoie que les filtres renseignés.
    let params = new HttpParams();
    if (filtres.q) params = params.set('q', filtres.q);
    if (filtres.periode) params = params.set('periode', filtres.periode);
    return this.http.get<Ksar[]>(this.url, { params });
  }

  obtenir(id: number): Observable<Ksar> {
    return this.http.get<Ksar>(`${this.url}/${id}`);
  }

  // Création, modification et suppression : réservées à l'admin (jeton ajouté par l'interceptor, prompt 022).
  creer(ksar: KsarInput): Observable<Ksar> {
    return this.http.post<Ksar>(this.url, ksar);
  }

  modifier(id: number, ksar: KsarInput): Observable<Ksar> {
    return this.http.put<Ksar>(`${this.url}/${id}`, ksar);
  }

  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
