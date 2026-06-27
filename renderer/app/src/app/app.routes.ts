import { Routes } from '@angular/router';

// Lazy loading : chaque composant est chargé uniquement quand on visite sa route.
export const routes: Routes = [
    { path: '', redirectTo: 'membres', pathMatch: 'full' },
    {
        path: 'membres',
        loadComponent: () => import('./component/membres/membres').then((m) => m.Membres),
    },
    {
        path: 'membres/nouveau',
        loadComponent: () => import('./component/membre-form/membre-form').then((m) => m.MembreForm),
    },
    {
        path: 'membres/:id/modifier',
        loadComponent: () => import('./component/membre-form/membre-form').then((m) => m.MembreForm),
    },
    {
        path: 'coachs',
        loadComponent: () => import('./component/coachs/coachs').then((m) => m.Coachs),
    },
    {
        path: 'cours',
        loadComponent: () => import('./component/cours/cours').then((m) => m.Cours),
    },
    {
        path: 'salles',
        loadComponent: () => import('./component/salles/salles').then((m) => m.Salles),
    },
    {
        path: 'seances',
        loadComponent: () => import('./component/seances/seances').then((m) => m.Seances),
    },
    {
        path: 'abonnements',
        loadComponent: () => import('./component/abonnements/abonnements').then((m) => m.Abonnements),
    },
    {
        path: 'statistiques',
        loadComponent: () => import('./component/statistiques/statistiques').then((m) => m.Statistiques),
    },
    { path: '**', redirectTo: 'membres' },
];
