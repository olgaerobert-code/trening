/* Telefon jako telefon: dzwonek i wibracje, karta połączenia, nieodebrane w menu, koło stacji radiowych i ciche dźwięki z głośnika.
   Kto i kiedy dzwoni, wie telewizor (js/rozmowy.js), tutaj tylko pokazujemy i gramy. Dźwięki powstają na żywo w WebAudio, bez plików. */
var Dzwonek = (function () {
  var c = null, wyj = null, probka = null, wl = czytaj('kg.dzwieki') !== '0', o = {}, H = {}, swiezy = 0;
  function czytaj(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function pisz(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function wibruj(x) { try { if (navigator.vibrate) navigator.vibrate(x); } catch (e) {} }
  function naPadzie() { return document.body.getAttribute('data-typ') === 'pad'; }

  /* ---------- dźwięk ---------- */
  function budz() { // przeglądarka pozwala grać dopiero po dotknięciu, a po powrocie do strony trzeba ją obudzić jeszcze raz
    var A = window.AudioContext || window.webkitAudioContext, k, d, i; if (!wl || !A) return;
    if (!c) { try { c = new A(); } catch (e) { return; } k = c.createDynamicsCompressor(); k.connect(c.destination); wyj = c.createGain(); wyj.gain.value = 0.9; wyj.connect(k); probka = c.createBuffer(1, c.sampleRate, c.sampleRate); d = probka.getChannelData(0); for (i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    if (c.state !== 'running' && !document.hidden) { k = c.resume(); if (k && k.catch) k.catch(function () {}); }
  }
  function gra() { return wl && !!c && c.state === 'running' && !document.hidden; }
  function ton(f, t, d, v, q) { // q: typ fali, do: końcowa wysokość, wyj: dokąd, trzyma: bez wybrzmiewania
    q = q || {}; var s = c.createOscillator(), g = c.createGain(); s.type = q.typ || 'triangle'; s.frequency.setValueAtTime(f, t); if (q.do) s.frequency.exponentialRampToValueAtTime(q.do, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.004); if (q.trzyma) g.gain.setValueAtTime(v, t + d * 0.85); g.gain.exponentialRampToValueAtTime(0.0006, t + d); s.connect(g); g.connect(q.wyj || wyj); s.start(t); s.stop(t + d + 0.02);
  }
  function szum(t, d, f, v, q) { var s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = probka; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q || 0.9; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0006, t + d); s.connect(b); b.connect(g); g.connect(wyj); s.start(t, Math.random() * 0.9); s.stop(t + d + 0.02); }
  /* Mają uzupełniać telewizor, a nie grać to samo: zamek stuka dopiero, gdy broń jest gotowa, a zarobek brzęczy w kieszeni chwilę po dźwięku kasy. */
  var D = {
    klik: function (t) { ton(1900, t, 0.016, 0.05, { typ: 'square' }); szum(t, 0.012, 3400, 0.07); },
    zamek: function (t) { szum(t, 0.03, 2700, 0.22); szum(t + 0.06, 0.03, 1500, 0.24); ton(250, t + 0.06, 0.04, 0.1, { typ: 'square', do: 130 }); },
    monety: function (t, ile) { var n = ile < 100 ? 1 : ile < 500 ? 2 : 4, i; for (i = 0; i < n; i++) { var s = t + 0.16 + i * 0.085, f = [2960, 3520, 2640, 3950][i]; ton(f, s, 0.2, 0.045, { typ: 'sine' }); ton(f * 1.52, s, 0.11, 0.022, { typ: 'sine' }); szum(s, 0.012, 5200, 0.05); } },
    /* krótkofalówka: trzask, dwa piski i zniekształcone „przyjąłem” */
    radiowoz: function (t) { szum(t, 0.05, 2300, 0.26); ton(1180, t + 0.06, 0.07, 0.07, { typ: 'square', trzyma: 1 }); ton(1480, t + 0.14, 0.07, 0.07, { typ: 'square', trzyma: 1 }); for (var i = 0; i < 5; i++) { szum(t + 0.26 + i * 0.075, 0.07, [900, 1500, 1150, 1900, 1000][i], 0.17, 3); ton([210, 250, 190, 230, 170][i], t + 0.26 + i * 0.075, 0.06, 0.035, { typ: 'sawtooth' }); } szum(t + 0.66, 0.16, 2600, 0.2); },
    wrzask: function (t, n) { for (var i = 0; i < Math.min(16, n || 8); i++) { var f = 430 + Math.random() * 330, s = t + i * 0.12; ton(f, s, 0.105, 0.13, { typ: 'sawtooth', do: f * (Math.random() < 0.5 ? 0.72 : 1.25) }); szum(s, 0.06, 1800 + Math.random() * 900, 0.12, 2); } }, // głos Kasi z drugiego końca pokoju
    wolny: function (t) { ton(425, t, 0.9, 0.09, { typ: 'sine', trzyma: 1 }); }, // sygnał oczekiwania na odbiór
    zajety: function (t) { for (var i = 0; i < 3; i++) ton(425, t + i * 0.36, 0.18, 0.07, { typ: 'sine', trzyma: 1 }); }
  }, ost = {};
  function graj(n, a, co) { var t = Date.now(); if (!gra() || t - (ost[n] || 0) < (co || 40)) return; ost[n] = t; D[n](c.currentTime + 0.006, a); }

  /* Własne melodyjki, dla każdego dzwoniącego inna. k: długość kroku w sekundach, ile: kroków w obiegu, n: [krok, numer MIDI, długość], b: przygrywka. */
  var MEL = {
    kasia: { k: 0.085, ile: 24, typ: 'square', g: 0.17, n: [[0, 88, 1], [1, 93, 1], [2, 88, 1], [3, 93, 1], [4, 88, 1], [5, 93, 1], [6, 95, 2], [9, 88, 1], [10, 93, 1], [11, 88, 1], [12, 93, 1], [13, 88, 1], [14, 93, 1], [15, 96, 2], [18, 95, 1], [19, 96, 1], [20, 95, 1], [21, 96, 1], [22, 100, 2]], b: [[0, 57], [3, 57], [6, 64], [9, 57], [12, 57], [15, 65], [18, 64], [21, 64]] },
    halina: { k: 0.165, ile: 24, typ: 'triangle', g: 0.3, n: [[0, 79, 2], [2, 84, 2], [4, 88, 2], [6, 86, 2], [8, 83, 2], [10, 79, 2], [12, 81, 1], [13, 83, 1], [14, 84, 2], [16, 86, 2], [18, 88, 5]], b: [[0, 60], [2, 67], [4, 67], [6, 55], [8, 65], [10, 65], [12, 62], [14, 65], [16, 65], [18, 60], [20, 67]] },
    zdzich: { k: 0.11, ile: 25, typ: 'sawtooth', g: 0.17, n: [[0, 76, 2], [2, 76, 2], [4, 83, 2], [6, 81, 2], [8, 79, 2], [10, 81, 2], [12, 76, 2], [14, 76, 2], [16, 83, 2], [18, 81, 2], [20, 79, 2], [22, 74, 3]], b: [[0, 52], [4, 52], [8, 55], [12, 52], [16, 52], [20, 50]] },
    mietek: { k: 0.12, ile: 21, typ: 'square', g: 0.13, n: [[0, 86, 2], [2, 87, 1], [3, 90, 1], [4, 91, 2], [6, 90, 1], [7, 87, 1], [8, 86, 2], [10, 84, 1], [11, 86, 1], [12, 87, 1], [13, 86, 1], [14, 84, 1], [15, 82, 1], [16, 81, 4]], b: [[0, 62], [3, 62], [4, 69], [8, 62], [11, 62], [12, 67], [16, 69]] },
    siwy: { k: 0.105, ile: 20, typ: 'square', g: 0.13, n: [[0, 84, 2], [3, 87, 2], [5, 89, 1], [6, 91, 3], [9, 89, 1], [10, 87, 2], [12, 84, 2], [14, 82, 2], [16, 84, 4]], b: [[0, 60], [3, 60], [6, 63], [10, 65], [14, 58], [16, 60]] }
  };
  var petla = 0, linia = null, obieg = 0;
  function hz(n) { return 440 * Math.pow(2, (n - 69) / 12); }
  function dzwon(kto) { // jeden obieg melodyjki z wibracją, potem oddech
    var m = MEL[kto] || MEL.halina, dl = m.k * m.ile, w = [], s; for (s = 0; s < dl; s += 1.5) w.push(340, 130, 340, 690); wibruj(w.slice(0, -1));
    if (gra()) { var t = c.currentTime + 0.03, v = obieg ? 1 : 0.65; linia = c.createGain(); linia.gain.value = v; linia.connect(wyj); m.n.forEach(function (q) { ton(hz(q[1]), t + q[0] * m.k, q[2] * m.k * 1.25, m.g, { typ: m.typ, wyj: linia }); }); m.b.forEach(function (q) { ton(hz(q[1]), t + q[0] * m.k, m.k * 1.7, 0.11, { wyj: linia }); }); }
    obieg++; petla = setTimeout(function () { dzwon(kto); }, dl * 1000 + 650);
  }
  function sygnal() { graj('wolny'); petla = setTimeout(sygnal, 2600); }
  function cicho() { if (!petla) return; clearTimeout(petla); petla = 0; obieg = 0; wibruj(0); if (linia && c) { linia.gain.setTargetAtTime(0.0001, c.currentTime, 0.012); linia = null; } }

  /* ---------- karta połączenia ---------- */
  var el = null, nr = 0, stan = 0, wyslane = '', ukryte = 0, pokazane = 0, klawisz = null;
  function svg(d) { return '<svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">' + d + '</svg>'; }
  var SLUCH = '<path d="M5 31c-1-10 8-16 19-16s20 6 19 16c0 2-1 3-3 3l-8-2c-1 0-2-1-2-3v-5c-4-1-8-1-12 0v5c0 2-1 3-2 3l-8 2c-2 0-3-1-3-3z"', ODBIERZ = svg(SLUCH + ' transform="rotate(-135 24 24)"/>'), ROZLACZ = svg(SLUCH + '/>');
  function guz(co, ik, t) { return '<button data-t="' + co + '" class="' + co + '">' + ik + '<span>' + t + '</span></button>'; }
  function rysuj(p) {
    if (!el) {
      el = document.createElement('div'); el.id = 'tel'; el.setAttribute('role', 'alertdialog'); document.body.appendChild(el);
      /* click nie przychodzi, gdy drugi kciuk trzyma gaz, więc liczymy palce sami; karta wyskakuje znienacka, więc przez chwilę nie słucha */
      el.addEventListener('pointerdown', function (e) { e.preventDefault(); var b = e.target.closest('button'); if (!b || klawisz || Date.now() - pokazane < 350) return; klawisz = { p: e.pointerId, b: b }; b.classList.add('wc'); try { b.setPointerCapture(e.pointerId); } catch (z) {} });
      ['pointerup', 'pointercancel'].forEach(function (n) { el.addEventListener(n, function (e) { var k = klawisz, r; if (!k || k.p !== e.pointerId) return; klawisz = null; k.b.classList.remove('wc'); r = k.b.getBoundingClientRect(); if (n === 'pointerup' && e.clientX > r.left - 12 && e.clientX < r.right + 12 && e.clientY > r.top - 12 && e.clientY < r.bottom + 12) polecenie(k.b.getAttribute('data-t')); }); });
    }
    klawisz = null; el.className = 'on tel' + stan + (p[1] === 'kasia' ? ' krzyk' : ''); el.setAttribute('aria-label', (stan === 1 ? 'Dzwoni ' : 'Rozmowa: ') + p[2]);
    el.innerHTML = '<i class="pl">' + Postacie.rysuj(p[1], stan === 2 ? 'radosc' : '') + '</i><p><b>' + Rdzen.esc(p[2]) + '</b><span>' + (stan === 1 ? p[1] === 'kasia' ? 'odbiera się samo' : 'dzwoni' : stan === 3 ? 'łączę' : '0:00') + '</span></p>' + (stan === 1 ? guz('odrzuc', ROZLACZ, 'Odrzuć') + (p[1] === 'kasia' ? '' : guz('odbierz', ODBIERZ, 'Odbierz')) : guz('rozlacz', ROZLACZ, 'Rozłącz'));
  }
  function schowaj() { cicho(); stan = 0; if (el) { el.className = ''; el.innerHTML = ''; } klawisz = null; }
  function polecenie(co) {
    if (!nr || wyslane === nr + co) return; wyslane = nr + co; graj('klik'); wibruj(12); if (o.pewne) o.pewne('tel', { co: co, n: nr });
    if (co === 'odbierz') { cicho(); wibruj(18); el.classList.add('czeka'); el.querySelector('p span').textContent = 'łączę'; } else { ukryte = nr; schowaj(); if (co === 'rozlacz') graj('zajety'); }
  }
  function polaczenie(p) { // p: [numer, kto, imię, stan, sekundy w tym stanie] albo 0
    var n = p ? p[0] : 0, s = p ? p[3] : 0, bylo = stan; if (n && n === ukryte) return;
    if (n !== nr || s !== stan) { nr = n; if (!s) { schowaj(); if (bylo === 2) graj('zajety'); return; } cicho(); stan = s; if (!bylo) pokazane = Date.now(); rysuj(p); if (s === 1) dzwon(p[1]); else if (s === 3) sygnal(); }
    if (s === 2) el.querySelector('p span').textContent = Math.floor(p[4] / 60) + ':' + ('0' + p[4] % 60).slice(-2);
  }
  /* bez wiadomości z TV (pauza, zerwana sieć, koniec gry) telefon sam milknie, a po powrocie dzwoni dalej */
  setInterval(function () {
    if (!stan) return; if (!naPadzie()) { schowaj(); nr = 0; return; } if (Date.now() - swiezy > 3300 || document.hidden || document.body.classList.contains('pauza')) cicho();
    else if (!petla && !el.classList.contains('czeka')) { if (stan === 1) dzwon(H.tel[1]); else if (stan === 3) sygnal(); }
  }, 400);

  /* ---------- to, co przyszło z telewizora ---------- */
  function hud(m, z) {
    H = m; swiezy = Date.now(); polaczenie(m.tel || 0); if (kolo && !m.f) zamknij();
    var n = (m.nie || []).length, b = document.querySelector('#menu'); if (b && b.getAttribute('data-n') !== String(n)) b.setAttribute('data-n', n);
    if (!z || z.t !== 'hud') return; if (m.g > z.g) graj('radiowoz', 0, 1500); if (m.zw > z.zw) graj('monety', m.zw - z.zw, 900); if (z.l && !m.l && z.b === m.b && m.mg > 0) graj('zamek', 0, 300);
  }
  function menu() { var n = H.nie || []; return n.length ? '<div class="nieo"><b>Nieodebrane</b>' + n.map(function (q) { return '<button data-c="tel:' + q[0] + '"><i class="pl">' + Postacie.rysuj(q[0]) + '</i><span>' + Rdzen.esc(q[1]) + '<small>oddzwoń</small></span>' + ODBIERZ + '</button>'; }).join('') + '</div>' : ''; }
  function wlacznik() { return '<button data-c="dzwieki">Dźwięki telefonu: ' + (wl ? 'włączone' : 'wyłączone') + '</button>'; }
  function zMenu(q) { // prawda, jeśli to był nasz przycisk
    if (/^tel:/.test(q)) { if (o.pewne) o.pewne('tel', { co: 'oddzwon', kto: q.slice(4) }); return true; }
    if (q !== 'dzwieki') return false; wl = !wl; pisz('kg.dzwieki', wl ? '1' : '0'); if (wl) { budz(); setTimeout(function () { graj('klik'); }, 60); } else if (linia) { linia.gain.setTargetAtTime(0.0001, c.currentTime, 0.012); linia = null; } return true;
  }

  /* ---------- koło stacji: krótkie dotknięcie bierze następną, przytrzymanie otwiera wybór, jak przy broni ---------- */
  var kolo = null, palec = null, kT = 0, wyb = null, x0 = 0, y0 = 0, rusz = false;
  var ZNAK = [Ikony.guzik('iks'), Ikony.guzik('radio'), svg('<path d="M23 3h2v7h-2z"/><path fill-rule="evenodd" d="M24 9a17 17 0 1 1 0 34 17 17 0 0 1 0-34zm-3 4c-5 1-9 4-11 9h8c0-4 1-7 3-9zm6 0c2 2 3 5 3 9h8c-2-5-6-8-11-9zm-3 1c-2 2-3 5-3 8h6c0-3-1-6-3-8zM9 25c0 3 0 4 1 6h8l-.300-6zm12 0l.300 6h5.400l.300-6zm9 0l-.300 6H38c1-2 1-3 1-6zM12 34c2 3 5 5 9 6-1-2-2-4-2.500-6zm9.600 0c.6 2.500 1.400 4.500 2.400 6 1-1.500 1.800-3.500 2.400-6zm7.900 0c-.5 2-1.500 4-2.500 6 4-1 7-3 9-6z"/>'), svg('<path d="M29 3L9 27h11l-4 18 23-27H26z"/>'), svg('<path d="M20 4a15 15 0 1 0 18 19A13 13 0 0 1 20 4z"/><path d="M5 40c5-4 9-4 13 0s9 4 13 0 8-4 12 0" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>')];
  function zaznacz(e) { var q = document.elementFromPoint(e.clientX, e.clientY), b = q && q.closest && q.closest('#kolo.stacje button'); if (b === wyb) return; if (wyb) wyb.classList.remove('wc'); wyb = b; if (b) { b.classList.add('wc'); wibruj(6); } }
  function zamknij(b) { if (b && o.pewne) { o.pewne('stacja', +b.getAttribute('data-s')); wibruj(15); graj('klik'); } if (kolo) { kolo.remove(); if (o.kolo) o.kolo(false); } kolo = wyb = null; }
  function otworz() {
    var l = o.stacje || []; if (l.length < 2 || !H.f) return; kolo = document.createElement('div'); kolo.id = 'kolo'; kolo.className = 'stacje';
    kolo.innerHTML = '<div>' + l.map(function (s, i) { var a = i / l.length * 6.283 - 1.571; return '<button data-s="' + i + '" class="' + (i === H.sta ? 'ma' : '') + '" style="--x:' + Math.cos(a).toFixed(3) + ';--y:' + Math.sin(a).toFixed(3) + '">' + (ZNAK[i] || ZNAK[1]) + '<span>' + (i ? Rdzen.esc(s[0]) : 'Wyłącz radio') + '</span>' + (i && s[1] ? '<small>' + Rdzen.esc(s[1]) + '</small>' : '') + '</button>'; }).join('') + '<p>Radio</p></div>';
    document.querySelector('.pad').appendChild(kolo); wibruj(20); if (o.kolo) o.kolo(true); kolo.addEventListener('pointerdown', function (e) { e.preventDefault(); if (palec !== null) return; zamknij(e.target.closest('button')); });
  }
  function przycisk(b) {
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); if (palec !== null) return; palec = e.pointerId; x0 = e.clientX; y0 = e.clientY; rusz = false; try { b.setPointerCapture(palec); } catch (z) {} b.classList.add('wc'); wibruj(8); kT = setTimeout(function () { kT = 0; otworz(); }, 280); });
    b.addEventListener('pointermove', function (e) { if (e.pointerId !== palec || !kolo) return; e.preventDefault(); if (!rusz && Math.hypot(e.clientX - x0, e.clientY - y0) < 28) return; rusz = true; zaznacz(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { b.addEventListener(n, function (e) { if (e.pointerId !== palec) return; palec = null; b.classList.remove('wc'); if (kT) { clearTimeout(kT); kT = 0; if (n === 'pointerup' && o.dalej) o.dalej(); } else if (kolo && wyb) zamknij(wyb); }); });
  }

  /* Nowy pad. q: { stacje: [[nazwa, opis]], pewne(co, v): polecenie do TV, dalej(): następna stacja, kolo(tak): czy koło jest otwarte } */
  function pad(q) { o = q; H = {}; nr = 0; ukryte = 0; wyslane = 0; schowaj(); zamknij(); palec = null; var b = document.querySelector('#bO'); if (b) przycisk(b); }

  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(function (n) { document.addEventListener(n, budz, true); });
  document.addEventListener('pointerdown', function (e) { var b = e.target.closest && e.target.closest('button'); if (b && !b.disabled && !/^b[GBRFHJ]$/.test(b.id) && b.parentNode !== el) graj('klik'); }, true); // pedały, ręczny, atak, klakson i skok milczą, bo wciska się je co chwilę
  document.addEventListener('visibilitychange', function () { if (document.hidden) { cicho(); if (c && c.state === 'running') c.suspend(); } else if (c) budz(); });
  return { pad: pad, hud: hud, menu: menu, wlacznik: wlacznik, zMenu: zMenu, graj: graj, stan: function () { return { karta: stan, dzwoni: !!petla, dzwieki: wl, audio: c ? c.state : '' }; } };
})();
