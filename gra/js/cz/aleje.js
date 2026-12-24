/* Aleje Najświętszej Maryi Panny: dwie jezdnie, między nimi promenada w dwóch szpalerach lip, po bokach kamienice,
   a w głębi wieża Jasnej Góry (klasztor.js). Oś promenady, y od 2915 do 3005, zostaje pusta, żeby wieżę było widać od wylotu tunelu.
   Kamienice opisuje tabela DOMY: biorą się z niej i kolizje (plan), i rysunek (rysuj). Sklepy i szyldy są wymyślone. */
(function () {
  var C = Czestochowa, KA = C.kwartal('I Aleja', 0), PA = C.kwartal('I Aleja', 1), KB = C.kwartal('II Aleja', 0), KC = C.kwartal('III Aleja', 0), PC = C.kwartal('III Aleja', 1), KD = C.kwartal('III Aleja', 2), OS = 2960, M;

  /* ---------- tekstura 1024×512 ---------- */
  var OKW = 48, OKH = 84, SKW = 128, SKH = 88, SZH = 25; // okno, witryna, szyld (piksele)
  var T = {
    okno: function (typ, w) { return [[0, 4, 7, 10, 13, 16, 19][typ] * OKW + w * OKW, 0, OKW, OKH]; }, // typ 0 ma 4 odmiany, 1–5 po 3, 6 (podwórko) 2
    balkon: function (n) { return [n * OKW, 84, OKW, 104]; }, brama: [192, 84, 80, 104], drzwi: function (n) { return [272 + n * 44, 84, 44, 104]; }, lukarna: function (n) { return [360 + n % 2 * 40, 84 + (n >> 1) * 52, 40, 52]; },
    krata: function (n) { return [440, 84 + n * 34, SKW, 34]; }, zabki: [568, 84, 256, 12], fryz: [568, 96, 256, 22], meander: [568, 118, 256, 14], tralki: [568, 132, 256, 28], markiza: function (n) { return [568 + n * 85, 160, 85, 28]; },
    figura: [824, 84, 36, 104], kartusz: [860, 84, 52, 52], rozeta: [860, 136, 52, 52], zegar: [912, 84, 52, 52], sgraffito: [912, 136, 112, 52], krzyz: [964, 84, 30, 30], menu: [994, 84, 30, 52], ksiazka: [964, 114, 30, 22],
    sklep: function (n) { return [n % 8 * SKW, 188 + (n >> 3) * SKH, SKW, SKH]; }, szyld: function (n) { return [n % 8 * SKW, 364 + (n >> 3) * SZH, SKW, SZH]; },
    plakaty: [0, 440, 256, 48], frytkowa: [256, 440, 256, 42], promenada: [256, 484, 256, 28], tablica: [512, 440, 256, 72], jasna: [768, 440, 96, 34], nmp: [768, 476, 96, 34], kino: [864, 440, 32, 72], kwiaty: [896, 440, 64, 72], szklo: [962, 442, 20, 20], zarowki: [962, 466, 60, 12], hotel: [984, 442, 38, 22], bon: [0, 488, 256, 24], podw: [912, 0, 96, 84]
  };
  var SZYLDY = [['CUKIERNIA', '#8e2f4e', '#fff3e6', 1], ['KSIĘGARNIA', '#244a38', '#f0dfae', 1], ['APTEKA', '#f3f1e6', '#1f7a4a', 0], ['PAMIĄTKI', '#b3271e', '#fff1c9', 0], ['KWIATY', '#dfeccb', '#3c6b34', 1], ['MODA', '#1f2c4d', '#f1ece0', 0], ['KAWIARNIA', '#4a2d1c', '#f2d9a6', 1], ['ZEGARMISTRZ', '#23262c', '#e6c46a', 1],
    ['LODY', '#bfe3ea', '#b3365c', 0], ['PIEKARNIA', '#d79a35', '#40230f', 1], ['ZABAWKI', '#f1c335', '#1d4f9b', 0], ['BILETY', '#7d1622', '#ffe39a', 0], ['HOTEL ALEJE', '#2a2320', '#e9cf8a', 1], ['RESTAURACJA', '#5b1626', '#f0dcb4', 1], ['FRYTKI', '#d8241c', '#ffd83a', 0], ['ZAPIEKANKI', '#f2b41f', '#7a1d12', 0],
    ['OPTYK', '#f4f4f0', '#1f5a8a', 0], ['FRYZJER', '#e9e3f0', '#7a2f7a', 0], ['ANTYKWARIAT', '#3a2a1e', '#e2c48a', 1], ['PIEROGI', '#ece0c4', '#a02a22', 1], ['FOTO', '#e8b21e', '#1c1d22', 0], ['SZEWC', '#5a4330', '#f3e6c8', 1], ['HERBATA', '#3f5a3a', '#f1e3b8', 1], ['GOFRY', '#f7efe0', '#c0407a', 0]];

  function maluj(x, e, K) {
    var z = K.z, l = K.l, i, j, k, n; function p(kol, X, Y, w, h) { x.fillStyle = kol; x.fillRect(X, Y, w, h); } function s(kol, X, Y, w, h) { e.fillStyle = kol; e.fillRect(X, Y, w, h); } function jeden(t) { return t[Math.floor(l() * t.length)]; }
    function gr(X, Y, X2, Y2, t) { var g = x.createLinearGradient(X, Y, X2, Y2); t.forEach(function (q, m) { g.addColorStop(m / (t.length - 1), q); }); return g; }
    function kolo(c, kol, X, Y, r, r2) { c.fillStyle = kol; c.beginPath(); if (r2) { c.save(); c.translate(X, Y); c.scale(1, r2 / r); c.arc(0, 0, r, 0, 7); c.restore(); } else c.arc(X, Y, r, 0, 7); c.fill(); }
    function wiel(c, kol, t) { c.fillStyle = kol; c.beginPath(); t.forEach(function (q, m) { if (m) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); c.closePath(); c.fill(); }
    function swieci(X, Y, w, h, moc) { e.globalAlpha = moc; e.drawImage(x.canvas, M.px + X, M.py + Y, w, h, X, Y, w, h); e.globalAlpha = 1; } // to samo co w dzień, tylko podświetlone
    function napis(t, X, Y, w, h, kol, font, rozm) { x.fillStyle = kol; x.textAlign = 'center'; x.textBaseline = 'middle'; do { x.font = font.replace('#', rozm); rozm -= 1; } while (x.measureText(t).width > w && rozm > 6); x.fillText(t, X + w / 2, Y + h / 2 + rozm * 0.06); }
    var KREM = '#f3ebda', CIEN = 'rgba(70,50,30,', SZER = "italic 700 #px Georgia, 'Times New Roman', serif", PROS = '800 #px Barlow, sans-serif';
    p('#ffffff', 0, 0, 1024, 512); s('#000000', 0, 0, 1024, 512);

    /* ----- okna: w = 0 ciemne, 1 pali się lampa, 2 świeci zza firanki, 3 ciemne z kwiatami ----- */
    function skrzydla(X, Y, w, h, o) { // o: luk (wysokość łuku), sl (ślemię), rama, w (odmiana), szpros
      var L = o.luk || 0, m = X + w / 2, c = [x, e], ra = o.rama || '#f6f3ea', q; c.forEach(function (d) { d.save(); d.beginPath(); d.moveTo(X, Y + h); d.lineTo(X, Y + L); if (L) { if (L >= w / 2 - 1) d.arc(m, Y + L, w / 2, Math.PI, 0); else d.quadraticCurveTo(m, Y - L, X + w, Y + L); } else d.lineTo(X + w, Y); d.lineTo(X + w, Y + h); d.closePath(); d.clip(); });
      p('#4b4137', X, Y, w, h); p(ra, X + 1.5, Y + 2.5, w - 3, h); var gx = X + 4, gy = Y + 5, gw = w - 8, gh = h - 8, sl = o.sl === undefined ? 0.28 : o.sl, u = gh * sl;
      p(gr(gx, gy, gx + gw * 0.7, gy + gh, ['#a9bfcd', '#6d8496', '#3a4a59']), gx, gy, gw, gh); wiel(x, 'rgba(232,242,248,.30)', [[gx, gy + gh * 0.5], [gx + gw * 0.62, gy], [gx + gw * 0.95, gy], [gx, gy + gh * 0.82]]);
      if (o.w === 1) { p('rgba(255,214,140,.25)', gx, gy, gw, gh); q = e.createRadialGradient(m, gy + gh * 0.36, 2, m, gy + gh * 0.45, gh * 0.8); q.addColorStop(0, '#fff0c4'); q.addColorStop(0.4, '#ffd078'); q.addColorStop(1, '#b8792c'); s(q, gx, gy, gw, gh); }
      if (o.w === 2) { p('rgba(247,242,230,.62)', gx, gy, gw, gh); s('#d9a860', gx, gy, gw, gh); for (q = 0; q < 6; q++) { p('rgba(120,105,80,.18)', gx + q * gw / 6, gy, 1.2, gh); s('rgba(60,30,0,.28)', gx + q * gw / 6, gy, 1.2, gh); } }
      if (o.w === 0 || o.w === 3) { [0, 1].forEach(function (b) { wiel(x, 'rgba(244,240,228,.55)', b ? [[gx + gw, gy], [gx + gw * 0.7, gy], [gx + gw * 0.86, gy + gh], [gx + gw, gy + gh]] : [[gx, gy], [gx + gw * 0.3, gy], [gx + gw * 0.14, gy + gh], [gx, gy + gh]]); }); }
      var pr = o.piony || 1; for (q = 1; q <= pr; q++) { p(ra, gx + gw * q / (pr + 1) - 1.4, gy, 2.8, gh); p('rgba(0,0,0,.28)', gx + gw * q / (pr + 1) + 1.4, gy, 0.8, gh); s('#000', gx + gw * q / (pr + 1) - 1.4, gy, 2.8, gh); }
      if (sl) { p(ra, gx, gy + u - 1.4, gw, 3); p('rgba(0,0,0,.28)', gx, gy + u + 1.6, gw, 0.9); s('#000', gx, gy + u - 1.4, gw, 3); }
      if (o.szpros) for (q = 1; q <= o.szpros; q++) { p(ra, gx, gy + u + (gh - u) * q / (o.szpros + 1) - 0.6, gw, 1.3); s('rgba(0,0,0,.8)', gx, gy + u + (gh - u) * q / (o.szpros + 1) - 0.6, gw, 1.3); }
      p('rgba(0,0,0,.34)', X, Y, w, 3.5); p('rgba(0,0,0,.2)', X, Y, 2, h); c.forEach(function (d) { d.restore(); });
    }
    function parapet(X, Y, w, w3) { p('#fffaf0', X, Y, w, 4.5); p(CIEN + '.42)', X + 1, Y + 4.5, w - 2, 2.5); p(CIEN + '.16)', X + 1, Y + 7, w - 2, 2); if (w3) for (var q = 0; q < 13; q++) { kolo(x, q % 3 ? '#4f7f3a' : '#6a9a45', X + 4 + q * (w - 8) / 12, Y - 2 + l() * 2, 2.6); kolo(x, jeden(['#d8324a', '#e8607a', '#f0c040', '#ffffff']), X + 4 + q * (w - 8) / 12, Y - 4 + l() * 3, 1.5); } }
    function obrys(X, Y, w, h) { p('rgba(255,255,255,.65)', X, Y, 1.4, h); p(CIEN + '.26)', X + w - 1.6, Y, 1.6, h); p(CIEN + '.22)', X, Y + h - 1.4, w, 1.4); }
    var OK = [[8, 13, 32, 60], [7, 9, 34, 65], [7, 12, 34, 62], [4, 13, 40, 61], [11, 15, 26, 58], [8, 9, 32, 65]];
    for (i = 0; i < 6; i++) for (j = 0; j < (i ? 3 : 4); j++) {
      var r = T.okno(i, j), X = r[0], Y = 0, o = OK[i], w = j; p(gr(X, 0, X, OKH, ['#f7f0e1', '#efe5d1']), X, Y, OKW, OKH); obrys(X, Y, OKW, OKH);
      if (i === 0) { p('#fffaf0', X, 0, OKW, 6); p(CIEN + '.4)', X + 1, 6, OKW - 2, 2.4); p(CIEN + '.14)', X + 1, 8.4, OKW - 2, 2.4); }
      if (i === 1) { kolo(x, '#e2d6bd', X + 24, 26, 21.5); kolo(x, '#fffaf0', X + 24, 26, 20); p('#efe5d1', X + 2, 26, 44, 3); p('#fffaf0', X + 2, 25, 6, 4); p('#fffaf0', X + 40, 25, 6, 4); wiel(x, '#fffdf6', [[X + 19, 1], [X + 29, 1], [X + 27, 12], [X + 21, 12]]); wiel(x, CIEN + '.3)', [[X + 29, 1], [X + 30.5, 1], [X + 28.5, 12], [X + 27, 12]]); }
      if (i === 2) { x.strokeStyle = '#fffaf0'; x.lineWidth = 4; x.beginPath(); x.moveTo(X + 3, 20); x.quadraticCurveTo(X + 24, 1, X + 45, 20); x.stroke(); x.strokeStyle = CIEN + '.3)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(X + 3, 22.6); x.quadraticCurveTo(X + 24, 3.6, X + 45, 22.6); x.stroke(); wiel(x, '#fffdf6', [[X + 18, 0], [X + 30, 0], [X + 27.5, 15], [X + 20.5, 15]]); wiel(x, CIEN + '.3)', [[X + 30, 0], [X + 31.5, 0], [X + 29, 15], [X + 27.5, 15]]); }
      if (i === 3) { p('#5f8068', X, 0, OKW, 11); p('#7fa07f', X, 0, OKW, 2); for (k = 0; k < 3; k++) { kolo(x, '#e8c25a', X + 9 + k * 15, 6, 3); kolo(x, '#b8473a', X + 9 + k * 15, 6, 1.3); } p(CIEN + '.35)', X + 2, 11, 44, 1.6); }
      if (i === 4) { [2, 40].forEach(function (d) { p('#fffaf0', X + d, 12, 6, 62); p(CIEN + '.25)', X + d + 5, 12, 1.2, 62); p('#e6dac2', X + d + 2.4, 16, 1, 54); p('#fffdf6', X + d - 1.5, 10, 9, 4); p('#fffdf6', X + d - 1.5, 70, 9, 4); }); p('#fffaf0', X, 5, OKW, 5); p(CIEN + '.4)', X + 1, 10, OKW - 2, 1.8); wiel(x, '#fbf4e4', [[X + 3, 5], [X + 24, 0], [X + 45, 5]]); }
      if (i === 5) { x.strokeStyle = '#fffaf0'; x.lineWidth = 2.2; x.strokeRect(X + 5, 6, 38, 70); p('#fffaf0', X + 2, 4, 9, 7); p('#fffaf0', X + 37, 4, 9, 7); }
      skrzydla(X + o[0], Y + o[1], o[2], o[3], { luk: [0, 17, 7, 0, 0, 0][i], sl: i === 1 ? 0.27 : i === 3 ? 0.32 : 0.28, rama: i === 3 ? '#e9e2cf' : i === 1 && j === 2 ? '#8a5a3a' : '#f6f3ea', w: w, piony: i === 3 ? 2 : 1, szpros: i === 5 ? 1 : i === 3 ? 0 : 1 }); parapet(X + 1.5, 74.5, 45, w === 3);
    }
    for (j = 0; j < 2; j++) { r = T.okno(6, j); p('#ffffff', r[0], 0, OKW, OKH); skrzydla(r[0] + 9, 14, 30, 54, { w: j ? 1 : 0, sl: 0.3 }); p(CIEN + '.3)', r[0] + 7, 69, 34, 2.5); p('#ffffff', r[0] + 7, 67, 34, 2.4); }

    /* ----- drzwi balkonowe, brama, drzwi, lukarny ----- */
    for (j = 0; j < 4; j++) { r = T.balkon(j); X = r[0]; p(gr(X, 84, X, 188, ['#f7f0e1', '#efe5d1']), X, 84, OKW, 104); obrys(X, 84, OKW, 104); if (j < 2) { p('#fffaf0', X, 84, OKW, 6); p(CIEN + '.4)', X + 1, 90, OKW - 2, 2.4); } else { kolo(x, '#fffaf0', X + 24, 108, 21); wiel(x, '#fffdf6', [[X + 19, 85], [X + 29, 85], [X + 27, 95], [X + 21, 95]]); } skrzydla(X + 8, j < 2 ? 97 : 91, 32, 91, { luk: j < 2 ? 0 : 16, sl: 0.24, w: j % 2 ? 1 : 0 }); p('#f6f3ea', X + 12, 170, 24, 18); p('rgba(120,110,95,.4)', X + 14, 173, 8, 12); p('rgba(120,110,95,.4)', X + 26, 173, 8, 12); s('#000', X + 12, 170, 24, 18); }
    X = 192; p('#ddd1b8', X, 84, 80, 104); for (k = 0; k < 9; k++) { var a = Math.PI + k * Math.PI / 8; x.strokeStyle = CIEN + '.35)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(X + 40 + Math.cos(a) * 31, 122 + Math.sin(a) * 31); x.lineTo(X + 40 + Math.cos(a) * 39, 122 + Math.sin(a) * 38); x.stroke(); } for (k = 0; k < 6; k++) { p(CIEN + '.3)', X, 122 + k * 11, 9, 1.2); p(CIEN + '.3)', X + 71, 122 + k * 11, 9, 1.2); }
    [x, e].forEach(function (d) { d.save(); d.beginPath(); d.moveTo(X + 9, 188); d.lineTo(X + 9, 122); d.arc(X + 40, 122, 31, Math.PI, 0); d.lineTo(X + 71, 188); d.closePath(); d.clip(); }); p('#5c3a24', X, 84, 80, 104); p(gr(X, 90, X, 122, ['#8fa6b4', '#4f6272']), X + 9, 91, 62, 31); s('#e0a850', X + 9, 91, 62, 31); for (k = 1; k < 6; k++) { a = Math.PI + k * Math.PI / 6; [x, e].forEach(function (d) { d.strokeStyle = d === x ? '#4a2d1a' : '#000'; d.lineWidth = 2.4; d.beginPath(); d.moveTo(X + 40, 122); d.lineTo(X + 40 + Math.cos(a) * 34, 122 + Math.sin(a) * 34); d.stroke(); }); } p('#4a2d1a', X + 9, 120, 62, 4); s('#000', X + 9, 120, 62, 70);
    [0, 1].forEach(function (b) { for (var q = 0; q < 3; q++) { var A = X + 13 + b * 29, B2 = 127 + q * 20; p('#7a4f30', A, B2, 25, 17); p('rgba(255,225,180,.25)', A, B2, 25, 1.6); p('rgba(0,0,0,.35)', A, B2 + 15.4, 25, 1.6); p('#694228', A + 4, B2 + 4, 17, 9); } }); p('#2c1a0f', X + 39.2, 122, 1.6, 66); kolo(x, '#d9b04a', X + 36, 156, 1.8); kolo(x, '#d9b04a', X + 44, 156, 1.8); p('rgba(0,0,0,.3)', X + 9, 91, 62, 5); [x, e].forEach(function (d) { d.restore(); }); wiel(x, '#efe5cf', [[X + 34, 85], [X + 46, 85], [X + 44, 98], [X + 36, 98]]);
    for (j = 0; j < 2; j++) { r = T.drzwi(j); X = r[0]; p(gr(X, 84, X, 188, ['#f3ead8', '#e6dac2']), X, 84, 44, 104); obrys(X, 84, 44, 104); p('#fffaf0', X, 84, 44, 6); p(CIEN + '.4)', X + 1, 90, 42, 2.2); var dk = j ? '#2f5146' : '#6a3a22', dj = j ? '#44705f' : '#8a5030'; p('#2b2420', X + 6, 95, 32, 93); p(dk, X + 8, 97, 28, 91); p(gr(X, 99, X, 113, ['#a8bcc8', '#5a6d7c']), X + 10, 99, 24, 15); s('#e8b45c', X + 10, 99, 24, 15); p(dk, X + 21, 99, 2, 15); s('#000', X + 21, 99, 2, 15); p(dj, X + 10, 118, 11, 62); p(dj, X + 23, 118, 11, 62); [118, 152].forEach(function (q) { p('rgba(0,0,0,.28)', X + 12, q + 3, 7, 24); p('rgba(0,0,0,.28)', X + 25, q + 3, 7, 24); }); p('#a9bcc6', X + 12, 121, 7, 24); p('#a9bcc6', X + 25, 121, 7, 24); s('#8a6230', X + 12, 121, 7, 24); s('#8a6230', X + 25, 121, 7, 24); kolo(x, '#e0ba56', X + 20, 150, 1.6); p('#b9ad98', X + 4, 183, 36, 5); }
    for (j = 0; j < 4; j++) { r = T.lukarna(j); X = r[0]; Y = r[1]; p(j < 2 ? '#f3ebda' : '#e7ddc8', X, Y, 40, 52); obrys(X, Y, 40, 52); skrzydla(X + 7, Y + 6, 26, 40, { w: j % 2 ? 1 : 0, luk: j < 2 ? 0 : 13, sl: 0.3 }); p('#fffaf0', X + 3, Y + 46, 34, 3); p(CIEN + '.35)', X + 3, Y + 49, 34, 2); }

    /* ----- balustrady: czarne żelazo na bieli, którą przy rysowaniu zabarwia kolor ściany, więc wygląda jak prześwit ----- */
    for (j = 0; j < 3; j++) { r = T.krata(j); X = r[0]; Y = r[1]; p('#ffffff', X, Y, SKW, 34); p('rgba(40,35,40,.13)', X, Y + 4, SKW, 30); x.strokeStyle = '#20232a'; x.fillStyle = '#20232a'; x.lineWidth = 1.7; for (k = 0; k < 16; k++) { var bx = X + 4 + k * 8; if (j !== 1 || k % 2 === 0) p('#20232a', bx - 0.9, Y + 3, 1.8, 28); if (j === 0) { x.beginPath(); x.arc(bx + 4, Y + 10, 3, 0, 7); x.stroke(); } if (j === 1 && k % 2 === 0) { x.beginPath(); x.arc(bx + 4.4, Y + 10, 3.6, 2.6, 6.6); x.arc(bx + 11.6, Y + 10, 3.6, 2.8, 6.9); x.stroke(); x.beginPath(); x.moveTo(bx + 1, Y + 11); x.quadraticCurveTo(bx + 1.5, Y + 20, bx + 8, Y + 28); x.quadraticCurveTo(bx + 14.5, Y + 20, bx + 15, Y + 11); x.stroke(); x.beginPath(); x.arc(bx + 5.4, Y + 17, 2.4, 0, 7); x.stroke(); x.beginPath(); x.arc(bx + 10.6, Y + 17, 2.4, 0, 7); x.stroke(); kolo(x, '#b8923a', bx + 8, Y + 11.5, 1.6); } /* serca z kutego żelaza */ if (j === 2 && k % 2) { x.beginPath(); x.moveTo(bx - 7, Y + 30); x.quadraticCurveTo(bx - 7, Y + 12, bx, Y + 8); x.quadraticCurveTo(bx + 7, Y + 12, bx + 7, Y + 30); x.stroke(); kolo(x, '#b8923a', bx, Y + 8, 2); } } p('#20232a', X, Y, SKW, 3.6); p('rgba(255,255,255,.3)', X, Y, SKW, 1); p('#20232a', X, Y + 29.5, SKW, 2.2); }

    /* ----- gzymsy, fryzy, markizy, ozdoby ----- */
    p('#e9dfca', 568, 84, 256, 12); for (k = 0; k < 32; k++) { p('rgba(75,58,40,.6)', 568 + k * 8 + 5, 87, 3, 7); p('#fffaf0', 568 + k * 8, 86, 5, 7); p('rgba(75,58,40,.3)', 568 + k * 8, 93, 5, 1.4); } p('rgba(75,58,40,.4)', 568, 84, 256, 2);
    p('#eee4d0', 568, 96, 256, 22); p('#fffaf0', 568, 96, 256, 1.6); p(CIEN + '.3)', 568, 116, 256, 2); for (k = 0; k < 8; k++) { X = 568 + k * 32; x.strokeStyle = CIEN + '.38)'; x.lineWidth = 4.4; x.beginPath(); x.moveTo(X + 1, 101); x.quadraticCurveTo(X + 16, 118, X + 31, 101); x.stroke(); x.strokeStyle = '#fffcf4'; x.lineWidth = 3; x.beginPath(); x.moveTo(X + 1, 100); x.quadraticCurveTo(X + 16, 116, X + 31, 100); x.stroke(); kolo(x, CIEN + '.35)', X + 1, 103, 4); kolo(x, '#fffcf4', X, 102, 3.4); p('#fffcf4', X - 1.4, 104, 2.8, 9); }
    p('#efe5d1', 568, 118, 256, 14); for (k = 0; k < 16; k++) { X = 568 + k * 16; x.strokeStyle = CIEN + '.5)'; x.lineWidth = 1.7; x.beginPath(); x.moveTo(X, 129); x.lineTo(X, 121); x.lineTo(X + 12, 121); x.lineTo(X + 12, 127); x.lineTo(X + 5, 127); x.lineTo(X + 5, 124.4); x.stroke(); }
    p('#6b6257', 568, 132, 256, 28); s('#000', 568, 132, 256, 28); for (k = 0; k < 24; k++) { X = 568 + k * 10.667; p('#f1e8d6', X + 2.6, 136, 5, 21); kolo(x, '#fbf4e6', X + 5, 149, 4.2, 6); p('#fffaf0', X + 1.4, 137, 7.4, 2.4); p(CIEN + '.35)', X + 7.4, 139, 1.6, 17); } p('#f8f0e0', 568, 132, 256, 4); p(CIEN + '.4)', 568, 136, 256, 1.6); p('#efe5d1', 568, 156, 256, 4);
    [['#c22f2a', '#fbf4e6'], ['#2f7a4a', '#fbf4e6'], ['#22407a', '#f4ead2']].forEach(function (q, m) { for (k = 0; k < 10; k++) p(q[k % 2], 568 + m * 85 + k * 8.5, 160, 8.6, 28); p('rgba(0,0,0,.18)', 568 + m * 85, 181, 85, 7); p('rgba(255,255,255,.16)', 568 + m * 85, 160, 85, 5); });
    p('#e9dfc8', 824, 84, 36, 104); obrys(824, 84, 36, 104); wiel(x, '#5f7f9a', [[829, 182], [829, 106], [831, 98], [836, 92], [842, 90], [848, 92], [853, 98], [855, 106], [855, 182]]); p('rgba(0,0,0,.22)', 829, 106, 4, 76); kolo(x, '#8fb0c8', 842, 118, 11); s('#7a5a28', 829, 100, 26, 82); wiel(x, '#f4f0e6', [[837, 176], [838, 136], [842, 126], [846, 136], [848, 176]]); wiel(x, '#3f6fb0', [[834, 176], [836, 132], [842, 119], [841, 146], [839, 176]]); wiel(x, '#355f9a', [[850, 176], [848, 132], [842, 119], [844, 146], [845, 176]]); kolo(x, '#f0cba8', 842, 125, 3.4); x.strokeStyle = '#f0cc5a'; x.lineWidth = 1.2; x.beginPath(); x.arc(842, 124, 6, 0, 7); x.stroke(); swieci(834, 112, 16, 66, 0.75); p('#d8ccb2', 831, 176, 22, 8); for (k = 0; k < 7; k++) kolo(x, jeden(['#d8324a', '#ffffff', '#f0c040']), 832 + k * 3.4, 175, 1.8); wiel(x, '#fffaf0', [[826, 92], [842, 84], [858, 92]]);
    p('#eadfc8', 860, 84, 52, 52); wiel(x, '#cbbd9f', [[868, 92], [904, 92], [906, 112], [886, 132], [866, 112]]); wiel(x, '#fff9ec', [[870, 90], [902, 90], [904, 110], [886, 129], [868, 110]]); x.strokeStyle = CIEN + '.45)'; x.lineWidth = 1.6; x.beginPath(); x.arc(886, 107, 9, 0, 7); x.stroke(); napis('1903', 874, 100, 24, 14, '#7a6748', PROS, 11);
    p('#eadfc8', 860, 136, 52, 52); kolo(x, '#cdbf9f', 887, 163, 22); kolo(x, '#fffaf0', 886, 162, 21); kolo(x, '#dccfb2', 886, 162, 16); for (k = 0; k < 8; k++) kolo(x, '#fffaf0', 886 + Math.cos(k * 0.7854) * 10, 162 + Math.sin(k * 0.7854) * 10, 4.6); kolo(x, '#c8b893', 886, 162, 4);
    p('#d9ccb0', 912, 84, 52, 52); kolo(x, '#5a4a38', 938, 110, 23); kolo(x, '#fdf8ea', 938, 110, 20); s('#000', 912, 84, 52, 52); kolo(e, '#e9d6a2', 938, 110, 20); for (k = 0; k < 12; k++) { a = k * Math.PI / 6; [x, e].forEach(function (d) { d.strokeStyle = '#2a2622'; d.lineWidth = k % 3 ? 1.4 : 2.8; d.beginPath(); d.moveTo(938 + Math.cos(a) * 15, 110 + Math.sin(a) * 15); d.lineTo(938 + Math.cos(a) * 18.4, 110 + Math.sin(a) * 18.4); d.stroke(); }); } [[-2.2, 10, 2.6], [-0.6, 15, 1.7]].forEach(function (q) { [x, e].forEach(function (d) { d.strokeStyle = '#1c1a18'; d.lineWidth = q[2]; d.beginPath(); d.moveTo(938, 110); d.lineTo(938 + Math.cos(q[0]) * q[1], 110 + Math.sin(q[0]) * q[1]); d.stroke(); }); });
    p('#b98a62', 912, 136, 112, 52); p('#f1e4c6', 914, 138, 108, 48); for (k = 0; k < 5; k++) { X = 926 + k * 21; p('#7a4a2c', X - 1, 160, 2.6, 24); kolo(x, '#5f8a48', X, 154, 9); kolo(x, '#7fa85c', X - 2, 151, 5); } p('#c9a06a', 914, 182, 108, 4); wiel(x, '#a8603c', [[964, 182], [964, 156], [968, 142], [972, 156], [972, 182]]);
    p('#1c2320', 964, 84, 30, 30); p('#3fd070', 975, 87, 8, 24); p('#3fd070', 967, 95, 24, 8); s('#38ff80', 975, 87, 8, 24); s('#38ff80', 967, 95, 24, 8);
    p('#4a2d1c', 994, 84, 30, 52); p('#23302a', 996.5, 87, 25, 46); napis('MENU', 998, 88, 22, 8, '#f3e6c8', PROS, 8); for (k = 0; k < 6; k++) { p('rgba(243,230,200,.8)', 999, 99 + k * 5.4, z(9, 13), 1.3); p('rgba(255,210,90,.9)', 1015, 99 + k * 5.4, 4, 1.3); }
    p('#8a6238', 964, 114, 30, 22); p('#f3e8cc', 966, 116, 12.5, 18); p('#f3e8cc', 979.5, 116, 12.5, 18); for (k = 0; k < 6; k++) { p('rgba(80,60,40,.6)', 968, 119 + k * 2.4, z(5, 9), 0.9); p('rgba(80,60,40,.6)', 981.5, 119 + k * 2.4, z(5, 9), 0.9); }
    p('#f2ece0', 0, 488, 256, 24); for (k = 0; k < 4; k++) { p('rgba(70,55,40,.5)', 0, 488 + k * 6, 256, 1.3); p('rgba(255,255,255,.6)', 0, 489.4 + k * 6, 256, 1); for (j = 0; j < 9; j++) p('rgba(70,55,40,.28)', j * 30 + (k % 2) * 15, 488 + k * 6, 1.2, 6); } // boniowanie parteru
    witryny(); szyldy(); reszta();

    /* ----- witryny sklepów 128×88 ----- */
    function witryny() {
      function rama(n, kr, kj, wn, dz, tow) { // kr, kj: ciemny i jasny kolor stolarki, wn: wnętrze, dz: gdzie drzwi (0 lewo, 1 prawo, 2 środek)
        var r = T.sklep(n), X = r[0], Y = r[1], dx = dz === 0 ? X + 6 : dz === 1 ? X + 92 : X + 49, okn = dz === 0 ? [[X + 42, 80]] : dz === 1 ? [[X + 6, 80]] : [[X + 6, 39], [X + 83, 39]]; p(kr, X, Y, SKW, SKH); p(kj, X, Y, SKW, 3); p('rgba(0,0,0,.3)', X, Y + 7, SKW, 2);
        okn.forEach(function (o) { var ox = o[0], ow = o[1]; p(wn[0], ox, Y + 12, ow, 57); p(gr(ox, Y + 12, ox, Y + 69, [wn[1], wn[0]]), ox, Y + 12, ow, 57); x.save(); x.beginPath(); x.rect(ox, Y + 12, ow, 57); x.clip(); tow(ox, Y + 12, ow, 57); x.restore(); swieci(ox, Y + 12, ow, 57, 0.95); s('rgba(255,190,90,.12)', ox, Y + 12, ow, 57); wiel(x, 'rgba(235,245,250,.2)', [[ox + ow * 0.05, Y + 69], [ox + ow * 0.42, Y + 12], [ox + ow * 0.62, Y + 12], [ox + ow * 0.2, Y + 69]]); x.strokeStyle = kj; x.lineWidth = 2.4; x.strokeRect(ox, Y + 12, ow, 57); p('rgba(0,0,0,.35)', ox + 1, Y + 13, ow - 2, 3); p('rgba(255,255,255,.16)', ox, Y + 73, ow, 11); x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 1.2; x.strokeRect(ox + 4, Y + 75, ow - 8, 8); });
        p('#1f1a18', dx, Y + 9, 30, 79); p(kj, dx + 2, Y + 11, 26, 77); p(gr(dx, Y + 24, dx + 20, Y + 80, ['#c4d2d8', '#6a7a84', '#3b444c']), dx + 5, Y + 26, 20, 48); p(gr(dx, Y + 12, dx, Y + 24, ['#c4d2d8', '#7a8a94']), dx + 5, Y + 13, 20, 9); s('#d9a558', dx + 5, Y + 26, 20, 48); s('#d9a558', dx + 5, Y + 13, 20, 9); p('#e8c55a', dx + 6, Y + 50, 2, 10); p('#fbf6e6', dx + 11, Y + 34, 10, 6); p('#c22f2a', dx + 12, Y + 36, 8, 2); p('rgba(0,0,0,.3)', X, Y + 84, SKW, 4);
      }
      function polka(X, Y, w) { p('#d8b98a', X, Y, w, 2); p('rgba(0,0,0,.35)', X, Y + 2, w, 1.4); }
      rama(0, '#a85a74', '#e6a9bd', ['#6a3a44', '#ffe9d2'], 1, function (X, Y, w, h) { var q, a; [18, 37, 55].forEach(function (y) { polka(X, Y + y, w); }); for (q = 0; q < 6; q++) { a = X + 7 + q * 13; p(jeden(['#f7e7c9', '#f2b8c6', '#8a4a2c']), a - 5, Y + 9, 10, 9); p('#fff8ec', a - 5, Y + 8, 10, 3); kolo(x, '#d3203a', a, Y + 7, 1.8); } for (q = 0; q < 8; q++) { a = X + 6 + q * 10; kolo(x, jeden(['#d9964a', '#e8b46a', '#5a2f1c']), a, Y + 33, 4.2, 3.4); p('rgba(255,250,235,.8)', a - 2.4, Y + 29.6, 5, 1.6); } [[X + 16, 0], [X + 62, 1]].forEach(function (q) { for (a = 0; a < 3; a++) { p(q[1] ? '#fff6ea' : '#f6c5d3', q[0] - 9 + a * 2.6, Y + 49 - a * 5, 18 - a * 5.2, 5.6); p('#ffffff', q[0] - 9 + a * 2.6, Y + 49 - a * 5, 18 - a * 5.2, 1.4); } kolo(x, '#d3203a', q[0], Y + 37, 2); }); });
      rama(1, '#1f4434', '#3f7a5e', ['#3a2a1c', '#f3dba8'], 0, function (X, Y, w) { for (var q = 0; q < 3; q++) { polka(X, Y + 17 + q * 19, w); for (var a = X + 2; a < X + w - 3;) { var g = z(2.4, 5), h = z(10, 15); if (l() < 0.12) { p(jeden(['#c8372a', '#2b6ca3', '#e0b030']), a, Y + 17 + q * 19 - 13, 9, 13); p('#fff6e0', a + 1.6, Y + 17 + q * 19 - 10, 6, 2); a += 11; } else { p(jeden(['#8a2f26', '#2f4f7a', '#c9a24a', '#3f6b45', '#6b3a5a', '#e4d6b4', '#a8582c', '#26424a']), a, Y + 17 + q * 19 - h, g, h); p('rgba(255,235,190,.5)', a, Y + 17 + q * 19 - h + 2.4, g, 1); a += g + 0.5; } } } });
      rama(2, '#e4e0d2', '#fbfaf3', ['#8a9a8a', '#f3fbef'], 1, function (X, Y, w) { for (var q = 0; q < 2; q++) { polka(X, Y + 20 + q * 17, w); for (var a = X + 5; a < X + w - 6; a += 10) { var k2 = jeden(['#7a4a22', '#f7f5ea', '#2f6f8a', '#f7f5ea']); p(k2, a - 3.4, Y + 8 + q * 17, 7, 12); p('#d9c48a', a - 2.4, Y + 6 + q * 17, 5, 2.4); p('#fbf6e6', a - 3.4, Y + 13 + q * 17, 7, 3.4); } } p('#1f7a4a', X + w / 2 - 4, Y + 40, 8, 15); p('#1f7a4a', X + w / 2 - 8, Y + 43.6, 16, 8); kolo(x, '#e8dcc0', X + 13, Y + 50, 7, 5); kolo(x, '#e8dcc0', X + w - 13, Y + 50, 7, 5); });
      rama(3, '#8e1f1a', '#d9483a', ['#5a3a2a', '#ffe8bc'], 1, function (X, Y, w) { for (var q = 0; q < 3; q++) { polka(X, Y + 18 + q * 18, w); for (var a = X + 6; a < X + w - 4; a += 10.5) { var t = Math.floor(l() * 4), b = Y + 18 + q * 18; if (t === 0) { p(jeden(['#ffffff', '#2f6fb0', '#e0b030']), a - 3.6, b - 9, 7, 9); x.strokeStyle = '#ffffff'; x.lineWidth = 1.4; x.beginPath(); x.arc(a + 4.4, b - 5, 2.2, -1.6, 1.6); x.stroke(); } else if (t === 1) { kolo(x, '#d3203a', a - 2, b - 8, 2.8); kolo(x, '#d3203a', a + 2, b - 8, 2.8); wiel(x, '#d3203a', [[a - 4.6, b - 7], [a + 4.6, b - 7], [a, b - 1]]); p('#ffffff', a - 2.6, b - 7.4, 5.2, 1.2); } else if (t === 2) { p('#f7f1e0', a - 4, b - 12, 8, 11); p(jeden(['#6fa8d0', '#8fbf6a', '#d9a04a']), a - 3, b - 11, 6, 6); } else { wiel(x, '#e0b030', [[a - 4, b], [a - 2.6, b - 8], [a + 2.6, b - 8], [a + 4, b]]); kolo(x, '#a87a1c', a, b - 9, 1.4); } } } });
      rama(4, '#4f7a45', '#8fbf78', ['#4a5a3a', '#f6f3d6'], 2, function (X, Y, w) { for (var q = 0; q < 26; q++) { var a = X + 3 + l() * (w - 6), b = Y + 20 + l() * 26; p('#3f7a34', a - 0.6, b, 1.3, Y + 50 - b); kolo(x, '#5f9a48', a + 2, b + 4, 2.6); kolo(x, jeden(['#e23b4a', '#f3c02e', '#ffffff', '#e87ab0', '#8a5ac0', '#f08030']), a, b, 3.4); kolo(x, 'rgba(255,240,180,.8)', a, b, 1.2); } for (q = 0; q < 3; q++) { wiel(x, '#8a9aa2', [[X + 2 + q * 13, Y + 44], [X + 13 + q * 13, Y + 44], [X + 11.4 + q * 13, Y + 57], [X + 3.6 + q * 13, Y + 57]]); } });
      rama(5, '#16203a', '#3a4f80', ['#4a4a58', '#f3efe6'], 0, function (X, Y, w) { [[14, '#c8372a'], [38, '#20304f'], [62, '#d9a83a']].forEach(function (q) { var a = X + q[0]; kolo(x, '#ead2bc', a, Y + 11, 3.4, 4.4); wiel(x, q[1], [[a - 7, Y + 19], [a + 7, Y + 19], [a + 4, Y + 32], [a + 9, Y + 51], [a - 9, Y + 51], [a - 4, Y + 32]]); p('rgba(255,255,255,.35)', a - 4, Y + 31, 8, 1.6); p('#9a9a9a', a - 0.8, Y + 51, 1.6, 6); }); });
      rama(6, '#3a2415', '#7a5232', ['#6a3f22', '#ffdca0'], 2, function (X, Y, w) { kolo(x, '#fff2c8', X + w / 2, Y + 13, 6); p('#2a1a10', X + w / 2 - 0.6, Y, 1.2, 8); p('rgba(70,35,15,.55)', X, Y + 34, w, 23); p('#e9dcc2', X + 5, Y + 38, w - 10, 2.4); p('#e9dcc2', X + w / 2 - 1.4, Y + 40, 2.8, 17); [9, w - 12].forEach(function (q) { p('#ffffff', X + q, Y + 33, 6, 5); kolo(x, '#5a3018', X + q + 3, Y + 33.4, 2.6, 1); }); });
      rama(7, '#17191f', '#4a4f5c', ['#3a3f4a', '#f4e8c8'], 1, function (X, Y, w) { polka(X, Y + 44, w); [[13, 15, 9], [38, 13, 11], [64, 16, 9], [24, 35, 6], [52, 36, 6]].forEach(function (q) { kolo(x, '#c79a34', X + q[0], Y + q[1], q[2]); kolo(x, '#fdf8ea', X + q[0], Y + q[1], q[2] - 1.8); x.strokeStyle = '#1c1a18'; x.lineWidth = 1.3; x.beginPath(); x.moveTo(X + q[0], Y + q[1] - q[2] * 0.6); x.lineTo(X + q[0], Y + q[1]); x.lineTo(X + q[0] + q[2] * 0.45, Y + q[1] + q[2] * 0.2); x.stroke(); }); for (var q = 0; q < 7; q++) { p('#7a4a2c', X + 5 + q * 11, Y + 47, 6, 9); kolo(x, '#e8c55a', X + 8 + q * 11, Y + 50, 2); } });
      rama(8, '#7fc4cf', '#d6f0f3', ['#8a5a6a', '#fff4ea'], 1, function (X, Y, w) { for (var q = 0; q < 5; q++) { var a = X + 9 + q * 15.5; wiel(x, '#d9a050', [[a - 5, Y + 26], [a + 5, Y + 26], [a, Y + 48]]); x.strokeStyle = 'rgba(120,70,20,.5)'; x.lineWidth = 0.9; x.beginPath(); x.moveTo(a - 3, Y + 30); x.lineTo(a + 2, Y + 38); x.moveTo(a + 3, Y + 30); x.lineTo(a - 2, Y + 38); x.stroke(); kolo(x, ['#f7a8c0', '#fff3d0', '#8a5030', '#b8e0a0', '#f3c060'][q], a - 3, Y + 21, 5); kolo(x, ['#fff3d0', '#8a5030', '#f7a8c0', '#ffffff', '#d85a7a'][q], a + 3.4, Y + 20, 5); kolo(x, ['#8a5030', '#f7a8c0', '#b8e0a0', '#f3c060', '#fff3d0'][q], a, Y + 14, 5); } });
      rama(9, '#a8702a', '#e8b860', ['#6a4020', '#ffe7b4'], 0, function (X, Y, w) { for (var q = 0; q < 3; q++) { polka(X, Y + 18 + q * 18, w); for (var a = X + 9; a < X + w - 5; a += q === 1 ? 9 : 15) { kolo(x, jeden(['#b8712c', '#c98a3f', '#a8602a']), a, Y + 13.4 + q * 18, q === 1 ? 4 : 6.8, 4.6); x.strokeStyle = 'rgba(255,230,180,.7)'; x.lineWidth = 1.1; x.beginPath(); x.moveTo(a - 3, Y + 11 + q * 18); x.lineTo(a - 1, Y + 15 + q * 18); x.moveTo(a + 1, Y + 11 + q * 18); x.lineTo(a + 3, Y + 15 + q * 18); x.stroke(); } } });
      rama(10, '#1d4f9b', '#f1c335', ['#3a5a8a', '#fff3cf'], 2, function (X, Y, w) { polka(X, Y + 27, w); kolo(x, '#a8703a', X + 12, Y + 18, 6); kolo(x, '#a8703a', X + 12, Y + 9.6, 4.6); kolo(x, '#a8703a', X + 8, Y + 6, 2); kolo(x, '#a8703a', X + 16, Y + 6, 2); kolo(x, '#e23b2a', X + 28, Y + 20, 6); p('#ffffff', X + 22, Y + 18.6, 12, 2.6); p('#2f8a3a', X + 5, Y + 42, 18, 7); p('#2f8a3a', X + 9, Y + 37, 9, 6); kolo(x, '#1c1d22', X + 9, Y + 50, 2.8); kolo(x, '#1c1d22', X + 19, Y + 50, 2.8); ['#e23b2a', '#f3c02e', '#2b6ca3'].forEach(function (k2, q) { p(k2, X + 27, Y + 48 - q * 6, 8, 6); }); });
      // kino: cztery pary oszklonych drzwi i plakaty w ramkach
      var r = T.sklep(11), X = r[0], Y = r[1], q, a; p('#5a1220', X, Y, SKW, SKH); p('#e0b65a', X, Y, SKW, 3); for (q = 0; q < 3; q++) { a = X + 34 + q * 21; p('#d9b04a', a, Y + 10, 19, 78); p(gr(a, Y + 12, a, Y + 86, ['#fff0c0', '#c98a3a', '#5a2a18']), a + 2, Y + 12, 15, 72); p('#d9b04a', a + 8.4, Y + 12, 2.2, 74); p('#fff6d8', a + 5, Y + 48, 1.6, 10); p('#fff6d8', a + 12.6, Y + 48, 1.6, 10); } [4, 100].forEach(function (d, m) { p('#e0b65a', X + d, Y + 14, 24, 40); p(m ? '#23406a' : '#d8702a', X + d + 2, Y + 16, 20, 36); if (m) { kolo(x, '#f3e6c0', X + d + 12, Y + 28, 6); wiel(x, '#0f1c30', [[X + d + 2, Y + 52], [X + d + 8, Y + 36], [X + d + 14, Y + 44], [X + d + 22, Y + 34], [X + d + 22, Y + 52]]); } else { wiel(x, '#fff0c0', [[X + d + 12, Y + 20], [X + d + 19, Y + 46], [X + d + 5, Y + 46]]); kolo(x, '#5a1220', X + d + 12, Y + 34, 4); } p('#fff6e0', X + d + 4, Y + 47, 16, 2); }); swieci(X, Y, SKW, SKH, 0.85);
      rama(12, '#2a2320', '#b8923a', ['#5a3a22', '#ffe6b0'], 2, function (X, Y, w) { wiel(x, '#7a1f2c', [[X, Y], [X + w * 0.5, Y], [X + w * 0.12, Y + 57], [X, Y + 57]]); wiel(x, '#7a1f2c', [[X + w, Y], [X + w * 0.5, Y], [X + w * 0.88, Y + 57], [X + w, Y + 57]]); kolo(x, '#fff4d0', X + w / 2, Y + 30, 5); p('#c9a24a', X + w / 2 - 1, Y + 35, 2, 14); p('#8a5a34', X + w / 2 - 8, Y + 48, 16, 9); });
      rama(13, '#451020', '#8a3044', ['#5a2a1c', '#ffd9a0'], 0, function (X, Y, w) { p('rgba(250,244,230,.75)', X, Y + 26, w, 31); for (var q = 0; q < 16; q++) p('rgba(150,120,90,.25)', X + q * 5.2, Y + 26, 1.4, 31); p('#c9a24a', X, Y + 24.6, w, 2); for (q = 0; q < 3; q++) { var a = X + 14 + q * 26; kolo(x, '#fff0c0', a, Y + 10, 4.6); p('#2a1a10', a - 0.5, Y, 1, 6); } });
      // budki z frytkami: lada, obrazkowe menu, frytki w rożkach
      [14, 15].forEach(function (n, m) { var r = T.sklep(n), X = r[0], Y = r[1]; p(m ? '#f2b41f' : '#d8241c', X, Y, SKW, SKH); for (q = 0; q < 16; q++) if (q % 2) p(m ? '#fff3d0' : '#ffe9b0', X + q * 8, Y + 62, 8, 26); p('rgba(0,0,0,.25)', X, Y + 60, SKW, 3); p('#2b1a12', X + 5, Y + 7, 118, 48); p(gr(X, Y + 7, X, Y + 55, ['#ffe9b8', '#d99a4a']), X + 6, Y + 8, 116, 46); p('#b9bfc6', X + 6, Y + 30, 116, 24); p('#8f979f', X + 6, Y + 30, 116, 2); for (q = 0; q < 5; q++) { a = X + 14 + q * 13; p('#2f3238', a - 4, Y + 24, 9, 7); p('#e0b040', a - 3, Y + 22, 7, 3); } p('#23302a', X + 82, Y + 10, 38, 26); napis(m ? 'ZAPIEKANKI' : 'FRYTKI', X + 84, Y + 11, 34, 8, '#ffe39a', PROS, 9); for (q = 0; q < 3; q++) { p('#f3e6c8', X + 85, Y + 21 + q * 4.6, 20, 1.6); p('#ffd23a', X + 111, Y + 21 + q * 4.6, 6, 1.6); } for (q = 0; q < 3; q++) { a = X + 18 + q * 22; if (m) { kolo(x, '#c98a3f', a, Y + 46, 9, 4); p('#d3352a', a - 6, Y + 44, 12, 1.6); p('#fff3c0', a - 5, Y + 46, 9, 1.4); } else { wiel(x, '#ffffff', [[a - 6, Y + 40], [a + 6, Y + 40], [a + 4, Y + 53], [a - 4, Y + 53]]); wiel(x, '#d8241c', [[a - 5.4, Y + 44], [a + 5.4, Y + 44], [a + 4.6, Y + 49], [a - 4.6, Y + 49]]); for (k = 0; k < 6; k++) p(k % 2 ? '#f3c23a' : '#e8a82a', a - 5.4 + k * 1.9, Y + 33 + (k * 7 % 4), 1.7, 9); } } p('#f6f3ea', X + 2, Y + 54, 124, 5); p('rgba(0,0,0,.35)', X + 5, Y + 7, 118, 4); swieci(X + 5, Y + 7, 118, 48, 1); s('rgba(255,200,110,.18)', X + 5, Y + 7, 118, 48); });
    }

    function szyldy() {
      SZYLDY.forEach(function (q, n) { var r = T.szyld(n), X = r[0], Y = r[1]; p(q[1], X, Y, SKW, SZH); p('rgba(255,255,255,.22)', X, Y, SKW, 1.6); p('rgba(0,0,0,.25)', X, Y + SZH - 1.8, SKW, 1.8); x.strokeStyle = q[2]; x.globalAlpha = 0.55; x.lineWidth = 1.1; x.strokeRect(X + 3.5, Y + 3.5, SKW - 7, SZH - 7); x.globalAlpha = 1; napis(q[0], X + 8, Y + 1, SKW - 16, SZH - 2, q[2], q[3] ? SZER : PROS, 19); swieci(X, Y, SKW, SZH, 0.8); });
      // „Aleja Frytkowa” w żarówkach
      p('#b51d16', 256, 440, 256, 42); p('#ffd23a', 256, 440, 256, 3); p('#ffd23a', 256, 479, 256, 3); napis('ALEJA FRYTKOWA', 270, 443, 228, 36, '#ffe45a', '400 #px Bungee, Barlow, sans-serif', 30); swieci(256, 440, 256, 42, 0.9); for (i = 0; i < 22; i++) [446, 476].forEach(function (y) { kolo(x, '#fff6cf', 262 + i * 11.7, y, 1.9); kolo(e, '#ffffff', 262 + i * 11.7, y, 2.4); });
      p('#1b1420', 256, 484, 256, 28); napis('KINO PROMENADA', 266, 486, 236, 24, '#ffe9b0', '400 #px Bungee, Barlow, sans-serif', 24); swieci(256, 484, 256, 28, 1); for (i = 0; i < 26; i++) [486.6, 509.4].forEach(function (y) { kolo(x, '#ffd97a', 261 + i * 9.8, y, 1.6); kolo(e, i % 2 ? '#ffffff' : '#ffb93a', 261 + i * 9.8, y, 2); });
      p('#7d1622', 864, 440, 32, 72); p('#ffe39a', 865.5, 441.5, 29, 1.6); p('#ffe39a', 865.5, 508.9, 29, 1.6); ['K', 'I', 'N', 'O'].forEach(function (t, n) { napis(t, 866, 444 + n * 16, 28, 16, '#fff3c4', '400 #px Bungee, Barlow, sans-serif', 17); }); swieci(864, 440, 32, 72, 1);
      p('#2a2320', 984, 442, 38, 22); napis('HOTEL', 986, 443, 34, 20, '#ffe39a', PROS, 15); swieci(984, 442, 38, 22, 1);
    }

    function reszta() {
      // plakaty na słupie ogłoszeniowym
      var PL = [['#e8b21e', 'KONCERT', '#1c1d22'], ['#23406a', 'TEATR', '#ffe9b0'], ['#c8372a', 'ŻUŻEL', '#ffffff'], ['#f3efe2', 'WYSTAWA', '#7a2f26'], ['#2f7a5a', 'JARMARK', '#fff3c9'], ['#6a2f6a', 'POEZJA', '#f7d9e8']]; p('#cfc6b2', 0, 440, 256, 48); PL.forEach(function (q, n) { var X = n * 42.67 + 1.6, h = z(38, 44); p('rgba(0,0,0,.25)', X + 1.2, 443, 39, h); p(q[0], X, 442, 39, h); napis(q[1], X + 2, 443, 35, 11, q[2], PROS, 13); x.globalAlpha = 0.85; if (n === 0) { p(q[2], X + 18, 456, 2.4, 18); kolo(x, q[2], X + 15, 474, 5, 3.6); } else if (n === 1) { kolo(x, q[2], X + 13, 466, 7, 8); kolo(x, '#c98a3a', X + 26, 468, 7, 8); p(q[0], X + 10, 463, 2, 2); p(q[0], X + 15, 463, 2, 2); } else if (n === 2) { x.strokeStyle = q[2]; x.lineWidth = 2.6; x.beginPath(); x.arc(X + 12, 470, 6, 0, 7); x.stroke(); x.beginPath(); x.arc(X + 28, 470, 6, 0, 7); x.stroke(); x.beginPath(); x.moveTo(X + 12, 470); x.lineTo(X + 20, 460); x.lineTo(X + 28, 470); x.stroke(); } else if (n === 3) { p('#7a9ab0', X + 6, 457, 27, 18); p('#d9a04a', X + 9, 465, 21, 10); } else if (n === 4) { wiel(x, '#fff3c9', [[X + 6, 466], [X + 20, 456], [X + 33, 466]]); p('#d9483a', X + 9, 466, 21, 10); } else { for (var m = 0; m < 5; m++) p(q[2], X + 8, 458 + m * 4, 12 + m * 7 % 13, 1.4); } x.globalAlpha = 1; p(q[2], X + 6, 479, 26, 1.4); }); swieci(0, 440, 256, 48, 0.22);
      // „Częstochowa”: tablica z wymyśloną tarczą (dwie lipy przy drodze), bez prawdziwego herbu
      p('#1f3f7d', 512, 440, 256, 72); p('#f7f2e2', 515, 443, 250, 66); p('#1f3f7d', 517, 445, 246, 62); wiel(x, '#f7f2e2', [[527, 451], [563, 451], [563, 481], [545, 502], [527, 481]]); wiel(x, '#3f8fd0', [[529.5, 453.5], [560.5, 453.5], [560.5, 480], [545, 498.4], [529.5, 480]]); x.save(); x.beginPath(); x.moveTo(529.5, 453.5); x.lineTo(560.5, 453.5); x.lineTo(560.5, 480); x.lineTo(545, 498.4); x.lineTo(529.5, 480); x.closePath(); x.clip(); p('#4f9a4a', 529, 474, 33, 26); wiel(x, '#f3e6c0', [[543.6, 470], [546.4, 470], [553, 500], [537, 500]]); [535.6, 554.4].forEach(function (a) { p('#6a4424', a - 1, 470, 2, 12); kolo(x, '#2f7a3a', a, 466, 5.4); kolo(x, '#5fae4f', a - 1, 464, 3); }); x.restore(); napis('CZĘSTOCHOWA', 570, 446, 188, 44, '#fbf6e6', PROS, 40); napis('miasto Alei', 570, 486, 188, 16, '#f3cf5a', SZER, 15); swieci(512, 440, 256, 72, 0.62);
      p('#ffffff', 768, 440, 96, 34); p('#6b3f1d', 769.6, 441.6, 92.8, 30.8); napis('JASNA GÓRA', 788, 444, 72, 26, '#ffffff', PROS, 16); wiel(x, '#ffffff', [[779, 446], [785, 455], [781, 455], [781, 468], [777, 468], [777, 455], [773, 455]]); swieci(768, 440, 96, 34, 0.5);
      p('#ffffff', 768, 476, 96, 34); p('#1d4f9b', 770, 478, 92, 30); napis('al. N.M.P.', 772, 479, 88, 28, '#ffffff', PROS, 22); swieci(768, 476, 96, 34, 0.5);
      p('#4f7a34', 896, 440, 64, 72); for (i = 0; i < 260; i++) { kolo(x, jeden(['#5f8f3f', '#3f6a2c', '#76a84e']), 896 + l() * 64, 440 + l() * 72, z(1, 2.6)); } for (i = 0; i < 150; i++) { var fy = 440 + l() * 72, pas = Math.floor((fy - 440) / 12) % 3; kolo(x, [['#e0283c', '#f04a5a'], ['#ffd23a', '#fff0a0'], ['#ffffff', '#f7c0d8']][pas][l() < 0.6 ? 0 : 1], 896 + l() * 64, fy, z(1.4, 2.4)); }
      p('#7f9f58', 962, 482, 60, 28); for (i = 0; i < 230; i++) kolo(x, jeden(['#5f8240', '#8fb464', '#74984e', '#a3c677', '#50733a']), 962 + l() * 60, 482 + l() * 28, z(0.8, 2)); // żywopłot: drobne liście
      p(gr(962, 442, 982, 442, ['#eef1ec', '#d3dad6', '#e6ebe6']), 962, 442, 20, 20); s('#ffc26a', 962, 442, 20, 20); p('#2a2420', 962, 466, 60, 12); for (i = 0; i < 8; i++) { kolo(x, '#fff3c4', 966 + i * 7.5, 472, 2.4); kolo(e, '#ffe39a', 966 + i * 7.5, 472, 3); }
    }
  }

  /* ---------- kamienice ----------
     x, y, w, d: obrys; p: piętra nad parterem; k: tynk; kd: dach; f: elewacje od ulic (strona świata: parter od lewej); o: rodzaj okien na kolejnych piętrach;
     n: osie okien; b: balkony 'piętro:oś-oś'; z: zwieńczenie (g gzyms, a attyka, f fronton, s falisty szczyt); r: dach (k kalenica, m mansarda); nar: róg z wieżyczką.
     Parter: s sklep (numer witryny, /szyld, m markiza), h pół witryny, b brama, d drzwi, o okno, p przejazd na podwórko, k wejście do kina. */
  var PAR = 43, SZER = { s: 46, h: 18, b: 25, d: 14, o: 13.5, p: 42, k: 64 }, CZER = '#b4513a', CEG = '#a5482f', RUD = '#bf6243', GRAF = '#5c6069';
  var DOMY = [
    // I Aleja, strona północna (frontem na południe) i jej podwórko
    { x: 9305, y: 2587, w: 82, d: 68, p: 3, k: '#efd99c', kd: CZER, f: { S: 's0/0m0 d1 o', W: 'o b o' }, o: [2, 0, 5], b: '1:1-2', z: 'g', r: 'k' },
    { x: 9387, y: 2587, w: 64, d: 68, p: 2, k: '#b5c99b', kd: GRAF, f: { S: 's1/1 d0' }, o: [1, 0], b: '1:1-1', z: 'a', r: 'k', n: 3 },
    { x: 9451, y: 2587, w: 100, d: 68, p: 2, k: '#e8a98b', kd: CEG, f: { S: 'h6/6 p h4/4' }, o: [4, 5], b: '1:1-3', z: 'f', r: 'k', n: 5 },
    { x: 9551, y: 2587, w: 62, d: 68, p: 3, k: '#a9c4d2', kd: CZER, f: { S: 'd1 s7/7' }, o: [0, 2, 0], b: '1:0-0 1:2-2 2:1-1', z: 'g', r: 'm', n: 3 },
    { x: 9613, y: 2587, w: 82, d: 68, p: 2, k: '#e2b665', kd: RUD, f: { S: 's3/3m0 b', E: 's8/8 o' }, o: [3, 1], b: '1:1-2', z: 's', r: 'k' },
    { x: 9305, y: 2523, w: 58, d: 64, p: 2, k: '#d9b8a4', kd: CEG, f: { W: 'o d0/17 o' }, o: [0, 5], z: 'g', r: 'k' },
    { x: 9305, y: 2465, w: 58, d: 58, p: 3, k: '#c5ceb6', kd: CZER, f: { W: 's5/5' }, o: [5, 0, 5], b: '1:1-1', z: 'g', r: 'k' },
    { x: 9305, y: 2405, w: 70, d: 60, p: 2, k: '#e6c58c', kd: RUD, f: { N: 'd0 s9/9', W: 'o o o' }, o: [2, 5], z: 'g', r: 'k' },
    { x: 9375, y: 2405, w: 72, d: 60, p: 2, k: '#c9b4c6', kd: CEG, f: { N: 's1/18 d1' }, o: [0, 0], b: '1:1-1', z: 'g', r: 'm' },
    { x: 9543, y: 2405, w: 72, d: 60, p: 3, k: '#e9dcc0', kd: CZER, f: { N: 'o d1 o/20 o' }, o: [5, 0, 5], z: 'g', r: 'k' },
    { x: 9615, y: 2405, w: 80, d: 60, p: 2, k: '#d99c84', kd: GRAF, f: { N: 's13/19 b', E: 'o o' }, o: [1, 0], b: '1:1-2', z: 'g', r: 'k' },
    { x: 9637, y: 2465, w: 58, d: 64, p: 2, k: '#b9cdd0', kd: CEG, f: { E: 's6/22 d0' }, o: [2, 0], z: 'a', r: 'k' },
    { x: 9637, y: 2529, w: 58, d: 58, p: 3, k: '#ead2a0', kd: RUD, f: { E: 'o d1/21 o' }, o: [0, 5, 0], b: '2:1-1', z: 'g', r: 'k' },
    // II Aleja, strona południowa (frontem na północ)
    { x: 9305, y: 3265, w: 78, d: 68, p: 3, k: '#e6a9a4', kd: CEG, f: { N: 's13/13 d0 o', W: 'o b o' }, o: [1, 5, 0], b: '1:1-2', z: 'g', r: 'k' },
    { x: 9383, y: 3265, w: 70, d: 68, p: 2, k: '#f4e6c2', kd: CZER, f: { N: 's2/2 d1' }, o: [4, 0], b: '1:1-1', z: 'a', r: 'k', n: 3 },
    { x: 9453, y: 3265, w: 62, d: 68, p: 3, k: '#b4c9ac', kd: GRAF, f: { N: 'd0 s9/9' }, o: [2, 0, 5], b: '1:0-0 1:2-2', z: 'g', r: 'm', n: 3 },
    { x: 9515, y: 3265, w: 94, d: 68, p: 2, k: '#eecb7c', kd: RUD, f: { N: 'h10/10 p h4/4' }, o: [1, 0], b: '1:1-3', z: 'f', r: 'k', n: 5 },
    { x: 9609, y: 3265, w: 86, d: 68, p: 2, k: '#f0e4c6', kd: GRAF, f: { N: 'o d1 s3/3m1', E: 's8/23 o' }, o: [3, 2], b: '1:2-3', z: 'g', r: 'm', nar: 'NE', he: '#77818c' },
    { x: 9305, y: 3333, w: 58, d: 58, p: 2, k: '#cfd6bc', kd: RUD, f: { W: 'o d1 o' }, o: [0, 0], z: 'g', r: 'k' },
    { x: 9305, y: 3391, w: 58, d: 64, p: 3, k: '#e8c9a0', kd: CZER, f: { W: 's7/7 d0' }, o: [2, 5, 0], b: '1:1-1', z: 'g', r: 'k' },
    { x: 9305, y: 3455, w: 68, d: 60, p: 2, k: '#b8c6d4', kd: CEG, f: { W: 'o o', S: 's5/5 d0' }, o: [5, 0], z: 'g', r: 'k' },
    { x: 9373, y: 3455, w: 70, d: 60, p: 3, k: '#e9d3a8', kd: GRAF, f: { S: 'd1 s6/22' }, o: [0, 2, 0], b: '2:1-1', z: 'g', r: 'm' },
    { x: 9539, y: 3455, w: 76, d: 60, p: 2, k: '#dba98c', kd: CZER, f: { S: 's1/18 d0 o' }, o: [2, 0], b: '1:1-2', z: 'a', r: 'k' },
    { x: 9615, y: 3455, w: 80, d: 60, p: 2, k: '#d8dcc4', kd: RUD, f: { S: 'o/16 d1 s10/10', E: 'o o' }, o: [0, 5], z: 'g', r: 'k' },
    { x: 9637, y: 3333, w: 58, d: 66, p: 3, k: '#eadfb8', kd: CEG, f: { E: 'd0 s13/19' }, o: [5, 0, 5], b: '1:1-1', z: 'g', r: 'k' },
    { x: 9637, y: 3399, w: 58, d: 56, p: 2, k: '#c9a8a0', kd: CZER, f: { E: 'o d1 o' }, o: [0, 0], z: 'g', r: 'k' },
    // III Aleja, strona północna; za nią „Aleja Frytkowa”
    { x: 10405, y: 2587, w: 74, d: 68, p: 2, k: '#eabf8f', kd: CZER, f: { S: 's6/6m1 d0', W: 'o o/20 o' }, o: [1, 0], b: '1:1-2', z: 'a', r: 'k', n: 4 },
    { x: 10479, y: 2587, w: 92, d: 68, p: 3, k: '#e6e4d2', kd: GRAF, f: { S: 'h12/12 p h12/13' }, o: [4, 2, 0], b: '1:1-3 2:2-2', z: 'g', r: 'm', n: 5, hotel: 1 },
    { x: 10571, y: 2587, w: 54, d: 68, p: 2, k: '#c7a577', kd: CEG, f: { S: 's4/4' }, o: [2, 5], b: '1:1-1', z: 's', r: 'k', n: 3 },
    { x: 10625, y: 2587, w: 70, d: 68, p: 2, k: '#f0dba6', kd: RUD, f: { S: 's3/3m0 d1', E: 'o b o' }, o: [3, 0], b: '1:1-1', z: 'g', r: 'k', nar: 'SE' },
    { x: 10405, y: 2499, w: 58, d: 88, p: 2, k: '#bccfc4', kd: CEG, f: { W: 's9/9 b', N: 's14/14m0' }, o: [0, 5], b: '1:1-2', z: 'g', r: 'k' },
    { x: 10637, y: 2499, w: 58, d: 88, p: 3, k: '#dfb9a6', kd: CZER, f: { N: 's15/15m0', E: 'o d0 s7/7' }, o: [2, 0, 5], z: 'g', r: 'k' },
    // III Aleja, strona południowa, z kinem
    { x: 10405, y: 3265, w: 72, d: 68, p: 3, k: '#b2c4d8', kd: CZER, f: { N: 's1/1 d1', W: 'o o o' }, o: [2, 5, 0], b: '1:1-1 2:1-1', z: 'g', r: 'k', n: 3 },
    { x: 10477, y: 3265, w: 92, d: 68, p: 2, k: '#eddcae', kd: GRAF, f: { N: 'k' }, o: [1, 5], z: 's', r: 'k', n: 5, kino: 1 },
    { x: 10569, y: 3265, w: 58, d: 68, p: 2, k: '#dba0a0', kd: CEG, f: { N: 's8/8m2' }, o: [0, 2], b: '1:1-1', z: 'g', r: 'm', n: 3 },
    { x: 10627, y: 3265, w: 68, d: 68, p: 2, k: '#c3d1a6', kd: RUD, f: { N: 's0/0m0 d0', E: 'o b o' }, o: [1, 0], b: '1:1-2', z: 'a', r: 'k' },
    { x: 10405, y: 3333, w: 58, d: 62, p: 2, k: '#ecd8b0', kd: CEG, f: { W: 'd1 s5/5' }, o: [0, 0], z: 'g', r: 'k' },
    { x: 10405, y: 3395, w: 58, d: 60, p: 3, k: '#cdb9cc', kd: CZER, f: { W: 'o d0 o' }, o: [5, 0, 5], b: '1:1-1', z: 'g', r: 'k' },
    { x: 10405, y: 3455, w: 66, d: 60, p: 2, k: '#e4c07e', kd: RUD, f: { W: 'o o', S: 's13/19 d0' }, o: [2, 0], z: 'g', r: 'k' },
    { x: 10567, y: 3455, w: 62, d: 60, p: 3, k: '#c2d3c8', kd: GRAF, f: { S: 'o d1 o/16' }, o: [0, 5, 0], b: '1:1-1', z: 'g', r: 'k' },
    { x: 10629, y: 3455, w: 66, d: 60, p: 2, k: '#e2ad94', kd: CZER, f: { S: 's9/9 d1', E: 'o o' }, o: [5, 0], z: 'g', r: 'm' },
    { x: 10637, y: 3333, w: 58, d: 58, p: 3, k: '#e6dcc0', kd: RUD, f: { E: 'o d0 o' }, o: [2, 0, 5], z: 'g', r: 'k' },
    { x: 10637, y: 3391, w: 58, d: 64, p: 2, k: '#b9c4d6', kd: CEG, f: { E: 's4/4 d1' }, o: [0, 0], b: '1:1-1', z: 'g', r: 'k' }
  ];
  function pietro(d) { return d.p > 2 ? 31 : 36; } function wys(d) { return PAR + d.p * pietro(d) + 6; } // na górze 6 jednostek fryzu pod gzymsem
  function przejazd(d) { return (d.f.S || d.f.N || '').split(' ').indexOf('p') >= 0; }

  /* ---------- rzeczy na promenadzie: jedne współrzędne dla kolizji i rysunku ----------
     Po obu stronach osi biegną pasy zieleni [x, x2] z krawężnikiem; drzewa stoją co 44, w co drugim przęśle rośnie żywopłot z latarnią, w pozostałych jest przejście, ławeczka albo ogródek. */
  var PASY = [[9302, 9478, 4], [9522, 9698, 4], [10402, 10528, 3], [10572, 10698, 3]], DRZ = [], LAT = [], ZYW = [], OGR = [], STOLY = [], DONICE = [[9697, 54], [10403, 54], [10697, 54]], BUDKI = [[10410, 2407, 14], [10463, 2407, 15], [10593, 2407, 14], [10646, 2407, 15]];
  var SLUP = { x: 9390, y: OS - 57 }, ROWERY = { x: 9610, y: OS + 80 }, POETKA = { x: 10487, y: OS + 74 };
  PASY.forEach(function (p, n) { [-1, 1].forEach(function (s) { var i, x0 = p[0] + (p[2] > 3 ? 22 : 19); for (i = 0; i < p[2]; i++) DRZ.push([x0 + i * 44, OS + s * 78]); for (i = 0; i < p[2] - 1; i++) { var x = x0 + 22 + i * 44, zy = p[2] > 3 ? i !== 1 : i === (n === 2 ? 0 : 1); if (zy) { LAT.push([x, OS + s * 64.5, s]); ZYW.push([x - 15, OS + s * 80 - 5, 30, 10]); } else OGR.push([x, s, n]); } }); });
  /* ogródki kawiarniane: w tych przęsłach, gdzie nie ma roweru, poetki ani zwykłego przejścia */
  OGR.forEach(function (o) { o[3] = o[2] === 1 && o[1] < 0 || o[2] === 0 && o[1] > 0 || o[2] === 2 && o[1] < 0 || o[2] === 3 && o[1] > 0; if (o[3]) [[-9, 71], [9, 85]].forEach(function (t, i) { STOLY.push([o[0] + t[0], OS + o[1] * t[1], o[2], i]); }); });

  var ZIELEN = [[9406, 2504, 20, 58], [9596, 2546, 22, 62], [9402, 3418, 20, 56], [9588, 3370, 21, 60], [10488, 3357, 20, 58], [10604, 3369, 18, 52]], TRZEP = [[9404, 2540], [9560, 3420], [10550, 3352]], LAWY = [[10440, 2466], [10480, 2478], [10620, 2478], [10660, 2466]], WJAZDY = [[9447, 9543, 2409], [9443, 9539, 3511], [10471, 10567, 3511]];

  function plan(B) {
    [KA, PA, KB, KC, PC, KD].forEach(function (q) { B.bruk(q.x, q.y, q.x2, q.y2); });
    DOMY.forEach(function (d) { var h = wys(d) + 14, a = (d.w - 42) / 2; if (przejazd(d)) { B.mur(d.x, d.y, a, d.d, h); B.mur(d.x + d.w - a, d.y, a, d.d, h); } else B.mur(d.x, d.y, d.w, d.d, h); });
    ZIELEN.forEach(function (t) { B.drzewo(t[0], t[1], t[2], 'lisc', t[3]); }); DRZ.forEach(function (t) { B.slup(t[0], t[1]); }); ZYW.forEach(function (t) { B.mur(t[0], t[1], t[2], t[3], 10); });
    LAT.forEach(function (t, i) { B.slup(t[0], t[1]); var y = OS + t[2] * 57.5, k = t[2] < 0 ? 1.5708 : 4.7124; grat(B, t[0] - 13, y, 'lawka', k); if (i % 3) grat(B, t[0] + 13, y, 'lawka', k); else grat(B, t[0] + 9, y, 'kosz', 0); });
    STOLY.forEach(function (t) { B.slup(t[0], t[1]); grat(B, t[0] - 7.6, t[1] + 1, 'krzeslo', 0); grat(B, t[0] + 7.6, t[1] - 1, 'krzeslo', 3.1416); }); DONICE.forEach(function (t) { B.pien(t[0], OS - t[1]); B.pien(t[0], OS + t[1]); });
    BUDKI.forEach(function (t) { B.mur(t[0], t[1], 44, 24, 34); }); LAWY.forEach(function (t) { B.mur(t[0] - 9, t[1] - 6.6, 18, 13.2, 8); }); [10514, 10586].forEach(function (x) { B.slup(x, 2406); });
    B.pien(SLUP.x, SLUP.y); B.mur(ROWERY.x - 16, ROWERY.y - 5, 32, 10, 9); B.mur(POETKA.x - 13, POETKA.y - 6, 26, 12, 14); B.slup(POETKA.x + 17.4, POETKA.y - 2); [2868, 2906, 3014, 3036].forEach(function (y) { B.slup(PA.x + 4.9, y); });
    // podwórka: bramy wjazdowe, trzepaki, śmietniki, auta mieszkańców
    WJAZDY.forEach(function (q) { B.mur(q[0], q[2] - 3, 3, 6, 32); B.mur(q[1] - 3, q[2] - 3, 3, 6, 32); }); TRZEP.forEach(function (t) { B.slup(t[0] - 10, t[1]); B.slup(t[0] + 10, t[1]); });
    [[9374, 2566], [9626, 2473], [9374, 3346], [9628, 3444], [10474, 3444], [10628, 3344], [10474, 2508]].forEach(function (t) { B.grat(t[0], t[1], 'smietnik'); }); [[9568, 2482, 0], [9622, 2505, 1.5708], [9440, 3351, 0], [9500, 3351, 3.1416], [10604, 3436, 3.1416]].forEach(function (t) { B.auto(t[0], t[1], t[2]); });
  }
  /* rzeczy obracają się w grze o (x·7 + y) mod 6 radianów, więc mały odsuw w x ustawia je tak, jak trzeba */
  function grat(B, x, y, typ, kat) { B.grat(x + (((kat - (Math.floor(x) * 7 + y) % 6) % 6 + 6) % 6) / 7 + Math.floor(x) - x, y, typ); }

  var RAMY = ['#a85a74', '#1f4434', '#dedacb', '#8e1f1a', '#4f7a45', '#16203a', '#3a2415', '#17191f', '#7fc4cf', '#a8702a', '#1d4f9b', '#5a1220', '#2a2320', '#451020', '#d8241c', '#f2b41f']; // kolory stolarki witryn
  function rysuj(R) {
    var W = '#ffffff', KR = R.rgb('#f6eedd'), L0 = R.l, TY = R.PAS.tynk; function mn(k, t) { return R.mn(typeof k === 'string' ? R.rgb(k) : k, t); } function U(t) { return R.tx(t[0], t[1], t[2], t[3]); } function UL(t, w) { return R.tx(t[0], t[1], Math.min(t[2], Math.max(8, w)), t[3]); } // UL: pas ozdoby przycięty do długości (piksele)
    /* rama elewacji: s wzdłuż ściany od lewej (patrząc z ulicy), h w górę, o na zewnątrz */
    function Rama(x1, y1, x2, y2) {
      var L = Math.hypot(x2 - x1, y2 - y1), dx = (x2 - x1) / L, dy = (y2 - y1) / L, nx = -dy, ny = dx, f = { L: L, n: [nx, 0, ny], lewo: [-dx, 0, -dy], prawo: [dx, 0, dy] };
      f.p = function (s, h, o) { return [x1 + dx * s + nx * o, h, y1 + dy * s + ny * o]; };
      f.q = function (s0, s1, h0, h1, o, k, uv, k2) { R.quad(f.p(s0, h0, o), f.p(s1, h0, o), f.p(s1, h1, o), f.p(s0, h1, o), f.n, k, uv, k2); };
      /* listwa albo płyta przy ścianie; bez: L, P (końce), G, D (góra, dół), których nie widać; kb: kolor boków */
      f.blok = function (s0, s1, h0, h1, o0, o1, k, bez, uv, kb) { bez = bez || ''; f.q(s0, s1, h0, h1, o1, k, uv); k = kb || k; if (bez.indexOf('G') < 0) R.quad(f.p(s0, h1, o1), f.p(s1, h1, o1), f.p(s1, h1, o0), f.p(s0, h1, o0), [0, 1, 0], k); if (bez.indexOf('D') < 0) R.quad(f.p(s0, h0, o0), f.p(s1, h0, o0), f.p(s1, h0, o1), f.p(s0, h0, o1), [0, -1, 0], mn(k, 0.62)); if (bez.indexOf('L') < 0) R.quad(f.p(s0, h0, o0), f.p(s0, h0, o1), f.p(s0, h1, o1), f.p(s0, h1, o0), f.lewo, k); if (bez.indexOf('P') < 0) R.quad(f.p(s1, h0, o1), f.p(s1, h0, o0), f.p(s1, h1, o0), f.p(s1, h1, o1), f.prawo, k); };
      f.skos = function (s0, s1, h0, o0, h1, o1, k, uv) { R.quad(f.p(s0, h0, o0), f.p(s1, h0, o0), f.p(s1, h1, o1), f.p(s0, h1, o1), [nx, 0.8, ny], k, uv); }; // daszek: dolna krawędź h0, o0, górna h1, o1
      f.klin = function (s0, s1, h, g, o, k) { var m = (s0 + s1) / 2; R.quad(f.p(s0, h, o), f.p(s1, h, o), f.p(m, h + g, o), f.p(m, h + g, o), f.n, k); }; return f;
    }
    function bok(d, s) { return s === 'S' ? Rama(d.x, d.y + d.d, d.x + d.w, d.y + d.d) : s === 'N' ? Rama(d.x + d.w, d.y, d.x, d.y) : s === 'W' ? Rama(d.x, d.y, d.x, d.y + d.d) : Rama(d.x + d.w, d.y + d.d, d.x + d.w, d.y); }
    var LEWY = { S: 'W', E: 'S', N: 'E', W: 'N' }, PRAWY = { S: 'E', E: 'N', N: 'W', W: 'S' }, swiatla = []; // swiatla: plamy nocnego światła na ziemi [x, y, promień, moc]
    function sasiad(p) { var i, d; for (i = 0; i < DOMY.length; i++) { d = DOMY[i]; if (p[0] > d.x && p[0] < d.x + d.w && p[2] > d.y && p[2] < d.y + d.d) return wys(d); } return 0; }

    /* ----- parter: sklepy, bramy, drzwi ----- */
    function parter(f, d, spec) {
      var t = spec.split(' ').map(function (q) { var r = /^([a-z])(\d*)(?:\/(\d+))?(?:m(\d))?$/.exec(q); return { t: r[1], n: +r[2] || 0, sz: r[3] === undefined ? -1 : +r[3], m: r[4] === undefined ? -1 : +r[4], w: SZER[r[1]] }; }), suma = 0, skl = 0, g, s, dziura = null, k = d.k, i;
      t.forEach(function (q) { suma += q.w; if (q.t === 's') skl++; }); g = (f.L - suma) / (t.length + 1); if (g < 3 && skl) { t.forEach(function (q) { if (q.t === 's') q.w -= (3 - g) * (t.length + 1) / skl; }); g = 3; } s = g;
      t.forEach(function (q) { q.s = s; s += q.w + g; if (q.t === 'p') dziura = [q.s, q.s + q.w]; });
      (dziura ? [[0, dziura[0]], [dziura[1], f.L]] : [[0, f.L]]).forEach(function (r) { var u = UL(T.bon, (r[1] - r[0]) / 0.36); f.q(r[0], r[1], 0, 18, 0, mn(k, 0.72), u, mn(k, 0.84)); f.q(r[0], r[1], 18, 36, 0, mn(k, 0.84), u, mn(k, 0.92)); f.blok(r[0], r[1], 0, 4.4, 0, 1.2, '#8b8478', 'DLP'); }); f.q(0, f.L, 36, PAR, 0, mn(k, 0.92));
      t.forEach(function (q) {
        var a = q.s, b = q.s + q.w, m = (a + b) / 2, sz = null;
        if (q.t === 's') { f.blok(a, b, 0, 31.6, 0, 1.6, W, 'D', U(T.sklep(q.n)), RAMY[q.n]); swiatla.push([f.p(m, 0, 14), 46, 120]); }
        if (q.t === 'h') { var w = T.sklep(q.n); f.blok(a, b, 0, 31.6, 0, 1.4, W, 'D', R.tx(w[0] + 2, w[1], 46, SKH), RAMY[q.n]); swiatla.push([f.p(m, 0, 12), 34, 100]); }
        if (q.t === 'b') f.q(a, b, 0, 32.5, 0.6, mn(k, 1.12), U(T.brama)); if (q.t === 'd') f.q(a, b, 0, 33, 0.6, W, U(T.drzwi(q.n))); if (q.t === 'o') f.q(a, b, 7, 30.6, 0.6, W, U(T.okno(0, Math.floor(L0() * 4))));
        if (q.t === 'k') { f.blok(a, b, 0, 34, 0, 1.6, W, 'D', U(T.sklep(11)), RAMY[11]); swiatla.push([f.p(m, 0, 20), 80, 190]); f.blok(a - 6, b + 6, 34, 42.4, 0, 8.6, '#2a1a22'); f.q(a - 5, b + 5, 34.4, 42, 8.8, W, U(T.promenada)); R.quad(f.p(a - 6, 33.9, 0), f.p(b + 6, 33.9, 0), f.p(b + 6, 33.9, 8.6), f.p(a - 6, 33.9, 8.6), [0, -1, 0], '#ffe9b0', U(T.zarowki)); }
        if (q.sz >= 0) { sz = Math.max(q.w, 24); f.blok(m - sz / 2, m + sz / 2, 32.4, 40.4, 0, 2, W, 'D', U(T.szyld(q.sz)), SZYLDY[q.sz][1]); }
        if (q.m >= 0) { f.skos(a - 1, b + 1, 25.2, 8.6, 31.8, 1.7, W, U(T.markiza(q.m))); f.q(a - 1, b + 1, 22.6, 25.2, 8.6, W, R.tx(T.markiza(q.m)[0], 181, 85, 7)); R.quad(f.p(a - 1, 25, 8.6), f.p(b + 1, 25, 8.6), f.p(b + 1, 31.4, 1.7), f.p(a - 1, 31.4, 1.7), [-f.n[0], -1, -f.n[2]], '#8a8378'); [[a - 1, f.lewo], [b + 1, f.prawo]].forEach(function (e) { R.quad(f.p(e[0], 25.2, 1.7), f.p(e[0], 25.2, 8.6), f.p(e[0], 31.8, 1.7), f.p(e[0], 31.8, 1.7), e[1], '#d9cfbd'); }); }
      }); return dziura;
    }
    /* balkon: płyta na wspornikach i kuta balustrada (tło balustrady ma kolor ściany, więc wygląda na przezroczystą) */
    function balkon(f, a, b, h, d) { var o = 7.4, u = T.krata(d.kr || 0), k = mn(d.k, 0.96); f.blok(a, b, h - 2.4, h, 0, o, KR); [a + 2.4, b - 2.4].forEach(function (s) { f.blok(s - 1.1, s + 1.1, h - 7.4, h - 2.4, 0, 3.6, KR, 'G'); }); f.q(a, b, h, h + 10.4, o - 0.3, k, UL(u, (b - a) / 0.31)); [[a, f.lewo], [b, f.prawo]].forEach(function (e) { R.quad(f.p(e[0], h, 0), f.p(e[0], h, o - 0.3), f.p(e[0], h + 10.4, o - 0.3), f.p(e[0], h + 10.4, 0), e[1], k, UL(u, 24)); R.quad(f.p(e[0], h, 0.2), f.p(e[0], h, o - 0.5), f.p(e[0], h + 10.4, o - 0.5), f.p(e[0], h + 10.4, 0.2), [-e[1][0], 0, -e[1][2]], mn(k, 0.8), UL(u, 24)); }); }

    /* ----- elewacja od ulicy ----- */
    function elewacja(d, s) {
      var f = bok(d, s), L = f.L, H = wys(d), wp = pietro(d), gl = s === 'S' && d.f.S || s === 'N' && d.f.N ? s : (d.f.S || d.f.N ? 0 : s), n = gl && d.n || Math.max(2, Math.round(L / 20.5)), osi = L / n, eL = d.f[LEWY[s]] ? 1 : 0, eP = d.f[PRAWY[s]] ? 1 : 0, bal = {}, cn = s === 'N' || s === 'E', kol, TW = cn ? '#fff3dd' : W, KG = cn ? R.rgb('#fff2da') : KR, i, j, dz;
      var na = d.nar || '', wr = na.indexOf(s) < 0 ? -99 : s === 'S' && na[1] === 'E' || s === 'N' && na[1] === 'W' || s === 'E' && na[0] === 'N' || s === 'W' && na[0] === 'S' ? L : 0; // przy wykuszu na rogu nie ma okien
      kol = cie(d.k, cn ? 0.97 : 1, s);
      dz = parter(f, { k: kol }, d.f[s]); if (gl) (d.b || '').split(' ').forEach(function (q) { var r = /^(\d):(\d+)-(\d+)$/.exec(q); if (r) { for (i = +r[2]; i <= +r[3]; i++) bal[r[1] + ':' + i] = 1; balkon(f, r[2] * osi + 1.4, (+r[3] + 1) * osi - 1.4, PAR + (r[1] - 1) * wp + 3, { k: kol, kr: (d.x + d.y) % 3 }); } });
      for (j = 1; j <= d.p; j++) {
        var h = PAR + (j - 1) * wp, typ = d.o[j - 1]; f.q(0, L, h, h + wp, 0, mn(kol, j === 1 ? 0.94 : 1), R.pas(TY, L, L0()), kol);
        for (i = 0; i < n; i++) { var c = (i + 0.5) * osi; if (Math.abs(c - wr) < 22) continue; if (bal[j + ':' + i]) f.q(c - 6.8, c + 6.8, h + 3, h + wp - 3.4, 0.5, TW, U(T.balkon((typ === 1 || typ === 2 ? 2 : 0) + (L0() < 0.5 ? 1 : 0)))); else f.q(c - 6.8, c + 6.8, h + 5.4, h + wp - 4, 0.5, TW, U(T.okno(typ, Math.floor(L0() * (typ ? 3 : 4))))); }
        if (j > 1) f.q(0, L, h - 0.6, h + 1.6, 0.6, KG);
      }
      var hl = sasiad(f.p(-3, 0, -3)), hp = sasiad(f.p(L + 3, 0, -3)), kon = (eL || hl ? 'L' : '') + (eP || hp ? 'P' : ''), kg = (eL || hl >= H ? 'L' : '') + (eP || hp >= H ? 'P' : ''); // końce gzymsów rysujemy tylko tam, gdzie je widać
      f.blok(-2.2 * eL, L + 2.2 * eP, PAR - 1.8, PAR + 1, 0, 2.2, KG, kon); // gzyms nad parterem
      f.q(0, L, H - 14, H - 8.4, 0.3, mn(TW, 0.96), UL(d.p > 2 ? T.meander : T.fryz, L / 0.42)); f.q(0, L, H - 15.2, H - 14, 0.7, KG); f.blok(-1.6 * eL, L + 1.6 * eP, H - 8.4, H - 3.6, 0, 1.6, TW, 'G' + kg, UL(T.zabki, L / 0.42), KG); f.blok(-4.6 * eL, L + 4.6 * eP, H - 3.6, H, 0, 4.6, KG, kg); // fryz, ząbki i gzyms koronujący
      [0, L - 4].forEach(function (a) { f.q(a, a + 4, PAR + 1, H - 15.2, 0.45, mn(kol, 1.14)); }); // lizeny na końcach
      zwienczenie(f, d, s, gl, H, osi, n); if (dz && gl) przejscie(f, d, dz); return f;
    }
    function przejscie(f, d, dz) { // sklepiony przejazd na podwórko
      var a = dz[0], b = dz[1], g = d.d, n = 6, i, m = (a + b) / 2, r = (b - a) / 2, k = mn(d.k, 0.6), pop = null; f.blok(a - 2.4, a, 0, 24, 0, 1.6, KR, 'D'); f.blok(b, b + 2.4, 0, 24, 0, 1.6, KR, 'D');
      for (i = 0; i <= n; i++) { var t = Math.PI * i / n, w = [m - Math.cos(t) * r, 24 + Math.sin(t) * 11.4]; if (pop) { [[0.02, f.n, 1], [-g - 0.02, [-f.n[0], 0, -f.n[2]], 0.8]].forEach(function (z) { R.quad(f.p(pop[0], pop[1], z[0]), f.p(w[0], w[1], z[0]), f.p(w[0], 36.1, z[0]), f.p(pop[0], 36.1, z[0]), z[1], mn(d.k, 0.86 * z[2])); R.quad(f.p(pop[0], pop[1], z[0] + 0.6), f.p(w[0], w[1], z[0] + 0.6), f.p(m + (w[0] - m) * 1.11, 24 + (w[1] - 24) * 1.2, z[0] + 0.6), f.p(m + (pop[0] - m) * 1.11, 24 + (pop[1] - 24) * 1.2, z[0] + 0.6), z[1], KR); }); R.quad(f.p(pop[0], pop[1], 0), f.p(w[0], w[1], 0), f.p(w[0], w[1], -g), f.p(pop[0], pop[1], -g), [0, -1, 0], mn(k, 0.8)); } pop = w; }
      R.quad(f.p(a, 0, 0), f.p(a, 0, -g), f.p(a, 24, -g), f.p(a, 24, 0), f.prawo, k, R.pas(R.PAS.kam, g)); R.quad(f.p(b, 0, -g), f.p(b, 0, 0), f.p(b, 24, 0), f.p(b, 24, -g), f.lewo, k, R.pas(R.PAS.kam, g)); f.blok(m - 3, m + 3, 33, 41, 0, 2.6, KR); var L1 = f.p(m, 30, -g / 2); R.pud(L1[0] - 3, L1[2] - 3, 29, 6, 6, 5, mn(W, 1)); R.profil(L1[0], L1[2], [[25, 1.6], [29, 3]], 6, W, 0, false, U(T.szklo)); swiatla.push([f.p(m, 0, -g / 2), 60, 190], [f.p(m, 0, 10), 50, 120]);
    }
    /* ----- zwieńczenie: attyka, fronton, falisty szczyt ----- */
    function zwienczenie(f, d, s, gl, H, osi, n) {
      var L = f.L, a, b, m, i;
      if (d.z === 'a') { f.q(0, L, H, H + 11, 0.4, W, UL(T.tralki, L / 0.42)); R.quad(f.p(L, H, -1.6), f.p(0, H, -1.6), f.p(0, H + 11, -1.6), f.p(L, H + 11, -1.6), [-f.n[0], 0, -f.n[2]], mn(KR, 0.8)); f.blok(0, L, H + 11, H + 12.8, -2.2, 1.2, KR); for (i = 0; i <= n; i += Math.max(1, Math.round(n / 3))) { a = Math.max(0, Math.min(L - 5, i * osi - 2.5)); f.blok(a, a + 5, H, H + 14.6, -2.6, 1.6, KR, 'D'); } }
      if (!gl) return; m = L / 2;
      if (d.z === 'f') { a = L * 0.2; b = L - a; f.q(a, b, H - 8.4, H, 5, KR); f.klin(a, b, H, 16, 3.4, mn(d.k, 0.96)); var q = T.kartusz; f.q(m - 6, m + 6, H + 1, H + 13, 3.7, mn(d.k, 1.08), U(q)); [[a - 2, m, 0, 18.4], [m, b + 2, 18.4, 0]].forEach(function (t) { R.quad(f.p(t[0], H + t[2] - 2.6, 5.6), f.p(t[1], H + t[3] - 2.6, 5.6), f.p(t[1], H + t[3], 5.6), f.p(t[0], H + t[2], 5.6), f.n, KR); R.quad(f.p(t[0], H + t[2] - 2.6, 3.4), f.p(t[1], H + t[3] - 2.6, 3.4), f.p(t[1], H + t[3] - 2.6, 5.6), f.p(t[0], H + t[2] - 2.6, 5.6), [0, -1, 0], mn(KR, 0.7)); R.quad(f.p(t[0], H + t[2], 5.6), f.p(t[1], H + t[3], 5.6), f.p(t[1], H + t[3], -16), f.p(t[0], H + t[2], -16), [t[2] ? f.prawo[0] : f.lewo[0], 1, t[2] ? f.prawo[2] : f.lewo[2]], d.kd, R.pas(R.PAS.dach, 24)); }); }
      if (d.z === 's') { // falisty szczyt z kulami i wazonami
        var pr = [[0, 0], [0, 9], [0.1, 10], [0.17, 16], [0.24, 18], [0.34, 26], [0.5, 29], [0.66, 26], [0.76, 18], [0.83, 16], [0.9, 10], [1, 9], [1, 0]], w = Math.min(58, L * 0.62); a = m - w / 2; for (i = 1; i < pr.length - 2; i++) { var A = pr[i], B = pr[i + 1], s0 = a + A[0] * w, s1 = a + B[0] * w; if (s1 - s0 > 0.1) { R.quad(f.p(s0, H, 1), f.p(s1, H, 1), f.p(s1, H + B[1], 1), f.p(s0, H + A[1], 1), f.n, mn(d.k, 1.02), null, mn(d.k, 1.1)); R.quad(f.p(s1, H, -3), f.p(s0, H, -3), f.p(s0, H + A[1], -3), f.p(s1, H + B[1], -3), [-f.n[0], 0, -f.n[2]], mn(d.k, 0.85)); R.quad(f.p(s0, H + A[1], 2), f.p(s1, H + B[1], 2), f.p(s1, H + B[1], -4), f.p(s0, H + A[1], -4), [0, 1, 0], KR); R.quad(f.p(s0, H + A[1] - 1.8, 2), f.p(s1, H + B[1] - 1.8, 2), f.p(s1, H + B[1], 2), f.p(s0, H + A[1], 2), f.n, KR); } }
        [[a, f.lewo, 9], [a + w, f.prawo, 9]].forEach(function (t) { R.quad(f.p(t[0], H, 1), f.p(t[0], H, -3), f.p(t[0], H + 9, -3), f.p(t[0], H + 9, 1), t[1], mn(d.k, 0.95)); var P = f.p(t[0] + (t[0] < m ? 2.4 : -2.4), 0, -1); R.profil(P[0], P[2], [[H + 9.6, 1], [H + 11, 2.6], [H + 14.6, 2.4], [H + 17, 0.3]], 6, KR); }); f.q(m - 8, m + 8, H + 4, H + 20, 1.6, mn(d.k, 1.06), U(d.kino ? T.rozeta : T.zegar)); var O = f.p(m, 0, -1); R.profil(O[0], O[2], [[H + 29, 1.4], [H + 31, 2.6], [H + 34, 2.2], [H + 38, 0.2]], 6, KR);
      }
    }

    /* ----- ściana od podwórka albo szczytowa: ponad niższym sąsiadem widać tynk albo gołą cegłę ----- */
    function cie(k, m, s) { k = R.rgb(k); return s === 'N' || s === 'E' ? [Math.min(1, k[0] * m * 1.16), Math.min(1, k[1] * m * 1.06), k[2] * m * 0.9] : R.mn(k, m); } // strony w cieniu dostają cieplejszy ton
    function ceglany(d) { return (d.x + d.y) % 5 < 2; }
    function tyl(d, s) {
      var f = bok(d, s), H = wys(d), t = [0.12, 0.5, 0.88].map(function (q) { return sasiad(f.p(f.L * q, 0, 3)); }), mi = Math.min(t[0], t[1], t[2]), wp = pietro(d), i, j, n, dz = przejazd(d) && (s === 'N' || s === 'S'), a = (f.L - 42) / 2; if (mi >= H) return;
      if (mi) { f.q(0, f.L, mi - 2, H, 0, ceglany(d) ? '#c08a6c' : mn(d.k, 0.82), R.pas(ceglany(d) ? R.PAS.cegla : TY, f.L, L0())); return; }
      n = Math.max(1, Math.round(f.L / 40)); for (j = 0; j <= d.p; j++) { var h0 = j ? PAR + (j - 1) * wp : 0, h1 = PAR + j * wp, k = cie(d.k, j ? 0.94 : 0.78, s); if (!j) { if (dz) { [[0, a], [a + 42, f.L]].forEach(function (r) { f.q(r[0], r[1], 0, 36, 0, cie(d.k, 0.74, s), R.pas(TY, r[1] - r[0], L0())); }); f.q(0, f.L, 36, PAR, 0, k); } else { f.q(0, f.L, 0, PAR, 0, cie(d.k, 0.68, s), U(T.podw), k); f.q(f.L * 0.5 - 6.5, f.L * 0.5 + 6.5, 0, 31, 0.5, mn(d.k, 0.9), U(T.drzwi(s === 'N' ? 1 : 0))); } } else for (i = 0; i < n; i++) f.q(f.L * i / n, f.L * (i + 1) / n, h0, h1, 0, k, U(T.podw)); } f.q(0, f.L, H - 6, H, 0, cie(d.k, 0.94, s)); f.blok(0, f.L, H - 2.4, H, 0, 2.4, mn(KR, 0.9), 'LP');
    }

    /* ----- dachy: ostrosłup ścięty między dwoma prostokątami; bok, który się nie cofa, jest ścianą szczytową ----- */
    function polac(r, h0, q, h1, kol, pas, mur, mpas) {
      [['S', [r[0], h0, r[3]], [r[2], h0, r[3]], [q[2], h1, q[3]], [q[0], h1, q[3]], [0, 1, 1], r[3] - q[3]], ['N', [r[2], h0, r[1]], [r[0], h0, r[1]], [q[0], h1, q[1]], [q[2], h1, q[1]], [0, 1, -1], q[1] - r[1]], ['W', [r[0], h0, r[1]], [r[0], h0, r[3]], [q[0], h1, q[3]], [q[0], h1, q[1]], [-1, 1, 0], q[0] - r[0]], ['E', [r[2], h0, r[3]], [r[2], h0, r[1]], [q[2], h1, q[1]], [q[2], h1, q[3]], [1, 1, 0], r[2] - q[2]]].forEach(function (t) { if (t[6] > 0.2) R.polac(t[1], t[2], t[3], t[4], t[5], kol, pas); else R.quad(t[1], t[2], t[3], t[4], [t[5][0], 0, t[5][2]], mur, R.pas(mpas, Math.hypot(t[2][0] - t[1][0], t[2][2] - t[1][2]))); });
    }
    function dach(d) {
      var H = wys(d), wzdluz = !!(d.f.S || d.f.N) && d.d < 80, f = d.f, x0 = d.x, y0 = d.y, x1 = d.x + d.w, y1 = d.y + d.d, gl = wzdluz ? d.w : d.d, pop = wzdluz ? d.d : d.w, g = d.z === 'a' ? 22 : d.p > 2 ? 25 : 32, mur = ceglany(d) ? R.rgb('#c08a6c') : mn(d.k, 0.84), mpas = ceglany(d) ? R.PAS.cegla : TY, ok = d.z === 'a' ? -2.6 : 4.2, pas = d.kd === GRAF ? R.PAS.miedz : R.PAS.dach, r, q, i;
      // okap wystaje tylko tam, gdzie nie ma sąsiada; na rogu dach ma trzecią połać
      function wol(s) { var F = bok(d, s); return !sasiad(F.p(F.L * 0.5, 0, 3)); } r = [x0 - (f.W ? ok : !wzdluz && wol('W') ? 3 : 0), y0 - (f.N ? ok : wzdluz && wol('N') ? 3 : 0), x1 + (f.E ? ok : !wzdluz && wol('E') ? 3 : 0), y1 + (f.S ? ok : wzdluz && wol('S') ? 3 : 0)];
      var h0 = H - 0.4; if (d.r === 'm') { q = [r[0] + (f.W || !wzdluz ? 10 : 0), r[1] + (f.N || wzdluz ? 10 : 0), r[2] - (f.E || !wzdluz ? 10 : 0), r[3] - (f.S || wzdluz ? 10 : 0)]; polac(r, h0, q, H + 21, d.kd, pas, mur, mpas); mansarda(d, H); r = q; h0 = H + 21; g = d.p > 2 ? 5 : 9; }
      var c = pop * 0.5, kW = d.f.W && wzdluz ? c * 0.8 : 0, kE = d.f.E && wzdluz ? c * 0.8 : 0, kN = d.f.N && !wzdluz ? c * 0.8 : 0, kS = d.f.S && !wzdluz ? c * 0.8 : 0, my = (r[1] + r[3]) / 2, mx = (r[0] + r[2]) / 2; q = wzdluz ? [r[0] + kW, my, r[2] - kE, my] : [mx, r[1] + kN, mx, r[3] - kS]; polac(r, h0, q, h0 + g, d.kd, pas, mur, mpas);
      [-1, 1].forEach(function (s) { var t = h0 + g + 0.7, u = h0 + g - 0.9, kg = mn(d.kd, 0.78); if (wzdluz) R.quad([q[0], u, my + s * 1.7], [q[2], u, my + s * 1.7], [q[2], t, my], [q[0], t, my], [0, 1, s], kg); else R.quad([mx + s * 1.7, u, q[1]], [mx + s * 1.7, u, q[3]], [mx, t, q[3]], [mx, t, q[1]], [s, 1, 0], kg); }); // gąsiory
      for (i = 0; i < (gl > 66 ? 2 : 1); i++) { var t = gl * (i ? R.z(0.62, 0.78) : R.z(0.2, 0.36)), v = pop * (i ? 0.62 : 0.36), X = wzdluz ? x0 + t : x0 + v, Y = wzdluz ? y0 + v : y0 + t, k = i ? '#a55c44' : '#93503c'; skrzynia(R, X - 4, Y - 3, h0 + g * 0.45, 8, 6, g * 0.55 + 3.4, k); skrzynia(R, X - 4.8, Y - 3.8, h0 + g + 3.4, 9.6, 7.6, 1.6, '#c9bba4', null, '#3a2c28'); }
    }
    function mansarda(d, H) { // lukarny na głównej elewacji
      ['S', 'N', 'E', 'W'].forEach(function (s) { if (!d.f[s]) return; var f = bok(d, s), n = Math.max(2, Math.round(f.L / 24)), i; for (i = 0; i < n; i++) { var c = (i + 0.5) * f.L / n, a = c - 6, b = c + 6, o = 0.6; f.q(a, b, H + 2, H + 17.6, o, W, U(T.lukarna(L0() < 0.5 ? 0 : 1))); [[a, f.lewo], [b, f.prawo]].forEach(function (e) { R.quad(f.p(e[0], H + 2, 2.6 - 0.4), f.p(e[0], H + 2, o), f.p(e[0], H + 17.6, o), f.p(e[0], H + 17.6, -4.6), e[1], mn(KR, 0.86)); }); f.klin(a - 1.2, b + 1.2, H + 17.6, 4.6, o + 0.5, KR); [[a - 1.6, c], [c, b + 1.6]].forEach(function (t, j) { R.quad(f.p(t[0], H + (j ? 22.6 : 17.4), o + 1), f.p(t[1], H + (j ? 17.4 : 22.6), o + 1), f.p(t[1], H + (j ? 17.4 : 22.6), -7), f.p(t[0], H + (j ? 22.6 : 17.4), -7), [f[j ? 'prawo' : 'lewo'][0], 1, f[j ? 'prawo' : 'lewo'][2]], mn(d.kd, 0.86)); }); } });
    }
    /* wieżyczka na rogu kamienicy: ośmioboczny wykusz i miedziany hełm */
    function wiezyczka(d) {
      var H = wys(d), r = 11.4, i, j, wp = pietro(d), x = d.nar.indexOf('E') >= 0 ? d.x + d.w - 4.4 : d.x + 4.4, y = d.nar.indexOf('S') >= 0 ? d.y + d.d - 4.4 : d.y + 4.4, M = d.he || '#7fb39a', k = mn(d.k, 1.04); R.profil(x, y, [[PAR - 12, 1], [PAR - 6, 7], [PAR - 1.8, r + 1.6], [PAR + 1, r + 1.6], [PAR + 2.4, r]], 8, KR, 0.3927); R.profil(x, y, [[H - 6, r], [H - 3.6, r + 2], [H, r + 2], [H + 1.4, r]], 8, KR, 0.3927); // gzymsy domu obiegają wykusz
      for (i = 0; i < 8; i++) { var a = 0.3927 + i * 0.7854, b = a + 0.7854, c = (a + b) / 2, mx = x + Math.cos(c) * r, my = y + Math.sin(c) * r; if (mx > d.x + 1 && mx < d.x + d.w - 1 && my > d.y + 1 && my < d.y + d.d - 1) continue; var A = [x + Math.cos(b) * r, y + Math.sin(b) * r], B = [x + Math.cos(a) * r, y + Math.sin(a) * r], n = [Math.cos(c), 0, Math.sin(c)]; R.quad([A[0], PAR + 2, A[1]], [B[0], PAR + 2, B[1]], [B[0], H + 9, B[1]], [A[0], H + 9, A[1]], n, k); for (j = 0; j < d.p; j++) { var h = PAR + j * wp + 6, u = U(T.okno(4, (i + j) % 3)), e = 0.12, P = [A[0] + (B[0] - A[0]) * e + n[0] * 0.4, A[1] + (B[1] - A[1]) * e + n[2] * 0.4], Q = [B[0] + (A[0] - B[0]) * e + n[0] * 0.4, B[1] + (A[1] - B[1]) * e + n[2] * 0.4]; R.quad([P[0], h, P[1]], [Q[0], h, Q[1]], [Q[0], h + 21, Q[1]], [P[0], h + 21, P[1]], n, W, u); } }
      R.profil(x, y, [[H + 5, r + 0.6], [H + 9, r + 2.4], [H + 11, r + 2.4], [H + 14, r - 0.6], [H + 21, r - 1.4], [H + 27, 6.4], [H + 31, 2.6], [H + 33, 3.2], [H + 35, 1.2], [H + 46, 0.2]], 8, [KR, KR, M, M, M, M, KR, M, M], 0.3927);
    }
    DOMY.forEach(function (d) { ['S', 'E', 'N', 'W'].forEach(function (s) { if (d.f[s]) elewacja(d, s); else tyl(d, s); }); dach(d); if (d.nar) wiezyczka(d); });
    ulica(R, { U: U, UL: UL, mn: mn, bok: bok, swiatla: swiatla, KR: KR, W: W, Rama: Rama });
    mapaSwiatla(swiatla);
  }

  /* ---------- promenada, podwórka i „Aleja Frytkowa” ---------- */
  function skrzynia(R, x, y, h0, w, d, g, k, uv, kg, uvg) { // pudełko bez spodu, z teksturą
    var b = h0 + g; [[x, y + d, x + w, y + d, 0, 1], [x + w, y, x, y, 0, -1], [x, y, x, y + d, -1, 0], [x + w, y + d, x + w, y, 1, 0]].forEach(function (q) { R.quad([q[0], h0, q[1]], [q[2], h0, q[3]], [q[2], b, q[3]], [q[0], b, q[1]], [q[4], 0, q[5]], k, uv); }); R.quad([x, b, y + d], [x + w, b, y + d], [x + w, b, y], [x, b, y], [0, 1, 0], kg || k, uvg || uv);
  }
  /* Lipa z Alej: smukły pień i gęsta, jajowata korona z dwóch nieregularnych kęp, ciemna od dołu; siatka rzeczy, które rozpływają się przed kamerą. */
  function lipa(R, x, y, i) {
    var l = R.l, m = 0.96 + l() * 0.1, K0 = R.rgb(['#2f5628', '#355b2a', '#2d522c'][i % 3]), K1 = R.rgb(['#86a94c', '#92ae50', '#7ca14d'][i % 3]), u = l() * 6.28; R.cienkie(x, y); R.profil(x, y, [[0, 2.5], [6, 1.7], [28, 1.4]], 5, '#5a4b3d', u);
    function ton(h, z) { var t = Math.max(0, Math.min(1, (h / m - 17) / 46)); t = t * t * 0.45 + t * 0.55; return [0, 1, 2].map(function (q) { return Math.min(1, (K0[q] + (K1[q] - K0[q]) * t) * z); }); }
    /* kępa: n boków, P: [[wysokość, promień], …]; dół i czubek zamknięte wachlarzem */
    function kepa(X, Y, n, P, dol) {
      var w = P.map(function (p, j) { var r = [], a, f = l() * 0.5 + j * 0.5; for (a = 0; a < n; a++) { var g = u + (a + f) / n * 6.2832, s = p[1] * (0.86 + l() * 0.26); r.push([X + Math.cos(g) * s, (p[0] + l() * 4 - 2) * m, Y + Math.sin(g) * s]); } return r; }), j, a, G = [X + l() * 4 - 2, (P[P.length - 1][0] + 4.5) * m, Y + l() * 4 - 2], D = [X, (P[0][0] - 3) * m, Y];
      for (j = 0; j < P.length - 1; j++) for (a = 0; a < n; a++) { var A = w[j][a], B = w[j][(a + 1) % n], c = w[j + 1][(a + 1) % n], d = w[j + 1][a], z = 0.92 + l() * 0.16; R.quad(A, B, c, d, [(A[0] + B[0] + c[0] + d[0]) / 4 - X, 0.1, (A[2] + B[2] + c[2] + d[2]) / 4 - Y], ton((A[1] + B[1]) / 2, z), null, ton((c[1] + d[1]) / 2, z)); }
      for (a = 0; a < n; a += 2) { R.quad(G, w[j][a], w[j][(a + 1) % n], w[j][(a + 2) % n], [0, 1, 0], ton(G[1], 0.94 + l() * 0.16)); if (dol) R.quad(D, w[0][a], w[0][(a + 1) % n], w[0][(a + 2) % n], [0, -1, 0], ton(D[1], 1.6)); }
    }
    kepa(x, y, 8, [[20.5, 7.5], [28.5, 16], [39, 18.2], [49, 14]], 1); kepa(x + Math.cos(u) * 4, y + Math.sin(u) * 4, 6, [[43, 13], [52, 12.6], [59.5, 7.4]]); R.wlasne();
  }
  /* Latarnia z Alej: stalowy maszt wystający ponad ramiona, a ramiona to pręty wygięte w szeroki łuk, na których wiszą szklane kule z ciemną czapką.
     Przy wejściu na promenadę stoją czteroramienne, dalej dwuramienne. */
  function latarnia(R, x, y, W, szklo, moc, w, flaga, cztery) {
    var K = R.rgb('#b3babf'), P = [[1.3, 38], [1.4, 51], [2.9, 55.2], [6, 57.2], [9.1, 55.6], [10.8, 51]], A = cztery ? [[-0.42, 0.91], [0.42, 0.91], [-0.42, -0.91], [0.42, -0.91]] : [[0, 1], [0, -1]];
    R.cienkie(x, y); R.profil(x, y, [[0, 2.6], [3.8, 1.7], [37, 1.6], [38.4, 2.1], [38.6, 1.1], [76, 0.9]], 5, K);
    A.forEach(function (t) { var dx = t[0], dy = t[1], n; for (n = 0; n < P.length - 1; n++) { var A = P[n], B = P[n + 1], d = Math.hypot(B[0] - A[0], B[1] - A[1]), e = [-(B[1] - A[1]) / d, (B[0] - A[0]) / d]; // pręt o trójkątnym przekroju
      [[0, 1, 0.9, -0.5], [0.9, -0.5, -0.9, -0.5], [-0.9, -0.5, 0, 1]].forEach(function (q) { function p(Q, a, b) { var s = Q[0] + e[0] * b * 0.6; return [x + dx * s - dy * a * 0.6, Q[1] + e[1] * b * 0.6, y + dy * s + dx * a * 0.6]; } var a = (q[0] + q[2]) / 2, b = (q[1] + q[3]) / 2; R.quad(p(A, q[0], q[1]), p(B, q[0], q[1]), p(B, q[2], q[3]), p(A, q[2], q[3]), [dx * e[0] * b - dy * a, e[1] * b, dy * e[0] * b + dx * a], K); }); }
      R.profil(x + dx * 10.8, y + dy * 10.8, [[47.9, 3.3], [51.2, 0.5]], 5, '#3b4147'); });
    if (flaga) { var o = y - w * 1.4, z = y - w * 9.6, F = flaga; R.belka(x, y, 35, x, z - w * 0.6, 35, 0.35, K); [0, 1].forEach(function (j) { var h = 34.4 - j * 6.6, a = [x, h - 6.6, o], b = [x + 0.5, h - 6.8, z], c = [x, h, z], d = [x, h, o]; R.quad(a, b, c, d, [1, 0, 0], F[j]); R.quad(b, a, d, c, [-1, 0, 0], F[j]); }); } // chorągiewka jak w czasie pielgrzymek
    R.wlasne(); A.forEach(function (t) { R.profil(x + t[0] * 10.8, y + t[1] * 10.8, [[41.7, 1.2], [43.1, 3], [45.3, 3.7], [47.5, 3], [48.9, 1.3]], 6, W, 0, true, szklo); }); moc.push([[x, 0, y], 105, 112]);
  }
  function ulica(R, S) {
    var U = S.U, mn = S.mn, W = S.W, sw = S.swiatla, H0 = R.KRAW + 0.3, i, L0 = R.l, JP = '#d6d0c4', CK = '#7b7873', ZY = [962, 482, 60, 28];
    function dwu(a, b, c, d, n, k, uv, k2) { R.quad(a, b, c, d, n, k, uv); R.quad(b, a, d, c, [-n[0], -n[1], -n[2]], k2 || k, uv); } // widać z obu stron
    /* --- nawierzchnie przy kamienicach i na podwórkach --- */
    [KA, KB, KC, KD].forEach(function (q) { R.ziemia(q.x, q.y, q.x2, q.y2, H0, '#b7b2a8', R.PLYTY); });
    [[9363, 2465, 9637, 2587], [9447, 2396, 9543, 2465], [9363, 3333, 9637, 3455], [9443, 3455, 9539, 3524], [10463, 3333, 10637, 3455], [10471, 3455, 10567, 3524], [10463, 2499, 10637, 2587], [10396, 2396, 10704, 2499]].forEach(function (q, n) { R.ziemia(q[0], q[1], q[2], q[3], H0 + 0.2, n > 5 ? '#c4b49a' : '#a99c89', R.KOSTKA); });
    ZIELEN.forEach(function (t) { R.ziemia(t[0] - 25, t[1] - 18, t[0] + 25, t[1] + 18, H0 + 0.4, '#6c9a48', R.SZUM); }); // trawnik pod każdym drzewem na podwórku
    /* --- posadzka promenady jak w prawdziwych Alejach: jasne płyty, trzy cienkie ciemne pasy wzdłuż i szachownica paneli z ciemnej kostki po bokach --- */
    [PA, PC].forEach(function (q) {
      var x, s; R.ziemia(q.x, q.y, q.x2, q.y2, H0, '#a8a29a', R.KOSTKA); R.ziemia(q.x, OS - 63, q.x2, OS + 63, H0 + 0.2, JP, R.PLYTY); for (x = q.x + 10.2; x < q.x2 - 2; x += 10.2) R.ziemia(x - 0.5, OS - 63, x + 0.5, OS + 63, H0 + 0.4, '#8f8a83', R.ASF); [0, -15.6, 15.6].forEach(function (y) { R.ziemia(q.x, OS + y - 1, q.x2, OS + y + 1, H0 + 0.6, CK, R.KOSTKA); });
      for (x = q.x; x < q.x2 - 1; x += 51) for (s = -1; s < 2; s += 2) [[0, 40.8, 31, 46], [30.6, 40.8, 16.6, 31]].forEach(function (t) { R.ziemia(x + t[0], OS + Math.min(s * t[2], s * t[3]), Math.min(q.x2, x + t[1]), OS + Math.max(s * t[2], s * t[3]), H0 + 0.6, CK, R.KOSTKA); });
    });
    /* --- pasy zieleni: krawężnik, trawa, żywopłot i żółte kwiaty na końcach --- */
    PASY.forEach(function (p, n) { [-1, 1].forEach(function (s) {
      var y0 = OS + s * 78 - 15, X = [p[0]]; OGR.forEach(function (o) { if (o[2] === n && o[1] === s) { X.push(o[0] - 18.5, o[0] + 18.5); R.ziemia(o[0] - 18.5, y0, o[0] + 18.5, y0 + 30, H0 + 0.2, o[3] ? '#b98f62' : '#c9c2b4', o[3] ? R.KOSTKA : R.PLYTY); } }); X.push(p[1]);
      for (i = 0; i < X.length; i += 2) { var x0 = X[i], x1 = X[i + 1]; [S.Rama(x0, y0 + 30, x1, y0 + 30), S.Rama(x1, y0, x0, y0), S.Rama(x0, y0, x0, y0 + 30), S.Rama(x1, y0 + 30, x1, y0)].forEach(function (f) { f.q(0, f.L, 0, 3.6, 0, '#c6c1b6'); }); R.ziemia(x0, y0, x1, y0 + 30, 3.6, '#dcd7cb', R.SZUM); R.ziemia(x0 + 1.8, y0 + 1.8, x1 - 1.8, y0 + 28.2, 3.8, '#64883e', R.SZUM); }
      [p[0] + 2.4, p[1] - 13.4].forEach(function (x) { var a = T.kwiaty; skrzynia(R, x, y0 + 2.4, 3.6, 11, 25.2, 3, '#6f8f3a', null, W, R.tx(a[0], a[1], 32, 72)); });
    }); });
    ZYW.forEach(function (t) { skrzynia(R, t[0], t[1], 3.4, t[2], t[3], 7, '#7fa050', U(ZY), '#9cc066', U(ZY)); }); DRZ.forEach(function (t, n) { lipa(R, t[0], t[1], n); });
    // przejścia dla pieszych w połowie kwartału: łata asfaltu przykrywa linię osiową
    [9500, 10550].forEach(function (x) { [2760, 3160].forEach(function (y) { R.ziemia(x - 13, y - 66, x + 13, y + 66, 0.35, '#55575d', R.ASF); for (i = -62; i < 62; i += 12) R.linia(x - 11, y + i, 22, 6.4, '#dbdbd6', 0.5); }); });
    LAT.forEach(function (t, n) { latarnia(R, t[0], t[1], W, U(T.szklo), sw, t[2], [['#f7f7f4', '#4f9ad8'], ['#f3cf3a', '#f7f7f4'], ['#f7f7f4', '#d3203a']][(n + (n >> 2)) % 3], n === 0 || n === 2); });

    /* --- ogródki kawiarniane pod lipami --- */
    STOLY.forEach(function (t, n) {
      var x = t[0], y = t[1], p = [['#c8372a', '#f7f0e0'], ['#2f7a4a', '#f7f0e0'], ['#e2a52e', '#fbf3df'], ['#2f5f9b', '#f7f0e0']][t[2] % 4], h = 21.6; R.profil(x, y, [[1, 0.7], [28, 0.7]], 4, '#8a8d92'); R.walec(x, y, 8.6, 4.8, 4.8, 0.9, 6, '#7a5232', '#a87a4c');
      for (i = 0; i < 8; i++) { var a = 0.3927 + i * 0.7854, b = a + 0.7854, A = [x + Math.cos(a) * 10.4, h, y + Math.sin(a) * 10.4], B = [x + Math.cos(b) * 10.4, h, y + Math.sin(b) * 10.4], c = [x, h + 6.6, y], N = [Math.cos((a + b) / 2), 1.4, Math.sin((a + b) / 2)]; R.quad(A, B, c, c, N, p[i % 2]); R.quad(A, B, c, c, [-N[0], -1.4, -N[2]], mn(p[i % 2], 0.66)); }
      R.walec(x - 1.6, y - 1.8, 9.5, 1, 1.2, 1.8, 4, '#ffffff', '#5a3018'); if (!t[3]) sw.push([[x, 0, y], 60, 80]);
    });
    /* --- okrągłe donice z kwiatami --- */
    DONICE.forEach(function (t) { [-1, 1].forEach(function (s) { var x = t[0], y = OS + s * t[1]; R.profil(x, y, [[1, 3.8], [7, 6], [8.4, 6.2]], 8, '#a39d92'); for (i = 0; i < 8; i++) { var a = i * 0.7854, b = a + 0.7854, q = T.kwiaty; R.quad([x + Math.cos(b) * 6, 8, y + Math.sin(b) * 6], [x + Math.cos(a) * 6, 8, y + Math.sin(a) * 6], [x + Math.cos(a) * 2.6, 12.6, y + Math.sin(a) * 2.6], [x + Math.cos(b) * 2.6, 12.6, y + Math.sin(b) * 2.6], [Math.cos(a + 0.39), 0.7, Math.sin(a + 0.39)], W, R.tx(q[0] + i * 7, q[1] + 8, 14, 22)); } R.profil(x, y, [[12.6, 2.6], [14, 0.2]], 8, '#e04a5a'); }); });

    /* --- tablice przy wylocie tunelu: „Częstochowa” i kierunek na Jasną Górę --- */
    (function () {
      var x = PA.x + 4.6, y0 = 2863, y1 = 2911, h = 10.5, g = 13.5, k = '#3a4148', X = PA.x + 4.6, Y = 3014; [y0 + 5, y1 - 5].forEach(function (y) { R.walec(x + 0.9, y, 0, 0.9, 0.9, h + g + 1.4, 6, k); R.walec(x + 0.9, y, h + g + 1.4, 1.5, 0.3, 2, 6, '#c9a24a'); });
      R.quad([x - 0.6, h, y0], [x - 0.6, h, y1], [x - 0.6, h + g, y1], [x - 0.6, h + g, y0], [-1, 0, 0], W, U(T.tablica)); R.quad([x + 0.4, h, y1], [x + 0.4, h, y0], [x + 0.4, h + g, y0], [x + 0.4, h + g, y1], [1, 0, 0], '#8c9298'); [[h + g, 1], [h, -1]].forEach(function (q) { R.quad([x - 0.6, q[0], y0], [x + 0.4, q[0], y0], [x + 0.4, q[0], y1], [x - 0.6, q[0], y1], [0, q[1], 0], '#c9ced4'); }); [y0, y1].forEach(function (y, n) { R.quad([x - 0.6, h, y], [x + 0.4, h, y], [x + 0.4, h + g, y], [x - 0.6, h + g, y], [0, 0, n ? 1 : -1], '#c9ced4'); });
      sw.push([[x - 12, 0, (y0 + y1) / 2], 60, 110]); [Y, Y + 22].forEach(function (y) { R.walec(X, y, 0, 0.8, 0.8, 25, 6, k); }); R.quad([X - 1, 16, Y - 1], [X - 1, 16, Y + 23], [X - 1, 24.5, Y + 23], [X - 1, 24.5, Y - 1], [-1, 0, 0], W, U(T.jasna)); R.quad([X - 0.6, 16, Y + 23], [X - 0.6, 16, Y - 1], [X - 0.6, 24.5, Y - 1], [X - 0.6, 24.5, Y + 23], [1, 0, 0], '#8c9298');
    })();
    /* --- słup ogłoszeniowy --- */
    (function () {
      var x = SLUP.x, y = SLUP.y, r = 6.6, n = 12; R.profil(x, y, [[0, r + 1], [3, r + 1], [3.6, r]], n, '#7f7a70'); for (i = 0; i < n; i++) { var a = i / n * 6.2832, b = (i + 1) / n * 6.2832, k = (n - 1 - i) * 21.33; R.quad([x + Math.cos(b) * r, 3.6, y + Math.sin(b) * r], [x + Math.cos(a) * r, 3.6, y + Math.sin(a) * r], [x + Math.cos(a) * r, 28, y + Math.sin(a) * r], [x + Math.cos(b) * r, 28, y + Math.sin(b) * r], [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)], W, R.tx(k, 440, 21.33, 48)); }
      R.profil(x, y, [[28, r], [29, r + 1.8], [30.6, r + 1.8], [33, r * 0.8], [36, r * 0.36], [37, 0.9], [41, 0.2]], n, ['#2f4a40', '#2f4a40', '#4f7a68', '#4f7a68', '#c9a24a', '#c9a24a']);
    })();
    /* --- stojak z rowerami --- */
    (function () {
      var x = ROWERY.x, y = ROWERY.y, B = 2; function pret(a, b, r, k, n) { var dx = b[2] - a[2], dh = b[1] - a[1], d = Math.hypot(dx, dh), u = -dh / d * r, v = dx / d * r; dwu([a[0], a[1] - v, a[2] - u], [b[0], b[1] - v, b[2] - u], [b[0], b[1] + v, b[2] + u], [a[0], a[1] + v, a[2] + u], n || [1, 0, 0], k); }
      [-14, -5, 4, 13].forEach(function (d) { R.belka(x + d, y - 5, B, x + d, y - 5, 10.4, 0.45, '#9aa0a6'); R.belka(x + d, y + 5, B, x + d, y + 5, 10.4, 0.45, '#9aa0a6'); R.belka(x + d, y - 5, 10.4, x + d, y + 5, 10.4, 0.45, '#9aa0a6'); });
      [[-11, '#c8372a'], [-2, '#2b6ca3'], [7, '#3f8a4a']].forEach(function (q) { var X = x + q[0], j; [-5.2, 5.2].forEach(function (o) { for (j = 0; j < 8; j++) { var a = j / 8 * 6.2832, b = (j + 1) / 8 * 6.2832; dwu([X, B + 3.6 + Math.sin(a) * 3.6, y + o + Math.cos(a) * 3.6], [X, B + 3.6 + Math.sin(b) * 3.6, y + o + Math.cos(b) * 3.6], [X, B + 3.6 + Math.sin(b) * 2.9, y + o + Math.cos(b) * 2.9], [X, B + 3.6 + Math.sin(a) * 2.9, y + o + Math.cos(a) * 2.9], [1, 0, 0], '#23252a'); } }); [[-5.2, 3.6, -2.4, 8.4], [-2.4, 8.4, 3.4, 8.6], [-2.4, 9.6, 0.2, 3.2], [0.2, 3.2, 3.6, 7.8], [0.2, 3.2, -5.2, 3.6], [5.2, 3.6, 3.4, 10.4]].forEach(function (b) { pret([X, B + b[1], y + b[0]], [X, B + b[3], y + b[2]], 0.42, q[1]); }); skrzynia(R, X - 0.8, y - 3.9, B + 9.2, 1.6, 3.2, 0.8, '#2a2320'); R.belka(X - 2.2, y + 3.4, B + 10.4, X + 2.2, y + 3.4, B + 10.4, 0.3, '#9aa0a6'); });
    })();
    poetka(R, S); frytki(R, S, dwu); podworka(R, S); tabliczki(R, S, dwu);
  }

  /* Ławeczka poetki: siedząca postać z brązu z książką na kolanach, obok stolik i kot. To nawiązanie do ławeczki w III Alei, bez podobizny. */
  function poetka(R, S) {
    var x = POETKA.x, y = POETKA.y, B = '#8a6236', J = '#b0854c', C = '#5f4324', X = x - 4, i, K = x + 6, T0 = x + 17.4; // siedzi twarzą na północ, do osi promenady
    /* bryła z elips: przekrój [y, h, promień w poprzek, promień wzdłuż, pochylenie przekroju] */
    function bryla(X, P, n, k) { for (var p = 0; p < P.length - 1; p++) for (var a = 0; a < n; a++) { var u = [P[p], P[p + 1]].map(function (q) { return [a, a + 1].map(function (g) { var t = g / n * 6.2832, c = Math.cos(t) * q[2], s = Math.sin(t) * q[3]; return [X + c, q[1] + s * Math.sin(q[4] || 0), y + q[0] + s * Math.cos(q[4] || 0)]; }); }), m = (P[p][1] + P[p + 1][1]) / 2, my = y + (P[p][0] + P[p + 1][0]) / 2, A = u[0][0], D = u[0][1], E = u[1][1], F = u[1][0]; R.quad(A, D, E, F, [(A[0] + D[0] + E[0] + F[0]) / 4 - X, (A[1] + D[1] + E[1] + F[1]) / 4 - m, (A[2] + D[2] + E[2] + F[2]) / 4 - my], typeof k === 'string' ? k : k[p]); } }
    [-11, 11].forEach(function (d) { R.pud(x + d - 1, y - 3, 0, 2, 7, 6, C); R.belka(x + d, y + 3.6, 6, x + d, y + 5.4, 14, 0.7, C); }); for (i = 0; i < 3; i++) R.pud(x - 13, y - 3.4 + i * 2.4, 6, 26, 2, 0.8, B, J); [9, 11.6].forEach(function (h) { R.belka(x - 13, y + 4.4 + (h - 9) * 0.2, h, x + 13, y + 4.4 + (h - 9) * 0.2, h, 0.8, B); });
    bryla(X, [[2.2, 7.6, 1.6, 0.8, 1.5], [0.6, 8, 2.3, 1.4, 1.5], [-2.8, 7.9, 2.2, 1.35, 1.75], [-4.9, 6.9, 2.1, 1.4, 2.4], [-5.5, 4.6, 1.9, 1.2, 3.14], [-5.9, 2.6, 2.1, 1.3, 3.14]], 8, [B, J, J, B, B]); // suknia: biodra, kolana, brzeg
    [-1, 1].forEach(function (s) { R.belka(X + s * 0.9, y - 5.9, 3, X + s * 0.9, y - 6.2, 1.6, 0.5, J); R.pud(X + s * 0.9 - 0.65, y - 8.6, 1.4, 1.3, 3, 0.9, C); }); // łydki i buty
    bryla(X, [[0.8, 7.4, 2.3, 1.7], [0.9, 10, 1.6, 1.25], [0.5, 12.6, 2.1, 1.5], [0.8, 14, 2.3, 1.1], [0.9, 14.7, 0.9, 0.8], [0.6, 15.6, 0.75, 0.75]], 8, [B, J, J, J, J]); // tułów i szyja
    bryla(X, [[0, 15.2, 0.6, 0.6], [-0.1, 15.9, 1.1, 1.2], [0, 17, 1.35, 1.4], [0.2, 18.2, 1.1, 1.2], [0.3, 18.8, 0.2, 0.2]], 8, J); bryla(X, [[1.2, 14.6, 1.3, 0.9], [1, 16, 1.85, 1.35], [0.8, 17.6, 1.75, 1.6], [0.7, 18.7, 1.2, 1.2], [0.6, 19.2, 0.1, 0.1]], 8, C); // głowa i włosy
    [-1, 1].forEach(function (s) { R.belka(X + s * 2.3, y + 0.9, 13.7, X + s * 3.1, y - 0.6, 10.6, 0.7, J); R.belka(X + s * 3.1, y - 0.6, 10.6, X + s * 1.2, y - 3.2, 10.2, 0.55, J); }); R.quad([X + 2.5, 9.6, y - 5.4], [X - 2.5, 9.6, y - 5.4], [X - 2.5, 10.8, y - 2.4], [X + 2.5, 10.8, y - 2.4], [0, 1, 0.3], '#d8c79c', S.U(T.ksiazka)); R.quad([X - 2.5, 9.4, y - 5.4], [X + 2.5, 9.4, y - 5.4], [X + 2.5, 10.6, y - 2.4], [X - 2.5, 10.6, y - 2.4], [0, -1, -1], C); // ręce i książka
    bryla(K, [[0.6, 6.8, 1.9, 1.9], [0.4, 8.8, 1.7, 1.7], [0, 10.4, 1, 1], [-0.4, 11, 1.2, 1.2], [-0.4, 11.9, 0.9, 0.9], [-0.4, 12.2, 0.1, 0.1]], 7, C); [-0.7, 0.7].forEach(function (d) { R.profil(K + d, y - 0.3, [[11.7, 0.4], [13, 0]], 3, C); }); R.belka(K + 1.6, y + 1.6, 7.2, K + 4, y - 0.6, 7.3, 0.35, C); // kot
    R.walec(T0, y - 2, 1.4, 2.6, 0.8, 1.8, 7, C); R.walec(T0, y - 2, 3, 0.6, 0.6, 6.4, 5, C); R.walec(T0, y - 2, 9.4, 4.4, 4.4, 0.8, 10, B, J); R.walec(T0 - 1.6, y - 3, 10.2, 0.8, 1, 1.6, 6, J, C); R.pud(T0 - 0.4, y - 2.4, 10.2, 3, 2.2, 1.1, C, J); S.swiatla.push([[x, 0, y - 8], 60, 150]);
  }

  /* „Aleja Frytkowa”: cztery budki, brama z żarówek, stoły z daszkami i lampki rozwieszone między nimi */
  function frytki(R, S, dwu) {
    var U = S.U, mn = S.mn, W = S.W, i;
    BUDKI.forEach(function (t, n) {
      var x = t[0], y = t[1], w = 44, d = 24, k = n % 2 ? '#f2b41f' : '#d8241c'; [S.Rama(x + w, y, x, y), S.Rama(x, y + d, x + w, y + d)].forEach(function (f) { f.q(0, w, 0, 30, 0, W, U(T.sklep(t[2]))); f.skos(-1, w + 1, 23, 8, 29.4, 0.2, W, U(T.markiza(n % 2 ? 2 : 0))); f.q(-1, w + 1, 21, 23, 8, W, R.tx(568, 181, 85, 7)); f.blok(3, w - 3, 31.6, 39.6, -1.6, 0.4, W, 'D', U(T.szyld(t[2]))); R.quad(f.p(-1, 22.9, 8), f.p(w + 1, 22.9, 8), f.p(w + 1, 29.2, 0.2), f.p(-1, 29.2, 0.2), [0, -1, 0], '#c9b9a0'); S.swiatla.push([f.p(w / 2, 0, 16), 56, 95]); });
      [S.Rama(x, y, x, y + d), S.Rama(x + w, y + d, x + w, y)].forEach(function (f) { f.q(0, d, 0, 30, 0, k); f.q(5, d - 5, 6, 26, 0.4, mn(W, 0.96), U(T.menu)); }); R.pud(x - 1.4, y - 1.4, 30, w + 2.8, d + 2.8, 1.8, '#f4efe2', '#d9d3c4');
      if (n % 3 === 0) { var X = x + w / 2, Y = y + d / 2, q; R.profil(X, Y, [[31.8, 4.6], [44, 8.4]], 4, '#d8241c', 0.7854); R.profil(X, Y, [[35.4, 5.9], [39.6, 7.2]], 4, '#fff3e0', 0.7854); for (i = 0; i < 12; i++) { q = [(i % 4 - 1.5) * 2.7, (Math.floor(i / 4) - 1) * 3.2]; R.belka(X + q[0], Y + q[1], 41, X + q[0] * 1.35, Y + q[1] * 1.35, 50 + (i * 7 % 5) * 1.5, 1.05, i % 3 ? '#f3c13a' : '#e2a428'); } } // wielki rożek frytek na dachu
    });
    // brama
    [10514, 10586].forEach(function (x) { R.pud(x - 2, 2404, 0, 4, 4, 44, '#7a1d12', '#ffd23a'); R.walec(x, 2406, 44, 2.6, 2.6, 4, 8, W, '#ffffff', U(T.zarowki)); }); var f = S.Rama(10584, 2405, 10516, 2405), g = S.Rama(10516, 2407, 10584, 2407); [f, g].forEach(function (r) { r.q(0, 68, 32, 43, 0, W, U(T.frytkowa)); }); R.quad([10516, 43, 2405], [10584, 43, 2405], [10584, 43, 2407], [10516, 43, 2407], [0, 1, 0], '#7a1d12'); R.quad([10516, 32, 2405], [10584, 32, 2405], [10584, 32, 2407], [10516, 32, 2407], [0, -1, 0], '#7a1d12'); S.swiatla.push([[10550, 0, 2406], 80, 90], [[10550, 0, 2480], 110, 110]);
    // sznury żarówek od budek do kamienic
    [[10432, 2431, 10440, 2499], [10486, 2431, 10520, 2587], [10615, 2431, 10580, 2587], [10668, 2431, 10660, 2499]].forEach(function (q) { var a = 36, b = 38, n = 4, pop = null, t, p; for (i = 0; i <= n; i++) { t = i / n; p = [q[0] + (q[2] - q[0]) * t, a + (b - a) * t - Math.sin(t * Math.PI) * 6, q[1] + (q[3] - q[1]) * t]; if (pop) dwu([pop[0], pop[1] - 1.2, pop[2]], [p[0], p[1] - 1.2, p[2]], [p[0], p[1] + 1.2, p[2]], [pop[0], pop[1] + 1.2, pop[2]], [q[3] - q[1], 0, q[0] - q[2]], W, U(T.zarowki)); pop = p; } });
    // stoły z ławami
    LAWY.forEach(function (t) { var x = t[0], y = t[1]; R.pud(x - 9, y - 3.4, 7, 18, 6.8, 1, '#a87a4c', '#c1925e'); [-6.6, 5].forEach(function (d) { R.pud(x - 9, y + d, 4, 18, 1.8, 0.8, '#a87a4c', '#c1925e'); }); [-7, 6].forEach(function (d) { R.pud(x + d, y - 5.6, 0, 1.2, 11.2, 7, '#7a5636'); }); R.profil(x - 3, y, [[8, 1.1], [10.4, 1.7]], 5, W); R.pud(x + 2, y - 1.4, 8, 4, 2.8, 0.7, '#f7f3ea', '#f3c13a'); });
  }

  /* podwórka: bramy wjazdowe, trzepaki, ławki, szopki */
  function podworka(R, S) {
    var KR = S.KR; WJAZDY.forEach(function (q) { [q[0] - 3, q[1] - 3].forEach(function (x) { R.pud(x, q[2] - 3, 0, 6, 6, 31, '#c9b79a', KR); R.pud(x - 0.8, q[2] - 3.8, 31, 7.6, 7.6, 2, KR); R.profil(x + 3, q[2], [[33, 1.4], [35, 2.8], [38, 0.3]], 6, KR); }); });
    TRZEP.forEach(function (t) { [-10, 10].forEach(function (d) { R.belka(t[0] + d, t[1], 0, t[0] + d, t[1], 20, 0.7, '#4a6a8a'); }); R.belka(t[0] - 10, t[1], 20, t[0] + 10, t[1], 20, 0.6, '#4a6a8a'); R.belka(t[0] - 10, t[1], 13, t[0] + 10, t[1], 13, 0.6, '#4a6a8a'); var k = ['#b5473a', '#3f6a8a', '#7a5a8a'][t[0] % 3]; [[1, 1], [-1, 1]].forEach(function (s) { R.quad([t[0] - 6, 8, t[1] + s[0]], [t[0] + 6, 8, t[1] + s[0]], [t[0] + 6, 20.6, t[1]], [t[0] - 6, 20.6, t[1]], [0, 0, s[0]], k); R.quad([t[0] - 5, 10, t[1] + s[0] * 1.1], [t[0] + 5, 10, t[1] + s[0] * 1.1], [t[0] + 5, 18, t[1] + s[0] * 0.5], [t[0] - 5, 18, t[1] + s[0] * 0.5], [0, 0, s[0]], '#e2c48a'); }); });
  }

  /* niebieskie tabliczki z nazwą ulicy, szyldy prostopadłe do ściany i flagi */
  function tabliczki(R, S, dwu) {
    var U = S.U, W = S.W;
    DOMY.forEach(function (d) {
      ['S', 'N'].forEach(function (s) { if (!d.f[s] || (s === 'S') !== (d.y < OS) || Math.abs(d.y + d.d / 2 - OS) > 400) return; var f = S.bok(d, s); if ((d.f.W || d.f.E) && !d.nar) { var a = s === 'S' === !!d.f.W ? 4.6 : f.L - 18.4; f.q(a, a + 13.8, PAR + 1, PAR + 5.7, 1.2, W, U(T.nmp)); } });
    });
    function prostopadly(d, s, a, h, dl, wy, t, k) { var f = S.bok(d, s), n = f.prawo, o0 = 1.6, o1 = o0 + dl; dwu(f.p(a, h, o1), f.p(a, h, o0), f.p(a, h + wy, o0), f.p(a, h + wy, o1), n, W, U(t)); R.belka(f.p(a, 0, 0)[0], f.p(a, 0, 0)[2], h + wy + 0.6, f.p(a, 0, o1)[0], f.p(a, 0, o1)[2], h + wy + 0.6, 0.4, k || '#2a2c30'); }
    prostopadly(znajdz(9383, 3265), 'N', 47, 45, 7, 7, T.krzyz); prostopadly(znajdz(10479, 2587), 'S', 20, 45, 7.4, 4.6, T.hotel); prostopadly(znajdz(10479, 2587), 'S', 72, 45, 7.4, 4.6, T.hotel); prostopadly(znajdz(10477, 3265), 'N', 46, 52, 7.2, 34, T.kino, '#7d1622');
    // flagi: biało-czerwona, żółto-biała i biało-niebieska
    [[9387, 2587, 'S', 60, 0], [9551, 2587, 'S', 3, 1], [9613, 2587, 'S', 79, 2], [9453, 3265, 'N', 3, 2], [9515, 3265, 'N', 4, 0], [9515, 3265, 'N', 90, 1], [10479, 2587, 'S', 4, 0], [10479, 2587, 'S', 88, 1], [10569, 3265, 'N', 3, 2], [10405, 3265, 'N', 68, 0]].forEach(function (q) {
      var f = S.bok(znajdz(q[0], q[1]), q[2]), k = [['#ffffff', '#d3203a'], ['#f3cf3a', '#ffffff'], ['#ffffff', '#4f9ad8']][q[4]], a = q[3], P = f.p(a, 48, 0.6), Q = f.p(a, 63, 8.2); R.belka(P[0], P[2], P[1], Q[0], Q[2], Q[1], 0.4, '#d9d3c4');
      [0, 1].forEach(function (j) { var h = -j * 7; dwu(f.p(a + 0.1, 50.5 + h, 1.6 + j * 0.6), f.p(a + 0.1, 55.6 + h, 8 + j * 0.2), f.p(a, 62.6 + h, 8), f.p(a, 50.5 + h + 7, 1.6), f.prawo, k[j]); });
    });
  }
  function znajdz(x, y) { return DOMY.filter(function (d) { return d.x === x && d.y === y; })[0]; }

  /* Do mapy światła doliny dochodzą cienie lip i parasoli (kanał czerwony) oraz nocne plamy latarni i witryn (zielony). */
  function mapaSwiatla(t) {
    var u = typeof Miasto3D !== 'undefined' && Miasto3D.U && Miasto3D.U.uCienD, m = u && u.value, c = m && m.image, D = C.D, x; if (!c || !c.getContext) return; x = c.getContext('2d'); x.save(); x.setTransform(c.width / (D.x2 - D.x), 0, 0, c.height / (D.y2 - D.y), 0, 0); x.translate(-D.x, -D.y);
    function cien(X, Y, h, r, a) { X += h * 0.62; Y -= h * 0.42; var g = x.createRadialGradient(X, Y, 1, X, Y, r); g.addColorStop(0, 'rgba(70,255,255,' + a + ')'); g.addColorStop(0.72, 'rgba(80,255,255,' + a * 0.75 + ')'); g.addColorStop(1, 'rgba(90,255,255,0)'); x.fillStyle = g; x.fillRect(X - r, Y - r, 2 * r, 2 * r); }
    x.globalCompositeOperation = 'multiply'; DRZ.forEach(function (q) { cien(q[0], q[1], 40, 21, 0.95); cien(q[0], q[1], 2, 9, 0.5); }); STOLY.forEach(function (q) { cien(q[0], q[1], 25, 12, 0.7); }); x.strokeStyle = 'rgba(110,255,255,.7)'; x.lineWidth = 3.6; LAT.forEach(function (q) { x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(q[0] + 46, q[1] - 31); x.stroke(); });
    x.globalCompositeOperation = 'lighter'; t.forEach(function (q) { var X = q[0][0], Y = q[0][2], r = q[1], g = x.createRadialGradient(X, Y, 2, X, Y, r); g.addColorStop(0, 'rgba(0,' + q[2] + ',0,1)'); g.addColorStop(0.45, 'rgba(0,' + (q[2] * 0.42 | 0) + ',0,1)'); g.addColorStop(1, 'rgba(0,0,0,1)'); x.fillStyle = g; x.fillRect(X - r, Y - r, 2 * r, 2 * r); }); x.restore(); m.needsUpdate = true;
  }

  M = C.dodaj({ id: 'aleje', nazwa: 'Aleje Najświętszej Maryi Panny', pola: 2, widok: { x: 9420, y: OS, r: 70 }, plan: plan, maluj: maluj, rysuj: rysuj });
})();
