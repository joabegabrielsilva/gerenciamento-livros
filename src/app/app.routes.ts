import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'livros' },
  {
    path: 'livros',
    loadComponent: () => import('./livros/catalogo/catalogo').then((m) => m.Catalogo),
  },
];
