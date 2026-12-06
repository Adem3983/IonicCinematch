export interface Movie {
  id: number;
  title: string;
  poster: string;
  year: number;
  genres: string[];
  actors: string[];
  overview?: string;
  rating?: number;    // note sur 10
  runtime?: number;   // durée en minutes
}

export interface AppUser {
  uid: string;
  nom: string;
  prenom: string;
  age: number;
  email: string;
  photo: string;
  role: 'user' | 'admin';
  active: boolean;
  createdAt: number;
  favorites?: number[];
}