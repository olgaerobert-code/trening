/* Strona telewizora: sieć, poczekalnia, przebieg gry, wyniki. TV jest jedynym sędzią, telefony są padami.
   Sama rozgrywka siedzi w gra.js. Składnia zachowawcza (Chromium 68+): bez ?., ??, flatMap itd. */
var TV = (function () {
  var R = Rdzen, esc = R.esc, $ = function (s) { return document.querySelector(s); };
  var MAX = 10, TEMPO = Math.max(1, parseFloat((/[?&]tempo=([\d.]+)/.exec(location.search) || [])[1]) || 1);
  var ZAPIS = 'kg.gra.v1', UST = 'kg.ust.v1';
  var kod, baza, siec, polaczony = false, adresGry, gracze = [], rywale = [], goscie = {}, trwa = false, poRundzie = false, seria = 0, pauza = 0, dalej = null, scena3 = false, blad3 = '', etap = 0, etapow = 1;
  var ust = { tryb: 'fabula', dl: 'srednia', lektor: true, dzwiek: true, obraz: 100, boty: -1, snieg: -1 }; // snieg: -1 sam pada od 6 grudnia do 6 stycznia; obraz: procent ekranu, dla telewizorów, które ucinają brzegi; boty: ilu rywali z komputera w Rywalizacji; -1: trzej dla samotnego gracza, inaczej nikt

  function czytaj(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function pisz(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function teraz() { return Date.now(); }
  function jest(g) { return teraz() - g.ostatni < 13000; }
  function obecni() { return gracze.filter(jest); }
  function dawno(pid) { var g = daj1(pid); return !!g && teraz() - g.ostatni > 30000 && obecni().length > 0; }
  function daj1(pid) { return gracze.filter(function (g) { return g.pid === pid; })[0]; }
  function szef() { return obecni()[0] || null; }
  function wszyscy() { return gracze.concat(rywale); }
  function ranking() { return wszyscy().sort(function (a, b) { return b.pkt - a.pkt; }); }
  function miejsce(g) { return wszyscy().filter(function (x) { return x.pkt > g.pkt; }).length + 1; }

  /* ---------- rywale z komputera ---------- */
  function najwBotow() { return Math.min(3, MAX - obecni().length); }
  function ileBotow() { return ust.tryb !== 'rywal' ? 0 : Math.min(najwBotow(), ust.boty >= 0 ? ust.boty : obecni().length < 2 ? 3 : 0); }
  function dobierzRywali() { // postacie, których nikt nie wziął, i imiona, których nikt nie nosi
    var zaj = gracze.map(function (g) { return g.postac; }), nicki = gracze.map(function (g) { return g.nick.toLowerCase(); });
    rywale = R.miks(Postacie.lista.filter(function (p) { return zaj.indexOf(p) < 0 && nicki.indexOf(Postacie.imie(p).toLowerCase()) < 0; })).slice(0, ileBotow()).map(function (p, i) { return { pid: 'komp' + i, nick: Postacie.imie(p), postac: p, pkt: 0, st: {}, komp: 1 }; });
  }

  /* ---------- sieć ---------- */
  function kanal(g) { return baza + '-' + g.pid; }
  function wyslij(g, m) { siec.nadaj(kanal(g), m); }
  function ekran(g, typ, dane) { g.ek = { typ: typ, dane: dane || {}, id: ++seria }; slij(g); }
  function wszystkim(typ, dane) { gracze.forEach(function (g) { ekran(g, typ, typeof dane === 'function' ? dane(g) : dane); }); }
  function slij(g) {
    if (!g.ek) return; var m = { t: 'ekran', id: g.ek.id, typ: g.ek.typ, d: g.ek.dane, gra: trwa, tryb: ust.tryb, pauza: !!pauza, ja: { nick: g.nick, postac: g.postac, fory: g.fory, pkt: Math.round(g.pkt), m: miejsce(g), szef: szef() === g, ekipa: trwa && szef() === g ? gracze.map(function (x) { return { nick: x.nick, postac: x.postac, jest: jest(x) }; }) : undefined, nieme: trwa && ust.dzwiek && !Dzwiek.gra() ? 1 : undefined }, n: teraz() * 10 + (++seria % 10) }; g.n = m.n; wyslij(g, m);
  }
  function slijWszystkim() { gracze.forEach(slij); }
  function naWspolnym(m) {
    if (!m || m.t !== 'hej' || !/^[a-z0-9]{12,24}$/.test(m.pid)) return; var g = daj1(m.pid);
    if (g) { g.ostatni = teraz(); wyslij(g, powitanie(g)); slij(g); return; }
    if (!goscie[m.pid]) { // ktoś zeskanował kod, ale jeszcze nie wybrał postaci
      if (Object.keys(goscie).length > 30) { var st = Object.keys(goscie)[0]; siec.wyjdz(baza + '-' + st); delete goscie[st]; } goscie[m.pid] = 1; siec.wejdz(baza + '-' + m.pid, function (x) { naPrywatnym(m.pid, x); });
    } siec.nadaj(baza + '-' + m.pid, powitanie(null));
  }
  function powitanie(g) { return { t: 'czesc', znam: !!g, zajete: wszyscy().filter(function (x) { return x !== g; }).map(function (x) { return x.postac; }), pelno: !g && gracze.length >= MAX, gra: trwa }; }
  function naPrywatnym(pid, m) {
    if (!m || typeof m !== 'object') return; var g = daj1(pid); if (m.t === 'spi') { if (g) { g.ostatni = teraz() - 14000; czuwajNad(); } return; } if (g) { var wrocil = !jest(g); g.ostatni = teraz(); if (wrocil && !trwa) poczekalnia(); if (sama && trwa) { sama = 0; ustawPauze(false); } }
    if (m.t === 'ping') { siec.nadaj(baza + '-' + pid, { t: 'pong', c: m.c, s: teraz() }); if (g && g.n !== m.n) slij(g); if (!g) siec.nadaj(baza + '-' + pid, powitanie(null)); return; }
    if (m.t === 'pewne') {
      siec.nadaj(baza + '-' + pid, { t: 'mam', nr: m.nr }); if (m.co === 'wejdz') return wejdz(pid, m.v || {}); if (!g || g.widziane[m.nr]) return; g.widziane[m.nr] = 1;
      if (m.co === 'szef' && szef() === g) rozkaz(m.v || {}); else if (m.co === 'wyjdz') usun(g); else if (m.co === 'kup') Gra.kup(g, m.v); else if (m.co === 'gps') Gra.gps(g, m.v); else if (m.co === 'bron') Gra.bron(g, m.v); else if (m.co === 'tel') Gra.tel(g, m.v); else if (m.co === 'stacja') Gra.stacja(g, m.v); else if (m.co === 'fory') { g.fory = !!m.v; slij(g); } return;
    }
    if (g && (m.t === 'pad' || m.t === 'p2p') && TV.pad) TV.pad(g, m);
  }
  function wejdz(pid, v) {
    var g = daj1(pid), nick = String(v.nick || '').replace(/\s+/g, ' ').trim().slice(0, 12), zaj = wszyscy().some(function (x) { return x.pid !== pid && x.postac === v.postac; });
    if (!nick || Postacie.lista.indexOf(v.postac) < 0 || zaj || (!g && gracze.length >= MAX)) { siec.nadaj(baza + '-' + pid, powitanie(g)); return; }
    if (g) { g.nick = nick; g.postac = v.postac; g.fory = !!v.fory; } else { g = { pid: pid, nick: nick, postac: v.postac, fory: !!v.fory, pkt: 0, ostatni: teraz(), widziane: {}, st: {} }; gracze.push(g); delete goscie[pid]; Dzwiek.graj('wejscie'); }
    if (trwa) { if (g.ek) slij(g); else ekran(g, 'info', { tyt: 'Wchodzisz do gry', txt: 'Za chwilę dostaniesz pada.' }); if (szef() && szef() !== g) slij(szef()); zapisz(); } else poczekalnia(); // gospodarz ma w menu listę graczy
  }
  function usun(g) { gracze = gracze.filter(function (x) { return x !== g; }); siec.wyjdz(kanal(g)); delete goscie[g.pid]; if (trwa) zapisz(); else poczekalnia(); if (trwa && !gracze.length) Gra.zakoncz('koniec'); g = trwa && szef(); if (g) slij(g); }
  function rozkaz(v) {
    if (v.co === 'ust' && !trwa) { if (v.tryb === 'fabula' || v.tryb === 'rywal') ust.tryb = v.tryb; if (['krotka', 'srednia', 'dluga'].indexOf(v.dl) >= 0) ust.dl = v.dl; if (v.lektor !== undefined) ust.lektor = !!v.lektor; if (v.dzwiek !== undefined) ust.dzwiek = !!v.dzwiek; if (v.snieg !== undefined) { ust.snieg = v.snieg ? 1 : 0; Scena3D.zima(snieg()); } if ([0, 1, 2, 3].indexOf(v.boty) >= 0) ust.boty = v.boty; if ([100, 97, 95].indexOf(v.obraz) >= 0) { ust.obraz = v.obraz; skaluj(); ramka(); } Dzwiek.ustaw(ust); pisz(UST, ust); podpowiedz(); poczekalnia(); }
    else if (v.co === 'start' && !trwa) start(!!v.nowa); else if (v.co === 'pauza' && trwa) ustawPauze(v.t === undefined ? !pauza : !!v.t); else if (v.co === 'porzuc' && trwa) { if (pauza) ustawPauze(false); Gra.porzuc(); }
    else if (v.co === 'koniec' && trwa) { if (pauza) ustawPauze(false); Gra.zakoncz('koniec'); } else if (v.co === 'dalej' && dalej) dalej();
    else if (v.co === 'wypros') { var g = gracze.filter(function (x) { return x.postac === v.p && x !== szef(); })[0]; if (g) { wyslij(g, { t: 'wypros' }); usun(g); } }
  }
  var sama = 0; function czuwajNad() { if (trwa && !pauza && Gra.trwa() && !gracze.some(function (g) { return teraz() - g.ostatni < 5000; })) { sama = 1; ustawPauze(true); } }
  function ustawPauze(t) { if (t === !!pauza) return; pauza = t ? teraz() : 0; if (t) Dzwiek.cisza(); plansza(t); document.body.classList.toggle('pauza', t); slijWszystkim(); }
  function plansza(t) { $('#oPauza').innerHTML = t ? '<div class="co"><h1>' + (sama ? 'Czekam na telefon' : 'Pauza') + '</h1><p>' + (sama ? 'Gra ruszy sama, gdy telefon się odezwie.' : 'Gospodarz wznawia grę na telefonie.') + '</p></div>' + karta() : ''; } // w pauzie jest chwila, żeby ktoś doszedł, więc wisi też karta z kodem
  function doPada(g) { ekran(g, 'pad', { kol: Gra.kolor(g.pid), ile: Gra.ile(), tryb: ust.tryb, rad: Dzwiek.STACJE.map(function (s) { return [s.n, s.op]; }) }); }

  /* ---------- przebieg ---------- */
  function scena(html) { var s = $('#scena'); s.innerHTML = html; s.classList.remove('wjazd'); void s.offsetWidth; s.classList.add('wjazd'); }
  function zapisz() { if (!oddana) pisz(ZAPIS, { kod: kod, ts: teraz(), trwa: trwa && !poRundzie, zost: Gra.zostalo(), boty: ust.boty, rywale: rywale, gracze: gracze.map(function (g) { return { pid: g.pid, nick: g.nick, postac: g.postac, fory: g.fory, pkt: g.pkt, st: g.st }; }) }); }
  function start(nowa) { if (!obecni().length || !scena3) return; gracze.filter(function (g) { return !jest(g); }).forEach(usun); gracze.forEach(function (g) { g.pkt = 0; g.st = {}; }); dobierzRywali(); graj(0, nowa); }
  function czekaj(s, f) { return new Promise(function (ok) { var t = setTimeout(kon, s * 1000 / TEMPO); function kon() { clearTimeout(t); dalej = null; ok(); } dalej = f ? kon : null; }); }
  var RADY = ['Trzymaj HAMULEC przy zakręcie, a RĘCZNY tylko w drifcie.', 'Gwiazdki migają, gdy policja cię nie widzi. Wtedy schowaj się w bocznej ulicy.', 'Lakiernia zmienia kolor auta i gubi pościg.', 'W mieście stoi trzydzieści krasnali ogrodowych. Każdy coś jest wart.', 'Taksówka, karetka i dostawczak mają własne zlecenia. Wystarczy wsiąść.', 'Kawa z termosu daje turbo na czterdzieści pięć sekund.', 'Dotknij mapy w telefonie, żeby ustawić znacznik.', 'Strzelać można też z auta.', 'Podejdź do auta, które prowadzi ktoś z was, i dosiądź się jako pasażer.'];
  async function graj(od, nowa) {
    trwa = true; poRundzie = false; document.body.classList.add('gra'); podpowiedz(); zapisz(); var jak = '';
    try {
      var f = ust.tryb === 'fabula', zf = f && !nowa && Gra.stanFabuly(), a = wszyscy().slice(0, 6), rada = RADY[R.los(RADY.length)];
      scena('<div class="ladowanie' + (f ? '' : ' ryw') + '"><div class="plansze">' + a.map(function (g) { return '<div>' + Postacie.rysuj(g.postac, f ? '' : 'radosc') + '</div>'; }).join('') + '</div><div class="pod"><h1>' + (f ? 'Fabuła' : 'Rywalizacja') + '</h1><p>' + (f ? 'Powrót do Krzywogrodu po trzech latach. Prezes Krzywy chce zburzyć blok babci Haliny. ' + (zf && zf.mis > 0 ? 'Podejdź do świecącego kółka i zacznij misję.' : 'Ale najpierw Kasia i jej pranie: podejdź do świecącego kółka na podwórku.') : 'Kradnij auta i wieź je do dziupli, napadaj, kupuj biznesy. Wygrywa najgrubszy portfel.' + (rywale.length ? ' W mieście ' + (rywale.length > 1 ? 'są już' : 'jest już') + ': ' + rywale.map(function (r) { return esc(r.nick); }).join(', ') + '.' : '')) + '</p><small>' + esc(rada) + '</small></div></div>');
      wszystkim('info', { tyt: 'Obróć telefon w poziom', txt: 'Lewy kciuk chodzi i skręca. Prawy strzela, daje gazu i rozgląda się.' }); Dzwiek.graj('start'); await czekaj(od ? 1.5 : 6.5, true);
      scena(''); var p = Gra.graj({ tryb: ust.tryb, dl: ust.dl, od: od, nowa: nowa }); gracze.forEach(doPada); jak = await p; if (ust.tryb === 'rywal') await podium(); else await bilans(); void jak;
    } catch (e) { console.error(e); scena('<div class="plakat"><h1>Coś się zacięło</h1><p>Wracamy do poczekalni. Zapis fabuły jest bezpieczny.</p></div>'); await czekaj(4); }
    trwa = false; dalej = null; pauza = 0; plansza(false); rywale = []; document.body.classList.remove('gra', 'pauza'); podpowiedz(); gracze.forEach(function (g) { g.ek = null; }); $('#scena').innerHTML = ''; zapisz(); poczekalnia();
  }
  function naj(k, min) { var b = null; wszyscy().forEach(function (g) { var v = g.st[k]; if (v !== undefined && v >= (min || 1) && (!b || v > b.st[k])) b = g; }); return b; }
  function tytuly() {
    var nag = {}; function n(g, t) { if (g && !nag[g.pid]) nag[g.pid] = t; } n(naj('biznesy', 2), 'Rekin biznesu'); n(naj('sprzedane', 2), 'Król dziupli'); n(naj('nokauty', 2), 'Ciężka pięść'); n(naj('krasnale', 2), 'Łowca krasnali'); n(naj('mandaty', 2), 'Ulubieniec policji'); n(naj('kursy', 2), 'Taryfa roku'); n(naj('potraceni', 6), 'Postrach chodników'); n(naj('bum', 2), 'Pirotechnika domowa'); n(naj('drift', 900), 'Bokiem przez życie'); n(naj('graty', 20), 'Demolka na kołach'); n(naj('szpital', 3), 'Karta stałego pacjenta'); n(naj('kradzieze', 3), 'Lepkie rączki'); return nag;
  }
  async function podium() {
    var r = ranking(), n = r.length, nag = tytuly(), tr = [r[1], r[0], r[2]], naj = r.filter(function (g) { return miejsce(g) === 1; }); if (!gracze.length) return; function kto(g) { return esc(g.nick) + (g.komp ? '<small>komputer</small>' : ''); }
    scena('<div class="podium"><h1>' + (naj.length > 1 ? 'Remis' + (naj.length < 4 ? ': ' + naj.map(function (g) { return esc(g.nick); }).join(', ').replace(/, ([^,]*)$/, ' i $1') : '!') : n > 1 ? 'Miasto należy do: ' + esc(r[0].nick) : 'Kasa: ' + R.liczba(r[0].pkt) + ' zł') + '</h1><div class="stopnie">' + tr.map(function (g, i) { return g ? '<div class="st s' + [2, 1, 3][i] + '"><div class="pl">' + Postacie.rysuj(g.postac, i === 1 ? 'radosc' : '') + '<b>' + miejsce(g) + '</b></div><span class="nick">' + kto(g) + '</span><span class="kw">' + R.liczba(g.pkt) + ' zł</span>' + (nag[g.pid] ? '<em>' + nag[g.pid] + '</em>' : '') + '</div>' : ''; }).join('') + '</div>' + (n > 3 ? '<ol>' + r.slice(3).map(function (g, i) { return '<li><b>' + miejsce(g) + '</b><span>' + kto(g) + '</span><i>' + R.liczba(g.pkt) + ' zł</i>' + (nag[g.pid] ? '<em>' + nag[g.pid] + '</em>' : '') + '</li>'; }).join('') + '</ol>' : '') + '</div>');
    Dzwiek.graj('zaliczona'); Dzwiek.mow(naj.length > 1 ? 'Remis!' : n > 1 ? 'Wygrywa ' + r[0].nick + '!' : 'Koniec rundy.'); wszystkim('koniec', function (g) { return { m: miejsce(g), z: n, pkt: g.pkt, nag: nag[g.pid] || '', tryb: 'rywal' }; }); poRundzie = true; zapisz(); await czekaj(180, true); // odświeżony teraz telewizor wraca do poczekalni, a nie do skończonej rundy
  }
  async function bilans() {
    if (!gracze.length) return; var s = Gra.stanFabuly() || { mis: 0, z: Misje.lista().length, kras: 0 }, nag = tytuly();
    scena('<div class="plakat bil"><h1>Na dziś koniec</h1><ul><li><b>' + s.mis + ' z ' + s.z + '</b>misji</li><li><b>' + s.kras + ' z 30</b>krasnali</li></ul><div class="rzad">' + gracze.slice(0, 6).map(function (g) { return '<div>' + Postacie.rysuj(g.postac, 'radosc') + '<b>' + esc(g.nick) + '</b><span>' + R.liczba(g.pkt) + ' zł</span>' + (nag[g.pid] ? '<em>' + nag[g.pid] + '</em>' : '') + '</div>'; }).join('') + '</div><p>Gra zapisała się na tym telewizorze.</p></div>');
    wszystkim('koniec', function (g) { return { m: 0, z: gracze.length, pkt: g.pkt, nag: nag[g.pid] || '', tryb: 'fabula', mis: s.mis, ile: s.z }; }); await czekaj(60, true);
  }

  /* ---------- poczekalnia ---------- */
  function krotki() { return adresGry.replace(/^https?:\/\//, '').replace(/\/$/, ''); }
  function karta() { var q = qrcode(0, 'M'); q.addData(adresGry + '?k=' + kod); q.make(); return '<div class="karta"><div class="qr">' + q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }) + '</div><p>Zeskanuj telefonem albo wejdź na</p><b class="adr">' + esc(krotki()).replace(/\//g, '/<wbr>') + '</b><div class="kod">' + kod.split('').map(function (x) { return '<b>' + x + '</b>'; }).join('') + '</div></div>'; }
  function dotykowe() { return matchMedia('(pointer: coarse)').matches && !/TV|Tizen|Web0S|WebOS|BRAVIA|AFT/i.test(navigator.userAgent); } // tablet, na którym ktoś wpisał adres bez kodu
  function poczekalnia() {
    if (trwa) return; var s = szef(), el = $('#pocz'), z = Gra.stanFabuly(), ib = ileBotow();
    if (!el) {
      scena('<div id="pocz"><div class="tyt"><h1 class="logo"><span>Krzywo</span><span>gród</span></h1><p>Miasto, w którym wszystko wypadło z ciężarówki</p></div>' + karta() + (dotykowe() ? '<button id="toPad">To urządzenie to pad</button>' : '') + '<div id="lista"></div><div id="tryb"></div><p id="coDalej"></p></div>');
      if ($('#toPad')) $('#toPad').onclick = function () { location.href = location.pathname + '?pilot' + (/siec=supabase/.test(location.search) ? '&siec=supabase' : ''); };
    }
    if ($('#toPad')) $('#toPad').style.display = gracze.length ? 'none' : ''; // ktoś już dołączył, więc to na pewno telewizor
    $('#lista').innerHTML = gracze.map(function (g) { return '<div class="os' + (jest(g) ? '' : ' brak') + '">' + Postacie.rysuj(g.postac) + '<b>' + esc(g.nick) + '</b></div>'; }).join(''); $('#lista').className = gracze.length > 6 ? 'duzo' : '';
    $('#tryb').innerHTML = s ? '<b>' + (ust.tryb === 'fabula' ? 'Fabuła' : 'Rywalizacja') + '</b><span>' + (ust.tryb === 'fabula' ? (z ? 'Zapis: ' + z.mis + ' z ' + z.z + ' misji' : 'Szesnaście misji, można grać razem') : { krotka: '5 minut', srednia: '8 minut', dluga: '12 minut' }[ust.dl] + (ib ? ', ' + ib + R.odmiana(ib, ' rywal', ' rywale', ' rywali') + ' z komputera' : '') + ', wygrywa najwięcej kasy') + '</span>' : '';
    $('#coDalej').textContent = blad3 ? blad3 : !polaczony ? 'Łączę z siecią…' : !scena3 ? 'Buduję miasto: ' + Math.round(etap / etapow * 100) + '%' : !s ? 'Czekam na pierwszego gracza' : s.nick + ' wybiera tryb na telefonie i naciska „Zaczynamy”'; zapisz();
    gracze.forEach(function (g) { ekran(g, 'lobby', { gracze: gracze.map(function (x) { return { nick: x.nick, postac: x.postac }; }), ust: g === s ? { tryb: ust.tryb, dl: ust.dl, boty: ib, botyMax: najwBotow(), obraz: ust.obraz, lektor: ust.lektor, dzwiek: ust.dzwiek, snieg: snieg(), audio: Dzwiek.gra(), gotowe: scena3, zapis: z, blad: blad3 } : null, szef: s ? s.nick : '' }); });
  }
  function nowyKod() { var z = 'BCDFGHJKLMNPRSTWZ', k = ''; for (var i = 0; i < 4; i++) k += z[R.los(z.length)]; return k; }

  function bez3D() { if (trwa) { trwa = false; naScene = null; scena(''); } poczekalnia(); } // także po odświeżeniu w środku gry: „Wracamy do miasta” nie może wisieć bez końca
  /* miasto 3D: budowane po kawałku, żeby poczekalnia nie zamarła; potem powolny przelot w tle */
  function budujMiasto() {
    var c = $('#obraz'), kroki, t0 = 0, ost = 0; try { Scena3D.rozmiar(1280, 720); kroki = Scena3D.start(c); } catch (e) { blad3 = 'Ta przeglądarka nie pokazuje grafiki 3D. Otwórz grę na laptopie i podłącz go do telewizora.'; console.warn(e); bez3D(); return; } etapow = kroki.length;
    c.addEventListener('webglcontextlost', function (e) { e.preventDefault(); setTimeout(function () { location.reload(); }, 1500); });
    function krok() { if (etap < kroki.length) { try { kroki[etap](); } catch (e) { blad3 = 'Nie udało się zbudować miasta. Odśwież stronę.'; console.error(e); bez3D(); return; } etap++; var d = $('#coDalej'); if (d && polaczony && !trwa) d.textContent = 'Buduję miasto: ' + Math.round(etap / etapow * 100) + '%'; setTimeout(krok, 12); } else { scena3 = true; document.body.classList.add('widac3d'); if (naScene) { var f = naScene; naScene = null; f(); } else poczekalnia(); requestAnimationFrame(lot); } }
    function lot(t) { requestAnimationFrame(lot); if (Gra.trwa() || document.hidden || t - ost < 30) return; if (!t0) { t0 = t; } var dt = Math.min(0.1, (t - ost) / 1000); ost = t; if (c.width !== 1280 || lot.po) { lot.po = 0; Scena3D.rozmiar(1280, 720); } if (!/[?&]test/.test(location.search)) Scena3D.przelot((t - t0) / 1000, dt); else if (!lot.raz) { lot.raz = 1; Scena3D.przelot(0, dt); } } var ruszylo = 0; function rusz() { if (!ruszylo) { ruszylo = 1; setTimeout(krok, 30); } } setTimeout(rusz, 1500); if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('800 40px Barlow', 'Aą'), document.fonts.load('40px Bungee', 'Aą')]).then(rusz, rusz); else rusz(); // szyldy rysujemy, gdy jest już krój pisma
  }
  var naScene = null;

  /* Gra otwarta drugi raz na tym samym telewizorze: nowsza karta prosi o miejsce, starsza zapisuje, puszcza kanał i mówi, gdzie gra poszła.
     Karty rozmawiają przez BroadcastChannel, a gdzie go nie ma, przez zdarzenie „storage”. */
  var karty = null, start0 = 0, idK = R.los(1e9), oddana = 0;
  function powiedz(co) { var m = { co: co, id: idK, ts: start0 }; if (karty) karty.postMessage(m); else pisz('kg.karty', { m: m, nr: Math.random() }); }
  function przejmij() {
    return new Promise(function (ok) {
      function slysze(m) { if (!m || m.id === idK) return; if (m.co === 'oddane') setTimeout(ok, 150); else if (m.co === 'biore' && (m.ts > start0 || m.ts === start0 && m.id > idK)) oddaj(teraz() - m.ts < 2000); }
      start0 = teraz(); try { karty = new window.BroadcastChannel('krzywo-tv'); karty.onmessage = function (e) { slysze(e.data); }; } catch (e) { karty = null; addEventListener('storage', function (z) { if (z.key === 'kg.karty') slysze((czytaj('kg.karty', {})).m); }); }
      powiedz('biore'); setTimeout(ok, 350);
    });
  }
  function oddaj(swiezo) { if (oddana) return; if (siec) { if (swiezo) { if (trwa) Gra.zapisz(); zapisz(); } siec.zamknij(); } oddana = 1; powiedz('oddane'); location.replace(location.pathname + '?oddana&' + location.search.slice(1)); } // bez swiezo: karta spała i jej stan jest stary
  function ekranOddanej() {
    scena('<div class="plakat"><h1 style="font-size:4rem">Gra działa w innej karcie</h1><p>Naciśnij OK, żeby wróciła tutaj.</p></div>'); function wroc(e) { if (e.type === 'click' || e.keyCode === 13) location.replace(location.href.replace(/oddana&?/, '')); } addEventListener('keydown', wroc); addEventListener('click', wroc);
  }
  function snieg() { var d = new Date(), m = d.getMonth(), n = d.getDate(); return ust.snieg < 0 ? m === 11 && n > 5 || !m && n < 7 : !!ust.snieg; }
  function skaluj() { document.documentElement.style.fontSize = Math.min(innerWidth / 80, innerHeight / 45) * ust.obraz / 100 + 'px'; }
  var ramkaT; function ramka() { var e = $('#ramka'); e.className = 'on'; clearTimeout(ramkaT); ramkaT = setTimeout(function () { e.className = ''; }, 9000); } // po zmianie rozmiaru widać brzeg obrazu
  /* Pierwsze OK, Enter albo kliknięcie włącza dźwięk i pełny ekran. Napis mówi, czego jeszcze brakuje; w grze zostaje tylko mały, o dźwięku. */
  var pelnyJuz = /[?&]test\b/.test(location.search) ? 1 : 0, nieDa = 0; // nieDa: nieudane próby; po dwóch napis znika, bo ten telewizor pełnego ekranu nie umie
  function podpowiedz() { var d = ust.dzwiek && !document.body.classList.contains('dzwiek'), e = document.documentElement, p = !pelnyJuz && nieDa < 2 && !trwa && !!(e.requestFullscreen || e.webkitRequestFullscreen) && innerHeight < screen.height * 0.97; $('#audio').textContent = trwa ? 'Bez dźwięku: naciśnij OK albo Enter' : 'Naciśnij OK na pilocie albo Enter: ' + (d && p ? 'dźwięk i pełny ekran' : d ? 'dźwięk' : 'pełny ekran'); document.body.classList.toggle('podpowiedz', d || p); }
  function pelny() { var d = document.documentElement, f = d.requestFullscreen || d.webkitRequestFullscreen, o; if (pelnyJuz || !f || document.fullscreenElement || document.webkitFullscreenElement) return; try { o = f.call(d); if (o && o.catch) o.catch(function () {}); } catch (e) {} }
  /* Bez blokady wygaszacza (zwykłe http w domu, telewizory sprzed 2022) pod obrazem gry leci niemy filmik w kolorze tła: przy filmie ekran zwykle nie gaśnie. */
  var filmik = null; function film() {
    if (filmik) return; var c = document.createElement('canvas'), x = c.getContext('2d'), n = 0, s = $('#stol'), o; if (!c.captureStream) return; c.width = 64; c.height = 36; function maluj() { x.fillStyle = n++ % 2 ? '#14121c' : '#15131d'; x.fillRect(0, 0, 64, 36); } maluj(); setInterval(maluj, 1000);
    filmik = document.createElement('video'); filmik.id = 'filmik'; filmik.muted = true; filmik.setAttribute('muted', ''); filmik.setAttribute('playsinline', ''); try { filmik.srcObject = c.captureStream(1); s.insertBefore(filmik, s.firstChild); o = filmik.play(); if (o && o.catch) o.catch(function () {}); } catch (e) {}
  }
  function nieGasnij() { if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(film); else film(); }
  async function uruchom() {
    document.body.className = 'tv'; document.body.innerHTML = '<div id="stol"><canvas id="obraz"></canvas><main id="scena"></main><div id="audio"></div><div id="zasieg">Zgubiłem sieć. Łączę ponownie…</div><div id="oPauza"></div><div id="ramka"><b>Widzisz całą ramkę? Jeśli nie, zmniejsz obraz.</b></div></div>'; skaluj(); addEventListener('resize', skaluj); if (/[?&]oddana\b/.test(location.search)) return ekranOddanej(); await przejmij();
    var u = czytaj(UST, null); if (u) Object.keys(ust).forEach(function (k) { if (u[k] !== undefined && k !== 'boty') ust[k] = u[k]; }); Dzwiek.ustaw(ust); Scena3D.zima(snieg()); skaluj(); podpowiedz(); var z = czytaj(ZAPIS, null), swiezy = z && teraz() - z.ts < 3 * 3600e3; kod = swiezy ? z.kod : nowyKod(); baza = 'krzywo-' + kod; adresGry = location.origin + location.pathname.replace(/index\.html$/, '');
    if (Siec.lokalnie() && /^(localhost|127\.)/.test(location.hostname)) { try { var a = await (await fetch('/adres')).json(); if (!/[?&]test/.test(location.search)) adresGry = a.adres; } catch (e) {} }
    if (swiezy) { gracze = z.gracze.map(function (g) { g.ostatni = teraz(); g.widziane = {}; return g; }); if (z.boty >= 0) ust.boty = z.boty; if (z.trwa) rywale = z.rywale || []; }
    siec = new Siec.Polaczenie(function (ok) { polaczony = ok; document.body.classList.toggle('bezsieci', !ok); if (ok) gracze.forEach(function (g) { g.ostatni = Math.max(g.ostatni, teraz() - 6000); }); if (!trwa) poczekalnia(); }); siec.wejdz(baza, naWspolnym); gracze.forEach(function (g) { siec.wejdz(kanal(g), function (m) { naPrywatnym(g.pid, m); }); });
    if (swiezy && z.trwa && z.gracze.length) { trwa = true; scena('<div class="plakat"><h1>Wracamy do miasta</h1><p>Kasa jest bezpieczna.</p></div>'); naScene = function () { graj(z.zost || 1, false); }; } else poczekalnia(); budujMiasto();
    setInterval(function () { czuwajNad(); }, 1000); var stan = ''; setInterval(function () { var s = gracze.map(function (g) { return +jest(g); }).join('') + (szef() ? szef().pid : ''); if (!trwa && polaczony) { var stare = gracze.filter(function (g) { return teraz() - g.ostatni > 45000; }); if (stare.length) { stare.forEach(usun); return; } } if (s !== stan) { stan = s; if (trwa) slijWszystkim(); else poczekalnia(); } }, 1500);
    function odblokuj(e) { if (e) pelny(); if (Dzwiek.start() || Dzwiek.gra()) poOdblokowaniu(); else setTimeout(function () { if (Dzwiek.gra()) poOdblokowaniu(); }, 300); nieGasnij(); }
    function poOdblokowaniu() { if (document.body.classList.contains('dzwiek')) return; document.body.classList.add('dzwiek'); podpowiedz(); if (!trwa) poczekalnia(); else if (szef()) slij(szef()); }
    ['fullscreenerror', 'webkitfullscreenerror'].forEach(function (e) { document.addEventListener(e, function () { nieDa++; podpowiedz(); }); });
    ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (e) { document.addEventListener(e, function () { pelnyJuz = 1; podpowiedz(); }); }); addEventListener('resize', podpowiedz); // kto sam wyjdzie z pełnego ekranu, tego nie wciągamy z powrotem
    ['keydown', 'pointerdown', 'click'].forEach(function (e) { addEventListener(e, odblokuj); }); document.addEventListener('visibilitychange', function () { if (!document.hidden && Dzwiek.gra()) nieGasnij(); }); try { speechSynthesis.getVoices(); } catch (e) {} odblokuj();
    setInterval(function () { if (!trwa && Dzwiek.gra() && ust.dzwiek) { if (!Dzwiek.ktora()) Dzwiek.stacja(4); Dzwiek.radio(0.16, false); } }, 1000);
  }
  return { uruchom: uruchom, scena: scena, adres: krotki, $: $, daj1: daj1, doPada: doPada, nadaj: wyslij, przyjmij: naPrywatnym, zapisz: zapisz, kod: function () { return kod; }, pauza: function () { return !!pauza; }, pad: null, dawno: dawno, gracze: function () { return gracze.filter(function (g) { return !dawno(g.pid); }); }, rywale: function () { return rywale; }, ust: ust, get TEMPO() { return TEMPO; } };
})();
