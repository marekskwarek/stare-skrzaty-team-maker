# Stare skrzaty team maker

Nowoczesna aplikacja webowa do organizacji amatorskich meczów piłkarskich, zarządzania kadrą zawodników, sprawiedliwego losowania drużyn oraz prowadzenia szczegółowych statystyk i rankingów.

## Główne funkcje

- **Zarządzanie zawodnikami**: dodawanie, edycja, zmiana statusu (aktywny/nieaktywny), usuwanie (z ochroną spójności historii meczów), wyszukiwanie i filtrowanie.
- **Losowanie drużyn (2, 3 lub 4 drużyny)**:
  - **Całkowicie losowo** (z automatycznym rozdziałem bramkarzy).
  - **Wyrównane umiejętności** (minimalizacja różnicy sum/średnich ocen z lokalną optymalizacją par).
  - **Wyrównane + pozycje** (równomierny rozkład bramkarzy, obrońców, pomocników, napastników i graczy uniwersalnych).
  - Wyświetlanie sumy, średniej oceny drużyn, procentowego zbalansowania oraz różnicy siły w %.
- **Historia meczów i boiska**: zapisywanie daty, godziny, miejsca/boiska, składów, wyniku, strzelców bramek, asyst i MVP meczu.
- **Statystyki i rankingi**: mecze, wygrane, remisy, porażki, gole, asysty, skuteczność %, klasyfikacja kanadyjska (G+A), ranking MVP, skuteczności, rozegranych meczów i top strzelców.
- **Dashboard**: podsumowanie kadry, ostatni mecz, liderzy bramek/asyst/MVP oraz wykres aktywności z ostatnich 12 miesięcy (Chart.js).
- **Dodatkowe narzędzia**: tryb jasny i ciemny, eksport do Excel (`.xlsx`) i CSV, import zawodników z CSV/Excel, kopia zapasowa JSON, archiwum sezonów oraz reset statystyk przy zachowaniu listy zawodników.

## Uruchomienie lokalne

```bash
npm install
npm run dev
```

Aplikacja będzie dostępna pod adresem `http://localhost:5173`.

## Budowanie wersji produkcyjnej

```bash
npm run build
```

## Algorytm wyrównywania drużyn (`src/lib/teamBalancer.ts`)

1. **Bramkarze (`GK`)** są rozdzielani na samym początku w trybie *round-robin*, aby każda drużyna otrzymała maksymalnie jednego bramkarza przed przydzieleniem kolejnych.
2. Wyznaczany jest limit liczebności drużyny `ceil(N / liczbaDrużyn)`, dzięki czemu składy różnią się liczebnością maksymalnie o 1 osobę.
3. W trybie **wyrównanym** pozostali gracze sortowani są malejąco po ocenie (z losowym rozstrzyganiem remisów) i przypisywani zachłannie do drużyny o najmniejszej sumie ocen, a następnie wykonywana jest lokalna optymalizacja przez zamianę par zawodników między drużynami (do 200 iteracji).
4. W trybie **z pozycjami** zachłanny przydział i zamiany par odbywają się w ramach poszczególnych pozycji (`DEF`, `MID`, `FWD`, `UNI`).
5. Różnica siły drużyn w % liczona jest ze średnich ocen zespołów: `diffPct = ((maxAvg - minAvg) / maxAvg) * 100`, a zbalansowanie wynosi `100 - diffPct`.

## Baza danych: Cloud Firestore

Aplikacja korzysta ze współdzielonej bazy **Cloud Firestore** (projekt `stare-skrzaty-team-mp`, lokalizacja `nam5`) z lokalną pamięcią podręczną offline i synchronizacją w czasie rzeczywistym (`onSnapshot`).

### Model danych w Firestore
- Kolekcje: `players/{id}`, `venues/{id}`, `seasons/{id}`, `matches/{id}` — identyfikator dokumentu odpowiada polu `id` obiektu.
- Dokument konfiguracji: `meta/app` zawierający `{ currentSeasonId, version }`.
- Przy pierwszym uruchomieniu na pustej bazie aplikacja transakcyjnie tworzy jeden aktywny sezon startowy.

### Reguły dostępu (`firestore.rules`)
- Odczyt, zapis i usuwanie w kolekcjach `players`, `venues`, `seasons`, `matches` oraz odczyt/zapis `meta/app` są otwarte dla osób posiadających link do aplikacji (bez wymogu logowania).
- Reguły walidują strukturę, typy pól oraz dozwolone klucze dokumentów i blokują dostęp do wszelkich innych ścieżek.

### Wdrożenie na Firebase (Hosting + Firestore)

```bash
npm run build
npx firebase-tools deploy --only firestore,hosting
```
