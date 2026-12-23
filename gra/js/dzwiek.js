/* Wszystkie dźwięki powstają na żywo w WebAudio, bez plików. */
var Dzwiek = (function () {
  var c = null, glowny, muz, glosnosc = 1, petla = null, echo;
  var N = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  function hz(n) { var m = /^([A-G]#?)(\d)$/.exec(n); return 440 * Math.pow(2, (N[m[1]] + (m[2] - 4) * 12 - 9) / 12); }
  function start() {
    var A = window.AudioContext || window.webkitAudioContext;
    if (!A) return false;
    if (!c) {
      c = new A(); glowny = c.createGain(); glowny.gain.value = glosnosc; glowny.connect(c.destination);
      muz = c.createGain(); muz.gain.value = 0.32; muz.connect(glowny);
    }
    if (c.state === 'suspended') c.resume();
    return c.state === 'running';
  }
  function gra() { return !!c && c.state === 'running'; }
  function ton(f, t, d, o) {
    if (!gra()) return; o = o || {};
    var s = c.createOscillator(), g = c.createGain(), v = o.g === undefined ? 0.2 : o.g;
    s.type = o.typ || 'triangle'; s.frequency.setValueAtTime(f, t); if (o.do) s.frequency.exponentialRampToValueAtTime(o.do, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.atak || 0.008)); g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    s.connect(g); g.connect(o.wyj || glowny); s.start(t); s.stop(t + d + 0.03);
  }
  function szum(t, d, f, v, wyj) {
    if (!gra()) return;
    if (!echo) { echo = c.createBuffer(1, c.sampleRate, c.sampleRate); var x = echo.getChannelData(0); for (var i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
    var s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = echo; s.loop = true; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = 0.8;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d); s.connect(q); q.connect(g); g.connect(wyj || glowny); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.02);
  }
  function T() { return c ? c.currentTime + 0.01 : 0; }
  var S = {
    klik: function () { ton(620, T(), 0.07, { g: 0.12 }); },
    wejscie: function () { var t = T(); ['C5', 'E5', 'G5'].forEach(function (n, i) { ton(hz(n), t + i * 0.07, 0.22, { g: 0.16 }); }); },
    odp: function () { ton(880, T(), 0.09, { typ: 'square', g: 0.05 }); ton(1320, T() + 0.06, 0.1, { typ: 'square', g: 0.05 }); },
    tik: function () { ton(1100, T(), 0.05, { typ: 'square', g: 0.05 }); },
    dobrze: function () { var t = T(); ['G4', 'C5', 'E5', 'G5'].forEach(function (n, i) { ton(hz(n), t + i * 0.09, 0.4, { g: 0.17 }); }); },
    zle: function () { var t = T(); ton(220, t, 0.28, { typ: 'sawtooth', g: 0.08, do: 160 }); ton(165, t + 0.24, 0.5, { typ: 'sawtooth', g: 0.08, do: 90 }); },
    werbel: function (d) { var t = T(), i, n = Math.round((d || 1.5) * 22); for (i = 0; i < n; i++) szum(t + i / 22, 0.06, 1900, 0.05 + 0.13 * i / n); szum(t + n / 22, 0.9, 5200, 0.25); },
    talerz: function () { szum(T(), 0.35, 5200, 0.12); ton(2100, T(), 0.25, { g: 0.06 }); },
    gong: function () { var t = T(); [196, 294, 392, 523].forEach(function (f, i) { ton(f, t, 1.5 - i * 0.2, { g: 0.13, typ: i ? 'sine' : 'triangle' }); }); },
    gwizd: function () { var t = T(), i; for (i = 0; i < 2; i++) { ton(1500, t, 1.1, { typ: 'sine', g: 0.12, do: 2600, atak: 0.2 }); ton(1512, t, 1.1, { typ: 'sine', g: 0.1, do: 2630, atak: 0.2 }); } szum(t, 1.1, 3500, 0.06); },
    plusk: function () { ton(700, T(), 0.18, { typ: 'sine', g: 0.2, do: 180 }); szum(T() + 0.05, 0.25, 900, 0.2); },
    trzep: function () { szum(T(), 0.12, 320, 0.4); ton(95, T(), 0.12, { g: 0.25, do: 55 }); },
    /* miasto: v = głośność zależna od odległości */
    stuk: function (v) { szum(T(), 0.16, 260, 0.5 * v); szum(T(), 0.22, 2600, 0.2 * v); ton(120, T(), 0.14, { g: 0.2 * v, do: 50 }); }, bum: function (v) { szum(T(), 0.9, 140, 0.9 * v); szum(T(), 0.35, 900, 0.4 * v); ton(90, T(), 0.6, { g: 0.4 * v, typ: 'sine', do: 28 }); },
    chlup: function (v) { ton(500, T(), 0.2, { typ: 'sine', g: 0.18 * v, do: 120 }); szum(T() + 0.03, 0.4, 1100, 0.25 * v); }, klap: function (v) { szum(T(), 0.07, 1400, 0.45 * v); ton(300, T(), 0.06, { g: 0.12 * v, do: 160 }); }, oj: function (v) { var f = 420 + Math.random() * 260; ton(f, T(), 0.2, { typ: 'triangle', g: 0.16 * v, do: f * 0.6 }); },
    brzek: function (v) { szum(T(), 0.12, 3800, 0.2 * v); ton(1500 + Math.random() * 700, T(), 0.12, { g: 0.06 * v }); }, klakson: function (v) { [415, 523].forEach(function (f) { ton(f, T(), 0.26, { typ: 'square', g: 0.06 * v }); }); }, klaksonB: function (v) { [155, 196].forEach(function (f) { ton(f, T(), 0.42, { typ: 'sawtooth', g: 0.1 * v }); }); }, hej: function (v) { ton(300, T(), 0.18, { typ: 'sawtooth', g: 0.08 * v, do: 520 }); },
    moneta: function (v) { ton(1319, T(), 0.07, { typ: 'square', g: 0.05 * v }); ton(1760, T() + 0.06, 0.14, { typ: 'square', g: 0.05 * v }); }, kasa: function (v) { szum(T(), 0.09, 4500, 0.15 * v); ['C5', 'E5', 'G5', 'C6'].forEach(function (n, i) { ton(hz(n), T() + 0.06 + i * 0.06, 0.26, { g: 0.13 * v }); }); }, punkt: function (v) { ton(660, T(), 0.1, { g: 0.14 * v }); ton(990, T() + 0.08, 0.18, { g: 0.14 * v }); },
    syrena: function (v) { for (var i = 0; i < 3; i++) { ton(620, T() + i * 0.44, 0.22, { typ: 'square', g: 0.045 * v, do: 880 }); ton(880, T() + i * 0.44 + 0.22, 0.22, { typ: 'square', g: 0.045 * v, do: 620 }); } }, syrenka: function (v) { ton(560, T(), 0.7, { typ: 'sine', g: 0.05 * v, do: 820, atak: 0.1 }); ton(820, T() + 0.7, 0.7, { typ: 'sine', g: 0.05 * v, do: 560, atak: 0.1 }); }, mandat: function (v) { [330, 262, 196].forEach(function (f, i) { ton(f, T() + i * 0.2, 0.3, { typ: 'sawtooth', g: 0.09 * v }); }); },
    syk: function (v) { szum(T(), 0.8, 5200, 0.16 * v); }, drzwi: function (v) { szum(T(), 0.08, 420, 0.5 * v); ton(140, T() + 0.02, 0.08, { g: 0.15 * v, do: 80 }); }, rzut: function (v) { szum(T(), 0.16, 1700, 0.13 * v); },
    fanfara: function () { var t = T(); [['C5', 0], ['C5', 0.16], ['C5', 0.32], ['E5', 0.48], ['G5', 0.8], ['E5', 0.98], ['C6', 1.14]].forEach(function (x) { ton(hz(x[0]), t + x[1], x[1] > 1.1 ? 1.4 : 0.32, { typ: 'sawtooth', g: 0.07 }); ton(hz(x[0]) / 2, t + x[1], 0.4, { g: 0.12 }); }); }
  };
  /* Poleczka w tle: własna, układana z akordów, więc nie nuży od razu. */
  var AK = [['C3', 'E4', 'G4'], ['G2', 'F4', 'B4'], ['C3', 'E4', 'G4'], ['F2', 'A4', 'C5'], ['C3', 'G4', 'C5'], ['G2', 'D4', 'G4'], ['A2', 'E4', 'A4'], ['G2', 'F4', 'B4']];
  var GAMA = ['G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5'];
  function muzyka(tryb) {
    clearInterval(petla); petla = null; if (!tryb) return; if (tryb === 'miasto') { funk(); return; }
    var takt = 0, kiedy = 0, bpm = tryb === 'final' ? 152 : 116, p = 60 / bpm, i = 3;
    petla = setInterval(function () {
      if (!gra()) return;
      if (kiedy < c.currentTime) kiedy = c.currentTime + 0.05;
      while (kiedy < c.currentTime + 0.5) {
        var a = AK[takt % 8], k, kon = takt % 4 === 3;
        ton(hz(a[0]), kiedy, 0.3, { g: 0.5, wyj: muz }); szum(kiedy + p, 0.05, 4200, 0.12, muz);
        [1, 2].forEach(function (j) { ton(hz(a[j]), kiedy + p, 0.14, { g: 0.18, typ: 'square', wyj: muz }); });
        for (k = 0; k < 4; k++) if (Math.random() < (kon ? 0.3 : 0.72)) { i = Math.max(0, Math.min(6, i + Rdzen.los(3) - 1)); ton(hz(GAMA[i]), kiedy + k * p / 2, 0.24, { g: 0.24, wyj: muz }); }
        kiedy += 2 * p; takt++;
      }
    }, 120);
  }
  /* Muzyka do pościgów: bas, perkusja i zaczepki klawisza, co osiem taktów inny akord. */
  function funk() {
    var kiedy = 0, k = 0, s = 60 / 108 / 4, AKM = [['A2', 'A4', 'C5', 'E5'], ['A2', 'G4', 'C5', 'E5'], ['F2', 'A4', 'C5', 'F5'], ['G2', 'B4', 'D5', 'G5']], bas = null, sk = [0, 0, 12, 0, 7, 0, 10, 12];
    petla = setInterval(function () {
      if (!gra()) return; if (kiedy < c.currentTime) kiedy = c.currentTime + 0.05;
      while (kiedy < c.currentTime + 0.4) {
        var t = k % 16, takt = Math.floor(k / 16), a = AKM[Math.floor(takt / 2) % 4]; if (t === 0 && takt % 4 === 0) bas = [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return i === 0 || Math.random() < 0.6 ? sk[Rdzen.los(8)] : null; });
        if (t === 0 || t === 7 || t === 10) ton(110, kiedy, 0.16, { typ: 'sine', g: 0.75, do: 42, wyj: muz }); if (t === 4 || t === 12) szum(kiedy, 0.14, 1900, 0.42, muz); if (t % 2 === 0 || Math.random() < 0.25) szum(kiedy, t % 8 === 6 ? 0.12 : 0.035, 8200, 0.13, muz);
        if (t % 2 === 0 && bas[t / 2] !== null) ton(hz(a[0]) * Math.pow(2, bas[t / 2] / 12), kiedy, s * 1.7, { typ: 'sawtooth', g: 0.2, wyj: muz });
        if ((t === 3 || t === 6 || t === 11) && takt % 8 > 1) a.slice(1).forEach(function (n) { ton(hz(n), kiedy, 0.09, { typ: 'square', g: 0.055, wyj: muz }); });
        kiedy += s; k++;
      }
    }, 110);
  }
  /* Ciche mruczenie silników, najwyżej czterech naraz. */
  var sil = [];
  function silniki(t) {
    if (!gra()) return; for (var i = 0; i < 4; i++) {
      var v = t[i], q = sil[i]; if (v === null || v === undefined) { if (q) q.g.gain.setTargetAtTime(0, c.currentTime, 0.12); continue; }
      if (!q) { q = sil[i] = { o: c.createOscillator(), f: c.createBiquadFilter(), g: c.createGain() }; q.o.type = 'sawtooth'; q.f.type = 'lowpass'; q.f.frequency.value = 340; q.g.gain.value = 0; q.o.connect(q.f); q.f.connect(q.g); q.g.connect(glowny); q.o.start(); }
      var bieg = v * 3.2 % 1; q.o.frequency.setTargetAtTime(44 + i * 3 + bieg * 48 + v * 34, c.currentTime, 0.07); q.f.frequency.setTargetAtTime(240 + v * 520, c.currentTime, 0.1); q.g.gain.setTargetAtTime((0.05 + v * 0.05) / Math.sqrt(t.length), c.currentTime, 0.1);
    }
  }
  /* Zwraca czas trwania w sekundach. */
  function melodia(bpm, nuty) {
    var t = T() + 0.15, s = 60 / bpm, p = 0;
    nuty.split(' ').forEach(function (x) { var a = x.split(':'), d = parseFloat(a[1]) * s; if (a[0] !== 'r') { ton(hz(a[0]), t + p, Math.max(0.16, d * 1.05), { g: 0.26, atak: 0.012 }); ton(hz(a[0]) * 2, t + p, d * 0.7, { g: 0.06, typ: 'sine' }); } p += d; });
    return p;
  }
  /* Lektor: tylko gdy urządzenie ma polski głos. */
  var lektor = true;
  function glos() { try { return speechSynthesis.getVoices().filter(function (v) { return /^pl/i.test(v.lang); })[0]; } catch (e) { return null; } }
  function mow(t) {
    if (!lektor) return; var v = glos(); if (!v) return;
    try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t.replace(/[„”]/g, '').replace(/____/g, 'coś tam')); u.voice = v; u.lang = 'pl-PL'; u.rate = 1.05; speechSynthesis.speak(u); } catch (e) {}
  }
  function cisza() { try { speechSynthesis.cancel(); } catch (e) {} }
  return {
    start: start, gra: gra, graj: function (n, a) { if (gra() && S[n]) S[n](a); }, muzyka: muzyka, silniki: silniki, melodia: melodia, mow: mow, cisza: cisza,
    ustaw: function (o) { if (o.lektor !== undefined) lektor = o.lektor; if (o.dzwiek !== undefined) { glosnosc = o.dzwiek ? 1 : 0; if (glowny) glowny.gain.value = glosnosc; } }
  };
})();
