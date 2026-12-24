/* Ekipa Krzywogrodu: wygląd modeli 3D i portrety do poczekalni, HUD-u i telefonu.
   Portret to plakat: płaskie plamy światła i cienia na jaskrawym tle. viewBox 100×100. */
var Postacie = (function () {
  var K = '#14121c';
  /* n: imię, ksywa; k: koszula, s: spodnie, c: cera, w: włosy, f: fryz, sz: szerokość sylwetki, t: tło plakatu, br: zarost, ok: okulary, kol: kolczyki */
  var P = {
    seba: { n: 'Seba', o: 'mistrz ławki', k: '#2456c9', s: '#1b2030', c: '#e8b08c', w: '#6b4a2a', f: 'krotkie', sz: 1.05, t: '#ffb02e', pas: '#ffffff' },
    grazka: { n: 'Grażka', o: 'królowa bazaru', k: '#c2185b', s: '#33304a', c: '#f0bf9c', w: '#a83232', f: 'kok', sz: 1.05, t: '#1fb5a8', kol: 1 },
    mirek: { n: 'Mirek', o: 'niemiecki pasek, płakał', k: '#4a6b3a', s: '#3a3f4f', c: '#dba07a', w: '#3a2a20', f: 'czapka', cz: '#c8372a', sz: 1.12, t: '#f5e1b8', br: 'wasy' },
    dzesi: { n: 'Dżesi', o: 'tipsy ze stali', k: '#ff6fb0', s: '#f4f1ea', c: '#d99a6c', w: '#f0d27a', f: 'dlugie', sz: 0.92, t: '#5b2d8a', kol: 1 },
    rychu: { n: 'Rychu', o: 'zna kogoś, kto zna', k: '#14141c', s: '#2b2b38', c: '#e2a783', w: '#8a8a92', f: 'lysy', sz: 1.15, t: '#e0401a', br: 'broda', ok: 1 },
    jadzia: { n: 'Jadzia', o: 'pierwsza w kolejce', k: '#7a4fa3', s: '#4a3f5a', c: '#f2cdb0', w: '#dcdce4', f: 'beret', cz: '#2f8a5a', sz: 1.05, t: '#ffb02e', ok: 1 },
    kuba: { n: 'Kuba', o: 'wieczny student', k: '#e0a92c', s: '#2b4a6b', c: '#e9b896', w: '#4a2f1a', f: 'afro', sz: 0.95, t: '#2b6ca3', ok: 1 },
    aneta: { n: 'Aneta', o: 'szybsza od radaru', k: '#d9d5cb', s: '#1f2430', c: '#8a5a3c', w: '#1b1420', f: 'dlugie', sz: 0.95, t: '#e0401a', kol: 1 },
    tadek: { n: 'Tadek', o: 'legenda działek', k: '#8f5a2b', s: '#4a5a3d', c: '#dea07c', w: '#b8b4a8', f: 'kapelusz', cz: '#d8c08c', sz: 1.1, t: '#6fa84a', br: 'wasy' },
    nela: { n: 'Nela', o: 'gra na basie', k: '#1f1f2a', s: '#5a1f3a', c: '#f3cdb4', w: '#38d6c4', f: 'irokez', sz: 0.92, t: '#c2185b', kol: 1 },
    marian: { n: 'Marian', o: 'majster od wszystkiego', k: '#f07a1a', s: '#2b4a6b', c: '#d8946c', w: '#5a3a22', f: 'kask', cz: '#f5c21a', sz: 1.12, t: '#8fb8d8', br: 'broda' },
    lena: { n: 'Lena', o: 'była w drifcie', k: '#e8e4da', s: '#c8372a', c: '#c98a5e', w: '#241a2a', f: 'kok', sz: 0.92, t: '#1c7f86', kol: 1 }
  };
  /* osoby z fabuły: tylko portret, gdy dzwonią (gracz ich nie wybiera); barwy jak ich modele w misje.js */
  var F = {
    kasia: { n: 'Kasia', k: '#ffd23a', s: '#2f7fb8', c: '#f0c0a0', w: '#d8482a', f: 'afro', sz: 1, t: '#7a2fa0', kol: 1, krz: 1 }, // krz: na każdym portrecie krzyczy
    halina: { n: 'Babcia Halina', k: '#e58ab8', s: '#6a4a7a', c: '#f0c8aa', w: '#dedee6', f: 'kok', sz: 1.12, t: '#1fb5a8', ok: 1, kol: 1 },
    zdzich: { n: 'Zdzich', k: '#e0701a', s: '#2c4a6e', c: '#d99a70', w: '#5a3a22', f: 'czapka', cz: '#2c4a6e', sz: 1.15, t: '#f5c21a', br: 'broda' },
    mietek: { n: 'Wujek Mietek', k: '#f4f1ea', s: '#3a3d46', c: '#e0a27a', w: '#3a2a20', f: 'czapka', cz: '#c8372a', sz: 1.25, t: '#6fa84a', br: 'wasy' },
    siwy: { n: 'Siwy z Radia', k: '#2a6f8f', s: '#1c1d22', c: '#e8b48c', w: '#c9ccd4', f: 'dlugie', sz: 0.98, t: '#5b2d8a', br: 'broda', ok: 1 },
    prezes: { n: 'Prezes Krzywy', k: '#23242e', s: '#23242e', c: '#e2a783', w: '#3a2a20', f: 'lysy', sz: 1.22, t: '#d9d5cb', br: 'wasy' }
  };
  /* ubrania ze sklepu: [koszula, spodnie, nazwa] */
  var STROJE = [null, ['#1f2430', '#1f2430', 'Garnitur prezesa'], ['#ff7a1a', '#3a4a5a', 'Kamizelka drogowca'], ['#c8372a', '#c8372a', 'Dres z bazaru'], ['#f4f1ea', '#f4f1ea', 'Strój kucharza'], ['#4a5a3d', '#5a5238', 'Moro'], ['#8fd0e8', '#8fd0e8', 'Szlafrok'], ['#17a08a', '#e8dcc0', 'Koszula hawajska']];
  function daj(id) { return P[id] || F[id] || P.seba; }
  function cien(h, m) { var v = parseInt(h.slice(1), 16), f = function (q) { return Math.max(0, Math.min(255, Math.round(m > 0 ? q + (255 - q) * m : q * (1 + m)))); }; return 'rgb(' + f(v >> 16) + ',' + f(v >> 8 & 255) + ',' + f(v & 255) + ')'; }
  function d(p, f, o) { return '<path d="' + p + '" fill="' + f + '"' + (o || '') + '/>'; }
  function lin(p, w, k) { return '<path d="' + p + '" fill="none" stroke="' + (k || K) + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }

  function wlosyTyl(q) {
    var c = q.w, z = cien(c, -0.35);
    if (q.f === 'dlugie') return d('M27 44C23 18 38 10 51 10s27 9 24 35c-1 14 5 25 3 34H60L40 80H24c-3-10 4-22 3-36z', z);
    if (q.f === 'afro') return d('M18 40C12 24 26 6 40 9 50 0 68 4 72 13c13 3 16 20 9 28 3 9-4 17-11 17H30c-9 0-15-9-12-18z', z);
    if (q.f === 'kok') return d('M37 12c0-8 7-11 14-11s13 4 13 11-6 10-13 10-14-3-14-10z', z);
    return '';
  }
  function wlosyPrzod(q) {
    var c = q.w, z = cien(c, -0.35), j = cien(c, 0.28), h = q.cz, hz = h && cien(h, -0.35);
    switch (q.f) {
      case 'krotkie': return d('M29 40c-3-19 7-27 22-27s25 8 22 27l-4 3-3-14c-10 3-22 1-30-3l-3 16z', c) + d('M58 14c11 3 17 11 15 26l-4 3-3-14-6 1z', z) + lin('M37 20c5-3 11-3 15-3', 2.2, j);
      case 'dlugie': return d('M28 48c-4-26 8-34 23-34s26 9 23 34l-5-4c-1-9-7-14-13-19-5 8-15 12-22 13z', c) + d('M58 15c13 4 18 14 16 33l-5-4c-1-9-7-14-13-19z', z) + lin('M36 24c4-4 9-6 14-6', 2.4, j);
      case 'kok': return d('M29 42c-3-20 8-28 22-28s25 8 22 28l-4-2c-3-9-10-13-18-13s-14 4-18 13z', c) + d('M58 15c11 4 17 12 15 27l-4-2c-2-6-5-9-9-11z', z) + lin('M38 21c4-3 8-3 12-3', 2.2, j);
      case 'afro': return d('M29 41c0-9 6-16 12-18 8 5 18 5 25 1 5 4 7 10 7 17 6-6 5-20-3-26C58 5 41 5 31 16c-7 7-8 19-2 25z', c) + lin('M31 24c3-5 7-8 12-9', 2.4, j);
      case 'irokez': return d('M30 38c0-9 3-14 8-18l3 9zM73 38c0-9-3-14-8-18l-3 9z', cien(c, -0.55)) + d('M41 27L38 4l8 7 3-10 6 8 7-7-1 11 5 1-8 14c-6-3-12-3-17-1z', c) + d('M55 9l7-7-1 11 5 1-8 14-5-1z', z);
      case 'lysy': return lin('M38 22c5-5 13-6 19-4', 2.6, cien(q.c, 0.45));
      case 'czapka': return d('M27 34c0-16 10-23 24-23s25 7 25 23z', h) + d('M58 12c12 3 18 10 18 22H60z', hz) + d('M25 33h40c12 0 22 2 24 6-16 2-44 2-64-1z', hz) + d('M30 40l2-4 4 1-3 8zM71 38l3 1v7l-3-2z', c);
      case 'beret': return d('M20 28c0-13 15-19 32-19s31 6 28 17c-2 7-13 8-28 8s-31 1-32-6z', h) + d('M58 9c14 2 24 8 22 17-2 7-13 8-22 8z', hz) + d('M29 44c-2-6-1-9 3-11l5 1-4 12zM74 44c1-6 0-9-3-11l-4 1 3 12z', c);
      case 'kapelusz': return d('M31 28c1-14 5-20 20-20s19 6 20 20z', h) + d('M58 9c9 2 12 8 13 19H60z', hz) + d('M10 34c4-6 20-9 41-9s37 3 41 9c-10 5-25 4-41 4s-31 1-41-4z', h) + d('M58 25c17 1 30 4 34 9-10 5-22 4-34 4z', hz) + d('M31 24h40v5H31z', K);
      case 'kask': return d('M26 34c0-17 11-24 25-24s26 7 26 24z', h) + d('M58 11c12 3 19 10 19 23H60z', hz) + d('M20 34c0-3 3-4 6-4h51c4 0 7 1 7 4s-3 4-7 4H26c-4 0-6-1-6-4z', hz) + d('M46 10h10v20H46z', cien(h, 0.4));
    } return '';
  }
  function rysuj(id, mina, bez) {
    var q = daj(id), sk = q.c, sz = cien(sk, -0.24), sj = cien(sk, 0.28), kz = cien(q.k, -0.34), r = mina === 'radosc', s = mina === 'smutek', x;
    x = '<svg class="postac" viewBox="0 0 100 100" aria-hidden="true">';
    if (!bez) x += '<rect width="100" height="100" fill="' + q.t + '"/>' + d('M100 0v100H46z', cien(q.t, -0.2)) + d('M0 100L70 0h-9L0 87z', cien(q.t, 0.3));
    x += wlosyTyl(q);
    x += d('M' + (51 - 40 * q.sz) + ' 100c1-15 12-22 27-24l12-5 13 5c15 2 26 9 28 24z', q.k) + d('M57 74l7 2c15 2 26 9 28 24H60z', kz) + (q.pas ? lin('M20 99c1-10 5-15 12-18M82 99c-1-10-5-15-12-18', 2.4, q.pas) : '');
    x += d('M42 62h18v14c-4 6-14 6-18 0z', sz) + d('M39 76l12 7 12-7 3 4-15 12-15-12z', cien(q.k, 0.2));
    x += d('M27 44c-4-1-5 8 1 11zM75 44c4-1 5 8-1 11z', sz) + d('M29 38c0-15 9-21 22-21s22 6 22 21c0 20-6 33-22 33S29 58 29 38z', sk) + d('M56 17c11 2 17 8 17 21 0 20-6 33-22 33 5-4 9-9 9-18 0-13-5-20-4-36z', sz) + d('M34 47c2 4 6 6 9 5-2 4-8 3-9-5z', sj);
    x += lin(q.krz ? 'M35 33l10 4M67 33l-10 4' : s ? 'M36 38l9-3M66 38l-9-3' : r ? 'M36 34c3-2 7-2 9 0M57 34c3-2 7-2 9 0' : 'M36 36l9 1M66 36l-9 1', 3, cien(q.w, -0.45));
    if (q.ok) x += d('M33 39h16l-1 8c-1 3-13 3-14 0zM53 39h16l-1 8c-1 3-13 3-14 0z', K) + lin('M31 40h39', 2) + lin('M37 42l5 3M57 42l5 3', 1.8, '#9fd4ff');
    else x += (r ? lin('M37 43c2-3 6-3 8 0M57 43c2-3 6-3 8 0', 2.8) : d('M36 42c3-3 7-3 9 0-2 3-7 3-9 0zM57 42c2-3 6-3 9 0-2 3-7 3-9 0z', '#fff') + '<circle cx="41" cy="42" r="1.9" fill="' + K + '"/><circle cx="61.500" cy="42" r="1.9" fill="' + K + '"/>');
    x += d('M51 42l4 9c-2 2-5 2-8 0z', sz);
    if (q.br === 'broda') x += d('M31 48c1 17 8 25 20 25s19-8 20-25c-3 5-5 8-9 8-4-3-18-3-22 0-4 0-7-3-9-8z', cien(q.w, -0.2));
    x += q.krz ? d('M41 55c5-3 15-3 20 0 1 10-3 15-10 15s-11-5-10-15z', '#7a1420') + d('M43 55c5-2 11-2 16 0l-1 3c-5 1-9 1-14 0z', '#fff') + d('M46 67c2-4 8-4 10 0-3 3-7 3-10 0z', '#e0607a') + lin('M81 48l9-4M82 56h10M81 64l9 4', 2.6, '#fff') : r ? d('M42 57c6 2 12 2 18 0-1 7-5 9-9 9s-8-2-9-9z', '#7a1420') + d('M43 57c6 2 11 2 16 0l-1 3c-5 1-9 1-14 0z', '#fff') : s ? lin('M44 62c4-3 10-3 14 0', 2.6, '#7a2a2a') : lin('M44 60c4 2 9 2 14-1', 2.6, '#7a2a2a');
    if (q.br === 'wasy') x += d('M38 57c4-5 10-5 13-3 3-2 9-2 13 3-5 1-9 1-13-1-4 2-8 2-13 1z', cien(q.w, -0.25));
    x += wlosyPrzod(q); if (q.kol) x += '<circle cx="28" cy="57" r="2.600" fill="none" stroke="#ffd23a" stroke-width="1.8"/><circle cx="74" cy="57" r="2.600" fill="none" stroke="#ffd23a" stroke-width="1.8"/>';
    return x + '</svg>';
  }
  function wyglad(id, stroj) { var q = daj(id), st = STROJE[stroj | 0]; return { koszula: st ? st[0] : q.k, spodnie: st ? st[1] : q.s, skora: q.c, wlosy: q.cz || q.w, fryz: q.f, sz: q.sz }; }
  return { lista: Object.keys(P), rysuj: rysuj, wyglad: wyglad, imie: function (id) { return daj(id).n; }, opis: function (id) { return daj(id).o; }, STROJE: STROJE, tlo: function (id) { return daj(id).t; } };
})();
if (typeof module !== 'undefined') module.exports = Postacie;
