import { AppUser, Movie } from '../../models';
import { compareMovieLists, MIN_MATCH, UserMatch } from '../../services/matching';

const film = (id: number, title: string, year: number, genres: string[], actors: string[]): Movie =>
  ({ id, title, poster: '', year, genres, actors });

const darkKnight = film(155, 'The Dark Knight', 2008, ['Action', 'Crime', 'Drame'], ['Christian Bale', 'Heath Ledger', 'Michael Caine']);
const batmanBegins = film(272, 'Batman Begins', 2005, ['Action', 'Crime', 'Drame'], ['Christian Bale', 'Michael Caine', 'Liam Neeson']);
const inception = film(27205, 'Inception', 2010, ['Action', 'Science-Fiction', 'Aventure'], ['Leonardo DiCaprio', 'Joseph Gordon-Levitt', 'Michael Caine']);
const interstellar = film(157336, 'Interstellar', 2014, ['Aventure', 'Drame', 'Science-Fiction'], ['Matthew McConaughey', 'Anne Hathaway', 'Michael Caine']);
const toyStory = film(862, 'Toy Story', 1995, ['Animation', 'Familial', 'Comédie'], ['Tom Hanks', 'Tim Allen']);
const shrek = film(808, 'Shrek', 2001, ['Animation', 'Comédie', 'Familial'], ['Mike Myers', 'Eddie Murphy']);

const user = (uid: string, prenom: string, nom: string, age: number): AppUser =>
  ({ uid, prenom, nom, age, email: '', photo: '', role: 'user', active: true, createdAt: 0 });

const me = [darkKnight, batmanBegins, inception, interstellar];

const others: { user: AppUser; movies: Movie[] }[] = [
  { user: user('1', 'Yassine', 'Ben Ali', 22), movies: [darkKnight, inception, interstellar] },
  { user: user('2', 'Karim', 'Trabelsi', 24), movies: [batmanBegins, interstellar] },
  { user: user('3', 'Sarra', 'Mansour', 21), movies: [darkKnight, batmanBegins, inception, toyStory] },
  { user: user('4', 'Amel', 'Gharbi', 19), movies: [toyStory, shrek] },   // goûts opposés : ne doit pas apparaître
];

export function mockMatches(): UserMatch[] {
  return others
    .map(o => ({ user: o.user, ...compareMovieLists(me, o.movies) }))
    .filter(m => m.percent > MIN_MATCH)
    .sort((a, b) => b.percent - a.percent);
}