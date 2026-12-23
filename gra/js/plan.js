/* Plan miasta Garnkowa: ulice, kwartały, budynki, drzewa, woda. Bez DOM-u.
   Korzystają z niego symulacja (swiat.js), obraz na TV (kamera.js) i mapka na telefonie. */
var Plan = (function () {
  var X = [150, 800, 1450, 2250, 3000, 3700, 4450, 5100], Y = [150, 780, 1420, 2120, 2780, 3420];
  var SZER = 5250, WYS = 3570, POL = 70, MARG = 96; // pół jezdni, jezdnia z chodnikiem
  var zi = 20240611;
  function l() { zi = zi + 0x6D2B79F5 | 0; var t = Math.imul(zi ^ zi >>> 15, 1 | zi); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  function z(a, b) { return a + l() * (b - a); }
  function jeden(t) { return t[Math.floor(l() * t.length)]; }

  /* kolumna, rząd, szerokość, wysokość, typ, nazwa */
  var KW = [
    [0, 0, 1, 1, 'B', 'Osiedle Sitko'], [1, 0, 1, 1, 'B', 'Osiedle Sitko'], [2, 0, 1, 2, 'L', 'Las Koperkowy'], [3, 0, 1, 1, 'F', 'Huta Patelnia'], [4, 0, 1, 1, 'F', 'Huta Patelnia'], [5, 0, 2, 1, 'W', 'Zalew Rosół'],
    [0, 1, 1, 1, 'B', 'Osiedle Sitko'], [1, 1, 1, 1, 'D', 'Działki Pod Pokrywką'], [3, 1, 1, 1, 'K', 'Stare Garnki'], [4, 1, 1, 1, 'K', 'Stare Garnki'], [5, 1, 2, 1, 'W', 'Zalew Rosół'],
    [0, 2, 2, 1, 'S', 'Stadion Chochla'], [2, 2, 1, 1, 'K', 'Stare Garnki'], [3, 2, 1, 1, 'R', 'Rynek Solny'], [4, 2, 1, 1, 'K', 'Stare Garnki'], [5, 2, 1, 1, 'C', 'Komenda Straży'], [6, 2, 1, 1, 'H', 'Szpital Rumianek'],
    [0, 3, 1, 1, 'T', 'Bazar Pod Łyżką'], [1, 3, 1, 1, 'M', 'Market Żuczek'], [2, 3, 1, 1, 'K', 'Stare Garnki'], [3, 3, 1, 1, 'P', 'Park Kompotowy'], [4, 3, 2, 1, 'Z', 'Dworzec Główny Zlew'], [6, 3, 1, 1, 'G', 'Garaże Na Tarce'],
    [0, 4, 1, 1, 'G', 'Garaże Na Durszlaku'], [1, 4, 1, 1, 'O', 'Domki Na Zakwasie'], [2, 4, 1, 1, 'O', 'Domki Na Zakwasie'], [3, 4, 1, 1, 'B', 'Osiedle Wałek'], [4, 4, 1, 1, 'B', 'Osiedle Wałek'], [5, 4, 1, 1, 'D', 'Działki Za Torami'], [6, 4, 1, 1, 'L', 'Las Majerankowy']
  ];
  /* strefy: typ, kolumna, rząd kwartału, nazwa. Stoją na podjeździe przy dolnej krawędzi kwartału. */
  var ST = [['dziupla', 4, 0, 'Dziupla'], ['dziupla', 6, 3, 'Dziupla'], ['dziupla', 0, 4, 'Dziupla'], ['lakiernia', 3, 0, 'Lakiernia'], ['lakiernia', 1, 3, 'Lakiernia'], ['szpital', 6, 2, 'Szpital'], ['komenda', 5, 2, 'Komenda'], ['bank', 3, 2, 'Bank'], ['lakiernia', 5, 4, 'Lakiernia']];

  var kwartaly = [], budynki = [], drzewa = [], woda = [], graty = [], parking = [], strefy = [], ozdoby = [], wezly = [], krawedzie = [], brak = {};
  KW.forEach(function (k) {
    if (k[2] === 2) brak['v' + (k[0] + 1) + ',' + k[1]] = 1;
    if (k[3] === 2) brak['h' + k[0] + ',' + (k[1] + 1)] = 1;
    kwartaly.push({ i: k[0], j: k[1], typ: k[4], nazwa: k[5], x: X[k[0]] + MARG, y: Y[k[1]] + MARG, x2: X[k[0] + k[2]] - MARG, y2: Y[k[1] + k[3]] - MARG });
  });

  /* ---------- ulice ---------- */
  var NX = X.length, NY = Y.length, i, j;
  for (j = 0; j < NY; j++) for (i = 0; i < NX; i++) wezly.push({ x: X[i], y: Y[j], s: [], n: wezly.length });
  function polacz(a, b) { wezly[a].s.push(b); wezly[b].s.push(a); krawedzie.push([a, b]); }
  for (j = 0; j < NY; j++) for (i = 0; i < NX; i++) {
    if (i < NX - 1 && !brak['h' + i + ',' + j]) polacz(j * NX + i, j * NX + i + 1);
    if (j < NY - 1 && !brak['v' + i + ',' + j]) polacz(j * NX + i, (j + 1) * NX + i);
  }
  // następny węzeł na najkrótszej drodze: dalej[z][do]
  var N = wezly.length, dalej = [];
  for (i = 0; i < N; i++) {
    var od = [], sk = [], q = [i], w; for (j = 0; j < N; j++) { od[j] = -1; sk[j] = -1; } od[i] = 0; // BFS od celu i
    while (q.length) { w = q.shift(); wezly[w].s.forEach(function (s) { if (od[s] < 0) { od[s] = od[w] + 1; sk[s] = w; q.push(s); } }); }
    dalej.push(sk);
  }
  function nastepny(a, b) { return a === b ? a : dalej[b][a]; }
  function najblizszy(x, y) { var b = 0, d = 1e9; wezly.forEach(function (w) { var e = (w.x - x) * (w.x - x) + (w.y - y) * (w.y - y); if (e < d) { d = e; b = w.n; } }); return b; }

  /* ---------- zabudowa ---------- */
  var kw, rez;
  function zajete(x, y, w, h, m) {
    if (x < kw.x || y < kw.y || x + w > kw.x2 || y + h > kw.y2) return true;
    if (rez && x < rez.x2 && x + w > rez.x && y < rez.y2 && y + h > rez.y) return true;
    return budynki.some(function (b) { return x < b.x + b.w + m && x + w + m > b.x && y < b.y + b.h + m && y + h + m > b.y; });
  }
  function dom(x, y, w, h, wys, o, m) {
    if (zajete(x, y, w, h, m || 0)) return null;
    var b = { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h), z: wys, dach: o.dach || '#999', mur: o.mur || '#ccc', styl: o.styl || 'plaski', okna: o.okna || 0, znak: o.znak || '' };
    budynki.push(b); return b;
  }
  function drzewo(x, y, r, k) {
    if (x < 20 || y < 20 || (kw && zajete(x - 14, y - 14, 28, 28, 6)) || drzewa.some(function (d) { return Math.hypot(d.x - x, d.y - y) < 34; })) return;
    if (woda.some(function (o) { return wWodzie(o, x, y, 24); })) return;
    drzewa.push({ x: x, y: y, r: r || z(24, 40), z: z(50, 90), k: k || jeden(['#3f7d35', '#4c8f3c', '#35702f', '#5a9a3f']) });
  }
  function wWodzie(o, x, y, m) { m = m || 0; return o.r ? Math.hypot(x - o.x, y - o.y) < o.r + m : x > o.x - m && x < o.x2 + m && y > o.y - m && y < o.y2 + m; }
  function las(n) { for (var k = 0; k < n; k++) drzewo(z(kw.x + 20, kw.x2 - 20), z(kw.y + 20, kw.y2 - 20)); }
  function auto(x, y, a) { if (!zajete(x - 24, y - 24, 48, 48, 2)) parking.push({ x: x, y: y, a: a }); }
  function ozd(t, x, y, w, h, o) { ozdoby.push({ t: t, x: x, y: y, w: w, h: h, o: o || '' }); }
  var PAST = ['#e8d5a8', '#d9b7a0', '#b9cbb0', '#a9c0cf', '#e3c1b4', '#d8cfe0'], CEGLA = ['#a5482f', '#b5563a', '#8f3f2c', '#9c5a3a'], TYNK = ['#efd9a7', '#e5b98c', '#d98f7a', '#b7c99a', '#9fb9c9', '#f0e6d2', '#d7a3a0'];
  var BUD = {
    B: function () {
      var n = (kw.y2 - kw.y) > 420 ? 3 : 2, k, h = (kw.y2 - kw.y) / n, kol = jeden(PAST);
      for (k = 0; k < n; k++) {
        var y = kw.y + k * h + 14, dl = kw.x2 - kw.x - z(50, 110);
        if (!dom(kw.x + 20, y, dl, 74, z(135, 190), { dach: '#8d8f96', mur: kol, styl: 'blok', okna: 1 })) { dom(kw.x + 14, y, 120, 74, 150, { dach: '#8d8f96', mur: kol, styl: 'blok', okna: 1 }); dom(kw.x2 - 134, y, 120, 74, 150, { dach: '#8d8f96', mur: kol, styl: 'blok', okna: 1 }); }
        ozd('asfalt', kw.x + 30, y + 86, dl - 20, 44);
        for (var a = 0; a < 6; a++) if (l() < 0.62) auto(kw.x + 62 + a * 58, y + 108, Math.PI / 2 * (l() < 0.5 ? 1 : -1));
      }
      las(9);
    },
    K: function () {
      var x = kw.x, y = kw.y, s, gl = 104;
      function rzad(x0, y0, dx, dy, dl) { for (s = 0; s < dl - 60;) { var w = Math.min(z(78, 122), dl - s); if (dl - s - w < 60) w = dl - s; dom(x0 + dx * s, y0 + dy * s, dx ? w - 1 : gl, dx ? gl : w - 1, z(74, 118), { dach: jeden(CEGLA), mur: jeden(TYNK), styl: 'kalenica', okna: 1 }); s += w; } }
      var sz = kw.x2 - x, wy = kw.y2 - y, luka = 84;
      rzad(x, y, 1, 0, sz / 2 - luka / 2); rzad(x + sz / 2 + luka / 2, y, 1, 0, sz / 2 - luka / 2);
      rzad(x, kw.y2 - gl, 1, 0, sz / 2 - luka / 2); rzad(x + sz / 2 + luka / 2, kw.y2 - gl, 1, 0, sz / 2 - luka / 2);
      if (wy - 2 * gl > 180) { rzad(x, y + gl + 34, 0, 1, wy - 2 * gl - 68); rzad(kw.x2 - gl, y + gl + 34, 0, 1, wy - 2 * gl - 68); }
      las(5); auto((x + kw.x2) / 2 + 60, (y + kw.y2) / 2, 0); auto((x + kw.x2) / 2 - 60, (y + kw.y2) / 2, Math.PI);
    },
    R: function () {
      var cx = (kw.x + kw.x2) / 2, cy = (kw.y + kw.y2) / 2;
      dom(cx - 170, cy - 130, 150, 120, 110, { dach: '#7f9f86', mur: '#efd9a7', styl: 'kalenica', okna: 1 }); dom(cx - 118, cy - 90, 46, 46, 230, { dach: '#5f8f78', mur: '#f0e6d2', styl: 'wieza' }, -200);
      dom(cx + 40, cy - 180, 210, 90, 90, { dach: '#7a6a5a', mur: '#cfc4b0', styl: 'plaski', okna: 1, znak: 'BANK' });
      ozd('fontanna', cx + 120, cy + 20, 44, 44);
      for (var k = 0; k < 7; k++) ozd('parasol', kw.x + 40 + k * ((kw.x2 - kw.x - 80) / 6), kw.y + 26, 20, 20, jeden(['#d93324', '#f3b229', '#1d3f9b', '#2f8a3a']));
      for (k = 0; k < 10; k++) graty.push({ x: z(kw.x + 30, kw.x2 - 30), y: z(cy + 80, kw.y2 - 20), t: 'krzeslo' });
      drzewo(kw.x + 40, kw.y2 - 40, 30); drzewo(kw.x2 - 40, kw.y2 - 40, 30); drzewo(kw.x2 - 40, cy + 40, 28);
    },
    D: function () {
      for (var y = kw.y + 10; y < kw.y2 - 110; y += 132) for (var x = kw.x + 10; x < kw.x2 - 100; x += 118) {
        if (rez && x < rez.x2 && x + 108 > rez.x && y < rez.y2 && y + 120 > rez.y) continue;
        ozd('grzadka', x, y, 104, 116, jeden(['kapusta', 'marchew', 'kwiaty', 'pomidory'])); dom(x + 8, y + 8, 40, 34, 34, { dach: jeden(['#7d5a3c', '#4f7a4a', '#a5482f']), mur: '#c9a77c', styl: 'kalenica' });
        if (l() < 0.5) drzewo(x + 84, y + 26, 20);
      }
    },
    F: function () {
      var s = kw.x2 - kw.x; dom(kw.x + 14, kw.y + 14, s * 0.55, 150, 78, { dach: '#7b7f8c', mur: '#a5563f', styl: 'szedowy' }); dom(kw.x + s * 0.62, kw.y + 20, s * 0.34, 110, 60, { dach: '#8b8878', mur: '#b8a88c', styl: 'plaski' });
      dom(kw.x + s * 0.66, kw.y + 150, 40, 40, 290, { dach: '#33261f', mur: '#a5563f', styl: 'komin' }); dom(kw.x + s * 0.8, kw.y + 150, 40, 40, 250, { dach: '#33261f', mur: '#a5563f', styl: 'komin' });
      for (var k = 0; k < 5; k++) dom(kw.x + 14 + k * 26 % 90, kw.y2 - 40 - k * 34, 74, 28, 30, { dach: jeden(['#c9582c', '#2b6ca3', '#3f8a5a', '#d6a02a']), mur: '#77402a', styl: 'kontener' }, 3);
      auto(kw.x2 - 50, kw.y2 - 60, Math.PI / 2); auto(kw.x2 - 100, kw.y2 - 60, Math.PI / 2); ozd('plac', kw.x, kw.y, s, kw.y2 - kw.y);
    },
    W: function () {
      woda.push({ x: kw.x + 24, y: kw.y + (kw.j === 1 ? 0 : 24), x2: kw.x2 - 24, y2: kw.y2 - (kw.j === 0 ? 0 : 24) });
      for (var k = 0; k < 6; k++) graty.push({ x: z(kw.x, kw.x2), y: kw.j ? kw.y2 - 10 : kw.y + 10, t: 'lezak' });
    },
    S: function () {
      var s = kw.x2 - kw.x, h = kw.y2 - kw.y, t = 62; ozd('boisko', kw.x + 130, kw.y + 110, s - 260, h - 220);
      dom(kw.x + 110, kw.y + 14, s - 220, t, 84, { dach: '#c7cbd6', mur: '#1d3f9b', styl: 'trybuna' }); dom(kw.x + 110, kw.y2 - t - 14, s / 2 - 160, t, 84, { dach: '#c7cbd6', mur: '#d93324', styl: 'trybuna' }); dom(kw.x + s / 2 + 50, kw.y2 - t - 14, s / 2 - 160, t, 84, { dach: '#c7cbd6', mur: '#d93324', styl: 'trybuna' });
      dom(kw.x + 14, kw.y + 100, t, h - 200, 84, { dach: '#c7cbd6', mur: '#f3b229', styl: 'trybuna' }); dom(kw.x2 - t - 14, kw.y + 100, t, h - 200, 84, { dach: '#c7cbd6', mur: '#f3b229', styl: 'trybuna' });
    },
    C: function () { var c = (kw.x + kw.x2) / 2; dom(c - 170, kw.y + 20, 340, 120, 96, { dach: '#51617f', mur: '#dfe6fb', styl: 'plaski', okna: 1, znak: 'STRAŻ' }); dom(kw.x + 16, kw.y + 170, 90, 130, 60, { dach: '#51617f', mur: '#b9c4de', styl: 'plaski', okna: 1 }); ozd('plac', kw.x, kw.y, kw.x2 - kw.x, kw.y2 - kw.y); for (var k = 0; k < 4; k++) auto(kw.x2 - 40 - k * 48, kw.y + 210, Math.PI / 2); las(4); },
    H: function () { var c = (kw.x + kw.x2) / 2; dom(c - 170, kw.y + 20, 340, 110, 140, { dach: '#e9edf2', mur: '#cfe0e6', styl: 'szpital', okna: 1 }); dom(c - 60, kw.y + 130, 120, 70, 90, { dach: '#e9edf2', mur: '#cfe0e6', styl: 'plaski', okna: 1 }); auto(kw.x + 40, kw.y2 - 60, -Math.PI / 2); auto(kw.x + 90, kw.y2 - 60, -Math.PI / 2); las(12); },
    T: function () { for (var y = kw.y + 24; y < kw.y2 - 40; y += 88) for (var x = kw.x + 24; x < kw.x2 - 60; x += 92) if (l() < 0.86) dom(x, y, 56, 36, 26, { dach: jeden(['#d93324', '#1d3f9b', '#2f8a3a', '#f3b229', '#93205a']), mur: '#c9a77c', styl: 'stragan' }); ozd('plac', kw.x, kw.y, kw.x2 - kw.x, kw.y2 - kw.y); for (var k = 0; k < 14; k++) graty.push({ x: z(kw.x + 20, kw.x2 - 20), y: z(kw.y + 10, kw.y2 - 10), t: 'skrzynka' }); },
    M: function () { dom(kw.x + 24, kw.y + 16, kw.x2 - kw.x - 48, 170, 66, { dach: '#d9dce3', mur: '#e23b2a', styl: 'plaski', znak: 'ŻUCZEK' }); ozd('parking', kw.x, kw.y + 190, kw.x2 - kw.x, kw.y2 - kw.y - 190); for (var k = 0; k < 9; k++) { if (l() < 0.7) auto(kw.x + 34 + k * 48, kw.y + 226, Math.PI / 2); if (l() < 0.5) auto(kw.x + 34 + k * 48, kw.y2 - 40, -Math.PI / 2); } for (k = 0; k < 8; k++) graty.push({ x: z(kw.x + 20, kw.x2 - 20), y: z(kw.y + 280, kw.y2 - 80), t: 'wozek' }); },
    P: function () { var o = { x: (kw.x + kw.x2) / 2 - 60, y: (kw.y + kw.y2) / 2 - 10, r: 96 }; woda.push(o); ozd('alejki', kw.x, kw.y, kw.x2 - kw.x, kw.y2 - kw.y); las(24); for (var k = 0; k < 6; k++) { var a = k * 1.05; graty.push({ x: o.x + Math.cos(a) * 128, y: o.y + Math.sin(a) * 128, t: 'lawka' }); } },
    Z: function () { var s = kw.x2 - kw.x; dom(kw.x + s / 2 - 250, kw.y2 - 190, 500, 100, 92, { dach: '#7a4a3a', mur: '#d9a45c', styl: 'kalenica', okna: 1, znak: '' }); ozd('tory', kw.x, kw.y + 30, s, 120); dom(kw.x + 90, kw.y + 48, 420, 34, 44, { dach: '#2f8a3a', mur: '#1d5f2a', styl: 'pociag', okna: 1 }); dom(kw.x + s - 460, kw.y + 104, 330, 34, 44, { dach: '#f3b229', mur: '#b97e12', styl: 'pociag', okna: 1 }); for (var k = 0; k < 8; k++) auto(kw.x + 40 + k * 46, kw.y2 - 44, -Math.PI / 2); for (k = 0; k < 5; k++) auto(kw.x2 - 40 - k * 46, kw.y2 - 44, -Math.PI / 2); },
    G: function () { for (var y = kw.y + 16; y < kw.y2 - 60; y += 122) { dom(kw.x + 16, y, (kw.x2 - kw.x) / 2 - 60, 48, 34, { dach: '#6e6a66', mur: '#8a5a3c', styl: 'garaz' }); dom((kw.x + kw.x2) / 2 + 44, y, (kw.x2 - kw.x) / 2 - 60, 48, 34, { dach: '#6e6a66', mur: '#4f6f8a', styl: 'garaz' }); if (l() < 0.8) auto(kw.x + z(50, 170), y + 84, 0); if (l() < 0.8) auto(kw.x2 - z(50, 170), y + 84, Math.PI); } ozd('plac', kw.x, kw.y, kw.x2 - kw.x, kw.y2 - kw.y); },
    O: function () { for (var y = kw.y + 14; y < kw.y2 - 130; y += 190) for (var x = kw.x + 14; x < kw.x2 - 120; x += 152) { dom(x + z(0, 16), y + z(0, 14), 96, 78, 62, { dach: jeden(CEGLA.concat('#4f5f7a')), mur: jeden(TYNK), styl: 'kalenica', okna: 1 }); if (l() < 0.6) auto(x + 118, y + 60, Math.PI / 2); ozd('sciezka', x + 40, y + 90, 18, 70); } las(16); },
    L: function () { ozd('alejki', kw.x, kw.y, kw.x2 - kw.x, kw.y2 - kw.y); las(kw.y2 - kw.y > 700 ? 78 : 40); }
  };
  kwartaly.forEach(function (k) {
    kw = k; rez = null;
    var s = ST.filter(function (x) { return x[1] === k.i && x[2] === k.j; })[0];
    if (s) { var cx = (k.x + k.x2) / 2; rez = { x: cx - 100, x2: cx + 100, y: k.y2 - 150, y2: k.y2 + 1 }; strefy.push({ typ: s[0], x: cx, y: k.y2 - 72, r: 62, nazwa: s[3], kw: k }); }
    BUD[k.typ](); k.rez = rez;
  });
  /* graty na chodnikach: rozjeżdżanie ich to czysta przyjemność */
  kw = null; rez = null;
  krawedzie.forEach(function (e) {
    var a = wezly[e[0]], b = wezly[e[1]], dx = Math.sign(b.x - a.x), dy = Math.sign(b.y - a.y), dl = Math.abs(b.x - a.x) + Math.abs(b.y - a.y);
    for (var s = 150; s < dl - 140; s += z(90, 170)) { var st = l() < 0.5 ? 1 : -1; graty.push({ x: a.x + dx * s - dy * st * 78, y: a.y + dy * s + dx * st * 78, t: jeden(['kosz', 'slupek', 'slupek', 'hydrant', 'kosz', 'znak']) }); }
  });
  /* lasek dookoła miasta */
  for (i = 0; i < 150; i++) { var bok = i % 4, u = l(); drzewo(bok < 2 ? u * SZER : bok === 2 ? 26 : SZER - 26, bok > 1 ? u * WYS : bok === 0 ? 26 : WYS - 26, z(26, 38)); }

  /* ---------- szybkie pytania o miejsce ---------- */
  var KR = 200, KX = Math.ceil(SZER / KR), siatka = {};
  function wpisz(co, x, y, x2, y2, o) { for (var a = Math.floor(x / KR); a <= Math.floor(x2 / KR); a++) for (var b = Math.floor(y / KR); b <= Math.floor(y2 / KR); b++) { var k = b * KX + a; (siatka[k] || (siatka[k] = { b: [], d: [], w: [] }))[co].push(o); } }
  budynki.forEach(function (b, n) { b.n = n; wpisz('b', b.x - 60, b.y - 60, b.x + b.w + 60, b.y + b.h + 60, b); });
  drzewa.forEach(function (d) { wpisz('d', d.x - 60, d.y - 60, d.x + 60, d.y + 60, d); });
  woda.forEach(function (o) { if (o.r) wpisz('w', o.x - o.r, o.y - o.r, o.x + o.r, o.y + o.r, o); else wpisz('w', o.x, o.y, o.x2, o.y2, o); });
  var PUSTE = { b: [], d: [], w: [] };
  function blisko(x, y) { return siatka[Math.floor(y / KR) * KX + Math.floor(x / KR)] || PUSTE; }
  function kwartal(x, y) { for (var k = 0; k < kwartaly.length; k++) { var q = kwartaly[k]; if (x > q.x - MARG && x < q.x2 + MARG && y > q.y - MARG && y < q.y2 + MARG) return q; } return null; }
  function mokro(x, y) { var t = blisko(x, y).w; for (var k = 0; k < t.length; k++) if (wWodzie(t[k], x, y, -6)) return true; return false; }
  function wBudynku(x, y, m) { return blisko(x, y).b.some(function (b) { return x > b.x - m && x < b.x + b.w + m && y > b.y - m && y < b.y + b.h + m; }); }
  var MIEKKO = { L: 1, P: 1, D: 1, O: 1, B: 1, S: 1 };
  function trawa(x, y) { var q = kwartal(x, y); if (!q) return !naUlicy(x, y); return !!MIEKKO[q.typ] && x > q.x && x < q.x2 && y > q.y && y < q.y2; }
  function naUlicy(x, y) { return krawedzie.some(function (e) { var a = wezly[e[0]], b = wezly[e[1]]; return x > a.x - MARG && x < b.x + MARG && y > a.y - MARG && y < b.y + MARG; }); }
  /* Czy w linii prostej da się przejechać. */
  function widac(x1, y1, x2, y2) { var d = Math.hypot(x2 - x1, y2 - y1), n = Math.ceil(d / 26); for (var k = 1; k < n; k++) { var x = x1 + (x2 - x1) * k / n, y = y1 + (y2 - y1) * k / n; if (wBudynku(x, y, 12) || mokro(x, y)) return false; } return true; }

  return { X: X, Y: Y, SZER: SZER, WYS: WYS, POL: POL, MARG: MARG, kwartaly: kwartaly, budynki: budynki, drzewa: drzewa, woda: woda, graty: graty, parking: parking, strefy: strefy, ozdoby: ozdoby, wezly: wezly, krawedzie: krawedzie,
    nastepny: nastepny, najblizszy: najblizszy, blisko: blisko, kwartal: kwartal, mokro: mokro, wWodzie: wWodzie, wBudynku: wBudynku, trawa: trawa, naUlicy: naUlicy, widac: widac };
})();
if (typeof module !== 'undefined') module.exports = Plan;
