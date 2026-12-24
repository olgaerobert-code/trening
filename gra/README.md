# Krzywogród

Gra na telewizor i telefony w stylu gier o wielkim mieście: kradzione auta, zlecenia,
policja z gwiazdkami. Obraz 3D zza pleców jest na telewizorze, telefony są padami.
Od 1 do 6 osób (technicznie do 10), bez kont i instalowania. Miasto, postacie, muzyka i nazwy są
własne, a w skałach za ulicą Skarpową jest tunel, o którym nikt w mieście nie mówi głośno.

## Jak grać

1. Na telewizorze otwórz w przeglądarce stronę gry. Po wdrożeniu z `main` to
   `https://olgaerobert-code.github.io/trening/gra/`. Zamiast telewizora może być laptop
   podłączony kablem HDMI.
2. Naciśnij OK na pilocie (na laptopie Enter): włączy się dźwięk i pełny ekran, przeglądarki
   wymagają naciśnięcia. Gdy telewizor ucina brzegi obrazu, pierwsza osoba zmniejszy go na telefonie.
3. Gracze skanują kod QR, wpisują imię i wybierają postać. Pierwszy wybiera tryb i naciska
   „Zaczynamy". Dołączyć można też w trakcie: kod jest w rogu ekranu, a w pauzie wraca cały kod QR.

**Bez internetu, na domowym Wi-Fi:** `node gra/serwer.mjs` na dowolnym komputerze.
Program wypisze adres, który trzeba otworzyć na telewizorze.

## Tryby

- **Fabuła:** 16 misji dla babci Haliny i spółki, wszyscy grają razem. Pierwsza to „Wielkie pranie"
  dla Kasi, która co chwilę dzwoni i krzyczy; jej telefony odbierają się same, a kto rozłączy ją trzy
  razy z rzędu, ma chwilę spokoju. Gra zapisuje się na telewizorze, w poczekalni jest „Gram dalej". Postacie same dzwonią na telefony graczy: zapraszają
  po zlecenie (GPS prowadzi na miejsce), proponują zakłady, a babcia pyta o szalik w środku pościgu.
  Nieodebrane czekają w menu telefonu i można oddzwonić. Nieudaną misję można powtórzyć od ostatniego
  etapu, a między misjami trafiają się wydarzenia: konwój, wyścig, deszcz monet, demolka.
- **Rywalizacja:** 5, 8 albo 12 minut, każdy na siebie, wygrywa największa kasa. Dochodzą
  wydarzenia, a w ostatniej minucie wypłaty liczą się podwójnie. Kto gra sam, dostaje trzech
  rywali z komputera; gospodarz może ustawić na telefonie od 0 do 3, także przy większej ekipie.

W obu: auta, motory, autobus, łódź i śmigłowiec, broń, sklepy, biznesy do kupienia, kursy
taksówką, dostawczakiem, karetką i skuterem, napady na sklepy, cztery stacje radiowe, dzień i noc,
deszcz, 30 ukrytych krasnali. Policja ma pięć poziomów. Zgubisz ją, wyjeżdżając z okręgu
poszukiwań na mapce, przemalowując auto w lakierni albo zmieniając ciuchy.
Od 6 grudnia do 6 stycznia w mieście leży śnieg, a na Rynku Krzywym stoi choinka; gospodarz włącza
i wyłącza zimę na telefonie w poczekalni, o każdej porze roku.

## Pad

- Lewy kciuk: chodzenie i skręcanie. Prawy kciuk: kamera (przesuwanie po pustym polu).
- Pieszo: atak, zmiana broni, skok, wsiadanie. W aucie: gaz, hamulec, ręczny, klakson, radio.
  Kciuk można przesuwać między gazem, hamulcem i ręcznym bez odrywania. Powyżej 60 km/h
  „Wysiądź" trzeba chwilę przytrzymać.
- Pasażer: do auta, które prowadzi inny człowiek, wsiada się jako pasażer (auto do 3, autobus do 5,
  motor i traktor 1). Rozgląda się i strzela z okna, a gdy kierowca zniknie, przejmuje kierownicę.
- Mapa w rogu się powiększa. Dotknięcie stawia znacznik, telewizor prowadzi do niego trasą, także
  w misji. Znacznik znika na miejscu albo po drugim dotknięciu.
- Gdy gra jedna osoba, otwarta mapa, menu albo sklep na telefonie zatrzymuje świat. Przy kilku
  osobach gra toczy się dalej. Gdy zamilkną wszystkie telefony, telewizor czeka na nie w pauzie.
- Pierwsza osoba (gospodarz) ma w menu pauzę, listę graczy z „Wyproś" i koniec gry. Kto wychodzi,
  oddaje tę rolę następnej osobie.
