/* Miejski Stadion Piłkarski „Raków”, ul. Limanowskiego 83, po przebudowie z lat 2020–2022. Według zdjęć: trybuny ze stalowych modułów
   tuż przy boisku, krzesełka w barwach klubu. Kryta trybuna główna biegnie wzdłuż całego boiska: wysoki dach wznosi się ku murawie na białych
   kratownicach, spód ma ciemny, a nad ostatnim rzędem widać loże i pas nieba. Na skarpie reklamy, za trybuną dwie wieże dla kamer i kremowy
   budynek klubowy. Za bramką wysoka niebieska ściana z białymi napisami i czerwona trybuna, w narożniku tablica wyników, dookoła cztery
   smukłe maszty, ławki pod łukiem z pleksi. Od 7 Kamienic trybuny są niskie, więc z ulicy widać główną nad nimi, a w osi alei Kościuszki
   (x = 9800) stoi brama z łukiem „STADION RAKOWA”. Trwa przerwa meczu: murawa jest pusta i można po niej jeździć.
   Bez herbu klubu; reklamy są zmyślone, a goście przyjechali z Krzywogrodu. */
(function () {
  var Q = Czestochowa.kwartal('Stadion Rakowa'), PI = Math.PI, OX = 9800, BX = 9530, BX2 = 10070, BY = 1768, BY2 = 2118, OY = 1943, NX = 9506, NX2 = 10094; // oś i linie boiska, końce trybuny głównej
  var GL = 7.2, KRZ = 4.6, KRAW = 1.5, Z0 = KRAW + 0.3; // głębokość rzędu i szerokość krzesełka
  var CZER = '#c8202c', NIEB = '#1f3f97', SCIANA = '#1f4b9c', AZUR = '#119fc9', STAL = '#b3b9c1';
  /* trybuny patrzące z boiska: strona, przód, lewy koniec, długość, rzędy, głębokość rzędu, wysokość z przodu, wzniesienie rzędu, dojście przed pierwszym rzędem, sektory [krzesełka, litera], ilu kibiców */
  function sek(n, k) { for (var t = []; n--;) t.push([k]); return t; }
  var TR = [
    { s: 'N', p: 1744, l: NX, dl: NX2 - NX, n: 14, g: 6.5, h: 18, wz: 6, pom: 12, sek: [[12], [12], [14, 'R'], [14, 'A'], [14, 'K'], [14, 'Ó'], [14, 'W'], [12], [12]], tlum: 0.45 },
    { s: 'S', p: 2140, l: 9864, dl: 206, n: 7, g: GL, h: 7, wz: 3.4, pom: 6, sek: sek(4, 10), tlum: 0.4 },
    { s: 'S', p: 2140, l: 9530, dl: 206, n: 7, g: GL, h: 7, wz: 3.4, pom: 6, sek: sek(4, 10), tlum: 0.4 },
    { s: 'W', p: 9508, l: 2080, dl: 274, n: 9, g: GL, h: 12, wz: 4.8, pom: 6, sek: sek(6, 8), tlum: 0.55 },
    { s: 'E', p: 10092, l: 1846, dl: 220, n: 6, g: GL, h: 10, wz: 4.8, pom: 6, sek: sek(4, 11), tlum: 0.32 }
  ];
  var MASZT = [[9484, 1786], [10190, 1800], [9513, 2174], [10087, 2174]], WIEZE = [9630, 9936], PYLON = [9731, 9856];
  var DRZEWA = [[9388, 1830, 41, 196], [9372, 1898, 44, 214], [9386, 2000, 42, 204], [9391, 2062, 40, 184], [9692, 1614, 13, 84], [9908, 1614, 13, 88]]; // stare drzewa za ścianą i za budynkiem: x, y, promień, wysokość
  /* układ trybuny: u w prawo (patrząc z boiska), v w głąb, h w górę; f = przód, r = prawo */
  function uklad(t) {
    var s = t.s; if (s === 'N') return { m: function (u, v, h) { return [t.l + u, h, t.p - v]; }, f: [0, 0, 1], r: [1, 0, 0] };
    if (s === 'S') return { m: function (u, v, h) { return [t.l + t.dl - u, h, t.p + v]; }, f: [0, 0, -1], r: [-1, 0, 0] };
    if (s === 'W') return { m: function (u, v, h) { return [t.p - v, h, t.l - u]; }, f: [1, 0, 0], r: [0, 0, -1] };
    return { m: function (u, v, h) { return [t.p + v, h, t.l + u]; }, f: [-1, 0, 0], r: [0, 0, 1] };
  }
  function glab(t) { return t.pom + t.n * t.g; } function szczyt(t) { return t.h + t.n * t.wz; }
  /* litery z krzesełek, 12×8: jedno krzesełko to jeden punkt, kreski mają trzy krzesełka szerokości i dwa rzędy wysokości. Kreska nad Ó stoi wyżej, za pustym rzędem. */
  var LIT = {
    R: ['##########..', '############', '###......###', '###......###', '###########.', '#########...', '###...####..', '###.....####'],
    A: ['...######...', '..########..', '.####..####.', '.###....###.', '############', '############', '###......###', '###......###'],
    K: ['###.....####', '###...####..', '###.####....', '#######.....', '#######.....', '###.####....', '###...####..', '###.....####'],
    'Ó': ['..########..', '############', '###......###', '###......###', '###......###', '###......###', '############', '..########..'],
    W: ['###......###', '###......###', '###..##..###', '###..##..###', '###.####.###', '.##########.', '.####..####.', '..##....##..']
  }, KRESKA = ['......####..', '....####....'];
  function biale(s, r, i) { var w = s[1] && (r > 11 ? s[1] === 'Ó' && KRESKA[13 - r] : LIT[s[1]][10 - r]); return !!w && w[i - (s[0] - 12) / 2] === '#'; } // litery w rzędach 3–10
  /* litery na ściany i pylony: szerokość i czworokąty przeciwnie do wskazówek zegara, wysokość 1 */
  var OO = [[0.24, 0, 0.56, 0, 0.5, 0.19, 0.3, 0.19], [0.56, 0, 0.8, 0.24, 0.59, 0.31, 0.5, 0.19], [0.8, 0.24, 0.8, 0.76, 0.59, 0.69, 0.59, 0.31], [0.8, 0.76, 0.56, 1, 0.5, 0.81, 0.59, 0.69], [0.56, 1, 0.24, 1, 0.3, 0.81, 0.5, 0.81], [0.24, 1, 0, 0.76, 0.21, 0.69, 0.3, 0.81], [0, 0.76, 0, 0.24, 0.21, 0.31, 0.21, 0.69], [0, 0.24, 0.24, 0, 0.3, 0.19, 0.21, 0.31]];
  var SL = [0, 0, 0.2, 0, 0.2, 1, 0, 1], BRYL = {
    R: [0.76, SL, [0.2, 0.81, 0.5, 0.81, 0.5, 1, 0.2, 1], [0.5, 0.42, 0.72, 0.56, 0.72, 0.86, 0.5, 1], [0.2, 0.42, 0.5, 0.42, 0.5, 0.6, 0.2, 0.6], [0.52, 0, 0.76, 0, 0.54, 0.44, 0.31, 0.44]],
    P: [0.72, SL, [0.2, 0.81, 0.5, 0.81, 0.5, 1, 0.2, 1], [0.5, 0.38, 0.72, 0.54, 0.72, 0.86, 0.5, 1], [0.2, 0.38, 0.5, 0.38, 0.5, 0.57, 0.2, 0.57]],
    A: [0.84, [0, 0, 0.21, 0, 0.53, 1, 0.31, 1], [0.63, 0, 0.84, 0, 0.53, 1, 0.31, 1], [0.2, 0.2, 0.64, 0.2, 0.58, 0.37, 0.26, 0.37]],
    K: [0.79, SL, [0.2, 0.32, 0.76, 1, 0.5, 1, 0.2, 0.6], [0.54, 0, 0.79, 0, 0.42, 0.61, 0.28, 0.43]],
    'Ó': [0.8].concat(OO, [[0.34, 1.07, 0.52, 1.07, 0.72, 1.3, 0.48, 1.3]]), O: [0.8].concat(OO), 0: [0.8].concat(OO),
    W: [1.12, [0.2, 0, 0.4, 0, 0.21, 1, 0, 1], [0.2, 0, 0.4, 0, 0.65, 0.88, 0.47, 0.88], [0.72, 0, 0.92, 0, 0.65, 0.88, 0.47, 0.88], [0.72, 0, 0.92, 0, 1.12, 1, 0.91, 1]],
    M: [0.98, SL, [0.78, 0, 0.98, 0, 0.98, 1, 0.78, 1], [0.2, 0.62, 0.49, 0.18, 0.49, 0.54, 0.2, 1], [0.49, 0.18, 0.78, 0.62, 0.78, 1, 0.49, 0.54]],
    S: [0.74, [0, 0, 0.6, 0, 0.74, 0.19, 0, 0.19], [0.53, 0.19, 0.74, 0.19, 0.74, 0.44, 0.53, 0.44], [0, 0.56, 0.2, 0.41, 0.74, 0.41, 0.6, 0.6], [0, 0.56, 0.21, 0.56, 0.21, 0.81, 0, 0.81], [0, 0.81, 0.74, 0.81, 0.74, 1, 0.14, 1]],
    2: [0.74, [0, 0, 0.74, 0, 0.74, 0.19, 0, 0.19], [0, 0.19, 0.21, 0.19, 0.21, 0.44, 0, 0.44], [0, 0.41, 0.6, 0.41, 0.74, 0.6, 0.14, 0.6], [0.53, 0.56, 0.74, 0.56, 0.74, 0.81, 0.53, 0.81], [0, 0.81, 0.74, 0.81, 0.6, 1, 0, 1]],
    3: [0.74, [0, 0, 0.6, 0, 0.74, 0.19, 0, 0.19], [0.53, 0.19, 0.74, 0.19, 0.74, 0.44, 0.53, 0.44], [0.12, 0.41, 0.74, 0.41, 0.74, 0.6, 0.12, 0.6], [0.53, 0.56, 0.74, 0.56, 0.74, 0.81, 0.53, 0.81], [0, 0.81, 0.74, 0.81, 0.6, 1, 0, 1]],
    T: [0.74, [0.27, 0, 0.47, 0, 0.47, 0.81, 0.27, 0.81], [0, 0.81, 0.74, 0.81, 0.74, 1, 0, 1]], I: [0.2, SL], L: [0.64, SL, [0.2, 0, 0.64, 0, 0.64, 0.19, 0.2, 0.19]], H: [0.8, SL, [0.6, 0, 0.8, 0, 0.8, 1, 0.6, 1], [0.2, 0.41, 0.6, 0.41, 0.6, 0.6, 0.2, 0.6]],
    C: [0.78, OO[0], [0.56, 0, 0.78, 0.22, 0.61, 0.34, 0.5, 0.19], [0.61, 0.66, 0.78, 0.78, 0.56, 1, 0.5, 0.81], OO[4], OO[5], OO[6], OO[7]], Z: [0.74, [0, 0, 0.74, 0, 0.74, 0.19, 0, 0.19], [0, 0.19, 0.25, 0.19, 0.74, 0.81, 0.49, 0.81], [0, 0.81, 0.74, 0.81, 0.74, 1, 0, 1]],
    'Ę': [0.7, SL, [0.2, 0, 0.7, 0, 0.7, 0.19, 0.2, 0.19], [0.2, 0.41, 0.62, 0.41, 0.62, 0.59, 0.2, 0.59], [0.2, 0.81, 0.7, 0.81, 0.7, 1, 0.2, 1], [0.42, -0.2, 0.66, -0.2, 0.62, 0, 0.44, 0]], ' ': [0.3],
    D: [0.8, SL, [0.2, 0, 0.54, 0, 0.5, 0.19, 0.2, 0.19], [0.54, 0, 0.8, 0.26, 0.59, 0.33, 0.5, 0.19], [0.8, 0.26, 0.8, 0.74, 0.59, 0.67, 0.59, 0.33], [0.8, 0.74, 0.54, 1, 0.5, 0.81, 0.59, 0.67], [0.54, 1, 0.2, 1, 0.2, 0.81, 0.5, 0.81]],
    N: [0.86, SL, [0.66, 0, 0.86, 0, 0.86, 1, 0.66, 1], [0.2, 0.64, 0.66, 0, 0.66, 0.36, 0.2, 1]], E: [0.68, SL, [0.2, 0, 0.68, 0, 0.68, 0.19, 0.2, 0.19], [0.2, 0.41, 0.6, 0.41, 0.6, 0.59, 0.2, 0.59], [0.2, 0.81, 0.68, 0.81, 0.68, 1, 0.2, 1]],
    J: [0.58, [0.38, 0.19, 0.58, 0.19, 0.58, 1, 0.38, 1], [0, 0, 0.42, 0, 0.58, 0.19, 0, 0.19]], 'Ł': [0.68, [0.08, 0, 0.28, 0, 0.28, 1, 0.08, 1], [0.28, 0, 0.68, 0, 0.68, 0.19, 0.28, 0.19], [-0.06, 0.34, 0.46, 0.6, 0.46, 0.78, -0.06, 0.52]],
    B: [0.78, SL, [0.2, 0, 0.56, 0, 0.56, 0.19, 0.2, 0.19], [0.2, 0.41, 0.56, 0.41, 0.56, 0.59, 0.2, 0.59], [0.2, 0.81, 0.54, 0.81, 0.54, 1, 0.2, 1], [0.57, 0, 0.78, 0.15, 0.78, 0.42, 0.57, 0.53], [0.55, 0.49, 0.74, 0.6, 0.74, 0.86, 0.55, 1]], U: [0.8, OO[0], OO[1], OO[7], [0, 0.24, 0.21, 0.31, 0.21, 1, 0, 1], [0.59, 0.31, 0.8, 0.24, 0.8, 1, 0.59, 1]],
    X: [0.84, [0, 0, 0.24, 0, 0.84, 1, 0.6, 1], [0.6, 0, 0.84, 0, 0.24, 1, 0, 1]], Y: [0.84, [0.32, 0, 0.52, 0, 0.52, 0.42, 0.32, 0.42], [0.32, 0.36, 0.47, 0.5, 0.24, 1, 0, 1], [0.37, 0.5, 0.52, 0.36, 0.84, 1, 0.6, 1]], 'Ż': [0.74, [0, 0, 0.74, 0, 0.74, 0.19, 0, 0.19], [0, 0.19, 0.25, 0.19, 0.74, 0.81, 0.49, 0.81], [0, 0.81, 0.74, 0.81, 0.74, 1, 0, 1], [0.27, 1.08, 0.47, 1.08, 0.47, 1.27, 0.27, 1.27]],
    1: [0.44, [0.24, 0, 0.44, 0, 0.44, 1, 0.24, 1], [0, 0.62, 0.24, 0.78, 0.24, 1, 0, 0.82]], 9: [0.74, [0, 0, 0.6, 0, 0.74, 0.19, 0, 0.19], [0.53, 0.19, 0.74, 0.19, 0.74, 0.81, 0.53, 0.81], [0.14, 0.38, 0.53, 0.38, 0.53, 0.57, 0, 0.57], [0, 0.57, 0.21, 0.57, 0.21, 0.81, 0, 0.81], [0, 0.81, 0.74, 0.81, 0.6, 1, 0.14, 1]]
  };
  function szerNapisu(t) { var s = -0.16; t.split('').forEach(function (z) { s += BRYL[z][0] + 0.16; }); return s; }
  var LED = [['RKS RAKÓW', NIEB, '#ffffff', CZER], ['RADIO BLOK 101,7', '#15161c', '#7fe0ff'], ['KEBAB U WUJA 24H', '#ef7d22', '#ffffff'], ['OPONY U ZDZICHA', '#f3c12e', '#17181d'], ['KRZYWKOM KOMPUTERY', AZUR, '#ffffff'], ['MEBLE Z PALET', '#6b4a2c', '#ffe9bd'],
    ['CZERWONO-NIEBIESCY', CZER, '#ffffff', NIEB], ['SZMATEX', '#c2185b', '#ffffff'], ['PIEROGARNIA POD BLOKIEM', '#f4efe0', '#2f6f45'], ['ŻUCZEK: ZAWSZE BLISKO', '#e23b2a', '#ffffff'], ['MELISA NA NERWY', '#4c8f3a', '#ffffff'], ['DISCO KRZYWA 99,9', '#2a1240', '#ffe07a']];
  /* miejsca na płótnie 1024×512 */
  var M = {
    trawaA: [12, 12, 128, 128], trawaB: [164, 12, 128, 128], tablica: [304, 0, 176, 104], loze: [480, 0, 256, 60], gracz: [480, 60, 72, 72], geo: [554, 62, 64, 56], kabina: [624, 60, 96, 64], blacha: [720, 60, 48, 64], schody: [304, 104, 48, 48], szalik: [352, 104, 48, 14], konce: [976, 348, 48, 64], sektor: [352, 120, 128, 28], numery: [624, 126, 128, 14],
    krzesla: [768, 0, 256, 312], led: [0, 152, 512, 72], mur: [512, 208, 128, 64], pleksiA: [640, 208, 128, 64], pleksiB: [512, 272, 128, 64], pleksiW: [640, 272, 128, 64], parter: [0, 224, 512, 72], plotA: [0, 296, 256, 44], plotB: [256, 296, 256, 44],
    banery: [0, 340, 512, 90], szaliki: [0, 430, 464, 24], szyld: [0, 454, 256, 26], witamy: [256, 454, 256, 26], logo: [512, 336, 256, 64], przeslo: [768, 312, 144, 200], lampy: [912, 312, 96, 16], lampyT: [976, 332, 48, 16], drzwi: [912, 330, 64, 80], flaga: [912, 412, 60, 36], spod: [912, 450, 112, 62],
    kibice: [512, 402, 240, 30], glowy: [512, 434, 128, 12], ledW: [512, 450, 256, 48]
  };
  /* paleta jednolitych kolorów: [kolor, świecenie nocą] */
  var PAL = {
    linia: ['#ffffff', '#8f9a92'], neon: ['#ffffff', '#f4f7ff'], led: ['#f7f9fb', '#dfe6ee'], dach: ['#eef1f4', '#59606a'], bialy: ['#eceff2', '#3b4048'], beton: ['#c9cdd2', '#4c5056'], betonC: ['#979ca4', '#34373c'], stal: ['#b3b9c1', '#3c4047'], szary: ['#5a606a', '#1e2126'], czarny: ['#14161b', '#000000'], podium: ['#3c424c', '#0c0e11'],
    nieb: [NIEB, '#152c6c'], scian: [SCIANA, '#1c4387'], czer: [CZER, '#7a141c'], zolty: ['#f2c21a', '#6e580c'], kremJ: ['#fbf3da', '#48453c'], kremC: ['#d8ccab', '#3b382d'], cokol: ['#a39a86', '#26241f'], papa: ['#7d8288', '#0a0b0c'], toi: ['#2f7fc4', '#0c2236'], maszt: ['#c3c9d1', '#23262b'], azur: [AZUR, '#0d6f8c'], granat: ['#18244a', '#121b38']
  }, PALN = Object.keys(PAL);

  Czestochowa.dodaj({
    id: 'stadion', nazwa: 'Stadion Rakowa', pola: 2, widok: { x: OX, y: OY, r: 120 },
    bezSniegu: function (x, h) { return h < 122; }, // podgrzewana murawa i odśnieżone trybuny, śnieg leży tylko na dachu
    plan: function (B) {
      function blok(x, y, x2, y2, z) { B.mur(Math.min(x, x2), Math.min(y, y2), Math.abs(x2 - x), Math.abs(y2 - y), z); }
      TR.forEach(function (t) { // trybuny schodkami, żeby kamera i pociski znały prawdziwy skos; z przodu razem z bandami
        var g = glab(t), n = 3, i, U = uklad(t); for (i = 0; i < n; i++) { var a = U.m(0, i ? g * i / n : t.s === 'N' ? 0 : -5, 0), b = U.m(t.dl, g * (i + 1) / n, 0); blok(a[0], a[2], b[0], b[2], i && t.s === 'N' ? 150 : t.h + t.n * t.wz * (i + 0.7) / n); } // nad trybuną główną twardy dach
      });
      blok(NX, 1634, NX2, 1641, 126); blok(9706, 1611, 9894, 1634, 122); blok(9778, 1599, 9822, 1611, 24); blok(9742, 1599, 9778, 1611, 14); blok(9822, 1599, 9858, 1611, 14); blok(9432, 1806, 9437, 2080, 100);
      [[9530, 9736], [9864, 10070]].forEach(function (a) { blok(a[0], 2195, a[1], 2203.6, 44); }); PYLON.forEach(function (x, n) { blok(x, 2191, x + 13, 2204, 64); blok(n ? 9858 : 9737, 2138, n ? 9863 : 9742, 2191, 26); }); // pas z napisem, pylony i otwarte skrzydła bramy
      [[9712, 9772], [9828, 9888]].forEach(function (a) { blok(a[0], 1750, a[1], 1763, 19); }); blok(9783, 1744, 9817, 1756, 23);
      [[1836, 1846], [2066, 2078]].forEach(function (a) { blok(10086, a[0], 10090, a[1], 11); });
      [[BX - 13, BX - 11, BX - 13, BX], [BX2 + 11, BX2 + 13, BX2, BX2 + 13]].forEach(function (b) { blok(b[0], OY - 29, b[1], OY + 29, 21); [-29, 27].forEach(function (d) { blok(b[2], OY + d, b[3], OY + d + 2, 23); }); });
      MASZT.forEach(function (m) { B.mur(m[0] - 4, m[1] - 4, 8, 8, 262); });
      WIEZE.forEach(function (x) { [[2, 1603], [48, 1603], [2, 1624], [48, 1624]].forEach(function (p) { B.slup(x + p[0], p[1]); }); });
      /* ogrodzenie, kasy i brama dla kibiców od parkingu */
      blok(9297, 1693, 9396, 1697, 24); blok(9297, 1697, 9301, 2203, 24); blok(9301, 2199, 9530, 2203, 24); blok(10070, 2199, 10199, 2203, 24); blok(10199, 1752, 10203, 2203, 24);
      blok(9396, 1674, 9439, 1698, 30); B.slup(9442, 1694); B.slup(9497, 1694);
      blok(9374, 1716, 9398, 1764, 30); [0, 13, 26].forEach(function (d) { blok(9306, 2096 + d, 9317, 2107 + d, 23); });
      /* zwykłe latarnie stałyby przed napisami; świecą za nie lampy na pylonach i dwie po bokach */
      if (B.bezLamp) B.bezLamp(9560, 2205, 9990, 2235); PYLON.forEach(function (x) { B.lampa(x + 6.5, 2197, PI / 2, 3); }); B.lampa(9516, 2220, PI / 2); B.lampa(10084, 2220, PI / 2);
      B.lampa(9386, 1706, -2.2); B.lampa(9606, 1601, -PI / 2); B.lampa(9998, 1601, -PI / 2); B.lampa(9424, 2150, 2.6);
      /* parking od Limanowskiego i autokar drużyny */
      for (var i = 0; i < 3; i++) B.auto(9320 + i * 27, 1665, PI / 2); [9540, 9592, 10014, 10065].forEach(function (x) { B.auto(x, 1613, 0); }); B.auto(9370, 1614, 0, 'bus');
      DRZEWA.forEach(function (d) { B.drzewo(d[0], d[1], d[2], 'lisc', d[3]); }); [[9336, 1742], [9340, 1850], [9344, 2034], [9382, 2140], [9446, 2166]].forEach(function (d) { B.drzewo(d[0], d[1], B.z(33, 40), 'lisc', B.z(132, 168)); }); [[10187, 1880, 17], [10187, 2010, 17], [10172, 2104, 30], [10172, 2164, 30]].forEach(function (d) { B.drzewo(d[0], d[1], d[2], 'lisc', B.z(96, 126)); });
      [[9421, 1914], [9421, 1974], [9446, 1790]].forEach(function (p) { B.grat(p[0], p[1], 'lawka'); }); B.grat(9408, 1772, 'kosz'); B.grat(9430, 1706, 'kosz');
      B.bruk(9437, 1700, 9512, Q.y2); B.bruk(10088, 1700, 10140, Q.y2); B.bruk(9512, 1700, 10088, 1750); B.bruk(9512, 2136, 10088, Q.y2); B.bruk(Q.x, Q.y, Q.x2, 1701); B.bruk(9400, 1697, 9437, 2090); B.bruk(10088, 1700, Q.x2, 1750);
    },
    maluj: function (x, e, K) {
      var ja = this, i, j;
      function pr(X, Y, w, h, k, s) { x.fillStyle = k; x.fillRect(X, Y, w, h); if (s) { e.fillStyle = s; e.fillRect(X, Y, w, h); } }
      /* nocne światło z masztów: kopia koloru na płótno świecenia, przygaszona */
      function blask(m, moc) { e.save(); e.globalAlpha = moc; e.drawImage(x.canvas, ja.px + m[0], ja.py + m[1], m[2], m[3], m[0], m[1], m[2], m[3]); e.restore(); }
      /* tekst wpasowany w prostokąt; s = kolor świecenia, poch = pochylenie */
      function tekst(t, X, Y, w, h, k, s, max, poch) {
        [x, e].forEach(function (c, n) { if (n && !s) return; c.save(); c.font = '800 ' + (h * 1.34).toFixed(1) + 'px Barlow, "Arial Narrow", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; var m = c.measureText(t).width; c.translate(X + w / 2, Y + h * 0.97); c.transform(Math.min(max || 1.1, w / m), 0, -(poch || 0), 1, 0, 0); c.fillStyle = n ? s : k; c.fillText(t, 0, 0); c.restore(); });
      }
      function wielok(p, k) { x.fillStyle = k; x.beginPath(); for (var a = 0; a < p.length; a += 2) x[a ? 'lineTo' : 'moveTo'](p[a], p[a + 1]); x.fill(); }
      function bryly(t, X, Y, wys, k) { t.split('').forEach(function (z) { BRYL[z].slice(1).forEach(function (q) { wielok(q.map(function (v, n) { return n % 2 ? Y - v * wys : X + v * wys; }), k); }); X += (BRYL[z][0] + 0.16) * wys; }); }
      function szyba(X, Y, w, h, zap) { var g = x.createLinearGradient(X, Y, X + w * 0.7, Y + h); g.addColorStop(0, '#a9c3d8'); g.addColorStop(0.45, '#54708a'); g.addColorStop(1, '#2c3d50'); x.fillStyle = g; x.fillRect(X, Y, w, h); if (K.l() < zap) { e.fillStyle = K.l() < 0.7 ? '#ffd890' : '#fff0cf'; e.globalAlpha = K.z(0.6, 0.95); e.fillRect(X, Y, w, h); e.globalAlpha = 1; } }
      /* murawa w dwóch odcieniach; kafle zawijają się na brzegach */
      [['#58963a', M.trawaA, 12, 2600], ['#478230', M.trawaB, 12, 2600]].forEach(function (g) {
        var P = g[2], S = g[1][2], X = g[1][0] - P, Y = g[1][1] - P, W = S + 2 * P; x.save(); x.beginPath(); x.rect(X, Y, W, W); x.clip(); pr(X, Y, W, W, g[0]);
        for (i = 0; i < g[3]; i++) { var a = K.l() * S, b = K.l() * S, d = K.z(1.5, 4), q = K.l(); x.fillStyle = q < 0.45 ? 'rgba(20,60,10,' + K.z(0.05, 0.2).toFixed(2) + ')' : q < 0.9 ? 'rgba(190,230,120,' + K.z(0.04, 0.16).toFixed(2) + ')' : 'rgba(230,220,140,.12)'; for (var dx = -S; dx <= S; dx += S) for (var dy = -S; dy <= S; dy += S) { var U = X + P + a + dx, V = Y + P + b + dy; if (U > X - 2 && U < X + W + 1 && V > Y - 5 && V < Y + W + 1) x.fillRect(U, V, 1, d); } }
        x.restore(); blask([X, Y, W, W], 0.58);
      });
      /* krzesełka po 16 px: rzędy płótna niebieski, mozaika, czerwony i biały na litery; wyżej oparcie, niżej siedzisko i przejście */
      var KK = [['#c4202b', '#e24a4e', '#7e0f17'], ['#1e419c', '#3f69cc', '#0f2560'], ['#eceef1', '#ffffff', '#aeb4bd']];
      [0, 0.7, 1, 2].forEach(function (ile, j) {
        var Y = j * 52, X = 768, dlug = 0; pr(X, Y, 256, 32, '#262a31'); pr(X, Y + 32, 256, 20, '#8f949b');
        for (i = 0; i < 16; i++) {
          dlug += ile; var cz = ile === 1 || ile && K.l() < ile + (dlug > 1 ? 0.12 : -0.05); if (cz) dlug = 0; var k = KK[ile > 1 ? 2 : cz ? 0 : 1], a = X + i * 16, g = x.createLinearGradient(0, Y, 0, Y + 21); g.addColorStop(0, k[1]); g.addColorStop(0.3, k[0]); g.addColorStop(1, k[0]);
          x.fillStyle = g; x.beginPath(); x.moveTo(a + 1, Y + 21); x.lineTo(a + 1, Y + 5); x.quadraticCurveTo(a + 1, Y + 1, a + 5, Y + 1); x.lineTo(a + 11, Y + 1); x.quadraticCurveTo(a + 15, Y + 1, a + 15, Y + 5); x.lineTo(a + 15, Y + 21); x.fill();
          pr(a + 5, Y + 6, 6, 1.6, k[2]); pr(a + 13.4, Y + 4, 1.2, 16, k[2]); pr(a + 1, Y + 20, 14, 5, k[1]); pr(a + 1, Y + 24, 14, 2, k[2]); pr(a + 3, Y + 26, 2, 6, '#6f757e'); pr(a + 11, Y + 26, 2, 6, '#6f757e');
          pr(a + 1, Y + 33, 14, 10, k[0]); pr(a + 2, Y + 34, 12, 3, k[1]); pr(a + 1, Y + 42, 14, 1.4, k[2]);
        }
        pr(X, Y + 48, 256, 4, 'rgba(0,0,0,.28)'); for (i = 0; i < 90; i++) pr(X + K.l() * 256, Y + 44 + K.l() * 6, 2, 1, 'rgba(0,0,0,.14)');
      });
      /* ten sam rząd z kibicami, od podłogi po czubki głów (13,4 jednostki); między głowami widać nogi wyższego rzędu */
      [NIEB, CZER].forEach(function (tlo, n) {
        var X = 768, Y = 208 + n * 52, k = KK[1 - n]; pr(X, Y, 256, 52, n ? '#64131b' : '#13235a'); for (i = 0; i < 16; i++) { var a = X + i * 16, nogi = ['#27324c', '#17181e', '#39465e', '#3c362e'][Math.floor(K.l() * 4)]; pr(a + 2, Y, 5, 15, nogi); pr(a + 9, Y, 5, 15, nogi); pr(a + 1, Y + 19, 14, 21, k[0]); pr(a + 1, Y + 19, 14, 4, k[1]); pr(a + 1, Y + 40, 14, 4, k[1]); }
        for (i = 0; i < 16; i++) {
          if (K.l() < 0.13) continue; a = X + i * 16; var q = K.l(), ko = q < 0.42 ? CZER : q < 0.6 ? NIEB : q < 0.72 ? '#22252d' : q < 0.8 ? '#e9ebee' : q < 0.88 ? '#5d6c82' : q < 0.94 ? '#8d1520' : '#2f4f8f', wl = ['#2b2019', '#15130f', '#7d5c37', '#a39c92', CZER, NIEB][Math.floor(K.l() * 6)], sk = ['#e8b48c', '#d9a07a', '#eec4a0'][Math.floor(K.l() * 3)], dx = K.z(-0.8, 0.8), sp = ['#2a3550', '#1c1e24', '#3d4a63', '#4a4338'][Math.floor(K.l() * 4)];
          pr(a + 2, Y + 36, 5.4, 16, sp); pr(a + 8.6, Y + 36, 5.4, 16, sp); x.fillStyle = ko; x.beginPath(); x.moveTo(a + 1, Y + 39); x.lineTo(a + 1, Y + 17); x.quadraticCurveTo(a + 1.4, Y + 12, a + 6, Y + 11.4); x.lineTo(a + 10, Y + 11.4); x.quadraticCurveTo(a + 14.6, Y + 12, a + 15, Y + 17); x.lineTo(a + 15, Y + 39); x.fill();
          pr(a + 1, Y + 17, 2.6, 21, 'rgba(0,0,0,.2)'); pr(a + 12.4, Y + 17, 2.6, 21, 'rgba(0,0,0,.26)'); pr(a + 3, Y + 36, 4, 3, sk); pr(a + 9, Y + 36, 4, 3, sk); if (K.l() < 0.3 && ko === CZER) [4.4, 9].forEach(function (d) { pr(a + d, Y + 14, 2.6, 22, NIEB); });
          x.fillStyle = sk; x.beginPath(); x.arc(a + 8 + dx, Y + 6.6, 4.5, 0, 7); x.fill(); x.fillStyle = wl; x.beginPath(); x.arc(a + 8 + dx, Y + 5.6, 4.7, PI, 0); x.fill(); pr(a + 5.8 + dx, Y + 6.8, 1.4, 1.4, '#2a211c'); pr(a + 9 + dx, Y + 6.8, 1.4, 1.4, '#2a211c');
          if (K.l() < 0.55) { var ks = ko === CZER ? NIEB : CZER; pr(a + 4, Y + 11, 8, 3.4, ks); pr(a + 6, Y + 11, 1.6, 3.4, '#fff'); pr(a + 9, Y + 11, 1.6, 3.4, '#fff'); pr(a + 4.4, Y + 14, 3, 9, ks); }
        }
      }); blask(M.krzesla, 0.4);
      /* stalowe schody */
      pr(304, 104, 48, 48, '#aeb5bd'); for (i = 0; i < 48; i += 4) pr(304 + i, 104, 1, 48, 'rgba(50,58,70,.25)'); for (i = 0; i < 4; i++) { pr(304, 104 + i * 12, 48, 2.4, '#eceff2'); pr(304, 111 + i * 12, 48, 5, 'rgba(20,24,30,.5)'); } blask(M.schody, 0.3);
      /* bandy przy linii: 4 w rzędzie, 128×24 */
      LED.forEach(function (b, n) { var X = n % 4 * 128, Y = 152 + (n >> 2) * 24; pr(X, Y, 128, 24, b[1]); if (b[3]) { pr(X, Y, 10, 24, b[3]); pr(X + 118, Y, 10, 24, b[3]); } tekst(b[0], X + 12, Y + 5, 104, 14, b[2]); }); blask(M.led, 0.85);
      ['SZMATEX', 'RADIO BLOK 101,7', 'ŻUCZEK', 'KRZYWKOM'].forEach(function (b, n) { var X = 512 + n % 2 * 128, Y = 450 + (n >> 1) * 24; pr(X, Y, 128, 24, '#1597d6'); tekst(b, X + 14, Y + 5, 100, 14, '#ffffff', null, 1.2, n % 2 ? 0 : 0.25); }); blask(M.ledW, 0.9);
      /* skarpa trybuny głównej: ciemna geowłóknina z jasnymi pasami */
      pr(554, 62, 64, 56, '#272b33'); for (i = 0; i < 160; i++) pr(554 + K.l() * 62, 62 + K.l() * 54, 2, 1, 'rgba(' + (i % 2 ? '255,255,255' : '0,0,0') + ',.05)'); pr(554, 88, 64, 1.6, '#8b9199'); [566, 598].forEach(function (a) { wielok([a, 62, a + 1.8, 62, a - 8, 118, a - 9.8, 118], '#8b9199'); }); blask(M.geo, 0.24);
      /* niebieska plandeka na ścianie i logotypy sponsorów */
      function plandeka(X, Y, w, h) { pr(X, Y, w, h, SCIANA); }
      plandeka(512, 208, 128, 64); for (i = 0; i < 16; i++) { var gg = x.createLinearGradient(512 + i * 8, 0, 520 + i * 8, 0); gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(0.5, 'rgba(' + (i % 2 ? '255,255,255' : '0,10,40') + ',' + K.z(0.02, 0.09).toFixed(2) + ')'); gg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gg; x.fillRect(512 + i * 8, 208, 8, 64); } pr(512, 208, 1.4, 64, 'rgba(0,10,40,.5)'); pr(513.4, 208, 1, 64, 'rgba(255,255,255,.25)'); pr(512, 208, 128, 2, 'rgba(255,255,255,.3)'); pr(512, 269, 128, 3, 'rgba(0,10,40,.35)'); for (i = 0; i < 8; i++) { pr(519 + i * 16, 211, 2, 2, '#dfe6f2'); pr(519 + i * 16, 265, 2, 2, '#dfe6f2'); } blask(M.mur, 0.42);
      plandeka(512, 336, 256, 64); pr(526, 340, 100, 24, '#ffffff'); tekst('ŻUCZEK', 532, 345, 88, 15, SCIANA, null, 1.3); tekst('SZMATEX', 648, 343, 112, 18, '#ffffff', null, 1.2, 0.28); tekst('RADIO BLOK', 520, 376, 112, 17, '#ffffff', null, 1.1); tekst('DISCO KRZYWA', 648, 377, 112, 15, '#ffffff', null, 1.1, 0.2); blask([512, 336, 256, 64], 0.42);
      /* ogrodzenie z betonowych płyt, pomalowane w barwy */
      [[M.plotA, CZER, NIEB], [M.plotB, NIEB, CZER]].forEach(function (m, n) {
        var X = m[0][0], Y = m[0][1]; pr(X, Y, 256, 44, m[1]); wielok([X + 128, Y, X + 256, Y, X + 256, Y + 44, X + 106, Y + 44], m[2]); wielok([X + 120, Y, X + 126, Y, X + 104, Y + 44, X + 98, Y + 44], '#ffffff');
        if (n) { tekst('MISTRZ POLSKI', X + 6, Y + 14, 90, 17, '#ffffff'); tekst('2023', X + 140, Y + 8, 96, 28, '#ffffff', null, 1.3); } else { bryly('RAKÓW', X + 8, Y + 34, 18, '#ffffff'); tekst('CZĘSTOCHOWA', X + 136, Y + 13, 112, 18, '#ffffff'); }
        for (j = 1; j < 4; j++) pr(X, Y + j * 11, 256, 1.2, 'rgba(0,0,0,.2)'); for (i = 0; i <= 256; i += 32) pr(X + i - 1.5, Y, 3, 44, 'rgba(0,0,0,.24)'); pr(X, Y, 256, 2.4, 'rgba(255,255,255,.4)'); pr(X, Y + 38, 256, 6, 'rgba(0,0,0,.26)'); for (i = 0; i < 50; i++) pr(X + K.l() * 244, Y + K.z(24, 40), K.z(3, 12), K.z(1, 3), 'rgba(30,25,20,' + K.z(0.04, 0.16).toFixed(2) + ')');
      }); blask([0, 296, 512, 44], 0.14);
      /* flagi kibiców na barierkach: 2 w rzędzie, 256×30 */
      [['CZERWONO-NIEBIESCY', CZER, '#fff', NIEB], ['RKS RAKÓW 1921', CZER, '#fff', NIEB], ['DZIELNICA RAKÓW', '#15161a', '#fff', '#fff'], ['MEDALIKI', CZER, '#fff', NIEB], ['KRZYWIAK NA WYJEŹDZIE', '#e6c22f', '#1f3a24', '#3f7a4a'], ['CAŁE MIASTO Z WAMI', NIEB, '#fff', CZER]].forEach(function (b, n) { var X = n % 2 * 256, Y = 340 + (n >> 1) * 30; pr(X, Y, 256, 30, b[1]); pr(X, Y + 1, 256, 3, b[3]); pr(X, Y + 26, 256, 3, b[3]); tekst(b[0], X + 10, Y + 7, 236, 16, b[2]); for (i = 0; i < 12; i++) pr(X + K.l() * 246, Y, K.z(3, 9), 30, 'rgba(0,0,0,.07)'); }); blask(M.banery, 0.4);
      /* ekran z wynikiem: jasny, z czerwonymi narożnikami; trwa przerwa */
      pr(304, 0, 176, 104, '#10131a'); pr(308, 4, 168, 96, '#f8f4f5'); wielok([308, 4, 366, 4, 308, 40], CZER); wielok([476, 4, 418, 4, 476, 40], CZER); [[324, CZER, NIEB], [430, '#e6c22f', '#3f7a4a']].forEach(function (t) { x.save(); x.beginPath(); x.moveTo(t[0], 34); x.lineTo(t[0] + 30, 34); x.lineTo(t[0] + 30, 54); x.quadraticCurveTo(t[0] + 28, 66, t[0] + 15, 72); x.quadraticCurveTo(t[0] + 2, 66, t[0], 54); x.clip(); pr(t[0], 30, 15, 44, t[1]); pr(t[0] + 15, 30, 15, 44, t[2]); x.restore(); });
      tekst('PRZERWA', 364, 13, 56, 12, CZER, null, 1.2); tekst('2 : 0', 360, 36, 64, 32, '#1a1d26', null, 1.2); tekst('RAKÓW', 312, 80, 60, 13, '#1a1d26'); tekst('KRZYWIAK', 408, 80, 66, 13, '#1a1d26'); blask(M.tablica, 0.85);
      /* loże: szyby, w środku goście i ciepłe światło */
      pr(480, 0, 256, 60, '#232932'); for (i = 0; i < 8; i++) { var lx = 480 + i * 32; szyba(lx + 2, 4, 28, 44, 1); for (j = 0; j < 3; j++) { var gx = lx + 6 + j * 9 + K.z(-1, 1), gy = K.z(26, 32); x.fillStyle = 'rgba(18,22,30,.8)'; x.beginPath(); x.arc(gx, gy, 2.6, 0, 7); x.fill(); x.fillRect(gx - 3.4, gy + 3, 6.8, 20); e.fillStyle = 'rgba(20,14,8,.85)'; e.fillRect(gx - 3.4, gy, 6.8, 22); } pr(lx, 0, 2, 60, '#eef1f4'); } pr(480, 0, 256, 4, '#eef1f4'); pr(480, 48, 256, 12, '#dfe3e8', '#33373d');
      /* kabina kamer telewizyjnych: jasna blacha, otwarty przód, operatorzy z kamerami */
      pr(624, 60, 96, 64, '#dfe2e4', '#24282e'); pr(629, 66, 86, 47, '#1c2129', '#31343a'); pr(629, 66, 86, 5, '#0f1217'); [[648, 81], [690, 79]].forEach(function (p, n) { x.fillStyle = '#c99a78'; x.beginPath(); x.arc(p[0], p[1], 4.4, 0, 7); x.fill(); pr(p[0] - 4.4, p[1] - 4.6, 8.8, 4, '#1a1c22'); pr(p[0] - 6, p[1] + 4, 12, 28, n ? '#2d5fa8' : '#3a4250'); pr(p[0] + 7, p[1] + 3, 14, 8, '#5b636e'); pr(p[0] + 19, p[1] + 4, 4, 6, '#0c0e12'); pr(p[0] + 13, p[1] + 11, 2, 22, '#5b636e'); }); [96, 104].forEach(function (y) { pr(629, y, 86, 1.8, '#dfe3e8'); }); for (i = 0; i < 5; i++) pr(629 + i * 21.1, 96, 1.8, 17, '#dfe3e8'); for (i = 0; i < 96; i += 6) pr(624 + i, 113, 1, 11, 'rgba(40,48,60,.18)');
      /* blacha trapezowa, szalik, szyldy, pas nad boiskiem, numery sektorów, spód dachu z płatwiami */
      pr(720, 60, 48, 64, '#c9ced4'); for (i = 0; i < 48; i += 8) { pr(720 + i, 60, 3, 64, '#aab1ba'); pr(723 + i, 60, 1.4, 64, '#e9edf1'); } blask(M.blacha, 0.3);
      pr(352, 104, 48, 14, CZER, '#6b1118'); [6, 18, 30, 42].forEach(function (a, n) { pr(352 + a, 104, 4, 14, n % 2 ? '#ffffff' : NIEB); }); pr(352, 120, 128, 28, '#e6c22f', '#5c4d12'); pr(352, 120, 128, 3, '#3f7a4a'); pr(352, 145, 128, 3, '#3f7a4a'); tekst('SEKTOR GOŚCI', 360, 127, 112, 15, '#1f3a24', '#000000');
      ['A2', 'A4', 'A9', 'A11'].forEach(function (b, n) { pr(624 + n * 32, 126, 32, 14, '#f3f5f7', '#6a6f76'); tekst(b, 628 + n * 32, 128, 24, 10, '#16181d', '#0a0a0c'); });
      pr(0, 454, 512, 26, SCIANA, '#1a3e80'); tekst('MIEJSKI STADION PIŁKARSKI', 8, 459, 240, 16, '#ffffff', '#ffffff'); tekst('WITAMY NA RAKOWIE', 272, 459, 224, 16, '#ffffff', '#ffffff', 1.5);
      [['RKS RAKÓW', CZER, NIEB], ['CZĘSTOCHOWA', NIEB, CZER]].forEach(function (b, n) { var X = n * 232; pr(X, 430, 232, 24, b[1]); [0, 226].forEach(function (d) { pr(X + d, 430, 6, 24, '#e9ebee'); for (i = 0; i < 8; i++) pr(X + d, 431.6 + i * 3, 6, 1.2, '#7b828c'); }); [8, 18, 28, 196, 206, 216].forEach(function (d, k) { pr(X + d, 430, 7, 24, k % 3 === 1 ? '#ffffff' : b[2]); }); pr(X + 38, 431.6, 155, 1.6, '#ffffff'); pr(X + 38, 450.8, 155, 1.6, '#ffffff'); tekst(b[0], X + 42, 435.4, 147, 13.6, '#ffffff', null, 1.3); }); blask(M.szaliki, 0.5);
      pr(912, 450, 112, 62, '#353d49'); for (i = 0; i < 112; i += 7) { pr(912 + i, 450, 2.4, 62, '#272d37'); pr(914.4 + i, 450, 1, 62, '#4a5462'); } [457, 473, 489, 505].forEach(function (y) { pr(912, y, 112, 2, '#7f8a97'); pr(912, y + 2, 112, 2, 'rgba(10,14,20,.45)'); }); blask(M.spod, 0.42); [930, 986].forEach(function (a) { pr(a, 480, 20, 4, '#ffffff', '#ffffff'); });
      /* piłkarz na muralu przy kasach: biała sylwetka na czerwonym tle; końce szalika z frędzlami */
      pr(480, 60, 72, 72, CZER, '#7a141c'); [x, e].forEach(function (c, n) {
        function kr(p, g) { c.lineWidth = g; c.beginPath(); for (var a = 0; a < p.length; a += 2) c[a ? 'lineTo' : 'moveTo'](480 + p[a], 60 + p[a + 1]); c.stroke(); } function kolo(X, Y, r, k) { c.fillStyle = k; c.beginPath(); c.arc(480 + X, 60 + Y, r, 0, 7); c.fill(); }
        c.save(); c.strokeStyle = n ? '#8f9a92' : '#ffffff'; c.lineCap = c.lineJoin = 'round'; kr([31, 20, 27, 38], 11); kr([28, 20, 17, 27, 9, 21], 4.6); kr([33, 20, 44, 27, 52, 22], 4.6); kr([25, 40, 21, 53, 11, 65], 6.4); kr([11, 65, 6, 62], 4.6); kr([28, 40, 40, 47, 54, 44], 6.6); kr([54, 44, 59, 39], 5); kolo(35, 10, 5.4, c.strokeStyle); kolo(63, 53, 6, c.strokeStyle); kolo(63, 53, 2.2, n ? '#000000' : '#20242c'); [0, 1, 2, 3, 4].forEach(function (a) { kolo(63 + Math.cos(a * 1.257 + 0.3) * 5, 53 + Math.sin(a * 1.257 + 0.3) * 5, 1.2, n ? '#000000' : '#20242c'); }); c.restore();
      });
      pr(976, 348, 48, 64, NIEB); pr(976, 348, 9, 64, '#e9ebee'); for (i = 0; i < 16; i++) pr(976, 350 + i * 4, 9, 1.6, '#6f7782'); [[985, 9, CZER], [994, 4, '#ffffff'], [998, 9, CZER], [1007, 4, '#ffffff'], [1011, 7, CZER]].forEach(function (b) { pr(b[0], 348, b[1], 64, b[2]); }); blask(M.konce, 0.42);
      /* ławka rezerwowych: pleksi z czerwonymi obręczami, na zewnątrz niebieski napis, w środku krzesełka */
      [[M.pleksiA, 'GOSPODARZE'], [M.pleksiB, 'GOŚCIE'], [M.pleksiW, '']].forEach(function (m, n) {
        var X = m[0][0], Y = m[0][1], g = x.createLinearGradient(0, Y, 0, Y + 64); g.addColorStop(0, '#eef4f7'); g.addColorStop(0.35, '#b9cad3'); g.addColorStop(0.6, '#e4edf1'); g.addColorStop(1, '#93a7b2'); x.fillStyle = g; x.fillRect(X, Y, 128, 64); for (i = 0; i < 14; i++) pr(X + K.l() * 120, Y, K.z(1, 6), 64, 'rgba(255,255,255,' + K.z(0.05, 0.3).toFixed(2) + ')');
        if (m[1]) tekst(m[1], X + 12, Y + 20, 104, 20, '#1f4fc0', null, 1.3); else for (i = 0; i < 8; i++) { pr(X + 4 + i * 15.4, Y + 34, 12.4, 17, '#1e419c'); pr(X + 4 + i * 15.4, Y + 34, 12.4, 4, '#3f69cc'); pr(X + 4 + i * 15.4, Y + 51, 12.4, 5, '#16306f'); }
        [0, 31, 62.5, 94, 125].forEach(function (a) { pr(X + a, Y, 3, 64, '#d8343c'); }); pr(X, Y, 128, 3, '#d8343c'); pr(X, Y + 61, 128, 3, '#8d2026');
      }); blask([512, 272, 256, 64], 0.36); blask(M.pleksiA, 0.36);
      /* kontenery pod trybuną od ulicy, po 128 px: kołowroty, grill, sklep kibica, kasy; u góry szyld */
      [['WEJŚCIE NA TRYBUNY', '#eef1f4', NIEB, '#c7ccd3'], ['KIEŁBASKI Z RUSZTU', CZER, '#ffffff', '#e8eaed'], ['SKLEP KIBICA', '#eef1f4', CZER, NIEB], ['KASY BILETOWE', NIEB, '#ffffff', '#e8eaed']].forEach(function (b, n) {
        var X = n * 128; pr(X, 224, 128, 72, b[3], n === 2 ? '#0d1a40' : '#24272b'); for (i = 0; i < 128; i += 6) { pr(X + i, 239, 2, 57, 'rgba(20,28,44,.13)'); pr(X + i + 2, 239, 1, 57, 'rgba(255,255,255,.3)'); } pr(X, 224, 128, 15, b[1], b[1] === CZER ? '#8a1820' : b[1] === NIEB ? '#1c3a88' : '#8f959c'); pr(X, 239, 128, 2.4, 'rgba(0,0,0,.3)'); tekst(b[0], X + 9, 227, 110, 9.4, b[2], b[1] === '#eef1f4' ? '#1a1c22' : '#ffffff', 1.25);
      });
      pr(8, 243, 112, 53, '#14181f', '#0b0d10'); for (i = 0; i < 4; i++) { var kx = 12 + i * 27; pr(kx, 244, 23, 52, '#232a34', '#1a1e24'); pr(kx + 1, 246, 21, 3, i % 2 ? '#d8343c' : '#39c46a', i % 2 ? '#ff4a50' : '#4dff8a'); for (j = 0; j < 5; j++) { pr(kx + 1, 253 + j * 8.6, 11, 2.4, '#c8ced6'); pr(kx + 13, 257 + j * 8.6, 9, 2, '#9aa2ac'); } pr(kx + 11, 250, 2.6, 46, '#e6eaee'); pr(kx + 22, 243, 5, 53, '#aeb6c0', '#2b2f35'); pr(kx + 22, 243, 1.4, 53, '#e3e7ec'); }
      pr(136, 246, 78, 27, '#2a2119'); e.fillStyle = '#c98a3a'; e.fillRect(136, 246, 78, 27); pr(140, 250, 30, 14, '#3a3f46', '#5a4a3a'); for (i = 0; i < 6; i++) pr(143 + i * 4.4, 258, 3, 6, '#b5502c', '#8a3418'); [[180, 0], [198, 1]].forEach(function (p) { x.fillStyle = e.fillStyle = '#d9a47c'; [x, e].forEach(function (c) { c.beginPath(); c.arc(p[0] + 4, 255, 4, 0, 7); c.fill(); }); pr(p[0] - 0.5, 249.6, 9, 3.6, '#ffffff', '#e8e8e8'); pr(p[0] - 2, 259, 12, 14, p[1] ? '#ffffff' : CZER, p[1] ? '#c9c9c9' : '#8a1820'); }); for (i = 0; i < 10; i++) wielok([136 + i * 7.8, 241, 143.8 + i * 7.8, 241, 143.8 + i * 7.8, 248, 139.9 + i * 7.8, 251, 136 + i * 7.8, 248], i % 2 ? '#ffffff' : CZER); pr(133, 273, 84, 4, '#8a6a42', '#4a3820'); pr(222, 244, 28, 40, '#22272f', '#3a3f48'); tekst('KIEŁBASA', 224, 248, 24, 5, '#ffd23a', '#ffd23a'); ['ŻUREK 9', 'BUŁA 12', 'HERBATA 6'].forEach(function (b, n) { tekst(b, 224, 257 + n * 8, 24, 4.6, '#ffffff', '#ffffff'); });
      szyba(262, 244, 84, 44, 1); for (i = 0; i < 5; i++) { var sx = 266 + i * 16; pr(sx + 1, 249, 11, 16, i % 2 ? CZER : NIEB); pr(sx - 1, 249, 15, 5, i % 2 ? CZER : NIEB); [2.6, 6.4].forEach(function (a) { pr(sx + 1 + a, 249, 2, 16, i % 2 ? NIEB : CZER); }); pr(sx, 270, 13, 4, i % 2 ? NIEB : CZER); pr(sx, 274, 13, 4, '#ffffff'); pr(sx, 278, 13, 4, i % 2 ? CZER : NIEB); } pr(262, 244, 84, 1.6, '#eef1f4'); pr(302, 244, 2, 44, '#eef1f4'); pr(352, 243, 28, 53, '#eef1f4', '#30343a'); szyba(356, 247, 20, 26, 1); pr(356, 277, 20, 15, '#cfd4da'); pr(375, 270, 2, 7, '#4a4f58');
      for (i = 0; i < 3; i++) { kx = 391 + i * 40; pr(kx - 1, 246, 35, 29, '#30363f'); szyba(kx + 1, 248, 31, 24, 1); x.fillStyle = 'rgba(16,20,28,.75)'; x.beginPath(); x.arc(kx + 17, 259, 4, 0, 7); x.fill(); x.fillRect(kx + 11, 263, 12, 9); pr(kx - 2, 273, 37, 4, '#aab1ba'); pr(kx + 11, 267, 11, 5, '#e9edf0'); pr(kx + 2, 249, 8, 8, NIEB, '#2b55b8'); tekst(String(i + 1), kx + 3, 250, 6, 6, '#fff', '#fff'); tekst(['18 zł', 'ULGI', 'KARNETY'][i], kx + 1, 281, 31, 5.4, NIEB); } pr(0, 292, 512, 4, 'rgba(0,0,0,.35)');
      /* przęsło budynku klubowego: kremowy tynk, dwa okna (drugi wariant z innymi zasłonami) */
      pr(768, 312, 144, 200, '#f2e8cb'); for (i = 0; i < 90; i++) pr(768 + K.l() * 126, 312 + K.l() * 190, K.z(6, 18), K.z(2, 6), K.ton(0.045)); blask(M.przeslo, 0.3);
      [0, 1].forEach(function (n) {
        var X = 768 + n * 72; [[340, 1 - n], [434, n]].forEach(function (o, k) {
          var Y = o[0], w = 44, h = 50, a = X + 14; pr(a - 5, Y - 5, w + 10, h + 9, '#f8f1de'); pr(a - 5, Y - 6, w + 10, 1.6, 'rgba(0,0,0,.18)'); pr(a - 7, Y + h + 2, w + 14, 5, '#d5caa8'); pr(a - 7, Y + h + 7, w + 14, 2, 'rgba(0,0,0,.25)'); pr(a, Y, w, h, '#ffffff'); [0, 1].forEach(function (s) { szyba(a + 3 + s * 20, Y + 3, 18, 13, 0); szyba(a + 3 + s * 20, Y + 19, 18, h - 22, 0); });
          if (o[1]) { [0, 1].forEach(function (s) { pr(a + 3 + s * 20, Y + 19, 18, h - 22, 'rgba(120,170,215,.75)'); }); } e.fillStyle = '#0a0d12'; e.fillRect(a, Y, w, h); if ((k + n) % 2) { e.fillStyle = '#ffd890'; e.globalAlpha = 0.85; [0, 1].forEach(function (s) { e.fillRect(a + 3 + s * 20, Y + 3, 18, 13); e.fillRect(a + 3 + s * 20, Y + 19, 18, h - 22); }); e.globalAlpha = 1; }
        }); pr(X, 414, 72, 5, '#f8f1de'); pr(X, 419, 72, 1.6, 'rgba(0,0,0,.2)');
      });
      /* drzwi budynku klubowego i lampy na maszcie (6 w rzędzie) */
      pr(912, 330, 64, 80, '#f4ecd6', '#3a3428'); pr(918, 334, 52, 76, NIEB, '#10204d'); szyba(922, 338, 44, 14, 1); [922, 946].forEach(function (a) { szyba(a, 357, 20, 34, 1); pr(a, 394, 20, 12, '#17327c'); }); pr(941, 376, 2, 10, '#e8ebef'); pr(945, 376, 2, 10, '#e8ebef');
      pr(912, 312, 96, 16, '#3d444f', '#8fa3bb'); for (i = 0; i < 6; i++) { x.fillStyle = '#aeb6c0'; x.fillRect(913 + i * 16, 313, 14, 14); x.fillStyle = '#fbfdff'; e.fillStyle = '#ffffff'; [x, e].forEach(function (c) { c.beginPath(); c.arc(920 + i * 16, 320, 6.2, 0, 7); c.fill(); }); x.fillStyle = '#d5dde6'; x.beginPath(); x.arc(920 + i * 16, 320, 3, 0, 7); x.fill(); }
      pr(976, 332, 48, 16, '#39404a', '#dfe9f8'); for (i = 0; i < 6; i++) { pr(977 + i * 8, 334, 6, 12, '#8d96a1', '#20262e'); pr(978 + i * 8, 335, 4, 3, '#b7bfc9'); pr(977 + i * 8, 342, 6, 1, '#5d6570'); }
      /* flaga klubowa: czerwień nad błękitem, z fałdami */
      pr(912, 412, 60, 18, CZER); pr(912, 430, 60, 18, NIEB); pr(912, 428.6, 60, 2.8, '#ffffff'); tekst('RKS', 926, 420, 32, 19, '#ffffff', null, 1.2); for (i = 0; i < 6; i++) { var gf = x.createLinearGradient(912 + i * 10, 0, 922 + i * 10, 0); gf.addColorStop(0, 'rgba(0,0,0,0)'); gf.addColorStop(0.5, i % 2 ? 'rgba(0,0,0,.2)' : 'rgba(255,255,255,.12)'); gf.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gf; x.fillRect(912 + i * 10, 412, 10, 36); } blask([912, 412, 60, 36], 0.3);
      /* kibice: przód postaci 24×30 (koszulka, szalik, ręce, spodnie) i głowy: twarz 12 px, bok 12 px, czubek 8 px */
      [[CZER, NIEB], [CZER, CZER], ['#23262f', CZER], [NIEB, CZER], ['#f1f2f4', CZER], [CZER, NIEB], ['#6f7f94', NIEB], ['#2b2f3a', NIEB], ['#e6c22f', '#3f7a4a'], ['#e8f03a', '#e8f03a']].forEach(function (k, n) {
        var X = 512 + n * 24, Y = 402, sp = ['#2a3550', '#1c1e24', '#3d4a63', '#4a4338'][n % 4]; pr(X, Y, 24, 30, sp); pr(X, Y, 24, 18, k[0]); if (n === 0 || n === 5) [4, 10, 16].forEach(function (a) { pr(X + a, Y + 3, 3.4, 15, NIEB); }); pr(X, Y + 3, 4, 14, 'rgba(0,0,0,.2)'); pr(X + 20, Y + 3, 4, 14, 'rgba(0,0,0,.2)'); pr(X, Y + 17, 4, 4, '#dba47c'); pr(X + 20, Y + 17, 4, 4, '#dba47c'); pr(X + 11.4, Y + 21, 1.4, 9, 'rgba(0,0,0,.35)');
        if (n < 8 && n !== 2) { pr(X + 7, Y, 10, 3.4, k[1]); pr(X + 9, Y, 2.4, 3.4, '#ffffff'); pr(X + 13, Y, 2.4, 3.4, '#ffffff'); pr(X + 8, Y + 3, 3.4, 9, k[1]); pr(X + 8, Y + 7, 3.4, 2, '#ffffff'); } if (n === 9) { pr(X, Y + 9, 24, 2.4, '#d8dde2'); pr(X + 11, Y, 2, 18, '#b9bf2c'); }
      }); blask(M.kibice, 0.42);
      [['#e8b48c', '#3a2a1e'], ['#d9a07a', '#1d1a18'], ['#eec4a0', '#8a6a42'], ['#e0ab86', '#b9b5ae']].forEach(function (k, n) { var X = 512 + n * 32, Y = 434; pr(X, Y, 12, 12, k[0]); pr(X, Y, 12, 3.6, k[1]); pr(X + 2.6, Y + 5, 2, 1.6, '#2a211c'); pr(X + 7.4, Y + 5, 2, 1.6, '#2a211c'); pr(X + 4, Y + 9, 4, 1, '#9a5a48'); pr(X + 12, Y, 12, 12, k[0]); pr(X + 12, Y, 12, 4, k[1]); pr(X + 12, Y, 6, 8.4, k[1]); pr(X + 24, Y, 8, 12, k[1]); }); blask(M.glowy, 0.42);
      PALN.forEach(function (n, i) { pr(i * 14, 484, 14, 14, PAL[n][0], PAL[n][1]); });
    },
    rysuj: function (R) {
      var T = this.T, i, j, G = [0, 1, 0], DO = [0, -1, 0], BIAL = '#ffffff';
      function t(m, a, b, c, d) { var q = M[m]; return R.tx(q[0] + (a || 0), q[1] + (b || 0), c || q[2], d || q[3]); }
      function P(n) { return R.tx(PALN.indexOf(n) * 14 + 3, 487, 8, 8); }
      function uv(k) { return typeof k === 'string' ? P(k) : k; }
      /* ściana od lewej do prawej (patrząc z zewnątrz), poziom w górę i w dół, skrzynka; uv: kawałek płótna albo nazwa z palety */
      function sc(x1, y1, x2, y2, h0, h1, w, k, k2) { R.quad([x1, h0, y1], [x2, h0, y2], [x2, h1, y2], [x1, h1, y1], [y1 - y2, 0, x2 - x1], k || BIAL, uv(w), k2); }
      function poz(x, y, x2, y2, h, w, k) { R.quad([x, h, y2], [x2, h, y2], [x2, h, y], [x, h, y], G, k || BIAL, uv(w)); } function spod(x, y, x2, y2, h, w, k) { R.quad([x, h, y], [x2, h, y], [x2, h, y2], [x, h, y2], DO, k || BIAL, uv(w)); }
      function skrz(x, y, h, w, d, g, p, k) { sc(x, y + d, x + w, y + d, h, h + g, p, k); sc(x + w, y, x, y, h, h + g, p, k); sc(x, y, x, y + d, h, h + g, p, k); sc(x + w, y + d, x + w, y, h, h + g, p, k); poz(x, y, x + w, y + d, h + g, p, k); if (h > 25) spod(x, y, x + w, y + d, h, p, k); }
      function skrzB(x, y, h, w, d, g, p) { sc(x, y, x, y + d, h, h + g, p); sc(x + w, y + d, x + w, y, h, h + g, p); poz(x, y, x + w, y + d, h + g, p); if (h > 25) spod(x, y, x + w, y + d, h, p); } // bez przodu i tyłu
      function dwa(a, b, c, d, n, w, k) { R.quad(a, b, c, d, n, k || BIAL, uv(w)); R.quad(a, b, c, d, [-n[0], -n[1], -n[2]], k || BIAL, uv(w)); }
      /* ostatnie czworokąty dostają inną normalną, żeby spód dachu i elewacja od północy nie były czarne */
      function jasniej(ile, x, y, z) { var N = T.n, l = Math.hypot(x, y, z), k = N.length - ile * 18; for (; k < N.length; k += 3) { N[k] = x / l; N[k + 1] = y / l; N[k + 2] = z / l; } }
      /* to samo dla wszystkiego, co od miejsca od patrzy w stronę f: normalne odchylone ku niebu */
      function kuNiebu(od, f, s) { for (var N = T.n, k = od, l; k < N.length; k += 3) if (N[k] * f[0] + N[k + 2] * f[2] > 0.45) { N[k] *= 0.6; N[k + 2] *= 0.6; N[k + 1] = N[k + 1] * 0.6 + (s || 0.8); l = Math.hypot(N[k], N[k + 1], N[k + 2]); N[k] /= l; N[k + 1] /= l; N[k + 2] /= l; } }
      /* pręt o kwadratowym przekroju między dwoma punktami, także pionowy; k: kolor albo nazwa z palety; tasma: płaski, widoczny z obu stron */
      function pret(x1, y1, h1, x2, y2, h2, g, k) {
        var d = [x2 - x1, h2 - h1, y2 - y1], l = Math.hypot(d[0], d[1], d[2]) || 1, p = Math.hypot(d[0], d[2]), a = p > l * 0.02 ? [-d[2] / p, 0, d[0] / p] : [1, 0, 0], w = k.charAt(0) === '#' ? null : P(k); d = d.map(function (v) { return v / l; });
        var b = [a[1] * d[2] - a[2] * d[1], a[2] * d[0] - a[0] * d[2], a[0] * d[1] - a[1] * d[0]]; [[a, b], [b, a]].forEach(function (c) { [1, -1].forEach(function (z) { var N = c[0], m = c[1]; function q(X, h, Y, t) { return [X + (N[0] * z + m[0] * t) * g, h + (N[1] * z + m[1] * t) * g, Y + (N[2] * z + m[2] * t) * g]; } R.quad(q(x1, h1, y1, -1), q(x1, h1, y1, 1), q(x2, h2, y2, 1), q(x2, h2, y2, -1), [N[0] * z, N[1] * z, N[2] * z], w ? BIAL : k, w); }); });
      }
      function tasma(x1, y1, h1, x2, y2, h2, g, k) { var p = Math.hypot(x2 - x1, y2 - y1), l = Math.hypot(p, h2 - h1), a = p ? (h2 - h1) / l * g / p : 0, b = p ? p / l * g : 0, dx = (x2 - x1) * a, dy = (y2 - y1) * a; if (!p) dx = g; dwa([x1 + dx, h1 - b, y1 + dy], [x2 + dx, h2 - b, y2 + dy], [x2 - dx, h2 + b, y2 - dy], [x1 - dx, h1 + b, y1 - dy], p ? [y2 - y1, 0, x1 - x2] : [0, 0, 1], k); }
      /* napis z wielokątów: O = środek podstawy, r = w prawo, n = przód, s = wysokość, w = kolor z palety, sk = odchylenie w głąb (skarpa), ku = kursywa */
      function napis(txt, O, r, n, s, w, sk, ku) {
        var X = -szerNapisu(txt) / 2; function pk(a, b) { a += b * (ku || 0); return [O[0] + r[0] * a * s, O[1] + b * s, O[2] + r[2] * a * s - b * s * (sk || 0)]; }
        txt.split('').forEach(function (z) {
          BRYL[z].slice(1).forEach(function (q) { var c = [0, 1, 2, 3].map(function (a) { return [X + q[a * 2], q[a * 2 + 1]]; }), sx = (c[0][0] + c[1][0] + c[2][0] + c[3][0]) / 4, sy = (c[0][1] + c[1][1] + c[2][1] + c[3][1]) / 4;
            var P4 = c.map(function (v) { return pk(v[0] + (v[0] > sx ? 0.012 : -0.012), v[1] + (v[1] > sy ? 0.012 : -0.012)); }); R.quad(P4[0], P4[1], P4[2], P4[3], n, BIAL, uv(w)); }); // na zakładkę, żeby na łączeniach nie było szpar
          X += BRYL[z][0] + 0.16;
        });
      }
      /* flaga na maszcie, trzy załamania na wietrze od zachodu; napis czytelny z obu stron */
      function flaga(x, y, h0, h1, w, g) { pret(x, y, h0, x, y, h1 + 1, 0.7, '#dfe3e8'); [[0, 0, 0], [0.34, 1.9, -0.8], [0.68, -1.7, -2.2], [1, 1.1, -3]].forEach(function (b, n, T) { if (!n) return; var a = T[n - 1]; var p = [[x + a[0] * w, h1 - g + a[2], y + a[1]], [x + b[0] * w, h1 - g + b[2], y + b[1]], [x + b[0] * w, h1 + b[2], y + b[1]], [x + a[0] * w, h1 + a[2], y + a[1]]], q = t('flaga', (1 - b[0]) * 60, 0, (b[0] - a[0]) * 60, 36);
        R.quad(p[0], p[1], p[2], p[3], [0, 0, 1], BIAL, t('flaga', a[0] * 60, 0, (b[0] - a[0]) * 60, 36)); R.quad(p[0], p[1], p[2], p[3], [0, 0, -1], BIAL, [q[2], q[1], q[0], q[3]]); }); }

      /* ---------- ziemia dookoła ---------- */
      var ZK = KRAW + 0.3; R.ziemia(Q.x, Q.y, Q.x2, 1700, ZK, '#73777d', R.ASF); [[9437, 1700, 9512, Q.y2], [10088, 1750, 10140, Q.y2], [9512, 1700, NX2, 1750], [9512, 2136, 9744, Q.y2], [9856, 2136, 10088, Q.y2], [9400, 1697, 9437, 2090]].forEach(function (z) { R.ziemia(z[0], z[1], z[2], z[3], ZK, '#a3a5a6', R.KOSTKA); }); R.ziemia(9744, 2136, 9856, Q.y2, ZK, '#7d8188', R.ASF); R.ziemia(NX2, 1700, Q.x2, 1750, ZK, '#73777d', R.ASF); R.ziemia(NX2, 1746, 10140, 1766, ZK + 0.2, '#73777d', R.ASF); [[Q.x2, Q.y, Q.x, Q.y], [Q.x, Q.y, Q.x, 1700], [Q.x2, 1750, Q.x2, Q.y], [9437, Q.y2, 10140, Q.y2]].forEach(function (b) { sc(b[0], b[1], b[2], b[3], KRAW, ZK, 'betonC'); });
      R.ziemia(9708, 1597, 9892, 1612, ZK + 0.2, '#b9b2a2', R.KOSTKA); for (i = 0; i < 4; i++) R.linia(9305.7 + i * 27, 1640, 1.6, 50, '#e8e8e2', ZK + 0.2); [9515, 9566, 9617, 9989, 10039.5, 10090].forEach(function (x) { R.linia(x - 0.8, 1600, 1.6, 26, '#e8e8e2', ZK + 0.2); }); [1599, 1630].forEach(function (y) { R.linia(9304, y, 132, 1.8, '#e8e8e2', ZK + 0.2); }); [9746, 9852.6].forEach(function (x) { R.linia(x, 2137, 1.4, 66, '#e8e8e2', ZK + 0.2); });

      /* ---------- murawa, pobocze ze sztucznej trawy, linie i bramki ---------- */
      (function () {
        var nx = 18, ny = 12, w = (BX2 - BX) / nx, h = (BY2 - BY) / ny, z1 = KRAW + 0.5, L = 2, KO = 47; function lin(x, y, x2, y2) { poz(x, y, x2, y2, z1, 'linia'); }
        for (i = 0; i < nx; i++) for (j = 0; j < ny; j++) { var v = t(i % 2 ? 'trawaB' : 'trawaA'), x = BX + i * w, y = BY + j * h; if (R.l() < 0.5) v = [v[2], v[1], v[0], v[3]]; if (R.l() < 0.5) v = [v[0], v[3], v[2], v[1]]; poz(x, y, x + w, y + h, Z0, v, R.mn([1, 1, 1], R.z(0.95, 1))); }
        /* pobocze: ta sama trawa, tylko wyższa i ciemniejsza */
        function brzeg(x, y, x2, y2, a, b) { var v = t(R.l() < 0.5 ? 'trawaA' : 'trawaB', R.l() * (128 - a), R.l() * (128 - b), a, b); if (R.l() < 0.5) v = [v[2], v[1], v[0], v[3]]; poz(x, y, x2, y2, Z0, v, R.mn([0.8, 0.86, 0.74], R.z(0.93, 1.04))); }
        for (i = 0; i < 18; i++) { brzeg(9512 + i * 32, 1750, 9544 + i * 32, BY, 128, 72); brzeg(9512 + i * 32, BY2, 9544 + i * 32, 2136, 128, 72); } for (i = 0; i < 10; i++) { brzeg(9512, BY + i * 35, BX, BY + (i + 1) * 35, 66, 128); brzeg(BX2, BY + i * 35, 10088, BY + (i + 1) * 35, 66, 128); }
        lin(BX, BY, BX2, BY + L); lin(BX, BY2 - L, BX2, BY2); lin(BX, BY, BX + L, BY2); lin(BX2 - L, BY, BX2, BY2); lin(OX - 1, BY, OX + 1, BY2);
        [[BX, 1], [BX2, -1]].forEach(function (b) { [[85, 104], [28, 47]].forEach(function (p) { var a = b[0], c = b[0] + b[1] * p[0], x0 = Math.min(a, c), x1 = Math.max(a, c); lin(x0, OY - p[1], x1, OY - p[1] + L); lin(x0, OY + p[1] - L, x1, OY + p[1]); lin(c - 1, OY - p[1], c + 1, OY + p[1]); }); luk(b[0] + b[1] * 57, OY, KO, b[1] > 0 ? -0.93 : PI - 0.93, 1.86, 10); kolo(b[0] + b[1] * 57, OY, 2.4, 8); });
        luk(OX, OY, KO, 0, 6.2832, 36); kolo(OX, OY, 2.6, 8); [[BX, BY, 0], [BX2, BY, 1], [BX2, BY2, 2], [BX, BY2, 3]].forEach(function (c) { luk(c[0], c[1], 7, c[2] * PI / 2, PI / 2, 4); });
        function luk(x, y, r, a, k, n) { for (var i = 0; i < n; i++) { var p = a + k * i / n, q = a + k * (i + 1) / n; R.quad([x + Math.cos(p) * r, z1, y + Math.sin(p) * r], [x + Math.cos(q) * r, z1, y + Math.sin(q) * r], [x + Math.cos(q) * (r - L), z1, y + Math.sin(q) * (r - L)], [x + Math.cos(p) * (r - L), z1, y + Math.sin(p) * (r - L)], G, BIAL, P('linia')); } }
        function kolo(x, y, r, n) { for (var i = 0; i < n; i += 2) { var p = 6.2832 * i / n, q = 6.2832 * (i + 1) / n, s = 6.2832 * (i + 2) / n; R.quad([x, z1, y], [x + Math.cos(p) * r, z1, y + Math.sin(p) * r], [x + Math.cos(q) * r, z1, y + Math.sin(q) * r], [x + Math.cos(s) * r, z1, y + Math.sin(s) * r], G, BIAL, P('linia')); } }
        [[0, 0.6, 1.25, 0.7], [0.7, 1.25, 1.5, 0.7], [1.4, 1.5, 1.25, 0.7], [2.1, 1.25, 0.5, 0.7]].forEach(function (p) { R.walec(OX + 1, OY, Z0 + p[0], p[1], p[2], p[3], 7, BIAL, null, P('linia')); }); // piłka
        [[BX, -1], [BX2, 1]].forEach(function (b) { // bramki z siatką z cienkich pasków
          var g = b[0], d = b[1], y0 = OY - 28, y1 = OY + 28, H = 23, T = 12; [y0, y1].forEach(function (y) { R.walec(g, y, 0, 0.9, 0.9, H + 0.8, 6, BIAL, null, P('neon')); }); pret(g, y0, H, g, y1, H, 0.9, BIAL);
          function nic(a, b) { var u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], pion = Math.abs(u[1]) > 4, n = pion ? [0, 0, 0.26] : [0, 0.26, 0]; dwa([a[0] - n[0], a[1] - n[1], a[2] - n[2]], [b[0] - n[0], b[1] - n[1], b[2] - n[2]], [b[0] + n[0], b[1] + n[1], b[2] + n[2]], [a[0] + n[0], a[1] + n[1], a[2] + n[2]], pion || Math.abs(u[2]) > 4 ? [1, 0, 0] : [0, 0, 1], 'linia'); }
          for (i = 0; i <= 10; i++) { var y = y0 + i * 5.6; nic([g + d * T, 1, y], [g + d * T * 0.55, H, y]); nic([g + d * T * 0.55, H, y], [g, H, y]); } for (i = 1; i < 5; i++) { nic([g + d * T * (1 - 0.45 * i / 5), H * i / 5, y0], [g + d * T * (1 - 0.45 * i / 5), H * i / 5, y1]); [y0, y1].forEach(function (y) { nic([g, H * i / 5, y], [g + d * T * (1 - 0.45 * i / 5), H * i / 5, y]); }); }
        });
        [[BX, BY], [BX2, BY], [BX2, BY2], [BX, BY2]].forEach(function (c, n) { R.cienkie(c[0], c[1]); R.walec(c[0], c[1], 0, 0.4, 0.4, 16, 5, '#f4f1ea'); R.wlasne(); dwa([c[0], 11, c[1]], [c[0] + 7, 11, c[1] - 2], [c[0] + 7, 15.6, c[1] - 2], [c[0], 15.6, c[1]], [0, 0, 1], n % 2 ? 'nieb' : 'czer'); });
      })();

      /* ---------- kibic: h = siedzenie albo podłoga, st = stoi, nr = strój, gw = głowa, tyl = widać go też od tyłu (-1: stoi pod dachem, więc bez czubka głowy) ---------- */
      function kibic(U, u, v, h, st, nr, gw, tyl) {
        var m = U.m, a = 1.7, b = 2.35, d = 1.15, w = 1.05, g = h + (st ? 14.3 : 6), T = g + 2.9, le = [-U.r[0], 0, -U.r[2]], ty = [-U.f[0], 0, -U.f[2]], pk = t('kibice', nr * 24, 0, 24, 30), pr = t('kibice', nr * 24 + 1, 2, 3, 13), tw = t('glowy', gw * 32, 0, 12, 12), bo = t('glowy', gw * 32 + 12, 0, 12, 12), wl = t('glowy', gw * 32 + 25, 1, 6, 10); function f(p, q, r, s, n, w) { R.quad(p, q, r, s, n, BIAL, w); }
        f(m(u - a, v - d, h), m(u + a, v - d, h), m(u + b, v - d, g), m(u - b, v - d, g), U.f, pk); f(m(u - a, v + d, h), m(u - a, v - d, h), m(u - b, v - d, g), m(u - b, v + d, g), le, pr); f(m(u + a, v - d, h), m(u + a, v + d, h), m(u + b, v + d, g), m(u + b, v - d, g), U.r, pr); if (!(tyl < 0)) f(m(u - b, v - d, g), m(u + b, v - d, g), m(u + b, v + d, g), m(u - b, v + d, g), G, pr);
        f(m(u - w, v - w, g), m(u + w, v - w, g), m(u + w, v - w, T), m(u - w, v - w, T), U.f, tw); f(m(u - w, v + w, g), m(u - w, v - w, g), m(u - w, v - w, T), m(u - w, v + w, T), le, bo); f(m(u + w, v - w, g), m(u + w, v + w, g), m(u + w, v + w, T), m(u + w, v - w, T), U.r, [bo[2], bo[1], bo[0], bo[3]]); if (!(tyl < 0)) f(m(u - w, v - w, T), m(u + w, v - w, T), m(u + w, v + w, T), m(u - w, v + w, T), G, wl);
        if (tyl > 0) { f(m(u + a, v + d, h), m(u - a, v + d, h), m(u - b, v + d, g), m(u + b, v + d, g), ty, pr); f(m(u + w, v + w, g), m(u - w, v + w, g), m(u - w, v + w, T), m(u + w, v + w, T), ty, wl); }
      }
      var UB = [0, 0, 1, 1, 2, 2, 3, 4, 5, 6, 7], UG = [8, 8, 8, 2, 6], UL = [0, 1, 1, 2, 3, 5, 7];

      /* ---------- trybuny ---------- */
      TR.forEach(function (o) {
        var U = uklad(o), m = U.m, D = glab(o), H = szczyt(o), WZ = o.wz, GR = o.g, KO = H - WZ + 8.4, r, s, u, lewo = [-U.r[0], 0, -U.r[2]], gl = o.s === 'N', st = o.s === 'W', gosc = o.s === 'E', su = 0, ile = o.sek.length - 1, pr, od = T.n.length, v0 = o.pom - 2;
        function q(u0, u1, v0, h0, v1, h1, n, k, w, k2) { R.quad(m(u0, v0, h0), m(u1, v0, h0), m(u1, v1, h1), m(u0, v1, h1), n, k || BIAL, uv(w), k2); }
        o.sek.forEach(function (w) { su += w[0] * KRZ; }); pr = (o.dl - su) / ile;
        /* wycinek krzesełek od losowego miejsca, czasem w odbiciu: rząd płótna, wysokość, ile krzesełek */
        function kr(Y, h, d) { var A = t('krzesla', Math.floor(R.l() * (17 - d)) * 16, Y, d * 16, h); return R.l() < 0.5 ? A : [A[2], A[1], A[0], A[3]]; }
        for (r = 0; r < o.n; r++) {
          var f = o.h + r * WZ, vb = v0 + (r - 1) * GR + 6.6, vs = v0 + r * GR + 3.6, kk = R.mn([1, 1, 1], gl ? [1, 0.98, 0.96][r] || 0.94 : 1); u = 0; if (!r) q(0, o.dl, gl ? 6 : 0, f, vs, f, G, null, 'beton');
          o.sek.forEach(function (w, no) { // sektory na zmianę czerwone i niebieskie, za bramką i od ulicy mozaika
            var n = w[0], b = u + n * KRZ, ba = gl || gosc ? no % 2 * 2 : 1, pelny = r && r < o.n - 1 && !gosc && (w[1] ? r === 1 || r > 10 && w[1] !== 'Ó' : gl || !st || r > 2); // pełny: cały rząd kibiców namalowany na jednym pasie
            if (r) q(u, b, vb, f, vs, f, G, kk, kr(ba * 52 + 32, 20, n));
            if (pelny) q(u, b, vs, f + (st ? 3.8 : 0), vs + 1, f + (st ? 17.2 : 13.4), U.f, kk, kr(208 + (gl ? no % 2 : Math.floor(R.l() * 2)) * 52, 50, n));
            if (pelny && !gl) q(u, b, vs + 1, f + (st ? 17.2 : 13.4), vs + GR, f + (st ? 16.6 : 12.8), G, R.mn([1, 1, 1], 0.9), kr(208 + Math.floor(R.l() * 2) * 52, 22, n)); // trybuny bez dachu widać z góry: głowy i ramiona także między rzędami
            else for (s = 0; s < n;) { var bi = biale(w, r, s), d = 1; while (s + d < n && biale(w, r, s + d) === bi) d++; q(u + s * KRZ, u + (s + d) * KRZ, vs, f, vs + 3, f + 8.4, U.f, kk, kr((bi ? 3 : ba) * 52, 32, d)); s += d; }
            /* kibice z krwi i kości: białe krzesełka zostają puste i nikt ich nie zasłania; za bramką stoi się i trzyma szaliki */
            var gest = pelny ? st ? 0.09 : 0 : gosc && (!no || no > 2) ? 0 : w[1] && r && r < o.n - 1 ? 0.24 : o.tlum;
            for (s = 0; s < n; s++) {
              if (R.l() > gest || biale(w, r, s) || biale(w, r + 1, s)) continue; var uk = u + (s + 0.5) * KRZ + R.z(-0.4, 0.4), vk = vs + (st ? R.z(-1.6, -0.9) : 0.2), hk = f + (st ? 0.3 : 4.4) + R.z(-0.4, 0.4); kibic(U, uk, vk, hk, st, R.jeden(gosc ? UG : w[1] ? UL : UB), Math.floor(R.l() * 4), gl ? -1 : st ? 0 : 1);
              if (st && R.l() < (pelny ? 0.8 : 0.2)) { [-1, 1].forEach(function (z) { R.quad(m(uk + z * 1.5, vk - 1.3, hk + 13.4), m(uk + z * 2.5, vk - 1.3, hk + 13.4), m(uk + z * 4.3, vk - 1.5, hk + 19), m(uk + z * 3.3, vk - 1.5, hk + 19), U.f, BIAL, t('glowy', 12 + 6, 6, 5, 5)); }); var vz = vk - 1.5 - s % 3 * 0.4; dwa(m(uk - 5.6, vz, hk + 18), m(uk + 5.6, vz, hk + 18), m(uk + 5.6, vz, hk + 20.4), m(uk - 5.6, vz, hk + 20.4), U.f, t('szaliki', R.l() < 0.5 ? 0 : 232, 0, 232, 24)); }
            }
            u = b + pr;
          });
        }
        /* schody między sektorami: po dwa rzędy na jeden skos */
        for (u = 0, s = 0; s < ile; s++) { u += o.sek[s][0] * KRZ; for (r = 0; r < o.n; r += 2) { var r2 = Math.min(o.n, r + 2), va = v0 + 6.6 - GR; q(u, u + pr, va + r * GR, o.h + r * WZ, Math.min(D, va + r2 * GR), o.h + r2 * WZ, G, null, t('schody', 0, 0, 48, (r2 - r) * 24)); } u += pr; }
        q(0, o.dl, v0 + o.n * GR - 0.6, KO, D, KO, G, null, 'stal');
        /* barierka z przodu z żółtymi bramkami */
        function rura(u0, u1, v, h, g) { dwa(m(u0, v, h - g), m(u1, v, h - g), m(u1, v, h + g), m(u0, v, h + g), U.f, 'stal'); } var vp = gl ? 6.4 : 0.6, np = Math.round(o.dl / 26); rura(0, o.dl, vp, o.h + 11, 0.7); if (o.s !== 'W') rura(0, o.dl, vp, o.h + 5.6, 0.45); for (i = 0; i <= np; i++) { var up = Math.min(o.dl - 0.6, Math.max(0.6, o.dl * i / np)); dwa(m(up - 0.6, vp, o.h), m(up + 0.6, vp, o.h), m(up + 0.6, vp, o.h + 11), m(up - 0.6, vp, o.h + 11), U.f, 'stal'); }
        (gl ? [113.9, 464.1] : o.s === 'W' ? [] : [o.dl * 0.5 - 5]).forEach(function (a) { [[a, a + 1.6, 0, 12], [a + 8.4, a + 10, 0, 12], [a, a + 10, 10.6, 12.2], [a, a + 10, 4.6, 6]].forEach(function (z) { dwa(m(z[0], vp - 0.4, o.h + z[2]), m(z[1], vp - 0.4, o.h + z[2]), m(z[1], vp - 0.4, o.h + z[3]), m(z[0], vp - 0.4, o.h + z[3]), U.f, 'zolty'); }); });
        /* policzki w barwach klubu */
        [[-0.4, lewo], [o.dl + 0.4, U.r]].forEach(function (w) { [w[1], [-w[1][0], 0, -w[1][2]]].forEach(function (n, i) { R.quad(m(w[0], gl ? 6 : 0, o.h - 5), m(w[0], D, H - 5), m(w[0], D, KO + 5.4), m(w[0], gl ? 6 : 0, o.h + 9), n, i ? '#d9dde3' : BIAL, P(w[0] < 0 ? 'nieb' : 'czer')); }); });
        if (gl) { [[0, lewo], [o.dl, U.r]].forEach(function (w) { R.quad(m(w[0], 0, 0), m(w[0], D, 0), m(w[0], D, H), m(w[0], 5, o.h), w[1], BIAL, t('blacha')); }); sc(NX - 0.6, 1648, NX - 0.6, 1700, 26, 34, t('banery', 0, 30, 256, 30)); sc(NX2 + 0.6, 1700, NX2 + 0.6, 1648, 26, 34, t('banery', 256, 60, 256, 30)); return; }
        q(0, o.dl, 0, 0, 0, o.h, U.f, null, 'szary'); if (!gosc) kuNiebu(od, U.f); q(0, o.dl, D - 1, H - 5, 2, o.h - 5, DO, null, 'podium');
        /* stalowy szkielet pod trybuną: słupy przy tylnej krawędzi, zastrzały i rygle */
        var nr = Math.round(o.dl / 40); if (o.s !== 'S') for (i = 0; i <= nr; i++) {
          var uu = 1.2 + (o.dl - 2.4) * i / nr, A = m(uu, D - 1.4, 0), B = m(uu, D * 0.5, 0); pret(A[0], A[2], 0, A[0], A[2], H + 8, 1.1, STAL); pret(B[0], B[2], 0, A[0], A[2], H - 6, 0.8, STAL);
          if (i < nr) { var u2 = 1.2 + (o.dl - 2.4) * (i + 1) / nr, E = m(u2, D - 1.4, 0); tasma(i % 2 ? A[0] : E[0], i % 2 ? A[2] : E[2], 2, i % 2 ? E[0] : A[0], i % 2 ? E[2] : A[2], H - 6, 0.7, 'stal'); }
        } else [0, o.dl].forEach(function (w) { [[0.36, 0.2], [0.62, 0.48], [0.62, 0.82]].forEach(function (z) { var A = m(w, D * z[1], 0), B = m(w, D * z[0], 0); pret(B[0], B[2], 0, A[0], A[2], o.h - 5 + (H - o.h) * z[1], 0.7, STAL); }); var C = m(w, D * 0.62, 0); pret(C[0], C[2], 0, C[0], C[2], o.h - 5 + (H - o.h) * 0.62, 0.8, STAL); });
      });

      /* ---------- niebieska ściana za bramką i flagi kibiców ---------- */
      var wsch = T.n.length; for (i = 0; i < 4; i++) { var ya = 2080 - i * 68.5, yb = ya - 68.5; sc(9437, ya, 9437, yb, 52, 100, t('mur')); sc(9434, yb, 9434, ya, 24, 100, t('mur')); sc(9508.6, ya, 9508.6, yb, 12.4, 23, t('banery', i % 2 * 256, (i >> 1) * 30, 256, 30)); } sc(9508.2, 1806, 9508.2, 2080, 12.4, 23, 'czer', '#8a8f98');
      poz(9434, 1806, 9437, 2080, 100, 'bialy'); sc(9434, 2080, 9437, 2080, 24, 100, 'scian'); sc(9437, 1806, 9434, 1806, 24, 100, 'scian');
      napis('RAKÓW', [9437.5, 68, OY], [0, 0, -1], [1, 0, 0], 23.5, 'neon'); napis('RAKÓW', [9433.4, 40, OY], [0, 0, 1], [-1, 0, 0], 38, 'neon'); [[2077, 0, 0], [1871, 1, 0]].forEach(function (a) { sc(9437.5, a[0], 9437.5, a[0] - 62, 72, 87.5, t('logo', a[1] * 128, a[2] * 32, 128, 32)); });
      kuNiebu(wsch, [1, 0, 0]); [1836, 1912, 1974, 2052].forEach(function (y, k) { flaga(9489 - k % 2 * 7.2, y, 22, 58 + k % 2 * 4, 25, 15); });
      sc(10092.2, 1897, 10092.2, 1949, 10.4, 20.6, t('banery', 0, 60, 256, 30)); sc(10141.8, 1977, 10141.8, 1935, 45.8, 55.2, t('sektor')); poz(10140.8, 1935, 10141.8, 1977, 55.2, 'bialy'); sc(10140.8, 1935, 10140.8, 1977, 45.8, 55.2, t('sektor')); // goście

      /* ---------- trybuny od 7 Kamienic: pod nimi wejścia, kasy i sklep, dalej mural z piłkarzem, na tylnej barierce szalik z nazwą ---------- */
      [[9530, 'RAKÓW CZĘSTOCHOWA', [-1, -1, 3, 0], '1921'], [9869, 'MISTRZ POLSKI 2023', [0, 2, -1, -1], 'RKS']].forEach(function (b, n) {
        var x = b[0], x2 = x + 201, w = 201 / 4, y = 2201, od = T.n.length; for (i = 0; i < 4; i++) { var a = x + i * w; if (b[2][i] >= 0) sc(a, y, a + w, y, 0, 28, t('parter', b[2][i] * 128, 0, 128, 72)); sc(a, 2203.5, a + w, 2203.5, 28, 44, t('mur')); }
        var k2 = t('konce'), mx = n ? x2 : x, mz = n ? -1 : 1, mg = t('gracz'); function mur(a, b2, c, d, w2) { var p = [[mx + mz * a, 0, y], [mx + mz * b2, 0, y], [mx + mz * c, 28, y], [mx + mz * d, 28, y]]; R.quad(p[0], p[1], p[2], p[3], [0, 0, 1], BIAL, uv(w2)); } mur(28, 40, 50, 28, 'czer'); mur(40, 44.5, 54.5, 50, 'bialy'); mur(44.5, 100.5, 100.5, 54.5, 'nieb'); mur(0, 28, 28, 0, mg); napis(b[3], [mx + mz * 74.6, 6.4, y + 0.3], [1, 0, 0], [0, 0, 1], n ? 15.4 : 14.2, 'neon');
        sc(x, 2203.8, x + 21, 2203.8, 29.6, 42.8, k2); sc(x2 - 21, 2203.8, x2, 2203.8, 29.6, 42.8, [k2[2], k2[1], k2[0], k2[3]]);
        [[x, -1], [x2, 1]].forEach(function (k) { var X = k[0], a = [X, 0, 2184], c = [X, 0, y], d = [X, 28.4, y], e = [X, 20.6, 2184]; R.quad(a, c, d, e, [k[1], 0, 0], BIAL, P('beton')); sc(X, k[1] < 0 ? 2201.4 : 2203.5, X, k[1] < 0 ? 2203.5 : 2201.4, 28, 44, 'scian'); });
        sc(x2, 2184, x, 2184, 0, 20.6, 'szary'); spod(x, y, x2, 2203.5, 28, 'neon'); poz(x, 2196.4, x2, 2201.4, 28.4, 'papa'); sc(x, 2196.5, x2, 2196.5, 28.4, 35.8, 'szary'); poz(x, 2201.4, x2, 2203.5, 44, 'bialy'); sc(x, 2203.8, x2, 2203.8, 28, 29.6, 'czer'); sc(x, 2203.8, x2, 2203.8, 42.8, 44, 'bialy');
        for (i = 0; i <= 4; i++) if (i % 4 === 0 || b[2][i - 1] >= 0 || b[2][i] >= 0) skrz(x + i * (w - 0.45), 2201.6, 0, 1.8, 1.6, 28, 'stal'); napis(b[1], [x + 100.5, 31.4, 2203.95], [1, 0, 0], [0, 0, 1], 8.8, 'neon'); kuNiebu(od, [0, 0, 1], 0.25);
        od = T.n.length; sc(x2, 2201.4, x, 2201.4, 28.4, 44, 'scian'); [0, 1, 2, 3].forEach(function (k) { sc(x + 41 + k * 50, 2201.2, x + 10 + k * 50, 2201.2, 35.8, 43.4, t('logo', (k + n) % 2 * 128, (k + n >> 1) % 2 * 32, 128, 32)); }); kuNiebu(od, [0, 0, -1]); [4, 40].forEach(function (d) { flaga(n ? x2 - d : x + d, 2202, 44, 96, 30, 18); });
      });

      /* ---------- brama: dwa pylony z pionowym napisem, nad przejazdem łuk jak wielki szalik i odsunięte skrzydła ---------- */
      PYLON.forEach(function (x, n) {
        var od = T.n.length; skrz(x, 2191, 0, 13, 12.6, 62, n ? 'czer' : 'nieb'); skrz(x + 1, 2192, 62, 11, 10.6, 3, 'neon'); skrz(x - 0.6, 2190.4, 65, 14.2, 13.4, 1.4, 'bialy'); 'RAKÓW'.split('').forEach(function (z, k) { napis(z, [x + 6.5, 49.6 - k * 11.6, 2203.9], [1, 0, 0], [0, 0, 1], 8.6, 'neon'); }); kuNiebu(od, [0, 0, 1], 0.25); kuNiebu(od, [0, 0, -1]);
        var X = n ? 9860.5 : 9739.5, p = 'stal'; [3, 24.6].forEach(function (h) { pret(X, 2138, h, X, 2191, h, 0.9, p); }); [2138.9, 2164].forEach(function (y) { pret(X, y, 0, X, y, 25.4, 0.9, p); }); for (i = 1; i < 11; i++) dwa([X, 3, 2138 + i * 4.8 - 0.45], [X, 3, 2138 + i * 4.8 + 0.45], [X, 24, 2138 + i * 4.8 + 0.45], [X, 24, 2138 + i * 4.8 - 0.45], [1, 0, 0], p); dwa([X + (n ? -1.4 : 1.4), 11, n ? 2142 : 2187], [X + (n ? -1.4 : 1.4), 11, n ? 2187 : 2142], [X + (n ? -1.4 : 1.4), 17.6, n ? 2187 : 2142], [X + (n ? -1.4 : 1.4), 17.6, n ? 2142 : 2187], [n ? -1 : 1, 0, 0], t('szaliki', n * 232, 0, 232, 24)); flaga(OX + (n ? 47 : -47), 2197.5, 104, 150, 28, 17);
      });
      (function () {
        var A = 62, B = 48, H0 = 66.4, n = 14, ya = 2193, yb = 2201, od = T.n.length; function el(i, d) { var k = PI - PI * i / n; return [OX + Math.cos(k) * (A + d), H0 + Math.sin(k) * (B + d)]; }
        for (i = 0; i < n; i++) {
          var p = el(i, 0), q = el(i + 1, 0), p2 = el(i, 7), q2 = el(i + 1, 7), sz = t('szalik'); [[yb, 1], [ya, -1]].forEach(function (s) {
            R.quad([p[0], H0, s[0]], [q[0], H0, s[0]], [i === n - 1 ? p[0] : q[0], i === n - 1 ? p[1] : q[1], s[0]], [p[0], p[1], s[0]], [0, 0, s[1]], BIAL, P('nieb')); var y = s[0] + s[1] * 1.2; R.quad([p[0], p[1], y], [q[0], q[1], y], [q2[0], q2[1], y], [p2[0], p2[1], y], [0, 0, s[1]], BIAL, sz);
          }); R.quad([p2[0], p2[1], yb + 1.2], [q2[0], q2[1], yb + 1.2], [q2[0], q2[1], ya - 1.2], [p2[0], p2[1], ya - 1.2], [(p2[0] + q2[0]) / 2 - OX, (p2[1] + q2[1]) / 2 - H0 + 8, 0], BIAL, P(i % 2 ? 'czer' : 'nieb'));
        } spod(OX - A, ya, OX + A, yb, H0, 'bialy'); [[yb + 0.3, 1], [ya - 0.3, -1]].forEach(function (s) { sc(OX - s[1] * 56, s[0], OX + s[1] * 56, s[0], H0, H0 + 2, 'bialy'); });
        napis('STADION', [OX, 92, yb + 0.5], [1, 0, 0], [0, 0, 1], 11, 'neon'); napis('RAKOWA', [OX, 71.4, yb + 0.5], [1, 0, 0], [0, 0, 1], 17, 'neon'); napis('RAKÓW', [OX, 74, ya - 0.5], [-1, 0, 0], [0, 0, -1], 20, 'neon'); kuNiebu(od, [0, 0, 1], 0.25); kuNiebu(od, [0, 0, -1]);
      })();

      /* ---------- trybuna główna: banery na skarpie, loże, dach na kratownicach ---------- */
      (function () {
        function skarpa(a, b, w) { R.quad([a, 0, 1744], [b, 0, 1744], [b, 18, 1738], [a, 18, 1738], [0, 0.3, 1], BIAL, w); }
        [[17, 50, 't'], [50, 170], [170, 180, 's'], [180, 280], [280, 294, 't']].forEach(function (b, k) { [-1, 1].forEach(function (z) { var a = OX + z * b[0], c = OX + z * b[1], l = Math.min(a, c), p = Math.max(a, c); skarpa(l, p, b[2] === 't' ? t('geo', 0, 0, (b[1] - b[0]) * 1.9, 56) : b[2] === 's' ? t('schody') : P(k === 1 && z > 0 ? 'granat' : 'azur')); }); });
        [['SZMATEX', -230, 12, 0.22], ['ŻUCZEK', -131, 11, 0], ['RADIO BLOK', 132, 8.1, 0], ['KRZYWKOM', 230, 11, 0.22]].forEach(function (b) { napis(b[0], [OX + b[1], 3.4, 1743.3], [1, 0, 0], [0, 0.3, 1], b[2], 'neon', 1 / 3, b[3]); });
        skarpa(9783, 9817, P('beton'));
        /* tylna ściana z blachy, w środku loże; między ścianą a dachem prześwit */
        var YT = 1641, GS = 118; for (i = 0; i < 2; i++) sc(9702 + i * 98, YT + 0.2, 9800 + i * 98, YT + 0.2, 101, 122, t('loze')); [[NX, 9707], [9893, NX2]].forEach(function (b) { var w = (b[1] - b[0]) / 3; for (i = 0; i < 3; i++) { var a = b[0] + i * w; sc(a, YT, a + w, YT, 98, GS, t('blacha')); sc(a + w, 1634, a, 1634, 0, GS, t('blacha')); jasniej(1, 0, 0.7, -0.7); } poz(b[0], 1634, b[1], YT, GS, 'stal'); sc(b[1], 1633.7, b[0], 1633.7, GS - 14, GS, 'nieb'); sc(b[1], 1633.7, b[0], 1633.7, GS - 18, GS - 14, 'czer'); jasniej(2, 0, 0.7, -0.7); });
        [9533.6, 9594.4, 10005.6, 10066.4].forEach(function (x, k) { sc(x - 9, YT + 0.4, x + 9, YT + 0.4, 109.6, 117.4, t('numery', k * 32, 0, 32, 14)); }); sc(NX, 1634, NX, YT, 0, GS, 'stal'); sc(NX2, YT, NX2, 1634, 0, GS, 'stal');
        /* dach: wysoki, wznosi się ku boisku; spód z ciemnej blachy z płatwiami i lampami */
        var X = NX - 8, X2 = NX2 + 8, T0 = 1630, T1 = 1754, D0 = 128, D1 = 162; function pod(y) { return D0 - 2 + (D1 - D0) * (y - T0) / (T1 - T0); } R.polac([X2, D0, T0], [X, D0, T0], [X, D1, T1], [X2, D1, T1], [0, 1, 0], '#f3f5f8', R.PAS.miedz);
        for (i = 0; i < 8; i++) { var a = X + (X2 - X) * i / 8, b = X + (X2 - X) * (i + 1) / 8; R.quad([a, D0 - 2, T0], [b, D0 - 2, T0], [b, D1 - 2, T1], [a, D1 - 2, T1], DO, BIAL, t('spod')); jasniej(1, -0.1, 0.1, 1); }
        sc(X, T1, X2, T1, D1 - 3, D1 + 0.8, 'dach'); sc(X2, T0, X, T0, D0 - 3, D0 + 0.4, 'dach'); [[X, [-1, 0, 0]], [X2, [1, 0, 0]]].forEach(function (w) { R.quad([w[0], D0 - 3, T0], [w[0], D1 - 3, T1], [w[0], D1 + 0.8, T1], [w[0], D0 + 0.4, T0], w[1], BIAL, P('dach')); });
        /* pełna nazwa na krawędzi dachu */
        var sz = T.n.length; skrz(9642, T1 - 1.6, D1 - 3.4, 316, 2.2, 20.4, 'led'); sc(9642, T1 + 0.8, 9958, T1 + 0.8, D1 - 3.4, D1 - 1.6, 'nieb'); sc(9642, T1 + 0.8, 9958, T1 + 0.8, D1 - 1.6, D1 + 0.2, 'czer'); napis('MIEJSKI STADION PIŁKARSKI RAKÓW', [OX, D1 + 1.7, T1 + 0.9], [1, 0, 0], [0, 0, 1], 11.6, 'nieb'); kuNiebu(sz, [0, 0, 1], 0.5);
        var W = [1643.6, 1664, 1684, 1704, 1724, 1747], y0 = W[0], kr = T.n.length; function dol(y) { return 108 + (pod(1747) - 109.4) * (y - y0) / (1747 - y0); }
        for (i = 0; i < 12; i++) { // biała kratownica: słup, pas dolny i górny, krzyżulce, zastrzał, a w poprzek zygzak od ramy do ramy
          var bx = NX + 5 + (NX2 - NX - 10) * i / 11, bn = bx + (NX2 - NX - 10) / 11; pret(bx, y0, 98, bx, y0, pod(y0), 1.3, 'bialy'); pret(bx, y0, 108, bx, 1747, pod(1747) - 1.4, 1.05, 'bialy'); R.quad([bx - 1.2, pod(y0) - 0.5, y0], [bx + 1.2, pod(y0) - 0.5, y0], [bx + 1.2, pod(1753) - 0.5, 1753], [bx - 1.2, pod(1753) - 0.5, 1753], DO, BIAL, P('bialy')); jasniej(1, -0.1, 0.1, 1); tasma(bx, y0, 100, bx, 1660, dol(1660), 0.8, 'bialy');
          for (j = 0; j < 4; j++) { tasma(bx, W[j], dol(W[j]), bx, W[j + 1], pod(W[j + 1]), 0.7, 'bialy'); if (j < 3) tasma(bx, W[j + 1], dol(W[j + 1]), bx, W[j + 1] + 0.01, pod(W[j + 1]), 0.6, 'bialy'); }
          if (i < 11) { tasma(bx, 1704, dol(1704), (bx + bn) / 2, 1704, pod(1704) - 0.6, 0.65, 'bialy'); tasma((bx + bn) / 2, 1704, pod(1704) - 0.6, bn, 1704, dol(1704), 0.65, 'bialy'); }
        } tasma(NX + 5, 1704, dol(1704), NX2 - 5, 1704, dol(1704), 0.7, 'bialy');
        for (i = kr; i < T.n.length; i += 3) { var N = [T.n[i] * 0.55 - 0.2, T.n[i + 1] * 0.4 + 0.5, T.n[i + 2] * 0.4 + 0.75], dl = Math.hypot(N[0], N[1], N[2]); for (j = 0; j < 3; j++) T.n[i + j] = N[j] / dl; } // biel ma być jasna także od spodu
        /* tunel dla zawodników */
        sc(9785, 1745, 9815, 1745, 0, 21, 'czarny'); for (i = 0; i < 4; i++) { var ty = 1740 + i * 4.2, kt = i % 2 ? 'czer' : 'nieb', luk = [[-17, 0], [-17, 16], [-10, 23], [10, 23], [17, 16], [17, 0]]; for (j = 0; j < 5; j++) { var A = luk[j], B = luk[j + 1], n = [A[1] - B[1], B[0] - A[0], 0]; R.quad([OX + A[0], A[1], ty], [OX + A[0], A[1], ty + 4.2], [OX + B[0], B[1], ty + 4.2], [OX + B[0], B[1], ty], n, BIAL, P(kt)); if (i > 1) R.quad([OX + A[0] * 0.92, A[1] * 0.94, ty], [OX + A[0] * 0.92, A[1] * 0.94, ty + 4.2], [OX + B[0] * 0.92, B[1] * 0.94, ty + 4.2], [OX + B[0] * 0.92, B[1] * 0.94, ty], [-n[0], -n[1], 0], '#8a8f98', P(kt)); if (i === 3) R.quad([OX + A[0], A[1], ty + 4.2], [OX + A[0] * 0.92, A[1] * 0.94, ty + 4.2], [OX + B[0] * 0.92, B[1] * 0.94, ty + 4.2], [OX + B[0], B[1], ty + 4.2], [0, 0, 1], BIAL, P('led')); } }
        /* ławki rezerwowych: łuk z pleksi, w środku niebieskie krzesełka; w przerwie puste */
        [[9712, 'pleksiA'], [9828, 'pleksiB']].forEach(function (w) {
          var x = w[0], x2 = x + 60, y = 1750, pf = [[0, 1.5], [0.5, 9], [3, 15], [7.4, 18.6], [12.4, 19.4]], dl = [0, 0.3, 0.55, 0.78, 1]; for (i = 0; i < 4; i++) { var a = pf[i], b = pf[i + 1], q = M[w[1]], q2 = M.pleksiW, va = q[3] * (1 - dl[i + 1]), vh = q[3] * (dl[i + 1] - dl[i]);
            R.quad([x2, a[1], y + a[0]], [x, a[1], y + a[0]], [x, b[1], y + b[0]], [x2, b[1], y + b[0]], [0, b[0] - a[0], a[1] - b[1]], BIAL, R.tx(q[0], q[1] + va, 128, vh)); R.quad([x, a[1] - 0.3, y + a[0] + 0.5], [x2, a[1] - 0.3, y + a[0] + 0.5], [x2, b[1] - 0.3, y + b[0] + 0.5], [x, b[1] - 0.3, y + b[0] + 0.5], [0, a[0] - b[0], b[1] - a[1]], '#dfe6ea', R.tx(q2[0], q2[1] + va, 128, vh));
            [x, x2].forEach(function (X) { dwa([X, 1.5, y + a[0]], [X, 1.5, y + b[0]], [X, b[1], y + b[0]], [X, a[1], y + a[0]], [1, 0, 0], t('pleksiW', 36, 0, 24, 30)); }); }
          sc(x, y + 12.6, x2, y + 12.6, 18.2, 20.2, 'czer'); skrz(x + 1, y + 1.4, 1.5, 58, 5, 5.4, 'nieb');
        });
        /* ochroniarze w żółtych kamizelkach przy bramkach */
        [113.9, 464.1].forEach(function (u) { kibic({ m: function (a, v, h) { return [NX + a, h, 1735 - v]; }, f: [0, 0, 1], r: [1, 0, 0] }, u + 14, 0, 18, 1, 9, 1, 1); });
      })();

      /* ---------- wieże dla kamer: kratownica i otwarta od boiska kabina nad dachem trybuny ---------- */
      WIEZE.forEach(function (x) {
        var y = 1602, y2 = 1625, H = 160, S = [0, 54, 108, 160]; [[x + 2, y + 1], [x + 48, y + 1], [x + 2, y2 - 1], [x + 48, y2 - 1]].forEach(function (p) { pret(p[0], p[1], 0, p[0], p[1], H, 1.2, STAL); });
        for (i = 0; i < 3; i++) { var a = S[i] + 1, b = S[i + 1] - 1; [y + 1, y2 - 1].forEach(function (Y, k) { if (k && i < 2) return; tasma(x + 2, Y, a, x + 48, Y, b, 0.8, 'stal'); tasma(x + 48, Y, a, x + 2, Y, b, 0.8, 'stal'); tasma(x + 2, Y, b, x + 48, Y, b, 0.8, 'stal'); }); [x + 2, x + 48].forEach(function (X) { tasma(X, y + 1, a, X, y2 - 1, b, 0.7, 'stal'); if (i > 1) tasma(X, y2 - 1, a, X, y + 1, b, 0.7, 'stal'); tasma(X, y + 1, b, X, y2 - 1, b, 0.8, 'stal'); }); }
        skrz(x - 1, y - 1, H, 52, 27, 2.4, 'stal'); sc(x, y2 + 1, x + 50, y2 + 1, H + 2.4, H + 35, t('kabina')); sc(x + 50, y, x, y, H + 2.4, H + 35, 'bialy'); jasniej(1, 0, 0.6, -0.8); sc(x, y, x, y2 + 1, H + 2.4, H + 35, 'bialy'); sc(x + 50, y2 + 1, x + 50, y, H + 2.4, H + 35, 'bialy'); skrz(x - 2, y - 2, H + 35, 54, 31, 2.4, 'dach'); [['nieb', 8, 13], ['czer', 13, 15]].forEach(function (p) { sc(x + 50, y - 0.3, x, y - 0.3, H + p[1], H + p[2], p[0]); jasniej(1, 0, 0.6, -0.8); sc(x - 0.3, y, x - 0.3, y2 + 1, H + p[1], H + p[2], p[0]); sc(x + 50.3, y2 + 1, x + 50.3, y, H + p[1], H + p[2], p[0]); });
      });

      /* ---------- kremowy budynek klubowy przy Limanowskiego: wysoka podmurówka, wejście po schodach z dwóch stron ---------- */
      (function () {
        var x = 9706, x2 = 9894, y = 1614, y2 = 1634, n = 7, w = (x2 - x) / n, B = 24, P2 = 106, GO = 122, hw = P2 - (P2 - B) * 0.525, a, od = T.n.length; for (i = 0; i < n; i++) { a = x2 - i * w; if (i !== 3) { sc(a, y, a - w, y, B, P2, t('przeslo', i % 2 * 72, 0, 72, 200)); sc(a - 6, y - 2.6, a - w + 6, y - 2.6, 9, 17, t('drzwi', 10, 8, 44, 14)); } else { sc(a, y, a - w, y, hw, P2, t('przeslo', 0, 0, 72, 105)); sc(a, y, a - w, y, B, hw, 'kremJ'); } }
        for (i = 0; i <= n; i++) { a = Math.min(x2 - 4.6, Math.max(x, x + i * w - 2.3)); sc(a + 4.6, y - 1.6, a, y - 1.6, B, P2, 'kremC'); }
        sc(x2 + 1, y - 2.4, x - 1, y - 2.4, 0, B, 'cokol'); [[P2, P2 + 3, 1.6, 'bialy'], [P2 + 3, GO - 2, 2.6, 'kremJ'], [GO - 2, GO, 4, 'bialy']].forEach(function (g) { sc(x2 + g[2], y - g[2], x - g[2], y - g[2], g[0], g[1], g[3]); }); sc(9852, y - 3, 9748, y - 3, P2 + 3.4, GO - 2.4, t('szyld')); jasniej((T.n.length - od) / 18, 0, 0.8, -0.66);
        for (i = 0; i <= n; i++) { a = Math.min(x2 - 4.6, Math.max(x, x + i * w - 2.3)); sc(a, y - 1.6, a, y, B, P2, 'kremC', '#d8d8d8'); sc(a + 4.6, y, a + 4.6, y - 1.6, B, P2, 'kremC', '#d8d8d8'); }
        poz(x - 1, y - 2.4, x2 + 1, y, B, 'kremC'); [[x, y, x, y2], [x2, y2, x2, y]].forEach(function (b, k) { var d = (b[3] - b[1]) / 2; for (j = 0; j < 2; j++) sc(b[0], b[1] + j * d, b[0], b[1] + (j + 1) * d, B, P2, t('przeslo', (j + k) % 2 * 72, 0, 72, 200)); sc(b[0] + (k ? 1 : -1), b[1], b[0] + (k ? 1 : -1), b[3], 0, B, 'cokol'); });
        [[P2, P2 + 3, 1.6, 'bialy'], [P2 + 3, GO - 2, 2.6, 'kremJ'], [GO - 2, GO, 4, 'bialy']].forEach(function (g) { sc(x - g[2], y - g[2], x - g[2], y2 + 1, g[0], g[1], g[3]); sc(x2 + g[2], y2 + 1, x2 + g[2], y - g[2], g[0], g[1], g[3]); spod(x - g[2], y - g[2], x2 + g[2], y, g[0], 'kremC'); }); poz(x - 4, y - 4, x2 + 4, y2 + 1, GO, 'papa');
        /* attyka od strony dachu */
        od = T.n.length; sc(9760, 1613.6, 9840, 1613.6, GO, GO + 19, 'kremJ'); sc(9758, 1614.6, 9842, 1614.6, GO + 19, GO + 20.8, 'bialy'); kuNiebu(od, [0, 0, 1], 0.22);
        [[9722, 1618], [9742, 1621], [9862, 1618]].forEach(function (k) { skrz(k[0], k[1], GO, 9, 7, 11, 'cokol'); }); flaga(9836, 1621, GO, 206, 36, 21);
        /* attyka z nazwą, portal, podest i dwa biegi schodów */
        od = T.n.length; sc(9840, 1610.6, 9760, 1610.6, GO, GO + 19, 'kremJ'); sc(9842, 1609.6, 9758, 1609.6, GO + 19, GO + 20.8, 'bialy'); sc(9786.6, 1609, 9782, 1609, B, B + 38, 'kremJ'); sc(9818, 1609, 9813.4, 1609, B, B + 38, 'kremJ'); sc(9821, 1606.6, 9779, 1606.6, B + 38, B + 42, 'bialy'); sc(9822, 1599, 9778, 1599, 0, B, 'cokol'); [[9778, -1], [9822, 1]].forEach(function (k) { for (i = 0; i < 5; i++) { var a = k[0] + k[1] * i * 6, b = a + k[1] * 6; sc(Math.max(a, b), 1599, Math.min(a, b), 1599, 0, B - (i + 1) * 4, 'cokol'); } }); jasniej((T.n.length - od) / 18, 0, 0.8, -0.66);
        skrzB(9760, 1610.6, GO, 80, 3, 19, 'kremJ'); skrzB(9758, 1609.6, GO + 19, 84, 5, 1.8, 'bialy'); od = T.n.length; napis('RAKÓW', [OX, GO + 2.4, 1610.2], [-1, 0, 0], [0, 0, -1], 13, 'nieb'); kuNiebu(od, [0, 0, -1]);
        skrzB(9782, 1609, B, 4.6, 5, 38, 'kremJ'); skrzB(9813.4, 1609, B, 4.6, 5, 38, 'kremJ'); skrzB(9779, 1606.6, B + 38, 42, 7.4, 4, 'bialy'); sc(9813.4, 1613.6, 9786.6, 1613.6, B, B + 34, t('drzwi')); jasniej(1, 0, 0.6, -0.8);
        poz(9778, 1599, 9822, 1611.6, B, 'beton'); [[9778, -1], [9822, 1]].forEach(function (k) { for (i = 0; i < 6; i++) { var a = k[0] + k[1] * i * 6, h = B - (i + 1) * 4, b = a + k[1] * 6, l = Math.min(a, b), p = Math.max(a, b); if (h > 0) poz(l, 1599, p, 1612, h, 'beton'); if (k[1] < 0) sc(a, 1599, a, 1612, h, h + 4, 'betonC'); else sc(a, 1612, a, 1599, h, h + 4, 'betonC'); } pret(k[0], 1599.6, B + 10, k[0] + k[1] * 36, 1599.6, 10, 0.5, 'stal'); [0, 18, 36].forEach(function (d) { pret(k[0] + k[1] * d, 1599.6, B - d / 1.5, k[0] + k[1] * d, 1599.6, B - d / 1.5 + 10, 0.45, 'stal'); }); }); pret(9778, 1599.6, B + 10, 9822, 1599.6, B + 10, 0.5, 'stal');
      })();

      /* ---------- bandy, tablica i maszty ---------- */
      (function () {
        function banda(x1, y1, x2, y2, n, w) { sc(x1, y1, x2, y2, KRAW, 11.4, t(w || 'led', n % (w ? 2 : 4) * 128, (n >> (w ? 1 : 2)) * 24, 128, 24)); }
        var od = T.n.length; for (i = 0; i < 4; i++) { banda(9736 - i * 51.5, 2135.6, 9684.5 - i * 51.5, 2135.6, [0, 2, 4, 6][i]); banda(10070 - i * 51.5, 2135.6, 10018.5 - i * 51.5, 2135.6, [1, 3, 5, 7][i]); } for (i = 0; i < 5; i++) { if (i === 2) banda(9512.6, 1970, 9512.6, 1916, 0); else banda(9512.6, 2078 - i * 54, 9512.6, 2024 - i * 54, [0, 1, 0, 2, 3][i], 'ledW'); banda(10086.6, 1836 + i * 48.4, 10086.6, 1884.4 + i * 48.4, [9, 11, 8, 3, 5][i]); } kuNiebu(od, [0, 0, -1]); kuNiebu(od, [1, 0, 0]); sc(9512.2, 1808, 9512.2, 2078, KRAW, 11.4, 'szary'); sc(10087, 2078, 10087, 1836, KRAW, 11.4, 'szary'); [9530, 9864].forEach(function (x) { sc(x, 2136, x + 206, 2136, KRAW, 11.4, 'szary'); });
        var n = [0.673, 0.74], r = [0.74, -0.673], X = 9489, Y = 1791.5; function p(u, v) { return [X + r[0] * u + n[0] * v, Y + r[1] * u + n[1] * v]; } function tab(u0, u1, v, h0, h1, w, s) { var a = p(u0, v), b = p(u1, v); R.quad([a[0], h0, a[1]], [b[0], h0, b[1]], [b[0], h1, b[1]], [a[0], h1, a[1]], [n[0] * s, 0, n[1] * s], BIAL, uv(w)); }
        tab(-31, 31, 1.8, 58, 95, t('tablica'), 1); jasniej(1, n[0] * 0.8, 0.6, n[1] * 0.8); tab(31, -31, -1.8, 58, 95, t('flaga'), -1); [[-31, -1], [31, 1]].forEach(function (u) { var a = p(u[0], -1.8), b = p(u[0], 1.8); R.quad([a[0], 58, a[1]], [b[0], 58, b[1]], [b[0], 95, b[1]], [a[0], 95, a[1]], [r[0] * u[1], 0, r[1] * u[1]], BIAL, P('szary')); }); var c = [p(-31, -1.8), p(31, -1.8), p(31, 1.8), p(-31, 1.8)]; [[95, G], [58, DO]].forEach(function (h) { R.quad([c[3][0], h[0], c[3][1]], [c[2][0], h[0], c[2][1]], [c[1][0], h[0], c[1][1]], [c[0][0], h[0], c[0][1]], h[1], BIAL, P('szary')); });
        MASZT.forEach(function (m) { // zwężana jasna rura, pomost i kwadratowa rama: pięć rzędów po sześć lamp, z prześwitem między nimi
          R.profil(m[0], m[1], [[0, 4], [7, 4], [7, 3.1], [262, 1.2]], 8, BIAL, 0, true, P('maszt')); var dx = (OX - m[0]) * (m[1] > OY ? 0.45 : 1), dy = OY - m[1], l = Math.hypot(dx, dy), rx, ry; dx /= l; dy /= l; rx = -dy; ry = dx; function p(u, v, h) { return [m[0] + rx * u + dx * v, h, m[1] + ry * u + dy * v]; }
          for (i = 0; i < 5; i++) { var h = 225 + i * 7.7, W = 19; R.quad(p(W, 3, h), p(-W, 3, h), p(-W, 4.2, h + 6.6), p(W, 4.2, h + 6.6), [dx, -0.2, dy], BIAL, t('lampy')); R.quad(p(-W, 1.8, h), p(W, 1.8, h), p(W, 3, h + 6.6), p(-W, 3, h + 6.6), [-dx, 0.2, -dy], BIAL, t('lampyT')); R.quad(p(W, 4.2, h + 6.6), p(-W, 4.2, h + 6.6), p(-W, 3, h + 6.6), p(W, 3, h + 6.6), G, '#8b939d'); }
          [-18, 0, 18].forEach(function (u) { var A = p(u, 1.4, 0); pret(A[0], A[2], 222, A[0], A[2], 263.4, 0.5, '#9aa2ac'); }); [[222.4, G], [221.8, DO]].forEach(function (z) { R.quad(p(-20, -3, z[0]), p(20, -3, z[0]), p(20, 6, z[0]), p(-20, 6, z[0]), z[1], '#7d8590'); });
        });
      })();

      /* ---------- ogrodzenie, kasy od parkingu, brama dla kibiców, bar i toalety ---------- */
      (function () {
        function plot(x1, y1, x2, y2, n, od) { for (var i = 0; i < n; i++) { var a = [x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n], b = [x1 + (x2 - x1) * (i + 1) / n, y1 + (y2 - y1) * (i + 1) / n]; sc(a[0], a[1], b[0], b[1], 0, 24, t((i + (od || 0)) % 2 ? 'plotB' : 'plotA')); } }
        plot(9298, 1697, 9298, 2202, 4); plot(9298, 2202, 9530, 2202, 2, 1); plot(10070, 2202, 10202, 2202, 1, 1); plot(10202, 2202, 10202, 1752, 4); plot(9396, 1694, 9298, 1694, 1);
        var od = T.n.length; [[9300, 2202, 9300, 1697, 1, 0], [9530, 2200, 9300, 2200, 0, -1], [10200, 2200, 10070, 2200, 0, -1], [10200, 1752, 10200, 2200, -1, 0], [9298, 1696, 9396, 1696, 0, 1]].forEach(function (b) { R.sciana(b[0], b[1], b[2], b[3], 0, 16.5, '#d3d8de', R.PAS.miedz, b[4], b[5]); sc(b[0], b[1], b[2], b[3], 16.5, 22, 'nieb'); sc(b[0], b[1], b[2], b[3], 22, 24, 'czer'); }); kuNiebu(od, [1, 0, 0]); kuNiebu(od, [0, 0, -1]); [[10202, 1752, 10200, 1752], [9298, 1694, 9298, 1697]].forEach(function (b) { sc(b[0], b[1], b[2], b[3], 0, 24, 'beton'); }); [[9298, 1694, 9300, 2202], [9300, 2200, 9530, 2202], [10070, 2200, 10202, 2202], [10200, 1752, 10202, 2200], [9300, 1694, 9396, 1696]].forEach(function (b) { poz(b[0], b[1], b[2], b[3], 24, 'beton'); });
        sc(9438, 1675, 9397, 1675, 0, 26, t('parter', 384, 0, 128, 72)); jasniej(1, 0, 0.6, -0.8); sc(9397, 1697, 9438, 1697, 0, 26, 'bialy'); sc(9397, 1675, 9397, 1697, 0, 26, 'bialy'); sc(9438, 1697, 9438, 1675, 0, 26, 'bialy'); skrz(9396.3, 1674.4, 26, 42.4, 23.2, 3, 'nieb'); [9440.8, 9496.8].forEach(function (x) { skrz(x, 1692.8, 0, 2.4, 2.4, 46, 'czer'); }); skrz(9441.4, 1693.2, 37, 57.2, 1.6, 8.8, 'nieb'); sc(9498.6, 1692.4, 9441.4, 1692.4, 37.6, 45.4, t('witamy')); jasniej(1, 0, 0.6, -0.8);
        sc(9398, 1764, 9398, 1716, 0, 26, t('parter', 128, 0, 128, 72)); [[9374, 1764, 9398, 1764], [9398, 1716, 9374, 1716], [9374, 1716, 9374, 1764]].forEach(function (b) { sc(b[0], b[1], b[2], b[3], 0, 10, 'czer'); sc(b[0], b[1], b[2], b[3], 10, 26, 'bialy'); }); skrz(9373.4, 1715.4, 26, 25.2, 49.2, 4, 'czer');
        for (i = 0; i < 3; i++) { var y = 2096 + i * 13; skrz(9306, y, 0, 11, 11, 21, 'toi'); skrz(9305.4, y - 0.6, 21, 12.2, 12.2, 2, 'bialy'); sc(9317.2, y + 9.4, 9317.2, y + 1.6, 1, 19, 'bialy', '#c9dcec'); }
      })();
    }
  });
})();
