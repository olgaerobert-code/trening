/* Zamek w Olsztynie koło Częstochowy (Szlak Orlich Gniazd): ruiny na białych jurajskich skałach.
   Układ jak na zdjęciach z południa: z lewej okrągła wieża główna z jasnego wapienia, a na niej ośmioboczna nadbudowa z ciemnej cegły;
   za nią wysoka, wyszczerbiona część zamku górnego i niższy budynek z pustymi oknami, dalej wąwóz z drogą, mur z pasem cegły,
   skała z trawiastą czapą i czworoboczna Wieża Starościńska. Od północy, wzdłuż grzbietu, biegnie mur obwodowy.
   Świat gry jest płaski, więc wzgórze to dwa kopce z bryłami kolizji, a między nimi przejazd na poziomie ziemi.
   Miejsca podajemy od lewego górnego rogu kwartału (u na wschód, v na południe); te same dane tworzą kolizje i obraz. */
(function () {
  var q = Czestochowa.kwartal('Zamek w Olsztynie'), OX = q.x, OY = q.y, SZ = q.x2 - q.x, DL = q.y2 - q.y, PI = Math.PI;
  function losuj(n) { var f = Czestochowa.zrodlo(n); f.z = function (a, b) { return a + f() * (b - a); }; f.j = function (t) { return t[Math.floor(f() * t.length)]; }; return f; }
  function mie(a, b, t) { return a + (b - a) * t; } function ogr(x, a, b) { return x < a ? a : x > b ? b : x; } function plynnie(t) { t = ogr(t, 0, 1); return t * t * (3 - 2 * t); }

  /* ---------- trawiaste kopce ----------
     P: dookoła, od zachodu przez północ: [u, v stopy zbocza, u, v krawędzi szczytu, wysokość krawędzi]; G: grzbiet [u, v, h], do którego zbiega się szczyt */
  var KOPCE = [
    { gest: 3, G: [[326, 276, 128], [404, 266, 128], [476, 246, 108], [556, 250, 90], [628, 280, 74]], P: [
      [142, 268, 262, 270, 118], [160, 174, 280, 214, 118], [222, 100, 316, 188, 120], [316, 58, 366, 176, 118], [420, 44, 426, 168, 110], [520, 46, 502, 160, 98], [612, 60, 586, 156, 86], [672, 112, 638, 180, 76],
      [688, 194, 660, 216, 70], [690, 284, 664, 284, 64], [686, 370, 650, 334, 62], [640, 420, 602, 340, 70], [556, 438, 532, 334, 86], [470, 446, 456, 346, 106], [380, 448, 388, 352, 116], [290, 432, 316, 346, 118], [204, 376, 278, 322, 116]] },
    { gest: 2, G: [[868, 172, 82], [878, 244, 88], [892, 322, 90]], P: [
      [800, 230, 836, 230, 76], [806, 132, 842, 160, 76], [838, 72, 860, 126, 74], [900, 54, 898, 118, 74], [964, 78, 936, 138, 76], [998, 152, 950, 192, 80], [1006, 252, 954, 262, 84], [1004, 350, 956, 330, 88], [984, 420, 944, 372, 90], [900, 428, 890, 374, 84], [828, 418, 844, 352, 78], [801, 330, 834, 300, 76]] }];
  function krzywa(p, i, t, k) { var n = p.length, a = p[(i + n - 1) % n][k], b = p[i][k], c = p[(i + 1) % n][k], d = p[(i + 2) % n][k]; return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); }
  function naGrzbiet(G, u, v) { var naj = 1e9, w = G[0], i; for (i = 0; i < G.length - 1; i++) { var a = G[i], b = G[i + 1], x = b[0] - a[0], y = b[1] - a[1], t = ogr(((u - a[0]) * x + (v - a[1]) * y) / (x * x + y * y), 0, 1), r = Math.hypot(a[0] + x * t - u, a[1] + y * t - v); if (r < naj) { naj = r; w = [a[0] + x * t, a[1] + y * t, mie(a[2], b[2], t)]; } } return w; }
  /* pierścienie od stopy do grzbietu; na dole krótka skarpa (tam zatrzymuje się gracz), dalej zbocze coraz bardziej strome */
  function pierscienie(k, zi) {
    var l = losuj(zi), W = [[], [], [], [], [], [], [], []], i, j; k.P.forEach(function (_, i) {
      for (j = 0; j < k.gest; j++) {
        var a = [0, 1, 2, 3, 4].map(function (m) { return krzywa(k.P, i, j / k.gest, m); }), dl = Math.hypot(a[0] - a[2], a[1] - a[3]), s = l.z(-4, 4) / dl, sk = l.z(7, 11), g = naGrzbiet(k.G, a[2], a[3]);
        [[s - 4 / dl, -2], [s + 5 / dl, sk], [0.3, sk + (a[4] - sk) * 0.15], [0.54, sk + (a[4] - sk) * 0.37], [0.78, sk + (a[4] - sk) * 0.69], [1, a[4]]].forEach(function (w, n) { var o = n > 1 ? l.z(-0.03, 0.03) : 0; W[n].push([mie(a[0], a[2], w[0] + o), mie(a[1], a[3], w[0] + o), w[1] + (n > 1 && n < 5 ? l.z(-3, 3) : 0)]); });
        W[6].push([mie(a[2], g[0], 0.5), mie(a[3], g[1], 0.5), mie(a[4], g[2], 0.7) + l.z(-1.5, 1.5)]); W[7].push(g);
      }
    }); return W;
  }
  /* siatka wysokości ziemi co KR jednostek: z niej są kolizje, cienie i to, czego nie widać */
  var KR = 6, RW = Math.ceil(SZ / KR) + 1, RH = Math.ceil(DL / KR) + 1, GRUNT = new Float32Array(RW * RH).fill(-6), ZIEMIA = [];
  KOPCE.forEach(function (k, n) { var W = pierscienie(k, 11 + n * 12), i, j, m = W[0].length; for (j = 0; j < 7; j++) for (i = 0; i < m; i++) { var e = (i + 1) % m, a = W[j][i], b = W[j][e], c = W[j + 1][e], d = W[j + 1][i], r = Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]) < Math.hypot(b[0] - d[0], b[1] - d[1], b[2] - d[2]); (r ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]).forEach(function (t) { if (Math.abs((t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1])) > 0.5) { t.p = j; ZIEMIA.push(t); } }); } });
  ZIEMIA.forEach(function (t) {
    var a = t[0], b = t[1], c = t[2], m = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]), i, j, i0 = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]) / KR)), i1 = Math.min(RW - 1, Math.floor(Math.max(a[0], b[0], c[0]) / KR)), j0 = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]) / KR)), j1 = Math.min(RH - 1, Math.floor(Math.max(a[1], b[1], c[1]) / KR));
    for (j = j0; j <= j1; j++) for (i = i0; i <= i1; i++) { var u = i * KR, v = j * KR, p = ((u - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (v - a[1])) / m, r = ((b[0] - a[0]) * (v - a[1]) - (u - a[0]) * (b[1] - a[1])) / m; if (p > -0.001 && r > -0.001 && p + r < 1.001) { var h = a[2] + p * (b[2] - a[2]) + r * (c[2] - a[2]); if (h > GRUNT[j * RW + i]) GRUNT[j * RW + i] = h; } }
  });
  function teren(u, v) { var x = ogr(u / KR, 0, RW - 1.001), y = ogr(v / KR, 0, RH - 1.001), i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, k = j * RW + i; return mie(mie(GRUNT[k], GRUNT[k + 1], f), mie(GRUNT[k + RW], GRUNT[k + RW + 1], f), g); }

  /* ---------- ostańce ----------
     [u, v, promień u, promień v, obrót, spód, wierzch, cechy]; cechy: 1 trawa na wierzchu, 2 nocą bez reflektorów. Skała to wypukła bryła pocięta szczelinami na bloki. */
  var SKALY = [
    /* pod wieżą główną i po jej bokach */
    [354, 362, 76, 36, 0.04, 14, 122, 0], [436, 374, 38, 30, -0.25, 4, 98, 1], [274, 346, 40, 32, 0.5, 10, 106, 1], [322, 414, 46, 18, 0.12, 0, 46, 0], [404, 418, 30, 16, -0.1, 0, 34, 0], [430, 306, 36, 24, 0.25, 84, 138, 0], [244, 300, 26, 34, 0.1, 30, 104, 0],
    /* pod zamkiem górnym i dolnym budynkiem */
    [516, 336, 52, 32, -0.12, 24, 106, 1], [566, 382, 34, 26, 0.2, 0, 72, 0], [642, 374, 40, 28, -0.1, 0, 78, 1], [498, 400, 26, 18, 0.3, 0, 48, 0],
    /* od zachodu i północy */
    [206, 262, 26, 34, 0.1, 6, 62, 0], [252, 184, 38, 28, -0.6, 14, 98, 0], [344, 124, 50, 28, 0, 14, 92, 1], [438, 112, 40, 24, 0.1, 6, 78, 0], [540, 124, 58, 34, 0.1, 4, 104, 1], [638, 132, 38, 34, 0.3, 0, 80, 0], [668, 206, 22, 40, 0, 0, 82, 1],
    /* prawe skały: wielka z trawiastą czapą, przy wąwozie i pod Wieżą Starościńską */
    [972, 378, 40, 52, 0.08, 0, 128, 1], [880, 388, 50, 28, 0, 4, 90, 0], [826, 338, 26, 42, 0.05, 0, 88, 0], [827, 232, 26, 46, 0, 0, 84, 1], [843, 140, 38, 32, 0.3, 0, 82, 0], [894, 88, 44, 26, 0, 0, 66, 1], [962, 124, 34, 38, 0.3, 0, 82, 0], [990, 218, 20, 42, 0, 0, 68, 0], [986, 294, 24, 30, 0.1, 0, 86, 0],
    /* iglice i głazy na łące */
    [1000, 476, 14, 12, 0.3, 0, 80, 0], [1014, 500, 10, 9, 0, 0, 40, 0], [56, 96, 34, 24, 0.5, 0, 46, 3], [94, 120, 17, 14, 1.2, 0, 20, 2], [30, 398, 20, 28, 0.3, 0, 48, 3], [54, 426, 14, 12, 0, 0, 17, 2], [256, 484, 28, 18, 0.3, 0, 30, 3], [288, 498, 15, 12, 1, 0, 15, 2], [452, 540, 30, 19, -0.2, 0, 25, 3], [486, 552, 14, 11, 0.6, 0, 14, 2], [566, 494, 24, 17, 0.2, 0, 27, 2], [910, 506, 26, 16, 0.3, 0, 28, 2]];
  function plaszczyzna(x, y, z, u, v, h) { var g = Math.hypot(x, y, z); x /= g; y /= g; z /= g; return [x, y, z, x * u + y * v + z * h]; } // wnętrze: x·u + y·v + z·h < d
  function blask(u, v) { var G = [[300, 300], [350, 340], [440, 310], [540, 300], [640, 330], [820, 320], [880, 330], [960, 360]], d = 1e9; G.forEach(function (g) { d = Math.min(d, Math.hypot(u - g[0], v - g[1])); }); return ogr(1.3 - d / 120, 0.1, 1); } // im bliżej murów, tym mocniej nocą świecą na skałę reflektory
  function skala(s, zi) {
    var l = losuj(zi), u = s[0], v = s[1], h0 = s[5], h1 = s[6], H = h1 - h0, R = Math.max(s[2], s[3]), K = R > 40 ? 9 : R > 18 ? 8 : 6, pl = [], i;
    for (i = 0; i < K; i++) { // ściana i nad nią ścięcie górnej krawędzi
      var a = (i + l.z(-0.32, 0.32)) / K * 2 * PI, r = Math.hypot(s[2] * Math.cos(a), s[3] * Math.sin(a)) * l.z(0.88, 1.02), c = Math.cos(a + s[4]), d = Math.sin(a + s[4]); pl.push(plaszczyzna(c, d, l.z(-0.08, 0.16), u + c * r, v + d * r, h0 + H * 0.35));
      a += l.z(-0.3, 0.3); r = Math.hypot(s[2] * Math.cos(a), s[3] * Math.sin(a)); c = Math.cos(a + s[4]); d = Math.sin(a + s[4]); pl.push(plaszczyzna(c, d, l.z(0.5, 1.5), u + c * r * 0.93, v + d * r * 0.93, h1 - H * l.z(0.04, 0.24)));
    }
    pl.push(plaszczyzna(l.z(-0.16, 0.16), l.z(-0.16, 0.16), 1, u, v, h1)); return { s: s, zi: zi, u: u, v: v, R: R * 1.12, h0: h0, h1: h1, pl: pl, traw: s[7] & 1, noc: blask(u, v) };
  }
  var OST = SKALY.map(function (s, n) { return skala(s, 131 + n * 7); });
  var SCIEZKA = [[476, 462, 7], [470, 436, 7], [462, 408, 7], [470, 372, 7], [476, 338, 8], [462, 306, 11], [430, 272, 13], [398, 262, 15]]; // wydeptana ścieżka na wzgórze: u, v, pół szerokości
  (function () { // drobne głazy u stóp zbocza i na nim
    var l = losuj(57); KOPCE.forEach(function (k) { k.P.forEach(function (p) { if (l() < 0.62) { var t = l.z(0.02, 0.55), r = l.z(8, 17), u = mie(p[0], p[2], t) + l.z(-18, 18), v = mie(p[1], p[3], t) + l.z(-18, 18), h = Math.max(0, teren(u, v)); if (u > 676 && u < 812 || SCIEZKA.some(function (s) { return Math.hypot(s[0] - u, s[1] - v) < r + 15; })) return; OST.push(skala([u, v, r, r * l.z(0.7, 1), l.z(0, 3), Math.max(0, h - 10), h + r * l.z(0.7, 1.3), 2], 900 + OST.length)); } }); });
  })();
  function wSkale(o, u, v, h, luz) { if (h > o.h1 + luz || Math.abs(u - o.u) > o.R + luz || Math.abs(v - o.v) > o.R + luz) return false; for (var i = 0; i < o.pl.length; i++) { var p = o.pl[i]; if (p[0] * u + p[1] * v + p[2] * h > p[3] + luz) return false; } return true; }

  /* ---------- mury: a → b (zewnętrzna strona po prawej), spód, górny brzeg [[s, h], …], grubość, okna, zewnętrzne naroża z cegły, materiał ----------
     okno [s0, s1, h0, h1, wysokość łuku, 1 = zamurowane]; brzeg [s, h, 1 = koronę tego kawałka rysuje sąsiedni mur]; pod: poziom wnętrza; kon: wolne końce (1 początek, 2 koniec); m: 0 kamień z cegłą, 1 sam kamień */
  var WG = { u: 360, v: 274, r: 40, h0: 118, h1: 326, h2: 390 }, ZG = { u: 478, v: 190, w: 108, d: 84, h: 100 }, BU = { u: 588, v: 232, w: 102, d: 94, h: 92 }, WS = { u: 834, v: 262, w: 86, d: 78, h: 194 };
  var MURY = [
    { a: [478, 268], b: [586, 268], h0: 70, g: [[0, 120], [12, 120], [18, 144], [25, 150], [30, 170], [38, 176], [43, 200], [51, 205], [57, 222], [66, 228], [84, 229], [95, 232], [108, 232]], gr: 12, o: [[60, 72, 180, 201, 4], [85, 97, 180, 201, 4], [69, 76, 138, 148, 1, 1], [88, 94, 108, 117, 1, 1], [34, 40, 116, 125, 1, 1]], pod: 100, n: 2 },
    { a: [580, 274], b: [580, 190], h0: 70, g: [[0, 232, 1], [12, 232], [16, 214], [26, 206], [42, 198], [58, 201], [71, 206], [84, 206]], gr: 12, o: [[50, 57, 158, 168, 1, 1], [24, 30, 130, 139, 1, 1]], pod: 100, n: 3 },
    { a: [586, 196], b: [478, 196], h0: 60, g: [[0, 206, 1], [12, 206], [32, 207], [48, 200], [62, 205], [78, 204], [90, 206], [96, 184], [108, 184]], gr: 12, o: [[58, 70, 158, 180, 4], [80, 92, 158, 180, 4], [24, 32, 128, 139, 2, 1], [62, 68, 112, 121, 1, 1]], pod: 100, n: 3 },
    { a: [484, 190], b: [484, 274], h0: 70, g: [[0, 184, 1], [12, 184], [16, 160], [24, 152], [32, 140], [46, 134], [62, 126], [72, 120, 1], [84, 120]], gr: 12, o: [], pod: 100, n: 1 },
    { a: [588, 321], b: [690, 321], h0: 0, g: [[0, 113], [10, 113], [13, 120], [20, 118], [30, 132], [42, 137], [58, 146], [74, 147], [88, 152], [92, 153], [102, 153]], gr: 10, o: [[38, 52, 102, 124, 4], [72, 86, 104, 126, 4], [38, 52, 56, 78, 4, 1], [72, 86, 56, 78, 4, 1], [18, 23, 32, 39, 1, 1], [60, 65, 32, 39, 1, 1]], pod: 92, n: 2 },
    { a: [685, 326], b: [685, 232], h0: 0, g: [[0, 153, 1], [10, 153], [26, 138], [42, 128], [56, 131], [68, 125], [82, 134], [84, 137], [94, 137]], gr: 10, o: [[15, 28, 102, 122, 4], [46, 58, 98, 117, 4], [72, 82, 100, 118, 3], [15, 28, 56, 76, 4, 1], [66, 78, 54, 74, 4, 1], [36, 53, 0, 26, 8, 1]], pod: 92, n: 3 },
    { a: [690, 237], b: [588, 237], h0: 0, g: [[0, 137, 1], [10, 137], [20, 130], [40, 133], [60, 121], [80, 110], [92, 104], [102, 104]], gr: 10, o: [[26, 38, 100, 118, 4]], pod: 92, n: 1 },
    { a: [593, 232], b: [593, 326], h0: 50, g: [[0, 104, 1], [10, 104], [24, 97], [50, 107], [72, 103], [84, 113, 1], [94, 113]], gr: 10, o: [], pod: 92, n: 0 },
    /* Wieża Starościńska: czworoboczna, z równą koroną, wysokim wyłomem i szeroką wyrwą pod nim */
    { a: [WS.u, WS.v + WS.d - 9], b: [WS.u + WS.w, WS.v + WS.d - 9], h0: 60, g: [[0, 196], [18, 196], [44, 195.2], [68, 196], [86, 196]], gr: 18, o: [[36, 48, 150, 172, 5, 1], [28, 58, 101, 112, 7, 1]], pod: 194, m: 1 }, { a: [WS.u + WS.w - 9, WS.v + WS.d], b: [WS.u + WS.w - 9, WS.v], h0: 60, g: [[0, 196, 1], [18, 196], [40, 196.6], [60, 196], [78, 196]], gr: 18, o: [[34, 43, 146, 164, 3, 1]], pod: 194, m: 1 },
    { a: [WS.u + WS.w, WS.v + 9], b: [WS.u, WS.v + 9], h0: 60, g: [[0, 196, 1], [18, 196], [44, 195.4], [68, 196], [86, 196]], gr: 18, o: [[38, 48, 144, 164, 4, 1]], pod: 194, m: 1 }, { a: [WS.u + 9, WS.v], b: [WS.u + 9, WS.v + WS.d], h0: 60, g: [[0, 196, 1], [18, 196], [40, 196.6], [60, 196, 1], [78, 196]], gr: 18, o: [[32, 43, 150, 171, 5, 1], [24, 50, 102, 113, 7, 1]], pod: 194, m: 1 },
    /* mur obwodowy na grzbiecie, widoczny od północy i zachodu */
    { a: [478, 200], b: [428, 184], h0: 86, g: [[0, 138], [14, 144], [30, 140], [52, 146]], gr: 9, m: 1 }, { a: [428, 184], b: [372, 190], h0: 90, g: [[0, 146], [16, 148], [30, 144], [44, 149], [57, 147]], gr: 9, m: 1 }, { a: [372, 190], b: [318, 204], h0: 90, g: [[0, 147], [18, 143], [34, 146], [56, 141]], gr: 9, m: 1 },
    { a: [318, 204], b: [280, 230], h0: 86, g: [[0, 141], [12, 136], [26, 138], [46, 130]], gr: 9, m: 1 }, { a: [280, 230], b: [262, 274], h0: 84, g: [[0, 130], [14, 126], [26, 129], [38, 118], [47, 104]], gr: 9, m: 1, kon: 2 },
    /* resztki murów przy wieży, na krawędzi skały */
    { a: [292, 316], b: [338, 330], h0: 90, g: [[0, 116], [8, 130], [16, 134], [24, 127], [34, 131], [46, 122]], gr: 9, m: 1, kon: 3 }, { a: [372, 330], b: [416, 322], h0: 90, g: [[0, 126], [8, 136], [18, 133], [28, 141], [36, 138], [45, 128]], gr: 9, m: 1, kon: 3 },
    /* mur z pasem cegły u stóp prawej skały */
    { a: [804, 412], b: [884, 418], h0: 0, g: [[0, 52], [5, 66], [14, 72], [34, 74], [58, 73], [80, 75]], gr: 14, m: 1, kon: 1, pas: [12, 76, 45, 73] }, { a: [872, 432], b: [952, 424], h0: 0, g: [[0, 84], [8, 90], [28, 91], [48, 89], [62, 90], [66, 74], [72, 58], [76, 34], [80, 12]], gr: 16, m: 1, kon: 3 },
    /* resztka baszty na skale z trawiastą czapą */
    { a: [958, 388], b: [990, 388], h0: 108, g: [[0, 144], [8, 144], [15, 146], [24, 148], [32, 138]], gr: 8, m: 1, kon: 2 }, { a: [962, 356], b: [962, 392], h0: 108, g: [[0, 126], [10, 138], [22, 146], [28, 144, 1], [36, 144]], gr: 8, m: 1, kon: 1 }];
  /* nierówny górny brzeg: co kilka jednostek wykruszony kamień */
  MURY.forEach(function (m, n) { var l = losuj(300 + n), t = [], a = m.m === 1 && m.pod ? 0.5 : 2.6; m.g.forEach(function (p, i) { var e = m.g[i + 1]; t.push(p); if (!e) return; var d = e[0] - p[0], k = Math.floor(d / 11), j; for (j = 1; j < k; j++) t.push([p[0] + d * (j + l.z(-0.25, 0.25)) / k, mie(p[1], e[1], j / k) + l.z(-a, a * 0.6)]); }); m.g = t; m.o = m.o || []; m.pod = m.pod || 0; m.kon = m.kon || 0; });

  /* ---------- kolizje i rzeczy na ziemi ---------- */
  var SOSNY = [[24, 30, 118], [112, 24, 98], [150, 62, 84], [1008, 30, 108], [20, 214, 92], [718, 20, 80]], PLOTY = [[126, 594, 380, 594], [430, 594, 590, 594]], JALOWCE = [[112, 96], [40, 132], [196, 452], [240, 518], [424, 512], [520, 478], [540, 524], [604, 470], [866, 470], [846, 484], [1010, 128], [170, 396], [964, 36], [120, 190]];
  var LAWKI = [[640, 520], [626, 484], [176, 424], [118, 316]], OGNISKO = [72, 312], SZALAS = [36, 158, 62, 46, 36], BRAMA = 556;
  /* maska tego, co na wysokości h jest pełne, pocięta na prostokąty; sąsiednie rzędy o podobnych brzegach łączą się w jeden */
  function klocki(h, luz, f) {
    var m = new Uint8Array(RW * RH), i, j, ot = []; for (i = 0; i < m.length; i++) if (GRUNT[i] > h) m[i] = 1;
    OST.forEach(function (o) { if (o.h1 < h) return; for (var j = Math.max(0, Math.ceil((o.v - o.R) / KR)); j <= Math.min(RH - 1, Math.floor((o.v + o.R) / KR)); j++) for (var i = Math.max(0, Math.ceil((o.u - o.R) / KR)); i <= Math.min(RW - 1, Math.floor((o.u + o.R) / KR)); i++) if (!m[j * RW + i] && wSkale(o, i * KR, j * KR, h, 0)) m[j * RW + i] = 1; });
    function gotowe(r) { var x = Math.max(0, r.a / r.n * KR - KR / 2), y = Math.max(0, r.j * KR - KR / 2); f(x, y, Math.min(SZ, r.b / r.n * KR + KR / 2) - x, Math.min(DL, (r.j + r.n) * KR - KR / 2) - y); }
    for (j = 0; j < RH; j++) {
      var s = []; for (i = 0; i < RW; i++) if (m[j * RW + i]) { var a = i; while (i + 1 < RW && (m[j * RW + i + 1] || m[j * RW + i + 2])) i++; s.push([a, i]); }
      ot = ot.filter(function (r) { var z = s.filter(function (w) { return !w.ok && Math.abs(w[0] - r.a / r.n) <= luz && Math.abs(w[1] - r.b / r.n) <= luz; })[0]; if (z) { z.ok = 1; r.n++; r.a += z[0]; r.b += z[1]; return true; } gotowe(r); return false; });
      s.forEach(function (w) { if (!w.ok) ot.push({ a: w[0], b: w[1], n: 1, j: j }); });
    } ot.forEach(gotowe);
  }
  function plan(B) {
    [[7, 1.4, 24], [30, 2.6, 58], [68, 3.4, 96]].forEach(function (p) { klocki(p[0], p[1], function (u, v, w, d) { B.mur(OX + u, OY + v, w, d, p[2]); }); });
    B.mur(OX + WG.u - 36, OY + WG.v - 36, 72, 72, WG.h2 - 6); [[ZG, 200], [WS, 194], [BU, 134]].forEach(function (p) { B.mur(OX + p[0].u, OY + p[0].v, p[0].w, p[0].d, p[1]); });
    MURY.forEach(function (m, n) { // wolno stojące mury; skośne z kilku kawałków
      if (n < 12) return; var p = m.a, r = m.b, dx = Math.abs(p[0] - r[0]), dy = Math.abs(p[1] - r[1]), k = Math.min(dx, dy) > 6 ? Math.ceil(Math.max(dx, dy) / 24) : 1, g = m.gr / 2, L = m.g[m.g.length - 1][0], i; for (i = 0; i < k; i++) { var a = [mie(p[0], r[0], i / k), mie(p[1], r[1], i / k)], b = [mie(p[0], r[0], (i + 1) / k), mie(p[1], r[1], (i + 1) / k)], x = dx > dy, h = 0; m.g.forEach(function (w, j, t) { var e = t[j + 1] || w; if (w[0] <= L * (i + 1) / k && e[0] >= L * i / k) h = Math.max(h, w[1]); }); B.mur(OX + Math.min(a[0], b[0]) - (x ? 0 : g), OY + Math.min(a[1], b[1]) - (x ? g : 0), Math.abs(a[0] - b[0]) + (x ? 0 : 2 * g), Math.abs(a[1] - b[1]) + (x ? 2 * g : 0), h - 4); }
    });
    PLOTY.forEach(function (p) { B.mur(OX + p[0], OY + p[1] - 1.5, p[2] - p[0], 3, 11); }); B.mur(OX + SZALAS[0], OY + SZALAS[1], SZALAS[2], SZALAS[3], SZALAS[4]); B.mur(OX + 604, OY + 550, 48, 5, 38); // płot, szałas, tablica
    B.bruk(OX + 696, OY, OX + 788, OY + DL); [[682, BRAMA], [800, BRAMA]].forEach(function (p) { B.slup(OX + p[0], OY + p[1]); }); // szutrowa droga przez wąwóz i słupy bramy
    SOSNY.forEach(function (d) { B.pien(OX + d[0], OY + d[1]); }); LAWKI.forEach(function (p) { B.grat(OX + p[0], OY + p[1], 'lawka'); }); B.grat(OX + 664, OY + 542, 'kosz'); B.grat(OX + 196, OY + 440, 'kosz');
    B.auto(OX + 884, OY + 572, -PI / 2); B.auto(OX + 940, OY + 572, -PI / 2); if (B.bezLamp) B.bezLamp(OX + 640, OY + DL, OX + 970, OY + DL + 40); B.lampa(OX + 822, OY + 592, PI); B.lampa(OX + 742, OY + 30, 0); // latarnie ulicy nie zasłaniają szyldu na bramie i nie stoją na wjeździe na parking
  }

  /* ---------- tekstury: pole 512×512 ----------
     Mury i skała są liczone punkt po punkcie: najpierw wysokość (kamienie, fugi, szczeliny), potem światło z lewej góry. */
  var TW = [0, 0, 128, 480], SKA = [128, 0, 192, 256], MK = [320, 0, 192, 184], CEG = [320, 184, 96, 72], NIS = [416, 184, 64, 72], NR = [484, 184, 28, 160], ON = [128, 256, 80, 96], TT = [208, 256, 112, 112], LI = [320, 256, 64, 64], DR = [384, 256, 64, 64], GA = [128, 352, 64, 64], OG = [192, 368, 32, 44], DW = [224, 368, 40, 60], ZW = [268, 372, 48, 48], TB = [320, 344, 160, 112], SZY = [128, 468, 256, 44], PC = [384, 456, 128, 56], TWC = 122; // TWC: tu kończy się cegła wieży, a zaczyna kamień
  function maluj(x, e, K) {
    var l = K.l, z = K.z, ja = this, i, BIEL = [[240, 234, 221], [229, 222, 207], [216, 208, 192], [203, 195, 179], [246, 242, 232], [221, 214, 202], [195, 187, 173], [234, 224, 202]], CE = ['#a5553d', '#93462f', '#b4674a', '#81392a', '#9d4f38', '#bd7a5c', '#742f22', '#a85f49'];
    function wPolu(p, f) { x.save(); x.beginPath(); x.rect(p[0], p[1], p[2], p[3]); x.clip(); x.translate(p[0], p[1]); f(p[2], p[3]); x.restore(); }
    function punkty(p, f) { var c = document.createElement('canvas'), y, d; c.width = p[2]; c.height = p[3]; y = c.getContext('2d'); d = y.createImageData(p[2], p[3]); f(d.data, p[2], p[3]); y.putImageData(d, 0, 0); x.drawImage(c, p[0], p[1]); }
    function szum(W, H, gx, gy) { // gładki szum o oczku gx × gy, w poziomie zawija się co W
      var nx = Math.max(1, Math.round(W / gx)), ny = Math.ceil(H / gy) + 1, t = [], o = new Float32Array(W * H), A = [], F = [], i, j, k = 0; for (i = 0; i < nx * (ny + 1); i++) t.push(l()); for (i = 0; i < W; i++) { var a = i * nx / W, f = a - Math.floor(a); A.push(Math.floor(a)); F.push(f * f * (3 - 2 * f)); }
      for (j = 0; j < H; j++) { var g = j / gy, B = Math.floor(g) * nx, C = B + nx; g -= Math.floor(g); g = g * g * (3 - 2 * g); for (i = 0; i < W; i++, k++) { var p = A[i], q = p + 1 === nx ? 0 : p + 1, r = t[B + p], s = t[C + p]; r += (t[B + q] - r) * F[i]; s += (t[C + q] - s) * F[i]; o[k] = r + (s - r) * g; } } return o;
    }
    /* wysokość i kolor → piksele; światło pada z lewej góry */
    function rzezba(d, W, H, h, kol, sila) { for (var j = 0, k = 0; j < H; j++) for (var i = 0; i < W; i++, k++) { var a = h[Math.min(H - 1, j + 1) * W + (i + 1) % W], b = h[Math.max(0, j - 1) * W + (i + W - 1) % W], s = ogr(1 + (a - b) * sila, 0.5, 1.32), c = kol(k, i, j); d[k * 4] = c[0] * s; d[k * 4 + 1] = c[1] * s; d[k * 4 + 2] = c[2] * s; d[k * 4 + 3] = 255; } }
    /* komórki Woronoja (zawijane w obu kierunkach): d = odległość od szczeliny, n = numer komórki, x, y = miejsce w komórce; wx, wy = przesunięcia punktów */
    function komorki(W, H, w, h, jx, jy, wx, wy) {
      var nx = Math.round(W / w), ny = Math.max(2, Math.round(H / h / 2) * 2), C = [], mx = nx + 6, SX = [], SY = [], SW = [], SN = [], i, j, a, b, k = 0, o = { ile: nx * ny, d: new Float32Array(W * H), n: new Uint16Array(W * H), x: new Float32Array(W * H), y: new Float32Array(W * H) }; w = W / nx; h = H / ny;
      for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) C.push([(i + 0.5 + j % 2 * 0.5 + z(-jx, jx)) * w, (j + 0.5 + z(-jy, jy)) * h, z(0.6, 1.5)]);
      for (j = -3; j < ny + 3; j++) for (i = -3; i < nx + 3; i++) { b = (j + ny) % ny; a = (i + nx * 3) % nx; var c = C[b * nx + a]; SX.push((c[0] + (i - a) / nx * W) / w); SY.push((c[1] + (j - b) / ny * H) / h); SW.push(c[2]); SN.push(b * nx + a); }
      for (j = 0; j < H; j++) for (i = 0; i < W; i++, k++) { var X = (i + 0.5 + (wx ? wx[k] : 0)) / w, Y = (j + 0.5 + (wy ? wy[k] : 0)) / h, J = Math.floor(Y), f1 = 99, f2 = 99, n = 0; for (b = J - 1; b <= J + 1; b++) { a = (b + 3) * mx + Math.floor(X - (b & 1) * 0.5) + 2; for (var e = a + 3; a < e; a++) { var x2 = X - SX[a], y2 = Y - SY[a], D = (x2 * x2 + y2 * y2) * SW[a]; if (D < f1) { f2 = f1; f1 = D; n = a; } else if (D < f2) f2 = D; } } o.n[k] = SN[n]; o.x[k] = X - SX[n]; o.y[k] = Y - SY[n]; o.d[k] = Math.sqrt(f2) - Math.sqrt(f1); } return o;
    }
    /* łamany wapień: nierówne kamienie w rzędach i ciemniejsza fuga */
    function lamany(p, w, h, ton) {
      punkty(p, function (d, W, H) {
        var K = komorki(W, H, w, h, 0.3, 0.13), kol = [], i, O = new Float32Array(W * H), n1 = szum(W, H, 34, 30), n3 = szum(W, H, 3, 3); for (i = 0; i < K.ile; i++) { var c = BIEL[Math.floor(l() * 8)], t = z(0.92, 1.05); kol.push([c[0] * t * ton[0], c[1] * t * ton[1], c[2] * t * ton[2]]); }
        for (i = 0; i < W * H; i++) O[i] = plynnie((K.d[i] - 0.03) / 0.24) * (0.7 + (K.n[i] * 37 % 11) * 0.03) + n3[i] * 0.3;
        rzezba(d, W, H, O, function (k) { var m = ogr(O[k] * 1.5, 0, 1), c = kol[K.n[k]], t = 0.86 + n1[k] * 0.24; return [mie(176, c[0], m) * t, mie(166, c[1], m) * t, mie(148, c[2], m) * t]; }, 0.42);
      });
    }
    function cegla(X, Y, b, h, k) { x.fillStyle = k || CE[Math.floor(l() * 8)]; x.fillRect(X, Y, b, h); x.fillStyle = 'rgba(255,220,196,.26)'; x.fillRect(X, Y, b, 0.7); x.fillStyle = 'rgba(34,12,6,.34)'; x.fillRect(X, Y + h - 0.7, b, 0.7); }
    function cegly(X, Y, W, H, b, h) { x.fillStyle = '#8f6a58'; x.fillRect(X, Y, W, H); for (var j = 0; j * h < H; j++) for (var i = -1; i * b < W; i++) cegla(X + i * b + j % 2 * b / 2 + 0.35, Y + j * h + 0.3, b - 0.7, h - 0.5); }
    function plamy(W, H, n, kol, a, r0, r1, sp) { for (var i = 0; i < n; i++) { var r = z(r0, r1), g; x.save(); x.translate(l() * W, l() * H); x.scale(sp || 1, 1); g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, 'rgba(' + kol + ',' + z(a * 0.4, a).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + kol + ',0)'); x.fillStyle = g; x.fillRect(-r, -r, 2 * r, 2 * r); x.restore(); } }
    function zacieki(W, y0, H, n, a) { for (var i = 0; i < n; i++) { var X = l() * W, Y = y0 + l() * H * 0.5, d = z(0.2, 0.6) * H, g = x.createLinearGradient(0, Y, 0, Y + d); g.addColorStop(0, 'rgba(58,54,48,' + z(a * 0.4, a).toFixed(3) + ')'); g.addColorStop(1, 'rgba(58,54,48,0)'); x.fillStyle = g; x.fillRect(X, Y, z(1, 4), d); } }
    function otwor(X, Y, w, h) { x.fillStyle = 'rgba(255,250,238,.55)'; x.fillRect(X - 1, Y - 1, w + 2, h + 2.4); x.fillStyle = '#241e19'; x.fillRect(X, Y, w, h); }
    /* nocą ciepły reflektor od dołu: ten sam rysunek przemnożony przez światło; stopnie: [od góry 0…1, kolor] */
    function swiatlo(p, st) { e.save(); e.beginPath(); e.rect(p[0], p[1], p[2], p[3]); e.clip(); e.drawImage(x.canvas, ja.px + p[0], ja.py + p[1], p[2], p[3], p[0], p[1], p[2], p[3]); e.globalCompositeOperation = 'multiply'; var g = e.createLinearGradient(0, p[1], 0, p[1] + p[3]); st.forEach(function (s) { g.addColorStop(s[0], s[1]); }); e.fillStyle = g; e.fillRect(p[0], p[1], p[2], p[3]); e.restore(); }

    /* wieża: 1/4 obwodu; u góry dwie ściany ośmioboku z cegły, niżej okrągły trzon z jasnego wapienia */
    lamany([0, TWC, 128, 480 - TWC], 7.6, 4.3, [1, 0.99, 0.96]);
    wPolu(TW, function (W, H) {
      cegly(0, 0, W, TWC, 7, 3.05); plamy(W, TWC, 16, '52,24,16', 0.5, 6, 20, 1.5); plamy(W, TWC, 14, '214,150,118', 0.4, 5, 18, 1.4); plamy(W, TWC - 40, 7, '226,212,194', 0.42, 4, 12, 1.8); for (i = 0; i < 26; i++) { x.fillStyle = 'rgba(28,12,8,.72)'; x.fillRect(l() * W, 6 + l() * (TWC - 16), z(2, 6), 2.6); }
      var g = x.createLinearGradient(0, 0, 0, 14); g.addColorStop(0, 'rgba(190,180,162,.75)'); g.addColorStop(1, 'rgba(190,180,162,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 14); for (i = 0; i < 2; i++) { g = x.createLinearGradient(i * 64 + 56, 0, i * 64 + 64, 0); g.addColorStop(0, 'rgba(26,8,4,0)'); g.addColorStop(1, 'rgba(26,8,4,.3)'); x.fillStyle = g; x.fillRect(i * 64 + 56, 0, 8, TWC); x.fillStyle = 'rgba(255,214,190,.16)'; x.fillRect(i * 64, 0, 3, TWC); }
      for (i = 0; i < 18; i++) cegla(l() * W, TWC + Math.floor(z(0, 3)) * 2.8, 6, 2.5); // styk cegły z kamieniem nie jest od linijki
      x.save(); x.translate(0, TWC); H -= TWC; plamy(W, H, 22, '96,90,76', 0.24, 14, 40, 1.8); plamy(W, H, 20, '255,252,242', 0.3, 12, 34, 1.8); zacieki(W, 0, H, 24, 0.24); [[20, 70], [84, 58], [50, 128], [112, 142], [14, 196], [76, 214], [40, 280], [104, 292]].forEach(function (p) { otwor(p[0], p[1], 3, 3); }); g = x.createLinearGradient(0, H - 46, 0, H); g.addColorStop(0, 'rgba(96,88,66,0)'); g.addColorStop(1, 'rgba(96,88,66,.4)'); x.fillStyle = g; x.fillRect(0, H - 46, W, 46); x.restore();
    });
    /* skała: biały wapień o ściankach nachylonych w różne strony, z przerywanymi szczelinami, dziurkami i szarym nalotem */
    punkty(SKA, function (d, W, H) {
      var a = szum(W, H, 46, 58), b = szum(W, H, 21, 25), c = szum(W, H, 9, 10), f = szum(W, H, 4.4, 4.4), g = szum(W, H, 2.2, 2.2), st = szum(W, H, 7, 70), wx = new Float32Array(W * H), wy = new Float32Array(W * H), O = new Float32Array(W * H), P = new Float32Array(W * H), k, kat = [];
      for (k = 0; k < W * H; k++) { wx[k] = (c[k] - 0.5) * 15 + (f[k] - 0.5) * 6; wy[k] = (b[k] - 0.5) * 22 + (f[k] - 0.5) * 6; } var D = komorki(W, H, 38, 30, 0.34, 0.3, wx, wy), M = komorki(W, H, 15, 11, 0.34, 0.3, wy, wx); for (k = 0; k < 400; k++) kat.push([z(-0.55, 0.55), z(-0.6, 0.35)]);
      for (k = 0; k < W * H; k++) {
        var m = plynnie((b[k] - 0.34) / 0.22), s1 = plynnie(1 - D.d[k] / 0.062) * m, s2 = plynnie(1 - M.d[k] / 0.11) * plynnie((c[k] - 0.46) / 0.2) * 0.7, dz = plynnie((f[k] - 0.63) / 0.14) * plynnie((b[k] - 0.45) / 0.2), q = kat[D.n[k]], r = kat[M.n[k] % 400];
        P[k] = Math.max(s1 * 0.72, s2 * 0.46, dz * 0.4); O[k] = (D.x[k] * q[0] + D.y[k] * q[1]) * 1.5 + (M.x[k] * r[0] + M.y[k] * r[1]) * 0.55 + c[k] * 0.34 + f[k] * 0.24 + g[k] * 0.15 - P[k] * 0.5;
      }
      rzezba(d, W, H, O, function (k, i, j) { var n = plynnie((c[k] * 0.4 + st[k] * 0.6 - 0.56) / 0.15) * 0.24 + plynnie((a[k] * 0.5 + b[k] * 0.5 - 0.56) / 0.16) * 0.12, zo = plynnie((a[k] - 0.62) / 0.2) * 0.22 + ogr((j - H + 50) / 50, 0, 1) * 0.3, p = P[k], t = 0.95 + g[k] * 0.07 + l() * 0.05, r = mie(mie(mie(252, 138, n), 232, zo), 86, p), q = mie(mie(mie(249, 137, n), 217, zo), 81, p), s = mie(mie(mie(241, 130, n), 180, zo), 72, p); return [r * t, q * t, s * t]; }, 0.85);
    });
    /* mur zamku: jasny kamień poprzerastany pasmami i łatami cegły; górne 24 px to powtórzony dół, żeby wzór szedł dalej w górę */
    lamany([MK[0], MK[1] + 24, 192, 160], 7.4, 4.4, [1.02, 1, 0.965]);
    function laty(W, H, n, dl, zaw) { for (var i = 0; i < n; i++) { var X = l() * W, Y = Math.floor(l() * H / 2.9) * 2.9, r = Math.floor(z(1, 4.6)), D = z(dl * 0.25, dl), j, k; for (j = 0; j < r && Y + j * 2.9 < H - 2; j++) { var a = X + z(-5, 5), m = Math.max(1, Math.round(D * z(0.6, 1.1) / 6.4)); for (k = 0; k < m; k++) if (l() < 0.88) { var u = a + k * 6.4 + j % 2 * 3.2, c = CE[Math.floor(l() * 8)]; cegla(u, Y + j * 2.9, 5.8, 2.4, c); if (zaw) { cegla(u - W, Y + j * 2.9, 5.8, 2.4, c); } } } } }
    wPolu([MK[0], MK[1] + 24, 192, 160], function (W, H) { laty(W, H, 34, 52, 1); plamy(W, H, 26, '255,248,232', 0.4, 6, 22, 1.8); plamy(W, H, 14, '92,82,66', 0.22, 10, 28, 1.6); zacieki(W, 0, H, 16, 0.2); [[30, 40], [98, 40], [160, 44], [64, 112], [132, 108]].forEach(function (p) { otwor(p[0], p[1], 3.4, 3.2); }); });
    x.drawImage(x.canvas, this.px + MK[0], this.py + MK[1] + 160, 192, 24, MK[0], MK[1], 192, 24);
    lamany(PC, 7.4, 4.4, [1, 0.99, 0.96]); wPolu(PC, function (W, H) { for (var j = 1; j * 2.9 < H - 5; j++) { var a = 9 + Math.abs(j - 7) * 0.9 + z(-7, 7), b = W - 12 - j * 1.1 + z(-9, 6), u; for (u = a; u < b; u += 6.4) if (l() < (u < a + 12 || u > b - 16 ? 0.7 : 0.95)) cegla(u + j % 2 * 3.2, j * 2.9, 5.8, 2.4); } plamy(W, H, 10, '52,24,16', 0.36, 6, 16, 1.6); plamy(W, H, 8, '226,212,194', 0.4, 4, 12, 1.8); }); // odsłonięta cegła w murze o poszarpanych brzegach
    wPolu(CEG, function (W, H) { cegly(0, 0, W, H, 6.6, 2.9); plamy(W, H, 14, '52,24,16', 0.4, 6, 20); plamy(W, H, 12, '222,190,168', 0.42, 5, 15); });
    wPolu(NIS, function (W, H) { cegly(0, 0, W, H, 6.6, 2.9); plamy(W, H, 6, '210,196,176', 0.4, 6, 16); var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(12,8,8,.86)'); g.addColorStop(0.5, 'rgba(14,9,8,.6)'); g.addColorStop(1, 'rgba(18,12,10,.42)'); x.fillStyle = g; x.fillRect(0, 0, W, H); });
    lamany(NR, 7.4, 4.4, [1.02, 1, 0.965]); wPolu(NR, function (W, H) { for (var j = 0, k = 8; j * 2.9 < H; j++) { if (j % 4 === 0) k = z(0, 1) < 0.5 ? z(3, 10) : z(12, 24); if (l() < 0.9) for (var u = 0; u < k; u += 6.4) cegla(u + j % 2 * -3.2, j * 2.9, 5.8, 2.4); } zacieki(W, 0, H, 6, 0.24); });
    /* okno: ceglane węgary o nierównym brzegu i łuk; otwór wycina siatka (px 22…58 w poziomie, 16…80 w pionie) */
    lamany(ON, 7.4, 4.4, [1.02, 1, 0.965]); wPolu(ON, function (W, H) {
      for (var j = 0; j * 2.9 < 66; j++) [-1, 1].forEach(function (s) { var d = j % 4 < 2 ? z(8, 13) : z(4, 8); for (var u = 0; u < d; u += 6.2) if (l() < 0.93) cegla(s < 0 ? 22 - u - 5.8 : 58 + u, 22 + j * 2.9, 5.8, 2.4); });
      for (i = 0; i <= 15; i++) { var a = PI * (0.1 + 0.8 * i / 15); x.save(); x.translate(40 - Math.cos(a) * 21, 27 - Math.sin(a) * 11.5); x.rotate(a - PI / 2); cegla(-1.5, -z(8, 12), 3, z(9, 12)); x.restore(); } for (i = 0; i < 6; i++) if (l() < 0.8) cegla(20 + i * 6.6, 81, 6, 2.5); plamy(W, H, 6, '255,248,232', 0.34, 6, 14); plamy(W, H, 4, '70,50,38', 0.26, 8, 18);
    });
    /* dawne wejście wysoko w wieży: wyrwa z resztką ceglanego obramienia */
    lamany(DW, 7.6, 4.3, [1, 0.99, 0.96]); wPolu(DW, function (W, H) { for (i = 0; i < 14; i++) [8, 27].forEach(function (u) { if (l() < 0.8) cegla(u + z(-3, 2), 18 + i * 2.9, 6, 2.4); }); x.fillStyle = '#17120f'; x.beginPath(); [[12, H - 6], [10, 40], [13, 28], [11, 22], [16, 13], [21, 7], [25, 14], [29, 21], [27, 30], [30, 42], [27, H - 6]].forEach(function (p, n) { if (n) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.fill(); });
    /* trawa, liście, deski, gałęzie szałasu, piach ścieżki, ogień */
    punkty(TT, function (d, W, H) { var a = szum(W, H, 16, 16), b = szum(W, H, 5, 7), c = szum(W, H, 2, 4); for (var k = 0; k < W * H; k++) { var t = 196 + a[k] * 34 + b[k] * 30 + (c[k] - 0.5) * 44; d[k * 4] = t; d[k * 4 + 1] = t + 2; d[k * 4 + 2] = t - 14; d[k * 4 + 3] = 255; } }); wPolu(TT, function (W, H) { for (i = 0; i < 640; i++) { x.fillStyle = l() < 0.5 ? 'rgba(46,62,20,.2)' : 'rgba(255,255,206,.32)'; x.fillRect(l() * W, l() * H, 1, z(2, 6)); } for (i = 0; i < 26; i++) { x.fillStyle = i % 3 ? 'rgba(255,255,255,.85)' : 'rgba(255,226,120,.9)'; x.fillRect(l() * W, l() * H, 1.4, 1.4); } });
    wPolu(LI, function (W, H) { x.fillStyle = '#9aa386'; x.fillRect(0, 0, W, H); for (i = 0; i < 460; i++) { x.fillStyle = i < 160 ? 'rgba(14,26,8,.5)' : ['rgba(236,244,206,.9)', 'rgba(196,214,150,.85)', 'rgba(110,132,72,.7)'][i % 3]; x.beginPath(); x.ellipse(l() * W, l() * H, z(1.2, 3), z(0.8, 1.5), z(0, 3), 0, 7); x.fill(); } });
    wPolu(DR, function (W, H) { for (i = 0; i < 8; i++) { x.fillStyle = ['#8a5f3c', '#7d5434', '#966a45', '#84593a'][i % 4]; x.fillRect(0, i * 8, W, 8); x.fillStyle = 'rgba(30,16,6,.5)'; x.fillRect(0, i * 8, W, 1); for (var k = 0; k < 5; k++) { x.fillStyle = 'rgba(40,22,10,.28)'; x.fillRect(l() * W, i * 8 + z(2, 7), z(8, 30), 0.8); } } });
    wPolu(GA, function (W, H) { x.fillStyle = '#4a3a22'; x.fillRect(0, 0, W, H); for (i = 0; i < 90; i++) { x.strokeStyle = ['#7a5c38', '#8f6e46', '#5f4629', '#a5834f'][i % 4]; x.lineWidth = z(0.8, 1.9); var X = l() * W; x.beginPath(); x.moveTo(X, -2); x.lineTo(X + z(-5, 5), H + 2); x.stroke(); } for (i = 0; i < 190; i++) { x.strokeStyle = ['#4f6a30', '#64803c', '#3e5526', '#8a8a48'][i % 4]; x.lineWidth = z(0.7, 1.5); var Y = Math.floor(l() * 4) * 16 + z(0, 11); X = l() * W; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + z(-4, 4), Y + z(4, 9)); x.stroke(); } }); // żerdzie, a na nich rzędy świerkowych gałęzi
    wPolu(ZW, function (W, H) { x.fillStyle = '#e9dfc4'; x.fillRect(0, 0, W, H); for (i = 0; i < 300; i++) { x.fillStyle = ['rgba(120,98,60,.24)', 'rgba(255,252,236,.6)', 'rgba(160,140,100,.3)'][i % 3]; x.fillRect(l() * W, l() * H, z(1, 3), z(0.8, 2)); } });
    wPolu(OG, function (W, H) { var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#d8481a'); g.addColorStop(0.45, '#ff8a22'); g.addColorStop(1, '#ffe89a'); x.fillStyle = g; x.fillRect(0, 0, W, H); });
    /* tablica turystyczna i szyld na bramie */
    function napis(c, t, X, Y, f, w) { c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 ' + f + 'px Barlow, sans-serif'; c.fillText(t, X, Y, w); }
    wPolu(TB, function (W, H) {
      x.fillStyle = '#5a3d26'; x.fillRect(0, 0, W, H); x.scale(W / 128, H / 90); W = 128; H = 90; x.fillStyle = '#f3ecd8'; x.fillRect(4, 4, W - 8, H - 8); x.fillStyle = '#2f6b3a'; x.fillRect(4, 4, W - 8, 16); x.fillStyle = '#ffffff'; napis(x, 'ZAMEK W OLSZTYNIE', W / 2, 12.6, 11, 110);
      x.fillStyle = '#9fc4de'; x.fillRect(8, 24, 54, 40); x.fillStyle = '#86a452'; x.fillRect(8, 54, 54, 10); x.fillStyle = '#f2eee4'; x.beginPath(); x.moveTo(10, 64); x.lineTo(16, 52); x.lineTo(28, 48); x.lineTo(44, 54); x.lineTo(60, 64); x.fill(); x.fillStyle = '#ddd5c6'; x.fillRect(19, 33, 8, 17); x.fillStyle = '#93462f'; x.fillRect(19, 28, 8, 6); x.fillStyle = '#cfc4b0'; x.fillRect(35, 41, 12, 12); x.fillStyle = '#9fc4de'; x.fillRect(37, 43, 3, 4); x.fillRect(42, 43, 3, 4);
      x.fillStyle = 'rgba(40,36,30,.65)'; for (i = 0; i < 8; i++) x.fillRect(68, 26 + i * 5, i === 7 ? 30 : 50, 1.6); x.fillStyle = '#8b8577'; x.fillRect(7.4, 69.4, 15.2, 10.2); x.fillStyle = '#ffffff'; x.fillRect(8, 70, 14, 9); x.fillStyle = '#c8372a'; x.fillRect(8, 73, 14, 3); x.fillStyle = '#2a2620'; x.font = '700 9px Barlow, sans-serif'; x.textAlign = 'left'; x.fillText('Szlak Orlich Gniazd', 27, 74.6, 92);
    });
    wPolu(SZY, function (W, H) { x.fillStyle = '#6b4728'; x.fillRect(0, 0, W, H); for (i = 0; i < 40; i++) { x.fillStyle = 'rgba(' + (i % 2 ? '30,16,6' : '190,140,90') + ',.2)'; x.fillRect(l() * W, l() * H, z(20, 90), 1); } x.fillStyle = 'rgba(30,16,6,.5)'; x.fillRect(0, 14, W, 1.4); x.fillRect(0, 29, W, 1.4); x.fillStyle = '#f6e6bd'; napis(x, 'ZAMEK W OLSZTYNIE', W / 2, 16, 25, W - 18); napis(x, 'SZLAK ORLICH GNIAZD', W / 2, 35, 12.5, W - 60); });

    swiatlo(TW, [[0, 'rgb(112,72,30)'], [0.25, 'rgb(150,98,40)'], [0.27, 'rgb(138,98,44)'], [0.6, 'rgb(190,136,60)'], [1, 'rgb(232,170,78)']]); swiatlo(SKA, [[0, '#000000'], [0.2, '#000000'], [0.36, 'rgb(26,19,9)'], [0.55, 'rgb(74,53,25)'], [0.84, 'rgb(142,102,48)'], [1, 'rgb(112,80,38)']]);
    [[MK, 170], [CEG, 170], [PC, 170], [NIS, 200], [NR, 170], [ON, 176], [DW, 168]].forEach(function (p) { swiatlo(p[0], [[0, 'rgb(' + p[1] + ',' + Math.round(p[1] * 0.7) + ',' + Math.round(p[1] * 0.31) + ')'], [1, 'rgb(' + p[1] + ',' + Math.round(p[1] * 0.7) + ',' + Math.round(p[1] * 0.31) + ')']]); }); swiatlo(OG, [[0, 'rgb(255,190,120)'], [1, 'rgb(255,240,200)']]);
    e.fillStyle = 'rgba(255,240,210,.35)'; e.fillRect(TB[0] + 5, TB[1] + 5, TB[2] - 10, TB[3] - 10); e.fillStyle = '#c89a50'; napis(e, 'ZAMEK W OLSZTYNIE', SZY[0] + SZY[2] / 2, SZY[1] + 16, 25, SZY[2] - 18); napis(e, 'SZLAK ORLICH GNIAZD', SZY[0] + SZY[2] / 2, SZY[1] + 35, 12.5, SZY[2] - 60);
  }

  /* ---------- obraz ---------- */
  function rysuj(R) {
    var T = this.T, l = losuj(77), t0 = R.tx(0, 0, 512, 512), px = (t0[2] - t0[0]) / 510.8, BI = [1, 1, 1], GORA = [0, 0, 1], rgb = R.rgb, i, j;
    function TU(a) { return t0[0] + (a - 0.6) * px; } function TV(b) { return t0[3] - (b - 0.6) * px; } // piksel pola → uv
    function mn(k, t) { return [k[0] * t, k[1] * t, k[2] * t]; } function mk(a, b, t) { return [mie(a[0], b[0], t), mie(a[1], b[1], t), mie(a[2], b[2], t)]; } function jedn(a) { var g = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) || 1; return [a[0] / g, a[1] / g, a[2] / g]; }
    function w1(P, M, K, U) { T.p.push(OX + P[0], P[2], OY + P[1]); T.n.push(M[0], M[2], M[1]); T.c.push(K[0], K[1], K[2]); T.u.push(TU(U[0]), TV(U[1])); }
    /* trójkąt: wierzchołki [u, v, h], ich normalne, kolory i piksele tekstury; n = strona zewnętrzna */
    function troj(a, b, c, A, B, C, k, p, q, x, y, z, n) {
      var u = b[0] - a[0], v = b[1] - a[1], w = b[2] - a[2], d = c[0] - a[0], e = c[1] - a[1], f = c[2] - a[2]; w1(a, A, k, x); if ((v * f - w * e) * n[0] + (w * d - u * f) * n[1] + (u * e - v * d) * n[2] > 0) { w1(c, C, q, z); w1(b, B, p, y); } else { w1(b, B, p, y); w1(c, C, q, z); }
    }
    function Q(a, b, c, d, n, k, uv, k2) { R.quad([OX + a[0], a[2], OY + a[1]], [OX + b[0], b[2], OY + b[1]], [OX + c[0], c[2], OY + c[1]], [OX + d[0], d[2], OY + d[1]], [n[0], n[2], n[1]], k, uv ? [TU(uv[0]), TV(uv[3]), TU(uv[2]), TV(uv[1])] : null, k2); } // uv: lewy, górny, prawy, dolny brzeg w pikselach
    function cale(p) { return [p[0] + 0.7, p[1] + 0.7, p[0] + p[2] - 0.7, p[1] + p[3] - 0.7]; } function los1(p, w, h, d) { w = Math.min(w * d, p[2] - 2); h = Math.min(h * d, p[3] - 2); var a = p[0] + 1 + l() * (p[2] - 2 - w), b = p[1] + 1 + l() * (p[3] - 2 - h); return [a, b, a + w, b + h]; }
    function pud(u, v, h, w, d, g, k, kd) { R.pud(OX + u, OY + v, h, w, d, g, k, kd); } function bel(a, b, h, c, d, g, r, k) { R.belka(OX + a, OY + b, h, OX + c, OY + d, g, r, k); }

    /* szum do odcieni trawy i skał */
    var SU = [], ls = losuj(771); for (i = 0; i < 400; i++) SU.push(ls()); function szum(x, y) { x = x / 34 + 40; y = y / 34 + 40; var a = Math.floor(x), b = Math.floor(y), f = x - a, g = y - b; function w(m, n) { return SU[(m * 7 + n * 57) % 400]; } return mie(mie(w(a, b), w(a + 1, b), f), mie(w(a, b + 1), w(a + 1, b + 1), f), g); }
    /* cień od wieży, zamku, skał i samego wzgórza (słońce w grze świeci zawsze z tej samej strony) */
    var DUZE = OST.filter(function (o) { return o.R > 30; }), KROK = [7, 16, 28, 44, 64, 90, 122, 160, 206, 260];
    function cien(u, v, h, bez) {
      for (var n = 0; n < KROK.length; n++) { var d = KROK[n], a = u - 0.69 * d, b = v + 0.556 * d, g = h + d; if (g > 404) return 1; if (g < 150 && teren(a, b) > g + 1) return 0.7; if (Math.hypot(a - WG.u, b - WG.v) < 38) return 0.66; if (g < 196) { if (a > WS.u && a < WS.u + WS.w && b > WS.v && b < WS.v + WS.d || g < 188 && a > ZG.u + 40 && a < ZG.u + ZG.w && b > ZG.v && b < ZG.v + ZG.d || g < 122 && a > BU.u && a < BU.u + BU.w && b > BU.v && b < BU.v + BU.d) return 0.68; for (var m = 0; m < DUZE.length; m++) if (DUZE[m] !== bez && wSkale(DUZE[m], a, b, g, -2)) return 0.7; } } return 1;
    }
    var TR = ['#7d9a4c', '#94ab58', '#a9ab62', '#c0b577'].map(rgb), PIACH = rgb('#d9ccaa'), STOPA = rgb('#8aa05c');
    function traK(u, v, h) { var t = szum(u, v) * 0.6 + szum(u * 2.7 + 90, v * 2.7) * 0.4, k = t < 0.45 ? mk(TR[0], TR[1], t / 0.45) : t < 0.7 ? mk(TR[1], TR[2], (t - 0.45) / 0.25) : mk(TR[2], TR[3], (t - 0.7) / 0.3); if (h > 100) k = mk(k, PIACH, ogr((74 - Math.hypot(u - WG.u, v - WG.v)) / 22, 0, 0.85)); return h < 16 ? mk(STOPA, k, ogr(h / 16, 0, 1)) : k; }

    /* ---- trawiaste zbocza: wygładzone, z cieniem i ciemniejszą trawą przy skałach ---- */
    ZIEMIA.forEach(function (t) { var a = t[0], b = t[1], c = t[2], u = b[0] - a[0], v = b[1] - a[1], w = b[2] - a[2], d = c[0] - a[0], e = c[1] - a[1], f = c[2] - a[2], n = [v * f - w * e, w * d - u * f, u * e - v * d]; if (n[2] < 0) n = mn(n, -1); t.forEach(function (P) { P.n = P.n ? [P.n[0] + n[0], P.n[1] + n[1], P.n[2] + n[2]] : n; }); });
    ZIEMIA.forEach(function (t) { t.forEach(function (P) { if (P.k) return; P.m = jedn(P.n); var s = cien(P[0], P[1], P[2] + 2), z = 1; DUZE.forEach(function (o) { if (P[2] > 12 && wSkale(o, P[0], P[1], P[2] + 6, 9)) z = 0.8; }); P.k = mn(traK(P[0], P[1], P[2]), s * z); }); });
    ZIEMIA.forEach(function (t) { // tekstura leży w płaszczyźnie trójkąta, więc nie rozciąga się na stromiźnie
      if (ukryte(t)) return; var n = jedn(t[0].n), g = Math.hypot(n[0], n[1]), a = g < 0.05 ? [1, 0, 0] : [-n[1] / g, n[0] / g, 0], b = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]], A = t.map(function (P) { return P[0] * a[0] + P[1] * a[1]; }), B = t.map(function (P) { return P[0] * b[0] + P[1] * b[1] + P[2] * b[2]; }), a0 = Math.min.apply(null, A), b0 = Math.min.apply(null, B), w = Math.max.apply(null, A) - a0, h = Math.max.apply(null, B) - b0, D = Math.min(2, 108 / Math.max(w, h, 1)), x = TT[0] + 2 + l() * (108 - w * D), y = TT[1] + 2 + l() * (108 - h * D), U = [0, 1, 2].map(function (i) { return [x + (A[i] - a0) * D, y + (B[i] - b0) * D]; });
      troj(t[0], t[1], t[2], t[0].m, t[1].m, t[2].m, t[0].k, t[1].k, t[2].k, U[0], U[1], U[2], GORA);
    });

    /* ---- ostańce: bryła pocięta szczelinami na bloki ---- */
    var BUF = [new Float64Array(240), new Float64Array(240)], bz = 0, OB = new Float64Array(80); // obcinany wielokąt przechodzi między dwoma buforami, żeby nie tworzyć tysięcy tablic
    function tnij(n, p, o) { // zostawia część po wewnętrznej stronie płaszczyzny odsuniętej o „o”; zwraca liczbę wierzchołków
      var A = BUF[bz], a = p[0], b = p[1], c = p[2], g = p[3] + o, ile = 0, m = 0, i, B; for (i = 0; i < n; i++) if ((OB[i] = a * A[i * 3] + b * A[i * 3 + 1] + c * A[i * 3 + 2] - g) > 0) ile++; if (!ile) return n; if (ile === n) return 0; bz = 1 - bz; B = BUF[bz];
      for (i = 0; i < n; i++) { var e = i + 1 === n ? 0 : i + 1, q = OB[i], r = OB[e], x = i * 3, y = e * 3; if (q <= 0) { B[m] = A[x]; B[m + 1] = A[x + 1]; B[m + 2] = A[x + 2]; m += 3; } if (q < 0 && r > 0 || q > 0 && r < 0) { var t = q / (q - r); B[m] = A[x] + (A[y] - A[x]) * t; B[m + 1] = A[x + 1] + (A[y + 1] - A[x + 1]) * t; B[m + 2] = A[x + 2] + (A[y + 2] - A[x + 2]) * t; m += 3; } } return m / 3;
    }
    function arkusz(p, o, u, v, h) { // duży kwadrat na płaszczyźnie, naprzeciw punktu u, v, h
      var d = p[0] * u + p[1] * v + p[2] * h - p[3] - o, x = u - p[0] * d, y = v - p[1] * d, z = h - p[2] * d, g = Math.sqrt(p[0] * p[0] + p[1] * p[1]), a = g < 0.05 ? 190 : -p[1] / g * 190, b = g < 0.05 ? 0 : p[0] / g * 190, e = -p[2] * b, f = p[2] * a, i = p[0] * b - p[1] * a; bz = 0; [x - a - e, y - b - f, z - i, x + a - e, y + b - f, z - i, x + a + e, y + b + f, z + i, x - a + e, y - b + f, z + i].forEach(function (w, n) { BUF[0][n] = w; }); return 4;
    }
    function punktyBuf(n) { var W = [], A = BUF[bz], i; for (i = 0; i < n; i++) W.push([A[i * 3], A[i * 3 + 1], A[i * 3 + 2]]); return W; }
    function wBryle(P) { var u = P[0], v = P[1], h = P[2]; return h < teren(u, v) - 1 || h < -0.5 || h < WG.h1 && Math.hypot(u - WG.u, v - WG.v) < 37 || h < BU.h - 1 && u > BU.u && u < BU.u + BU.w - 2 && v > BU.v && v < BU.v + BU.d - 2 || h < ZG.h - 1 && u > ZG.u && u < ZG.u + ZG.w && v > ZG.v && v < ZG.v + ZG.d - 2 || h < WS.h && u > WS.u + 1 && u < WS.u + WS.w - 1 && v > WS.v + 1 && v < WS.v + WS.d - 1; }
    function ukryte(W, o) { var S = [0, 0, 0]; W.forEach(function (P) { S[0] += P[0] / W.length; S[1] += P[1] / W.length; S[2] += P[2] / W.length; }); return W.concat([S]).every(function (P) { return wBryle(P) || DUZE.some(function (d) { return d !== o && P[2] > d.h0 && wSkale(d, P[0], P[1], P[2], -3); }); }); }
    function zlej(W, d, S) { // prawie zlane wierzchołki bloku stają się jednym, wspólnym dla wszystkich jego ścian
      W = W.map(function (P) { for (var i = 0; i < S.length; i++) { var x = P[0] - S[i][0], y = P[1] - S[i][1], z = P[2] - S[i][2]; if (x * x + y * y + z * z < d * d) return S[i]; } S.push(P); return P; }); return W.filter(function (P, i) { return W.indexOf(P) === i; });
    }
    /* jedna ściana bloku; tekstura leży wzdłuż ściany, nocne światło gaśnie ku górze; brzegi są ciemniejsze i lekko zaokrąglone */
    function lico(W, n, o, ton, tr, sr) {
      if (W.length < 3) return; var g = Math.hypot(n[0], n[1]), a = g < 0.05 ? [1, 0, 0] : [-n[1] / g, n[0] / g, 0], b = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]], m = W.length, C = [0, 0, 0], A = [], B = [], pole = 0, k; if (b[2] < 0) b = mn(b, -1);
      W.forEach(function (P) { for (k = 0; k < 3; k++) C[k] += P[k] / m; A.push(P[0] * a[0] + P[1] * a[1] + P[2] * a[2]); B.push(P[0] * b[0] + P[1] * b[1] + P[2] * b[2]); }); var a0 = Math.min.apply(null, A), a1 = Math.max.apply(null, A), b0 = Math.min.apply(null, B), b1 = Math.max.apply(null, B); for (k = 0; k < m; k++) pole += (A[k] - a0) * (B[(k + 1) % m] - b0) - (A[(k + 1) % m] - a0) * (B[k] - b0); pole = Math.abs(pole / 2); if (pole < 5) return;
      var p = tr ? TT : SKA, VM = p[3], D = Math.min(tr ? 1.7 : 2.5, (p[2] - 4) / (a1 - a0), (VM - 4) / (b1 - b0)), x = p[0] + 2 + l() * (p[2] - 4 - (a1 - a0) * D), sz = (b1 - b0) * D, y = tr ? p[1] + 2 + l() * (VM - 4 - sz) : ogr(mie(44, 206, o.noc * (1 - 0.6 * ogr((C[2] - Math.max(0, o.h0)) / 118, 0, 1))) + l.z(-9, 9) - sz / 2, 2, 254 - sz);
      function uv(q, r) { return [x + (q - a0) * D, y + (b1 - r) * D]; } function kol(P, t) { if (tr) return mn(traK(P[0], P[1], Math.max(20, P[2])), ton * t); t *= ton * (P[2] < 5 || P[2] < teren(P[0], P[1]) + 5 ? 0.8 : 1); return [t, t * 0.99, t * 0.965]; }
      var K = W.map(function (P) { return kol(P, tr ? 0.94 : 0.84); }), M = W.map(function (P) { var e = [P[0] - C[0], P[1] - C[1], P[2] - C[2]], q = 0.42 / (Math.hypot(e[0], e[1], e[2]) || 1); return jedn([n[0] + e[0] * q, n[1] + e[1] * q, n[2] + e[2] * q]); }), U = W.map(function (P, i) { return uv(A[i], B[i]); });
      if (sr && pole > 420) { // duża ściana: wierzchołek wysunięty ze środka dzieli ją na kilka odłupanych płaszczyzn
        var f = l.z(0.08, 0.34), W0 = W[Math.floor(l() * m)], wy = l.z(0.03, 0.13) * Math.sqrt(pole), S = [0, 1, 2].map(function (i) { return mie(C[i], W0[i], f) + n[i] * wy; }), KS = kol(S, 1), US = uv(S[0] * a[0] + S[1] * a[1] + S[2] * a[2], S[0] * b[0] + S[1] * b[1] + S[2] * b[2]);
        for (k = 0; k < m; k++) { var e = (k + 1) % m, X = W[k], Y = W[e], u = [X[0] - S[0], X[1] - S[1], X[2] - S[2]], v = [Y[0] - S[0], Y[1] - S[1], Y[2] - S[2]], q = jedn([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]); if (q[0] * n[0] + q[1] * n[1] + q[2] * n[2] < 0) q = mn(q, -1); troj(S, X, Y, q, jedn(mk(q, M[k], 0.45)), jedn(mk(q, M[e], 0.45)), KS, K[k], K[e], US, U[k], U[e], n); }
      }
      else for (k = 1; k < m - 1; k++) troj(W[0], W[k], W[k + 1], M[0], M[k], M[k + 1], K[0], K[k], K[k + 1], U[0], U[k], U[k + 1], n);
    }
    OST.forEach(function (o) {
      var L = losuj(o.zi + 3), H = o.h1 - o.h0, dr = o.R > 46 ? 40 : o.R > 27 ? 33 : o.R > 21 ? 24 : 0, Z = [], a, b, nw = dr ? Math.max(1, Math.round(H / (dr * 1.05))) : 1, dn = o.h0 > 1 ? o.h0 - 8 : -1.5, SP = [0, 0, -1, -dn], ce = Math.cos(o.s[4]), se = Math.sin(o.s[4]), G = [], RD = [], SZ2 = {}, niska = H < 45;
      for (j = 0; j < nw; j++) G.push(L.z(-0.16, 0.16) * dr); // spękania: pionowe między słupami i prawie poziome między warstwami
      if (dr) for (a = -3; a <= 3; a++) for (b = -3; b <= 3; b++) { var p = (a + (b & 1) * 0.5 + L.z(-0.27, 0.27)) * dr, q = (b + L.z(-0.25, 0.25)) * dr * 0.94, u = o.u + p * ce - q * se, v = o.v + p * se + q * ce, w = L.z(-0.3, 0.3) * dr; for (j = 0; j < nw; j++) { var h = o.h0 + H * (j + 0.5) / nw + G[j] + w, u2 = u + L.z(-0.09, 0.09) * dr, v2 = v + L.z(-0.09, 0.09) * dr; if (wSkale(o, u2, v2, h, dr * 0.14)) Z.push([u2, v2, h, L.z(-1.6, 2.6), L.z(-0.13, 0.03) * dr]); } }
      if (!Z.length) Z.push([o.u, o.v, o.h0 + H / 2, 0, 0]);
      function szczelina(a, b) { // wspólna szczelina dwóch bloków: prawie równoległe płaszczyzny po obu jej stronach, więc w jedną stronę się zwęża
        var m = Math.min(a, b), n = Math.max(a, b), k = m * 99 + n, g = SZ2[k], s = Z[m], t = Z[n]; if (!g) {
          var d = [t[0] - s[0], t[1] - s[1], t[2] - s[2]], r = Math.hypot(d[0], d[1], d[2]), e, f, w = L.z(-0.1, 0.6), M = [(s[0] + t[0]) / 2, (s[1] + t[1]) / 2, (s[2] + t[2]) / 2]; if (r > dr * 2.1) g = [];
          else { e = jedn([d[0] / r + L.z(-0.06, 0.06), d[1] / r + L.z(-0.06, 0.06), d[2] / r + L.z(-0.06, 0.06)]); f = jedn([-e[0] + L.z(-0.07, 0.07), -e[1] + L.z(-0.07, 0.07), -e[2] + L.z(-0.07, 0.07)]); g = [e, f].map(function (q) { return [q[0], q[1], q[2], q[0] * M[0] + q[1] * M[1] + q[2] * M[2] - w]; }); g[0].push(t, r); g[1].push(s, r); } SZ2[k] = g;
        } return g[a < b ? 0 : 1];
      }
      Z.forEach(function (s, nr) {
        var CI = [], WS2 = [], OD = o.pl.map(function (p) { return dr ? (p[0] * s[0] + p[1] * s[1] + p[2] * s[2] - p[3]) / dr : 0; }), ton = L.z(0.92, 1.03), sw = cien(s[0], s[1], s[2] + 8, o); Z.forEach(function (_, n) { var c = n === nr ? null : szczelina(nr, n); if (c) CI.push(c); }); CI.sort(function (a, b) { return a[5] - b[5]; });
        function wytnij(p, o2, bez) { var n = tnij(arkusz(p, o2, s[0], s[1], s[2]), SP, 0), i; for (i = 0; i < CI.length && n > 2; i++) if (CI[i] !== bez) n = tnij(n, CI[i], 0); for (i = 0; i < o.pl.length && n > 2; i++) if (OD[i] > -2.1 && o.pl[i] !== bez) n = tnij(n, o.pl[i], o.pl[i][2] > 0.45 ? s[4] : s[3]); return n > 2 ? zlej(punktyBuf(n), 2.6, WS2) : []; }
        o.pl.forEach(function (p, i) { if (OD[i] < -1.25) return; var W = wytnij(p, p[2] > 0.45 ? s[4] : s[3], p); if (W.length > 2 && !ukryte(W, o)) { var tr = o.traw && p[2] > 0.72 && s[2] > o.h1 - dr * 1.3; lico(W, p, o, (tr ? 1 : ton) * (p[0] * -0.62 + p[1] * 0.5 + p[2] * 0.9 > 0 ? sw : 1), tr, 1); } });
        CI.forEach(function (c) { var t = c[4]; if (!niska && Math.max(s[3] - t[3], c[2] < 0.3 ? s[4] - t[4] : 0) < 1.8) return; var W = wytnij(c, 0, c); if (W.length > 2 && !ukryte(W, o)) { var g = c[2] > 0.6; lico(W, c, o, niska ? 0.5 : c[2] < -0.5 ? 0.6 : g ? 0.92 : 0.8, g && o.traw && L() < 0.6, 0); } }); // półki i boki wystających bloków
      });
      if (Z.length > 1 && !niska) o.pl.forEach(function (p, i) { var o2 = p[2] > 0.45 ? -0.13 * dr - 0.8 : -2.4, n = tnij(arkusz(p, o2, o.u, o.v, (o.h0 + o.h1) / 2), SP, 0), W; o.pl.forEach(function (r, k) { if (k !== i && n > 2) n = tnij(n, r, r[2] > 0.45 ? -0.13 * dr - 0.8 : -2.4); }); W = zlej(n > 2 ? punktyBuf(n) : [], 7, RD); if (W.length > 2 && !ukryte(W, o)) { var K = [0.21, 0.19, 0.17]; for (var k = 1; k < W.length - 1; k++) troj(W[0], W[k], W[k + 1], p, p, p, K, K, K, [200, 6], [204, 8], [202, 12], p); } }); // ciemne wnętrze widoczne w szczelinach
    });

    /* ---- wieża główna: niski cokół o zaokrąglonych rogach, okrągły trzon, wyżej nieco węższy ośmiobok z cegły ---- */
    var N = 32, K0 = -PI / 8, MUS = [TW[0], 300, 128, 170]; function okr(a, r, h) { return [WG.u + Math.cos(a) * r, WG.v + Math.sin(a) * r, h]; } function kwa(a, h) { return okr(a, 41.5 / Math.pow(Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), 0.62), h); }
    function twy(h) { return h >= WG.h1 ? TW[1] + 2 + (WG.h2 + 1 - h) / (WG.h2 + 1 - WG.h1) * (TWC - 2) : TW[1] + TWC + (WG.h1 - h) / (WG.h1 - 104) * (478 - TWC); }
    function pas4(a, b, c, d, na, nb, k, x0, x1) { var K = [k, k, k]; troj(a, b, c, na, nb, nb, K[0], K[0], K[0], [x0, twy(a[2])], [x1, twy(b[2])], [x1, twy(c[2])], na); troj(a, c, d, na, nb, na, K[0], K[0], K[0], [x0, twy(a[2])], [x1, twy(c[2])], [x0, twy(d[2])], na); }
    var RW1 = 38.4, RB = 37.6, POSZ = [0, -1, 0, 1, 0, -7, -8, -1, 0, 0, 1, 0, -1, 0, -3, -5, -1, 0, 1, 0, -12, -13, -9, -1, 0, 0, 1, 0, -1, -4, -2, 0];
    for (i = 0; i < N; i++) {
      var a0 = K0 + i / N * 2 * PI, a1 = K0 + (i + 1) / N * 2 * PI, x0 = i % 8 * 16 + 0.4, x1 = x0 + 15.2, n0 = [Math.cos(a0), Math.sin(a0), 0.04], n1 = [Math.cos(a1), Math.sin(a1), 0.04], s0 = teren(kwa(a0, 0)[0], kwa(a0, 0)[1]), jas = 0.97 + (i * 7 % 5) * 0.012, bi = [jas, jas, jas];
      pas4(kwa(a0, 104), kwa(a1, 104), kwa(a1, 125), kwa(a0, 125), n0, n1, bi, x0, x1); pas4(kwa(a0, 125), kwa(a1, 125), okr(a1, WG.r, 130), okr(a0, WG.r, 130), [n0[0], n0[1], 0.8], [n1[0], n1[1], 0.8], bi, x0, x1); pas4(okr(a0, WG.r, 130), okr(a1, WG.r, 130), okr(a1, RW1, WG.h1), okr(a0, RW1, WG.h1), n0, n1, bi, x0, x1);
      /* ściana ośmioboku to cztery kawałki; brzeg u góry prawie równy, z kilkoma wyrwami */
      var A = K0 + Math.floor(i / 4) * PI / 4, C = A + PI / 4, f = function (t, r, h) { var c = okr(A, r, h), d = okr(C, r, h); return [mie(c[0], d[0], t), mie(c[1], d[1], t), h]; }, ta = i % 4 / 4, tb = ta + 0.25, H1 = WG.h2 + POSZ[i], H2 = WG.h2 + POSZ[(i + 1) % N], nn = [Math.cos((A + C) / 2), Math.sin((A + C) / 2), 0], HP = WG.h1 + 1.4;
      Q(okr(a0, RW1, WG.h1), okr(a1, RW1, WG.h1), f(tb, RB, HP), f(ta, RB, HP), GORA, '#e9e2d2', los1(MUS, 7, 2, 2)); pas4(f(ta, RB, HP), f(tb, RB, HP), f(tb, RB, H2), f(ta, RB, H1), nn, nn, bi, x0, x1);
      Q(f(ta, RB - 9, WG.h1 + 26), f(tb, RB - 9, WG.h1 + 26), f(tb, RB - 9, H2), f(ta, RB - 9, H1), [-nn[0], -nn[1], 0], '#8d7a70', los1(CEG, 7, 34, 2)); Q(f(ta, RB - 9, H1), f(tb, RB - 9, H2), f(tb, RB, H2), f(ta, RB, H1), GORA, '#ece4d6', los1(MUS, 7, 9, 2));
      if (i % 2 === 0) Q([WG.u, WG.v, WG.h1 + 28], okr(a0, 34, WG.h1 + 28), okr(a1, 34, WG.h1 + 28), okr(a1 + PI / 16, 34, WG.h1 + 28), GORA, '#4a4038');
    }
    [[0.5, 226, 252, DW, 0], [1.0, 306, 315, NIS, 1], [2.05, 246, 254, NIS, 1], [2.4, 368, 377, NIS, 1], [-0.7, 296, 304, NIS, 1], [3.6, 262, 271, NIS, 1]].forEach(function (o) { var w = o[4] ? 0.06 : 0.22, r = o[1] > WG.h1 ? 35.4 : mie(WG.r, RW1, (o[1] - 130) / (WG.h1 - 130)) + 0.35, p = o[4] ? [o[3][0] + 4, o[3][1] + 2, o[3][0] + 20, o[3][1] + 24] : cale(o[3]), k = o[4] ? 1 : 2, n; for (n = 0; n < k; n++) { var a = o[0] - w + 2 * w * n / k, b = o[0] - w + 2 * w * (n + 1) / k; Q(okr(a, r, o[1]), okr(b, r, o[1]), okr(b, r - 0.25, o[2]), okr(a, r - 0.25, o[2]), [Math.cos(o[0]), Math.sin(o[0]), 0], BI, [mie(p[0], p[2], n / k), p[1], mie(p[0], p[2], (n + 1) / k), p[3]]); } }); // dawne wejście wysoko w murze i kilka strzelnic

    /* ---- mury ruin: kolumny między załamaniami górnego brzegu; okna to prawdziwe dziury, zamurowane i ślepe mają cofnięte tło ---- */
    function sciana(m, q) {
      var a = m.a, b = m.b, dl = Math.hypot(b[0] - a[0], b[1] - a[1]), cu = (b[0] - a[0]) / dl, cv = (b[1] - a[1]) / dl, nu = -cv * m.gr / 2, nv = cu * m.gr / 2, NZ = [-cv, cu, 0], NW = [cv, -cu, 0], kam = m.m === 1, OK = kam ? 64 : 96, od = q * 37 % OK, S = [], G = m.g, k, ukos = [0, 0]; MURY.forEach(function (r) { [[r.b, a, r.a, a, 0], [r.a, b, b, r.b, 1]].forEach(function (e) { if (e[0][0] !== e[1][0] || e[0][1] !== e[1][1]) return; var x = e[4] ? e[3][0] - e[2][0] : a[0] - r.a[0], y = e[4] ? e[3][1] - e[2][1] : a[1] - r.a[1], t = Math.atan2(cu * y - cv * x, cu * x + cv * y); ukos[e[4]] = -Math.tan(t / 2) * m.gr / 2; }); }); // mury stykające się pod kątem dostają wspólną, skośną krawędź
      function wys(x) { for (var n = 0; n < G.length - 1; n++) if (x <= G[n + 1][0]) return mie(G[n][1], G[n + 1][1], ogr((x - G[n][0]) / (G[n + 1][0] - G[n][0]), 0, 1)); return G[G.length - 1][1]; } function p(x, st, h) { var y = x + st * mie(ukos[0], ukos[1], x / dl); return [a[0] + cu * y + nu * st, a[1] + cv * y + nv * st, h]; } function luk(o, x) { var t = Math.abs((x - o[0]) / (o[1] - o[0]) * 2 - 1); return o[4] > 1 ? o[3] + o[4] * (t < 0.68 ? mie(1, 0.733, t / 0.68) : mie(0.733, 0, Math.min(1, (t - 0.68) / 0.32))) : o[3]; } // łuk z czterech odcinków
      /* strefy innego lica: ceglane obramienia okien, naroża i pas cegły */
      m.o.forEach(function (o, i) { if (kam || o[1] - o[0] < 9) return; var w = o[1] - o[0], h = o[3] + o[4] - o[2], z = w * 0.58, x0 = o[0] - z, x1 = o[1] + z; m.o.forEach(function (r) { if (r === o || r[2] > o[3] || r[3] < o[2]) return; if (r[1] <= o[0]) x0 = Math.max(x0, (r[1] + o[0]) / 2); if (r[0] >= o[1]) x1 = Math.min(x1, (r[0] + o[1]) / 2); }); S.push([Math.max(0, x0), Math.min(dl, x1), o[2] - h * 0.23, o[3] + o[4] + h * 0.23, function (x, g) { return [ON[0] + 22 + (x - o[0]) / w * 36, ON[1] + 80 - (g - o[2]) / h * 64]; }]); });
      if (m.n & 1) S.push([0, 13, -9, 999, function (x, g, d) { return [NR[0] + 1 + x * 2, NR[1] + 157 - (g - d) * 2]; }]); if (m.n & 2) S.push([dl - 13, dl, -9, 999, function (x, g, d) { return [NR[0] + 1 + (dl - x) * 2, NR[1] + 157 - (g - d) * 2]; }]); if (m.pas) S.push([m.pas[0], m.pas[1], m.pas[2], m.pas[3], function (x, g) { return [PC[0] + (x - m.pas[0]) * 2, PC[1] + 56 - (g - m.pas[2]) * 2]; }]);
      var TW2 = [TW[0], 470], lista = [];
      function mur(x, g, d, x0) { var t = (x0 + od) % OK + x - x0; return kam ? [TW2[0] + t * 2, TW2[1] - (g - m.h0 * (m.pod > 150 ? 1 : 0.6)) * 2] : [MK[0] + t * 2, MK[1] + 184 - (g - d) * 2]; }
      function plat(k) { var A = p(k.x0, k.st, k.a), B = p(k.x1, k.st, k.b), C = p(k.x1, k.st, k.c), D = p(k.x0, k.st, k.e), n = k.st >= -0.5 ? NZ : NW, u = [[k.x0, k.a], [k.x1, k.b], [k.x1, k.c], [k.x0, k.e]].map(function (w) { return k.uv(w[0], w[1], k.d, k.x0 + 0.001); }), i = k.j * k.dol, d = [i, i, i], g = [k.j * k.gor, k.j * k.gor, k.j * k.gor]; troj(A, B, C, n, n, n, d, d, g, u[0], u[1], u[2], n); if (Math.abs(k.e - k.a) > 0.05) troj(A, C, D, n, n, n, d, g, g, u[0], u[2], u[3], n); }
      /* lico od strony st: kolumny między załamaniami, cięte na granicach stref i tam, gdzie kończy się tekstura; proste sąsiednie kawałki łączą się w jeden */
      function strona(st) {
        var ok = m.o.filter(function (o) { return st > 0 || !o[5]; }), z0 = st > 0 ? S : [], s = [0, dl], od0 = Math.max(m.h0, st > 0 ? -9 : m.pod); lista = [];
        G.forEach(function (w) { s.push(w[0]); }); ok.forEach(function (o) { s.push(o[0], o[1]); if (o[4] > 1) s.push(mie(o[0], o[1], 0.16), mie(o[0], o[1], 0.5), mie(o[0], o[1], 0.84)); }); z0.forEach(function (z) { s.push(z[0], z[1]); }); for (k = OK - od; k < dl; k += OK) s.push(k);
        s = s.filter(function (x) { return x >= 0 && x <= dl; }).sort(function (x, y) { return x - y; }); s = s.filter(function (x, n) { return !n || x - s[n - 1] > 0.02; });
        s.forEach(function (x0, n) {
          if (n === s.length - 1) return; var x1 = s[n + 1], mx = (x0 + x1) / 2, d = [od0, od0], str = z0.filter(function (w) { return mx > w[0] && mx < w[1]; }), c0 = []; str.forEach(function (w) { c0.push(w[2], w[3]); });
          function pion(d0, d1, g0, g1) {
            d0 = Math.max(d0, od0); d1 = Math.max(d1, od0); if (g0 < d0 + 0.05 && g1 < d1 + 0.05) return; g0 = Math.max(g0, d0); g1 = Math.max(g1, d1); var dn = Math.max(d0, d1), gn = Math.min(g0, g1), c = c0.slice(); if (!kam) for (k = Math.ceil((Math.min(d0, d1) + 1) / 80) * 80; k < Math.max(g0, g1) - 11; k += 80) c.push(k);
            c = c.filter(function (h) { return h > dn + 0.6 && h < gn - 0.6; }).sort(function (x, y) { return x - y; }); c = c.filter(function (h, i) { return !i || h - c[i - 1] > 0.6; });
            for (var r = 0; r <= c.length; r++) {
              var A = r ? c[r - 1] : d0, B = r ? A : d1, D = r < c.length ? c[r] : g0, C = r < c.length ? D : g1, sr = (A + B + C + D) / 4, w = str.filter(function (w) { return sr > w[2] && sr < w[3]; })[0], N = { x0: x0, x1: x1, a: A, b: B, c: C, e: D, st: st, w: w, uv: w ? w[4] : mur, j: st > 0 ? 1 : 0.76, dol: Math.min(A, B) < od0 + 1 ? 0.8 : 1, gor: 1, d: Math.floor((Math.min(A, B) + 0.7) / 80) * 80, t: Math.floor((x0 + od + 0.01) / OK) }, P = null;
              if (A === B && C === D) lista.forEach(function (q) { if (q.x1 === x0 && q.w === w && q.t === N.t && q.a === A && q.b === A && q.c === C && q.e === C) P = q; }); if (P) P.x1 = x1; else lista.push(N);
            }
          }
          ok.filter(function (o) { return mx > o[0] && mx < o[1]; }).sort(function (x, y) { return x[2] - y[2]; }).forEach(function (o) { pion(d[0], d[1], o[2], o[2]); d = [luk(o, x0), luk(o, x1)]; }); pion(d[0], d[1], wys(x0), wys(x1));
        }); lista.forEach(plat);
      }
      strona(1); if (m.pod < 150) strona(-1);
      G.forEach(function (w, n) { var e = G[n + 1]; if (e && !w[2]) Q(p(w[0], -1, w[1]), p(e[0], -1, e[1]), p(e[0], 1, e[1]), p(w[0], 1, w[1]), GORA, '#dcd6ca', los1(MUS, Math.hypot(e[0] - w[0], e[1] - w[1]), m.gr, 2)); });
      m.o.forEach(function (o) { // głębia otworu: parapet, węgary, sklepienie i, w ślepych, ciemne tło
        var w = o[1] - o[0], h = o[3] + o[4] - o[2], gl = o[5] ? -0.25 : -1, X = o[4] > 1 ? [0, 0.16, 0.5, 0.84, 1] : [0, 1]; if (o[2] > m.h0 + 1) Q(p(o[0], gl, o[2]), p(o[1], gl, o[2]), p(o[1], 1, o[2]), p(o[0], 1, o[2]), GORA, '#e2d6c4', los1(ZW, w, m.gr, 2));
        [[o[0], 1], [o[1], -1]].forEach(function (r) { Q(p(r[0], gl, o[2]), p(r[0], 1, o[2]), p(r[0], 1, o[3]), p(r[0], gl, o[3]), [cu * r[1], cv * r[1], 0], kam ? '#b9b2a4' : '#c9aa9c', kam ? los1(MUS, m.gr, o[3] - o[2], 1.6) : los1(CEG, m.gr, o[3] - o[2], 1.7)); });
        X.forEach(function (t, n) { if (n === X.length - 1) return; var x0 = mie(o[0], o[1], t), x1 = mie(o[0], o[1], X[n + 1]), y0 = luk(o, x0), y1 = luk(o, x1); Q(p(x0, gl, y0), p(x1, gl, y1), p(x1, 1, y1), p(x0, 1, y0), [0, 0, -1], kam ? '#7d776c' : '#8a6458', los1(CEG, 4, m.gr, 1.6)); if (o[5]) plat({ x0: x0, x1: x1, a: o[2], b: o[2], c: y1, e: y0, st: gl, j: 1, dol: 1, gor: 0.7, d: 0, uv: function (x, g) { return [NIS[0] + 2 + (x - o[0]) / w * Math.min(60, w * 3), NIS[1] + 70 - (g - o[2]) / h * Math.min(68, h * 3)]; } }); });
      });
      [[0, -1, 1], [dl, 1, 2]].forEach(function (r) { if (m.kon & r[2]) { var h = wys(r[0]); Q(p(r[0], -1, m.h0), p(r[0], 1, m.h0), p(r[0], 1, h), p(r[0], -1, h), [cu * r[1], cv * r[1], 0], BI, kam ? los1([TW[0], 130, 128, 345], m.gr, h - m.h0, 2) : los1(MK, m.gr, h - m.h0, 2)); } });
    }
    MURY.forEach(sciana);
    [[ZG, 11, traK(500, 230, 60)], [BU, 9, traK(640, 280, 60)], [WS, 3, rgb('#d8d0be')]].forEach(function (w) { var p = w[0], g = w[1], h = p === WS ? 194 : p.h; Q([p.u + g, p.v + g, h], [p.u + p.w - g, p.v + g, h], [p.u + p.w - g, p.v + p.d - g, h], [p.u + g, p.v + p.d - g, h], GORA, w[2], p === WS ? los1(ZW, 20, 20, 2) : cale(TT)); }); // wnętrza zarosły trawą, na Starościńskiej jest taras widokowy z barierką
    [[0, 0, 1, 0], [1, 0, 0, 1], [1, 1, -1, 0], [0, 1, 0, -1]].forEach(function (w) { var a = [WS.u + 4 + w[0] * (WS.w - 8), WS.v + 4 + w[1] * (WS.d - 8)], L = w[2] ? WS.w - 8 : WS.d - 8; bel(a[0], a[1], 206, a[0] + w[2] * L, a[1] + w[3] * L, 206, 0.5, '#8f979c'); for (i = 0; i < 3; i++) pud(a[0] + w[2] * L * i / 3 - 0.5, a[1] + w[3] * L * i / 3 - 0.5, 194, 1, 1, 12, '#8f979c'); });

    /* ---- ścieżki: wydeptany piasek po łące i w górę, między skałami, do wieży i zamku; przez wąwóz biegnie szeroki szutrowy trakt ---- */
    var Z = R.KRAW + 0.3; function kier(a, b) { var d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; }
    function gladka(t, k) { var W = [], i, j; for (i = 0; i < t.length - 1; i++) for (j = 0; j < k; j++) { var a = t[Math.max(0, i - 1)], b = t[i], c = t[i + 1], d = t[Math.min(t.length - 1, i + 2)], x = j / k; W.push([0, 1, 2].map(function (n) { return b[n] + 0.5 * x * (c[n] - a[n] + x * (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n] + x * (3 * (b[n] - c[n]) + d[n] - a[n]))); })); } W.push(t[t.length - 1]); return W; }
    function brzegi(t, f) { t.forEach(function (b, i) { var n = kier(t[i - 1] || b, t[i + 1] || b), w = b[2] * l.z(0.86, 1.14); f([b[0] - n[1] * w, b[1] + n[0] * w], [b[0] + n[1] * w, b[1] - n[0] * w], i); }); }
    function droga(t, k, h, ile) { var P = null; brzegi(gladka(t, ile || 3), function (a, b) { function pk(q) { return [OX + ogr(q[0], 0, SZ), h, OY + ogr(q[1], 0, DL)]; } if (P) R.ziemia4(pk(P[0]), pk(P[1]), pk(b), pk(a), k, R.SZUM); P = [a, b]; }); }
    droga([[706, 516, 11], [610, 466, 12], [520, 462, 11], [410, 474, 12], [250, 448, 12], [172, 392, 11], [122, 344, 13], [96, 322, 16]], '#d9ccaa', Z + 0.3); droga([[250, 448, 9], [186, 480, 11], [90, 540, 12], [1, 600, 14]], '#d9ccaa', Z + 0.6); droga([[741, 607, 50], [742, 540, 40], [738, 460, 32], [742, 400, 27], [736, 300, 26], [741, 200, 27], [738, 110, 34], [740, 50, 38], [742, 1, 48]], '#ddd2b6', Z + 0.9, 2); R.ziemia(OX + 852, OY + 536, OX + 978, OY + 608, Z + 0.5, '#cfc5ac', R.SZUM);
    (function () { var P = null; brzegi(gladka(SCIEZKA, 4), function (a, b) { a = [a[0], a[1], Math.max(Z + 0.5, teren(a[0], a[1]) + 1.7)]; b = [b[0], b[1], Math.max(Z + 0.5, teren(b[0], b[1]) + 1.7)]; if (P) { var x = ZW[0] + 1 + l.z(0, 14), y = ZW[1], M = [0, 0.25, 0.95], t = 0.86 * cien(a[0], a[1], a[2] + 2), k = [t, t * 0.985, t * 0.95]; troj(P[0], P[1], b, M, M, M, k, k, k, [x, y + 1], [x + 31, y + 1], [x + 31, y + 24], GORA); troj(P[0], b, a, M, M, M, k, k, k, [x, y + 1], [x + 31, y + 24], [x, y + 24], GORA); } P = [a, b]; }); })();

    /* ---- brama z bali, tablica turystyczna, płot, ognisko i szałas ---- */
    function zadasz(a, b, v, g, h, k, kol) { Q([a, v - g, h], [b, v - g, h], [b, v + g, h], [a, v + g, h], [0, 0, -1], kol); [[a, -1], [b, 1]].forEach(function (p) { Q([p[0], v - g, h], [p[0], v + g, h], [p[0], v, k], [p[0], v, k], [p[1], 0, 0], kol); }); } // spód i szczyty daszku
    var BA = ['#7a5232', '#6e4a2c', '#5a3d26']; [682, 800].forEach(function (u) { R.cienkie(OX + u, OY + BRAMA); R.walec(OX + u, OY + BRAMA, 0, 3.6, 2.9, 72, 8, BA[0]); }); R.wlasne();
    bel(672, BRAMA, 62, 810, BRAMA, 62, 2.6, BA[0]); bel(674, BRAMA, 71, 808, BRAMA, 71, 2.4, BA[1]); [[688, 46, 702, 61], [794, 46, 780, 61]].forEach(function (p) { bel(p[0], BRAMA, p[1], p[2], BRAMA, p[3], 1.4, BA[1]); });
    pud(694, BRAMA - 1, 40.5, 94, 2, 16.5, BA[2]); [1, -1].forEach(function (s) { Q([741 - 46 * s, BRAMA + 1.3 * s, 41], [741 + 46 * s, BRAMA + 1.3 * s, 41], [741 + 46 * s, BRAMA + 1.3 * s, 56.6], [741 - 46 * s, BRAMA + 1.3 * s, 56.6], [0, s, 0], BI, cale(SZY)); Q([668, BRAMA + 14 * s, 71], [814, BRAMA + 14 * s, 71], [814, BRAMA, 84], [668, BRAMA, 84], [0, s, 1], '#e2d2c0', cale(DR)); }); zadasz(668, 814, BRAMA, 14, 71, 84, '#6e4a2c'); [708, 774].forEach(function (u) { bel(u, BRAMA, 57, u, BRAMA, 60, 0.6, '#2a2620'); });
    [604, 649].forEach(function (u) { pud(u, 551, 0, 3, 3, 40, BA[1]); }); pud(605, 551.6, 7, 46, 1.8, 31, BA[2]); Q([605.6, 553.8, 7.6], [650.4, 553.8, 7.6], [650.4, 553.8, 37.6], [605.6, 553.8, 37.6], [0, 1, 0], BI, cale(TB)); [1, -1].forEach(function (p) { Q([600, 552.5 + p * 8, 39], [656, 552.5 + p * 8, 39], [656, 552.5, 45], [600, 552.5, 45], [0, p, 1], '#c9b8a8', cale(DR)); }); zadasz(600, 656, 552.5, 8, 39, 45, '#5f4027');
    PLOTY.forEach(function (p) { var n = Math.round((p[2] - p[0]) / 38); for (i = 0; i <= n; i++) pud(mie(p[0], p[2], i / n) - 1.5, p[1] - 1.5, 0, 3, 3, 11.4 + i % 3 * 0.7, '#4d3b2c'); [4.4, 9].forEach(function (h) { for (i = 0; i < n; i += 2) bel(mie(p[0], p[2], i / n), p[1], h, mie(p[0], p[2], Math.min(1, (i + 2) / n)), p[1], h + 0.5, 1, '#5a4636'); }); });
    (function (u, v) {
      for (i = 0; i < 6; i++) { var b = i / 6 * 2 * PI, c = b + PI / 6, e = b + PI / 3; R.ziemia4([OX + u, Z + 0.1, OY + v], [OX + u + Math.cos(b) * 33, Z + 0.1, OY + v + Math.sin(b) * 33], [OX + u + Math.cos(c) * 36, Z + 0.1, OY + v + Math.sin(c) * 36], [OX + u + Math.cos(e) * 33, Z + 0.1, OY + v + Math.sin(e) * 33], '#d3c5a2', R.SZUM); } for (i = 0; i < 9; i++) { var a = i / 9 * 2 * PI; pud(u + Math.cos(a) * 9 - 2, v + Math.sin(a) * 9 - 2, 0, l.z(2.6, 4.6), l.z(2.6, 4.6), l.z(3.4, 5.4), l.j(['#b9b4a8', '#a49e92', '#c7c1b4'])); }
      for (i = 0; i < 4; i++) { a = i * 0.8; bel(u + Math.cos(a) * 7, v + Math.sin(a) * 7, 2, u - Math.cos(a) * 2, v - Math.sin(a) * 2, 7, 1.2, '#4a3424'); } for (i = 0; i < 5; i++) { a = i * 1.25; var r = l.z(2, 4.4), hh = l.z(11, 19), cx = u + Math.cos(a) * 1.6, cy = v + Math.sin(a) * 1.6; [1, -1].forEach(function (s) { Q([cx - Math.sin(a) * r, cy + Math.cos(a) * r, 2.4], [cx + Math.sin(a) * r, cy - Math.cos(a) * r, 2.4], [cx, cy, hh], [cx, cy, hh], [Math.cos(a) * s, Math.sin(a) * s, 0], BI, cale(OG)); }); }
      [[-26, 0, 1], [25, 2, 1], [0, 26, 0]].forEach(function (p) { // kłody do siedzenia
        function pk(s, a) { return p[2] ? [u + p[0] + Math.cos(a) * 3, v + p[1] + s, 2.8 + Math.sin(a) * 3] : [u + p[0] + s, v + p[1] + Math.cos(a) * 3, 2.8 + Math.sin(a) * 3]; } for (i = 0; i < 6; i++) { var a = i * PI / 3, b = a + PI / 3, c = a + PI / 6; Q(pk(-12, a), pk(12, a), pk(12, b), pk(-12, b), p[2] ? [Math.cos(c), 0, Math.sin(c)] : [0, Math.cos(c), Math.sin(c)], ['#8a6242', '#7c5638'][i % 2]); } [-12, 12].forEach(function (s) { [0, PI].forEach(function (a) { Q(pk(s, a), pk(s, a + PI / 3), pk(s, a + 2 * PI / 3), pk(s, a + PI), p[2] ? [0, s, 0] : [s, 0, 0], '#cfae82'); }); });
      });
    })(OGNISKO[0], OGNISKO[1]);
    (function (u, v, w, d, h) { var c = v + d / 2, g = cale(GA); [[v - 3, -1], [v + d + 3, 1]].forEach(function (p) { [0, 1].forEach(function (n) { Q([u + n * w / 2, p[0], 0], [u + (n + 1) * w / 2, p[0], 0], [u + (n + 1) * w / 2, c, h], [u + n * w / 2, c, h], [0, p[1], 0.6], n ? BI : '#e8e0d0', g); }); }); Q([u, v - 3, 0], [u, v + d + 3, 0], [u, c, h], [u, c, h], [-1, 0, 0], '#b8a888', g); Q([u + w - 9, v - 3, 0], [u + w - 9, v + d + 3, 0], [u + w - 9, c, h], [u + w - 9, c, h], [1, 0, 0], '#4a3a26', null, '#231a10'); [v - 3, v + d + 3].forEach(function (y) { Q([u + w - 9, y, 0], [u + w, y, 0], [u + w, c, h], [u + w - 9, c, h], [0, c - y, -10], '#5a4830', null, '#33281a'); }); [[v - 6, 1], [v + d + 6, 1]].forEach(function (p) { [u + 2, u + w - 1].forEach(function (x) { bel(x, p[0], 0, x, c + (c - p[0]) * 0.16, h + 6, 1.2, '#6e4a2c'); }); }); bel(u - 4, c, h, u + w + 5, c, h, 1.4, '#6e4a2c'); [0.2, 0.46, 0.74].forEach(function (t, i) { bel(u + w * t, v + d + 5, 0, u + w * (t + 0.05), c - 2, h + 3, 0.9, ['#7a5636', '#8a6440', '#6e4a2c'][i]); }); }).apply(null, SZALAS);

    /* ---- zieleń: wysokie, złote trawy, krzaki na zboczach i skałach, sosny o rudych pniach i jałowce ---- */
    var IK = (function () { var g = new THREE.IcosahedronGeometry(1, 0).getAttribute('position'), t = [], n; for (n = 0; n < g.count; n++) t.push([g.getX(n), g.getZ(n), g.getY(n)]); return t; })(), ZT = ['#93a24c', '#bfae5e', '#d3bd70', '#82984a', '#c9b468'].map(rgb), DZB = [TT[0] + 40, TT[1] + 40];
    function trawka(u, v, h, d) { u = ogr(u, 11, SZ - 11); v = ogr(v, 11, DL - 11); for (var n = 0; n < 3; n++) { var a = l.z(0, 6.28), c = Math.cos(a), s = Math.sin(a), k = l.j(ZT), g = h * l.z(0.7, 1.1), A = [u + c * 2 - s * 1.8, v + s * 2 + c * 1.8, d], B = [u + c * 2 + s * 1.8, v + s * 2 - c * 1.8, d], C = [u + c * g * 0.5, v + s * g * 0.5, d + g], M = [c * 0.4, s * 0.4, 0.85], z = mn(k, 0.62); [[A, z], [B, z], [C, k], [B, z], [A, z], [C, k]].forEach(function (w) { w1(w[0], M, w[1], DZB); }); } }
    [[136, 583, 236, 8, 26], [440, 583, 140, 8, 16], [330, 508, 120, 16, 7], [40, 470, 90, 50, 6], [860, 480, 110, 14, 6]].forEach(function (p) { for (i = 0; i < p[4]; i++) trawka(p[0] + l() * p[2], p[1] + l.z(-1, 1) * p[3], l.z(9, 16), 0); }); OST.forEach(function (o) { if (o.h0 > 1 || o.R > 40) return; for (i = 0; i < 2; i++) { var a = l.z(0, 6.28); trawka(o.u + Math.cos(a) * o.R, o.v + Math.sin(a) * o.R, l.z(7, 12), Math.max(0, teren(o.u + Math.cos(a) * o.R, o.v + Math.sin(a) * o.R))); } });
    KOPCE.forEach(function (k) { k.P.forEach(function (p) { for (i = 0; i < 1; i++) { var t = l.z(0.05, 0.9), u = mie(p[0], p[2], t) + l.z(-14, 14), v = mie(p[1], p[3], t) + l.z(-14, 14); trawka(u, v, l.z(7, 13), teren(u, v) - 0.5); } }); });
    /* krzak: nieregularna kula liści z wystającymi gałązkami */
    function schowany(u, v, h, z) { return DUZE.some(function (o) { return wSkale(o, u, v, h, z); }); }
    function krzak(u, v, h, r) {
      if (schowany(u, v, h + r * 0.8, -r * 0.3)) return;
      var a = l.j([['#304a26', '#8aa854'], ['#2c4524', '#76984a'], ['#3c5a2a', '#a0b662']]).map(rgb), c = l.z(0, 6.28), f = l.z(0, 6), sw = cien(u, v, h + r), D = mn(a[0], sw), J = mn(a[1], sw), x = LI[0] + 32, y = LI[1] + 32, X0, Y0, n;
      IK.forEach(function (p, i) { if (i % 3 === 0) { X0 = x + l.z(-18, 18); Y0 = y + l.z(-18, 18); } var e = i % 3 * 2.0944 + f, m = r * (0.86 + 0.26 * Math.sin(p[0] * 9 + p[1] * 7 + p[2] * 11 + f)), w = Math.cos(c) * p[0] - Math.sin(c) * p[1], q = Math.sin(c) * p[0] + Math.cos(c) * p[1]; w1([u + w * m, v + q * m, h + r * 0.35 + Math.max(-0.5 * r, p[2] * m * 0.85)], jedn([w, q, p[2] + 0.35]), mk(D, J, ogr((p[2] + 0.8) / 1.9, 0, 1)), [X0 + Math.cos(e) * 13, Y0 + Math.sin(e) * 13]); });
      for (n = 0; n < 7; n++) { var b = f + n * 2.4, e = n < 4 ? l.z(0.2, 0.6) : l.z(0.8, 1.3), d = [Math.cos(b) * Math.cos(e), Math.sin(b) * Math.cos(e), Math.sin(e)], g = r * l.z(1.15, 1.5), w = r * 0.36, P = [u + d[0] * r * 0.5, v + d[1] * r * 0.5, h + r * 0.35 + d[2] * r * 0.4], A = [P[0] - Math.sin(b) * w, P[1] + Math.cos(b) * w, P[2]], B = [P[0] + Math.sin(b) * w, P[1] - Math.cos(b) * w, P[2]], E = [u + d[0] * g, v + d[1] * g, h + r * 0.3 + d[2] * g], ukr = schowany(u + d[0] * r * 0.9, v + d[1] * r * 0.9, h + r * 0.35 + d[2] * r * 0.9, 0), N = jedn([d[0], d[1], d[2] + 0.5]), G = mk(D, J, 0.5); if (!ukr) [[A, B, -16, 16], [B, A, 16, -16]].forEach(function (t) { w1(t[0], N, G, [x + t[2], y + 24]); w1(t[1], N, G, [x + t[3], y + 24]); w1(E, N, J, [x, y - 20]); }); }
    }
    [[466, 352, 8], [540, 356, 11], [600, 356, 12], [668, 402, 11], [700, 352, 9], [386, 398, 11], [300, 386, 12], [222, 330, 11], [180, 296, 9], [230, 226, 10], [300, 146, 11], [392, 140, 10], [486, 136, 11], [590, 112, 10], [690, 160, 8], [430, 336, 9], [806, 384, 10], [842, 428, 12], [856, 434, 9], [930, 372, 11], [946, 340, 9], [902, 344, 10], [858, 180, 9], [928, 96, 9], [990, 176, 8], [1004, 392, 9], [792, 296, 8], [506, 282, 9], [628, 300, 9], [610, 270, 8]].forEach(function (p) { var h = Math.max(0, teren(p[0], p[1])); krzak(p[0], p[1], h - 1, p[2]); if (p[2] > 10) krzak(p[0] + p[2] * 0.9, p[1] + p[2] * l.z(-0.5, 0.5), Math.max(0, teren(p[0] + p[2], p[1])) - 1, p[2] * 0.7); });
    OST.forEach(function (o) { if (o.traw && o.h1 > 70) krzak(o.u + l.z(-0.3, 0.3) * o.s[2], o.v + l.z(-0.3, 0.3) * o.s[3], o.h1 - 5, l.z(7, 10)); });
    /* sosna zwyczajna: rudy, lekko wygięty pień i kilka rozłożystych koron o strzępiastym brzegu */
    function kepa(X, Y, h, r, k) {
      X = ogr(X, OX + r * 1.2, OX + SZ - r * 1.2); Y = ogr(Y, OY + r * 1.2, OY + DL - r * 1.2); var W = [], f = l.z(0, 6), n = 14, A = [X, h + r * l.z(0.6, 0.72), Y], i; for (i = 0; i < n; i++) { var a = f + i / n * 2 * PI, q = r * (i % 2 ? l.z(0.6, 0.74) : l.z(0.92, 1.18)); W.push([X + Math.cos(a) * q, h + r * (i % 2 ? 0.16 : l.z(-0.16, 0.06)), Y + Math.sin(a) * q]); }
      for (i = 0; i < n; i += 2) { a = f + (i + 1) / n * 2 * PI; var t = [W[i], W[i + 1], W[(i + 2) % n]], c = Math.cos(a), s = Math.sin(a); R.quad(A, t[0], t[1], t[2], [c, 1, s], l.j(k)); R.quad([X, h - r * 0.12, Y], t[0], t[1], t[2], [c, -1, s], '#3f6843'); }
    }
    SOSNY.forEach(function (d) {
      var X = OX + d[0], Y = OY + d[1], h = d[2], f = l.z(0, 6), X2 = X + Math.cos(f) * h * 0.05, Y2 = Y + Math.sin(f) * h * 0.05; R.cienkie(X, Y); R.walec(X, Y, 0, 3.6, 2.9, h * 0.2, 6, '#7d5f4a'); R.walec(X, Y, h * 0.2, 2.9, 2.2, h * 0.24, 6, '#9a6748'); R.belka(X, Y, h * 0.42, X2, Y2, h * 0.88, 1.8, '#b8734a');
      [[0.5, 0.17, 0.15], [0.58, 0.16, 0.16], [0.67, 0.12, 0.17], [0.77, 0.08, 0.16], [0.88, 0.01, 0.13]].forEach(function (p, i) { var a = f + i * 2.25; kepa(X2 + Math.cos(a) * h * p[1], Y2 + Math.sin(a) * h * p[1], h * p[0], h * p[2], ['#4f7f45', '#5e8d4c', '#446f40', '#6d9a55']); });
    });
    JALOWCE.forEach(function (d) { // jałowiec: gęsta, nierówna kolumna, w środku najszersza, u góry zaostrzona
      R.cienkie(OX + d[0], OY + d[1]); var h = l.z(19, 34), r = h * l.z(0.2, 0.26), f = l.z(0, 6), W = [[0, 0.62, 0.42], [0.16, 1, 0.55], [0.46, 0.86, 0.78], [0.76, 0.5, 0.98]].map(function (w, n) { var t = []; for (i = 0; i < 6; i++) { var a = f + (i + n * 0.5) / 6 * 2 * PI, q = r * w[1] * l.z(0.78, 1.2), z = w[2] * l.z(0.85, 1.12); t.push({ p: [d[0] + Math.cos(a) * q, d[1] + Math.sin(a) * q, h * w[0] + (n ? l.z(-0.06, 0.06) * h : -1)], n: [Math.cos(a), Math.sin(a), 0.25], k: [z * 0.46, z * 0.62, z * 0.36] }); } return t; }), S = { p: [d[0] + l.z(-1, 1), d[1] + l.z(-1, 1), h], n: GORA, k: [0.6, 0.78, 0.42] };
      function tr(A, B, C) { var x = LI[0] + l.z(2, 42), y = LI[1] + l.z(2, 40); troj(A.p, B.p, C.p, A.n, B.n, C.n, A.k, B.k, C.k, [x, y + 20], [x + 18, y + 20], [x + 9, y], [A.n[0] + B.n[0], A.n[1] + B.n[1], 0.1]); }
      for (var n = 0; n < 4; n++) for (i = 0; i < 6; i++) { var e = (i + 1) % 6; if (n === 3) tr(W[3][i], W[3][e], S); else { tr(W[n][i], W[n][e], W[n + 1][i]); tr(W[n + 1][i], W[n + 1][e], W[n][e]); } }
    }); R.wlasne();
  }

  Czestochowa.dodaj({ id: 'zamek', nazwa: 'Zamek w Olsztynie', pola: 1, widok: { x: OX + 120, y: OY + 480, r: 90 }, plan: plan, maluj: maluj, rysuj: rysuj });
})();
