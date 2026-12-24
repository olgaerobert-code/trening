/* Rozmowy telefoniczne w fabule: kto, kiedy i po co dzwoni do gracza. Sędzią jest telewizor, telefon tylko pokazuje
   połączenie i dzwoni (js/dzwonek.js), a kwestie lecą na ekran tak jak w misjach. Bez DOM-u, działa też w Node.
   Naraz jest najwyżej jedno połączenie. Jego stan: 1 dzwoni, 2 rozmowa, 3 gracz oddzwania i czeka na odbiór. */
var Rozmowy = (function () {
  var P = Plan, KTO = Misje.KTO, DZWONI = 12, KRAZY = 75; // ile sekund dzwoni; po ilu sekundach jazdy bez celu ktoś się odzywa
  var ODST = { r: 20, z: 20, p: 70, k: 110 }; // spokój po poprzedniej rozmowie w sekundach, zależnie od powodu telefonu
  /* Klucz połączenia to powód i nazwa: z:misja (zaproszenie), p:… (babcia w środku pościgu), r:… (raz, po szpitalu albo odsiadce), k:… (propozycja). */
  var ZAPRO = {
    pranie: [['kasia', 'Halo! Tu Kasia z podwórka! Pranie wychodzi mi z łazienki! Samo!'], ['ty', 'Jaka Kasia?'], ['kasia', 'Ta, którą słychać! Przyjdź za blok babci, ale już!']],
    zupa: [['halina', 'Sąsiadki mówią, że kręcisz się po mieście. A pod blokiem czeka robota.'], ['ty', 'Już idę, babciu.'], ['halina', 'Tylko wytrzyj buty.']],
    taxi: [['zdzich', 'Tu Zdzich od aut. Halina mówi, że masz prawo jazdy i wolne ręce.'], ['ty', 'Prawo jazdy?'], ['zdzich', 'Czyli wolne ręce. Wystarczy. Podjedź do dziupli.']],
    kebab: [['mietek', 'Kebab u Wuja, słucham! A nie, to ja dzwonię.'], ['mietek', 'Dostawca przepadł, zamówienia stygną. Przyjedź, zanim sam je zjem.']],
    bazar: [['halina', 'Na bazarze jacyś osiłkowie macają pomidory i nic nie kupują.'], ['halina', 'Przyjdź do mnie. Mam na nich coś ciężkiego, jeszcze po mamie.']],
    ogon: [['siwy', 'Siwy, Radio Blok. Spokojnie, to nie idzie na antenę.'], ['siwy', 'Mam temat, ale nie na telefon. Czekam pod bilardem.']],
    vany: [['siwy', 'Słyszysz to dudnienie? Niestety to nie moja audycja.'], ['ty', 'Szyby mi skaczą.'], ['siwy', 'Mnie też. Wpadnij pod bilard, trzeba komuś wyłączyć głośniki.']],
    wyscig: [['zdzich', 'Lubisz jeździć szybko, głośno i bez pytań?'], ['ty', 'A co to za pytanie?'], ['zdzich', 'Ostatnie. Beemka grzeje się pod dziuplą.']],
    ryby: [['mietek', 'Umiesz pływać? Spokojnie, motorówką.'], ['mietek', 'Sos czeka na przyprawy, a przyprawy na morzu. Wpadaj!']],
    papiery: [['halina', 'Przyszło pismo, że naszego bloku już nie ma. A ja w nim stoję i gotuję!'], ['halina', 'Przyjdź. Trzeba pożyczyć pewne papiery. Na zawsze.']],
    komornik: [['siwy', 'Na osiedlu znikają telewizory. W dniu meczu!'], ['ty', 'Kto wygrywa?'], ['siwy', 'Na razie komornik. Przyjedź pod bilard.']],
    huta: [['zdzich', 'Słyszysz ten huk w tle? To huta jeszcze pracuje. Prezes chce ciszy.'], ['zdzich', 'Podjedź do dziupli. Kask mile widziany.']],
    autobus: [['mietek', 'Masz coś przeciwko bigosowi?'], ['ty', 'Nie.'], ['mietek', 'Szkoda, bo on ma coś przeciwko miastu. Przyjedź szybko!']],
    ulotki: [['siwy', 'Masz lęk wysokości?'], ['ty', 'Zależy, jak wysoko.'], ['siwy', 'Tak, że bloki wyglądają jak klocki. Czekam pod bilardem.']],
    bank: [['halina', 'Umyj ręce i przyjdź. Będziemy liczyć pieniądze.'], ['ty', 'Czyje?'], ['halina', 'Na razie Prezesa.']],
    final: [['halina', 'Prezes się pakuje. W telewizji pokazali, jak siada na walizce.'], ['halina', 'Przyjdź po fajerwerki. Blok sam się nie obroni.']]
  };
  /* Kasia dzwoni co chwilę i zawsze krzyczy, każda grupa to inna sytuacja. {ja}: imię gracza. Klucz: w:grupa:numer; te telefony nie trafiają ani do zapisu, ani na listę nieodebranych. */
  var WRZASK = {
    przed: [
      [['kasia', '{ja}! Gdzie jesteś?! Skarpetki uciekają przez balkon! Stadem!']],
      [['kasia', 'Pralka tańczy po kuchni! Bez muzyki! Sąsiad bije jej brawo!'], ['ty', 'Już idę.'], ['kasia', 'Nie idź! Biegnij!']],
      [['kasia', 'Tego prania jest tyle, że ma już własną skrzynkę na listy!']],
      [['kasia', 'Halo! Halo! Halo!'], ['ty', 'Słyszę.'], ['kasia', 'To czemu cię tu jeszcze nie ma?!']]
    ],
    zbieranie: [[['kasia', 'Widzę wszystko z okna! Skarpetka! W lewo! W drugie lewo!']], [['kasia', 'To jest białe! Nie ciągnij po ziemi! Było białe!']], [['kasia', 'Szybciej! Sąsiadka liczy moje gacie i robi notatki!']], [['kasia', '{ja}! Tam leży! O tam! Czemu nie patrzysz, gdzie pokazuję?!'], ['ty', 'Bo to telefon.']], [['kasia', 'Te w kropki są męża! Mów na nie: eleganckie!']]],
    wiatr: [[['kasia', 'Skarpetka jedzie autobusem! Bez biletu!']], [['kasia', 'Na rynku ktoś chodzi w mojej koszulce! I dobrze wygląda!']], [['kasia', 'Jak tam wiatr?!'], ['ty', 'Wieje.'], ['kasia', 'To powiedz mu, żeby oddał gacie!']], [['kasia', 'Szybciej! Gołąb robi gniazdo z mojego swetra!']], [['kasia', 'Nie trąb na skarpetki! One się boją!']]],
    jazda: [[['kasia', 'Nie hamuj! Ręczniki zjeżdżają na szybę!']], [['kasia', 'Czemu tak wolno?! Brud wsiąka!']], [['kasia', 'Omijaj kałuże! I gołębie! Zwłaszcza gołębie!']], [['kasia', 'Auto ma wrócić czyste! Pranie też! Kolejność obojętna!']]],
    proszek: [[['kasia', 'Weź proszek! Duży! Większy! Taki, że się nie domykają drzwi!']], [['kasia', 'Tylko nie ten tani! Ani ten drogi! Ten trzeci!']], [['kasia', 'Do kolorów, do białego i do skarpetek męża! Do tych ostatnich weź dwa!']]],
    piana: [[['kasia', 'Ile proszku?! Cały karton?! Miała być łyżka!']], [['kasia', 'Dzwonili z ratusza! Piana wchodzi im po schodach!']], [['kasia', 'Trzyj! Mocniej! To plama po barszczu z zeszłych świąt!']], [['kasia', 'Płucz! A potem płucz! A na koniec wypłucz!']]],
    straz: [[['kasia', 'Co tam wyje?! Wirowanie?!'], ['ty', 'Policja!'], ['kasia', 'To niech wirują ciszej!']], [['kasia', 'Powiedz im, że piana sama przyszła!']], [['kasia', 'Uciekaj bocznymi! I nie zgub ręczników!']], [['kasia', 'Policja dzwoniła! Krzyknęłam na nich i się rozłączyli!']]],
    susz: [[['kasia', 'Szybciej! Ręczniki jeszcze kapią!']], [['kasia', 'To ma być suszarka, a nie spacer! Gaz!']], [['kasia', 'Ktoś mówi, że nad miastem leci prześcieradło! Moje?!'], ['ty', 'Czyjeś na pewno.']], [['kasia', 'Czujesz ten wiatr?! To program ekonomiczny!']]],
    mieta: [[['kasia', 'Szybko ta mięta! Brzuch mi gra! I to marsza!']], [['kasia', 'Powiedz lekarzom, że to od kinderków! Oni mnie znają!']], [['kasia', 'Weź miętę! I kinderka na osłodę! Żartuję! Weź dwa!']], [['kasia', 'Ała! Brzuch! Kinderki! Ała! W tej kolejności!']]],
    powrot: [[['kasia', 'Gdzie jesteś?! Stoję tu w jednej skarpetce!']], [['kasia', 'Tylko nie pognieć! Albo pognieć, i tak nie prasuję!']], [['kasia', 'Czuję proszek! Jesteś blisko! Albo to sąsiad!']], [['kasia', 'Mięta jest?! Bo ja już nie stoję, ja wiszę! Jak pranie!']]],
    wieszanie: [[['kasia', 'Równo! Skarpetki do skarpetek! Gacie do środka, bo ludzie patrzą!']], [['kasia', 'Klamerki są w wiadrze! Wiadro jest w klamerkach!']], [['kasia', 'Wyżej! Pies sąsiada umie skakać!']], [['kasia', 'Leżę i umieram! Od kinderków! Ale widzę, że wisi krzywo!']]],
    inna: [[['kasia', 'Co robisz?! Bo ja prasuję i się nudzę!'], ['ty', 'Mam robotę!'], ['kasia', 'To czemu odbierasz?!']], [['kasia', '{ja}! Zostaw to wszystko! Znalazłam jeszcze jeden worek!']], [['kasia', 'Nie przeszkadzam?!'], ['ty', 'Trochę.'], ['kasia', 'To dobrze! Bo mam dłuższą sprawę! Zapomniałam jaką!']], [['kasia', 'Tylko się nie pobrudź! Kto to potem będzie prał?!']]],
    poscig: [[['kasia', 'Co tam tak wyje?! To moja pralka?!'], ['ty', 'To policja!'], ['kasia', 'To powiedz im, żeby wirowali ciszej!']], [['kasia', 'Policja pod blokiem pytała o ciebie! Dałam im worek do uprania!']], [['kasia', '{ja}! Widzę cię w telewizji! Masz plamę na rękawie!']]],
    po: [
      [['kasia', 'Policzyłam skarpetki! Jest czterdzieści jeden! Gdzie jest ta druga?!']],
      [['kasia', 'Czemu nic nie mówisz?!'], ['ty', 'Bo ty krzyczysz.'], ['kasia', 'Ja nie krzyczę! Ja tak mówię!']],
      [['kasia', '{ja}! Mam nową pralkę! Stara też wróciła! Teraz piorą się nawzajem!']],
      [['kasia', 'Halo! Kto mówi?!'], ['ty', 'To ty dzwonisz.'], ['kasia', 'No właśnie! I nikt nie mówi!']],
      [['kasia', 'Dzwonię powiedzieć, że zaraz zadzwonię!']],
      [['kasia', 'Mam trzy worki kolorowego i jeden, który mruczy! Boję się go otworzyć!']],
      [['kasia', 'Pada u ciebie?!'], ['ty', 'Nie.'], ['kasia', 'A u mnie pada! W środku! Pralka cieknie!']],
      [['kasia', 'Czy różowe było od początku różowe?! Bo wczoraj było białe!']],
      [['kasia', 'Nie mogę mówić głośno, bo sąsiedzi śpią!'], ['ty', 'Już nie śpią.']],
      [['kasia', 'Szukam klamerek! Mam sto dwadzieścia, a potrzebuję stu dwudziestu jeden!']],
      [['kasia', 'Suszę na balkonie, na klatce i u sąsiada! Sąsiad jeszcze nie wie!']],
      [['kasia', 'Szybkie pytanie! Ile to jest za dużo proszku?!'], ['ty', 'Karton.'], ['kasia', 'O nie!']]
    ],
    brzuch: [
      [['kasia', 'Ała! Brzuch mnie boli! Od kinderków!'], ['ty', 'Ile ich było?'], ['kasia', 'Jeden!'], ['kasia', 'Karton!']],
      [['kasia', '{ja}! Boli mnie brzuch! To przez kinderki! Kto mi je kupił?!'], ['ty', 'Ty.'], ['kasia', 'No właśnie! Nikt mnie nie pilnuje!']],
      [['kasia', 'Brzuch mnie boli od kinderków! Umieram!'], ['ty', 'To przestań jeść.'], ['kasia', 'Zostały dwa! Szkoda wyrzucić!']],
      [['kasia', 'Ała, mój brzuch! Zjadłam kinderka na lepszy brzuch i jest gorzej!']],
      [['kasia', 'Boli mnie brzuch! Lekarz pytał, co jadłam! Powiedziałam, że zupę!'], ['ty', 'A co było?'], ['kasia', 'Kinderki! W zupie!']],
      [['kasia', 'Brzuch mnie boli! W środku mam kinderki! Wszystkie!']],
      [['kasia', 'Ała! {ja}, powiedz mi szczerze! Czy od kinderków się umiera?!'], ['ty', 'Nie.'], ['kasia', 'To czemu tak boli?!']],
      [['kasia', 'Chowam kinderki przed sobą! I ciągle je znajduję! Ała, mój brzuch!']],
      [['kasia', 'Boli mnie brzuch, a kinderki leżą i patrzą!'], ['ty', 'Nie patrz na nie.'], ['kasia', 'One pierwsze zaczęły!']],
      [['kasia', 'Brzuch boli mnie z lewej! Z prawej jeszcze się kinderek zmieści!']],
      [['kasia', 'Ała! Od kinderków brzuch, od prania plecy, od krzyku gardło!']],
      [['kasia', 'Już mnie nie boli brzuch! To zjem jeszcze jednego kinderka!'], ['ty', 'Nie!'], ['kasia', 'Za późno! Ała!']]
    ],
    gniew: [[['kasia', 'Rozłączyło nas! Na pewno przypadkiem!']], [['kasia', 'Nie rozłączaj się, kiedy krzyczę!']], [['kasia', 'Halo?! Tu znowu Kasia! Mam cały dzień i pełną baterię!']]]
  };
  var GLOSNIK = 1.4, PRZERWA = { pranie: [11, 18], inna: [50, 75], wolne: [28, 45], cisza: 90 }; // po ilu sekundach dzwonka jej telefon odbiera się sam; co ile dzwoni; spokój dla kogoś, kto rozłączył ją trzy razy z rzędu
  var POSCIG = {
    obiad: [['halina', 'To ja. Jadło się dziś coś ciepłego?'], ['ty', 'Babciu, nie teraz!'], ['halina', 'Nie teraz, nie teraz, a potem wrzody. Zupa stoi na gazie.']],
    szalik: [['halina', 'Co tam tak wyje? Wiatr? To szalik na szyję, ale już!'], ['ty', 'To policja, babciu.'], ['halina', 'Policji też jest zimno. Masz ten szalik czy nie?']],
    pilot: [['halina', 'Zginął mi pilot od telewizora. Nie ma go gdzieś u ciebie?'], ['ty', 'Mam na ogonie pół komendy!'], ['halina', 'To ich spytaj. Oni podobno umieją szukać.']],
    sloiki: [['halina', 'Oddaj przy okazji słoiki. Cztery duże i ten po ogórkach.'], ['ty', 'Nie teraz, mam tu zakręt!'], ['halina', 'Zakrętki też oddaj.']],
    krysia: [['halina', 'Syn Krysi poszedł do policji. Może go tam gdzieś widać?'], ['ty', 'Chyba jedzie za mną.'], ['halina', 'To mu pomachaj. I nie hamuj ostro, dopiero co jadł obiad.']],
    chleb: [['halina', 'Jak będziesz wracać, weź chleb. Krojony.'], ['ty', 'Babciu, słyszysz te syreny?'], ['halina', 'Słyszę. Weź też mleko.']]
  };
  var RAZ = {
    szpital: [['halina', 'Dzwonili ze szpitala. Pytali, czy zapisać cię na stałe.'], ['ty', 'To tylko draśnięcie.'], ['halina', 'Draśnięcie to ma kaszlak. A ty masz jeść rosół.']],
    komenda: [['siwy', 'Siwy, Radio Blok. Jak tam w areszcie? Mają zasięg?'], ['ty', 'Już po wszystkim.'], ['siwy', 'Szkoda, miał być wywiad na żywo. Następnym razem daj znać wcześniej.']]
  };
  /* daj: na czym polega umowa w tej chwili (null: nie da się). od: po ilu misjach, auto: tylko w aucie, sam: nie przy łatwym sterowaniu, raz: raz na całą grę.
     Umowa kończy się na miejscu (r), po urośnięciu statystyki (stat) albo po znalezieniu krasnala (kras). */
  var PROPO = {
    rampa: { kto: 'zdzich', auto: 1, l: [['zdzich', 'Stoi na mieście rampa i się marnuje. Dwie stówy, że nie skoczysz.'], ['ty', 'A jak auto tego nie przeżyje?'], ['zdzich', 'Zakład dalej ważny. Masz dwie minuty!']], ok: 'Leciało! Od huty było widać. Trzymaj swoje dwie stówy.',
      daj: function (W, g) { var r = naj(P.rampy, g, 300); return r && { x: r.x, y: r.y, t: 'Rampa', stat: 'skoki', ile: 1, czas: 120, nag: 200, za: 'zakład' }; } },
    szpieg: { kto: 'mietek', l: [['mietek', 'Potrzebuję szpiega. Podjedź pod lokal {m} i zobacz, jaka kolejka.'], ['ty', 'Po co?'], ['mietek', 'Po stówie. Masz trzy minuty, potem wydają obiady.']], ok: 'Dwie osoby i gołąb? Słabo u nich. Stówa twoja, dzięki!',
      daj: function (W, g) { var s = naj(P.strefy.filter(function (q) { return q.typ === 'jedzenie' && q.nazwa !== KTO.mietek.nazwa; }), g, 1100); return s && { x: s.x, y: s.y, t: 'Zwiad', n: s.nazwa, r: 130, czas: 180, nag: 100, za: 'zwiad' }; } },
    krasnal: { kto: 'halina', l: [['halina', 'W krzakach siedzi krasnal i się ze mnie śmieje. Krysia widziała.'], ['halina', 'Przygarnij go. Zaznaczam ci na mapie. Tak, babcia umie w mapy.']], ok: 'Masz go? To niech się teraz śmieje u nas.',
      daj: function (W, g) { var k = naj(P.krasnale.filter(function (q) { return !W.krasnale[q.n]; }), g, 300); return k && { x: k.x, y: k.y, t: 'Krasnal', kras: k.n, czas: 300 }; } },
    bokiem: { kto: 'siwy', auto: 1, sam: 1, od: 2, l: [['siwy', 'Słuchacze obstawiają, czy umiesz jechać bokiem. Stawiam, że nie.'], ['siwy', 'Zaciągnij ręczny i mnie ograj. Półtorej minuty, sto pięćdziesiąt złotych.']], ok: 'Dobra, przegrana boli. Opony pewnie bardziej.',
      daj: function () { return { stat: 'drift', ile: 110, czas: 90, nag: 150, za: 'zakład' }; } },
    tunel: { kto: 'siwy', raz: 1, od: 2, l: [['siwy', 'Słuchacz dzwonił spod tunelu przy Skarpowej. Zapora stoi, a zza niej wieje.'], ['ty', 'A co jest dalej?'], ['siwy', 'Na mapach nic. Dlatego dzwonię do ciebie, a nie do urzędu.']],
      daj: function (W) { return W.odkryte.dolina ? null : { x: P.MIASTO - 130, y: P.DOL.T, t: 'Tunel', r: 120, czas: 300 }; } }
  };
  var PO_POSCIGU = [['halina', 'Dzwonię, dzwonię, a tu nikt nie odbiera. Zupę zjadła Krysia.'], ['ty', 'Były korki, babciu. Na sygnale.'], ['halina', 'To następnym razem jedź bocznymi.']];
  var NIEAKT = 'Już nieaktualne. Ale dobrze, że się odzywasz.', ZAJETE = 'Słyszę, że masz pełne ręce roboty. Dokończ i dopiero dzwoń.';

  function los(a, b) { return a + Math.random() * (b - a); }
  function jeden(t) { return t[Math.floor(Math.random() * t.length)]; }
  function ma(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function mmss(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  /* najbliższe z miejsc po tej samej stronie tunelu, ale nie tuż pod nosem */
  function naj(t, g, min) { var b = null, d = 1e9; t.forEach(function (q) { var e = Math.hypot(q.x - g.x, q.y - g.y); if (e > min && e < d && (q.x > P.MIASTO) === (g.x > P.MIASTO)) { d = e; b = q; } }); return b; }
  /* co kryje się pod kluczem połączenia; null, gdy nie ma takiego (np. zapis z innej wersji gry) */
  function dane(id) {
    var q = String(id).split(':'), k = q[1], m;
    if (q[0] === 'z' && ma(ZAPRO, k)) { m = Misje.lista().filter(function (x) { return x.id === k; })[0]; return m ? { typ: 'z', kto: m.kto, l: ZAPRO[k], mis: k } : null; }
    if (q[0] === 'w' && ma(WRZASK, k) && ma(WRZASK[k], q[2])) return { typ: 'w', kto: 'kasia', l: WRZASK[k][q[2]] };
    if (q[0] === 'p' && ma(POSCIG, k)) return { typ: 'p', kto: 'halina', l: POSCIG[k] };
    if (q[0] === 'r' && ma(RAZ, k)) return { typ: 'r', kto: RAZ[k][0][0], l: RAZ[k] };
    return q[0] === 'k' && ma(PROPO, k) ? { typ: 'k', kto: PROPO[k].kto, l: PROPO[k].l, pro: PROPO[k] } : null;
  }

  /* W: świat, M: fabuła, z: to, co zwróciło kiedyś zapis(); o.cicho(): trwa otwarcie albo przelot, o.jest(pid): telefon gracza się odzywa.
     W Rywalizacji nikt nie dzwoni i wtedy wynikiem jest null. */
  function start(W, M, z, o) {
    if (!M || W.tryb === 'rywal') return null; z = z || {}; o = o || {};
    var T = { byly: {}, nie: {}, cel: '', p: null, umowa: null, kasia: W.t + los(9, 13) }, zla = 0, byloW = {}, konK = -99, ileW = 0, kogo = '', dzieki = null, S = M.S, st = {}, nr = Math.floor(Math.random() * 1e6), ile = M.zrobione.length, kon = W.t, babcia = 0, poMisji = ile ? los(18, 26) : null, tick = W.naKrok, wolny = W.celWolny;
    (Array.isArray(z.byly) ? z.byly : []).forEach(function (i) { var d = dane(i); if (d && d.typ !== 'w') T.byly[i] = 1; });
    Object.keys(z.nie || {}).forEach(function (pid) { if (Array.isArray(z.nie[pid])) T.nie[pid] = z.nie[pid].filter(function (i) { var d = dane(i); return !!d && d.typ !== 'w'; }).slice(-4); }); if (ma(KTO, z.cel || '')) T.cel = z.cel;

    function ludzie() { return W.gracze.filter(function (g) { return !g.komp; }); }
    function cicho() { return !!W.scenka || !!(o.cicho && o.cicho()); }
    function cisza() { return !cicho() && !W.ponow && !(W.napisy && W.napisy.length) && W.t > (S.napT || 0) + 0.6 && W.t > (S.pauza || 0); }
    function zrobiona(m) { return M.zrobione.indexOf(m) >= 0; }
    function wRuchu(g) { return g.auto ? W.jazda(g.auto) > 50 : Math.hypot(g.vx, g.vy) > 15; }

    /* ---------- połączenie ---------- */
    function dzwon(g, id) { var q = dane(id), u = q.pro ? q.pro.daj(W, g) : null; T.byly[id] = 1; zacznij(g, id, q.typ, q.kto, q.l, u, 1); W.info(g, 'Dzwoni ' + KTO[q.kto].n, 'zwykly'); }
    function zacznij(g, id, typ, kto, l, u, stan) { T.p = { nr: ++nr, pid: g.pid, id: id, typ: typ, kto: kto, l: l.map(function (q) { return [q[0], q[1].replace('{m}', u && u.n || '').replace('{ja}', g.nick)]; }), u: u, od: W.t, stan: stan, i: -1, kon: 0 }; }
    function koniec(g) { var w = T.p && T.p.typ === 'w'; if (g) g.rozmawia = 0; T.p = null; if (w) { konK = W.t; T.kasia = W.t + przerwa(); } else { kon = W.t; T.kasia = Math.max(T.kasia, W.t + 9); } }
    function przerwa() { var p = PRZERWA[!S.mis ? 'wolne' : S.mis.id === 'pranie' ? 'pranie' : 'inna']; return los(p[0], p[1]); }
    /* Kasia: gdy linia jest wolna, a nikt inny nie ma nic pilnego */
    function kasia() {
      var l = ludzie().filter(function (g) { return g.stan === 'ok' && !g.przy && (!o.jest || o.jest(g.pid)); }), g, m = S.mis, k, t; if (!l.length) { T.kasia = W.t + 4; return; } g = jeden(l); if (zla) { t = l.filter(function (q) { return q.pid === kogo; })[0]; if (t) g = t; else zla = 0; } // co trzeci telefon jest o brzuchu i kinderkach
      k = zla ? 'gniew' : ++ileW % 3 === 2 ? 'brzuch' : m && m.id === 'pranie' ? m.kroki[S.nr] && m.kroki[S.nr][1].wrz : g.gw > 1 ? 'poscig' : m ? 'inna' : zrobiona('pranie') ? 'po' : 'przed'; if (!k) { ileW--; T.kasia = W.t + 2; return; }
      t = Object.keys(WRZASK[k]).filter(function (i) { return !byloW[k + i]; }); if (!t.length) { t = Object.keys(WRZASK[k]); t.forEach(function (i) { delete byloW[k + i]; }); if (t.length > 1) t = t.filter(function (i) { return i !== byloW['=' + k]; }); } t = jeden(t); byloW[k + t] = 1; byloW['=' + k] = t;
      zacznij(g, 'w:' + k + ':' + t, 'w', 'kasia', WRZASK[k][t], null, 1); W.info(g, 'Dzwoni Kasia. Znowu', 'zwykly');
    }
    function rozlaczona(g) { koniec(g); if (kogo !== g.pid) { zla = 0; kogo = g.pid; } if (++zla > 2) { zla = 0; T.kasia = W.t + PRZERWA.cisza; W.info(g, 'Kasia się obraziła. Będzie chwila ciszy', 'dobrze'); } else T.kasia = W.t + 4; } // kto odkłada słuchawkę, temu oddzwania od razu, ale do trzech razy
    function przegap(g) { if (T.p.typ === 'w') return koniec(g); // zostaje na liście; zaproszenie do misji, która już ruszyła, nie ma po co
      var p = T.p, m = p.typ === 'z' && (S.mis && S.mis.id === p.id.slice(2)); if (g && !m) { zapamietaj(T.nie, p); W.info(g, 'Nieodebrane: ' + KTO[p.kto].n, 'zwykly'); } koniec(g);
    }
    function zapamietaj(n, p) { n[p.pid] = (n[p.pid] || []).filter(function (i) { return i !== p.id; }).concat(p.id).slice(-4); }
    function polacz(g) { // ktoś odebrał: zaproszenie od razu ustawia GPS wszystkim, bo misje są wspólne
      var p = T.p; p.stan = 2; p.od = W.t; p.kon = Math.max(W.t + 0.5, S.napT || 0); g.rozmawia = 1; if (p.typ === 'z') { T.cel = p.kto; g.znacznik = null; }
    }
    function powiedz(g, kto, t) { var c = 1.6 + t.length * 0.062; S.napT = W.t + c + 0.25; W.zdarz('kwestia', 0, 0, { kto: kto, tekst: t, nick: g.nick, tel: kto === 'ty' ? g.postac : kto, do: g.pid }); return c; } // tel: czyj portret; napisy z misji czekają, aż rozmowa się skończy
    function pogadane(g) {
      var p = T.p, u = p.u; if (p.typ === 'w') zla = 0; koniec(g); if (p.typ === 'z') W.info(g, 'GPS prowadzi: ' + KTO[p.kto].n, 'dobrze');
      if (p.typ === 'k' && u) { u.pid = g.pid; u.kto = p.kto; u.ok = dane(p.id).pro.ok; u.do = W.t + u.czas; if (u.stat) u.ma = (g.st[u.stat] || 0) + u.ile; if (u.x !== undefined) g.znacznik = null; T.umowa = u; }
    }
    function trwa() {
      var p = T.p, g = W.gracz(p.pid); if (!g) return koniec(); if (p.stan === 1) { if ((p.typ === 'w' || p.kto === 'kasia') && !cicho() && g.stan === 'ok') { if (W.t - p.od > GLOSNIK) polacz(g); return; } if (cicho() || g.stan !== 'ok' || W.t - p.od > DZWONI) przegap(g); return; }
      if (cicho() || g.stan !== 'ok') return koniec(g); if (p.stan === 3) { if (W.t - p.od > 2.4) polacz(g); return; }
      if (p.i < 0 && (W.napisy && W.napisy.length || W.t < (S.napT || 0))) return; // misja kończy swoje zdanie pierwsza
      if (W.t > p.kon) { if (++p.i < p.l.length) p.kon = W.t + powiedz(g, p.l[p.i][0], p.l[p.i][1]); else pogadane(g); }
    }

    /* ---------- umowy: zakład, zwiad, krasnal, tunel ---------- */
    function umowa() {
      var u = T.umowa, g = u && W.gracz(u.pid); if (!u) return; if (!g || M.wTrakcie()) { T.umowa = null; return; }
      if (u.stat ? (g.st[u.stat] || 0) >= u.ma : u.kras !== undefined ? W.krasnale[u.kras] : g.stan === 'ok' && Math.hypot(u.x - g.x, u.y - g.y) < u.r) { T.umowa = null; kon = W.t; if (u.nag) W.zarob(g, u.nag, u.za); if (u.ok) dzieki = { pid: g.pid, kto: u.kto, t: u.ok, do: W.t + 25 }; }
      else if (W.t > u.do) { T.umowa = null; if (u.nag) W.info(g, 'Czas minął, stawka przepadła', 'zle'); }
    }

    /* ---------- kto i kiedy ---------- */
    function patrz(dt) {
      var zajete = M.wTrakcie() || !!W.scenka || !!W.ponow; if (M.wTrakcie()) T.cel = ''; // W.ponow: telefony właśnie pytają, czy powtórzyć misję
      if (M.zrobione.length !== ile) { ile = M.zrobione.length; poMisji = los(12, 20); Object.keys(T.nie).forEach(function (pid) { T.nie[pid] = T.nie[pid].filter(function (i) { return i.slice(0, 2) !== 'z:' || !zrobiona(i.slice(2)); }); }); }
      ludzie().forEach(function (g) {
        var s = st[g.pid] || (st[g.pid] = { krazy: 0, gw: 0, d: 1e9, c: '', nie: '', raz: null }), c = g.cel, d, k;
        if (g.stan === 'nie') s.nie = g.gdzie || '-'; else if (s.nie && g.stan === 'ok') { k = 'r:' + s.nie; s.nie = ''; if (dane(k) && !T.byly[k]) s.raz = { id: k, od: W.t + 6, do: W.t + 90 }; }
        s.gw = g.stan === 'ok' && g.gw > 1 ? s.gw + dt : 0;
        if (zajete || g.stan !== 'ok' || g.gw || g.zlec || g.znacznik || g.przy || T.umowa) { s.krazy = 0; s.d = 1e9; return; }
        if (!wRuchu(g)) return; s.krazy += dt; if (!c) return; d = Math.hypot(c.x - g.x, c.y - g.y); if (c.t !== s.c) { s.c = c.t; s.d = d; } else if (d < s.d - 220) { s.d = d; s.krazy = 0; } // kto zbliża się do celu, ten nie krąży
      });
      if (poMisji > 0 && !zajete && cisza() && ludzie().some(function (g) { return g.stan === 'ok' && !g.gw && wRuchu(g); })) poMisji -= dt;
    }
    function propozycja(g) {
      if (!ile) return ''; // przed pierwszą misją i tak bez przerwy dzwoni Kasia
      var t = Object.keys(PROPO).filter(function (k) { var q = PROPO[k]; return ile >= (q.od || 1) && (!q.auto || (g.auto && g.auto.kto === g && !g.auto.T.woda && !g.auto.T.lata)) && !(q.sam && g.fory) && q.daj(W, g); }), n = t.filter(function (k) { return !T.byly['k:' + k]; });
      if (!n.length) { n = t.filter(function (k) { return !PROPO[k].raz; }); n.forEach(function (k) { delete T.byly['k:' + k]; }); } return n.length ? 'k:' + jeden(n) : '';
    }
    function wybierz() {
      if (W.t - konK < 5) return; var spokoj = W.t - kon, l = ludzie().filter(function (g) { return g.stan === 'ok' && (!o.jest || o.jest(g.pid)); }), t, m, g, id;
      t = l.filter(function (g) { var r = st[g.pid].raz; if (r && (W.t > r.do || T.byly[r.id])) r = st[g.pid].raz = null; return r && W.t > r.od && !g.gw; }); if (t.length && spokoj > ODST.r) { g = jeden(t); return dzwon(g, st[g.pid].raz.id); }
      t = l.filter(function (g) { return st[g.pid].gw > 6; }); if (t.length && spokoj > ODST.p && W.t > babcia) { id = jeden(Object.keys(POSCIG).filter(function (k) { return !T.byly['p:' + k]; })); if (id) { babcia = W.t + 150; return dzwon(jeden(t), 'p:' + id); } }
      if (M.wTrakcie() || T.umowa) return;
      if (poMisji !== null && poMisji <= 0 && spokoj > ODST.z) { // następne zlecenie: pierwsze z listy, o którym jeszcze nikt nie dzwonił
        m = Misje.lista().filter(function (q) { return ma(ZAPRO, q.id) && !T.byly['z:' + q.id] && W.punkty.some(function (p) { return p.mis === q; }); })[0]; if (!m) poMisji = null;
        else { t = l.filter(function (g) { var p = Misje.miejsce(m.kto); return !g.gw && Math.hypot(p.x - g.x, p.y - g.y) > 600; }); if (t.length) { poMisji = null; return dzwon(jeden(t), 'z:' + m.id); } poMisji = 5; }
      }
      t = l.filter(function (g) { return st[g.pid].krazy > KRAZY; }); if (t.length && spokoj > ODST.k) { g = jeden(t); st[g.pid].krazy = 0; id = propozycja(g); if (id) dzwon(g, id); }
    }

    /* ---------- polecenia z telefonu ---------- */
    function oddzwon(g, kto) {
      var t = T.nie[g.pid] || [], moje = t.filter(function (i) { return dane(i).kto === kto; }).sort(function (a, b) { return (b[0] === 'z') - (a[0] === 'z'); }), id = moje[0], q, l, u = null, typ; if (!id) return;
      if (T.p && T.p.typ === 'w' && !cicho() && g.stan === 'ok') koniec(W.gracz(T.p.pid)); if (T.p || cicho() || g.stan !== 'ok') { W.info(g, 'Linia zajęta', 'zle'); return; } q = dane(id); l = q.l; typ = q.typ;
      if ((typ === 'z' || typ === 'k') && M.wTrakcie()) { l = [[kto, ZAJETE]]; typ = ''; } else {
        T.nie[g.pid] = t.filter(function (i) { return moje.indexOf(i) < 0; }); if (typ === 'k') { u = T.umowa ? null : q.pro.daj(W, g); if (!u) { l = [[kto, NIEAKT]]; typ = ''; } } if (typ === 'p' && g.gw < 2) l = PO_POSCIGU;
      } zacznij(g, id, typ, kto, l, u, 3); g.rozmawia = 1;
    }
    T.tel = function (pid, v) {
      var g = W.gracz(pid), p = T.p; if (!g || !v) return; if (v.co === 'oddzwon') return oddzwon(g, String(v.kto)); if (!p || p.pid !== pid || (v.n && v.n !== p.nr)) return;
      if (v.co === 'odbierz' && p.stan === 1) polacz(g); else if (p.typ === 'w' && (v.co === 'odrzuc' || v.co === 'rozlacz')) rozlaczona(g); else if (v.co === 'odrzuc' && p.stan === 1) { zapamietaj(T.nie, p); koniec(g); } else if (v.co === 'rozlacz' && p.stan > 1) koniec(g);
    };
    /* dla telefonu: [numer połączenia, kto, imię, stan, sekundy w tym stanie] albo 0 oraz lista nieodebranych [kto, imię], od najnowszego */
    T.hud = function (g) { var p = T.p; return p && p.pid === g.pid ? [p.nr, p.kto, KTO[p.kto].n, p.stan, Math.floor(W.t - p.od)] : 0; };
    T.nieodebrane = function (g) { var n = [], t = T.nie[g.pid] || [], i, k; for (i = t.length - 1; i >= 0; i--) { k = dane(t[i]).kto; if (n.indexOf(k) < 0) n.push(k); } return n.map(function (k) { return [k, KTO[k].n]; }); };
    T.zapis = function () { var n = {}; Object.keys(T.nie).forEach(function (pid) { if (T.nie[pid].length) n[pid] = T.nie[pid].slice(); }); if (T.p && T.p.stan === 1 && T.p.typ !== 'w') zapamietaj(n, T.p); return { byly: Object.keys(T.byly), nie: n, cel: T.cel }; };
    T.krok = function (dt) { patrz(dt); umowa(); if (T.p) trwa(); else if (cisza()) { if (dzieki) { var dz = dzieki, dg = W.gracz(dz.pid); dzieki = null; if (dg && dg.stan === 'ok' && W.t < dz.do) { powiedz(dg, dz.kto, dz.t); return; } } wybierz(); if (!T.p && W.t > T.kasia) kasia(); } };

    W.naKrok = function (dt) { if (tick) tick(dt); T.krok(dt); };
    W.celWolny = function (g) {
      var u = T.umowa, p; if (u && u.pid === g.pid && u.x !== undefined) return { x: u.x, y: u.y, t: u.t + (u.nag ? ' ' + mmss(u.do - W.t) : '') };
      if (T.cel && !M.wTrakcie() && !W.scenka) { p = W.punkty.filter(function (q) { return q.kto === T.cel; })[0]; if (p) return { x: p.x, y: p.y, t: KTO[p.kto].n }; } return wolny ? wolny(g) : null;
    };
    return T;
  }
  return { start: start, dane: dane, TEKSTY: { zapro: ZAPRO, poscig: POSCIG, raz: RAZ, propo: PROPO, poPoscigu: PO_POSCIGU, wrzask: WRZASK, inne: [NIEAKT, ZAJETE] }, DZWONI: DZWONI };
})();
if (typeof module !== 'undefined') module.exports = Rozmowy;
