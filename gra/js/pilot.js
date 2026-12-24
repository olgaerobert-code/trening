/* Telefon gracza: wejście, poczekalnia, pad, mapa i zakupy. Nie zna zasad, tylko pokazuje to, co przyśle TV. */
var Pilot = (function () {
  var R = Rdzen, esc = R.esc, $ = function (s) { return document.querySelector(s); };
  var pid = czytaj('kg.pid'), nick = czytaj('kg.nick') || '', postac = czytaj('kg.postac') || '', fory = czytaj('kg.fory') === '1';
  if (!/^[a-z0-9]{12,24}$/.test(pid || '')) { pid = ''; var a = new Uint8Array(16); crypto.getRandomValues(a); a.forEach(function (x) { pid += 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]; }); pisz('kg.pid', pid); }
  var kod = '', siec = null, wsp, moj, wita = null, ostatni = 0, przesun = 0, rtt = 1e9, naszN = 0, nr = Date.now() % 1e9 * 100, czeka = {}, ek = null, w = {}, tyk, ja = null, tryb = 'fabula', pauza = false, wszedl = false, edycja = false;

  function czytaj(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function pisz(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function brzdek(x) { try { if (navigator.vibrate) navigator.vibrate(x); } catch (e) {} }
  function czasTV() { return Date.now() + przesun; }

  /* ---------- sieć ---------- */
  function polacz(k) {
    kod = k; wsp = 'krzywo-' + kod; moj = wsp + '-' + pid; wita = null; ostatni = 0;
    if (siec) siec.zamknij();
    siec = new Siec.Polaczenie(function (ok) { document.body.classList.toggle('bezsieci', !ok); });
    siec.wejdz(moj, naMoim, hej); siec.wejdz(wsp, function () {}, hej);
    ekranLaczenia(); var proby = 0, slyszalne = 0; clearInterval(tyk);
    tyk = setInterval(function () {
      proby++;
      if (!wita) { hej(); if (siec.gotowe) slyszalne++; else if (proby === 5 && $('.wejscie p')) $('.wejscie p').textContent = 'Jeszcze chwila, sieć się rozgrzewa…'; if (slyszalne === 8) ekranKodu('Nie widzę telewizora z kodem ' + kod + '. Sprawdź kod i czy gra jest na nim otwarta.'); else if (proby === 40) ekranKodu('Nie mogę połączyć się z siecią. Sprawdź internet w telefonie i spróbuj jeszcze raz.'); return; }
      if (proby % 4 === 0 || document.body.classList.contains('glucho')) siec.nadaj(moj, { t: 'ping', c: Date.now(), n: naszN });
      document.body.classList.toggle('glucho', Date.now() - ostatni > 14000);
      if (Date.now() - ostatni > 14000 && proby % 5 === 0) hej();
      Object.keys(czeka).forEach(function (n) { if (Date.now() - czeka[n].kiedy > 900) { czeka[n].kiedy = Date.now(); if (w.L) w.L.wyslij(czeka[n].m); siec.nadaj(moj, czeka[n].m); } });
    }, 1100);
  }
  function hej() { siec.nadaj(wsp, { t: 'hej', pid: pid }); }
  function pewne(co, v, extra) { var m = { t: 'pewne', nr: ++nr, co: co, v: v }; if (extra) Object.keys(extra).forEach(function (k) { m[k] = extra[k]; }); czeka[m.nr] = { m: m, kiedy: Date.now() }; if (w.L) w.L.wyslij(m); siec.nadaj(moj, m); }
  function naMoim(m) {
    if (!m) return; ostatni = Date.now();
    if (m.t === 'mam') { delete czeka[m.nr]; return; }
    if (m.t === 'pong') { var r = Date.now() - m.c; if (r >= 0 && r < rtt + 40) { rtt = Math.min(rtt, r); przesun = m.s - (m.c + r / 2); } return; }
    if (m.t === 'czesc') {
      var pierwszy = !wita; wita = m; if (pierwszy) { for (var i = 0; i < 3; i++) setTimeout(function () { siec.nadaj(moj, { t: 'ping', c: Date.now(), n: naszN }); }, i * 350); pisz('kg.kod', kod); }
      if (!m.znam) { wszedl = false; ekranPostaci(pierwszy); } else { wszedl = true; czuwaj(); } return;
    }
    if (m.t === 'hud' || m.t === 'brz' || m.t === 'sklep' || m.t === 'sklepO') { if (w.hud) w.hud(m); return; }
    if (m.t === 'p2p') { if (w.L) w.L.odebrano(m.sdp); return; }
    if (m.t === 'ekran') {
      if (m.n <= naszN && naszN - m.n < 1e5 && m.id === (ek && ek.id)) return;
      if (edycja && m.typ === 'lobby') { naszN = m.n; return; }
      edycja = false; wszedl = true; naszN = m.n; ja = m.ja; tryb = m.tryb || tryb; pauza = m.pauza;
      document.body.classList.toggle('pauza', !!pauza); $('#wzn').style.display = ja && ja.szef ? '' : 'none'; belka();
      if (!ek || ek.id !== m.id) { ek = m; w = {}; pokaz(m); }
      else { ek.d = m.d; }
    }
  }

  /* ---------- rama ---------- */
  function rama(html) { var e = $('#ekran'), s = ek && ek.typ === 'lobby' && $('.szef') ? e.scrollTop : 0; e.innerHTML = html; e.scrollTop = s; }
  function belka() { var b = $('#belka'); b.innerHTML = ja ? '<span class="gl">' + Postacie.rysuj(ja.postac) + '</span><span class="nick">' + esc(ja.nick) + '</span>' : ''; }
  function arkusz(html, f) { var d = document.createElement('div'), s = $('#arkusz'); if (s) s.remove(); d.id = 'arkusz'; d.innerHTML = '<div>' + html + '</div>'; document.body.appendChild(d); d.onclick = function (e) { var b = e.target.closest('button'); if (e.target === d) { d.remove(); return; } if (b) f(b, d); }; return d; }
  function menu() {
    arkusz('<h2>Menu</h2>' + (ja.szef ? '<button data-c="pauza">' + (pauza ? 'Wznów grę' : 'Pauza') + '</button>' : '') + '<button data-c="fory">Łatwe sterowanie: ' + (ja.fory ? 'włączone' : 'wyłączone') + '</button>' + (ja.szef && tryb === 'fabula' ? '<button data-c="porzuc">Porzuć misję</button>' : '') + (ja.szef ? '<button data-c="koniec" class="zly">' + (tryb === 'fabula' ? 'Zapisz i zakończ' : 'Zakończ rundę') + '</button>' : '<button data-c="wyjdz" class="zly">Wychodzę z gry</button>') + '<button data-c="" class="cichy">Zamknij</button>', function (b, d) {
      var c = b.getAttribute('data-c'); if ((c === 'koniec' || c === 'wyjdz') && !b.classList.contains('pewny')) { b.classList.add('pewny'); b.textContent = 'Na pewno? Dotknij jeszcze raz'; return; }
      if (c === 'fory') { fory = ja.fory = !ja.fory; pisz('kg.fory', fory ? '1' : '0'); pewne('fory', fory); } else if (c === 'wyjdz') { pewne('wyjdz'); setTimeout(function () { ekranKodu('Do zobaczenia. Kod wpuści cię z powrotem.'); }, 400); } else if (c) pewne('szef', { co: c }); d.remove();
    });
  }

  /* ---------- wejście ---------- */
  var LOGO = '<h1 class="logo"><span>Krzywo</span><span>gród</span></h1>';
  function ekranKodu(blad) {
    clearInterval(tyk); if (siec) { siec.zamknij(); siec = null; } wita = null; ja = null; ek = null; w = {}; belka(); document.body.className = 'pilot'; document.body.setAttribute('data-typ', 'kod'); var a = $('#arkusz'); if (a) a.remove();
    rama('<div class="wejscie">' + LOGO + '<p>' + (blad ? esc(blad) : 'Wpisz cztery litery z telewizora.') + '</p><form id="fk"><input id="kod" maxlength="4" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" aria-label="Kod pokoju" placeholder="KOD"><button class="duzy">Wchodzę</button></form><button class="cichy" id="naTv">To urządzenie to telewizor</button></div>');
    var i = $('#kod'); i.oninput = function () { i.value = i.value.toUpperCase().replace(/[^A-Z]/g, ''); };
    $('#fk').onsubmit = function (e) { e.preventDefault(); if (i.value.length === 4) polacz(i.value); else i.focus(); };
    $('#naTv').onclick = function () { location.href = location.pathname + '?tv' + (/siec=supabase/.test(location.search) ? '&siec=supabase' : ''); };
  }
  function ekranLaczenia() { rama('<div class="wejscie">' + LOGO + '<p>Szukam telewizora ' + esc(kod) + '…</p></div>'); }
  function ekranPostaci(nowy) {
    if (wita.pelno) { rama('<div class="wejscie"><h1>Komplet</h1><p>Na tym telewizorze gra już dziesięć osób.</p></div>'); return; } var zaj = wita.zajete;
    if (!postac || Postacie.lista.indexOf(postac) < 0 || zaj.indexOf(postac) >= 0) postac = R.miks(Postacie.lista.filter(function (p) { return zaj.indexOf(p) < 0; }))[0]; if (!nowy && $('#fp')) { siatka(); return; } ja = null; belka(); document.body.setAttribute('data-typ', 'postac');
    rama('<form class="wejscie wyborP" id="fp"><div id="plakat"></div><div class="dane"><input id="nick" maxlength="12" autocomplete="off" placeholder="Twoje imię" aria-label="Twoje imię" value="' + esc(nick) + '"><div id="siatka"></div><label class="fory"><input type="checkbox" id="fory"' + (fory ? ' checked' : '') + '><span><b>Łatwe sterowanie</b>Auto samo jedzie tam, gdzie pokażesz. Dobre dla młodszych.</span></label><button class="duzy">Gram</button></div></form>'); siatka();
    $('#fp').onsubmit = function (e) { e.preventDefault(); nick = $('#nick').value.trim(); if (!nick) { $('#nick').focus(); return; } fory = $('#fory').checked; pisz('kg.nick', nick); pisz('kg.postac', postac); pisz('kg.fory', fory ? '1' : '0'); czuwaj(); edycja = false; pewne('wejdz', { nick: nick, postac: postac, fory: fory }); };
  }
  function siatka() {
    var zaj = wita.zajete; $('#plakat').innerHTML = Postacie.rysuj(postac, 'radosc') + '<div><b>' + Postacie.imie(postac) + '</b><span>' + Postacie.opis(postac) + '</span></div>';
    $('#siatka').innerHTML = Postacie.lista.map(function (p) { return '<button type="button" data-p="' + p + '"' + (zaj.indexOf(p) >= 0 ? ' disabled' : '') + ' class="' + (p === postac ? 'mam' : '') + '" aria-pressed="' + (p === postac) + '" aria-label="' + Postacie.imie(p) + '">' + Postacie.rysuj(p) + '</button>'; }).join('');
    $('#siatka').onclick = function (e) { var b = e.target.closest('button'); if (!b || b.disabled) return; postac = b.getAttribute('data-p'); siatka(); };
  }
  function czuwaj() { if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(function () {}); }

  /* ---------- ekrany gry ---------- */
  var DLUG = [['krotka', 'Szybka', '5 min'], ['srednia', 'Średnia', '8 min'], ['dluga', 'Długa', '12 min']];
  var E = {
    lobby: function (d) {
      if (!d.ust) { rama('<div class="info"><div class="pl">' + Postacie.rysuj(ja.postac) + '</div><h1>Jesteś w ekipie</h1><p>' + (d.szef ? 'Grę zaczyna ' + esc(d.szef) + '. ' : '') + 'W ekipie: ' + d.gracze.length + '.</p><button class="cichy" id="zmien">Zmień imię albo postać</button></div>'); zmien(d); return; }
      var u = d.ust, f = u.tryb === 'fabula', z = u.zapis; function g(a, w1, t, o) { return '<button data-' + a + ' class="' + (w1 ? 'mam' : '') + '" aria-pressed="' + !!w1 + '"><b>' + t + '</b>' + o + '</button>'; }
      rama('<div class="szef"><h1>Ty rządzisz</h1><div class="tryb">' + g('tryb="fabula"', f, 'Fabuła', 'misje dla babci Haliny, gra się zapisuje') + g('tryb="rywal"', !f, 'Rywalizacja', 'każdy na siebie, liczy się kasa') + '</div>' + (f ? '' : '<div class="dl">' + DLUG.map(function (x) { return g('dl="' + x[0] + '"', u.dl === x[0], x[1], x[2]); }).join('') + '</div><div class="dl boty" role="group" aria-label="Rywale z komputera"><p>Rywale z komputera</p>' + [0, 1, 2, 3].map(function (i) { return g('boty="' + i + '"' + (i > u.botyMax ? ' disabled' : ''), u.boty === i, i || 'Brak', ''); }).join('') + '</div>') + '<div class="dl dwa">' + g('u="dzwiek"', u.dzwiek, 'Dźwięk', u.audio ? (u.dzwiek ? 'włączony' : 'wyłączony') : 'naciśnij OK na pilocie TV') + g('u="lektor"', u.lektor, 'Głosy', u.lektor ? 'postacie mówią' : 'tylko napisy') + '</div>' + (u.blad ? '<p class="blad">' + esc(u.blad) + '</p>' : '') + '<button class="cichy" id="zmien">Zmień imię albo postać</button></div><div class="stopka">' + (f && z ? '<button class="drugi" id="nowa">Od nowa</button>' : '') + '<button class="duzy" id="start"' + (u.gotowe ? '' : ' disabled') + '>' + (!u.gotowe ? 'Buduję miasto…' : f && z ? 'Gram dalej (' + z.mis + ' z ' + z.z + ')' : 'Zaczynamy') + '</button></div>');
      zmien(d); $('#start').onclick = function () { this.disabled = true; pewne('szef', { co: 'start' }); }; if ($('#nowa')) $('#nowa').onclick = function () { if (!this.classList.contains('pewny')) { this.classList.add('pewny'); this.textContent = 'Skasować zapis?'; return; } pewne('szef', { co: 'start', nowa: 1 }); };
      $('.szef').onclick = function (e) { var b = e.target.closest('button'), v = { co: 'ust' }, x; if (!b) return; if ((x = b.getAttribute('data-tryb'))) v.tryb = x; else if ((x = b.getAttribute('data-dl'))) v.dl = x; else if ((x = b.getAttribute('data-boty'))) v.boty = +x; else if ((x = b.getAttribute('data-u'))) v[x] = !u[x]; else return; brzdek(8); pewne('szef', v); };
    },
    info: function (d) { rama('<div class="info"><div class="pl">' + Postacie.rysuj(ja.postac) + '</div><h1>' + esc(d.tyt) + '</h1><p>' + esc(d.txt || '') + '</p></div>'); },
    pad: function (d) { pad(d); },
    koniec: function (d) {
      rama('<div class="info"><div class="pl">' + Postacie.rysuj(ja.postac, d.tryb === 'fabula' || d.m === 1 || d.m * 2 <= d.z ? 'radosc' : 'smutek') + '</div><h1>' + (d.tryb === 'fabula' ? 'Zapisane' : d.m === 1 ? 'Miasto jest twoje' : d.m + '. miejsce z ' + d.z) + '</h1><p class="kwota">' + R.liczba(d.pkt) + ' zł</p><p>' + (d.tryb === 'fabula' ? 'Misje: ' + d.mis + ' z ' + d.ile + '.' : '') + (d.nag ? ' ' + esc(d.nag) + '.' : '') + '</p>' + (ja.szef ? '<button class="duzy" id="ok">Do poczekalni</button>' : '') + '</div>'); brzdek(d.m === 1 ? [40, 60, 40, 60, 120] : 60); if ($('#ok')) $('#ok').onclick = function () { this.disabled = true; pewne('szef', { co: 'dalej' }); };
    }
  };
  var LEG = [['dziupla', 'Dziupla, skup aut'], ['lakiernia', 'Lakiernia'], ['bron', 'Broń'], ['jedzenie', 'Jedzenie'], ['ciuchy', 'Ciuchy'], ['biznes', 'Biznes na sprzedaż'], ['meta', 'Melina, drzemka'], ['szpital', 'Szpital'], ['komenda', 'Policja'], ['bank', 'Bank']];
  function zmien(d) { $('#zmien').onclick = function () { wita = { zajete: d.gracze.map(function (g) { return g.postac; }).filter(function (p) { return p !== ja.postac; }), pelno: false }; postac = ja.postac; ekranPostaci(true); ek = null; edycja = true; }; }
  function pokaz(m) { document.body.setAttribute('data-typ', m.typ); var a = $('#arkusz'); if (a) a.remove(); if (E[m.typ]) E[m.typ](m.d || {}); }

  /* ---------- pad ---------- */
  function pad(d) {
    var id = ek.id, ses = Date.now(), nrP = 0, kx = 0, ky = 0, bity = 0, c = [0, 0, 0, 0, 0], lx = 0, ly = 0, ost = '', kiedy = 0, bud = null, H = null, ja2 = w, pelna = null, I = Ikony;
    function g(id2, ik, t, kl) { return '<button id="' + id2 + '" class="' + (kl || '') + '" aria-label="' + t + '">' + I.guzik(ik) + '<span>' + t + '</span></button>'; }
    rama('<div class="pad"><div id="pat"></div><div id="gal"><i class="krag"><i></i></i></div><div class="gorny"><button id="mapaB" aria-label="Mapa miasta"><canvas id="mp"></canvas></button><div class="pStan"><div class="gw" id="pGw"></div><div id="pZl"></div><div class="zyc"><i id="pHp"></i><i id="pPa"></i></div><div id="pCel"></div></div><button id="wid" aria-label="Zmień kamerę">' + I.guzik('widok') + '</button><button id="menu" aria-label="Menu"><i></i><i></i><i></i></button></div>' + g('bA', 'wsiadz', 'Wsiądź') + g('bF', 'atak', 'Atak') + '<button id="bW" aria-label="Zmień broń"><span></span><em></em></button>' + g('bJ', 'skok', 'Skok', 'pie') + g('bG', 'gaz', 'Gaz', 'aut') + g('bB', 'ham', 'Hamulec', 'aut') + g('bR', 'reczny', 'Ręczny', 'aut') + g('bH', 'klakson', 'Klakson', 'aut') + g('bO', 'radio', 'Radio', 'aut') + '<div id="odp"></div></div>');
    if (d.kol) $('.pad').style.setProperty('--kol', d.kol); $('#menu').onclick = menu; $('#mapaB').onclick = duzaMapa;
    function nadaj(m) { if (!(w.L && w.L.wyslij(m))) siec.nadaj(moj, m); }
    /* Wysyłamy tylko zmiany, a przy zwykłym łączu nie za gęsto, żeby zmieścić się w limicie wiadomości. */
    function slij(wym) {
      if (!ek || ek.id !== id) return; var s = [kx, ky, bity, c.join(), lx, ly].join(), t = Date.now(), odst = w.L && w.L.zywe ? 16 : Math.max(75, 30 * (H && H.i || d.ile || 1)); if (s === ost && !wym) return;
      if (t - kiedy < odst) { if (!bud) bud = setTimeout(function () { bud = null; slij(wym); }, odst - (t - kiedy)); return; } ost = s; kiedy = t; nadaj({ t: 'pad', s: ses, nr: ++nrP, k: [kx, ky], b: bity, c: c, l: [Math.round(lx), Math.round(ly)] });
    }
    slij(true); var puls = setInterval(function () { if (document.hidden && ek && ek.id === id) return; if (!ek || ek.id !== id) { clearInterval(puls); if (ja2.L) ja2.L.zamknij(); removeEventListener('keydown', kl); removeEventListener('keyup', kl); return; } if (Date.now() - kiedy > (w.L && w.L.zywe ? 250 : kx || ky || bity ? 600 : 1100)) slij(true); }, 125);
    w.L = Lacze.zadzwon(function (m) { siec.nadaj(moj, m); }, naMoim); var odn = setInterval(function () { if (!ek || ek.id !== id) { clearInterval(odn); return; } if (document.hidden) return; if (w.L && w.L.zywe) w.dzw = 0; if (w.L && !w.L.zywe && H && (w.dzw = (w.dzw || 0) + 1, w.dzw < 4 || w.dzw % 5 === 0)) { w.L.zamknij(); w.L = Lacze.zadzwon(function (m) { siec.nadaj(moj, m); }, naMoim); } }, 12000);
    function pelny() { if (pelny.juz) return; pelny.juz = 1; var e = document.documentElement; if (e.requestFullscreen && matchMedia('(pointer: coarse)').matches && !document.fullscreenElement) e.requestFullscreen().then(function () { if (screen.orientation && screen.orientation.lock) return screen.orientation.lock('landscape'); }).catch(function () {}); }

    /* lewy kciuk: gałka pojawia się pod palcem */
    var gal = $('#gal'), krag = $('.krag'), kn = krag.firstChild, palec = null, ox = 0, oy = 0, MX = 52;
    function ruch(e) { var x = e.clientX - ox, y = e.clientY - oy, l = Math.hypot(x, y); if (l > MX) { if (l > MX * 1.6) { ox += x * (1 - MX * 1.6 / l); oy += y * (1 - MX * 1.6 / l); krag.style.left = ox - gal.b.left + 'px'; krag.style.top = oy - gal.b.top + 'px'; } x *= MX / l; y *= MX / l; } kn.style.transform = 'translate(' + x + 'px,' + y + 'px)'; if (l < 8) x = y = 0; kx = Math.round(x / MX * 12); ky = Math.round(y / MX * 12); slij(); }
    gal.addEventListener('pointerdown', function (e) { e.preventDefault(); if (palec !== null) return; palec = e.pointerId; try { gal.setPointerCapture(palec); } catch (z) {} gal.b = gal.getBoundingClientRect(); ox = e.clientX; oy = e.clientY; krag.style.left = ox - gal.b.left + 'px'; krag.style.top = oy - gal.b.top + 'px'; gal.className = 'on'; ruch(e); });
    gal.addEventListener('pointermove', function (e) { if (e.pointerId === palec) { e.preventDefault(); ruch(e); } });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { gal.addEventListener(n, function (e) { if (n === 'pointerup') pelny(); if (e.pointerId !== palec) return; palec = null; kx = ky = 0; kn.style.transform = ''; gal.className = ''; krag.style.left = krag.style.top = ''; slij(); }); });
    /* prawy kciuk: rozglądanie; działa też z palcem na przycisku ataku */
    function patrz(e2, bit) { var p2 = null, px = 0, py = 0; e2.addEventListener('pointerdown', function (e) { e.preventDefault(); if (p2 !== null) return; p2 = e.pointerId; try { e2.setPointerCapture(p2); } catch (z) {} px = e.clientX; py = e.clientY; if (bit) { bity |= bit; e2.classList.add('wc'); brzdek(8); slij(); } }); e2.addEventListener('pointermove', function (e) { if (e.pointerId !== p2) return; e.preventDefault(); lx += e.clientX - px; ly += e.clientY - py; px = e.clientX; py = e.clientY; slij(); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { e2.addEventListener(n, function (e) { if (n === 'pointerup') pelny(); if (e.pointerId !== p2) return; p2 = null; if (bit) { bity &= ~bit; e2.classList.remove('wc'); } slij(); }); }); }
    patrz($('#pat')); patrz($('#bF'), 8);
    function guzik(q, dol, gora) { var e = $(q); e.addEventListener('pointerdown', function (z) { z.preventDefault(); try { e.setPointerCapture(z.pointerId); } catch (y) {} e.classList.add('wc'); brzdek(8); dol(); slij(); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { e.addEventListener(n, function () { e.classList.remove('wc'); if (gora) { gora(); slij(); } }); }); }
    function licz(q, i) { guzik(q, function () { c[i]++; }); } function trzym(q, b) { guzik(q, function () { bity |= b; }, function () { bity &= ~b; }); }
    licz('#bA', 0); licz('#bJ', 1); licz('#bO', 3); licz('#wid', 4); trzym('#bG', 1); trzym('#bB', 2); trzym('#bR', 4); trzym('#bH', 16);
    /* broń: krótkie dotknięcie bierze następną, przytrzymanie otwiera koło, wybór przesunięciem albo dotknięciem */
    var bW = $('#bW'), kolo = null, kPal = null, kT = 0, kWyb = null;
    function kZaznacz(e) { var q = document.elementFromPoint(e.clientX, e.clientY), b = q && q.closest && q.closest('#kolo button'); if (b === kWyb) return; if (kWyb) kWyb.classList.remove('wc'); kWyb = b; if (b) { b.classList.add('wc'); brzdek(6); } }
    function kZamknij(b) { if (b) { pewne('bron', b.getAttribute('data-b')); brzdek(15); } if (kolo) kolo.remove(); kolo = kWyb = null; }
    function kOtworz() {
      if (!H || !H.u) return; var l = H.u.split(',').map(function (x) { return x.split(':'); }), NZ = { piesc: 'Pięści', kij: 'Trzepak', korek: 'Korkowiec', sikawka: 'Sikawka', groch: 'Grochówka', wiatr: 'Wiatrówka', mlynek: 'Młynek', petarda: 'Petardy', zupa: 'Gorąca zupa', fajer: 'Fajerwerk' }; kolo = document.createElement('div'); kolo.id = 'kolo';
      kolo.innerHTML = '<div>' + l.map(function (x, i) { var a = i / l.length * 6.283 - 1.571; return '<button data-b="' + x[0] + '" class="' + (x[0] === H.b ? 'ma' : '') + '" style="left:' + (50 + Math.cos(a) * 39).toFixed(1) + '%;top:' + (50 + Math.sin(a) * 39).toFixed(1) + '%">' + I.bron(x[0]) + '<span>' + (NZ[x[0]] || '') + (x[1] ? ' <b>' + x[1] + '</b>' : '') + '</span></button>'; }).join('') + '<p>Broń</p></div>'; $('.pad').appendChild(kolo); brzdek(20);
      kolo.addEventListener('pointerdown', function (e) { e.preventDefault(); if (kPal !== null) return; var b = e.target.closest('button'); kZamknij(b); });
    }
    bW.addEventListener('pointerdown', function (e) { e.preventDefault(); if (kPal !== null) return; kPal = e.pointerId; try { bW.setPointerCapture(kPal); } catch (z) {} bW.classList.add('wc'); brzdek(8); kT = setTimeout(function () { kT = 0; kOtworz(); }, 280); });
    bW.addEventListener('pointermove', function (e) { if (e.pointerId === kPal && kolo) { e.preventDefault(); kZaznacz(e); } });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { bW.addEventListener(n, function (e) { if (e.pointerId !== kPal) return; kPal = null; bW.classList.remove('wc'); if (kT) { clearTimeout(kT); kT = 0; if (n === 'pointerup') { c[2]++; slij(); } } else if (kolo && kWyb) kZamknij(kWyb); }); });
    var K = { ArrowUp: 'g', KeyW: 'g', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'p', KeyD: 'p' }, wc = {}; // na komputerze: strzałki, E wsiada, F atakuje, spacja skacze albo zaciąga ręczny
    function kl(e) { if (/INPUT/.test(e.target.tagName)) return; var p = e.type === 'keydown', dg = /^Digit([0-9])$/.exec(e.code); if (dg && p && H && H.u) { var ub = H.u.split(',')[(+dg[1] || 10) - 1]; if (ub) pewne('bron', ub.split(':')[0]); return; } var n = K[e.code] || { KeyE: 0, Enter: 0, KeyQ: 2, KeyR: 3, KeyV: 4 }[e.code], b = { KeyF: 8, ControlLeft: 8, KeyH: 16, Space: 4 }[e.code]; if (n === undefined && !b || wc[e.code] === p) return; wc[e.code] = p; e.preventDefault(); if (typeof n === 'number') { if (p) c[n]++; } else if (b) { if (p) bity |= b; else bity &= ~b; if (b === 4 && p && !(H && H.f)) c[1]++; } function t(k) { return Object.keys(K).some(function (z) { return K[z] === k && wc[z]; }) ? 1 : 0; } kx = (t('p') - t('l')) * 12; ky = (t('d') - t('g')) * 12; slij(); }
    addEventListener('keydown', kl); addEventListener('keyup', kl);

    w.hud = function (m) {
      if (m.t === 'brz') { brzdek([0, 25, [40, 30, 60], [90, 50, 140]][m.s] || 30); return; } if (m.t === 'sklep') { sklep(m); return; } if (m.t === 'sklepO') { var o = $('#skO'); if (o) { $('#skZ').textContent = R.liczba(m.z) + ' zł'; o.textContent = m.e || 'Proszę bardzo'; o.className = m.e ? 'zle' : ''; brzdek(m.e ? [30, 40, 30] : 20); } return; }
      var z = H || {}; H = m; Mapa.odkryj(m.d); if (z.f !== m.f) { $('.pad').classList.toggle('wAucie', m.f > 0); $('.pad').classList.toggle('lata', m.f === 2); $('#bG').innerHTML = m.f === 2 ? I.guzik('gora') + '<span>W górę</span>' : I.guzik('gaz') + '<span>Gaz</span>'; $('#bB').innerHTML = m.f === 2 ? I.guzik('dol') + '<span>W dół</span>' : I.guzik('ham') + '<span>Hamulec</span>'; if (m.f) bity &= ~8; else bity &= ~23; }
      var ta = m.f ? 'Wysiądź' : m.s ? m.s : m.w ? m.w : 'Wsiądź'; if (z.ta !== ta) { $('#bA span').textContent = ta; $('#bA').classList.toggle('jest', !!(m.w || m.s || m.f)); } m.ta = ta;
      if (z.b !== m.b || z.n !== m.n || z.mg !== m.mg || z.l !== m.l) { if (z.b !== m.b) $('#bW span').innerHTML = I.bron(m.b); $('#bW em').textContent = m.n < 0 ? '' : m.l ? '…' : m.mg >= 0 ? m.mg + '/' + Math.max(0, Math.ceil(m.n) - m.mg) : Math.ceil(m.n); } if (z.g !== m.g) { $('#pGw').innerHTML = m.g ? I.gwiazdki(m.g, 1) : ''; $('.pad').classList.toggle('scig', m.g > 0); } if (z.z !== m.z) $('#pZl').textContent = R.liczba(m.z) + ' zł'; $('#pHp').style.width = m.h + '%'; $('#pHp').className = m.h < 30 ? 'malo' : ''; $('#pPa').style.width = m.p + '%';
      $('#pCel').textContent = m.c ? m.c[2] + ', ' + Math.round(Math.hypot(m.c[0] - m.x, m.c[1] - m.y) / 10) + ' m' : ''; var o2 = $('#odp'); o2.textContent = m.e === 1 ? 'Chwila przerwy…' : m.e === 2 ? 'Dotknij, żeby pominąć' : ''; o2.className = m.e ? 'on' : ''; mapka(); if (pelna) pelna.rys();
    };
    $('#odp').addEventListener('pointerdown', function (e) { e.preventDefault(); c[0]++; slij(); });
    function cele() { var t = (H.q || []).map(function (q) { return { x: q[0], y: q[1], t: q[2], k: q[3], kraw: 1 }; }); H.o.forEach(function (o) { t.push({ x: o[0], y: o[1], k: o[2], r: 0.8, kraw: 1 }); }); if (H.d) Czestochowa.KARTKI.forEach(function (q, i) { if (!(H.d >> i & 2)) t.push({ x: q.x, y: q.y, t: '?', k: '#ffe9a8', r: 0.8 }); }); if (H.c) t.push({ x: H.c[0], y: H.c[1], k: '#ffd23a', kraw: 1 }); return t; }
    function plotno(c1) { var q = c1.getBoundingClientRect(), px = Math.min(2, devicePixelRatio || 1), sz = Math.round(q.width * px), wy = Math.round(q.height * px); if (c1.width !== sz || c1.height !== wy) { c1.width = sz; c1.height = wy; } return c1.width && c1.height ? c1.getContext('2d') : null; }
    function mapka() { var c1 = $('#mp'), x = c1 && H && plotno(c1); if (x) Mapa.rysuj(x, 0, 0, c1.width, c1.height, { szer: 1100, x: H.x, y: H.y, a: -Math.PI / 2, kurs: H.r, zas: 560, kol: '#fff', cele: cele(), sklepy: true, ik: 0.07 }); }
    function duzaMapa() {
      var P = Plan, SZ = Mapa.szer(), A = arkusz('<div class="mapaD"><canvas id="mD"></canvas><button class="zam" aria-label="Zamknij">' + I.guzik('iks') + '</button><p id="mO">Dotknij mapy, żeby ustawić znacznik.</p><ul class="leg">' + LEG.map(function (l) { var i = Mapa.IK[l[0]]; return '<li><i style="background:' + i[1] + '">' + i[0] + '</i>' + l[1] + '</li>'; }).join('') + '</ul></div>', function (b, d2) { if (b.classList.contains('zam')) { d2.remove(); pelna = null; } }), c1 = $('#mD'), s, ox1, oy1, zn = null; A.classList.add('szeroki');
      function rys() { if (!document.body.contains(c1)) { pelna = null; return; } var x = plotno(c1); SZ = Mapa.szer(); if (!x || !H) return; s = Math.min(c1.width / SZ, c1.height / P.WYS); ox1 = (c1.width - SZ * s) / 2; oy1 = (c1.height - P.WYS * s) / 2; x.fillStyle = '#14121c'; x.fillRect(0, 0, c1.width, c1.height); Mapa.rysuj(x, ox1, oy1, SZ * s, P.WYS * s, { szer: 1100, x: SZ / 2, y: P.WYS / 2, a: -Math.PI / 2, kurs: 0, bezStrzalki: 1, zas: Math.max(SZ, P.WYS) / 2, cele: cele().concat(zn ? [{ x: zn[0], y: zn[1], k: '#d08cff' }] : [], [{ x: H.x, y: H.y, k: '#ffffff', r: 1.1 }]), sklepy: true, ik: 0.02 }); }
      c1.onclick = function (e) { var b = c1.getBoundingClientRect(), k = c1.width / b.width, x = ((e.clientX - b.left) * k - ox1) / s, y = ((e.clientY - b.top) * k - oy1) / s; if (x < 0 || y < 0 || x > SZ || y > P.WYS) return; if (zn && Math.hypot(zn[0] - x, zn[1] - y) < 260) { zn = null; pewne('gps', null); $('#mO').textContent = 'Znacznik usunięty.'; } else { zn = [Math.round(x), Math.round(y)]; pewne('gps', zn); $('#mO').textContent = (P.ulica(x, y) || (P.kwartal(x, y) || {}).nazwa || 'Znacznik') + '. Dotknij znacznika, żeby go usunąć.'; } brzdek(12); rys(); }; pelna = { rys: rys }; rys();
    }
    function sklep(m) {
      var s = $('#arkusz.sklep'); if (!m.el.length) { if (s) s.remove(); return; } if (s && !s.nz) s.nz = 1; var prz = s ? s.firstChild.scrollTop : 0, txt = $('#skO') ? $('#skO').textContent : '';
      var A = arkusz('<header><h2>' + esc(m.n) + '</h2><b id="skZ">' + R.liczba(m.z) + ' zł</b><button class="zam" aria-label="Wyjdź">' + I.guzik('iks') + '</button></header><p id="skO">' + esc(txt) + '</p><div class="polki">' + m.el.map(function (x) { return '<button data-id="' + x.id + '"' + (x.c > m.z ? ' class="brak"' : '') + '>' + (x.i ? '<i class="ik">' + I.bron(x.i) + '</i>' : x.kol ? '<i class="kol"><i style="background:' + x.kol[0] + '"></i><i style="background:' + x.kol[1] + '"></i></i>' : '') + '<b>' + esc(x.n) + '</b><span>' + esc(x.op) + '</span><em>' + (x.c ? x.c + ' zł' : 'gratis') + '</em></button>'; }).join('') + '</div>', function (b, d2) { if (b.classList.contains('zam')) { d2.remove(); return; } var i = b.getAttribute('data-id'); if (i) { brzdek(10); pewne('kup', i); if (i === 'spij') d2.remove(); } }); A.className = 'szeroki sklep'; A.firstChild.scrollTop = prz;
    }
  }

  function uruchom(k) {
    document.body.className = 'pilot'; document.body.innerHTML = '<div id="belka"></div><main id="ekran"></main><div id="zasieg">Łączę ponownie…</div><div id="oPauza"><h1>Pauza</h1><p>Zaraz gramy dalej.</p><button class="duzy" id="wzn">Wznów grę</button></div>'; $('#wzn').onclick = function () { pewne('szef', { co: 'pauza' }); };
    new MutationObserver(function () { $('#wzn').style.display = ja && ja.szef ? '' : 'none'; }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    var ukr = 0; document.addEventListener('visibilitychange', function () { if (document.hidden) { ukr = Date.now(); if (siec && wszedl) siec.nadaj(moj, { t: 'spi' }); return; } if (wszedl) czuwaj(); if (siec && Date.now() - ukr > 2500) { siec.odswiez(); setTimeout(function () { siec.nadaj(moj, { t: 'ping', c: Date.now(), n: -1 }); }, 300); } });
    ['gesturestart', 'dblclick', 'contextmenu'].forEach(function (n) { document.addEventListener(n, function (e) { e.preventDefault(); }); }); if (/^[A-Z]{4}$/.test(k || '')) polacz(k); else ekranKodu();
  }
  return { uruchom: uruchom };
})();
