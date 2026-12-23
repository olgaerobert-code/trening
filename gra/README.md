# Kto zmywa?

Gra na telewizor i telefony w dwóch trybach: teleturniej oraz „Chryja w Garnkowie”,
czyli miasto z góry, w którym kradnie się auta. Telefony są pilotami, ostatni gracz staje
przy zlewie. Bez kont i instalowania, od 2 do 10 osób (sam też zagrasz, dla próby).

## Jak grać

1. Na telewizorze otwórz w przeglądarce stronę gry. Po wdrożeniu z `main` to
   `https://olgaerobert-code.github.io/trening/gra/`. Zamiast telewizora z przeglądarką
   może być laptop podłączony kablem HDMI.
2. Naciśnij OK na pilocie, żeby włączyć dźwięk (przeglądarki wymagają naciśnięcia).
3. Gracze skanują kod QR, wpisują imię i wybierają postać. Pierwszy ustawia grę
   (tryb, długość, minigry, kategorie, lektor) i naciska „Zaczynamy". Ma też menu: pauza,
   pominięcie zadania, koniec gry.

**Bez internetu, na domowym Wi-Fi:** `node gra/serwer.mjs` na dowolnym komputerze.
Program wypisze adres, który trzeba otworzyć na telewizorze.

## Chryja w Garnkowie

Każdy ma na telewizorze własny kadr, a na telefonie gałkę, trzy przyciski i mapę. Runda
trwa 5, 8 albo 12 minut, wygrywa największa kasa.

- **Zarabianie:** ukradzione auto do dziupli (zamawiany model płaci podwójnie), kursy
  taksówką, dostawczakiem i karetką, monety, wydarzenia: walizka, skok na bank, wyścig,
  list gończy, deszcz monet, demolka. W ostatniej minucie wypłaty liczą się podwójnie.
- **Straż:** za rozróbę rosną gwiazdki. Straż można zgubić albo przemalować auto
  w lakierni. Złapany płaci mandat, a ze strażą na karku dziupla nie kupuje.
- **Rzucanie:** kapeć zawsze pod ręką, pomidory i petardy ze skrzynek. Trafiony gubi kasę.
- „Fory" osłabiają straty młodszych. Można dojść w trakcie rundy.
- Na komputerze zamiast telefonu: strzałki, E (wsiądź), spacja (rzuć), H (klakson).

## Rundy teleturnieju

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
- Miasto: plan w `js/plan.js`, zasady w `js/swiat.js` (bez grafiki, działa też w Node),
  obraz w `js/kamera.js`, pętla i napisy w `js/miasto.js`. Gałka idzie bezpośrednio
  z telefonu do TV przez WebRTC (`js/lacze.js`), jeśli są w tej samej sieci. Gdy się nie
  uda, zostaje zwykły kanał, rzadziej odpytywany, żeby zmieścić się w limicie Supabase.
  Słabszy telewizor sam dostaje niższą rozdzielczość.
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
node gra/narzedzia/test-miasto.mjs   # zasady miasta i runda botów, bez przeglądarki
node gra/narzedzia/test-miasto-tv.mjs 3 60   # miasto: TV i telefony z padem (Playwright)
node gra/narzedzia/test-awarie.mjs   # odświeżenia, pauza, wyjście gospodarza (Playwright)
node gra/narzedzia/test-gra.mjs 4 4 sciema,tasma,final   # partia z botami (Playwright)
```
