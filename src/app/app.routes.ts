import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/register',
    pathMatch: 'full'
  },
  {
    path: 'register',
    loadComponent: () => import('./components/register-form/register-form.component').then(m => m.RegisterFormComponent)
  },
  {
    path: 'summary',
    loadComponent: () => import('./pages/summary/summary.component').then(m => m.SummaryComponent)
  },
  {
    path: 'results',
    loadComponent: () => import('./pages/results/results.component').then(m => m.ResultsComponent)
  }
];
