/* Plan miasta Krzywogród: ulice, kwartały, budynki, zieleń, woda, miejsca. Bez DOM-u.
   Korzystają z niego symulacja (swiat.js), obraz 3D (miasto3d.js) i mapki (mapa.js).
   Jednostka: 10 = metr. Oś x na wschód, y na południe, z w górę. */
var Plan = (function () {
  var Cz = typeof Czestochowa !== 'undefined' ? Czestochowa : require('./czestochowa.js'); // ukryta dolina na wschód od miasta
  var X = [170, 860, 1590, 2400, 3200, 3960, 4560, 5330, 6150, 6960, 7700, 8400];
  var Y = [170, 850, 1500, 2250, 2960, 3680, 4350, 5030, 5720];
  var SZER = 8570, WYS = 6720, POL = 70, MARG = 96, LAD = 5720 + 330, CALA = Cz.D.x2; // LAD: gdzie kończy się plaża; SZER: samo miasto, CALA: z doliną
  var ULV = ['Leśna', 'Blokowa', 'Kanapowa', 'Krzywa', 'Ratuszowa', 'Nadrzeczna', 'Prawobrzeżna', 'Giełdowa', 'Hutnicza', 'Złomowa', 'Srebrna', 'Skarpowa'];
  var ULH = ['Obwodnica Północna', 'Lotnicza', 'Kominowa', 'Targowa', 'aleja Prezesów', 'Kolejowa', 'Portowa', 'Kwiatowa', 'Bulwar Nadmorski'];
  var zi = 20261231;
  function l() { zi = zi + 0x6D2B79F5 | 0; var t = Math.imul(zi ^ zi >>> 15, 1 | zi); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  function z(a, b) { return a + l() * (b - a); }
  function jeden(t) { return t[Math.floor(l() * t.length)]; }

  /* kolumna, rząd, szerokość, wysokość, typ, nazwa dzielnicy */
  var KW = [
    [0, 0, 1, 1, 'L', 'Las Krzywoński'], [1, 0, 1, 1, 'B', 'Tysiąclatki'], [2, 0, 1, 1, 'B', 'Tysiąclatki'], [3, 0, 1, 1, 'O', 'Stare Domki'], [4, 0, 1, 1, 'H', 'Szpital Miejski'], [5, 0, 1, 2, 'W', 'Rzeka Krzywa'], [6, 0, 3, 1, 'A', 'Aeroklub'], [9, 0, 2, 1, 'L', 'Las Hutniczy'],
    [0, 1, 1, 1, 'D', 'Działki Relaks'], [1, 1, 1, 1, 'B', 'Tysiąclatki'], [2, 1, 2, 1, 'S', 'Stadion Krzywiaka'], [4, 1, 1, 1, 'M', 'Market Żuczek'], [6, 1, 1, 1, 'F', 'Huta Zgoda'], [7, 1, 1, 1, 'F', 'Huta Zgoda'], [8, 1, 1, 1, 'G', 'Garaże Hutnicze'], [9, 1, 1, 1, 'Q', 'Złomowisko'], [10, 1, 1, 1, 'L', 'Las Hutniczy'],
    [0, 2, 1, 1, 'G', 'Garaże na Żabiej'], [1, 2, 1, 1, 'O', 'Stare Domki'], [2, 2, 1, 1, 'K', 'Stare Miasto'], [3, 2, 1, 1, 'K', 'Stare Miasto'], [4, 2, 1, 1, 'K', 'Stare Miasto'], [5, 2, 1, 2, 'W', 'Rzeka Krzywa'], [6, 2, 1, 1, 'Y', 'Centrum'], [7, 2, 1, 1, 'Y', 'Centrum'], [8, 2, 1, 1, 'N', 'Stacja Pod Hutą'], [9, 2, 1, 1, 'B', 'Osiedle Hutnik'], [10, 2, 1, 1, 'D', 'Działki Pod Lasem'],
    [0, 3, 1, 2, 'L', 'Las Zachodni'], [1, 3, 1, 1, 'T', 'Bazar'], [2, 3, 1, 1, 'K', 'Stare Miasto'], [3, 3, 1, 1, 'R', 'Rynek Krzywy'], [4, 3, 1, 1, 'K', 'Stare Miasto'], [6, 3, 1, 1, 'Y', 'Centrum'], [7, 3, 1, 1, 'Y', 'Centrum'], [8, 3, 1, 1, 'C', 'Komenda Główna'], [9, 3, 1, 1, 'B', 'Osiedle Hutnik'], [10, 3, 1, 1, 'B', 'Osiedle Hutnik'],
    [1, 4, 1, 1, 'N', 'Stacja Zachód'], [2, 4, 1, 1, 'K', 'Stare Miasto'], [3, 4, 1, 1, 'P', 'Park Miejski'], [4, 4, 1, 1, 'U', 'Katedra'], [5, 4, 1, 2, 'W', 'Rzeka Krzywa'], [6, 4, 1, 1, 'Y', 'Centrum'], [7, 4, 1, 1, 'X', 'Budowa Apartamentów'], [8, 4, 1, 1, 'Y', 'Centrum'], [9, 4, 1, 1, 'O', 'Pod Skarpą'], [10, 4, 1, 1, 'L', 'Skarpa'],
    [0, 5, 1, 1, 'G', 'Garaże Kolejowe'], [1, 5, 2, 1, 'Z', 'Dworzec Główny'], [3, 5, 1, 1, 'K', 'Nowe Miasto'], [4, 5, 1, 1, 'M', 'Galeria Krzywa'], [6, 5, 1, 1, 'K', 'Zaułek Portowy'], [7, 5, 1, 1, 'H', 'Klinika Portowa'], [8, 5, 1, 1, 'N', 'Stacja Wschód'], [9, 5, 1, 1, 'V', 'Srebrny Stok'], [10, 5, 1, 1, 'V', 'Srebrny Stok'],
    [0, 6, 1, 1, 'B', 'Osiedle Nadmorskie'], [1, 6, 1, 1, 'B', 'Osiedle Nadmorskie'], [2, 6, 1, 1, 'G', 'Garaże na Kwiatowej'], [3, 6, 1, 1, 'O', 'Letnisko'], [4, 6, 1, 1, 'O', 'Letnisko'], [5, 6, 1, 2, 'W', 'Ujście Krzywej'], [6, 6, 2, 2, 'J', 'Port'], [8, 6, 1, 1, 'X', 'Budowa Osiedla'], [9, 6, 1, 1, 'V', 'Srebrny Stok'], [10, 6, 1, 1, 'V', 'Srebrny Stok'],
    [0, 7, 1, 1, 'D', 'Działki Nad Morzem'], [1, 7, 1, 1, 'O', 'Letnisko'], [2, 7, 1, 1, 'C', 'Komisariat Plażowy'], [3, 7, 1, 1, 'T', 'Bazar Letni'], [4, 7, 1, 1, 'Y', 'Hotele'], [8, 7, 1, 1, 'M', 'Outlet'], [9, 7, 1, 1, 'P', 'Park Zdrojowy'], [10, 7, 1, 1, 'V', 'Srebrny Stok']
  ];
  /* podjazdy dla aut: typ, kolumna, rząd, nazwa. Stoją przy dolnej krawędzi kwartału, na wolnym placu. */
  var ST = [['dziupla', 9, 1, 'Dziupla u Zdzicha'], ['dziupla', 2, 6, 'Dziupla na Kwiatowej'], ['dziupla', 0, 2, 'Dziupla na Żabiej'], ['lakiernia', 8, 1, 'Lakiernia Hutnicza'], ['lakiernia', 4, 1, 'Lakiernia Żuczek'], ['lakiernia', 0, 5, 'Lakiernia Kolejowa'], ['lakiernia', 8, 7, 'Lakiernia Błysk'],
    ['szpital', 4, 0, 'Szpital Miejski'], ['szpital', 7, 5, 'Klinika Portowa'], ['komenda', 8, 3, 'Komenda Główna'], ['komenda', 2, 7, 'Komisariat Plażowy'], ['bank', 3, 3, 'Bank Krzywy'], ['start', 6, 0, 'Pas startowy'], ['port', 6, 6, 'Nabrzeże']];
  /* lokale przy chodniku: typ, kolumna, rząd, szyld, kolor, cena (biznes do kupienia) */
  var LO = [
    ['bron', 2, 2, 'U PETARDY', '#d93324'], ['bron', 6, 5, 'HURT-HUK', '#d93324'], ['ciuchy', 4, 2, 'SZMATEX', '#c2185b'], ['ciuchy', 7, 2, 'KRESZ', '#c2185b'],
    ['jedzenie', 4, 3, 'KEBAB U WUJA', '#ef7d22'], ['jedzenie', 1, 1, 'ZAPIEKANKI', '#ef7d22'], ['jedzenie', 9, 3, 'BAR MLECZNY', '#ef7d22'], ['jedzenie', 6, 3, 'PIEROGARNIA', '#ef7d22'], ['jedzenie', 4, 7, 'GOFRY', '#ef7d22'],
    ['biznes', 3, 2, 'LOMBARD', '#2f8a3a', 600], ['biznes', 2, 4, 'BILARD', '#2f8a3a', 900], ['biznes', 3, 5, 'KASYNO', '#2f8a3a', 2200], ['biznes', 6, 2, 'KANTOR', '#2f8a3a', 1400], ['biznes', 8, 4, 'KLUB NOC', '#2f8a3a', 1800], ['biznes', 7, 3, 'WIEŻOWIEC', '#2f8a3a', 4000], ['biznes', 10, 2 + 1, 'SOLARIUM', '#2f8a3a', 700], ['biznes', 1, 6, 'SKLEP 24H', '#2f8a3a', 500],
    ['meta', 2, 3, 'MELINA', '#1d5fbf']
  ];

  var kwartaly = [], budynki = [], drzewa = [], woda = [], graty = [], parking = [], strefy = [], ozdoby = [], wezly = [], krawedzie = [], rampy = [], lampy = [], krasnale = [], murki = [], brak = {}, i, j, k;
  KW.forEach(function (q) {
    for (i = 1; i < q[2]; i++) for (j = 0; j < q[3]; j++) brak['v' + (q[0] + i) + ',' + (q[1] + j)] = 1;
    for (j = 1; j < q[3]; j++) for (i = 0; i < q[2]; i++) brak['h' + (q[0] + i) + ',' + (q[1] + j)] = 1;
    kwartaly.push({ i: q[0], j: q[1], w: q[2], h: q[3], typ: q[4], nazwa: q[5], x: X[q[0]] + MARG, y: Y[q[1]] + MARG, x2: X[q[0] + q[2]] - MARG, y2: Y[q[1] + q[3]] - MARG });
  });
  for (i = 0; i < 11; i++) kwartaly.push({ i: i, j: 8, w: 1, h: 1, typ: 'E', nazwa: i < 5 ? 'Plaża Miejska' : i === 5 ? 'Ujście Krzywej' : i < 8 ? 'Falochron' : 'Plaża Prezesów', x: X[i] + (i ? 0 : -X[0]), y: Y[8] + MARG, x2: i === 10 ? SZER : X[i + 1], y2: WYS });

  /* ---------- ulice ---------- */
  var NX = X.length, NY = Y.length;
  for (j = 0; j < NY; j++) for (i = 0; i < NX; i++) wezly.push({ x: X[i], y: Y[j], i: i, j: j, s: [], n: wezly.length });
  function polacz(a, b) { wezly[a].s.push(b); wezly[b].s.push(a); krawedzie.push([a, b]); }
  for (j = 0; j < NY; j++) for (i = 0; i < NX; i++) {
    if (i < NX - 1 && !brak['h' + i + ',' + j]) polacz(j * NX + i, j * NX + i + 1);
    if (j < NY - 1 && !brak['v' + i + ',' + j]) polacz(j * NX + i, (j + 1) * NX + i);
  }
  var NM = wezly.length, dalej = []; // NM: ile węzłów ma samo miasto
  function trasy(cel) { // następny węzeł w stronę celu, liczone przy pierwszym pytaniu (Dijkstra po długości)
    var od = [], sk = [], zr = [], a, b, d, N = wezly.length; for (a = 0; a < N; a++) { od[a] = 1e9; sk[a] = -1; } od[cel] = 0;
    for (;;) { b = -1; for (a = 0; a < N; a++) if (!zr[a] && od[a] < 1e9 && (b < 0 || od[a] < od[b])) b = a; if (b < 0) break; zr[b] = 1; for (var t = wezly[b].g ? wezly[b].s.concat(wezly[b].g) : wezly[b].s, c = 0; c < t.length; c++) { var s = t[c]; d = od[b] + Math.abs(wezly[s].x - wezly[b].x) + Math.abs(wezly[s].y - wezly[b].y); if (d < od[s]) { od[s] = d; sk[s] = b; } } }
    return sk;
  }
  function nastepny(a, b) { if (a === b) return a; if (!dalej[b]) dalej[b] = trasy(b); var n = dalej[b][a]; return n < 0 ? a : n; }
  function najblizszy(x, y) { var b = 0, d = 1e9; wezly.forEach(function (w) { if (!w.s.length) return; var e = (w.x - x) * (w.x - x) + (w.y - y) * (w.y - y); if (e < d) { d = e; b = w.n; } }); return b; }
  /* Droga ulicami między punktami: lista punktów dla GPS. */
  function droga(x1, y1, x2, y2) {
    var a = wjazd(x1, y1), b = wjazd(x2, y2), t = [[x1, y1], [a.x, a.y]];
    if (a.e === b.e) { t.push([b.x, b.y], [x2, y2]); return t; }
    var naj = null, dl = 1e9; [0, 1].forEach(function (p) { [0, 1].forEach(function (q) { var n = a.e[p], m = b.e[q], s = Math.abs(wezly[n].x - a.x) + Math.abs(wezly[n].y - a.y) + Math.abs(wezly[m].x - b.x) + Math.abs(wezly[m].y - b.y), c = n, w = [n], kk = 0; while (c !== m && kk++ < 60) { var d = nastepny(c, m); s += Math.abs(wezly[d].x - wezly[c].x) + Math.abs(wezly[d].y - wezly[c].y); c = d; w.push(c); } if (s < dl) { dl = s; naj = w; } }); });
    naj.forEach(function (n) { t.push([wezly[n].x, wezly[n].y]); }); t.push([b.x, b.y], [x2, y2]); return t;
  }
  function wjazd(x, y) { var b = null, d = 1e9; krawedzie.forEach(function (e) { var p = wezly[e[0]], q = wezly[e[1]], px = Math.max(p.x, Math.min(q.x, x)), py = Math.max(p.y, Math.min(q.y, y)), g = Math.hypot(px - x, py - y); if (g < d) { d = g; b = { x: px, y: py, e: e }; } }); return b; }

  /* ---------- zabudowa ---------- */
  var kw, rez = null;
  function zajete(x, y, w, h, m) {
    if (x < kw.x || y < kw.y || x + w > kw.x2 || y + h > kw.y2) return true;
    if (rez && x < rez.x2 && x + w > rez.x && y < rez.y2 && y + h > rez.y) return true;
    for (var n = kw.od || 0; n < budynki.length; n++) { var b = budynki[n]; if (x < b.x + b.w + m && x + w + m > b.x && y < b.y + b.h + m && y + h + m > b.y) return true; }
    return false;
  }
  function dom(x, y, w, h, wys, o, m) {
    if (zajete(x, y, w, h, m || 0)) return null;
    var b = { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h), z: Math.round(wys), dach: o.dach || '#999999', mur: o.mur || '#cccccc', styl: o.styl || 'plaski', okna: o.okna || 0, znak: o.znak || '', kw: kw };
    budynki.push(b); return b;
  }
  function wWodzie(o, x, y, m) { m = m || 0; return o.r ? Math.hypot(x - o.x, y - o.y) < o.r + m : x > o.x - m && x < o.x2 + m && y > o.y - m && y < o.y2 + m; }
  function drzewo(x, y, r, typ) {
    if (x < 20 || y < 20 || (kw && zajete(x - 14, y - 14, 28, 28, 6)) || drzewa.some(function (d) { return Math.abs(d.x - x) < 34 && Math.hypot(d.x - x, d.y - y) < 34; })) return;
    if (woda.some(function (o) { return wWodzie(o, x, y, 24); })) return;
    drzewa.push({ x: x, y: y, r: r || z(24, 38), z: z(60, 110), typ: typ || (l() < 0.3 ? 'iglak' : 'lisc'), k: l() });
  }
  function las(n, typ) { for (var a = 0; a < n; a++) drzewo(z(kw.x + 20, kw.x2 - 20), z(kw.y + 20, kw.y2 - 20), 0, typ); }
  function auto(x, y, a) { if (!zajete(x - 24, y - 24, 48, 48, 2)) parking.push({ x: x, y: y, a: a }); }
  function ozd(t, x, y, w, h, o) { ozdoby.push({ t: t, x: x, y: y, w: w, h: h, o: o || '', kw: kw }); }
  function murek(x, y, w, h, z) { murki.push({ x: x, y: y, w: w, h: h, z: z, nis: 1 }); } // niska przeszkoda: auto się odbije, pływający wejdzie, strzały i wzrok przechodzą górą
  function grat(x, y, t) { graty.push({ x: x, y: y, t: t }); }
  function rampa(x, y, a, h) { rampy.push({ x: x, y: y, a: a, dl: h > 40 ? 150 : 110, sz: 64, h: h }); }
  var PAST = ['#e8d5a8', '#dfb9a0', '#b9cbb0', '#a9c0cf', '#e3c1b4', '#d8cfe0', '#e6dcc4'], CEGLA = ['#a5482f', '#b5563a', '#8f3f2c', '#9c5a3a', '#7a4634'], TYNK = ['#efd9a7', '#e5b98c', '#d98f7a', '#b7c99a', '#9fb9c9', '#f0e6d2', '#d7a3a0', '#c9b28a'], SZKLO = ['#7f9fb8', '#5f7f96', '#8fb0b0', '#6f7f8f', '#a08f7a', '#4f6377'], P2 = Math.PI / 2;
  var BUD = {
    B: function () { // blokowisko
      var n = (kw.y2 - kw.y) > 470 ? 3 : 2, h = (kw.y2 - kw.y) / n, kol = jeden(PAST), a, y;
      for (var q = 0; q < n; q++) {
        y = kw.y + q * h + 14; var dl = kw.x2 - kw.x - z(60, 130), wys = jeden([150, 150, 180, 330]), o = { dach: '#8d8f96', mur: kol, styl: 'blok', okna: 1 };
        if (wys === 330) { dom(kw.x + 24, y, 150, 84, 330, o); dom(kw.x2 - 190, y, 150, 84, 330, o); }
        else if (!dom(kw.x + 20, y, dl, 78, wys, o)) { dom(kw.x + 14, y, 130, 78, 150, o); dom(kw.x2 - 150, y, 130, 78, 150, o); }
        ozd('asfalt', kw.x + 30, y + 90, dl - 20, 46); for (a = 0; a < 7; a++) if (l() < 0.66) auto(kw.x + 62 + a * 58, y + 113, P2 * (l() < 0.5 ? 1 : -1));
      }
      ozd('plac_zabaw', (kw.x + kw.x2) / 2 - 30, kw.y + h - 52, 60, 40); las(10);
    },
    K: function () { // kamienice z podwórkiem
      var gl = 108, x = kw.x, y = kw.y, sz = kw.x2 - x, wy = kw.y2 - y, luka = 86, s;
      function rzad(x0, y0, dx, dy, dl) { for (s = 0; s < dl - 60;) { var w = Math.min(z(80, 126), dl - s); if (dl - s - w < 60) w = dl - s; dom(x0 + dx * s, y0 + dy * s, dx ? w - 1 : gl, dx ? gl : w - 1, 30 * Math.floor(z(3, 6)) + 12, { dach: jeden(CEGLA), mur: jeden(TYNK), styl: 'kalenica', okna: 2 }); s += w; } }
      rzad(x, y, 1, 0, sz / 2 - luka / 2); rzad(x + sz / 2 + luka / 2, y, 1, 0, sz / 2 - luka / 2); rzad(x, kw.y2 - gl, 1, 0, sz / 2 - luka / 2); rzad(x + sz / 2 + luka / 2, kw.y2 - gl, 1, 0, sz / 2 - luka / 2);
      if (wy - 2 * gl > 180) { rzad(x, y + gl + 34, 0, 1, wy - 2 * gl - 68); rzad(kw.x2 - gl, y + gl + 34, 0, 1, wy - 2 * gl - 68); }
      ozd('podworko', x + gl, y + gl, sz - 2 * gl, wy - 2 * gl); las(6, 'lisc'); auto(x + sz / 2 + 60, y + wy / 2, 0); auto(x + sz / 2 - 60, y + wy / 2, Math.PI); grat(x + sz / 2 + 20, y + wy / 2 + 60, 'smietnik'); grat(x + sz / 2 - 30, y + wy / 2 - 70, 'smietnik');
    },
    Y: function () { // wieżowce
      var sz = kw.x2 - kw.x, wy = kw.y2 - kw.y, hot = kw.nazwa === 'Hotele', nx = sz > 560 ? 3 : 2, ny = 2, a, b; ozd('plyty', kw.x, kw.y, sz, wy);
      for (a = 0; a < nx; a++) for (b = 0; b < ny; b++) { var kx = sz / nx, ky = wy / ny, w = Math.min(190, kx - z(26, 60)), h = Math.min(190, ky - z(50, 80)), wys = 30 * Math.floor(hot ? z(9, 16) : z(12, 30)); if (l() < 0.12) { dom(kw.x + a * kx + kx / 2 - 30, kw.y + b * ky + ky / 2 - 30, 60, 60, 12, { dach: '#cfc9bd', mur: '#cfc9bd', styl: 'fontanna' }); continue; } dom(kw.x + a * kx + (kx - w) / 2, b ? kw.y2 - h - 8 : kw.y + 8, w, h, wys, { dach: '#5a606e', mur: hot ? jeden(PAST) : jeden(SZKLO), styl: hot ? 'hotel' : 'szklany', okna: 3 }); }
      for (a = 0; a < 5; a++) auto(kw.x + 50 + a * 60, (kw.y + kw.y2) / 2, P2); for (a = 0; a < 6; a++) grat(z(kw.x + 20, kw.x2 - 20), (kw.y + kw.y2) / 2 + z(-20, 20), 'lawka'); las(5, 'lisc');
    },
    R: function () { // rynek
      var cx = (kw.x + kw.x2) / 2, cy = (kw.y + kw.y2) / 2, a; ozd('plyty', kw.x, kw.y, kw.x2 - kw.x, kw.y2 - kw.y);
      dom(cx - 190, cy - 140, 170, 130, 120, { dach: '#6f9f86', mur: '#efd9a7', styl: 'kalenica', okna: 2 }); dom(cx - 130, cy - 98, 50, 50, 270, { dach: '#4f8f78', mur: '#f0e6d2', styl: 'wieza' }, -200);
      dom(cx + 40, cy - 190, 230, 96, 105, { dach: '#7a6a5a', mur: '#cfc4b0', styl: 'bank', okna: 2, znak: 'BANK KRZYWY' }); dom(cx + 130, cy + 10, 60, 60, 12, { dach: '#cfc9bd', mur: '#cfc9bd', styl: 'fontanna' });
      for (a = 0; a < 8; a++) { var px = kw.x + 40 + a * ((kw.x2 - kw.x - 80) / 7); ozd('parasol', px, kw.y + 26, 22, 22, jeden(['#d93324', '#f3b229', '#1d3f9b', '#2f8a3a'])); grat(px + 24, kw.y + 34, 'krzeslo'); grat(px - 22, kw.y + 30, 'krzeslo'); }
      for (a = 0; a < 6; a++) grat(z(kw.x + 30, kw.x2 - 30), z(cy + 80, kw.y2 - 20), 'lawka'); drzewo(kw.x + 40, kw.y2 - 40, 30, 'lisc'); drzewo(kw.x2 - 40, kw.y2 - 40, 30, 'lisc'); drzewo(kw.x2 - 40, cy + 40, 28, 'lisc');
    },
    D: function () { // ogródki działkowe
      for (var y = kw.y + 10; y < kw.y2 - 110; y += 132) for (var x = kw.x + 10; x < kw.x2 - 100; x += 118) { if (rez && x < rez.x2 && x + 108 > rez.x && y < rez.y2 && y + 120 > rez.y) continue; ozd('grzadka', x, y, 104, 116, jeden(['#6fae4a', '#e58a2a', '#d35fa0', '#d93324'])); dom(x + 8, y + 8, 42, 36, 36, { dach: jeden(['#7d5a3c', '#4f7a4a', '#a5482f']), mur: jeden(['#c9a77c', '#8fae7a', '#a9c0cf']), styl: 'kalenica' }); if (l() < 0.5) drzewo(x + 84, y + 26, 20, 'lisc'); }
      auto(kw.x2 - 30, (kw.y + kw.y2) / 2, P2);
    },
    F: function () { // huta
      var s = kw.x2 - kw.x, a; ozd('beton', kw.x, kw.y, s, kw.y2 - kw.y); dom(kw.x + 14, kw.y + 14, s * 0.55, 170, 96, { dach: '#7b7f8c', mur: '#a5563f', styl: 'szedowy' }); dom(kw.x + s * 0.62, kw.y + 20, s * 0.34, 110, 72, { dach: '#8b8878', mur: '#b8a88c', styl: 'plaski', okna: 1 });
      dom(kw.x + s * 0.66, kw.y + 160, 42, 42, 420, { dach: '#33261f', mur: '#a5563f', styl: 'komin' }); dom(kw.x + s * 0.82, kw.y + 160, 42, 42, 360, { dach: '#33261f', mur: '#a5563f', styl: 'komin' }); dom(kw.x + 40, kw.y + 230, 70, 70, 110, { dach: '#c7cbd6', mur: '#c7cbd6', styl: 'zbiornik' }); dom(kw.x + 130, kw.y + 230, 70, 70, 110, { dach: '#c7cbd6', mur: '#c7cbd6', styl: 'zbiornik' });
      kontenery(kw.x + 16, kw.y2 - 60, 3, 1); auto(kw.x2 - 50, kw.y2 - 60, P2); auto(kw.x2 - 100, kw.y2 - 60, P2); for (a = 0; a < 6; a++) grat(z(kw.x + 220, kw.x2 - 30), z(kw.y + 240, kw.y2 - 110), 'beczka');
    },
    W: function () { // rzeka: bulwar z murkiem i ławkami po obu stronach, poręcze mostów na końcach
      var a, w = kw.x2 - kw.x, h = kw.y2 - kw.y; woda.push({ x: kw.x, y: kw.y - 26, x2: kw.x2, y2: kw.y2 + 26 }); murek(kw.x - 7, kw.y - 26, 7, h + 52, 9); murek(kw.x2, kw.y - 26, 7, h + 52, 9); murek(kw.x - 7, kw.y - 26, w + 14, 4, 13); murek(kw.x - 7, kw.y2 + 22, w + 14, 4, 13);
      for (a = 120; a < h - 80; a += 190) { graty.push({ x: kw.x - 12, y: kw.y + a, t: 'lawka', kr: 0.001 }); graty.push({ x: kw.x2 + 12, y: kw.y + a + 60, t: 'lawka', kr: Math.PI }); }
    },
    S: function () { // stadion
      var s = kw.x2 - kw.x, h = kw.y2 - kw.y, t = 74, o = { dach: '#c7cbd6', mur: '#1d3f9b', styl: 'trybuna' }; ozd('boisko', kw.x + 140, kw.y + 118, s - 280, h - 236);
      dom(kw.x + 120, kw.y + 14, s - 240, t, 100, o); dom(kw.x + 120, kw.y2 - t - 14, s / 2 - 180, t, 100, o); dom(kw.x + s / 2 + 60, kw.y2 - t - 14, s / 2 - 180, t, 100, o); dom(kw.x + 14, kw.y + 110, t, h - 220, 100, o); dom(kw.x2 - t - 14, kw.y + 110, t, h - 220, 100, o);
      [[30, 30], [s - 60, 30], [30, h - 60], [s - 60, h - 60]].forEach(function (p) { dom(kw.x + p[0], kw.y + p[1], 26, 26, 240, { dach: '#ffffff', mur: '#8a8f9c', styl: 'maszt' }); });
    },
    C: function () { var c = (kw.x + kw.x2) / 2, a; ozd('beton', kw.x, kw.y, kw.x2 - kw.x, kw.y2 - kw.y); dom(c - 180, kw.y + 20, 360, 120, 132, { dach: '#51617f', mur: '#dfe6fb', styl: 'plaski', okna: 1, znak: 'POLICJA' }); dom(kw.x + 16, kw.y + 170, 90, 130, 66, { dach: '#51617f', mur: '#b9c4de', styl: 'plaski', okna: 1 }); for (a = 0; a < 5; a++) auto(kw.x2 - 40 - a * 48, kw.y + 210, P2); las(5, 'lisc'); },
    H: function () { var c = (kw.x + kw.x2) / 2; dom(c - 190, kw.y + 20, 380, 110, 192, { dach: '#e9edf2', mur: '#dfeaee', styl: 'szpital', okna: 1, znak: 'SZPITAL' }); dom(c - 60, kw.y + 130, 120, 80, 96, { dach: '#e9edf2', mur: '#cfe0e6', styl: 'plaski', okna: 1 }); auto(kw.x + 40, kw.y2 - 60, -P2); auto(kw.x + 90, kw.y2 - 60, -P2); auto(kw.x + 140, kw.y2 - 60, -P2); las(14, 'lisc'); },
    T: function () { ozd('beton', kw.x, kw.y, kw.x2 - kw.x, kw.y2 - kw.y); for (var y = kw.y + 24; y < kw.y2 - 40; y += 92) for (var x = kw.x + 24; x < kw.x2 - 60; x += 96) if (l() < 0.86) dom(x, y, 58, 38, 30, { dach: jeden(['#d93324', '#1d3f9b', '#2f8a3a', '#f3b229', '#93205a']), mur: '#c9a77c', styl: 'stragan' }); for (var a = 0; a < 20; a++) grat(z(kw.x + 20, kw.x2 - 20), z(kw.y + 10, kw.y2 - 10), 'skrzynka'); },
    M: function () { // market z parkingiem
      var s = kw.x2 - kw.x, a, y = kw.y + 190; dom(kw.x + 24, kw.y + 16, s - 48, 170, 84, { dach: '#d9dce3', mur: kw.nazwa === 'Market Żuczek' ? '#e23b2a' : kw.nazwa === 'Outlet' ? '#2b6ca3' : '#c2185b', styl: 'market', znak: kw.nazwa === 'Market Żuczek' ? 'ŻUCZEK' : kw.nazwa === 'Outlet' ? 'OUTLET' : 'GALERIA KRZYWA' }); ozd('parking', kw.x, y, s, kw.y2 - y);
      for (a = 0; a < 11; a++) { if (l() < 0.7) auto(kw.x + 34 + a * 48, y + 36, P2); if (l() < 0.5) auto(kw.x + 34 + a * 48, kw.y2 - 40, -P2); } for (a = 0; a < 8; a++) grat(z(kw.x + 20, kw.x2 - 20), z(y + 80, kw.y2 - 80), 'wozek');
    },
    P: function () { var o = { x: (kw.x + kw.x2) / 2 - 60, y: (kw.y + kw.y2) / 2 - 10, r: 100 }, a; woda.push(o); ozd('alejki', kw.x, kw.y, kw.x2 - kw.x, kw.y2 - kw.y); las(34, 'lisc'); for (a = 0; a < 8; a++) grat(o.x + Math.cos(a * 0.785) * 132, o.y + Math.sin(a * 0.785) * 132, 'lawka'); },
    Z: function () { // dworzec
      var s = kw.x2 - kw.x, a; ozd('tory', kw.x, kw.y + 30, s, 130); dom(kw.x + s / 2 - 280, kw.y2 - 220, 560, 110, 110, { dach: '#7a4a3a', mur: '#d9a45c', styl: 'dworzec', okna: 2, znak: 'DWORZEC' }); dom(kw.x + 90, kw.y + 48, 440, 34, 46, { dach: '#2f8a3a', mur: '#e8e4d8', styl: 'pociag', okna: 1 }); dom(kw.x + s - 480, kw.y + 108, 340, 34, 46, { dach: '#1d3f9b', mur: '#f3b229', styl: 'pociag', okna: 1 });
      ozd('beton', kw.x, kw.y2 - 100, s, 100); for (a = 0; a < 9; a++) auto(kw.x + 40 + a * 46, kw.y2 - 44, -P2); for (a = 0; a < 7; a++) auto(kw.x2 - 40 - a * 46, kw.y2 - 44, -P2);
    },
    G: function () { ozd('beton', kw.x, kw.y, kw.x2 - kw.x, kw.y2 - kw.y); for (var y = kw.y + 16; y < kw.y2 - 60; y += 122) { var h = (kw.x2 - kw.x) / 2 - 60; dom(kw.x + 16, y, h, 48, 36, { dach: '#6e6a66', mur: '#8a5a3c', styl: 'garaz' }); dom((kw.x + kw.x2) / 2 + 44, y, h, 48, 36, { dach: '#6e6a66', mur: '#4f6f8a', styl: 'garaz' }); if (l() < 0.8) auto(kw.x + z(50, 170), y + 84, 0); if (l() < 0.8) auto(kw.x2 - z(50, 170), y + 84, Math.PI); } },
    O: function () { for (var y = kw.y + 14; y < kw.y2 - 130; y += 190) for (var x = kw.x + 14; x < kw.x2 - 120; x += 152) { dom(x + z(0, 16), y + z(0, 14), 98, 80, 62, { dach: jeden(CEGLA.concat('#4f5f7a')), mur: jeden(TYNK), styl: 'kalenica', okna: 2 }); if (l() < 0.6) auto(x + 122, y + 60, P2); ozd('sciezka', x + 40, y + 94, 18, 70); } las(18); },
    V: function () { // wille
      for (var y = kw.y + 16; y < kw.y2 - 170; y += 250) for (var x = kw.x + 16; x < kw.x2 - 200; x += 262) { dom(x + 10, y + 10, 140, 90, 66, { dach: jeden(['#e9e4da', '#5a5f6b', '#8f3f2c']), mur: jeden(['#f7f3ea', '#efe2cc', '#e6eef0']), styl: 'willa', okna: 2 }); dom(x + 150, y + 30, 50, 60, 40, { dach: '#d8d4ca', mur: '#f7f3ea', styl: 'garaz' }); ozd('basen', x + 20, y + 124, 100, 48); ozd('sciezka', x + 164, y + 90, 26, 110); auto(x + 177, y + 126, P2); } las(22, 'palma'); las(8);
    },
    L: function () { ozd('alejki', kw.x, kw.y, kw.x2 - kw.x, kw.y2 - kw.y); las(kw.h > 1 || kw.w > 1 ? 110 : 58); if (kw.nazwa === 'Las Zachodni') { rampa((kw.x + kw.x2) / 2, (kw.y + kw.y2) / 2, -P2, 34); } },
    A: function () { // lotnisko aeroklubu
      var s = kw.x2 - kw.x, y = kw.y2 - 150; ozd('pas', kw.x + 20, y, s - 40, 110); dom(kw.x + 40, kw.y + 20, 220, 150, 100, { dach: '#7f9fb8', mur: '#d9dce3', styl: 'hangar' }); dom(kw.x + 300, kw.y + 20, 220, 150, 100, { dach: '#c96a4a', mur: '#d9dce3', styl: 'hangar' }); dom(kw.x + 580, kw.y + 40, 60, 60, 190, { dach: '#4f6377', mur: '#f0e6d2', styl: 'wieza_lot' }); dom(kw.x + 760, kw.y + 90, 150, 26, 34, { dach: '#ffffff', mur: '#ffffff', styl: 'samolot' }); dom(kw.x + 1010, kw.y + 90, 150, 26, 34, { dach: '#d93324', mur: '#f7f3ea', styl: 'samolot' });
      rampa(kw.x + s * 0.4, y + 55, 0, 46); rampa(kw.x + s * 0.72, y + 55, Math.PI, 46); auto(kw.x + 700, kw.y + 60, P2); auto(kw.x + 1300, kw.y + 60, P2);
    },
    J: function () { // port
      var s = kw.x2 - kw.x, h = kw.y2 - kw.y, a; ozd('beton', kw.x, kw.y, s, h); woda.push({ x: kw.x, y: kw.y2 - 380, x2: kw.x + s * 0.56, y2: kw.y2 }); ozd('statek', kw.x + 60, kw.y2 - 300, s * 0.44, 110);
      for (a = 0; a < 4; a++) kontenery(kw.x + 60 + a * 210, kw.y + 40, 3, 1 + a % 3); for (a = 0; a < 3; a++) kontenery(kw.x + 120 + a * 230, kw.y + 260, 3, 1 + (a + 1) % 3); for (a = 0; a < 4; a++) kontenery(kw.x2 - 330, kw.y2 - 420 + a * 100, 1, 1 + a % 3);
      dom(kw.x + s * 0.3, kw.y + 440, 40, 40, 330, { dach: '#f3b229', mur: '#f3b229', styl: 'dzwig' }); dom(kw.x + s * 0.52, kw.y + 440, 40, 40, 330, { dach: '#f3b229', mur: '#f3b229', styl: 'dzwig' }); dom(kw.x2 - 200, kw.y2 - 430, 180, 330, 110, { dach: '#7b7f8c', mur: '#6f8fa0', styl: 'szedowy', znak: 'MAGAZYN' });
      rampa(kw.x + s * 0.75, kw.y + 530, Math.PI, 46); auto(kw.x2 - 60, kw.y + 60, P2); auto(kw.x2 - 60, kw.y + 180, P2); for (a = 0; a < 14; a++) grat(z(kw.x + 30, kw.x2 - 30), z(kw.y + 380, kw.y + 640), jeden(['beczka', 'skrzynka', 'paleta']));
    },
    N: function () { // stacja benzynowa i bar
      var cx = (kw.x + kw.x2) / 2; ozd('beton', kw.x, kw.y + 160, kw.x2 - kw.x, kw.y2 - kw.y - 160); dom(cx - 190, kw.y + 30, 180, 90, 56, { dach: '#d9dce3', mur: '#f3b229', styl: 'market', znak: 'PALIWKO' }); ozd('wiata', cx - 170, kw.y + 210, 220, 110); dom(cx + 60, kw.y + 30, 150, 90, 50, { dach: '#c2185b', mur: '#f7f3ea', styl: 'market', znak: 'BAR NA TRASIE' });
      [[-140, 250], [-60, 250], [20, 250]].forEach(function (p) { grat(cx + p[0], kw.y + p[1] + 14, 'dystrybutor'); }); auto(kw.x2 - 40, kw.y + 260, P2); auto(kw.x2 - 90, kw.y + 260, P2); auto(kw.x + 40, kw.y2 - 60, 0); las(9);
    },
    U: function () { var cx = (kw.x + kw.x2) / 2, cy = (kw.y + kw.y2) / 2; ozd('plyty', cx - 180, cy - 40, 360, kw.y2 - cy + 40); dom(cx - 70, cy - 170, 140, 250, 170, { dach: '#7a4634', mur: '#b5563a', styl: 'kosciol', okna: 2 }); dom(cx - 100, cy + 80, 60, 60, 330, { dach: '#4f8f78', mur: '#b5563a', styl: 'wieza' }, -200); dom(cx + 40, cy + 80, 60, 60, 330, { dach: '#4f8f78', mur: '#b5563a', styl: 'wieza' }, -200); las(26, 'lisc'); auto(kw.x + 40, kw.y2 - 40, 0); },
    X: function () { // budowa
      var s = kw.x2 - kw.x, h = kw.y2 - kw.y; ozd('ziemia', kw.x, kw.y, s, h); dom(kw.x + 40, kw.y + 30, 170, 150, 210, { dach: '#b8b4aa', mur: '#c9c4b8', styl: 'szkielet' }); dom(kw.x2 - 200, kw.y + 40, 150, 130, 150, { dach: '#b8b4aa', mur: '#c9c4b8', styl: 'szkielet' }); dom(kw.x + s / 2 - 20, kw.y + 60, 40, 40, 460, { dach: '#f3b229', mur: '#f3b229', styl: 'zuraw' });
      rampa(kw.x + s * 0.35, kw.y2 - 130, 0, 46); rampa(kw.x + s * 0.8, kw.y + h * 0.55, P2, 34); for (var a = 0; a < 16; a++) grat(z(kw.x + 20, kw.x2 - 20), z(kw.y + 200, kw.y2 - 20), jeden(['pacholek', 'paleta', 'beczka', 'pacholek'])); auto(kw.x + 50, kw.y2 - 50, 0);
    },
    Q: function () { // złomowisko
      ozd('ziemia', kw.x, kw.y, kw.x2 - kw.x, kw.y2 - kw.y); for (var a = 0; a < 9; a++) dom(kw.x + 16 + (a % 5) * 104, kw.y + 20 + Math.floor(a / 5) * 120, 80, 64, z(40, 90), { dach: jeden(['#8a5a3c', '#77402a', '#6e6a66', '#9c5a3a']), mur: jeden(['#8a5a3c', '#77402a', '#5f6f7a']), styl: 'zlom' }); for (a = 0; a < 5; a++) auto(z(kw.x + 40, kw.x2 - 40), z(kw.y + 280, kw.y2 - 60), z(0, 6)); for (a = 0; a < 14; a++) grat(z(kw.x + 20, kw.x2 - 20), z(kw.y + 260, kw.y2 - 20), jeden(['beczka', 'opona', 'opona']));
    },
    E: function () { // plaża i morze
      if (!kw.i) woda.push({ x: -400, y: LAD, x2: CALA + 400, y2: WYS + 400, morze: 1 });
      if (kw.i === 5) { woda.push({ x: kw.x + 96, y: kw.y - 26, x2: kw.x2 - 96, y2: LAD + 10 }); murek(kw.x + 93, kw.y - 26, kw.x2 - kw.x - 186, 4, 13); return; }
      if (kw.i === 6 || kw.i === 7) { ozd('beton', kw.x, kw.y, kw.x2 - kw.x, LAD - kw.y); grat(kw.x + 200, kw.y + 60, 'skrzynka'); auto(kw.x + 300, kw.y + 80, 0); if (kw.i === 6) rampa(kw.x + 560, kw.y + 120, P2, 46); return; }
      ozd('piasek', kw.x, kw.y, kw.x2 - kw.x, LAD - kw.y + 40); if (kw.i === 3) ozd('molo', (kw.x + kw.x2) / 2 - 30, kw.y, 60, 720);
      for (var a = 0; a < 7; a++) { var x = z(kw.x + 30, kw.x2 - 30), y = z(kw.y + 40, LAD - 60); if (Math.abs(x - (kw.x + kw.x2) / 2) < 60) continue; ozd('parasol', x, y, 22, 22, jeden(['#d93324', '#f3b229', '#1d3f9b', '#2f8a3a', '#ff8ad1'])); grat(x + 26, y + 8, 'lezak'); }
      for (a = 0; a < 5; a++) drzewo(kw.x + 60 + a * 140, kw.y + 22, 26, 'palma'); if (kw.i === 1 || kw.i === 9) rampa((kw.x + kw.x2) / 2, kw.y + 120, kw.i === 1 ? 0 : Math.PI, 34);
    }
  };
  function kontenery(x, y, n, wys) { for (var a = 0; a < n; a++) dom(x + a * 34, y, 30, 96, 30 * wys, { dach: jeden(['#c9582c', '#2b6ca3', '#3f8a5a', '#d6a02a']), mur: jeden(['#c9582c', '#2b6ca3', '#3f8a5a', '#d6a02a']), styl: 'kontener' }, 2); }

  kwartaly.forEach(function (q) {
    kw = q; rez = null; kw.od = budynki.length;
    ST.forEach(function (s) { if (s[1] !== q.i || s[2] !== q.j) return; var cx = (q.x + q.x2) / 2 + (s[0] === 'port' ? 330 : 0), sz = 100; rez = { x: cx - sz, x2: cx + sz, y: q.y2 - 150, y2: q.y2 + 1 }; strefy.push({ typ: s[0], x: cx, y: q.y2 - 72, r: 62, nazwa: s[3], kw: q, plac: 1 }); });
    BUD[q.typ](); q.rez = rez;
    LO.forEach(function (o) { // lokal: budynek stojący najbliżej dolnego chodnika
      if (o[1] !== q.i || o[2] !== q.j) return; var naj = null, d = 1e9, cx = (q.x + q.x2) / 2;
      for (var a = q.od; a < budynki.length; a++) { var b = budynki[a]; if (b.szyld || b.w < 70 || b.y + b.h < q.y2 - 24) continue; var e = Math.abs(b.x + b.w / 2 - cx - 60); if (e < d) { d = e; naj = b; } }
      if (!naj) { for (a = q.od; a < budynki.length; a++) { b = budynki[a]; if (!b.szyld && b.w >= 70 && (!naj || b.y + b.h > naj.y + naj.h)) naj = b; } }
      naj.szyld = { txt: o[3], kol: o[4] }; strefy.push({ typ: o[0], x: naj.x + naj.w / 2, y: naj.y + naj.h + 16, r: 24, nazwa: o[3], cena: o[5] || 0, kw: q, n: strefy.length, b: naj });
    });
  });
  strefy.forEach(function (s, n) { s.n = n; });

  /* graty i latarnie na chodnikach */
  kw = null; rez = null;
  krawedzie.forEach(function (e, n) {
    var a = wezly[e[0]], b = wezly[e[1]], dx = Math.sign(b.x - a.x), dy = Math.sign(b.y - a.y), dl = Math.abs(b.x - a.x) + Math.abs(b.y - a.y), s, st;
    var most = false; woda.forEach(function (o) { if (!o.r && wWodzie(o, (a.x + b.x) / 2 - dy * 84, (a.y + b.y) / 2 + dx * 84, 0)) most = true; });
    if (most && !dy) e.most = 1;
    for (s = 150; s < dl - 140; s += z(100, 190)) { st = l() < 0.5 ? 1 : -1; grat(a.x + dx * s - dy * st * 90, a.y + dy * s + dx * st * 90, jeden(['kosz', 'slupek', 'slupek', 'hydrant', 'kosz', 'znak', 'przystanek'])); }
    for (s = 170, st = n % 2 ? 1 : -1; s < dl - 120; s += 210, st = -st) lampy.push({ x: a.x + dx * s - dy * st * 80, y: a.y + dy * s + dx * st * 80, a: Math.atan2(-dx * st, dy * st) });
  });
  /* las dookoła miasta i skrzynki z krasnalami do znalezienia */
  for (i = 0; i < 260; i++) { var bok = i % 3, u = l(); drzewo(bok === 0 ? u * SZER : bok === 1 ? 30 : SZER - 30, bok ? u * (Y[8] - 60) : 28, z(28, 42), 'iglak'); }

  /* ---------- szybkie pytania o miejsce ---------- */
  var KR = 200, KX = Math.ceil(CALA / KR), siatka = {}, PUSTE = { b: [], d: [], w: [], r: [] };
  function wpisz(co, x, y, x2, y2, o) { for (var a = Math.max(0, Math.floor(x / KR)); a <= Math.min(KX - 1, Math.floor(x2 / KR)); a++) for (var b = Math.max(0, Math.floor(y / KR)); b <= Math.floor(y2 / KR); b++) { var m = b * KX + a; (siatka[m] || (siatka[m] = { b: [], d: [], w: [], r: [] }))[co].push(o); } }
  budynki.forEach(function (b, n) { b.n = n; wpisz('b', b.x - 60, b.y - 60, b.x + b.w + 60, b.y + b.h + 60, b); });
  murki.forEach(function (b) { wpisz('b', b.x - 20, b.y - 20, b.x + b.w + 20, b.y + b.h + 20, b); });
  drzewa.forEach(function (d) { wpisz('d', d.x - 60, d.y - 60, d.x + 60, d.y + 60, d); });
  lampy.forEach(function (d) { wpisz('d', d.x - 60, d.y - 60, d.x + 60, d.y + 60, { x: d.x, y: d.y, cienkie: 1 }); });
  woda.forEach(function (o) { if (o.r) wpisz('w', o.x - o.r, o.y - o.r, o.x + o.r, o.y + o.r, o); else wpisz('w', o.x, o.y, o.x2, o.y2, o); });
  rampy.forEach(function (r) { wpisz('r', r.x - 110, r.y - 110, r.x + 110, r.y + 110, r); });
  function blisko(x, y) { return siatka[Math.floor(y / KR) * KX + Math.floor(x / KR)] || PUSTE; }
  var kwK = {}; kwartaly.forEach(function (q) { for (var a = 0; a < q.w; a++) for (var b = 0; b < q.h; b++) kwK[(q.i + a) + ',' + (q.j + b)] = q; });
  function kol(t, v) { for (var a = t.length - 1; a > 0; a--) if (v >= t[a]) return a; return 0; }
  function kwartal(x, y) { if (x >= SZER) return wDolinie(x, y); return kwK[Math.min(10, kol(X, x)) + ',' + Math.min(8, kol(Y, y))] || null; }
  var MOLO = ozdoby.filter(function (o) { return o.t === 'molo'; })[0];
  function naUlicy(x, y) {
    if (x >= SZER || (x > X[NX - 1] && Math.abs(y - DOL.T) < MARG)) return naDrodze(x, y, MARG);
    var a, i0 = kol(X, x), j0 = kol(Y, y), t = [[i0, j0], [i0 + 1, j0], [i0, j0 + 1]];
    for (a = 0; a < 2; a++) { var q = i0 + a, w = j0 + a; if (q < NX && Math.abs(x - X[q]) < MARG && y > Y[0] - MARG && y < Y[8] + MARG && !brak['v' + q + ',' + Math.min(7, j0)]) return true; if (w < NY && Math.abs(y - Y[w]) < MARG && x > X[0] - MARG && x < X[NX - 1] + MARG && !brak['h' + Math.min(10, i0) + ',' + w]) return true; }
    for (a = 0; a < 3; a++) { q = wezly[t[a][1] * NX + t[a][0]]; if (q && t[a][0] < NX && t[a][1] < NY && q.s.length && Math.abs(x - q.x) < MARG && Math.abs(y - q.y) < MARG) return true; } return false;
  }
  function mokro(x, y) { var t = blisko(x, y).w; for (var a = 0; a < t.length; a++) if (wWodzie(t[a], x, y, -6)) return !(MOLO && x > MOLO.x && x < MOLO.x + MOLO.w && y > MOLO.y && y < MOLO.y + MOLO.h); return y > WYS - 20; }
  function wBudynku(x, y, m, zz) { var t = blisko(x, y).b; for (var a = 0; a < t.length; a++) { var b = t[a]; if (x > b.x - m && x < b.x + b.w + m && y > b.y - m && y < b.y + b.h + m && !(zz > b.z)) return b; } return null; }
  var MIEKKO = { L: 1, P: 1, D: 1, O: 1, B: 1, S: 1, V: 1, A: 1, U: 1, H: 1, E: 1, X: 1, Q: 1 };
  function trawa(x, y) { if (naUlicy(x, y)) return false; if (x >= SZER) return miekko(x, y); var q = kwartal(x, y); return !q || (!!MIEKKO[q.typ] && !(q.typ === 'E' && (q.i === 6 || q.i === 7)) && !(q.typ === 'A' && y > q.y2 - 150)); }
  /* Czy w linii prostej da się przejechać. */
  function widac(x1, y1, x2, y2) { var d = Math.hypot(x2 - x1, y2 - y1), n = Math.ceil(d / 26); for (var a = 1; a < n; a++) { var x = x1 + (x2 - x1) * a / n, y = y1 + (y2 - y1) * a / n; var b = wBudynku(x, y, 12); if (b && !(b.nis && (x < b.x || x > b.x + b.w || y < b.y || y > b.y + b.h)) || mokro(x, y)) return false; } return true; }
  /* Wysokość najazdu w punkcie; zwraca {h, r} albo null. */
  function najazd(x, y) { var t = blisko(x, y).r; for (var a = 0; a < t.length; a++) { var r = t[a], c = Math.cos(r.a), s = Math.sin(r.a), p = (x - r.x) * c + (y - r.y) * s, q = -(x - r.x) * s + (y - r.y) * c; if (Math.abs(p) < r.dl / 2 && Math.abs(q) < r.sz / 2) return { h: r.h * (p / r.dl + 0.5), r: r }; } return null; }
  function ulica(x, y) { if (x >= SZER) return ulicaD(x, y); var a, b = null, d = MARG + 4; for (a = 0; a < NX; a++) if (Math.abs(x - X[a]) < d) { d = Math.abs(x - X[a]); b = ULV[a]; } for (a = 0; a < NY; a++) if (Math.abs(y - Y[a]) < d) { d = Math.abs(y - Y[a]); b = ULH[a]; } return b ? (/^(aleja|Bulwar|Obwodnica)/.test(b) ? b : 'ul. ' + b) : ''; }

  /* krasnale ogrodowe: 30 sztuk po kątach, z dala od ulic */
  for (k = 0; krasnale.length < 30 && k < 4000; k++) { var q = kwartaly[Math.floor(l() * kwartaly.length)], kx = z(q.x + 12, q.x2 - 12), ky = z(q.y + 12, Math.min(q.y2, LAD) - 12); if (q.typ === 'W' || wBudynku(kx, ky, 14) || mokro(kx, ky) || naUlicy(kx, ky) || krasnale.some(function (o) { return Math.hypot(o.x - kx, o.y - ky) < 700; })) continue; krasnale.push({ x: Math.round(kx), y: Math.round(ky), n: krasnale.length }); }

  /* Budka na końcu mola i statek w porcie nie są domami (nie ma ich w budynki), mają tylko bryły do zderzeń: kadłub [od, do, pół szerokości, wysokość], nadbudówka, kontenery. */
  ozdoby.forEach(function (o) {
    function bryla(x, y, w, h, z) { wpisz('b', x - 60, y - 60, x + w + 60, y + h + 60, { x: x, y: y, w: w, h: h, z: z }); }
    if (o.t === 'molo') bryla(o.x + 6, o.y + o.h - 60, 48, 44, 26); if (o.t !== 'statek') return; var m = o.y + o.h / 2, a;
    bryla(o.x + 20, m - 36, 70, 72, 92); for (a = 0; a < 10; a++) bryla(o.x + 130 + (a >> 1) * 52, m - 42 + a % 2 * 44, 48, 40, 60 + 30 * (((a >> 1) + a) % 2)); // wyższe najpierw: wBudynku oddaje pierwszą trafioną bryłę
    [[0, 0.08, 34, 34], [0.08, 0.2, 43, 34], [0.2, 0.72, 51, 34], [0.72, 0.8, 42, 44], [0.8, 0.88, 32, 44], [0.88, 0.95, 19, 44], [0.95, 1, 8, 44]].forEach(function (q) { bryla(o.x + o.w * q[0], m - q[2], o.w * (q[1] - q[0]), q[2] * 2, q[3]); });
  });

  /* ---------- dolina za tunelem ---------- */
  var DOL = Cz.D, ulD = [], kwD = [], brukD = [], widoki = [], wz = {}, ld = Cz.zrodlo(1655), RM = { x: 0, y: 0, x2: SZER, y2: WYS }, RT = { x: 0, y: 0, x2: DOL.x2, y2: WYS }, RD = { x: 0, y: DOL.y, x2: DOL.x2, y2: DOL.y2 };
  function wezD(a, b) { var m = a + ',' + b; if (wz[m] === undefined) { wz[m] = wezly.length; wezly.push({ x: Cz.X[a], y: Cz.Y[b], i: 100 + a, j: 100 + b, s: [], n: wezly.length }); } return wz[m]; }
  function naDrodze(x, y, m) { if (x < Cz.X[0] && Math.abs(y - DOL.T) < m) return true; for (var a = 0; a < ulD.length; a++) { var u = ulD[a]; if (x > u.x - m && x < u.x2 + m && y > u.y - m && y < u.y2 + m) return true; } return false; }
  function wDolinie(x, y) { for (var a = 0; a < kwD.length; a++) { var q = kwD[a]; if (x > q.x - MARG && x <= q.x2 + MARG && y > q.y - MARG && y <= q.y2 + MARG) return q; } return null; }
  function miekko(x, y) { var q = wDolinie(x, y); if (!q || (q.typ !== 'c2' && q.typ !== 'c4')) return false; for (var a = 0; a < brukD.length; a++) { var b = brukD[a]; if (x > b[0] && x < b[2] && y > b[1] && y < b[3]) return false; } return true; }
  function ulicaD(x, y) { var n = '', d = MARG + 4; ulD.forEach(function (u) { var e = Math.max(u.x - x, x - u.x2, u.y - y, y - u.y2, 0); if (e < d) { d = e; n = u.n; } }); return n || (Math.abs(y - DOL.T) < MARG && x < Cz.X[0] ? 'tunel' : ''); }
  /* dokąd sięga świat w tym miejscu: miasto, tunel albo dolina; nad skałami da się przelecieć */
  function brzeg(x, y, zz) { return x > SZER ? RD : Math.abs(y - DOL.T) < MARG || (zz > Cz.WYSK && y > DOL.y + 20 && y < DOL.y2 - 20) ? RT : RM; }
  Cz.KW.forEach(function (q, n) { var r = Cz.rama(n); r.i = 100 + q[0]; r.j = 100 + q[1]; r.w = q[2]; r.h = q[3]; r.typ = q[4]; r.nazwa = q[5]; r.dol = 1; r.od = budynki.length; kwD.push(r); kwartaly.push(r); });
  Cz.UL.forEach(function (u) { polacz(wezD(u[0], u[1]), wezD(u[2], u[3])); ulD.push({ x: Cz.X[u[0]], y: Cz.Y[u[1]], x2: Cz.X[u[2]], y2: Cz.Y[u[3]], n: u[4] }); });
  /* tunel: tylko dla graczy, policji w pościgu i strzałki; zwykły ruch nim nie jeździ */
  (function () { var a = 4 * NX + 11, b = wezly.length, c = [a, wezD(0, 2), wezD(0, 3)]; wezly.push({ x: Cz.X[0], y: DOL.T, i: 100, j: 100, s: [], g: c, n: b }); c.forEach(function (n) { wezly[n].g = [b]; }); })();
  for (k = drzewa.length - 1; k >= 0; k--) if (drzewa[k].x > X[NX - 1] && Math.abs(drzewa[k].y - DOL.T) < 210) zetnij(drzewa.splice(k, 1)[0]);
  function zetnij(o) { for (var q in siatka) { var i = siatka[q].d.indexOf(o); if (i >= 0) siatka[q].d.splice(i, 1); } } // z rysunku i z kolizji
  /* podwórko za blokiem babci: pranie Kasi (misja „Wielkie pranie”), poza losowaniem miasta */
  for (k = drzewa.length - 1; k >= 0; k--) if (Math.hypot(drzewa[k].x - 1983, drzewa[k].y - 2785) < 6) zetnij(drzewa.splice(k, 1)[0]); // drzewo w samej bramie
  [[1870, 2560], [1905, 2720], [2120, 2560], [2095, 2720]].forEach(function (q, n) { graty.push({ x: q[0], y: q[1], t: 'sznur', kr: n % 2 ? Math.PI / 2 : 0.001 }); }); [[2030, 2716], [1968, 2722], [2042, 2700], [1830, 2715]].forEach(function (q, n) { graty.push({ x: q[0], y: q[1], t: 'stos', kr: n * 1.7 + 0.1 }); });
  /* zamknięty tunel: zapora, przez którą da się przejechać */
  for (k = 0; k < 5; k++) graty.push({ x: 8486, y: DOL.T - 72 + k * 36, t: 'zapora', kr: Math.PI }); for (k = 0; k < 4; k++) graty.push({ x: 8462, y: DOL.T - 54 + k * 36, t: 'pacholek' });
  var AZ = Cz.kwartal('Jasna Góra'); function azyl(x, y) { return x > AZ.x - 34 && x < AZ.x2 + 34 && y > AZ.y - 34 && y < AZ.y2 + 34; } // na Jasnej Górze się nie strzela
  function wstaw(b) { b.n = budynki.length; budynki.push(b); wpisz('b', b.x - 60, b.y - 60, b.x + b.w + 60, b.y + b.h + 60, b); return b; }
  function kolek(x, y, c) { var o = { x: x, y: y, cienkie: c }; wpisz('d', x - 60, y - 60, x + 60, y + 60, o); return o; }
  Cz.SKALY.forEach(function (r) { wstaw({ x: r[0], y: r[1], w: r[2], h: r[3], z: Cz.WYSK, dach: '#6f8f52', mur: '#d8d2c2', styl: 'skala', okna: 0, znak: '', kw: null }); });
  ulD.forEach(function (u, n) {
    var dx = u.x2 > u.x ? 1 : 0, dy = 1 - dx, dl = u.x2 - u.x + u.y2 - u.y, s, st = n % 2 ? 1 : -1, t = ['kosz', 'slupek', 'slupek', 'hydrant', 'kosz', 'lawka', 'przystanek'];
    function tunel(x, y) { return Math.abs(y - DOL.T) < (x < Cz.X[0] ? 120 : 60); } // wylot tunelu i oś widoku na wieżę mają być puste
    for (s = 170; s < dl - 120; s += 210, st = -st) { var m = { x: u.x + dx * s - dy * st * 80, y: u.y + dy * s + dx * st * 80, a: Math.atan2(-dx * st, dy * st) }; if (tunel(m.x, m.y)) continue; lampy.push(m); kolek(m.x, m.y, 1); }
    for (s = 150; s < dl - 140; s += 120 + ld() * 110) { st = ld() < 0.5 ? 1 : -1; var gx = u.x + dx * s - dy * st * 90, gy = u.y + dy * s + dx * st * 90, gt = t[Math.floor(ld() * t.length)]; if (!tunel(gx, gy)) grat(gx, gy, gt); }
  });
  /* narzędzia dla plików js/cz/*: wszystko, co stawiają na ziemi (kolizje, drzewa, latarnie, auta) */
  Cz.przyPlanie(function (m) {
    var los = Cz.zrodlo(Cz.ziarno(m)), B = {
      l: los, z: function (a, b) { return a + los() * (b - a); }, jeden: function (t) { return t[Math.floor(los() * t.length)]; },
      mur: function (x, y, w, h, wys, o) { var b = { x: x, y: y, w: w, h: h, z: wys, dach: '#8f8a80', mur: '#cfc8b8', styl: 'cz', okna: 0, znak: '', kw: wDolinie(x + w / 2, y + h / 2), cz: m.id }, q; for (q in o) b[q] = o[q]; return wstaw(b); },
      slup: function (x, y) { kolek(x, y, 1); }, pien: function (x, y) { kolek(x, y, 0); },
      drzewo: function (x, y, r, typ, wys) { var d = { x: x, y: y, r: r || 30, z: wys || 84, typ: typ || 'lisc', k: los() }; drzewa.push(d); wpisz('d', x - 60, y - 60, x + 60, y + 60, d); },
      lampa: function (x, y, a, wl) { lampy.push({ x: x, y: y, a: a, wl: wl }); kolek(x, y, 1); }, /* wl: budowla rysuje latarnię sama, światło jest o wl od słupa */
      bezLamp: function (x, y, x2, y2) { for (var i = lampy.length - 1, o, q; i >= 0; i--) { o = lampy[i]; if (o.x > x && o.x < x2 && o.y > y && o.y < y2) { lampy.splice(i, 1); for (q in siatka) siatka[q].d = siatka[q].d.filter(function (d) { return d.x !== o.x || d.y !== o.y; }); } } }, grat: grat, /* bezLamp: usuwa zwykłe latarnie ulicy w prostokącie */ auto: function (x, y, a, typ) { parking.push({ x: x, y: y, a: a, typ: typ }); },
      bruk: function (x, y, x2, y2) { brukD.push([x, y, x2, y2]); }, staw: function (x, y, r) { var o = { x: x, y: y, r: r }; woda.push(o); wpisz('w', x - r, y - r, x + r, y + r, o); },
      rampa: function (x, y, a, h, dl, sz) { var r = { x: x, y: y, a: a, dl: dl || (h > 40 ? 150 : 110), sz: sz || 64, h: h }, q = Math.max(r.dl, r.sz) * 0.8; rampy.push(r); wpisz('r', x - q, y - q, x + q, y + q, r); }
    };
    var ZW = m.widok; if (m.lustro) { // budowla rozrysowana na odwrót: wszystko odbija się względem osi Alej (obraz odbija miasto3d.js)
      var O = 2 * DOL.T, N = B; ZW = { x: ZW.x, y: O - ZW.y, r: ZW.r }; B = { l: N.l, z: N.z, jeden: N.jeden, mur: function (x, y, w, h, wys, o) { return N.mur(x, O - y - h, w, h, wys, o); }, slup: function (x, y) { N.slup(x, O - y); }, pien: function (x, y) { N.pien(x, O - y); }, drzewo: function (x, y, r, t, w) { N.drzewo(x, O - y, r, t, w); }, lampa: function (x, y, a, wl) { N.lampa(x, O - y, -a, wl); }, bezLamp: function (x, y, x2, y2) { N.bezLamp(x, O - y2, x2, O - y); },
        grat: function (x, y, t) { N.grat(x, O - y, t); graty[graty.length - 1].kr = -((x * 7 + y) % 6) || 0.001; }, auto: function (x, y, a, t) { N.auto(x, O - y, -a, t); }, bruk: function (x, y, x2, y2) { N.bruk(x, O - y2, x2, O - y); }, staw: function (x, y, r) { N.staw(x, O - y, r); }, rampa: function (x, y, a, h, dl, sz) { N.rampa(x, O - y, -a, h, dl, sz); } };
    }
    if (m.plan) m.plan(B); for (var i = graty.length - 1, q = ZW; i >= 0 && graty[i].x > DOL.W; i--) if (wBudynku(graty[i].x, graty[i].y, 2) || (graty[i].t === 'przystanek' && q && Math.hypot(graty[i].x - q.x, graty[i].y - q.y) < 130)) graty.splice(i, 1); // co ulica postawiła w miejscu ścian, znika; wiata nie zasłania budowli przy punkcie widokowym
    if (ZW) widoki.push({ x: ZW.x, y: ZW.y, r: ZW.r || 60, id: m.id, nazwa: m.nazwa, n: widoki.length });
  });

  wstaw({ x: 2828, y: 2611, w: 34, h: 34, z: 8, dach: '#8a8478', mur: '#b9b2a4', styl: 'klomb', okna: 0, znak: '', kw: kwartaly.filter(function (q) { return q.typ === 'R'; })[0] }); // klomb na Rynku, zimą wyrasta z niego choinka; na końcu, żeby nie przesunąć losowania miasta
  return { X: X, Y: Y, SZER: CALA, MIASTO: SZER, WYS: WYS, NM: NM, DOL: DOL, azyl: azyl, widoki: widoki, wDolinie: wDolinie, brzeg: brzeg, naJezdni: function (x, y) { return naDrodze(x, y, POL); }, POL: POL, MARG: MARG, LAD: LAD, kwartaly: kwartaly, budynki: budynki, drzewa: drzewa, woda: woda, graty: graty, murki: murki, parking: parking, strefy: strefy, ozdoby: ozdoby, wezly: wezly, krawedzie: krawedzie, rampy: rampy, lampy: lampy, krasnale: krasnale, MOLO: MOLO,
    nastepny: nastepny, najblizszy: najblizszy, droga: droga, wjazd: wjazd, blisko: blisko, kwartal: kwartal, mokro: mokro, wWodzie: wWodzie, wBudynku: wBudynku, trawa: trawa, naUlicy: naUlicy, widac: widac, najazd: najazd, ulica: ulica };
})();
if (typeof module !== 'undefined') { module.exports = globalThis.Plan = Plan; Czestochowa.pliki.concat(process.env.CZ ? process.env.CZ.split(',') : []).forEach(function (f) { require('../' + f); }); } // testy; CZ=js/cz/nowa.js dokłada budowlę spoza spisu
