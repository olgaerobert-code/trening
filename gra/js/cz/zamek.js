/* Zamek w Olsztynie koło Częstochowy (Szlak Orlich Gniazd): ruiny na białych jurajskich skałach.
   Układ jak na zdjęciach z południa i południowego zachodu: z lewej okrągła wieża główna z jasnego wapienia z ciemną, ośmioboczną nadbudową z cegły,
   za nią czworoboczna ruina zamku górnego z oknami na przestrzał, niżej budynek o ceglanych narożach, a na osobnej skale z prawej Wieża Starościńska.
   Świat gry jest płaski, więc wzgórze to dwa kopce z bryłami kolizji, a między nimi wąwóz z dziedzińcem na poziomie ziemi.
   Miejsca podajemy od lewego górnego rogu kwartału (u na wschód, v na południe); te same dane tworzą kolizje i obraz. */
(function () {
  var q = Czestochowa.kwartal('Zamek w Olsztynie'), OX = q.x, OY = q.y, PI = Math.PI;
  function losuj(n) { var f = Czestochowa.zrodlo(n); f.z = function (a, b) { return a + f() * (b - a); }; f.j = function (t) { return t[Math.floor(f() * t.length)]; }; return f; }
  function mie(a, b, t) { return a + (b - a) * t; } function ogr(x, a, b) { return x < a ? a : x > b ? b : x; }

  /* ---------- kopce: punkty sterujące obwodu ----------
     [u, v] stopa skały, [u, v] krawędź szczytu, wysokość dolnego progu, gdzie kończy się zbocze (0…1), jego wysokość, wysokość szczytu */
  var GORA = [
    [226, 250, 340, 250, 15, 0.72, 78, 108], [246, 166, 352, 206, 17, 0.68, 78, 110], [312, 100, 388, 178, 18, 0.62, 76, 110], [410, 66, 440, 166, 20, 0.58, 74, 106], [526, 62, 536, 164, 22, 0.55, 68, 92],
    [626, 88, 590, 172, 22, 0.5, 62, 84], [660, 152, 622, 200, 24, 0.45, 58, 80], [664, 222, 632, 240, 26, 0.45, 56, 78], [668, 296, 636, 280, 26, 0.45, 54, 76], [650, 366, 604, 318, 20, 0.5, 50, 76],
    [580, 392, 540, 318, 17, 0.55, 52, 78], [498, 398, 478, 322, 16, 0.6, 56, 90], [410, 396, 404, 330, 20, 0.5, 70, 108], [334, 372, 352, 318, 18, 0.6, 76, 110], [264, 322, 338, 288, 15, 0.7, 78, 108]];
  var PODZ = [
    [800, 130, 836, 166, 20, 0.5, 54, 80], [822, 78, 850, 130, 20, 0.55, 56, 80], [876, 58, 880, 118, 18, 0.55, 54, 78], [936, 84, 914, 140, 18, 0.55, 52, 78], [966, 170, 934, 206, 16, 0.6, 52, 80],
    [972, 270, 936, 284, 16, 0.55, 56, 84], [956, 360, 926, 344, 20, 0.5, 60, 86], [890, 406, 880, 366, 24, 0.45, 62, 88], [824, 392, 840, 350, 24, 0.45, 62, 88], [800, 312, 830, 296, 26, 0.45, 60, 86], [798, 220, 828, 226, 24, 0.45, 58, 82]];
  /* skały: [u, v, promień u, promień v, obrót, wysokość podstawy, wysokość, czy porośnięta trawą] */
  var SKALY = [
    [366, 350, 58, 40, 0.12, 0, 108, 0], [312, 316, 42, 38, 0.5, 0, 82, 1], [438, 356, 46, 36, -0.15, 0, 94, 0], [402, 386, 40, 22, 0, 0, 46, 0], [336, 380, 26, 20, 0.4, 0, 30, 0], [278, 342, 24, 20, 0.2, 0, 28, 0],
    [484, 262, 30, 34, 0.3, 66, 64, 0], [474, 316, 36, 26, 0.1, 46, 62, 1], [334, 248, 26, 42, 0.1, 50, 64, 0], [400, 188, 46, 28, -0.1, 46, 74, 1], [566, 328, 46, 34, 0.15, 0, 66, 1], [522, 372, 30, 22, 0.2, 0, 34, 0],
    [642, 374, 34, 18, 0.1, 0, 32, 0], [592, 372, 30, 22, -0.2, 0, 44, 0], [652, 236, 26, 34, 0, 0, 74, 0], [636, 158, 38, 42, 0.2, 0, 94, 1], [594, 108, 40, 32, 0.4, 0, 70, 0], [520, 86, 44, 26, 0, 0, 46, 0],
    [446, 98, 48, 34, 0.1, 0, 86, 1], [368, 108, 36, 28, 0.5, 0, 50, 0], [300, 146, 34, 28, 0.8, 0, 52, 1], [254, 208, 24, 30, 0.2, 0, 30, 0], [242, 278, 26, 24, 0.3, 0, 28, 0], [506, 164, 40, 24, 0, 44, 58, 0],
    [840, 372, 46, 38, 0.1, 0, 92, 0], [914, 376, 42, 32, -0.2, 0, 78, 1], [824, 304, 30, 46, 0, 0, 102, 1], [822, 214, 26, 42, 0, 0, 70, 0], [834, 132, 36, 34, 0.3, 0, 86, 0], [884, 86, 40, 28, 0, 0, 50, 0],
    [934, 124, 32, 34, 0.3, 0, 66, 1], [956, 200, 24, 36, 0, 0, 52, 0], [960, 290, 24, 34, 0, 0, 44, 0], [948, 348, 28, 26, 0.3, 0, 58, 0], [878, 230, 42, 32, 0.1, 42, 58, 1]];
  /* skałki na łące */
  var LAKA = [[52, 96, 32, 24, 0.5, 0, 42, 1], [92, 122, 18, 14, 1.2, 0, 18, 0], [150, 62, 24, 17, 0.2, 0, 26, 0], [32, 350, 22, 30, 0.3, 0, 50, 1], [60, 382, 14, 12, 0, 0, 16, 0], [252, 470, 28, 19, 0.3, 0, 36, 0], [290, 488, 16, 13, 1, 0, 17, 0], [430, 552, 32, 21, -0.2, 0, 42, 1], [470, 566, 17, 13, 0.6, 0, 18, 0], [566, 496, 26, 18, 0.2, 0, 28, 0], [900, 508, 28, 18, 0.3, 0, 32, 0], [992, 96, 18, 28, 0.1, 0, 40, 0], [994, 462, 17, 15, 0.4, 0, 74, 0], [1009, 480, 12, 11, 0, 0, 44, 0]]; // dwie ostatnie to smukłe iglice
  var WG = { u: 396, v: 256, r: 42, h0: 112, h1: 323, h2: 396 }, WS = { u: 832, v: 280, w: 88, d: 78, h: 193 }, BU = { u: 608, v: 270, w: 80, d: 84, h: 92 }, ZG = { u: 524, v: 196, w: 98, d: 78, h: 96 }; // wieża główna, Starościńska, dolny budynek, zamek górny (h = poziom wnętrza)

  function krzywa(p, i, t, k) { var n = p.length, a = p[(i + n - 1) % n][k], b = p[i][k], c = p[(i + 1) % n][k], d = p[(i + 2) % n][k]; return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); }
  /* pierścienie kopca od stopy do szczytu; każdy to lista [u, v, h]; tr[słup] = dolny próg jest skarpą z trawą, a nie skałą */
  function pierscienie(P, gest, zi) {
    var l = losuj(zi), W = [[], [], [], [], [], []], i, j; W.tr = [];
    for (i = 0; i < P.length; i++) for (j = 0; j < gest; j++) {
      var a = [0, 1, 2, 3, 4, 5, 6, 7].map(function (k) { return krzywa(P, i, j / gest, k); }), dl = Math.hypot(a[0] - a[2], a[1] - a[3]), s = l.z(-5, 3) / dl, tr = Math.sin((i + j / gest) * 1.7 + zi) > -0.1; W.tr.push(tr);
      [[s, -1], [s + (tr ? l.z(9, 14) : l.z(3, 6)) / dl, a[4] * (tr ? l.z(0.75, 1) : l.z(0.9, 1.35))], [a[5] * 0.55, mie(a[4], a[6], 0.55) + l.z(-4, 4)], [a[5], a[6] + l.z(-4, 4)], [mie(a[5], 1, l.z(0.6, 0.8)), a[7] + l.z(-5, 0)], [1.25, a[7] + 1]]
        .forEach(function (w, n) { W[n].push([mie(a[0], a[2], w[0]), mie(a[1], a[3], w[0]), w[1]]); });
    }
    return W;
  }
  /* skała: blok o kilku prawie płaskich, różnie pochylonych ścianach, z półką w połowie i ściętym, skośnym wierzchem; W[poziom][słup] = [u, v, h] */
  function ostaniec(l, s) {
    var ru = s[2], rv = s[3], H = s[6], d = ru > 34 ? 2 : ru > 17 ? 1 : 0, n = [6, 9, 12][d], K = [4, 5, 6][d], g = H > 60 ? 2 : H > 24 ? 1 : 0, t = [[0, 0.5, 0.86, 1], [0, 0.42, 0.78, 0.94, 1], [0, 0.3, 0.6, 0.63, 0.86, 0.96, 1]][g], sk = [[1.04, 1, 0.8, 0.45], [1.03, 1, 0.92, 0.78, 0.5], [1.03, 1, 0.98, 0.97, 0.92, 0.8, 0.55]][g], m = t.length, F = [], W = t.map(function () { return []; }), pol = [], ca = Math.cos(s[4]), sa = Math.sin(s[4]), ps = l.z(0, 6.28), gx = l.z(-0.14, 0.14), gy = l.z(-0.14, 0.14), i, j;
    for (i = 0; i < K; i++) F.push([(i + l.z(-0.3, 0.3)) / K * 2 * PI, l.z(0.74, 1), l.z(-0.05, 0.3)]);
    for (i = 0; i < n; i++) {
      var a = (i + l.z(-0.3, 0.3)) / n * 2 * PI, po = g === 2 && Math.cos(a - ps) > 0.2, zw = l.z(0.68, 0.8), wn = l.z(-0.09, 0.08); pol.push(po);
      for (j = 0; j < m; j++) { var r = 1.25; F.forEach(function (f) { var c = Math.cos(a - f[0]); if (c > 0.15) r = Math.min(r, f[1] * (1 - f[2] * Math.pow(t[j], 1.4)) / c); }); r *= sk[j] * (po && j > 2 ? zw : 1) * l.z(0.97, 1.03); var x = Math.cos(a) * ru * r, y = Math.sin(a) * rv * r; W[j].push([s[0] + x * ca - y * sa, s[1] + x * sa + y * ca, s[5] + H * (t[j] + t[j] * t[j] * (gx * x / ru + gy * y / rv + wn)) - (j ? 0 : 2)]); }
    }
    return { W: W, n: n, m: m, u: s[0], v: s[1], h0: s[5], h: s[5] + H, pol: pol, ziel: s[7] };
  }
  var KOPCE = [pierscienie(GORA, 4, 11), pierscienie(PODZ, 4, 23)], OST = (function () {
    var l = losuj(31), t = SKALY.concat(LAKA).map(function (s) { return ostaniec(l, s); }); // do tego drobne głazy u stóp i na zboczach
    KOPCE.forEach(function (W) { for (var i = 0; i < W[0].length; i += 1 + Math.floor(l() * 3)) { var a = W[0][i], b = W[1][i], r = l.z(9, 20); if (l() < 0.8) t.push(ostaniec(l, [mie(a[0], b[0], 0.8), mie(a[1], b[1], 0.8), r, r * l.z(0.7, 1), l.z(0, 3), 0, r * l.z(0.9, 1.7), 0])); if (l() < 0.4) { a = W[1][i]; b = W[3][i]; var f = l.z(0.25, 0.9); r = l.z(9, 17); t.push(ostaniec(l, [mie(a[0], b[0], f), mie(a[1], b[1], f), r, r * l.z(0.7, 1), l.z(0, 3), mie(a[2], b[2], f) - 8, r * l.z(1, 1.6) + 9, 0])); } } });
    return t;
  })();

  /* ---------- przekroje tych samych brył: z nich są kolizje i z nich wiemy, czego nie widać ---------- */
  var BR = KOPCE.map(function (W) { return { W: W, n: W[0].length, m: 6 }; }).concat(OST); BR.forEach(function (o) { var W = o.W[0], u = 0, v = 0; W.forEach(function (p) { u += p[0] / o.n; v += p[1] / o.n; }); o.u = u; o.v = v; o.r = 0; o.W.forEach(function (w) { w.forEach(function (p) { o.r = Math.max(o.r, Math.hypot(p[0] - u, p[1] - v)); }); }); o.pl = {}; });
  function plaster(o, h) {
    var k = Math.round(h / 3), p = o.pl[k], i, j; if (p !== undefined) return p; h = k * 3; p = []; if (o.W[0][0][2] <= h + 2) for (i = 0; i < o.n; i++) { for (j = 0; j < o.m - 1 && o.W[j + 1][i][2] < h; j++); if (j === o.m - 1) continue; var a = o.W[j][i], b = o.W[j + 1][i], f = ogr((h - a[2]) / (b[2] - a[2]), 0, 1); p.push([mie(a[0], b[0], f), mie(a[1], b[1], f)]); }
    return (o.pl[k] = p.length > 4 ? p : null);
  }
  function wW(p, u, v) { for (var i = 0, j = p.length - 1, w = false; i < p.length; j = i++) { var a = p[i], b = p[j]; if ((a[1] > v) !== (b[1] > v) && u < (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]) w = !w; } return w; }
  var PELNE = [[WG.u - 36, WG.v - 36, 72, 72, WG.h1], [WS.u + 4, WS.v + 4, WS.w - 8, WS.d - 8, WS.h], [BU.u + 4, BU.v + 4, BU.w - 8, BU.d - 8, BU.h]]; // pełne bryły murów też zasłaniają skałę
  function ukryte(o, t) { return PELNE.some(function (b) { return t.every(function (p) { return p[0] > b[0] && p[0] < b[0] + b[2] && p[1] > b[1] && p[1] < b[1] + b[3] && p[2] < b[4]; }); }) || BR.some(function (b) { if (b === o || Math.hypot(b.u - t[0][0], b.v - t[0][1]) > b.r) return false; return t.every(function (p) { var w = plaster(b, p[2] + 3); return w && wW(w, p[0], p[1]); }); }); }
  function przekroj(h) { return BR.map(function (o) { return plaster(o, h); }).filter(Boolean); }
  function klocki(p, krok, luz, f) { // suma wielokątów pocięta na prostokąty; sąsiednie rzędy o podobnych brzegach łączą się w jeden
    var a = 1e9, b = -1e9, v, i, ot = []; p.forEach(function (w) { w.forEach(function (c) { a = Math.min(a, c[1]); b = Math.max(b, c[1]); }); });
    function gotowe(r) { f(r.sl / r.ile, r.v, (r.sr - r.sl) / r.ile, r.ile * krok); }
    for (v = a + krok / 2; v < b; v += krok) {
      var o = []; p.forEach(function (w) { var x = []; w.forEach(function (c, k) { var d = w[(k + 1) % w.length]; if ((c[1] <= v) !== (d[1] <= v)) x.push(c[0] + (d[0] - c[0]) * (v - c[1]) / (d[1] - c[1])); }); x.sort(function (m, n) { return m - n; }); for (i = 0; i < x.length - 1; i += 2) o.push([x[i], x[i + 1]]); });
      o.sort(function (m, n) { return m[0] - n[0]; }); var s = []; o.forEach(function (w) { var z = s[s.length - 1]; if (z && w[0] < z[1] + 14) z[1] = Math.max(z[1], w[1]); else s.push(w.slice()); });
      ot = ot.filter(function (r) { var z = s.filter(function (w) { return !w.ok && Math.abs(w[0] - r.l) < luz && Math.abs(w[1] - r.r) < luz; })[0]; if (z) { z.ok = 1; r.ile++; r.sl += z[0]; r.sr += z[1]; return true; } gotowe(r); return false; });
      s.forEach(function (w) { if (!w.ok && w[1] - w[0] > 4) ot.push({ l: w[0], r: w[1], sl: w[0], sr: w[1], ile: 1, v: v - krok / 2 }); });
    } ot.forEach(gotowe);
  }

  /* ---------- mury: [u, v] → [u, v] (zewnętrzna strona po prawej), spód, górny brzeg [[s, h], …], grubość, okna, cegła, poziom wnętrza, wolne końce, 1 = sam kamień ----------
     okno [s0, s1, h0, h1, wysokość łuku, 1 = ślepe], cegła [s0, s1, h0, h1, 1 = lewe naroże, 2 = prawe naroże] */
  var U1 = ZG.u + ZG.w, V1 = ZG.v + ZG.d, X1 = BU.u + BU.w, Y1 = BU.v + BU.d, S1 = WS.u + WS.w, T1 = WS.v + WS.d;
  var MURY = [
    /* zamek górny: prawie równa korona, dwa rzędy okien, ceglane naroża */
    [ZG.u, V1 - 6, U1, V1 - 6, 74, [[0, 192], [9, 195], [26, 193], [44, 197], [70, 196], [86, 203], [98, 204]], 12, [[14, 33, 150, 176, 6], [52, 78, 138, 178, 8], [27, 39, 110, 126, 3], [62, 74, 104, 120, 3]], [[86, 98, 70, 999, 2], [0, 8, 150, 176]], 96],
    [U1 - 6, V1, U1 - 6, ZG.v, 74, [[0, 204], [20, 201], [40, 203], [60, 198], [78, 201]], 12, [[14, 28, 160, 184, 6], [46, 60, 158, 182, 6], [30, 40, 118, 132, 2]], [[0, 11, 70, 999, 1], [67, 78, 70, 999, 2]], 96],
    [U1, ZG.v + 6, ZG.u, ZG.v + 6, 74, [[0, 201], [14, 196], [28, 198], [42, 182], [54, 164], [74, 158], [88, 166], [98, 178]], 12, [[22, 35, 142, 166, 5]], [[0, 10, 70, 999, 1]], 96],
    [ZG.u + 6, ZG.v, ZG.u + 6, V1, 74, [[0, 178], [16, 184], [34, 190], [52, 188], [66, 194], [78, 192]], 12, [[44, 57, 146, 168, 5]], [[0, 9, 70, 999, 1]], 96],
    /* dolny budynek przy wąwozie: wysoki i wąski, okna w ceglanych obramieniach, najwyższe otwarte na niebo */
    [X1 - 5, Y1, X1 - 5, BU.v, 0, [[0, 142], [14, 144], [34, 139], [48, 143], [66, 138], [84, 143]], 10, [[18, 32, 104, 126, 5], [53, 68, 102, 124, 5], [14, 28, 62, 83, 5, 1], [44, 58, 62, 83, 5, 1], [66, 74, 34, 46, 2, 1], [31, 47, 0, 28, 8, 1]], [[0, 11, 0, 999, 1], [73, 84, 0, 999, 2]], 92],
    [BU.u, Y1 - 5, X1, Y1 - 5, 0, [[0, 130], [16, 134], [34, 140], [52, 136], [66, 139], [80, 142]], 10, [[32, 48, 100, 124, 5], [32, 48, 60, 80, 5, 1], [20, 24, 36, 44, 2, 1], [54, 58, 36, 44, 2, 1]], [[69, 80, 0, 999, 2], [0, 9, 0, 999, 1], [14, 62, 30, 35]], 92],
    [X1, BU.v + 5, BU.u, BU.v + 5, 0, [[0, 143], [18, 137], [34, 139], [50, 127], [66, 118], [80, 120]], 10, [[24, 38, 102, 124, 5]], [[0, 11, 0, 999, 1]], 92],
    [BU.u + 5, BU.v, BU.u + 5, Y1, 60, [[0, 120], [22, 115], [44, 125], [64, 121], [84, 130]], 10, [], [], 92],
    /* Wieża Starościńska: czworoboczna, z równą koroną, wysokim oknem i niską wyrwą pod nim */
    [WS.u, T1 - 9, S1, T1 - 9, 70, [[0, 196], [88, 196]], 18, [[40, 53, 150, 174, 7, 1], [30, 60, 100, 112, 9, 1]], [], WS.h, 0, 1], [S1 - 9, T1, S1 - 9, WS.v, 70, [[0, 196], [78, 196]], 18, [[34, 44, 148, 168, 5, 1]], [], WS.h, 0, 1],
    [S1, WS.v + 9, WS.u, WS.v + 9, 70, [[0, 196], [88, 196]], 18, [[40, 50, 146, 166, 5, 1]], [], WS.h, 0, 1], [WS.u + 9, WS.v, WS.u + 9, T1, 70, [[0, 196], [78, 196]], 18, [[34, 47, 150, 174, 7, 1], [26, 54, 102, 113, 8, 1]], [], WS.h, 0, 1],
    /* mury obwodowe między skałami */
    [330, 222, 322, 268, 90, [[0, 124], [8, 136], [16, 122], [28, 131], [38, 119], [47, 124]], 9, [], [], 0, 0, 1], [322, 268, 348, 306, 88, [[0, 124], [10, 117], [20, 129], [32, 121], [46, 108]], 9, [], [], 0, 2, 1], [352, 192, 330, 222, 84, [[0, 128], [12, 122], [24, 128], [37, 124]], 9, [], [], 0, 0, 1], [444, 188, 352, 192, 74, [[0, 134], [18, 130], [40, 133], [62, 126], [92, 128]], 9, [], [], 0, 0, 1],
    [524, 204, 444, 188, 68, [[0, 140], [16, 134], [34, 138], [52, 128], [66, 133], [82, 134]], 9, [[48, 58, 88, 100, 3]], [], 0, 0, 1], [430, 306, 524, 286, 74, [[0, 120], [10, 126], [24, 114], [38, 119], [54, 106], [70, 112], [96, 104]], 9, [[60, 69, 82, 94, 3]], [], 0, 1, 1],
    /* gruby mur dolnego zamku u stóp prawej skały, z pasem cegły u góry */
    [800, 410, 884, 418, 0, [[0, 58], [6, 70], [22, 75], [50, 72], [70, 76], [84, 75]], 16, [], [[6, 84, 46, 999]], 0, 1, 1], [876, 430, 966, 410, 0, [[0, 94], [30, 96], [56, 92], [68, 88], [71, 70], [79, 66], [81, 44], [88, 38], [92, 16]], 18, [], [], 0, 3, 1]];

  /* ---------- kolizje i rzeczy na ziemi ---------- */
  var SOSNY = [[22, 26, 122], [190, 36, 98], [212, 70, 84], [1006, 32, 112], [22, 206, 94], [566, 26, 90]], PLOTY = [[126, 594, 380, 594], [430, 594, 590, 594]], JALOWCE = [[108, 88], [42, 128], [222, 462], [276, 510], [452, 528], [532, 486], [548, 512], [590, 480], [866, 502], [1010, 306], [206, 400], [972, 44]];
  function plan(B) {
    [[7, 8, 5, 24], [31, 14, 9, 56], [70, 22, 16, 100]].forEach(function (p) { klocki(przekroj(p[0]), p[1], p[2], function (u, v, w, d) { B.mur(OX + u, OY + v, w, d, p[3]); }); });
    B.mur(OX + WG.u - 38, OY + WG.v - 38, 76, 76, WG.h2); B.mur(OX + WS.u, OY + WS.v, WS.w, WS.d, 194); B.mur(OX + BU.u, OY + BU.v, BU.w, BU.d, 134);
    MURY.forEach(function (m, n) { if (n > 3 && n < 12) return; var dl = Math.max(Math.abs(m[0] - m[2]), Math.abs(m[1] - m[3])), sk = Math.min(Math.abs(m[0] - m[2]), Math.abs(m[1] - m[3])), k = sk > 6 ? Math.ceil(dl / 26) : 1, g = m[6] / 2, L = m[5][m[5].length - 1][0], i; for (i = 0; i < k; i++) { var a = [mie(m[0], m[2], i / k), mie(m[1], m[3], i / k)], b = [mie(m[0], m[2], (i + 1) / k), mie(m[1], m[3], (i + 1) / k)], x = Math.abs(m[0] - m[2]) > Math.abs(m[1] - m[3]), h = 0; m[5].forEach(function (p, j, t) { var q = t[j + 1] || p; if (p[0] <= L * (i + 1) / k && q[0] >= L * i / k) h = Math.max(h, p[1]); }); B.mur(OX + Math.min(a[0], b[0]) - (x ? 0 : g), OY + Math.min(a[1], b[1]) - (x ? g : 0), Math.abs(a[0] - b[0]) + (x ? 0 : 2 * g), Math.abs(a[1] - b[1]) + (x ? 2 * g : 0), h - 4); } });
    PLOTY.forEach(function (p) { B.mur(OX + p[0], OY + p[1] - 1.5, p[2] - p[0], 3, 11); }); // drewniany płot przy łące
    B.bruk(OX + 696, OY, OX + 788, OY + 608); // szutrowa droga przez wąwóz
    [[682, 556], [800, 556]].forEach(function (p) { B.slup(OX + p[0], OY + p[1]); }); B.mur(OX + 604, OY + 550, 48, 5, 38); // brama i tablica
    B.mur(OX + 44, OY + 226, 62, 46, 36); // szałas
    SOSNY.forEach(function (d) { B.pien(OX + d[0], OY + d[1]); }); [[638, 520], [626, 484], [186, 420], [160, 300]].forEach(function (p) { B.grat(OX + p[0], OY + p[1], 'lawka'); }); B.grat(OX + 664, OY + 542, 'kosz'); B.grat(OX + 196, OY + 440, 'kosz');
    B.auto(OX + 884, OY + 572, -PI / 2); B.auto(OX + 940, OY + 572, -PI / 2); B.lampa(OX + 826, OY + 540, PI); B.lampa(OX + 742, OY + 30, 0);
  }

  /* ---------- tekstury: pole 512×512 (skała i trawa w dwóch wersjach: SL świeci nocą od reflektorów, SN nie) ---------- */
  var TW = [0, 0, 192, 392], SL = [192, 0, 128, 256], SN = [320, 0, 128, 256], MK = [192, 256, 192, 136], MC = [384, 256, 128, 64], TT = [384, 320, 64, 64], DR = [448, 320, 64, 64], NR = [448, 0, 24, 128], DW = [472, 0, 40, 60], KR = [448, 192, 64, 62], TB = [0, 396, 164, 116], SZ = [256, 396, 256, 42], OG = [168, 396, 40, 48], GA = [168, 448, 64, 64], ILE = 1.352, MS = [0, 104, 192, 286]; // ILE: piksele wieży na jednostkę, MS: kamienna część wieży, używana też na innych murach
  function maluj(x, e, K) {
    var l = K.l, z = K.z, ja = this, i, KA = ['#f1ebdf', '#e8e1d3', '#ddd5c6', '#d2c9b8', '#ece6da', '#f6f1e7', '#cbc2b1', '#e4ddcf'], CG = ['#8a4a35', '#7b3c2b', '#985843', '#6b3322', '#834431', '#a4664e', '#5d2d20'];
    function wPolu(p, f) { x.save(); x.beginPath(); x.rect(p[0], p[1], p[2], p[3]); x.clip(); x.translate(p[0], p[1]); f(p[2], p[3]); x.restore(); }
    function kamien(X, Y, W, H, w0, w1, h0, h1) { // łamany wapień w nierównych warstwach
      x.fillStyle = '#bcb3a2'; x.fillRect(X, Y, W, H); for (var b = Y; b < Y + H;) { var d = Math.min(Y + H - b, z(h0, h1)); for (var a = X - z(0, w1); a < X + W;) { var s = z(w0, w1), y = b + z(0.1, 0.6), g = d - z(0.5, 1.1); x.fillStyle = KA[Math.floor(l() * KA.length)]; x.fillRect(a + 0.4, y, s - z(0.6, 1.2), g); x.fillStyle = 'rgba(70,58,42,.2)'; x.fillRect(a + 0.6, y + g - 0.8, s - 1.4, 0.8); a += s; } b += d; }
    }
    function cegly(X, Y, W, H, b, h) { x.fillStyle = '#96705c'; x.fillRect(X, Y, W, H); for (var j = 0; j * h < H; j++) for (var i = -1; i * b < W; i++) { x.fillStyle = CG[Math.floor(l() * CG.length)]; x.fillRect(X + i * b + (j % 2) * b / 2 + 0.3, Y + j * h + 0.3, b - 0.7, h - 0.7); } }
    function plamy(W, H, n, kol, a, r0, r1, sp) { for (var i = 0; i < n; i++) { var r = z(r0, r1), g; x.save(); x.translate(l() * W, l() * H); x.scale(sp || 1, 1); g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, 'rgba(' + kol + ',' + z(a * 0.4, a).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + kol + ',0)'); x.fillStyle = g; x.fillRect(-r, -r, 2 * r, 2 * r); x.restore(); } }
    function zacieki(W, y0, H, n, a) { for (var i = 0; i < n; i++) { var X = l() * W, Y = y0 + l() * H * 0.5, d = z(0.2, 0.6) * H, g = x.createLinearGradient(0, Y, 0, Y + d); g.addColorStop(0, 'rgba(62,58,52,' + z(a * 0.4, a).toFixed(3) + ')'); g.addColorStop(1, 'rgba(62,58,52,0)'); x.fillStyle = g; x.fillRect(X, Y, z(1, 5), d); } }
    function rysa(X, Y, d, kat, gr, a, jas) { var t = [[X, Y]], k; for (k = 0; k < d; k += 4) { kat += z(-0.35, 0.35); X += Math.cos(kat) * 4; Y += Math.sin(kat) * 4; t.push([X, Y]); } [[1.1, jas ? 'rgba(255,255,255,' + jas + ')' : '', 1], [0, 'rgba(58,50,40,' + a + ')', gr]].forEach(function (w) { if (!w[1]) return; x.strokeStyle = w[1]; x.lineWidth = w[2]; x.beginPath(); t.forEach(function (p, n) { if (n) x.lineTo(p[0] + w[0], p[1] + w[0]); else x.moveTo(p[0] + w[0], p[1] + w[0]); }); x.stroke(); }); }
    /* nocą ciepły reflektor od dołu: ten sam rysunek przemnożony przez światło */
    function swiatlo(p, dol, gora) { e.save(); e.beginPath(); e.rect(p[0], p[1], p[2], p[3]); e.clip(); e.drawImage(x.canvas, ja.px + p[0], ja.py + p[1], p[2], p[3], p[0], p[1], p[2], p[3]); e.globalCompositeOperation = 'multiply'; var g = e.createLinearGradient(0, p[1], 0, p[1] + p[3]); g.addColorStop(0, gora); g.addColorStop(1, dol); e.fillStyle = g; e.fillRect(p[0], p[1], p[2], p[3]); e.restore(); }

    /* wieża (pół obwodu): u góry cztery ściany ośmioboku z ciemnej cegły, niżej okrągły trzon z jasnego wapienia; granica jest równa */
    wPolu(TW, function (W, H) {
      var yc = Math.round((398 - WG.h1) * ILE), f, g; kamien(0, yc, W, H - yc, 5, 12, 3.2, 5.2); cegly(0, 0, W, yc, 6, 3);
      for (f = 0; f < 4; f++) { g = x.createLinearGradient(f * 48, 0, f * 48 + 48, 0); g.addColorStop(0, 'rgba(255,214,190,.2)'); g.addColorStop(0.08, 'rgba(0,0,0,0)'); g.addColorStop(0.9, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,6,0,.34)'); x.fillStyle = g; x.fillRect(f * 48, 0, 48, yc); }
      plamy(W, yc, 16, '40,22,16', 0.34, 8, 26); plamy(W, yc, 9, '196,140,116', 0.26, 6, 18); g = x.createLinearGradient(0, 0, 0, 12); g.addColorStop(0, 'rgba(150,140,124,.5)'); g.addColorStop(1, 'rgba(150,140,124,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 12);
      x.fillStyle = 'rgba(40,24,16,.5)'; x.fillRect(0, yc - 1, W, 2); x.fillStyle = 'rgba(255,250,236,.6)'; x.fillRect(0, yc + 1, W, 1.6);
      x.save(); x.translate(0, yc); plamy(W, H - yc, 34, '104,98,84', 0.2, 12, 40, 1.8); plamy(W, H - yc, 24, '255,252,242', 0.34, 12, 36, 1.8); zacieki(W, 0, H - yc, 26, 0.2); x.restore(); for (i = 0; i < 3; i++) { x.fillStyle = ['rgba(120,112,96,.10)', 'rgba(255,252,240,.14)', 'rgba(120,112,96,.12)'][i]; x.fillRect(0, yc + 60 + i * 74, W, z(20, 40)); }
      [[24, 60], [70, 34], [122, 56], [166, 30], [40, 130], [96, 116], [148, 142], [182, 104], [18, 196], [80, 190], [132, 212], [170, 184], [52, 248], [112, 262]].forEach(function (p) { x.fillStyle = 'rgba(38,32,26,.82)'; x.fillRect(p[0], yc + p[1], 3, 3.4); }); x.fillStyle = '#29231d'; x.fillRect(116, yc + 96, 5, 13); x.fillStyle = 'rgba(255,250,236,.5)'; x.fillRect(114, yc + 94, 9, 2);
      for (i = 0; i < 3; i++) rysa(l() * W, yc + l() * 120, z(30, 80), PI / 2, 0.8, 0.4);
    });
    /* skała: jasny, gładko wymyty wapień z szarymi plamami, jamkami i nielicznymi spękaniami */
    wPolu(SN, function (W, H) {
      x.fillStyle = '#f0ede6'; x.fillRect(0, 0, W, H); plamy(W, H, 70, '132,128,116', 0.24, 6, 26, 1.5); plamy(W, H, 46, '255,255,253', 0.75, 6, 22, 1.4); plamy(W, H, 14, '176,160,112', 0.2, 6, 20); zacieki(W, 0, H, 44, 0.16);
      for (i = 0; i < 1300; i++) { x.fillStyle = l() < 0.55 ? 'rgba(84,78,66,' + z(0.06, 0.24).toFixed(2) + ')' : 'rgba(255,255,255,.4)'; x.fillRect(l() * W, l() * H, z(0.8, 2.2), z(0.8, 1.6)); }
      for (i = 0; i < 9; i++) rysa(z(-10, W), 14 + i * 27 + z(-8, 8), z(30, 90), z(-0.25, 0.3), z(0.6, 1.2), z(0.2, 0.34).toFixed(2), 0.5); for (i = 0; i < 13; i++) rysa(l() * W, l() * H * 0.86, z(20, 64), PI / 2 + z(-0.45, 0.45), z(0.6, 1.4), z(0.26, 0.5).toFixed(2), 0.5);
      for (i = 0; i < 60; i++) { var X = l() * W, Y = l() * H, r = z(0.7, 2.4); x.fillStyle = 'rgba(66,60,50,.36)'; x.beginPath(); x.ellipse(X, Y, r * 1.5, r, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect(X - r, Y + r, 2 * r, 0.8); }
      var g = x.createLinearGradient(0, H - 26, 0, H); g.addColorStop(0, 'rgba(120,122,80,0)'); g.addColorStop(1, 'rgba(100,104,62,.5)'); x.fillStyle = g; x.fillRect(0, H - 26, W, 26);
    });
    x.drawImage(x.canvas, this.px + SN[0], this.py + SN[1], SN[2], SN[3], SL[0], SL[1], SL[2], SL[3]);
    /* mur zamku górnego: jasny, kremowy wapień z wieloma łatami cegły; sama cegła; naroże, w którym cegła zazębia się z kamieniem (od lewej krawędzi) */
    wPolu(MK, function (W, H) { kamien(0, 0, W, H, 5, 13, 3.4, 5.6); x.fillStyle = 'rgba(255,240,214,.28)'; x.fillRect(0, 0, W, H); for (i = 0; i < 30; i++) { var a = z(-8, W - 6), b = Math.round(z(0, H) / 3.4) * 3.4, n = Math.round(z(1, 3)); for (var k = 0; k < n; k++) cegly(a + z(-5, 5), b + k * 3.4, z(6, 19), 3.4, 7, 3.4); } x.fillStyle = 'rgba(244,226,204,.24)'; x.fillRect(0, 0, W, H); plamy(W, H, 34, '255,246,228', 0.5, 7, 24, 1.8); plamy(W, H, 18, '96,84,68', 0.2, 10, 30, 1.6); zacieki(W, 0, H, 18, 0.18); for (i = 0; i < 9; i++) { x.fillStyle = 'rgba(40,33,27,.75)'; x.fillRect(z(4, W - 4), z(6, H - 6), 3, 3); } });
    wPolu(MC, function (W, H) { cegly(0, 0, W, H, 7, 3.4); plamy(W, H, 16, '44,24,16', 0.3, 8, 26); plamy(W, H, 14, '214,186,164', 0.34, 5, 16); }); wPolu(NR, function (W, H) { kamien(0, 0, W, H, 5, 11, 3.4, 5.4); for (i = 0; i < 12; i++) cegly(0, i * 10.8, i % 2 ? z(9, 13) : z(17, 23), 10.8, 7, 3.4); plamy(W, H, 8, '50,34,24', 0.22, 8, 20); });
    /* ciemne wejście wysoko w wieży, ślepe okno z kratą, otwór drzwiowy */
    wPolu(DW, function (W, H) { kamien(0, 0, W, H, 5, 12, 3.2, 5.2); x.fillStyle = '#80402e'; x.beginPath(); x.moveTo(7, H - 6); x.lineTo(6, 24); x.lineTo(13, 10); x.lineTo(21, 4); x.lineTo(29, 11); x.lineTo(34, 26); x.lineTo(33, H - 6); x.fill(); x.fillStyle = '#17120f'; x.beginPath(); x.moveTo(11, H - 8); x.lineTo(10, 26); x.lineTo(15, 14); x.lineTo(20, 9); x.lineTo(26, 14); x.lineTo(30, 27); x.lineTo(29, H - 8); x.fill(); });
    /* trawa, deski, gałęzie szałasu, krzak */
    wPolu(TT, function (W, H) { x.fillStyle = '#e6e6e0'; x.fillRect(0, 0, W, H); for (i = 0; i < 420; i++) { x.fillStyle = l() < 0.5 ? 'rgba(40,60,20,.16)' : 'rgba(255,255,200,.3)'; x.fillRect(l() * W, l() * H, 1, z(2, 5)); } });
    wPolu(KR, function (W, H) { x.fillStyle = '#c8ccb8'; x.fillRect(0, 0, W, H); for (i = 0; i < 380; i++) { x.fillStyle = ['rgba(20,34,10,.42)', 'rgba(255,255,220,.5)', 'rgba(60,84,30,.3)'][i % 3]; x.beginPath(); x.ellipse(l() * W, l() * H, z(1, 3), z(0.8, 1.8), z(0, 3), 0, 7); x.fill(); } });
    wPolu(DR, function (W, H) { for (i = 0; i < 8; i++) { x.fillStyle = ['#8a5f3c', '#7d5434', '#966a45', '#84593a'][i % 4]; x.fillRect(0, i * 8, W, 8); x.fillStyle = 'rgba(30,16,6,.5)'; x.fillRect(0, i * 8, W, 1); for (var k = 0; k < 5; k++) { x.fillStyle = 'rgba(40,22,10,.28)'; x.fillRect(l() * W, i * 8 + z(2, 7), z(8, 30), 0.8); } } });
    wPolu(GA, function (W, H) { x.fillStyle = '#6a5a34'; x.fillRect(0, 0, W, H); for (i = 0; i < 260; i++) { x.strokeStyle = ['#4d5a2c', '#7f8a44', '#8a7340', '#3f4a24', '#a08a50'][i % 5]; x.lineWidth = z(0.8, 2); var X = l() * W, Y = l() * H; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + z(-5, 5), Y + z(8, 20)); x.stroke(); } });
    /* tablica turystyczna i szyld na bramie */
    wPolu(TB, function (W, H) {
      x.fillStyle = '#5a3d26'; x.fillRect(0, 0, W, H); x.scale(W / 128, H / 92); W = 128; H = 92; x.fillStyle = '#f3ecd8'; x.fillRect(4, 4, W - 8, H - 8); x.fillStyle = '#2f6b3a'; x.fillRect(4, 4, W - 8, 16); x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 11px Barlow, sans-serif'; x.fillText('ZAMEK W OLSZTYNIE', W / 2, 12.6, 110);
      x.fillStyle = '#9fc4de'; x.fillRect(8, 24, 54, 40); x.fillStyle = '#86a452'; x.fillRect(8, 54, 54, 10); x.fillStyle = '#f2eee4'; x.beginPath(); x.moveTo(10, 64); x.lineTo(16, 52); x.lineTo(28, 48); x.lineTo(44, 54); x.lineTo(60, 64); x.fill(); x.fillStyle = '#ddd5c6'; x.fillRect(19, 33, 8, 17); x.fillStyle = '#80402e'; x.fillRect(19, 28, 8, 6); x.fillStyle = '#cfc4b0'; x.fillRect(35, 41, 12, 12); x.fillStyle = '#9fc4de'; x.fillRect(37, 43, 3, 4); x.fillRect(42, 43, 3, 4);
      x.fillStyle = 'rgba(40,36,30,.65)'; for (i = 0; i < 8; i++) x.fillRect(68, 26 + i * 5, i === 7 ? 30 : 50, 1.6); x.fillStyle = '#c8372a'; x.fillRect(8, 70, 14, 8); x.fillStyle = '#ffffff'; x.fillRect(8, 72.6, 14, 2.8); x.fillStyle = '#2a2620'; x.font = '700 9px Barlow, sans-serif'; x.textAlign = 'left'; x.fillText('Szlak Orlich Gniazd', 27, 74.6, 92);
    });
    wPolu(SZ, function (W, H) { x.fillStyle = '#6b4728'; x.fillRect(0, 0, W, H); for (i = 0; i < 40; i++) { x.fillStyle = 'rgba(' + (i % 2 ? '30,16,6' : '190,140,90') + ',.2)'; x.fillRect(l() * W, l() * H, z(20, 90), 1); } x.fillStyle = 'rgba(30,16,6,.5)'; x.fillRect(0, 14, W, 1.4); x.fillRect(0, 28, W, 1.4); x.fillStyle = '#f6e6bd'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 27px Barlow, sans-serif'; x.fillText('ZAMEK W OLSZTYNIE', W / 2, H / 2 + 2, W - 20); });
    wPolu(OG, function (W, H) { var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#d8481a'); g.addColorStop(0.45, '#ff8a22'); g.addColorStop(1, '#ffe89a'); x.fillStyle = g; x.fillRect(0, 0, W, H); });

    swiatlo(TW, 'rgb(250,190,112)', 'rgb(168,108,60)'); swiatlo(SL, 'rgb(158,116,68)', 'rgb(76,52,32)'); swiatlo(MK, 'rgb(184,132,78)', 'rgb(172,122,70)'); swiatlo(MC, 'rgb(216,150,90)', 'rgb(200,136,80)'); swiatlo(NR, 'rgb(194,140,82)', 'rgb(184,130,76)'); swiatlo(DW, 'rgb(220,164,98)', 'rgb(208,152,90)'); swiatlo(OG, 'rgb(255,240,200)', 'rgb(255,190,120)');
    e.fillStyle = 'rgba(255,240,210,.35)'; e.fillRect(TB[0] + 5, TB[1] + 5, TB[2] - 10, TB[3] - 10); e.fillStyle = '#c89a50'; e.textAlign = 'center'; e.textBaseline = 'middle'; e.font = '800 27px Barlow, sans-serif'; e.fillText('ZAMEK W OLSZTYNIE', SZ[0] + SZ[2] / 2, SZ[1] + SZ[3] / 2 + 2, SZ[2] - 20);
  }

  /* ---------- bryły ---------- */
  function rysuj(R) {
    var T = this.T, l = losuj(5), rgb = R.rgb, mn = R.mn, i, j, BI = [1, 1, 1], t0 = R.tx(0, 0, 512, 512), px = (t0[2] - t0[0]) / 510.8;
    function TU(a) { return t0[0] + (a - 0.6) * px; } function TV(b) { return t0[3] - (b - 0.6) * px; } // piksel pola → uv
    function wyc(a, b, c, d) { return [TU(a), TV(d), TU(c), TV(b)]; } // lewy, górny, prawy, dolny brzeg w pikselach pola
    function cale(p) { return wyc(p[0] + 0.6, p[1] + 0.6, p[0] + p[2] - 0.6, p[1] + p[3] - 0.6); }
    function los1(p, w, h, d) { w = Math.min(w * d, p[2] - 3); h = Math.min(h * d, p[3] - 3); var a = p[0] + 1 + l() * (p[2] - 2 - w), b = p[1] + 1 + l() * (p[3] - 2 - h); return wyc(a, b, a + w, b + h); } // losowy wycinek pola o wymiarach w jednostkach
    function zaw(x, w, W) { var a = x % (2 * W), c; w = Math.min(w, W); if (a < W) { c = Math.min(a, W - w); return [c, c + w]; } c = Math.max(w, 2 * W - a); return [c, c - w]; } // odcinek zawinięty z odbiciem lustrzanym
    function mUV(p, s, w, ha, hb) { var a = zaw((s + 700) * 1.35, w * 1.35, p[2] - 4), b = zaw((ha + 20) * 1.35, (hb - ha) * 1.35, p[3] - 4); return wyc(p[0] + 2 + a[0], p[1] + p[3] - 2 - b[1], p[0] + 2 + a[1], p[1] + p[3] - 2 - b[0]); } // mur: warstwy trafiają na siebie w sąsiednich kawałkach
    function Q(a, b, c, d, n, k, uv, k2) { R.quad([OX + a[0], a[2], OY + a[1]], [OX + b[0], b[2], OY + b[1]], [OX + c[0], c[2], OY + c[1]], [OX + d[0], d[2], OY + d[1]], [n[0], n[2], n[1]], k, uv, k2); }
    function gladz(u, v, ile) { for (var i = T.n.length - ile * 18; i < T.n.length; i += 3) { var a = T.p[i] - OX - u, b = T.p[i + 2] - OY - v, c = Math.hypot(a, b) || 1; T.n[i] = a / c; T.n[i + 1] = 0.05; T.n[i + 2] = b / c; } } // ostatnie czworokąty dostają normalne walca
    function pud(u, v, h, w, d, g, k, kd) { R.pud(OX + u, OY + v, h, w, d, g, k, kd); } function bel(u1, v1, h1, u2, v2, h2, g, k) { R.belka(OX + u1, OY + v1, h1, OX + u2, OY + v2, h2, g, k); }

    var TR = ['#73924a', '#8aa856', '#a6ab64'].map(rgb), SU = [], ls = losuj(77); for (i = 0; i < 400; i++) SU.push(ls()); function szum(x, y) { x = x / 34 + 40; y = y / 34 + 40; var a = Math.floor(x), b = Math.floor(y), f = x - a, g = y - b; function w(m, n) { return SU[(m * 7 + n * 57) % 400]; } return mie(mie(w(a, b), w(a + 1, b), f), mie(w(a, b + 1), w(a + 1, b + 1), f), g); }
    function traK(p) { var t = szum(p[0], p[1]) * 0.6 + szum(p[0] * 2.7 + 90, p[1] * 2.7) * 0.4; return [0, 1, 2].map(function (k) { return t < 0.5 ? mie(TR[0][k], TR[1][k], t * 2) : mie(TR[1][k], TR[2][k], t * 2 - 1); }); } // trawa zmienia odcień łagodnie
    function skaK(p, j) { var t = j * (0.9 + 0.14 * szum(p[0] * 1.7 + p[2] * 0.8, p[1] * 1.7 + p[2] * 0.6)); return [t, t * 0.992, t * 0.968]; }
    function lit(u, v) { return Math.hypot(u - 420, v - 310) < 190 || Math.hypot(u - 640, v - 330) < 110 || Math.hypot(u - 860, v - 330) < 120 ? SL : SN; } // które skały oświetlają nocą reflektory
    function w1(P, M, K, U, V) { T.p.push(OX + P[0], P[2], OY + P[1]); T.n.push(M[0], M[2], M[1]); T.c.push(K[0], K[1], K[2]); T.u.push(U, V); }
    function wek(a, b, c, d) { var x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], p = d[0] - c[0], r = d[1] - c[1], s = d[2] - c[2], u = y * s - z * r, v = z * p - x * s, w = x * r - y * p, g = Math.hypot(u, v, w) || 1; return [u / g, v / g, w / g]; } // normalna do ab i cd
    function sred(a, b, t) { var u = mie(a[0], b[0], t), v = mie(a[1], b[1], t), w = mie(a[2], b[2], t), g = Math.hypot(u, v, w) || 1; return [u / g, v / g, w / g]; }
    /* siatka z pierścieni [u, v, h]; gl = udział gładkich normalnych, ziel(j, i) = trawa, kol(P, j, i) = jasność skały; tekstura rzutowana z boku albo z góry, więc się nie rozciąga */
    function siec(o, p, gl, ziel, kol) {
      var W = o.W, n = o.n, m = o.m, N = W.map(function (w, j) { return w.map(function (_, i) { return wek(w[(i + n - 1) % n], w[(i + 1) % n], W[Math.max(0, j - 1)][i], W[Math.min(m - 1, j + 1)][i]); }); }), j, i;
      function plat(P, M, pl, g, f) { // P, M: wierzchołki i normalne, pl = normalna płata
        var os = Math.abs(pl[2]) > 0.8 ? 2 : Math.abs(pl[0]) > Math.abs(pl[1]) ? 1 : 0, A = P.map(function (w) { return w[os === 1 ? 1 : 0]; }), B = P.map(function (w) { return w[os === 2 ? 1 : 2]; }), a = Math.min.apply(null, A), b = Math.min.apply(null, B), da = Math.max.apply(null, A) - a || 1, db = Math.max.apply(null, B) - b || 1, D = g ? 1.1 : 1.3, t = g ? TT : p, x = zaw((a + 600) * D, da * D, t[2] - 4), y = os === 2 || g ? zaw((b + 600) * D, db * D, t[3] - 4) : [252 - ogr(b * D, 0, 250), 252 - ogr((b + db) * D, 0, 251)], uv = P.map(function (w, k) { return [TU(t[0] + 2 + mie(x[0], x[1], (A[k] - a) / da)), TV(t[1] + 2 + mie(y[0], y[1], (B[k] - b) / db))]; });
        (P.length === 3 ? [0, 2, 1] : [0, 2, 1, 0, 3, 2]).forEach(function (k) { var c = g ? traK(P[k]) : kol(P[k], M[k][3], M[k][4]); w1(P[k], sred(pl, M[k], gl), [c[0] * f, c[1] * f, c[2] * f], uv[k][0], uv[k][1]); });
      }
      function nm(j, i) { var w = N[j][i]; return [w[0], w[1], w[2], j, i]; }
      for (i = 0; i < n; i++) { var e = (i + 1) % n; for (j = 0; j < m - 1; j++) { var t = [W[j][i], W[j][e], W[j + 1][e], W[j + 1][i]]; if (!ukryte(o, t)) plat(t, [nm(j, i), nm(j, e), nm(j + 1, e), nm(j + 1, i)], wek(t[0], t[2], t[1], t[3]), ziel(j, i, e), gl < 1 ? l.z(0.94, 1.04) : 1); } }
      var S = [0, 0, 0], K = W[m - 1]; K.forEach(function (P) { S[0] += P[0] / n; S[1] += P[1] / n; S[2] += P[2] / n; }); if (gl < 1) S[2] += 1; if (ukryte(o, [S, K[0]])) return;
      for (i = 0; i < n; i++) { e = (i + 1) % n; plat([S, K[i], K[e]], [[0, 0, 1, m - 1, 0], nm(m - 1, i), nm(m - 1, e)], [0, 0, 1], ziel(m - 1, i, e), 1); }
    }
    KOPCE.forEach(function (W, q) { siec(BR[q], SN, 1, function (j, i, e) { return j > 0 || W.tr[i] && W.tr[e]; }, function (P, j) { return skaK(P, j ? 1 : 0.78); }); });
    OST.forEach(function (o) { siec(o, lit(o.u, o.v), 0.35, function (j, i, e) { return o.m === 7 && j === 2 && o.pol[i] && o.pol[e] || o.ziel && j >= o.m - (o.m === 7 ? 3 : 1); }, function (P, j) { return skaK(P, (j === 0 && o.h0 < 5 ? 0.74 : 1) * (0.93 + 0.1 * j / o.m)); }); });

    /* ---- wieża główna: niski kwadratowy cokół, okrągły trzon, u góry ośmiobok z cegły ---- */
    var N = 32, K0 = -PI / 8, C8 = Math.cos(PI / 8); function wUV(i, ha, hb) { var c = i < 16 ? [i * 12, i * 12 + 12] : [(32 - i) * 12, (31 - i) * 12]; return wyc(ogr(c[0], 0.6, 191.4), ogr((398 - hb) * ILE, 0.6, 391), ogr(c[1], 0.6, 191.4), ogr((398 - ha) * ILE, 0.6, 391)); }
    function okr(a, r, h) { return [WG.u + Math.cos(a) * r, WG.v + Math.sin(a) * r, h]; } function kwa(a, b, h) { return okr(a, b / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), h); }
    var RB = 40.4 / C8, POSZ = [0, -1, 0, 0, -1, -7, -9, -2, 0, 0, 1, 0, -1, 0, -4, -6, -1, 0, 1, 0, -11, -13, -9, -1, 0, 0, 1, 0, -1, -5, -2, 0], CI = rgb('#6a3a2c');
    for (i = 0; i < N; i++) {
      var a0 = K0 + i / N * 2 * PI, a1 = K0 + (i + 1) / N * 2 * PI, ns = [Math.cos((a0 + a1) / 2), Math.sin((a0 + a1) / 2), 0.1], os = Math.abs(ns[0]) > Math.abs(ns[1]), nk = os ? [Math.sign(ns[0]), 0, 0] : [0, Math.sign(ns[1]), 0];
      Q(kwa(a0, 42, 80), kwa(a1, 42, 80), kwa(a1, 42, 118), kwa(a0, 42, 118), nk, BI, mUV(MS, i * 11, 10, 80, 118)); Q(kwa(a0, 42, 118), kwa(a1, 42, 118), okr(a1, WG.r, 128), okr(a0, WG.r, 128), ns, BI, wUV(i, 118, 128));
      Q(okr(a0, WG.r, 128), okr(a1, WG.r, 128), okr(a1, WG.r - 0.7, 230), okr(a0, WG.r - 0.7, 230), ns, BI, wUV(i, 128, 230)); Q(okr(a0, WG.r - 0.7, 230), okr(a1, WG.r - 0.7, 230), okr(a1, WG.r - 1.6, WG.h1), okr(a0, WG.r - 1.6, WG.h1), ns, BI, wUV(i, 230, WG.h1)); gladz(WG.u, WG.v, 2);
      /* cztery kawałki na ścianę ośmioboku; górny brzeg prawie równy, z kilkoma wyrwami */
      var A = K0 + Math.floor(i / 4) * PI / 4, C = A + PI / 4, f = function (t, r, h) { var c = okr(A, r, h), d = okr(C, r, h); return [mie(c[0], d[0], t), mie(c[1], d[1], t), h]; }, ta = i % 4 / 4, tb = ta + 0.25, H1 = WG.h2 + POSZ[i], H2 = WG.h2 + POSZ[(i + 1) % N], nn = [Math.cos((A + C) / 2), Math.sin((A + C) / 2), 0];
      Q(f(ta, RB, WG.h1 - 0.5), f(tb, RB, WG.h1 - 0.5), f(tb, RB, H2), f(ta, RB, H1), nn, BI, wUV(i, WG.h1, (H1 + H2) / 2)); Q(f(ta, RB - 10, WG.h1 + 30), f(tb, RB - 10, WG.h1 + 30), f(tb, RB - 10, H2), f(ta, RB - 10, H1), [-nn[0], -nn[1], 0], mn(CI, 0.6), null, CI); Q(f(ta, RB - 10, H1), f(tb, RB - 10, H2), f(tb, RB, H2), f(ta, RB, H1), [0, 0, 1], '#e8d8c8', mUV(MS, i * 9, 9, 100, 108));
      if (i % 2 === 0) Q([WG.u, WG.v, WG.h1 + 32], okr(a0, 34, WG.h1 + 32), okr(a1, 34, WG.h1 + 32), okr(a1 + PI / 16, 34, WG.h1 + 32), [0, 0, 1], '#4a4038');
    }
    for (i = 0; i < 2; i++) { a0 = 0.02 + i * 0.2; a1 = a0 + 0.2; Q(okr(a0, WG.r - 0.2, 216), okr(a1, WG.r - 0.2, 216), okr(a1, WG.r - 0.4, 243), okr(a0, WG.r - 0.4, 243), [1, 0.2, 0], BI, wyc(DW[0] + 1 + i * 19, DW[1] + 1, DW[0] + 20 + i * 19, DW[1] + 59)); } // dawne wejście, wysoko nad ziemią

    /* ---- mur ruiny: kolumny między załamaniami, w oknach prawdziwe dziury ---- */
    function sciana(u1, v1, u2, v2, h0, gora, gr, okna, ceg, pod, kon, kam) {
      var MU = kam ? MS : MK, RM = kam ? MS : MC;
      var dl = Math.hypot(u2 - u1, v2 - v1), cu = (u2 - u1) / dl, cv = (v2 - v1) / dl, nu = -cv * gr / 2, nv = cu * gr / 2, s = [0, dl], od = (u1 * 3 + v1 * 5) % 260; ceg = ceg.concat(okna.filter(function (o) { return !kam && o[1] - o[0] > 6; }).map(function (o) { return [o[0] - 3, o[1] + 3, o[2] - 3, o[3] + (o[4] || 0) + 4]; }));
      gora.forEach(function (w) { s.push(w[0]); }); okna.forEach(function (o) { s.push(o[0], o[1]); if (o[4]) s.push(mie(o[0], o[1], 0.18), mie(o[0], o[1], 0.5), mie(o[0], o[1], 0.82)); }); ceg.forEach(function (o) { s.push(o[0], o[1]); });
      s = s.filter(function (x) { return x >= 0 && x <= dl; }).sort(function (a, b) { return a - b; }); s = s.filter(function (x, n) { return !n || x - s[n - 1] > 0.9 || okna.some(function (o) { return o[0] === x || o[1] === x; }); }).filter(function (x, n, t) { return !n || x > t[n - 1]; });
      function wys(x) { for (var n = 0; n < gora.length - 1; n++) if (x <= gora[n + 1][0]) return mie(gora[n][1], gora[n + 1][1], ogr((x - gora[n][0]) / (gora[n + 1][0] - gora[n][0]), 0, 1)); return gora[gora.length - 1][1]; } function p(x, st, h) { return [u1 + cu * x + nu * st, v1 + cv * x + nv * st, h]; }
      function luk(o, x) { var t = (x - (o[0] + o[1]) / 2) / (o[1] - o[0]) * 2; return o[3] + (o[4] || 0) * Math.sqrt(Math.max(0, 1 - t * t)); }
      s.forEach(function (a, n) { if (n === s.length - 1) return; var b = s[n + 1], m = (a + b) / 2, d = [h0, h0], o = okna.filter(function (w) { return m > w[0] && m < w[1]; }).sort(function (x, y) { return x[2] - y[2]; }), ha = wys(a), hb = wys(b), strefy = ceg.filter(function (w) { return m > w[0] && m < w[1]; });
        function kawal(d0, d1, g0, g1, szczyt, spod) { // pionowy kawałek muru pocięty na rzędy: kamień, cegła, naroże
          var c = [0, 1], w = Math.min(g0, g1) - Math.max(d0, d1), r; strefy.forEach(function (z) { [z[2], z[3]].forEach(function (h) { var t = (h - d0) / (g0 - d0 || 1); if (t > 0.04 && t < 0.96) c.push(t); }); }); c.sort(function (x, y) { return x - y; });
          for (r = 0; r < c.length - 1; r++) { if (c[r + 1] - c[r] < 0.01 || w < 0) continue; var A = mie(d0, g0, c[r]), B = mie(d1, g1, c[r]), C = mie(d1, g1, c[r + 1]), D = mie(d0, g0, c[r + 1]), sr = (A + B + C + D) / 4, z = strefy.filter(function (z) { return sr > z[2] && sr < z[3]; })[0], uv, t; if (z && z[4]) { t = zaw(A * 1.35, (D - A) * 1.35, 124); var za = (a - z[0]) / (z[1] - z[0]) * 22, zb = (b - z[0]) / (z[1] - z[0]) * 22; if (z[4] === 2) { za = 22 - za; zb = 22 - zb; } uv = wyc(NR[0] + 1 + za, NR[1] + 126 - t[1], NR[0] + 1 + zb, NR[1] + 126 - t[0]); } else uv = mUV(z ? MC : MU, od + a, b - a, A, D); Q(p(a, 1, A), p(b, 1, B), p(b, 1, C), p(a, 1, D), [nu, nv, 0], BI, uv); }
          if (w > 0 && Math.max(g0, g1) > pod + 1) Q(p(a, -1, Math.max(d0, pod)), p(b, -1, Math.max(d1, pod)), p(b, -1, g1), p(a, -1, g0), [-nu, -nv, 0], '#cfc8bc', mUV(MU, od + a, b - a, Math.max(d0, pod), g0));
          if (szczyt) Q(p(a, -1, g0), p(b, -1, g1), p(b, 1, g1), p(a, 1, g0), [0, 0, 1], BI, mUV(MU, od + a, b - a, 60, 60 + gr)); if (spod) Q(p(a, -1, d0), p(b, -1, d1), p(b, 1, d1), p(a, 1, d0), [0, 0, -1], '#8a7064'); }
        o.forEach(function (w) { kawal(d[0], d[1], w[2], w[2], 1, d[0] > h0); [[w[0], 1], [w[1], -1]].forEach(function (q) { if (Math.abs((q[1] > 0 ? a : b) - q[0]) < 0.01) Q(p(q[0], -1, w[2]), p(q[0], 1, w[2]), p(q[0], 1, w[3]), p(q[0], -1, w[3]), [cu * q[1], cv * q[1], 0], '#d8ccc0', mUV(RM, od, gr, w[2], w[3])); }); if (w[5] && a === w[0]) Q(p(a, 0, w[2]), p(w[1], 0, w[2]), p(w[1], 0, w[3] + w[4] + 1), p(a, 0, w[3] + w[4] + 1), [nu, nv, 0], '#1d1815'); d = [luk(w, a), luk(w, b)]; });
        if (ha > d[0] && hb > d[1]) kawal(d[0], d[1], ha, hb, 1, o.length > 0); });
      [[0, -1, 1], [dl, 1, 2]].forEach(function (q) { if (kon & q[2]) Q(p(q[0], -1, h0), p(q[0], 1, h0), p(q[0], 1, wys(q[0])), p(q[0], -1, wys(q[0])), [cu * q[1], cv * q[1], 0], BI, mUV(MU, od, gr, h0, wys(q[0]))); });
    }
    MURY.forEach(function (m) { sciana.apply(null, m); });
    [[ZG, 11], [BU, 9], [WS, 17]].forEach(function (w) { var p = w[0], g = w[1]; Q([p.u + g, p.v + g, p.h], [p.u + p.w - g, p.v + g, p.h], [p.u + p.w - g, p.v + p.d - g, p.h], [p.u + g, p.v + p.d - g, p.h], [0, 0, 1], p === WS ? '#d8cfbe' : traK([p.u, p.v]), p === WS ? mUV(MS, 0, 60, 100, 160) : los1(TT, 46, 40, 1.2)); }); // wnętrza zarosły trawą, na Starościńskiej jest taras widokowy z barierką
    [[0, 0, 1, 0], [1, 0, 0, 1], [1, 1, -1, 0], [0, 1, 0, -1]].forEach(function (w) { var a = [WS.u + 3 + w[0] * (WS.w - 6), WS.v + 3 + w[1] * (WS.d - 6)], L = w[2] ? WS.w - 6 : WS.d - 6; bel(a[0], a[1], 205, a[0] + w[2] * L, a[1] + w[3] * L, 205, 0.5, '#8f979c'); for (i = 0; i < 3; i++) pud(a[0] + w[2] * L * i / 3 - 0.5, a[1] + w[3] * L * i / 3 - 0.5, 193, 1, 1, 12, '#8f979c'); });
    [816, 838, 860].forEach(function (u, n) { pud(u, 418 + n * 2, 0, 9, 7, 15 - n * 2, '#cfc6b4'); }); // resztki przypór pod murem
    /* resztka ceglanego sklepienia w zamku górnym */
    [[ZG.u + 14, 5], [ZG.u + 44, 3]].forEach(function (w) { for (i = 0; i < w[1]; i++) { var b0 = i * 0.26, b1 = b0 + 0.26, r0 = 40, u = w[0], y0 = V1 - 12 - (1 - Math.cos(b0)) * r0, y1 = V1 - 12 - (1 - Math.cos(b1)) * r0, z0 = 128 + Math.sin(b0) * r0, z1 = 128 + Math.sin(b1) * r0; Q([u, y0, z0], [u + 12, y0, z0], [u + 12, y1, z1], [u, y1, z1], [0, -1, -0.4], '#d8c4b8', los1(MC, 12, 10, 1.4)); Q([u, y0, z0 + 5], [u + 12, y0, z0 + 5], [u + 12, y1, z1 + 5], [u, y1, z1 + 5], [0, 1, 1], BI, los1(MC, 12, 10, 1.4)); [u, u + 12].forEach(function (w2, e2) { Q([w2, y0, z0], [w2, y1, z1], [w2, y1, z1 + 5], [w2, y0, z0 + 5], [e2 ? 1 : -1, 0, 0], BI, los1(MC, 10, 5, 1.4)); }); } });

    /* ---- łąka: ścieżki, brama, tablica, ognisko, szałas, zieleń ---- */
    var Z = R.KRAW + 0.3; function kier(a, b) { var d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; }
    function droga(t, k, h, w) { for (i = 0; i < t.length - 1; i++) { var a = t[i], b = t[i + 1], c = t[i + 2] || [2 * b[0] - a[0], 2 * b[1] - a[1]], p = t[i - 1] || [2 * a[0] - b[0], 2 * a[1] - b[1]], n0 = kier(p, b), n1 = kier(a, c); function pk(p, n, s) { return [OX + ogr(p[0] - n[1] * p[2] * s, 0, 1028), h, OY + ogr(p[1] + n[0] * p[2] * s, 0, 608)]; } R.ziemia4(pk(a, n0, 1), pk(a, n0, -1), pk(b, n1, -1), pk(b, n1, 1), k, w || R.SZUM); } }
    droga([[706, 516, 12], [610, 462, 13], [480, 474, 12], [350, 462, 13], [230, 420, 12], [160, 340, 14], [120, 270, 12]], '#dcd1b4', Z + 0.2); droga([[230, 420, 10], [180, 480, 11], [60, 560, 12], [1, 600, 14]], '#dcd1b4', Z + 0.25); droga([[741, 607, 52], [742, 540, 40], [735, 470, 34], [742, 400, 30], [738, 300, 35], [745, 200, 31], [736, 110, 36], [740, 60, 38], [742, 1, 50]], '#ddd2b6', Z + 0.4); R.ziemia(OX + 852, OY + 536, OX + 978, OY + 608, Z + 0.4, '#cfc5ac', R.SZUM);
    [682, 800].forEach(function (u) { R.cienkie(OX + u, OY + 556); R.walec(OX + u, OY + 556, 0, 3.4, 2.8, 70, 7, '#7a5232'); }); R.wlasne(); bel(674, 556, 60, 808, 556, 60, 2.6, '#7a5232'); bel(672, 556, 69, 810, 556, 69, 2.6, '#6e4a2c'); [[688, 44, 702, 60], [794, 44, 780, 60]].forEach(function (p) { bel(p[0], 556, p[1], p[2], 556, p[3], 1.4, '#6e4a2c'); });
    pud(696, 555, 40, 90, 2, 16, '#5a3d26'); Q([697, 557.4, 41], [785, 557.4, 41], [785, 557.4, 55], [697, 557.4, 55], [0, 1, 0], BI, cale(SZ)); Q([785, 554.6, 41], [697, 554.6, 41], [697, 554.6, 55], [785, 554.6, 55], [0, -1, 0], BI, cale(SZ)); [707, 775].forEach(function (u) { bel(u, 556, 56, u, 556, 60, 0.6, '#2a2620'); });
    [-1, 1].forEach(function (p) { Q([672, 556 + p * 13, 70], [810, 556 + p * 13, 70], [810, 556, 81], [672, 556, 81], [0, p, 1], '#d8c8b8', wyc(DR[0] + 1, DR[1] + 1, DR[0] + 63, DR[1] + 33)); });
    pud(604, 551, 0, 3, 3, 40, '#6e4a2c'); pud(649, 551, 0, 3, 3, 40, '#6e4a2c'); pud(605, 551.5, 9, 46, 2, 28, '#5a3d26'); Q([606, 554, 10], [650, 554, 10], [650, 554, 36], [606, 554, 36], [0, 1, 0], BI, cale(TB)); [1, -1].forEach(function (p) { Q([600, 552.5 + p * 8, 39], [656, 552.5 + p * 8, 39], [656, 552.5, 45], [600, 552.5, 45], [0, p, 1], '#c9b8a8', cale(DR)); });
    PLOTY.forEach(function (p) { var n = Math.round((p[2] - p[0]) / 32), k = '#4d3b2c'; for (i = 0; i <= n; i++) pud(mie(p[0], p[2], i / n) - 1.6, p[1] - 1.6, 0, 3.2, 3.2, 12 + i % 2, k); [4.6, 9.4].forEach(function (h) { for (i = 0; i < n; i += 2) bel(mie(p[0], p[2], i / n), p[1], h, mie(p[0], p[2], Math.min(1, (i + 2) / n)), p[1], h + 0.4, 1.1, '#5a4636'); }); }); // płot z bali
    /* ognisko z kręgiem kamieni i pniami do siedzenia */
    (function (u, v) {
      R.ziemia4([OX + u - 30, Z + 0.1, OY + v - 24], [OX + u + 26, Z + 0.1, OY + v - 30], [OX + u + 32, Z + 0.1, OY + v + 24], [OX + u - 26, Z + 0.1, OY + v + 30], '#a8987a', R.SZUM); for (i = 0; i < 9; i++) { var a = i / 9 * 2 * PI; pud(u + Math.cos(a) * 9 - 2, v + Math.sin(a) * 9 - 2, 0, l.z(3, 5), l.z(3, 5), l.z(3, 5), '#b9b4a8'); }
      for (i = 0; i < 4; i++) { a = i * 0.8; bel(u + Math.cos(a) * 7, v + Math.sin(a) * 7, 2, u - Math.cos(a) * 2, v - Math.sin(a) * 2, 7, 1.2, '#4a3424'); } for (i = 0; i < 5; i++) { a = i * 1.25; var r = l.z(2, 4.4), hh = l.z(11, 19), cx = u + Math.cos(a) * 1.6, cy = v + Math.sin(a) * 1.6; [1, -1].forEach(function (s) { Q([cx - Math.sin(a) * r, cy + Math.cos(a) * r, 2.4], [cx + Math.sin(a) * r, cy - Math.cos(a) * r, 2.4], [cx, cy, hh], [cx, cy, hh], [Math.cos(a) * s, Math.sin(a) * s, 0], BI, cale(OG)); }); }
      [[-24, 0, 1], [24, 2, 1], [0, 25, 0]].forEach(function (p) { bel(u + p[0] - (p[2] ? 0 : 12), v + p[1] - (p[2] ? 12 : 0), 3, u + p[0] + (p[2] ? 0 : 12), v + p[1] + (p[2] ? 12 : 0), 3, 2.6, '#8a6242'); });
    })(128, 212);
    /* szałas z gałęzi */
    (function (u, v, w, d, h) { var c = v + d / 2, g = cale(GA); [[v - 3, -1], [v + d + 3, 1]].forEach(function (p) { [0, 1].forEach(function (n) { Q([u + n * w / 2, p[0], 0], [u + (n + 1) * w / 2, p[0], 0], [u + (n + 1) * w / 2, c, h], [u + n * w / 2, c, h], [0, p[1], 0.6], n ? BI : '#e8e0d0', g); }); }); Q([u, v, 0], [u, v + d, 0], [u, c, h - 1], [u, c, h - 1], [-1, 0, 0], '#b8a888', g); Q([u + w - 8, v + 3, 0], [u + w - 8, v + d - 3, 0], [u + w - 8, c, h - 3], [u + w - 8, c, h - 3], [1, 0, 0], '#2a2218'); [[v - 6, 1], [v + d + 6, 1]].forEach(function (p) { [u + 2, u + w - 1].forEach(function (x) { bel(x, p[0], 0, x, c + (c - p[0]) * 0.16, h + 6, 1.2, '#6e4a2c'); }); }); bel(u - 4, c, h, u + w + 5, c, h, 1.4, '#6e4a2c'); })(44, 226, 62, 46, 36);
    /* kępy wysokiej trawy: wachlarz źdźbeł */
    var BU0 = TU(300), BV0 = TV(450), IK = (function () { var g = new THREE.IcosahedronGeometry(1, 0).getAttribute('position'), t = [], n; for (n = 0; n < g.count; n++) t.push([g.getX(n), g.getZ(n), g.getY(n)]); return t; })(), ZT = ['#8ea04a', '#b3a75a', '#c6b46a', '#7c9440'].map(rgb);
    function trawka(u, v, h) { for (var n = 0; n < 3; n++) { var a = l.z(0, 6.28), c = Math.cos(a), s = Math.sin(a), k = l.j(ZT), g = h * l.z(0.7, 1.1), A = [u + c * 2 - s * 1.7, v + s * 2 + c * 1.7, 0], B = [u + c * 2 + s * 1.7, v + s * 2 - c * 1.7, 0], C = [u + c * g * 0.55, v + s * g * 0.55, g], M = [c * 0.5, s * 0.5, 0.8], d = mn(k, 0.6); [[A, d], [B, d], [C, k], [B, d], [A, d], [C, k]].forEach(function (w) { w1(w[0], M, w[1], BU0, BV0); }); if (n === 0 && l() < 0.45) Q([C[0] - 2, C[1] - 2, g], [C[0] + 2, C[1] - 2, g + 0.6], [C[0] + 2, C[1] + 2, g + 0.6], [C[0] - 2, C[1] + 2, g], [0, 0, 1], '#fbf9ee'); } } // czasem z białym baldachem
    LAKA.forEach(function (s) { for (i = 0; i < 3; i++) { var a = l.z(0, 6.28), r = l.z(1.05, 1.3); trawka(s[0] + Math.cos(a) * s[2] * r, s[1] + Math.sin(a) * s[2] * r, l.z(7, 13)); } }); [[250, 436, 300, 14], [330, 530, 260, 34], [830, 470, 150, 24], [40, 500, 130, 60]].forEach(function (p) { for (i = 0; i < 7; i++) trawka(p[0] + l() * p[2], p[1] + l.z(-1, 1) * p[3], l.z(6, 11)); });
    /* krzaki na zboczach i skałach: nieregularne kule liści */
    function krzak(u, v, h, r) { if (ukryte(null, [[u, v, h + r]])) return; var a = [['#43602c', '#86a552'], ['#3a5628', '#769847'], ['#4d6a30', '#97b05c']][Math.floor(l() * 3)].map(rgb); for (var n = 0, ile = l() < 0.5 ? 2 : 1; n < ile; n++) { var c = l.z(0, 6.28), R0 = n ? r * 0.7 : r, X = u + (n ? Math.cos(c) * r * 0.9 : 0), Y = v + (n ? Math.sin(c) * r * 0.9 : 0), f = l.z(0, 6); IK.forEach(function (p) { var m = R0 * (1 + 0.2 * Math.sin(p[0] * 9 + p[1] * 7 + p[2] * 11 + f)), w = Math.cos(c) * p[0] - Math.sin(c) * p[1], q = Math.sin(c) * p[0] + Math.cos(c) * p[1], t = ogr((p[2] + 0.9) / 1.8, 0, 1); w1([X + w * m, Y + q * m, h + R0 * 0.35 + p[2] * m * 0.85], sred([w, q, p[2] + 0.2], [0, 0, 1], 0.15), [mie(a[0][0], a[1][0], t), mie(a[0][1], a[1][1], t), mie(a[0][2], a[1][2], t)], TU(KR[0] + 32 + (p[0] + p[2] * 0.6) * 18), TV(KR[1] + 31 + (p[1] - p[2] * 0.6) * 18)); }); } }
    KOPCE.forEach(function (W) { for (i = 0; i < W[0].length; i += 2 + Math.floor(l() * 2)) { var a = W[2][i], b = W[4][i], f = l.z(-0.3, 1); krzak(mie(a[0], b[0], f), mie(a[1], b[1], f), mie(a[2], b[2], f), l.z(6, 12)); } }); OST.forEach(function (o) { if (o.ziel && o.h > 60) { var K = o.W[o.m - 2], a = K[Math.floor(l() * o.n)]; krzak(mie(o.u, a[0], 0.5), mie(o.v, a[1], 0.5), a[2], l.z(7, 11)); } });
    [[794, 424, 12], [900, 440, 14], [928, 432, 10], [700, 268, 9], [600, 392, 11], [690, 362, 8]].forEach(function (p) { krzak(p[0], p[1], 0, p[2]); });
    /* sosny o rudych pniach i jałowce */
    function kepa(X, Y, h, r, w, k, b) { R.profil(X, Y, [[h, r * 0.55], [h + w * 0.26, r], [h + w * 0.66, r * 0.86], [h + w, r * 0.2]], b, k, l.z(0, 1), true); }
    SOSNY.forEach(function (d) { var X = OX + d[0], Y = OY + d[1], h = d[2]; R.cienkie(X, Y); R.walec(X, Y, 0, 3.6, 2.4, h * 0.5, 6, '#7d5a44'); R.walec(X, Y, h * 0.5, 2.4, 1.6, h * 0.4, 6, '#b5703f'); for (i = 0; i < 3; i++) { var a = i * 2.4 + h, r = h * [0.2, 0.19, 0.16][i], q = i === 2 ? 0 : h * 0.08; kepa(X + Math.cos(a) * q, Y + Math.sin(a) * q, h * [0.54, 0.64, 0.76][i], r, r * 1.5, ['#3a6238', '#4c7a42', '#6c9652'], 6); } });
    JALOWCE.forEach(function (d) { var X = OX + d[0], Y = OY + d[1], h = l.z(16, 32), r = h * l.z(0.2, 0.28), g; R.cienkie(X, Y); for (i = 0; i < (h > 23 ? 2 : 1); i++) { g = i ? h * 0.7 : h; R.profil(X + i * r * 0.9, Y + i * r * l.z(-0.6, 0.6), [[0, r * 0.7], [g * 0.22, r], [g * 0.6, r * 0.72], [g, 0.4]], 5, ['#3c5a34', '#4a6c3e', '#64864c'], l.z(0, 1)); } }); R.wlasne();
    [[324, 418, -1.2], [440, 420, -1.7], [604, 408, -1.8], [846, 446, -1.4]].forEach(function (p) { pud(p[0] - 4, p[1] - 3, 0, 8, 5, 6, '#3a3f49'); Q([p[0] - 3, p[1] - 3.2, 2], [p[0] + 3, p[1] - 3.2, 2], [p[0] + 3, p[1] - 3.2, 6], [p[0] - 3, p[1] - 3.2, 6], [0, -1, 0], R.swiec('#fff2d0')); }); // reflektory
  }

  Czestochowa.dodaj({ id: 'zamek', nazwa: 'Zamek w Olsztynie', pola: 1, widok: { x: OX + 120, y: OY + 480, r: 90 }, plan: plan, maluj: maluj, rysuj: rysuj });
})();
