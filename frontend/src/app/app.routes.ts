import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './auth/guards';

// Routes du cahier des charges. loadComponent charge chaque page à la demande (lazy loading).
// Guards : /mes-reservations et /departs/:id/reserver demandent une connexion, /guide/departs un guide ou un admin, /admin un admin.
// Ils servent le confort ; l'API refuse de toute façon les appels sans le bon rôle.
export const routes: Routes = [
  { path: '', title: 'Accueil - Ksour Trails', loadComponent: () => import('./pages/accueil/accueil').then((m) => m.Accueil) },
  { path: 'ksour', title: 'Ksour - Ksour Trails', loadComponent: () => import('./pages/ksour-list/ksour-list').then((m) => m.KsourList) },
  { path: 'ksour/:id', title: 'Fiche ksar - Ksour Trails', loadComponent: () => import('./pages/ksar-detail/ksar-detail').then((m) => m.KsarDetail) },
  { path: 'circuits', title: 'Circuits - Ksour Trails', loadComponent: () => import('./pages/circuits-list/circuits-list').then((m) => m.CircuitsList) },
  { path: 'circuits/:id', title: 'Fiche circuit - Ksour Trails', loadComponent: () => import('./pages/circuit-detail/circuit-detail').then((m) => m.CircuitDetail) },
  { path: 'constructeur', title: 'Constructeur - Ksour Trails', loadComponent: () => import('./pages/circuit-builder/circuit-builder').then((m) => m.CircuitBuilder) },
  { path: 'guides', title: 'Guides - Ksour Trails', loadComponent: () => import('./pages/guides-list/guides-list').then((m) => m.GuidesList) },
  { path: 'connexion', title: 'Connexion - Ksour Trails', loadComponent: () => import('./pages/connexion/connexion').then((m) => m.Connexion) },
  { path: 'inscription', title: 'Inscription - Ksour Trails', loadComponent: () => import('./pages/inscription/inscription').then((m) => m.Inscription) },
  { path: 'departs/:id/reserver', title: 'Réserver - Ksour Trails', canActivate: [authGuard, roleGuard('voyageur', 'guide', 'admin')], loadComponent: () => import('./pages/reservation-form/reservation-form').then((m) => m.ReservationForm) },
  { path: 'mes-reservations', title: 'Mes réservations - Ksour Trails', canActivate: [authGuard, roleGuard('voyageur', 'guide', 'admin')], loadComponent: () => import('./pages/mes-reservations/mes-reservations').then((m) => m.MesReservations) },
  { path: 'guide', pathMatch: 'full', redirectTo: 'guide/departs' },
  { path: 'guide/departs', title: 'Espace guide - Ksour Trails', canActivate: [authGuard, roleGuard('guide', 'admin')], loadComponent: () => import('./pages/guide-espace/guide-espace').then((m) => m.GuideEspace) },
  {
    path: 'admin',
    title: 'Administration - Ksour Trails',
    canActivate: [authGuard, roleGuard('admin')],
    loadComponent: () => import('./pages/admin-espace/admin-espace').then((m) => m.AdminEspace),
    // Routes enfants : les guards du parent s'appliquent aussi à elles.
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'ksour' },
      { path: 'ksour', title: 'Admin ksour - Ksour Trails', loadComponent: () => import('./pages/admin-ksour/admin-ksour').then((m) => m.AdminKsour) },
      { path: 'circuits', title: 'Admin circuits - Ksour Trails', loadComponent: () => import('./pages/admin-circuits/admin-circuits').then((m) => m.AdminCircuits) },
      { path: 'guides', title: 'Admin guides - Ksour Trails', loadComponent: () => import('./pages/admin-guides/admin-guides').then((m) => m.AdminGuides) },
    ],
  },
  { path: '**', title: 'Page introuvable - Ksour Trails', loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound) },
];
