import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Guide, GuideCreation, GuideModification } from './guide.model';

// Seul endroit qui parle HTTP pour les guides.
@Injectable({ providedIn: 'root' })
export class GuideService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/guides`;

  // Route publique : guides actifs seulement.
  lister(): Observable<Guide[]> {
    return this.http.get<Guide[]>(this.url);
  }

  // Admin : tous les guides, y compris les inactifs (l'admin doit pouvoir les réactiver).
  listerTous(): Observable<Guide[]> {
    return this.http.get<Guide[]>(`${this.url}/tous`);
  }

  creer(guide: GuideCreation): Observable<Guide> {
    return this.http.post<Guide>(this.url, guide);
  }

  modifier(id: number, guide: GuideModification): Observable<Guide> {
    return this.http.put<Guide>(`${this.url}/${id}`, guide);
  }

  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
