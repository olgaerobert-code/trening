/* Wszystkie dźwięki i muzyka powstają na żywo w WebAudio, bez plików. Cztery własne stacje radiowe układa sekwencer. */
var Dzwiek = (function () {
  var c = null, glowny, muz, filtr, dyst, echo, glosnosc = 1, probka = null, szum1 = null;
  function hz(n) { return 440 * Math.pow(2, (n - 69) / 12); } // numer MIDI → Hz
  function start() {
    var A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
    if (!c) {
      c = new A(); var k = c.createDynamicsCompressor(); k.connect(c.destination); glowny = c.createGain(); glowny.gain.value = glosnosc; glowny.connect(k);
      filtr = c.createBiquadFilter(); filtr.type = 'lowpass'; filtr.frequency.value = 9000; filtr.connect(glowny); muz = c.createGain(); muz.gain.value = 0; muz.connect(filtr);
      dyst = c.createWaveShaper(); var w = new Float32Array(512), i; for (i = 0; i < 512; i++) { var x = i / 256 - 1; w[i] = Math.tanh(x * 7) * 0.8; } dyst.curve = w; var fd = c.createBiquadFilter(); fd.type = 'lowpass'; fd.frequency.value = 3200; dyst.connect(fd); fd.connect(muz);
      echo = c.createDelay(1); echo.delayTime.value = 0.28; var z = c.createGain(); z.gain.value = 0.34; echo.connect(z); z.connect(echo); z.connect(muz);
      szum1 = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); probka = szum1.getChannelData(0); for (i = 0; i < probka.length; i++) probka[i] = Math.random() * 2 - 1;
    }
    if (c.state === 'suspended') c.resume(); return c.state === 'running';
  }
  function gra() { return !!c && c.state === 'running'; }
  function T() { return c ? c.currentTime + 0.01 : 0; }
  function ton(f, t, d, o) {
    if (!gra()) return; o = o || {}; var s = c.createOscillator(), g = c.createGain(), v = o.g === undefined ? 0.2 : o.g; if (v < 0.002) return;
    s.type = o.typ || 'triangle'; s.frequency.setValueAtTime(f, t); if (o.do) s.frequency.exponentialRampToValueAtTime(o.do, t + d); if (o.stroj) s.detune.value = o.stroj;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.atak || 0.006)); if (o.trzyma) g.gain.setValueAtTime(v, t + d * 0.7); g.gain.exponentialRampToValueAtTime(0.0008, t + d); s.connect(g); g.connect(o.wyj || glowny); if (o.echo) g.connect(echo); s.start(t); s.stop(t + d + 0.03);
  }
  function szum(t, d, f, v, wyj, q, typ) {
    if (!gra() || v < 0.002) return; var s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = szum1; s.loop = true; b.type = typ || 'bandpass'; b.frequency.value = f; b.Q.value = q || 0.8;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d); s.connect(b); b.connect(g); g.connect(wyj || glowny); s.start(t, Math.random()); s.stop(t + d + 0.02);
  }
  function los(a, b) { return a + Math.random() * (b - a); }
  /* v = głośność zależna od odległości, a = dodatek (np. rodzaj broni) */
  var S = {
    klik: function () { ton(900, T(), 0.05, { g: 0.08, typ: 'square' }); }, wejscie: function () { var t = T(); [60, 63, 67, 72].forEach(function (n, i) { ton(hz(n), t + i * 0.06, 0.3, { g: 0.12, typ: 'sawtooth' }); }); szum(t, 0.3, 6000, 0.06); },
    start: function () { var t = T(); szum(t, 1.2, 200, 0.5); ton(60, t, 1.4, { g: 0.34, do: 34, typ: 'sine' }); [48, 55, 60, 63, 67].forEach(function (n, i) { ton(hz(n), t + 0.05, 1.8, { g: 0.09, typ: 'sawtooth', stroj: i * 5 - 10 }); }); },
    zaliczona: function () { var t = T(); [[48, 0], [55, 0], [60, 0], [64, 0], [53, 0.5], [57, 0.5], [60, 0.5], [65, 0.5], [55, 1], [59, 1], [62, 1], [67, 1], [60, 1.5], [64, 1.5], [67, 1.5], [72, 1.5]].forEach(function (x) { ton(hz(x[0]), t + x[1], x[1] > 1.4 ? 2.2 : 0.55, { typ: 'sawtooth', g: 0.075, trzyma: 1 }); }); [0, 0.5, 1, 1.5].forEach(function (d) { szum(t + d, 0.25, 180, 0.5); szum(t + d, 0.5, 6500, 0.1); }); },
    porazka: function () { var t = T(); [58, 57, 56, 51].forEach(function (n, i) { ton(hz(n), t + i * 0.34, i === 3 ? 1.6 : 0.4, { typ: 'sawtooth', g: 0.08 }); ton(hz(n - 12), t + i * 0.34, i === 3 ? 1.6 : 0.4, { typ: 'square', g: 0.05 }); }); },
    wrzask: function (v, n) { var t = T(); for (var i = 0; i < Math.min(26, n || 3); i++) { var f = los(420, 780), s = t + i * 0.125; ton(f, s, 0.115, { typ: 'sawtooth', g: 0.085 * v, do: f * (Math.random() < 0.5 ? 0.7 : 1.28) }); ton(f * 2.02, s, 0.09, { typ: 'square', g: 0.022 * v }); szum(s, 0.07, los(1700, 2900), 0.1 * v); } },
    gong: function () { var t = T(); [43, 50, 55].forEach(function (n) { ton(hz(n), t, 1.3, { g: 0.12, typ: 'sawtooth' }); }); szum(t, 0.6, 5200, 0.12); }, kwestia: function () { ton(1500, T(), 0.03, { g: 0.03, typ: 'square' }); ton(1900, T() + 0.05, 0.03, { g: 0.03, typ: 'square' }); },
    stuk: function (v) { szum(T(), 0.18, 240, 0.6 * v); szum(T(), 0.28, 2600, 0.25 * v); ton(110, T(), 0.16, { g: 0.24 * v, do: 45 }); }, bum: function (v) { var t = T(); szum(t, 1.5, 120, 1.1 * v, null, 0.5); szum(t, 0.5, 800, 0.5 * v); ton(80, t, 0.9, { g: 0.6 * v, typ: 'sine', do: 24 }); szum(t + 0.1, 1.8, 420, 0.2 * v); },
    chlup: function (v) { ton(460, T(), 0.2, { typ: 'sine', g: 0.16 * v, do: 110 }); szum(T() + 0.03, 0.6, 1000, 0.32 * v); }, klap: function (v) { szum(T(), 0.08, 1100, 0.5 * v); ton(170, T(), 0.08, { g: 0.2 * v, do: 80 }); }, oj: function (v) { var f = los(140, 330); ton(f, T(), 0.24, { typ: 'sawtooth', g: 0.07 * v, do: f * 0.62, atak: 0.03 }); ton(f * 2.5, T(), 0.2, { g: 0.05 * v, do: f * 1.6, atak: 0.03 }); },
    brzek: function (v) { szum(T(), 0.14, 4200, 0.22 * v); for (var i = 0; i < 3; i++) ton(los(1700, 3600), T() + i * 0.03, 0.12, { g: 0.05 * v }); }, klakson: function (v) { [415, 523].forEach(function (f) { ton(f, T(), 0.3, { typ: 'square', g: 0.05 * v, trzyma: 1 }); }); }, klaksonB: function (v) { [147, 185].forEach(function (f) { ton(f, T(), 0.5, { typ: 'sawtooth', g: 0.1 * v, trzyma: 1 }); }); }, hej: function (v) { ton(210, T(), 0.2, { typ: 'sawtooth', g: 0.08 * v, do: 360 }); },
    moneta: function (v) { ton(1319, T(), 0.06, { typ: 'square', g: 0.065 * v }); ton(1760, T() + 0.05, 0.14, { typ: 'square', g: 0.065 * v }); }, kasa: function (v) { szum(T(), 0.07, 5200, 0.18 * v); szum(T() + 0.09, 0.05, 3000, 0.14 * v); ton(2093, T() + 0.12, 0.5, { g: 0.1 * v }); ton(2637, T() + 0.15, 0.5, { g: 0.07 * v }); }, punkt: function (v) { ton(660, T(), 0.08, { g: 0.12 * v, typ: 'square' }); ton(990, T() + 0.07, 0.2, { g: 0.12 * v, typ: 'square' }); },
    gwiazdka: function (v) { for (var i = 0; i < 2; i++) { ton(620, T() + i * 0.44, 0.22, { typ: 'square', g: 0.075 * v, do: 880 }); ton(880, T() + i * 0.44 + 0.22, 0.22, { typ: 'square', g: 0.075 * v, do: 620 }); } }, mandat: function (v) { szum(T(), 0.12, 3000, 0.3 * v); ton(196, T() + 0.1, 0.9, { typ: 'sawtooth', g: 0.09 * v, do: 98 }); ton(208, T() + 0.1, 0.9, { typ: 'sawtooth', g: 0.07 * v, do: 104 }); },
    syk: function (v) { szum(T(), 0.9, 5600, 0.16 * v); }, drzwi: function (v, f) { var t = T(); if (f !== 2) { szum(t, 0.03, 2100, 0.24 * v); szum(t + 0.02, 0.07, 380, 0.5 * v); } if (f !== 1) { if (f !== 2) t += 0.14; szum(t, 0.1, 210, 0.85 * v); szum(t, 0.04, 1300, 0.3 * v); ton(92, t, 0.13, { g: 0.28 * v, do: 46 }); } }, // f: 1 otwarcie, 2 trzask, bez f jedno po drugim
    rzut: function (v) { szum(T(), 0.18, 1500, 0.14 * v); }, hop: function (v) { ton(180, T(), 0.12, { g: 0.08 * v, do: 320 }); }, alarm: function (v) { for (var i = 0; i < 9; i++) { ton(2093, T() + i * 0.075, 0.07, { g: 0.05 * v, typ: 'square' }); ton(2794, T() + i * 0.075, 0.05, { g: 0.035 * v }); } }, dzwonek: function () { for (var i = 0; i < 2; i++) [1318, 1568].forEach(function (f, j) { ton(f, T() + i * 0.42 + j * 0.07, 0.12, { g: 0.05, typ: 'square' }); }); },
    przeladuj: function (v, d) { var t = T(), k = d || 1; szum(t + 0.08, 0.05, 1900, 0.3 * v); ton(240, t + 0.08, 0.05, { g: 0.1 * v, do: 120, typ: 'square' }); szum(t + k * 0.55, 0.06, 1300, 0.34 * v); szum(t + k * 0.82, 0.05, 2600, 0.34 * v); ton(340, t + k * 0.84, 0.05, { g: 0.12 * v, do: 160, typ: 'square' }); }, traf: function (v) { ton(1250, T(), 0.045, { g: 0.12 * v, typ: 'square', do: 900 }); }, padl: function (v) { ton(880, T(), 0.06, { g: 0.13 * v, typ: 'square' }); ton(1320, T() + 0.06, 0.12, { g: 0.13 * v, typ: 'square' }); },
    strzal: function (v, b) { var t = T(); if (b === 'zupa') { szum(t, 0.18, 1500, 0.14 * v); return; } if (b === 'mlynek') { szum(t, 0.06, 1100, 0.42 * v); ton(170, t, 0.05, { g: 0.2 * v, do: 70, typ: 'square' }); return; } if (b === 'wiatr') { szum(t, 0.3, 1900, 0.7 * v); szum(t + 0.05, 0.6, 420, 0.32 * v); ton(520, t, 0.12, { g: 0.26 * v, do: 60, typ: 'square' }); szum(t + 0.55, 0.05, 2600, 0.16 * v); szum(t + 0.75, 0.05, 1700, 0.16 * v); return; } if (b === 'sikawka') { szum(t, 0.07, 2300, 0.13 * v); return; } if (b === 'groch') { szum(t, 0.22, 700, 0.75 * v); ton(150, t, 0.16, { g: 0.35 * v, do: 50 }); szum(t + 0.26, 0.05, 2600, 0.14 * v); return; } if (b === 'fajer') { szum(t, 0.7, 2400, 0.35 * v); ton(500, t, 0.6, { typ: 'sawtooth', g: 0.06 * v, do: 1500 }); return; } szum(t, 0.09, 1500, 0.55 * v); ton(420, t, 0.07, { g: 0.24 * v, do: 120, typ: 'square' }); },
    /* dzwony z wieży: składowe tonu gasną każda w swoim tempie. n: ile uderzeń zegara; bez n bije kilka dzwonów naraz */
    dzwony: function (v, n) {
      var t = T(), i; function dzwon(f, t0, g, ile) { [[0.5, 0.45, 4.6], [1, 0.8, 3.6], [1.2, 0.5, 2.8], [2, 0.55, 2.2], [1.5, 0.26, 2], [2.67, 0.2, 1.2], [4.1, 0.1, 0.6]].slice(0, ile).forEach(function (q) { ton(f * q[0], t0, q[2], { typ: 'sine', g: 0.12 * v * g * q[1], atak: 0.004 }); }); szum(t0, 0.05, f * 7, 0.07 * v * g); }
      if (n) { for (i = 0; i < n; i++) dzwon(196, t + i * 1.5, 0.8, 7); return; } for (i = 0; i < 4; i++) dzwon(131, t + i * 1.62, 1, 7); for (i = 0; i < 5; i++) dzwon(196, t + 0.5 + i * 1.27, 0.7, 5); for (i = 0; i < 6; i++) dzwon(247, t + 0.9 + i * 1.03, 0.45, 4);
    },
    aparat: function (v) { szum(T(), 0.03, 3800, 0.34 * v); szum(T() + 0.08, 0.05, 2300, 0.28 * v); },
    /* porażka: osunięcie na ziemię albo zatrzask kajdanek, a potem niskie uderzenie pod spadającym napisem */
    padam: function (v) { var t = T(); szum(t, 0.13, 260, 0.7 * v); ton(120, t, 0.2, { g: 0.3 * v, do: 44 }); szum(t + 0.2, 0.16, 180, 0.5 * v); }, kajdanki: function (v) { var t = T(), i; for (i = 0; i < 5; i++) szum(t + i * 0.028, 0.018, 3300 + i * 260, 0.3 * v); szum(t + 0.16, 0.06, 2300, 0.42 * v); ton(1480, t + 0.16, 0.12, { typ: 'square', g: 0.035 * v, do: 1250 }); for (i = 0; i < 4; i++) szum(t + 0.36 + i * 0.028, 0.018, 3500 + i * 260, 0.26 * v); szum(t + 0.49, 0.06, 2100, 0.4 * v); },
    wpadka: function (v) { var t = T(); szum(t, 0.2, 170, 1.1 * v); szum(t, 1.8, 90, 0.9 * v, null, 0.6); ton(118, t, 0.5, { typ: 'sine', g: 0.55 * v, do: 40 }); ton(55, t, 2.2, { typ: 'sine', g: 0.36 * v, do: 36 }); [45, 46, 57].forEach(function (n, i) { ton(hz(n), t + 0.02, 2, { g: 0.09 * v, stroj: i * 7 - 7, echo: 1 }); }); },
    ladunek: function (v) { szum(T(), 0.05, 2200, 0.16 * v); szum(T() + 0.1, 0.06, 1500, 0.2 * v); }, ulotki: function () { for (var i = 0; i < 7; i++) szum(T() + i * 0.05, 0.05, 3600, 0.09); }
  };

  /* ---------- radio ---------- */
  var STACJE = [
    { n: 'Radio wyłączone', op: '' }, { n: 'Radio Blok', op: 'hip-hop spod trzepaka', bpm: 88, sw: 0.24, dj: ['Radio Blok. Tunel przy Skarpowej zamknięty od lat, podobno nic za nim nie ma. To kto tam wieczorem dzwoni?', 'Radio Blok. Mówi Siwy. Jak stoisz w korku, to znaczy, że sam jesteś korkiem.', 'Tu Siwy z Radia Blok. Pozdrawiamy klatkę numer trzy. Winda dalej nie działa.', 'Radio Blok. Pogoda: będzie. Szczegóły po fakcie.', 'Zaginął krasnal ogrodowy. Właściciel płacze. Podobno w mieście jest ich trzydzieści.'] },
    { n: 'Disco Krzywa', op: 'wesele trwa', bpm: 128, sw: 0, dj: ['Disco Krzywa! Kto nie klaszcze, ten sprząta salę!', 'Disco Krzywa. Tę piosenkę dedykuje Zdzich dla czerwonej beemki. Oddaj ją, jeśli to słyszysz.', 'Oczepiny o północy, kapusta o pierwszej. Disco Krzywa.'] },
    { n: 'Metal-Huta FM', op: 'głośniej niż piec', bpm: 150, sw: 0, dj: ['Metal Huta FM. Zmiana druga, wzmacniacz pierwszy.', 'Uwaga, hałas. A nie, to nasza muzyka. Metal Huta FM.', 'Metal Huta. Zakładasz kask albo wychodzisz.'] },
    { n: 'Fala Nocna', op: 'neon i deszcz', bpm: 104, sw: 0, dj: ['Fala Nocna. Miasto śpi. Ty najwyraźniej nie.', 'Fala Nocna. Jest późno, a światła zmieniają się tylko dla ciebie.', 'Tu Fala Nocna. Zwolnij. Albo nie. To twój kaszlak.'] }
  ];
  var st = 0, petla = null, naDj = null, nut = 0, kiedy = 0, U = null, mowaT = 0, graj_ = false, cichoDo = 0;
  function akord(t, q) { return t.map(function (n) { return n + q; }); }
  function motyw(skala, gest, dl) { var i = Math.floor(los(2, skala.length - 2)), m = []; for (var k = 0; k < (dl || 16); k++) { if (Math.random() < gest * (k % 4 === 0 ? 1.5 : k % 2 ? 0.55 : 1)) { i = Math.max(0, Math.min(skala.length - 1, i + Math.floor(los(-2, 3)))); m.push(skala[i]); } else m.push(null); } return m; }
  function stopa(t, v) { ton(150, t, 0.17, { typ: 'sine', g: v, do: 42, wyj: muz }); szum(t, 0.02, 2400, v * 0.25, muz); }
  function nowyUtwor() {
    var b = Math.floor(los(-3, 4)), pr; if (st === 1) pr = [[0, 3, 7, 10], [-4, 0, 3, 8], [-2, 2, 5, 9], [-5, -1, 2, 7]]; else if (st === 2) pr = [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]]; else if (st === 3) pr = [[0], [0], [3], [-2]]; else pr = [[0, 3, 7, 14], [-4, 0, 3, 10], [3, 7, 10, 17], [-2, 2, 5, 12]];
    var pent = [60, 63, 65, 67, 70, 72, 75, 77].map(function (n) { return n + b; }), dur = [67, 68, 70, 72, 74, 75, 77, 79, 80, 82].map(function (n) { return n + b; }); U = { b: b, pr: pr, m1: motyw(st === 2 ? dur : pent, st === 2 ? 0.62 : 0.34), m2: motyw(st === 2 ? dur : pent, st === 2 ? 0.7 : 0.42), bas: motyw([0, 0, 0, 7, 10, 12], 0.5), dl: 48 }; nut = 0;
  }
  function krok16(k, t, s) {
    var i = k % 16, takt = Math.floor(k / 16), cz = Math.floor(takt / 8) % 4, a = akord(U.pr[takt % 4], U.b), wstep = takt < 2, przerwa = cz === 2 && takt % 8 < 4, m = (cz === 1 || cz === 3 ? U.m2 : U.m1), konc = takt % 8 === 7;
    if (st === 1) {
      if (!przerwa && (i === 0 || i === 7 || i === 10)) stopa(t, 0.85); if (i === 4 || i === 12) { szum(t, 0.17, 1700, 0.5, muz); szum(t, 0.1, 5200, 0.2, muz); } if (!wstep && (i % 2 === 0 || (konc && i > 11))) szum(t, i === 14 ? 0.13 : 0.03, 8500, i % 4 ? 0.13 : 0.2, muz);
      if (i === 0 || i === 6) a.forEach(function (n, j) { ton(hz(n + 60), t + j * 0.012, i ? 0.5 : 1.1, { g: 0.07, wyj: muz, typ: 'triangle', echo: 1 }); }); if (!wstep && U.bas[i] !== null) ton(hz(a[0] + 36 + U.bas[i] % 12), t, s * 2.2, { typ: 'sine', g: 0.5, wyj: muz }); if (cz > 0 && !przerwa && m[i] !== null) ton(hz(m[i] + 12), t, 0.22, { typ: 'square', g: 0.03, wyj: muz, echo: 1 });
    } else if (st === 2) {
      if (!przerwa && i % 4 === 0) stopa(t, 0.8); if (!wstep && i % 8 === 4) szum(t, 0.14, 2100, 0.36, muz); if (i % 4 === 2) { szum(t, 0.07, 9000, 0.22, muz); ton(hz(a[0] + 36), t, 0.13, { typ: 'sawtooth', g: 0.26, wyj: muz }); ton(hz(a[0] + 48), t, 0.13, { typ: 'square', g: 0.06, wyj: muz }); }
      if (i % 4 === 2 || i % 8 === 7) a.forEach(function (n) { ton(hz(n + 60), t, 0.11, { typ: 'sawtooth', g: 0.05, wyj: muz }); }); if (!wstep && m[i] !== null) { var n1 = m[i] + (takt % 4 === 3 ? 0 : 0); ton(hz(n1), t, 0.2, { typ: 'sawtooth', g: 0.085, wyj: muz, echo: 1, stroj: 7 }); ton(hz(n1 + 12), t, 0.16, { typ: 'square', g: 0.03, wyj: muz, stroj: -6 }); } if (konc && i >= 12) szum(t, 0.09, 1900, 0.14 + (i - 12) * 0.06, muz);
    } else if (st === 3) {
      if (!przerwa && (i % 4 === 0 || (cz === 1 && i % 2 === 0) || i === 10)) stopa(t, 0.8); if (i === 4 || i === 12) { szum(t, 0.16, 1500, 0.6, muz); ton(190, t, 0.1, { g: 0.24, do: 120, wyj: muz }); } if (i % 2 === 0) szum(t, i % 8 ? 0.05 : 0.3, 7600, i % 8 ? 0.12 : 0.16, muz);
      var r = a[0] + 40, ch = cz % 2 ? [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0] : [1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1]; if (!wstep && ch[i]) { var dl = cz % 2 ? s * 2.4 : s * 0.8, mv = i % 8 === 7 ? 1 : 0; [r + mv, r + 7 + mv, r + 12 + mv].forEach(function (n, j) { ton(hz(n), t, dl, { typ: 'sawtooth', g: 0.17, wyj: dyst, stroj: j * 6 - 6, trzyma: 1 }); }); ton(hz(r - 12 + mv), t, dl, { typ: 'square', g: 0.12, wyj: muz }); }
      if (cz === 3 && m[i] !== null) ton(hz(m[i] + 12), t, s * 2, { typ: 'sawtooth', g: 0.12, wyj: dyst, echo: 1 });
    } else {
      if (!przerwa && (i === 0 || i === 8)) stopa(t, 0.8); if (!wstep && (i === 4 || i === 12)) { szum(t, 0.32, 1300, 0.42, muz); szum(t, 0.12, 4600, 0.18, muz); } if (i % 2 === 0 && !przerwa) szum(t, 0.03, 9500, 0.1, muz);
      if (i % 2 === 0) ton(hz(a[0] + 36 + (i % 8 === 6 ? 12 : 0)), t, s * 1.7, { typ: 'sawtooth', g: 0.17, wyj: muz }); ton(hz(a[[0, 1, 2, 3, 2, 1, 2, 3][i % 8]] + 60 + (i > 7 ? 12 : 0)), t, 0.16, { typ: 'square', g: 0.026, wyj: muz, echo: 1 }); if (i === 0) a.forEach(function (n, j) { ton(hz(n + 48), t, s * 16, { typ: 'sawtooth', g: 0.024, wyj: muz, atak: 0.4, stroj: j * 5 - 8 }); ton(hz(n + 60), t, s * 16, { typ: 'sawtooth', g: 0.017, wyj: muz, atak: 0.5, stroj: 6 - j * 4 }); });
      if (cz > 0 && m[i] !== null && i % 2 === 0) ton(hz(m[i] + 12), t, s * 3.4, { typ: 'sawtooth', g: 0.05, wyj: muz, echo: 1, atak: 0.03 });
    }
  }
  function tik() {
    if (!gra() || !st) return; var X = STACJE[st], s = 60 / X.bpm / 4; if (kiedy < c.currentTime) kiedy = c.currentTime + 0.06; if (!graj_) { kiedy = 0; return; }
    while (kiedy < c.currentTime + 0.42) { if (!U || nut >= U.dl * 16) { nowyUtwor(); if (naDj && Math.random() < 0.8) { var t = X.dj[Math.floor(Math.random() * X.dj.length)]; naDj(X.n, t); kiedy += 1.2; } } krok16(nut, kiedy + (nut % 2 ? s * X.sw : 0), s); kiedy += s; nut++; }
  }
  function stacja(n) { n = (n + STACJE.length) % STACJE.length; if (n === st) return STACJE[n]; st = n; U = null; kiedy = 0; if (gra()) { szum(T(), 0.35, 2600, 0.16); ton(900, T(), 0.3, { typ: 'sine', g: 0.03, do: 2400 }); } if (!petla) petla = setInterval(tik, 110); return STACJE[n]; }
  /* wAucie: pełny dźwięk; pieszo: przytłumione granie z oddali; sciszone: ktoś mówi */
  function radio(gl, tlumik) { graj_ = gl > 0; if (!c) return; muz.gain.setTargetAtTime(gl * (c.currentTime < cichoDo ? 0.3 : 1), c.currentTime, 0.25); filtr.frequency.setTargetAtTime(tlumik ? 700 : 9500, c.currentTime, 0.25); }

  /* ---------- silniki i dźwięki ciągłe ---------- */
  var sil = [], ciagle = {};
  function silniki(t) { // t: [{v: 0..1.2, typ}] albo null
    if (!gra()) return; for (var i = 0; i < 4; i++) {
      var q = sil[i], z = t[i]; if (!z) { if (q) q.g.gain.setTargetAtTime(0, c.currentTime, 0.12); continue; }
      if (!q) { q = sil[i] = { o: c.createOscillator(), o2: c.createOscillator(), f: c.createBiquadFilter(), g: c.createGain() }; q.o.type = 'sawtooth'; q.o2.type = 'square'; q.f.type = 'lowpass'; q.g.gain.value = 0; q.o.connect(q.f); q.o2.connect(q.f); q.f.connect(q.g); q.g.connect(glowny); q.o.start(); q.o2.start(); }
      var v = z.v, m = z.typ === 'motor' || z.typ === 'skuter' ? 1.9 : /bus|smiec|opanc|traktor/.test(z.typ) ? 0.62 : z.typ === 'lodz' ? 0.8 : z.typ === 'fura' || z.typ === 'bmka' ? 1.15 : 1, b = v * 4 % 1, f = (38 + i * 2 + (v > 0.02 ? 12 + b * 44 : 0) + v * 34) * m; if (z.typ === 'smig') f = 26 + z.v * 8;
      q.o.frequency.setTargetAtTime(f, c.currentTime, 0.06); q.o2.frequency.setTargetAtTime(f * 0.502, c.currentTime, 0.06); q.f.frequency.setTargetAtTime(170 + v * 620 + z.gaz * 260, c.currentTime, 0.09); q.g.gain.setTargetAtTime((0.019 + v * 0.022 + z.gaz * 0.011) / Math.sqrt(Math.max(1, t.length)) * (z.typ === 'smig' ? 2.2 : 1), c.currentTime, 0.1);
    }
  }
  function petlaSzumu(n, f, q) { var s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = szum1; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b); b.connect(g); g.connect(glowny); s.start(); return { g: g, b: b }; }
  function tlo(o) { // { pisk, deszcz, syrena, smig, wiatr } 0..1
    if (!gra()) return; if (!ciagle.pisk) { ciagle.pisk = petlaSzumu('pisk', 1500, 7); ciagle.deszcz = petlaSzumu('deszcz', 3400, 0.4); ciagle.wiatr = petlaSzumu('wiatr', 520, 0.5); var s = c.createOscillator(), l = c.createOscillator(), lg = c.createGain(), g = c.createGain(); s.type = 'sawtooth'; s.frequency.value = 760; l.type = 'triangle'; l.frequency.value = 0.9; lg.gain.value = 260; l.connect(lg); lg.connect(s.frequency); g.gain.value = 0; var f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1500; s.connect(f); f.connect(g); g.connect(glowny); s.start(); l.start(); ciagle.syrena = { g: g }; ciagle.smig = petlaSzumu('smig', 140, 1.4); var p = c.createOscillator(), pg = c.createGain(); p.type = 'square'; p.frequency.value = 13; pg.gain.value = 0; p.connect(pg); pg.connect(ciagle.smig.g.gain); p.start(); ciagle.smig.lfo = pg; }
    [['pisk', 0.2], ['deszcz', 0.09], ['wiatr', 0.1], ['syrena', 0.045], ['smig', 0.3]].forEach(function (q) { var v = Math.min(1, o[q[0]] || 0) * q[1]; ciagle[q[0]].g.gain.setTargetAtTime(v, c.currentTime, 0.12); if (q[0] === 'smig') ciagle.smig.lfo.gain.setTargetAtTime(v * 0.9, c.currentTime, 0.12); });
  }
  function ucisz() { silniki([]); if (ciagle.pisk) tlo({}); radio(0); }

  /* ---------- głosy: tylko gdy urządzenie ma polski głos ---------- */
  var lektor = true;
  function glos() { try { return speechSynthesis.getVoices().filter(function (v) { return /^pl/i.test(v.lang); })[0]; } catch (e) { return null; } }
  function mow(t, ton1, tempo) { var v = lektor && glosnosc ? glos() : null; if (!v) return false; /* bez polskiego głosu muzyka nie cichnie, a kto woła, pokazuje napis */ if (c) cichoDo = c.currentTime + 1 + t.length * 0.065; try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t.replace(/[„”]/g, '')); u.voice = v; u.lang = 'pl-PL'; u.rate = tempo || 1.1; u.pitch = ton1 || 1; speechSynthesis.speak(u); } catch (e) {} return true; }
  function cisza() { try { speechSynthesis.cancel(); } catch (e) {} }
  return {
    start: start, gra: gra, graj: function (n, a, b) { if (gra() && S[n]) S[n](a === undefined ? 1 : a, b); }, stacja: stacja, ktora: function () { return st; }, STACJE: STACJE, radio: radio, silniki: silniki, tlo: tlo, ucisz: ucisz, mow: mow, cisza: cisza, naDj: function (f) { naDj = f; },
    ustaw: function (o) { if (o.lektor !== undefined) lektor = o.lektor; if (o.dzwiek !== undefined) { glosnosc = o.dzwiek ? 1 : 0; if (glowny) glowny.gain.value = glosnosc; } }
  };
})();
