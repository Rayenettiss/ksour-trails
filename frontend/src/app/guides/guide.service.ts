import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Guide } from './guide.model';

// Seul endroit qui parle HTTP pour les guides (le prompt 023 l'étendra).
@Injectable({ providedIn: 'root' })
export class GuideService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/guides`;

  // Route publique : guides actifs seulement.
  lister(): Observable<Guide[]> {
    return this.http.get<Guide[]>(this.url);
  }
}
