import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, of, switchMap, tap } from 'rxjs';
import { KsarArt } from '../../shared/ksar-art/ksar-art';
import { Ksar } from '../../ksour/ksar.model';
import { KsarService } from '../../ksour/ksar.service';

// Page fiche : lit le paramètre de route :id et charge le ksar correspondant.
@Component({
  selector: 'app-ksar-detail',
  imports: [RouterLink, KsarArt],
  templateUrl: './ksar-detail.html',
  styleUrl: './ksar-detail.scss',
})
export class KsarDetail implements OnInit {
  private readonly service = inject(KsarService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly ksar = signal<Ksar | null>(null);
  readonly chargement = signal(true);
  readonly introuvable = signal(false);
  readonly erreur = signal(false);

  ngOnInit(): void {
    // paramMap émet à chaque changement d'id (ex. navigation /ksour/1 -> /ksour/2 sans recréer la page).
    this.route.paramMap
      .pipe(
        tap(() => {
          this.chargement.set(true);
          this.introuvable.set(false);
          this.erreur.set(false);
          this.ksar.set(null);
        }),
        switchMap((params) => {
          const id = Number(params.get('id'));
          if (!Number.isInteger(id) || id < 1) {
            this.introuvable.set(true);
            return of(null);
          }
          return this.service.obtenir(id).pipe(
            catchError((e: HttpErrorResponse) => {
              if (e.status === 404) this.introuvable.set(true);
              else this.erreur.set(true);
              return of(null);
            }),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((ksar) => {
        this.ksar.set(ksar);
        this.chargement.set(false);
      });
  }
}
