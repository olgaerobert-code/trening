/* Telefon gracza. Nie zna zasad: rysuje ekran, który przysłał TV, i odsyła odpowiedź. */
var Pilot = (function () {
  var R = Rdzen, esc = R.esc, $ = function (s) { return document.querySelector(s); };
  var pid = czytaj('kz.pid'), nick = czytaj('kz.nick') || '', postac = czytaj('kz.postac') || '', fory = czytaj('kz.fory') === '1';
  if (!/^[a-z0-9]{12,24}$/.test(pid || '')) { pid = ''; var a = new Uint8Array(16); crypto.getRandomValues(a); a.forEach(function (x) { pid += 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]; }); pisz('kz.pid', pid); }
  var kod = '', siec = null, wsp, moj, wita = null, ostatni = 0, przesun = 0, rtt = 1e9, naszN = 0, nr = Date.now() % 1e9 * 100, czeka = {}, ek = null, koniecCzasu = 0, limit = 1, w = {}, zegarek, tyk, ja = null, graTrwa = false, pauza = false, wszedl = false, edycja = false;

  function czytaj(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function pisz(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function brzdek(x) { try { if (navigator.vibrate) navigator.vibrate(x); } catch (e) {} }
  function czasTV() { return Date.now() + przesun; }

  /* ---------- sieć ---------- */
  function polacz(k) {
    kod = k; wsp = 'zmywa-' + kod; moj = wsp + '-' + pid; wita = null; ostatni = 0;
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
      Object.keys(czeka).forEach(function (n) { if (Date.now() - czeka[n].kiedy > 900) { czeka[n].kiedy = Date.now(); siec.nadaj(moj, czeka[n].m); } });
    }, 1100);
  }
  function hej() { siec.nadaj(wsp, { t: 'hej', pid: pid }); }
  function pewne(co, v, extra) { var m = { t: 'pewne', nr: ++nr, co: co, v: v }; if (extra) Object.keys(extra).forEach(function (k) { m[k] = extra[k]; }); czeka[m.nr] = { m: m, kiedy: Date.now() }; siec.nadaj(moj, m); }
  function odp(v) { pewne('odp', v, { id: ek.id, tt: czasTV() }); }
  function naMoim(m) {
    if (!m) return; ostatni = Date.now();
    if (m.t === 'mam') { delete czeka[m.nr]; return; }
    if (m.t === 'pong') { var r = Date.now() - m.c; if (r >= 0 && r < rtt + 40) { rtt = Math.min(rtt, r); przesun = m.s - (m.c + r / 2); } return; }
    if (m.t === 'czesc') {
      var pierwszy = !wita; wita = m; if (pierwszy) { for (var i = 0; i < 3; i++) setTimeout(function () { siec.nadaj(moj, { t: 'ping', c: Date.now(), n: naszN }); }, i * 350); pisz('kz.kod', kod); }
      if (!m.znam) { wszedl = false; ekranPostaci(pierwszy); } else wszedl = true; return;
    }
    if (m.t === 'hud' || m.t === 'brz') { if (w.hud) w.hud(m); return; }
    if (m.t === 'p2p') { if (w.L) w.L.odebrano(m.sdp); return; }
    if (m.t === 'ekran') {
      if (m.n <= naszN && naszN - m.n < 1e5 && m.id === (ek && ek.id)) return;
      if (edycja && m.typ === 'lobby') { naszN = m.n; return; }
      edycja = false; wszedl = true; naszN = m.n; ja = m.ja; graTrwa = m.gra; pauza = m.pauza;
      koniecCzasu = m.zostalo !== undefined ? Date.now() + m.zostalo : 0; limit = m.czas || 1;
      document.body.classList.toggle('pauza', !!pauza); belka();
      if (!ek || ek.id !== m.id) { ek = m; w = {}; pokaz(m); if (m.masz) wyslane(); }
      else { ek.d = m.d; }
      clearInterval(zegarek); zegarek = setInterval(czas, 100); czas();
    }
  }
  function czas() {
    var e = $('#czas'); if (!e) return; if (!koniecCzasu || pauza) { if (!koniecCzasu) e.style.transform = 'scaleX(0)'; return; }
    var z = Math.max(0, koniecCzasu - Date.now()); e.style.transform = 'scaleX(' + (z / limit).toFixed(4) + ')'; e.classList.toggle('malo', z / limit < 0.3);
    if (z === 0 && w.naKoniec) { var f = w.naKoniec; w.naKoniec = null; f(); }
  }

  /* ---------- rama ---------- */
  function rama(html) { var e = $('#ekran'), s = ek && ek.typ === 'lobby' && $('.szef') ? e.scrollTop : 0; e.innerHTML = html; e.scrollTop = s; }
  function belka() {
    var b = $('#belka'); if (!ja) { b.innerHTML = ''; return; }
    b.innerHTML = Postacie.rysuj(ja.postac) + '<span class="nick">' + esc(ja.nick) + '</span>' + (graTrwa ? '<b>' + R.liczba(ja.pkt) + '</b><em>' + ja.m + '. miejsce</em>' : '') + (ja.szef && graTrwa ? '<button id="menu" aria-label="Menu gospodarza"><i></i><i></i><i></i></button>' : '');
    var m = $('#menu'); if (m) m.onclick = menu;
  }
  function menu() {
    var d = document.createElement('div'); d.id = 'arkusz';
    d.innerHTML = '<div><h2>Rządzisz grą</h2><button data-c="pauza">' + (pauza ? 'Wznów grę' : 'Pauza') + '</button><button data-c="pomin">' + (ek && ek.typ === 'pad' ? 'Koniec rundy, pokaż wyniki' : 'Pomiń to zadanie') + '</button><button data-c="koniec" class="zly">Zakończ grę</button><button data-c="" class="cichy">Zamknij</button></div>';
    document.body.appendChild(d);
    d.onclick = function (e) {
      var b = e.target.closest('button'); if (!b && e.target !== d) return;
      var c = b ? b.getAttribute('data-c') : '';
      if (c === 'koniec' && !b.classList.contains('pewny')) { b.classList.add('pewny'); b.textContent = 'Na pewno? Dotknij jeszcze raz'; return; }
      if (c) pewne('szef', { co: c }); d.remove();
    };
  }
  function wyslane(t) { document.body.classList.add('wyslane'); var e = $('#stan'); if (e) e.textContent = t || 'Poszło! Czekamy na resztę.'; }

  /* ---------- wejście ---------- */
  function ekranKodu(blad) {
    clearInterval(tyk); if (siec) { siec.zamknij(); siec = null; } wita = null; ja = null; ek = null; belka(); document.body.className = 'pilot';
    rama('<div class="wejscie"><h1 class="logo">Kto zmywa?</h1><p>' + (blad ? esc(blad) : 'Wpisz cztery litery z telewizora.') + '</p><form id="fk"><input id="kod" maxlength="4" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" aria-label="Kod pokoju" placeholder="KOD"><button class="duzy">Wchodzę</button></form><button class="cichy" id="naTv">To urządzenie to telewizor</button></div>');
    var i = $('#kod'); i.oninput = function () { i.value = i.value.toUpperCase().replace(/[^A-Z]/g, ''); };
    $('#fk').onsubmit = function (e) { e.preventDefault(); if (i.value.length === 4) polacz(i.value); else i.focus(); };
    $('#naTv').onclick = function () { location.href = location.pathname + '?tv' + (/siec=supabase/.test(location.search) ? '&siec=supabase' : ''); };
  }
  function ekranLaczenia() { rama('<div class="wejscie"><h1 class="logo">Kto zmywa?</h1><p>Szukam telewizora ' + esc(kod) + '…</p></div>'); }
  function ekranPostaci(nowy) {
    if (wita.pelno) { rama('<div class="wejscie"><h1>Stół pełny</h1><p>Przy tym telewizorze gra już dziesięć osób.</p></div>'); return; }
    var zaj = wita.zajete;
    if (!postac || zaj.indexOf(postac) >= 0) postac = R.miks(Postacie.lista.filter(function (p) { return zaj.indexOf(p) < 0; }))[0];
    if (!nowy && $('#fp')) { siatka(); return; }
    ja = null; belka();
    rama('<form class="wejscie" id="fp"><h1>Kim jesteś?</h1><input id="nick" maxlength="12" autocomplete="off" placeholder="Twoje imię" aria-label="Twoje imię" value="' + esc(nick) + '"><div id="siatka"></div><label class="fory"><input type="checkbox" id="fory"' + (fory ? ' checked' : '') + '><span><b>Fory</b>W pytaniach zniknie jedna zła odpowiedź. Dobre dla młodszych.</span></label><button class="duzy">Siadam do stołu</button></form>');
    siatka();
    $('#fp').onsubmit = function (e) { e.preventDefault(); nick = $('#nick').value.trim(); if (!nick) { $('#nick').focus(); return; } fory = $('#fory').checked; pisz('kz.nick', nick); pisz('kz.postac', postac); pisz('kz.fory', fory ? '1' : '0'); czuwaj(); edycja = false; pewne('wejdz', { nick: nick, postac: postac, fory: fory }); };
  }
  function siatka() {
    var zaj = wita.zajete;
    $('#siatka').innerHTML = Postacie.lista.map(function (p) { return '<button type="button" data-p="' + p + '"' + (zaj.indexOf(p) >= 0 ? ' disabled' : '') + ' class="' + (p === postac ? 'mam' : '') + '" aria-pressed="' + (p === postac) + '">' + Postacie.rysuj(p, p === postac ? 'radosc' : '') + '<span>' + Postacie.nazwa(p) + '</span></button>'; }).join('');
    $('#siatka').onclick = function (e) { var b = e.target.closest('button'); if (!b || b.disabled) return; postac = b.getAttribute('data-p'); siatka(); };
  }
  function czuwaj() { if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(function () {}); }

  /* ---------- ekrany gry ---------- */
  var DLUGM = [['krotka', 'Szybka', '5 min'], ['srednia', 'Średnia', '8 min'], ['dluga', 'Długa', '12 min']];
  var DLUG = [['krotka', 'Krótka', 'ok. 12 min'], ['srednia', 'Średnia', 'ok. 20 min'], ['dluga', 'Długa', 'ok. 30 min']];
  var E = {
    lobby: function (d) {
      if (!d.ust) { rama('<div class="info">' + Postacie.rysuj(ja.postac, 'radosc') + '<h1>Siedzisz przy stole</h1><p>' + (d.szef ? 'Grę zaczyna ' + esc(d.szef) + '.' : '') + ' Przy stole: ' + d.gracze.length + '.</p>' + rzuty() + '<button class="cichy" id="zmien">Zmień imię albo postać</button></div>'); podepnijRzuty(); zmien(d); return; }
      var u = d.ust, n = d.gracze.length, otw = w0 || {};
      var mia = u.tryb === 'miasto';
      rama('<div class="szef' + (mia ? ' mia' : '') + '"><h1>Ty rządzisz</h1><p>Przy stole: ' + n + '. ' + (n < 3 && !mia ? 'Od trzech osób dochodzą Ściema, Kto z nas i Kalambury.' : 'Można zaczynać.') + '</p><div class="tryb"><button data-tryb="quiz" class="' + (mia ? '' : 'mam') + '" aria-pressed="' + !mia + '"><b>Teleturniej</b>pytania i minigry</button><button data-tryb="miasto" class="' + (mia ? 'mam' : '') + '" aria-pressed="' + mia + '"><b>Chryja w Garnkowie</b>kradnij auta, uciekaj straży</button></div><div class="dl">' + (mia ? DLUGM : DLUG).map(function (x) { return '<button data-dl="' + x[0] + '" class="' + (u.dl === x[0] ? 'mam' : '') + '" aria-pressed="' + (u.dl === x[0]) + '"><b>' + x[1] + '</b>' + x[2] + '</button>'; }).join('') + '</div>' +
        '<details' + (otw.g ? ' open' : '') + ' data-o="g"><summary>Minigry</summary><div class="chipy">' + d.gry.map(function (g) { return '<button data-g="' + g[0] + '" class="' + (u.wyl.indexOf(g[0]) < 0 ? 'mam' : '') + '" aria-pressed="' + (u.wyl.indexOf(g[0]) < 0) + '">' + esc(g[1]) + (g[2] > n ? ' (od ' + g[2] + ' os.)' : g[3] && !u.audio ? ' (włącz dźwięk na TV)' : '') + '</button>'; }).join('') + '</div></details>' +
        '<details' + (otw.k ? ' open' : '') + ' data-o="k"><summary>Kategorie pytań</summary><div class="chipy">' + d.kategorie.map(function (g) { return '<button data-k="' + g[0] + '" class="' + (u.kat.indexOf(g[0]) >= 0 ? 'mam' : '') + '" aria-pressed="' + (u.kat.indexOf(g[0]) >= 0) + '">' + esc(g[1]) + '</button>'; }).join('') + '</div></details>' +
        '<details' + (otw.d ? ' open' : '') + ' data-o="d"><summary>Dźwięk</summary><div class="chipy"><button data-u="dzwiek" class="' + (u.dzwiek ? 'mam' : '') + '">Muzyka i efekty</button><button data-u="lektor" class="' + (u.lektor ? 'mam' : '') + '">Lektor czyta na głos</button></div></details>' +
        '<button class="cichy" id="zmien">Zmień imię albo postać</button></div><div class="stopka"><button class="duzy" id="start">Zaczynamy</button></div>');
      zmien(d); $('#start').onclick = function () { this.disabled = true; pewne('szef', { co: 'start' }); };
      Array.prototype.forEach.call(document.querySelectorAll('details'), function (x) { x.ontoggle = function () { w0[x.getAttribute('data-o')] = x.open; }; });
      $('.szef').onclick = function (e) {
        var b = e.target.closest('button'); if (!b) return; var g = b.getAttribute('data-g'), k = b.getAttribute('data-k'), dl = b.getAttribute('data-dl'), x = b.getAttribute('data-u'), tr = b.getAttribute('data-tryb'), v = { co: 'ust' };
        function zm(t, y) { return t.indexOf(y) >= 0 ? t.filter(function (z) { return z !== y; }) : t.concat(y); }
        if (tr) v.tryb = u.tryb = tr; else if (g) v.wyl = u.wyl = zm(u.wyl, g); else if (k) { var nk = zm(u.kat, k); if (!nk.length) return; v.kat = u.kat = nk; } else if (dl) v.dl = u.dl = dl; else if (x) v[x] = u[x] = !u[x]; else return;
        brzdek(8); pewne('szef', v);
      };
    },
    info: function (d) { rama('<div class="info">' + Postacie.rysuj(ja.postac, d.mina) + '<h1>' + esc(d.tyt) + '</h1><p>' + esc(d.txt || '') + '</p>' + rzuty() + '</div>'); if (d.mina === 'radosc') brzdek([20, 40, 20]); podepnijRzuty(); },
    abcd: function (d) {
      rama('<div class="abcd"><p class="pyt">' + esc(d.pyt) + (d.x2 ? ' <mark>punkty ×2</mark>' : '') + '</p><div class="cztery">' + d.odp.map(function (o, i) { return '<button class="t' + i + '" data-i="' + i + '"' + (d.bez === i ? ' disabled' : '') + '><b>' + 'ABCD'[i] + '</b><span>' + esc(o) + '</span></button>'; }).join('') + '</div><p id="stan"></p></div>');
      $('.cztery').onclick = function (e) { var b = e.target.closest('button'); if (!b || b.disabled || w.juz) return; w.juz = 1; b.classList.add('mam'); brzdek(15); odp(+b.getAttribute('data-i')); wyslane(); };
      if (d.zupa) zupa(); if (d.mroz) mroz();
    },
    psota: function (d) {
      rama('<div class="psota"><h1>Zrobisz psotę?</h1><p>Żetony: ' + d.zetony + '. Działa na następne pytanie.</p><div class="kto3"><button data-c="zupa">' + Gry.PSOTY.zupa + '<b>Zupa</b><span>zalej komuś ekran</span></button><button data-c="mroz">' + Gry.PSOTY.mroz + '<b>Mróz</b><span>zamroź komuś telefon</span></button><button data-c="x2">' + Gry.PSOTY.x2 + '<b>Podwójna porcja</b><span>twoje punkty ×2</span></button></div><div id="komu"></div><button class="cichy" data-c="nic">Zostawiam na później</button><p id="stan"></p></div>');
      $('.psota').onclick = function (e) {
        var b = e.target.closest('button'); if (!b || w.juz) return; var c = b.getAttribute('data-c'), k = b.getAttribute('data-k');
        if (k) { w.juz = 1; odp({ co: w.co, kogo: k }); b.classList.add('mam'); wyslane('Wysłane. Nie zdradzaj się miną.'); return; }
        if (c === 'x2' || c === 'nic') { w.juz = 1; b.classList.add('mam'); odp({ co: c }); wyslane(); return; }
        w.co = c; Array.prototype.forEach.call(document.querySelectorAll('.kto3 button'), function (x) { x.classList.toggle('mam', x === b); });
        $('#komu').innerHTML = '<h2>Komu?</h2><div class="osoby">' + d.kto.map(function (o) { return '<button data-k="' + esc(o.id) + '">' + Postacie.rysuj(o.postac) + '<span>' + esc(o.nick) + '</span></button>'; }).join('') + '</div>'; $('#komu').scrollIntoView({ behavior: 'smooth', block: 'end' });
      };
    },
    lista: function (d) {
      var os = d.el[0] && d.el[0].postac;
      rama('<div class="lista"><p class="pyt">' + esc(d.pyt) + '</p><div class="' + (os ? 'osoby' : 'opcje') + '">' + d.el.map(function (o, i) { return '<button data-i="' + i + '"' + (o.nie ? ' disabled' : '') + '>' + (os ? Postacie.rysuj(o.postac) : '') + '<span>' + esc(o.t) + (o.nie ? ' (twoje)' : '') + '</span></button>'; }).join('') + '</div><p id="stan"></p></div>');
      $('.lista').onclick = function (e) { var b = e.target.closest('button'); if (!b || b.disabled || w.juz) return; w.juz = 1; b.classList.add('mam'); brzdek(15); odp(d.el[+b.getAttribute('data-i')].id); wyslane(); };
    },
    slowa: function (d) {
      rama('<div class="lista"><p class="pyt">' + esc(d.pyt) + '</p><div class="slowa">' + d.el.map(function (o, i) { return '<button data-i="' + i + '">' + esc(o) + '</button>'; }).join('') + '</div><p id="stan"></p></div>');
      $('.slowa').onclick = function (e) { var b = e.target.closest('button'); if (!b || w.juz) return; w.juz = 1; b.classList.add('mam'); brzdek(15); odp(+b.getAttribute('data-i')); wyslane(); };
    },
    tekst: function (d) {
      rama('<form class="tekst"><p class="pyt">' + esc(d.pyt).replace('____', '<i class="luka"></i>') + '</p><input id="txt" maxlength="' + d.max + '" autocomplete="off" placeholder="Twoja ściema" aria-label="Twoja ściema" enterkeyhint="send"><button class="duzy">Wciskam kit</button><p id="stan"></p></form>');
      function s() { var v = $('#txt').value.trim(); if (!v || w.juz) return; w.juz = 1; $('#txt').blur(); $('#txt').disabled = true; odp(v); wyslane('Zapisane. Teraz pokerowa twarz.'); }
      $('.tekst').onsubmit = function (e) { e.preventDefault(); s(); }; $('#txt').focus();
      przedKoncem(s);
    },
    liczba: function (d) {
      var v = ''; rama('<div class="liczba"><p class="pyt">' + esc(d.pyt) + '</p><output id="lcz">&nbsp;</output><div class="klaw">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, 'OK'].map(function (x) { return '<button data-x="' + x + '" class="' + (x === 'OK' ? 'ok' : x === 'C' ? 'c' : '') + '"' + (x === 'C' ? ' aria-label="Skasuj"' : '') + '>' + (x === 'C' ? '⌫' : x) + '</button>'; }).join('') + '</div><p id="stan"></p></div>');
      function r() { $('#lcz').textContent = (v ? (d.rok ? v : R.liczba(+v)) : '…') + (d.jedn && v ? ' ' + d.jedn : ''); } r();
      function s() { if (!v || w.juz) return; w.juz = 1; odp(+v); wyslane(); }
      $('.klaw').onclick = function (e) { var b = e.target.closest('button'); if (!b || w.juz) return; var x = b.getAttribute('data-x'); brzdek(6); if (x === 'OK') return s(); if (x === 'C') v = v.slice(0, -1); else if (v.length < 9) v = String(+(v + x)); r(); };
      przedKoncem(s);
    },
    kolejka: function (d) {
      var u = []; rama('<div class="kolej"><p class="pyt">' + esc(d.pyt) + '</p><p class="pod">Dotykaj po kolei, od pierwszego. Ponowne dotknięcie cofa.</p><div class="opcje">' + d.el.map(function (t, i) { return '<button data-i="' + i + '"><b></b><span>' + esc(t) + '</span></button>'; }).join('') + '</div><button class="duzy" id="ok" disabled>Tak ma być</button><p id="stan"></p></div>');
      function r() { Array.prototype.forEach.call(document.querySelectorAll('.opcje button'), function (b, i) { var p = u.indexOf(i); b.classList.toggle('mam', p >= 0); b.querySelector('b').textContent = p >= 0 ? p + 1 : ''; }); $('#ok').disabled = u.length < 4; }
      $('.opcje').onclick = function (e) { var b = e.target.closest('button'); if (!b || w.juz) return; var i = +b.getAttribute('data-i'), p = u.indexOf(i); brzdek(8); if (p >= 0) u.splice(p, 1); else u.push(i); if (u.length === 3) for (var j = 0; j < 4; j++) if (u.indexOf(j) < 0 && p < 0) { u.push(j); break; } r(); };
      function s() { if (u.length < 4 || w.juz) return; w.juz = 1; $('#ok').disabled = true; odp(u); wyslane(); } $('#ok').onclick = s; przedKoncem(s);
    },
    mapa: function (d) {
      var M = MAPY[d.mapa]; rama('<div class="mapa-ekran"><p class="pyt">Gdzie leży <b>' + esc(d.co) + '</b>?</p><div id="okno">' + Gry.mapaSvg(d.mapa, '<g id="pin" style="display:none"><path d="M0 0C-20-28-30-42-30-62a30 30 0 0 1 60 0C30-42 20-28 0 0z"/><circle cy="-62" r="11"/></g>') + '<div class="zum"><button data-z="1.6" aria-label="Przybliż">+</button><button data-z="0.625" aria-label="Oddal">−</button></div></div><button class="duzy" id="ok" disabled>Wbijam tutaj</button><p id="stan"></p></div>');
      var o = $('#okno'), svg = o.querySelector('svg'), b = o.getBoundingClientRect(), sz, wy, x, y, pin = null, pt = {}, ruch = 0, s0;
      var bazowa = Math.max(M.szer / b.width, M.wys / b.height); sz = b.width * bazowa; wy = b.height * bazowa; x = (M.szer - sz) / 2; y = (M.wys - wy) / 2;
      if (d.mapa === 'swiat') { var s1 = M.wys / b.height; sz = b.width * s1; wy = M.wys; x = 700; y = 0; }
      svg.setAttribute('preserveAspectRatio', 'none');
      function r() {
        var mx = b.width * bazowa, mn = mx / 14; if (sz > mx) { sz = mx; } if (sz < mn) { sz = mn; } wy = sz * b.height / b.width;
        x = sz >= M.szer ? (M.szer - sz) / 2 : Math.max(0, Math.min(M.szer - sz, x)); y = wy >= M.wys ? (M.wys - wy) / 2 : Math.max(0, Math.min(M.wys - wy, y));
        svg.setAttribute('viewBox', [x, y, sz, wy].join(' ')); if (pin) { $('#pin').style.display = ''; $('#pin').setAttribute('transform', 'translate(' + pin + ') scale(' + sz / b.width * 0.62 + ')'); }
      }
      function zum(k, cx, cy) { var px = x + cx / b.width * sz, py = y + cy / b.height * wy, stare = sz; sz /= k; sz = Math.max(b.width * bazowa / 14, Math.min(b.width * bazowa, sz)); wy = sz * b.height / b.width; x = px - cx / b.width * sz; y = py - cy / b.height * wy; r(); return stare; }
      function gdzie(e) { return [e.clientX - b.left, e.clientY - b.top]; }
      svg.onpointerdown = function (e) { b = o.getBoundingClientRect(); try { svg.setPointerCapture(e.pointerId); } catch (z) {} pt[e.pointerId] = gdzie(e); if (Object.keys(pt).length === 1) ruch = 0; else ruch = 99; s0 = null; };
      svg.onpointermove = function (e) {
        if (!pt[e.pointerId] || w.juz) return; var n = gdzie(e), p = pt[e.pointerId], k = Object.keys(pt);
        if (k.length === 1) { ruch += Math.abs(n[0] - p[0]) + Math.abs(n[1] - p[1]); if (ruch > 9) { x -= (n[0] - p[0]) / b.width * sz; y -= (n[1] - p[1]) / b.height * wy; r(); } }
        else { var q = pt[k[0] === String(e.pointerId) ? k[1] : k[0]], d0 = Math.hypot(p[0] - q[0], p[1] - q[1]), d1 = Math.hypot(n[0] - q[0], n[1] - q[1]); if (d0 > 5) zum(d1 / d0, (n[0] + q[0]) / 2, (n[1] + q[1]) / 2); }
        pt[e.pointerId] = n;
      };
      svg.onpointerup = svg.onpointercancel = function (e) { if (!pt[e.pointerId]) return; delete pt[e.pointerId]; if (e.type === 'pointerup' && ruch <= 9 && !w.juz) { var n = gdzie(e); pin = [x + n[0] / b.width * sz, y + n[1] / b.height * wy]; pin[0] = Math.max(0, Math.min(M.szer, pin[0])); pin[1] = Math.max(0, Math.min(M.wys, pin[1])); brzdek(12); $('#ok').disabled = false; r(); } };
      svg.onwheel = function (e) { e.preventDefault(); b = o.getBoundingClientRect(); var n = gdzie(e); zum(e.deltaY < 0 ? 1.25 : 0.8, n[0], n[1]); };
      o.querySelector('.zum').onclick = function (e) { var z = e.target.getAttribute('data-z'); if (z) zum(+z, pin ? (pin[0] - x) / sz * b.width : b.width / 2, pin ? (pin[1] - y) / wy * b.height : b.height / 2); };
      function s() { if (!pin || w.juz) return; w.juz = 1; $('#ok').disabled = true; odp(R.zMapy(M, pin[0], pin[1])); wyslane('Wbita. Zobaczymy, jak daleko.'); } $('#ok').onclick = s; przedKoncem(s); r();
    },
    trzepak: function () {
      var n = 0, ost = 0; rama('<button class="trzep" id="trz"><b>0</b><span>STUKAJ!</span></button>'); var b = $('#trz');
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); if (koniecCzasu && Date.now() > koniecCzasu) return; n++; b.firstChild.textContent = n; b.classList.toggle('a'); brzdek(8); });
      var pt = setInterval(function () { if (!ek || ek.typ !== 'trzepak') { clearInterval(pt); return; } if (n !== ost) { ost = n; siec.nadaj(moj, { t: 'licz', id: ek.id, v: n, tt: czasTV() }); } }, 450);
      przedKoncem(function () { odp(n); });
    },
    pad: function (d) { pad(d); },
    refleks: function () { rama('<button class="trzep ref" id="trz"><span>Patrz na TV.<br>Dotknij, gdy zagwiżdże.</span></button>'); $('#trz').addEventListener('pointerdown', function (e) { e.preventDefault(); if (w.juz) return; w.juz = 1; odp(1); brzdek(30); this.classList.add('mam'); this.innerHTML = '<span>Jest!</span>'; }); },
    tasma: function (d) {
      var v = []; rama('<div class="tasm"><p class="ile"></p><div id="karta"></div><div class="dwa"><button data-v="0">Bzdura</button><button data-v="1">Prawda</button></div></div>');
      function r() { var z = d.zd[v.length]; $('.ile').textContent = 'Dobrze: ' + v.filter(function (x, i) { return x === d.zd[i][1]; }).length; $('#karta').className = ''; if (!z) { $('#karta').textContent = 'Koniec taśmy!'; return; } $('#karta').textContent = z[0]; void $('#karta').offsetWidth; $('#karta').className = 'wjazd'; } r();
      $('.dwa').onclick = function (e) { var b = e.target.closest('button'); if (!b || v.length >= d.zd.length) return; var x = +b.getAttribute('data-v'), ok = x === d.zd[v.length][1]; v.push(x); brzdek(ok ? 10 : [30, 30, 30]); document.body.classList.remove('ok', 'zle'); void document.body.offsetWidth; document.body.classList.add(ok ? 'ok' : 'zle'); pewne('odp', v.slice(), { id: ek.id, tt: czasTV() }); r(); };
    },
    kalambury: function (d) { if (d.rysuj) rysownik(d.rysuj); else {
      rama('<div class="zgad"><p class="pyt">Co rysuje ' + esc(d.kto) + '?</p><p class="luki">' + esc(d.luki.split('').join(' ')) + '</p><form><input id="txt" maxlength="30" autocomplete="off" autocapitalize="none" placeholder="Zgaduj śmiało" aria-label="Zgadywane hasło" enterkeyhint="send"><button class="duzy">Strzał</button></form><ul></ul></div>');
      $('.zgad form').onsubmit = function (e) { e.preventDefault(); var t = $('#txt').value.trim(); if (!t) return; pewne('odp', { t: t }, { id: ek.id, tt: czasTV() }); $('.zgad ul').insertAdjacentHTML('afterbegin', '<li>' + esc(t) + '</li>'); $('#txt').value = ''; $('#txt').focus(); }; $('#txt').focus(); } },
    stawka: function (d) {
      var v = Math.round(d.max / 2 / 50) * 50; rama('<div class="stawka"><p class="pyt">Kategoria: <b>' + esc(d.kat) + '</b></p><output id="sv"></output><input type="range" id="sr" min="0" max="' + d.max + '" step="' + (d.max > 4000 ? 100 : 50) + '" value="' + v + '" aria-label="Stawka"><div class="szybkie"><button data-p="0">Nic</button><button data-p=".25">¼</button><button data-p=".5">Pół</button><button data-p="1">Wszystko</button></div><p class="pod">Masz ' + R.liczba(d.pkt) + '. Dobrze: tyle zyskujesz. Źle: tyle tracisz.</p><button class="duzy" id="ok">Stawiam</button><p id="stan"></p></div>');
      function r() { $('#sv').textContent = R.liczba(v); } r(); $('#sr').oninput = function () { v = +this.value; r(); };
      $('.szybkie').onclick = function (e) { var p = e.target.getAttribute('data-p'); if (p === null || w.juz) return; v = +p === 1 ? d.max : Math.round(d.max * +p / 10) * 10; $('#sr').value = v; r(); };
      function s() { if (w.juz) return; w.juz = 1; $('#ok').disabled = $('#sr').disabled = true; odp(v); wyslane('Postawione.'); } $('#ok').onclick = s; przedKoncem(s);
    },
    koniec: function (d) {
      rama('<div class="info">' + Postacie.rysuj(ja.postac, d.zmywa ? 'smutek' : 'radosc') + '<h1>' + (d.zmywa ? 'Dziś zmywasz ty' : d.m === 1 ? 'Wygrana! Nogi na stół' : d.m + '. miejsce, zlew cię ominął') + '</h1><p>' + R.liczba(d.pkt) + ' ' + (d.jedn || 'pkt') + (d.nag ? '. ' + esc(d.nag) + '.' : '') + '</p>' + rzuty() + (ja.szef ? '<button class="duzy" id="ok">Jeszcze raz</button>' : '') + '</div>'); podepnijRzuty(); brzdek(d.m === 1 ? [40, 60, 40, 60, 120] : 60);
      if ($('#ok')) $('#ok').onclick = function () { this.disabled = true; pewne('szef', { co: 'dalej' }); };
    }
  };
  var w0 = {};
  function zmien(d) { $('#zmien').onclick = function () { wita = { zajete: d.gracze.map(function (g) { return g.postac; }).filter(function (p) { return p !== ja.postac; }), pelno: false }; postac = ja.postac; ekranPostaci(true); ek = null; edycja = true; }; }
  /* Gdy czas się kończy, wysyłamy to, co już jest wpisane. */
  function przedKoncem(f) { var id = ek.id; w.auto = setInterval(function () { if (!ek || ek.id !== id || (w.juz && ek.typ !== 'trzepak')) { clearInterval(w.auto); return; } if (koniecCzasu && !pauza && koniecCzasu - Date.now() < 350) { clearInterval(w.auto); f(); } }, 60); }
  function pokaz(m) { document.body.classList.remove('wyslane', 'ok', 'zle'); document.body.setAttribute('data-typ', m.typ); var a = $('#arkusz'); if (a) a.remove(); if (E[m.typ]) E[m.typ](m.d || {}); }
  function rzuty() { return '<div class="rzuty"><button data-r="brawo" aria-label="Brawo"></button><button data-r="serce" aria-label="Serce"></button><button data-r="pomidor" aria-label="Rzuć pomidorem"></button><button data-r="ogorek" aria-label="Rzuć ogórkiem"></button></div>'; }
  var OBR = { brawo: '<svg viewBox="0 0 40 40"><path d="M20 3l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#f3b229" stroke="#1b1330" stroke-width="3" stroke-linejoin="round"/></svg>', serce: '<svg viewBox="0 0 40 40"><path d="M20 35C4 24 4 8 13 7c4 0 6 3 7 5 1-2 3-5 7-5 9 1 9 17-7 28z" fill="#ff5b7a" stroke="#1b1330" stroke-width="3"/></svg>', pomidor: '<svg viewBox="0 0 40 40"><circle cx="20" cy="22" r="15" fill="#e23b2a" stroke="#1b1330" stroke-width="3"/><path d="M20 10l-7-3 3 6-5 2h18l-5-2 3-6z" fill="#3f8f3a"/></svg>', ogorek: '<svg viewBox="0 0 40 40"><rect x="12" y="3" width="16" height="34" rx="8" fill="#5fa845" stroke="#1b1330" stroke-width="3" transform="rotate(25 20 20)"/></svg>' };
  var ostRzut = 0;
  function podepnijRzuty() { Array.prototype.forEach.call(document.querySelectorAll('.rzuty button'), function (b) { b.innerHTML = OBR[b.getAttribute('data-r')]; b.onclick = function () { if (Date.now() - ostRzut < 550) return; ostRzut = Date.now(); brzdek(10); siec.nadaj(moj, { t: 'rzut', v: b.getAttribute('data-r') }); b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); }; }); }

  /* ---------- psoty na ekranie ---------- */
  function zupa() {
    var p = document.querySelector('.abcd'), c = document.createElement('canvas'), r = $('.cztery').getBoundingClientRect(), q = p.getBoundingClientRect(); c.className = 'zupa'; c.width = r.width; c.height = r.height; c.style.cssText = 'left:' + (r.left - q.left) + 'px;top:' + (r.top - q.top) + 'px;width:' + r.width + 'px;height:' + r.height + 'px';
    var x = c.getContext('2d'), i, ziarno, kol = ['#e8762c', '#d9601c', '#f29a4a']; x.fillStyle = kol[0]; x.fillRect(0, 0, c.width, c.height);
    for (i = 0; i < 40; i++) { x.fillStyle = kol[1 + i % 2]; x.beginPath(); x.arc(Math.random() * c.width, Math.random() * c.height, 5 + Math.random() * 18, 0, 7); x.fill(); } for (i = 0; i < 14; i++) { x.strokeStyle = '#ffe9b8'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); var a = Math.random() * c.width, b = Math.random() * c.height; x.moveTo(a, b); x.bezierCurveTo(a + 20, b - 20, a + 35, b + 25, a + 60, b); x.stroke(); }
    x.fillStyle = '#1b1330'; x.font = '700 22px Figtree,sans-serif'; x.textAlign = 'center'; x.fillText('Zupa! Zetrzyj palcem', c.width / 2, c.height / 2); p.appendChild(c); x.globalCompositeOperation = 'destination-out';
    var dr = 0, o = null; function m(e) { e.preventDefault(); if (!o) return; var n = [e.offsetX, e.offsetY]; x.lineWidth = 64; x.lineCap = 'round'; x.beginPath(); x.moveTo(o[0], o[1]); x.lineTo(n[0] + 0.1, n[1]); x.stroke(); dr += Math.hypot(n[0] - o[0], n[1] - o[1]); o = n; if (dr > c.width * 3.2) c.remove(); }
    c.onpointerdown = function (e) { o = [e.offsetX, e.offsetY]; m(e); }; c.onpointermove = m; c.onpointerup = function () { o = null; }; brzdek([60, 40, 60]);
    setTimeout(function () { c.remove(); }, 9000);
  }
  function mroz() {
    var p = document.querySelector('.abcd'), n = 8, d = document.createElement('button'); d.className = 'mroz'; d.innerHTML = '<b>' + n + '</b><span>Zamarzło! Rozbij lód.</span>'; p.appendChild(d); brzdek([60, 40, 60]);
    d.addEventListener('pointerdown', function (e) { e.preventDefault(); n--; brzdek(15); d.firstChild.textContent = n; d.style.opacity = 0.55 + n * 0.055; if (n <= 0) setTimeout(function () { d.remove(); }, 60); }); setTimeout(function () { d.remove(); }, 9000);
  }

  /* ---------- pad do miasta ---------- */
  function pad(d) {
    var id = ek.id, ses = Math.random().toString(36).slice(2, 8), nrP = 0, a = 0, b = 0, r = 0, h = 0, kx = 0, ky = 0, ost = '', kiedy = 0, bud = null, mapa = null, H = null, ja2 = w;
    rama('<div class="pad"><div id="gal"><i class="krag"><i></i></i><span>Steruj tutaj</span></div><div class="srodek"><canvas id="mp"></canvas><p id="pCel"></p><div class="pStan"><span id="pGw"></span><span id="pBr"></span></div></div><div class="guz"><button id="bH" aria-label="Klakson">Tit!</button><button id="bB"><b>Rzuć</b></button><button id="bA"><b>Wsiądź</b></button></div></div>');
    var gal = $('#gal'), krag = $('.krag'), kn = krag.firstChild, palec = null, ox = 0, oy = 0;
    function nadaj(m) { if (!(w.L && w.L.wyslij(m))) siec.nadaj(moj, m); }
    /* Wysyłamy tylko zmiany, a przy zwykłym łączu nie za gęsto, żeby zmieścić się w limicie wiadomości. */
    function slij(wym) {
      if (!ek || ek.id !== id) return; var s = [kx, ky, a, b, r, h].join(), t = Date.now(), odst = w.L && w.L.zywe ? 16 : Math.max(75, 21 * (d.ile || 1)); if (s === ost && !wym) return;
      if (t - kiedy < odst) { if (!bud) bud = setTimeout(function () { bud = null; slij(wym); }, odst - (t - kiedy)); return; }
      ost = s; kiedy = t; nadaj({ t: 'pad', s: ses, nr: ++nrP, k: [kx, ky], a: a, b: b, r: r, h: h });
    }
    slij(true); var puls = setInterval(function () { if (!ek || ek.id !== id) { clearInterval(puls); if (ja2.L) ja2.L.zamknij(); removeEventListener('keydown', kl); removeEventListener('keyup', kl); return; } if (Date.now() - kiedy > (w.L && w.L.zywe ? 250 : kx || ky || r ? 600 : 1100)) slij(true); }, 125);
    w.L = Lacze.zadzwon(function (m) { siec.nadaj(moj, m); }, naMoim);
    function ruch(e) { var x = e.clientX - ox, y = e.clientY - oy, l = Math.hypot(x, y), mx = 54; if (l > mx) { if (l > mx * 1.6) { ox += x * (1 - mx * 1.6 / l); oy += y * (1 - mx * 1.6 / l); krag.style.left = ox - gal.b.left + 'px'; krag.style.top = oy - gal.b.top + 'px'; } x *= mx / l; y *= mx / l; } kn.style.transform = 'translate(' + x + 'px,' + y + 'px)'; if (l < 9) x = y = 0; kx = Math.round(x / mx * 12); ky = Math.round(y / mx * 12); slij(); }
    gal.addEventListener('pointerdown', function (e) { e.preventDefault(); if (palec !== null) return; palec = e.pointerId; try { gal.setPointerCapture(palec); } catch (z) {} gal.b = gal.getBoundingClientRect(); ox = e.clientX; oy = e.clientY; krag.style.left = ox - gal.b.left + 'px'; krag.style.top = oy - gal.b.top + 'px'; gal.className = 'on'; ruch(e); });
    gal.addEventListener('pointermove', function (e) { if (e.pointerId === palec) { e.preventDefault(); ruch(e); } });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { gal.addEventListener(n, function (e) { if (e.pointerId !== palec) return; palec = null; kx = ky = 0; kn.style.transform = ''; gal.className = ''; krag.style.left = krag.style.top = ''; slij(); }); });
    function guzik(q, dol, gora) { var e = $(q); e.addEventListener('pointerdown', function (z) { z.preventDefault(); try { e.setPointerCapture(z.pointerId); } catch (y) {} e.classList.add('wc'); brzdek(12); dol(); slij(); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { e.addEventListener(n, function () { e.classList.remove('wc'); if (gora) { gora(); slij(); } }); }); }
    guzik('#bA', function () { a++; }); guzik('#bB', function () { b++; r = 1; }, function () { r = 0; }); guzik('#bH', function () { h = 1; }, function () { h = 0; });
    var kl_ = {}; function kl(e) { var p = e.type === 'keydown', n = { ArrowUp: 'g', KeyW: 'g', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'p', KeyD: 'p', Space: 'r', KeyE: 'a', Enter: 'a', KeyH: 'h' }[e.code]; if (!n || kl_[n] === p) return; kl_[n] = p; if (n === 'a') { if (p) a++; } else if (n === 'r') { r = p ? 1 : 0; if (p) b++; } else if (n === 'h') h = p ? 1 : 0; kx = ((kl_.p ? 1 : 0) - (kl_.l ? 1 : 0)) * 12; ky = ((kl_.d ? 1 : 0) - (kl_.g ? 1 : 0)) * 12; slij(); } // na komputerze: strzałki, E, spacja
    addEventListener('keydown', kl); addEventListener('keyup', kl);
    w.hud = function (m) {
      if (m.t === 'brz') { brzdek([0, 25, [40, 30, 60], [90, 50, 140]][m.s] || 30); return; }
      var z = H || {}; H = m; if (ja && (ja.pkt !== m.z || ja.m !== m.m)) { ja.pkt = m.z; ja.m = m.m; belka(); }
      if (z.a !== m.a || z.w !== m.w) { $('#bA').innerHTML = m.a ? '<b>Wysiądź</b><span>' + esc(m.a) + '</span>' : '<b>Wsiądź</b>'; $('#bA').classList.toggle('jest', !!(m.a || m.w)); }
      $('#pGw').textContent = '★★★★★'.slice(0, m.g); $('#pBr').textContent = m.b + (m.n ? ' ×' + m.n : ''); $('.pad').classList.toggle('scig', m.g > 0); $('#pCel').textContent = m.c ? m.c[2] + ', ' + Math.round(Math.hypot(m.c[0] - m.x, m.c[1] - m.y) / 10) + ' m' : m.a ? '' : 'Znajdź sobie auto'; rysM();
    };
    function rysM() {
      var c = $('#mp'); if (!c || !H) return; if (!mapa) { mapa = Kamera.mapka(900); } var q = c.getBoundingClientRect(), px = Math.min(2, devicePixelRatio || 1); if (c.width !== Math.round(q.width * px)) { c.width = Math.round(q.width * px); c.height = Math.round(q.height * px); } if (!c.width) return;
      var x = c.getContext('2d'), sk = c.width / 1900, s = mapa.s, vw = c.width / sk, vh = c.height / sk, L = Math.max(0, Math.min(Plan.SZER - vw, H.x - vw / 2)), T = Math.max(0, Math.min(Plan.WYS - vh, H.y - vh / 2)); x.fillStyle = '#3d6b37'; x.fillRect(0, 0, c.width, c.height); x.drawImage(mapa, L * s, T * s, vw * s, vh * s, 0, 0, c.width, c.height);
      function k(a1, b1, r1, f) { x.fillStyle = f; x.strokeStyle = '#1b1330'; x.lineWidth = 2 * px; x.beginPath(); x.arc(a1, b1, r1 * px, 0, 7); x.fill(); x.stroke(); } function kr(a1, b1) { return [Math.max(9 * px, Math.min(c.width - 9 * px, (a1 - L) * sk)), Math.max(9 * px, Math.min(c.height - 9 * px, (b1 - T) * sk))]; }
      H.o.forEach(function (o) { var p = kr(o[0], o[1]); k(p[0], p[1], 4.5, o[2]); }); if (H.c) { var p = kr(H.c[0], H.c[1]); k(p[0], p[1], 7, '#ffd23a'); } p = kr(H.x, H.y); k(p[0], p[1], 7, '#fff'); k(p[0], p[1], 4, H.kol || '#ff5a47');
    }
    if (d.kol) $('.pad').style.setProperty('--kol', d.kol);
  }

  /* ---------- rysowanie ---------- */
  function rysownik(haslo) {
    var KOL = ['#1b1330', '#e23b2a', '#1d3f9b', '#2f8a3a', '#f3b229', '#8b4a22', '#ffffff'], c = 0, gr = 10, kr = [], teraz = null;
    rama('<div class="rys"><p class="pyt">Narysuj: <b>' + esc(haslo) + '</b></p><div class="plo"><canvas id="cv" width="1000" height="750"></canvas></div><div class="farby">' + KOL.map(function (k, i) { return '<button data-c="' + i + '" style="background:' + k + '" class="' + (i ? '' : 'mam') + '" aria-label="' + ['czarny', 'czerwony', 'niebieski', 'zielony', 'żółty', 'brązowy', 'gumka'][i] + '"></button>'; }).join('') + '</div><div class="narz"><button data-g="10" class="mam">cienko</button><button data-g="30">grubo</button><button id="cof">Cofnij</button><button id="czy">Czyść</button></div></div>');
    var cv = $('#cv'), x = cv.getContext('2d'); x.lineCap = x.lineJoin = 'round';
    function maluj() { x.fillStyle = '#fff'; x.fillRect(0, 0, 1000, 750); kr.forEach(kreska); }
    function kreska(k) { x.strokeStyle = KOL[k.c]; x.lineWidth = k.g; x.beginPath(); x.moveTo(k.p[0], k.p[1]); for (var i = 0; i < k.p.length; i += 2) x.lineTo(k.p[i] + 0.01, k.p[i + 1]); x.stroke(); } maluj();
    function pkt(e) { var b = cv.getBoundingClientRect(); return [Math.round((e.clientX - b.left) / b.width * 1000), Math.round((e.clientY - b.top) / b.height * 750)]; }
    cv.onpointerdown = function (e) { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (z) {} teraz = { c: c, g: c === 6 ? 50 : gr, p: pkt(e), w: 0 }; kr.push(teraz); kreska(teraz); };
    cv.onpointermove = function (e) { if (!teraz || teraz.p.length > 8000) return; [e].forEach(function (z) { var n = pkt(z), l = teraz.p.length; if (Math.hypot(n[0] - teraz.p[l - 2], n[1] - teraz.p[l - 1]) < 5) return; teraz.p.push(n[0], n[1]); x.strokeStyle = KOL[teraz.c]; x.lineWidth = teraz.g; x.beginPath(); x.moveTo(teraz.p[l - 2], teraz.p[l - 1]); x.lineTo(n[0], n[1]); x.stroke(); }); };
    cv.onpointerup = cv.onpointercancel = function () { teraz = null; };
    var id = ek.id; pewne('odp', { cof: 0 }, { id: id }); var t = setInterval(function () { if (!ek || ek.id !== id) { clearInterval(t); return; } var ile = 0; kr.forEach(function (k, i) { if (k.w >= k.p.length || ile > 2) return; ile++; var cz = k.p.slice(k.w, k.w + 1000); pewne('odp', { k: i, c: k.c, g: k.g, od: k.w, p: cz }, { id: id }); k.w += cz.length; }); }, 300);
    function cof(n) { kr.length = n; teraz = null; maluj(); pewne('odp', { cof: n }, { id: id }); }
    $('#cof').onclick = function () { if (kr.length) cof(kr.length - 1); }; $('#czy').onclick = function () { if (kr.length) cof(0); };
    $('.farby').onclick = function (e) { var i = e.target.getAttribute('data-c'); if (i === null) return; c = +i; zazn('.farby', e.target); };
    $('.narz').addEventListener('click', function (e) { var g = e.target.getAttribute('data-g'); if (g) { gr = +g; zazn('.narz', e.target); } });
    function zazn(s, b) { Array.prototype.forEach.call(document.querySelectorAll(s + ' button'), function (y) { y.classList.toggle('mam', y === b); }); }
  }

  function uruchom(k) {
    document.body.className = 'pilot';
    document.body.innerHTML = '<div id="belka"></div><div id="pas"><i id="czas"></i></div><main id="ekran"></main><div id="zasieg">Łączę ponownie…</div><div id="oPauza"><h1>Pauza</h1><p>Zaraz gramy dalej.</p><button class="duzy" id="wzn">Wznów grę</button></div>';
    $('#wzn').onclick = function () { pewne('szef', { co: 'pauza' }); };
    new MutationObserver(function () { $('#wzn').style.display = ja && ja.szef ? '' : 'none'; }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    var ukr = 0; document.addEventListener('visibilitychange', function () { if (document.hidden) { ukr = Date.now(); return; } if (wszedl) czuwaj(); if (siec && Date.now() - ukr > 2500) { siec.odswiez(); setTimeout(function () { siec.nadaj(moj, { t: 'ping', c: Date.now(), n: -1 }); }, 300); } });
    document.addEventListener('gesturestart', function (e) { e.preventDefault(); }); document.addEventListener('dblclick', function (e) { e.preventDefault(); });
    if (/^[A-Z]{4}$/.test(k || '')) polacz(k); else ekranKodu();
  }
  return { uruchom: uruchom };
})();
