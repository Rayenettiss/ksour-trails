import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Reservation, ReservationInput, ReservationModification, StatutReservation } from './reservation.model';

// Seul endroit qui parle HTTP pour les réservations. Le jeton est ajouté par l'interceptor.
@Injectable({ providedIn: 'root' })
export class ReservationService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/reservations`;

  // L'API ne renvoie que les réservations de l'utilisateur connecté (tout pour l'admin).
  lister(filtres: { depart_id?: number; statut?: StatutReservation } = {}): Observable<Reservation[]> {
    let params = new HttpParams();
    if (filtres.depart_id) params = params.set('depart_id', filtres.depart_id);
    if (filtres.statut) params = params.set('statut', filtres.statut);
    return this.http.get<Reservation[]>(this.url, { params });
  }

  obtenir(id: number): Observable<Reservation> {
    return this.http.get<Reservation>(`${this.url}/${id}`);
  }

  // Réservé au voyageur (403 pour un guide ou un admin).
  creer(reservation: ReservationInput): Observable<Reservation> {
    return this.http.post<Reservation>(this.url, reservation);
  }

  modifier(id: number, modification: ReservationModification): Observable<Reservation> {
    return this.http.put<Reservation>(`${this.url}/${id}`, modification);
  }

  // Annulation : réservée au voyageur propriétaire (ou à l'admin). L'API refuse avec 409 à moins de 24h du départ.
  annuler(id: number): Observable<Reservation> {
    return this.http.patch<Reservation>(`${this.url}/${id}/annuler`, {});
  }
}
