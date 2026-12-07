import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './guards';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'login', canActivate: [guestGuard], loadComponent: () => import('./pages/login/login.page').then(m => m.LoginPage) },
  { path: 'register', canActivate: [guestGuard], loadComponent: () => import('./pages/register/register.page').then(m => m.RegisterPage) },
  { path: 'home', canActivate: [authGuard], loadComponent: () => import('./home/home.page').then(m => m.HomePage) },
  { path: 'movie/:id', canActivate: [authGuard], loadComponent: () => import('./pages/movie-detail/movie-detail.page').then(m => m.MovieDetailPage) },
  { path: 'playlist', canActivate: [authGuard], loadComponent: () => import('./pages/playlist/playlist.page').then(m => m.PlaylistPage) },
  { path: 'matches', canActivate: [authGuard], loadComponent: () => import('./pages/matches/matches.page').then(m => m.MatchesPage) },
  // à venir : { path: 'admin', canActivate: [authGuard, adminGuard], ... }
  { path: '**', redirectTo: 'home' },
];