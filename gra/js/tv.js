/* Silnik po stronie telewizora. TV jest jedynym sędzią: trzyma stan, liczy czas i punkty,
   telefony tylko pokazują ekran, który dostały, i odsyłają odpowiedzi.
   Składnia zachowawcza (Chromium 68+): bez ?., ??, flatMap itd. */
var TV = (function () {
  var R = Rdzen, esc = R.esc, $ = function (s) { return document.querySelector(s); };
  var MAX = 10, TEMPO = Math.max(1, parseFloat((/[?&]tempo=([\d.]+)/.exec(location.search) || [])[1]) || 1);
  var ZAPIS = 'kz.gra.v1', UZYTE = 'kz.uzyte.v1';
  var kod, baza, siec, polaczony = false, adresGry;
  var gracze = [], trwa = false, plan = [], runda = 0, seria = 0;
  var ust = { tryb: 'quiz', dl: 'srednia', wyl: [], kat: Object.keys(QUIZ), lektor: true, dzwiek: true };
  var akt = null;            // trwające zbieranie odpowiedzi albo pauza sceniczna
  var pauza = 0, koniecGry = false;
  var uzyte = {}, wznowic = 0; // ile sekund miasta zostało po odświeżeniu TV

  function czytaj(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function pisz(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function teraz() { return Date.now(); }
  function jest(g) { return teraz() - g.ostatni < 13000; }
  function obecni() { return gracze.filter(jest); }
  function daj1(pid) { return gracze.filter(function (g) { return g.pid === pid; })[0]; }
  function szef() { return obecni()[0] || null; }
  function ranking() { return gracze.slice().sort(function (a, b) { return b.pkt - a.pkt; }); }
  function miejsce(g) { return gracze.filter(function (x) { return x.pkt > g.pkt; }).length + 1; }

  /* ---------- sieć ---------- */
  function kanal(g) { return baza + '-' + g.pid; }
  function wyslij(g, m) { siec.nadaj(kanal(g), m); }
  function ekran(g, typ, dane) {
    g.ek = { typ: typ, dane: dane || {}, id: ++seria };
    slij(g);
  }
  function wszystkim(typ, dane) { gracze.forEach(function (g) { ekran(g, typ, typeof dane === 'function' ? dane(g) : dane); }); }
  function slij(g) {
    if (!g.ek) return;
    var m = { t: 'ekran', n: ++seria, id: g.ek.id, typ: g.ek.typ, d: g.ek.dane, ja: { nick: g.nick, postac: g.postac, pkt: g.pkt, m: miejsce(g), szef: szef() === g }, gra: trwa, pauza: !!pauza };
    if (akt && akt.typ && g.ek.akt === akt.id) {
      m.zostalo = zostalo(); m.czas = akt.czas;
      if (akt.odp[g.pid] && !akt.wielo) m.masz = 1;
    }
    g.n = m.n; wyslij(g, m);
  }
  function slijWszystkim() { gracze.forEach(slij); }

  function naWspolnym(m) {
    if (!m || m.t !== 'hej' || !/^[a-z0-9]{12,24}$/.test(m.pid)) return;
    var g = daj1(m.pid);
    if (g) { g.ostatni = teraz(); wyslij(g, powitanie(g)); slij(g); return; }
    // poczekalnia: ktoś zeskanował kod, ale jeszcze nie wybrał postaci
    if (!goscie[m.pid]) {
      if (Object.keys(goscie).length > 30) { var st = Object.keys(goscie)[0]; siec.wyjdz(baza + '-' + st); delete goscie[st]; }
      goscie[m.pid] = 1;
      siec.wejdz(baza + '-' + m.pid, function (x) { naPrywatnym(m.pid, x); });
    }
    siec.nadaj(baza + '-' + m.pid, powitanie(null));
  }
  var goscie = {};
  function powitanie(g) {
    return { t: 'czesc', znam: !!g, zajete: gracze.map(function (x) { return x.postac; }), pelno: !g && gracze.length >= MAX, gra: trwa };
  }
  function naPrywatnym(pid, m) {
    if (!m || typeof m !== 'object') return;
    var g = daj1(pid);
    if (g) { var wrocil = !jest(g); g.ostatni = teraz(); if (wrocil) { polka(); if (!trwa) poczekalnia(); } }
    if (m.t === 'ping') {
      siec.nadaj(baza + '-' + pid, { t: 'pong', c: m.c, s: teraz() });
      if (g && g.n !== m.n) slij(g);
      if (!g) siec.nadaj(baza + '-' + pid, powitanie(null));
      return;
    }
    if (m.t === 'pewne') {
      siec.nadaj(baza + '-' + pid, { t: 'mam', nr: m.nr });
      if (m.co === 'wejdz') return wejdz(pid, m.v || {});
      if (!g || g.widziane[m.nr]) return;
      g.widziane[m.nr] = 1;
      if (m.co === 'odp') odpowiedz(g, m);
      else if (m.co === 'szef' && szef() === g) rozkaz(m.v || {});
      else if (m.co === 'wyjdz') usun(g);
      return;
    }
    if (g && (m.t === 'pad' || m.t === 'p2p')) { if (TV.pad) TV.pad(g, m); return; }
    if (g && m.t === 'licz') odpowiedz(g, m);
    if (g && m.t === 'rzut') rzut(g, m.v);
  }
  function wejdz(pid, v) {
    var g = daj1(pid), nick = String(v.nick || '').replace(/\s+/g, ' ').trim().slice(0, 12);
    var zaj = gracze.some(function (x) { return x.pid !== pid && x.postac === v.postac; });
    if (!nick || Postacie.lista.indexOf(v.postac) < 0 || zaj || (!g && gracze.length >= MAX)) { siec.nadaj(baza + '-' + pid, powitanie(g)); return; }
    if (g) { g.nick = nick; g.postac = v.postac; g.fory = !!v.fory; }
    else {
      g = { pid: pid, nick: nick, postac: v.postac, fory: !!v.fory, pkt: trwa ? Math.min.apply(null, gracze.map(function (x) { return x.pkt; }).concat(99999)) % 99999 : 0, ostatni: teraz(), zetony: 1, widziane: {}, st: {} };
      gracze.push(g); delete goscie[pid];
      Dzwiek.graj('wejscie');
    }
    if (trwa) { if (!g.ek && !TV.pad) ekran(g, 'info', { tyt: 'Wchodzisz do gry!', txt: 'Zaczynasz od następnego zadania.' }); else slij(g); polka(); zapisz(); }
    else { poczekalnia(); powiedz(R.miks([nick + ' na pokładzie!', 'Dzień dobry, ' + nick + '!', nick + ', siadaj, zaraz zagwiżdżę.'])[0]); }
  }
  function usun(g) {
    gracze = gracze.filter(function (x) { return x !== g; });
    siec.wyjdz(kanal(g)); delete goscie[g.pid];
    if (trwa) { polka(); zapisz(); } else poczekalnia();
  }
  function rozkaz(v) {
    if (v.co === 'ust' && !trwa) {
      if (v.tryb === 'quiz' || v.tryb === 'miasto') ust.tryb = v.tryb;
      if (['krotka', 'srednia', 'dluga'].indexOf(v.dl) >= 0) ust.dl = v.dl;
      if (Array.isArray(v.wyl)) ust.wyl = v.wyl.filter(function (x) { return GRY[x]; });
      if (Array.isArray(v.kat)) { var k = v.kat.filter(function (x) { return QUIZ[x]; }); if (k.length) ust.kat = k; }
      if (v.lektor !== undefined) ust.lektor = !!v.lektor;
      if (v.dzwiek !== undefined) ust.dzwiek = !!v.dzwiek;
      Dzwiek.ustaw(ust); pisz('kz.ust.v1', ust); poczekalnia();
    } else if (v.co === 'start' && !trwa) start();
    else if (v.co === 'pauza' && trwa) ustawPauze(!pauza);
    else if (v.co === 'pomin' && trwa) { if (pauza) ustawPauze(false); if (akt) akt.pomin = true; }
    else if (v.co === 'koniec' && trwa) { koniecGry = true; if (pauza) ustawPauze(false); }
    else if (v.co === 'dalej' && akt && akt.typ === 'podium') akt.pomin = true;
  }
  function ustawPauze(t) {
    if (t === !!pauza) return;
    if (t) { pauza = teraz(); Dzwiek.cisza(); } else { if (akt) akt.koniec += teraz() - pauza; pauza = 0; }
    document.body.classList.toggle('pauza', t); slijWszystkim();
  }

  /* ---------- czas ---------- */
  function zostalo() { return akt ? Math.max(0, akt.koniec - (pauza || teraz())) : 0; }
  function zegar(warunek, coTik) {
    var ja = akt;
    return new Promise(function (ok, nie) {
      var p = setInterval(function () {
        if (koniecGry) { clearInterval(p); akt = null; nie('KONIEC'); return; }
        if (pauza) return;
        if (coTik) coTik(zostalo());
        if (ja.pomin || teraz() >= ja.koniec || (warunek && warunek())) { clearInterval(p); if (akt === ja) akt = null; ok(ja.pomin ? 'pomin' : 'ok'); }
      }, 100);
    });
  }
  /* Pauza sceniczna: rezyseria między odpowiedziami. */
  function czekaj(s) { akt = { id: ++seria, koniec: teraz() + s * 1000 / TEMPO, odp: {} }; return zegar(); }

  /* Zbiera odpowiedzi. o: { typ, czas, dane(g), gracze, przyjmij(g,v,ms), wielo, naOdp(g,v,odp), koniecGdy(odp) } → { pid: {v, ms} } */
  function zbierz(o) {
    var kto = o.gracze || gracze.slice();
    var ja = akt = { id: ++seria, typ: o.typ, czas: o.czas * 1000 / TEMPO, start: teraz(), koniec: teraz() + o.czas * 1000 / TEMPO, odp: {}, wielo: o.wielo, o: o, kto: kto };
    kto.forEach(function (g) { g.ek = { typ: o.typ, dane: o.dane ? o.dane(g) : {}, id: ja.id, akt: ja.id }; slij(g); });
    gracze.forEach(function (g) { g.gotow = false; });
    polka(); czajnik(true);
    var ostTik = 99;
    return zegar(function () {
      if (o.koniecGdy) return o.koniecGdy(ja.odp);
      if (o.wielo) return false;
      var cz = kto.filter(function (g) { return jest(g) && gracze.indexOf(g) >= 0; });
      return cz.length > 0 && cz.every(function (g) { return ja.odp[g.pid]; });
    }, function (z) {
      var s = Math.ceil(z / 1000);
      rysujCzas(z, ja.czas);
      if (s !== ostTik) { ostTik = s; if (s <= 5 && s > 0) Dzwiek.graj('tik'); }
    }).then(function () { czajnik(false); gracze.forEach(function (g) { g.gotow = false; }); polka(); return ja.odp; });
  }
  /* Ktoś doszedł w trakcie trwającego zbierania (tryb miasta): dostaje ten sam ekran co reszta. */
  function dolacz(g) { var a = akt; if (!a || !a.o || a.kto.indexOf(g) >= 0) return; a.kto.push(g); g.ek = { typ: a.o.typ, dane: a.o.dane ? a.o.dane(g) : {}, id: a.id, akt: a.id }; slij(g); }
  function odpowiedz(g, m) {
    var a = akt;
    if (!a || !a.o || m.id !== a.id || a.kto.indexOf(g) < 0 || pauza) return;
    if (!a.wielo && a.odp[g.pid]) return;
    // Telefon podaje chwilę dotknięcia w czasie TV; przyjmujemy ją w granicach rozsądnego opóźnienia sieci.
    var t = teraz(), tt = Number(m.tt); if (!(tt <= t && tt >= t - 1500)) tt = t;
    var ms = Math.max(0, Math.min(a.czas, a.czas - (a.koniec - tt)));
    var v = a.o.przyjmij ? a.o.przyjmij(g, m.v, ms, tt) : m.v;
    if (v === undefined) return;
    a.odp[g.pid] = { v: v, ms: ms, tt: tt };
    if (!a.wielo) { g.gotow = true; polka(); Dzwiek.graj('odp'); }
    if (a.o.naOdp) a.o.naOdp(g, v, a.odp);
  }

  /* ---------- scena ---------- */
  function scena(html, tlo) {
    var s = $('#scena');
    if (tlo) document.body.setAttribute('data-tlo', tlo);
    s.innerHTML = html; s.classList.remove('wjazd'); void s.offsetWidth; s.classList.add('wjazd');
  }
  function naglowek(t) { $('#gdzie').textContent = t || ''; }
  var dymekT;
  function powiedz(t, cicho) {
    if (Miasto.radio(t)) return;
    var d = $('#dymek'); d.textContent = t; d.className = 'on'; clearTimeout(dymekT);
    dymekT = setTimeout(function () { d.className = ''; }, (2600 + t.length * 45) / Math.min(TEMPO, 3));
    if (!cicho) Dzwiek.mow(t);
  }
  /* To samo jest już napisane na ekranie, więc tylko głos, bez dymka. */
  function czytajGlosno(t) { $('#dymek').className = ''; Dzwiek.mow(t); }
  function czajnik(t) { $('#zbyszek').classList.toggle('mierzy', t); if (!t) $('#zbyszek').style.setProperty('--zar', 0); }
  function rysujCzas(z, c) {
    var e = $('#zbyszek'); $('#sek').textContent = Math.ceil(z * TEMPO / 1000);
    e.style.setProperty('--zar', (1 - z / c).toFixed(3)); e.classList.toggle('goraco', z / c < 0.3);
  }
  function polka(delty) {
    var r = ranking(), lider = trwa && r.length && r[0].pkt > 0 ? r[0] : null;
    $('#polka').innerHTML = gracze.map(function (g) {
      var d = delty && delty[g.pid];
      return '<div class="gracz' + (jest(g) ? '' : ' brak') + (g.gotow ? ' gotow' : '') + '" data-pid="' + esc(g.pid) + '">' +
        (d !== undefined ? '<b class="delta ' + (d > 0 ? 'plus' : d < 0 ? 'minus' : 'zero') + '">' + (d > 0 ? '+' : d < 0 ? '−' : '') + R.liczba(Math.abs(d)) + '</b>' : '') +
        (g === lider ? '<i class="korona"></i>' : '') + Postacie.rysuj(g.postac, d === undefined ? '' : d > 0 ? 'radosc' : 'smutek') +
        '<span class="nick">' + esc(g.nick) + '</span>' + (trwa ? '<span class="pkt">' + R.liczba(g.pkt) + '</span>' : '') + (g.gotow ? '<i class="ptaszek"></i>' : '') + '</div>';
    }).join('');
    $('#polka').className = 'ile' + gracze.length; document.body.classList.toggle('tlok', gracze.length > 6);
  }
  /* Rozdaje punkty: { pid: liczba }. mnoznik: punkty razy dwa z psoty. */
  function punkty(d) {
    var w = {};
    gracze.forEach(function (g) { if (d[g.pid] === undefined) return; var n = Math.round(d[g.pid]); if (g.pkt + n < 0) n = -g.pkt; g.pkt += n; w[g.pid] = n; });
    polka(w); return w;
  }
  var rzutT = {};
  function rzut(g, v) {
    var co = { pomidor: 1, ogorek: 1, brawo: 1, serce: 1 }; if (!co[v] || teraz() - (rzutT[g.pid] || 0) < 500) return;
    rzutT[g.pid] = teraz();
    var e = document.createElement('div'), z = $('.gracz[data-pid="' + g.pid + '"]'), x = z ? z.getBoundingClientRect() : { left: innerWidth / 2, width: 0 };
    e.className = 'rzut ' + v; e.style.left = (x.left + x.width / 2) + 'px'; e.style.setProperty('--dx', (R.los(40) - 20) + 'rem'); e.style.setProperty('--dy', (-14 - R.los(18)) + 'rem');
    e.innerHTML = RZUTY[v]; $('#rzuty').appendChild(e); setTimeout(function () { e.remove(); if (v === 'pomidor' || v === 'ogorek') Dzwiek.graj('plusk'); }, 1500);
  }
  var RZUTY = {
    pomidor: '<svg viewBox="0 0 40 40"><circle cx="20" cy="22" r="15" fill="#e23b2a" stroke="#1b1330" stroke-width="3"/><path d="M20 10l-7-3 3 6-5 2h18l-5-2 3-6z" fill="#3f8f3a"/></svg>',
    ogorek: '<svg viewBox="0 0 40 40"><rect x="12" y="3" width="16" height="34" rx="8" fill="#5fa845" stroke="#1b1330" stroke-width="3" transform="rotate(25 20 20)"/></svg>',
    brawo: '<svg viewBox="0 0 40 40"><path d="M20 3l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#f3b229" stroke="#1b1330" stroke-width="3" stroke-linejoin="round"/></svg>',
    serce: '<svg viewBox="0 0 40 40"><path d="M20 35C4 24 4 8 13 7c4 0 6 3 7 5 1-2 3-5 7-5 9 1 9 17-7 28z" fill="#ff5b7a" stroke="#1b1330" stroke-width="3" stroke-linejoin="round"/></svg>'
  };

  /* ---------- losowanie bez powtórek (pamięta między wieczorami) ---------- */
  function wez(nazwa, tab, ile, klucz) {
    klucz = klucz || function (x) { return typeof x === 'string' ? x : x[0]; };
    var u = uzyte[nazwa] || (uzyte[nazwa] = []), wolne = tab.filter(function (x) { return u.indexOf(klucz(x)) < 0; });
    if (wolne.length < ile) { var kl = tab.map(klucz); uzyte[nazwa] = u = u.filter(function (x) { return kl.indexOf(x) < 0; }); wolne = tab; }
    var w = R.miks(wolne).slice(0, ile); w.forEach(function (x) { u.push(klucz(x)); }); pisz(UZYTE, uzyte); return w;
  }

  /* ---------- przebieg gry ---------- */
  function zapisz() {
    pisz(ZAPIS, { kod: kod, ts: teraz(), trwa: trwa, plan: plan, runda: runda, miasto: Miasto.zostalo() || wznowic, gracze: gracze.map(function (g) { return { pid: g.pid, nick: g.nick, postac: g.postac, fory: g.fory, pkt: g.pkt, zetony: g.zetony, st: g.st }; }) });
  }
  function dostepne() { var n = obecni().length; return Object.keys(GRY).filter(function (k) { return ust.wyl.indexOf(k) < 0 && n >= (GRY[k].min || 1) && (!GRY[k].dzwiek || (Dzwiek.gra() && ust.dzwiek)); }); }
  function start() {
    var teraz1 = obecni(); if (!teraz1.length) return;
    gracze.filter(function (g) { return !jest(g); }).forEach(usun);
    gracze.forEach(function (g) { g.pkt = 0; g.zetony = 1; g.st = {}; });
    plan = ust.tryb === 'miasto' ? ['miasto'] : R.program(ust.dl, dostepne()); runda = 0; wznowic = 0;
    var pl = /[?&]plan=([a-z,]+)/.exec(location.search); // tylko do testów: ?plan=pinezka,final
    if (pl) plan = pl[1].split(',').filter(function (x) { return GRY[x] || x === 'pytania' || x === 'final' || x === 'miasto'; });
    graj();
  }
  async function graj() {
    trwa = true; koniecGry = false; document.body.classList.add('gra'); Dzwiek.muzyka(null); polka();
    try {
      if (runda === 0 && plan[0] !== 'miasto') await wstep();
      for (; runda < plan.length; runda++) {
        zapisz();
        var id = plan[runda];
        if (id === 'miasto') { var od = wznowic; wznowic = 0; await Miasto.graj(od); continue; }
        // Kto jest ostatni, wybiera następną minigrę.
        if (id !== 'pytania' && id !== 'final' && runda > 2 && gracze.length > 1 && !/[?&]plan=/.test(location.search)) id = await wybierz(id);
        if (id !== 'pytania' && id !== 'final' && GRY[id] && obecni().length < (GRY[id].min || 1)) id = 'pytania';
        var przed = {}; gracze.forEach(function (g) { przed[g.pid] = g.pkt; });
        naglowek('Runda ' + (runda + 1) + ' z ' + plan.length);
        if (id === 'final') { await Gry.final(); }
        else { await zapowiedz(id); await (id === 'pytania' ? Gry.pytania() : GRY[id].graj()); await tabela(przed); }
      }
      await podium();
    } catch (e) {
      if (e !== 'KONIEC') { console.error(e); scena('<div class="tablica"><h1>Coś się przypaliło</h1><p>Wracamy do poczekalni, zaczniemy od nowa.</p></div>', 'pomidor'); await new Promise(function (r) { setTimeout(r, 2500); }); }
    }
    trwa = false; akt = null; koniecGry = false; pauza = 0; document.body.classList.remove('gra', 'pauza'); czajnik(false);
    gracze.forEach(function (g) { g.ek = null; }); naglowek(''); zapisz(); poczekalnia(); Dzwiek.muzyka('tlo');
  }
  async function wstep() {
    scena('<div class="tytulowa"><h1 class="logo">Kto zmywa?</h1><p>' + plan.length + ' ' + R.odmiana(plan.length, 'runda', 'rundy', 'rund') + '. Ostatni staje przy zlewie.</p></div>', 'kobalt');
    Dzwiek.graj('fanfara'); powiedz(R.miks(['Zbyszek z tej strony. Woda się grzeje, zlew czeka. Zaczynamy!', 'Naczynia same się nie zmyją. Sprawdzimy, kto zrobi to za wszystkich!'])[0]);
    wszystkim('info', { tyt: 'Zaczynamy!', txt: 'Patrz na telewizor.' }); await czekaj(5);
  }
  async function zapowiedz(id) {
    var g = id === 'pytania' ? { nazwa: 'Pytania', opis: 'Dobra odpowiedź daje punkty, szybka daje ich więcej.', tlo: 'kobalt' } : GRY[id];
    scena('<div class="zapowiedz"><div class="ikona">' + (IKONY[id] || '') + '</div><h1>' + g.nazwa + '</h1><p>' + g.opis + '</p></div>', g.tlo);
    Dzwiek.graj('gong'); czytajGlosno(g.nazwa + '. ' + g.opis); wszystkim('info', { tyt: g.nazwa, txt: g.opis }); await czekaj(5.5);
  }
  async function wybierz(id) {
    var byly = plan.slice(0, runda), inne = dostepne().filter(function (x) { return x !== id && x !== plan[runda - 1]; }), nowe = inne.filter(function (x) { return byly.indexOf(x) < 0; });
    inne = R.miks(nowe.length ? nowe : inne).slice(0, 2);
    if (!inne.length) return id;
    var ost = ranking().filter(jest).pop(), op = R.miks([id].concat(inne)); if (!ost) return id;
    scena('<div class="wybor"><h2>' + esc(ost.nick) + ' wybiera następną zabawę</h2><div class="karty">' + op.map(function (x) { return '<div class="karta" data-x="' + x + '"><div class="ikona">' + IKONY[x] + '</div><b>' + GRY[x].nazwa + '</b></div>'; }).join('') + '</div></div>', 'kobalt');
    powiedz('Ostatni przy stole ma przywilej. ' + ost.nick + ', wybieraj!');
    gracze.forEach(function (g) { if (g !== ost) ekran(g, 'info', { tyt: ost.nick + ' wybiera', txt: 'Ostatni w tabeli decyduje, w co gramy.' }); });
    var o = await zbierz({ typ: 'lista', czas: 14, gracze: [ost], dane: function () { return { pyt: 'W co gramy?', el: op.map(function (x) { return { id: x, t: GRY[x].nazwa }; }) }; }, przyjmij: function (g, v) { return op.indexOf(v) >= 0 ? v : undefined; } });
    var w = o[ost.pid] ? o[ost.pid].v : id, k = $('.karta[data-x="' + w + '"]'); if (k) k.classList.add('wybrana');
    // wybrana zamienia się miejscami z zaplanowaną, żeby nic nie grało dwa razy
    var pozniej = plan.indexOf(w, runda + 1); if (w !== id && pozniej > 0) plan[pozniej] = id; plan[runda] = w; zapisz();
    Dzwiek.graj('talerz'); await czekaj(1.3); return w;
  }
  async function tabela(przed) {
    var r = ranking(), mx = Math.max(1, r[0] ? r[0].pkt : 1), best = null;
    gracze.forEach(function (g) { var d = g.pkt - (przed[g.pid] || 0); if (!best || d > best.d) best = { g: g, d: d }; });
    var ost = r[r.length - 1]; if (r.length > 1 && ost.zetony < 2) { ost.zetony++; }
    scena('<div class="tabela' + (r.length < 7 ? ' duza' : '') + '"><h2>Tabela</h2><ol>' + r.map(function (g, i) {
      return '<li><b class="m">' + miejsce(g) + '</b>' + Postacie.rysuj(g.postac, i === 0 ? 'radosc' : i === r.length - 1 && r.length > 1 ? 'smutek' : '') + '<span class="nick">' + esc(g.nick) + '</span><span class="pasek"><i data-w="' + (g.pkt / mx * 100).toFixed(1) + '" style="width:' + ((przed[g.pid] || 0) / mx * 100).toFixed(1) + '%"></i></span><b class="p">' + R.liczba(g.pkt) + '</b></li>';
    }).join('') + '</ol></div>', 'kobalt');
    setTimeout(function () { Array.prototype.forEach.call(document.querySelectorAll('.pasek i'), function (e) { e.style.width = e.getAttribute('data-w') + '%'; }); }, 350);
    if (best && best.d > 0) powiedz(R.miks([best.g.nick + ' w tej rundzie najlepiej.', 'Rundę bierze ' + best.g.nick + '!'])[0] + (r.length > 1 ? ' ' + R.miks([ost.nick + ', płyn do naczyń stoi pod zlewem.', ost.nick + ', na razie zmywasz.', ost.nick + ', jeszcze jest czas.'])[0] : ''));
    wszystkim('info', function (g) { return { tyt: miejsce(g) + '. miejsce', txt: g === ost && r.length > 1 ? 'Na pocieszenie masz psotę przed następnymi pytaniami.' : 'W tej rundzie: ' + (g.pkt >= (przed[g.pid] || 0) ? '+' : '−') + R.liczba(Math.abs(g.pkt - (przed[g.pid] || 0))), mina: miejsce(g) === 1 ? 'radosc' : '' }; });
    polka(); await czekaj(6.5);
  }
  function naj(k, min) { var b = null; gracze.forEach(function (g) { var v = g.st[k]; if (v !== undefined && v >= (min || 1) && (!b || v > b.st[k])) b = g; }); return b; }
  async function podium() {
    var r = ranking(), n = r.length, nag = {};
    // remis na dole: zmywają razem (ale zwycięzca nigdy)
    var zm = n > 1 ? r.slice(1).filter(function (g) { return g.pkt === r[n - 1].pkt; }) : [], kto = zm.map(function (g) { return g.nick; }).join(' i ');
    function nagroda(g, t) { if (g && !nag[g.pid]) nag[g.pid] = t; }
    nagroda(naj('sprzedane', 2), 'Rekin dziupli'); nagroda(naj('nokauty', 2), 'Ciężki kapeć'); nagroda(naj('mandaty', 2), 'Ulubieniec straży'); nagroda(naj('kursy', 2), 'Taksówka roku'); nagroda(naj('potraceni', 8), 'Postrach chodników'); nagroda(naj('bum', 2), 'Pirotechnika domowa'); nagroda(naj('graty', 25), 'Demolka na kołach');
    nagroda(naj('oszukal'), 'Naczelna ściema wieczoru'); nagroda(naj('mapa', 2), 'Żywy atlas'); nagroda(naj('trzep', 20), 'Najszybsza trzepaczka'); nagroda(naj('zgadl'), 'Bystre oko');
    nagroda(naj('slawa', 2), 'Dusza towarzystwa'); nagroda(naj('byki', 2), 'Postrach byków'); nagroda(naj('dobre', 3), 'Chodząca encyklopedia'); nagroda(naj('psoty', 2), 'Główny psotnik');
    Dzwiek.graj('werbel', 2.2 / TEMPO); scena('<div class="tytulowa"><h1>A naczynia dziś ' + (zm.length > 1 ? 'zmywają' : 'zmywa') + '…</h1></div>', 'burak'); powiedz('Chwila prawdy.'); wszystkim('info', { tyt: 'Chwila prawdy', txt: 'Patrz na telewizor.' }); await czekaj(3);
    if (zm.length) {
      scena('<div class="zmywa"><div class="zlew ile' + Math.min(3, zm.length) + '"><div class="ekipa">' + zm.slice(0, 3).map(function (g) { return Postacie.rysuj(g.postac, 'smutek'); }).join('') + '</div>' + IKONY.zlew + '</div><h1' + (kto.length > 18 ? ' class="dlugi"' : '') + '>' + esc(kto) + '!</h1><p>Rękawice są w szufladzie.</p></div>', 'burak');
      Dzwiek.graj('plusk'); powiedz(kto + '! ' + (zm.length > 1 ? 'Gratulacje, gąbek wystarczy dla wszystkich.' : 'Gratulacje, gąbka jest twoja.')); await czekaj(5);
    }
    var tr = [r[1], r[0], r[2]];
    scena('<div class="podium"><h1>' + esc(r[0].nick) + ' wygrywa i nie zmywa</h1><div class="stopnie">' + tr.map(function (g, i) {
      return g ? '<div class="st s' + [2, 1, 3][i] + '">' + Postacie.rysuj(g.postac, 'radosc') + '<div class="blok"><b>' + [2, 1, 3][i] + '</b><span class="nick">' + esc(g.nick) + '</span><span>' + R.liczba(g.pkt) + '</span></div></div>' : '<div class="st"></div>';
    }).join('') + '</div><ul class="nagrody">' + gracze.filter(function (g) { return nag[g.pid]; }).slice(0, 5).map(function (g) { return '<li>' + Postacie.rysuj(g.postac) + '<span><b>' + esc(g.nick) + '</b>' + nag[g.pid] + '</span></li>'; }).join('') + '</ul></div>', 'kobalt');
    Dzwiek.graj('fanfara'); powiedz('Wygrywa ' + r[0].nick + '! Brawo!');
    wszystkim('koniec', function (g) { return { m: miejsce(g), z: n, pkt: g.pkt, jedn: plan[0] === 'miasto' ? 'zł' : 'pkt', nag: nag[g.pid] || '', zmywa: zm.indexOf(g) >= 0 }; });
    pisz(ZAPIS, null);
    akt = { id: ++seria, typ: 'podium', koniec: teraz() + 180000 / TEMPO, odp: {}, czas: 1 }; await zegar();
  }

  /* ---------- poczekalnia ---------- */
  function poczekalnia() {
    if (trwa) return;
    // kto zniknął z poczekalni, zwalnia postać
    var s = szef();
    var el = $('#pocz');
    if (!el) {
      var q = qrcode(0, 'M'); q.addData(adresGry + '?k=' + kod); q.make();
      scena('<div id="pocz"><div class="lewa"><h1 class="logo">Kto zmywa?</h1><p class="haslo">Teleturniej albo chryja na mieście. Telefony są pilotami, ostatni staje przy zlewie.</p><div id="lista"></div><p id="coDalej"></p></div>' +
        '<div class="prawa"><div class="qr">' + q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }) + '</div><p>Zeskanuj aparatem albo wejdź na<br><b id="adr"></b></p><div class="kod">' + kod.split('').map(function (x) { return '<b>' + x + '</b>'; }).join('') + '</div></div></div>', 'kobalt');
      $('#adr').textContent = adresGry.replace(/^https?:\/\//, '').replace(/\/$/, '');
    }
    $('#lista').innerHTML = gracze.map(function (g) { return '<div class="os' + (jest(g) ? '' : ' brak') + '">' + Postacie.rysuj(g.postac, 'radosc') + '<b>' + esc(g.nick) + '</b></div>'; }).join('');
    $('#lista').className = gracze.length > 5 ? 'duzo' : '';
    $('#coDalej').textContent = !polaczony ? 'Łączę z siecią…' : !s ? 'Czekam na pierwszego gracza. Kto wejdzie pierwszy, ten rządzi.' : s.nick + ' ustawia grę na telefonie i naciska start. Wybrane: ' + (ust.tryb === 'miasto' ? 'Chryja w Garnkowie.' : 'Teleturniej.') + (gracze.length < 3 && ust.tryb === 'quiz' ? ' Od trzech osób jest więcej zabaw.' : '');
    polka(); zapisz();
    gracze.forEach(function (g) {
      ekran(g, 'lobby', { gracze: gracze.map(function (x) { return { nick: x.nick, postac: x.postac }; }), ust: g === s ? { tryb: ust.tryb, dl: ust.dl, wyl: ust.wyl, kat: ust.kat, lektor: ust.lektor, dzwiek: ust.dzwiek, audio: Dzwiek.gra() } : null, szef: s ? s.nick : '',
        gry: g === s ? Object.keys(GRY).map(function (k) { return [k, GRY[k].nazwa, GRY[k].min || 1, GRY[k].dzwiek ? 1 : 0]; }) : null, kategorie: g === s ? Object.keys(QUIZ).map(function (k) { return [k, QUIZ[k].nazwa]; }) : null });
    });
  }
  function nowyKod() { var z = 'BCDFGHJKLMNPRSTWZ', k = ''; for (var i = 0; i < 4; i++) k += z[R.los(z.length)]; return k; }

  function skaluj() { document.documentElement.style.fontSize = Math.min(innerWidth / 80, innerHeight / 45) + 'px'; }
  async function uruchom() {
    document.body.className = 'tv';
    document.body.innerHTML = '<div id="stol"><header><span id="maly">Kto zmywa?</span><span id="gdzie"></span><span id="kodMaly"></span></header><main id="scena"></main><div id="polka"></div><div id="deska"></div><div id="zbyszek"><div id="dymek"></div>' + Postacie.czajnik() + '<b id="sek"></b></div><div id="rzuty"></div><div id="audio">Naciśnij OK na pilocie, żeby włączyć dźwięk</div><div id="zasieg">Zgubiłem sieć. Łączę ponownie…</div><div id="oPauza"><h1>Przerwa na herbatę</h1><p>Gospodarz wznawia grę na telefonie.</p></div></div>';
    skaluj(); addEventListener('resize', skaluj);
    uzyte = czytaj(UZYTE, {}); var u = czytaj('kz.ust.v1', null); if (u) Object.keys(ust).forEach(function (k) { if (u[k] !== undefined) ust[k] = u[k]; });
    ust.kat = ust.kat.filter(function (k) { return QUIZ[k]; }); Dzwiek.ustaw(ust);
    var z = czytaj(ZAPIS, null), swiezy = z && teraz() - z.ts < 3 * 3600e3;
    kod = swiezy ? z.kod : nowyKod(); baza = 'zmywa-' + kod;
    adresGry = location.origin + location.pathname.replace(/index\.html$/, '');
    if (Siec.lokalnie() && /^(localhost|127\.)/.test(location.hostname)) { try { var a = await (await fetch('/adres')).json(); if (!/[?&]test/.test(location.search)) adresGry = a.adres; } catch (e) {} }
    $('#kodMaly').textContent = kod;
    if (swiezy) gracze = z.gracze.map(function (g) { g.ostatni = teraz(); g.widziane = {}; return g; });
    siec = new Siec.Polaczenie(function (ok) { polaczony = ok; document.body.classList.toggle('bezsieci', !ok); if (ok) gracze.forEach(function (g) { g.ostatni = Math.max(g.ostatni, teraz() - 6000); }); if (!trwa) poczekalnia(); });
    siec.wejdz(baza, naWspolnym);
    gracze.forEach(function (g) { siec.wejdz(kanal(g), function (m) { naPrywatnym(g.pid, m); }); });
    if (swiezy && z.trwa && z.plan && z.plan.length > z.runda) { plan = z.plan; runda = z.runda; wznowic = z.miasto || 0; naglowek('Wracamy do gry'); scena('<div class="tytulowa"><h1>Wracamy do gry</h1><p>Punkty są bezpieczne.</p></div>', 'kobalt'); trwa = true; setTimeout(graj, 2500); }
    else poczekalnia();
    // odświeżanie obecności: znikający z poczekalni zwalniają miejsce, w grze szarzeją
    var stan = '';
    setInterval(function () {
      var s = gracze.map(function (g) { return +jest(g); }).join('') + (szef() ? szef().pid : '');
      if (!trwa && polaczony) { var stare = gracze.filter(function (g) { return teraz() - g.ostatni > 45000; }); if (stare.length) { stare.forEach(usun); return; } }
      if (s !== stan) { stan = s; if (trwa) { polka(); var h = szef(); if (h) slij(h); } else poczekalnia(); }
    }, 1500);
    function odblokuj() { if (Dzwiek.start() || Dzwiek.gra()) poOdblokowaniu(); else setTimeout(function () { if (Dzwiek.gra()) poOdblokowaniu(); }, 300); if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(function () {}); }
    function poOdblokowaniu() { if (document.body.classList.contains('dzwiek')) return; document.body.classList.add('dzwiek'); if (!trwa) { Dzwiek.muzyka('tlo'); poczekalnia(); } }
    ['keydown', 'pointerdown', 'click'].forEach(function (e) { addEventListener(e, odblokuj); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden && navigator.wakeLock && Dzwiek.gra()) navigator.wakeLock.request('screen').catch(function () {}); });
    try { speechSynthesis.getVoices(); } catch (e) {}
    odblokuj();
  }
  return { uruchom: uruchom, zbierz: zbierz, czekaj: czekaj, scena: scena, powiedz: powiedz, czytaj: czytajGlosno, ekran: ekran, wszystkim: wszystkim, punkty: punkty, polka: polka, wez: wez, $: $, obecni: obecni, ranking: ranking, daj1: daj1, naglowek: naglowek,
    dolacz: dolacz, nadaj: wyslij, przyjmij: naPrywatnym, zapisz: zapisz, kod: function () { return kod; }, pauza: function () { return !!pauza; }, pad: null,
    gracze: function () { return gracze; }, ust: ust, get TEMPO() { return TEMPO; }, zostalo: zostalo };
})();
