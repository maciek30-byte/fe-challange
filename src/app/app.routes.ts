import { Routes } from '@angular/router';
import { RegisterPageComponent } from '../pages/register/register.component.page';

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
    loadComponent: () => import('../pages/results/results.component.page').then(m => m.ResultsComponentPage)
  }
];
