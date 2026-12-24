/* Ratusz i plac Biegańskiego w Częstochowie, według zdjęć: ceglastoróżowy tynk z kremowymi gzymsami, narożne ryzality z boniowaniem,
   długi żelazny balkon, okulusy w attyce i okrągła wieża na czterech skośnych przyporach, z czarnym zegarem i oszklonym tarasem.
   Z prawej pawilon dawnego odwachu (naprawdę został tylko jeden). Przez jezdnię plac: fontanna „Dziewczynka z gołębiami”, pomnik,
   srebrne latarnie z czterema kulami, granitowe ławy, donice z płaczącymi drzewkami, maszty, słup ogłoszeniowy. 1 m ≈ 7,3 jednostki. */
(function () {
  var q = Czestochowa.kwartal('plac Biegańskiego', 0), p = Czestochowa.kwartal('plac Biegańskiego', 1), PI = Math.PI;
  var X0 = 9900, X1 = 10060, CX = 9980, Y0 = 2412, Y1 = 2608, RX = 41, WN = 5, WB = 4, U1 = 2568, U2 = 2528, U3 = 2486, U4 = 2444; // ratusz: obrys, narożny ryzalit, cofnięcia ścian, załamania boków
  var HC = 5, HP = 47, HI = 50, HK = 84, HA = 87.6, HB = 95.6, HD = 100.4;           // cokół, gzyms nad parterem, piętro, gzyms z konsolami, attyka, okap
  var WY = 2534, RW = 23.5, W0 = 108, W1 = 187, WT = 192.4;                          // wieża: oś, promień, dół i góra muru, taras
  var PX0 = 10106, PX1 = 10200, PY0 = 2440, PY1 = 2612, PC = 3.4, PG = 37, PH = 49;  // pawilon: obrys, cokół, gzyms, okap
  var FX = 10050, FY = 3022, MX = 9944, MY = 2904;                                   // fontanna, pomnik
  var LAMPY = [[9908, 2870, 0.8], [10194, 2872, 0.8], [9908, 3052, 0.8], [10192, 3052, 0.8], [9904, 2652, 0.8], [10083, 2650, 0.8]];
  var LAWY = [[9972, 2962, 1], [10128, 2962, 1], [10004, 3046, 0], [10096, 3046, 0]]; // granitowe ławy z deskami; 1 = wzdłuż y
  var KLOMBY = [[9918, 3006, 60, 14], [10122, 3006, 60, 14]], DONICE = [[10118, 2874], [10146, 2874], [10174, 2874]];
  var MASZTY = [[10134, 3055], [10150, 3055], [10166, 3055]], STOJAKI = [10188, 2958];
  /* wycinki własnej tekstury 512×512: [x, y, szerokość, wysokość] */
  var T = {
    parter: [0, 0, 92, 138], drzwi: [92, 0, 92, 138], slepyP: [184, 0, 92, 138], naroze: [278, 0, 18, 138], pietro: [0, 138, 92, 112], balkon: [92, 138, 92, 112], slepy: [184, 138, 92, 112],
    okoM: [0, 250, 92, 26], okoD: [92, 250, 92, 26], naroze2: [278, 138, 17, 112], wieza: [298, 0, 112, 240], przypora: [412, 0, 48, 166], zegar: [412, 168, 98, 98], krem: [462, 0, 22, 166], cegla: [486, 0, 22, 166],
    okP: [0, 278, 53, 156], drzP: [53, 278, 75, 156], woda: [130, 278, 84, 84], plakat: [216, 278, 132, 66], granit: [130, 364, 70, 60], deski: [202, 346, 70, 40], napis: [274, 346, 130, 26], tablica: [406, 270, 90, 62],
    taras: [206, 390, 144, 66], kwiaty: [0, 460, 170, 50], zywoplot: [172, 460, 80, 50], wierzba: [254, 460, 80, 50]
  };

  var m = Czestochowa.dodaj({
    id: 'ratusz', nazwa: 'Ratusz', pola: 1, widok: { x: 10050, y: 2890, r: 60 },

    plan: function (B) {
      B.mur(X0, Y0, RX, Y1 - Y0, HD); B.mur(X1 - RX, Y0, RX, Y1 - Y0, HD); B.mur(X0 + RX, Y0 + WN, X1 - X0 - 2 * RX, Y1 - Y0 - 2 * WN, HD);
      [[-29, -13, 58, 26], [-22, -22, 44, 44], [-13, -29, 26, 58]].forEach(function (a) { B.mur(CX + a[0], WY + a[1], a[2], a[3], 214); });
      B.mur(CX - 20, Y1 - WN, 32, WN + 15, 5); B.mur(CX + 12, Y1, 62, 12, 10); B.mur(PX0, PY0, PX1 - PX0, PY1 - PY0, 56);
      B.drzewo(10124, 2416, 17, 'lisc', 62); B.drzewo(10180, 2418, 18, 'lisc', 70);
      [[-24, -10, 48, 20], [-18, -18, 36, 36], [-10, -24, 20, 48]].forEach(function (a) { B.mur(FX + a[0], FY + a[1], a[2], a[3], 9); });
      B.mur(MX - 9, MY - 9, 18, 18, 42); LAMPY.forEach(function (a) { [0, PI].forEach(function (o) { B.lampa(a[0], a[1], a[2] + o, 10); }); });
      LAWY.forEach(function (a) { var w = a[2] ? 8 : 34, h = a[2] ? 34 : 8; B.mur(a[0] - w / 2, a[1] - h / 2, w, h, 6); });
      KLOMBY.forEach(function (a) { B.mur(a[0], a[1], a[2], a[3], 8); }); DONICE.forEach(function (a) { B.mur(a[0] - 7, a[1] - 7, 14, 14, 9); B.pien(a[0], a[1]); });
      MASZTY.forEach(function (a) { B.slup(a[0], a[1]); }); B.mur(STOJAKI[0] - 4, STOJAKI[1] - 17, 8, 34, 7); B.pien(9914, 2952); // słup ogłoszeniowy
    },

    maluj: function (x, e, K) {
      var TE = '#d08072', TC = '#a55d50', KR = '#fdf0d3', KC = '#d3bf98', ST = '#f6f5f0', CI = 'rgba(74,24,14,.42)', szyby = [], i, j;
      function pr(k, a, b, w, h) { x.fillStyle = k; x.fillRect(a, b, w, h); }
      function gra(a, b, w, h, k0, k1) { var g = x.createLinearGradient(0, b, 0, b + h); g.addColorStop(0, k0); g.addColorStop(1, k1); x.fillStyle = g; x.fillRect(a, b, w, h); }
      function w(r, f) { x.save(); x.beginPath(); x.rect(r[0], r[1], r[2], r[3]); x.clip(); f(r[0], r[1], r[2], r[3]); x.restore(); }
      function tynk(r, k) { pr(k, r[0], r[1], r[2], r[3]); for (var n = 0; n < r[2] * r[3] / 150; n++) { x.fillStyle = K.ton(0.055); x.fillRect(r[0] - 9 + K.l() * r[2], r[1] + K.l() * r[3], K.z(5, 24), K.z(1, 5)); } }
      /* rysowanie w jednostkach budowli: u w bok od osi wycinka, h w górę (h1 = wysokość górnej krawędzi wycinka, sz = jego szerokość) */
      function kafel(r, sz, h1, k, f) {
        var s = r[2] / sz, g = { s: s, X: function (u) { return r[0] + (u + sz / 2) * s; }, Y: function (h) { return r[1] + (h1 - h) * s; } };
        g.p = function (k, a, b, c, d) { pr(k, g.X(a), g.Y(d), (c - a) * s, (d - b) * s); };
        g.w = function (k, t) { x.fillStyle = k; x.beginPath(); t.forEach(function (a) { x.lineTo(g.X(a[0]), g.Y(a[1])); }); x.fill(); };
        g.kolo = function (k, u, h, a) { x.fillStyle = k; x.beginPath(); x.arc(g.X(u), g.Y(h), a * s, 0, 7); x.fill(); };
        g.luk = function (k, u, h, a, b, sp) { sp = sp || 1; x.fillStyle = k; x.beginPath(); x.ellipse(g.X(u), g.Y(h), b * s, b * s * sp, 0, PI, 2 * PI); x.ellipse(g.X(u), g.Y(h), a * s, a * s * sp, 0, 2 * PI, PI, true); x.fill(); };
        g.brama = function (c, u, a, h0, h2) { c.beginPath(); c.moveTo(g.X(u - a), g.Y(h0)); c.lineTo(g.X(u - a), g.Y(h2 - a)); c.arc(g.X(u), g.Y(h2 - a), a * s, PI, 2 * PI); c.lineTo(g.X(u + a), g.Y(h0)); c.closePath(); };
        g.br = function (k, u, a, h0, h2) { g.brama(x, u, a, h0, h2); x.fillStyle = k; x.fill(); };
        w(r, function () { tynk(r, k); f(g); });
      }
      function rel(f) { f(CI, 0.55); f(KR, 0); }                                     // kremowy szczegół z cieniem w prawo i w dół
      function szyba(g, a, b, c, d, moc, fir) {                                       // szkło z odbiciem nieba albo z firanką; moc = jak świeci nocą
        var X = g.X(a), Y = g.Y(d), sz = (c - a) * g.s, wy = (d - b) * g.s, t = x.createLinearGradient(X, Y, X + sz, Y + wy);
        if (fir) { t.addColorStop(0, '#b3b0a2'); t.addColorStop(1, '#85827a'); } else { t.addColorStop(0, '#93abbd'); t.addColorStop(0.45, '#4b5c6b'); t.addColorStop(1, '#222b34'); } x.fillStyle = t; x.fillRect(X, Y, sz, wy); szyby.push([X, Y, sz, wy, moc]);
      }
      /* okno skrzynkowe: kremowa opaska, wnęka w kolorze muru, biały krzyż stolarki; a = połowa światła, sl = ślemię */
      function okno(g, a, h0, h1, sl, moc) {
        var o = a + 1.9; rel(function (k, d) { g.p(k, d - o, h0 - 2.4 - d, o + d, h1 + 2 - d); }); g.p(TC, 0.95 - o, h0 - 1.45, o - 0.95, h1 + 1.05); g.p('rgba(40,10,4,.45)', 0.95 - o, h1 + 0.1, o - 0.95, h1 + 1.05); g.p(ST, -a, h0, a, h1);
        [[0.5 - a, -0.65], [0.65, a - 0.5]].forEach(function (u) { szyba(g, u[0], sl + 0.7, u[1], h1 - 0.5, moc * 0.6); szyba(g, u[0], h0 + 0.6, u[1], sl - 0.7, moc, 1); }); g.p('rgba(0,0,0,.28)', -a, h1 - 0.6, a, h1); g.p('#5f3d34', -a - 0.8, h0 - 0.9, a + 0.8, h0);
      }
      /* parter: ślepy łuk z kluczem, pas i klińce nad oknem */
      function luk(g) {
        rel(function (k, d) { g.luk(k, d, 36.4 - d, 7.7, 9.9); [-1, 1].forEach(function (z) { g.w(k, [[z * 15 + d, 36.4 - d], [z * 5.4 + d, 36.4 - d], [z * 3.7 + d, 31.3 - d], [z * 5.7 + d, 31.3 - d], [z * 6.4 + d, 33.6 - d], [z * 15 + d, 33.6 - d]]); }); g.w(k, [[-2.1 + d, 36.9 - d], [2.1 + d, 36.9 - d], [1.3 + d, 31.3 - d], [-1.3 + d, 31.3 - d]]); g.w(k, [[-1.9 + d, 47], [1.9 + d, 47], [1.2 + d, 42.6 - d], [-1.2 + d, 42.6 - d]]); });
        g.p('rgba(40,12,6,.3)', -15, 45.6, 15, 47); g.p('rgba(40,12,6,.12)', -15, 43.6, 15, 45.6);
      }
      function slepe(g, a, h0, h1) { var o = a + 1.9; rel(function (k, d) { g.p(k, d - o, h0 - 2.4 - d, o + d, h1 + 2 - d); }); g.p(TC, 0.95 - o, h0 - 1.45, o - 0.95, h1 + 1.05); g.p('#e7d5ad', -a, h0, a, h1); g.p('rgba(60,30,10,.35)', -a, h1 - 0.9, a, h1); g.p('rgba(60,30,10,.2)', -a, h0, 0.7 - a, h1); }
      kafel(T.parter, 28, HP, TE, function (g) { luk(g); okno(g, 5.4, 10.6, 29.3, 23.5, 0.6); });
      kafel(T.slepyP, 28, HP, TE, function (g) { luk(g); slepe(g, 5.4, 10.6, 29.3); });
      kafel(T.drzwi, 28, HP, TE, function (g) {
        luk(g); rel(function (k, d) { g.p(k, d - 7.5, 5, 7.5 + d, 31.5 - d); }); g.p('#3a1d14', -6.4, 5, 6.4, 30.4); g.p('#5a3222', -5.7, 5, 5.7, 25); szyba(g, -5.7, 25.6, 5.7, 29.9, 1.6); g.p('#3a1d14', -0.25, 5, 0.25, 25);
        [-5.2, 0.7].forEach(function (u) { [[20, 24.2], [12.6, 19], [6, 11.6]].forEach(function (h) { g.p('#7a4a31', u, h[0], u + 4.5, h[1]); g.p('#4a281a', u + 0.7, h[0] + 0.6, u + 3.8, h[1] - 0.7); }); }); g.p('#e0b85a', -1, 14.6, -0.5, 17); g.p('#e0b85a', 0.5, 14.6, 1, 17);
        [-9.8, 9.8].forEach(function (u) { g.w(CI, [[u - 0.4, 32], [u + 1.2, 32], [u + 2, 28.6], [u - 0.8, 28.6]]); g.w('#f1e9d6', [[u - 0.8, 32.4], [u + 0.8, 32.4], [u + 1.6, 29], [u - 1.6, 29]]); }); g.p('#a9a39a', -12, 17, -10, 20.6); g.p('#d8d3c8', -9.6, 17, -8.2, 20.6);
      });
      kafel(T.pietro, 28, HK, TE, function (g) { okno(g, 5.3, 53.4, 72.8, 65.8, 0.42); g.p('rgba(40,12,6,.32)', -15, 82, 15, 84); g.p('rgba(40,12,6,.12)', -15, 78.6, 15, 82); });
      kafel(T.slepy, 28, HK, TE, function (g) { slepe(g, 5.3, 53.4, 72.8); g.p('rgba(40,12,6,.32)', -15, 82, 15, 84); g.p('rgba(40,12,6,.12)', -15, 78.6, 15, 82); });
      kafel(T.balkon, 28, HK, TE, function (g) {
        rel(function (k, d) { g.p(k, d - 7.2, 50, 7.2 + d, 74.8 - d); }); g.p(TC, -6.25, 50, 6.25, 73.9); g.p('rgba(40,10,4,.45)', -6.25, 72.9, 6.25, 73.9); g.p(ST, -5.3, 50, 5.3, 72.8);
        [[-4.7, -0.6], [0.6, 4.7]].forEach(function (u) { szyba(g, u[0], 66.6, u[1], 72.2, 0.5); szyba(g, u[0], 51.4, u[1], 65.2, 0.8); }); g.p('rgba(40,12,6,.32)', -15, 82, 15, 84); g.p('rgba(40,12,6,.12)', -15, 78.6, 15, 82);
      });
      /* okulusy w attyce: nad ryzalitami większe, z białym słupkiem */
      function oko(g, h, a, b, c, sl) { rel(function (k, d) { g.kolo(k, d * 0.8, h - d * 0.8, a); }); g.kolo(KC, 0, h, b); g.kolo('#2a333c', 0.2, h - 0.2, c); g.kolo('rgba(150,180,200,.35)', -c * 0.3, h + c * 0.3, c * 0.45); if (sl) g.p(ST, -0.3, h - c, 0.3, h + c); }
      kafel(T.okoM, 28, HB, TE, function (g) { oko(g, 91.7, 2.75, 1.95, 1.6); g.p('rgba(40,12,6,.25)', -15, 94.8, 15, 95.6); }); kafel(T.okoD, 28, HB, TE, function (g) { oko(g, 91.6, 3.7, 2.7, 2.2, 1); g.p('rgba(40,12,6,.25)', -15, 94.8, 15, 95.6); });
      /* boniowane naroża: przemiennie długie i krótkie kostki */
      function naroze(r, sz, h1, n, kr) { kafel(r, sz, h1, TE, function (g) { var wy = r[3] / g.s / n; for (j = 0; j < n; j++) { var b = h1 - (j + 1) * wy, u = sz / 2 - (j % 2 ? 0 : kr); g.p(CI, -sz / 2, b - 0.25, u + 0.35, b + wy - 0.55); g.p(KR, -sz / 2, b + 0.25, u, b + wy - 0.15); g.p('rgba(255,255,255,.35)', -sz / 2, b + wy - 0.6, u, b + wy - 0.15); g.p('rgba(90,50,20,.3)', -sz / 2, b + 0.25, u, b + 0.65); } }); }
      naroze(T.naroze, 5.5, HP, 12, 1.5); naroze(T.naroze2, 5, PG, 8, 1.5);

      /* wieża: ćwiartka walca z wysokim oknem w osi i połówkami ślepych nisz na krawędziach */
      kafel(T.wieza, 36.9, W1, TE, function (g) {
        g.br(CI, 0.6, 4.8, 116.4, 149.2); g.br(KR, 0, 4.8, 117, 149.8); g.br(ST, 0, 4.1, 117.4, 149.1); x.save(); g.brama(x, 0, 3.5, 118, 148.5); x.clip(); szyba(g, -3.5, 118, 3.5, 148.5, 0.5); [[128, 6], [140, 7]].forEach(function (a) { g.p('rgba(190,214,230,.4)', -3, a[0], -0.7, a[0] + a[1] * 0.5); g.p('rgba(20,28,36,.4)', 0.8, a[0] - 3, 3, a[0] + 1); });
        g.p(ST, -0.5, 118, 0.5, 149); [[125.4, 0.5], [137.4, 0.5], [121.6, 0.2], [129.4, 0.2], [133.4, 0.2], [141.4, 0.2], [145.2, 0.2]].forEach(function (h) { g.p(ST, -3.5, h[0] - h[1], 3.5, h[0] + h[1]); }); x.restore(); g.p('#5f3d34', -5, 116.2, 5, 117);
        [-18.45, 18.45].forEach(function (u) { rel(function (k, d) { g.br(k, u + d, 4.2, 165.4 - d, 184.6 - d); }); g.br(TE, u, 3.4, 166.2, 183.8); g.br('rgba(70,20,10,.4)', u, 2.9, 167, 183); g.br('#e9d7ae', u + 0.35, 2.4, 167, 182.4); g.p('#5f3d34', u - 3, 166.4, u + 3, 167.2); }); g.p('rgba(40,12,6,.35)', -19, 184.6, 19, 187); g.p('rgba(40,12,6,.12)', -19, 181.5, 19, 184.6);
      });
      kafel(T.przypora, 16, 163.4, TE, function (g) { [[118.6, 130.6], [139.6, 151.8]].forEach(function (h) { g.br('rgba(60,16,8,.55)', 0, 3.1, h[0], h[1]); g.br('#ecdab2', 0.4, 2.6, h[0], h[1] - 0.6); g.p('#5f3d34', -3.6, h[0] - 0.9, 3.6, h[0]); }); });
      /* zegar: czarna tarcza, złote cyfry rzymskie i wskazówki, kremowa obręcz */
      (function (r) {
        var cx = r[0] + 49, cy = r[1] + 49, Z = '#e2be62'; function kr(k, a) { x.fillStyle = k; x.beginPath(); x.arc(cx, cy, a, 0, 7); x.fill(); } pr(TE, r[0], r[1], r[2], r[3]); kr(KR, 49); kr('#b39c70', 43.6); kr('#13201c', 42); x.save(); x.translate(cx, cy); x.fillStyle = Z; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 12px serif';
        ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach(function (c, n) { x.save(); x.rotate(n * PI / 6); x.fillText(c, 0, -31.5, 14); x.restore(); }); for (i = 0; i < 60; i++) { x.save(); x.rotate(i * PI / 30); x.fillRect(-0.6, -40.6, 1.2, i % 5 ? 2 : 3.4); x.restore(); } for (i = 0; i < 12; i++) { x.save(); x.rotate(i * PI / 6); x.beginPath(); x.moveTo(-1.8, 0); x.lineTo(0, -11); x.lineTo(1.8, 0); x.fill(); x.restore(); }
        [[302, 21, 3.2], [58, 34, 2.4]].forEach(function (z) { x.save(); x.rotate(z[0] * PI / 180); x.beginPath(); x.moveTo(-1.2, 5); x.lineTo(-z[2] / 2, -z[1] * 0.55); x.lineTo(-z[2], -z[1] * 0.68); x.lineTo(0, -z[1]); x.lineTo(z[2], -z[1] * 0.68); x.lineTo(z[2] / 2, -z[1] * 0.55); x.lineTo(1.2, 5); x.fill(); x.restore(); }); x.restore();
      })(T.zegar);
      /* oszklony taras: cztery różne szyby, stalowe słupki; dołem przez szkło widać jasne niebo */
      w(T.taras, function (a, b, sz, wy) { for (i = 0; i < 4; i++) { var X = a + i * 36; gra(X, b, 36, 32, ['#5f7288', '#7189a0', '#66798d', '#8097aa'][i], '#a7bccb'); gra(X, b + 32, 36, 34, '#dfeaf0', '#9fb4c2'); x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.moveTo(X + 5 + i * 3, b + 32); x.lineTo(X + 16 + i * 3, b); x.lineTo(X + 25 + i * 2, b); x.lineTo(X + 13 + i * 3, b + 32); x.fill(); pr('rgba(40,56,70,.55)', X + 6 + i * 4, b + 44, 11, 22); } for (i = 0; i <= 4; i++) pr('#3a4147', a + i * 36 - 2.6, b, 5.2, wy); pr('#3a4147', a, b, sz, 5); pr('#3a4147', a, b + 31, sz, 3.4); pr('#3a4147', a, b + wy - 4, sz, 4); });
      pr(KR, T.krem[0], T.krem[1], 22, 166); pr(TE, T.cegla[0], T.cegla[1], 22, 166);

      /* pawilon: okno w podwójnej opasce ze schodkowym kluczem, wyżej okulus; portal z łukiem */
      var TP = '#d6897c'; function gora(g) { rel(function (k, d) { g.p(k, -15, 36.2 - d * 0.6, 15, 37.4 - d * 0.6); }); g.p('rgba(40,12,6,.25)', -15, 48, 15, 49); }
      kafel(T.okP, 15.5, PH, TP, function (g) {
        oko(g, 43.2, 3.5, 2.7, 2.35); for (j = 0; j < 4; j++) g.p('rgba(120,120,120,.45)', -1.9, 41.8 + j * 0.8, 1.9, 42.1 + j * 0.8);
        rel(function (k, d) { g.p(k, d - 7.4, 16.6 - d, d - 6.75, 32.6 - d); g.p(k, d + 6.75, 16.6 - d, d + 7.4, 32.6 - d); g.p(k, d - 7.4, 31.9 - d, d + 7.4, 32.6 - d); g.p(k, d - 3, 32.6 - d, d + 3, 34.4 - d); g.p(k, d - 1.6, 34.4 - d, d + 1.6, 36.4 - d); g.p(k, d - 6.2, 9.9 - d, d + 6.2, 30.6 - d); }); g.p(TC, -5.5, 10.6, 5.5, 29.9); g.p(ST, -4.6, 11.6, 4.6, 28.8);
        [[-4.1, -0.55], [0.55, 4.1]].forEach(function (u) { szyba(g, u[0], 24.8, u[1], 28.3, 0.7); szyba(g, u[0], 12.2, u[1], 23.6, 0.9); [16, 19.8].forEach(function (h) { g.p(ST, u[0], h - 0.2, u[1], h + 0.2); }); }); g.p('#5f3d34', -5.4, 10.7, 5.4, 11.6); gora(g);
      });
      kafel(T.drzP, 22, PH, TP, function (g) {
        oko(g, 43.2, 2.4, 1.7, 1.35); rel(function (k, d) { g.luk(k, d, 28 - d, 6.6, 8.6, 0.78); g.p(k, d - 8.6, 26.8 - d, d + 8.6, 28 - d); g.p(k, d - 7.6, 3, d - 6, 27); g.p(k, d + 6, 3, d + 7.6, 27); g.w(k, [[d - 1.6, 36.4], [d + 1.6, 36.4], [d + 1.1, 32.6 - d], [d - 1.1, 32.6 - d]]); });
        g.p('#2f1912', -6, 3, 6, 26.8); g.p('#5b3526', -5.4, 3, 5.4, 26.2); g.p('#2f1912', -0.2, 3, 0.2, 26.2); [-4.9, 0.6].forEach(function (u) { [[4.4, 9.6], [10.6, 18], [19, 25.2]].forEach(function (h) { g.p('#7a4d38', u, h[0], u + 4.3, h[1]); g.p('#4b2a1d', u + 0.6, h[0] + 0.6, u + 3.7, h[1] - 0.6); }); }); g.p('#2c62a8', 8.4, 20, 10.4, 22.4); g.p('#ffffff', 8.8, 20.8, 10, 21.6); gora(g);
      });

      /* słup ogłoszeniowy, tablica z planem, tabliczka placu */
      [['#c8372a', '#fff2cf', 'KONCERT', 'NA PLACU'], ['#1f4f7a', '#ffe08a', 'WYSTAWA', 'W RATUSZU'], ['#f3b229', '#2a1c10', 'TARGI', 'STAROCI']].forEach(function (d, n) { var a = T.plakat[0] + n * 44, b = T.plakat[1]; pr('#e9e2d2', a, b, 44, 66); pr(d[0], a + 3, b + 3, 38, 60); pr('rgba(255,255,255,.16)', a + 6, b + 28, 32, 22); x.fillStyle = d[1]; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.font = 'bold 8px sans-serif'; x.fillText(d[2], a + 22, b + 14, 32); x.fillText(d[3], a + 22, b + 23, 32); x.beginPath(); x.arc(a + 22, b + 39, 7 + n, 0, 7); x.fill(); x.font = '6px sans-serif'; x.fillText('24 MAJA, 18:00', a + 22, b + 58, 32); });
      w(T.tablica, function (a, b, sz, wy) { pr('#23415f', a, b, sz, wy); pr('#eef1e6', a + 3, b + 14, sz - 6, wy - 17); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = 'bold 9px sans-serif'; x.fillText('CZĘSTOCHOWA', a + sz / 2, b + 10); pr('#e8c55a', a + 8, b + 32, 74, 5); pr('#e8c55a', a + 8, b + 41, 74, 5); [16, 40, 62].forEach(function (d) { pr('#cfd4c6', a + d, b + 18, 3, 38); }); pr('#7fae5a', a + 70, b + 24, 14, 26); pr('#c8372a', a + 42, b + 22, 6, 6); });
      w(T.napis, function (a, b, sz, wy) { pr('#1d3f7a', a, b, sz, wy); pr('#fff', a + 2, b + 2, sz - 4, 1.4); pr('#fff', a + 2, b + wy - 3.4, sz - 4, 1.4); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = 'bold 12px sans-serif'; x.fillText('pl. Biegańskiego', a + sz / 2, b + 17, sz - 8); });
      /* zieleń, woda, granit, deski */
      w(T.kwiaty, function (a, b, sz, wy) { pr('#47732f', a, b, sz, wy); for (i = 0; i < 430; i++) { x.fillStyle = K.l() < 0.4 ? ['#5f9440', '#35602a'][i % 2] : ['#e23b3b', '#ffd23a', '#ffffff', '#f07ab0', '#ff8a2a'][Math.floor((i * 7 % sz) / 34) % 5]; x.beginPath(); x.arc(a + K.l() * sz, b + K.l() * wy, K.z(1.4, 3), 0, 7); x.fill(); } });
      w(T.zywoplot, function (a, b, sz, wy) { pr('#3c6430', a, b, sz, wy); for (i = 0; i < 330; i++) { x.fillStyle = ['#5a8f40', '#2f5626', '#e58a2c', '#6ba04a', '#4a7a38'][i % 5]; x.fillRect(a + K.l() * sz, b + K.l() * wy, K.z(1.6, 4.4), K.z(1.6, 3.6)); } });
      w(T.wierzba, function (a, b, sz, wy) { pr('#6f8a3a', a, b, sz, wy); for (i = 0; i < 260; i++) { x.fillStyle = ['#8fae4a', '#55702c', '#a9c060', '#7b983e'][i % 4]; x.fillRect(a + K.l() * sz, b - 6 + K.l() * wy, K.z(0.8, 2), K.z(6, 15)); } });
      w(T.woda, function (a, b, sz, wy) { pr('#5fb0c8', a, b, sz, wy); for (i = 0; i < 90; i++) { x.strokeStyle = i % 2 ? 'rgba(255,255,255,.45)' : 'rgba(20,80,110,.35)'; x.lineWidth = K.z(0.8, 2); x.beginPath(); var A = a + K.l() * sz, D = b + K.l() * wy; x.moveTo(A, D); x.quadraticCurveTo(A + 6, D + K.z(-4, 4), A + K.z(9, 16), D); x.stroke(); } });
      w(T.granit, function (a, b, sz, wy) { pr('#d6d2ca', a, b, sz, wy); for (i = 0; i < 700; i++) { x.fillStyle = ['rgba(60,55,50,.35)', 'rgba(255,255,255,.5)', 'rgba(150,130,110,.3)'][i % 3]; x.fillRect(a + K.l() * sz, b + K.l() * wy, 1.5, 1.5); } });
      w(T.deski, function (a, b, sz, wy) { pr('#a8703c', a, b, sz, wy); for (i = 0; i < 5; i++) { pr('rgba(40,20,5,.65)', a, b + i * 8 + 6.4, sz, 1.6); pr('rgba(255,225,170,.25)', a, b + i * 8, sz, 1.2); } });

      /* noc: żółte reflektory na murach, ciemniejsza wieża, okna, jarzący się taras */
      e.save(); e.beginPath(); e.rect(0, 0, 512, 512); e.clip(); e.drawImage(x.canvas, m.px, m.py, 512, 512, 0, 0, 512, 512); e.globalCompositeOperation = 'multiply';
      function lit(r, k0, k1) { var g = e.createLinearGradient(0, r[1], 0, r[1] + r[3]); g.addColorStop(0, k0); g.addColorStop(1, k1); e.fillStyle = g; e.fillRect(r[0], r[1], r[2], r[3]); }
      lit([0, 0, 298, 138], '#a87c3a', '#eec262'); lit([0, 138, 298, 112], '#94682e', '#c09044'); lit([278, 138, 20, 112], '#c89a4c', '#f0c866'); lit([0, 250, 298, 28], '#86602c', '#a07438'); lit(T.wieza, '#4c3216', '#7a5226'); lit(T.przypora, '#4c3216', '#74502a'); lit(T.zegar, '#a8843e', '#a8843e'); lit([460, 0, 52, 168], '#5c401c', '#f4cc68'); lit([0, 278, 130, 156], '#8a6430', '#c89a4c');
      lit([410, 166, 2, 104], '#000', '#000'); lit([298, 240, 112, 38], '#000', '#000'); lit([130, 278, 382, 180], '#15110c', '#15110c'); lit([0, 434, 206, 26], '#000', '#000'); lit([0, 458, 512, 54], '#0c0c08', '#0c0c08');
      e.globalCompositeOperation = 'source-over'; szyby.forEach(function (s) { var g = e.createLinearGradient(0, s[1], 0, s[1] + s[3]), M = Math.min(1, s[4]); e.fillStyle = '#0a0806'; g.addColorStop(0, 'rgba(255,214,140,' + M + ')'); g.addColorStop(1, 'rgba(206,132,60,' + M + ')'); if (s[4] < 1) { e.save(); e.globalAlpha = 0.72; e.fillRect(s[0], s[1], s[2], s[3]); e.restore(); } e.fillStyle = s[4] > 1 ? '#fff3cf' : g; e.fillRect(s[0], s[1], s[2], s[3]); });
      (function (r) { var g = e.createLinearGradient(0, r[1], 0, r[1] + r[3]); g.addColorStop(0, '#fff0c0'); g.addColorStop(0.5, '#f0cc80'); g.addColorStop(1, '#b98f4c'); e.fillStyle = g; e.fillRect(r[0], r[1], r[2], r[3]); e.fillStyle = '#2a2114'; for (i = 0; i <= 4; i++) e.fillRect(r[0] + i * 36 - 2.6, r[1], 5.2, r[3]); e.fillRect(r[0], r[1] + 31, r[2], 3.4); e.fillStyle = 'rgba(90,60,20,.5)'; for (i = 0; i < 4; i++) e.fillRect(r[0] + 6 + i * 40, r[1] + 44, 11, 22); })(T.taras);
      e.globalCompositeOperation = 'lighter'; e.fillStyle = '#16323a'; e.fillRect(T.woda[0], T.woda[1], 84, 84); e.fillStyle = '#4a3414'; e.fillRect(T.plakat[0], T.plakat[1], 132, 66); e.restore();
    },

    rysuj: function (R) {
      var S = m.T, BI = [1, 1, 1], KRE = '#ffffff', BL = '#8f98a1', ZE = '#26282b', ZT = '#3b4147', KA = '#cfc9be', KR = R.KRAW, i, j, o;
      function tx(r) { return R.tx(r[0], r[1], r[2], r[3]); }
      function lata(r, t) { return R.tx(r[0] + 8, r[1] + r[3] * (1 - t) - 3, 4, 3); }    // punkt gładkiej łatki; t: 0 dół (nocą jasno), 1 góra (ciemniej)
      var JAS = lata(T.krem, 0.3), JAD = lata(T.krem, 0.7), CEG = lata(T.cegla, 0.75), CEJ = lata(T.cegla, 0.35), GRA = tx(T.granit), DES = tx(T.deski), BIA = [0.25, 1 - 0.5 / 16, 0.25, 1 - 0.5 / 16];
      function sr(uv) { return [(uv[0] + uv[2]) / 2, (uv[1] + uv[3]) / 2]; }
      function kl(k) { return typeof k === 'string' ? R.rgb(k) : k; }
      /* trójkąt z własnymi normalnymi i uv; sam ustawia się przodem do normalnych */
      function tr(a, b, c, na, nb, nc, kol, ua, ub, uc) {
        var ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx], s;
        if (n[0] * (na[0] + nb[0] + nc[0]) + n[1] * (na[1] + nb[1] + nc[1]) + n[2] * (na[2] + nb[2] + nc[2]) < 0) { s = b; b = c; c = s; s = nb; nb = nc; nc = s; s = ub; ub = uc; uc = s; }
        [[a, na, ua], [b, nb, ub], [c, nc, uc]].forEach(function (w) { var l = Math.hypot(w[1][0], w[1][1], w[1][2]) || 1; S.p.push(w[0][0], w[0][1], w[0][2]); S.n.push(w[1][0] / l, w[1][1] / l, w[1][2] / l); S.c.push(kol[0], kol[1], kol[2]); S.u.push(w[2][0], w[2][1]); });
      }
      /* czworokąt przez tr(): a dół-lewo, b dół-prawo, c góra-prawo, d góra-lewo; nb = normalna na prawej krawędzi, gdy inna niż na lewej */
      function q4(a, b, c, d, n, kol, uv, nb) { kol = kl(kol); uv = uv || BIA; nb = nb || n; tr(a, b, c, n, nb, nb, kol, [uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]]); tr(a, c, d, n, nb, n, kol, [uv[0], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]); }
      /* prostopadłościan z łatką tekstury na bokach */
      function bryla(x, y, h, w, d, g, k, uv, kd, bezGory) { var a = x, b = x + w, c = y, f = y + d, z = h + g; R.quad([a, h, f], [b, h, f], [b, z, f], [a, z, f], [0, 0, 1], k, uv); R.quad([b, h, c], [a, h, c], [a, z, c], [b, z, c], [0, 0, -1], k, uv); R.quad([a, h, c], [a, h, f], [a, z, f], [a, z, c], [-1, 0, 0], k, uv); R.quad([b, h, f], [b, h, c], [b, z, c], [b, z, f], [1, 0, 0], k, uv); if (!bezGory) R.quad([a, z, c], [b, z, c], [b, z, f], [a, z, f], [0, 1, 0], kd || k, uv); }
      /* obrys przesunięty o o na zewnątrz (kąty proste) i listwa: profil [[wysokość, wysunięcie], …] prowadzony wokół obrysu */
      function normalne(pkt) { var n = pkt.length; return pkt.map(function (a, i) { var b = pkt[(i + 1) % n], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; }); }
      function odsun(pkt, o) { var no = normalne(pkt), n = pkt.length; return pkt.map(function (p, i) { var a = no[(i + n - 1) % n], b = no[i]; return [p[0] + (a[0] + b[0]) * o, p[1] + (a[1] + b[1]) * o]; }); }
      function listwa(pkt, prof, kol, uv) { var n = pkt.length, no = normalne(pkt), w = prof.map(function (a) { return odsun(pkt, a[1]); }), i, j; for (j = 0; j < prof.length - 1; j++) for (i = 0; i < n; i++) { var A = prof[j], B = prof[j + 1], a = w[j][i], b = w[j][(i + 1) % n], c = w[j + 1][(i + 1) % n], d = w[j + 1][i]; q4([a[0], A[0], a[1]], [b[0], A[0], b[1]], [c[0], B[0], c[1]], [d[0], B[0], d[1]], [no[i][0] * (B[0] - A[0]), B[0] - A[0] < 0.25 ? A[1] - B[1] : Math.max(0, A[1] - B[1]), no[i][1] * (B[0] - A[0])], Array.isArray(kol) ? kol[j % kol.length] : kol, uv); } }
      /* wycinek o szerokości sz jednostek pośrodku odcinka a→b (z lewej na prawo, patrząc z zewnątrz): za wąski przedłuża swoją krawędź, za szeroki przycina */
      function kafel(ax, ay, bx, by, h0, h1, r, sz) {
        var L = Math.hypot(bx - ax, by - ay), dx = (bx - ax) / L, dy = (by - ay) / L, n = [-dy, 0, dx], s = r[2] / sz; function pas(a, b, w) { R.quad([ax + dx * a, h0, ay + dy * a], [ax + dx * b, h0, ay + dy * b], [ax + dx * b, h1, ay + dy * b], [ax + dx * a, h1, ay + dy * a], n, BI, R.tx(w[0], w[1], w[2], w[3])); }
        if (L <= sz) return pas(0, L, [r[0] + (r[2] - L * s) / 2, r[1], L * s, r[3]]); var g = (L - sz) / 2; pas(0, g, [r[0] + 1, r[1], 2, r[3]]); pas(g, L - g, r); pas(L - g, L, [r[0] + r[2] - 3, r[1], 2, r[3]]);
      }
      /* kulista bryła i rurka o gładkich normalnych: rzeźby, gałki, wygięte ramiona */
      function kula(x, y, h, rx, ry, rh, kol, kat, n, w, uv) { kol = kl(kol); n = n || 8; w = w || 5; kat = kat || 0; var c = Math.cos(kat), s = Math.sin(kat), U = sr(uv || BIA); function P(i, j) { var a = i / n * 2 * PI, b = -PI / 2 + j / w * PI, X = Math.cos(a) * Math.cos(b), Y = Math.sin(a) * Math.cos(b), Z = Math.sin(b); return [[x + X * rx * c - Y * ry * s, h + Z * rh, y + X * rx * s + Y * ry * c], [X / rx * c - Y / ry * s, Z / rh, X / rx * s + Y / ry * c]]; } for (var i = 0; i < n; i++) for (var j = 0; j < w; j++) { var a = P(i, j), b = P(i + 1, j), d = P(i + 1, j + 1), e = P(i, j + 1); if (j) tr(a[0], b[0], d[0], a[1], b[1], d[1], kol, U, U, U); if (j < w - 1) tr(a[0], d[0], e[0], a[1], d[1], e[1], kol, U, U, U); } }
      function rura(a, b, r0, r1, kol, n, gora) { kol = kl(kol); n = n || 5; var d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]), p, g, i, U = [0.25, 1 - 0.5 / 16]; d = d.map(function (v) { return v / l; }); p = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [-d[2], 0, d[0]]; l = Math.hypot(p[0], p[1], p[2]); p = p.map(function (v) { return v / l; }); g = [d[1] * p[2] - d[2] * p[1], d[2] * p[0] - d[0] * p[2], d[0] * p[1] - d[1] * p[0]]; function N(i) { var t = i / n * 2 * PI, c = Math.cos(t), s = Math.sin(t); return [p[0] * c + g[0] * s, p[1] * c + g[1] * s, p[2] * c + g[2] * s]; } function P(q, m, r) { return [q[0] + m[0] * r, q[1] + m[1] * r, q[2] + m[2] * r]; } for (i = 0; i < n; i++) { var u = N(i), v = N(i + 1), k = S.n.length; tr(P(a, u, r0), P(a, v, r0), P(b, v, r1), u, v, v, kol, U, U, U); tr(P(a, u, r0), P(b, v, r1), P(b, u, r1), u, v, u, kol, U, U, U); if (gora) for (; k < S.n.length; k += 3) { S.n[k] = 0; S.n[k + 1] = 1; S.n[k + 2] = 0; } } }
      /* płaska taśma szerokości g między dwoma punktami, widoczna z obu stron; n = w którą stronę patrzy: pręty krat i balustrad */
      function tasma(a, b, g, n, k) { var d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [d[1] * n[2] - d[2] * n[1], d[2] * n[0] - d[0] * n[2], d[0] * n[1] - d[1] * n[0]], l = Math.hypot(w[0], w[1], w[2]) / g * 2; w = w.map(function (v) { return v / l; }); function P(p, z) { return [p[0] + w[0] * z, p[1] + w[1] * z, p[2] + w[2] * z]; } [1, -1].forEach(function (z) { q4(P(a, -1), P(a, 1), P(b, 1), P(b, -1), [n[0] * z, n[1] * z, n[2] * z], k); }); }
      R.wlasne();

      /* ---------- ratusz: obrys od lewego narożnika frontu, z lewej na prawo, dookoła ---------- */
      var x0 = X0 + RX, x1 = X1 - RX, OB = [[X0, Y1], [x0, Y1], [x0, Y1 - WN], [x1, Y1 - WN], [x1, Y1], [X1, Y1], [X1, U1], [X1 - WB, U1], [X1 - WB, U2], [X1, U2], [X1, U3], [X1 - WB, U3], [X1 - WB, U4], [X1, U4],
        [X1, Y0], [x1, Y0], [x1, Y0 + WN], [x0, Y0 + WN], [x0, Y0], [X0, Y0], [X0, U4], [X0 + WB, U4], [X0 + WB, U3], [X0, U3], [X0, U2], [X0 + WB, U2], [X0 + WB, U1], [X0, U1]];
      var OK = [T.parter, T.pietro, T.okoM], SL = [T.slepyP, T.slepy, T.okoM], RY = [T.parter, T.pietro, T.okoD], SR = [T.drzwi, T.balkon, T.okoM];
      var OSIE = { 0: [RY], 2: [OK, SR, OK], 4: [RY], 5: [SL], 7: [OK, OK], 9: [OK, OK], 11: [OK, OK], 13: [OK], 14: [RY], 16: [OK, OK, OK], 18: [RY], 19: [OK], 21: [OK, OK], 23: [OK, OK], 25: [OK, OK], 27: [SL] };
      function konsola(x, y, n, sz, h0, h1, d0, d1) { var t = [-n[1], n[0]], s = sz / 2; function P(l, d, h) { return [x + t[0] * l + n[0] * d, h, y + t[1] * l + n[1] * d]; } q4(P(s, d0, h0), P(-s, d0, h0), P(-s, d1, h1), P(s, d1, h1), [n[0], 0, n[1]], KRE, JAS); [1, -1].forEach(function (z) { q4(P(z * s, 0, h0), P(z * s, d0, h0), P(z * s, d1, h1), P(z * s, 0, h1), [t[0] * z, 0, t[1] * z], '#e6dfcf', JAD); }); q4(P(s, 0, h0), P(-s, 0, h0), P(-s, d0, h0), P(s, d0, h0), [0, -1, 0], '#c9b99a', JAD); }
      OB.forEach(function (a, n) {
        var b = OB[(n + 1) % OB.length], O = OSIE[n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dy = (b[1] - a[1]) / L, nn = [-dy, dx], ryz = O && (O.length === 1 || n === 9 || n === 23), i;
        function P(s) { return [a[0] + dx * s, a[1] + dy * s]; }
        if (!O) { [[T.parter, HC, HP], [T.pietro, HI, HK], [T.okoM, HA, HB]].forEach(function (t) { R.quad([a[0], t[1], a[1]], [b[0], t[1], b[1]], [b[0], t[2], b[1]], [a[0], t[2], a[1]], [nn[0], 0, nn[1]], BI, R.tx(t[0][0] + 1, t[0][1], 2, t[0][3])); }); return; }
        O.forEach(function (o, i) { var c = P(L * i / O.length), d = P(L * (i + 1) / O.length); kafel(c[0], c[1], d[0], d[1], HC, HP, o[0], 28); kafel(c[0], c[1], d[0], d[1], HI, HK, o[1], 28); kafel(c[0], c[1], d[0], d[1], HA, HB, o[2], 28); });
        if (ryz) [0, 1].forEach(function (z) { var c = P(z ? L - 5.5 : 0), d = P(z ? L : 5.5), u = tx(T.naroze), f = 0.45; if (z) u = [u[2], u[1], u[0], u[3]]; R.quad([c[0] + nn[0] * f, HC, c[1] + nn[1] * f], [d[0] + nn[0] * f, HC, d[1] + nn[1] * f], [d[0] + nn[0] * f, HP, d[1] + nn[1] * f], [c[0] + nn[0] * f, HP, c[1] + nn[1] * f], [nn[0], 0, nn[1]], BI, u); });
        if (ryz || n === 2 || n === 16) { var k = Math.round(L / 9.2), g = L - 2.8; for (i = 0; i <= k; i++) { var c = P(1.4 + g * i / k); konsola(c[0], c[1], nn, 2.8, HK - 4.9, HK + 0.3, 1.2, 3); } }
      });
      listwa(OB, [[0, 1.3], [HC - 0.9, 1.3], [HC, 0.1]], '#cbb893', GRA);
      listwa(OB, [[HP, 0.1], [HP + 0.4, 1.1], [HP + 1.3, 1.3], [HP + 1.6, 2.2], [HI - 0.5, 2.4], [HI, 0.1]], [KRE, KRE, KRE, KRE, '#8d6f64'], JAS);
      listwa(OB, [[HK, 0.2], [HK + 0.4, 1.5], [HK + 1.2, 1.8], [HK + 1.5, 3.2], [HK + 2.8, 3.7], [HK + 3.2, 3.7], [HA, 0.1]], [KRE, KRE, '#e8dfcc', KRE, KRE, '#7a6660'], JAS);
      listwa(OB, [[HB, 0.1], [HB + 0.5, 1], [HB + 1.4, 1.2], [HB + 1.7, 2.3], [HB + 3.2, 2.7]], KRE, JAS); listwa(OB, [[HB + 3.2, 2.7], [HB + 3.3, 3.4], [HD, 3.4]], '#565c63');
      [[x0 + 1.3, Y1 - WN + 1], [x1 - 1.3, Y1 - WN + 1], [X0 + 1.4 - WB, U1 - 1], [X1 + WB - 1.4 - 2 * WB + 1.2, U1 - 1]].forEach(function (a, i) { if (i < 2) R.walec(a[0], a[1], HC, 0.55, 0.55, HK - HC, 5, '#5b4540'); });

      /* dach: niska blacha na rąbek, cztery połacie; kominy z tyłu */
      function blacha(pkt, f, os, n, k) {
        var U = R.pas(R.PAS.miedz, 1), du = (U[2] - U[0]) * 3.2, od = Math.min.apply(null, pkt.map(function (a) { return a[os]; })), vv = (U[1] + U[3]) / 2, u = pkt.map(function (a) { return [0.004 + (a[os] - od) * du, vv]; }), P = pkt.map(function (a) { return [a[0], f(a[0], a[1]), a[1]]; }); k = kl(k);
        THREE.ShapeUtils.triangulateShape(pkt.map(function (a) { return new THREE.Vector2(a[0], a[1]); }), []).forEach(function (t) { tr(P[t[0]], P[t[1]], P[t[2]], n, n, n, k, u[t[0]], u[t[1]], u[t[2]]); });
      }
      var GO = odsun(OB, 3.4), po = (X1 - X0) / 2 + 3.4, nd = 0.175, K0 = [CX, Y1 + 3.4 - po], K1 = [CX, Y0 - 3.4 + po]; function wys(a, b) { return HD + nd * Math.max(0, Math.min(a - X0 + 3.4, X1 + 3.4 - a, b - Y0 + 3.4, Y1 + 3.4 - b)); }
      blacha(GO.slice(0, 6).concat([K0]), wys, 0, [0, 1, 0.25], BL); blacha(GO.slice(5, 15).concat([K1, K0]), wys, 1, [0.25, 1, 0], BL); blacha(GO.slice(14, 20).concat([K1]), wys, 0, [0, 1, -0.25], BL); blacha(GO.slice(19).concat([GO[0], K0, K1]), wys, 1, [-0.25, 1, 0], BL);
      [[CX - 36, 2478], [CX + 28, 2486], [CX - 30, 2438], [CX + 26, 2442]].forEach(function (a) { var h = wys(a[0], a[1]) - 1; bryla(a[0], a[1], h, 7, 9, 9, '#f0e8d8', JAD); bryla(a[0] - 0.7, a[1] - 0.7, h + 9, 8.4, 10.4, 1.4, '#8a8784', BIA, '#4a4644'); });

      /* ---------- wieża ---------- */
      function W(a, r, h) { return [CX + Math.cos(a) * r, h, WY + Math.sin(a) * r]; }
      function N(a) { return [Math.cos(a), 0, Math.sin(a)]; }
      for (i = 0; i < 4; i++) for (j = 0; j < 9; j++) { o = i * PI / 2 + PI / 4 - j * PI / 18; var oo = o - PI / 18; q4(W(o, RW, W0), W(oo, RW, W0), W(oo, RW, W1 + 0.6), W(o, RW, W1 + 0.6), N(o), BI, R.tx(T.wieza[0] + 112 * j / 9, T.wieza[1], 112 / 9, 240), N(oo)); }
      /* przypory na przekątnych: dwie ślepe nisze, stromy szczyt nakryty blachą */
      for (i = 0; i < 4; i++) (function (a) {
        var n = N(a), t = [-n[2], n[0]], z = tx(T.przypora), du = (z[2] - z[0]) / 2, uo = (z[0] + z[2]) / 2, h1 = 147, h2 = 163.4, B = '#6f777f'; function P(l, d, h) { return [CX + n[0] * d + t[0] * l, h, WY + n[2] * d + t[1] * l]; } function v(h) { return z[1] + (z[3] - z[1]) * (h - W0) / (h2 - W0); }
        q4(P(8, 29, W0), P(-8, 29, W0), P(-8, 29, h1), P(8, 29, h1), n, BI, [z[0], v(W0), z[2], v(h1)]); tr(P(8, 29, h1), P(-8, 29, h1), P(0, 29, h2), n, n, n, BI, [uo - du, v(h1)], [uo + du, v(h1)], [uo, v(h2)]);
        [1, -1].forEach(function (s) { var g = [t[0] * s, 0, t[1] * s], d = [t[0] * s * 16.4, 8, t[1] * s * 16.4]; q4(P(8 * s, 20.6, W0), P(8 * s, 29, W0), P(8 * s, 29, h1), P(8 * s, 20.6, h1), g, KRE, CEG); q4(P(8.4 * s, 20, h1 - 0.7), P(8.4 * s, 29.4, h1 - 0.7), P(0, 29.4, h2 + 0.5), P(0, 21, h2 + 0.5), d, B, BIA); q4(P(8.4 * s, 29.4, h1 - 1.6), P(8.4 * s, 29.4, h1 - 0.7), P(0, 29.4, h2 + 0.5), P(0, 29.4, h2 - 0.7), n, '#5c646c', BIA); q4(P(8.4 * s, 20, h1 - 1.6), P(8.4 * s, 29.4, h1 - 1.6), P(8.4 * s, 29.4, h1 - 0.7), P(8.4 * s, 20, h1 - 0.7), g, '#5c646c', BIA); });
      })(PI / 4 + i * PI / 2);
      for (i = 0; i < 16; i++) { o = PI / 2 + i * PI / 8; konsola(CX + Math.cos(o) * (RW - 0.2), WY + Math.sin(o) * (RW - 0.2), [Math.cos(o), Math.sin(o)], 2.4, W1 - 3.4, W1 + 1.4, 1, 2.6); }
      R.profil(CX, WY, [[W1, RW], [W1 + 0.6, RW + 1.2], [W1 + 1.6, RW + 1.5], [W1 + 2, RW + 2.8], [W1 + 4.4, RW + 3.5], [WT, RW + 3.5], [WT + 0.4, RW + 2.6], [WT + 0.4, 21]], 32, [KRE, KRE, '#e8dfcc', KRE, KRE, KRE, '#8e8a84'], 0, 0, lata(T.krem, 0.55));
      /* zegar z trzech stron */
      [PI / 2, PI, 0].forEach(function (a) {
        var c = Math.cos(a), s = Math.sin(a), rr = 7.9, r1 = RW + 0.7, hh = 176, n = 24, u = T.zegar, cu = R.tx(u[0], u[1], u[2], u[3]), uu = (cu[0] + cu[2]) / 2, vv = (cu[1] + cu[3]) / 2, du = (cu[2] - cu[0]) / 2, dv = (cu[3] - cu[1]) / 2, M = [c, 0, s];
        function P(t, r, d) { return [CX + c * d + s * Math.cos(t) * r, hh + Math.sin(t) * r, WY + s * d - c * Math.cos(t) * r]; } for (var i = 0; i < n; i++) { var t = i / n * 2 * PI, w = (i + 1) / n * 2 * PI; tr(P(0, 0, r1), P(t, rr, r1), P(w, rr, r1), M, M, M, BI, [uu, vv], [uu + Math.cos(t) * du, vv + Math.sin(t) * dv], [uu + Math.cos(w) * du, vv + Math.sin(w) * dv]); q4(P(t, rr, RW - 1.8), P(w, rr, RW - 1.8), P(w, rr, r1), P(t, rr, r1), [s * Math.cos((t + w) / 2), Math.sin((t + w) / 2), -c * Math.cos((t + w) / 2)], KRE, JAD); }
      });
      /* oszklony taras: szesnaście szyb, balustrada z krzyżami, niski dach z szerokim okapem i maszt */
      var G1 = WT + 17; for (i = 0; i < 16; i++) {
        o = PI / 2 + i * PI / 8; var c2 = o + PI / 8, me = N(o + PI / 16), rb = 25.2; R.quad(W(c2, 22.4, WT), W(o, 22.4, WT), W(o, 22.4, G1), W(c2, 22.4, G1), me, BI, R.tx(T.taras[0] + (i * 3 % 4) * 36, T.taras[1], 36, 66));
        [[0.9, 0.42], [8.2, 0.6]].forEach(function (g) { tasma(W(o, rb, WT + g[0]), W(c2, rb, WT + g[0]), g[1], me, ZT); }); tasma(W(o, rb, WT + 0.9), W(c2, rb, WT + 8.2), 0.36, me, ZT); tasma(W(c2, rb, WT + 0.9), W(o, rb, WT + 8.2), 0.36, me, ZT); R.walec(W(o, rb, 0)[0], W(o, rb, 0)[2], WT, 0.36, 0.36, 8.6, 4, ZT);
      }
      R.profil(CX, WY, [[G1 - 0.4, 22.2], [G1 - 0.4, 26.2], [G1 + 1.4, 26.4], [G1 + 6.6, 8.6], [G1 + 7.2, 8.2], [G1 + 11.4, 0.5]], 16, ['#2d3237', '#454c53', '#828b94', '#5d656d', '#78818a']); R.walec(CX, WY, G1 + 11, 0.7, 0.45, 26, 5, '#d9dde0'); kula(CX, WY, G1 + 37.4, 1.1, 1.1, 1.1, '#e8c55a', 0, 6, 4);
      var MIASTO = [['#ffffff', 0, 0.42], ['#ffd23c', 0.42, 0.58], ['#56aee2', 0.58, 1]], PL = [['#ffffff', 0, 0.5], ['#d8203a', 0.5, 1]];
      function flaga(x, y, h, dl, wy, pasy) { var n = 4, i; for (i = 0; i < n; i++) { var a = i / n, b = (i + 1) / n; pasy.forEach(function (k) { function P(t, g) { return [x + 0.8 + t * dl, h - g * wy - t * t * 2.4, y + Math.sin(t * 5.2) * 1.5 * t]; } [1, -1].forEach(function (s) { q4(P(a, k[2]), P(b, k[2]), P(b, k[1]), P(a, k[1]), [0.2, 0.25, s], k[0]); }); }); } }
      flaga(CX, WY, G1 + 36, 18, 11.5, MIASTO);

      /* balkon na całej szerokości trzech osi, żelazna krata */
      var bx = CX - 43, by = Y1 - WN, bg = Y1 + 6, bh = HI - 0.4; bryla(bx + 1, by, HP - 1, 84, bg - by - 1, 1.6, '#e8dfcc', JAS); bryla(bx, by, HP + 0.4, 86, bg - by, bh - HP - 0.4, KRE, JAS, '#a79c8c'); R.quad([bx + 1, HP - 1, by], [bx + 85, HP - 1, by], [bx + 85, HP - 1, bg - 1], [bx + 1, HP - 1, bg - 1], [0, -1, 0], '#7d5a4e', JAD);
      /* krata od a do b: pochwyt, dwa pasy, pręty co s jednostek, między nimi ozdobne ukośniki */
      function krata(ax, ay, bx, by2, h0, h1, wy, s, ozd) { var L = Math.hypot(bx - ax, by2 - ay), k = Math.max(1, Math.round(L / s)), n = [-(by2 - ay) / L, 0, (bx - ax) / L], i; function P(t, g) { return [ax + (bx - ax) * t, h0 + (h1 - h0) * t + g, ay + (by2 - ay) * t]; } [[wy, 0.9], [wy * 0.74, 0.35], [wy * 0.24, 0.35], [0.5, 0.5]].forEach(function (g) { tasma(P(0, g[0]), P(1, g[0]), g[1], n, ZE); }); for (i = 0; i <= k; i++) { tasma(P(i / k, 0), P(i / k, wy), i % 6 ? 0.42 : 0.8, n, ZE); if (ozd && i < k) { var u = i % 2 ? 1 : 0; tasma(P((i + u) / k, wy * 0.24), P((i + 1 - u) / k, wy * 0.74), 0.38, n, ZE); } } }
      krata(bx + 0.5, bg - 0.6, bx + 85.5, bg - 0.6, bh, bh, 9.4, 2.1, 1); krata(bx + 0.5, Y1, bx + 0.5, bg - 0.6, bh, bh, 9.4, 2, 1); krata(bx + 85.5, bg - 0.6, bx + 85.5, Y1, bh, bh, 9.4, 2, 1);
      /* schody z lewej i od frontu, z prawej podjazd z barierką */
      for (i = 0; i < 4; i++) bryla(CX - 20 + i * 3, by, KR, 32 - i * 3, WN + 14 - i * 3, (i + 1) * 0.9, KA, GRA); krata(CX - 9, Y1 + 13, CX - 9, Y1 + 1, KR + 1, HC, 7, 3);
      (function () { var a = CX + 12, b = CX + 74, y = Y1 + 1.4, z = Y1 + 11.4, h = HC, g = KR + 0.3, D = '#a49b8d'; R.quad([a, 0, z], [b, 0, z], [b, g, z], [a, h, z], [0, 0, 1], D, GRA); R.quad([a, h, y], [a, h, z], [b, g, z], [b, g, y], [0, 1, 0], KA, GRA); R.quad([a, 0, y], [a, 0, z], [a, h, z], [a, h, y], [-1, 0, 0], D, GRA); krata(a + 0.5, z - 0.5, b, z - 0.5, h, g, 8, 2.6); krata(a + 0.5, y + 0.5, b, y + 0.5, h, g, 8, 6); })();

      /* ---------- pawilon dawnego odwachu ---------- */
      (function () {
        var OP = [[PX0, PY1], [PX1, PY1], [PX1, PY0], [PX0, PY0]], c = (PX0 + PX1) / 2, i, GP = odsun(OP, 3), pp = (PX1 - PX0) / 2 + 3, H = PH + 1.6, A = [c, PY1 + 3 - pp], B = [c, PY0 - 3 + pp], u = tx(T.naroze2);
        function f(a, b) { return H + 0.33 * Math.max(0, Math.min(a - PX0 + 3, PX1 + 3 - a, b - PY0 + 3, PY1 + 3 - b)); }
        [[PX0, 5], [PX0 + 5, 15.5], [PX0 + 20.5, 15.5], [PX0 + 36, 22], [PX0 + 58, 15.5], [PX0 + 73.5, 15.5], [PX0 + 89, 5]].forEach(function (a) { if (a[1] === 5) R.quad([a[0], PC, PY1], [a[0] + 5, PC, PY1], [a[0] + 5, PH, PY1], [a[0], PH, PY1], [0, 0, 1], BI, R.tx(T.okP[0] + 0.5, T.okP[1], 2, T.okP[3])); else kafel(a[0], PY1, a[0] + a[1], PY1, PC, PH, a[1] === 22 ? T.drzP : T.okP, a[1]); });
        for (i = 0; i < 5; i++) kafel(PX1 - i * 18.8, PY0, PX1 - (i + 1) * 18.8, PY0, PC, PH, T.okP, 15.5); for (i = 0; i < 9; i++) { var d = (PY1 - PY0) / 9; kafel(PX1, PY1 - i * d, PX1, PY1 - (i + 1) * d, PC, PH, T.okP, 15.5); kafel(PX0, PY0 + i * d, PX0, PY0 + (i + 1) * d, PC, PH, T.okP, 15.5); }
        OP.forEach(function (a, i) { var b = OP[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dy = (b[1] - a[1]) / L; [0, L - 5].forEach(function (s) { var x = a[0] + dx * s - dy * 0.4, y = a[1] + dy * s + dx * 0.4; R.quad([x, PC, y], [x + dx * 5, PC, y + dy * 5], [x + dx * 5, PG - 0.6, y + dy * 5], [x, PG - 0.6, y], [-dy, 0, dx], BI, s ? [u[2], u[1], u[0], u[3]] : u); }); });
        listwa(OP, [[0, 1], [PC - 0.6, 1], [PC, 0.1]], '#cbb893', GRA); listwa(OP, [[PG - 0.8, 0.1], [PG - 0.5, 1], [PG + 0.4, 1.3], [PG + 0.7, 0.1]], [KRE, KRE, '#8d6f64'], JAS); listwa(OP, [[PH - 1.4, 0.1], [PH - 1, 1], [PH, 1.3], [PH + 0.2, 2.3]], KRE, JAS); listwa(OP, [[PH + 0.2, 2.3], [PH + 0.3, 3], [H, 3]], '#565c63');
        blacha([GP[0], GP[1], A], f, 0, [0, 1, 0.33], '#a3adb6'); blacha([GP[1], GP[2], B, A], f, 1, [0.33, 1, 0], '#a3adb6'); blacha([GP[2], GP[3], B], f, 0, [0, 1, -0.33], '#a3adb6'); blacha([GP[3], GP[0], A, B], f, 1, [-0.33, 1, 0], '#a3adb6');
        q4([c - 6, f(c, A[1] + 15) + 1.2, A[1] + 15], [c + 6, f(c, A[1] + 15) + 1.2, A[1] + 15], [c + 6, f(c, A[1] + 5) + 1.2, A[1] + 5], [c - 6, f(c, A[1] + 5) + 1.2, A[1] + 5], [0, 1, 0.33], '#c4d2dc'); bryla(c - 6, A[1] + 15, f(c, A[1] + 15) - 0.6, 12, 0.4, 1.8, '#4b5057');
        bryla(c - 9, PY1, KR, 18, 5, 1.2, KA, GRA); [[PX0 + 0.8, PY1 + 0.9], [PX1 - 0.8, PY1 + 0.9]].forEach(function (a) { R.walec(a[0], a[1], KR, 0.5, 0.5, PH - 1, 5, '#5b4540'); });
      })();

      /* ---------- nawierzchnie: jasny granit w polach, ciemniejsze pasy w osi narożników ratusza ---------- */
      var jas = '#d9d3c7', cie = '#9f9a91'; R.ziemia(q.x, q.y, q.x2, q.y2, KR + 0.3, jas, R.PLYTY); R.ziemia(p.x, p.y, p.x2, p.y2, KR + 0.3, jas, R.PLYTY);
      [q, p].forEach(function (k) { var A = k === q ? PY1 - 6 : k.y; [9918, 10042, 10106, 10200].forEach(function (a) { if (k === p || a !== 9918 && a !== 10200) R.ziemia(a - 3, k === q && a === 10042 ? Y1 + 14 : A, a + 3, k.y2, KR + 0.5, cie, R.KOSTKA); }); [k === q ? 2640 : 2876, k === q ? 0 : 2918, k === q ? 0 : 3000, k === q ? 0 : 3042].forEach(function (b) { if (b) R.ziemia(k.x, b - 2, k.x2, b + 2, KR + 0.7, '#b8b2a7', R.KOSTKA); }); });
      function kolo(x, y, r0, r1, h, kol, w, n) { for (var i = 0; i < n; i++) { var a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI, k = Array.isArray(kol) ? kol[i % kol.length] : kol; R.ziemia4([x + Math.cos(a) * r0, h, y + Math.sin(a) * r0], [x + Math.cos(b) * r0, h, y + Math.sin(b) * r0], [x + Math.cos(b) * r1, h, y + Math.sin(b) * r1], [x + Math.cos(a) * r1, h, y + Math.sin(a) * r1], k, w); } }
      kolo(FX, FY, 0, 40, KR + 0.9, '#e2dcd0', R.KOSTKA, 24); kolo(FX, FY, 33, 37, KR + 1.1, ['#b98f78', cie], R.KOSTKA, 32); R.ziemia(10106, 2398, 10202, 2437, KR + 0.6, '#6fa24a', R.SZUM);

      /* fontanna: granitowa misa, na cokole dziewczynka z gołębiami */
      var BR = '#8a6a48', BR2 = '#6f5238', f = FY; R.profil(FX, f, [[KR, 25], [KR + 1, 25], [KR + 1.4, 23.8], [KR + 6, 24.2], [KR + 6.6, 25], [KR + 8, 25], [KR + 8, 21], [KR + 3, 20.6]], 24, '#e6e0d4', 0, 0, GRA);
      (function () { var u = tx(T.woda), uu = (u[0] + u[2]) / 2, vv = (u[1] + u[3]) / 2, du = (u[2] - u[0]) / 2, dv = (u[3] - u[1]) / 2, G = [0, 1, 0], n = 24; for (var i = 0; i < n; i++) { var a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI; tr([FX, KR + 5.6, f], [FX + Math.cos(a) * 21, KR + 5.6, f + Math.sin(a) * 21], [FX + Math.cos(b) * 21, KR + 5.6, f + Math.sin(b) * 21], G, G, G, BI, [uu, vv], [uu + Math.cos(a) * du, vv + Math.sin(a) * dv], [uu + Math.cos(b) * du, vv + Math.sin(b) * dv]); } })();
      R.profil(FX, f, [[KR + 4, 7], [KR + 9, 5.6], [KR + 10, 6.4], [KR + 11.4, 6.4], [KR + 11.4, 0.1]], 12, '#d6cfc2', 0, 0, GRA);
      for (i = 0; i < 14; i++) { o = (i + 0.5) / 14 * 2 * PI; var pop = null; for (j = 0; j <= 6; j++) { var t = j / 6, r = 19.6 - t * 9.6, h = KR + 5.6 + 4 * t * (1 - t) * 8.5, Q = [FX + Math.cos(o) * r, h, f + Math.sin(o) * r]; if (pop) rura(pop, Q, 0.2 + t * 0.12, 0.22 + t * 0.12, '#eefaff', 3, 1); pop = Q; } }
      dziewczynka(FX, f, KR + 11.4);
      function golab(x, y, h, kat, lot, kol) { var c = Math.cos(kat), s = Math.sin(kat); kol = kol || BR; kula(x, y, h + 1.5, 1.9, 0.95, 1.05, kol, kat, 7, 4); kula(x + c * 1.5, y + s * 1.5, h + 2.9, 0.62, 0.55, 0.62, kol, kat, 6, 4); function P(u, v, g) { return [x + c * u - s * v, h + g, y + s * u + c * v]; } [1, -1].forEach(function (z) { q4(P(-1.2, -0.5, 1.9), P(-1.2, 0.5, 1.9), P(-3.4, 0.8, 1.3), P(-3.4, -0.8, 1.3), [0, z, 0], kol); }); if (lot) [1, -1].forEach(function (z) { [1, -1].forEach(function (g) { q4(P(0.9, z * 0.6, 2), P(-0.9, z * 0.6, 2), P(-1.4, z * 4.2, 4.6), P(0.7, z * 3.6, 4.8), [0, g, 0], kol); }); }); else [1, -1].forEach(function (z) { kula(x - c * 0.5 - s * z * 0.8, y - s * 0.5 + c * z * 0.8, h + 1.7, 1.6, 0.35, 0.8, R.mn(R.rgb(kol), 0.85), kat, 5, 3); }); }
      function dziewczynka(x, y, h) { // idzie na północ, ku ratuszowi; w górze gołąb zrywający się z dłoni
        [-1, 1].forEach(function (s) { rura([x + s * 1, h, y + s * 0.5], [x + s * 0.9, h + 5.4, y], 0.62, 0.8, BR); kula(x + s * 1, y + s * 0.5 - 0.5, h + 0.5, 0.75, 1.3, 0.55, BR2, 0, 6, 3); });
        R.profil(x, y, [[h + 4.6, 4.1], [h + 5.4, 3.7], [h + 8, 2.7], [h + 9.6, 1.75], [h + 11.4, 2], [h + 12.7, 1.5], [h + 13.3, 0.7]], 10, BR, 0, 1); R.profil(x, y, [[h + 4.6, 4.1], [h + 4.9, 1]], 10, BR2);
        rura([x, h + 13, y], [x, h + 14.4, y], 0.6, 0.6, BR); kula(x, y - 0.1, h + 15.6, 1.45, 1.5, 1.7, BR, 0, 9, 6); kula(x, y + 0.45, h + 16, 1.65, 1.5, 1.65, BR2, 0, 9, 6); [-1, 1].forEach(function (s) { rura([x + s * 1.3, h + 15.6, y + 0.9], [x + s * 1.9, h + 12.2, y + 1.6], 0.55, 0.25, BR2); });
        rura([x + 1.7, h + 12.4, y], [x + 4.2, h + 14.2, y - 0.8], 0.58, 0.5, BR); rura([x + 4.2, h + 14.2, y - 0.8], [x + 5, h + 17.6, y - 1.6], 0.5, 0.38, BR); golab(x + 5.2, y - 1.8, h + 17.6, -0.7, 1);
        rura([x - 1.7, h + 12.4, y], [x - 4, h + 10.6, y - 1], 0.58, 0.5, BR); rura([x - 4, h + 10.6, y - 1], [x - 6, h + 11.6, y - 2.6], 0.5, 0.38, BR); golab(x - 6.4, y - 2.8, h + 11.6, -2.4, 0); golab(x + 3.6, y + 3, h, 0.8, 0); golab(x - 3, y + 3.6, h, 2.2, 0);
      }
      [[0.4, 0], [2.2, 1], [3.9, 0], [5.2, 0]].forEach(function (a) { golab(FX + Math.cos(a[0]) * 23, f + Math.sin(a[0]) * 23, KR + 8, a[0] + 2.4, a[1]); }); [[9996, 2958, 1], [10004, 2966, 2.5], [9990, 2970, 4], [10011, 2954, 5.4], [10086, 2938, 0.4]].forEach(function (a) { golab(a[0], a[1], KR + 0.7, a[2], 0, '#8f949e'); });

      /* pomnik: czarny granitowy cokół, na nim postać w długim, rozwianym płaszczu */
      [[9, 1.6], [7.8, 1.6]].forEach(function (a, i) { bryla(MX - a[0], MY - a[0], KR + i * 1.6, 2 * a[0], 2 * a[0], a[1], '#c4beb4', GRA); }); bryla(MX - 6.2, MY - 6.2, KR + 3.2, 12.4, 12.4, 13, '#393638', GRA, '#454145'); R.quad([MX + 4, KR + 7, MY - 6.4], [MX - 4, KR + 7, MY - 6.4], [MX - 4, KR + 12, MY - 6.4], [MX + 4, KR + 12, MY - 6.4], [0, 0, -1], '#8d8478');
      (function (x, y, h) {
        var K1 = '#544d44', K2 = '#3d3832', n = 14; bryla(x - 4.6, y - 3.8, h, 9.2, 7.6, 1.2, K2); h += 1; [-1, 1].forEach(function (s) { rura([x + s * 1.3, h, y], [x + s * 1.2, h + 6, y], 1.1, 1.2, K2); kula(x + s * 1.3, y - 0.9, h + 0.6, 0.95, 1.8, 0.75, K2, 0, 6, 3); });
        [[3, 7.5], [7.5, 11], [11, 15.4], [15.4, 17.4], [17.4, 18.2]].forEach(function (z) { function P(i, g) { var a = i / n * 2 * PI, r = g < 4 ? 4 : g < 8 ? 3.2 : g < 12 ? 2.3 : g < 16 ? 3 : g < 17.6 ? 2.6 : 1, w = Math.max(0, 9 - g) * 0.62 * Math.max(0, Math.cos(a + 0.4)); return [x + Math.cos(a) * r + w, h + g + (w > 1.4 ? w * 0.35 : 0), y + Math.sin(a) * r * 0.82]; } for (var i = 0; i < n; i++) { var c = (i + 0.5) / n * 2 * PI; q4(P(i, z[0]), P(i + 1, z[0]), P(i + 1, z[1]), P(i, z[1]), [Math.cos(i / n * 2 * PI), 0.1, Math.sin(i / n * 2 * PI)], i % 3 ? K1 : R.mn(R.rgb(K1), 0.88), BIA, [Math.cos((i + 1) / n * 2 * PI), 0.1, Math.sin((i + 1) / n * 2 * PI)]); if (z[0] === 3) q4(P(i, 3), P(i + 1, 3), [x, h + 4, y], [x, h + 4, y], [Math.cos(c) * 0.1, -1, 0], K2); } });
        kula(x, y - 0.2, h + 20, 1.35, 1.5, 1.75, K1, 0, 8, 5); R.profil(x, y - 0.3, [[h + 20.6, 1.8], [h + 21.6, 2], [h + 22.2, 1.7], [h + 22.3, 0.1]], 9, K2); [-1, 1].forEach(function (s) { rura([x + s * 2.8, h + 16.6, y], [x + s * 3.5, h + 12.2, y - 0.8], 1, 0.9, K1); rura([x + s * 3.5, h + 12.2, y - 0.8], [x + s * 0.4, h + 10.2, y - 3], 0.9, 0.6, K1); });
      })(MX, MY, KR + 16.2);

      /* granitowe ławy z drewnianym siedziskiem, żywopłoty w granitowych obrzeżach, donice z płaczącymi drzewkami i drewniane leżaki */
      LAWY.forEach(function (a) { var w = a[2] ? 8 : 34, h = a[2] ? 34 : 8, x = a[0] - w / 2, y = a[1] - h / 2; bryla(x, y, KR, w, h, 4.6, '#a9a49c', GRA); if (a[2]) bryla(x + 0.6, y + 7, KR + 4.6, w - 1.2, 20, 0.9, BI, DES); else bryla(x + 7, y + 0.6, KR + 4.6, 20, h - 1.2, 0.9, BI, DES); });
      KLOMBY.forEach(function (a) { bryla(a[0], a[1], KR, a[2], a[3], 3, '#b9b3a8', GRA); for (var i = 0; i < 3; i++) bryla(a[0] + 1.6 + i * (a[2] - 3.2) / 3, a[1] + 2, KR + 3, (a[2] - 3.2) / 3, a[3] - 4, 4.4 + (i % 2) * 0.5, BI, tx(T.zywoplot)); R.quad([a[0] + 1, KR + 3.2, a[1] + a[3] - 0.2], [a[0] + a[2] - 1, KR + 3.2, a[1] + a[3] - 0.2], [a[0] + a[2] - 1, KR + 4.6, a[1] + a[3] - 2], [a[0] + 1, KR + 4.6, a[1] + a[3] - 2], [0, 1, 0.3], BI, tx(T.kwiaty)); });
      DONICE.forEach(function (a, k) {
        var x = a[0], y = a[1], G = tx(T.wierzba), n = 9, i; bryla(x - 6.4, y - 6.4, KR, 12.8, 12.8, 7.4, '#c9c3b8', GRA, '#5a4a38'); kula(x, y, KR + 8, 5.6, 5.6, 2.2, '#47732f', 0, 7, 4); rura([x, KR + 7, y], [x + 0.5, KR + 24, y], 0.8, 0.6, '#5f4a36');
        for (i = 0; i < n; i++) { var c = i / n * 2 * PI + k, d = c + 2 * PI / n, e2 = KR + 11 + (i * 5 % 4) * 1.4, no = [Math.cos(c), 0.35, Math.sin(c)], nd2 = [Math.cos(d), 0.35, Math.sin(d)], l = function (r, w, h) { return [x + Math.cos(w) * r, h, y + Math.sin(w) * r]; }; q4(l(6.6, c, KR + 21.5), l(6.6, d, KR + 21.5), l(1, d, KR + 27), l(1, c, KR + 27), [no[0], 1.4, no[2]], BI, G, [nd2[0], 1.4, nd2[2]]); [1, -1].forEach(function (s) { q4(l(7.8, c, e2), l(7.8, d, e2 + 1.5), l(6.6, d, KR + 21.5), l(6.6, c, KR + 21.5), [no[0] * s, 0.35, no[2] * s], s > 0 ? BI : '#8a8a7a', G, [nd2[0] * s, 0.35, nd2[2] * s]); }); }
        if (k < 2) { var X = x + 9.5, Y0L = y - 7, Y1L = y + 7; q4([X, KR + 1.4, Y1L], [X + 9, KR + 1.4, Y1L], [X + 9, KR + 8, Y0L], [X, KR + 8, Y0L], [0, 1, 0.45], BI, DES); q4([X + 9, 0, Y0L], [X, 0, Y0L], [X, KR + 8, Y0L], [X + 9, KR + 8, Y0L], [0, 0, -1], '#8a5c34', BIA); [[X, -1], [X + 9, 1]].forEach(function (s) { tr([s[0], 0, Y1L], [s[0], 0, Y0L], [s[0], KR + 8, Y0L], [s[1], 0, 0], [s[1], 0, 0], [s[1], 0, 0], R.rgb('#8a5c34'), sr(BIA), sr(BIA), sr(BIA)); }); }
      });
      /* słup ogłoszeniowy, stojaki na rowery, tabliczka z nazwą placu */
      (function (x, y) { var n = 15, r = 5.6, i; for (i = 0; i < n; i++) { var a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI, u = T.plakat, w = i % 5, kt = Math.floor(i / 5); R.quad([x + Math.cos(b) * r, KR + 4, y + Math.sin(b) * r], [x + Math.cos(a) * r, KR + 4, y + Math.sin(a) * r], [x + Math.cos(a) * r, KR + 21, y + Math.sin(a) * r], [x + Math.cos(b) * r, KR + 21, y + Math.sin(b) * r], [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)], BI, R.tx(u[0] + kt * 44 + 44 * (4 - w) / 5, u[1], 44 / 5, u[3])); } R.profil(x, y, [[KR, 6.4], [KR + 3.4, 6.4], [KR + 4, 5.7]], n, '#3f5a48'); R.profil(x, y, [[KR + 21, 5.7], [KR + 21.4, 7], [KR + 23.2, 7.2], [KR + 24, 6.4], [KR + 26.6, 4.4], [KR + 28.6, 1], [KR + 31, 0.2]], n, '#3f5a48', 0, 1); })(9914, 2952);
      for (i = 0; i < 5; i++) (function (x, y) { var pop = null, k; [[-3.6, 0], [-3.6, 5.4], [-2.4, 7], [2.4, 7], [3.6, 5.4], [3.6, 0]].forEach(function (a) { var b = [x + a[0], KR + a[1], y]; if (pop) rura(pop, b, 0.35, 0.35, '#c6ccd0', 4); pop = b; }); if (i === 1 || i === 3) for (k = 0; k < 2; k++) (function (cx) { for (var j = 0; j < 12; j++) { var a = j / 12 * 2 * PI, b = (j + 1) / 12 * 2 * PI; tasma([cx + Math.cos(a) * 3, KR + 3.4 + Math.sin(a) * 3, y + 1.4], [cx + Math.cos(b) * 3, KR + 3.4 + Math.sin(b) * 3, y + 1.4], 0.5, [0, 0, 1], '#26282b'); } if (!k) [[0, 3.4, 3.4, 7.8], [3.4, 7.8, 9.4, 7.4], [0, 3.4, 4.6, 3.2], [4.6, 3.2, 9.4, 7.4], [4.6, 3.2, 3, 8.8], [9.4, 3.4, 9.2, 9.4], [2, 8.9, 4, 8.9], [8, 9.6, 10, 9.2]].forEach(function (l) { rura([cx + l[0], KR + l[1], y + 1.4], [cx + l[2], KR + l[3], y + 1.4], 0.35, 0.35, i === 1 ? '#c8372a' : '#2f6fb0', 4); }); })(x - 4.7 + k * 9.4); })(STOJAKI[0], STOJAKI[1] - 14 + i * 7);
      (function (x, y) { R.walec(x, y, KR, 0.7, 0.7, 25, 6, '#8f969c'); [1, -1].forEach(function (s) { R.quad([x - s * 0.4, KR + 19, y + s * 0.8], [x + s * 21, KR + 19, y + s * 0.8], [x + s * 21, KR + 23.6, y + s * 0.8], [x - s * 0.4, KR + 23.6, y + s * 0.8], [0, 0, s], BI, tx(T.napis)); }); })(10196, 2656);

      /* srebrne latarnie placu: cztery wygięte ramiona ze szklanymi kulami, w połowie słupa kosz pelargonii */
      LAMPY.forEach(function (a) {
        var x = a[0], y = a[1], SR2 = '#c4cacf', k, i; R.cienkie(x, y); R.profil(x, y, [[KR, 2], [KR + 1.2, 1.9], [KR + 1.6, 1], [38, 0.85], [38.3, 1.3], [64, 1.2], [64.5, 0.8], [80, 0.4]], 7, SR2, 0, 1);
        for (k = 0; k < 4; k++) { var w = a[2] + k * PI / 2, c = Math.cos(w), s = Math.sin(w), pop = null; for (i = 0; i <= 5; i++) { var t = i / 5 * PI * 1.06, u = [x + c * (5.2 - Math.cos(t) * 5.2), 65 + Math.sin(t) * 7.4 - (i === 5 ? 1 : 0), y + s * (5.2 - Math.cos(t) * 5.2)]; if (pop) belka3(pop, u, SR2); pop = u; } R.profil(x + c * 10.3, y + s * 10.3, [[58.6, 0.5], [59.2, 1.7], [60.6, 2.6], [62.2, 2.5], [63.4, 1.5], [64.4, 0.7]], 9, [R.swiec('#f4f1e4'), R.swiec('#fbf9f0'), R.swiec('#ffffff'), R.swiec('#ffffff'), SR2], 0, 1); } R.wlasne();
      });
      function belka3(a, b, k) { var g = 0.45, dx = b[0] - a[0], dy = b[2] - a[2], d = Math.hypot(dx, dy) || 1, n = [-dy / d * g, dx / d * g]; [1, -1].forEach(function (z) { R.quad([a[0] + n[0] * z, a[1] - g, a[2] + n[1] * z], [b[0] + n[0] * z, b[1] - g, b[2] + n[1] * z], [b[0] + n[0] * z, b[1] + g, b[2] + n[1] * z], [a[0] + n[0] * z, a[1] + g, a[2] + n[1] * z], [n[0] * z, 0, n[1] * z], k); }); R.quad([a[0] - n[0], a[1] + g, a[2] - n[1]], [b[0] - n[0], b[1] + g, b[2] - n[1]], [b[0] + n[0], b[1] + g, b[2] + n[1]], [a[0] + n[0], a[1] + g, a[2] + n[1]], [0, 1, 0], k); }
      MASZTY.forEach(function (a, i) { R.cienkie(a[0], a[1]); R.profil(a[0], a[1], [[KR, 1.8], [KR + 1.4, 1.6], [KR + 1.6, 0.9], [92, 0.5]], 6, '#d5dade'); R.wlasne(); kula(a[0], a[1], 92.6, 0.9, 0.9, 0.9, '#e8c55a', 0, 6, 4); flaga(a[0], a[1], 91, 14.5, 9.4, i % 2 ? PL : MIASTO); });

      /* odnowiony tynk ma być jasny: pionowe ściany łapią trochę światła z góry */
      for (i = 0; i < S.n.length; i += 3) if (Math.abs(S.n[i + 1]) < 0.02) { S.n[i] *= 0.97; S.n[i + 2] *= 0.97; S.n[i + 1] = 0.24; }
      if (typeof window !== 'undefined') window.TRK = [S.p.length / 9, S.gp.length / 9];
    }
  });
})();
