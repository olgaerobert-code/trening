/* Tryb „Chryja w Garnkowie” po stronie TV: pętla gry, kadry, napisy, dźwięki i pady.
   Zasady są w swiat.js, obraz w kamera.js. Punkty gracza to jego kasa. */
var Miasto = (function () {
  var R = Rdzen, esc = R.esc, CZASY = { krotka: 300, srednia: 480, dluga: 720 };
  var W = null, el, plotno, x, kadry = [], skala = 1, trwa = false, dl = 480, zost = 0, pady = {}, poprz = 0, acc = 0, krokT = 1 / 60, sr = 16, hudT = 0, telT = 0, sync = 0, slady = {}, dzw = {}, mapa = null, radioT, czasT = 0, klatki = 0;
  var IKB = { kapec: 'Kapeć', pomidor: 'Pomidory', petarda: 'Petardy' };

  function uklad(n) { return n < 2 ? [1, 1] : n < 3 ? [2, 1] : n < 5 ? [2, 2] : n < 7 ? [3, 2] : n < 9 ? [4, 2] : [5, 2]; }
  function rozmiar() {
    var b = el.getBoundingClientRect(), w = Math.min(1280, Math.max(640, b.width * (window.devicePixelRatio || 1))) * skala; plotno.width = Math.round(w); plotno.height = Math.round(w * 9 / 16); rozstaw();
  }
  function rozstaw() {
    var n = W.gracze.length, u = uklad(Math.max(1, n)), kw = plotno.width / u[0], kh = plotno.height / u[1], z = 1.18 * Math.pow(Math.sqrt(kw * kh) / 960, 0.65) * Math.pow(plotno.width / 1280, 0.35);
    var html = ''; kadry = W.gracze.map(function (g, i) {
      var c = i % u[0], r = Math.floor(i / u[0]); if (!g.kam) g.kam = { x: g.x, y: g.y, z: 1, trz: 0 };
      html += '<div class="okno' + (u[0] % 2 === 0 && c >= u[0] / 2 ? ' prawe' : '') + (n > 8 && c === 2 && !r ? ' podZeg' : '') + '" data-i="' + i + '" style="left:' + c * 100 / u[0] + '%;top:' + r * 100 / u[1] + '%;width:' + 100 / u[0] + '%;height:' + 100 / u[1] + '%;font-size:' + (n < 2 ? 1.5 : n < 5 ? 1.12 : n < 7 ? 0.95 : 0.82) + 'rem;--kol:' + g.kolor + '"><div class="kto1">' + Postacie.rysuj(g.postac) + '<b class="zl"></b><span class="gwi"></span></div><div class="dol"><i class="hp"><i></i></i><span class="bron"></span></div><div class="dziel"></div><div class="msg"></div><div class="odpada"></div><div class="plamy"></div></div>';
      return { x: c * kw, y: r * kh, w: kw, h: kh, z: z, g: g };
    });
    var wolne = u[0] * u[1] - n; if (n > 2 && wolne > 0) html += '<div class="okno mapaTv" style="left:' + (n % u[0]) * 100 / u[0] + '%;top:' + Math.floor(n / u[0]) * 100 / u[1] + '%;width:' + wolne * 100 / u[0] + '%;height:' + 100 / u[1] + '%"><canvas></canvas><ol></ol></div>';
    el.className = n > 8 ? 'tlok' : ''; el.querySelector('#okna').innerHTML = html; kadry.forEach(function (k, i) { k.el = el.querySelector('.okno[data-i="' + i + '"]'); k.st = {}; });
    var mt = el.querySelector('.mapaTv canvas'); mapa = null; if (mt) { var tlo = Kamera.mapka(520); mt.width = tlo.width; mt.height = tlo.height; mapa = { tlo: tlo, c: mt, ol: el.querySelector('.mapaTv ol') }; }
  }
  function ustaw(k, kl, v) { if (k.st[kl] === v) return; k.st[kl] = v; var e = k.el.querySelector('.' + kl); if (kl === 'hp') { e.firstChild.style.width = v + '%'; e.classList.toggle('malo', v < 35); } else e.innerHTML = v; }
  function msg(g, t, r) { var k = kadry.filter(function (q) { return q.g === g; })[0]; if (!k) return; var e = k.el.querySelector('.msg'), d = document.createElement('div'); d.className = r || 'zwykly'; d.textContent = t; e.appendChild(d); while (e.children.length > 2) e.removeChild(e.firstChild); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 2600); }
  function radio(t, cicho) { var r = el.querySelector('#radio'); r.querySelector('p').textContent = t; r.className = 'on'; clearTimeout(radioT); radioT = setTimeout(function () { r.className = ''; }, 3200 + t.length * 45); if (!cicho) Dzwiek.mow(t); }

  /* ---------- pady ---------- */
  function przyjmij(g, m) {
    var p = pady[g.pid] || (pady[g.pid] = { s: null }), q = W && W.gracz(g.pid);
    if (m.t === 'p2p') { if (typeof m.sdp !== 'string' || m.sdp.length > 9000) return; if (p.L) p.L.zamknij(); p.L = Lacze.odbierz(m.sdp, function (o) { TV.nadaj(g, o); }, function (z) { TV.przyjmij(g.pid, z); }); return; }
    if (!q || !Array.isArray(m.k)) return;
    if (p.s !== m.s) { p.s = m.s; p.nr = -1; p.a = m.a; p.b = m.b; }
    if (m.nr <= p.nr) return; p.nr = m.nr; p.kiedy = Date.now();
    var kx = Math.max(-1, Math.min(1, +m.k[0] / 12 || 0)), ky = Math.max(-1, Math.min(1, +m.k[1] / 12 || 0)); q.k = [kx, ky]; q.klakson = m.h ? 1 : 0; p.r = m.r ? 1 : 0;
    if (m.a !== p.a) { p.a = m.a; W.akcja(q); } if (m.b !== p.b) { p.b = m.b; p.raz = 6; }
  }
  function pilnujPadow() { W.gracze.forEach(function (g) { var p = pady[g.pid]; if (!p || Date.now() - (p.kiedy || 0) > 2500) { g.k = [0, 0]; g.rzut = 0; g.klakson = 0; return; } g.rzut = p.r || p.raz > 0 ? 1 : 0; if (p.raz) p.raz--; }); }
  function naTelefon(g, m) { var p = pady[g.pid], t = TV.daj1(g.pid); if (!t) return; if (!(p && p.L && p.L.wyslij(m))) TV.nadaj(t, m); }
  function hudTelefonu(teraz) {
    var miejsca = W.gracze.map(function (g) { return g.kasa; });
    W.gracze.forEach(function (g) {
      var p = pady[g.pid] || (pady[g.pid] = {}), szybko = p.L && p.L.zywe; if (teraz - (p.hud || 0) < (szybko ? 180 : 1000)) return; p.hud = teraz; var c = g.cel;
      var m = { t: 'hud', z: Math.round(g.kasa), g: g.gw, h: Math.round(g.hp), b: IKB[g.bron], n: g.am, a: g.auto ? g.auto.T.n : '', w: !g.auto && g.stan === 'ok' && W.najblAuto(g) ? 1 : 0, x: Math.round(g.x), y: Math.round(g.y), c: c ? [Math.round(c.x), Math.round(c.y), c.t] : 0, m: miejsca.filter(function (q) { return Math.round(q) > Math.round(g.kasa); }).length + 1, o: W.gracze.filter(function (q) { return q !== g && q.stan !== 'nie'; }).map(function (q) { return [Math.round(q.x), Math.round(q.y), q.kolor]; }), kol: g.kolor }, s = JSON.stringify(m);
      if (s === p.ost && !szybko) return; p.ost = s; naTelefon(g, m);
    });
  }
  function wstrzas(pid, s) { var p = pady[pid], g = W.gracz(pid); if (!p || !g || Date.now() - (p.wst || 0) < 450) return; p.wst = Date.now(); naTelefon(g, { t: 'brz', s: s }); }

  /* ---------- zdarzenia świata → obraz i dźwięk ---------- */
  function blisko(z) { var d = 1e9; W.gracze.forEach(function (g) { d = Math.min(d, Math.hypot(g.x - z.x, g.y - z.y)); }); return Math.max(0, 1 - d / 820); }
  function dzwiek(n, v, co) { var t = Date.now(); if (v < 0.06 || t - (dzw[n] || 0) < (co || 90)) return; dzw[n] = t; Dzwiek.graj(n, Math.min(1, v)); }
  function zdarzenie(z) {
    var v = z.x ? blisko(z) : 1, g = z.pid && W.gracz(z.pid), K = Kamera;
    switch (z.co) {
      case 'info': if (g) msg(g, z.tekst, z.rodzaj); break;
      case 'radio': radio(z.tekst); break;
      case 'stuk': if (v > 0) { K.pyl('iskra', z.x, z.y, Math.min(9, 2 + z.sila / 50 | 0), 190, { k: z.sila > 200 ? '#ffb02e' : '#fff3b0', r: 3, d: 0.4 }); dzwiek('stuk', v * Math.min(1, z.sila / 340)); } break;
      case 'wstrzas': if (g && g.kam) { g.kam.trz = Math.min(13, z.sila / 34); wstrzas(z.pid, 2); } break;
      case 'bum': K.pyl('ogien', z.x, z.y, 26, 330, { r: 20, d: 0.65 }); K.pyl('dym', z.x, z.y, 14, 150, { r: 20, d: 1.4 }); dzwiek('bum', v); W.gracze.forEach(function (q) { var d = Math.hypot(q.x - z.x, q.y - z.y); if (d < 420 && q.kam) { q.kam.trz = Math.max(q.kam.trz, 15 * (1 - d / 420)); if (d < 160) wstrzas(q.pid, 3); } }); break;
      case 'plusk': K.pyl('kropla', z.x, z.y, 18, 170, { k: '#d5f1ff', r: 6, d: 0.7 }); dzwiek('chlup', v); break;
      case 'hydrant': K.pyl('kropla', z.x, z.y, 22, 130, { k: '#d5f1ff', r: 5, d: 1.3 }); dzwiek('chlup', v * 0.6); break;
      case 'plask': K.pyl('kropla', z.x, z.y, 9, 110, { k: '#e23b2a', r: 6, d: 0.6 }); dzwiek('chlup', v * 0.5); break;
      case 'klap': dzwiek('klap', v * 0.8); break; case 'oj': dzwiek('oj', v * 0.6, 160); break; case 'brzek': K.pyl('iskra', z.x, z.y, 4, 120, { k: '#d8c08c', r: 4, d: 0.5 }); dzwiek('brzek', v * 0.7); break;
      case 'trafiony': if (g) { wstrzas(z.pid, 2); if (z.czym === 'pomidor') plama(g); } break;
      case 'klakson': dzwiek(z.typ === 'pieszo' ? 'hej' : z.typ === 'bus' || z.typ === 'smiec' || z.typ === 'traktor' ? 'klaksonB' : 'klakson', v * (z.cicho ? 0.25 : 0.8), 200); break;
      case 'moneta': K.napis(z.x, z.y, '+' + z.ile, '#ffd23a'); dzwiek('moneta', 0.6, 60); break; case 'cyk': dzwiek('moneta', 0.35, 60); break;
      case 'kasa': K.pyl('kropla', z.x, z.y, 14, 180, { k: '#ffd23a', r: 5, d: 0.9 }); dzwiek('kasa', 0.9); wstrzas(z.pid, 1); break;
      case 'gwiazdka': dzwiek('syrena', 0.8, 900); break; case 'mandat': dzwiek('mandat', 1); wstrzas(z.pid, 3); break; case 'nokaut': dzwiek('oj', 1); wstrzas(z.pid, 3); break;
      case 'ogien': dzwiek('syk', v); break; case 'lakier': K.pyl('dym', z.x, z.y, 18, 120, { k: '#ff8ad1', r: 16, d: 1.1 }); dzwiek('syk', 1); break;
      case 'drzwi': dzwiek('drzwi', v * 0.8); break; case 'rzut': dzwiek('rzut', v * 0.6); break; case 'podnies': case 'punkt': dzwiek('punkt', 0.8); break; case 'impreza': dzwiek('gong', 1); break;
    }
  }
  function plama(g) { var k = kadry.filter(function (q) { return q.g === g; })[0]; if (!k) return; var e = document.createElement('i'), i, s = ''; for (i = 0; i < 9; i++) { var a = i * 0.7, r = 24 + R.los(17); s += '<circle cx="' + (50 + Math.cos(a) * r).toFixed(0) + '" cy="' + (50 + Math.sin(a) * r).toFixed(0) + '" r="' + (6 + R.los(8)) + '"/>'; } e.innerHTML = '<svg viewBox="0 0 100 100" fill="#d93324"><circle cx="50" cy="50" r="27"/>' + s + '</svg>'; e.style.left = 12 + R.los(46) + '%'; e.style.top = 12 + R.los(40) + '%'; k.el.querySelector('.plamy').appendChild(e); setTimeout(function () { if (e.parentNode) e.parentNode.removeChild(e); }, 2800); }

  /* ---------- pętla ---------- */
  function petla(t) {
    if (!trwa) return; requestAnimationFrame(petla); var dt = Math.min(0.25, (t - poprz) / 1000); poprz = t; if (!(dt > 0)) return;
    if (TV.pauza()) { acc = 0; return; }
    var t0 = performance.now(), n = 0; zost = TV.zostalo() * TV.TEMPO / 1000; W.zostalo = zost; acc += dt; pilnujPadow();
    while (acc >= krokT && n < 5) { W.krok(krokT); acc -= krokT; n++; } if (acc > krokT * 5) acc = 0;
    if (n) { var zd = W.zd; W.zd = []; zd.forEach(zdarzenie); slad(); }
    Kamera.krokDrob(dt); var u = 1 - zost / dl; Kamera.noc(Math.max(0, Math.min(1, (u - 0.5) / 0.35)));
    W.auta.forEach(function (c) { if (c.pali || (c.hp < c.T.hp * 0.35 && !c.wrak && !c.tonie)) { if (Math.random() < dt * (c.pali ? 26 : 7)) Kamera.pyl(c.pali ? 'ogien' : 'dym', c.x + Math.cos(c.a) * c.T.dl * 0.3, c.y + Math.sin(c.a) * c.T.dl * 0.3, 1, 26, { r: c.pali ? 11 : 9, d: 0.8, k: '#6a6a76' }); } else if (c.wrak && Math.random() < dt * 6) Kamera.pyl('dym', c.x, c.y, 1, 20, { r: 12, d: 1.2, k: '#33303a' }); if (c.kto && c.kto.kawa > W.t && Math.random() < dt * 30) Kamera.pyl('ogien', c.x - Math.cos(c.a) * c.T.dl * 0.5, c.y - Math.sin(c.a) * c.T.dl * 0.5, 1, 30, { r: 7, d: 0.3 }); });
    kadry.forEach(function (k) {
      var g = k.g, ka = g.kam, c = g.auto, vx = c ? c.vx : 0, vy = c ? c.vy : 0, s = Math.hypot(vx, vy), f = 1 - Math.exp(-(g.stan === 'nie' ? 2 : 5) * dt), tx = g.x + vx * 0.34, ty = g.y + vy * 0.34, tz = (c ? 1.04 : 1.16) / (1 + s / 1700); ka.z += (tz - ka.z) * (1 - Math.exp(-2.2 * dt));
      if (Math.hypot(tx - ka.x, ty - ka.y) > 900) { ka.x = tx; ka.y = ty; } ka.x += (tx - ka.x) * f; ka.y += (ty - ka.y) * f; var pw = k.w / 2 / (k.z * ka.z) - 40, ph = k.h / 2 / (k.z * ka.z) - 40; ka.x = Math.max(pw, Math.min(Plan.SZER - pw, ka.x)); ka.y = Math.max(ph, Math.min(Plan.WYS - ph, ka.y)); ka.trz *= Math.exp(-7 * dt); ka.sx = (Math.random() - 0.5) * ka.trz; ka.sy = (Math.random() - 0.5) * ka.trz;
      Kamera.kadr(x, W, g, k, W.t);
    });
    x.fillStyle = '#1b1330'; if (kadry.length > 1) { var uk = uklad(kadry.length), i; for (i = 1; i < uk[0]; i++) x.fillRect(plotno.width * i / uk[0] - 2, 0, 4, plotno.height); for (i = 1; i < uk[1]; i++) x.fillRect(0, plotno.height * i / uk[1] - 2, plotno.width, 4); }
    if (t > hudT) { hudT = t + 160; hud(t); } if (t > telT) { telT = t + 60; hudTelefonu(t); } if (t > sync) { sync = t + 500; zgraj(); }
    // słabszy telewizor: mniej pikseli, w ostateczności rzadsza symulacja
    var koszt = performance.now() - t0; sr += ((dt * 1000 > 200 ? sr : dt * 1000) - sr) * 0.03; klatki++; if (klatki > 90) { if (sr > 27 && skala > 0.5) { skala = Math.max(0.5, skala - 0.16); sr = 18; klatki = 0; rozmiar(); } else if (sr > 34) krokT = 1 / 30; } petla.koszt = koszt;
  }
  function slad() { W.auta.forEach(function (c) { if (!c.slad) { delete slady[c.id]; return; } var a = -c.T.dl * 0.36, b = c.T.sz * 0.38, ca = Math.cos(c.a), sa = Math.sin(c.a), p = [c.x + ca * a - sa * b, c.y + sa * a + ca * b, c.x + ca * a + sa * b, c.y + sa * a - ca * b], o = slady[c.id]; if (o) { Kamera.slad(o[0], o[1], p[0], p[1]); Kamera.slad(o[2], o[3], p[2], p[3]); } slady[c.id] = p; }); }
  function mmss(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function hud() {
    var im = W.impreza, z = el.querySelector('#mZegar b'), t = mmss(zost); if (z.textContent !== t) z.textContent = t; el.querySelector('#mZegar').classList.toggle('koniec', zost < 60);
    var zam = W.zamowienie ? 'Dziupla szuka: <b>' + Swiat.TYPY[W.zamowienie].n + '</b> ×2' : '', op = im ? '<b>' + im.n + '</b> ' + mmss(im.do - W.t) : '', a = el.querySelector('#mZam'), b = el.querySelector('#mImp'); if (a.st !== zam) { a.st = zam; a.innerHTML = zam; } if (b.st !== op) { b.st = op; b.innerHTML = op; b.className = op ? 'on' : ''; }
    var lider = null; W.gracze.forEach(function (g) { if (g.kasa > 0 && (!lider || g.kasa > lider.kasa)) lider = g; });
    var poscig = false; kadry.forEach(function (k) {
      var g = k.g, gw = ''; for (var i = 0; i < 5; i++) gw += i < g.gw ? '★' : ''; ustaw(k, 'zl', R.liczba(g.kasa) + ' zł'); ustaw(k, 'gwi', gw); ustaw(k, 'hp', Math.max(0, Math.round((g.auto ? Math.min(g.hp, g.auto.hp / g.auto.T.hp * 100) : g.hp) / 4) * 4)); ustaw(k, 'bron', IKB[g.bron] + (g.bron === 'kapec' ? '' : ' ×' + g.am)); k.el.classList.toggle('lider', g === lider && W.gracze.length > 1); k.el.classList.toggle('scigany', g.gw > 0); if (g.gw > 0) poscig = true;
      ustaw(k, 'odpada', g.stan === 'nie' ? (g.gdzie === 'szpital' ? 'Szpital' : g.gdzie === 'komenda' ? 'Mandat' : 'Chlup!') : ''); var q = Plan.kwartal(g.x, g.y), n = q ? q.nazwa : ''; if (n && n !== g.dziel) { g.dziel = n; var e = k.el.querySelector('.dziel'); e.textContent = n; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
    });
    if (poscig) dzwiek('syrenka', 0.5, 1500); Dzwiek.silniki(W.gracze.map(function (g) { return g.auto ? Math.min(1.2, W.jazda(g.auto) / 420) : null; }));
    if (mapa) { var c = mapa.c.getContext('2d'), s = mapa.tlo.s; c.drawImage(mapa.tlo, 0, 0); W.auta.forEach(function (o) { if (o.typ === 'straz' && o.ai && o.ai.typ === 'poscig') { c.fillStyle = Math.floor(W.t * 4) % 2 ? '#4fa3ff' : '#ff4a3a'; Kamera.kolo(c, o.x * s, o.y * s, 5); c.fill(); } }); if (im && im.typ !== 'wyscig' && im.typ !== 'demolka' && im.typ !== 'list') { c.strokeStyle = '#ffd23a'; c.lineWidth = 4; Kamera.kolo(c, im.x * s, im.y * s, 11 + Math.sin(W.t * 5) * 3); c.stroke(); } W.gracze.forEach(function (g) { if (g.stan === 'nie') return; c.fillStyle = g.kolor; c.strokeStyle = '#1b1330'; c.lineWidth = 2.5; Kamera.kolo(c, g.x * s, g.y * s, 13); c.fill(); c.stroke(); var gl = Kamera.glowa(g.postac); if (gl) c.drawImage(gl, g.x * s - 11, g.y * s - 11, 22, 22); });
      var l = W.gracze.slice().sort(function (p, q) { return q.kasa - p.kasa; }).map(function (g) { return '<li><i style="background:' + g.kolor + '"></i>' + esc(g.nick) + '<b>' + R.liczba(g.kasa) + ' zł</b></li>'; }).join(''); if (mapa.st !== l) { mapa.st = l; mapa.ol.innerHTML = l; } }
  }
  /* Gracze, którzy doszli albo wyszli w trakcie; kasa → punkty, zapis na wypadek odświeżenia TV. */
  function zgraj() {
    var zmiana = false; TV.gracze().forEach(function (g) { var q = W.gracz(g.pid); if (!q) { q = W.dodaj({ pid: g.pid, nick: g.nick, postac: g.postac, fory: g.fory, kasa: g.pkt, st: g.st }); TV.dolacz(g); radio(g.nick + ' wpada do miasta!', true); zmiana = true; } g.pkt = Math.max(0, Math.round(q.kasa)); });
    W.gracze.slice().forEach(function (q) { if (!TV.daj1(q.pid)) { W.usun(q.pid); if (pady[q.pid] && pady[q.pid].L) pady[q.pid].L.zamknij(); delete pady[q.pid]; zmiana = true; } }); if (zmiana) rozstaw(); if (Date.now() > czasT) { czasT = Date.now() + 4000; TV.zapisz(); }
  }

  async function graj(odSek) {
    dl = CZASY[TV.ust.dl]; var t = parseFloat((/[?&]sek=(\d+)/.exec(location.search) || [])[1]); if (t) dl = t; var ile = odSek > 5 ? odSek : dl; zost = ile;
    W = Swiat.nowy({ gracze: TV.gracze().map(function (g) { return { pid: g.pid, nick: g.nick, postac: g.postac, fory: g.fory, kasa: g.pkt, st: g.st }; }) }); W.gracze.forEach(function (g) { Kamera.glowa(g.postac); Kamera.glowa(g.postac, 'smutek'); }); Kamera.wyczysc();
    try {
      if (!odSek) {
        TV.scena('<div class="zapowiedz miastoZ"><h1>Chryja w Garnkowie</h1><ul><li><b>Kradnij</b>Wsiądź do dowolnego auta i zawieź je do dziupli.</li><li><b>Uciekaj</b>Straż ściga? Zgub ją albo wjedź do lakierni.</li><li><b>Rozrabiaj</b>Rzucaj kapciem i zabieraj innym walizki.</li></ul><p>Wygrywa najgrubszy portfel. Najchudszy zmywa.</p></div>', 'burak');
        Dzwiek.graj('gong'); TV.czytaj('Chryja w Garnkowie. Kradnij auta, sprzedawaj w dziupli i nie daj się straży. Najchudszy portfel zmywa.'); TV.wszystkim('info', { tyt: 'Obróć telefon w poziom', txt: 'Lewy kciuk steruje, prawy wsiada i rzuca. Patrz na telewizor.' });
      }
      var zap = setInterval(function () { Kamera.zapas(); }, 35); try { await TV.czekaj(odSek ? 1 : 8.5); } finally { clearInterval(zap); }
      document.body.classList.add('miasto'); el = document.createElement('div'); el.id = 'miasto'; el.innerHTML = '<canvas></canvas><div id="okna"></div><div id="mGora"><div id="mZegar"><b></b></div><div id="mZam"></div><div id="mImp"></div><div id="mKod">Dołącz: kod <b>' + esc(TV.kod()) + '</b></div></div><div id="radio">' + Postacie.czajnik() + '<p></p></div>'; TV.$('#stol').appendChild(el);
      plotno = el.querySelector('canvas'); x = plotno.getContext('2d', { alpha: false }); if (!x) x = plotno.getContext('2d'); rozmiar(); addEventListener('resize', rozmiar);
      TV.pad = przyjmij; trwa = true; acc = 0; klatki = 0; sr = 16; krokT = 1 / 60; poprz = performance.now(); Dzwiek.muzyka('miasto'); requestAnimationFrame(petla); radio('Tu Zbyszek, Radio Garnek. Miasto jest wasze, straż nie śpi!');
      await TV.zbierz({ typ: 'pad', czas: ile, wielo: true, przyjmij: function () {}, dane: function (g) { return { kol: (W.gracz(g.pid) || {}).kolor, ile: W.gracze.length }; } });
      zgraj();
    } finally {
      trwa = false; TV.pad = null; removeEventListener('resize', rozmiar); Dzwiek.muzyka(null); Dzwiek.silniki([]); Object.keys(pady).forEach(function (p) { if (pady[p].L) pady[p].L.zamknij(); }); pady = {}; slady = {}; if (el && el.parentNode) el.parentNode.removeChild(el); document.body.classList.remove('miasto'); W = null; kadry = []; Kamera.zapomnij(); zost = 0;
    }
  }
  return { graj: graj, zostalo: function () { return trwa ? Math.round(zost) : 0; }, swiat: function () { return W; }, stan: function () { return { skala: skala, sr: sr, koszt: petla.koszt, krok: krokT, p2p: Object.keys(pady).filter(function (p) { return pady[p].L && pady[p].L.zywe; }).length }; }, radio: function (t) { if (trwa) { radio(t, true); return true; } return false; } };
})();