- „Łatwe sterowanie" przy wyborze postaci i w menu ułatwia grę młodszym.
- Radio: krótkie dotknięcie zmienia stację, przytrzymanie otwiera wybór stacji. Gdy gra jedna osoba,
  otwarte koło stacji albo broni zwalnia świat do ćwierci tempa.
- Telefon dzwoni i cicho stuka z własnego głośnika. Na iPhonie wycisza go przełącznik ciszy, a wibracji
  Safari nie obsługuje.
- Broń: krótkie dotknięcie przycisku broni bierze następną, przytrzymanie otwiera koło broni,
  z którego wybiera się przesunięciem palca albo dotknięciem.
  Jest ich dziesięć (m.in. Korkowiec, Sikawka, Wiatrówka z lunetą, Młynek, Gorąca zupa, Fajerwerk),
  z magazynkami i przeładowaniem. Kółko wokół celu na telewizorze pokazuje, ile zostało mu życia.
- Klawiatura zamiast telefonu: strzałki albo WASD, E wsiądź, F atak, Q broń (cyfry 1–9 wybierają), spacja skok
  lub ręczny, H klakson, R radio, V kamera.

## Jak to działa

- TV jest jedynym sędzią: trzyma cały świat. Telefon wysyła gałkę i przyciski.
- `plan.js` układ miasta, `swiat.js` zasady (bez grafiki, działa w Node), `misje.js` fabuła,
  `rywale.js` rywale z komputera, `rozmowy.js` telefony od postaci (też bez grafiki),
  `miasto3d.js`, `modele.js`, `scena3d.js` obraz (three.js w `vendor/`), `gra.js` pętla,
  podział ekranu i napisy, `dzwiek.js` radio i efekty liczone na żywo, `tv.js` poczekalnia,
  `pilot.js` telefon, `dzwonek.js` jego dzwonek, karta połączenia, koło stacji i dźwięki.
- Łączność: Supabase Realtime, wyłącznie `broadcast`. Nic nie trafia do bazy i nie trzeba
  żadnych tabel. W projekcie musi być włączone „Allow public access" w Realtime → Settings
  (domyślnie jest). Na adresie lokalnym gra sama używa `serwer.mjs`, `?siec=supabase`
  wymusza Supabase. W tej samej sieci pad łączy się z TV bezpośrednio (WebRTC, `lacze.js`).
- Odświeżony telewizor wraca do trwającej gry. Słabszy sam dostaje niższą jakość obrazu.
  Druga karta z grą na tym samym telewizorze przejmuje ją, a pierwsza czeka na OK.
- Przeglądarka bez `navigator.wakeLock` (albo zwykłe http) dostaje w tle mały niemy film, żeby
  telewizor nie włączył wygaszacza.
- Ukryta dolina za tunelem: `czestochowa.js` (teren, ulice, pielgrzymi, pocztówki) i po jednym pliku
  na budowlę w `cz/`. Wjazd do doliny odkrywa ją na mapie.
- `?obraz=1` do `?obraz=6` w adresie ustawia na stałe jakość obrazu (1 najlepsza). Bez tego gra
  dobiera ją sama po czasie rysowania klatki.
- Pasażer ma w świecie `g.auto` tak jak kierowca, tylko `g.auto.kto` to ktoś inny (`W.pasazer(g)`),
  a siedzi w `auto.pas`.
- Kod strony TV trzyma się składni i CSS-a z Chromium 68, bo takie są starsze telewizory.
- Po zmianie plików podbij `?v=` w `index.html`.

## Testy

- `node narzedzia/test-swiat.mjs`: boty grają rywalizację, jeżdżą razem (`pasazer`) i przechodzą wszystkie misje (`misja vany razem`: we dwoje w jednym aucie);
  z dopiskiem `rywale` człowiek-bot gra z rywalami z komputera. `PONOW=1` przed `misja <id>`: bot na
  każdym etapie raz przegrywa i wraca do ostatniego punktu.
- `node narzedzia/test-dolina.mjs`: wjazd do doliny, przejezdność ulic, pielgrzymi w ruchu o każdej porze,
  pocztówki i zapis.
- `node narzedzia/test-rozmowy.mjs`: kto i kiedy dzwoni, odstępy między telefonami, cisza w scenkach
  i w Rywalizacji, zapis i odczyt.
- `node narzedzia/test-tv.mjs <scenariusz>`: przeglądarka z telewizorem i telefonami.
  Scenariusze: `gra`, `sklep`, `powrot`, `ekipa`, `telefon`, `pad`, `zla-siec`, `bron`, `misje`, `rywale`.
  Wymaga Playwright.
