/* Rundy i minigry po stronie TV. Każda ma graj() i korzysta z TV.zbierz(). */
var IKONY = (function () {
  function s(d) { return '<svg viewBox="0 0 100 100" fill="none" stroke="#1b1330" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' + d + '</svg>'; }
  return {
    pytania: s('<path d="M14 20h72v48H50L34 86V68H14z" fill="#fff"/><path d="M40 38c0-14 22-13 21 0 0 8-11 8-11 15" stroke="#1d3f9b" stroke-width="7"/><circle cx="50" cy="61" r="2" stroke="#1d3f9b" stroke-width="6"/>'),
    pinezka: s('<path d="M10 26l26-10 28 10 26-10v60L64 86 36 76 10 86z" fill="#bfe3c0"/><path d="M36 16v60M64 26v60"/><path d="M50 66C38 50 34 44 34 36a16 16 0 0 1 32 0c0 8-4 14-16 30z" fill="#e23b2a"/><circle cx="50" cy="36" r="5" fill="#fff"/>'),
    naoko: s('<path d="M14 62h72l-10 22H24z" fill="#f3b229"/><path d="M50 62V30M22 30h56"/><path d="M12 48l10-18 10 18zM68 48l10-18 10 18z" fill="#fff"/><path d="M12 48c4 8 16 8 20 0zM68 48c4 8 16 8 20 0z" fill="#1d3f9b"/>'),
    kolejka: s('<rect x="12" y="64" width="22" height="22" rx="4" fill="#e23b2a"/><rect x="39" y="44" width="22" height="42" rx="4" fill="#f3b229"/><rect x="66" y="20" width="22" height="66" rx="4" fill="#5fa845"/>'),
    sciema: s('<path d="M14 26c24-10 48-10 72 0 4 34-10 56-36 60-26-4-40-26-36-60z" fill="#fff"/><path d="M26 42q9-9 18 0M56 42q9-9 18 0M34 62q16 14 32-2"/><path d="M50 46l14 12H50" fill="#e23b2a"/>'),
    ktoznas: s('<circle cx="30" cy="34" r="14" fill="#f3b229"/><circle cx="70" cy="34" r="14" fill="#5fa845"/><path d="M10 80c0-20 8-28 20-28s20 8 20 28zM50 80c0-20 8-28 20-28s20 8 20 28z" fill="#fff"/>'),
    trzepak: s('<path d="M12 18h76M20 18v68M80 18v68"/><path d="M30 18h40v50H30z" fill="#e23b2a"/><path d="M38 28h24v30H38z" fill="#f3b229"/><path d="M34 68v8M42 68v8M50 68v8M58 68v8M66 68v8" stroke-width="3"/>'),
    refleks: s('<path d="M56 8L22 56h24l-6 36 38-52H52z" fill="#f3b229"/>'),
    kalambury: s('<rect x="10" y="14" width="80" height="58" rx="4" fill="#fff"/><path d="M22 58c8-30 16 10 24-14s14 4 26-14" stroke="#1d3f9b"/><path d="M62 90l22-34 8 5-20 33-11 5z" fill="#f3b229"/>'),
    melodia: s('<path d="M36 74V22l44-10v52"/><ellipse cx="26" cy="75" rx="12" ry="9" fill="#e23b2a"/><ellipse cx="70" cy="65" rx="12" ry="9" fill="#e23b2a"/>'),
    tasma: s('<rect x="8" y="56" width="84" height="22" rx="11" fill="#9aa7c7"/><circle cx="20" cy="67" r="4" fill="#fff"/><circle cx="50" cy="67" r="4" fill="#fff"/><circle cx="80" cy="67" r="4" fill="#fff"/><circle cx="32" cy="36" r="18" fill="#fff"/><path d="M24 36l6 7 11-14" stroke="#2f8a3a"/><circle cx="72" cy="36" r="18" fill="#fff"/><path d="M65 29l14 14M79 29L65 43" stroke="#e23b2a"/>'),
    byk: s('<path d="M24 30C10 30 8 16 14 8c2 10 10 12 20 12M76 30c14 0 16-14 10-22-2 10-10 12-20 12" fill="#fff6e3"/><path d="M26 22c14-8 34-8 48 0 4 22-4 34-8 44-2 14-30 14-32 0-4-10-12-22-8-44z" fill="#8b4a22"/><ellipse cx="50" cy="72" rx="19" ry="14" fill="#f7c9b0"/><path d="M43 72v2M57 72v2" stroke-width="7"/><path d="M38 42v3M62 42v3" stroke-width="8"/>'),
    final: s('<ellipse cx="50" cy="74" rx="38" ry="12" fill="#fff"/><ellipse cx="50" cy="60" rx="38" ry="12" fill="#fff"/><ellipse cx="50" cy="46" rx="38" ry="12" fill="#fff"/><ellipse cx="50" cy="45" rx="22" ry="6" stroke="#1d3f9b"/><path d="M50 8v20M34 14l6 14M66 14l-6 14" stroke="#f3b229"/>'),
    zlew: '<svg class="zlewik" viewBox="0 0 260 120" aria-hidden="true"><g stroke="#1b1330" stroke-width="5" stroke-linejoin="round"><path d="M150 40V16c0-14 34-14 34 0" fill="none" stroke-width="16"/><path d="M150 40V16c0-14 34-14 34 0" fill="none" stroke="#c9d3e8" stroke-width="7"/><path d="M10 40h240l-18 66H28z" fill="#fff"/><path d="M4 34h252v14H4z" fill="#1d3f9b"/></g><g fill="#fff" stroke="#9fc3f5" stroke-width="3"><circle cx="54" cy="30" r="13"/><circle cx="76" cy="24" r="17"/><circle cx="102" cy="29" r="13"/><circle cx="204" cy="28" r="12"/><circle cx="224" cy="31" r="9"/></g></svg>'
  };
})();

