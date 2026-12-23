/* Wspólne drobiazgi i liczenie punktów. Bez DOM-u, sprawdza to narzedzia/test-rdzen.mjs. */
var Rdzen = (function () {
  function los(n) { return Math.floor(Math.random() * n); }
  function miks(t) { var a = t.slice(), i, j, x; for (i = a.length - 1; i > 0; i--) { j = los(i + 1); x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function liczba(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0'); }
  function odmiana(n, j, k, w) { if (n === 1) return j; var d = n % 10, s = n % 100; return d >= 2 && d <= 4 && (s < 12 || s > 14) ? k : w; }
  function prosto(s) { return String(s).toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function lev(a, b) {
    var w = [], i, j, p, x; for (j = 0; j <= b.length; j++) w[j] = j;
    for (i = 1; i <= a.length; i++) { p = w[0]; w[0] = i; for (j = 1; j <= b.length; j++) { x = w[j]; w[j] = Math.min(w[j] + 1, w[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = x; } }
    return w[b.length];
  }
  /* Zgadywanie: literówki i brak ogonków przechodzą. 2 = trafione, 1 = blisko, 0 = nie. */
  function trafienie(proba, haslo) {
    var a = prosto(proba), b = prosto(haslo); if (!a) return 0;
    var d = lev(a, b), luz = b.length > 8 ? 2 : b.length > 4 ? 1 : 0;
    if (d <= luz) return 2;
    return d <= luz + 1 && b.length > 4 ? 1 : 0;
  }
  function km(la1, lo1, la2, lo2) {
    var r = Math.PI / 180, a = Math.pow(Math.sin((la2 - la1) * r / 2), 2) + Math.cos(la1 * r) * Math.cos(la2 * r) * Math.pow(Math.sin((lo2 - lo1) * r / 2), 2);
    return 12742 * Math.asin(Math.min(1, Math.sqrt(a)));
  }
  function my(la) { return Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360)) * 180 / Math.PI; }
  function naMape(m, la, lo) { var k = m.szer / (m.ramka[2] - m.ramka[0]); if (lo < m.ramka[0]) lo += 360; return [(lo - m.ramka[0]) * k, (my(m.ramka[3]) - my(la)) * k]; }
  function zMapy(m, x, y) {
    var k = m.szer / (m.ramka[2] - m.ramka[0]), lo = m.ramka[0] + x / k, v = my(m.ramka[3]) - y / k;
    return [(Math.atan(Math.exp(v * Math.PI / 180)) - Math.PI / 4) * 360 / Math.PI, lo > 180 ? lo - 360 : lo];
  }
  var pkt = {
    /* 500 za dobrą odpowiedź + do 500 za tempo */
    quiz: function (ms, limit) { return 500 + Math.round(50 * Math.max(0, 1 - ms / limit)) * 10; },
    pinezka: function (d, mapa) { var s = { polska: 130, europa: 550, swiat: 2200 }[mapa]; return Math.round(100 * Math.exp(-d / s)) * 10; },
    /* miejsce od 0; ex aequo dostaje tyle samo */
    miejsce: function (m) { return [1000, 700, 500, 350, 250, 150][m] || 100; },
    /* ile z 6 par stoi we właściwej kolejności */
    kolejka: function (uklad) { var d = 0, i, j; for (i = 0; i < 4; i++) for (j = i + 1; j < 4; j++) if (uklad[i] < uklad[j]) d++; return d === 6 ? 1000 : [0, 0, 100, 200, 350, 500][d]; }
  };
  /* wartości → miejsca (0 = najlepszy), rosnąco po odległości */
  function miejsca(tab) { return tab.map(function (x) { return tab.filter(function (y) { return y < x; }).length; }); }
  var DL = { krotka: 'QMMQM', srednia: 'QMMQMMQM', dluga: 'QMMQMMQMMQMM' };
  function program(dl, gry) {
    var pula = [], ost = null;
    return DL[dl].split('').map(function (z) {
      if (z === 'Q' || !gry.length) return 'pytania';
      if (!pula.length) { pula = miks(gry); if (pula.length > 1 && pula[pula.length - 1] === ost) pula.reverse(); }
      return ost = pula.pop();
    }).concat('final');
  }
  return { los: los, miks: miks, esc: esc, liczba: liczba, odmiana: odmiana, prosto: prosto, lev: lev, trafienie: trafienie, km: km, naMape: naMape, zMapy: zMapy, pkt: pkt, miejsca: miejsca, program: program };
})();
if (typeof module !== 'undefined') module.exports = Rdzen;
