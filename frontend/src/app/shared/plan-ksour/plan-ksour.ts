import { Component, computed, input } from '@angular/core';
import { Ksar } from '../../ksour/ksar.model';

interface Repere {
  id: number;
  nom: string;
  x: number;
  y: number;
  numero: number;
  aDroite: boolean; // le nom s'écrit à droite du point, sinon à gauche (pour ne pas sortir du cadre)
}

const MARGE = 60;

// Plan schématique des ksour : points reliés par une ligne pointillée, hors échelle.
// Les positions viennent des coordonnées du ksar quand elles existent ; sinon les points
// sont répartis régulièrement (le plan reste un schéma, pas une vraie carte).
@Component({
  selector: 'app-plan-ksour',
  templateUrl: './plan-ksour.html',
  styles: `
    :host {
      position: relative;
      display: block;
      min-height: 16rem;
      overflow: hidden;
      border: 1px solid var(--bordure);
      border-radius: 20px;
      background: var(--sable-moyen);
    }
    svg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }
    text {
      font: 600 15px var(--police-texte);
      fill: var(--encre);
    }
    .numero {
      fill: var(--blanc);
      font-size: 13px;
    }
    .note {
      position: absolute;
      left: 1rem;
      bottom: 0.6rem;
      margin: 0;
      color: var(--texte-secondaire);
      font-size: 0.8rem;
    }
  `,
})
export class PlanKsour {
  readonly ksour = input.required<Ksar[]>();
  // Description lue par les lecteurs d'écran (le dessin lui-même est décoratif).
  readonly description = input('Plan schématique des ksour reliés par un circuit');

  // 'large' pour les pages, 'haut' pour la colonne étroite de la liste des circuits.
  readonly format = input<'large' | 'haut'>('large');
  protected readonly largeur = computed(() => (this.format() === 'haut' ? 340 : 640));
  protected readonly hauteur = computed(() => (this.format() === 'haut' ? 520 : 360));

  // Bande de sol claire en bas du plan.
  protected readonly sol = computed(() => {
    const l = this.largeur();
    const h = this.hauteur();
    return `M0 ${h - 70}C${l * 0.2} ${h - 110} ${l * 0.5} ${h - 50} ${l} ${h - 80}V${h}H0z`;
  });

  // computed : le plan se redessine tout seul quand la liste change (constructeur de circuit).
  protected readonly reperes = computed<Repere[]>(() => {
    const liste = this.ksour();
    const LARGEUR = this.largeur();
    const HAUTEUR = this.hauteur();
    const avecCoordonnees = liste.length > 0 && liste.every((k) => k.latitude !== null && k.longitude !== null);
    const lats = liste.map((k) => k.latitude ?? 0);
    const lons = liste.map((k) => k.longitude ?? 0);
    const plage = (valeurs: number[]) => Math.max(Math.max(...valeurs) - Math.min(...valeurs), 1e-6);

    return liste.map((k, i) => {
      let x: number;
      let y: number;
      if (avecCoordonnees && liste.length > 1 && (plage(lats) > 1e-5 || plage(lons) > 1e-5)) {
        x = MARGE + ((lons[i] - Math.min(...lons)) / plage(lons)) * (LARGEUR - 2 * MARGE - 40);
        y = MARGE + ((Math.max(...lats) - lats[i]) / plage(lats)) * (HAUTEUR - 2 * MARGE - 20);
      } else {
        // Répartition en diagonale, régulière.
        const pas = liste.length > 1 ? i / (liste.length - 1) : 0.5;
        x = MARGE + pas * (LARGEUR - 2 * MARGE - 40);
        y = MARGE + (i % 2 === 0 ? 0.15 : 0.7) * (HAUTEUR - 2 * MARGE - 20);
      }
      return { id: k.id, nom: k.nom, x, y, numero: i + 1, aDroite: x < LARGEUR * 0.5 };
    });
  });

  protected readonly trace = computed(() =>
    this.reperes()
      .map((r, i) => `${i === 0 ? 'M' : 'L'}${r.x.toFixed(0)} ${r.y.toFixed(0)}`)
      .join(' '),
  );
}