var Gry = (function () {
  var R = Rdzen, esc = R.esc, LIT = ['A', 'B', 'C', 'D'];
  function el(s) { return document.querySelector(s); }
  function wsz(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function plus(g, k, n) { g.st[k] = (g.st[k] || 0) + (n === undefined ? 1 : n); }
  function glowa(g, m) { return '<span class="glowa" title="' + esc(g.nick) + '">' + Postacie.rysuj(g.postac, m) + '</span>'; }
  function lista(t) { return t.length < 2 ? t.join('') : t.slice(0, -1).join(', ') + ' i ' + t[t.length - 1]; }
  function info(tyt, txt) { TV.wszystkim('info', { tyt: tyt, txt: txt || '' }); }
  /* ekran wyniku na telefonie: każdy widzi swoje punkty */
  function swoje(w, opis) { TV.wszystkim('info', function (g) { var n = w[g.pid] || 0; return { tyt: n > 0 ? '+' + R.liczba(n) : n < 0 ? '−' + R.liczba(-n) : 'Tym razem nic', txt: opis || '', mina: n > 0 ? 'radosc' : 'smutek' }; }); }
  function dl(t) { return (1.1 + t.length / 32); }
  function tab(t) { return '<div class="tablica"><h2>' + t + '</h2></div>'; }

  /* Wspólne dla pytań, melodii i finału: cztery tabliczki. */
  function abcdHtml(gora, odp) {
    return '<div class="quiz">' + gora + '<div class="odp">' + odp.map(function (o, i) { return '<div class="tab t' + i + '" data-i="' + i + '"><b>' + LIT[i] + '</b><span>' + esc(o) + '</span><div class="kto"></div></div>'; }).join('') + '</div></div>';
  }
  function pokazTraf(odp, dobra) {
    TV.gracze().forEach(function (g) { var o = odp[g.pid]; if (o) el('.tab[data-i="' + o.v + '"] .kto').innerHTML += glowa(g, o.v === dobra ? 'radosc' : 'smutek'); });
    wsz('.tab').forEach(function (e, i) { e.classList.add(i === dobra ? 'dobra' : 'zla'); });
  }
  function wyborABCD(g, v) { return v === 0 || v === 1 || v === 2 || v === 3 ? v : undefined; }

  async function pytanie(kat, p, psoty) {
    var odp = R.miks(p.slice(1)), dobra = odp.indexOf(p[1]), CZ = 16;
    TV.scena(abcdHtml('<p class="kat">' + esc(QUIZ[kat].nazwa) + '</p><div class="tablica"><h2>' + esc(p[0]) + '</h2></div>', odp), 'kobalt');
    el('.odp').classList.add('czeka'); TV.czytaj(p[0]); info(QUIZ[kat].nazwa, p[0]);
    await TV.czekaj(dl(p[0])); el('.odp').classList.remove('czeka');
    var w = await TV.zbierz({
      typ: 'abcd', czas: CZ, przyjmij: wyborABCD,
      dane: function (g) { var u = null; if (g.fory) u = R.miks([0, 1, 2, 3].filter(function (i) { return i !== dobra; }))[0]; var ps = psoty && psoty[g.pid]; return { pyt: p[0], odp: odp, bez: u, zupa: ps && ps.zupa ? 1 : 0, mroz: ps && ps.mroz ? 1 : 0, x2: ps && ps.x2 ? 1 : 0 }; }
    });
    Dzwiek.cisza(); Dzwiek.graj('gwizd'); await TV.czekaj(1);
    pokazTraf(w, dobra);
    var pk = {}, ilu = 0; TV.gracze().forEach(function (g) { var o = w[g.pid], t = o && o.v === dobra; pk[g.pid] = t ? R.pkt.quiz(o.ms, CZ * 1000 / TV.TEMPO) * (psoty && psoty[g.pid] && psoty[g.pid].x2 ? 2 : 1) : 0; if (t) { ilu++; plus(g, 'dobre'); } });
    var d = TV.punkty(pk); swoje(d, 'Dobrze: ' + p[1]); Dzwiek.graj(ilu ? 'dobrze' : 'zle');
    TV.powiedz(ilu === 0 ? 'Nikt! ' + p[1] + '. Zapiszcie sobie.' : ilu === TV.gracze().length && ilu > 1 ? 'Wszyscy dobrze. Za łatwe.' : R.miks(['Tak jest: ' + p[1] + '.', p[1] + '. Oczywiście.', 'Dobra odpowiedź to ' + p[1] + '.'])[0]);
    await TV.czekaj(4.5);
  }

  /* Psoty: jeden żeton = zupa na telefon rywala, mróz albo punkty razy dwa. */
  async function psoty() {
    var maja = TV.obecni().filter(function (g) { return g.zetony > 0; }), ef = {}, lin = [];
    if (!maja.length || TV.gracze().length < 2) return null;
    TV.scena('<div class="psoty"><h1>Czas na psoty</h1><p>Kto ma żeton, może go użyć na następne pytanie. Albo zostawić na gorsze czasy.</p><div class="trzy"><div>' + PSOTY.zupa + '<b>Zupa</b><span>zalewa odpowiedzi rywala</span></div><div>' + PSOTY.mroz + '<b>Mróz</b><span>zamraża mu telefon</span></div><div>' + PSOTY.x2 + '<b>Podwójna porcja</b><span>twoje punkty razy dwa</span></div></div></div>', 'pomidor');
    TV.powiedz('Czas na psoty! Zupa, mróz albo podwójna porcja.');
    TV.gracze().forEach(function (g) { if (maja.indexOf(g) < 0) TV.ekran(g, 'info', { tyt: 'Psoty', txt: 'Nie masz żetonu. Trzymaj się mocno.' }); });
    var w = await TV.zbierz({
      typ: 'psota', czas: 15, gracze: maja,
      dane: function (g) { return { zetony: g.zetony, kto: TV.gracze().filter(function (x) { return x !== g; }).map(function (x) { return { id: x.pid.slice(0, 8), nick: x.nick, postac: x.postac }; }) }; },
      przyjmij: function (g, v) { if (!v) return; if (v.co === 'nic' || v.co === 'x2') return { co: v.co }; var c = TV.gracze().filter(function (x) { return x !== g && x.pid.slice(0, 8) === v.kogo; })[0]; if ((v.co === 'zupa' || v.co === 'mroz') && c) return { co: v.co, c: c }; }
    });
    maja.forEach(function (g) {
      var o = w[g.pid] && w[g.pid].v; if (!o || o.co === 'nic') return; g.zetony--; plus(g, 'psoty');
      var c = o.c || g; ef[c.pid] = ef[c.pid] || {}; ef[c.pid][o.co] = 1;
      lin.push('<li>' + glowa(g, 'radosc') + '<b>' + esc(g.nick) + '</b><span class="co">' + PSOTY[o.co] + '</span>' + (o.co === 'x2' ? '<b>bierze podwójną porcję</b>' : glowa(c, 'smutek') + '<b>' + esc(c.nick) + '</b>') + '</li>');
    });
    TV.polka();
    if (lin.length) { TV.scena('<div class="psoty"><h1>' + (lin.length > 1 ? 'No to się zaczęło' : 'Jest psota!') + '</h1><ul>' + lin.join('') + '</ul></div>', 'pomidor'); Dzwiek.graj('plusk'); info('Uwaga!', 'Psoty lecą przez stół.'); await TV.czekaj(2.5 + lin.length * 0.6); }
    return ef;
  }
  async function pytania() {
    var ef = await psoty(), pula = [], i;
    TV.ust.kat.forEach(function (k) { QUIZ[k].pyt.forEach(function (p) { pula.push([p[0], k, p]); }); });
    var w = TV.wez('quiz', pula, 3);
    for (i = 0; i < w.length; i++) await pytanie(w[i][1], w[i][2], i === 0 ? ef : null);
  }

  /* ---------- Pinezka ---------- */
  function mapaSvg(m, x) {
    var M = MAPY[m];
    return '<svg class="mapa ' + m + '" viewBox="0 0 ' + M.szer + ' ' + M.wys + '"><rect width="' + M.szer + '" height="' + M.wys + '" class="woda"/>' + (M.tlo ? '<path d="' + M.tlo + '" class="obok"/>' : '') + '<path d="' + M.lad.join('') + '" class="lad"/>' + (M.rzeki ? '<path d="' + M.rzeki + '" class="rzeka"/>' : '') + (x || '') + '</svg>';
  }
  async function pinezka() {
    var mapy = R.miks(['polska', 'europa', 'swiat']).slice(0, 2), i; if (mapy.indexOf('polska') < 0) mapy[0] = 'polska';
    for (i = 0; i < 2; i++) {
      var m = mapy[i], M = MAPY[m], c = TV.wez('mapa-' + m, MIEJSCA.filter(function (x) { return x[0] === m; }), 1, function (x) { return x[1]; })[0], k = M.szer / 1500;
      TV.scena('<div class="mapka"><div class="ramka">' + mapaSvg(m, '<g id="linie"></g><g id="piny"></g>') + '</div><div class="bok"><p class="kat">Pinezka</p><h2>' + esc(c[1]) + '</h2><p id="opis">Wbij pinezkę na telefonie. Mapę możesz przybliżać.</p><ol id="wyn"></ol></div></div>', 'morze');
      TV.czytaj('Gdzie leży ' + c[1] + '?');
      var w = await TV.zbierz({ typ: 'mapa', czas: 25, dane: function () { return { co: c[1], mapa: m }; }, przyjmij: function (g, v) { return Array.isArray(v) && isFinite(v[0]) && isFinite(v[1]) && Math.abs(v[0]) < 86 && Math.abs(v[1]) <= 181 ? [+v[0], +v[1]] : undefined; } });
      Dzwiek.graj('gwizd'); info(c[1], 'Mierzymy odległości…');
      var cel = R.naMape(M, c[2], c[3]), wyn = [];
      TV.gracze().forEach(function (g) { var o = w[g.pid]; if (!o) return; var p = R.naMape(M, o.v[0], o.v[1]); wyn.push({ g: g, p: p, d: R.km(c[2], c[3], o.v[0], o.v[1]) }); });
      el('#piny').innerHTML = wyn.map(function (x) { return '<g class="pin" transform="translate(' + x.p[0].toFixed(0) + ' ' + x.p[1].toFixed(0) + ') scale(' + k + ')"><path d="M0 0C-20-28-30-42-30-62a30 30 0 0 1 60 0C30-42 20-28 0 0z"/><g transform="translate(-24 -87) scale(.48)">' + Postacie.rysuj(x.g.postac).replace('<svg ', '<svg width="100" height="100" ') + '</g></g>'; }).join('');
      await TV.czekaj(1.8);
      el('#linie').innerHTML = wyn.map(function (x) { return '<path class="lin" d="M' + x.p + 'L' + cel + '" stroke-width="' + 5 * k + '"/>'; }).join('');
      el('#piny').innerHTML += '<g class="cel" transform="translate(' + cel[0].toFixed(0) + ' ' + cel[1].toFixed(0) + ') scale(' + k + ')"><circle r="34"/><circle r="14" class="sr"/></g>';
      wyn.sort(function (a, b) { return a.d - b.d; });
      var pk = {}; TV.gracze().forEach(function (g) { pk[g.pid] = 0; }); wyn.forEach(function (x) { pk[x.g.pid] = R.pkt.pinezka(x.d, m); });
      if (wyn[0] && pk[wyn[0].g.pid] > 300) plus(wyn[0].g, 'mapa');
      el('#wyn').innerHTML = wyn.map(function (x) { return '<li>' + glowa(x.g) + '<span>' + esc(x.g.nick) + '</span><b>' + (x.d < 10 ? x.d.toFixed(1).replace('.', ',') : R.liczba(x.d)) + ' km</b></li>'; }).join('');
      el('#opis').textContent = c[4]; var d = TV.punkty(pk); swoje(d, c[1] + ': ' + c[4]); Dzwiek.graj('talerz');
      TV.powiedz(!wyn.length ? 'Mapa pusta. Nikt się nie odważył?' : wyn[0].d < 25 && m !== 'swiat' ? wyn[0].g.nick + ' trafia prawie w punkt!' : 'Najbliżej ' + wyn[0].g.nick + '.');
      await TV.czekaj(6.5);
    }
  }

  /* ---------- Na oko ---------- */
  async function naoko() {
    var z = TV.wez('naoko', NAOKO, 2), i;
    for (i = 0; i < 2; i++) {
      var q = z[i], rok = q[2] === 'r.', F = function (n) { return rok ? String(n) : R.liczba(n); };
      TV.scena('<div class="naoko"><p class="kat">Na oko</p><div class="tablica"><h2>' + esc(q[0]) + '</h2></div><div id="osie"></div></div>', 'musztarda'); TV.czytaj(q[0]);
      var w = await TV.zbierz({ typ: 'liczba', czas: 28, dane: function () { return { pyt: q[0], jedn: q[2], rok: rok }; }, przyjmij: function (g, v) { v = Number(v); return isFinite(v) && v >= 0 && v < 1e10 ? Math.round(v) : undefined; } });
      Dzwiek.graj('gwizd'); info('Odkrywamy', 'Kto był najbliżej?');
      var t = TV.gracze().filter(function (g) { return w[g.pid]; }).map(function (g) { return { g: g, v: w[g.pid].v, d: Math.abs(w[g.pid].v - q[1]) }; }).sort(function (a, b) { return a.v - b.v; });
      el('#osie').innerHTML = '<div class="kartki">' + t.map(function (x) { return '<div class="kartka" data-p="' + x.g.pid.slice(0, 8) + '">' + glowa(x.g) + '<b>' + F(x.v) + '</b></div>'; }).join('') + '</div><div class="prawda" id="prawda">?</div>';
      Dzwiek.graj('werbel', 1.6 / TV.TEMPO); await TV.czekaj(2.4);
      el('#prawda').innerHTML = '<b>' + F(q[1]) + ' ' + q[2] + '</b><span>' + esc(q[3]) + '</span>'; el('#prawda').classList.add('jest');
      var m = R.miejsca(t.map(function (x) { return x.d; })), pk = {}; TV.gracze().forEach(function (g) { pk[g.pid] = 0; });
      t.forEach(function (x, j) { pk[x.g.pid] = R.pkt.miejsce(m[j]) + (x.d === 0 ? 500 : 0); if (m[j] === 0) el('.kartka[data-p="' + x.g.pid.slice(0, 8) + '"]').classList.add('naj'); });
      var d = TV.punkty(pk), n = t.filter(function (x, j) { return m[j] === 0; }); swoje(d, 'Prawda: ' + F(q[1]) + ' ' + q[2]); Dzwiek.graj('dobrze');
      TV.powiedz(!n.length ? 'Nikt nie strzelał. Szkoda.' : n[0].d === 0 ? 'Co do sztuki! ' + n[0].g.nick + ' dostaje premię.' : 'Najbliżej ' + lista(n.map(function (x) { return x.g.nick; })) + '.'); await TV.czekaj(6);
    }
  }

  /* ---------- Po kolei ---------- */
  async function kolejka() {
    var z = TV.wez('kolejka', KOLEJKA, 2, function (x) { return x[0] + x[1][0]; }), i;
    for (i = 0; i < 2; i++) {
      var q = z[i], mix = R.miks([0, 1, 2, 3]); if (mix.join() === '0,1,2,3') mix = [2, 0, 3, 1];
      TV.scena('<div class="kolejka"><p class="kat">Po kolei</p><div class="tablica"><h2>' + esc(q[0]) + '</h2></div><div class="rzad">' + mix.map(function (j) { return '<div class="poz"><b>?</b><span>' + esc(q[1][j]) + '</span></div>'; }).join('') + '</div></div>', 'ogorek'); TV.czytaj('Ułóżcie po kolei. ' + q[0] + '.');
      var w = await TV.zbierz({ typ: 'kolejka', czas: 26, dane: function () { return { pyt: q[0], el: mix.map(function (j) { return q[1][j]; }) }; }, przyjmij: function (g, v) { return Array.isArray(v) && v.slice().sort().join() === '0,1,2,3' ? v.map(function (x) { return mix[x]; }) : undefined; } });
      Dzwiek.graj('gwizd'); info('Sprawdzamy', 'Od pierwszego do ostatniego.');
      el('.rzad').innerHTML = q[1].map(function (t, j) { return '<div class="poz kryta" data-j="' + j + '"><b>' + (j + 1) + '</b><span>' + esc(t) + '</span><em>' + esc(q[2][j]) + '</em><div class="kto"></div></div>'; }).join('');
      for (var j = 0; j < 4; j++) { await TV.czekaj(0.9); var p = el('.poz[data-j="' + j + '"]'); p.classList.remove('kryta'); p.querySelector('.kto').innerHTML = TV.gracze().filter(function (g) { return w[g.pid] && w[g.pid].v[j] === j; }).map(function (g) { return glowa(g, 'radosc'); }).join(''); Dzwiek.graj('klik'); }
      var pk = {}, ide = []; TV.gracze().forEach(function (g) { pk[g.pid] = w[g.pid] ? R.pkt.kolejka(w[g.pid].v) : 0; if (pk[g.pid] === 1000) ide.push(g.nick); });
      swoje(TV.punkty(pk), q[1].join(' → ')); Dzwiek.graj(ide.length ? 'dobrze' : 'zle'); TV.powiedz(ide.length ? 'Bezbłędnie: ' + lista(ide) + '.' : 'Nikt nie ułożył całości.'); await TV.czekaj(5);
    }
  }

  /* ---------- Ściema ---------- */
  async function sciema() {
    var z = TV.wez('sciema', SCIEMA, 2), i;
    for (i = 0; i < 2; i++) {
      var q = z[i], zd = esc(q[0]).replace('____', '<i class="luka"></i>');
      TV.scena('<div class="sciema"><p class="kat">Ściema</p><div class="tablica"><h2>' + zd + '</h2></div><p class="pod">Wymyśl zakończenie, w które inni uwierzą.</p></div>', 'burak'); TV.czytaj(q[0]);
      var w = await TV.zbierz({ typ: 'tekst', czas: 55, dane: function () { return { pyt: q[0], max: 32 }; }, przyjmij: function (g, v) { v = String(v).replace(/\s+/g, ' ').trim().slice(0, 32).replace(/[.!]+$/, ''); if (!v) return; if (R.trafienie(v, q[1]) === 2) { TV.ekran(g, 'info', { tyt: 'To prawda!', txt: 'Znasz odpowiedź. Nie zdradzaj. Bierzesz 500 punktów z góry.', mina: 'radosc' }); return { prawda: 1 }; } return { t: v.toLowerCase() }; } });
      var op = [{ t: q[1], ok: 1, a: [] }], wie = {};
      TV.gracze().forEach(function (g) { var o = w[g.pid] && w[g.pid].v; if (!o) return; if (o.prawda) { wie[g.pid] = 1; return; } var s = op.filter(function (x) { return R.prosto(x.t) === R.prosto(o.t); })[0]; if (s) s.a.push(g); else op.push({ t: o.t, a: [g] }); });
      R.miks(q[2]).forEach(function (t) { if (op.length < 4) op.push({ t: t, a: [], bot: 1 }); }); op = R.miks(op);
      TV.scena('<div class="sciema"><p class="kat">Która jest prawdziwa?</p><div class="tablica mala"><h2>' + zd + '</h2></div><div class="opcje n' + op.length + '">' + op.map(function (x, j) { return '<div class="opcja" data-j="' + j + '"><span>' + esc(x.t) + '</span><div class="kto"></div><em></em></div>'; }).join('') + '</div></div>', 'burak'); TV.powiedz('Jedno jest prawdą. Reszta to ściema. Głosujcie!');
      var gl = TV.gracze().filter(function (g) { return !wie[g.pid]; });
      var v = await TV.zbierz({ typ: 'lista', czas: 25, gracze: gl, dane: function (g) { return { pyt: 'Która odpowiedź jest prawdziwa?', el: op.map(function (x, j) { return { id: j, t: x.t, nie: x.a.indexOf(g) >= 0 ? 1 : 0 }; }) }; }, przyjmij: function (g, x) { return op[x] && op[x].a.indexOf(g) < 0 ? x : undefined; } });
      Dzwiek.graj('gwizd'); info('Kto kogo nabrał?', 'Patrz na telewizor.');
      var pk = {}; TV.gracze().forEach(function (g) { pk[g.pid] = wie[g.pid] ? 500 : 0; });
      var kol = op.map(function (x, j) { return j; }).filter(function (j) { return !op[j].ok; }).concat(op.map(function (x, j) { return j; }).filter(function (j) { return op[j].ok; }));
      for (var a = 0; a < kol.length; a++) {
        var j = kol[a], x = op[j], n = TV.gracze().filter(function (g) { return v[g.pid] && v[g.pid].v === j; }), e = el('.opcja[data-j="' + j + '"]');
        if (!n.length && !x.ok) { e.classList.add('pusta'); if (x.a.length) e.querySelector('em').textContent = lista(x.a.map(function (g) { return g.nick; })); continue; }
        e.classList.add('teraz'); e.querySelector('.kto').innerHTML = n.map(function (g) { return glowa(g, x.ok ? 'radosc' : 'smutek'); }).join(''); Dzwiek.graj('klik'); await TV.czekaj(1.1);
        e.classList.remove('teraz'); e.classList.add(x.ok ? 'dobra' : 'zla'); e.querySelector('em').textContent = x.ok ? 'PRAWDA' : x.bot ? 'ściema Zbyszka' : 'ściema: ' + lista(x.a.map(function (g) { return g.nick; }));
        if (x.ok) n.forEach(function (g) { pk[g.pid] += 1000; }); else x.a.forEach(function (g) { pk[g.pid] += 500 * n.length; plus(g, 'oszukal', n.length); });
        Dzwiek.graj(x.ok ? 'dobrze' : 'plusk'); await TV.czekaj(1.5);
      }
      swoje(TV.punkty(pk), 'Prawda: ' + q[1]); TV.powiedz('Prawda to: ' + q[1] + '.'); await TV.czekaj(4.5);
    }
  }

  /* ---------- Kto z nas ---------- */
  async function ktoznas() {
    var z = TV.wez('ktoznas', KTOZNAS, 3), i;
    for (i = 0; i < 3; i++) {
      var gr = TV.gracze().slice();
      TV.scena('<div class="ktoznas"><p class="kat">Głosujcie tak, jak zagłosuje większość</p><div class="tablica"><h2>Kto z nas ' + esc(z[i]) + '</h2></div><div class="slupki">' + gr.map(function (g) { return '<div class="slup" data-p="' + g.pid + '"><div class="kto"></div>' + Postacie.rysuj(g.postac) + '<b>' + esc(g.nick) + '</b></div>'; }).join('') + '</div></div>', 'musztarda'); TV.czytaj('Kto z nas ' + z[i]);
      var w = await TV.zbierz({ typ: 'lista', czas: 20, dane: function () { return { pyt: 'Kto z nas ' + z[i], el: gr.map(function (g) { return { id: g.pid.slice(0, 8), t: g.nick, postac: g.postac }; }) }; }, przyjmij: function (g, v) { var c = gr.filter(function (x) { return x.pid.slice(0, 8) === v; })[0]; return c ? c.pid : undefined; } });
      Dzwiek.graj('werbel', 1 / TV.TEMPO); info('Liczymy głosy'); await TV.czekaj(1.4);
      var ile = {}, mx = 0, pk = {}; gr.forEach(function (g) { ile[g.pid] = 0; pk[g.pid] = 0; }); gr.forEach(function (g) { if (w[g.pid]) mx = Math.max(mx, ++ile[w[g.pid].v]); });
      gr.forEach(function (g) { el('.slup[data-p="' + g.pid + '"] .kto').innerHTML = gr.filter(function (x) { return w[x.pid] && w[x.pid].v === g.pid; }).map(function (x) { return glowa(x); }).join(''); });
      var top = gr.filter(function (g) { return mx && ile[g.pid] === mx; }); top.forEach(function (g) { el('.slup[data-p="' + g.pid + '"]').classList.add('naj'); pk[g.pid] += 250; plus(g, 'slawa'); });
      gr.forEach(function (g) { if (mx > 1 && w[g.pid] && ile[w[g.pid].v] === mx) pk[g.pid] += 500; });
      swoje(TV.punkty(pk), mx > 1 ? '500 za głos z większością, 250 dla wybranych.' : 'Każdy co innego. Większości brak.'); Dzwiek.graj('dobrze');
      TV.powiedz(!mx ? 'Cisza. Nikt nie chce się narazić.' : top.length > 1 ? 'Remis: ' + lista(top.map(function (g) { return g.nick; })) + '.' : R.miks([top[0].nick + '. Nikt nie jest zaskoczony.', 'Naród przemówił: ' + top[0].nick + '!'])[0]); await TV.czekaj(5);
    }
  }

  /* ---------- Trzepanie dywanu ---------- */
  async function trzepak() {
    var gr = TV.gracze().slice(), CZ = 12;
    TV.scena('<div class="trzepak"><h2>Trzep, ile sił w kciukach!</h2><div class="tory">' + gr.map(function (g, i) { return '<div class="tor" data-p="' + g.pid + '"><div class="dywan d' + i % 5 + '"><i></i></div>' + Postacie.rysuj(g.postac) + '<b>0</b></div>'; }).join('') + '</div></div>', 'ogorek');
    info('Kciuki gotowe?', 'Zaraz pojawi się dywan. Stukaj jak najszybciej, można dwoma palcami.'); TV.powiedz('Trzy, dwa, jeden…'); await TV.czekaj(3); Dzwiek.graj('gong');
    var w = await TV.zbierz({
      typ: 'trzepak', czas: CZ, wielo: true, przyjmij: function (g, v, ms) { v = Math.floor(Number(v)); if (!(v >= 0)) return; return Math.min(v, Math.ceil(ms / 1000 * TV.TEMPO * 18) + 6); },
      naOdp: function (g, v, odp) { var mx = Math.max.apply(null, Object.keys(odp).map(function (p) { return odp[p].v; }).concat(40)), e = el('.tor[data-p="' + g.pid + '"]'); if (!e) return; e.querySelector('b').textContent = v; e.classList.remove('lup'); void e.offsetWidth; e.classList.add('lup'); Dzwiek.graj('trzep'); wsz('.tor').forEach(function (t) { var o = odp[t.getAttribute('data-p')]; t.querySelector('.dywan').style.height = (4 + 13 * (o ? o.v : 0) / mx) + 'rem'; }); }
    });
    Dzwiek.graj('gwizd'); var mx = 1, pk = {}, naj = null; gr.forEach(function (g) { var v = w[g.pid] ? w[g.pid].v : 0; if (v >= mx) { mx = v; naj = g; } });
    gr.forEach(function (g) { var v = w[g.pid] ? w[g.pid].v : 0; pk[g.pid] = v ? Math.round(120 * v / mx) * 10 : 0; g.st.trzep = Math.max(g.st.trzep || 0, v); });
    if (naj && w[naj.pid]) el('.tor[data-p="' + naj.pid + '"]').classList.add('naj');
    var d = TV.punkty(pk); TV.wszystkim('info', function (g) { return { tyt: '+' + R.liczba(d[g.pid] || 0), txt: 'Uderzeń: ' + (w[g.pid] ? w[g.pid].v : 0), mina: 'radosc' }; }); TV.powiedz(naj ? naj.nick + ', ' + mx + ' uderzeń. Dywan prosi o litość.' : 'Dywan nietknięty.'); await TV.czekaj(5);
  }

  /* ---------- Gwizdek ---------- */
  async function refleks() {
    var i;
    for (i = 0; i < 3; i++) {
      TV.scena('<div class="refleks" id="ref"><h2 id="refT">Czekaj na gwizd…</h2>' + Postacie.czajnik() + '<ol id="wyn"></ol></div>', 'kobalt'); info('Próba ' + (i + 1) + ' z 3', 'Dotknij, gdy czajnik na TV zagwiżdże i zrobi się czerwono. Nie wcześniej.'); await TV.czekaj(i ? 1.6 : 3.2);
      var gwizd = Date.now() + (2200 + R.los(4200)) / TV.TEMPO, byl = false, okno = 2600 / TV.TEMPO;
      var w = await TV.zbierz({
        typ: 'refleks', czas: 9.5, dane: function () { return {}; }, przyjmij: function (g, v, ms, tt) { return byl && tt >= gwizd ? Math.max(60, tt - gwizd) : -1; },
        koniecGdy: function (odp) {
          if (!byl && Date.now() >= gwizd) { byl = true; gwizd = Date.now(); el('#ref').classList.add('teraz'); document.body.setAttribute('data-tlo', 'pomidor'); el('#refT').textContent = 'TERAZ!'; Dzwiek.graj('gwizd'); }
          var c = TV.obecni(); return byl && (Date.now() > gwizd + okno || c.every(function (g) { return odp[g.pid]; }));
        }
      });
      var t = TV.gracze().map(function (g) { return { g: g, v: w[g.pid] ? w[g.pid].v : null }; }), ok = t.filter(function (x) { return x.v !== null && x.v >= 0; }).sort(function (a, b) { return a.v - b.v; }), pk = {};
      t.forEach(function (x) { pk[x.g.pid] = x.v === -1 ? -150 : 0; }); ok.forEach(function (x, j) { pk[x.g.pid] = [500, 350, 250, 180, 120, 80][j] || 50; });
      el('#refT').textContent = ok.length ? ok[0].g.nick + '!' : 'Falstart albo sen';
      el('#wyn').innerHTML = ok.concat(t.filter(function (x) { return x.v === -1; })).map(function (x) { return '<li class="' + (x.v === -1 ? 'fal' : '') + '">' + glowa(x.g, x.v === -1 ? 'smutek' : 'radosc') + '<span>' + esc(x.g.nick) + '</span><b>' + (x.v === -1 ? 'falstart' : (x.v / 1000).toFixed(2).replace('.', ',') + ' s') + '</b></li>'; }).join('');
      swoje(TV.punkty(pk), 'Falstart kosztuje 150.'); if (ok.length) TV.powiedz(ok[0].g.nick + ' ma palec jak błyskawica.'); await TV.czekaj(3.8);
    }
  }

  /* ---------- Kalambury ---------- */
  async function kalambury() {
    var gr = TV.obecni(), n = Math.min(gr.length, gr.length > 5 ? 2 : 3), rys = gr.slice().sort(function (a, b) { return (a.st.rys || 0) - (b.st.rys || 0) || Math.random() - 0.5; }).slice(0, n), i;
    for (i = 0; i < n; i++) {
      var a = rys[i]; if (TV.gracze().indexOf(a) < 0) continue; plus(a, 'rys');
      var trzy = TV.wez('hasla', HASLA, 3);
      TV.scena('<div class="zapowiedz"><div class="ikona">' + Postacie.rysuj(a.postac, 'radosc') + '</div><h1>Rysuje ' + esc(a.nick) + '</h1><p>Reszta zgaduje na telefonach. Literówki przechodzą.</p></div>', 'musztarda'); TV.powiedz('Rysuje ' + a.nick + '. Reszta zgaduje.');
      TV.gracze().forEach(function (g) { if (g !== a) TV.ekran(g, 'info', { tyt: 'Rysuje ' + a.nick, txt: 'Zaraz zaczniesz zgadywać.' }); });
      var wy = await TV.zbierz({ typ: 'lista', czas: 12, gracze: [a], dane: function () { return { pyt: 'Co rysujesz?', el: trzy.map(function (t, j) { return { id: j, t: t }; }) }; }, przyjmij: function (g, v) { return trzy[v] ? v : undefined; } });
      var h = trzy[wy[a.pid] ? wy[a.pid].v : 0], CZ = 70, kto = TV.gracze().filter(function (g) { return g !== a; }), traf = [], pk = {}; TV.gracze().forEach(function (g) { pk[g.pid] = 0; });
      TV.scena('<div class="kalam"><div class="plotno"><canvas id="pl" width="1000" height="750"></canvas><p id="luki">' + h.split(' ').map(function (s) { return s.replace(/./g, '_ ').trim(); }).join('&nbsp;&nbsp;&nbsp;') + '</p></div><div class="bok"><div class="kto-rys">' + glowa(a, 'radosc') + '<b>' + esc(a.nick) + ' rysuje</b></div><ul id="prob"></ul></div></div>', 'musztarda');
      var X = el('#pl').getContext('2d'), kr = []; X.lineCap = X.lineJoin = 'round';
      var KOL = ['#1b1330', '#e23b2a', '#1d3f9b', '#2f8a3a', '#f3b229', '#8b4a22', '#ffffff'];
      function maluj() { X.fillStyle = '#fff'; X.fillRect(0, 0, 1000, 750); kr.forEach(function (k) { if (!k || !k.p.length) return; X.strokeStyle = KOL[k.c] || KOL[0]; X.lineWidth = k.g; X.beginPath(); X.moveTo(k.p[0], k.p[1]); for (var j = 0; j < k.p.length; j += 2) if (k.p[j] !== undefined) X.lineTo(k.p[j] + 0.01, k.p[j + 1]); X.stroke(); }); } maluj();
      await TV.zbierz({
        typ: 'kalambury', wielo: true, czas: CZ, dane: function (g) { return g === a ? { rysuj: h } : { kto: a.nick, luki: h.replace(/[^ ]/g, '_') }; },
        koniecGdy: function () { return traf.length > 0 && kto.filter(function (g) { return TV.obecni().indexOf(g) >= 0; }).every(function (g) { return traf.indexOf(g) >= 0; }) || TV.obecni().indexOf(a) < 0; },
        przyjmij: function (g, v, ms) {
          if (!v) return;
          if (g === a) {
            if (v.cof !== undefined) { kr.length = Math.max(0, Math.min(kr.length, v.cof | 0)); maluj(); return; }
            if (Array.isArray(v.p) && v.k >= 0 && v.k < 600 && v.p.length < 1200) { var k = kr[v.k] || (kr[v.k] = { c: v.c | 0, g: Math.max(3, Math.min(60, +v.g || 8)), p: [] }); if (v.od >= 0 && v.od + v.p.length < 9000) v.p.forEach(function (x, j) { k.p[v.od + j] = Math.max(0, Math.min(1000, +x || 0)); }); maluj(); }
            return;
          }
          if (traf.indexOf(g) >= 0) return; var t = String(v.t || '').slice(0, 30), s = R.trafienie(t, h); if (!R.prosto(t)) return;
          if (s === 2) { traf.push(g); plus(g, 'zgadl'); pk[g.pid] = Math.round((400 + 600 * Math.max(0, 1 - ms / (CZ * 1000 / TV.TEMPO))) / 10) * 10; pk[a.pid] = Math.min(1000, pk[a.pid] + (kto.length > 3 ? 250 : 400)); Dzwiek.graj('dobrze'); TV.ekran(g, 'info', { tyt: 'Trafione!', txt: 'To „' + h + '”. Nie podpowiadaj.', mina: 'radosc' }); }
          var ul = el('#prob'), li = document.createElement('li'); li.className = s === 2 ? 'tak' : s === 1 ? 'blisko' : ''; li.innerHTML = glowa(g) + '<span>' + (s === 2 ? esc(g.nick) + ' już wie!' : esc(t) + (s === 1 ? ' (ciepło!)' : '')) + '</span>'; ul.insertBefore(li, ul.firstChild); while (ul.children.length > 8) ul.removeChild(ul.lastChild);
        }
      });
      Dzwiek.graj('gwizd'); el('#luki').textContent = h; el('#luki').className = 'jest'; swoje(TV.punkty(pk), 'Hasło: ' + h); TV.powiedz(traf.length ? 'To było: ' + h + '.' : h + '. Artysta niezrozumiany.'); await TV.czekaj(5);
    }
  }

  /* ---------- Zanuć to ---------- */
  async function melodia() {
    var z = TV.wez('melodia', MELODIE, 3), i;
    for (i = 0; i < 3; i++) {
      var q = z[i], odp = R.miks(R.miks(MELODIE.filter(function (m) { return m[0] !== q[0]; })).slice(0, 3).concat([q])).map(function (m) { return m[0]; }), dobra = odp.indexOf(q[0]), CZ = 20;
      TV.scena(abcdHtml('<p class="kat">Zanuć to, próba ' + (i + 1) + ' z 3</p><div class="nuty">' + [0, 1, 2, 3, 4, 5, 6].map(function (n) { return '<i style="animation-delay:' + n * 0.13 + 's"></i>'; }).join('') + '</div>', odp), 'burak');
      Dzwiek.melodia(q[1], q[2]);
      var w = await TV.zbierz({ typ: 'abcd', czas: CZ, przyjmij: wyborABCD, dane: function () { return { pyt: 'Co to za melodia?', odp: odp, bez: null }; } });
      pokazTraf(w, dobra); var pk = {}; TV.gracze().forEach(function (g) { var o = w[g.pid]; pk[g.pid] = o && o.v === dobra ? R.pkt.quiz(o.ms, CZ * 1000 / TV.TEMPO) : 0; });
      swoje(TV.punkty(pk), q[0]); TV.powiedz(q[0] + '!'); await TV.czekaj(4.2);
    }
  }

  /* ---------- Taśma ---------- */
  async function tasma() {
    var z = TV.wez('tasma', TASMA, 30), gr = TV.gracze().slice();
    TV.scena('<div class="tasma"><h2>Prawda na prawo, bzdura na lewo</h2><div class="biegi">' + gr.map(function (g) { return '<div class="bieg" data-p="' + g.pid + '">' + Postacie.rysuj(g.postac) + '<span>' + esc(g.nick) + '</span><div class="pas"><i></i></div><b>0</b></div>'; }).join('') + '</div></div>', 'morze');
    info('Taśma', 'Zdania jadą jedno po drugim. Prawda: prawo. Bzdura: lewo.'); TV.powiedz('Taśma rusza! Dobra odpowiedź plus sto, zła minus pięćdziesiąt.'); await TV.czekaj(4); Dzwiek.graj('gong');
    function licz(v) { var d = 0; v.forEach(function (x, j) { if (x === z[j][1]) d++; }); return { d: d, z: v.length - d }; }
    var w = await TV.zbierz({
      typ: 'tasma', czas: 35, wielo: true, dane: function () { return { zd: z }; }, przyjmij: function (g, v) { return Array.isArray(v) && v.length <= 30 && v.every(function (x) { return x === 0 || x === 1; }) ? licz(v) : undefined; },
      naOdp: function (g, v) { var e = el('.bieg[data-p="' + g.pid + '"]'); if (e) { e.querySelector('i').style.width = Math.min(100, v.d / 25 * 100) + '%'; e.querySelector('b').textContent = v.d; } },
      koniecGdy: function (o) { var c = TV.obecni(); return c.length > 0 && c.every(function (g) { return o[g.pid] && o[g.pid].v.d + o[g.pid].v.z >= 30; }); }
    });
    Dzwiek.graj('gwizd'); var pk = {}, naj = null; gr.forEach(function (g) { var o = w[g.pid] && w[g.pid].v; pk[g.pid] = o ? Math.max(0, o.d * 100 - o.z * 50) : 0; if (o && (!naj || pk[g.pid] > pk[naj.pid])) naj = g; });
    var d = TV.punkty(pk); TV.wszystkim('info', function (g) { var o = w[g.pid] && w[g.pid].v; return { tyt: '+' + R.liczba(d[g.pid] || 0), txt: o ? 'Dobrze: ' + o.d + ', źle: ' + o.z : '', mina: d[g.pid] > 0 ? 'radosc' : 'smutek' }; }); if (naj) TV.powiedz(naj.nick + ' ma głowę jak sortownia.'); await TV.czekaj(5);
  }

  /* ---------- Złap byka ---------- */
  async function byk() {
    var z = TV.wez('byk', BYKI, 3), i, CZ = 16;
    for (i = 0; i < 3; i++) {
      var sl = z[i][0].split(' '), zly = sl.map(function (x) { return x.indexOf('*') >= 0; }).indexOf(true), czyste = sl.map(function (x) { return x.replace(/\*/g, ''); });
      TV.scena('<div class="byk"><p class="kat">Złap byka, próba ' + (i + 1) + ' z 3</p><div class="tablica"><h2>' + czyste.map(function (x, j) { return '<span data-j="' + j + '">' + esc(x) + '</span>'; }).join(' ') + '</h2></div><div id="byk"></div><div class="kto"></div></div>', 'ogorek');
      var w = await TV.zbierz({ typ: 'slowa', czas: CZ, dane: function () { return { pyt: 'Dotknij słowa z błędem', el: czyste }; }, przyjmij: function (g, v) { return czyste[v] !== undefined ? +v : undefined; } });
      Dzwiek.graj('gwizd'); el('.byk [data-j="' + zly + '"]').className = 'zly'; el('#byk').textContent = z[i][1];
      var pk = {}, ok = []; TV.gracze().forEach(function (g) { var o = w[g.pid], t = o && o.v === zly; pk[g.pid] = t ? R.pkt.quiz(o.ms, CZ * 1000 / TV.TEMPO) : 0; if (t) { ok.push(g); plus(g, 'byki'); } });
      el('.byk .kto').innerHTML = ok.map(function (g) { return glowa(g, 'radosc'); }).join('');
      swoje(TV.punkty(pk), 'Poprawnie: ' + z[i][1]); Dzwiek.graj(ok.length ? 'dobrze' : 'zle'); TV.powiedz(ok.length ? R.miks(['Byk złapany za rogi.', 'Pani od polskiego byłaby dumna.', 'Czerwony długopis poszedł w ruch.'])[0] : 'Byk uciekł. Nikt go nie zauważył.'); await TV.czekaj(4.5);
    }
  }

  /* ---------- Finał ---------- */
  async function final() {
    TV.scena('<div class="zapowiedz"><div class="ikona">' + IKONY.final + '</div><h1>Ostatni talerz</h1><p>Widzisz kategorię i stawiasz punkty. Dobra odpowiedź: stawka jest twoja. Zła: przepada.</p></div>', 'pomidor'); Dzwiek.graj('gong'); TV.czytaj('Finał! Ostatni talerz. Teraz można wygrać wszystko i wszystko stłuc.'); info('Finał', 'Zaraz stawiasz punkty.'); await TV.czekaj(7);
    var pula = []; TV.ust.kat.forEach(function (k) { QUIZ[k].pyt.forEach(function (p) { pula.push([p[0], k, p]); }); });
    var q = TV.wez('quiz', pula, 1)[0], p = q[2], kat = QUIZ[q[1]].nazwa, CZ = 22, odp = R.miks(p.slice(1)), dobra = odp.indexOf(p[1]);
    TV.scena('<div class="tytulowa"><p>Kategoria finału</p><h1>' + esc(kat) + '</h1><p>Ile stawiasz? Każdy może postawić co najmniej 1000.</p></div>', 'pomidor'); TV.powiedz('Kategoria: ' + kat + '. Ile stawiacie?'); Dzwiek.muzyka('final');
    var st = await TV.zbierz({ typ: 'stawka', czas: 22, dane: function (g) { return { kat: kat, max: Math.max(1000, g.pkt), pkt: g.pkt }; }, przyjmij: function (g, v) { v = Math.round(Number(v)); return v >= 0 && v <= Math.max(1000, g.pkt) ? v : undefined; } });
    TV.scena(abcdHtml('<p class="kat">Finał: ' + esc(kat) + '</p>' + tab(esc(p[0])), odp), 'pomidor'); TV.czytaj(p[0]);
    var w = await TV.zbierz({ typ: 'abcd', czas: CZ, przyjmij: wyborABCD, dane: function (g) { return { pyt: p[0], odp: odp, bez: g.fory ? R.miks([0, 1, 2, 3].filter(function (i) { return i !== dobra; }))[0] : null }; } });
    Dzwiek.muzyka(null); Dzwiek.graj('werbel', 2 / TV.TEMPO); info('Odkrywamy', 'Wstrzymaj oddech.'); await TV.czekaj(2.6); pokazTraf(w, dobra); Dzwiek.graj('dobrze'); TV.powiedz('Dobra odpowiedź to ' + p[1] + '.'); await TV.czekaj(3.2);
    var kol = TV.ranking().reverse(), wyn = {};
    TV.scena('<div class="stawki"><h2>Kto ile postawił</h2><ul>' + kol.map(function (g) { return '<li data-p="' + g.pid + '">' + Postacie.rysuj(g.postac) + '<span class="nick">' + esc(g.nick) + '</span><b class="s">?</b><b class="p">' + R.liczba(g.pkt) + '</b></li>'; }).join('') + '</ul></div>', 'pomidor');
    for (var i = 0; i < kol.length; i++) {
      var g = kol[i], s = st[g.pid] ? st[g.pid].v : 0, ok = w[g.pid] && w[g.pid].v === dobra, d = {}; await TV.czekaj(Math.min(1.3, 9 / kol.length)); if (TV.gracze().indexOf(g) < 0) continue;
      d[g.pid] = ok ? s : -s; wyn[g.pid] = TV.punkty(d)[g.pid]; var e = el('.stawki li[data-p="' + g.pid + '"]'); e.classList.add(ok ? 'tak' : 'nie'); e.querySelector('.s').textContent = (ok ? '+' : '−') + R.liczba(s); e.querySelector('.p').textContent = R.liczba(g.pkt); Dzwiek.graj(ok ? 'talerz' : 'zle');
    }
    swoje(wyn, 'Stawka rozliczona.'); await TV.czekaj(4);
  }

  var PSOTY = {
    zupa: '<svg viewBox="0 0 60 60"><path d="M6 28h48c0 16-10 24-24 24S6 44 6 28z" fill="#fff" stroke="#1b1330" stroke-width="3"/><ellipse cx="30" cy="28" rx="24" ry="7" fill="#f08a24" stroke="#1b1330" stroke-width="3"/><path d="M20 16c4-4-2-6 2-10M32 16c4-4-2-6 2-10" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
    mroz: '<svg viewBox="0 0 60 60"><g stroke="#1b1330" stroke-width="9" stroke-linecap="round"><path d="M30 6v48M9 18l42 24M51 18L9 42"/></g><g stroke="#bfe6ff" stroke-width="4.5" stroke-linecap="round"><path d="M30 6v48M9 18l42 24M51 18L9 42M24 10l6 6 6-6M24 50l6-6 6 6"/></g></svg>',
    x2: '<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="25" fill="#f3b229" stroke="#1b1330" stroke-width="3"/><path d="M14 23l12 15M26 23L14 38M34 27c1-6 12-5 11 1 0 4-7 6-11 11h12" stroke="#1b1330" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  return { pytania: pytania, final: final, mapaSvg: mapaSvg, PSOTY: PSOTY, pinezka: pinezka, naoko: naoko, kolejka: kolejka, sciema: sciema, ktoznas: ktoznas, trzepak: trzepak, refleks: refleks, kalambury: kalambury, melodia: melodia, tasma: tasma, byk: byk };
})();

var GRY = {
  pinezka: { nazwa: 'Pinezka', opis: 'Wbij pinezkę w mapę. Im bliżej, tym więcej punktów.', tlo: 'morze', graj: Gry.pinezka },
  naoko: { nazwa: 'Na oko', opis: 'Nikt nie zna tej liczby. Wygrywa ten, kto strzeli najbliżej.', tlo: 'musztarda', graj: Gry.naoko },
  kolejka: { nazwa: 'Po kolei', opis: 'Cztery rzeczy, jedna właściwa kolejność.', tlo: 'ogorek', graj: Gry.kolejka },
  sciema: { nazwa: 'Ściema', opis: 'Zmyśl odpowiedź i nabierz innych. Potem sam znajdź prawdę.', tlo: 'burak', graj: Gry.sciema, min: 3 },
  ktoznas: { nazwa: 'Kto z nas?', opis: 'Głosujecie na siebie nawzajem. Punkty są za zgodę z większością.', tlo: 'musztarda', graj: Gry.ktoznas, min: 3 },
  trzepak: { nazwa: 'Trzepanie dywanu', opis: 'Stukaj w telefon jak najszybciej. Święta idą.', tlo: 'ogorek', graj: Gry.trzepak },
  refleks: { nazwa: 'Gwizdek', opis: 'Dotknij ekranu, gdy czajnik zagwiżdże. Falstart kosztuje.', tlo: 'kobalt', graj: Gry.refleks },
  kalambury: { nazwa: 'Kalambury', opis: 'Jedna osoba rysuje na telefonie, reszta zgaduje.', tlo: 'musztarda', graj: Gry.kalambury, min: 3 },
  melodia: { nazwa: 'Zanuć to', opis: 'Telewizor gra melodię, ty wybierasz tytuł.', tlo: 'burak', graj: Gry.melodia, dzwiek: 1 },
  tasma: { nazwa: 'Taśma', opis: 'Prawda czy bzdura? Trzydzieści pięć sekund, każdy w swoim tempie.', tlo: 'morze', graj: Gry.tasma },
  byk: { nazwa: 'Złap byka', opis: 'W zdaniu siedzi jeden błąd ortograficzny. Dotknij go pierwszy.', tlo: 'ogorek', graj: Gry.byk }
};
