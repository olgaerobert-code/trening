# Kto zmywa?

Domowy teleturniej: telewizor pokazuje grę, telefony są pilotami, ostatni gracz staje
przy zlewie. Bez kont i instalowania, od 2 do 10 osób (sam też zagrasz, dla próby).

## Jak grać

1. Na telewizorze otwórz w przeglądarce stronę gry. Po wdrożeniu z `main` to
   `https://olgaerobert-code.github.io/trening/gra/`. Zamiast telewizora z przeglądarką
   może być laptop podłączony kablem HDMI.
2. Naciśnij OK na pilocie, żeby włączyć dźwięk (przeglądarki wymagają naciśnięcia).
3. Gracze skanują kod QR, wpisują imię i wybierają postać. Pierwszy ustawia grę
   (długość, minigry, kategorie, lektor) i naciska „Zaczynamy". Ma też menu: pauza,
   pominięcie zadania, koniec gry.

**Bez internetu, na domowym Wi-Fi:** `node gra/serwer.mjs` na dowolnym komputerze.
Program wypisze adres, który trzeba otworzyć na telewizorze.

## Rundy

Pytania z psotami (zupa na telefon rywala, mróz, podwójna porcja), Pinezka (Polska, Europa,
świat), Na oko, Po kolei, Ściema, Kto z nas?, Trzepanie dywanu, Gwizdek, Kalambury,
Zanuć to, Taśma, Złap byka i finał „Ostatni talerz" ze stawianiem punktów. Od trzeciej rundy następną
minigrę wybiera ten, kto jest ostatni. Ściema, Kto z nas? i Kalambury potrzebują 3 osób,
Zanuć to wymaga włączonego dźwięku. „Fory" usuwają młodszym jedną złą odpowiedź.

## Jak to działa

- TV jest jedynym sędzią: trzyma stan, czas i punkty (`js/tv.js`, minigry w `js/gry.js`).
  Telefon (`js/pilot.js`) rysuje ekran, który dostał, i odsyła odpowiedź.
- Łączność: Supabase Realtime, wyłącznie `broadcast`. Nic nie trafia do bazy i nie trzeba
  żadnych tabel. W projekcie musi być włączone „Allow public access" w Realtime → Settings
  (domyślnie jest). Na adresie lokalnym gra sama używa `serwer.mjs`, który mówi tym samym
  protokołem. `?siec=supabase` wymusza Supabase.
- Odpowiedzi są ponawiane do potwierdzenia, a telefon mierzy chwilę dotknięcia w czasie TV,
  więc wolniejsze Wi-Fi nie zabiera punktów. Odświeżony telewizor wraca do tej samej rundy.
- Zużyte pytania pamięta telewizor (`localStorage`), więc kolejny wieczór ma nowe.
- Kod strony TV trzyma się składni i CSS-a z Chromium 68, bo takie są starsze telewizory.
- Po zmianie plików podbij `?v=` w `index.html`.

## Pliki i testy

Pytania i zadania: `dane/quiz.js`, `dane/zadania.js` (format w komentarzach).
Mapy: Natural Earth, domena publiczna (`narzedzia/mapy.mjs`). Kroje: Paytone One i Figtree,
OFL. Kod QR: qrcode-generator, MIT. Postacie, dźwięki i pytania są własne.

```bash
node gra/narzedzia/test-dane.mjs     # bank pytań
node gra/narzedzia/test-rdzen.mjs    # punkty, odległości, literówki
node gra/narzedzia/test-awarie.mjs   # odświeżenia, pauza, wyjście gospodarza (Playwright)
node gra/narzedzia/test-gra.mjs 4 4 sciema,tasma,final   # partia z botami (Playwright)
```
