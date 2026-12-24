# Krzywogród

Gra na telewizor i telefony w stylu gier o wielkim mieście: kradzione auta, zlecenia,
policja z gwiazdkami. Obraz 3D zza pleców jest na telewizorze, telefony są padami.
Od 1 do 10 osób, bez kont i instalowania. Miasto, postacie, muzyka i nazwy są własne.

## Jak grać

1. Na telewizorze otwórz w przeglądarce stronę gry. Po wdrożeniu z `main` to
   `https://olgaerobert-code.github.io/trening/gra/`. Zamiast telewizora może być laptop
   podłączony kablem HDMI.
2. Naciśnij OK na pilocie, żeby włączyć dźwięk (przeglądarki wymagają naciśnięcia).
3. Gracze skanują kod QR, wpisują imię i wybierają postać. Pierwszy wybiera tryb i naciska
   „Zaczynamy". Dołączyć można też w trakcie.

**Bez internetu, na domowym Wi-Fi:** `node gra/serwer.mjs` na dowolnym komputerze.
Program wypisze adres, który trzeba otworzyć na telewizorze.

## Tryby

- **Fabuła:** 15 misji dla babci Haliny i spółki, wszyscy grają razem. Gra zapisuje się na
  telewizorze, w poczekalni jest „Gram dalej".
- **Rywalizacja:** 5, 8 albo 12 minut, każdy na siebie, wygrywa największa kasa. Dochodzą
  wydarzenia, a w ostatniej minucie wypłaty liczą się podwójnie. Kto gra sam, dostaje trzech
  rywali z komputera; gospodarz może ustawić na telefonie od 0 do 3, także przy większej ekipie.

W obu: auta, motory, autobus, łódź i śmigłowiec, broń, sklepy, biznesy do kupienia, kursy
taksówką, dostawczakiem, karetką i skuterem, cztery stacje radiowe, dzień i noc, deszcz,
30 ukrytych krasnali. Policja ma pięć poziomów. Zgubisz ją, uciekając, przemalowując auto
w lakierni albo zmieniając ciuchy.

## Pad

- Lewy kciuk: chodzenie i skręcanie. Prawy kciuk: kamera (przesuwanie po pustym polu).
- Pieszo: atak, zmiana broni, skok, wsiadanie. W aucie: gaz, hamulec, ręczny, klakson, radio.
- Mapa w rogu się powiększa. Dotknięcie stawia znacznik, telewizor prowadzi do niego trasą.
- „Fory" przy wyborze postaci ułatwiają grę młodszym. Menu: pauza, łatwe sterowanie, koniec.
- Broń: krótkie dotknięcie przycisku broni bierze następną, przytrzymanie otwiera koło broni.
  Jest ich dziesięć (m.in. Korkowiec, Sikawka, Wiatrówka z lunetą, Młynek, Gorąca zupa, Fajerwerk),
  z magazynkami i przeładowaniem. Kółko wokół celu na telewizorze pokazuje, ile zostało mu życia.
- Klawiatura zamiast telefonu: strzałki albo WASD, E wsiądź, F atak, Q broń (cyfry 1–9 wybierają), spacja skok
  lub ręczny, H klakson, R radio, V kamera.

## Jak to działa

- TV jest jedynym sędzią: trzyma cały świat. Telefon wysyła gałkę i przyciski.
- `plan.js` układ miasta, `swiat.js` zasady (bez grafiki, działa w Node), `misje.js` fabuła,
  `rywale.js` rywale z komputera,
  `miasto3d.js`, `modele.js`, `scena3d.js` obraz (three.js w `vendor/`), `gra.js` pętla,
  podział ekranu i napisy, `dzwiek.js` radio i efekty liczone na żywo, `tv.js` poczekalnia,
  `pilot.js` telefon.
- Łączność: Supabase Realtime, wyłącznie `broadcast`. Nic nie trafia do bazy i nie trzeba
  żadnych tabel. W projekcie musi być włączone „Allow public access" w Realtime → Settings
  (domyślnie jest). Na adresie lokalnym gra sama używa `serwer.mjs`, `?siec=supabase`
  wymusza Supabase. W tej samej sieci pad łączy się z TV bezpośrednio (WebRTC, `lacze.js`).
- Odświeżony telewizor wraca do trwającej gry. Słabszy sam dostaje niższą jakość obrazu.
- Kod strony TV trzyma się składni i CSS-a z Chromium 68, bo takie są starsze telewizory.
- Po zmianie plików podbij `?v=` w `index.html`.

## Testy

- `node narzedzia/test-swiat.mjs`: boty grają rywalizację i przechodzą wszystkie misje;
  z dopiskiem `rywale` człowiek-bot gra z rywalami z komputera.
- `node narzedzia/test-tv.mjs <scenariusz>`: przeglądarka z telewizorem i telefonami.
  Scenariusze: `gra`, `sklep`, `powrot`, `ekipa`, `telefon`, `zla-siec`, `bron`, `misje`, `rywale`.
  Wymaga Playwright.
