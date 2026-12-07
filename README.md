# CinéMatch

Application mobile de gestion de films, réalisée avec **Ionic + Angular** dans le cadre du mini-projet Ionic.

Chaque utilisateur s'inscrit (avec une photo prise à la caméra), construit sa playlist de films favoris et découvre les autres utilisateurs qui ont les mêmes goûts. Un administrateur enrichit la base de films et peut désactiver des comptes.

> **Équipe :** Adem Fathalli et Ayhem Missaoui
> **Dépôt :** https://github.com/ayham-M1/cinematchhttps://github.com/ayham-M1/cinematch
<!-- Ajouter ici 3 ou 4 captures d'écran : accueil, détail d'un film, correspondances, administration -->

## Fonctionnalités

### Utilisateur

- **Inscription** avec nom, prénom, âge, email, mot de passe et **photo prise avec la caméra** (Capacitor Camera).
- **Connexion / déconnexion.** Un compte désactivé par l'administrateur ne peut plus se connecter.
- **Catalogue de films** : films populaires de TMDB, « Sélection de l'équipe » (films ajoutés par l'administrateur) et **recherche** par titre.
- **Page détail** d'un film : affiche, durée, note, genres, synopsis, distribution et **films similaires** (avec la raison de la recommandation).
- **Playlist** de films favoris : ajout et retrait depuis la page détail, sauvegardés dans Firestore.
- **Correspondances** : liste des utilisateurs dont les goûts correspondent aux vôtres à **plus de 75 %**, avec le détail des points communs.

### Administrateur

