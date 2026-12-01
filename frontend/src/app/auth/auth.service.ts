import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, switchMap, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { InscriptionInput, ReponseConnexion, Utilisateur } from './auth.model';

const CLE_TOKEN = 'ksour_token';
const CLE_UTILISATEUR = 'ksour_utilisateur';

// Session de l'utilisateur : seul endroit qui connaît le jeton et parle à /auth.
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/auth`;

  // Signaux privés en écriture, versions en lecture seule exposées.
  private readonly _utilisateur = signal<Utilisateur | null>(null);
  private readonly _token = signal<string | null>(null);
  readonly utilisateur = this._utilisateur.asReadonly();
  readonly token = this._token.asReadonly();

  // Valeurs dérivées : jamais recopiées à la main, la barre de navigation se met à jour seule.
  readonly estConnecte = computed(() => this._token() !== null && this._utilisateur() !== null);
  readonly role = computed(() => this._utilisateur()?.role ?? null);

  constructor() {
    this.restaurer();
  }

  connexion(email: string, motDePasse: string): Observable<ReponseConnexion> {
    return this.http
      .post<ReponseConnexion>(`${this.url}/login`, { email, mot_de_passe: motDePasse })
      .pipe(tap((reponse) => this.ouvrirSession(reponse)));
  }

  // L'API ne renvoie pas de jeton à l'inscription : on enchaîne avec une connexion.
  inscription(donnees: InscriptionInput): Observable<ReponseConnexion> {
    return this.http
      .post<Utilisateur>(`${this.url}/register`, donnees)
      .pipe(switchMap(() => this.connexion(donnees.email, donnees.mot_de_passe)));
  }

  deconnexion(): void {
    this._token.set(null);
    this._utilisateur.set(null);
    try {
      localStorage.removeItem(CLE_TOKEN);
      localStorage.removeItem(CLE_UTILISATEUR);
    } catch {
      // stockage indisponible : la session mémoire est déjà fermée
    }
  }

  private ouvrirSession(reponse: ReponseConnexion): void {
    this._token.set(reponse.token);
    this._utilisateur.set(reponse.utilisateur);
    try {
      localStorage.setItem(CLE_TOKEN, reponse.token);
      localStorage.setItem(CLE_UTILISATEUR, JSON.stringify(reponse.utilisateur));
    } catch {
      // navigation privée ou stockage plein : la session reste valable jusqu'au rechargement
    }
  }

  // Au démarrage : on reprend la session du dernier passage, si elle est lisible.
  private restaurer(): void {
    try {
      const token = localStorage.getItem(CLE_TOKEN);
      const brut = localStorage.getItem(CLE_UTILISATEUR);
      if (token && brut) {
        this._token.set(token);
        this._utilisateur.set(JSON.parse(brut) as Utilisateur);
      }
    } catch {
      this.deconnexion(); // JSON corrompu ou stockage bloqué : on repart d'une session vide
    }
  }
}
