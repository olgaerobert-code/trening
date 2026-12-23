/* Obraz miasta na TV: widok z góry z perspektywą, jeden kadr na gracza.
   Grunt jest malowany raz, w kaflach; na klatkę zostają auta, ludzie i bryły budynków. */
var Kamera = (function () {
  var P = Plan, K = '#1b1330', PI = Math.PI, WYSOKO = 900;
  var KAF = 512, SK = 0.75, kafle = {}, KKX = Math.ceil(P.SZER / KAF), KKY = Math.ceil(P.WYS / KAF);
  function plotno(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
  function obly(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function kolo(x, a, b, r) { x.beginPath(); x.arc(a, b, r, 0, 7); }
  function jasn(hex, k) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255; function f(v) { return Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k))); } return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')'; }
  function zmyl(n) { var t = Math.sin(n * 127.1) * 43758.5; return t - Math.floor(t); } // stały „szum” do faktur

  /* ---------- grunt ---------- */
  var GR = { B: '#86ab5e', K: '#cdb892', R: '#dfcda6', F: '#aaa393', S: '#86ab5e', T: '#cbb286', M: '#c9c3b5', G: '#a39c90', O: '#8fb868', L: '#5f9049', P: '#7fb45f', D: '#94b466', Z: '#bdaf98', C: '#bcc3c2', H: '#a9c48f', W: '#ead6a2' };
  function maluj(x, L, T, S) { // L,T: lewy górny róg kafla
    function w(a, b, c, d) { return a < L + S && c > L && b < T + S && d > T; }
    x.fillStyle = '#4c7f42'; x.fillRect(L, T, S, S);
    P.krawedzie.forEach(function (e) { var a = P.wezly[e[0]], b = P.wezly[e[1]], m = P.MARG; if (w(a.x - m, a.y - m, b.x + m, b.y + m)) { x.fillStyle = '#d3cab8'; x.fillRect(a.x - m, a.y - m, b.x - a.x + 2 * m, b.y - a.y + 2 * m); } });
    P.kwartaly.forEach(function (k) { if (!w(k.x - 2, k.y - 2, k.x2 + 2, k.y2 + 2)) return; x.fillStyle = GR[k.typ]; x.fillRect(k.x, k.y, k.x2 - k.x, k.y2 - k.y); x.strokeStyle = 'rgba(60,45,30,.25)'; x.lineWidth = 3; x.strokeRect(k.x, k.y, k.x2 - k.x, k.y2 - k.y);
      if (k.typ === 'R' || k.typ === 'K') { x.strokeStyle = 'rgba(110,80,40,.16)'; x.lineWidth = 2; x.beginPath(); for (var a = k.x; a < k.x2; a += 26) { x.moveTo(a, k.y); x.lineTo(a, k.y2); } for (a = k.y; a < k.y2; a += 26) { x.moveTo(k.x, a); x.lineTo(k.x2, a); } x.stroke(); } });
    // płytki chodnika
    x.strokeStyle = 'rgba(90,75,55,.13)'; x.lineWidth = 1.5; x.beginPath(); for (var q = Math.ceil(L / 32) * 32; q < L + S; q += 32) { x.moveTo(q, T); x.lineTo(q, T + S); } for (q = Math.ceil(T / 32) * 32; q < T + S; q += 32) { x.moveTo(L, q); x.lineTo(L + S, q); } x.stroke();
    P.kwartaly.forEach(function (k) { if (P.kwartaly && 'BLPDOSWH'.indexOf(k.typ) >= 0 && w(k.x, k.y, k.x2, k.y2)) { x.fillStyle = GR[k.typ]; x.fillRect(k.x + 1, k.y + 1, k.x2 - k.x - 2, k.y2 - k.y - 2); } });
    for (q = 0; q < 170; q++) { var n = q + L * 7 + T * 13, sx = L + zmyl(n) * S, sy = T + zmyl(n + 0.5) * S; if (P.trawa(sx, sy)) { x.fillStyle = q % 2 ? 'rgba(40,90,30,.22)' : 'rgba(220,240,150,.2)'; x.fillRect(sx, sy, 4, 9); } }
    P.woda.forEach(function (o) { x.fillStyle = '#d9bd84'; x.lineWidth = 9; x.strokeStyle = '#f3e4b8'; if (o.r) { if (!w(o.x - o.r - 9, o.y - o.r - 9, o.x + o.r + 9, o.y + o.r + 9)) return; kolo(x, o.x, o.y, o.r); } else { if (!w(o.x - 9, o.y - 9, o.x2 + 9, o.y2 + 9)) return; obly(x, o.x, o.y, o.x2 - o.x, o.y2 - o.y, 40); } x.stroke(); x.fillStyle = '#3f9ec4'; x.fill(); x.save(); x.clip(); x.strokeStyle = 'rgba(255,255,255,.28)'; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath(); for (var i = 0; i < 90; i++) { var a = (o.r ? o.x - o.r : o.x) + zmyl(i + 3) * (o.r ? 2 * o.r : o.x2 - o.x), b = (o.r ? o.y - o.r : o.y) + zmyl(i + 9.3) * (o.r ? 2 * o.r : o.y2 - o.y); x.moveTo(a, b); x.quadraticCurveTo(a + 10, b - 7, a + 20, b); } x.stroke(); x.restore(); });
    // jezdnie
    P.krawedzie.forEach(function (e) { var a = P.wezly[e[0]], b = P.wezly[e[1]], m = P.POL; if (w(a.x - m - 5, a.y - m - 5, b.x + m + 5, b.y + m + 5)) { x.fillStyle = '#a49b8b'; x.fillRect(a.x - m - 4, a.y - m - 4, b.x - a.x + 2 * m + 8, b.y - a.y + 2 * m + 8); } });
    P.krawedzie.forEach(function (e) { var a = P.wezly[e[0]], b = P.wezly[e[1]], m = P.POL; if (w(a.x - m, a.y - m, b.x + m, b.y + m)) { x.fillStyle = '#5b5e6b'; x.fillRect(a.x - m, a.y - m, b.x - a.x + 2 * m, b.y - a.y + 2 * m); } });
    P.krawedzie.forEach(function (e) {
      var a = P.wezly[e[0]], b = P.wezly[e[1]], po = b.x > a.x; if (!w(a.x - 80, a.y - 80, b.x + 80, b.y + 80)) return;
      x.strokeStyle = '#f2ead6'; x.lineWidth = 4; x.setLineDash([26, 24]); x.beginPath(); x.moveTo(a.x + (po ? 122 : 0), a.y + (po ? 0 : 122)); x.lineTo(b.x - (po ? 122 : 0), b.y - (po ? 0 : 122)); x.stroke(); x.setLineDash([]);
      x.fillStyle = '#f2ead6'; [[a, 1], [b, -1]].forEach(function (z) { if (z[0].s.length < 3) return; for (var i = -58; i < 64; i += 22) { if (po) x.fillRect(z[0].x + (z[1] > 0 ? 76 : -108), z[0].y + i - 6, 32, 11); else x.fillRect(z[0].x + i - 6, z[0].y + (z[1] > 0 ? 76 : -108), 11, 32); } });
    });
    P.ozdoby.forEach(function (o) { if (w(o.x - 30, o.y - 30, o.x + o.w + 30, o.y + o.h + 30)) OZD[o.t](x, o); });
    P.strefy.forEach(function (s) { if (!w(s.x - 110, s.y - 90, s.x + 110, s.y + 110)) return; x.fillStyle = { dziupla: '#6d6a72', lakiernia: '#7d6a86', szpital: '#c7d2d6', komenda: '#8f99ad', bank: '#c9ab6a' }[s.typ]; obly(x, s.x - 92, s.y - 74, 184, 176, 12); x.fill(); x.setLineDash([16, 12]); x.lineWidth = 5; x.strokeStyle = { dziupla: '#ffd23a', lakiernia: '#ff8ad1', szpital: '#e23b2a', komenda: '#1d3f9b', bank: '#fff6e3' }[s.typ]; kolo(x, s.x, s.y, s.r); x.stroke(); x.setLineDash([]); });
    // most: barierki nad wodą
    var my = P.Y[1]; if (w(P.X[5] + 100, my - 100, P.X[7] - 100, my + 100)) { [-88, 82].forEach(function (d) { x.fillStyle = K; x.fillRect(P.X[5] + 110, my + d - 2, P.X[7] - P.X[5] - 220, 10); x.fillStyle = '#e23b2a'; x.fillRect(P.X[5] + 110, my + d, P.X[7] - P.X[5] - 220, 6); x.fillStyle = '#fff'; for (var i = P.X[5] + 130; i < P.X[7] - 130; i += 56) x.fillRect(i, my + d, 26, 6); }); }
    // cienie jednym ruchem, żeby się nie nakładały
    x.fillStyle = 'rgba(25,20,55,.3)'; x.beginPath();
    P.budynki.forEach(function (b) { var dx = b.z * 0.34, dy = b.z * 0.26; if (!w(b.x, b.y, b.x + b.w + dx, b.y + b.h + dy)) return; x.moveTo(b.x + b.w, b.y); x.lineTo(b.x + b.w + dx, b.y + dy); x.lineTo(b.x + b.w + dx, b.y + b.h + dy); x.lineTo(b.x + dx, b.y + b.h + dy); x.lineTo(b.x, b.y + b.h); x.lineTo(b.x, b.y); x.closePath(); });
    P.drzewa.forEach(function (d) { if (w(d.x - 40, d.y - 40, d.x + 70, d.y + 70)) { x.moveTo(d.x + 16 + d.r, d.y + 12); x.arc(d.x + 16, d.y + 12, d.r, 0, 2 * PI); } }); x.fill();
  }
  var OZD = {
    asfalt: function (x, o) { x.fillStyle = '#7d7f89'; x.fillRect(o.x, o.y, o.w, o.h); x.fillStyle = '#e9e2d0'; for (var a = o.x + 4; a < o.x + o.w; a += 58) x.fillRect(a, o.y, 3, o.h); },
    parking: function (x, o) { x.fillStyle = '#7d7f89'; x.fillRect(o.x, o.y, o.w, o.h); x.fillStyle = '#e9e2d0'; for (var a = o.x + 10; a < o.x + o.w; a += 48) { x.fillRect(a, o.y, 3, 66); x.fillRect(a, o.y + o.h - 66, 3, 66); } },
    plac: function (x, o) { x.fillStyle = 'rgba(70,60,50,.12)'; for (var i = 0; i < 26; i++) { kolo(x, o.x + zmyl(i + o.x) * o.w, o.y + zmyl(i * 3 + o.y) * o.h, 5 + zmyl(i * 7) * 16); x.fill(); } },
    fontanna: function (x, o) { x.lineWidth = 9; x.strokeStyle = '#8d8674'; x.fillStyle = '#58b4d6'; kolo(x, o.x, o.y, 36); x.fill(); x.stroke(); x.fillStyle = '#e8f7ff'; kolo(x, o.x, o.y, 10); x.fill(); },
    parasol: function (x, o) { for (var i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#fff6e3' : o.o; x.beginPath(); x.moveTo(o.x, o.y); x.arc(o.x, o.y, 19, i * PI / 4, (i + 1) * PI / 4); x.fill(); } x.lineWidth = 2; x.strokeStyle = K; kolo(x, o.x, o.y, 19); x.stroke(); },
    grzadka: function (x, o) { x.fillStyle = '#7fa554'; x.fillRect(o.x, o.y, o.w, o.h); x.strokeStyle = '#a97b45'; x.lineWidth = 4; x.strokeRect(o.x, o.y, o.w, o.h); x.fillStyle = '#7a5532'; x.fillRect(o.x + 8, o.y + 52, o.w - 16, o.h - 60); var k = { kapusta: '#a9d67a', marchew: '#ff9a3a', kwiaty: '#ff8ad1', pomidory: '#e23b2a' }[o.o]; for (var a = 0; a < 6; a++) for (var b = 0; b < 4; b++) { x.fillStyle = '#3f7d35'; kolo(x, o.x + 18 + a * 14, o.y + 62 + b * 13, 5); x.fill(); x.fillStyle = k; kolo(x, o.x + 18 + a * 14, o.y + 61 + b * 13, 3); x.fill(); } },
    boisko: function (x, o) { x.fillStyle = '#c1633f'; obly(x, o.x - 30, o.y - 30, o.w + 60, o.h + 60, 60); x.fill(); for (var i = 0; i < 10; i++) { x.fillStyle = i % 2 ? '#4f9a4a' : '#5cab55'; x.fillRect(o.x + i * o.w / 10, o.y, o.w / 10 + 1, o.h); } x.strokeStyle = '#fff'; x.lineWidth = 4; x.strokeRect(o.x + 8, o.y + 8, o.w - 16, o.h - 16); x.beginPath(); x.moveTo(o.x + o.w / 2, o.y + 8); x.lineTo(o.x + o.w / 2, o.y + o.h - 8); x.stroke(); kolo(x, o.x + o.w / 2, o.y + o.h / 2, 44); x.stroke(); x.strokeRect(o.x + 8, o.y + o.h / 2 - 60, 60, 120); x.strokeRect(o.x + o.w - 68, o.y + o.h / 2 - 60, 60, 120); },
    alejki: function (x, o) { x.strokeStyle = '#d8c08c'; x.lineWidth = 26; x.lineCap = 'round'; x.beginPath(); x.moveTo(o.x, o.y + o.h * 0.3); x.quadraticCurveTo(o.x + o.w * 0.5, o.y + o.h * 0.1, o.x + o.w, o.y + o.h * 0.42); x.moveTo(o.x + o.w * 0.35, o.y + o.h); x.quadraticCurveTo(o.x + o.w * 0.9, o.y + o.h * 0.75, o.x + o.w * 0.72, o.y); x.moveTo(o.x, o.y + o.h * 0.82); x.lineTo(o.x + o.w, o.y + o.h * 0.88); x.stroke(); x.lineCap = 'butt'; },
    tory: function (x, o) { x.fillStyle = '#8f8778'; x.fillRect(o.x, o.y, o.w, o.h); [28, 88].forEach(function (d) { x.fillStyle = '#6a4a30'; for (var a = o.x + 4; a < o.x + o.w; a += 18) x.fillRect(a, o.y + d - 14, 8, 40); x.fillStyle = '#d5d9e0'; x.fillRect(o.x, o.y + d - 6, o.w, 4); x.fillRect(o.x, o.y + d + 14, o.w, 4); }); },
    sciezka: function (x, o) { x.fillStyle = '#d8c8a8'; x.fillRect(o.x, o.y, o.w, o.h); }
  };
  function kafel(a, b) {
    var n = b * KKX + a; if (kafle[n]) return kafle[n]; if (a < 0 || b < 0 || a >= KKX || b >= KKY) return null;
    var c = plotno(KAF * SK, KAF * SK), x = c.getContext('2d'); x.scale(SK, SK); x.translate(-a * KAF, -b * KAF); maluj(x, a * KAF, b * KAF, KAF); c.x2 = x; return kafle[n] = c;
  }
  /* Maluje kolejne kafle na zapas, po jednym. Zwraca false, gdy wszystko gotowe. */
  function zapas() { for (var i = 0; i < KKX * KKY; i++) if (!kafle[i]) { kafel(i % KKX, Math.floor(i / KKX)); return true; } return false; }
  function slad(x1, y1, x2, y2) { var a = Math.floor(x1 / KAF), b = Math.floor(y1 / KAF), k = kafle[b * KKX + a]; if (!k) return; var x = k.x2; x.strokeStyle = 'rgba(20,18,30,.3)'; x.lineWidth = 6; x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke(); }

  /* ---------- duszki ---------- */
  var duszki = {};
  function duszek(n, w, h, f, sk) { if (duszki[n]) return duszki[n]; sk = sk || 2; var c = plotno(w * sk, h * sk), x = c.getContext('2d'); x.scale(sk, sk); x.translate(w / 2, h / 2); x.lineJoin = 'round'; f(x); c.w = w; c.h = h; return duszki[n] = c; }
  function klej(x, d, a, b, s) { s = s || 1; x.drawImage(d, a - d.w * s / 2, b - d.h * s / 2, d.w * s, d.h * s); }
  function autko(c) {
    return duszek('a' + c.typ + c.kol, c.T.dl + 10, c.T.sz + 14, function (x) {
      var L = c.T.dl, S = c.T.sz, l = -L / 2, t = -S / 2, k = c.kol, SZ = '#23324a', o = c.typ;
      function r(a, b, w, h, q, f, ob) { obly(x, a, b, w, h, q); x.fillStyle = f; x.fill(); if (ob !== 0) { x.lineWidth = ob || 2.4; x.strokeStyle = K; x.stroke(); } }
      function sw(y) { x.fillStyle = '#fff3b0'; x.fillRect(L / 2 - 5, y, 4, 6); x.fillStyle = '#ff3b2a'; x.fillRect(l + 1, y, 3, 6); }
      if (o === 'traktor') { x.fillStyle = K; [[-20, -19, 24, 9], [-20, 10, 24, 9], [10, -15, 13, 6], [10, 9, 13, 6]].forEach(function (q) { r(q[0], q[1], q[2], q[3], 3, '#2a2a33'); }); r(-16, -10, 38, 20, 4, k); r(-14, -11, 18, 22, 4, '#f3b229'); r(-10, -8, 10, 16, 2, '#9fd3e8', 1.5); x.fillStyle = K; kolo(x, 14, -4, 2.5); x.fill(); return; }
      x.fillStyle = '#17171f'; [l + 8, L / 2 - 19].forEach(function (a) { x.fillRect(a, t - 2, 11, S + 4); });
      r(l, t, L, S, o === 'bus' || o === 'smiec' ? 5 : o === 'malusz' ? 8 : 7, k);
      x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(l + 5, t + 2.4, L - 10, 3); x.fillStyle = 'rgba(20,10,50,.18)'; x.fillRect(l + 5, S / 2 - 5.4, L - 10, 3); sw(t + 2.5); sw(S / 2 - 8.5);
      if (o === 'bus') { r(L / 2 - 14, t + 3, 9, S - 6, 2, SZ, 0); for (var i = 0; i < 6; i++) { x.fillStyle = SZ; x.fillRect(l + 8 + i * 14, t + 1.6, 10, 3.4); x.fillRect(l + 8 + i * 14, S / 2 - 5, 10, 3.4); } r(l + 18, -7, 18, 14, 3, jasn(k, 1.35), 1.5); r(l + 52, -7, 18, 14, 3, jasn(k, 1.35), 1.5); x.fillStyle = '#fff6e3'; x.fillRect(l + 6, -1.2, 80, 2.4); return; }
      if (o === 'smiec') { r(L / 2 - 20, t + 2, 16, S - 4, 3, jasn(k, 1.25)); r(L / 2 - 9, t + 4, 5, S - 8, 2, SZ, 0); r(l + 5, t + 2, L - 30, S - 4, 5, '#5f7f4a'); for (i = 0; i < 4; i++) { x.fillStyle = 'rgba(20,20,20,.25)'; x.fillRect(l + 14 + i * 11, t + 4, 3, S - 8); } r(l, t + 4, 9, S - 8, 2, '#3a4a35', 1.5); return; }
      if (o === 'dostaw' || o === 'karetka') { r(L / 2 - 18, t + 3, 8, S - 6, 2, SZ, 0); r(l + 3, t + 2, L - 24, S - 4, 3, o === 'karetka' ? '#fff' : jasn(k, 1.3), 1.6); if (o === 'karetka') { x.fillStyle = '#e23b2a'; x.fillRect(l + 3, t + 4, L - 24, 4); x.fillRect(l + 3, S / 2 - 8, L - 24, 4); x.save(); x.translate(-8, 0); x.rotate(PI / 2); x.beginPath(); x.moveTo(0, 7); x.bezierCurveTo(-13, -2, -5, -10, 0, -4); x.bezierCurveTo(5, -10, 13, -2, 0, 7); x.fill(); x.restore(); r(L / 2 - 10, -9, 5, 18, 2, '#4fa3ff', 1.4); } else { x.fillStyle = 'rgba(20,10,50,.35)'; x.font = '700 11px Figtree,sans-serif'; x.textAlign = 'center'; x.fillText('PACZKI', -10, 4); } return; }
      r(L / 2 - L * 0.36, t + 3, L * 0.13, S - 6, 3, SZ, 0); r(l + L * 0.12, t + 3.5, L * 0.1, S - 7, 3, SZ, 0); r(l + L * 0.25, t + 3, L * 0.38, S - 6, 4, jasn(k, 1.22), 1.4);
      if (o === 'taxi') { for (i = 0; i < 7; i++) { x.fillStyle = i % 2 ? '#fff' : K; x.fillRect(l + 10 + i * 5, t + 0.5, 5, 3); x.fillRect(l + 10 + i * 5, S / 2 - 3.5, 5, 3); } r(-7, -6, 8, 12, 2, '#fff', 1.6); }
      if (o === 'fura') { x.fillStyle = '#fff'; x.fillRect(l + 2, -4, L - 4, 3); x.fillRect(l + 2, 1.5, L - 4, 3); r(l - 1, t + 1, 5, S - 2, 1, jasn(k, 0.7), 1.6); }
      if (o === 'straz') { x.fillStyle = '#fff'; x.fillRect(l + 5, t + 1.5, L - 10, 4); x.fillRect(l + 5, S / 2 - 5.5, L - 10, 4); r(-6, -10, 7, 20, 2, '#dfe6fb', 1.6); }
    });
  }
  var DGR = {
    kosz: function (x) { x.fillStyle = '#5f7f4a'; kolo(x, 0, 0, 8); x.fill(); x.stroke(); x.fillStyle = K; kolo(x, 0, 0, 4); x.fill(); }, slupek: function (x) { x.fillStyle = '#e23b2a'; kolo(x, 0, 0, 6); x.fill(); x.stroke(); x.fillStyle = '#fff'; kolo(x, 0, 0, 3); x.fill(); }, hydrant: function (x) { x.fillStyle = '#e23b2a'; x.fillRect(-9, -3, 18, 6); x.strokeRect(-9, -3, 18, 6); kolo(x, 0, 0, 6); x.fill(); x.stroke(); },
    znak: function (x) { x.fillStyle = '#ffd23a'; x.rotate(PI / 4); x.fillRect(-7, -7, 14, 14); x.strokeRect(-7, -7, 14, 14); }, skrzynka: function (x) { x.fillStyle = '#c98a4a'; x.fillRect(-9, -7, 18, 14); x.strokeRect(-9, -7, 18, 14); x.fillStyle = '#e23b2a'; [-4, 1, 5].forEach(function (a) { kolo(x, a, 0, 3); x.fill(); }); }, wozek: function (x) { x.fillStyle = '#c7cbd6'; x.fillRect(-9, -6, 18, 12); x.strokeRect(-9, -6, 18, 12); x.beginPath(); x.moveTo(-3, -6); x.lineTo(-3, 6); x.moveTo(3, -6); x.lineTo(3, 6); x.stroke(); },
    krzeslo: function (x) { x.fillStyle = '#8b4a22'; x.fillRect(-6, -6, 12, 12); x.strokeRect(-6, -6, 12, 12); }, lawka: function (x) { x.fillStyle = '#a5662f'; x.fillRect(-15, -5, 30, 10); x.strokeRect(-15, -5, 30, 10); }, lezak: function (x) { x.fillStyle = '#4fa3ff'; x.fillRect(-6, -14, 12, 28); x.strokeRect(-6, -14, 12, 28); x.fillStyle = '#fff'; x.fillRect(-5, -4, 10, 5); }
  };
  function grat(t) { return duszek('g' + t, 36, 36, function (x) { x.lineWidth = 2; x.strokeStyle = K; DGR[t](x); }); }
  function moneta() { return duszek('mon', 18, 18, function (x) { x.fillStyle = '#ffd23a'; x.strokeStyle = K; x.lineWidth = 2; kolo(x, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#b97e12'; x.font = '9px Paytone,sans-serif'; x.textAlign = 'center'; x.fillText('zł', 0, 3); }, 3); }
  function paczka(co) { return duszek('p' + co, 44, 44, function (x) { x.strokeStyle = K; x.lineWidth = 3; x.fillStyle = { pomidor: '#e23b2a', petarda: '#ff9a3a', kawa: '#8b4a22', pierogi: '#2f8a3a', kasa: '#ffd23a' }[co]; obly(x, -17, -17, 34, 34, 8); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.lineWidth = 2.2; if (co === 'pomidor') { x.fillStyle = '#ff8a7a'; kolo(x, 0, 2, 9); x.fill(); x.stroke(); x.fillStyle = '#6fdc6a'; x.fillRect(-5, -9, 10, 4); } else if (co === 'petarda') { x.fillStyle = '#e23b2a'; x.fillRect(-4, -6, 9, 16); x.strokeRect(-4, -6, 9, 16); x.beginPath(); x.moveTo(0, -6); x.quadraticCurveTo(2, -13, 8, -11); x.stroke(); } else if (co === 'kawa') { x.fillRect(-8, -5, 13, 13); x.strokeRect(-8, -5, 13, 13); kolo(x, 7, 1, 4); x.stroke(); } else if (co === 'pierogi') { x.fillStyle = '#f7e3b5'; x.beginPath(); x.arc(0, 5, 11, PI, 0); x.closePath(); x.fill(); x.stroke(); } else { x.fillStyle = K; x.font = '15px Paytone,sans-serif'; x.textAlign = 'center'; x.fillText('zł', 0, 5); } }); }
  function pyra(l) { return duszek('z' + l.czapka + l.odc, 34, 40, function (x) { x.lineWidth = 2.2; x.strokeStyle = K; x.fillStyle = ['#d8b06a', '#c99a55', '#e6c68a'][l.odc]; x.beginPath(); x.ellipse(0, 4, 11, 13, 0.08, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#fff'; kolo(x, -4, 1, 3.4); x.fill(); kolo(x, 4, 1, 3.4); x.fill(); x.fillStyle = K; kolo(x, -3.4, 1.6, 1.6); x.fill(); kolo(x, 4.6, 1.6, 1.6); x.fill(); x.beginPath(); x.moveTo(-3, 8); x.quadraticCurveTo(0, 10, 3, 8); x.stroke(); var c = l.czapka; x.fillStyle = ['#d93324', '#1d3f9b', '#2f8a3a', '#93205a', '#f3b229', '#5a5270'][c]; if (c < 2) { x.beginPath(); x.ellipse(0, -7, 11, 4.5, -0.1, 0, 7); x.fill(); x.stroke(); kolo(x, 1, -12, 2.2); x.fill(); } else if (c < 4) { x.beginPath(); x.ellipse(0, -6, 14, 3.6, 0, 0, 7); x.fill(); x.stroke(); x.fillRect(-7, -14, 14, 8); x.strokeRect(-7, -14, 14, 8); } else { x.beginPath(); x.arc(0, -5, 10, PI, 0); x.closePath(); x.fill(); x.stroke(); } }, 3); }
  function drzewko(d) { return duszek('d' + d.k, 90, 90, function (x) { x.fillStyle = jasn(d.k, 0.72); for (var i = 0; i < 9; i++) { kolo(x, Math.cos(i * 0.7) * 27, Math.sin(i * 0.7) * 27, 15); x.fill(); } x.fillStyle = d.k; for (i = 0; i < 8; i++) { kolo(x, Math.cos(i * 0.8) * 20 - 3, Math.sin(i * 0.8) * 20 - 3, 15); x.fill(); } x.fillStyle = jasn(d.k, 1.22); for (i = 0; i < 5; i++) { kolo(x, Math.cos(i * 1.3) * 12 - 9, Math.sin(i * 1.3) * 12 - 9, 8); x.fill(); } }, 1.5); }
  var glowy = {};
  function glowa(id, mina) { var k = id + (mina || ''); if (glowy[k]) return glowy[k].ok ? glowy[k] : null; var im = new Image(); glowy[k] = im; im.onload = function () { var c = plotno(120, 120); c.getContext('2d').drawImage(im, 0, 0, 120, 120); c.w = 40; c.h = 40; c.ok = true; glowy[k] = c; }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(Postacie.rysuj(id, mina).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" ')); return null; }
  function blask() { return duszek('blask', 128, 128, function (x) { var g = x.createRadialGradient(0, 0, 2, 0, 0, 64); g.addColorStop(0, 'rgba(255,225,150,.75)'); g.addColorStop(1, 'rgba(255,200,90,0)'); x.fillStyle = g; x.fillRect(-64, -64, 128, 128); }, 1); }
  function swiatla() { return duszek('swiatla', 200, 120, function (x) { var g = x.createRadialGradient(-96, 0, 6, -80, 0, 175); g.addColorStop(0, 'rgba(255,240,190,.6)'); g.addColorStop(1, 'rgba(255,240,190,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(-100, -9); x.lineTo(100, -58); x.lineTo(100, 58); x.lineTo(-100, 9); x.fill(); }, 1); }

  /* ---------- drobinki: dym, iskry, plamy ---------- */
  var drob = [], napisy = [];
  function pyl(t, x, y, n, s, o) { if (drob.length > 260) drob.splice(0, n); for (var i = 0; i < n; i++) { var a = Math.random() * 7, v = Math.random() * s; drob.push({ t: t, x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, z: o && o.z || 6, w: 0, d: (o && o.d || 0.7) * (0.6 + Math.random() * 0.7), r: (o && o.r || 6) * (0.6 + Math.random() * 0.8), k: o && o.k }); } }
  function krokDrob(dt) { drob = drob.filter(function (d) { d.w += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vx *= 0.94; d.vy *= 0.94; return d.w < d.d; }); napisy = napisy.filter(function (n) { n.w += dt; return n.w < 1.3; }); }
  function napis(x, y, t, k) { if (napisy.length < 40) napisy.push({ x: x, y: y, t: t, k: k, w: 0 }); }
  function rysDrob(x, w) { drob.forEach(function (d) { if (!w(d.x, d.y, 40)) return; var u = d.w / d.d, r; if (d.t === 'dym') { x.globalAlpha = 0.5 * (1 - u); x.fillStyle = d.k || '#5a5a66'; r = d.r * (1 + u * 1.8); } else if (d.t === 'ogien') { x.globalAlpha = 1 - u; x.fillStyle = u < 0.3 ? '#fff3b0' : u < 0.6 ? '#ffb02e' : '#e2572a'; r = d.r * (1.3 - u); } else { x.globalAlpha = 1 - u * u; x.fillStyle = d.k; r = d.r * (1 - u * 0.5); } kolo(x, d.x, d.y, r); x.fill(); }); x.globalAlpha = 1; }

  /* ---------- bryły ---------- */
  var noc = 0;
  function bryla(x, b, cx, cy) {
    var s = WYSOKO / (WYSOKO - b.z), X1 = cx + (b.x - cx) * s, Y1 = cy + (b.y - cy) * s, X2 = cx + (b.x + b.w - cx) * s, Y2 = cy + (b.y + b.h - cy) * s, st = b.styl, s0 = st === 'wieza' ? WYSOKO / (WYSOKO - 120) : 1; // wieża wyrasta z dachu ratusza
    var x1 = cx + (b.x - cx) * s0, y1 = cy + (b.y - cy) * s0, x2 = cx + (b.x + b.w - cx) * s0, y2 = cy + (b.y + b.h - cy) * s0;
    if (!b.c) b.c = [jasn(b.mur, 1.05), jasn(b.mur, 0.97), jasn(b.mur, 0.72), jasn(b.mur, 0.82), jasn(b.dach, 1.12), jasn(b.dach, 0.86), jasn(b.dach, 1), jasn(b.dach, 0.7)];
    function sciana(ax, ay, bx, by, Ax, Ay, Bx, By, k) {
      x.fillStyle = k; x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.lineTo(Bx, By); x.lineTo(Ax, Ay); x.closePath(); x.fill(); x.stroke();
      if (!b.okna || Math.abs(Ax - ax) + Math.abs(Ay - ay) < 9) return; var pi = Math.max(1, Math.round(b.z / 30)), grub = (Math.abs(ax === bx ? Ax - ax : Ay - ay)) / pi * 0.45; if (grub < 1.4) return;
      x.save(); x.strokeStyle = noc > 0.35 ? '#ffdf8a' : '#54748f'; x.lineWidth = grub; x.setLineDash(st === 'blok' ? [11, 8] : [9, 13]); x.beginPath(); for (var f = 0; f < pi; f++) { var u = (f + 0.55) / pi, p = 7 / Math.max(20, Math.abs(bx - ax) + Math.abs(by - ay)), lx = ax + (Ax - ax) * u, ly = ay + (Ay - ay) * u, mx = bx + (Bx - bx) * u, my = by + (By - by) * u; x.moveTo(lx + (mx - lx) * p, ly + (my - ly) * p); x.lineTo(mx - (mx - lx) * p, my - (my - ly) * p); } x.stroke(); x.restore();
    }
    x.strokeStyle = K; x.lineWidth = 2;
    if (Y1 > y1) sciana(x1, y1, x2, y1, X1, Y1, X2, Y1, b.c[0]); if (Y2 < y2) sciana(x1, y2, x2, y2, X1, Y2, X2, Y2, b.c[3]);
    if (X1 > x1) sciana(x1, y1, x1, y2, X1, Y1, X1, Y2, b.c[1]); if (X2 < x2) sciana(x2, y1, x2, y2, X2, Y1, X2, Y2, b.c[2]);
    var W = X2 - X1, H = Y2 - Y1, i, n;
    if (st === 'kalenica' || st === 'wieza') { // dach czterospadowy z prawdziwą kalenicą
      var z2 = b.z + (st === 'wieza' ? 70 : 24), q = WYSOKO / (WYSOKO - z2), pol = Math.min(b.w, b.h) / 2, ax, ay, bx, by, poz = b.w >= b.h; if (poz) { ax = b.x + pol; bx = b.x + b.w - pol; ay = by = b.y + b.h / 2; } else { ay = b.y + pol; by = b.y + b.h - pol; ax = bx = b.x + b.w / 2; } ax = cx + (ax - cx) * q; bx = cx + (bx - cx) * q; ay = cy + (ay - cy) * q; by = cy + (by - cy) * q;
      var pl = poz ? [[X1, Y1, X2, Y1, bx, by, ax, ay, 4], [X1, Y2, X2, Y2, bx, by, ax, ay, 5], [X1, Y1, X1, Y2, ax, ay, ax, ay, 6], [X2, Y1, X2, Y2, bx, by, bx, by, 7]] : [[X1, Y1, X1, Y2, bx, by, ax, ay, 4], [X2, Y1, X2, Y2, bx, by, ax, ay, 7], [X1, Y1, X2, Y1, ax, ay, ax, ay, 6], [X1, Y2, X2, Y2, bx, by, bx, by, 5]];
      pl.forEach(function (p) { x.fillStyle = b.c[p[8]]; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(p[2], p[3]); x.lineTo(p[4], p[5]); x.lineTo(p[6], p[7]); x.closePath(); x.fill(); x.stroke(); }); return;
    }
    x.fillStyle = b.c[6]; x.fillRect(X1, Y1, W, H); x.strokeRect(X1, Y1, W, H);
    if (st === 'blok') { x.fillStyle = 'rgba(255,255,255,.14)'; x.fillRect(X1 + 5, Y1 + 5, W - 10, H - 10); n = Math.max(2, Math.floor(W / 90)); for (i = 0; i < n; i++) { x.fillStyle = '#6a6c74'; x.fillRect(X1 + W * (i + 0.5) / n - 9, Y1 + H * 0.35, 18, 14); x.fillStyle = '#d5d9e0'; kolo(x, X1 + W * (i + 0.8) / n, Y1 + H * 0.62, 6); x.fill(); } }
    else if (st === 'plaski' || st === 'szpital') { x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 3; x.strokeRect(X1 + 6, Y1 + 6, W - 12, H - 12); if (st === 'szpital') { x.fillStyle = '#e23b2a'; kolo(x, X1 + W / 2, Y1 + H / 2, H * 0.32); x.fill(); x.fillStyle = '#fff'; x.font = Math.round(H * 0.42) + 'px Paytone,sans-serif'; x.textAlign = 'center'; x.fillText('H', X1 + W / 2, Y1 + H * 0.64); } if (b.znak) { x.font = Math.round(Math.min(H * 0.5, W / 5)) + 'px Paytone,sans-serif'; x.textAlign = 'center'; x.lineWidth = 6; x.strokeStyle = K; x.strokeText(b.znak, X1 + W / 2, Y1 + H * 0.66); x.fillStyle = '#ffd23a'; x.fillText(b.znak, X1 + W / 2, Y1 + H * 0.66); } }
    else if (st === 'szedowy') { n = 6; for (i = 0; i < n; i++) { x.fillStyle = b.c[7]; x.fillRect(X1 + W * i / n, Y1, W / n * 0.35, H); x.fillStyle = '#9fd3e8'; x.fillRect(X1 + W * i / n + W / n * 0.35, Y1 + 4, 5, H - 8); } x.strokeRect(X1, Y1, W, H); }
    else if (st === 'komin') { x.fillStyle = '#e8e2d5'; x.fillRect(X1, Y1, W, H); x.strokeRect(X1, Y1, W, H); x.fillStyle = '#1a1416'; kolo(x, X1 + W / 2, Y1 + H / 2, W * 0.32); x.fill(); }
    else if (st === 'kontener' || st === 'garaz') { x.fillStyle = 'rgba(0,0,0,.16)'; n = Math.floor(W / (st === 'garaz' ? 38 : 10)); for (i = 1; i < n; i++) x.fillRect(X1 + W * i / n, Y1, 2.5, H); }
    else if (st === 'stragan') { for (i = 0; i < 6; i += 2) { x.fillStyle = '#fff6e3'; x.fillRect(X1 + W * i / 6, Y1, W / 6, H); } x.strokeRect(X1, Y1, W, H); }
    else if (st === 'trybuna') { x.fillStyle = b.c[3]; n = 5; for (i = 0; i < n; i++) if (W > H) x.fillRect(X1 + 6, Y1 + H * (i + 0.25) / n, W - 12, H / n * 0.5); else x.fillRect(X1 + W * (i + 0.25) / n, Y1 + 6, W / n * 0.5, H - 12); }
    else if (st === 'pociag') { x.fillStyle = b.c[7]; for (i = 0; i < Math.floor(W / 60); i++) x.fillRect(X1 + 20 + i * 60, Y1 + H * 0.3, 26, H * 0.4); x.fillStyle = K; for (i = 1; i < W / 140; i++) x.fillRect(X1 + i * 140, Y1, 5, H); }
  }
  var IKST = { dziupla: ['#ffd23a', 'zł'], lakiernia: ['#ff8ad1', ''], szpital: ['#fff', ''], komenda: ['#4fa3ff', ''], bank: ['#fff6e3', ''] };

  /* ---------- kadr jednego gracza ---------- */
  function kadr(x, W, g, r, t) { // r: {x,y,w,h} na płótnie, g.kam: kamera
    var ka = g.kam, zoom = r.z * ka.z, cx = ka.x, cy = ka.y, pw = r.w / 2 / zoom, ph = r.h / 2 / zoom, i, L = cx - pw, T = cy - ph, Pr = cx + pw, D = cy + ph;
    function w(a, b, m) { return a > L - m && a < Pr + m && b > T - m && b < D + m; }
    x.save(); x.beginPath(); x.rect(r.x, r.y, r.w, r.h); x.clip(); x.translate(r.x + r.w / 2 + (ka.sx || 0), r.y + r.h / 2 + (ka.sy || 0)); x.scale(zoom, zoom); x.translate(-cx, -cy);
    x.fillStyle = '#3d6b37'; x.fillRect(L - 20, T - 20, pw * 2 + 40, ph * 2 + 40);
    for (var a = Math.floor((L - 12) / KAF); a <= Math.floor((Pr + 12) / KAF); a++) for (var b = Math.floor((T - 12) / KAF); b <= Math.floor((D + 12) / KAF); b++) { var k = kafel(a, b); if (k) x.drawImage(k, a * KAF, b * KAF, KAF + 0.7, KAF + 0.7); }
    // sygnalizacja
    P.wezly.forEach(function (n) { if (n.s.length < 3 || !w(n.x, n.y, 90)) return; var h = W.swiatlo(n.n, 1) === 'z' ? '#6fdc6a' : '#ff5a47', v = W.swiatlo(n.n, 0) === 'z' ? '#6fdc6a' : '#ff5a47'; [[-82, 82, h], [82, -82, h], [-82, -82, v], [82, 82, v]].forEach(function (q) { x.fillStyle = K; kolo(x, n.x + q[0], n.y + q[1], 8); x.fill(); x.fillStyle = q[2]; kolo(x, n.x + q[0], n.y + q[1], 5); x.fill(); }); });
    var puls = Math.sin(t * 4) * 4;
    W.graty.forEach(function (q) { if (!w(q.x, q.y, 20)) return; if (q.lot) { x.save(); x.translate(q.x, q.y); x.rotate(q.obr); klej(x, grat(q.t), 0, 0); x.restore(); } else klej(x, grat(q.t), q.x, q.y); });
    W.skrzynki.forEach(function (q) { if (w(q.x, q.y, 30)) klej(x, paczka(q.co), q.x, q.y, 1 + puls * 0.012); });
    var mo = moneta(); W.monety.forEach(function (m) { if (w(m.x, m.y, 12) && (W.t - m.t < 21 || Math.floor(t * 8) % 2)) { var f = Math.abs(Math.cos(t * 5 + m.x)); x.drawImage(mo, m.x - 9 * (0.35 + 0.65 * f), m.y - 9, 18 * (0.35 + 0.65 * f), 18); } });
    var im = W.impreza; if (im) znacznikImprezy(x, W, im, g, w, puls);
    if (g.zlec) kolko(x, g.zlec.x, g.zlec.y, 60 + puls, '#6fdc6a');
    // auta
    W.auta.forEach(function (c) {
      if (!w(c.x, c.y, 80)) return; var d = autko(c), z = c.tonie ? Math.max(0.2, 1 - (W.t - c.tonie) * 0.5) : 1;
      x.save(); x.translate(c.x, c.y); if (z === 1) { x.save(); x.translate(5, 6); x.rotate(c.a); x.fillStyle = 'rgba(20,15,45,.28)'; x.fillRect(-c.T.dl / 2, -c.T.sz / 2, c.T.dl, c.T.sz); x.restore(); }
      x.rotate(c.a); if (z < 1) x.globalAlpha = z; if (c.kto) { x.strokeStyle = c.kto.kolor; x.lineWidth = 5; obly(x, -c.T.dl / 2 - 3, -c.T.sz / 2 - 3, c.T.dl + 6, c.T.sz + 6, 9); x.stroke(); }
      x.drawImage(d, -d.w * z / 2, -d.h * z / 2, d.w * z, d.h * z); if (c.wrak) { x.fillStyle = 'rgba(20,16,20,.78)'; x.fillRect(-c.T.dl / 2, -c.T.sz / 2, c.T.dl, c.T.sz); }
      if (c.typ === 'straz' || c.typ === 'karetka') { var bl = (c.ai && c.ai.typ === 'poscig') || (c.kto && c.kto.klakson) || (c.kto && c.typ === 'karetka'); if (bl) { var f = Math.floor(t * 7) % 2; x.fillStyle = f ? '#4fa3ff' : '#ff4a3a'; x.fillRect(c.typ === 'straz' ? -5 : c.T.dl / 2 - 10, f ? -9 : 0, 5, 9); } }
      if (c.stoi) x.globalAlpha = 1; x.restore();
      if (c.kto) { var gl = glowa(c.kto.postac); if (gl) x.drawImage(gl, c.x - 15, c.y - 19, 30, 30); }
    });
    // ludzie i gracze na piechotę
    W.ludzie.forEach(function (l) {
      if (!w(l.x, l.y, 30)) return; var d = pyra(l), y = l.y - l.z * 0.5, bujak = l.stan === 'idzie' ? Math.abs(Math.sin(l.krok)) * 3 : 0; x.fillStyle = 'rgba(20,15,45,.25)'; x.beginPath(); x.ellipse(l.x + 2, l.y + 12, 10, 4, 0, 0, 7); x.fill();
      if (l.stan === 'idzie') { x.strokeStyle = K; x.lineWidth = 2.4; var n = Math.sin(l.krok) * 4; x.beginPath(); x.moveTo(l.x - 4, y + 8); x.lineTo(l.x - 4 + n, y + 14); x.moveTo(l.x + 4, y + 8); x.lineTo(l.x + 4 - n, y + 14); x.stroke(); klej(x, d, l.x, y - 6 - bujak, 0.86); if (l.zly && l.strach > W.t) { x.fillStyle = '#e23b2a'; x.font = '16px Paytone,sans-serif'; x.textAlign = 'center'; x.fillText('!', l.x, y - 28); } }
      else { x.save(); x.translate(l.x, y); x.rotate(l.z > 0 ? l.obr : PI / 2); klej(x, d, 0, 0, 0.86 * (1 + l.z * 0.004)); x.restore(); if (l.stan === 'lezy') gwiazdki(x, l.x, y - 12, t); }
    });
    W.gracze.forEach(function (q) {
      if (q.auto || q.stan === 'nie' || !w(q.x, q.y, 40)) return; x.globalAlpha = W.t < q.nietyk && Math.floor(t * 7) % 2 ? 0.5 : 1; var gl = glowa(q.postac, q.stan === 'lezy' ? 'smutek' : ''), y = q.y - q.z * 0.5; x.fillStyle = 'rgba(20,15,45,.3)'; x.beginPath(); x.ellipse(q.x + 2, q.y + 15, 14, 5, 0, 0, 7); x.fill(); x.lineWidth = 4; x.strokeStyle = q.kolor; x.beginPath(); x.ellipse(q.x, q.y + 14, 17, 7, 0, 0, 7); x.stroke();
      if (!gl) { x.globalAlpha = 1; return; } if (q.stan === 'lezy') { x.save(); x.translate(q.x, y); x.rotate(q.z > 0 ? q.obr || 0 : PI / 2); x.drawImage(gl, -22, -22, 44, 44); x.restore(); gwiazdki(x, q.x, y - 16, t); } else x.drawImage(gl, q.x - 22, y - 26 - Math.abs(Math.sin(q.krok)) * 5, 44, 44);
      x.globalAlpha = 1;
      if (im && im.kto === q.pid) worek(x, q.x + 16, y + 4, im.typ);
    });
    W.pociski.forEach(function (p) { if (!w(p.x, p.y, 20)) return; var u = W.t - p.t, y = p.y - Math.sin(Math.min(1, u / 0.62) * PI) * 16 - 8; x.save(); x.translate(p.x, y); x.rotate(u * 16); x.strokeStyle = K; x.lineWidth = 2; if (p.co === 'kapec') { x.fillStyle = '#93205a'; obly(x, -10, -5, 20, 10, 5); x.fill(); x.stroke(); x.fillStyle = '#ff8ad1'; x.fillRect(-1, -5, 8, 10); } else if (p.co === 'pomidor') { x.fillStyle = '#e23b2a'; kolo(x, 0, 0, 7); x.fill(); x.stroke(); } else { x.fillStyle = '#e23b2a'; x.fillRect(-8, -4, 16, 8); x.strokeRect(-8, -4, 16, 8); x.fillStyle = Math.floor(t * 14) % 2 ? '#fff3b0' : '#ff9a3a'; kolo(x, 11, 0, 4); x.fill(); } x.restore(); });
    rysDrob(x, w);
    // bryły od najdalszej
    var bry = []; for (i = 0; i < P.budynki.length; i++) { var bu = P.budynki[i]; if (bu.x < Pr + 20 && bu.x + bu.w > L - 20 && bu.y < D + 20 && bu.y + bu.h > T - 20) { var qx = Math.max(bu.x - cx, cx - bu.x - bu.w, 0), qy = Math.max(bu.y - cy, cy - bu.y - bu.h, 0); bry.push([bu.styl === 'wieza' ? -1 : qx * qx + qy * qy, bu, 0]); } }
    for (i = 0; i < P.drzewa.length; i++) { var dr = P.drzewa[i]; if (w(dr.x, dr.y, 45)) bry.push([(dr.x - cx) * (dr.x - cx) + (dr.y - cy) * (dr.y - cy), dr, 1]); }
    bry.sort(function (m, n) { return n[0] - m[0]; });
    bry.forEach(function (m) { var o = m[1]; if (!m[2]) { bryla(x, o, cx, cy); return; } var s = WYSOKO / (WYSOKO - o.z), X = cx + (o.x - cx) * s, Y = cy + (o.y - cy) * s; x.strokeStyle = '#6a4326'; x.lineWidth = 8; x.beginPath(); x.moveTo(o.x, o.y); x.lineTo(X, Y); x.stroke(); var pod = !g.auto && Math.hypot(g.x - X, g.y - Y) < o.r + 14; if (pod) x.globalAlpha = 0.5; klej(x, drzewko(o), X, Y, o.r * s / 40); x.globalAlpha = 1; });
    if (noc > 0.02) { // zmierzch
      x.fillStyle = 'rgba(22,18,74,' + (noc * 0.5).toFixed(3) + ')'; x.fillRect(L - 20, T - 20, pw * 2 + 40, ph * 2 + 40);
      if (noc > 0.3) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(0.75, (noc - 0.3) * 1.2); var sw = swiatla(), bs = blask(); W.auta.forEach(function (c) { if (c.park || c.wrak || c.tonie || (!c.kto && !c.ai) || !w(c.x, c.y, 160)) return; x.save(); x.translate(c.x, c.y); x.rotate(c.a); x.drawImage(sw, c.T.dl / 2 - 4, -60, 200, 120); x.restore(); }); P.krawedzie.forEach(function (e, n) { var A = P.wezly[e[0]], B = P.wezly[e[1]], X = (A.x + B.x) / 2 + (n % 2 ? 80 : -80) * (A.x === B.x), Y = (A.y + B.y) / 2 + (n % 2 ? 80 : -80) * (A.y === B.y); if (w(X, Y, 130)) x.drawImage(bs, X - 130, Y - 130, 260, 260); }); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
    }
    // znaki nad światem: nigdy nie chowają się za dachem
    P.strefy.forEach(function (s) { if (s.typ === 'szpital' || s.typ === 'komenda' || !w(s.x, s.y, 40)) return; if (s.typ === 'bank' && !(im && im.typ === 'skok')) return; znakStrefy(x, s, puls); });
    W.gracze.forEach(function (q) { if (q.stan === 'nie' || !w(q.x, q.y, 60)) return; var y = q.y - 40 - q.z * 0.5; x.fillStyle = q.kolor; x.strokeStyle = K; x.lineWidth = 3; x.beginPath(); x.moveTo(q.x, y + 10); x.lineTo(q.x - 9, y - 4); x.lineTo(q.x + 9, y - 4); x.closePath(); x.stroke(); x.fill(); if (q !== g) { x.font = '800 15px Figtree,sans-serif'; x.textAlign = 'center'; x.lineWidth = 4; x.strokeText(q.nick, q.x, y - 10); x.fillText(q.nick, q.x, y - 10); } if (im && im.kto === q.pid && q.auto) worek(x, q.x, y - (q === g ? 18 : 36), im.typ); });
    napisy.forEach(function (n) { if (!w(n.x, n.y, 60)) return; x.globalAlpha = Math.min(1, (1.3 - n.w) * 2.4); x.font = '20px Paytone,sans-serif'; x.textAlign = 'center'; x.lineWidth = 5; x.strokeStyle = K; x.strokeText(n.t, n.x, n.y - 30 - n.w * 34); x.fillStyle = n.k; x.fillText(n.t, n.x, n.y - 30 - n.w * 34); x.globalAlpha = 1; });
    if (g.lapie > 0.02) { x.lineWidth = 8; x.strokeStyle = 'rgba(20,15,45,.5)'; kolo(x, g.x, g.y, 46); x.stroke(); x.strokeStyle = Math.floor(t * 7) % 2 ? '#4fa3ff' : '#ff4a3a'; x.beginPath(); x.arc(g.x, g.y, 46, -PI / 2, -PI / 2 + g.lapie * 2 * PI); x.stroke(); }
    // wsiadanie: podświetl auto w zasięgu
    if (!g.auto && g.stan === 'ok') { var na = W.najblAuto(g); if (na) { x.save(); x.translate(na.x, na.y); x.rotate(na.a); x.strokeStyle = '#fff'; x.lineWidth = 3.5; x.setLineDash([12, 8]); x.lineDashOffset = -t * 30; obly(x, -na.T.dl / 2 - 7, -na.T.sz / 2 - 7, na.T.dl + 14, na.T.sz + 14, 11); x.stroke(); x.restore(); } }
    x.restore();
    strzalki(x, W, g, r, zoom, cx, cy, t);
  }
  function kolko(x, a, b, r, k) { x.strokeStyle = k; x.lineWidth = 7; x.setLineDash([22, 12]); kolo(x, a, b, r); x.stroke(); x.setLineDash([]); x.globalAlpha = 0.2; x.fillStyle = k; x.fill(); x.globalAlpha = 1; }
  function gwiazdki(x, a, b, t) { x.fillStyle = '#ffd23a'; for (var i = 0; i < 3; i++) { var k = t * 5 + i * 2.1; kolo(x, a + Math.cos(k) * 13, b + Math.sin(k) * 4, 2.6); x.fill(); } }
  function worek(x, a, b, typ) { x.strokeStyle = K; x.lineWidth = 2.4; if (typ === 'skok') { x.fillStyle = '#e6d3a3'; kolo(x, a, b, 11); x.fill(); x.stroke(); x.fillStyle = K; x.font = '10px Paytone,sans-serif'; x.textAlign = 'center'; x.fillText('zł', a, b + 4); } else { x.fillStyle = '#8b4a22'; obly(x, a - 13, b - 8, 26, 17, 3); x.fill(); x.stroke(); x.fillStyle = '#ffd23a'; x.fillRect(a - 3, b - 2, 6, 5); x.beginPath(); x.moveTo(a - 5, b - 8); x.lineTo(a - 5, b - 12); x.lineTo(a + 5, b - 12); x.lineTo(a + 5, b - 8); x.stroke(); } }
  function znacznikImprezy(x, W, im, g, w, puls) {
    if (im.typ === 'wyscig') { var k = im.pkt[g.pid] || 0; if (k < 4 && w(im.trasa[k].x, im.trasa[k].y, 90)) kolko(x, im.trasa[k].x, im.trasa[k].y, 76 + puls, '#ffd23a'); return; }
    if (im.typ === 'skok' && !im.f) { kolko(x, im.x, im.y, 74 + puls, '#ffd23a'); x.strokeStyle = '#6fdc6a'; x.lineWidth = 9; x.beginPath(); x.arc(im.x, im.y, 60, -PI / 2, -PI / 2 + im.sejf * 2 * PI); x.stroke(); }
    if ((im.typ === 'walizka' || im.typ === 'skok' && im.f) && !im.kto && w(im.x, im.y, 60)) { kolko(x, im.x, im.y, 30 + puls, '#ffd23a'); worek(x, im.x, im.y, im.typ); }
  }
  function znakStrefy(x, s, puls) { var y = s.y - 26 + puls * 0.6; x.lineWidth = 3; x.strokeStyle = K; x.fillStyle = IKST[s.typ][0]; kolo(x, s.x, y, 19); x.fill(); x.stroke(); x.fillStyle = K; x.textAlign = 'center'; if (s.typ === 'lakiernia') { x.fillRect(s.x - 3, y - 2, 6, 13); x.fillStyle = '#fff'; x.fillRect(s.x - 9, y - 11, 18, 9); x.strokeRect(s.x - 9, y - 11, 18, 9); } else { x.font = '17px Paytone,sans-serif'; x.fillText('zł', s.x, y + 6); } x.font = '800 15px Figtree,sans-serif'; x.lineWidth = 4; x.strokeText(s.nazwa, s.x, y + 38); x.fillStyle = '#fff'; x.fillText(s.nazwa, s.x, y + 38); }
  /* Przy krawędzi kadru: cel gracza i głowy pozostałych. */
  function strzalki(x, W, g, r, zoom, cx, cy) {
    var m = Math.min(r.w, r.h), sk = Math.max(0.62, Math.min(1, m / 520));
    function naKraw(wx, wy, mar) { var dx = (wx - cx) * zoom, dy = (wy - cy) * zoom, hx = r.w / 2 - mar, hy = r.h / 2 - mar, k = Math.max(Math.abs(dx) / hx, Math.abs(dy) / hy); return k <= 1 ? null : { x: r.x + r.w / 2 + dx / k, y: r.y + r.h / 2 + dy / k, a: Math.atan2(dy, dx) }; }
    W.gracze.forEach(function (q) { if (q === g || q.stan === 'nie') return; var p = naKraw(q.x, q.y, 22 * sk); if (!p) return; var gl = glowa(q.postac); x.fillStyle = q.kolor; x.strokeStyle = K; x.lineWidth = 2.5; kolo(x, p.x, p.y, 15 * sk); x.fill(); x.stroke(); if (gl) x.drawImage(gl, p.x - 13 * sk, p.y - 13 * sk, 26 * sk, 26 * sk); });
    var c = g.cel; if (!c || g.stan === 'nie') return; var p = naKraw(c.x, c.y, 44 * sk); if (!p) return; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = '#ffd23a'; x.strokeStyle = K; x.lineWidth = 3.5; x.scale(sk, sk); x.beginPath(); x.moveTo(20, 0); x.lineTo(-10, -16); x.lineTo(-3, 0); x.lineTo(-10, 16); x.closePath(); x.fill(); x.stroke(); x.restore();
    x.font = '800 ' + Math.round(15 * sk) + 'px Figtree,sans-serif'; x.lineWidth = 4; x.strokeStyle = K; x.fillStyle = '#fff'; var tx = c.t + ' ' + Math.round(Math.hypot(c.x - g.x, c.y - g.y) / 10) + ' m', ku = Math.cos(p.a); x.textAlign = ku > 0.4 ? 'right' : ku < -0.4 ? 'left' : 'center'; var ox = ku > 0.4 ? -22 * sk : ku < -0.4 ? 22 * sk : 0, oy = Math.abs(ku) > 0.4 ? 5 : p.a > 0 ? -22 * sk : 32 * sk; x.strokeText(tx, p.x + ox, p.y + oy); x.fillText(tx, p.x + ox, p.y + oy);
  }

  /* ---------- mapka: osobny kadr na TV i pasek na telefonie ---------- */
  function mapka(szer) {
    var s = szer / P.SZER, c = plotno(szer, P.WYS * s), x = c.getContext('2d'); x.scale(s, s); x.fillStyle = '#4c7f42'; x.fillRect(0, 0, P.SZER, P.WYS);
    P.kwartaly.forEach(function (k) { x.fillStyle = k.typ === 'W' ? '#3f9ec4' : GR[k.typ]; x.fillRect(k.x - 20, k.y - 20, k.x2 - k.x + 40, k.y2 - k.y + 40); }); P.woda.forEach(function (o) { if (o.r) { x.fillStyle = '#3f9ec4'; kolo(x, o.x, o.y, o.r); x.fill(); } });
    x.fillStyle = 'rgba(40,25,50,.42)'; P.budynki.forEach(function (b) { x.fillRect(b.x, b.y, b.w, b.h); }); x.strokeStyle = '#fff6e3'; x.lineWidth = 92; x.lineCap = 'round'; x.beginPath(); P.krawedzie.forEach(function (e) { var a = P.wezly[e[0]], b = P.wezly[e[1]]; x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); }); x.stroke();
    P.strefy.forEach(function (q) { if (q.typ !== 'dziupla' && q.typ !== 'lakiernia') return; x.fillStyle = q.typ === 'dziupla' ? '#ffd23a' : '#ff8ad1'; x.strokeStyle = K; x.lineWidth = 26; kolo(x, q.x, q.y, 84); x.fill(); x.stroke(); }); c.s = s; return c;
  }
  return { kadr: kadr, zapas: zapas, slad: slad, pyl: pyl, krokDrob: krokDrob, napis: napis, mapka: mapka, glowa: glowa, kolo: kolo, noc: function (n) { noc = n; }, wyczysc: function () { drob = []; napisy = []; }, zapomnij: function () { kafle = {}; } };
})();