- **Désactiver / réactiver un utilisateur** (le compte n'est jamais supprimé).
- **Ajouter un film à la base de départ** de deux façons :
  - depuis TMDB, par recherche ;
  - **hors TMDB**, avec un formulaire (titre, année, durée, genres, acteurs, synopsis, affiche).
- Retirer un film de la base de départ.

## Technologies

| Rôle | Outil |
|---|---|
| Interface | Ionic, Angular (composants autonomes, signaux) |
| Authentification | Firebase Authentication (email et mot de passe) |
| Base de données | Cloud Firestore |
| Données de films | API [TMDB](https://www.themoviedb.org/) |
| Caméra | Capacitor Camera + `@ionic/pwa-elements` (navigateur) |
| Tests | Vitest (unitaires), Playwright (e2e) |

## Installation

### Prérequis

- [Node.js](https://nodejs.org) (version LTS récente) et npm
- Un projet Firebase et une clé API TMDB (voir ci-dessous)

### Lancer le projet

```bash
git clone <url-du-depot>
cd cinematch
npm install
npm start
```

L'application est disponible sur http://localhost:4200.

### Configuration

Renseigner vos clés dans `src/environments/environment.ts` (et `environment.prod.ts` pour la production) :

```ts
export const environment = {
  production: false,
  tmdbKey: 'VOTRE_CLE_TMDB',
  firebase: {
    apiKey: '...',
    authDomain: '...firebaseapp.com',
    projectId: '...',
    storageBucket: '...',
    messagingSenderId: '...',
    appId: '...',
  },
};
```

- **Clé TMDB** : créer un compte sur themoviedb.org, puis *Paramètres → API* et copier la clé API (v3).
- **Configuration Firebase** : console Firebase → *Paramètres du projet → Vos applications → Application web*.

### Configuration de Firebase

1. **Authentication** : activer le fournisseur *Adresse e-mail / Mot de passe*.
2. **Firestore Database** : créer la base de données.
3. **Règles de sécurité** : copier le contenu de [`firestore.rules`](firestore.rules) dans *Firestore → Règles*, puis publier. Elles garantissent que :
   - un utilisateur ne peut pas modifier son propre rôle ni son statut ;
   - seul un administrateur peut désactiver un compte et écrire dans la collection `movies` ;
   - aucun compte ne peut être supprimé.
4. **Créer un administrateur** : s'inscrire normalement dans l'application, puis dans la console Firestore ouvrir `users → <votre compte>` et passer le champ `role` de `user` à `admin`.

## Données dans Firestore

```
users/{uid}
  nom, prenom, age, photo      informations du profil (photo en base64)
  role                         "user" ou "admin"
  active                       false si le compte est désactivé
  favorites                    liste d'identifiants de films (la playlist)

movies/{id}
  title, year, poster, genres, actors, overview, runtime
```

Les films de TMDB ont des identifiants inférieurs à 2 millions. Les films créés à la main par l'administrateur reçoivent `Date.now()` comme identifiant (environ 1,7 × 10¹²), donc ils ne peuvent jamais entrer en collision avec TMDB. `MovieService.details()` est l'unique point d'entrée qui sait où lire chaque film (TMDB ou Firestore), ce qui permet au reste de l'application de les traiter de la même façon.

## Le matching

Pour deux utilisateurs, l'application compare leurs listes de favoris sur **quatre critères**. Les films en commun ne comptent que pour 30 % : les goûts (genres, acteurs, époque) pèsent pour 70 %.

| Critère | Poids | Méthode |
|---|---|---|
| Genres des films | 30 % | similarité cosinus sur le décompte des genres |
| Acteurs | 25 % | similarité cosinus sur le décompte des acteurs |
| Année de sortie | 15 % | similarité cosinus sur les décennies (1990s, 2000s…) |
| Films en commun | 30 % | indice de Jaccard (films communs / films au total) |

`pourcentage = 100 × (0,30 × genres + 0,25 × acteurs + 0,15 × années + 0,30 × films)`

Seuls les utilisateurs **au-dessus de 75 %** sont affichés, avec le détail : films en commun, genres, acteurs et époque partagés.

Exemples (voir `matching.spec.ts`) :

| Cas | Résultat |
|---|---|
| Listes identiques | 100 % |
| Goûts très proches, plusieurs films en commun | plus de 75 % |
| Mêmes genres et acteurs mais aucun film en commun | moins de 75 % (non affiché) |
| Goûts opposés (action contre animation) | moins de 20 % |

Le calcul est une fonction pure (`src/app/services/matching.ts`), indépendante d'Angular et de Firebase, ce qui la rend facile à tester. `matching.service.ts` charge les utilisateurs actifs depuis Firestore et lui applique cette fonction.

Les films similaires affichés sur la page détail utilisent le même principe : 2 points par genre en commun et 3 points par acteur en commun.

## Structure du projet

```
src/app/
├── components/movie-card/     carte de film réutilisable
├── home/                      accueil : catalogue, recherche, navigation
├── pages/
│   ├── login/  register/      authentification
│   ├── movie-detail/          détail et films similaires
│   ├── playlist/              playlist de favoris
│   ├── matches/               correspondances entre utilisateurs
│   └── admin/                 utilisateurs, films, formulaire de film
├── services/
│   ├── auth.service.ts        inscription, connexion, profil
│   ├── favorites.service.ts   playlist (temps réel)
│   ├── movie.service.ts       TMDB + films personnalisés
│   ├── catalog.service.ts     base de départ (collection movies)
│   ├── admin.service.ts       liste et désactivation des utilisateurs
│   ├── recommendation.service.ts   films similaires
│   ├── matching.ts            calcul du pourcentage (fonction pure)
│   └── matching.service.ts    matching sur les utilisateurs Firestore
├── guards.ts                  authGuard, adminGuard, guestGuard
├── models.ts                  Movie, AppUser
└── app.routes.ts
```

## Sécurité

- **`authGuard`** : réserve les pages aux utilisateurs connectés dont le compte est actif. Si un compte est désactivé pendant une session, l'utilisateur est déconnecté à la navigation suivante.
- **`adminGuard`** : réserve les pages d'administration au rôle `admin`.
- **`guestGuard`** : renvoie vers l'accueil un utilisateur déjà connecté qui ouvre `/login` ou `/register`.
- **Règles Firestore** (`firestore.rules`) : protègent les mêmes droits côté serveur, car un contrôle uniquement dans l'interface peut être contourné.

## Tests

```bash
npm run test:unit
```

Les tests unitaires du matching vérifient notamment que le seuil de 75 % est respecté, que des goûts opposés donnent un score bas et qu'une liste vide donne 0 %.

## Tester sur un téléphone

Le navigateur d'un téléphone n'autorise la caméra qu'en **HTTPS**. Deux solutions :

**Firebase Hosting :**

```bash
npm install -g firebase-tools
firebase login
firebase init hosting     # dossier public : www ; application monopage : oui
npm run build
firebase deploy
```

**Application Android avec Capacitor** (Android Studio requis) :

```bash
npm run build
npx cap add android
npx cap sync
npx cap open android
```

## Répartition du travail


| Partie | Responsable |
|---|---|
| Authentification, inscription avec caméra | Ayhem |
| Playlist de favoris | Ayhem |
| Pages d'administration (utilisateurs, ajout TMDB), guards | Ayhem |
| Intégration TMDB, catalogue, recherche, page détail | Adem |
| Films similaires et algorithme de matching | Adem |
| Formulaire de film hors TMDB, règles Firestore, style de l'interface | Adem |

## Données de démonstration

Pour voir le matching fonctionner, créer plusieurs comptes avec des favoris proches :

| Compte | Favoris |
|---|---|
| A | The Dark Knight, Batman Begins, Inception, Interstellar |
| B | The Dark Knight, Inception, Interstellar |
| C | Batman Begins, Interstellar |
| D | Toy Story, Shrek |

Connecté en A, on doit voir B et C dans « Correspondances », et pas D.