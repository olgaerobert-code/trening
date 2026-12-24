/* Rywale z komputera w trybie rywalizacji. Sama symulacja, bez obrazu (test: narzedzia/test-swiat.mjs rywale).
   Rywal to zwykły gracz świata (W.gracze) z polem komp. Kradnie auta i wozi je do dziupli, bije się o walizkę i bank,
   kupuje biznesy, ucieka policji, czasem kogoś zaczepi. Każdy ma swoją klasę: do jakiej części kasy najbogatszego
   człowieka się rozpędza. Kto wyprzedza swój plan, robi dłuższe przerwy i jeździ wolniej, kto zostaje w tyle, przyspiesza. */
var Rywale = (function () {
  var P = Plan, PI = Math.PI;
  function los(a, b) { return a + Math.random() * (b - a); }
  function jeden(t) { return t[Math.floor(Math.random() * t.length)]; }
  function kat(a) { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; }
  function ogr(x, a, b) { return x < a ? a : x > b ? b : x; }
  function odl(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

  /* ---------- z podwórka na ulicę ---------- */
  function ciasno(x, y, r) { if (P.wBudynku(x, y, r) || P.mokro(x, y)) return true; var d = P.blisko(x, y).d, i, q; for (i = 0; i < d.length; i++) { q = r + (d[i].cienkie ? 1 : 5); if (Math.abs(d[i].x - x) < q && Math.hypot(d[i].x - x, d[i].y - y) < q) return true; } return false; }
  function czysto(x1, y1, x2, y2, r) { var n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 9), i; for (i = 1; i <= n; i++) if (ciasno(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, r)) return false; return true; }
  function naJezdni(x, y) { if (!P.naUlicy(x, y)) return false; var w = P.wjazd(x, y); return Math.hypot(w.x - x, w.y - y) < 58; }
  /* Droga między budynkami po kratkach, aż do jezdni albo do punktu c. Punkty z trzecim polem trzeba przejechać dokładnie. */
  function doUlicy(x, y, r, c) {
    if (naJezdni(x, y)) return []; var K = 22, N = 45, S = 22, od = {}, kol = [[S, S]], i, j, m, kon = null; od[S * N + S] = -1;
    for (i = 0; i < kol.length && kon === null; i++) for (j = 0; j < 8; j++) {
      var a = j * PI / 4, u = kol[i][0] + Math.round(Math.cos(a)), v = kol[i][1] + Math.round(Math.sin(a)), X = x + (u - S) * K, Y = y + (v - S) * K, rr = i ? r : r * 0.5; m = v * N + u; if (u < 0 || v < 0 || u >= N || v >= N || od[m] !== undefined) continue;
      if (ciasno(X, Y, rr) || j % 2 && ciasno(X - Math.cos(a) * K * 0.7, Y - Math.sin(a) * K * 0.7, rr)) continue; od[m] = kol[i][1] * N + kol[i][0]; kol.push([u, v]); if (c && Math.hypot(X - c.x, Y - c.y) < K || naJezdni(X, Y)) { kon = m; break; }
    }
    if (kon === null) return []; var t = [], w = [], o = [x, y]; for (m = kon; m !== -1; m = od[m]) t.unshift([x + (m % N - S) * K, y + (Math.floor(m / N) - S) * K, 1]);
    for (i = 1; i < t.length; i++) if (i === t.length - 1 || !czysto(o[0], o[1], t[i + 1][0], t[i + 1][1], r * 0.9)) { w.push(t[i]); o = t[i]; } w.cel = !!c && Math.hypot(o[0] - c.x, o[1] - c.y) < K * 1.2; return w;
  }

  /* o.lista: [{ postac, nick, kasa, st, biznesy }] */
  function start(W, o) {
    var lito = {}, R = { gumka: 0, lud: {} }, KLASY = [1.04, 0.84, 0.62], od = Math.floor(los(0, 3)); // lito: do kiedy dać komuś spokój; lud: gdzie człowiek był i czym jechał
    o.lista.forEach(function (q, i) {
      var g = W.dodaj(Object.assign({}, q.slad, { pid: 'komp' + i, nick: q.nick, postac: q.postac, kasa: q.kasa || 0, st: q.st || {}, stroj: q.stroj || q.slad && q.slad.stroj || 0, komp: { odw: los(0.25, 1), klasa: (o.lista.length > 1 ? KLASY[(i + od) % 3] : los(0.88, 1.08)) * los(0.92, 1.08), zapal: 1, wr: '', wrDo: 0, spok: W.t + los(35, 60), plan: 0, odp: W.t + los(0, 2.5), k: 0, tr: null, trT: 0, stoi: 0, cof: 0, razy: 0, ser: 0, bok: 1, om: 0, strach: 0, bylT: 0, hpA: 0, zlyT: -99, spokW: 0, trab: 0, prob: 0, nie: [], sklepT: W.t + los(40, 90) } }));
      g.bezZlec = 1; g.bot = false;
    });
    W.naKrok = function (dt) { gumka(); W.gracze.forEach(function (g) { if (g.komp) zyj(g, g.komp, dt); }); };

    function ludzie() { return W.gracze.filter(function (g) { return !g.komp; }); }
    function najLudzi(x, y) { var d = 1e9; W.gracze.forEach(function (g) { if (!g.komp) d = Math.min(d, Math.hypot(g.x - x, g.y - y)); }); return d; }
    /* kasa razem z tym, co przyniosą jeszcze biznesy (zwracają się w 190 s) */
    function majatek(g) { var k = g.kasa, u = Math.min(1, W.zostalo / 190); Object.keys(W.biznes).forEach(function (n) { if (W.biznes[n] === g.pid) k += P.strefy[n].cena * u; }); return k; }
    /* Zapał: 1.2, gdy rywal jest wyraźnie za planem, 0.6 równo z planem, 0, gdy ma o trzecią część więcej, niż powinien. Plan rośnie też, gdy człowiek stoi. */
    function gumka() {
      if (W.t < R.gumka) return; R.gumka = W.t + 1; if (R.od === undefined) R.od = W.t; var naj = (W.t - R.od) * 2;
      ludzie().forEach(function (g) { var m = R.lud[g.pid] || (R.lud[g.pid] = { x: 0, y: 0, t: W.t, woz: null, wozT: 0 }); naj = Math.max(naj, majatek(g)); if (Math.hypot(m.x - g.x, m.y - g.y) > 40) { m.x = g.x; m.y = g.y; m.t = W.t; } if (g.auto) { m.woz = g.auto; m.wozT = W.t; } });
      W.gracze.forEach(function (g) { if (g.komp) g.komp.zapal = ogr(0.6 - ((majatek(g) + 260) / (naj * g.komp.klasa + 260) - 1) * 2, 0, 1.2); });
    }

    /* ---------- jeden rywal ---------- */
    function zyj(g, b, dt) {
      g.atak = 0; g.k = [0, 0]; g.gaz = g.ham = g.kier = g.reczny = 0; g.klakson = g.auto && W.t < b.trab ? 1 : 0; g.bot = false; if (g.stan !== 'ok') { b.tr = null; b.auto = null; b.wr = ''; b.cel = b.tu = null; b.strach = 0; return; }
      if (W.t > b.plan) { b.plan = W.t + 0.3; mysl(g, b); if (g.stan !== 'ok') return; }
      var wr = b.wr && W.gracz(b.wr);
      if (g.auto) { if (b.cel) prowadz(g, b, b.cel, dt); else g.ham = W.jazda(g.auto) > 20 ? 0.6 : 0; if (wr || b.strz) strzelaj(g, b, wr || b.strz, dt); }
      else if (wr) walcz(g, b, wr, dt); else if (b.cel) idz(g, b, b.cel, dt); else g.patrzy = g.a;
    }
    function cel(b, x, y, o) { var c = o || {}; c.x = x; c.y = y; if (!b.cel || Math.hypot(b.cel.x - x, b.cel.y - y) > 90) b.tr = null; b.cel = c; }

    function mysl(g, b) {
      var im = W.impreza, c = g.auto, wr, q; b.strz = null;
      if (im !== b.im) { b.im = im; b.gra = !!im && Math.random() < 0.1 + 0.85 * Math.min(1, b.zapal); if (b.gra) b.odp = 0; }
      if (c) b.moje = c; else if (b.moje) { q = b.moje.kto; b.moje = null; if (q && q !== g && !b.wr && g.hp > 40 && Math.random() < 0.3 + b.odw * 0.6) { b.wr = q.pid; b.wrDo = W.t + los(5, 9); } } // ktoś zabrał mu auto
      oddaj(g, b, c); wr = b.wr && W.gracz(b.wr);
      if (wr && (wr.stan === 'nie' || W.t > b.wrDo || odl(wr, g) > 460 || g.hp < 25 || litosc(g, wr, im))) { lito[wr.pid] = W.t + (wr.stan === 'nie' ? 90 : 60); if (g.hp < 25 && wr.stan !== 'nie') boiSie(b, b.wr); b.wr = ''; wr = null; b.spok = W.t + los(25, 55); b.spokW = W.t + los(7, 13); }
      if (!wr) zaczep(g, b, im);
      if (c && (c.pali || c.wrak || c.hp < c.T.hp * 0.15)) { skresl(b, c); if (W.jazda(c) < 150) W.akcja(g); else g.ham = 1; b.auto = null; b.cel = null; return; }
      if (b.wr && !c) return; // walczy pieszo
      if (W.t < b.strach && !c) { var kto = W.gracz(b.przed); if (kto && kto.stan !== 'nie' && odl(kto, g) < 420) return zwiewaj(g, b, kto); b.strach = 0; }
      if (W.t < b.odp && !g.gw && !b.wr) { odpoczynek(g, b); return; } if (b.lokal && W.t > b.lokalT) b.lokal = null;

      if (utknal(g, b, c, im)) return;
      if (!c) { // pieszo: najpierw to, co blisko, potem auto
        var gc = b.gra && g.cel; if (gc && odl(gc, g) < 330) { cel(b, gc.x, gc.y, { r: im && im.typ === 'skok' && !im.f ? 40 : im && (im.kto && im.kto !== g.pid || im.typ === 'list') ? 95 : 4 }); if (im && im.typ === 'deszcz') monety(g, b); else if (b.cel.r === 95 && odl(gc, g) < 130 && Math.random() < 0.12) b.gra = false; return; }
        if (b.lokal) { if (odl(b.lokal, g) < 420) { cel(b, b.lokal.x, b.lokal.y, { r: 6 }); if (g.przy === b.lokal) zalatw(g, b); return; } }
        if (!g.gw && !b.auto) { var s = skrzynka(g); if (s) return cel(b, s.x, s.y, { r: 2 }); } return poAuto(g, b);
      }
      b.auto = null; if (b.gra && im && im.typ === 'konwoj') { var k = W.auta.filter(function (q) { return q.id === im.woz; })[0]; if (k && odl(k, g) < 270) b.strz = k; }
      // odważny goni napastnika autem i strzela przez okno, przejeżdżając obok
      wr = b.wr && W.gracz(b.wr); if (wr && b.odw > 0.55 && !b.gra && !g.gw) { var a = Math.atan2(wr.y - g.y, wr.x - g.x); return cel(b, wr.x - Math.sin(a) * 48 * b.bok, wr.y + Math.cos(a) * 48 * b.bok, { r: 5, ruch: 1 }); }
      if (b.lokal) { if (b.lokal.typ === 'biznes' && (W.biznes[b.lokal.n] === g.pid || g.kasa < W.cenaBiznesu(b.lokal))) b.lokal = null; else { if (odl(b.lokal, g) < 150 && W.jazda(c) < 90) W.akcja(g); cel(b, b.lokal.x, b.lokal.y + 40, { r: 90, stan: 1 }); return; } }
      if (im && im.kto === g.pid && im.typ === 'walizka') return uciekaj(g, b);
      if (im && im.typ === 'list' && im.kogo === g.pid) return uciekaj(g, b);
      if (b.gra && im && im.typ === 'demolka') return demolka(g, b);
      if (b.gra && im && im.typ === 'deszcz' && Math.hypot(im.x - g.x, im.y - g.y) < 260) { monety(g, b); if (b.cel) return; }
      var d = W.strefa('dziupla', g), l; if (im && im.kto === g.pid && g.cel) return cel(b, g.cel.x, g.cel.y, { r: 6 }); // worek z banku: do dziupli, choćby z gwiazdkami
      if (g.gw > 1 || g.gw && !(b.gra && im)) { l = W.strefa('lakiernia', g); return cel(b, l.x, l.y, { r: 30, stan: 1 }); } // policja na karku: pełny gaz do lakierni
      // do wydarzenia, chyba że dziupla jest dużo bliżej: wtedy najpierw sprzedaje auto
      if (b.gra && g.cel && g.cel.t !== 'Dziupla' && g.cel.t !== 'Znacznik' && !(c.T.cena && !g.gw && /walizka|konwoj|list/.test(im && im.typ) && odl(d, g) < odl(g.cel, g) * 0.6)) return cel(b, g.cel.x, g.cel.y, { r: im && im.typ === 'skok' && !im.f ? 40 : 6, ruch: g.cel.ruch, stan: im && im.typ === 'skok' && !im.f ? 1 : 0 });
      if (!c.T.cena) { W.akcja(g); return; }
      zakupy(g, b); if (b.lokal) return; if (b.zapal < (W.final ? 0.45 : 0.12)) return wozSie(g, b); cel(b, d.x, d.y, { r: 30, stan: 1 });
    }
    /* po sprzedaży auta chwila oddechu, tym dłuższa, im większa przewaga: spacer chodnikiem, z dala od podjazdu */
    function odpoczynek(g, b) {
      b.tu = null; if (g.auto) { b.cel = null; return; }
      if (!b.spacer || odl(b.spacer, g) < 24 || W.t > b.spacerT) {
        var q = P.kwartal(g.x, g.y), i, x, y, s; b.spacer = null; for (i = 0; i < 20 && q && !b.spacer; i++) { s = Math.random(); x = i % 2 ? q.x - 13 + s * (q.x2 - q.x + 26) : i % 4 ? q.x2 + 13 : q.x - 13; y = i % 2 ? (i % 4 === 1 ? q.y2 + 13 : q.y - 13) : q.y - 13 + s * (q.y2 - q.y + 26); if (Math.hypot(x - g.x, y - g.y) > 90 && Math.hypot(x - g.x, y - g.y) < 420 && !ciasno(x, y, 10) && !P.strefy.some(function (z) { return z.plac && Math.hypot(z.x - x, z.y - y) < 120; })) b.spacer = { x: x, y: y }; }
        if (!b.spacer) b.spacer = { x: g.x, y: g.y }; b.spacerT = W.t + 9;
      }
      cel(b, b.spacer.x, b.spacer.y, { r: 20, wolno: 0.5 });
    }
    function przerwa(b) { b.odp = W.t + Math.pow(1.2 - b.zapal, 1.4) * (W.final ? 50 : 25) + los(0.4, 2.5); b.spacer = null; }
    /* kto ma już dużo więcej, niż powinien, nie sprzedaje, tylko wozi się po mieście, aż go dogonią */
    function wozSie(g, b) { if (!b.woz || W.t > b.wozT || Math.hypot(b.woz.x - g.x, b.woz.y - g.y) < 160) { b.wozT = W.t + 30; for (var i = 0; i < 9; i++) { b.woz = jeden(P.wezly); var d = Math.hypot(b.woz.x - g.x, b.woz.y - g.y); if (b.woz.s.length && d > 500 && d < 2200) break; } } cel(b, b.woz.x, b.woz.y, { r: 120, wolno: 0.8 }); }
    function pilno(g, b) { return g.gw > 0 || W.t < b.strach || W.impreza && (W.impreza.kto === g.pid || W.impreza.kogo === g.pid); }

    /* ---------- skąd wziąć auto ---------- */
    /* auta, które człowiek przed chwilą zostawił albo do którego właśnie biegnie, rywal mu nie podbiera */
    function cudze(c, g) { return W.gracze.some(function (q) { if (q.komp || q.auto || q.stan === 'nie') return false; var m = R.lud[q.pid], d = odl(c, q); return m && m.woz === c && W.t - m.wozT < 30 && d < 500 || d < 130 && d < odl(c, g) + 40; }); }
    function skresl(b, c) { if (c && b.nie.indexOf(c) < 0) { b.nie.unshift(c); if (b.nie.length > 4) b.nie.pop(); } }
    function dobre(c, g, b) { return !c.wrak && !c.tonie && !c.pali && (!c.kto || c.kto === g) && !c.mis && !c.T.woda && !c.T.lata && c.T.cena && c.T.dl < 80 && c.z < 8 && b.nie.indexOf(c) < 0 && !(c.ai && (c.ai.typ === 'poscig' || c.ai.typ === 'trasa')) && !(c.T.pol && b.odw < 0.85) && c.hp > c.T.hp * 0.3; }
    function poAuto(g, b) {
      if (b.auto && (!dobre(b.auto, g, b) || W.auta.indexOf(b.auto) < 0 || odl(b.auto, g) > 900)) b.auto = null; if (b.auto && W.t > b.autoT) { skresl(b, b.auto); b.auto = null; }
      if (!b.auto) { var naj = 0; W.auta.forEach(function (c) { if (!dobre(c, g, b)) return; var d = odl(c, g); if (d > 800) return; var o = (W.cena(c) + 40) * (0.6 + 0.4 * Math.min(1, b.zapal)) / (d + 170 + (W.jazda(c) > 60 ? 330 : 0)); if (o > naj && !cudze(c, g)) { naj = o; b.auto = c; } }); b.autoT = W.t + 16; if (!b.auto) return podstaw(g, b); }
      var n = b.auto, v = W.jazda(n), d = odl(n, g); cel(b, n.x + n.vx * Math.min(1.2, d / 200), n.y + n.vy * Math.min(1.2, d / 200), { r: 3, ruch: 1 }); if (d < n.R + 18 && v < 170) { if (!g.przy) W.akcja(g); if (g.auto) { b.prob = 0; b.auto = null; b.tr = null; } else if (++b.prob > 4) { b.prob = 0; skresl(b, n); b.auto = null; } }
    }
    /* daleko od ludzi miasto jest puste, więc rywal znajduje zaparkowane auto tam, gdzie nikt nie patrzy */
    function podstaw(g, b) {
      var naj = null, d0 = 1e9; P.parking.forEach(function (m) { var d = Math.hypot(m.x - g.x, m.y - g.y); if (d > 40 && d < d0 && najLudzi(m.x, m.y) > 900 && W.wolne(m.x, m.y, 8)) { d0 = d; naj = m; } });
      if (naj && d0 < 1500) { b.auto = W.parkuj(naj); b.autoT = W.t + 10 + d0 / 90; return; } var w = P.wezly[P.najblizszy(g.x, g.y)], h = ludzie()[0]; if (h) cel(b, h.x, h.y, { r: 300 }); else cel(b, w.x, w.y, { r: 40 });
    }
    function skrzynka(g) { var n = null, d0 = g.hp < 55 ? 300 : 150; W.skrzynki.forEach(function (s) { var d = odl(s, g) * (g.hp < 55 && s.co !== 'apteczka' ? 3 : 1); if (!s.zgas && d < d0 && P.widac(g.x, g.y, s.x, s.y)) { d0 = d; n = s; } }); return n; }

    /* ---------- zakupy: biznes albo broń ---------- */
    function zakupy(g, b) {
      if (W.t < b.sklepT || W.impreza && b.gra) return; b.sklepT = W.t + los(30, 60); var s = null, d0 = 1e9, moje = 0; Object.keys(W.biznes).forEach(function (n) { if (W.biznes[n] === g.pid) moje++; });
      if (W.zostalo > 200 && moje < 2 && b.zapal > 0.45) P.strefy.forEach(function (q) { var w = W.biznes[q.n]; if (q.typ !== 'biznes' || w === g.pid || w && !(W.gracz(w) || g).komp && Math.random() > b.odw * 0.4 || W.cenaBiznesu(q) > g.kasa * 0.85) return; var d = odl(q, g) - W.cenaBiznesu(q) * 0.8; if (d < d0) { d0 = d; s = q; } });
      if (!s && g.kasa > 420 && !g.arsenal.groch && !g.arsenal.sikawka && Math.random() < 0.6) s = P.strefy.filter(function (q) { return q.typ === 'bron'; }).sort(function (p, q) { return odl(p, g) - odl(q, g); })[0]; if (s) { b.lokal = s; b.lokalT = W.t + 60; }
    }
    function zalatw(g, b) { var s = b.lokal; b.lokal = null; if (s.typ === 'biznes') W.uSklepu(g, s); else W.kup(g, g.kasa > 620 && Math.random() < 0.5 ? 'groch' : 'sikawka'); przerwa(b); }

    /* ---------- wydarzenia ---------- */
    function monety(g, b) { var n = null, d0 = 420; W.monety.forEach(function (m) { if (W.t - m.t < 0.4) return; var d = odl(m, g); if (d < d0) { d0 = d; n = m; } }); if (n) cel(b, n.x, n.y, { r: 2, ruch: 1, wolno: g.auto ? 0.45 : 1 }); else if (g.auto) b.cel = null; }
    function uciekaj(g, b) { // jak najdalej od innych graczy, zawsze ulicami
      if (b.ucT && W.t < b.ucT && b.cel && odl(b.cel, g) > 160) return; b.ucT = W.t + 9; var naj = null, o0 = -1e9; for (var i = 0; i < 14; i++) { var w = jeden(P.wezly); if (!w.s.length) continue; var d = Math.hypot(w.x - g.x, w.y - g.y), o = d > 500 && d < 2600 ? 300 : -d; W.gracze.forEach(function (q) { if (q !== g && q.stan !== 'nie') o += Math.min(900, Math.hypot(w.x - q.x, w.y - q.y)) * 0.6; }); if (o > o0) { o0 = o; naj = w; } } if (naj) cel(b, naj.x, naj.y, { r: 120 });
    }
    function demolka(g, b) { var n = null, d0 = 700; W.auta.forEach(function (c) { if (c === g.auto || c.wrak || c.tonie || c.T.pol || c.T.woda || c.T.lata || c.kto && !c.kto.komp && c.kto.fory) return; var d = odl(c, g); if (d > 60 && d < d0) { d0 = d; n = c; } }); if (n) cel(b, n.x, n.y, { r: 1, ruch: 1, taran: 1 }); else uciekaj(g, b); }

    /* ---------- bójki ---------- */
    /* rannego człowieka, który już się nie broni, rywal zostawia w spokoju, chyba że ten niesie walizkę albo jest poszukiwany */
    function litosc(g, q, im) { return !q.komp && q.hp < 35 && !(im && (im.kto === q.pid || im.kogo === q.pid)) && !(g.bil === q.pid && W.t - g.bilT < 3); }
    /* Kto oberwał, oddaje albo bierze nogi za pas. Na pierwszą stłuczkę tylko trąbi, złości go dopiero druga. */
    function oddaj(g, b, c) {
      var kto = g.bil && g.bilT > b.bylT ? g.bil : '', q; if (!kto && c && c.bil && c.bil !== g.pid && c.bilT > b.bylT && b.hpA - c.hp > 5) { kto = c.bil; if (kto !== b.zly || W.t - b.zlyT > 12) { b.zly = kto; b.zlyT = b.bylT = W.t; b.trab = W.t + 0.5; kto = ''; } }
      q = kto && kto !== g.pid && W.gracz(kto); b.hpA = c ? c.hp : 0; if (!q || q.stan === 'nie') return;
      b.bylT = W.t + 1; if (b.wr === kto) { b.wrDo = Math.max(b.wrDo, W.t + 4); return; } if (g.hp > 35 && Math.random() < 0.4 + b.odw * 0.5) { b.wr = kto; b.wrDo = W.t + los(6, 11); b.strach = 0; } else { b.wr = ''; boiSie(b, kto); }
    }
    function boiSie(b, kto) { b.strach = W.t + los(4, 7); b.przed = kto; b.odp = 0; b.auto = null; b.kryj = null; }
    function zwiewaj(g, b, od) { // do auta po swojej stronie, a jak go nie ma, za róg
      if (b.auto) return poAuto(g, b); if (b.kryj && odl(b.kryj, g) > 26) return cel(b, b.kryj.x, b.kryj.y, { r: 12, ruch: 1 });
      var a = Math.atan2(g.y - od.y, g.x - od.x), o0 = -1e9, i; W.auta.forEach(function (n) { if (!dobre(n, g, b) || W.jazda(n) > 90) return; var d = odl(n, g); if (d < 240 && (d < 50 || Math.abs(kat(Math.atan2(n.y - g.y, n.x - g.x) - a)) < 1.3) && -d > o0) { o0 = -d; b.auto = n; b.autoT = W.t + 5; } }); if (b.auto) return poAuto(g, b);
      for (i = 0; i < 14; i++) { var k = a + los(-1.4, 1.4), r = los(140, 300), x = g.x + Math.cos(k) * r, y = g.y + Math.sin(k) * r; if (ciasno(x, y, 11)) continue; var o = Math.hypot(x - od.x, y - od.y) + (P.widac(od.x, od.y, x, y) ? 0 : 140); if (o > o0) { o0 = o; b.kryj = { x: x, y: y }; } } if (b.kryj) cel(b, b.kryj.x, b.kryj.y, { r: 12, ruch: 1 });
    }
    /* Zaczepka z własnej woli. Człowieka atakuje najwyżej jeden rywal naraz (o walizkę: dwóch), rzadko, i nigdy kogoś, kto stoi, kupuje albo ledwo żyje. */
    function naKim(q, g) { return W.gracze.filter(function (o) { return o.komp && o !== g && o.komp.wr === q.pid; }).length; }
    function zaczep(g, b, im) {
      var wazny = im && b.gra && g.hp > 45 && W.t > b.spokW && (im.kto || im.typ === 'list' && im.kogo) || ''; if (!wazny && (W.t < b.spok || g.hp < 60 || b.odw < 0.4)) return; var cele = W.gracze.filter(function (q) { return q !== g && q.stan === 'ok' && W.t > q.nietyk && !q.plywa && odl(q, g) < 260; });
      cele = cele.filter(function (q) { if (q.pid === wazny) return q.komp || naKim(q, g) < 2; if (W.t < b.spok || lito[q.pid] > W.t) return false; if (q.komp) return Math.random() < 0.3; var m = R.lud[q.pid]; if (q.fory && Math.random() < 0.7 || q.hp < 45 || q.przy || m && W.t - m.t > 12) return false; return !naKim(q, g); });
      var c = cele.filter(function (q) { return q.pid === wazny; })[0] || cele[0]; if (!c || !P.widac(g.x, g.y, c.x, c.y)) return; if (c.pid !== wazny && Math.random() > 0.05 + b.odw * 0.12) return; b.wr = c.pid; b.wrDo = W.t + los(5, 9); lito[c.pid] = W.t + los(60, 100);
    }
    function wezBron(g, d) { var a = g.arsenal, t = d < 40 && a.kij ? ['kij'] : d < 170 ? ['groch', 'sikawka', 'mlynek', 'korek', 'kij'] : ['mlynek', 'sikawka', 'korek', 'wiatr', 'groch', 'kij']; for (var i = 0; i < t.length; i++) if (a[t[i]] > 0) { if (g.bron !== t[i]) W.wezBron(g, t[i]); return; } if (g.bron !== 'piesc') W.wezBron(g, 'piesc'); }
    function seria(b, dt) { b.ser -= dt; if (b.ser < -los(0.5, 1.3)) b.ser = los(0.35, 1); return b.ser > 0; } // strzela seriami, z przerwami
    function strzelaj(g, b, wr, dt) { var d = odl(wr, g); wezBron(g, d); g.patrzy = Math.atan2(wr.y - g.y, wr.x - g.x); if (Swiat.BRON[g.bron].wrecz || d > 330) return; if (seria(b, dt)) g.atak = 1; }
    function walcz(g, b, wr, dt) {
      var d = odl(wr, g), a = Math.atan2(wr.y - g.y, wr.x - g.x), B; wezBron(g, d); B = Swiat.BRON[g.bron]; g.patrzy = a; b.widT = (b.widT || 0) - dt; if (b.widT <= 0) { b.widT = 0.35; b.wid = P.widac(g.x, g.y, wr.x, wr.y); }
      if (!b.wid) { idz(g, b, { x: wr.x, y: wr.y, r: 10, ruch: 1 }, dt); return; } b.bokT = (b.bokT || 0) - dt; if (b.bokT <= 0) { b.bokT = los(0.8, 2); b.bok = Math.random() < 0.5 ? -1 : 1; }
      var bl = B.wrecz ? 14 : 105, dal = B.wrecz ? 20 : 190, p = d > dal ? 1 : d < bl ? -0.7 : 0.1, q = B.wrecz ? 0 : 0.55 * b.bok; g.k = [Math.cos(a) * p - Math.sin(a) * q, Math.sin(a) * p + Math.cos(a) * q]; if (B.wrecz ? d < B.zas : d < 300 && seria(b, dt)) g.atak = 1;
    }

    /* ---------- ruch ---------- */
    /* Punkty trasy: między budynkami na ulicę, ulicami, a na końcu znów między budynkami. Kto już jest na ulicy, pomija jej najbliższy punkt. */
    function trasa(g, b, c) {
      if (b.tr && W.t < b.trT) return; var r = g.auto ? 14 : 10, s = doUlicy(g.x, g.y, r, c), t; b.trT = W.t + (c.ruch ? 2 : 6); b.k = 1; if (s.cel) { b.tr = [[g.x, g.y, 1]].concat(s, [[c.x, c.y, 1]]); return; }
      var e = doUlicy(c.x, c.y, r), p = s.length ? s[s.length - 1] : [g.x, g.y], q = e.length ? e[e.length - 1] : [c.x, c.y]; t = P.droga(p[0], p[1], q[0], q[1]);
      if (s.length) t = [[g.x, g.y, 1]].concat(s, t.slice(2)); else if (t.length > 2 && Math.hypot(t[1][0] - g.x, t[1][1] - g.y) < 85) b.k = 2; if (e.length) { t.pop(); t = t.concat(e.slice().reverse(), [[c.x, c.y, 1]]); } b.tr = t;
    }
    function pas(b, bok) { // cel na prawym pasie bieżącego odcinka; między budynkami dokładnie w punkcie
      var t = b.tr, z = t[b.k], p = t[b.k - 1], dx = z[0] - p[0], dy = z[1] - p[1], h = Math.hypot(dx, dy) || 1, o = z[2] ? 0 : bok; return { x: z[0] - dy / h * o, y: z[1] + dx / h * o, ux: dx / h, uy: dy / h, px: p[0] - dy / h * o, py: p[1] + dx / h * o, dl: h, dok: z[2] || 0 };
    }
    function idz(g, b, c, dt) {
      var d = odl(c, g), tx = c.x, ty = c.y, h; if (d < (c.r || 5)) { g.patrzy = g.a; b.stoi = 0; return; } b.pwT = (b.pwT || 0) - dt; if (b.pwT <= 0) { b.pwT = 0.4; b.prosto = d < 30 || P.widac(g.x, g.y, c.x, c.y); }
      if (!b.prosto) { trasa(g, b, c); if (b.k < b.tr.length - 1) { var p = pas(b, 62); if (Math.hypot(p.x - g.x, p.y - g.y) < (p.dok ? 14 : 50)) { b.k++; if (b.k < b.tr.length - 1) p = pas(b, 62); } if (b.k < b.tr.length - 1) { tx = p.x; ty = p.y; } } }
      h = Math.hypot(tx - g.x, ty - g.y) || 1; var m = (c.wolno || 1) * (d < 24 && !c.ruch ? 0.6 : 1); g.k = [(tx - g.x) / h * m, (ty - g.y) / h * m]; if (b.bokiem > 0) { b.bokiem -= dt; var x = g.k[0], y = g.k[1], a = b.bok * 1.5; g.k = [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; } g.patrzy = Math.atan2(g.k[1], g.k[0]);
      if (Math.hypot(g.vx, g.vy) < 16 * m) { b.stoi += dt; if (b.stoi > 0.7) { b.stoi = 0; b.bokiem = los(0.3, 0.8); b.bok = Math.random() < 0.5 ? -1 : 1; b.tr = null; b.razy++; if (Math.random() < 0.5) W.skok(g); if (b.razy > 7) przenies(g, b); } } else { b.stoi = 0; if (b.razy > 0) b.razy = Math.max(0, b.razy - dt * 0.4); }
    }
    function prowadz(g, b, c, dt) {
      var a = g.auto, v = a.vf, d = odl(c, a), tx = c.x, ty = c.y, vc = a.T.v * (pilno(g, b) ? 0.98 : 0.68 + 0.25 * Math.min(1, b.zapal)) * (c.wolno || 1), ost = d;
      if (d < (c.r || 5)) { if (c.stan) { g.ham = v > 15 ? 1 : 0; return; } } b.pwT = (b.pwT || 0) - dt; if (b.pwT <= 0) { b.pwT = 0.4; b.prosto = d < 60 || d < 300 && czysto(a.x, a.y, c.x, c.y, 11); }
      if (!b.prosto) {
        trasa(g, b, c); var n = b.tr.length - 1; if (b.k < n) { // jedzie prawym pasem, patrzy kawałek przed maskę, przed zakrętem zwalnia
          var p = pas(b, 30), s = (a.x - p.px) * p.ux + (a.y - p.py) * p.uy, zost = p.dl - s, nt = b.tr[b.k + 1], za = Math.abs(kat(Math.atan2(nt[1] - b.tr[b.k][1], nt[0] - b.tr[b.k][0]) - Math.atan2(p.uy, p.ux))); if (zost < (p.dok ? 16 + Math.max(0, v) * 0.12 : za > 0.6 ? 62 : 90)) { b.k++; if (b.k < n) { p = pas(b, 30); s = (a.x - p.px) * p.ux + (a.y - p.py) * p.uy; zost = p.dl - s; za = 0; } }
          if (b.k < n) { var ap = Math.min(p.dl, Math.max(0, s) + (p.dok ? 26 + Math.abs(v) * 0.14 : 80 + Math.abs(v) * 0.3)); tx = p.px + p.ux * ap; ty = p.py + p.uy * ap; if (p.dok) vc = Math.min(vc, 120); else if (za > 0.6) vc = Math.min(vc, 135 + Math.max(0, zost - 60) * 0.95); } ost = 1e3;
        }
      }
      var kt = kat(Math.atan2(ty - a.y, tx - a.x) - a.a); b.prT = (b.prT || 0) - 1; if (b.prT <= 0) { b.prT = 4; b.woda = v > 60 && P.mokro(a.x + a.vx * 0.42, a.y + a.vy * 0.42); if (v > -10 && v < 90 && !(b.cof > 0) && P.mokro(a.x + Math.cos(a.a) * (a.r + 24), a.y + Math.sin(a.a) * (a.r + 24))) { b.cof = 0.8; b.bok = kt > 0 ? -1 : 1; } b.pr = c.taran ? 0 : W.przeszkoda(a, 50 + Math.abs(v) * 0.38); if (b.pr > 0.08 && !b.om) b.om = Math.random() < 0.65 ? -0.5 : 0.5; if (b.pr <= 0.02) b.om = 0; }
      if (b.pr > 0.08 && Math.abs(kt) < 0.8) { kt += b.om; vc *= 1 - 0.55 * b.pr; } if (c.stan) vc = Math.min(vc, 60 + Math.max(0, ost - (c.r || 0) * 0.5) * 1.15); else if (!c.taran && !c.ruch) vc = Math.min(vc, 110 + ost * 1.3);
      if (b.cof > 0) { b.cof -= dt; g.ham = 1; g.kier = b.bok; if (b.cof <= 0) b.tr = null; return; }
      if (Math.abs(kt) > 2.3 && v < 60) { g.ham = 1; g.kier = kt > 0 ? -1 : 1; } else { g.kier = ogr(kt * 2.3, -1, 1); if (Math.abs(kt) > 0.9) vc = Math.min(vc, 130); else if (Math.abs(kt) > 0.45) vc = Math.min(vc, 230); if (b.woda && v > 50) g.ham = 1; else if (v < vc) g.gaz = 1; else if (v > vc + 30) g.ham = ogr((v - vc) / 110, 0.25, 1); }
      if (Math.abs(v) < 14) { b.stoi += dt; if (b.stoi > 1.1) { b.stoi = 0; b.razy++; b.cof = los(0.6, 1.2); b.bok = los(-1, 1); b.tr = null; if (b.razy > 4) { skresl(b, a); b.razy = 0; W.akcja(g); } } } else { b.stoi = Math.max(0, b.stoi - dt); if (v > 110) b.razy = 0; }
    }
    /* kto od 9 s kręci się w miejscu, zmienia auto albo drogę, a jak i to nie pomaga, wraca na ulicę */
    function utknal(g, b, c, im) {
      if (!b.tu || odl(b.tu, g) > 60 || b.wr || im && im.typ === 'skok' && !im.f && Math.hypot(im.x - g.x, im.y - g.y) < 90) { b.tu = { x: g.x, y: g.y }; b.tuT = W.t; b.tuN = 0; return false; }
      if (W.t - b.tuT < 9) return false; b.tuT = W.t - 5; b.tuN++; b.tr = null; b.lokal = null; if (c) { if (W.jazda(c) > 150) return false; skresl(b, c); W.akcja(g); } else { skresl(b, b.auto); b.auto = null; if (b.tuN > 2) przenies(g, b); } return !g.auto;
    }
    /* zakleszczony tam, gdzie nikt nie widzi, wraca na ulicę */
    function przenies(g, b) { b.razy = 0; b.auto = null; if (najLudzi(g.x, g.y) < 700) return; var w = P.wjazd(g.x, g.y); g.x = w.x + los(-20, 20); g.y = w.y + los(-20, 20); g.z = g.zg = 0; }

    W.naSprzedaz = function (g) { if (g.komp) { przerwa(g.komp); g.komp.auto = null; g.komp.cel = null; } };
    return R;
  }
  return { start: start };
})();
if (typeof module !== 'undefined') module.exports = Rywale;
