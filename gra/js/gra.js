/* Gra po stronie TV: pętla, podział ekranu, pady, napisy, dźwięki, zapis.
   Zasady są w swiat.js, fabuła w misje.js, obraz w scena3d.js, mapki w mapa.js. */
var Gra = (function () {
  var R = Rdzen, esc = R.esc, CZASY = { krotka: 300, srednia: 480, dluga: 720 }, ZF = 'kg.fabula.v1', ZR = 'kg.rywal.v1', ZJ = 'kg.jakosc', PI = Math.PI;
  var JAK = [[1, 3600, 58], [0.85, 2800, 58], [0.75, 2200, 34], [0.64, 1700, 31], [0.52, 1300, 29], [0.42, 1000, 26]]; // skala obrazu, zasięg widzenia, najdłuższy krok (1/x s)
  var nowyRoz = 0, W = null, M = null, el, plotno, nad, nx, kadry = [], trwa = false, tryb = 'rywal', dl = 0, zost = 0, pady = {}, poprz = 0, sr = 16, poziom = 0, hudT = 0, telT = 0, sync = 0, dzw = {}, koniec = null, sce = null, wst = null, film = null, bije = -1, radioT, napisT, duzyT, kwT, iluW = 0, boty = 0, praca = 0, sklepy = {}, tel = null, wolno = 1, KTO = Misje.KTO;
  function $(q) { return el.querySelector(q); }
  function czytaj(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function pisz(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ---------- układ ekranu ---------- */
  function uklad(n) { return n < 2 ? [1, 1] : n < 3 ? [2, 1] : n < 5 ? [2, 2] : n < 7 ? [3, 2] : n < 10 ? [3, 3] : [4, 3]; }
  function rozmiar() {
    var b = document.getElementById('obraz').getBoundingClientRect(), w = Math.min(1600, Math.max(640, b.width * (window.devicePixelRatio || 1))) * JAK[poziom][0]; w = Math.round(w / 4) * 4; var h = Math.round(w * 9 / 16); Scena3D.rozmiar(w, h); Scena3D.cienie(poziom < 3); if (trwa) { nad.width = 1280; nad.height = 720; rozstaw(); }
  }
  function rozstaw() {
    var napisy = {}, poczty = {}; kadry.forEach(function (k) { if (k.el) { napisy[k.g.pid] = k.el.querySelector('.msg'); poczty[k.g.pid] = k.el.querySelector('.kartka'); } }); // komunikaty i pocztówki przechodzą do nowych okien (zmiana jakości, nowa osoba)
    var lu = ludzie(), n = Math.max(1, lu.length), u = uklad(n), kw = plotno.width / u[0], kh = plotno.height / u[1], html = ''; iluW = lu.length; boty = W.gracze.length - iluW; el.classList.toggle('tlum', n > 4); el.classList.toggle('wielu', n > 1); el.classList.toggle('solo', n < 2 && boty > 0); el.classList.toggle('lista', n > 1 && boty > 0); el.classList.toggle('podlista', n > 5 && boty > 0); Scena3D.zasieg(JAK[poziom][1] * (n < 2 ? 1 : n < 5 ? 0.82 : 0.66));
    kadry = lu.map(function (g, i) {
      var c = i % u[0], r = Math.floor(i / u[0]), sz = 1; if (r === u[1] - 1 && i === n - 1 && n > 1) sz = u[0] - c; if (n === 3 && i === 2) sz = 2; // ostatni dostaje wolne miejsce
      if (sz > 1 && n > 4 && tryb === 'rywal') sz = 1; var fs = n < 2 ? 1.5 : n < 5 ? 1.12 : n < 7 ? 0.9 : 0.78;
      html += '<div class="okno' + (n > 1 ? ' wiele' : '') + (r || u[0] % 2 ? '' : c === u[0] / 2 - 1 ? ' lewy' : c === u[0] / 2 ? ' prawy' : '') + (n > 2 ? ' niskie' : '') + (n > 4 ? ' male' : '') + '" data-i="' + i + '" style="left:' + c * 100 / u[0] + '%;top:' + r * 100 / u[1] + '%;width:' + sz * 100 / u[0] + '%;height:' + 100 / u[1] + '%;font-size:' + fs + 'rem;--kol:' + g.kolor + '"><div class="filtr"></div><div class="stan1"><div class="gwi"></div><div class="zl"></div><div class="bron"></div></div>' + (n > 1 ? '<div class="kto1"><span>' + Postacie.rysuj(g.postac) + '</span><b>' + esc(g.nick) + '</b></div>' : '') + '<div class="gdzie"><b></b><span></span></div><div class="celD"></div><div class="msg"></div><div class="odpada"></div><div class="imiona"></div><div class="celo"><i></i><i></i><i></i><i></i></div><div class="nam"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17"/><circle class="zy" cx="20" cy="20" r="17"/></svg></div><div class="tra"><svg viewBox="0 0 20 20"><path d="M2 2l5 5M18 2l-5 5M2 18l5-5M18 18l-5-5"/></svg></div></div>';
      return { x: Math.round(c * kw), y: Math.round(r * kh), w: Math.round(kw * sz), h: Math.round(kh), g: g, c: c, r: r, sz: sz, u: u, st: {}, po: n < 5 && n + boty > 1 ? imiona : brak };
    });
    $('#okna').innerHTML = html; kadry.forEach(function (k, i) { k.el = $('.okno[data-i="' + i + '"]'); var m = napisy[k.g.pid], e = k.el.querySelector('.msg'); while (m && m.firstChild) e.appendChild(m.firstChild); if (poczty[k.g.pid]) wlozKartke(k, poczty[k.g.pid]); var im = k.po; k.po = function (rz) { im(k, rz); celownik(k, rz); }; }); nx.clearRect(0, 0, nad.width, nad.height);
    var wolne = u[0] * u[1] - n, kol = Math.min(2, wolne); $('#tabela').className = tryb === 'rywal' && n > 4 && wolne > 0 ? 'on' + (kol > 1 ? ' dwie' : '') : ''; if (wolne > 0 && n > 4) { var t = $('#tabela').style; t.left = (n % u[0]) * 100 / u[0] + '%'; t.top = Math.floor(n / u[0]) * 100 / u[1] + '%'; t.width = wolne * 100 / u[0] + '%'; t.height = 100 / u[1] + '%'; t.fontSize = Math.min(1.35, (45 / u[1] - 1.4) / Math.ceil((n + boty) / kol) / 1.2).toFixed(2) + 'rem'; }
  }
  function brak() {}
  function wlozKartke(k, d) { k.el.insertBefore(d, k.el.querySelector('.gdzie')); } // przed nazwą miejsca, bo na ten czas ją chowa
  /* celownik, ramka z życiem namierzonego celu i krzyżyk trafienia */
  function gdzieJest(e, q, k) { if (!q || q[0] < 0 || q[0] > 1 || q[1] < 0 || q[1] > 1) { if (e.st !== 0) { e.st = 0; e.style.opacity = 0; } return false; } if (e.st !== 1) { e.st = 1; e.style.opacity = 1; } e.style.transform = 'translate(' + (q[0] * k.sw).toFixed(1) + 'px,' + (q[1] * k.sh).toFixed(1) + 'px)'; return true; }
  function celownik(k, rz) {
    var g = k.g, B = Swiat.BRON[g.bron], e = k.ce || (k.ce = { c: k.el.querySelector('.celo'), n: k.el.querySelector('.nam'), t: k.el.querySelector('.tra') }), cel = B.v && g.stan === 'ok' && !g.plywa && !W.scenka && (g.atak || W.t - g.cios < 1.2), gr = (g.gr || 0) + g.z + 13, a = g.patrzyK === undefined ? g.a : g.patrzyK; if (!k.sw || !(k.kl = ((k.kl || 0) + 1) % 40)) { k.sw = k.el.clientWidth; k.sh = k.el.clientHeight; }
    if (cel && !(k.nK = ((k.nK || 0) + 1) % 5)) k.nam = W.namierz(g); if (!cel) k.nam = null; var o = k.nam && (k.nam.auto || k.nam), ro = cel ? 0.35 + Math.min(1, (B.rozp || 0) * 7) + Math.max(0, 1 - (W.t - g.cios) * 6) * (B.od || 0.5) * 0.5 : 0;
    o = o && o.stan !== 'koniec' ? o : null; var wo = o ? (o.gr || 0) + (o.z || 0) + (o.T ? o.T.wy * 0.6 : 10) : 0;
    if (gdzieJest(e.c, cel && (o ? rz(o.x, o.y, wo) : (!g.auto || W.pasazer(g)) && rz(g.x + Math.cos(a) * 260, g.y + Math.sin(a) * 260, gr)), k)) { ro = ro.toFixed(2); if (e.r !== ro) { e.r = ro; [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(function (d, i) { e.c.children[i].style.transform = 'translate(' + d[0] * ro + 'em,' + d[1] * ro + 'em)' + (i > 1 ? ' rotate(90deg)' : ''); }); } }
    if (gdzieJest(e.n, o && rz(o.x, o.y, wo), k)) { o.hpM = Math.max(o.hpM || 1, o.hp || 0); var z = Math.round(Math.max(0, o.hp / o.hpM) * 107); if (e.z !== z) { e.z = z; e.n.querySelector('.zy').style.strokeDasharray = z + ' 200'; } }
    var tr = k.traf; if (gdzieJest(e.t, tr && W.t - tr.t < 0.22 && rz(tr.x, tr.y, tr.h), k)) { if (e.p !== tr.pad) { e.p = tr.pad; e.t.className = 'tra' + (tr.pad ? ' pad' : ''); } }
  }
  /* wylot lufy: przed postacią, trochę z prawej */
  var LUFA = { korek: 14, sikawka: 17, groch: 19, wiatr: 22, mlynek: 17, fajer: 17 };
  function strzal(z, v, h) {
    var S = Scena3D, B = Swiat.BRON[z.br] || {}, l = z.wa ? 4 : LUFA[z.br] || 14, x = z.x + Math.cos(z.a) * l - Math.sin(z.a) * 2.7, y = z.y + Math.sin(z.a) * l + Math.cos(z.a) * 2.7, g = z.pid && W.gracz(z.pid), k = g && !g.auto && g.kam; if (typeof k === 'object' && k && B.od) { var o = B.od * 0.011; k.p -= o; k.odrz = (k.odrz || 0) + o; trz(g, B.od * 0.45); if (B.od > 2) wstrzas(z.pid, 1); }
    if (z.br === 'sikawka') { S.pyl('kropla', x, y, h, 1, 14, { r: 1.1, d: 0.3 }); return; } if (z.br === 'petarda' || z.br === 'zupa') return; var d = B.od > 2 ? 1.5 : 1; S.blysk(x, y, h + 0.6, 7 * d, [1, 0.86, 0.5], 0.06); S.blysk(x, y, h - 3, 26 * d, [0.5, 0.32, 0.12], 0.08); S.pyl('iskra', x, y, h, B.od > 2 ? 5 : 1, 60, { r: 1, d: 0.16, vx: Math.cos(z.a) * 120, vy: Math.sin(z.a) * 120 });
    if (z.br !== 'fajer') S.luska(x - Math.cos(z.a) * (l - 7), y - Math.sin(z.a) * (l - 7), h, z.a, z.br === 'groch' ? '#c8372a' : z.br === 'korek' ? '#c99a5c' : '#d9a83a'); if (B.od > 2 || Math.random() < 0.3) S.pyl('dym', x, y, h, B.od > 2 ? 4 : 1, 22, { r: 3.4, d: 0.6, vx: Math.cos(z.a) * 34, vy: Math.sin(z.a) * 34, vh: 12, k: '#c8c8cc' }); if (z.br === 'fajer') S.pyl('dym', x - Math.cos(z.a) * 30, y - Math.sin(z.a) * 30, h, 8, 60, { r: 6, d: 1 });
  }
  /* imiona innych graczy unoszą się nad głowami; samo imię, bez postaci w kadrze, tylko by myliło */
  function imiona(k, rz) {
    var p = k.im || (k.im = {}), b = k.el.querySelector('.imiona'), w = k.el.clientWidth, h = k.el.clientHeight, widac = [], juz = []; W.gracze.forEach(function (g) {
      if (g === k.g) return; var e = p[g.pid]; if (!e) { e = p[g.pid] = document.createElement('b'); e.textContent = g.nick; e.style.color = g.kolor; b.appendChild(e); } var d = Math.hypot(g.x - k.g.x, g.y - k.g.y), h1 = (g.gr || 0) + (g.auto ? g.auto.z + g.auto.T.wy + 8 : g.z + 24), q = d < 900 && g.stan !== 'nie' && rz(g.x, g.y, h1), tu = q && rz(g.x, g.y, h1 - 14); if (!tu || tu[1] > 1 || g.auto && g.auto === k.g.auto) q = null; // we własnym aucie imion nie ma
      if (!q || q[0] < 0 || q[0] > 1 || q[1] < 0 || q[1] > 1) { if (e.st !== 0) { e.st = 0; e.style.opacity = 0; } return; } if (e.st !== 1) { e.st = 1; e.style.opacity = 1; e.sz = e.offsetWidth; e.wy = e.offsetHeight; } widac.push({ e: e, x: q[0] * w, y: q[1] * h });
    });
    widac.sort(function (m, n) { return n.y - m.y; }).forEach(function (n) { // imiona w tym samym miejscu stają jedno nad drugim, na dole to, które jest najbliżej
      for (var i = 0; i < juz.length; i++) { var o = juz[i]; if (Math.abs(o.x - n.x) < (o.e.sz + n.e.sz) / 2 && Math.abs(o.y - n.y) < o.e.wy) { n.y = o.y - o.e.wy - 0.5; i = -1; } }
      juz.push(n); n.e.style.transform = 'translate(' + n.x.toFixed(1) + 'px,' + n.y.toFixed(1) + 'px) translate(-50%,-100%)';
    });
  }

  /* ---------- napisy ---------- */
  function ustaw(k, kl, v) { if (k.st[kl] === v) return false; k.st[kl] = v; k.el.querySelector('.' + kl).innerHTML = v; return true; }
  function kadr(g) { for (var i = 0; i < kadry.length; i++) if (kadry[i].g === g) return kadry[i]; return null; }
  function msg(g, t, r) { var k = kadr(g); if (!k) return; var e = k.el.querySelector('.msg'), d = document.createElement('div'), o = e.lastChild; if (o && o.textContent === t) return; d.className = r || 'zwykly'; d.textContent = t; e.appendChild(d); while (e.children.length > 3) e.removeChild(e.firstChild); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 3000); }
  function radio(t, cicho) { var r = $('#pasek'), e = el; $('#stacja').className = ''; r.querySelector('p').textContent = t; r.className = 'on'; e.classList.add('mowi'); clearTimeout(radioT); radioT = setTimeout(function () { r.className = ''; e.classList.remove('mowi'); }, 3200 + t.length * 45); if (!cicho) Dzwiek.mow(t); }
  function duzy(a, b, kl, ile) { var d = $('#duzy'); d.innerHTML = '<b>' + esc(a) + '</b>' + (b ? '<span>' + esc(b) + '</span>' : ''); d.className = ''; void d.offsetWidth; d.className = 'on ' + (kl || ''); clearTimeout(duzyT); duzyT = setTimeout(function () { d.className = ''; }, (ile || 4.5) * 1000); }
  function kwestia(kto, t, nick, twarz, pid) { var q = KTO[kto] || KTO.ty, e = $('#napisy'), st0 = $('#stacja').className = '', n = kto === 'ty' ? nick || (W.gracze[0] ? W.gracze[0].nick : 'Ty') : q.n, h = '<span><b style="color:' + q.kol + '">' + esc(n) + '</b>' + esc(t) + '</span>'; e.innerHTML = twarz ? '<span class="zTel"><i style="color:' + q.kol + '">' + Postacie.rysuj(twarz) + '</i>' + h + '</span>' : h; e.className = q.krzyk ? 'on krzyk' : 'on'; el.classList.add('mowi'); el.classList.toggle('naLinii', !!twarz); clearTimeout(kwT); kwT = setTimeout(function () { e.className = ''; el.classList.remove('mowi'); }, 1700 + t.length * 62); if (!q.krzyk) { Dzwiek.graj('kwestia'); Dzwiek.mow(t, q.glos, 1.12); return; } var sy = Math.round(t.length / 3.4); Dzwiek.graj('wrzask', 1, Dzwiek.mow(t, q.glos, 1.28) ? 2 : sy); if (pid) wstrzas(pid, 2, sy); } // Kasia: wielkie litery (styl.css), wrzask i trzęsący się telefon; bez polskiego głosu słychać sam jazgot

  /* ---------- pady ---------- */
  function przyjmij(g, m) {
    var p = pady[g.pid] || (pady[g.pid] = { s: null }), q = W && W.gracz(g.pid);
    if (m.t === 'p2p') { if (typeof m.sdp !== 'string' || m.sdp.length > 9000) return; if (p.L) p.L.zamknij(); p.ost = ''; p.L = Lacze.odbierz(m.sdp, function (o) { TV.nadaj(g, o); }, function (z) { TV.przyjmij(g.pid, z); }); return; }
    if (!q || !Array.isArray(m.k) || !Array.isArray(m.c) || !Array.isArray(m.l)) return; var c = m.c.map(Number), l = m.l.map(Number);
    if (p.s !== m.s) { if (p.s !== null && m.s < p.s && Date.now() - p.kiedy < 2500) return; /* starsza karta przejmuje pada, gdy nowsza zamilknie */ p.s = m.s; p.nr = -1; p.ost = ''; p.hud = 0; p.c = c; p.l = l; } if (!(m.nr > p.nr)) return; p.nr = m.nr; p.kiedy = Date.now();
    p.k = [Math.max(-1, Math.min(1, m.k[0] / 12 || 0)), Math.max(-1, Math.min(1, m.k[1] / 12 || 0))]; p.b = m.b | 0; p.okno = OKNA.hasOwnProperty(m.o) ? m.o : '';
    var i, d = c.map(function (v, j) { var r = v - (p.c[j] || 0); return r > 0 && r < 20 ? r : 0; }), stuk = d[0] || d[1] || d[5], ter = Date.now(); p.c = c; if (wst) { if (stuk || p.b & 8) { wst.t = 99; oddech(p); } p.l = l; return; } if (film && film.g === q) { if (film.t > 0.8 && (stuk || p.b & 8)) { film.t = 99; oddech(p); } p.l = l; return; }
    if (W.scenka || sce) { if (stuk && M) M.pomin(); } else if (ter < p.spok) { if (stuk) p.spok = Math.min(Math.max(p.spok, ter + 450), p.spokM); } else { if (d[0]) akcjaPada(q, p); if (d[1]) W.skok(q); if (p.b & 8) p.raz = 4; } for (i = 0; i < d[2]; i++) W.zmienBron(q, 1); if (d[3] && q.auto) nastepnaStacja(); if (d[4]) { q.widok = (q.widok || 1) % 3 + 1; }
    var lx = l[0] - p.l[0], ly = l[1] - p.l[1]; p.l = l; if ((lx || ly) && q.kam && typeof q.kam === 'object' && Math.abs(lx) < 900) { q.kam.a = Scena3D.kat(q.kam.a + lx * 0.0075); q.kam.p += ly * 0.005; q.kam.wol = !q.auto ? 2.2 : W.pasazer(q) ? 5 : 1.3; }
  }
  /* Stukanie w rozmowie tylko ją przewija, a przez chwilę po niej (póki trwa ta sama seria stuknięć) nie znaczy nic: rozpędzony palec nie wysadzi z auta ani nie wsadzi do cudzego. */
  function oddech(p) { p.spok = p.spokM = Date.now() + 5000; requestAnimationFrame(function () { p.spok = Date.now() + 700; p.spokM = p.spok + 1800; }); } // od następnej klatki, bo pierwsza po rozmowie bywa dłuższa niż 0,7 s
  /* „Wysiądź” leży obok Gazu, więc w pędzie (ponad 60 km/h) wyrzuca z auta dopiero przytrzymany, a muśnięcie tylko podpowiada */
  function akcjaPada(g, p) { var c = g.auto; if (c && !c.T.lata && !c.dach && !c.pali && W.jazda(c) > 167) p.skacz = Date.now(); else W.akcja(g); }
  function skacz(g, p) { if (!g.auto) p.skacz = 0; else if (!(p.b & 32)) { p.skacz = 0; W.info(g, 'Przytrzymaj, żeby wyskoczyć', 'zle'); wstrzas(g.pid, 1); } else if (p.kiedy - p.skacz > 240) { p.skacz = 0; W.akcja(g); } } // czas liczą wiadomości z pada (telefon dosyła jedną po 0,3 s), a nie klatki, bo te bywają dłuższe
  /* Cicha pauza: gdy przy telewizorze gra jedna osoba (rywale z komputera się nie liczą), otwarta na telefonie mapa, menu albo sklep zatrzymuje świat.
     Telefon, który przestał się odzywać, niczego tu nie trzyma: po pięciu sekundach tv.js robi zwykłą pauzę „Czekam na telefon” (stąd 6,5 s, żeby świat nie drgnął pomiędzy). */
  var OKNA = { mapa: 'Mapa na telefonie', menu: 'Menu na telefonie', sklep: 'Zakupy na telefonie', ponow: 'Jeszcze raz? Wybierz na telefonie' };
  function cicho() { var l = TV.gracze(), p = l.length === 1 && pady[l[0].pid], t = p && !TV.pauza() && Date.now() - p.kiedy < 6500 && OKNA[p.okno] || '', e = $('#cicha'); if (e.st !== t) { e.st = t; e.textContent = t; e.className = t ? 'on' : ''; } return !!t; }
  function steruj() {
    ludzie().forEach(function (g) {
      var p = pady[g.pid], b, k, a, v; if (g.auto_) return; if (p && p.skacz) skacz(g, p); if (!p || !p.k || Date.now() - p.kiedy > 2500 || W.scenka || wst || film && film.g === g) { g.k = [0, 0]; g.kier = g.gaz = g.ham = g.reczny = g.przod = g.atak = g.klakson = 0; g.bot = false; return; }
      b = p.b; k = p.k; a = g.patrzyK === undefined ? g.a : g.patrzyK; g.patrzy = a; g.atak = (b & 8 || p.raz > 0) && !(p.spok > Date.now()) ? 1 : 0; if (p.raz) p.raz--; g.klakson = b & 16 ? 1 : 0; g.k = [-Math.cos(a) * k[1] - Math.sin(a) * k[0], -Math.sin(a) * k[1] + Math.cos(a) * k[0]]; g.bot = false;
      if (!g.auto) return; if (W.pasazer(g)) { g.k = [0, 0]; g.kier = g.gaz = g.ham = g.reczny = g.przod = 0; if (g.atak && g.kam.wol < 2) g.kam.wol = 2; return; } // pasażer tylko się rozgląda i strzela, a kamera nie ucieka mu wtedy za auto
      var gaz = b & 1 ? 1 : 0, ham = b & 2 ? 1 : 0, r = b & 4 ? 1 : 0;
      if (g.auto.T.lata) { g.gaz = gaz; g.ham = ham; g.kier = k[0]; g.przod = -k[1]; g.reczny = 0; return; }
      if (g.fory && !ham && !r) { v = Math.hypot(k[0], k[1]); if (v < 0.2 && gaz) { g.k = [Math.cos(g.auto.a), Math.sin(g.auto.a)]; } g.bot = true; return; } // „łatwe sterowanie”: auto jedzie tam, gdzie pokazuje gałka
      if (!gaz && !ham && Math.abs(k[1]) > 0.55 && !p.pedaly) { if (k[1] < 0) gaz = 1; else ham = 1; } if (b & 3) p.pedaly = 1;
      g.gaz = gaz; g.ham = ham; g.reczny = r; g.kier = Math.sign(k[0]) * Math.pow(Math.abs(k[0]), 1.35);
    });
  }
  function nastepnaStacja() { var s = Dzwiek.stacja(Dzwiek.ktora() + 1); stacjaNapis(s); }
  function stacja(g, n) { var q = W && W.gracz(g.pid); n = +n; if (q && q.auto && Dzwiek.STACJE[n]) stacjaNapis(Dzwiek.stacja(n)); }
  function stacjaNapis(s, ile) { var e = $('#stacja'); if ($('#pasek').className || $('#napisy').className) return; e.innerHTML = '<b>' + esc(s.n) + '</b>' + (s.op ? '<span>' + esc(s.op) + '</span>' : ''); e.className = 'on'; clearTimeout(napisT); napisT = setTimeout(function () { e.className = ''; }, ile || 3200); }
  function naTelefon(g, m) { var p = pady[g.pid], t = TV.daj1(g.pid); if (!t) return; if (!(p && p.L && p.L.wyslij(m))) TV.nadaj(t, m); }
  function wstrzas(pid, s, kr) { var p = pady[pid], g = W.gracz(pid); if (!p || !g || Date.now() - (p.wst || 0) < 450) return; p.wst = Date.now(); naTelefon(g, kr ? { t: 'brz', s: s, kr: kr } : { t: 'brz', s: s }); } // kr: ile sylab wrzasku z głośnika telefonu
  /* znacznik z mapy wygrywa z każdym celem, a cel misji zostaje wtedy żółtą kropką (g.cel2) */
  function celZwykly(g) { return W.celMisji && W.celMisji(g) || (g.znacznik ? g.cel2 : g.cel) || null; }
  function celG(g) { var z = g.znacznik; return z ? { x: z[0], y: z[1], t: 'Znacznik' } : celZwykly(g); }
  /* inni gracze na mapach: auto to jedna kropka z imionami wszystkich w środku, a kto jedzie razem ze mną, ten nie ma osobnej */
  function inni(g) { return W.gracze.filter(function (q) { return q !== g && q.stan !== 'nie' && !W.pasazer(q) && !(g.auto && q.auto === g.auto); }); }
  function nicki(q) { return (q.auto ? W.zaloga(q.auto).reverse() : [q]).map(function (o) { return o.nick; }).join(', '); }
  function hudTelefonu(teraz) {
    var lu = ludzie(); lu.forEach(function (g) {
      var p = pady[g.pid] || (pady[g.pid] = {}), szybko = p.L && p.L.zywe; var n = !g.auto && g.stan === 'ok' ? W.najblAuto(g) : null, ld = W.lada(g, n), tl = tel ? tel.hud(g) : 0, wazne = [g.auto ? g.auto.id * (W.pasazer(g) ? -1 : 1) : 0, n ? 1 : 0, ld ? ld.n : '', g.bron, g.gw, g.stan === 'nie', !!W.scenka, g.laduje ? 1 : 0, tl ? tl[0] + '/' + tl[3] : 0].join(), minelo = teraz - (p.hud || 0); if (minelo < (szybko ? 160 : Math.max(900, 130 * lu.length)) && !(wazne !== p.wazne && minelo > 150)) return; p.hud = teraz; p.wazne = wazne; var c = celG(g), c2 = g.znacznik && celZwykly(g);
      var m = { t: 'hud', z: Math.round(g.kasa), g: g.gw, h: Math.round(g.hp), p: Math.round(g.pancerz || 0), b: g.bron, n: g.arsenal[g.bron] === undefined || !Swiat.BRON[g.bron].ile ? -1 : g.arsenal[g.bron], mg: Swiat.BRON[g.bron].mag ? W.wMag(g) : -1, l: g.laduje ? 1 : 0, u: Swiat.KOLEJ.filter(function (b) { return g.arsenal[b] > 0; }).map(function (b) { return Swiat.BRON[b].ile ? b + ':' + Math.ceil(g.arsenal[b]) : b; }).join(), a: g.auto ? g.auto.T.n : '', f: W.pasazer(g) ? 3 : g.auto ? (g.auto.T.lata ? 2 : 1) : 0, w: !n ? '' : W.zaprasza(n) ? 'Dosiądź się' : n.T.n, s: ld ? ld.nazwa : '', x: Math.round(g.x), y: Math.round(g.y), r: Math.round((g.auto ? g.auto.a : g.a) * 100) / 100, c: c ? [Math.round(c.x), Math.round(c.y), c.t || ''] : 0, c2: c2 ? [Math.round(c2.x), Math.round(c2.y)] : 0, zn: g.znacznik ? [Math.round(g.znacznik[0]), Math.round(g.znacznik[1])] : 0, mi: M && M.wTrakcie() ? 1 : 0, m: 1 + W.gracze.filter(function (q) { return Math.round(q.kasa) > Math.round(g.kasa); }).length, o: inni(g).map(function (q) { return [Math.round(q.x), Math.round(q.y), q.kolor, nicki(q)]; }), i: lu.length, k: g.kolor, d: W.odkryte.dolina ? Czestochowa.KARTKI.reduce(function (s, q, i) { return s + (W.odkryte[q.id] ? 2 << i : 0); }, 1) : 0, e: g.stan === 'nie' ? 1 : W.scenka || wst ? 2 : 0, q: punktyMapy().map(function (q) { return [Math.round(q.x), Math.round(q.y), q.t, q.k, q.n]; }), tel: tl, nie: tel ? tel.nieodebrane(g) : [], sta: Dzwiek.ktora(), zw: g.zw || 0 }, s = JSON.stringify(m);
      if (s === p.ost && !szybko) return; p.ost = s; naTelefon(g, m);
    });
  }
  /* pocztówki do zebrania, widoczne na mapie po odkryciu doliny */
  function kartki() { return W.odkryte.dolina ? Czestochowa.KARTKI.filter(function (q) { return !W.odkryte[q.id]; }).map(function (q) { return { x: q.x, y: q.y, t: '?', k: '#ffe9a8', r: 0.72 }; }) : []; }
  function punktyMapy() { return (W.punkty || []).map(function (p) { return { x: p.x, y: p.y, t: p.lit, k: p.kol, n: (KTO[p.kto] || {}).n, kraw: 1, r: 1 }; }); }

  /* ---------- sklepy na telefonie ---------- */
  function sklep(g, s) {
    var t = TV.daj1(g.pid), el1 = [], B = Swiat.BRON; if (!t) return;
    if (s.typ === 'bron') { Swiat.KOLEJ.forEach(function (b) { if (B[b].cena) el1.push({ id: b, n: B[b].n, c: B[b].cena, op: B[b].ile ? '+' + B[b].ile + ' szt.' : g.arsenal[b] ? 'masz' : 'na zawsze', i: b }); }); el1.push({ id: 'pancerz', n: 'Kamizelka', c: 200, op: 'pochłania ciosy', i: 'pancerz' }); }
    if (s.typ === 'jedzenie') el1 = [{ id: 'mala', n: 'Mała porcja', c: 10, op: '+35 zdrowia' }, { id: 'duza', n: 'Duża porcja', c: 25, op: 'pełne zdrowie' }, { id: 'kawa', n: 'Kawa z termosu', c: 30, op: 'turbo na 45 s' }];
    if (s.typ === 'ciuchy') { for (var i = 0; i < 8; i++) { var q = Postacie.wyglad(g.postac, i); el1.push({ id: String(i), n: i ? Postacie.STROJE[i][2] : 'Własne ciuchy', c: 50, op: i === g.stroj ? 'masz na sobie' : 'gubi pierwszą gwiazdkę', kol: [q.koszula, q.spodnie] }); } }
    if (s.typ === 'meta') el1 = [{ id: 'spij', n: 'Drzemka', c: 0, op: 'pełne zdrowie, mija 8 godzin' }]; if (!el1.length) return; if (/^(bron|jedzenie|ciuchy)$/.test(s.typ) && !(W.napady[s.n] > W.t) && Swiat.KOLEJ.some(function (b) { return b !== 'piesc' && g.arsenal[b] > 0; })) el1.push({ id: 'napad', n: 'To jest napad!', c: 0, ce: '100–300 zł', op: 'kasa z lady, potem policja', i: 'korek' }); sklepy[g.pid] = s.n; TV.nadaj(t, { t: 'sklep', typ: s.typ, n: s.nazwa, z: Math.round(g.kasa), el: el1 });
  }
  /* po nieudanej misji każdy telefon pyta, czy od razu próbować jeszcze raz; decyduje pierwszy, kto dotknie */
  var pytam = null, wpadki = {}; function spytaj() { pytam = W.ponow; var id = pytam.m.id, ile = wpadki[id] = (wpadki[id] || 0) + 1; ludzie().forEach(function (g) { var t = TV.daj1(g.pid); if (t) TV.nadaj(t, { t: 'sklep', typ: 'ponow', n: 'Misja nieudana', z: Math.round(g.kasa), el: [{ id: 'ponow', n: 'Jeszcze raz', c: 0, ce: '', op: pytam.punkt.nr > 1 ? 'od ostatniego etapu' : 'od razu, bez rozmowy' }].concat(ile > 1 && !g.fory ? [{ id: 'latwiej', n: 'Jeszcze raz, ale łatwiej', c: 0, ce: '', op: 'włącza łatwe sterowanie: auto jedzie za gałką, a ciosy mniej bolą' }] : [], [{ id: 'odpusc', n: 'Odpuść', c: 0, ce: '', op: 'zlecenie poczeka' }]) }); }); }
  function koniecPytania() { pytam = null; ludzie().forEach(function (g) { var t = TV.daj1(g.pid); if (t && sklepy[g.pid] === undefined) TV.nadaj(t, { t: 'sklep', el: [] }); }); }
  function kup(g, co) { var q = W && W.gracz(g.pid); if (!q) return; if (co === 'ponow' || co === 'odpusc') { if (M && W.ponow) { if (co === 'ponow') M.ponow(); else M.odpusc(); koniecPytania(); } return; } if (co === 'napad') { var b = W.kup(q, co); delete sklepy[g.pid]; TV.nadaj(g, b ? { t: 'sklepO', e: b, z: Math.round(q.kasa) } : { t: 'sklep', el: [] }); return; } var e = q.przy ? W.kup(q, String(co)) : 'Podejdź do lady'; if (e) TV.nadaj(g, { t: 'sklepO', e: e, z: Math.round(q.kasa) }); else { TV.nadaj(g, { t: 'sklepO', e: '', z: Math.round(q.kasa) }); if (q.przy && q.przy.typ !== 'meta') sklep(q, q.przy); } if ($('#cicha').st) { var kd = kadr(q), zd = W.zd; if (kd) ustaw(kd, 'zl', R.liczba(q.kasa) + ' zł'); W.zd = []; zd.forEach(zdarzenie); } } // świat stoi, ale kasa i brzęk mają być od razu
  function bron(g, v) { var q = W && W.gracz(g.pid); if (q) W.wezBron(q, String(v)); }
  function gps(g, v) { var q = W && W.gracz(g.pid); if (!q) return; q.znacznik = Array.isArray(v) && isFinite(v[0]) && isFinite(v[1]) ? [Math.max(0, Math.min(Plan.SZER, +v[0])), Math.max(0, Math.min(Plan.WYS, +v[1]))] : null; q.gpsT = 0; }

  /* ---------- zdarzenia świata → obraz i dźwięk ---------- */
  function blisko(z) { var d = 1e9; W.gracze.forEach(function (g) { if (!g.komp) d = Math.min(d, Math.hypot(g.x - z.x, g.y - z.y)); }); return Math.max(0, 1 - d / 820); }
  function dzwiek(n, v, co, b) { var t = Date.now(); if (v < 0.05 || t - (dzw[n] || 0) < (co || 80)) return; dzw[n] = t; Dzwiek.graj(n, Math.min(1, v), b); }
  function trz(g, s) { if (g.kam && typeof g.kam === 'object') g.kam.trz = Math.max(g.kam.trz || 0, s); }
  var CUDZE = { cyk: 1, gwiazdka: 1, mandat: 1, nokaut: 1, punkt: 1, krasnal: 1, podnies: 1, wsiadl: 1, sklep: 1, sen: 1 }; // u rywala z komputera to jego prywatna sprawa
  function zdarzenie(z) {
    var v = z.x ? blisko(z) : 1, g = z.pid && W.gracz(z.pid), kp = !!(g && g.komp), S = Scena3D, h = z.x ? (v > 0 ? S.grunt(z.x, z.y) : 0) + (z.z || 0) : 0; if (kp && CUDZE[z.co]) return; switch (z.co) {
      case 'info': if (g) msg(g, z.tekst, z.rodzaj); break; case 'radio': radio(z.tekst); break; case 'kwestia': kwestia(z.kto, z.tekst, z.nick, z.tel, z.do); break; case 'misja': misja(z); break;
      case 'stuk': if (v > 0) { S.pyl('iskra', z.x, z.y, h + 7, Math.min(10, 2 + z.sila / 50 | 0), 150, { r: 1.6, d: 0.45 }); if (z.sila > 170) S.pyl('dym', z.x, z.y, h + 5, 3, 40, { r: 6, d: 0.6 }); dzwiek('stuk', v * Math.min(1, z.sila / 340)); } break;
      case 'wstrzas': if (g) { trz(g, Math.min(9, z.sila / 45)); wstrzas(z.pid, 2); } break;
      case 'bum': S.blysk(z.x, z.y, h + 16, 130, [1, 0.8, 0.45], 0.16); S.blysk(z.x, z.y, h + 14, 60, [1, 1, 0.9], 0.1); S.fala(z.x, z.y, h, (z.r || 110) * 1.15); if (h < 12) S.slad2(z.x, z.y, (z.r || 110) * 0.4, 0.72, 30); S.pyl('odlam', z.x, z.y, h + 8, 22, 260, { r: 1.3, d: 1.5, k: '#2a2a30', vh: 230 }); S.pyl('ogien', z.x, z.y, h + 10, 30, 210, { r: 17, d: 0.75 }); S.pyl('ogien', z.x, z.y, h + 26, 12, 60, { r: 24, d: 0.95, vh: 120 }); S.pyl('dym', z.x, z.y, h + 26, 18, 90, { r: 22, d: 2.2, k: '#3a3740' }); S.pyl('iskra', z.x, z.y, h + 10, 24, 330, { r: 2, d: 1.1 }); dzwiek('bum', v); W.gracze.forEach(function (q) { var d = Math.hypot(q.x - z.x, q.y - z.y); if (d < 480) { trz(q, 13 * (1 - d / 480)); if (d < 180) wstrzas(q.pid, 3); } }); break;
      case 'plusk': S.pyl('kropla', z.x, z.y, h + 2, 22, 120, { r: 2.6, d: 0.9 }); dzwiek('chlup', v); break; case 'hydrant': S.pyl('kropla', z.x, z.y, h + 4, 26, 60, { r: 2.4, d: 1.5, vh: 210 }); dzwiek('chlup', v * 0.6); break;
      case 'strzal': if (v > 0) { strzal(z, v, h); dzwiek(z.br === 'petarda' ? 'rzut' : 'strzal', v * 0.8, z.br === 'sikawka' ? 60 : 45, z.br); } break;
      case 'przeladuj': dzwiek('przeladuj', v * 0.8, 120, z.ile); break; case 'rozlew': S.pyl('iskra', z.x, z.y, h + 3, 14, 110, { k: '#d8e4e8', r: 1.3, d: 0.6 }); S.blysk(z.x, z.y, h + 8, 60, [1, 0.6, 0.2], 0.3); S.slad2(z.x, z.y, 46, 0.8, 26); dzwiek('brzek', v); dzwiek('syk', v, 300); break;
      case 'traf': if (g) { var kt = kadr(g); if (kt) kt.traf = { x: z.x, y: z.y, h: h, t: W.t, pad: z.pad }; if (v > 0 && z.w === 'cialo') S.pyl('dym', z.x, z.y, h, 2, 26, { k: '#f2ece0', r: 2.4, d: 0.35 }); if (!kp) dzwiek(z.pad ? 'padl' : 'traf', 0.7, 50); } break;
      case 'iskra': if (v > 0) { S.pyl('iskra', z.x, z.y, h, 4, 90, { r: 1.1, d: 0.3 }); S.pyl('odlam', z.x, z.y, h, 2, 60, { r: 0.6, d: 0.7, k: '#a89c8c', vh: 60 }); S.pyl('dym', z.x, z.y, h, 1, 14, { r: 3.4, d: 0.5, k: '#b8b0a4', vh: 14 }); } break; case 'klap': dzwiek('klap', v * 0.8); break; case 'oj': dzwiek('oj', v * 0.7, 160); break; case 'brzek': S.pyl('iskra', z.x, z.y, h + 6, 5, 90, { k: '#d8c08c', r: 1.8, d: 0.6 }); dzwiek('brzek', v * 0.7); break;
      case 'trafiony': if (g) { wstrzas(z.pid, 1); var k = kadr(g); if (k) { k.boli = W.t; } } break; case 'klakson': dzwiek(z.typ === 'pieszo' ? 'hej' : /bus|smiec|traktor|opanc/.test(z.typ) ? 'klaksonB' : 'klakson', v * (z.cicho ? 0.22 : 0.8), 200); break;
      case 'moneta': if (v > 0) S.pyl('iskra', z.x, z.y, h + 8, 3, 50, { k: '#ffd23a', r: 1.6, d: 0.4 }); if (!kp) dzwiek('moneta', 0.6, 60); break; case 'cyk': dzwiek('moneta', 0.35, 60); break; case 'kasa': if (g && z.ile > 0) g.zw = (g.zw || 0) + z.ile; if (z.ile > 0 && v > 0) S.pyl('iskra', z.x, z.y, h + 12, 14, 120, { k: '#7dff8a', r: 2, d: 0.8 }); if (!kp) { dzwiek('kasa', 0.9); wstrzas(z.pid, 1); } break;
      case 'alarm': dzwiek('alarm', v, 500); break; case 'gwiazdka': dzwiek('gwiazdka', 0.8, 900); break; case 'mandat': dzwiek('kajdanki', 1); wstrzas(z.pid, 2); break; case 'nokaut': dzwiek('padam', 1); wstrzas(z.pid, 2); break; case 'ogien': dzwiek('syk', v, 600); break; case 'wrak': break; case 'lakier': if (v > 0) S.pyl('dym', z.x, z.y, h + 8, 20, 60, { k: '#ff8ad1', r: 12, d: 1.2 }); dzwiek('syk', kp ? v : 1); break;
      case 'drzwi': dzwiek('drzwi', v * 0.8, 80, z.f); break; case 'rzut': dzwiek('rzut', v * 0.6); break; case 'hop': dzwiek('hop', v * 0.5); break; case 'klik': dzwiek('klik', v); break; case 'podnies': dzwiek('ladunek', 0.9); dzwiek('punkt', 0.5); break; case 'punkt': case 'krasnal': dzwiek('punkt', 0.9); break; case 'impreza': dzwiek('gong', 1); break; case 'ulotki': S.pyl('dym', z.x, z.y, 300, 26, 160, { k: '#ffffff', r: 4, d: 2.6 }); dzwiek('ulotki', 1); break;
      case 'odkrycie': Mapa.odkryj(1); if (g) { duzy('Częstochowa', 'tunel wcale nie był zamknięty', 'tytul', Czestochowa.LOT_ILE - 0.6); Dzwiek.graj('dzwony', 0.9); przelot(g); zapiszFabule(); } break; case 'pocztowka': if (g) { dzwiek('aparat', 1); dzwiek('punkt', 0.7); wstrzas(z.pid, 1); pocztowka(g, z); zapiszFabule(); } break;
      case 'wsiadl': if (g && !Dzwiek.ktora() && !W.bylaStacja) { W.bylaStacja = 1; stacjaNapis(Dzwiek.stacja(1 + R.los(4))); } else if (g && Dzwiek.ktora()) stacjaNapis(Dzwiek.STACJE[Dzwiek.ktora()]); break; case 'sklep': if (g) { dzwiek('dzwonek', 1); sklep(g, { typ: z.typ, n: z.n, nazwa: (g.przy || {}).nazwa || '' }); } break; case 'sen': dzwiek('punkt', 1); break;
    }
  }
  function misja(z) {
    if (z.stan === 'start') { $('#misja b').textContent = z.n; Dzwiek.graj('start'); duzy(z.n, 'misja', 'misjaS', 3.2); } if (z.stan === 'ok') { duzy('Misja zaliczona', '+' + R.liczba(z.nag) + ' zł', 'ok', 6); Dzwiek.graj('zaliczona'); W.gracze.forEach(function (g) { wstrzas(g.pid, 3); }); zapiszFabule(); if (z.id === 'final' && !z.powt) setTimeout(napisyKoncowe, 6500); } if (z.stan === 'znowu') { el.classList.remove('zlaM'); W.gracze.forEach(function (g) { g.wrocT = -99; }); $('#misja b').textContent = z.n; Dzwiek.graj('start'); duzy(z.n, 'jeszcze raz', 'misjaS', 2.4); } if (z.stan === 'zle') { var pl = ludzie(), pd = pl.filter(function (g) { return g.pad && (pl.length < 2 || padTrwa(g) < 0.45); })[0]; if (pd) { pd.pad.zle = z.czemu; pd.pad.pyta = 1; } else { zlaMisja(z.czemu); Dzwiek.graj('porazka'); if (W.ponow) spytaj(); } }
  }
  function napisyKoncowe() { if (!trwa) return; Dzwiek.graj('zaliczona'); duzy('Krzywogród jest wasz', 'Blok uratowany. Miasto zostaje do dyspozycji: biznesy, krasnale i rozróba.', 'ok', 12); radio('Tu Radio Blok. Prezes Krzywy wyjechał. Podobno na zawsze.'); }

  /* ---------- porażka jak scena z filmu ---------- */
  /* Szpital albo komenda (g.pad ze swiat.js): w oknie tej osoby obraz szarzeje, a kamera ją okrąża (scena3d.js); tu są napis, uderzenie i czas.
     Gdy gra jedna osoba, świat zwalnia do jednej trzeciej, a scena trwa tyle samo. Kto wraca do gry, temu g.pad znika i wszystko gaśnie od razu. */
  var zleT; function padTrwa(g) { return g.pad.ile - (g.do - W.t); }
  function napisP(g) { var a = g.gdzie === 'komenda', z = g.pad.zle; return (a ? '<i class="tasma"></i>' : '<svg class="tetno" viewBox="0 0 600 60" preserveAspectRatio="none"><path d="M0 34H190l10-9 10 9h12l8 9 14-40 14 54 9-23h16l12-10 12 10h36l8 6 10-24 11 30 7-12H600"/></svg>') + '<b class="' + (a ? 'areszt' : 'szpital') + '">' + (z ? 'Misja nieudana' : a ? 'Zgarnięty' : 'Do szpitala') + '</b>' + (z ? '<span>' + esc(z) + '</span>' : ''); }
  function zlaMisja(czemu) { duzy('Misja nieudana', czemu, 'zle', 5); el.classList.add('zlaM'); clearTimeout(zleT); var e = el; zleT = setTimeout(function () { e.classList.remove('zlaM'); }, 5000); } // przy kilku oknach napis o misji gasi napisy w oknach
  function porazki(dt) {
    var lu = ludzie(), wd = dt; lu.forEach(function (g) {
      var p = g.pad, k = kadr(g), e; if (k && k.st.pad !== !!p) { k.st.pad = !!p; k.el.classList.toggle('wpadka', !!p); k.el.classList.toggle('juz', !!p && !!p.nap); if (!p) ustaw(k, 'odpada', ''); } if (!p) return; // juz: okna złożono na nowo w trakcie sceny (inna jakość, nowa osoba), napis nie wpada drugi raz
      e = padTrwa(g); if (lu.length < 2) { wd = dt * Math.max(0.34, 1 - e * 2.6); g.do -= dt - wd; }
      if (e > 0.5) { if (p.zle && lu.length > 1) {  if (!p.nap) zlaMisja(p.zle); } else if (k) ustaw(k, 'odpada', napisP(g)); p.nap = 1; }
      if (e > 0.7 && !p.bec) { p.bec = 1; Dzwiek.graj('wpadka', lu.length > 1 ? 0.7 : 1); trz(g, 7); wstrzas(g.pid, 3); }
      if (p.zle && e > 1.1 && !p.melodia) { p.melodia = 1; Dzwiek.graj('porazka'); } if (p.pyta && e > 2.6) { p.pyta = 0; if (W.ponow) spytaj(); } // pytanie na telefonie zatrzymuje świat, więc czeka na koniec sceny
    }); el.classList.toggle('sampadl', wd < dt); return wd;
  }

  /* ---------- pętla ---------- */
  /* Zwolnione tempo: gdy jedyna osoba przy telewizorze (rywale z komputera się nie liczą) ma na telefonie otwarte koło broni albo stacji, świat zwalnia i można spokojnie wybrać. */
  function zwolnij(dt) {
    var l = TV.gracze(), p = l.length === 1 && pady[l[0].pid], g = p && W.gracz(l[0].pid), t = !!g && !!(p.b & 64) && Date.now() - p.kiedy < 1500 && g.stan === 'ok' && !W.scenka && !wst && !film; el.classList.toggle('wolno', t);
    wolno += ((t ? 0.25 : 1) - wolno) * (1 - Math.exp(-dt * (t ? 14 : 6))); if (!t && wolno > 0.985) wolno = 1; return wolno;
  }
  function petla(t) {
    if (!trwa) return; requestAnimationFrame(petla); var ms = t - poprz; poprz = t; var dt = Math.min(0.12, ms / 1000); if (!(dt > 0)) return; var stoi = cicho(); if (TV.pauza() || stoi) { Dzwiek.ucisz(); AJ.od = 0; return; } if (nowyRoz) { nowyRoz = 0; rozmiar(); hudT = 0; }
    var t0 = performance.now(), T = TV.TEMPO, n, i; dt *= Math.min(T, 4); var wd = porazki(dt) * zwolnij(dt); if (tryb === 'rywal' && !wst) { zost -= wd; W.zostalo = zost; if (zost <= 0) return zakoncz('czas'); } steruj(); n = Math.max(1, Math.ceil(dt * JAK[poziom][2] - 0.15)); for (i = 0; i < n; i++) W.krok(wd / n); if (film) lec(dt);
    var zd = W.zd; W.zd = []; zd.forEach(zdarzenie); efekty(wd); var kk = kadry, s = W.scenka; if (wst) { ladowanie(dt); if (wst) kk = [{ x: 0, y: 0, w: plotno.width, h: plotno.height, g: wst.g }]; }
    if (s) { if (!sce || sce.s !== s) document.body.classList.add('scenka'); if (!sce || sce.s !== s || sce.nr !== s.i) sce = ujecie(s); sce.kam.wol = 99; if (sce.blisko) sce.odl -= dt * 0.9; else sce.kam.a -= dt * 0.045; kk = [{ x: 0, y: 0, w: plotno.width, h: plotno.height, g: sce }]; } else if (sce) { sce = null; Object.keys(pady).forEach(function (q) { oddech(pady[q]); }); document.body.classList.remove('scenka'); W.gracze.forEach(function (g) { if (g.auto || g.komp) g.nowaKam = 1; else { g.nowaKam = 0; g.kam = { a: zaPlecami(g), p: 0.22, d: 80, x: g.x, y: g.y, h: 20, trz: 0, wol: 0 }; } }); }
    Scena3D.klatka(W, wd, wst ? wst.g : sce);
    Scena3D.rysuj(kk, dt); if (t > hudT) { hudT = t + (kadry.length > 4 ? 140 : 80); hud(t); } if (t > telT) { telT = t + 50; hudTelefonu(t); } if (t > sync) { sync = t + 500; zgraj(); }
    praca = performance.now() - t0; sr += (Math.min(ms, 400) - sr) * 0.03; if (!STALY) automat(t, ms);
  }
  /* Automat jakości patrzy na okna po 1,5 s. Obniża, dopóki to coś daje. Gdy dwa razy nic nie dało (ekran 30 Hz, zajęty procesor), wraca do ładniejszego obrazu. Gdy jest zapas, ostrożnie próbuje w górę. */
  var AJ = {}, STALY = /[?&]obraz=([1-6])/.exec(location.search);
  function naPoziom(p) { poziom = p; pisz(ZJ, p + 1); nowyRoz = 1; AJ.czek = 1; }
  function automat(t, ms) {
    if (document.hidden || ms > 2000 || sce || wst || film) { AJ.od = 0; return; } if (!AJ.od) { AJ.od = t; AJ.n = 0; return; } AJ.n++; if (t - AJ.od < 1500 || AJ.n < 4) return;
    var s = (t - AJ.od) / AJ.n; AJ.od = t; AJ.n = 0; if (AJ.czek > 0) { AJ.czek--; return; } AJ.naj = Math.min(AJ.naj || 99, s);
    if (AJ.przed) { if (s > AJ.przed * 0.9) { if (++AJ.bez > 1) { AJ.blok = s * 1.25; AJ.przed = AJ.bez = 0; naPoziom(AJ.skad); return; } } else { AJ.bez = 0; AJ.skad = poziom; } AJ.przed = 0; }
    if (AJ.prob && s > 24) { AJ.prob = 0; AJ.potem = t + (AJ.ile = Math.min(1440000, (AJ.ile || 90000) * 2)); naPoziom(poziom + 1); return; } AJ.prob = 0;
    if (s > 27 && s > (AJ.blok || 0) && poziom < JAK.length - 1) { if (!AJ.bez) AJ.skad = poziom; AJ.przed = s; AJ.dobre = 0; naPoziom(poziom + 1); return; }
    AJ.dobre = s < Math.min(23, Math.max(19, AJ.naj * 1.08)) ? (AJ.dobre || 0) + 1 : 0; if (AJ.dobre > 7 && poziom > (iluW > 4 ? 1 : 0) && t > (AJ.potem || 0)) { AJ.dobre = 0; AJ.prob = 1; naPoziom(poziom - 1); }
  }
  /* Odkrycie Częstochowy: w oknie odkrywcy kamera leci nad Alejami pod wieżę, a auto czeka i rusza dalej z tą samą prędkością. */
  function przelot(g) { var m = M && M.hud(); if (!kadr(g) || W.scenka || wst || film || (m && m.n)) return radio(ODK); film = { t: 0, g: g, c: g.auto, v: g.auto && [g.auto.vx, g.auto.vy] }; lec(0); }
  var ODK = 'Tu Radio Blok. Ktoś przejechał zamkniętym tunelem i jest w Częstochowie. Pozdrowienia spod wieży!';
  function lec(dt) {
    var f = film, g = f.g, k = kadr(g), c = f.c; f.t += dt; if (k && f.t < Czestochowa.LOT_ILE && g.stan === 'ok' && g.auto === c && !W.scenka) { k.film = Czestochowa.przelot((1 - Math.cos(PI * f.t / Czestochowa.LOT_ILE)) / 2); k.el.classList.add('film'); el.classList.toggle('filmowo', kadry.length < 2); g.kx = k.film[0]; g.ky = k.film[1]; g.nietyk = W.t + 2; if (c) c.vx = c.vy = c.w = 0; else g.vx = g.vy = 0; return; }
    if (k) { k.film = null; k.el.classList.remove('film'); g.nowaKam = 1; } if (c && g.auto === c) { c.vx = f.v[0]; c.vy = f.v[1]; } film = null; el.classList.remove('filmowo'); $('#duzy').className = ''; radio(ODK);
  }
  /* Pocztówka: zdjęcie budowli z tej właśnie chwili, z porą dnia i pogodą. */
  function pocztowka(g, z) {
    var k = kadr(g), q = Czestochowa.kartka(z.id), s = k && k.el.querySelector('.kartka'), d, f; if (!k || !q) return; if (s) k.el.removeChild(s); d = document.createElement('div'); d.className = 'kartka'; f = Scena3D.zdjecie(q.foto, 512, 320);
    d.innerHTML = '<div><span>Pozdrowienia z</span><b>Częstochowy</b></div><p><b>' + esc(z.nazwa) + '</b><u>' + esc(q.fakt) + '</u></p><i>' + z.ile + ' z ' + z.z + '</i>'; if (f) d.firstChild.insertBefore(f, d.firstChild.firstChild); wlozKartke(k, d); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 8500);
  }
  /* Otwarcie: kamera zlatuje znad miasta środkiem ulicy i staje tam, gdzie potem stoi za graczem. Dowolny guzik pomija. */
  function otwarcie(tyt, op, ile, slowo) {
    var lu = ludzie(), n = lu.length, g = lu[0], x = 0, y = 0; if (!g) return; lu.forEach(function (q) { x += q.x / n; y += q.y / n; });
    wst = { t: 0, ile: ile, slowo: slowo, blisko: n < 2 ? 58 : 90, a: g.a, bok: odDomow(x, y, g.a), g: { s: { wst: 1 }, x: x, y: y, z: 0, stan: 'ok', vx: 0, vy: 0, auto: null, gr: Scena3D.grunt(x, y), kx: x, ky: y, odl: 0, wys: 18, fov: 60, kam: { a: g.a, p: 0, d: 0, x: x, y: y, h: 20, trz: 0, wol: 99 } } };
    ladowanie(0); document.body.classList.add('scenka'); duzy(tyt, op, 'tytul', ile - 1);
  }
  function ladowanie(dt) {
    wst.t += dt; var u = Math.min(1, wst.t / wst.ile), q = (1 + Math.cos(PI * u)) / 2, k = wst.g.kam; k.d = wst.g.odl = wst.blisko + 950 * q; k.p = 0.22 + 0.2 * q; k.a = skos(wst.a, k.d, wst.bok); k.wol = 99; if (u < 1) return;
    W.gracze.forEach(function (g) { g.nietyk = Math.max(g.nietyk, W.t + 3); }); var lu = ludzie(); lu.forEach(function (g) { g.nowaKam = 0; g.kam = { a: skos(g.a, 58, odDomow(g.x, g.y, g.a)), p: 0.22, d: 58, x: g.x, y: g.y, h: 20, trz: 0, wol: 0 }; }); if (lu.length < 2) { k.wol = 0; lu[0].kam = k; }
    if (wst.slowo) radio(wst.slowo); wst = null; document.body.classList.remove('scenka'); $('#duzy').className = '';
  }
  /* Rywal z komputera (g.komp) to zwykły gracz świata, ale nie ma okna, pada ani telefonu. */
  function ludzie() { return W.gracze.filter(function (g) { return !g.komp; }); }
  /* Kurs kamery odległej o d: patrzy z ukosa, od strony wolnej od domów, a z daleka odchodzi jeszcze trochę w bok. */
  function skos(a, d, bok) { var t = Math.max(0, Math.min(1, (d - 480) / 528)); return a - bok - (bok < 0 ? -0.3 : 0.3) * t * t * (3 - 2 * t); }
  /* Ukos, przy którym lot nie ociera się o ściany ani nie traci gracza z oczu: na ulicy kamera schodzi od strony jezdni, na placu prosto. */
  function odDomow(x, y, a) {
    var naj = 0, ile = 1e9; [0, 0.28, -0.28, 0.42, -0.42, 0.15, -0.15, 0.7, -0.7].forEach(function (bok) {
      for (var d = 60, n = 0; d < 700; d += 20) { var p = 0.22 + 0.2 * Math.max(0, d - 58) / 950, k = skos(a, d, bok), r = d * Math.cos(p), h = (Math.sin(p) + 0.1) * d, f; for (f = 1; f > 0.2; f -= 0.25) if (Plan.wBudynku(x - Math.cos(k) * r * f, y - Math.sin(k) * r * f, f < 1 || d < 100 ? 4 : 24, h * f - 27)) n += f < 1 ? 1 : 2; } if (n < ile) { ile = n; naj = bok; } }); return naj;
  }
  /* Po rozmowie każdy widzi w swoim oknie własne plecy: kamera staje na wprost, a gdy zasłania ją ktoś z ekipy, ściana albo latarnia, pod najmniejszym ukosem, przy którym widok jest czysty. */
  function zaPlecami(g) {
    var naj = g.a, ile = 1e9, obok = W.gracze.filter(function (q) { return q !== g && !q.auto && q.stan === 'ok'; }).concat(W.ludzie).filter(function (q) { return Math.abs(q.x - g.x) < 70 && Math.abs(q.y - g.y) < 70; }).concat(Plan.blisko(g.x, g.y).d);
    [0, 0.35, -0.35, 0.6, -0.6, 0.9, -0.9, 1.2, -1.2, 1.5, -1.5].forEach(function (u) {
      var c = Math.cos(g.a + u), s = Math.sin(g.a + u), n = Math.abs(u), i; for (i = 4; i <= 12; i++) if (Plan.wBudynku(g.x - c * 5 * i, g.y - s * 5 * i, 4, 18 + 1.5 * i)) { n += 14 - i; break; }
      obok.forEach(function (q) { var w = (g.x - q.x) * c + (g.y - q.y) * s; if (w > 3 && w < 56 && Math.abs((q.y - g.y) * c - (q.x - g.x) * s) < 8.3 - w * 0.05) n += 2; }); if (n < ile) { ile = n; naj = g.a + u; }
    }); return naj;
  }
  /* Kamera rozmowy: najpierw cała grupa z boku, potem zbliżenia na mówiącego zza ramienia słuchającego. */
  function ujecie(s) {
    var k = s.l[s.i].kto, blis = !!s.B && s.i > 0 && (k === 'ty' || k === s.kto), kto = k === 'ty' && s.B || s.A, q = blis ? { x: kto.x, y: kto.y, a: zzaRamienia(kto, k === 'ty' ? s.A : s.B), odl: 44, wys: 12.6, fov: 36 } : zBoku(s);
    return { s: s, nr: s.i, blisko: blis, odl: q.odl, wys: q.wys, fov: q.fov, x: q.x, y: q.y, z: 0, stan: 'ok', vx: 0, vy: 0, auto: null, gr: Scena3D.grunt(kto.x, kto.y), kx: q.x, ky: q.y, kam: { a: q.a, p: blis ? 0 : 0.06, d: q.odl, x: q.x, y: q.y, h: 20, trz: 0, wol: 99 } };
  }
  function pusto(x, y) { return !Plan.wBudynku(x, y, 6) && !W.graty.some(function (g) { return g.t === 'przystanek' && !g.lot && Math.abs(g.x - x) < 26 && Math.abs(g.y - y) < 26; }); }
  /* z podanych kątów pierwszy bez ściany i z najmniejszą liczbą latarni i pni przed obiektywem; r: szerokość kadru, kara: za ukos */
  function najczystszy(x, y, odl, r, katy, kara) {
    var b = katy[0], ile = 1e9; katy.forEach(function (a) { var c = Math.cos(a), s = Math.sin(a), n = (pusto(x - c * odl, y - s * odl) && pusto(x - c * odl * 0.6, y - s * odl * 0.6) ? 0 : 50) + kara * Math.abs(a + PI / 2); Plan.blisko(x, y).d.forEach(function (o) { var w = odl + (o.x - x) * c + (o.y - y) * s; if (w > 0 && w < odl - 2 && Math.abs((o.y - y) * c - (o.x - x) * s) < w * r + 3) n++; }); if (n < ile) { ile = n; b = a; } }); return b;
  }
  /* rozmówca i wszyscy gracze przy nim, skrajne osoby równo od brzegów kadru w połowie najazdu; im więcej osób, tym bardziej na wprost */
  function zBoku(s) {
    var t = ludzie().filter(function (g) { return g.stan === 'ok' && !g.auto && Math.hypot(g.x - s.A.x, g.y - s.A.y) < 70; }).concat(s.A), sr = function (o) { var l = t.map(function (q) { return q[o]; }); return (Math.min.apply(null, l) + Math.max.apply(null, l)) / 2; }, x = sr('x'), y = sr('y'), odl = t.length > 6 ? 44 : 38, L = 9, P = -9;
    var a = najczystszy(x, y, odl, 0.9, [-0.3, 0.3, -0.5, 0.5, -0.7, 0.7, 1.1, -1.1].map(function (o) { return -PI / 2 + o; }), 0.4 * (1 + t.length)), cx = x - Math.cos(a) * odl, cy = y - Math.sin(a) * odl;
    t.forEach(function (q) { var o = Scena3D.kat(Math.atan2(q.y - cy, q.x - cx) - a), r = Math.atan(6 / Math.hypot(q.x - cx, q.y - cy)); L = Math.min(L, o - r); P = Math.max(P, o + r); });
    a += (L + P) / 2; return { x: cx + Math.cos(a) * odl, y: cy + Math.sin(a) * odl, a: a + 0.08, odl: odl, wys: 11, fov: Math.max(54, Math.min(80, 2 * Math.atan(Math.tan((P - L) / 2 + 0.04) * plotno.height / plotno.width) * 180 / PI)) };
  }
  function zzaRamienia(kto, sluch) { var q = Math.atan2(kto.y - sluch.y, kto.x - sluch.x), z = Math.sin(q + 0.6) < Math.sin(q - 0.6) ? 1 : -1, a = najczystszy(kto.x, kto.y, 44, 0.58, [0.6, 0.48, 0.76].map(function (o) { return q + z * o; }), 0); return pusto(kto.x - Math.cos(a) * 44, kto.y - Math.sin(a) * 44) ? a : q - z * 0.6; } // od strony ulicy
  function efekty(dt) {
    var S = Scena3D, gd = Math.floor(W.godz); if (gd !== bije) { if (bije >= 0) { var db = 0; ludzie().forEach(function (g) { if (g.x > Plan.MIASTO) db = Math.max(db, 1 - Math.hypot(g.x - 11698, g.y - 2960) / 3000); }); if (db > 0.1) Dzwiek.graj('dzwony', db * 0.7, 3); } bije = gd; } W.auta.forEach(function (c) { if (!(c.pali || c.wrak || c.slizg > 0.35 || c.hp < c.T.hp * 0.35 || (c.kto && c.kto.kawa > W.t))) return; if (blisko(c) <= 0.1) return; var h = S.grunt(c.x, c.y) + c.z, ca = Math.cos(c.a), sa = Math.sin(c.a), q = Math.random(); if (c.pali || (c.hp < c.T.hp * 0.35 && !c.wrak && !c.tonie)) { if (q < dt * (c.pali ? 40 : 9)) S.pyl(c.pali ? 'ogien' : 'dym', c.x + ca * c.T.dl * 0.32, c.y + sa * c.T.dl * 0.32, h + 10, 1, 14, { r: c.pali ? 7 : 6, d: 0.9, k: '#5a5a66' }); } else if (c.wrak) { if (q < dt * 8) S.pyl('dym', c.x, c.y, h + 9, 1, 12, { r: 9, d: 1.8, k: '#2b2830' }); } else if (c.slizg > 0.35 && W.jazda(c) > 60 && !c.T.woda && q < dt * 34) S.pyl('dym', c.x - ca * c.T.dl * 0.36, c.y - sa * c.T.dl * 0.36, h + 2, 1, 16, { r: 5, d: 0.7, k: '#c8c8ce' }); if (c.kto && c.kto.kawa > W.t && Math.random() < dt * 30) S.pyl('ogien', c.x - ca * c.T.dl * 0.5, c.y - sa * c.T.dl * 0.5, h + 5, 1, 12, { r: 3.5, d: 0.25 }); });
    W.auta.forEach(function (c) { if (c.T.woda && c.kto && W.jazda(c) > 80 && Math.random() < dt * 30) S.pyl('kropla', c.x - Math.cos(c.a) * 26, c.y - Math.sin(c.a) * 26, 1, 2, 40, { r: 2.4, d: 0.6 }); });
  }
  function hud(t) {
    var poscig = 0, pisk = 0, syr = 0, smig = 0, wiatr = 0, wA = 0, im = W.impreza, i, mh = M && (M.hud() || (im && !W.scenka ? { n: '', txt: im.n + ': ' + im.op, czas: Math.max(0, im.do - W.t), pasek: null } : null)), lider = null; W.gracze.forEach(function (g) { if (g.kasa > 0 && (!lider || g.kasa > lider.kasa)) lider = g; });
    kadry.forEach(function (k) {
      var g = k.g, B = Swiat.BRON[g.bron], c = celG(g), n; if (ustaw(k, 'zl', R.liczba(g.kasa) + ' zł')) { var e = k.el.querySelector('.zl'); e.classList.remove('hop'); void e.offsetWidth; e.classList.add('hop'); } ustaw(k, 'gwi', g.gw ? Ikony.gwiazdki(g.gw, 1) : ''); ustaw(k, 'bron', Ikony.bron(g.bron) + (g.laduje ? '<em class="lad">' + 'Ładuję' + '</em>' : '<em>' + (!B.ile ? '' : B.mag ? W.wMag(g) + '<small>/' + Math.max(0, Math.ceil(g.arsenal[g.bron] || 0) - W.wMag(g)) + '</small>' : Math.ceil(g.arsenal[g.bron] || 0)) + '</em>'));
      k.el.classList.toggle('lider', g === lider && W.gracze.length > 1 && tryb === 'rywal'); k.el.classList.toggle('miga', g.gw > 0 && g.czysto > 1.2); if (g.gw > 0) poscig = 1; var fl = g.stan === 'nie' ? '' : k.boli && W.t - k.boli < 0.35 ? 'boli' : g.hp < 25 ? 'slaby' : ''; if (k.st.fl !== fl) { k.st.fl = fl; k.el.querySelector('.filtr').className = 'filtr ' + fl; }
      if (c) { var m = Math.round(Math.hypot(c.x - g.x, c.y - g.y) / 10), tx = esc(c.t || 'Cel') + ' <i>' + (m > 999 ? (m / 1000).toFixed(1).replace('.', ',') + ' km' : m + ' m') + '</i>'; ustaw(k, 'celD', tx); } else ustaw(k, 'celD', '');
      var q = Plan.kwartal(g.x, g.y); n = q ? q.nazwa : g.y > Plan.LAD ? 'Morze' : ''; var ul = Plan.ulica(g.x, g.y), au = g.auto ? g.auto.T.n : ''; if (n && n !== k.dziel || au !== k.au) { k.dziel = n; if (au && au !== k.au) k.auT = W.t; k.au = au; k.dzT = W.t; } var gd = k.el.querySelector('.gdzie'); if (k.st.ul !== n + ul + au) { k.st.ul = n + ul + au; gd.firstChild.textContent = au && W.t - (k.auT || -9) < 3.5 ? au : n; gd.lastChild.textContent = ul; } gd.classList.toggle('on', W.t - (k.dzT || 0) < 4.5);
      if (g.auto) { wA++; if (g.auto.slizg > 0.3 && !g.auto.T.woda && !g.auto.T.lata) pisk = Math.max(pisk, Math.min(1, g.auto.slizg)); if (g.auto.typ === 'smig') smig = 1; wiatr = Math.max(wiatr, W.jazda(g.auto) / 700); }
    });
    W.auta.forEach(function (c) { if (c.syrena || (c.ai && c.ai.typ === 'poscig')) syr = Math.max(syr, blisko(c)); }); if (W.heli) smig = Math.max(smig, blisko(W.heli)); if (TV.ust.dzwiek) { Dzwiek.tlo({ pisk: pisk, syrena: syr, smig: smig, deszcz: Scena3D.zima() ? 0 : W.deszcz, wiatr: Scena3D.zima() ? Math.max(wiatr, W.deszcz * 0.5) : wiatr }); Dzwiek.silniki(W.gracze.filter(function (g) { return g.auto && !g.komp && !W.pasazer(g); }).map(function (g) { return { v: Math.min(1.2, W.jazda(g.auto) / 430), typ: g.auto.typ, gaz: g.gaz || (g.bot ? 0.6 : 0) }; })); Dzwiek.radio(wA ? 0.5 : 0.09, !wA); }
    mapki(); var a = $('#mGora'), zg = tryb === 'rywal' ? '<b class="zegar' + (zost < 60 ? ' pilne' : '') + '">' + R.mmss(zost) + '</b>' : ''; var ciasno = kadry.length > 4, ev = tryb === 'rywal' && im ? '<span class="imp"><b>' + im.n + '</b> ' + R.mmss(im.do - W.t) + '</span>' : ''; if (ciasno) zg += ev; el.classList.toggle('zImp', ciasno && !!ev); if (boty && !$('#tabela').className) zg += ciasno ? tabelka(3, true) : tabelka(5); if (tryb === 'rywal' && !ciasno) zg += (W.zamowienie ? '<span>Dziupla szuka: <b>' + Swiat.TYPY[W.zamowienie].n + '</b> ×2</span>' : '') + ev; if (a.st !== zg) { a.st = zg; a.innerHTML = zg; }
    var mi = $('#misja'), mt = mh && mh.txt && !W.scenka && !wst ? '<span>' + esc(mh.txt) + '</span>' + (mh.czas !== null ? '<em class="' + (mh.czas < 15 ? 'pilne' : '') + '">' + R.mmss(mh.czas) + '</em>' : '') + (mh.pasek ? '<div class="pas"><small>' + esc(mh.pasek[1]) + '</small><i><i style="width:' + Math.round(Math.max(0, Math.min(1, mh.pasek[0])) * 100) + '%"></i></i></div>' : '') : ''; if (mi.st !== mt) { mi.st = mt; mi.innerHTML = '<b></b>' + mt; mi.className = mt ? 'on' : ''; el.style.setProperty('--mis', (mt ? mi.offsetHeight : 0) + 'px'); }
    if ($('#tabela').className) { var l = tabelka(10), ol = $('#tabela'); if (ol.st !== l) { ol.st = l; ol.innerHTML = l; } }
  }
  /* Miejsca według kasy. Ludzie są zawsze, rywale z komputera wchodzą na wolne wiersze, od najbogatszego. */
  function tabelka(ile, samiRywale) {
    function kasa(g) { return Math.max(0, Math.round(g.kasa)); } var l = W.gracze.slice().sort(function (p, q) { return kasa(q) - kasa(p) || (p.komp ? 1 : 0) - (q.komp ? 1 : 0); }), wolne = ile - (samiRywale ? 0 : kadry.length);
    return '<ol>' + l.filter(function (g) { return g.komp ? wolne-- > 0 : !samiRywale; }).map(function (g) { return '<li' + (g.komp ? '' : ' class="cz"') + '><i style="background:' + g.kolor + '">' + (kasa(l[0]) ? 1 + l.filter(function (q) { return kasa(q) > kasa(g); }).length : '') + '</i><span>' + esc(g.nick) + '</span><b>' + R.liczba(kasa(g)) + ' zł</b></li>'; }).join('') + '</ol>';
  }
  /* minimapy: wspólna przezroczysta nakładka 1280×720 */
  function mapki() {
    if (W.scenka || wst) { if (!mapki.puste) { nx.clearRect(0, 0, nad.width, nad.height); mapki.puste = 1; } return; } mapki.puste = 0; var n = kadry.length, sx = nad.width / plotno.width; kadry.forEach(function (k) {
      if (k.film || k.g.pad) { nx.clearRect(k.x * sx, k.y * sx, k.w * sx, k.h * sx); return; } var g = k.g, X = k.x * sx, Y = k.y * sx, w = k.w * sx, h = k.h * sx, mw = n < 2 ? 250 : n < 5 ? Math.min(168, w * 0.32) : Math.min(104, w * 0.32), mh1 = mw * 0.68, mg = n < 2 ? 26 : 12, x0 = X + mg, y0 = Y + h - mg - mh1 - 13, c = celG(g), cele = [], ka = g.widok === 3 ? -PI / 2 : g.patrzyK === undefined ? g.a : g.patrzyK, v = g.auto ? W.jazda(g.auto) : 0;
      if (c && (!g.gpsT || W.t > g.gpsT || Math.hypot(c.x - g.gpsX, c.y - g.gpsY) > 30)) { g.gpsT = W.t + 0.8; g.gpsX = c.x; g.gpsY = c.y; g.trasa = g.auto && (g.auto.T.lata || g.auto.T.woda) ? null : Plan.droga(g.x, g.y, c.x, c.y); } if (!c) g.trasa = null;
      W.auta.forEach(function (o) { if (o.ai && o.ai.typ === 'poscig' || o.blokada) cele.push({ x: o.x, y: o.y, k: Math.floor(W.t * 5 + o.id) % 2 ? '#4fa3ff' : '#ff4a3a', r: 0.62 }); else if (o.cel) cele.push({ x: o.x, y: o.y, k: '#ff5a4a', r: 0.8, kraw: 1 }); }); W.ludzie.forEach(function (o) { if (o.stan === 'koniec') return; if (o.rola === 'zbir' && o.mis) cele.push({ x: o.x, y: o.y, k: '#ff3a2a', r: 0.6 }); else if (o.rola === 'glina' && g.gw) cele.push({ x: o.x, y: o.y, k: '#4fa3ff', r: 0.5 }); }); if (W.heli) cele.push({ x: W.heli.x, y: W.heli.y, k: '#4fa3ff', r: 0.9, t: 'H' });
      cele = cele.concat(punktyMapy(), kartki()); var im = W.impreza; if (im && im.x && !/wyscig|demolka|list/.test(im.typ)) cele.push({ x: im.x, y: im.y, k: '#ffd23a', r: 0.95, t: '!', kraw: 1 }); inni(g).forEach(function (o) { cele.push({ x: o.x, y: o.y, k: o.kolor, r: 0.8, kraw: 1 }); }); var cz = celZwykly(g); if (cz) cele.push({ x: cz.x, y: cz.y, k: '#ffd23a', r: 0.95, kraw: 1 }); if (g.znacznik) cele.push({ x: g.znacznik[0], y: g.znacznik[1], k: '#d08cff', r: 0.95, kraw: 1 });
      nx.clearRect(x0 - 5, y0 - 5, mw + 10, mh1 + 26); nx.fillStyle = 'rgba(16,15,24,.82)'; nx.fillRect(x0 - 3, y0 - 3, mw + 6, mh1 + 17); Mapa.rysuj(nx, x0, y0, mw, mh1, { x: g.x, y: g.y, a: ka, kurs: g.auto ? g.auto.a : g.a, zas: (g.auto && g.auto.T.lata ? 1300 : 620) + v * 0.9, kol: '#fff', cele: cele, sklepy: n < 5, moje: W.biznes, droga: g.trasa, nisko: 0.62, ik: n < 2 ? 0.05 : 0.062, kolDrogi: g.znacznik ? '#d08cff' : '#ffcf3a', krag: g.gw && g.szukaja ? { x: g.widX, y: g.widY, r: Swiat.KRAG, k: Math.floor(W.t * 3) % 2 ? '#4fa3ff' : '#ff4a3a' } : null });
      if (g.gw && !g.szukaja) { nx.strokeStyle = Math.floor(W.t * 3) % 2 ? '#4fa3ff' : '#ff4a3a'; nx.lineWidth = 3; nx.strokeRect(x0 - 1.5, y0 - 1.5, mw + 3, mh1 + 3); } var yp = y0 + mh1 + 5, pw = (mw - 4) * 0.64; pasek(x0, yp, pw, g.hp / 100, g.hp < 30 ? '#ff5a47' : '#6fd36a', '#22402a'); pasek(x0 + pw + 4, yp, mw - pw - 4, (g.pancerz || 0) / 100, '#62b6ff', '#1f3350'); if (g.auto && g.auto.hp < g.auto.T.hp * 0.5) { nx.fillStyle = '#ff9a3a'; nx.fillRect(x0, y0 + mh1 - 4, mw * Math.max(0, g.auto.hp / g.auto.T.hp) * 2, 4); }
    });
    function pasek(x, y, w, u, k, t) { nx.fillStyle = t; nx.fillRect(x, y, w, 7); nx.fillStyle = k; nx.fillRect(x, y, w * Math.max(0, Math.min(1, u)), 7); }
  }

  /* ---------- gracze, którzy doszli albo wyszli; zapis ---------- */
  var slady = {}; // Rywalizacja: gdzie kto był i co miał; wraca z tym po przerwie i po odświeżeniu telewizora
  function zapiszRyw() { W.gracze.forEach(function (g) { slady[g.pid] = W.slad(g); }); pisz(ZR, { ts: Date.now(), godz: Math.round(W.godz * 10) / 10, krasnale: W.krasnale, odkryte: W.odkryte, slady: slady }); }
  function daneGracza(g, zf) { var z = zf && zf.gracze && zf.gracze[g.pid]; if (tryb === 'rywal') return Object.assign({}, slady[g.pid], { pid: g.pid, nick: g.nick, postac: g.postac, fory: g.fory, kasa: g.pkt, st: g.st }); z = z || {}; return { pid: g.pid, nick: g.nick, postac: g.postac, fory: g.fory, st: g.st, kasa: z.kasa || 0, arsenal: z.arsenal, stroj: z.stroj, pancerz: z.pancerz }; }
  function zgraj() {
    var zm = false, zf = null; TV.gracze().forEach(function (g) { var q = W.gracz(g.pid); if (!q) { if (tryb !== 'rywal') zf = zf || czytaj(ZF); q = W.dodaj(daneGracza(g, zf)); obok(q); TV.doPada(g); radio(g.nick + ' wpada do miasta!', true); zm = true; } q.fory = !!g.fory; g.pkt = Math.max(0, Math.round(q.kasa)); });
    ludzie().forEach(function (q) { var dom = TV.daj1(q.pid); if (!dom || TV.dawno(q.pid)) { if (dom) { dom.pkt = Math.max(0, Math.round(q.kasa)); if (tryb !== 'rywal') zapiszFabule(); else slady[q.pid] = W.slad(q); radio(q.nick + ' robi przerwę. Miejsce czeka.', true); } W.usun(q.pid); if (pady[q.pid] && pady[q.pid].L) pady[q.pid].L.zamknij(); delete pady[q.pid]; zm = true; } }); if (pytam && W.ponow !== pytam) koniecPytania(); var ry = TV.rywale(); while (W.gracze.length > 10 && ry.length) { W.usun(ry.pop().pid); zm = true; } ry.forEach(function (r) { var q = W.gracz(r.pid); if (q) r.pkt = Math.max(0, Math.round(q.kasa)); }); if (zm || iluW !== ludzie().length) rozstaw(); if (Date.now() > (zgraj.t || 0)) { zgraj.t = Date.now() + 5000; if (tryb !== 'rywal') zapiszFabule(); else zapiszRyw(); TV.zapisz(); } W.gracze.forEach(function (g) { if (sklepy[g.pid] !== undefined && (!g.przy || g.przy.n !== sklepy[g.pid])) { delete sklepy[g.pid]; var t = TV.daj1(g.pid); if (t) TV.nadaj(t, { t: 'sklep', el: [] }); } });
  }
  function obok(q) { var g = W.gracze[0]; if (!g || g === q || tryb === 'rywal') return; for (var i = 0; i < 30; i++) { var a = Math.random() * 7, x = g.x + Math.cos(a) * (40 + i * 6), y = g.y + Math.sin(a) * (40 + i * 6); if (!Plan.wBudynku(x, y, 12) && !Plan.mokro(x, y)) { q.x = x; q.y = y; return; } } }
  function zapiszFabule() { if (!M) return; var z = czytaj(ZF) || {}, gr = z.gracze || {}; W.gracze.forEach(function (g) { gr[g.pid] = { kasa: Math.round(g.kasa), arsenal: g.arsenal, stroj: g.stroj, pancerz: Math.round(g.pancerz || 0), nick: g.nick }; }); pisz(ZF, { v: 1, ts: Date.now(), zrobione: M.zrobione, godz: Math.round(W.godz * 10) / 10, biznes: W.biznes, krasnale: W.krasnale, odkryte: W.odkryte, gracze: gr, tel: tel ? tel.zapis() : z.tel }); }
  function stanFabuly() { var z = czytaj(ZF); if (!z || !z.zrobione) return null; var n = z.zrobione.length, k = Object.keys(z.krasnale || {}).length, b = Object.keys(z.biznes || {}).length; return n || k || b ? { mis: n, z: Misje.lista().length, kras: k } : null; }

  /* Rywale z komputera: listę prowadzi tv.js, tutaj dostają ciała i głowy. Otwarcie przeczekują razem z ludźmi. */
  function wpuscRywali(l) {
    if (!l.length) return; Rywale.start(W, { lista: l.map(function (r) { return { postac: r.postac, nick: r.nick, kasa: r.pkt, st: r.st, slad: slady[r.pid] }; }) }); var mysl = W.naKrok, start = 0;
    W.naKrok = function (dt) { if (wst) return; if (!start) { start = 1; W.gracze.forEach(function (g) { if (g.komp) g.komp.odp = W.t + 0.4 + Math.random() * 2.4; }); } mysl(dt); };
  }
  function wymien(t) { return t.length < 2 ? t.join('') : t.slice(0, -1).join(', ') + ' i ' + t[t.length - 1]; }
  function zakoncz(jak) { if (!koniec) return; var f = koniec; koniec = null; f(jak); }
  /* o: { tryb: 'fabula'|'rywal', dl, od (sekundy po odświeżeniu TV), nowa } → obietnica z powodem końca */
  function graj(o) {
    tryb = o.tryb; var zf = null, t = parseFloat((/[?&]sek=(\d+)/.exec(location.search) || [])[1]); dl = t || CZASY[o.dl] || 480; zost = o.od > 5 ? o.od : dl; if (tryb !== 'rywal') { if (o.nowa) { try { localStorage.removeItem(ZF); } catch (e) {} } zf = czytaj(ZF) || {}; } var zr = tryb === 'rywal' && o.od > 5 && czytaj(ZR) || {}; slady = zr.slady || {};
    W = Swiat.nowy({ tryb: tryb, gracze: TV.gracze().map(function (g) { return daneGracza(g, zf); }), godz: zf ? (zf.godz === undefined ? 9 : zf.godz) : zr.godz || 13, biznes: zf && zf.biznes || {}, krasnale: (zf || zr).krasnale || {}, odkryte: (zf || zr).odkryte || {} }); Mapa.odkryj(W.odkryte.dolina); M = tryb === 'rywal' ? null : Misje.start(W, (zf.zrobione || []).slice()); wolno = 1;
    tel = Rozmowy.start(W, M, zf && zf.tel, { cicho: function () { return !!(wst || film); }, jest: function (pid) { var p = pady[pid]; return !!p && Date.now() - p.kiedy < 4000; } }); var ryw = []; if (tryb === 'rywal') { ryw = TV.rywale(); W.zostalo = zost; wpuscRywali(ryw); }
    var pz = STALY ? +STALY[1] : czytaj(ZJ); poziom = Math.max(0, Math.min(JAK.length - 1, pz ? pz - 1 : 0)); if (ludzie().length > 4 && !poziom && !STALY) poziom = 1; AJ = { czek: 2, bez: 0 }; el = document.createElement('div'); el.id = 'gra'; el.innerHTML = '<div id="okna"></div><canvas id="nad"></canvas><div id="mGora"></div><div id="misja"></div><div id="stacja"></div><div id="tabela"></div><div id="listwaG"></div><div id="listwaD"></div><div id="napisy"></div><div id="duzy"></div><div id="pasek">' + Ikony.guzik('radio') + '<p></p></div><div id="mKod">Dołącz: <span>' + esc(TV.adres()) + ', kod </span><b>' + esc(TV.kod()) + '</b></div><div id="cicha"></div>'; TV.$('#stol').appendChild(el);
    plotno = document.querySelector('#obraz'); nad = $('#nad'); nx = nad.getContext('2d'); Mapa.tlo(1400); Scena3D.wyczysc(); trwa = true; sr = 16; mapki.puste = 0; rozmiar(); addEventListener('resize', odNowa); TV.pad = przyjmij; document.body.classList.add('miasto'); if (Dzwiek.ktora() === 0) W.bylaStacja = 0; else W.bylaStacja = 1;
    Dzwiek.naDj(function (n, tx) { if (trwa && !(M && M.wTrakcie()) && !(tel && tel.p) && !Dzwiek.mow(tx, 0.95, 1.05)) stacjaNapis({ n: n, op: '„' + tx + '”' }, 2600 + tx.length * 55); }); poprz = performance.now(); requestAnimationFrame(petla); var nowi = tryb !== 'rywal' && !(zf.zrobione || []).length, slowo = ryw.length ? 'Tu Radio Blok. ' + wymien(ryw.map(function (r) { return r.nick; })) + (ryw.length > 1 ? ' też chcą' : ' też chce') + ' rządzić tym miastem. Policja nie śpi!' : tryb === 'rywal' ? 'Tu Radio Blok. Miasto jest wasze. Policja też nie śpi!' : nowi ? 'Tu Radio Blok. Ktoś wrócił do Krzywogrodu. Ten krzyk zza bloku to nie syrena, to Kasia i jej pranie.' : '';
    if (o.od || (/[?&]test\b/.test(location.search) && !/[?&]wstep/.test(location.search))) { if (slowo) radio(slowo); } else otwarcie('Krzywogród', tryb === 'rywal' ? Math.round(dl / 60) + ' minut. Wygrywa najgrubszy portfel.' : nowi ? 'Wracasz po trzech latach' : 'Misje: ' + zf.zrobione.length + ' z ' + Misje.lista().length, nowi ? 7 : 4.5, slowo);
    return new Promise(function (ok) { koniec = ok; }).then(function (p) { zgraj(); if (tryb !== 'rywal') zapiszFabule(); sprzataj(); return p; });
  }
  function odNowa() { nowyRoz = 1; $('#misja').st = 0; } // zmiana okna: rozmiar() czyści obraz, więc czeka na najbliższą klatkę (w pauzie jej nie ma), a pasek zadania mierzy się od nowa
  function sprzataj() { trwa = false; TV.pad = null; removeEventListener('resize', odNowa); Dzwiek.ucisz(); Dzwiek.stacja(0); Dzwiek.cisza(); Object.keys(pady).forEach(function (p) { if (pady[p].L) pady[p].L.zamknij(); }); pady = {}; if (el && el.parentNode) el.parentNode.removeChild(el); document.body.classList.remove('miasto', 'scenka'); W = null; M = null; tel = null; sce = wst = film = null; bije = -1; kadry = []; Scena3D.wyczysc(); }
  return { graj: graj, zakoncz: zakoncz, kup: kup, gps: gps, bron: bron, stacja: stacja, tel: function (g, v) { if (tel) tel.tel(g.pid, v); }, rozmowy: function () { return tel; }, zostalo: function () { return trwa && tryb === 'rywal' ? Math.round(zost) : 0; }, swiat: function () { return W; }, misje: function () { return M; }, stanFabuly: stanFabuly, porzuc: function () { return M && M.porzuc(); }, zapisz: function () { if (trwa) { zgraj.t = 0; zgraj(); } }, rozmiar: rozmiar, kolor: function (pid) { var g = W && W.gracz(pid); return g ? g.kolor : '#ffb02e'; }, ile: function () { return W ? ludzie().length : 0; },
    stan: function () { return { poziom: poziom, sr: sr, praca: praca, p2p: Object.keys(pady).filter(function (p) { return pady[p].L && pady[p].L.zywe; }).length, rys: Scena3D.info() }; }, trwa: function () { return trwa; } };
})();
