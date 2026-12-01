import { Injectable, signal } from '@angular/core';

export type TypeMessage = 'erreur' | 'info';
export interface Message {
  texte: string;
  type: TypeMessage;
}

// Message global affiché en haut de page (erreurs de l'interceptor, accès refusé des guards).
// Un signal : le composant App se met à jour dès qu'un message arrive.
@Injectable({ providedIn: 'root' })
export class MessageService {
  private readonly _message = signal<Message | null>(null);
  readonly message = this._message.asReadonly();
  private minuteur: ReturnType<typeof setTimeout> | undefined;

  erreur(texte: string): void {
    this.afficher({ texte, type: 'erreur' });
  }

  info(texte: string): void {
    this.afficher({ texte, type: 'info' });
  }

  fermer(): void {
    clearTimeout(this.minuteur);
    this._message.set(null);
  }

  private afficher(message: Message): void {
    clearTimeout(this.minuteur);
    this._message.set(message);
    this.minuteur = setTimeout(() => this._message.set(null), 8000); // disparaît seul
  }
}
