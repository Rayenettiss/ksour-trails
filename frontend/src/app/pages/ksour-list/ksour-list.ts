import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, debounceTime, distinctUntilChanged, of, switchMap, tap } from 'rxjs';
import { Ksar } from '../../ksour/ksar.model';
import { KsarService } from '../../ksour/ksar.service';
import { KsarCard } from '../../ksour/ksar-card/ksar-card';

// Page liste : la recherche et le filtre vivent dans l'URL (?q=...&periode=...),
// donc un lien ou un rechargement garde les filtres.
import { PageEntete } from '../../shared/page-entete/page-entete';

@Component({
  selector: 'app-ksour-list',
  imports: [ReactiveFormsModule, KsarCard, PageEntete],
  templateUrl: './ksour-list.html',
  styleUrl: './ksour-list.scss',
})
export class KsourList implements OnInit {
  private readonly service = inject(KsarService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  // signals : le template se met à jour sans rechargement
  readonly ksour = signal<Ksar[]>([]);
  readonly chargement = signal(true);
  readonly erreur = signal(false);
  readonly periodes = signal<string[]>([]);

  readonly recherche = new FormControl('', { nonNullable: true });
  readonly periode = new FormControl('', { nonNullable: true });

  ngOnInit(): void {
    // Liste complète une seule fois : sert à construire les options du filtre.
    this.service
      .lister()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (tous) => this.periodes.set([...new Set(tous.map((k) => k.periode).filter((p): p is string => !!p))].sort()),
        error: () => this.periodes.set([]),
      });

    // Chaque changement des paramètres d'URL relance la requête (switchMap annule la précédente).
    this.route.queryParamMap
      .pipe(
        tap((params) => {
          this.recherche.setValue(params.get('q') ?? '', { emitEvent: false });
          this.periode.setValue(params.get('periode') ?? '', { emitEvent: false });
          this.chargement.set(true);
          this.erreur.set(false);
        }),
        switchMap((params) =>
          this.service.lister({ q: params.get('q') ?? '', periode: params.get('periode') ?? '' }).pipe(
            catchError(() => {
              this.erreur.set(true);
              return of<Ksar[]>([]);
            }),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((liste) => {
        this.ksour.set(liste);
        this.chargement.set(false);
      });

    // Saisie -> URL (avec une petite attente pour ne pas appeler l'API à chaque lettre).
    this.recherche.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.appliquerFiltres());
    this.periode.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.appliquerFiltres());
  }

  reinitialiser(): void {
    this.recherche.setValue('', { emitEvent: false });
    this.periode.setValue('', { emitEvent: false });
    this.appliquerFiltres();
  }

  ouvrirFiche(ksar: Ksar): void {
    this.router.navigate(['/ksour', ksar.id]);
  }

  private appliquerFiltres(): void {
    this.router.navigate([], {
      queryParams: { q: this.recherche.value.trim() || null, periode: this.periode.value || null },
    });
  }
}
