import { Component, inject, OnInit, signal } from '@angular/core';
import { IonContent, IonSearchbar, IonHeader, IonToolbar, IonTitle } from '@ionic/angular';
import { MovieService } from '../services/movie.service';
import { MovieCardComponent } from '../components/movie-card/movie-card.component';
import { Movie } from '../models';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [IonTitle, IonToolbar, IonHeader, IonContent, IonSearchbar, MovieCardComponent],
})
export class HomePage implements OnInit {
  private movies = inject(MovieService);
  list = signal<Movie[]>([]);
  loading = signal(true);
  query = signal('');
  skeletons = Array.from({ length: 12 }, (_, i) => i);
  private timer?: any;
  private req = 0;

  ngOnInit() { this.load(''); }

  onSearch(ev: any) {
    const q = (ev.detail.value ?? '').trim();
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.load(q), 400);
  }

  private async load(q: string) {
    const id = ++this.req;
    const query = q.length >= 2 ? q : '';
    this.loading.set(true);
    this.query.set(query);
    let res: Movie[] = [];
    try {
      res = query ? await this.movies.search(query) : await this.movies.popular();
    } catch { /* on affiche la liste vide */ }
    if (id !== this.req) return;   // une recherche plus récente a pris le relais
    this.list.set(res);
    this.loading.set(false);
  }
}