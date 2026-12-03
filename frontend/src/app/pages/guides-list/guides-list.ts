import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Guide } from '../../guides/guide.model';
import { GuideService } from '../../guides/guide.service';

// Page publique : guides actifs (GET /guides). Trois états : chargement, erreur, liste vide.
import { PageEntete } from '../../shared/page-entete/page-entete';

@Component({
  selector: 'app-guides-list',
  imports: [PageEntete],
  templateUrl: './guides-list.html',
  styleUrl: './guides-list.scss',
})
export class GuidesList implements OnInit {
  private readonly service = inject(GuideService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly guides = signal<Guide[]>([]);
  protected readonly chargement = signal(true);
  protected readonly erreur = signal(false);

  ngOnInit(): void {
    this.charger();
  }

  protected charger(): void {
    this.chargement.set(true);
    this.erreur.set(false);
    this.service
      .lister()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (guides) => {
          this.guides.set(guides);
          this.chargement.set(false);
        },
        error: () => {
          this.erreur.set(true);
          this.chargement.set(false);
        },
      });
  }
}
