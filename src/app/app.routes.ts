import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', loadComponent: () => import('./pages/login/login.page').then(m => m.LoginPage) },
  { path: 'register', loadComponent: () => import('./pages/register/register.page').then(m => m.RegisterPage) },
  { path: 'home', loadComponent: () => import('./home/home.page').then(m => m.HomePage) },
  { path: 'movie/:id', loadComponent: () => import('./pages/movie-detail/movie-detail.page').then(m => m.MovieDetailPage) },
  { path: 'matches', loadComponent: () => import('./pages/matches/matches.page').then(m => m.MatchesPage) },
];