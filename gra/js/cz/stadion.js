/* Miejski Stadion Piłkarski „Raków”, ul. Limanowskiego 83, po przebudowie z lat 2020–2022. Według zdjęć: cztery osobne trybuny ze stalowych
   rur tuż przy boisku; krzesełka w czerwono-niebieską mozaikę (na dole niebiesko, wyżej coraz bardziej czerwono); za bramką wysoka niebieska
   ściana z białymi napisami, a przed nią czerwone flagi kibiców; kryta tylko trybuna główna: jasny dach na kratownicach, błękitne banery na skarpie,
   za nią dwie wieże dla kamer i kremowy budynek klubowy. Cztery maszty w narożnikach, ławki rezerwowych pod łukiem z pleksi.
   Oś boiska to przedłużenie alei Kościuszki (x = 9800), więc z ulicy patrzy się przez bramę prosto na murawę.
   Bez herbu klubu; reklamy są zmyślone, a goście przyjechali z Krzywogrodu. */
(function () {
  var Q = Czestochowa.kwartal('Stadion Rakowa'), PI = Math.PI, OX = 9800, BX = 9530, BX2 = 10070, BY = 1768, BY2 = 2118, OY = 1943;
  var GL = 7.2, WZ = 4.8, KRZ = 4.6, KRAW = 1.5, Z0 = KRAW + 0.3; // głębokość i wzniesienie rzędu, szerokość krzesełka
  var CZER = '#c8202c', NIEB = '#1f3f97', SCIANA = '#1f4b9c', AZUR = '#119fc9', STAL = '#b3b9c1';
  /* trybuny patrzące z boiska: strona, przód, lewy koniec, długość, rzędy, wysokość z przodu, dojście przed pierwszym rzędem, sektory [krzesełka, litera], ilu kibiców */
  function sek(n, k) { for (var t = []; n--;) t.push([k]); return t; }
  var TR = [
    { s: 'N', p: 1744, l: 9604, dl: 392, n: 9, h: 18, pom: 12, sek: [[8], [12, 'R'], [12, 'A'], [12, 'K'], [12, 'Ó'], [12, 'W'], [8]], tlum: 0.3 },
    { s: 'S', p: 2140, l: 9864, dl: 206, n: 8, h: 10, pom: 6, sek: sek(4, 9), tlum: 0.09 },
    { s: 'S', p: 2140, l: 9530, dl: 206, n: 8, h: 10, pom: 6, sek: sek(4, 9), tlum: 0.09 },
    { s: 'W', p: 9508, l: 2080, dl: 274, n: 9, h: 12, pom: 6, sek: sek(6, 8), tlum: 0.36 },
    { s: 'E', p: 10092, l: 1884, dl: 118, n: 5, h: 10, pom: 6, sek: sek(2, 11), tlum: 0.2 }
  ];
  var MASZT = [[9484, 1786], [10116, 1786], [9513, 2174], [10087, 2174]], WIEZE = [9648, 9902];
  /* układ trybuny: u w prawo (patrząc z boiska), v w głąb, h w górę; f = przód, r = prawo */
  function uklad(t) {
    var s = t.s; if (s === 'N') return { m: function (u, v, h) { return [t.l + u, h, t.p - v]; }, f: [0, 0, 1], r: [1, 0, 0] };
    if (s === 'S') return { m: function (u, v, h) { return [t.l + t.dl - u, h, t.p + v]; }, f: [0, 0, -1], r: [-1, 0, 0] };
    if (s === 'W') return { m: function (u, v, h) { return [t.p - v, h, t.l - u]; }, f: [1, 0, 0], r: [0, 0, -1] };
    return { m: function (u, v, h) { return [t.p + v, h, t.l + u]; }, f: [-1, 0, 0], r: [0, 0, 1] };
  }
  function glab(t) { return t.pom + t.n * GL; } function szczyt(t) { return t.h + t.n * WZ; }
  /* litery z krzesełek, 5×7; piksel to dwa krzesełka w jednym rzędzie */
  var LIT = {
    R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'], A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'], K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
    'Ó': ['...#.', '.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'], W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '##.##', '#...#']
  };
  function biale(s, r, i) { if (!s[1]) return false; var b = LIT[s[1]], y = b.length - r; i = Math.floor((i - (s[0] - 10) / 2) / 2); return !!b[y] && b[y][i] === '#'; }
  /* litery na ściany i bramę: szerokość i czworokąty przeciwnie do wskazówek zegara, wysokość 1 */
  var OO = [[0.24, 0, 0.56, 0, 0.5, 0.19, 0.3, 0.19], [0.56, 0, 0.8, 0.24, 0.59, 0.31, 0.5, 0.19], [0.8, 0.24, 0.8, 0.76, 0.59, 0.69, 0.59, 0.31], [0.8, 0.76, 0.56, 1, 0.5, 0.81, 0.59, 0.69], [0.56, 1, 0.24, 1, 0.3, 0.81, 0.5, 0.81], [0.24, 1, 0, 0.76, 0.21, 0.69, 0.3, 0.81], [0, 0.76, 0, 0.24, 0.21, 0.31, 0.21, 0.69], [0, 0.24, 0.24, 0, 0.3, 0.19, 0.21, 0.31]];
  var SL = [0, 0, 0.2, 0, 0.2, 1, 0, 1], BRYL = {
    R: [0.76, SL, [0.2, 0.81, 0.5, 0.81, 0.5, 1, 0.2, 1], [0.5, 0.42, 0.72, 0.56, 0.72, 0.86, 0.5, 1], [0.2, 0.42, 0.5, 0.42, 0.5, 0.6, 0.2, 0.6], [0.52, 0, 0.76, 0, 0.54, 0.44, 0.31, 0.44]],
    A: [0.84, [0, 0, 0.21, 0, 0.53, 1, 0.31, 1], [0.63, 0, 0.84, 0, 0.53, 1, 0.31, 1], [0.2, 0.2, 0.64, 0.2, 0.58, 0.37, 0.26, 0.37]],
    K: [0.79, SL, [0.2, 0.32, 0.76, 1, 0.5, 1, 0.2, 0.6], [0.54, 0, 0.79, 0, 0.42, 0.61, 0.28, 0.43]],
    'Ó': [0.8].concat(OO, [[0.34, 1.07, 0.52, 1.07, 0.72, 1.3, 0.48, 1.3]]), O: [0.8].concat(OO),
    W: [1.12, [0.2, 0, 0.4, 0, 0.21, 1, 0, 1], [0.2, 0, 0.4, 0, 0.65, 0.88, 0.47, 0.88], [0.72, 0, 0.92, 0, 0.65, 0.88, 0.47, 0.88], [0.72, 0, 0.92, 0, 1.12, 1, 0.91, 1]],
    S: [0.74, [0, 0, 0.6, 0, 0.74, 0.19, 0, 0.19], [0.53, 0.19, 0.74, 0.19, 0.74, 0.44, 0.53, 0.44], [0, 0.56, 0.2, 0.41, 0.74, 0.41, 0.6, 0.6], [0, 0.56, 0.21, 0.56, 0.21, 0.81, 0, 0.81], [0, 0.81, 0.74, 0.81, 0.74, 1, 0.14, 1]],
    T: [0.74, [0.27, 0, 0.47, 0, 0.47, 0.81, 0.27, 0.81], [0, 0.81, 0.74, 0.81, 0.74, 1, 0, 1]], I: [0.2, SL], H: [0.8, SL, [0.6, 0, 0.8, 0, 0.8, 1, 0.6, 1], [0.2, 0.41, 0.6, 0.41, 0.6, 0.6, 0.2, 0.6]],
    D: [0.8, SL, [0.2, 0, 0.56, 0, 0.5, 0.19, 0.2, 0.19], OO[1], OO[2], OO[3], [0.2, 0.81, 0.5, 0.81, 0.56, 1, 0.2, 1]], N: [0.82, SL, [0.62, 0, 0.82, 0, 0.82, 1, 0.62, 1], [0.2, 0.64, 0.62, 0, 0.62, 0.36, 0.2, 1]],
    C: [0.78, OO[0], [0.56, 0, 0.78, 0.22, 0.61, 0.34, 0.5, 0.19], [0.61, 0.66, 0.78, 0.78, 0.56, 1, 0.5, 0.81], OO[4], OO[5], OO[6], OO[7]], Z: [0.74, [0, 0, 0.74, 0, 0.74, 0.19, 0, 0.19], [0, 0.19, 0.25, 0.19, 0.74, 0.81, 0.49, 0.81], [0, 0.81, 0.74, 0.81, 0.74, 1, 0, 1]],
    'Ę': [0.7, SL, [0.2, 0, 0.7, 0, 0.7, 0.19, 0.2, 0.19], [0.2, 0.41, 0.62, 0.41, 0.62, 0.59, 0.2, 0.59], [0.2, 0.81, 0.7, 0.81, 0.7, 1, 0.2, 1], [0.42, -0.2, 0.66, -0.2, 0.62, 0, 0.44, 0]], ' ': [0.3]
  };
  function szerNapisu(t) { var s = -0.16; t.split('').forEach(function (z) { s += BRYL[z][0] + 0.16; }); return s; }
  var LED = [['RKS RAKÓW', NIEB, '#ffffff', CZER], ['RADIO BLOK 101,7', '#15161c', '#7fe0ff'], ['KEBAB U WUJA 24H', '#ef7d22', '#ffffff'], ['OPONY U ZDZICHA', '#f3c12e', '#17181d'], ['GOFRY NA MOLO', AZUR, '#ffffff'], ['MEBLE Z PALET', '#6b4a2c', '#ffe9bd'],
    ['CZERWONO-NIEBIESCY', CZER, '#ffffff', NIEB], ['SZMATEX', '#c2185b', '#ffffff'], ['PIEROGARNIA POD BLOKIEM', '#f4efe0', '#2f6f45'], ['ŻUCZEK: ZAWSZE BLISKO', '#e23b2a', '#ffffff'], ['MELISA NA NERWY', '#4c8f3a', '#ffffff'], ['DISCO KRZYWA 99,9', '#2a1240', '#ffe07a']];
  /* miejsca na płótnie 1024×512 */
  var M = {
    trawaA: [12, 12, 128, 128], trawaB: [164, 12, 128, 128], tablica: [304, 0, 176, 104], loze: [480, 0, 256, 60], sztuczna: [484, 64, 64, 64], kostka: [556, 64, 64, 64], kabina: [624, 60, 96, 64], blacha: [720, 60, 48, 64], schody: [304, 104, 48, 48], szalik: [352, 104, 48, 14], sektor: [352, 120, 128, 28],
    krzesla: [768, 0, 256, 312], led: [0, 152, 512, 72], pas: [512, 152, 256, 56], mur: [512, 208, 128, 64], pleksiA: [640, 208, 128, 64], pleksiB: [512, 272, 128, 64], pleksiW: [640, 272, 128, 64], parter: [0, 224, 512, 60], plotA: [0, 284, 256, 44], plotB: [256, 284, 256, 44],
    banery: [0, 328, 512, 90], logo: [512, 336, 256, 64], fascja: [0, 418, 464, 24], szyld: [0, 442, 256, 28], witamy: [256, 442, 256, 28], przeslo: [768, 312, 144, 200], lampy: [912, 312, 96, 16], drzwi: [912, 330, 64, 80], flaga: [912, 412, 60, 36],
    kibice: [512, 402, 240, 30], glowy: [512, 434, 128, 12]
  };
  /* paleta jednolitych kolorów: [kolor, świecenie nocą]; k* ubrania, s* skóra, w* włosy */
  var PAL = {
    linia: ['#ffffff', '#8f9a92'], neon: ['#ffffff', '#f4f7ff'], led: ['#f7f9fb', '#dfe6ee'], dach: ['#eef1f4', '#59606a'], bialy: ['#eceff2', '#3b4048'], sufit: ['#c3c9cf', '#525a63'], beton: ['#c9cdd2', '#4c5056'], betonC: ['#979ca4', '#34373c'], stal: ['#b3b9c1', '#3c4047'], szary: ['#5a606a', '#1e2126'], czarny: ['#14161b', '#000000'], podium: ['#3c424c', '#0c0e11'],
    nieb: [NIEB, '#12265c'], scian: [SCIANA, '#1a3e80'], czer: [CZER, '#6b1118'], zolty: ['#f2c21a', '#6e580c'], kremJ: ['#efe5c9', '#1f1c15'], kremC: ['#c7bb9a', '#15130d'], cokol: ['#948b78', '#0d0c0a'], papa: ['#7d8288', '#0a0b0c'], toi: ['#2f7fc4', '#0c2236'],
    k0: ['#c8202c', '#5a0f14'], k1: ['#1f3f97', '#0f1f4c'], k2: ['#f1f2f4', '#6a6b6d'], k3: ['#23262f', '#0c0d10'], k4: ['#6f7f94', '#2c333c'], k5: ['#e7d7b4', '#5c5648'], k6: ['#3f7a4a', '#18301d'], k7: ['#e6c22f', '#5c4d12'], k8: ['#e8f03a', '#7f8420'], s0: ['#e8b48c', '#5c4737'], s1: ['#d49a72', '#543d2d'], w0: ['#3a2a1e', '#15100b'], w1: ['#1d1a18', '#0a0909'], w2: ['#8a6a42', '#362a1a'], w3: ['#b9b5ae', '#494744']
  }, PALN = Object.keys(PAL);

  Czestochowa.dodaj({
    id: 'stadion', nazwa: 'Stadion Rakowa', pola: 2, widok: { x: OX, y: OY, r: 120 },
    plan: function (B) {
      function blok(x, y, x2, y2, z) { B.mur(Math.min(x, x2), Math.min(y, y2), Math.abs(x2 - x), Math.abs(y2 - y), z); }
      TR.forEach(function (t) { // trybuny schodkami, żeby kamera i pociski znały prawdziwy skos; z przodu razem z bandami
        var g = glab(t), n = 3, i, U = uklad(t); for (i = 0; i < n; i++) { var a = U.m(0, i ? g * i / n : t.s === 'N' ? 0 : -5, 0), b = U.m(t.dl, g * (i + 1) / n, 0); blok(a[0], a[2], b[0], b[2], t.h + t.n * WZ * (i + 0.7) / n); }
      });
      blok(9604, 1662, 9996, 1668, 90); blok(9706, 1611, 9894, 1662, 116); blok(9432, 1806, 9437, 2080, 100); [[9530, 9736], [9864, 10070]].forEach(function (a) { blok(a[0], 2201, a[1], 2204, 74); });
      [[9712, 9772], [9828, 9888]].forEach(function (a) { blok(a[0], 1750, a[1], 1763, 19); }); blok(9783, 1744, 9817, 1756, 23);
      [[1808, 1884], [2002, 2078]].forEach(function (a) { blok(10086, a[0], 10090, a[1], 11); });
      [[BX - 13, BX - 11, BX - 13, BX], [BX2 + 11, BX2 + 13, BX2, BX2 + 13]].forEach(function (b) { blok(b[0], OY - 29, b[1], OY + 29, 21); [-29, 27].forEach(function (d) { blok(b[2], OY + d, b[3], OY + d + 2, 23); }); });
      MASZT.forEach(function (m) { B.mur(m[0] - 5, m[1] - 5, 10, 10, 236); });
      WIEZE.forEach(function (x) { [[2, 1639], [48, 1639], [2, 1660], [48, 1660]].forEach(function (p) { B.slup(x + p[0], p[1]); }); });
      [9736, 9856].forEach(function (x) { B.mur(x, 2192, 8, 12, 106); });
      /* ogrodzenie, kasy i brama dla kibiców od parkingu */
      blok(9297, 1693, 9520, 1697, 24); blok(9297, 1697, 9301, 2203, 24); blok(9301, 2199, 9530, 2203, 24); blok(10070, 2199, 10199, 2203, 24); blok(10199, 1752, 10203, 2203, 24);
      blok(9520, 1674, 9557, 1698, 30); [9539, 9579].forEach(function (x, i) { B.slup(x + i * 4, 1731 - i * 36); });
      blok(9374, 1716, 9398, 1764, 30); [0, 13, 26].forEach(function (d) { blok(9306, 2096 + d, 9317, 2107 + d, 23); });
      B.lampa(9428, 1712, -2.4); B.lampa(9600, 1602, -PI / 2); B.lampa(9994, 1602, -PI / 2); B.lampa(9424, 2150, 2.6);
      /* parking od Limanowskiego i autokar drużyny */
      for (var i = 0; i < 7; i++) B.auto(9330 + i * 28, 1665, PI / 2); [9630, 9680, 9922, 9972].forEach(function (x) { B.auto(x, 1613, 0); }); B.auto(10152, 1672, PI / 2, 'bus');
      [[9336, 1742], [9390, 1800], [9342, 1826], [9398, 2070], [9344, 2050], [9392, 2128], [9446, 2166]].forEach(function (d) { B.drzewo(d[0], d[1], B.z(33, 40), 'lisc', B.z(132, 168)); }); [[10166, 1812], [10160, 1910], [10170, 2030], [10150, 2130]].forEach(function (d) { B.drzewo(d[0], d[1], 30, 'lisc', B.z(96, 126)); });
      [[9410, 1900], [9410, 1990], [9424, 1790]].forEach(function (p) { B.grat(p[0], p[1], 'lawka'); }); B.grat(9408, 1772, 'kosz'); B.grat(9592, 1706, 'kosz');
      B.bruk(9437, 1700, 9512, Q.y2); B.bruk(10088, 1700, 10140, Q.y2); B.bruk(9512, 1700, 10088, 1750); B.bruk(9512, 2136, 10088, Q.y2); B.bruk(Q.x, Q.y, Q.x2, 1700); B.bruk(9400, 1697, 9437, 2090);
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
      /* murawa w dwóch odcieniach i sztuczna trawa obok linii; kafle zawijają się na brzegach */
      [['#58963a', M.trawaA, 12, 2600], ['#478230', M.trawaB, 12, 2600], ['#3f9b44', M.sztuczna, 4, 500]].forEach(function (g) {
        var P = g[2], S = g[1][2], X = g[1][0] - P, Y = g[1][1] - P, W = S + 2 * P; x.save(); x.beginPath(); x.rect(X, Y, W, W); x.clip(); pr(X, Y, W, W, g[0]);
        for (i = 0; i < g[3]; i++) { var a = K.l() * S, b = K.l() * S, d = K.z(1.5, 4), q = K.l(); x.fillStyle = q < 0.45 ? 'rgba(20,60,10,' + K.z(0.05, 0.2).toFixed(2) + ')' : q < 0.9 ? 'rgba(190,230,120,' + K.z(0.04, 0.16).toFixed(2) + ')' : 'rgba(230,220,140,.12)'; for (var dx = -S; dx <= S; dx += S) for (var dy = -S; dy <= S; dy += S) { var U = X + P + a + dx, V = Y + P + b + dy; if (U > X - 2 && U < X + W + 1 && V > Y - 5 && V < Y + W + 1) x.fillRect(U, V, 1, d); } }
        x.restore(); blask([X, Y, W, W], 0.5);
      });
      /* krzesełka po 16 px: mozaika od niebieskiej do czerwonej, pole czerwone i białe na litery; wyżej oparcie, niżej siedzisko i przejście */
      var KK = [['#c4202b', '#e24a4e', '#7e0f17'], ['#1e419c', '#3f69cc', '#0f2560'], ['#eceef1', '#ffffff', '#aeb4bd']];
      [0.07, 0.34, 0.6, 0.77, 0.95, 2].forEach(function (ile, j) {
        var Y = j * 52, X = 768, dlug = 0; pr(X, Y, 256, 32, '#262a31'); pr(X, Y + 32, 256, 20, '#8f949b');
        for (i = 0; i < 16; i++) {
          dlug += ile; var cz = ile > 0.9 || ile < 0.1 ? (i % 11 === 6) === (ile < 0.1) : K.l() < ile + (dlug > 1 ? 0.12 : -0.05); if (cz) dlug = 0; var k = KK[ile > 1 ? 2 : cz ? 0 : 1], a = X + i * 16, g = x.createLinearGradient(0, Y, 0, Y + 21); g.addColorStop(0, k[1]); g.addColorStop(0.3, k[0]); g.addColorStop(1, k[0]);
          x.fillStyle = g; x.beginPath(); x.moveTo(a + 1, Y + 21); x.lineTo(a + 1, Y + 5); x.quadraticCurveTo(a + 1, Y + 1, a + 5, Y + 1); x.lineTo(a + 11, Y + 1); x.quadraticCurveTo(a + 15, Y + 1, a + 15, Y + 5); x.lineTo(a + 15, Y + 21); x.fill();
          pr(a + 5, Y + 6, 6, 1.6, k[2]); pr(a + 13.4, Y + 4, 1.2, 16, k[2]); pr(a + 1, Y + 20, 14, 5, k[1]); pr(a + 1, Y + 24, 14, 2, k[2]); pr(a + 3, Y + 26, 2, 6, '#6f757e'); pr(a + 11, Y + 26, 2, 6, '#6f757e');
          pr(a + 1, Y + 33, 14, 10, k[0]); pr(a + 2, Y + 34, 12, 3, k[1]); pr(a + 1, Y + 42, 14, 1.4, k[2]);
        }
        pr(X, Y + 48, 256, 4, 'rgba(0,0,0,.28)'); for (i = 0; i < 90; i++) pr(X + K.l() * 256, Y + 44 + K.l() * 6, 2, 1, 'rgba(0,0,0,.14)');
      }); blask(M.krzesla, 0.36);
      /* stalowe schody i kostka */
      pr(304, 104, 48, 48, '#b9bfc6'); for (i = 0; i < 48; i += 4) pr(304 + i, 104, 1, 48, 'rgba(50,58,70,.3)'); pr(304, 104, 48, 4, '#e6e9ed'); pr(304, 128, 48, 3, '#e6e9ed'); pr(304, 124, 48, 4, 'rgba(20,24,30,.45)'); pr(304, 148, 48, 4, 'rgba(20,24,30,.45)'); blask(M.schody, 0.3);
      pr(552, 60, 72, 72, '#a6a8a8'); for (j = 0; j < 9; j++) for (i = -1; i < 5; i++) { pr(553 + i * 16 + j % 2 * 8, 61 + j * 8, 14.6, 6.6, 'rgba(' + (K.l() < 0.5 ? '255,255,255,' : '40,44,50,') + K.z(0.02, 0.14).toFixed(2) + ')'); } blask([552, 60, 72, 72], 0.3);
      /* bandy przy linii: 4 w rzędzie, 128×24 */
      LED.forEach(function (b, n) { var X = n % 4 * 128, Y = 152 + (n >> 2) * 24; pr(X, Y, 128, 24, b[1]); if (b[3]) { pr(X, Y, 10, 24, b[3]); pr(X + 118, Y, 10, 24, b[3]); } tekst(b[0], X + 12, Y + 5, 104, 14, b[2]); }); blask(M.led, 0.85);
      /* banery na skarpie trybuny głównej */
      [['SZMATEX', AZUR], ['ŻUCZEK', AZUR], ['RADIO BLOK', '#18244a'], ['GOFRY NA MOLO', '#18244a']].forEach(function (b, n) { var X = 512 + n % 2 * 128, Y = 152 + (n >> 1) * 28; pr(X, Y, 128, 28, b[1]); wielok([X + 100, Y, X + 128, Y, X + 128, Y + 28, X + 84, Y + 28], 'rgba(255,255,255,.1)'); tekst(b[0], X + 12, Y + 7, 88, 15, '#ffffff', null, 0.9, 0.25); pr(X, Y, 128, 1.4, 'rgba(255,255,255,.6)'); }); blask(M.pas, 0.6);
      /* niebieska plandeka na ścianie i logotypy sponsorów */
      function plandeka(X, Y, w, h) { pr(X, Y, w, h, SCIANA); }
      plandeka(512, 208, 128, 64); for (i = 0; i < 16; i++) { var gg = x.createLinearGradient(512 + i * 8, 0, 520 + i * 8, 0); gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(0.5, 'rgba(' + (i % 2 ? '255,255,255' : '0,10,40') + ',' + K.z(0.02, 0.09).toFixed(2) + ')'); gg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gg; x.fillRect(512 + i * 8, 208, 8, 64); } pr(512, 208, 1.4, 64, 'rgba(0,10,40,.5)'); pr(513.4, 208, 1, 64, 'rgba(255,255,255,.25)'); pr(512, 208, 128, 2, 'rgba(255,255,255,.3)'); pr(512, 269, 128, 3, 'rgba(0,10,40,.35)'); for (i = 0; i < 8; i++) { pr(519 + i * 16, 211, 2, 2, '#dfe6f2'); pr(519 + i * 16, 265, 2, 2, '#dfe6f2'); } blask(M.mur, 0.42);
      plandeka(512, 336, 256, 64); pr(526, 340, 100, 24, '#ffffff'); tekst('ŻUCZEK', 532, 345, 88, 15, SCIANA, null, 1.3); tekst('SZMATEX', 648, 343, 112, 18, '#ffffff', null, 1.2, 0.28); tekst('RADIO BLOK', 520, 376, 112, 17, '#ffffff', null, 1.1); tekst('DISCO KRZYWA', 648, 377, 112, 15, '#ffffff', null, 1.1, 0.2); blask([512, 336, 256, 64], 0.42);
      /* ogrodzenie z betonowych płyt, pomalowane w barwy */
      [[M.plotA, CZER, NIEB], [M.plotB, NIEB, CZER]].forEach(function (m, n) {
        var X = m[0][0], Y = m[0][1]; pr(X, Y, 256, 44, m[1]); wielok([X + 128, Y, X + 256, Y, X + 256, Y + 44, X + 106, Y + 44], m[2]); wielok([X + 120, Y, X + 126, Y, X + 104, Y + 44, X + 98, Y + 44], '#ffffff');
        if (n) { tekst('MISTRZ POLSKI', X + 6, Y + 14, 90, 17, '#ffffff'); tekst('2023', X + 140, Y + 8, 96, 28, '#ffffff', null, 1.3); } else { bryly('RAKÓW', X + 8, Y + 34, 18, '#ffffff'); tekst('CZĘSTOCHOWA', X + 136, Y + 13, 112, 18, '#ffffff'); }
        for (j = 1; j < 4; j++) pr(X, Y + j * 11, 256, 1.2, 'rgba(0,0,0,.2)'); for (i = 0; i <= 256; i += 32) pr(X + i - 1.5, Y, 3, 44, 'rgba(0,0,0,.24)'); pr(X, Y, 256, 2.4, 'rgba(255,255,255,.4)'); pr(X, Y + 38, 256, 6, 'rgba(0,0,0,.26)'); for (i = 0; i < 50; i++) pr(X + K.l() * 244, Y + K.z(24, 42), K.z(3, 12), K.z(1, 3), 'rgba(30,25,20,' + K.z(0.04, 0.16).toFixed(2) + ')');
      }); blask([0, 284, 512, 44], 0.14);
      /* flagi kibiców na barierkach: 2 w rzędzie, 256×30 */
      [['CZERWONO-NIEBIESCY', CZER, '#fff', NIEB], ['RKS RAKÓW 1921', CZER, '#fff', NIEB], ['DZIELNICA RAKÓW', '#15161a', '#fff', '#fff'], ['MEDALIKI', CZER, '#fff', NIEB], ['KRZYWIAK NA WYJEŹDZIE', '#e6c22f', '#1f3a24', '#3f7a4a'], ['CAŁE MIASTO Z WAMI', NIEB, '#fff', CZER]].forEach(function (b, n) { var X = n % 2 * 256, Y = 328 + (n >> 1) * 30; pr(X, Y, 256, 30, b[1]); pr(X, Y + 1, 256, 3, b[3]); pr(X, Y + 26, 256, 3, b[3]); tekst(b[0], X + 10, Y + 7, 236, 16, b[2]); for (i = 0; i < 12; i++) pr(X + K.l() * 250, Y, K.z(3, 9), 30, 'rgba(0,0,0,.07)'); }); blask(M.banery, 0.4);
      /* ekran z wynikiem: jasny, z czerwonymi narożnikami */
      pr(304, 0, 176, 104, '#10131a'); pr(308, 4, 168, 96, '#f8f4f5'); wielok([308, 4, 366, 4, 308, 40], CZER); wielok([476, 4, 418, 4, 476, 40], CZER); [[324, CZER, NIEB], [430, '#e6c22f', '#3f7a4a']].forEach(function (t) { x.save(); x.beginPath(); x.moveTo(t[0], 34); x.lineTo(t[0] + 30, 34); x.lineTo(t[0] + 30, 54); x.quadraticCurveTo(t[0] + 28, 66, t[0] + 15, 72); x.quadraticCurveTo(t[0] + 2, 66, t[0], 54); x.clip(); pr(t[0], 30, 15, 44, t[1]); pr(t[0] + 15, 30, 15, 44, t[2]); x.restore(); });
      tekst('2 : 0', 360, 34, 64, 34, '#1a1d26', null, 1.2); tekst('RAKÓW', 312, 79, 54, 13, '#1a1d26'); tekst('KRZYWIAK', 416, 79, 58, 13, '#1a1d26'); tekst("87'", 378, 78, 28, 14, CZER); blask(M.tablica, 0.85);
      /* loże: szyby, w środku goście i ciepłe światło */
      pr(480, 0, 256, 60, '#232932'); for (i = 0; i < 8; i++) { var lx = 480 + i * 32; szyba(lx + 2, 4, 28, 44, 1); for (j = 0; j < 3; j++) { var gx = lx + 6 + j * 9 + K.z(-1, 1), gy = K.z(26, 32); x.fillStyle = 'rgba(18,22,30,.8)'; x.beginPath(); x.arc(gx, gy, 2.6, 0, 7); x.fill(); x.fillRect(gx - 3.4, gy + 3, 6.8, 20); e.fillStyle = 'rgba(20,14,8,.85)'; e.fillRect(gx - 3.4, gy, 6.8, 22); } pr(lx, 0, 2, 60, '#eef1f4'); } pr(480, 0, 256, 4, '#eef1f4'); pr(480, 48, 256, 12, '#dfe3e8', '#33373d');
      /* kabina kamer telewizyjnych */
      pr(624, 60, 96, 64, '#e9ecef', '#24282e'); pr(630, 68, 84, 44, '#20262e', '#31343a'); [[650, 80], [688, 78]].forEach(function (p) { x.fillStyle = '#0d1014'; x.beginPath(); x.arc(p[0], p[1], 5, 0, 7); x.fill(); x.fillRect(p[0] - 6, p[1] + 5, 12, 30); pr(p[0] + 7, p[1] + 3, 13, 7, '#5b636e'); pr(p[0] + 12, p[1] + 10, 2, 24, '#5b636e'); }); [92, 100, 108].forEach(function (y) { pr(630, y, 84, 1.8, '#dfe3e8'); }); for (i = 0; i < 5; i++) pr(630 + i * 20.6, 90, 1.8, 22, '#dfe3e8');
      /* blacha trapezowa, szalik, szyldy, pas nad boiskiem */
      pr(720, 60, 48, 64, '#c9ced4'); for (i = 0; i < 48; i += 8) { pr(720 + i, 60, 3, 64, '#aab1ba'); pr(723 + i, 60, 1.4, 64, '#e9edf1'); } blask(M.blacha, 0.22);
      pr(352, 104, 48, 14, CZER, '#6b1118'); [6, 18, 30, 42].forEach(function (a, n) { pr(352 + a, 104, 4, 14, n % 2 ? '#ffffff' : NIEB); }); pr(352, 120, 128, 28, '#3a404a', '#101216'); tekst('SEKTOR GOŚCI', 360, 127, 112, 15, '#ffffff', '#ffffff');
      pr(0, 442, 512, 28, SCIANA, '#1a3e80'); tekst('MIEJSKI STADION PIŁKARSKI', 8, 448, 240, 17, '#ffffff', '#ffffff'); tekst('WITAMY NA RAKOWIE', 272, 448, 224, 17, '#ffffff', '#ffffff', 1.5);
      pr(0, 418, 464, 24, '#f2f4f6'); pr(0, 418, 464, 1.6, '#c9ced4'); pr(0, 437, 464, 2.6, CZER); pr(0, 439.6, 464, 2.4, NIEB); tekst('MIEJSKI STADION PIŁKARSKI „RAKÓW”', 52, 421, 360, 14.4, NIEB, null, 1.25); blask(M.fascja, 0.72);
      /* ławka rezerwowych: pleksi z czerwonymi obręczami, na zewnątrz niebieski napis, w środku krzesełka */
      [[M.pleksiA, 'GOSPODARZE'], [M.pleksiB, 'GOŚCIE'], [M.pleksiW, '']].forEach(function (m, n) {
        var X = m[0][0], Y = m[0][1], g = x.createLinearGradient(0, Y, 0, Y + 64); g.addColorStop(0, '#eef4f7'); g.addColorStop(0.35, '#b9cad3'); g.addColorStop(0.6, '#e4edf1'); g.addColorStop(1, '#93a7b2'); x.fillStyle = g; x.fillRect(X, Y, 128, 64); for (i = 0; i < 14; i++) pr(X + K.l() * 120, Y, K.z(1, 6), 64, 'rgba(255,255,255,' + K.z(0.05, 0.3).toFixed(2) + ')');
        if (m[1]) tekst(m[1], X + 12, Y + 20, 104, 20, '#1f4fc0', null, 1.3); else for (i = 0; i < 8; i++) { pr(X + 4 + i * 15.4, Y + 34, 12.4, 17, '#1e419c'); pr(X + 4 + i * 15.4, Y + 34, 12.4, 4, '#3f69cc'); pr(X + 4 + i * 15.4, Y + 51, 12.4, 5, '#16306f'); }
        [0, 31, 62.5, 94, 125].forEach(function (a) { pr(X + a, Y, 3, 64, '#d8343c'); }); pr(X, Y, 128, 3, '#d8343c'); pr(X, Y + 61, 128, 3, '#8d2026');
      }); blask([512, 272, 256, 64], 0.36); blask(M.pleksiA, 0.36);
      /* pod trybuną od ulicy: krata, bar, sklep kibica, kasy (po 128 px) */
      pr(0, 224, 512, 60, '#2b3038', '#050608'); for (i = 0; i < 128; i += 5) pr(i, 238, 1.8, 46, '#aeb5be'); pr(0, 238, 128, 2, '#cfd5dc'); pr(0, 260, 128, 2, '#cfd5dc'); pr(0, 224, 128, 14, '#dfe3e8', '#5a5e64'); tekst('SEKTORY B1–B4', 12, 226.6, 104, 9, NIEB, '#101a3a');
      pr(128, 224, 128, 60, '#e4e7eb', '#1d1f22'); pr(128, 224, 128, 15, CZER, '#7a141c'); tekst('BAR POD TRYBUNĄ', 140, 227, 104, 9, '#ffffff', '#ffffff'); szyba(136, 243, 74, 22, 1); pr(134, 264, 78, 4, '#8a6a42'); [150, 176, 196].forEach(function (a) { pr(a, 250, 8, 15, '#7a3f2a', '#2a140c'); pr(a + 1.5, 245, 5, 5, '#d9a47c', '#5c4030'); }); pr(218, 243, 32, 34, '#23282f'); tekst('ŻUREK 9 zł', 221, 247, 26, 5, '#fff'); tekst('BUŁA 12 zł', 221, 256, 26, 5, '#fff');
      pr(256, 224, 128, 60, '#e4e7eb', '#1d1f22'); pr(256, 224, 128, 15, NIEB, '#12265c'); tekst('SKLEP KIBICA', 270, 227, 100, 9.5, '#ffffff', '#ffffff'); szyba(262, 243, 82, 34, 1); for (i = 0; i < 6; i++) { pr(266 + i * 13, 247, 9, 14, i % 2 ? CZER : NIEB); pr(269 + i * 13, 247, 3, 14, i % 2 ? NIEB : '#fff'); pr(266 + i * 13, 264, 9, 10, i % 3 ? '#f1f2f4' : CZER); } pr(350, 242, 26, 42, NIEB, '#10204d'); szyba(353, 246, 20, 22, 1); pr(371, 268, 2, 6, '#fff');
      pr(384, 224, 128, 60, '#e4e7eb', '#1d1f22'); pr(384, 224, 128, 15, NIEB, '#12265c'); tekst('KASY BILETOWE', 398, 227, 100, 9.5, '#ffffff', '#ffffff'); for (i = 0; i < 3; i++) { var kx = 391 + i * 40; pr(kx, 243, 34, 23, '#30363f'); szyba(kx + 2, 245, 30, 19, 1); pr(kx - 1, 264, 36, 4, '#aab1ba'); pr(kx + 12, 258, 10, 6, '#1c2027'); tekst(String(i + 1), kx + 3, 247, 6, 6, '#fff', '#fff'); } pr(0, 281, 512, 3, 'rgba(0,0,0,.35)');
      /* przęsło budynku klubowego: kremowy tynk, dwa okna (drugi wariant z innymi zasłonami) */
      [0, 1].forEach(function (n) {
        var X = 768 + n * 72; pr(X, 312, 72, 200, '#e6dcbe'); for (i = 0; i < 60; i++) pr(X + K.l() * 60, 312 + K.l() * 188, K.z(4, 12), K.z(2, 10), K.ton(0.08)); [[340, 1 - n], [432, n]].forEach(function (o, k) {
          var Y = o[0], w = 40, h = 54, a = X + 16; pr(a - 5, Y - 5, w + 10, h + 9, '#f4ecd6'); pr(a - 5, Y - 6, w + 10, 1.6, 'rgba(0,0,0,.18)'); pr(a - 7, Y + h + 2, w + 14, 5, '#d5caa8'); pr(a - 7, Y + h + 7, w + 14, 2, 'rgba(0,0,0,.25)'); pr(a, Y, w, h, '#ffffff'); [0, 1].forEach(function (s) { szyba(a + 3 + s * 18, Y + 3, 16, 14, 0); szyba(a + 3 + s * 18, Y + 20, 16, h - 23, 0); });
          if (o[1]) { [0, 1].forEach(function (s) { pr(a + 3 + s * 18, Y + 20, 16, h - 23, 'rgba(120,170,215,.75)'); }); } e.fillStyle = (k + n) % 2 ? '#ffd890' : '#000000'; if ((k + n) % 2) { e.globalAlpha = 0.8; [0, 1].forEach(function (s) { e.fillRect(a + 3 + s * 18, Y + 3, 16, 14); e.fillRect(a + 3 + s * 18, Y + 20, 16, h - 23); }); e.globalAlpha = 1; }
        }); pr(X, 414, 72, 5, '#f4ecd6'); pr(X, 419, 72, 1.6, 'rgba(0,0,0,.2)');
      });
      /* drzwi budynku klubowego i lampy na maszcie (6 w rzędzie) */
      pr(912, 330, 64, 80, '#f4ecd6', '#3a3428'); pr(918, 334, 52, 76, NIEB, '#10204d'); szyba(922, 338, 44, 14, 1); [922, 946].forEach(function (a) { szyba(a, 357, 20, 34, 1); pr(a, 394, 20, 12, '#17327c'); }); pr(941, 376, 2, 10, '#e8ebef'); pr(945, 376, 2, 10, '#e8ebef');
      pr(912, 312, 96, 16, '#343a44', '#b9c9dc'); for (i = 0; i < 6; i++) { x.fillStyle = '#c9d0d8'; x.fillRect(913 + i * 16, 313, 14, 14); x.fillStyle = '#fdfeff'; e.fillStyle = '#ffffff'; [x, e].forEach(function (c) { c.beginPath(); c.arc(920 + i * 16, 320, 6, 0, 7); c.fill(); }); }
      /* flaga klubowa: czerwień nad błękitem, z fałdami */
      pr(912, 412, 60, 18, CZER); pr(912, 430, 60, 18, NIEB); pr(912, 428.6, 60, 2.8, '#ffffff'); tekst('RKS', 926, 420, 32, 19, '#ffffff', null, 1.2); for (i = 0; i < 6; i++) { var gf = x.createLinearGradient(912 + i * 10, 0, 922 + i * 10, 0); gf.addColorStop(0, 'rgba(0,0,0,0)'); gf.addColorStop(0.5, i % 2 ? 'rgba(0,0,0,.2)' : 'rgba(255,255,255,.12)'); gf.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gf; x.fillRect(912 + i * 10, 412, 10, 36); } blask([912, 412, 60, 36], 0.3);
      /* kibice: przód postaci 24×30 (koszulka, szalik, ręce, spodnie) i głowy: twarz 12 px, bok 12 px, czubek 8 px */
      [[CZER, NIEB], [CZER, CZER], ['#23262f', CZER], [NIEB, CZER], ['#f1f2f4', CZER], [CZER, NIEB], ['#6f7f94', NIEB], ['#2b2f3a', NIEB], ['#e6c22f', '#3f7a4a'], ['#e8f03a', '#e8f03a']].forEach(function (k, n) {
        var X = 512 + n * 24, Y = 402, sp = ['#2a3550', '#1c1e24', '#3d4a63', '#4a4338'][n % 4]; pr(X, Y, 24, 30, sp); pr(X, Y, 24, 18, k[0]); if (n === 0 || n === 5) [4, 10, 16].forEach(function (a) { pr(X + a, Y + 3, 3.4, 15, NIEB); }); pr(X, Y + 3, 4, 14, 'rgba(0,0,0,.2)'); pr(X + 20, Y + 3, 4, 14, 'rgba(0,0,0,.2)'); pr(X, Y + 17, 4, 4, '#dba47c'); pr(X + 20, Y + 17, 4, 4, '#dba47c'); pr(X + 11.4, Y + 21, 1.4, 9, 'rgba(0,0,0,.35)');
        if (n < 8 && n !== 2) { pr(X + 7, Y, 10, 3.4, k[1]); pr(X + 9, Y, 2.4, 3.4, '#ffffff'); pr(X + 13, Y, 2.4, 3.4, '#ffffff'); pr(X + 8, Y + 3, 3.4, 9, k[1]); pr(X + 8, Y + 7, 3.4, 2, '#ffffff'); } if (n === 9) { pr(X, Y + 9, 24, 2.4, '#d8dde2'); pr(X + 11, Y, 2, 18, '#b9bf2c'); }
      }); blask(M.kibice, 0.42);
      [['#e8b48c', '#3a2a1e'], ['#d9a07a', '#1d1a18'], ['#eec4a0', '#8a6a42'], ['#e0ab86', '#b9b5ae']].forEach(function (k, n) { var X = 512 + n * 32, Y = 434; pr(X, Y, 12, 12, k[0]); pr(X, Y, 12, 3.6, k[1]); pr(X + 2.6, Y + 5, 2, 1.6, '#2a211c'); pr(X + 7.4, Y + 5, 2, 1.6, '#2a211c'); pr(X + 4, Y + 9, 4, 1, '#9a5a48'); pr(X + 12, Y, 12, 12, k[0]); pr(X + 12, Y, 12, 4, k[1]); pr(X + 12, Y, 6, 8.4, k[1]); pr(X + 24, Y, 8, 12, k[1]); }); blask(M.glowy, 0.42);
      PALN.forEach(function (n, i) { pr(i % 36 * 14, 474 + Math.floor(i / 36) * 14, 14, 14, PAL[n][0], PAL[n][1]); });
    },
    rysuj: function (R) {
      var i, j, G = [0, 1, 0], DO = [0, -1, 0], BIAL = '#ffffff';
      function t(m, a, b, c, d) { var q = M[m]; return R.tx(q[0] + (a || 0), q[1] + (b || 0), c || q[2], d || q[3]); }
      function P(n) { var i = PALN.indexOf(n); return R.tx(i % 36 * 14 + 3, 474 + Math.floor(i / 36) * 14 + 3, 8, 8); }
      function uv(k) { return typeof k === 'string' ? P(k) : k; }
      /* ściana od lewej do prawej (patrząc z zewnątrz), poziom w górę i w dół, skrzynka; uv: kawałek płótna albo nazwa z palety */
      function sc(x1, y1, x2, y2, h0, h1, w, k, k2) { R.quad([x1, h0, y1], [x2, h0, y2], [x2, h1, y2], [x1, h1, y1], [y1 - y2, 0, x2 - x1], k || BIAL, uv(w), k2); }
      function poz(x, y, x2, y2, h, w, k) { R.quad([x, h, y2], [x2, h, y2], [x2, h, y], [x, h, y], G, k || BIAL, uv(w)); } function spod(x, y, x2, y2, h, w, k) { R.quad([x, h, y], [x2, h, y], [x2, h, y2], [x, h, y2], DO, k || BIAL, uv(w)); }
      function skrz(x, y, h, w, d, g, p, k) { sc(x, y + d, x + w, y + d, h, h + g, p, k); sc(x + w, y, x, y, h, h + g, p, k); sc(x, y, x, y + d, h, h + g, p, k); sc(x + w, y + d, x + w, y, h, h + g, p, k); poz(x, y, x + w, y + d, h + g, p, k); if (h > 25) spod(x, y, x + w, y + d, h, p, k); }
      function dwa(a, b, c, d, n, w, k) { R.quad(a, b, c, d, n, k || BIAL, uv(w)); R.quad(a, b, c, d, [-n[0], -n[1], -n[2]], k || BIAL, uv(w)); }
      /* napis z brył: O = środek podstawy, r = w prawo, n = przód, s = wysokość, gr = grubość */
      function napis(txt, O, r, n, s, gr, w, bok) {
        var X = -szerNapisu(txt) / 2; function pk(a, b, g) { return [O[0] + r[0] * a * s - n[0] * g, O[1] + b * s, O[2] + r[2] * a * s - n[2] * g]; }
        txt.split('').forEach(function (z) {
          BRYL[z].slice(1).forEach(function (q) { var c = [0, 1, 2, 3].map(function (a) { return [X + q[a * 2], q[a * 2 + 1]]; }); R.quad(pk(c[0][0], c[0][1], 0), pk(c[1][0], c[1][1], 0), pk(c[2][0], c[2][1], 0), pk(c[3][0], c[3][1], 0), n, BIAL, uv(w));
            if (gr) for (var a = 0; a < 4; a++) { var A = c[a], B = c[(a + 1) % 4], dx = B[0] - A[0], dh = B[1] - A[1]; R.quad(pk(A[0], A[1], 0), pk(B[0], B[1], 0), pk(B[0], B[1], gr), pk(A[0], A[1], gr), [r[0] * dh, -dx, r[2] * dh], BIAL, uv(bok)); } });
          X += BRYL[z][0] + 0.16;
        });
      }
      /* flaga na maszcie: dwa pasy, dwa załamania; (ux, uy) = kierunek wiatru */
      function flaga(x, y, h0, h1, w, g, ka, kb) { R.belka(x, y, h0, x, y, h1, 0.55, '#e4e7eb'); [[0, 0], [0.5, 2.6], [1, -1]].forEach(function (b, n, T) { if (!n) return; var a = T[n - 1]; [[ka, 0.5, 1], [kb, 0, 0.5]].forEach(function (c) { dwa([x + a[0] * w, h1 - g * (1 - c[1]) - a[0] * 2, y + a[1]], [x + b[0] * w, h1 - g * (1 - c[1]) - b[0] * 2, y + b[1]], [x + b[0] * w, h1 - g * (1 - c[2]) - b[0] * 2, y + b[1]], [x + a[0] * w, h1 - g * (1 - c[2]) - a[0] * 2, y + a[1]], [0, 0.1, 1], c[0]); }); }); }

      /* ---------- ziemia dookoła ---------- */
      var ZK = KRAW + 0.3; R.ziemia(Q.x, Q.y, Q.x2, 1700, ZK, '#73777d', R.ASF); [[9437, 1700, 9512, Q.y2], [10088, 1700, 10140, Q.y2], [9512, 1700, 10088, 1750], [9512, 2136, 9744, Q.y2], [9856, 2136, 10088, Q.y2], [9376, 1940, 9437, 2010]].forEach(function (z) { R.ziemia(z[0], z[1], z[2], z[3], ZK, '#a3a5a6', R.KOSTKA); }); R.ziemia(9744, 2136, 9856, Q.y2, ZK, '#7d8188', R.ASF); R.ziemia(9996, 1700, 10092, 1750, ZK + 0.2, '#7d8188', R.ASF); R.ziemia(9400, 1697, 9437, 1940, ZK, '#a3a5a6', R.KOSTKA);
      R.ziemia(9700, 1598, 9900, 1612, ZK + 0.2, '#b9b2a2', R.KOSTKA); for (i = 0; i < 8; i++) R.linia(9315 + i * 28, 1640, 1.6, 50, '#e8e8e2', ZK + 0.2); [9604, 9654, 9704, 9896, 9946, 9996].forEach(function (x) { R.linia(x - 0.8, 1600, 1.6, 26, '#e8e8e2', ZK + 0.2); }); for (i = 0; i < 6; i++) R.linia(9750 + i * 18.6, 2150 + 0, 9, 40, i % 2 ? '#7d8188' : '#c9ccd0', ZK + 0.1);

      /* ---------- murawa, pobocze ze sztucznej trawy, linie i bramki ---------- */
      (function () {
        var nx = 18, ny = 12, w = (BX2 - BX) / nx, h = (BY2 - BY) / ny, z1 = KRAW + 0.5, L = 2, KO = 47; function lin(x, y, x2, y2) { poz(x, y, x2, y2, z1, 'linia'); }
        for (i = 0; i < nx; i++) for (j = 0; j < ny; j++) { var v = t(i % 2 ? 'trawaB' : 'trawaA'), x = BX + i * w, y = BY + j * h; if (R.l() < 0.5) v = [v[2], v[1], v[0], v[3]]; if (R.l() < 0.5) v = [v[0], v[3], v[2], v[1]]; poz(x, y, x + w, y + h, Z0, v, R.mn([1, 1, 1], R.z(0.95, 1))); }
        for (i = 0; i < 9; i++) { poz(9512 + i * 64, 1750, 9576 + i * 64, BY, Z0, t('sztuczna', 0, 0, 64, 20)); poz(9512 + i * 64, BY2, 9576 + i * 64, 2136, Z0, t('sztuczna', 0, 20, 64, 20)); } for (i = 0; i < 6; i++) { poz(9512, BY + i * 58.34, BX, BY + (i + 1) * 58.34, Z0, t('sztuczna', 0, 0, 20, 64)); poz(BX2, BY + i * 58.34, 10088, BY + (i + 1) * 58.34, Z0, t('sztuczna', 30, 0, 20, 64)); }
        lin(BX, BY, BX2, BY + L); lin(BX, BY2 - L, BX2, BY2); lin(BX, BY, BX + L, BY2); lin(BX2 - L, BY, BX2, BY2); lin(OX - 1, BY, OX + 1, BY2);
        [[BX, 1], [BX2, -1]].forEach(function (b) { [[85, 104], [28, 47]].forEach(function (p) { var a = b[0], c = b[0] + b[1] * p[0], x0 = Math.min(a, c), x1 = Math.max(a, c); lin(x0, OY - p[1], x1, OY - p[1] + L); lin(x0, OY + p[1] - L, x1, OY + p[1]); lin(c - 1, OY - p[1], c + 1, OY + p[1]); }); luk(b[0] + b[1] * 57, OY, KO, b[1] > 0 ? -0.93 : PI - 0.93, 1.86, 10); kolo(b[0] + b[1] * 57, OY, 2.4, 8); });
        luk(OX, OY, KO, 0, 6.2832, 36); kolo(OX, OY, 2.6, 8); [[BX, BY, 0], [BX2, BY, 1], [BX2, BY2, 2], [BX, BY2, 3]].forEach(function (c) { luk(c[0], c[1], 7, c[2] * PI / 2, PI / 2, 4); });
        function luk(x, y, r, a, k, n) { for (var i = 0; i < n; i++) { var p = a + k * i / n, q = a + k * (i + 1) / n; R.quad([x + Math.cos(p) * r, z1, y + Math.sin(p) * r], [x + Math.cos(q) * r, z1, y + Math.sin(q) * r], [x + Math.cos(q) * (r - L), z1, y + Math.sin(q) * (r - L)], [x + Math.cos(p) * (r - L), z1, y + Math.sin(p) * (r - L)], G, BIAL, P('linia')); } }
        function kolo(x, y, r, n) { for (var i = 0; i < n; i += 2) { var p = 6.2832 * i / n, q = 6.2832 * (i + 1) / n, s = 6.2832 * (i + 2) / n; R.quad([x, z1, y], [x + Math.cos(p) * r, z1, y + Math.sin(p) * r], [x + Math.cos(q) * r, z1, y + Math.sin(q) * r], [x + Math.cos(s) * r, z1, y + Math.sin(s) * r], G, BIAL, P('linia')); } }
        [[BX, -1], [BX2, 1]].forEach(function (b) { // bramki z siatką z cienkich pasków
          var g = b[0], d = b[1], y0 = OY - 28, y1 = OY + 28, H = 23, T = 12; [y0, y1].forEach(function (y) { R.walec(g, y, 0, 0.9, 0.9, H + 0.8, 6, BIAL, null, P('neon')); }); R.belka(g, y0, H, g, y1, H, 0.9, BIAL);
          function nic(a, b) { var u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], pion = Math.abs(u[1]) > 4, n = pion ? [0, 0, 0.26] : [0, 0.26, 0]; dwa([a[0] - n[0], a[1] - n[1], a[2] - n[2]], [b[0] - n[0], b[1] - n[1], b[2] - n[2]], [b[0] + n[0], b[1] + n[1], b[2] + n[2]], [a[0] + n[0], a[1] + n[1], a[2] + n[2]], pion || Math.abs(u[2]) > 4 ? [1, 0, 0] : [0, 0, 1], 'linia'); }
          for (i = 0; i <= 10; i++) { var y = y0 + i * 5.6; nic([g + d * T, 1, y], [g + d * T * 0.55, H, y]); nic([g + d * T * 0.55, H, y], [g, H, y]); } for (i = 1; i < 5; i++) { nic([g + d * T * (1 - 0.45 * i / 5), H * i / 5, y0], [g + d * T * (1 - 0.45 * i / 5), H * i / 5, y1]); [y0, y1].forEach(function (y) { nic([g, H * i / 5, y], [g + d * T * (1 - 0.45 * i / 5), H * i / 5, y]); }); }
        });
        [[BX, BY], [BX2, BY], [BX2, BY2], [BX, BY2]].forEach(function (c, n) { R.cienkie(c[0], c[1]); R.walec(c[0], c[1], 0, 0.4, 0.4, 16, 5, '#f4f1ea'); R.wlasne(); dwa([c[0], 11, c[1]], [c[0] + 7, 11, c[1] - 2], [c[0] + 7, 15.6, c[1] - 2], [c[0], 15.6, c[1]], [0, 0, 1], n % 2 ? 'nieb' : 'czer'); });
      })();

      /* ---------- kibic: tułów i głowa; z = wysokość barków nad miejscem, tyl = rysuj też plecy ---------- */
      function kibic(U, u, v, h, z, kol, sk, wl, tyl) {
        var m = U.m, a = 2.2, b = 1.35, d = 1.4, c = 0.95, g = h + z, w = 0.95, T = g + 3.6, le = [-U.r[0], 0, -U.r[2]], ty = [-U.f[0], 0, -U.f[2]], pk = P(kol), ph = P(wl); function f(p, q, r, s, n, w) { R.quad(p, q, r, s, n, BIAL, w); }
        f(m(u - a, v - d, h), m(u + a, v - d, h), m(u + b, v - c, g), m(u - b, v - c, g), U.f, pk); f(m(u - a, v + d, h), m(u - a, v - d, h), m(u - b, v - c, g), m(u - b, v + c, g), le, pk); f(m(u + a, v - d, h), m(u + a, v + d, h), m(u + b, v + c, g), m(u + b, v - c, g), U.r, pk);
        f(m(u - w, v - w, g - 0.3), m(u + w, v - w, g - 0.3), m(u + w, v - w, T), m(u - w, v - w, T), U.f, P(sk)); f(m(u - w, v + w, g - 0.3), m(u - w, v - w, g - 0.3), m(u - w, v - w, T), m(u - w, v + w, T), le, ph); f(m(u + w, v - w, g - 0.3), m(u + w, v + w, g - 0.3), m(u + w, v + w, T), m(u + w, v - w, T), U.r, ph); f(m(u - w, v - w, T), m(u + w, v - w, T), m(u + w, v + w, T), m(u - w, v + w, T), G, ph);
        if (tyl) { f(m(u + a, v + d, h), m(u - a, v + d, h), m(u - b, v + c, g), m(u + b, v + c, g), ty, pk); f(m(u + w, v + w, g - 0.3), m(u - w, v + w, g - 0.3), m(u - w, v + w, T), m(u + w, v + w, T), ty, ph); }
      }
      var UB = ['k0', 'k0', 'k0', 'k0', 'k0', 'k3', 'k3', 'k2', 'k1', 'k1', 'k4', 'k5'], UG = ['k7', 'k7', 'k6', 'k3', 'k2'], SK = ['s0', 's0', 's1'], WL = ['w0', 'w0', 'w1', 'w2', 'w3'];

      /* ---------- trybuny ---------- */
      TR.forEach(function (o) {
        var U = uklad(o), m = U.m, D = glab(o), H = szczyt(o), r, s, u, tyl = [-U.f[0], 0, -U.f[2]], lewo = [-U.r[0], 0, -U.r[2]], gl = o.s === 'N', su = 0, ile = o.sek.length - 1, pr, v0 = o.pom - 2, wid = o.s === 'S' || o.s === 'E';
        function q(u0, u1, v0, h0, v1, h1, n, k, w, k2) { R.quad(m(u0, v0, h0), m(u1, v0, h0), m(u1, v1, h1), m(u0, v1, h1), n, k || BIAL, uv(w), k2); }
        o.sek.forEach(function (w) { su += w[0] * KRZ; }); pr = (o.dl - su) / ile;
        for (r = 0; r < o.n; r++) {
          var f = o.h + r * WZ, vb = v0 + (r - 1) * GL + 6.6, vs = v0 + r * GL + 3.6, kk = R.mn([1, 1, 1], gl ? [1, 0.96, 0.9][r] || 0.84 : 1), lv = r < 1 ? 0 : r < 2 ? 1 : r < 3 ? 2 : 3; u = 0; if (!r) q(0, o.dl, gl ? 6 : 0, f, vs, f, G, null, 'beton');
          o.sek.forEach(function (w, no) {
            for (s = 0; s < w[0];) {
              var bi = biale(w, r, s), d = 1; while (s + d < w[0] && d < 16 && biale(w, r, s + d) === bi) d++; var p = Math.floor(R.l() * (17 - d)) * 16, a = u + s * KRZ, b = a + d * KRZ, Y = (bi ? 4 : lv) * 52, A = t('krzesla', p, Y + 32, d * 16, 20), B = t('krzesla', p, Y, d * 16, 32); if (R.l() < 0.5) { A = [A[2], A[1], A[0], A[3]]; B = [B[2], B[1], B[0], B[3]]; }
              if (r) q(a, b, vb, f, vs, f, G, kk, A); q(a, b, vs, f, vs + 3, f + 8.4, U.f, kk, B); s += d;
            }
            for (s = 0; s < w[0]; s++) if (!biale(w, r, s)) { // kibice; na trybunie za bramką stoją i trzymają szaliki
              var sr = o.s === 'W' ? 1.35 - Math.abs(no - 2.5) * 0.36 : 1; if (R.l() > o.tlum * sr || r === o.n - 1 && gl) continue; var g = o.s === 'E', st = o.s === 'W', su2 = u + (s + 0.5) * KRZ + R.z(-0.4, 0.4); kibic(U, su2, vs + (st ? -0.6 : 0.1), f + (st ? 1 : 4.4), st ? 12.8 + R.z(-0.6, 0.8) : 6.8 + R.z(-0.4, 0.6), R.jeden(g ? UG : UB), R.jeden(SK), R.jeden(WL), wid);
              if (st && R.l() < 0.2) dwa(m(su2 - 4.6, vs - 1.9, f + 18.6), m(su2 + 4.6, vs - 1.9, f + 18.6), m(su2 + 4.6, vs - 1.9, f + 20.6), m(su2 - 4.6, vs - 1.9, f + 20.6), U.f, t('szalik'));
            }
            u += w[0] * KRZ; if (no < ile) { q(u, u + pr, vs, f, vs, f + WZ, U.f, kk, t('schody', 0, 24, 48, 24)); q(u, u + pr, vs, f + WZ, vs + GL, f + WZ, G, kk, t('schody')); u += pr; }
          });
        }
        q(0, o.dl, v0 + o.n * GL - 0.6, H + 3.6, D, H + 3.6, G, null, 'stal');
        /* barierka z przodu z żółtymi bramkami */
        function rura(u0, u1, v, h, g) { dwa(m(u0, v, h - g), m(u1, v, h - g), m(u1, v, h + g), m(u0, v, h + g), U.f, 'stal'); } var vp = gl ? 6.4 : 0.6, np = Math.round(o.dl / 26); rura(0, o.dl, vp, o.h + 11, 0.7); if (o.s !== 'W') rura(0, o.dl, vp, o.h + 5.6, 0.45); for (i = 0; i <= np; i++) { var up = Math.min(o.dl - 0.6, Math.max(0.6, o.dl * i / np)); dwa(m(up - 0.6, vp, o.h), m(up + 0.6, vp, o.h), m(up + 0.6, vp, o.h + 11), m(up - 0.6, vp, o.h + 11), U.f, 'stal'); }
        (gl ? [96, 288] : o.s === 'W' ? [] : [o.dl * 0.5 - 5]).forEach(function (a) { [[a, a + 1.6, 0, 12], [a + 8.4, a + 10, 0, 12], [a, a + 10, 10.6, 12.2], [a, a + 10, 4.6, 6]].forEach(function (z) { dwa(m(z[0], vp - 0.4, o.h + z[2]), m(z[1], vp - 0.4, o.h + z[2]), m(z[1], vp - 0.4, o.h + z[3]), m(z[0], vp - 0.4, o.h + z[3]), U.f, 'zolty'); }); });
        /* policzki w barwach klubu */
        [[-0.4, lewo], [o.dl + 0.4, U.r]].forEach(function (w) { [w[1], [-w[1][0], 0, -w[1][2]]].forEach(function (n, i) { R.quad(m(w[0], gl ? 6 : 0, o.h - 5), m(w[0], D, H - 5), m(w[0], D, H + 9), m(w[0], gl ? 6 : 0, o.h + 9), n, i ? '#d9dde3' : BIAL, P(w[0] < 0 ? 'nieb' : 'czer')); }); });
        if (gl) { [[0, lewo], [o.dl, U.r]].forEach(function (w) { R.quad(m(w[0], 0, 0), m(w[0], D, 0), m(w[0], D, H), m(w[0], 5, o.h), w[1], BIAL, t('blacha')); }); return; }
        q(0, o.dl, 0, 0, 0, o.h, U.f, null, 'szary'); q(0, o.dl, D - 1, H - 5, 2, o.h - 5, DO, null, 'podium');
        /* stalowy szkielet pod trybuną: słupy przy tylnej krawędzi, zastrzały i rygle */
        var nr = Math.round(o.dl / 40); if (o.s !== 'S') for (i = 0; i <= nr; i++) {
          var uu = 1.2 + (o.dl - 2.4) * i / nr, A = m(uu, D - 1.4, 0), B = m(uu, D * 0.5, 0); R.belka(A[0], A[2], 0, A[0], A[2], H + 8, 1.1, STAL); R.belka(B[0], B[2], 0, A[0], A[2], H - 6, 0.8, STAL);
          if (i < nr) { var u2 = 1.2 + (o.dl - 2.4) * (i + 1) / nr, E = m(u2, D - 1.4, 0); R.belka(i % 2 ? A[0] : E[0], i % 2 ? A[2] : E[2], 2, i % 2 ? E[0] : A[0], i % 2 ? E[2] : A[2], H - 6, 0.6, STAL); }
        } else [0, o.dl].forEach(function (w) { var A = m(w, D - 1.4, 0), B = m(w, D * 0.5, 0); R.belka(A[0], A[2], 0, B[0], B[2], H * 0.6, 0.8, STAL); R.belka(B[0], B[2], 0, A[0], A[2], H - 6, 0.8, STAL); });
      });

      /* ---------- niebieska ściana za bramką i flagi kibiców ---------- */
      for (i = 0; i < 4; i++) { var ya = 2080 - i * 68.5, yb = ya - 68.5; sc(9437, ya, 9437, yb, 52, 100, t('mur')); sc(9434, yb, 9434, ya, 24, 100, t('mur')); sc(9508.6, ya, 9508.6, yb, 12.4, 23, t('banery', i % 2 * 256, (i >> 1) * 30, 256, 30)); } sc(9508.2, 1806, 9508.2, 2080, 12.4, 23, 'czer', '#8a8f98');
      poz(9434, 1806, 9437, 2080, 100, 'bialy'); sc(9434, 2080, 9437, 2080, 24, 100, 'scian'); sc(9437, 1806, 9434, 1806, 24, 100, 'scian');
      napis('RAKÓW', [9437.5, 63, OY], [0, 0, -1], [1, 0, 0], 26, 0, 'neon'); napis('RAKÓW', [9433.4, 40, OY], [0, 0, 1], [-1, 0, 0], 38, 0, 'neon'); [[2077, 0, 0], [1871, 1, 0]].forEach(function (a) { sc(9437.5, a[0], 9437.5, a[0] - 62, 68, 83.5, t('logo', a[1] * 128, a[2] * 32, 128, 32)); });
      [[1862, 20, 'czer', 'nieb'], [1968, 24, 'nieb', 'czer'], [2034, 18, 'bialy', 'czer']].forEach(function (f) { flaga(9474 - f[1] * 0.3, f[0], 30, 88, 24, 16, f[2], f[3]); });
      sc(10092.6, 1886, 10092.6, 1944, 10.4, 20.6, t('banery', 0, 60, 256, 30), null); sc(10134.6, 1970, 10134.6, 1916, 45, 57, 'szary'); sc(10133.6, 1916, 10133.6, 1970, 45, 57, t('sektor')); // goście

      /* ---------- trybuny od 7 Kamienic: ściana z nazwą klubu, pod nią kasy, sklep i bar ---------- */
      [9530, 9864].forEach(function (x, n) {
        for (i = 0; i < 4; i++) { var a = x + i * 51.5, b = a + 51.5; sc(a, 2203.7, b, 2203.7, 26, 74, t('mur')); sc(b, 2201.4, a, 2201.4, 46, 74, t('mur')); sc(a, 2198, b, 2198, 0, 26, t('parter', (n ? [3, 2, 0, 1] : [1, 0, 2, 3])[i] * 128, 0, 128, 60)); }
        spod(x, 2198, x + 206, 2203.7, 26, 'neon'); poz(x, 2201.4, x + 206, 2203.7, 74, 'bialy'); sc(x, 2203.8, x + 206, 2203.8, 26, 28.4, 'czer'); sc(x, 2203.8, x + 206, 2203.8, 72, 74, 'bialy'); sc(x, 2201.4, x, 2203.7, 26, 74, 'scian'); sc(x + 206, 2203.7, x + 206, 2201.4, 26, 74, 'scian');
        for (i = 0; i <= 4; i++) skrz(x + 0.2 + i * 50.9, 2201.6, 0, 2, 2, 26, 'stal'); napis(n ? 'CZĘSTOCHOWA' : 'STADION RKS', [x + 103, 40.5, 2203.9], [1, 0, 0], [0, 0, 1], 18.6, 0, 'neon');
        [0, 1, 2].forEach(function (k) { sc(x + 63 + k * 67, 2201.2, x + 11 + k * 67, 2201.2, 53, 66, t('logo', (k + n) % 2 * 128, (k + n >> 1) % 2 * 32, 128, 32)); }); [6, 72, 138].forEach(function (d, k) { flaga(n ? x + 206 - d : x + d, 2202.4, 72, 122, 28, 18, (k + n) % 2 ? 'nieb' : 'czer', (k + n) % 2 ? 'czer' : 'nieb'); });
        var gx = n ? 9864 : 9736, zn = n ? -1 : 1; R.quad([gx, 0, 2140], [gx, 0, 2203], [gx, 58, 2203], [gx, 10, 2140], [zn, 0, 0], BIAL, P('scian')); // bok przy przejeździe
      });

      /* ---------- brama wjazdowa ---------- */
      [9736, 9856].forEach(function (x, n) { for (i = 0; i < 4; i++) skrz(x, 2192, i * 26.5, 8, 11.8, 26.5, (i + n) % 2 ? 'nieb' : 'czer'); });
      for (i = 0; i < 2; i++) { sc(9744 + i * 56, 2201, 9800 + i * 56, 2201, 64, 104, t('mur')); sc(9856 - i * 56, 2196, 9800 - i * 56, 2196, 64, 104, t('mur')); } poz(9744, 2196, 9856, 2201, 104, 'bialy'); spod(9744, 2196, 9856, 2201, 64, 'neon');
      napis('RAKÓW', [OX, 76, 2203.8], [1, 0, 0], [0, 0, 1], 21.5, 2.8, 'neon', 'czer'); napis('RAKÓW', [OX, 74, 2195.4], [-1, 0, 0], [0, 0, -1], 22, 0, 'neon'); sc(9748, 2201.4, 9852, 2201.4, 65, 73.6, t('szyld'));

      /* ---------- trybuna główna: banery na skarpie, loże, dach na kratownicach ---------- */
      (function () {
        [[0, 96, 0, 0], [106, 179, 0, 28], [213, 288, 128, 28], [298, 392, 128, 0]].forEach(function (b) { R.quad([9604 + b[0], 0, 1744], [9604 + b[1], 0, 1744], [9604 + b[1], 18, 1738], [9604 + b[0], 18, 1738], [0, 0.3, 1], BIAL, t('pas', b[2], b[3], 128, 28)); }); [[96, 106], [179, 213], [288, 298]].forEach(function (b) { R.quad([9604 + b[0], 0, 1744], [9604 + b[1], 0, 1744], [9604 + b[1], 18, 1738], [9604 + b[0], 18, 1738], [0, 0.3, 1], BIAL, b[0] === 179 ? P('beton') : t('schody')); });
        for (i = 0; i < 2; i++) sc(9702 + i * 98, 1668, 9800 + i * 98, 1668, 61, 85, t('loze')); [[9604, 9702], [9898, 9996]].forEach(function (b) { for (i = 0; i < 2; i++) { var a = b[0] + i * 49; sc(a, 1667.8, a + 49, 1667.8, 58, 79, t('blacha')); sc(a + 49, 1662, a, 1662, 0, 79, t('blacha')); } poz(b[0], 1662, b[1], 1668, 79, 'stal'); sc(b[0] + 38, 1668.4, b[0] + 60, 1668.4, 68, 75, 'bialy'); });
        sc(9604, 1662, 9604, 1668, 0, 79, 'stal'); sc(9996, 1668, 9996, 1662, 0, 79, 'stal'); napis('RAKÓW', [9653, 44, 1661.4], [-1, 0, 0], [0, 0, -1], 18, 1, 'nieb', 'nieb'); napis('RAKÓW', [9947, 44, 1661.4], [-1, 0, 0], [0, 0, -1], 18, 1, 'czer', 'czer');
        var X = 9598, X2 = 10002, T0 = 1656, T1 = 1750, D0 = 89, D1 = 101; R.polac([X2, D0, T0], [X, D0, T0], [X, D1, T1], [X2, D1, T1], [0, 1, 0], '#f3f5f8', R.PAS.miedz); R.quad([X, D0 - 2, T0], [X2, D0 - 2, T0], [X2, D1 - 2, T1], [X, D1 - 2, T1], DO, BIAL, P('sufit'));
        sc(X, T1, X2, T1, D1 - 6, D1 + 2.4, t('fascja', 0, 0, 58, 24)); sc(9645, T1 + 0.5, 9955, T1 + 0.5, D1 - 7, D1 + 3.4, t('fascja')); sc(X2, T0, X, T0, D0 - 4, D0 + 1, 'nieb'); [[X, [-1, 0, 0]], [X2, [1, 0, 0]]].forEach(function (w) { R.quad([w[0], D0 - 4, T0], [w[0], D1 - 6, T1], [w[0], D1 + 2.4, T1], [w[0], D0 + 1, T0], w[1], BIAL, P('nieb')); });
        for (i = 0; i < 9; i++) { var bx = 9608 + i * 48; R.belka(bx, 1669.4, 62, bx, 1669.4, 88, 1, '#dfe3e8'); R.belka(bx, 1669.4, 79, bx, 1746, D1 - 9, 0.9, '#dfe3e8'); R.belka(bx, 1669.4, 70, bx, 1692, 86, 0.7, '#dfe3e8'); R.belka(bx, 1692, 84, bx, 1720, 95, 0.5, '#dfe3e8'); if (i < 8) { var ly = 1716, lh = D0 - 2.6 + (D1 - D0) * (ly - T0) / (T1 - T0); R.quad([bx + 14, lh, ly], [bx + 34, lh, ly], [bx + 34, lh + 0.5, ly + 4], [bx + 14, lh + 0.5, ly + 4], DO, BIAL, P('neon')); } }
        /* tunel dla zawodników */
        sc(9785, 1745, 9815, 1745, 0, 21, 'czarny'); for (i = 0; i < 4; i++) { var ty = 1740 + i * 4.2, kt = i % 2 ? 'czer' : 'nieb', luk = [[-17, 0], [-17, 16], [-10, 23], [10, 23], [17, 16], [17, 0]]; for (j = 0; j < 5; j++) { var a = luk[j], b = luk[j + 1], n = [a[1] - b[1], b[0] - a[0], 0]; R.quad([OX + a[0], a[1], ty], [OX + a[0], a[1], ty + 4.2], [OX + b[0], b[1], ty + 4.2], [OX + b[0], b[1], ty], n, BIAL, P(kt)); if (i > 1) R.quad([OX + a[0] * 0.92, a[1] * 0.94, ty], [OX + a[0] * 0.92, a[1] * 0.94, ty + 4.2], [OX + b[0] * 0.92, b[1] * 0.94, ty + 4.2], [OX + b[0] * 0.92, b[1] * 0.94, ty], [-n[0], -n[1], 0], '#8a8f98', P(kt)); if (i === 3) R.quad([OX + a[0], a[1], ty + 4.2], [OX + a[0] * 0.92, a[1] * 0.94, ty + 4.2], [OX + b[0] * 0.92, b[1] * 0.94, ty + 4.2], [OX + b[0], b[1], ty + 4.2], [0, 0, 1], BIAL, P('led')); } }
        /* ławki rezerwowych: łuk z pleksi, w środku zmiennicy */
        [[9712, 'pleksiA', 'k0'], [9828, 'pleksiB', 'k7']].forEach(function (w) {
          var x = w[0], x2 = x + 60, y = 1750, pf = [[0, 1.5], [0.5, 9], [3, 15], [7.4, 18.6], [12.4, 19.4]], dl = [0, 0.3, 0.55, 0.78, 1]; for (i = 0; i < 4; i++) { var a = pf[i], b = pf[i + 1], q = M[w[1]], q2 = M.pleksiW, va = q[3] * (1 - dl[i + 1]), vh = q[3] * (dl[i + 1] - dl[i]);
            R.quad([x2, a[1], y + a[0]], [x, a[1], y + a[0]], [x, b[1], y + b[0]], [x2, b[1], y + b[0]], [0, b[0] - a[0], a[1] - b[1]], BIAL, R.tx(q[0], q[1] + va, 128, vh)); R.quad([x, a[1], y + a[0] + 0.5], [x2, a[1], y + a[0] + 0.5], [x2, b[1] - 0.5, y + b[0] + 0.3], [x, b[1] - 0.5, y + b[0] + 0.3], [0, a[0] - b[0], b[1] - a[1]], '#dfe6ea', R.tx(q2[0], q2[1] + va, 128, vh));
            [x, x2].forEach(function (X) { dwa([X, 1.5, y + a[0]], [X, 1.5, y + b[0]], [X, b[1], y + b[0]], [X, a[1], y + a[0]], [1, 0, 0], t('pleksiW', 36, 0, 24, 30)); }); }
          sc(x, y + 12.6, x2, y + 12.6, 18.2, 20.2, 'czer'); skrz(x + 1, y + 1.4, 1.5, 58, 5, 5.4, 'k1'); var U = { m: function (u, v, h) { return [x + u, h, y + 5 - v]; }, f: [0, 0, 1], r: [1, 0, 0] }; [7, 14.5, 23, 38, 46, 53].forEach(function (u) { if (R.l() < 0.86) kibic(U, u, 0, 6.6, 6.6, R.l() < 0.75 ? w[2] : 'k1', R.jeden(SK), R.jeden(WL)); });
        });
        /* ochroniarze w żółtych kamizelkach przy bramkach */
        [98, 294].forEach(function (u) { kibic({ m: function (a, v, h) { return [9604 + a, h, 1735 - v]; }, f: [0, 0, 1], r: [1, 0, 0] }, u + 8, 0, 18.5, 13.4, 'k8', 's0', 'w0', 1); });
      })();

      /* ---------- wieże dla kamer ---------- */
      WIEZE.forEach(function (x) {
        var y = 1638, y2 = 1661, H = 118; [[x + 2, y + 1], [x + 48, y + 1], [x + 2, y2 - 1], [x + 48, y2 - 1]].forEach(function (p) { R.belka(p[0], p[1], 0, p[0], p[1], H, 1.1, STAL); });
        [0, 59].forEach(function (h) { [[x + 2, x + 48], [x + 48, x + 2]].forEach(function (a) { R.belka(a[0], y + 1, h + 2, a[1], y + 1, h + 57, 0.7, STAL); if (h) R.belka(a[0], y2 - 1, h + 2, a[1], y2 - 1, h + 57, 0.7, STAL); }); [x + 2, x + 48].forEach(function (a) { R.belka(a, y + 1, h + 2, a, y2 - 1, h + 57, 0.7, STAL); }); R.belka(x + 2, y + 1, h + 58, x + 48, y + 1, h + 58, 0.7, STAL); });
        skrz(x - 1, y - 1, H, 52, 27, 2.4, 'stal'); sc(x, y2 + 1, x + 50, y2 + 1, H + 2.4, H + 34, t('kabina')); sc(x + 50, y, x, y, H + 2.4, H + 34, 'bialy'); sc(x, y, x, y2 + 1, H + 2.4, H + 34, 'bialy'); sc(x + 50, y2 + 1, x + 50, y, H + 2.4, H + 34, 'bialy'); skrz(x - 2, y - 2, H + 34, 54, 30, 2.4, 'dach');
      });

      /* ---------- budynek klubowy przy Limanowskiego ---------- */
      (function () {
        var x = 9706, x2 = 9894, y = 1614, y2 = 1662, n = 7, w = (x2 - x) / n; for (i = 0; i < n; i++) { var a = x2 - i * w; if (i !== 3) sc(a, y, a - w, y, 12, 88, t('przeslo', i % 2 * 72, 0, 72, 200)); else { sc(a, y, a - w, y, 48, 88, t('przeslo', 0, 0, 72, 105)); sc(a, y, a - w, y, 12, 48, 'kremJ'); } }
        for (i = 0; i <= n; i++) { a = Math.min(x2 - 4.6, Math.max(x, x + i * w - 2.3)); if (i === 3 || i === 4) { sc(a + 4.6, y - 1.6, a, y - 1.6, 42, 88, 'kremC'); } else sc(a + 4.6, y - 1.6, a, y - 1.6, 12, 88, 'kremC'); sc(a, y - 1.6, a, y, 12, 88, 'kremC', '#d8d8d8'); sc(a + 4.6, y, a + 4.6, y - 1.6, 12, 88, 'kremC', '#d8d8d8'); }
        sc(x2 + 1, y - 2.4, x - 1, y - 2.4, 0, 12, 'cokol'); poz(x - 1, y - 2.4, x2 + 1, y, 12, 'kremC'); [[x, y, x, y2], [x2, y2, x2, y]].forEach(function (b, k) { var d = (b[3] - b[1]) / 2; for (j = 0; j < 2; j++) sc(b[0], b[1] + j * d, b[0], b[1] + (j + 1) * d, 12, 88, t('przeslo', (j + k) % 2 * 72, 0, 72, 200)); sc(b[0] + (k ? 1 : -1), b[1], b[0] + (k ? 1 : -1), b[3], 0, 12, 'cokol'); });
        [[88, 91, 1.6, 'kremC'], [91, 104, 3.4, 'kremJ']].forEach(function (g) { sc(x2 + g[2], y - g[2], x - g[2], y - g[2], g[0], g[1], g[3]); sc(x - g[2], y - g[2], x - g[2], y2, g[0], g[1], g[3]); sc(x2 + g[2], y2, x2 + g[2], y - g[2], g[0], g[1], g[3]); spod(x - g[2], y - g[2], x2 + g[2], y, g[0], 'kremC'); }); sc(x - 3.4, y2, x2 + 3.4, y2, 80, 104, 'kremJ'); poz(x - 3.4, y - 3.4, x2 + 3.4, y2, 104, 'papa');
        [[9728, 1642], [9790, 1650], [9862, 1640]].forEach(function (k) { skrz(k[0], k[1], 104, 9, 7, 10, 'cokol'); }); sc(9852, y - 3.8, 9748, y - 3.8, 92.6, 102.6, t('szyld'));
        /* portal ze schodami, wyżej nazwa na dachu */
        skrz(9781, 1608, 0, 5, 6, 42, 'kremJ'); skrz(9814, 1608, 0, 5, 6, 42, 'kremJ'); skrz(9779, 1606.6, 42, 42, 7.4, 4, 'bialy'); sc(9814, 1613, 9786, 1613, 6, 42, t('drzwi')); skrz(9776, 1599, 0, 48, 15, 3.2, 'beton'); skrz(9780, 1603, 3.2, 40, 11, 3, 'beton');
        sc(9866, 1626, 9734, 1626, 108, 137, 'scian'); sc(9734, 1628, 9866, 1628, 108, 137, 'scian'); poz(9734, 1626, 9866, 1628, 137, 'bialy'); sc(9734, 1626, 9734, 1628, 108, 137, 'bialy'); sc(9866, 1628, 9866, 1626, 108, 137, 'bialy'); napis('RAKÓW', [OX, 111, 1624.6], [-1, 0, 0], [0, 0, -1], 20, 1.4, 'neon', 'czer'); [9744, 9800, 9856].forEach(function (a) { R.belka(a, 1628.6, 104, a, 1628.6, 136, 0.8, STAL); R.belka(a, 1642, 104, a, 1628.6, 130, 0.7, STAL); });
      })();

      /* ---------- bandy, tablica i maszty ---------- */
      (function () {
        var nb = 0; function banda(x1, y1, x2, y2) { var n = nb++ % 12; sc(x1, y1, x2, y2, KRAW, 11.4, t('led', n % 4 * 128, (n >> 2) * 24, 128, 24)); }
        for (i = 0; i < 4; i++) { banda(9736 - i * 51.5, 2135.6, 9684.5 - i * 51.5, 2135.6); banda(10070 - i * 51.5, 2135.6, 10018.5 - i * 51.5, 2135.6); } for (i = 0; i < 5; i++) { banda(9512.6, 2078 - i * 54, 9512.6, 2024 - i * 54); banda(10086.6, 1808 + i * 54, 10086.6, 1862 + i * 54); } sc(9512.2, 1808, 9512.2, 2078, KRAW, 11.4, 'szary'); sc(10087, 2078, 10087, 1808, KRAW, 11.4, 'szary'); [9530, 9864].forEach(function (x) { sc(x, 2136, x + 206, 2136, KRAW, 11.4, 'szary'); });
        var n = [0.673, 0.74], r = [0.74, -0.673], X = 9561, Y = 1713; function p(u, v) { return [X + r[0] * u + n[0] * v, Y + r[1] * u + n[1] * v]; } function tab(u0, u1, v, h0, h1, w, s) { var a = p(u0, v), b = p(u1, v); R.quad([a[0], h0, a[1]], [b[0], h0, b[1]], [b[0], h1, b[1]], [a[0], h1, a[1]], [n[0] * s, 0, n[1] * s], BIAL, uv(w)); }
        [9539, 9583].forEach(function (x, i) { R.belka(x, 1731 - i * 36, 0, x, 1731 - i * 36, 84, 1.2, STAL); }); tab(-31, 31, 1.8, 46, 83, t('tablica'), 1); tab(31, -31, -1.8, 46, 83, 'szary', -1); [[-31, -1], [31, 1]].forEach(function (u) { var a = p(u[0], -1.8), b = p(u[0], 1.8); R.quad([a[0], 46, a[1]], [b[0], 46, b[1]], [b[0], 83, b[1]], [a[0], 83, a[1]], [r[0] * u[1], 0, r[1] * u[1]], BIAL, P('szary')); }); var c = [p(-31, -1.8), p(31, -1.8), p(31, 1.8), p(-31, 1.8)]; [[83, G], [46, DO]].forEach(function (h) { R.quad([c[3][0], h[0], c[3][1]], [c[2][0], h[0], c[2][1]], [c[1][0], h[0], c[1][1]], [c[0][0], h[0], c[0][1]], h[1], BIAL, P('szary')); });
        MASZT.forEach(function (m) { // zwężana rura, pomost i cztery rzędy lamp na poprzeczkach, z prześwitem między nimi
          R.profil(m[0], m[1], [[0, 5], [6, 5], [6, 4.2], [236, 1.7]], 8, '#a9b0b9', 0, true); var dx = OX - m[0], dy = OY - m[1], l = Math.hypot(dx, dy), rx, ry; dx /= l; dy /= l; rx = -dy; ry = dx; function p(u, v, h) { return [m[0] + rx * u + dx * v, h, m[1] + ry * u + dy * v]; }
          for (i = 0; i < 4; i++) { var h = 200 + i * 10.4, W = i ? 25 : 17, v = i ? t('lampy') : t('lampy', 16, 0, 64, 16); R.quad(p(W, 2.6, h), p(-W, 2.6, h), p(-W, 4.6, h + 7.4), p(W, 4.6, h + 7.4), [dx, -0.25, dy], BIAL, v); R.quad(p(-W, 1.4, h), p(W, 1.4, h), p(W, 3.4, h + 7.4), p(-W, 3.4, h + 7.4), [-dx, 0.25, -dy], '#6d7580'); R.quad(p(W, 4.6, h + 7.4), p(-W, 4.6, h + 7.4), p(-W, 3.4, h + 7.4), p(W, 3.4, h + 7.4), G, '#8b939d'); }
          [-12, 12].forEach(function (u) { var A = p(u, 1.2, 0); R.belka(A[0], A[2], 196, A[0], A[2], 238, 0.6, '#8b939d'); }); [[196.4, G], [195.8, DO]].forEach(function (z) { R.quad(p(-20, -4, z[0]), p(20, -4, z[0]), p(20, 6, z[0]), p(-20, 6, z[0]), z[1], '#7d8590'); });
        });
      })();

      /* ---------- ogrodzenie, kasy od parkingu, brama dla kibiców, bar i toalety ---------- */
      (function () {
        function plot(x1, y1, x2, y2, n, od) { for (var i = 0; i < n; i++) { var a = [x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n], b = [x1 + (x2 - x1) * (i + 1) / n, y1 + (y2 - y1) * (i + 1) / n]; sc(a[0], a[1], b[0], b[1], 0, 24, t((i + (od || 0)) % 2 ? 'plotB' : 'plotA')); } }
        plot(9298, 1697, 9298, 2202, 4); plot(9298, 2202, 9530, 2202, 2, 1); plot(10070, 2202, 10202, 2202, 1, 1); plot(10202, 2202, 10202, 1752, 4); plot(9520, 1694, 9298, 1694, 2);
        [[9300, 2202, 9300, 1697], [9530, 2200, 9300, 2200], [10200, 2200, 10070, 2200], [10200, 1752, 10200, 2200], [9298, 1696, 9520, 1696], [10202, 1752, 10200, 1752], [9298, 1694, 9298, 1697]].forEach(function (b) { sc(b[0], b[1], b[2], b[3], 0, 24, 'beton'); }); [[9298, 1694, 9300, 2202], [9300, 2200, 9530, 2202], [10070, 2200, 10202, 2202], [10200, 1752, 10202, 2200], [9300, 1694, 9520, 1696]].forEach(function (b) { poz(b[0], b[1], b[2], b[3], 24, 'beton'); });
        sc(9557, 1675, 9521, 1675, 0, 26, t('parter', 384, 0, 128, 60)); sc(9521, 1697, 9557, 1697, 0, 26, 'bialy'); sc(9521, 1675, 9521, 1697, 0, 26, 'bialy'); sc(9557, 1697, 9557, 1675, 0, 26, 'bialy'); skrz(9518, 1672, 26, 42, 28, 3, 'nieb'); [9559, 9601].forEach(function (x) { skrz(x, 1693, 0, 2.4, 2.4, 44, 'czer'); }); skrz(9559, 1693.4, 36, 44, 1.6, 9, 'nieb'); sc(9602, 1693, 9560, 1693, 36.6, 44.4, t('szyld'));
        sc(9378, 1986, 9378, 1962, 0, 26, t('parter', 128, 0, 128, 60)); [[9330, 1986, 9378, 1986], [9378, 1962, 9330, 1962], [9330, 1962, 9330, 1986]].forEach(function (b) { sc(b[0], b[1], b[2], b[3], 0, 26, 'bialy'); }); poz(9328, 1960, 9380, 1988, 30, 'czer'); [[9328, 1988, 9380, 1988], [9380, 1960, 9328, 1960], [9328, 1960, 9328, 1988], [9380, 1988, 9380, 1960]].forEach(function (b) { sc(b[0], b[1], b[2], b[3], 26, 30, 'czer'); });
        for (i = 0; i < 3; i++) { var y = 2096 + i * 13; skrz(9306, y, 0, 11, 11, 21, 'toi'); skrz(9305.4, y - 0.6, 21, 12.2, 12.2, 2, 'bialy'); sc(9317.2, y + 9.4, 9317.2, y + 1.6, 1, 19, 'bialy', '#c9dcec'); }
      })();
    }
  });
})();
