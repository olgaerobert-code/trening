/* Częstochowa: ukryta dolina za tunelem, na wschód od ulicy Skarpowej. W tym pliku jest sam układ:
   ulice, kwartały, skały dookoła i spis budowli. Każda budowla ma własny plik w js/cz/ i zgłasza się przez
   Czestochowa.dodaj({ id, nazwa, plan: function (B) {…}, pola, maluj: function (x, e) {…}, rysuj: function (R) {…}, widok }).
   Telefon wczytuje tylko ten plik (do mapy), telewizor także js/cz/*. Bez DOM-u, działa też w testach.
   Miasto jest losowane z jednego źródła, więc dolina ma własne i dokłada się dopiero na końcu planu. */
var Czestochowa = (function () {
  /* prostokąt doliny razem ze skałami; T: oś tunelu; X, Y: osie ulic */
  var D = { x: 8570, y: 1250, x2: 12280, y2: 4670, T: 2960, W: 9104 }, X = [9200, 9800, 10300, 10800, 12020], Y = [1500, 2300, 2760, 3160, 3620, 4420], MARG = 96;
  /* ulice: kolumna i rząd początku, kolumna i rząd końca, nazwa */
  var UL = [
    [0, 0, 2, 0, 'ul. Limanowskiego'], [2, 0, 3, 0, 'ul. Limanowskiego'], [3, 0, 4, 0, 'ul. Zamkowa'],
    [0, 1, 1, 1, 'ul. 7 Kamienic'], [1, 1, 2, 1, 'ul. 7 Kamienic'], [2, 1, 3, 1, 'ul. 7 Kamienic'], [3, 1, 4, 1, 'ul. Klasztorna'],
    [0, 2, 1, 2, 'aleja Najświętszej Maryi Panny'], [1, 2, 2, 2, 'aleja Najświętszej Maryi Panny'], [2, 2, 3, 2, 'aleja Najświętszej Maryi Panny'],
    [0, 3, 1, 3, 'aleja Najświętszej Maryi Panny'], [1, 3, 2, 3, 'aleja Najświętszej Maryi Panny'], [2, 3, 3, 3, 'aleja Najświętszej Maryi Panny'],
    [0, 4, 1, 4, 'ul. Waszyngtona'], [1, 4, 2, 4, 'ul. Waszyngtona'], [2, 4, 3, 4, 'ul. Waszyngtona'], [3, 4, 4, 4, 'ul. św. Barbary'],
    [0, 5, 2, 5, 'ul. Olsztyńska'], [2, 5, 3, 5, 'ul. Olsztyńska'], [3, 5, 4, 5, 'ul. Olsztyńska'],
    [0, 0, 0, 1, 'ul. Warszawska'], [0, 1, 0, 2, 'ul. Warszawska'], [0, 2, 0, 3, 'plac Daszyńskiego'], [0, 3, 0, 4, 'ul. Krakowska'], [0, 4, 0, 5, 'ul. Krakowska'],
    [1, 1, 1, 2, 'aleja Kościuszki'], [1, 2, 1, 3, 'plac Biegańskiego'], [1, 3, 1, 4, 'aleja Wolności'], [2, 0, 2, 1, 'ul. Kilińskiego'], [2, 1, 2, 2, 'ul. Kilińskiego'], [2, 2, 2, 3, 'plac Biegańskiego'], [2, 3, 2, 4, 'ul. Śląska'], [2, 4, 2, 5, 'ul. Śląska'],
    [3, 0, 3, 1, 'ul. Popiełuszki'], [3, 1, 3, 2, 'ul. Popiełuszki'], [3, 2, 3, 3, 'ul. Popiełuszki'], [3, 3, 3, 4, 'ul. Popiełuszki'], [3, 4, 3, 5, 'ul. Popiełuszki'],
    [4, 0, 4, 1, 'ul. Jurajska'], [4, 1, 4, 4, 'ul. Jurajska'], [4, 4, 4, 5, 'ul. Jurajska']
  ];
  /* kwartały: kolumna, rząd, szerokość, wysokość, rodzaj ziemi (c1 bruk, c2 trawa, c3 płyty, c4 skalista łąka), nazwa */
  var KW = [
    [0, 0, 2, 1, 'c2', 'Stadion Rakowa'], [2, 0, 1, 1, 'c3', 'Muzeum Zapałek'], [3, 0, 1, 1, 'c4', 'Zamek w Olsztynie'],
    [0, 1, 1, 1, 'c1', 'I Aleja'], [1, 1, 1, 1, 'c1', 'plac Biegańskiego'], [2, 1, 1, 1, 'c1', 'III Aleja'], [3, 1, 1, 3, 'c2', 'Jasna Góra'],
    [0, 2, 1, 1, 'c1', 'I Aleja'], [1, 2, 1, 1, 'c1', 'plac Biegańskiego'], [2, 2, 1, 1, 'c1', 'III Aleja'],
    [0, 3, 1, 1, 'c1', 'II Aleja'], [1, 3, 1, 1, 'c1', 'plac Biegańskiego'], [2, 3, 1, 1, 'c1', 'III Aleja'],
    [0, 4, 2, 1, 'c2', 'Arena żużlowa'], [2, 4, 1, 1, 'c3', 'Huta Częstochowa'], [3, 4, 1, 1, 'c2', 'Katedra Świętej Rodziny']
  ];
  /* skały zamykające dolinę; tunel przechodzi między dwiema zachodnimi */
  var SKALY = [[8576, 1250, 528, 1614], [8576, 3056, 528, 1614], [9104, 1250, 3176, 154], [9104, 4516, 3176, 154], [12116, 1404, 164, 3112]], WYSK = 240;

  /* pocztówki: miejsce na mapie, zdjęcie ([x, y, wys., na co patrzy: x, y, wys., kąt widzenia]) i jedno prawdziwe zdanie */
  var KARTKI = [
    { id: 'klasztor', x: 11000, y: 2960, foto: [10912, 3048, 76, 11690, 2952, 306, 64], fakt: 'Na iglicy wieży siedzi kruk z bochenkiem chleba. Rozpiętość jego skrzydeł to 170 cm.' },
    { id: 'mury', x: 11560, y: 2450, foto: [10985, 2350, 250, 11470, 2910, 70, 58], fakt: 'W 1655 roku Szwedzi oblegali tę twierdzę, ale jej nie zdobyli i 27 grudnia odstąpili.' },
    { id: 'stadion', x: 9800, y: 1943, foto: [10062, 2122, 106, 9606, 1790, 48, 62], fakt: 'Raków wrócił tu wiosną 2021 roku, a dwa lata później został mistrzem Polski.' },
    { id: 'ratusz', x: 10050, y: 2890, foto: [9984, 2868, 36, 9992, 2560, 104, 60], fakt: 'Stanął w pół drogi między Starą i Nową Częstochową, które w 1826 roku połączono w jedno.' },
    { id: 'jakub', x: 10050, y: 3245, foto: [10034, 3200, 56, 10050, 3400, 80, 66], fakt: 'Zbudowany w latach 1870–1872 jako cerkiew. Dziś jest kościołem katolickim.' },
    { id: 'aleje', x: 9420, y: 2960, foto: [9190, 2960, 112, 11300, 2960, 140, 50], fakt: 'Zaprojektował je Jan Bernhard, wytyczono w 1818 roku: prosto na wieżę Jasnej Góry.' },
    { id: 'zamek', x: 11016, y: 2076, foto: [10950, 2215, 80, 11440, 1840, 165, 62], fakt: 'Wieża jest u podstawy kwadratowa, wyżej okrągła, a na szczycie ośmioboczna i z cegły.' },
    { id: 'zuzel', x: 9730, y: 4132, foto: [9665, 3735, 178, 9795, 4420, -45, 56], fakt: 'Wieczorem tor oświetla 26 masztów ustawionych dookoła stadionu.' },
    { id: 'katedra', x: 11080, y: 3985, foto: [10712, 3985, 44, 11300, 3985, 210, 62], fakt: 'Budowano ją do 1927 roku, a wieże i tak jeszcze długo czekały na ukończenie.' },
    { id: 'zapalki', x: 10550, y: 2240, foto: [10460, 2300, 50, 10560, 2000, 80, 60], fakt: 'Pożar fabryki sfilmowano w 1913 roku. To jeden z najstarszych zachowanych polskich filmów.' },
    { id: 'huta', x: 10556, y: 3930, foto: [10330, 3585, 48, 10575, 3850, 122, 68], fakt: 'Budowano ją w latach 1896–1902. Słynie z grubych blach, także okrętowych.' }
  ];
  function kartka(id) { for (var i = 0; i < KARTKI.length; i++) if (KARTKI[i].id === id) return KARTKI[i]; return null; }
  /* pierwszy wjazd: kamera płynie nad deptakiem Alej pod wieżę; u: 0…1, wynik jak pole foto */
  var LOT = [[0, 9080, 2960, 34, 9900, 2960, 60, 64], [0.3, 9330, 2960, 74, 10900, 2960, 130, 58], [0.75, 10060, 2960, 138, 11698, 2960, 220, 52], [1, 10380, 2960, 128, 11698, 2960, 300, 50]], LOT_ILE = 7;
  function przelot(u) {
    for (var i = 1; i < LOT.length - 1 && u > LOT[i][0]; i++); var a = LOT[i - 1], b = LOT[i], p = LOT[i - 2] || a, n = LOT[i + 1] || b, s = Math.max(0, Math.min(1, (u - a[0]) / (b[0] - a[0]))), w = [], j;
    for (j = 1; j < 8; j++) { var d = b[0] - a[0], m0 = p === a ? 0 : (b[j] - p[j]) / (b[0] - p[0]) * d, m1 = n === b ? 0 : (n[j] - a[j]) / (n[0] - a[0]) * d, s2 = s * s, s3 = s2 * s; w.push((2 * s3 - 3 * s2 + 1) * a[j] + (s3 - 2 * s2 + s) * m0 + (3 * s2 - 2 * s3) * b[j] + (s3 - s2) * m1); } return w;
  }
  function zrodlo(zi) { return function () { zi = zi + 0x6D2B79F5 | 0; var t = Math.imul(zi ^ zi >>> 15, 1 | zi); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function ziarno(m) { for (var h = 7, i = 0; i < m.id.length; i++) h = h * 31 + m.id.charCodeAt(i) | 0; return h; } // ta sama budowla ma zawsze ten sam układ
  var spis = [], buduj = null, PLIKI = ['klasztor', 'mury', 'stadion', 'ratusz', 'jakub', 'aleje', 'zamek', 'zuzel', 'katedra', 'zapalki', 'huta']; // PLIKI: nazwy plików z js/cz/, które wczytuje telewizor
  /* Budowla zgłasza się sama. Jeżeli plan miasta już stoi, od razu wchodzi do niego. Błąd w jednej nie zatrzymuje gry. */
  function wykonaj(m, f) { try { f(m); } catch (e) { console.error('Częstochowa, ' + m.id + ':', e); } }
  function dodaj(m) { spis.push(m); if (buduj) wykonaj(m, buduj); return m; }
  function przyPlanie(f) { buduj = f; spis.forEach(function (m) { wykonaj(m, f); }); }
  /* kwartał doliny, w którym leży punkt (z chodnikiem i połową jezdni) */
  function rama(n) { var q = KW[n]; return { x: X[q[0]] + MARG, y: Y[q[1]] + MARG, x2: X[q[0] + q[2]] - MARG, y2: Y[q[1] + q[3]] - MARG }; }
  return { D: D, X: X, Y: Y, UL: UL, KW: KW, SKALY: SKALY, WYSK: WYSK, MARG: MARG, zrodlo: zrodlo, ziarno: ziarno, spis: spis, dodaj: dodaj, przyPlanie: przyPlanie, wykonaj: wykonaj, WIEZA: [11698, 2960, 955], KARTKI: KARTKI, kartka: kartka, przelot: przelot, LOT_ILE: LOT_ILE, pliki: PLIKI.map(function (p) { return 'js/cz/' + p + '.js'; }), rama: rama,
    kwartal: function (nazwa, k) { for (var i = 0, n = 0; i < KW.length; i++) if (KW[i][5] === nazwa && n++ === (k || 0)) return rama(i); return null; } };
})();
if (typeof module !== 'undefined') { globalThis.Czestochowa = module.exports = Czestochowa; }
