/* Ratusz i plac Biegańskiego w Częstochowie, według zdjęć: ceglastoróżowy tynk z kremowymi gzymsami, narożne ryzality z boniowaniem,
   długi żelazny balkon, okulusy w attyce i okrągła wieża na czterech skośnych przyporach, z czarnym zegarem i oszklonym tarasem.
   Z prawej pawilon dawnego odwachu (naprawdę został tylko jeden). Przez jezdnię plac: fontanna „Dziewczynka z gołębiami”, pomnik,
   srebrne latarnie z czterema kulami, granitowe ławy, donice z płaczącymi drzewkami, maszty, słup ogłoszeniowy. 1 m ≈ 7,3 jednostki. */
(function () {
  var q = Czestochowa.kwartal('plac Biegańskiego', 0), p = Czestochowa.kwartal('plac Biegańskiego', 1), PI = Math.PI;
  var X0 = 9900, X1 = 10060, CX = 9980, Y0 = 2412, Y1 = 2608, RX = 41, WN = 5, WB = 4, U1 = 2568, U2 = 2528, U3 = 2486, U4 = 2444; // ratusz: obrys, narożny ryzalit, cofnięcia ścian, załamania boków
  var HC = 5, HP = 47, HI = 50, HK = 84, HA = 87.6, HB = 95.6, HD = 100.4;           // cokół, gzyms nad parterem, piętro, gzyms z konsolami, attyka, okap
  var WY = 2527, RW = 24.2, W0 = 112, W1 = 193.8, WT = 198.8, WR = PI / 2 * RW;      // wieża: oś, promień, dół i góra muru, taras, ćwiartka obwodu
  var PX0 = 10104, PX1 = 10198, PY0 = 2464, PY1 = 2612, PC = 3.4, PG = 37, PH = 49;  // pawilon: obrys, cokół, gzyms, okap
  var BY0 = 2399, BP = [0.3, 23, 44.5, 66, 87.5, 118], BO = 23.5;                    // blok w głębi: tylna ściana, piętra, rozstaw okien
  var FX = 10050, FY = 3022, MX = 9944, MY = 2904;                                   // fontanna, pomnik
  var LAMPY = [[9908, 2870, 0.8], [10194, 2872, 0.8], [9908, 3052, 0.8], [10192, 3052, 0.8], [9904, 2652, 0.8], [10083, 2650, 0.8]];
  var LAWY = [[9948, 2997, 0], [10152, 2997, 0], [10004, 3046, 0], [10096, 3046, 0]]; // granitowe ławy z deskami; 1 = wzdłuż y; pas y 2938–2982 zostaje pusty, idą nim pielgrzymi
  var KLOMBY = [[9918, 3006, 60, 14], [10122, 3006, 60, 14]], DONICE = [[10118, 2874], [10146, 2874], [10174, 2874]];
  var MASZTY = [[10134, 3055], [10150, 3055], [10166, 3055]], STOJAKI = [10188, 2914], SLUP = [9912, 3034];
  /* wycinki własnej tekstury 512×512: [x, y, szerokość, wysokość] */
  var T = {
    parter: [0, 0, 92, 138], drzwi: [92, 0, 92, 138], slepyP: [184, 0, 92, 138], naroze: [278, 0, 18, 138], pietro: [0, 138, 92, 112], balkon: [92, 138, 92, 112], slepy: [184, 138, 92, 112],
    okoM: [0, 250, 92, 26], okoD: [92, 250, 92, 26], naroze2: [278, 138, 17, 112], wieza: [298, 0, 112, 243], przypora: [412, 0, 42, 162], zegar: [412, 168, 98, 98], krem: [462, 0, 22, 166], rog: [486, 0, 22, 112], cegla: [486, 114, 22, 52],
    okP: [0, 278, 53, 156], okMP: [186, 250, 37, 28], drzP: [53, 278, 75, 156], woda: [130, 278, 84, 84], plakat: [216, 278, 132, 66], granit: [130, 364, 70, 60], deski: [216, 346, 56, 40], napis: [274, 346, 130, 26], klosz: [406, 270, 30, 30], czarny: [440, 280, 70, 56],
    taras: [206, 390, 144, 66], kwiaty: [0, 460, 170, 50], zywoplot: [172, 460, 80, 50], wierzba: [254, 460, 80, 50],
    blP: [352, 374, 52, 48], blK: [352, 424, 52, 48], blG: [406, 374, 52, 68], blS: [406, 444, 52, 51], blB: [460, 374, 52, 48], blD: [460, 424, 52, 51]
  };

  var m = Czestochowa.dodaj({
    id: 'ratusz', nazwa: 'Ratusz', pola: 1, widok: { x: 10050, y: 2890, r: 60 },

    plan: function (B) {
      /* najpierw wieża, potem stopnie dachu, na końcu ściany: śmigłowiec siada na pierwszym murze, w którym się znajdzie */
      [[-29, -13, 58, 26], [-22, -22, 44, 44], [-13, -29, 26, 58]].forEach(function (a) { B.mur(CX + a[0], WY + a[1], a[2], a[3], 224); }); B.mur(CX - 34, 2458, 68, 104, 117); B.mur(X0 + 28, Y0 + 28, X1 - X0 - 56, Y1 - Y0 - 56, 109);
      B.mur(X0, Y0, RX, Y1 - Y0, HD); B.mur(X1 - RX, Y0, RX, Y1 - Y0, HD); B.mur(X0 + RX, Y0 + WN, X1 - X0 - 2 * RX, Y1 - Y0 - 2 * WN, HD);
      B.mur(CX - 20, Y1 - WN, 32, WN + 15, 5); B.mur(CX + 12, Y1, 62, 12, 10); B.mur(PX0, PY0, PX1 - PX0, PY1 - PY0, 56);
      B.mur(PX0, BY0, PX1 - PX0, PY0 - BY0, BP[5]);
      [[-24, -10, 48, 20], [-18, -18, 36, 36], [-10, -24, 20, 48]].forEach(function (a) { B.mur(FX + a[0], FY + a[1], a[2], a[3], 9); });
      B.bezLamp(9880, 2660, 10220, 2700); B.mur(MX - 9, MY - 9, 18, 18, 42); LAMPY.forEach(function (a) { B.lampa(a[0], a[1], a[2], 0.01); });
      LAWY.forEach(function (a) { var w = a[2] ? 8 : 34, h = a[2] ? 34 : 8; B.mur(a[0] - w / 2, a[1] - h / 2, w, h, 6); });
      KLOMBY.forEach(function (a) { B.mur(a[0], a[1], a[2], a[3], 8); }); DONICE.forEach(function (a) { B.mur(a[0] - 7, a[1] - 7, 14, 14, 9); B.pien(a[0], a[1]); });
      MASZTY.forEach(function (a) { B.slup(a[0], a[1]); }); B.mur(STOJAKI[0] - 4, STOJAKI[1] - 17, 8, 34, 7); B.pien(SLUP[0], SLUP[1]); // słup ogłoszeniowy
    },

    maluj: function (x, e, K) {
      var TE = '#cd8071', TC = '#a35e52', KR = '#f5e5c8', KC = '#c9b593', ST = '#f7f6f2', CI = 'rgba(70,26,18,.42)', FP = ['#5b666d', '#373f46'], FG = ['#99a3a7', '#6b757b'], szyby = [], i, j; // FP, FG: firanki na parterze (ciemne) i na piętrze
      function pr(k, a, b, w, h) { x.fillStyle = k; x.fillRect(a, b, w, h); }
      function gra(a, b, w, h, k0, k1) { var g = x.createLinearGradient(0, b, 0, b + h); g.addColorStop(0, k0); g.addColorStop(1, k1); x.fillStyle = g; x.fillRect(a, b, w, h); }
      function w(r, f) { x.save(); x.beginPath(); x.rect(r[0], r[1], r[2], r[3]); x.clip(); f(r[0], r[1], r[2], r[3]); x.restore(); }
      /* farba z miękkimi przebarwieniami, drobnym ziarnem i pionowymi zaciekami; ku bokom wycinka gładka, żeby sąsiednie wycinki i dłuższe ściany łączyły się bez szwu */
      function tynk(r, k) {
        var n, a, b, h, g; pr(k, r[0], r[1], r[2], r[3]); for (n = 0; n < r[2] * r[3] / 380; n++) { a = r[0] + K.l() * r[2]; b = r[1] + K.l() * r[3]; h = K.z(7, 22); g = x.createRadialGradient(a, b, 0, a, b, h); g.addColorStop(0, n % 2 ? 'rgba(84,34,24,.085)' : 'rgba(255,236,220,.13)'); g.addColorStop(1, n % 2 ? 'rgba(84,34,24,0)' : 'rgba(255,236,220,0)'); x.fillStyle = g; x.fillRect(a - h, b - h, 2 * h, 2 * h); }
        for (n = 0; n < r[2] * r[3] / 9; n++) { x.fillStyle = K.ton(0.09); x.fillRect(r[0] + K.l() * r[2], r[1] + K.l() * r[3], 1.3, 1.3); }
        for (n = 0; n < r[2] / 6; n++) { a = r[0] + K.l() * r[2]; b = r[1] + K.l() * r[3] * 0.7; h = K.z(10, 38); g = x.createLinearGradient(0, b, 0, b + h); g.addColorStop(0, 'rgba(70,34,26,.11)'); g.addColorStop(1, 'rgba(70,34,26,0)'); x.fillStyle = g; x.fillRect(a, b, K.z(1, 3.4), h); }
        k = parseInt(k.slice(1), 16); k = 'rgba(' + (k >> 16) + ',' + (k >> 8 & 255) + ',' + (k & 255) + ','; h = Math.min(14, r[2] / 3); [r[0], r[0] + r[2]].forEach(function (a, s) { s = s ? -1 : 1; g = x.createLinearGradient(a + 2.5 * s, 0, a + h * s, 0); g.addColorStop(0, k + '1)'); g.addColorStop(1, k + '0)'); x.fillStyle = g; x.fillRect(s < 0 ? a - h : a, r[1], h, r[3]); });
      }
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
        if (fir) { t.addColorStop(0, fir[0]); t.addColorStop(1, fir[1]); } else { t.addColorStop(0, '#8298a9'); t.addColorStop(0.42, '#3b4855'); t.addColorStop(1, '#1c242b'); } x.fillStyle = t; x.fillRect(X, Y, sz, wy);
        if (fir) for (var n = 1; n < 4; n++) pr('rgba(20,26,30,.14)', X + sz * n / 4, Y, sz / 9, wy); pr('rgba(8,12,16,.4)', X, Y, sz, 1.2); szyby.push([X, Y, sz, wy, moc]);
      }
      /* okno skrzynkowe: kremowa opaska, wnęka w kolorze muru, biały krzyż stolarki; a = połowa światła, sl = ślemię */
      function okno(g, a, h0, h1, sl, moc, fir) {
        var o = a + 1.9; rel(function (k, d) { g.p(k, d - o, h0 - 2.4 - d, o + d, h1 + 2 - d); }); g.p(TC, 0.95 - o, h0 - 1.45, o - 0.95, h1 + 1.05); g.p('rgba(40,10,4,.45)', 0.95 - o, h1 + 0.1, o - 0.95, h1 + 1.05); g.p(ST, -a, h0, a, h1);
        [[0.5 - a, -0.65], [0.65, a - 0.5]].forEach(function (u) { szyba(g, u[0], sl + 0.7, u[1], h1 - 0.5, moc * 0.6); szyba(g, u[0], h0 + 0.6, u[1], sl - 0.7, moc, fir); }); g.p('rgba(0,0,0,.28)', -a, h1 - 0.6, a, h1); g.p('#5f3d34', -a - 0.8, h0 - 0.9, a + 0.8, h0);
      }
      /* parter: ślepy łuk z kluczem, pas i klińce nad oknem */
      function luk(g) {
        rel(function (k, d) { g.luk(k, d, 35.9 - d, 7.65, 10.1, 0.86); [-1, 1].forEach(function (z) { g.w(k, [[z * 15 + d, 36.4 - d], [z * 5.4 + d, 36.4 - d], [z * 3.7 + d, 31.3 - d], [z * 5.7 + d, 31.3 - d], [z * 6.4 + d, 33.6 - d], [z * 15 + d, 33.6 - d]]); }); g.w(k, [[-2.1 + d, 36.9 - d], [2.1 + d, 36.9 - d], [1.3 + d, 31.3 - d], [-1.3 + d, 31.3 - d]]); g.w(k, [[-1.9 + d, 47], [1.9 + d, 47], [1.2 + d, 41.7 - d], [-1.2 + d, 41.7 - d]]); });
        g.p('rgba(40,12,6,.3)', -15, 45.6, 15, 47); g.p('rgba(40,12,6,.12)', -15, 43.6, 15, 45.6);
      }
      function slepe(g, a, h0, h1) { var o = a + 1.9; rel(function (k, d) { g.p(k, d - o, h0 - 2.4 - d, o + d, h1 + 2 - d); }); g.p(TC, 0.95 - o, h0 - 1.45, o - 0.95, h1 + 1.05); g.p('#e7d5ad', -a, h0, a, h1); g.p('rgba(60,30,10,.35)', -a, h1 - 0.9, a, h1); g.p('rgba(60,30,10,.2)', -a, h0, 0.7 - a, h1); }
      kafel(T.parter, 28, HP, TE, function (g) { luk(g); okno(g, 5.4, 10.6, 29.3, 23.5, 0.8, FP); });
      kafel(T.slepyP, 28, HP, TE, function (g) { luk(g); slepe(g, 5.4, 10.6, 29.3); });
      kafel(T.drzwi, 28, HP, TE, function (g) {
        luk(g); rel(function (k, d) { g.p(k, d - 7.5, 5, 7.5 + d, 31.5 - d); }); g.p('#3a1d14', -6.4, 5, 6.4, 30.4); g.p('#5a3222', -5.7, 5, 5.7, 25); szyba(g, -5.7, 25.6, 5.7, 29.9, 1.6); g.p('#3a1d14', -0.25, 5, 0.25, 25);
        [-5.2, 0.7].forEach(function (u) { [[20, 24.2], [12.6, 19], [6, 11.6]].forEach(function (h) { g.p('#7a4a31', u, h[0], u + 4.5, h[1]); g.p('#4a281a', u + 0.7, h[0] + 0.6, u + 3.8, h[1] - 0.7); }); }); g.p('#e0b85a', -1, 14.6, -0.5, 17); g.p('#e0b85a', 0.5, 14.6, 1, 17);
        [-9.8, 9.8].forEach(function (u) { g.w(CI, [[u - 0.4, 32], [u + 1.2, 32], [u + 2, 28.6], [u - 0.8, 28.6]]); g.w('#f1e9d6', [[u - 0.8, 32.4], [u + 0.8, 32.4], [u + 1.6, 29], [u - 1.6, 29]]); }); g.p('#a9a39a', -12, 17, -10, 20.6); g.p('#d8d3c8', -9.6, 17, -8.2, 20.6);
      });
      kafel(T.pietro, 28, HK, TE, function (g) { okno(g, 5.3, 53.4, 72.8, 65.8, 0.88, FG); g.p('rgba(40,12,6,.32)', -15, 82, 15, 84); g.p('rgba(40,12,6,.12)', -15, 78.6, 15, 82); });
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
      kafel(T.wieza, WR, W1 + 0.6, TE, function (g) {
        g.br(CI, 0.6, 4.7, 118.6, 151.6); g.br(KR, 0, 4.7, 119.2, 152.2); g.br(ST, 0, 4, 119.8, 151.5); x.save(); g.brama(x, 0, 3.4, 120.4, 150.9); x.clip(); szyba(g, -3.4, 120.4, 3.4, 150.9, 0.85); [[130, 6], [142, 7]].forEach(function (a) { g.p('rgba(190,214,230,.35)', -3, a[0], -0.7, a[0] + a[1] * 0.5); g.p('rgba(20,28,36,.4)', 0.8, a[0] - 3, 3, a[0] + 1); });
        g.p(ST, -0.45, 120, 0.45, 151.4); [[127.2, 0.55], [139.7, 0.55], [123.6, 0.2], [131.4, 0.2], [135.5, 0.2], [143.6, 0.2], [147.4, 0.2]].forEach(function (h) { g.p(ST, -3.5, h[0] - h[1], 3.5, h[0] + h[1]); }); x.restore(); g.p('#5f3d34', -5, 118.4, 5, 119.2);
        [-WR / 2, WR / 2].forEach(function (u) { rel(function (k, d) { g.br(k, u + d, 4.5, 171.5 - d, 190.4 - d); }); g.br(TE, u, 3.6, 172.4, 189.5); g.br('rgba(70,20,10,.45)', u, 3, 173.2, 188.8); g.br('#e6d6b4', u + 0.35, 2.5, 173.2, 188.1); g.p('#5f3d34', u - 3.2, 172.4, u + 3.2, 173.2); }); g.p('rgba(40,12,6,.38)', -20, W1 - 2.6, 20, W1 + 1); g.p('rgba(40,12,6,.13)', -20, W1 - 5.6, 20, W1 - 2.6);
      });
      kafel(T.przypora, 14, 165.9, TE, function (g) { [[117.7, 129.7], [139, 151.4]].forEach(function (h) { g.br('rgba(60,16,8,.55)', 0, 3, h[0], h[1]); g.br('#e9dab8', 0.4, 2.5, h[0], h[1] - 0.6); g.p('#5f3d34', -3.5, h[0] - 0.9, 3.5, h[0]); }); });
      /* zegar: czarna tarcza, złote cyfry rzymskie i wskazówki, kremowa obręcz */
      (function (r) {
        var cx = r[0] + 49, cy = r[1] + 49, Z = '#e2be62'; function kr(k, a) { x.fillStyle = k; x.beginPath(); x.arc(cx, cy, a, 0, 7); x.fill(); } pr(TE, r[0], r[1], r[2], r[3]); kr(KR, 49); kr('#b39c70', 43.6); kr('#13201c', 42); x.save(); x.translate(cx, cy); x.fillStyle = Z; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 12px serif';
        ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach(function (c, n) { x.save(); x.rotate(n * PI / 6); x.fillText(c, 0, -31.5, 14); x.restore(); }); for (i = 0; i < 60; i++) { x.save(); x.rotate(i * PI / 30); x.fillRect(-0.6, -40.6, 1.2, i % 5 ? 2 : 3.4); x.restore(); } for (i = 0; i < 12; i++) { x.save(); x.rotate(i * PI / 6); x.beginPath(); x.moveTo(-1.8, 0); x.lineTo(0, -11); x.lineTo(1.8, 0); x.fill(); x.restore(); }
        [[302, 21, 3.2], [58, 34, 2.4]].forEach(function (z) { x.save(); x.rotate(z[0] * PI / 180); x.beginPath(); x.moveTo(-1.2, 5); x.lineTo(-z[2] / 2, -z[1] * 0.55); x.lineTo(-z[2], -z[1] * 0.68); x.lineTo(0, -z[1]); x.lineTo(z[2], -z[1] * 0.68); x.lineTo(z[2] / 2, -z[1] * 0.55); x.lineTo(1.2, 5); x.fill(); x.restore(); }); x.restore();
      })(T.zegar);
      /* oszklony taras: cztery różne szyby, stalowe słupki; dołem przez szkło widać jasne niebo */
      w(T.taras, function (a, b, sz, wy) { for (i = 0; i < 4; i++) { var X = a + i * 36; gra(X, b, 36, 32, ['#5f7288', '#7189a0', '#66798d', '#8097aa'][i], '#a7bccb'); gra(X, b + 32, 36, 34, '#dfeaf0', '#9fb4c2'); x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.moveTo(X + 5 + i * 3, b + 32); x.lineTo(X + 16 + i * 3, b); x.lineTo(X + 25 + i * 2, b); x.lineTo(X + 13 + i * 3, b + 32); x.fill(); pr('rgba(40,56,70,.55)', X + 6 + i * 4, b + 44, 11, 22); } for (i = 0; i <= 4; i++) pr('#3a4147', a + i * 36 - 2.6, b, 5.2, wy); pr('#3a4147', a, b, sz, 5); pr('#3a4147', a, b + 31, sz, 3.4); pr('#3a4147', a, b + wy - 4, sz, 4); });
      pr(KR, 456, 0, 28, 166); pr(TE, 454, 0, 2, 163); pr(TE, 484, 0, 28, 167); kafel(T.rog, 6.7, HK, TE, function (g) { g.p('rgba(40,12,6,.32)', -4, 82, 4, 84); g.p('rgba(40,12,6,.12)', -4, 78.6, 4, 82); });

      /* pawilon: okno w podwójnej opasce ze schodkowym kluczem, wyżej okulus; portal z łukiem */
      var TP = '#dba095'; function gora(g) { rel(function (k, d) { g.p(k, -15, 36.2 - d * 0.6, 15, 37.4 - d * 0.6); }); g.p('rgba(40,12,6,.25)', -15, 48, 15, 49); }
      kafel(T.okP, 15.5, PH, TP, function (g) {
        oko(g, 43.2, 3.5, 2.7, 2.35); for (j = 0; j < 4; j++) g.p('rgba(120,120,120,.45)', -1.9, 41.8 + j * 0.8, 1.9, 42.1 + j * 0.8);
        rel(function (k, d) { g.p(k, d - 6.95, 16.6 - d, d - 6.4, 32.3 - d); g.p(k, d + 6.4, 16.6 - d, d + 6.95, 32.3 - d); g.p(k, d - 6.95, 31.7 - d, d + 6.95, 32.3 - d); g.p(k, d - 3, 32.3 - d, d + 3, 34.4 - d); g.p(k, d - 1.6, 34.4 - d, d + 1.6, 36.4 - d); g.p(k, d - 5.9, 9.9 - d, d + 5.9, 30.6 - d); }); g.p(TC, -5.1, 10.6, 5.1, 29.9); g.p(ST, -4.5, 11.6, 4.5, 28.8);
        [[-4, -0.55], [0.55, 4]].forEach(function (u) { szyba(g, u[0], 24.8, u[1], 28.3, 0.7); szyba(g, u[0], 12.2, u[1], 23.6, 0.9); [16, 19.8].forEach(function (h) { g.p(ST, u[0], h - 0.2, u[1], h + 0.2); }); }); g.p('#5f3d34', -5, 10.7, 5, 11.6); gora(g);
      });
      kafel(T.okMP, 15.5, PH, TP, function (g) { oko(g, 43.2, 2.5, 1.85, 1.5); gora(g); });
      kafel(T.drzP, 22, PH, TP, function (g) {
        oko(g, 43.2, 2.4, 1.7, 1.35); rel(function (k, d) { g.luk(k, d, 28 - d, 6.6, 8.6, 0.78); g.p(k, d - 8.6, 26.8 - d, d + 8.6, 28 - d); g.p(k, d - 7.6, 3, d - 6, 27); g.p(k, d + 6, 3, d + 7.6, 27); g.w(k, [[d - 1.6, 36.4], [d + 1.6, 36.4], [d + 1.1, 32.6 - d], [d - 1.1, 32.6 - d]]); });
        g.p('#2f1912', -6, 3, 6, 26.8); g.p('#5b3526', -5.4, 3, 5.4, 26.2); g.p('#2f1912', -0.2, 3, 0.2, 26.2); [-4.9, 0.6].forEach(function (u) { [[4.4, 9.6], [10.6, 18], [19, 25.2]].forEach(function (h) { g.p('#7a4d38', u, h[0], u + 4.3, h[1]); g.p('#4b2a1d', u + 0.6, h[0] + 0.6, u + 3.7, h[1] - 0.6); }); }); g.p('#2c62a8', 8.4, 20, 10.4, 22.4); g.p('#ffffff', 8.8, 20.8, 10, 21.6); gora(g);
      });

      /* blok w głębi: beżowy tynk, okna w białych opaskach, oś klatki schodowej, górne piętro z lizenami i attyką, na dole ceglaste witryny */
      var TB = '#b3a797', LB = '#c4b9a9', WI = '#8e4c3d'; pr(TB, 351, 373, 161, 139);
      function okB(g, a, b, c, d, moc, n) { g.p('rgba(50,38,28,.4)', a - 0.7, b - 1.6, c + 1.7, d + 0.6); g.p('#efece5', a - 1.3, b - 1, c + 1.3, d + 1.2); g.p('#8a8072', a - 1.6, b - 1.6, c + 1.6, b - 1); for (var i = 0, k = (c - a) / n; i < n; i++) szyba(g, a + k * i + 0.35, b + 0.4, a + k * (i + 1) - 0.35, d - 0.4, moc, moc > 0.3 ? ['#a3a79f', '#777b76'] : 0); }
      kafel(T.blP, BO, BP[2], TB, function (g) { okB(g, -4.2, 29.6, 4.2, 40.6, 0.12, 2); }); kafel(T.blB, BO, BP[2], TB, function (g) { okB(g, -4.2, 26, 4.2, 40.6, 0.8, 2); g.p('#4a4642', -5.6, 31, 5.6, 31.7); for (i = 0; i < 12; i++) g.p('#4a4642', -5.5 + i, 25.6, -5.2 + i, 31); g.p('#7d7468', -5.8, 24.8, 5.8, 25.7); });
      kafel(T.blK, BO, BP[2], TB, function (g) { g.p('#a07a55', -4.9, 20, 4.9, 46); [-6.3, 6.3].forEach(function (u) { g.p('rgba(50,38,28,.3)', u - 0.5, 20, u + 1.6, 46); g.p(LB, u - 1.1, 20, u + 1.1, 46); }); okB(g, -3, 34, 3, 44.5, 0.3, 1); g.p('#efece5', -3.2, 39.4, 3.2, 40); });
      kafel(T.blG, BO, BP[5], '#ada08f', function (g) { okB(g, -3.7, 93.2, 3.7, 105, 0.12, 2); [-9.4, 9.4].forEach(function (u) { [-1, 1].forEach(function (d) { g.p('rgba(50,38,28,.2)', u + d - 0.1, 88, u + d + 0.5, 108); g.p(LB, u + d - 0.7, 88, u + d - 0.1, 108); }); }); g.p('#8a6f57', -12, 107.8, 12, 109.4); g.p('rgba(50,38,28,.3)', -12, 107, 12, 107.8); [-11.9, -4.2, 4.2, 11.7].forEach(function (u) { g.p('rgba(50,38,28,.35)', u, 109.4, u + 0.6, 117); }); g.p('#8a6f57', -12, 116.6, 12, 118); });
      kafel(T.blS, BO, BP[1], WI, function (g) { g.p('#5c2f26', -9.7, 1.6, 9.7, 17.4); g.p('#e9e4da', -9.2, 2.4, 9.2, 16.8); szyba(g, -8.7, 3, -2.4, 16.2, 0.9); szyba(g, -1.8, 3, 8.7, 16.2, 0.9); g.p('#e9e4da', -8.8, 12.6, 8.8, 13.1); g.p('#3f2620', -9.7, 18, 9.7, 21.4); for (i = 0; i < 5; i++) g.p('#e2c58a', -5.4 + i * 2.3, 19, -3.9 + i * 2.3, 20.5); });
      kafel(T.blD, BO, BP[1], WI, function (g) { g.p('#5c2f26', -5.6, 0, 5.6, 17.6); g.p('#4b2f22', -4.6, 0, 4.6, 16.6); szyba(g, -4.2, 13, 4.2, 16.2, 0.9); [-4.1, 0.4].forEach(function (u) { g.p('#6d4632', u, 1.2, u + 3.7, 11.8); g.p('#3a241a', u + 0.7, 2, u + 3, 6); szyba(g, u + 0.7, 7, u + 3, 11, 0.5); }); });

      /* słup ogłoszeniowy, tabliczka placu, klosz latarni */
      [['#c8372a', '#fff2cf', 'KONCERT', 'NA PLACU'], ['#1f4f7a', '#ffe08a', 'WYSTAWA', 'W RATUSZU'], ['#f3b229', '#2a1c10', 'TARGI', 'STAROCI']].forEach(function (d, n) { var a = T.plakat[0] + n * 44, b = T.plakat[1]; pr('#e9e2d2', a, b, 44, 66); pr(d[0], a + 3, b + 3, 38, 60); pr('rgba(255,255,255,.16)', a + 6, b + 28, 32, 22); x.fillStyle = d[1]; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.font = 'bold 8px sans-serif'; x.fillText(d[2], a + 22, b + 14, 32); x.fillText(d[3], a + 22, b + 23, 32); x.beginPath(); x.arc(a + 22, b + 39, 7 + n, 0, 7); x.fill(); x.font = '6px sans-serif'; x.fillText('24 MAJA, 18:00', a + 22, b + 58, 32); });
      pr('#ffffff', T.klosz[0], T.klosz[1], 30, 30);
      w(T.napis, function (a, b, sz, wy) { pr('#1d3f7a', a, b, sz, wy); pr('#fff', a + 2, b + 2, sz - 4, 1.4); pr('#fff', a + 2, b + wy - 3.4, sz - 4, 1.4); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = 'bold 12px sans-serif'; x.fillText('pl. Biegańskiego', a + sz / 2, b + 17, sz - 8); });
      /* zieleń, woda, granit, deski */
      w(T.kwiaty, function (a, b, sz, wy) { pr('#47732f', a, b, sz, wy); for (i = 0; i < 430; i++) { x.fillStyle = K.l() < 0.4 ? ['#5f9440', '#35602a'][i % 2] : ['#e23b3b', '#ffd23a', '#ffffff', '#f07ab0', '#ff8a2a'][Math.floor((i * 7 % sz) / 34) % 5]; x.beginPath(); x.arc(a + K.l() * sz, b + K.l() * wy, K.z(1.4, 3), 0, 7); x.fill(); } });
      w(T.zywoplot, function (a, b, sz, wy) { pr('#3c6430', a, b, sz, wy); for (i = 0; i < 330; i++) { x.fillStyle = ['#5a8f40', '#2f5626', '#e58a2c', '#6ba04a', '#4a7a38'][i % 5]; x.fillRect(a + K.l() * sz, b + K.l() * wy, K.z(1.6, 4.4), K.z(1.6, 3.6)); } });
      w(T.wierzba, function (a, b, sz, wy) { pr('#3e5426', a, b, sz, wy); for (i = 0; i < 900; i++) { x.fillStyle = ['#7d9646', '#55702f', '#95aa5a', '#6b8539', '#a9ab62'][i % 5]; x.beginPath(); x.ellipse(a + K.l() * sz, b + K.l() * wy, 0.85, K.z(1.2, 2.2), K.z(-0.8, 0.8), 0, 7); x.fill(); } });
      w(T.woda, function (a, b, sz, wy) { pr('#5fb0c8', a, b, sz, wy); for (i = 0; i < 90; i++) { x.strokeStyle = i % 2 ? 'rgba(255,255,255,.45)' : 'rgba(20,80,110,.35)'; x.lineWidth = K.z(0.8, 2); x.beginPath(); var A = a + K.l() * sz, D = b + K.l() * wy; x.moveTo(A, D); x.quadraticCurveTo(A + 6, D + K.z(-4, 4), A + K.z(9, 16), D); x.stroke(); } });
      w(T.granit, function (a, b, sz, wy) { pr('#d6d2ca', a, b, sz, wy); for (i = 0; i < 700; i++) { x.fillStyle = ['rgba(60,55,50,.2)', 'rgba(255,255,255,.34)', 'rgba(150,130,110,.2)'][i % 3]; x.fillRect(a + K.l() * sz, b + K.l() * wy, 1.3, 1.3); } });
      w(T.czarny, function (a, b, sz, wy) { pr('#353236', a, b, sz, wy); for (i = 0; i < 420; i++) { x.fillStyle = i % 3 ? 'rgba(0,0,0,.35)' : 'rgba(190,190,205,.28)'; x.fillRect(a + K.l() * sz, b + K.l() * wy, 1.2, 1.2); } });
      w(T.deski, function (a, b, sz, wy) { pr('#a8703c', a, b, sz, wy); for (i = 0; i < 5; i++) { pr('rgba(40,20,5,.65)', a, b + i * 8 + 6.4, sz, 1.6); pr('rgba(255,225,170,.25)', a, b + i * 8, sz, 1.2); } });

      /* noc jak na zdjęciach: ciepłe, spokojne światło na murach, reflektory u stóp naroży (parter, piętro) i wieży, jarzący się taras; każdy wycinek mnożony przez barwy od góry do dołu
         (granice parzyste, bo płótno świecenia ma połowę rozdzielczości i na nieparzystych zostawałaby jasna kreska) */
      e.save(); e.beginPath(); e.rect(0, 0, 512, 512); e.clip(); e.drawImage(x.canvas, m.px, m.py, 512, 512, 0, 0, 512, 512); e.globalCompositeOperation = 'multiply';
      function lit(r) { var n = arguments.length - 2, g = e.createLinearGradient(0, r[1], 0, r[1] + r[3]); for (var i = 0; i <= n; i++) g.addColorStop(n ? i / n : 0, arguments[i + 1]); e.fillStyle = g; e.fillRect(r[0], r[1], r[2], r[3]); }
      lit([0, 0, 278, 138], '#846e2e', '#967e38', '#ac9244'); lit([0, 138, 278, 112], '#6c5a24', '#7c682c', '#96803a'); lit([486, 0, 26, 114], '#6c5a24', '#7c682c', '#96803a'); lit([0, 250, 186, 28], '#6c5a26', '#7a662c'); lit([186, 250, 112, 28], '#947e36', '#9a8339'); lit([278, 0, 20, 138], '#c4a662', '#efd694', '#ffffff'); lit([278, 138, 20, 112], '#988238', '#b89e4a');
      lit(T.wieza, '#565030', '#5a5232', '#685e3a', '#a4966a', '#eedeb0'); lit(T.przypora, '#565030', '#605636', '#7e7046'); lit([486, 114, 26, 54], '#685e3a', '#eedeb0'); lit(T.zegar, '#96835c'); lit([454, 0, 32, 168], '#90836a', '#a8956c', '#c8b078', '#d8be84', '#6e5c3a'); lit([0, 278, 130, 156], '#947e36', '#aa9242');
      lit([410, 162, 2, 108], '#000'); lit([298, 243, 112, 35], '#000'); lit([130, 278, 222, 180], '#15110c'); lit([352, 278, 160, 92], '#15110c'); lit([0, 434, 206, 26], '#000'); lit([0, 458, 350, 54], '#0c0c08'); lit([352, 372, 160, 70], '#4c4438'); lit([352, 442, 54, 70], '#4c4438'); lit([406, 442, 106, 70], '#8a7450');
      /* smuga reflektora: od jasnej plamy u stóp naroża w górę, ku środkowi ściany gaśnie */
      e.globalCompositeOperation = 'lighter'; [[T.rog, 20, 112], [T.naroze, 30, 60]].forEach(function (s) { var r = s[0]; e.save(); e.beginPath(); e.rect(r[0], r[1], r[2], r[3]); e.clip(); e.translate(r[0], r[1] + r[3]); e.scale(1, s[2] / s[1]); var g = e.createRadialGradient(0, 0, 0, 0, 0, s[1]); g.addColorStop(0, 'rgba(255,226,170,.95)'); g.addColorStop(0.35, 'rgba(236,176,104,.62)'); g.addColorStop(1, 'rgba(180,110,50,0)'); e.fillStyle = g; e.fillRect(0, -200, 40, 200); e.restore(); });
      [T.granit, T.deski].forEach(function (r) { e.globalCompositeOperation = 'source-over'; e.drawImage(x.canvas, m.px + r[0], m.py + r[1], r[2], r[3], r[0], r[1], r[2], r[3]); e.globalCompositeOperation = 'multiply'; lit(r, '#5c4830'); }); e.globalCompositeOperation = 'source-over'; szyby.forEach(function (s) { var g = e.createLinearGradient(0, s[1], 0, s[1] + s[3]), M = Math.min(1, s[4]); e.fillStyle = '#0a0806'; g.addColorStop(0, 'rgba(255,212,132,' + M + ')'); g.addColorStop(1, 'rgba(210,140,62,' + M + ')'); if (s[4] < 1) { e.save(); e.globalAlpha = 0.72; e.fillRect(s[0], s[1], s[2], s[3]); e.restore(); } e.fillStyle = s[4] > 1 ? '#fff3cf' : g; e.fillRect(s[0], s[1], s[2], s[3]); });
      (function (r) { var g = e.createLinearGradient(0, r[1], 0, r[1] + r[3]); g.addColorStop(0, '#fff0c0'); g.addColorStop(0.5, '#f0cc80'); g.addColorStop(1, '#b98f4c'); e.fillStyle = g; e.fillRect(r[0], r[1], r[2], r[3]); e.fillStyle = '#2a2114'; for (i = 0; i <= 4; i++) e.fillRect(r[0] + i * 36 - 2.6, r[1], 5.2, r[3]); e.fillRect(r[0], r[1] + 31, r[2], 3.4); e.fillStyle = 'rgba(90,60,20,.5)'; for (i = 0; i < 4; i++) e.fillRect(r[0] + 6 + i * 40, r[1] + 44, 11, 22); })(T.taras);
      e.globalCompositeOperation = 'lighter'; e.fillStyle = '#16323a'; e.fillRect(T.woda[0], T.woda[1], 84, 84); e.fillStyle = '#4a3414'; e.fillRect(T.plakat[0], T.plakat[1], 132, 66); e.fillStyle = '#ffedb4'; e.fillRect(T.klosz[0], T.klosz[1], 30, 30); e.restore();
    },

    rysuj: function (R) {
      var S = m.T, BI = [1, 1, 1], KRE = '#ffffff', BL = '#7b848d', BP2 = '#929ca5', ZE = '#26282b', ZT = '#3b4147', KA = '#cfc9be', OBR = '#7d868c', KR = R.KRAW, i, j, o;
      function tx(r) { return R.tx(r[0], r[1], r[2], r[3]); }
      function lata(r, t) { return R.tx(r[0] + 8, r[1] + r[3] * (1 - t) - 3, 4, 3); }    // punkt gładkiej łatki; t: 0 dół (nocą jasno), 1 góra (ciemniej)
      var JAK = lata(T.krem, 0.12), JAS = lata(T.krem, 0.3), JAD = lata(T.krem, 0.7), GRA = tx(T.granit), CZG = tx(T.czarny), DES = tx(T.deski), BIA = [0.25, 1 - 0.5 / 16, 0.25, 1 - 0.5 / 16];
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
      function granit(r, a, b) { return R.tx(r[0], r[1], Math.max(4, Math.min(r[2], a * 3.4)), Math.max(3, Math.min(r[3], b * 3.4))); }
      /* prostopadłościan z łatką tekstury na bokach; granit zawsze w tej samej skali */
      function bryla(x, y, h, w, d, g, k, uv, kd, bezGory) { var a = x, b = x + w, c = y, f = y + d, z = h + g, gr = uv === GRA ? T.granit : uv === CZG ? T.czarny : 0, uf = gr ? granit(gr, w, g) : uv, ub = gr ? granit(gr, d, g) : uv; uv = gr ? granit(gr, w, d) : uv; R.quad([a, h, f], [b, h, f], [b, z, f], [a, z, f], [0, 0, 1], k, uf); R.quad([b, h, c], [a, h, c], [a, z, c], [b, z, c], [0, 0, -1], k, uf); R.quad([a, h, c], [a, h, f], [a, z, f], [a, z, c], [-1, 0, 0], k, ub); R.quad([b, h, f], [b, h, c], [b, z, c], [b, z, f], [1, 0, 0], k, ub); if (!bezGory) R.quad([a, z, c], [b, z, c], [b, z, f], [a, z, f], [0, 1, 0], kd || k, uv); }
      /* obrys przesunięty o o na zewnątrz (kąty proste) i listwa: profil [[wysokość, wysunięcie], …] prowadzony wokół obrysu */
      function normalne(pkt) { var n = pkt.length; return pkt.map(function (a, i) { var b = pkt[(i + 1) % n], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; }); }
      function odsun(pkt, o) { var no = normalne(pkt), n = pkt.length; return pkt.map(function (p, i) { var a = no[(i + n - 1) % n], b = no[i]; return [p[0] + (a[0] + b[0]) * o, p[1] + (a[1] + b[1]) * o]; }); }
      function listwa(pkt, prof, kol, uv) { var n = pkt.length, no = normalne(pkt), w = prof.map(function (a) { return odsun(pkt, a[1]); }), i, j; for (j = 0; j < prof.length - 1; j++) for (i = 0; i < n; i++) { var A = prof[j], B = prof[j + 1], a = w[j][i], b = w[j][(i + 1) % n], c = w[j + 1][(i + 1) % n], d = w[j + 1][i]; q4([a[0], A[0], a[1]], [b[0], A[0], b[1]], [c[0], B[0], c[1]], [d[0], B[0], d[1]], [no[i][0] * (B[0] - A[0]), B[0] - A[0] < 0.25 ? A[1] - B[1] : Math.max(0, A[1] - B[1]), no[i][1] * (B[0] - A[0])], Array.isArray(kol) ? kol[j % kol.length] : kol, uv); } }
      /* wycinek o szerokości sz jednostek pośrodku odcinka a→b (z lewej na prawo, patrząc z zewnątrz): za wąski przedłuża swoją krawędź albo dostaje na brzegach
         wycinek rog (jego lewa strona = naroże), za szeroki przycina; cie = [barwa dołu, barwa góry] do przyciemnienia */
      function kafel(ax, ay, bx, by, h0, h1, r, sz, rog, cie) {
        var L = Math.hypot(bx - ax, by - ay), dx = (bx - ax) / L, dy = (by - ay) / L, n = [-dy, 0, dx], s = r[2] / (sz || 1); function pas(a, b, w, zw) { var u = R.tx(w[0], w[1], w[2], w[3]); if (zw) u = [u[2], u[1], u[0], u[3]]; R.quad([ax + dx * a, h0, ay + dy * a], [ax + dx * b, h0, ay + dy * b], [ax + dx * b, h1, ay + dy * b], [ax + dx * a, h1, ay + dy * a], n, cie ? cie[0] : BI, u, cie ? cie[1] : null); }
        var o = 1.4, g = (L - sz) / 2 + o / s, czy = rog || [r[0] + 1, r[1], 1.8, r[3]]; if (!sz) return pas(0, L, czy); // sz = 0: sam mur; o = tyle wycinka obcięte z boków, bo świecenie w połowie rozdzielczości łapałoby na brzegu sąsiada
        if (L <= sz) { o = Math.max(o, (r[2] - L * s) / 2); return pas(0, L, [r[0] + o, r[1], r[2] - 2 * o, r[3]]); } pas(0, g, czy); pas(g, L - g, [r[0] + o, r[1], r[2] - 2 * o, r[3]]); pas(L - g, L, czy, 1);
      }
      /* kulista bryła i rurka o gładkich normalnych: rzeźby, gałki, wygięte ramiona */
      function kula(x, y, h, rx, ry, rh, kol, kat, n, w, uv) { kol = kl(kol); n = n || 8; w = w || 5; kat = kat || 0; var c = Math.cos(kat), s = Math.sin(kat), U = sr(uv || BIA); function P(i, j) { var a = i / n * 2 * PI, b = -PI / 2 + j / w * PI, X = Math.cos(a) * Math.cos(b), Y = Math.sin(a) * Math.cos(b), Z = Math.sin(b); return [[x + X * rx * c - Y * ry * s, h + Z * rh, y + X * rx * s + Y * ry * c], [X / rx * c - Y / ry * s, Z / rh, X / rx * s + Y / ry * c]]; } for (var i = 0; i < n; i++) for (var j = 0; j < w; j++) { var a = P(i, j), b = P(i + 1, j), d = P(i + 1, j + 1), e = P(i, j + 1); if (j) tr(a[0], b[0], d[0], a[1], b[1], d[1], kol, U, U, U); if (j < w - 1) tr(a[0], d[0], e[0], a[1], d[1], e[1], kol, U, U, U); } }
      function rura(a, b, r0, r1, kol, n, gora) { kol = kl(kol); n = n || 5; var d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]), p, g, i, U = [0.25, 1 - 0.5 / 16]; d = d.map(function (v) { return v / l; }); p = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [-d[2], 0, d[0]]; l = Math.hypot(p[0], p[1], p[2]); p = p.map(function (v) { return v / l; }); g = [d[1] * p[2] - d[2] * p[1], d[2] * p[0] - d[0] * p[2], d[0] * p[1] - d[1] * p[0]]; if (kol.sw) U = [0.75, U[1]]; function N(i) { var t = i / n * 2 * PI, c = Math.cos(t), s = Math.sin(t); return [p[0] * c + g[0] * s, p[1] * c + g[1] * s, p[2] * c + g[2] * s]; } function P(q, m, r) { return [q[0] + m[0] * r, q[1] + m[1] * r, q[2] + m[2] * r]; } for (i = 0; i < n; i++) { var u = N(i), v = N(i + 1), k = S.n.length; tr(P(a, u, r0), P(a, v, r0), P(b, v, r1), u, v, v, kol, U, U, U); tr(P(a, u, r0), P(b, v, r1), P(b, u, r1), u, v, u, kol, U, U, U); if (gora) for (; k < S.n.length; k += 3) { S.n[k] = 0; S.n[k + 1] = 1; S.n[k + 2] = 0; } } }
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
        O.forEach(function (o, i) { var c = P(L * i / O.length), d = P(L * (i + 1) / O.length); kafel(c[0], c[1], d[0], d[1], HC, HP, o[0], 28, 0, n === 2 && ['#ffffff', '#a89f9d']); kafel(c[0], c[1], d[0], d[1], HI, HK, o[1], 28, ryz && T.rog); kafel(c[0], c[1], d[0], d[1], HA, HB, o[2], 28); }); // front pod balkonem ciemnieje ku górze
        if (ryz) [0, 1].forEach(function (z) { var f = 0.45, c = P(z ? L - 5.5 : -f), d = P(z ? L + f : 5.5), u = tx(T.naroze); if (z) u = [u[2], u[1], u[0], u[3]]; R.quad([c[0] + nn[0] * f, HC, c[1] + nn[1] * f], [d[0] + nn[0] * f, HC, d[1] + nn[1] * f], [d[0] + nn[0] * f, HP, d[1] + nn[1] * f], [c[0] + nn[0] * f, HP, c[1] + nn[1] * f], [nn[0], 0, nn[1]], BI, u); });
        if (ryz || n === 2 || n === 16) { var k = Math.round(L / 9.2), g = L - 2.8; for (i = 0; i <= k; i++) { var c = P(1.4 + g * i / k); konsola(c[0], c[1], nn, 2.8, HK - 4.9, HK + 0.3, 1.2, 3); } }
      });
      listwa(OB, [[0, 1.3], [HC - 0.9, 1.3], [HC + 0.1, -0.1]], '#dfd5c2', JAK);
      listwa(OB, [[HP - 0.1, -0.1], [HP + 0.4, 1.1], [HP + 1.3, 1.3], [HP + 1.6, 2.2], [HI - 0.5, 2.4]], KRE, JAS); listwa(OB, [[HI - 0.5, 2.4], [HI + 0.1, -0.1]], OBR);
      listwa(OB, [[HK - 0.1, -0.1], [HK + 0.4, 1.5], [HK + 1.2, 1.8], [HK + 1.5, 3.2], [HK + 2.8, 3.7]], [KRE, KRE, '#e8dfcc', KRE], JAS); listwa(OB, [[HK + 2.8, 3.7], [HK + 3.2, 3.8], [HA + 0.1, -0.1]], OBR);
      listwa(OB, [[HB - 0.1, -0.1], [HB + 0.5, 1], [HB + 1.4, 1.2], [HB + 1.7, 2.3], [HB + 3.2, 2.7]], KRE, JAS); listwa(OB, [[HB + 3.2, 2.7], [HB + 3.3, 3.4]], '#565c63');
      [[x0 + 1.3, Y1 - WN + 1], [x1 - 1.3, Y1 - WN + 1]].forEach(function (a) { R.walec(a[0], a[1], HC, 0.55, 0.55, HK - HC, 5, '#5b4540'); });

      /* dach: blacha na rąbek, cztery połacie i płaski środek wokół wieży; z boków okap biegnie prosto nad cofnięciami ścian; kominy z tyłu */
      function blacha(pkt, f, os, n, k) {
        var U = R.pas(R.PAS.miedz, 1), du = (U[2] - U[0]) * 3.2, od = Math.min.apply(null, pkt.map(function (a) { return a[os]; })), vv = (U[1] + U[3]) / 2, u = pkt.map(function (a) { return [0.004 + (a[os] - od) * du, vv]; }), P = pkt.map(function (a) { return [a[0], f(a[0], a[1]), a[1]]; }); k = kl(k);
        THREE.ShapeUtils.triangulateShape(pkt.map(function (a) { return new THREE.Vector2(a[0], a[1]); }), []).forEach(function (t) { tr(P[t[0]], P[t[1]], P[t[2]], n, n, n, k, u[t[0]], u[t[1]], u[t[2]]); });
      }
      var GO = odsun(OB, 3.4), nd = 0.27, pl = 67, kx = (X1 - X0) / 2 + 3.4 - pl, GS = GO.slice(0, 6).concat(GO.slice(14, 20)), PL4 = [[CX - kx, Y1 + 3.4 - pl], [CX + kx, Y1 + 3.4 - pl], [CX + kx, Y0 - 3.4 + pl], [CX - kx, Y0 - 3.4 + pl]];
      function wys(a, b) { return HD + nd * Math.max(0, Math.min(pl, a - X0 + 3.4, X1 + 3.4 - a, b - Y0 + 3.4, Y1 + 3.4 - b)); }
      blacha(GO.slice(0, 6).concat([PL4[1], PL4[0]]), wys, 0, [0, 1, nd], BL); blacha([GO[5], GO[14], PL4[2], PL4[1]], wys, 1, [nd, 1, 0], BL); blacha(GO.slice(14, 20).concat([PL4[3], PL4[2]]), wys, 0, [0, 1, -nd], BL); blacha([GO[19], GO[0], PL4[0], PL4[3]], wys, 1, [-nd, 1, 0], BL); blacha(PL4, wys, 0, [0, 1, 0], BL);
      GS.forEach(function (a, i) { var b = GS[(i + 1) % GS.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]); q4([a[0], HB + 3.3, a[1]], [b[0], HB + 3.3, b[1]], [b[0], wys(b[0], b[1]), b[1]], [a[0], wys(a[0], a[1]), a[1]], [(a[1] - b[1]) / d, 0, (b[0] - a[0]) / d], '#4a5057'); });
      [[U1, U2], [U3, U4]].forEach(function (u) { [[X0 - 3.4, X0 + WB - 2], [X1 - WB + 2, X1 + 3.4]].forEach(function (a) { q4([a[0], HB + 3.3, u[0]], [a[1], HB + 3.3, u[0]], [a[1], HB + 3.3, u[1]], [a[0], HB + 3.3, u[1]], [a[0] < CX ? -1 : 1, -0.4, 0], '#b7aa96'); }); }); // podbitka nad cofnięciami, z normalną ściany, żeby nie była czarna
      [[CX - 36, 2478], [CX + 28, 2486], [CX - 30, 2438], [CX + 26, 2442]].forEach(function (a) { var h = wys(a[0], a[1]) - 1; bryla(a[0], a[1], h, 7, 9, 9, '#f0e8d8', JAD); bryla(a[0] - 0.7, a[1] - 0.7, h + 9, 8.4, 10.4, 1.4, '#8a8784', BIA, '#4a4644'); });

      /* ---------- wieża ---------- */
      function W(a, r, h) { return [CX + Math.cos(a) * r, h, WY + Math.sin(a) * r]; }
      function N(a) { return [Math.cos(a), 0, Math.sin(a)]; }
      var ZW = tx(T.wieza), dw = (ZW[2] - ZW[0]) / 9; for (i = 0; i < 4; i++) for (j = 0; j < 9; j++) { o = i * PI / 2 + PI / 4 - j * PI / 18; var oo = o - PI / 18; q4(W(o, RW, W0), W(oo, RW, W0), W(oo, RW, W1 + 0.6), W(o, RW, W1 + 0.6), N(o), BI, [ZW[0] + dw * j, ZW[1], ZW[0] + dw * (j + 1), ZW[3]], N(oo)); }
      /* przypory na przekątnych: dwie ślepe nisze, stromy szczyt nakryty blachą */
      for (i = 0; i < 4; i++) (function (a) {
        var n = N(a), t = [-n[2], n[0]], z = tx(T.przypora), cg = tx(T.cegla), du = (z[2] - z[0]) / 2, uo = (z[0] + z[2]) / 2, h1 = 148.7, h2 = 165.9, F = 30.9, B = '#6a737b', C = '#525a62'; function P(l, d, h) { return [CX + n[0] * d + t[0] * l, h, WY + n[2] * d + t[1] * l]; } function v(h) { return z[1] + (z[3] - z[1]) * (h - W0) / (h2 - W0); }
        q4(P(7, F, W0), P(-7, F, W0), P(-7, F, h1), P(7, F, h1), n, BI, [z[0], v(W0), z[2], v(h1)]); tr(P(7, F, h1), P(-7, F, h1), P(0, F, h2), n, n, n, BI, [uo - du, v(h1)], [uo + du, v(h1)], [uo, v(h2)]);
        [1, -1].forEach(function (s) { // bok, połać, jednakowa deska szczytowa po obu stronach, jej spód i okap
          var g = [t[0] * s, 0, t[1] * s], d = [t[0] * s * 17.2, 7, t[1] * s * 17.2], e = 7.9 * s, G = F + 0.7, a0 = h1 - 3, a1 = h1 - 0.9, b0 = h2 - 1.4, b1 = h2 + 1.5;
          q4(P(7 * s, 22, W0), P(7 * s, F, W0), P(7 * s, F, h1), P(7 * s, 22, h1), g, BI, cg); q4(P(e, 21, a1), P(e, G, a1), P(0, G, b1), P(0, 22, b1), d, B, BIA); q4(P(e, G, a0), P(e, G, a1), P(0, G, b1), P(0, G, b0), n, C, BIA); q4(P(e, F - 0.1, a0), P(e, G, a0), P(0, G, b0), P(0, F - 0.1, b0), [-d[0], -7, -d[2]], C, BIA); q4(P(e, 21, a0), P(e, G, a0), P(e, G, a1), P(e, 21, a1), g, C, BIA); q4(P(6.9 * s, 21, a0), P(6.9 * s, G, a0), P(e, G, a0), P(e, 21, a0), [0, -1, 0], C, BIA);
        });
      })(PI / 4 + i * PI / 2);
      for (i = 0; i < 16; i++) { o = PI / 2 + i * PI / 8; konsola(CX + Math.cos(o) * (RW - 0.2), WY + Math.sin(o) * (RW - 0.2), [Math.cos(o), Math.sin(o)], 2.4, W1 - 3.4, W1 + 1.4, 1, 2.6); }
      [[W1, RW, 0], [W1 + 0.6, RW + 1.2, 0], [W1 + 1.6, RW + 1.5, '#e8dfcc'], [W1 + 2, RW + 2.8, 0], [W1 + 4.4, RW + 3.7, 0], [WT, RW + 3.7, OBR], [WT + 0.3, RW + 2.8, '#8e8a84'], [WT + 0.4, 21.6]].forEach(function (A, k, t) { // gzyms pod tarasem
        var B = t[k + 1], n = 32, dz, dr; if (B) for (dz = B[0] - A[0], dr = dz < 0.35 && B[1] < A[1] ? 5 : Math.max(0, A[1] - B[1]), i = 0; i < n; i++) { var a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI; q4(W(b, A[1], A[0]), W(a, A[1], A[0]), W(a, B[1], B[0]), W(b, B[1], B[0]), [Math.cos(b) * dz, dr, Math.sin(b) * dz], A[2] || KRE, A[2] && k > 3 ? BIA : JAD, [Math.cos(a) * dz, dr, Math.sin(a) * dz]); }
      });
      /* zegar z trzech stron */
      [PI / 2, PI, 0].forEach(function (a) {
        var c = Math.cos(a), s = Math.sin(a), rr = 7.9, r1 = RW + 0.7, hh = 181.8, n = 24, u = T.zegar, cu = R.tx(u[0], u[1], u[2], u[3]), uu = (cu[0] + cu[2]) / 2, vv = (cu[1] + cu[3]) / 2, du = (cu[2] - cu[0]) / 2, dv = (cu[3] - cu[1]) / 2, M = [c, 0, s];
        function P(t, r, d) { return [CX + c * d + s * Math.cos(t) * r, hh + Math.sin(t) * r, WY + s * d - c * Math.cos(t) * r]; } for (var i = 0; i < n; i++) { var t = i / n * 2 * PI, w = (i + 1) / n * 2 * PI; tr(P(0, 0, r1), P(t, rr, r1), P(w, rr, r1), M, M, M, BI, [uu, vv], [uu + Math.cos(t) * du, vv + Math.sin(t) * dv], [uu + Math.cos(w) * du, vv + Math.sin(w) * dv]); q4(P(t, rr, RW - 1.8), P(w, rr, RW - 1.8), P(w, rr, r1), P(t, rr, r1), [s * Math.cos((t + w) / 2), Math.sin((t + w) / 2), -c * Math.cos((t + w) / 2)], KRE, JAD); }
      });
      /* oszklony taras: szesnaście szyb, balustrada z krzyżami, niski dach z szerokim okapem i maszt */
      var G1 = WT + 18.8; for (i = 0; i < 16; i++) {
        o = PI / 2 + i * PI / 8; var c2 = o + PI / 8, me = N(o + PI / 16), rb = 25.3; R.quad(W(c2, 22.8, WT), W(o, 22.8, WT), W(o, 22.8, G1), W(c2, 22.8, G1), me, BI, R.tx(T.taras[0] + (i * 3 % 4) * 36, T.taras[1], 36, 66));
        [[0.9, 0.42], [10.7, 0.6]].forEach(function (g) { tasma(W(o, rb, WT + g[0]), W(c2, rb, WT + g[0]), g[1], me, ZT); }); tasma(W(o, rb, WT + 0.9), W(c2, rb, WT + 10.7), 0.36, me, ZT); tasma(W(c2, rb, WT + 0.9), W(o, rb, WT + 10.7), 0.36, me, ZT); R.walec(W(o, rb, 0)[0], W(o, rb, 0)[2], WT, 0.36, 0.36, 11.1, 4, ZT);
      }
      R.profil(CX, WY, [[G1 - 0.4, 22.4], [G1 - 0.4, 26.4], [G1 + 2, 26.7], [G1 + 8, 9.6], [G1 + 8.7, 9.2], [G1 + 13.8, 0.6]], 16, ['#2d3237', '#3c4349', '#7b848d', '#565e66', '#717a83']); R.walec(CX, WY, G1 + 13, 0.7, 0.45, 22.6, 5, '#d9dde0'); kula(CX, WY, G1 + 36, 1.1, 1.1, 1.1, '#e8c55a', 0, 6, 4);
      var MIASTO = [['#ffffff', 0, 0.42], ['#ffd23c', 0.42, 0.58], ['#56aee2', 0.58, 1]], PL = [['#ffffff', 0, 0.5], ['#d8203a', 0.5, 1]];
      function flaga(x, y, h, dl, wy, pasy) { var n = 4, i; for (i = 0; i < n; i++) { var a = i / n, b = (i + 1) / n; pasy.forEach(function (k) { function P(t, g) { return [x + 0.8 + t * dl, h - g * wy - t * t * 2.4, y + Math.sin(t * 5.2) * 1.5 * t]; } [1, -1].forEach(function (s) { q4(P(a, k[2]), P(b, k[2]), P(b, k[1]), P(a, k[1]), [0.2, 0.25, s], k[0]); }); }); } }
      flaga(CX, WY, G1 + 34.8, 18, 11.5, MIASTO); [0.2, 2.94, 3.9, 5.5].forEach(function (a) { rura(W(a, RW + 1.6, WT + 2), W(a, RW + 6, WT + 2.6), 0.5, 1.7, '#59626b', 7); }); // głośniki syreny nad gzymsem

      /* balkon na całej szerokości trzech osi, żelazna krata */
      var bx = CX - 43, by = Y1 - WN, bg = Y1 + 6, bh = HI - 0.4; bryla(bx + 1, by, HP - 1, 84, bg - by - 1, 1.6, '#e8dfcc', JAS); bryla(bx, by, HP + 0.4, 86, bg - by, bh - HP - 0.4, KRE, JAS, '#a79c8c'); R.quad([bx + 1, HP - 1, by], [bx + 85, HP - 1, by], [bx + 85, HP - 1, bg - 1], [bx + 1, HP - 1, bg - 1], [0, -1, 0], '#7d5a4e', JAD);
      /* krata od a do b: pochwyt, dwa pasy, pręty co s jednostek, między nimi ozdobne ukośniki */
      function krata(ax, ay, bx, by2, h0, h1, wy, s, ozd) { var L = Math.hypot(bx - ax, by2 - ay), k = Math.max(1, Math.round(L / s)), n = [-(by2 - ay) / L, 0, (bx - ax) / L], i; function P(t, g) { return [ax + (bx - ax) * t, h0 + (h1 - h0) * t + g, ay + (by2 - ay) * t]; } [[wy, 0.9], [wy * 0.74, 0.35], [wy * 0.24, 0.35], [0.5, 0.5]].forEach(function (g) { tasma(P(0, g[0]), P(1, g[0]), g[1], n, ZE); }); for (i = 0; i <= k; i++) { tasma(P(i / k, 0), P(i / k, wy), i % 6 ? 0.42 : 0.8, n, ZE); if (ozd && i < k) { var u = i % 2 ? 1 : 0; tasma(P((i + u) / k, wy * 0.24), P((i + 1 - u) / k, wy * 0.74), 0.38, n, ZE); } } }
      krata(bx + 0.5, bg - 0.6, bx + 85.5, bg - 0.6, bh, bh, 9.4, 2.1, 1); krata(bx + 0.5, Y1, bx + 0.5, bg - 0.6, bh, bh, 9.4, 2, 1); krata(bx + 85.5, bg - 0.6, bx + 85.5, Y1, bh, bh, 9.4, 2, 1);
      /* schody z lewej i od frontu, z prawej podjazd z barierką */
      for (i = 0; i < 4; i++) bryla(CX - 20 + i * 3, by, KR + i * 0.9, 32 - i * 3, WN + 14 - i * 3, 0.9, KA, GRA); krata(CX - 9, Y1 + 13, CX - 9, Y1 + 1, KR + 1, HC, 7, 3);
      (function () {
        var a = CX + 12, b = CX + 74, y = Y1 + 1.4, z = Y1 + 11.4, h = HC, g = KR + 0.3, D = '#a49b8d'; function pz(t) { return h + (g - h) * (t - a) / (b - a); }
        [[a, X1 - RX, by], [X1 - RX, b - 17.5, Y1], [b - 17.5, b, Y1]].forEach(function (s, i) { // płyta sięga ściany, w trzech kawałkach, żeby nie rozciągać granitu
          var c = s[0], d = s[1]; R.quad([c, 0, z], [d, 0, z], [d, pz(d), z], [c, pz(c), z], [0, 0, 1], D, granit(T.granit, d - c, 5)); R.quad([c, pz(c), s[2]], [c, pz(c), z], [d, pz(d), z], [d, pz(d), s[2]], [0, 1, 0], KA, granit(T.granit, z - s[2], d - c)); if (!i) R.quad([c, 0, s[2]], [c, 0, z], [c, h, z], [c, h, s[2]], [-1, 0, 0], D, granit(T.granit, z - s[2], 5));
        });
        krata(a + 0.5, z - 0.5, b, z - 0.5, h, g, 8, 2.6); krata(a + 0.5, y + 0.5, b, y + 0.5, h, g, 8, 6);
      })();

      /* ---------- pawilon dawnego odwachu ---------- */
      (function () {
        var OP = [[PX0, PY1], [PX1, PY1], [PX1, PY0], [PX0, PY0]], c = (PX0 + PX1) / 2, i, GP = odsun(OP, 3), pp = (PX1 - PX0) / 2 + 3, H = PH + 1.6, A = [c, PY1 + 3 - pp], B = [c, PY0], u = tx(T.naroze2);
        function f(a, b) { return H + 0.33 * Math.max(0, Math.min(a - PX0 + 3, PX1 + 3 - a, PY1 + 3 - b)); }
        /* mur z oknami w osiach os; para przy narożniku stoi ciasno, na rogach zostaje gładki tynk; duze = numery osi z dużym okulusem, dr = oś drzwi */
        function mury(ax, ay, bx, by, os, duze, dr) {
          var L = Math.hypot(bx - ax, by - ay), dx = (bx - ax) / L, dy = (by - ay) / L, k = 0, hm = PH - 28 * 15.5 / 37, dol = [T.okP[0], T.okP[1] + 40.1, 53, 115.9];
          function mur(a, b, r, sz, h0, h1) { kafel(ax + dx * a, ay + dy * a, ax + dx * b, ay + dy * b, h0, h1, r, sz); }
          os.forEach(function (o, i) { var g = i === dr ? 11 : 7; if (o - g > k + 0.01) mur(k, o - g, T.okP, 0, PC, PH); k = o + g; if (i === dr) mur(o - g, k, T.drzP, 22, PC, PH); else if (duze.indexOf(i) >= 0) mur(o - g, k, T.okP, 15.5, PC, PH); else { mur(o - g, k, dol, 15.5, PC, hm); mur(o - g, k, T.okMP, 15.5, hm, PH); } }); mur(k, L, T.okP, 0, PC, PH);
        }
        var OSB = [14, 28, 45, 62, 79, 96, 113, 130], dl = PY1 - PY0; mury(PX0, PY1, PX1, PY1, [15, 29, 47, 65, 79], [0, 1, 3, 4], 2); mury(PX1, PY1, PX1, PY0, OSB, [0]); mury(PX0, PY0, PX0, PY1, OSB.map(function (o) { return dl - o; }).reverse(), [7]);
        for (i = 0; i < 4; i++) { // rabata wzdłuż boku: niski żywopłocik, na wierzchu kwiaty
          var xa = PX1 + 1, xb = PX1 + 5.8, ya = PY1 - 18 - i * 30, yb = ya - 30, kw = R.tx(T.kwiaty[0] + i * 34, T.kwiaty[1] + 6, 68, 12); bryla(xa, yb, KR, xb - xa, 30, 1.7, BI, R.tx(T.zywoplot[0], T.zywoplot[1] + 4, 80, 6), BI, 1);
          q4([xb, KR + 1.7, ya], [xb, KR + 1.7, yb], [xa, KR + 2.6, yb], [xa, KR + 2.6, ya], [0.2, 1, 0], BI, kw);
        }
        OP.forEach(function (a, i) { if (i === 2) return; var b = OP[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dy = (b[1] - a[1]) / L; [-0.4, L - 5].forEach(function (s) { var x = a[0] + dx * s - dy * 0.4, y = a[1] + dy * s + dx * 0.4; R.quad([x, PC, y], [x + dx * 5.4, PC, y + dy * 5.4], [x + dx * 5.4, PG - 0.6, y + dy * 5.4], [x, PG - 0.6, y], [-dy, 0, dx], BI, s > 0 ? [u[2], u[1], u[0], u[3]] : u); }); });
        listwa(OP, [[0, 1], [PC - 0.6, 1], [PC + 0.1, -0.1]], '#dfd5c2', JAK); listwa(OP, [[PG - 0.8, 0.1], [PG - 0.5, 1], [PG + 0.4, 1.3]], KRE, JAS); listwa(OP, [[PG + 0.4, 1.3], [PG + 0.8, 0.1]], OBR); listwa(OP, [[PH - 1.4, 0.1], [PH - 1, 1], [PH, 1.3], [PH + 0.2, 2.3]], KRE, JAS); listwa(OP, [[PH + 0.2, 2.3], [PH + 0.3, 3], [H, 3]], '#4a5057');
        blacha([GP[0], GP[1], A], f, 0, [0, 1, 0.33], BP2); blacha([GP[1], [PX1 + 3, PY0], B, A], f, 1, [0.33, 1, 0], BP2); blacha([[PX0 - 3, PY0], GP[0], A, B], f, 1, [-0.33, 1, 0], BP2);
        q4([c - 6, f(c, A[1] + 15) + 1.2, A[1] + 15], [c + 6, f(c, A[1] + 15) + 1.2, A[1] + 15], [c + 6, f(c, A[1] + 5) + 1.2, A[1] + 5], [c - 6, f(c, A[1] + 5) + 1.2, A[1] + 5], [0, 1, 0.33], '#c4d2dc'); bryla(c - 6, A[1] + 15, f(c, A[1] + 15) - 0.6, 12, 0.4, 1.8, '#4b5057');
        bryla(c - 9, PY1, KR, 18, 5, 1.2, KA, GRA); [[PX0 + 0.8, PY1 + 0.9], [PX1 - 0.8, PY1 + 0.9]].forEach(function (a) { R.walec(a[0], a[1], KR, 0.5, 0.5, PH - 1, 5, '#5b4540'); });
      })();

      /* ---------- pięciopiętrowy blok, który na każdym zdjęciu stoi w głębi; od południa opiera się o niego dach pawilonu ---------- */
      (function () {
        var OB2 = [[PX0, PY0], [PX1, PY0], [PX1, BY0], [PX0, BY0]], UK = ['PBKP', 'BPKB', 'PPKP'], ST = [T.blS, T.blD, T.blS, T.blS], i, j;
        OB2.forEach(function (a, n) {
          var b = OB2[(n + 1) % 4], ile = n % 2 ? 2 : 4; for (i = 0; i < ile; i++) for (j = n ? 0 : 2; j < 5; j++) {
            var c = i / ile, d = (i + 1) / ile, r = j === 4 ? T.blG : j ? T['bl' + UK[(j + n) % 3][n % 2 ? i * 3 : i]] : ST[(i + n) % 4], slepa = !n && j === 2 && (i === 1 || i === 2); // te dwa okna zasłaniałby dach pawilonu
            kafel(a[0] + (b[0] - a[0]) * c, a[1] + (b[1] - a[1]) * c, a[0] + (b[0] - a[0]) * d, a[1] + (b[1] - a[1]) * d, BP[j], BP[j + 1], r, slepa ? 0 : BO);
          }
        });
        listwa(OB2, [[BP[1] - 0.6, 0.1], [BP[1] - 0.3, 1], [BP[1] + 0.5, 0.1]], '#c9bba6', BIA); listwa(OB2, [[BP[4] - 0.8, 0.1], [BP[4] - 0.4, 1.3], [BP[4] + 0.6, 1.5], [BP[4] + 0.9, 0.1]], '#8f7359', BIA); listwa(OB2, [[BP[5] - 1, 0.1], [BP[5] - 0.6, 1.4], [BP[5] + 0.4, 1.6], [BP[5] + 0.5, -1.2], [BP[5] - 0.9, -1.3]], '#84705b', BIA);
        R.quad([PX0, BP[5] - 0.8, PY0], [PX1, BP[5] - 0.8, PY0], [PX1, BP[5] - 0.8, BY0], [PX0, BP[5] - 0.8, BY0], [0, 1, 0], '#6f6c68'); [[10118, 2422, 9, 6, 8], [10150, 2450, 7, 5, 6], [10178, 2418, 9, 6, 8], [10186, 2452, 5, 5, 5], [10112, 2453, 5, 5, 5]].forEach(function (a) { bryla(a[0], a[1], BP[5] - 0.8, a[2], a[3], a[4], '#a39583', BIA, '#5b534b'); });
        R.walec(10166, 2436, BP[5] - 0.8, 0.45, 0.3, 24, 4, '#8f969c'); [17, 20, 23].forEach(function (h) { tasma([10161, BP[5] + h - 1, 2436], [10171, BP[5] + h - 1, 2436], 0.5, [0, 0, 1], '#8f969c'); });
      })();

      /* ---------- nawierzchnie: jasny granit w polach, ciemniejsze pasy w osi narożników ratusza ---------- */
      var jas = '#d9d3c7', cie = '#9f9a91'; R.ziemia(q.x, q.y, q.x2, q.y2, KR + 0.3, jas, R.PLYTY); R.ziemia(p.x, p.y, p.x2, p.y2, KR + 0.3, jas, R.PLYTY);
      [q, p].forEach(function (k) { var A = k === q ? PY1 - 6 : k.y; [9918, 10042, 10106, 10200].forEach(function (a) { if (k === p || a !== 9918 && a !== 10200) R.ziemia(a - 3, k === q && a === 10042 ? Y1 + 14 : A, a + 3, k.y2, KR + 0.5, cie, R.KOSTKA); }); [k === q ? 2640 : 2876, k === q ? 0 : 2918, k === q ? 0 : 3000, k === q ? 0 : 3042].forEach(function (b) { if (b) R.ziemia(k.x, b - 2, k.x2, b + 2, KR + 0.7, '#b8b2a7', R.KOSTKA); }); });
      function kolo(x, y, r0, r1, h, kol, w, n) { for (var i = 0; i < n; i++) { var a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI, k = Array.isArray(kol) ? kol[i % kol.length] : kol; R.ziemia4([x + Math.cos(a) * r0, h, y + Math.sin(a) * r0], [x + Math.cos(b) * r0, h, y + Math.sin(b) * r0], [x + Math.cos(b) * r1, h, y + Math.sin(b) * r1], [x + Math.cos(a) * r1, h, y + Math.sin(a) * r1], k, w); } }
      kolo(FX, FY, 0, 40, KR + 0.9, '#e2dcd0', R.KOSTKA, 24); kolo(FX, FY, 33, 37, KR + 1.1, ['#b98f78', cie], R.KOSTKA, 32);

      /* fontanna: granitowa misa, na cokole dziewczynka z gołębiami */
      var BR = '#8a6a48', BR2 = '#6f5238', f = FY; R.profil(FX, f, [[KR, 25], [KR + 1, 25], [KR + 1.4, 23.8], [KR + 6, 24.2], [KR + 6.6, 25], [KR + 8, 25], [KR + 8, 21], [KR + 3, 20.6]], 24, '#e6e0d4', 0, 0, GRA);
      (function () { var u = tx(T.woda), uu = (u[0] + u[2]) / 2, vv = (u[1] + u[3]) / 2, du = (u[2] - u[0]) / 2, dv = (u[3] - u[1]) / 2, G = [0, 1, 0], n = 24; for (var i = 0; i < n; i++) { var a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI; tr([FX, KR + 5.6, f], [FX + Math.cos(a) * 21, KR + 5.6, f + Math.sin(a) * 21], [FX + Math.cos(b) * 21, KR + 5.6, f + Math.sin(b) * 21], G, G, G, BI, [uu, vv], [uu + Math.cos(a) * du, vv + Math.sin(a) * dv], [uu + Math.cos(b) * du, vv + Math.sin(b) * dv]); } })();
      R.profil(FX, f, [[KR + 4, 7], [KR + 9, 5.6], [KR + 10, 6.4], [KR + 11.4, 6.4], [KR + 11.4, 0.1]], 12, '#d6cfc2', 0, 0, GRA);
      /* strugi wody: trójkątne rurki o wspólnych przekrojach, więc na zgięciach nie ma szpar; normalne do góry, żeby świeciły równo */
      for (i = 0; i < 12; i++) (function (o) {
        var c = Math.cos(o), s = Math.sin(o), W = R.swiec('#eefaff'), U = [0.75, 1 - 0.5 / 16], pop = null, od = S.n.length, j, k;
        for (j = 0; j <= 6; j++) { var t = j / 6, r = 19.6 - t * 9.6, h = KR + 5.6 + 34 * t * (1 - t), dh = 34 * (1 - 2 * t), l = Math.hypot(9.6, dh), g = 0.18 + t * 0.16, prz = [];
          for (k = 0; k < 4; k++) { var b = k * 2 / 3 * PI + PI / 2, w = Math.sin(b), z = Math.cos(b), n = [-c * dh / l * w - s * z, -9.6 / l * w, -s * dh / l * w + c * z]; prz.push([[FX + c * r + n[0] * g, h + n[1] * g, f + s * r + n[2] * g], n]); }
          if (pop) for (k = 0; k < 3; k++) { var A = pop[k], B = pop[k + 1], C = prz[k + 1], D = prz[k]; tr(A[0], B[0], C[0], A[1], B[1], C[1], W, U, U, U); tr(A[0], C[0], D[0], A[1], C[1], D[1], W, U, U, U); } pop = prz; }
        for (; od < S.n.length; od += 3) { S.n[od] = 0; S.n[od + 1] = 1; S.n[od + 2] = 0; }
      })((i + 0.5) / 12 * 2 * PI);
      dziewczynka(FX, f, KR + 11.4);
      function golab(x, y, h, kat, lot, kol) { // tułów, szyja, głowa, ogon i skrzydła: rozłożone (lot) albo złożone
        var c = Math.cos(kat), s = Math.sin(kat); kol = kol || BR; function P(u, v, g) { return [x + c * u - s * v, h + g, y + s * u + c * v]; } function n(u, v, g) { return [c * u - s * v, g, s * u + c * v]; } var cie = R.mn(R.rgb(kol), 0.72);
        kula(x, y, h + 1.5, 1.9, 1, 1.05, kol, kat, 7, 4); rura(P(0.9, 0, 1.7), P(1.6, 0, 2.9), 0.8, 0.5, kol, 5); kula(P(1.7, 0, 0)[0], P(1.7, 0, 0)[2], h + 3, 0.7, 0.55, 0.6, kol, kat, 5, 3);
        [1, -1].forEach(function (z) { q4(P(-1.1, -0.6, 1.9), P(-1.1, 0.6, 1.9), P(-3.3, 0.7, 1.2), P(-3.3, -0.7, 1.2), [0, z, 0], cie); if (!lot) return q4(P(1, z * 0.75, 1.9), P(-0.7, z * 1.08, 1.1), P(-2.3, z * 0.5, 1.5), P(-0.2, z * 0.62, 2.45), n(0, z, 0.5), cie); [1, -1].forEach(function (g) { q4(P(1.2, z * 0.6, 2), P(-1.1, z * 0.6, 1.8), P(-2, z * 4.2, 3.6), P(-0.9, z * 4.7, 3.9), [0, g, 0], kol); }); });
      }
      function dziewczynka(x, y, h) { // idzie na północ, ku ratuszowi; w górze gołąb zrywający się z dłoni
        [-1, 1].forEach(function (s) { rura([x + s * 1, h, y + s * 0.5], [x + s * 0.9, h + 5.4, y], 0.62, 0.8, BR); kula(x + s * 1, y + s * 0.5 - 0.5, h + 0.5, 0.75, 1.3, 0.55, BR2, 0, 6, 3); });
        R.profil(x, y, [[h + 4.6, 4.1], [h + 5.4, 3.7], [h + 8, 2.7], [h + 9.6, 1.75], [h + 11.4, 2], [h + 12.7, 1.5], [h + 13.3, 0.7]], 10, BR, 0, 1); R.profil(x, y, [[h + 4.6, 4.1], [h + 4.9, 1]], 10, BR2);
        rura([x, h + 13, y], [x, h + 14.4, y], 0.6, 0.6, BR); kula(x, y - 0.1, h + 15.6, 1.45, 1.5, 1.7, BR, 0, 9, 6); kula(x, y + 0.45, h + 16, 1.65, 1.5, 1.65, BR2, 0, 9, 6); [-1, 1].forEach(function (s) { rura([x + s * 1.3, h + 15.6, y + 0.9], [x + s * 1.9, h + 12.2, y + 1.6], 0.55, 0.25, BR2); });
        rura([x + 1.7, h + 12.4, y], [x + 4.2, h + 14.2, y - 0.8], 0.58, 0.5, BR); rura([x + 4.2, h + 14.2, y - 0.8], [x + 5, h + 17.6, y - 1.6], 0.5, 0.38, BR); golab(x + 5.2, y - 1.8, h + 17.6, -0.7, 1);
        rura([x - 1.7, h + 12.4, y], [x - 4, h + 10.6, y - 1], 0.58, 0.5, BR); rura([x - 4, h + 10.6, y - 1], [x - 6, h + 11.6, y - 2.6], 0.5, 0.38, BR); golab(x - 6.4, y - 2.8, h + 11.6, -2.4, 0); golab(x + 3.6, y + 3, h, 0.8, 0); golab(x - 3, y + 3.6, h, 2.2, 0);
      }
      [[0.4, 0], [2.2, 1], [3.9, 0], [5.2, 0]].forEach(function (a) { golab(FX + Math.cos(a[0]) * 23, f + Math.sin(a[0]) * 23, KR + 8, a[0] + 2.4, a[1]); }); [[9996, 2994, 1], [10004, 3003, 2.5], [9989, 3006, 4], [10011, 2990, 5.4], [10106, 2928, 0.4]].forEach(function (a) { golab(a[0], a[1], KR + 0.7, a[2], 0, '#8f949e'); });

      /* pomnik: czarny granitowy cokół, na nim postać w długim, rozwianym płaszczu */
      [[9, 1.6], [7.8, 1.6]].forEach(function (a, i) { bryla(MX - a[0], MY - a[0], KR + i * 1.6, 2 * a[0], 2 * a[0], a[1], '#c4beb4', GRA); }); bryla(MX - 6.2, MY - 6.2, KR + 3.2, 12.4, 12.4, 13, BI, CZG); R.quad([MX - 4, KR + 7, MY + 6.4], [MX + 4, KR + 7, MY + 6.4], [MX + 4, KR + 12, MY + 6.4], [MX - 4, KR + 12, MY + 6.4], [0, 0, 1], '#8d8478');
      (function (x, y, h) {
        var K1 = '#544d44', K2 = '#3d3832', n = 14; bryla(x - 4.6, y - 3.8, h, 9.2, 7.6, 1.2, K2); h += 1; [-1, 1].forEach(function (s) { rura([x + s * 1.3, h, y], [x + s * 1.2, h + 6, y], 1.1, 1.2, K2); kula(x + s * 1.3, y + 0.9, h + 0.6, 0.95, 1.8, 0.75, K2, 0, 6, 3); });
        [[3, 7.5], [7.5, 11], [11, 15.4], [15.4, 17.4], [17.4, 18.2]].forEach(function (z) { function P(i, g) { var a = i / n * 2 * PI, r = g < 4 ? 4 : g < 8 ? 3.2 : g < 12 ? 2.3 : g < 16 ? 3 : g < 17.6 ? 2.6 : 1, w = Math.max(0, 9 - g) * 0.62 * Math.max(0, Math.cos(a + 0.4)); return [x + Math.cos(a) * r + w, h + g + (w > 1.4 ? w * 0.35 : 0), y + Math.sin(a) * r * 0.82]; } for (var i = 0; i < n; i++) { var c = (i + 0.5) / n * 2 * PI; q4(P(i, z[0]), P(i + 1, z[0]), P(i + 1, z[1]), P(i, z[1]), [Math.cos(i / n * 2 * PI), 0.1, Math.sin(i / n * 2 * PI)], i % 3 ? K1 : R.mn(R.rgb(K1), 0.88), BIA, [Math.cos((i + 1) / n * 2 * PI), 0.1, Math.sin((i + 1) / n * 2 * PI)]); if (z[0] === 3) q4(P(i, 3), P(i + 1, 3), [x, h + 4, y], [x, h + 4, y], [Math.cos(c) * 0.1, -1, 0], K2); } });
        kula(x, y + 0.2, h + 20, 1.35, 1.5, 1.75, K1, 0, 8, 5); R.profil(x, y + 0.3, [[h + 20.6, 1.8], [h + 21.6, 2], [h + 22.2, 1.7], [h + 22.3, 0.1]], 9, K2); q4([x - 1.5, h + 20.7, y + 1.8], [x + 1.5, h + 20.7, y + 1.8], [x + 1, h + 20.5, y + 3], [x - 1, h + 20.5, y + 3], [0, 1, 0], K2); [-1, 1].forEach(function (s) { rura([x + s * 2.8, h + 16.6, y], [x + s * 3.5, h + 12.2, y + 0.8], 1, 0.9, K1); rura([x + s * 3.5, h + 12.2, y + 0.8], [x + s * 0.4, h + 10.2, y + 3], 0.9, 0.6, K1); });
      })(MX, MY, KR + 16.2);

      /* granitowe ławy z drewnianym siedziskiem, żywopłoty w granitowych obrzeżach, donice z płaczącymi drzewkami i drewniane leżaki */
      LAWY.forEach(function (a) { var w = a[2] ? 8 : 34, h = a[2] ? 34 : 8, x = a[0] - w / 2, y = a[1] - h / 2; bryla(x, y, KR, w, h, 4.6, '#a9a49c', GRA); if (a[2]) bryla(x + 0.6, y + 7, KR + 4.6, w - 1.2, 20, 0.9, BI, DES); else bryla(x + 7, y + 0.6, KR + 4.6, 20, h - 1.2, 0.9, BI, DES); });
      KLOMBY.forEach(function (a) { bryla(a[0], a[1], KR, a[2], a[3], 3, '#b9b3a8', GRA); for (var i = 0; i < 3; i++) bryla(a[0] + 1.6 + i * (a[2] - 3.2) / 3, a[1] + 2, KR + 3, (a[2] - 3.2) / 3, a[3] - 4, 4.4 + (i % 2) * 0.5, BI, tx(T.zywoplot)); R.quad([a[0] + 1, KR + 3.2, a[1] + a[3] - 0.2], [a[0] + a[2] - 1, KR + 3.2, a[1] + a[3] - 0.2], [a[0] + a[2] - 1, KR + 4.6, a[1] + a[3] - 2], [a[0] + 1, KR + 4.6, a[1] + a[3] - 2], [0, 1, 0.3], BI, tx(T.kwiaty)); });
      DONICE.forEach(function (a, k) {
        var x = a[0], y = a[1], i; bryla(x - 6.4, y - 6.4, KR, 12.8, 12.8, 7.4, '#c9c3b8', GRA, '#5a4a38'); kula(x - 2.4, y + 2, KR + 7.8, 3.4, 3.2, 2.4, '#3f682d', 0, 7, 4); kula(x + 2.8, y - 1.6, KR + 7.6, 3.2, 3.4, 2, '#4a7533', 1, 7, 4); rura([x, KR + 7, y], [x + 0.4, KR + 26, y], 0.75, 0.5, '#d9d1c3');
        kula(x + 0.4, y, KR + 26.2, 5, 5, 2.6, '#76904a', k, 8, 5); for (i = 0; i < 34; i++) (function (c, wn, dl, ro) { // zwisające pędy brzozy w dwóch warstwach, każdy z innym kawałkiem listowia, na przemian szersze i węższe; od środka ich nie widać, więc korona jest przewiewna
          var co = Math.cos(c), si = Math.sin(c), G = R.tx(T.wierzba[0] + i * 17 % 66, T.wierzba[1], 13, 50), h1 = 26.6 - dl, pt = [[2, 28.4, 0.9], [ro * 0.8, 26.6, 1.3], [ro, 26.6 - h1 * 0.36, 0.8], [ro * 1.03, 26.6 - h1 * 0.66, 1.15], [ro * 1.02, dl, 0.45]].map(function (t) { return [[x + 0.4 + co * t[0] + si * t[2], KR + t[1], y + si * t[0] - co * t[2]], [x + 0.4 + co * t[0] - si * t[2], KR + t[1], y + si * t[0] + co * t[2]]]; });
          for (var j = 0; j < 4; j++) q4(pt[j + 1][0], pt[j + 1][1], pt[j][1], pt[j][0], [co, j ? 0.45 : 1.6, si], wn ? '#98a57e' : ['#ffffff', '#eaf0d6', '#d8e2c2'][i % 3], [G[0], G[3] - (G[3] - G[1]) * (j + 1) / 4, G[2], G[3] - (G[3] - G[1]) * j / 4]);
        })(i * 2.39996 + k, i % 8 > 4, 10 + (i * 7 % 11) * 0.95, i % 8 > 4 ? 4.8 + i % 3 * 0.6 : 7 + (i * 5 % 7) * 0.45);
        if (k < 2) { var X = x + 9.5, Y0L = y - 7, Y1L = y + 7; q4([X, KR + 1.4, Y1L], [X + 9, KR + 1.4, Y1L], [X + 9, KR + 8, Y0L], [X, KR + 8, Y0L], [0, 1, 0.45], BI, DES); q4([X + 9, 0, Y0L], [X, 0, Y0L], [X, KR + 8, Y0L], [X + 9, KR + 8, Y0L], [0, 0, -1], '#d8c8b4', DES); [[X, -1], [X + 9, 1]].forEach(function (s) { tr([s[0], 0, Y1L], [s[0], 0, Y0L], [s[0], KR + 8, Y0L], [s[1], 0, 0], [s[1], 0, 0], [s[1], 0, 0], R.rgb('#8a5c34'), sr(BIA), sr(BIA), sr(BIA)); }); }
      });
      /* słup ogłoszeniowy, stojaki na rowery, tabliczka z nazwą placu */
      (function (x, y) { var n = 15, r = 5.6, i; for (i = 0; i < n; i++) { var a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI, u = T.plakat, w = i % 5, kt = Math.floor(i / 5); R.quad([x + Math.cos(b) * r, KR + 4, y + Math.sin(b) * r], [x + Math.cos(a) * r, KR + 4, y + Math.sin(a) * r], [x + Math.cos(a) * r, KR + 21, y + Math.sin(a) * r], [x + Math.cos(b) * r, KR + 21, y + Math.sin(b) * r], [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)], BI, R.tx(u[0] + kt * 44 + 44 * (4 - w) / 5, u[1], 44 / 5, u[3])); } R.profil(x, y, [[KR, 6.4], [KR + 3.4, 6.4], [KR + 4, 5.7]], n, '#3f5a48'); R.profil(x, y, [[KR + 21, 5.7], [KR + 21.4, 7], [KR + 23.2, 7.2], [KR + 24, 6.4], [KR + 26.6, 4.4], [KR + 28.6, 1], [KR + 31, 0.2]], n, '#3f5a48', 0, 1); })(SLUP[0], SLUP[1]);
      for (i = 0; i < 5; i++) (function (x, y) { var pop = null, k; [[-3.6, 0], [-3.6, 5.4], [-2.4, 7], [2.4, 7], [3.6, 5.4], [3.6, 0]].forEach(function (a) { var b = [x + a[0], KR + a[1], y]; if (pop) rura(pop, b, 0.35, 0.35, '#c6ccd0', 4); pop = b; }); if (i === 1 || i === 3) for (k = 0; k < 2; k++) (function (cx) { for (var j = 0; j < 12; j++) { var a = j / 12 * 2 * PI, b = (j + 1) / 12 * 2 * PI; tasma([cx + Math.cos(a) * 3, KR + 3.4 + Math.sin(a) * 3, y + 1.4], [cx + Math.cos(b) * 3, KR + 3.4 + Math.sin(b) * 3, y + 1.4], 0.5, [0, 0, 1], '#26282b'); } if (!k) [[0, 3.4, 3.4, 7.8], [3.4, 7.8, 9.4, 7.4], [0, 3.4, 4.6, 3.2], [4.6, 3.2, 9.4, 7.4], [4.6, 3.2, 3, 8.8], [9.4, 3.4, 9.2, 9.4], [2, 8.9, 4, 8.9], [8, 9.6, 10, 9.2]].forEach(function (l) { rura([cx + l[0], KR + l[1], y + 1.4], [cx + l[2], KR + l[3], y + 1.4], 0.35, 0.35, i === 1 ? '#c8372a' : '#2f6fb0', 4); }); })(x - 4.7 + k * 9.4); })(STOJAKI[0], STOJAKI[1] - 14 + i * 7);
      (function (x, y) { R.walec(x, y, KR, 0.7, 0.7, 25, 6, '#8f969c'); [1, -1].forEach(function (s) { var l = s > 0 ? x - 21 : x + 0.4, r = s > 0 ? x + 0.4 : x - 21; R.quad([l, KR + 19, y + s * 0.8], [r, KR + 19, y + s * 0.8], [r, KR + 23.6, y + s * 0.8], [l, KR + 23.6, y + s * 0.8], [0, 0, s], BI, tx(T.napis)); }); })(10196, 2656);

      /* srebrne latarnie placu: cztery wygięte ramiona ze szklanymi kulami, w połowie słupa kosz pelargonii */
      LAMPY.forEach(function (a) {
        var x = a[0], y = a[1], SR2 = '#e6eaed', k, i; R.cienkie(x, y); R.profil(x, y, [[KR, 2], [KR + 1.2, 1.9], [KR + 1.6, 1], [38, 0.85], [38.3, 1.3], [64, 1.2], [64.5, 0.8], [80, 0.4]], 7, SR2, 0, 1);
        for (k = 0; k < 4; k++) { var w = a[2] + k * PI / 2, c = Math.cos(w), s = Math.sin(w), pop = null; for (i = 0; i <= 5; i++) { var t = i / 5 * PI * 1.06, u = [x + c * (5.2 - Math.cos(t) * 5.2), 65 + Math.sin(t) * 7.4 - (i === 5 ? 1 : 0), y + s * (5.2 - Math.cos(t) * 5.2)]; if (pop) belka3(pop, u, SR2); pop = u; } R.walec(x + c * 10.3, y + s * 10.3, 63.2, 0.9, 0.5, 1.8, 5, SR2); } R.wlasne();
        for (k = 0; k < 4; k++) { // kula z mlecznego szkła, od góry w srebrnej oprawie, która nie świeci
          var od = S.p.length; kula(x + Math.cos(a[2] + k * PI / 2) * 10.3, y + Math.sin(a[2] + k * PI / 2) * 10.3, 61, 2.7, 2.7, 2.7, '#c3c8cb', 0, 8, 5, tx(T.klosz));
          for (; od < S.p.length; od += 9) { var cz = S.p[od + 1] + S.p[od + 4] + S.p[od + 7] > 3 * 62.2; for (i = od; i < od + 9; i += 3) if (cz) { S.c[i] = 0.55; S.c[i + 1] = 0.58; S.c[i + 2] = 0.61; S.u[i / 3 * 2] = BIA[0]; S.u[i / 3 * 2 + 1] = BIA[1]; } else { S.n[i] *= 0.6; S.n[i + 1] = 0.62 + S.n[i + 1] * 0.45; S.n[i + 2] *= 0.6; } }
        }
      });
      function belka3(a, b, k) { var g = 0.45, dx = b[0] - a[0], dy = b[2] - a[2], d = Math.hypot(dx, dy) || 1, n = [-dy / d * g, dx / d * g]; [1, -1].forEach(function (z) { R.quad([a[0] + n[0] * z, a[1] - g, a[2] + n[1] * z], [b[0] + n[0] * z, b[1] - g, b[2] + n[1] * z], [b[0] + n[0] * z, b[1] + g, b[2] + n[1] * z], [a[0] + n[0] * z, a[1] + g, a[2] + n[1] * z], [n[0] * z, 0, n[1] * z], k); }); R.quad([a[0] - n[0], a[1] + g, a[2] - n[1]], [b[0] - n[0], b[1] + g, b[2] - n[1]], [b[0] + n[0], b[1] + g, b[2] + n[1]], [a[0] + n[0], a[1] + g, a[2] + n[1]], [0, 1, 0], k); R.quad([a[0] + n[0], a[1] - g, a[2] + n[1]], [b[0] + n[0], b[1] - g, b[2] + n[1]], [b[0] - n[0], b[1] - g, b[2] - n[1]], [a[0] - n[0], a[1] - g, a[2] - n[1]], [0, -1, 0], k); }
      MASZTY.forEach(function (a, i) { R.cienkie(a[0], a[1]); R.profil(a[0], a[1], [[KR, 1.8], [KR + 1.4, 1.6], [KR + 1.6, 0.9], [92, 0.5]], 6, '#d5dade'); R.wlasne(); kula(a[0], a[1], 92.6, 0.9, 0.9, 0.9, '#e8c55a', 0, 6, 4); flaga(a[0], a[1], 91, 14.5, 9.4, i % 2 ? PL : MIASTO); });

      /* odnowiony tynk ma być jasny: pionowe ściany łapią trochę światła z góry, a odwrócone od słońca więcej, żeby z tyłu też było widać barwy */
      for (i = 0; i < S.n.length; i += 3) if (Math.abs(S.n[i + 1]) < 0.15) { var od2 = Math.max(0, S.n[i] * 0.52 - S.n[i + 2] * 0.42), yn = 0.24 + od2 * 1.5, dn = Math.hypot(S.n[i], yn, S.n[i + 2]); S.n[i] /= dn; S.n[i + 1] = yn / dn; S.n[i + 2] /= dn; }
    }
  });
})();
