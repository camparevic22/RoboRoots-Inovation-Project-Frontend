# RoboRoots frontend

Veb aplikacija tima RoboRoots za deljenje objava: nalozi, objave sa slikama, lajkovi, komentari i obaveštenja. Napisana je u čistom HTML-u, CSS-u i JavaScript-u, bez frameworka i build koraka.

Backend: [RoboRoots-Inovation-Project-Backend](https://github.com/camparevic22/RoboRoots-Inovation-Project-Backend)

## Funkcije

- Registracija, prijava i odjava
- Feed objava koji se učitava dok skroluješ (po 20)
- Nova objava: naslov, opis (do 500 znakova) i opciona slika (do 5 MB)
- Lajkovi i komentari
- Brisanje sopstvenih objava iz feeda
- Stranica "Moje objave"
- Obaveštenja o lajkovima i komentarima
- Podešavanja profila: podaci, lozinka i avatar

## Pokretanje

1. Pokreni [backend](https://github.com/camparevic22/RoboRoots-Inovation-Project-Backend) na `http://127.0.0.1:8000`.
2. Pokreni statički server iz korena ovog projekta:

```bash
git clone https://github.com/camparevic22/RoboRoots-Inovation-Project-Frontend.git
cd RoboRoots-Inovation-Project-Frontend
python3 -m http.server 5500
```

3. Otvori <http://localhost:5500>.

Koristi port 5500, jer ga backend podrazumevano dozvoljava (CORS). Stranice koriste apsolutne putanje (`/src/...`), pa otvaranje fajla duplim klikom neće raditi.

Adresa backenda upisana je na početku fajlova u `src/scripts/` (konstanta `API`).

## Struktura

```
.
├── index.html              # Početna (feed)
└── src/
    ├── pages/
    │   ├── login.html
    │   ├── register.html
    │   ├── post.html           # Nova objava
    │   ├── myposts.html
    │   ├── notification.html
    │   └── settings.html
    ├── scripts/                # feed, login, register, post, myposts,
    │                           # notification, settings, logout
    ├── styles/
    └── photos/
        └── logo.png
```

## Poznata ograničenja

- Prijava se pamti samo u `localStorage`, bez tokena, pa aplikacija još nije spremna za javnu upotrebu.
- Komentari drugih korisnika prikazuju se kao "Korisnik #ID", bez korisničkog imena.
