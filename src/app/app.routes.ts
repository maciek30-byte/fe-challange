import { Routes } from '@angular/router';
import { RegisterPageComponent } from '../pages/register/register.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/register',
    pathMatch: 'full'
  },
  {
    path: 'register',
    component: RegisterPageComponent
  },
  {
    path: 'results',
    loadComponent: () => import('../pages/results/results.component').then(m => m.ResultsComponent)
  }
];
