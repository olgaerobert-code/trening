/* Symulacja Krzywogrodu: pojazdy, przechodnie, policja, broń, kasa. Bez DOM-u i bez rysowania,
   więc całą rundę można rozegrać w teście (narzedzia/test-swiat.mjs).

   Sterowanie gracza g:
     pieszo   g.k = [x, y] kierunek w świecie (-1..1), g.patrzy = kąt kamery
     w aucie  g.kier (-1..1), g.gaz, g.ham (0..1), g.reczny; bot zamiast tego podaje g.k i ma g.bot = true
     wspólne  g.atak, g.klakson (przytrzymane), a jednorazowo: akcja(g), skok(g), bron(g, krok)
   Zdarzenia dla obrazu i dźwięku trafiają do W.zd, opróżnia je pętla gry. */
var Swiat = (function () {
  var P = Plan, PI = Math.PI, GRAW = 560, KRAG = 520; // KRAG: promień okręgu poszukiwań na mapce
  /* dl, sz, wy: wymiary; v: prędkość; a: przyspieszenie; ch: przyczepność; m: masa; cena w dziupli; ile: jak często jeździ po mieście */
  var TYPY = {
    malusz: { n: 'Kaszlak', dl: 36, sz: 18, wy: 14, v: 330, a: 210, ch: 620, m: 0.6, hp: 80, cena: 90, ile: 6, kol: ['#c8372a', '#e0a92c', '#8fbf6a', '#e8dcc0', '#6fa8c9'] },
    sedan: { n: 'Polonia', dl: 46, sz: 20, wy: 14, v: 400, a: 250, ch: 680, m: 1, hp: 110, cena: 130, ile: 9, kol: ['#8a93a5', '#2f5f8f', '#7a2f3a', '#3d6b4a', '#d9d5cb', '#1f2430', '#b8bcc4'] },
    kombi: { n: 'Pasek B5', dl: 48, sz: 20, wy: 15, v: 430, a: 270, ch: 700, m: 1.05, hp: 115, cena: 160, ile: 9, kol: ['#1f2430', '#8a93a5', '#2b4a6b', '#c4c7cc', '#4a5a3d'] },
    taxi: { n: 'Taksówka', dl: 46, sz: 20, wy: 15, v: 420, a: 270, ch: 700, m: 1, hp: 110, cena: 170, ile: 4, kol: ['#f5c21a'] },
    teren: { n: 'Terenówka', dl: 47, sz: 22, wy: 19, v: 400, a: 260, ch: 680, m: 1.4, hp: 170, cena: 260, ile: 4, kol: ['#1f2430', '#4a5a3d', '#d9d5cb', '#6b2f2f'], teren: 1 },
    bmka: { n: 'Beemka', dl: 46, sz: 20, wy: 13, v: 510, a: 350, ch: 700, m: 1, hp: 110, cena: 310, ile: 3, kol: ['#14141c', '#c4c7cc', '#2b3f8f', '#8f1f2a'] },
    fura: { n: 'Strzała GT', dl: 45, sz: 21, wy: 11, v: 620, a: 460, ch: 820, m: 0.95, hp: 95, cena: 520, ile: 1.4, kol: ['#e0401a', '#1fb5a8', '#f5c21a', '#c2185b', '#f4f1ea'] },
    limo: { n: 'Limuzyna', dl: 72, sz: 21, wy: 14, v: 430, a: 230, ch: 620, m: 1.7, hp: 170, cena: 440, ile: 0.7, kol: ['#0f1016', '#f4f1ea'] },
    motor: { n: 'Motocykl', dl: 24, sz: 8, wy: 11, v: 560, a: 480, ch: 760, m: 0.35, hp: 55, cena: 200, ile: 2.4, kol: ['#c8372a', '#1f2430', '#2b6ca3', '#2f8a3a'], moto: 1 },
    skuter: { n: 'Skuter', dl: 20, sz: 8, wy: 11, v: 300, a: 260, ch: 640, m: 0.25, hp: 45, cena: 60, ile: 1.6, kol: ['#e0a92c', '#6fa8c9', '#e8dcc0', '#c2185b'], moto: 1 },
    dostaw: { n: 'Dostawczak', dl: 56, sz: 23, wy: 25, v: 370, a: 200, ch: 600, m: 1.6, hp: 150, cena: 210, ile: 3, kol: ['#f4f1ea', '#d6a02a', '#7f9f86', '#5a7fa5'] },
    bus: { n: 'Autobus', dl: 112, sz: 26, wy: 31, v: 330, a: 150, ch: 520, m: 3.4, hp: 260, cena: 390, ile: 1.5, kol: ['#c8372a'] },
    smiec: { n: 'Śmieciarka', dl: 82, sz: 26, wy: 32, v: 310, a: 150, ch: 520, m: 3.2, hp: 300, cena: 330, ile: 1.1, kol: ['#ef7d22'] },
    karetka: { n: 'Karetka', dl: 58, sz: 23, wy: 26, v: 470, a: 290, ch: 660, m: 1.5, hp: 160, cena: 430, ile: 0, kol: ['#f7f7f2'] },
    traktor: { n: 'Traktor', dl: 38, sz: 22, wy: 24, v: 220, a: 210, ch: 700, m: 1.9, hp: 220, cena: 290, ile: 0.6, kol: ['#2f8a3a'], teren: 1 },
    radio: { n: 'Radiowóz', dl: 47, sz: 20, wy: 15, v: 500, a: 340, ch: 760, m: 1.15, hp: 130, cena: 520, ile: 0, kol: ['#e9edf2'], pol: 1 },
    opanc: { n: 'Suka opancerzona', dl: 66, sz: 25, wy: 28, v: 470, a: 260, ch: 640, m: 2.8, hp: 420, cena: 800, ile: 0, kol: ['#22304f'], pol: 1 },
    lodz: { n: 'Motorówka', dl: 58, sz: 22, wy: 12, v: 470, a: 260, ch: 300, m: 1, hp: 110, cena: 0, ile: 0, kol: ['#f4f1ea', '#c8372a', '#2b6ca3'], woda: 1 },
    smig: { n: 'Śmigłowiec', dl: 70, sz: 26, wy: 24, v: 520, a: 240, ch: 400, m: 1.2, hp: 130, cena: 0, ile: 0, kol: ['#c8372a', '#2b6ca3', '#e0a92c'], lata: 1 }
  };
  /* co: odstęp, dm: obrażenia, zas: zasięg, v: prędkość pocisku, ile: porcja amunicji, cena w sklepie,
     mag: magazynek, prz: czas przeładowania, od: odrzut, rozp: rozrzut */
  var BRON = {
    piesc: { n: 'Pięści', co: 0.42, dm: 15, zas: 24, wrecz: 1 },
    kij: { n: 'Trzepak', co: 0.55, dm: 34, zas: 32, wrecz: 1, cena: 80 },
    korek: { n: 'Korkowiec', co: 0.27, dm: 16, zas: 460, v: 1500, ile: 40, cena: 120, mag: 12, prz: 1.0, od: 1, rozp: 0.012 },
    sikawka: { n: 'Sikawka', co: 0.085, dm: 6, zas: 330, v: 1200, ile: 180, cena: 280, mag: 40, prz: 1.5, od: 0.35, rozp: 0.05 },
    groch: { n: 'Grochówka', co: 0.85, dm: 11, zas: 250, v: 1300, ile: 24, cena: 340, srut: 7, mag: 6, prz: 1.7, od: 3.2, rozp: 0.13 },
    wiatr: { n: 'Wiatrówka', co: 1.15, dm: 90, zas: 980, v: 2600, ile: 15, cena: 520, mag: 5, prz: 1.8, od: 2.6, rozp: 0 },
    mlynek: { n: 'Młynek', co: 0.055, dm: 9, zas: 420, v: 1500, ile: 240, cena: 900, mag: 120, prz: 2.6, od: 0.5, rozp: 0.055, wolno: 0.62 },
    petarda: { n: 'Petardy', co: 0.8, dm: 60, ile: 5, cena: 160, rzut: 1 },
    zupa: { n: 'Gorąca zupa', co: 0.9, dm: 24, ile: 4, cena: 220, rzut: 1, plonie: 1 },
    fajer: { n: 'Fajerwerk', co: 1.2, dm: 95, zas: 900, v: 620, ile: 4, cena: 600, rakieta: 1, mag: 1, prz: 1.2, od: 3, rozp: 0 }
  };
  var KOLEJ = Object.keys(BRON), KOLORY = ['#ff5a47', '#4fa3ff', '#6fdc6a', '#ff8ad1', '#ff9a3a', '#9d8cff', '#4fe0d0', '#f4f1ea', '#c98a5a', '#ffd23a']; // żółty na końcu, bo tak samo wygląda cel na mapie

  function los(a, b) { return a + Math.random() * (b - a); }
  function jeden(t) { return t[Math.floor(Math.random() * t.length)]; }
  function kat(a) { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; }
  function ogr(x, a, b) { return x < a ? a : x > b ? b : x; }
  function odl(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

  function nowy(op) {
    op = op || {};
    var W = { t: 0, tryb: op.tryb || 'rywal', gracze: [], auta: [], ludzie: [], pociski: [], ogniska: [], monety: [], skrzynki: [], graty: [], zd: [], impreza: null, zamowienie: null, biznes: {}, krasnale: {}, odkryte: {}, napady: {}, final: false, zostalo: 9999, godz: op.godz === undefined ? 14 : op.godz, deszcz: 0, deszczCel: 0, spokoj: !!op.spokoj, heli: null, fala: 0 };
    var id = 0, buch = { straz: 0, ruch: 0, wydarz: 26, zam: 0, blok: 0, kasa: 0, pogoda: 150 }, ostatnie = [];
    function zd(co, x, y, o) { var e = o || {}; e.co = co; e.x = x; e.y = y; if (W.zd.length < 500) W.zd.push(e); }
    function info(g, tekst, rodzaj) { if (!g.komp) zd('info', g.x, g.y, { pid: g.pid, tekst: tekst, rodzaj: rodzaj || '' }); }
    function radio(tekst) { zd('radio', 0, 0, { tekst: tekst }); }
    function mn() { return W.final ? 2 : 1; }
    /* miasto żyje wokół ludzi przed telewizorem; rywale z komputera (g.komp) się tu nie liczą */
    function widzowie() { return W.gracze.filter(function (g) { return !g.komp; }); }
    function daleko(x, y, d) { return najDal(x, y) >= d; }
    function najDal(x, y, zKomp) { var d = 1e9; for (var i = 0; i < W.gracze.length; i++) { var g = W.gracze[i]; if (zKomp || !g.komp) d = Math.min(d, Math.hypot(g.x - x, g.y - y)); } return d; }
    function jazda(c) { return Math.hypot(c.vx, c.vy); }

    /* ---------- pojazdy ---------- */
    function auto(typ, x, y, a, o) {
      var T = TYPY[typ], c = { id: ++id, typ: typ, T: T, x: x, y: y, z: 0, vz: 0, a: a, vx: 0, vy: 0, vf: 0, w: 0, hp: T.hp, kol: (o && o.kol) || jeden(T.kol), kto: null, ai: null, pali: 0, kx: 0, ky: 0, slizg: 0, stuk: 0, bil: null, bilT: -99, tonie: 0, park: !!(o && o.park), ur: W.t, prz: 0, bok: 0, skr: 0 };
      var n = T.dl > 90 ? 4 : T.dl > 60 ? 3 : 2, r = T.sz / 2 + 2, k; c.ko = []; c.r = r; c.R = T.dl / 2 + 3;
      for (k = 0; k < n; k++) c.ko.push((T.dl / 2 - r) * (1 - 2 * k / (n - 1)));
      if (o && o.ai) c.ai = o.ai; if (o && o.mis) c.mis = o.mis; W.auta.push(c); return c;
    }
    /* Kierunek jazdy podany wektorem: kierowcy z miasta i boty. Zamieniamy go na kierownicę i pedały. */
    function kierunek(c, kx, ky) {
      var moc = Math.min(1, Math.hypot(kx, ky)), s = { k: 0, g: 0, h: 0, r: 0 }; if (moc < 0.12) return s;
      var d = kat(Math.atan2(ky, kx) - c.a);
      if (Math.abs(d) > 2.1 && c.vf < 70) { s.h = moc; s.k = d > 0 ? -1 : 1; if (Math.abs(d) > 2.9) s.k = 0; } else { s.k = ogr(d * 2.6, -1, 1); s.g = moc; if (Math.abs(d) > 0.5 && c.vf > 190) { s.g = 0; s.h = 0.7; } if (Math.abs(d) > 1.9 && c.vf > 90) { s.g = 0; s.h = 1; } }
      return s;
    }
    function fizykaAuta(c, dt) {
      var T = c.T, g = c.kto, s, ca = Math.cos(c.a), sa = Math.sin(c.a), vf = c.vx * ca + c.vy * sa, vb = -c.vx * sa + c.vy * ca, vm = T.v, przysp = T.a, ch = T.ch, przed = vf, powietrze = c.z > c.zg + 3;
      c.vf = vf;
      if (c.wsDo && W.t >= c.wsDo) { c.wsDo = 0; if (g && !T.moto && !T.woda) zd('drzwi', c.x, c.y, { f: 2 }); }
      if (c.tonie || c.wrak) s = { k: 0, g: 0, h: 0, r: 0 }; else if (g && c.wsDo) s = { k: 0, g: 0, h: vf > 8 ? 1 : 0, r: 0 }; else if (g && !g.bot) s = { k: g.kier || 0, g: g.gaz || 0, h: g.ham || 0, r: g.reczny ? 1 : 0 }; else s = kierunek(c, c.kx, c.ky);
      c.skr += (s.k - c.skr) * Math.min(1, 10 * dt);
      if (T.lata) return fizykaLotnicza(c, s, vf, vb, dt);
      if (g && g.kawa > W.t) { vm *= 1.3; przysp *= 1.7; } if (c.ai && c.ai.lim) vm = Math.min(vm * 1.15, c.ai.lim);
      var mk = !T.woda && !T.teren && P.trawa(c.x, c.y); if (mk) { vm *= 0.68; ch *= 0.62; } if (W.deszcz > 0.3 && !T.woda) ch *= 0.8; if (c.hp < T.hp * 0.3) vm *= 0.8; if (c.guma) { vm *= 0.6; ch *= 0.7; }
      if (!powietrze) {
        if (s.g > 0.05) { if (vf < -5) vf += 620 * s.g * dt; else vf += przysp * s.g * ogr(1.18 - vf / vm, 0, 1) * (vf < 90 ? 1.25 : 1) * dt; }
        if (s.h > 0.05) { if (vf > 8) vf = Math.max(0, vf - 640 * s.h * dt); else vf = Math.max(-150, vf - przysp * 0.75 * s.h * dt); }
        if (s.g < 0.05 && s.h < 0.05) vf *= Math.exp(-0.55 * dt); if (vf > vm) vf -= (vf - vm) * 1.8 * dt; if (s.r && Math.abs(vf) > 5) vf -= Math.sign(vf) * Math.min(Math.abs(vf), 210 * dt); if (c.wrak) vf *= Math.exp(-2.5 * dt);
        // skręt: geometria kół, a przy dużej prędkości ogranicza go przyczepność
        var L = T.dl * 0.62, kat0 = c.skr * (T.woda ? 0.5 : 0.62), cel = vf * Math.tan(kat0) / L, mx = ch / Math.max(60, Math.abs(vf)) * (s.r ? 1.75 : 1); cel = ogr(cel, -mx, mx); c.w += (cel - c.w) * Math.min(1, (s.r ? 7 : 10) * dt);
        c.slizg = s.r && Math.abs(vf) > 90 ? 1 : Math.max(0, c.slizg - dt * 2.4); vb *= Math.exp(-(c.slizg > 0.2 ? 1.5 : T.woda ? 2.2 : 9 * ch / 700) * dt); if (Math.abs(vb) > 60) vf -= Math.sign(vf) * Math.abs(vb) * 0.5 * dt;
      } else c.w *= Math.exp(-0.6 * dt);
      c.a = kat(c.a + c.w * dt); ca = Math.cos(c.a); sa = Math.sin(c.a); c.vx = vf * ca - vb * sa; c.vy = vf * sa + vb * ca; c.vf = vf; c.x += c.vx * dt; c.y += c.vy * dt;
      c.prz += (ogr((vf - przed) / Math.max(dt, 0.001) / 900, -1, 1) - c.prz) * Math.min(1, 8 * dt); c.bok += (ogr(c.w * vf / 900, -1, 1) - c.bok) * Math.min(1, 7 * dt);
      c.slad = !powietrze && !T.woda && ((c.slizg > 0.2 && Math.abs(vb) > 40) || (s.h > 0.6 && vf > 200)); if (c.slad && g && !g.bot) g.st.drift = (g.st.drift || 0) + Math.abs(vb) * dt / 10;
      wysokosc(c, dt);
      if (c.pali) { c.pali -= dt; if (c.pali <= 0) wybuchAuta(c); } if (c.stuk > 0) c.stuk -= dt;
      if (!T.woda && !c.tonie && c.z < 4 && P.mokro(c.x, c.y)) { c.tonie = W.t; zd('plusk', c.x, c.y); zaloga(c).forEach(function (u) { wysadz(u, 1); info(u, 'Auto poszło na dno', 'zle'); }); c.ai = null; }
      if (c.tonie) { c.vx *= Math.exp(-3 * dt); c.vy *= Math.exp(-3 * dt); c.z = -Math.min(40, (W.t - c.tonie) * 11); if (W.t - c.tonie > 4) c.zgas = true; }
    }
    /* najazdy: auto jedzie po klinie, a za krawędzią leci */
    function wysokosc(c, dt) {
      if (c.tonie) return; var n = P.najazd(c.x, c.y), zg = n ? n.h : 0; if (n && zg - c.z > 16) { zg = 0; n = null; }
      if (c.z <= zg + 0.5 || (c.zg > 0 && n && c.z <= zg + 6)) { var v = (zg - c.z) / Math.max(dt, 0.004); if (n) { c.vz = ogr(v, 0, 330); c.z = zg; } else { if (c.vz < -150) laduj(c); c.vz = 0; c.z = 0; } if (c.lot && !n) c.lot = 0; }
      else { if (!c.lot) c.lot = W.t; c.vz -= GRAW * dt; c.z += c.vz * dt; if (c.z <= zg) { if (c.vz < -150) laduj(c); c.z = zg; c.vz = 0; c.lot = 0; } }
      c.zg = zg;
    }
    function laduj(c) {
      zd('stuk', c.x, c.y, { sila: -c.vz * 0.8 }); if (c.vz < -330) uszkodz(c, -c.vz * 0.55, null); var g = c.kto, t = c.lot ? W.t - c.lot : 0;
      if (g) { trzesie(c, -c.vz); if (t > 0.75) { var ile = Math.round(t * 60 / 5) * 5; g.st.skoki = (g.st.skoki || 0) + 1; g.kasa += ile * mn(); info(g, 'Kaskader! ' + t.toFixed(1).replace('.', ',') + ' s w powietrzu, +' + ile * mn() + ' zł', 'dobrze'); zd('punkt', c.x, c.y, { pid: g.pid }); } }
    }
    /* śmigłowiec: gaz unosi, hamulec opuszcza, gałka leci i skręca */
    function fizykaLotnicza(c, s, vf, vb, dt) {
      var g = c.kto, przod = g ? (g.bot ? 1 : g.przod || 0) : 0, zw = c.z > 6 ? 1 : 0; if (g) c.obroty = Math.min(1, (c.obroty || 0) + dt * 0.6); else c.obroty = Math.max(0, (c.obroty || 0) - dt * 0.4);
      vf += (przod * c.T.v * zw - vf) * Math.min(1, 1.1 * dt); vb *= Math.exp(-1.6 * dt); c.w += (c.skr * 1.5 * zw - c.w) * Math.min(1, 4 * dt); c.a = kat(c.a + c.w * dt);
      var ca = Math.cos(c.a), sa = Math.sin(c.a); c.vx = vf * ca - vb * sa; c.vy = vf * sa + vb * ca; c.vf = vf; c.x += c.vx * dt; c.y += c.vy * dt; c.bok += (c.skr * 0.8 - c.bok) * Math.min(1, 4 * dt); c.prz += (-przod * 0.9 * zw - c.prz) * Math.min(1, 3 * dt);
      var b = P.wBudynku(c.x, c.y, 0, c.z + 8), dno = 0; b = b || null; var pod = P.wBudynku(c.x, c.y, 0); if (pod && c.z > pod.z - 14) dno = pod.z;
      var vz = g && c.obroty > 0.9 ? (s.g - s.h) * 150 : -90; c.vz += (vz - c.vz) * Math.min(1, 2.4 * dt); c.z += c.vz * dt; if (c.z < dno) { if (c.vz < -130) uszkodz(c, -c.vz * 1.6, null); c.z = dno; c.vz = 0; } if (c.z > 900) c.z = 900; c.zg = dno; c.dach = dno > 0;
      if (c.stuk > 0) c.stuk -= dt; if (c.pali) { c.pali -= dt; if (c.pali <= 0) wybuchAuta(c); }
      if (!c.tonie && c.z < 3 && P.mokro(c.x, c.y)) { c.tonie = W.t; zd('plusk', c.x, c.y); oproznij(c, 1); } if (c.tonie) { c.z = -Math.min(40, (W.t - c.tonie) * 11); if (W.t - c.tonie > 4) c.zgas = true; }
    }
    function kolizjeMur(c) {
      var i, k, b, dx, dy, d, nx, ny, px, py, ca = Math.cos(c.a), sa = Math.sin(c.a), r = c.r, br = P.brzeg(c.x, c.y, c.z);
      for (i = 0; i < c.ko.length; i++) {
        px = c.x + ca * c.ko[i]; py = c.y + sa * c.ko[i]; var bl = P.blisko(px, py);
        for (k = 0; k < bl.b.length; k++) {
          b = bl.b[k]; if (c.z > b.z - 4) continue; var qx = ogr(px, b.x, b.x + b.w), qy = ogr(py, b.y, b.y + b.h); dx = px - qx; dy = py - qy; d = dx * dx + dy * dy; if (d >= r * r) continue;
          if (d > 0.01) { d = Math.sqrt(d); nx = dx / d; ny = dy / d; d = r - d; } else { var l = px - b.x, p = b.x + b.w - px, g = py - b.y, o = b.y + b.h - py, mm = Math.min(l, p, g, o); nx = mm === l ? -1 : mm === p ? 1 : 0; ny = nx ? 0 : mm === g ? -1 : 1; d = mm + r; }
          odbij(c, nx, ny, d, c.ko[i], 0.22); px = c.x + ca * c.ko[i]; py = c.y + sa * c.ko[i];
        }
        if (c.z < 60) for (k = 0; k < bl.d.length; k++) { b = bl.d[k]; dx = px - b.x; dy = py - b.y; d = Math.hypot(dx, dy); var rr = r + (b.cienkie ? 2 : 7); if (d < rr && d > 0.01) odbij(c, dx / d, dy / d, rr - d, c.ko[i], 0.15); }
        if (px < br.x + 14) odbij(c, 1, 0, br.x + 14 - px, c.ko[i], 0.3); if (py < br.y + 14) odbij(c, 0, 1, br.y + 14 - py, c.ko[i], 0.3); if (px > br.x2 - 14) odbij(c, -1, 0, px - br.x2 + 14, c.ko[i], 0.3); if (py > br.y2 - 24) odbij(c, 0, -1, py - br.y2 + 24, c.ko[i], 0.3);
        if (c.T.woda && !P.mokro(px, py)) { var kk, naj = null; for (kk = 0; kk < 8; kk++) { var an = kk * PI / 4; if (P.mokro(px + Math.cos(an) * 24, py + Math.sin(an) * 24)) { naj = an; break; } } if (naj !== null) { nx = 0; ny = 0; for (kk = 0; kk < 8; kk++) { an = kk * PI / 4; if (P.mokro(px + Math.cos(an) * 24, py + Math.sin(an) * 24)) { nx += Math.cos(an); ny += Math.sin(an); } } d = Math.hypot(nx, ny); if (d > 0.1) odbij(c, nx / d, ny / d, 3, c.ko[i], 0.2); } }
      }
    }
    function odbij(c, nx, ny, gl, ram, spr) {
      c.x += nx * gl; c.y += ny * gl; var v = c.vx * nx + c.vy * ny; if (v >= 0) return;
      c.vx -= (1 + spr) * v * nx; c.vy -= (1 + spr) * v * ny; c.w += (Math.cos(c.a) * ny - Math.sin(c.a) * nx) * -v * ram * 0.0007;
      var tx = -ny, ty = nx, vt = c.vx * tx + c.vy * ty, th = Math.min(Math.abs(vt), -v * 0.25) * Math.sign(vt); c.vx -= tx * th; c.vy -= ty * th; // tarcie o ścianę
      uszkodz(c, -v, null);
      if (c.T.moto && c.kto && -v > 260) zrzuc(c);
    }
    function zrzuc(c) { var v = jazda(c), a = Math.atan2(c.vy, c.vx); zaloga(c).forEach(function (g) { wysadz(g); powal(g, a + PI, Math.min(260, v + 120), 1.4); rana(g, 18, null); info(g, 'Wylot z siodełka!', 'zle'); }); }
    function uszkodz(c, v, kto) {
      if (v < 60) return; if (c.stuk <= 0) { zd('stuk', c.x, c.y, { sila: v, z: c.z }); c.stuk = 0.12; } if (kto) { c.bil = kto.pid; c.bilT = W.t; } if (v > 110 && !c.wrak) obrazenia(c, (v - 110) * 0.12, kto, v);
    }
    function obrazenia(c, ile, kto, v) {
      if (c.wrak) return; c.hp -= ile * (c.kto && c.kto.fory ? 0.5 : 1); if (kto) { c.bil = kto.pid; c.bilT = W.t; if (kto !== c.kto) { kto.st.rozwalki = (kto.st.rozwalki || 0) + ile; if (W.impreza && W.impreza.typ === 'demolka') wynik(kto, ile); } }
      if (c.kto && v > 320) zaloga(c).forEach(function (q) { rana(q, (v - 320) * 0.05, kto); }); if (c.kto && v > 200) trzesie(c, v);
      if (c.hp <= 0 && !c.pali) { c.pali = 3.2; c.spi = false; zaloga(c).forEach(function (q) { info(q, 'Auto się pali! Wysiadaj!', 'zle'); }); zd('ogien', c.x, c.y); }
    }
    function kolizjeAut() {
      var A = W.auta, i, j, a, b, p, q;
      for (i = 0; i < A.length; i++) { a = A[i]; if (a.tonie) continue; for (j = i + 1; j < A.length; j++) {
        b = A[j]; if (b.tonie || (a.spi && b.spi)) continue; var dx = b.x - a.x, dy = b.y - a.y, rr = a.R + b.R; if (dx > rr || dx < -rr || dy > rr || dy < -rr || Math.abs(a.z - b.z) > 18) continue;
        var naj = 0, nx = 0, ny = 0, ra = 0, rb = 0, caa = Math.cos(a.a), saa = Math.sin(a.a), cab = Math.cos(b.a), sab = Math.sin(b.a), r = a.r + b.r;
        for (p = 0; p < a.ko.length; p++) for (q = 0; q < b.ko.length; q++) { var ex = b.x + cab * b.ko[q] - a.x - caa * a.ko[p], ey = b.y + sab * b.ko[q] - a.y - saa * a.ko[p], d = Math.hypot(ex, ey); if (r - d > naj) { naj = r - d; if (d < 0.01) { ex = 1; ey = 0; d = 1; } nx = ex / d; ny = ey / d; ra = a.ko[p]; rb = b.ko[q]; } }
        if (!naj) continue; var ma = a.T.m, mb = b.T.m, su = ma + mb; a.x -= nx * naj * mb / su; a.y -= ny * naj * mb / su; b.x += nx * naj * ma / su; b.y += ny * naj * ma / su;
        var v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (v <= 0) continue; var va = a.vx * nx + a.vy * ny, vb = -(b.vx * nx + b.vy * ny), J = 1.25 * v / (1 / ma + 1 / mb);
        a.vx -= J / ma * nx; a.vy -= J / ma * ny; b.vx += J / mb * nx; b.vy += J / mb * ny; a.spi = b.spi = false; a.w -= (caa * ny - saa * nx) * J / ma * ra * 0.0014; b.w += (cab * ny - sab * nx) * J / mb * rb * 0.0014;
        uszkodz(a, v * 2 * mb / su * 0.8, b.kto); uszkodz(b, v * 2 * ma / su * 0.8, a.kto); if (v > 90) { if (a.ai && !a.T.pol) a.ai.szok = W.t + 1.1; if (b.ai && !b.T.pol) b.ai.szok = W.t + 1.1; }
        stluczka(a, b, v, va >= vb); stluczka(b, a, v, vb > va); if (v > 240) { if (a.T.moto && a.kto) zrzuc(a); if (b.T.moto && b.kto) zrzuc(b); }
      } }
    }
    function stluczka(a, b, v, sprawca) { // sprawca = ten, kto wjechał
      var g = a.kto; if (!g || v < 130 || !sprawca) return; if (b.T.pol && b.ai) podpadl(g, 0.4); else if (b.ai) podpadl(g, 0.1);
      if (b.kto && v > 170) { zaloga(b).forEach(function (q) { upusc(q, 'walizka'); }); if (W.tryb === 'rywal' && v > 230 && b.kto.kasa > 0) zgub(b.kto, Math.min(60, b.kto.kasa * 0.06)); }
    }
    function wybuch(x, y, r, moc, kto, z) {
      var cel = null; zd('bum', x, y, { r: r, z: z || 0 }); halas(x, y, 420);
      W.auta.forEach(function (c) { var d = Math.hypot(c.x - x, c.y - y); if (d > r + 20 || c.wrak || c.tonie || Math.abs(c.z - (z || 0)) > r) return; var s = 1 - d / (r + 30), a = Math.atan2(c.y - y, c.x - x); c.spi = false; c.vx += Math.cos(a) * 380 * s / c.T.m; c.vy += Math.sin(a) * 380 * s / c.T.m; c.vz = Math.max(c.vz, 190 * s / Math.max(0.8, c.T.m)); c.z += 0.6; c.w += los(-6, 6) * s; if (c.ai) c.ai.szok = W.t + 1.5; if (c.stuk <= 0) c.stuk = 0.1; obrazenia(c, moc * 1.5 * s, kto, 100 + 150 * s); if (kto && c !== kto.auto) cel = c; });
      W.ludzie.forEach(function (l) { var d = Math.hypot(l.x - x, l.y - y); if (d < r) trafCzlowieka(l, moc * (1.2 - d / r), Math.atan2(l.y - y, l.x - x), 300 * (1 - d / r) + 120, kto); if (d < r) cel = l; });
      W.gracze.forEach(function (g) { var d = Math.hypot(g.x - x, g.y - y); if (d < r && !g.auto && g.stan !== 'nie') { powal(g, Math.atan2(g.y - y, g.x - x), 260, 1.2); rana(g, moc * 0.9 * (1 - d / r), kto); if (g !== kto) cel = g; } }); if (cel) traf(kto, cel, 'bum');
      W.graty.forEach(function (q) { if (!q.lot && Math.hypot(q.x - x, q.y - y) < r) rozwal(q, (q.x - x) * 4, (q.y - y) * 4, kto); });
    }
    function wybuchAuta(c) {
      c.pali = 0; c.wrak = W.t; c.ai = null; c.hp = 0; var spr = W.t - c.bilT < 8 ? gracz(c.bil) : null; zaloga(c).forEach(function (g) { wysadz(g); if (W.t > g.nietyk) { powal(g, los(0, 6), 240, 1.6); rana(g, 80, spr && spr !== g ? spr : null); } });
      c.vz = 210; c.z += 1; wybuch(c.x, c.y, 120, 55, spr, c.z); if (spr) { podpadl(spr, c.mis === 'm' ? 0.1 : 0.5); spr.st.bum = (spr.st.bum || 0) + 1; } zd('wrak', c.x, c.y, { id: c.id, przez: spr ? spr.pid : '' });
    }

    /* ---------- kierowcy z miasta ---------- */
    function pas(a, b) { var A = P.wezly[a], B = P.wezly[b], dx = Math.sign(B.x - A.x), dy = Math.sign(B.y - A.y); return { dx: dx, dy: dy, x: A.x + dx * 104 - dy * 34, y: A.y + dy * 104 + dx * 34, dl: Math.abs(B.x - A.x) + Math.abs(B.y - A.y) - 208 }; }
    function swiatlo(n, dx) { var f = (W.t + n * 1.7) % 13; return P.wezly[n].s.length < 3 ? 'z' : dx ? (f < 5.4 ? 'z' : f < 6.3 ? 'p' : 'c') : (f > 6.6 && f < 12 ? 'z' : f >= 12 ? 'p' : 'c'); }
    function wJezdni(a, b, s) { var p = pas(a, b); return { x: p.x + p.dx * s, y: p.y + p.dy * s, a: Math.atan2(p.dy, p.dx) }; }
    function losUlica() { var e = jeden(P.krawedzie); return Math.random() < 0.5 ? e : [e[1], e[0]]; }
    function wolne(x, y, r) { return W.auta.every(function (c) { return Math.abs(c.x - x) > r + c.R || Math.hypot(c.x - x, c.y - y) > r + c.R; }); }
    function nowaJazda(e) { return { typ: 'ruch', a: e[0], b: e[1], tempo: los(130, 185), szok: 0, blok: 0, cof: 0, zly: 0 }; }
    /* czy to miejsce ktoś ma właśnie przed oczami: tam nic nie wyskakuje znikąd */
    function wKadrze(x, y, dal) { return widzowie().some(function (g) { var d = Math.hypot(x - g.x, y - g.y), a = g.patrzyK === undefined ? g.patrzy : g.patrzyK; return d < dal && Math.abs(kat(Math.atan2(y - g.y, x - g.x) - a)) < 0.85 && P.widac(g.x, g.y, x, y); }); }
    function tuPatrza(x) { var d = x > P.MIASTO, t = widzowie(); for (var i = 0; i < t.length; i++) if ((t[i].x > P.MIASTO) === d || (t[i].x > P.MIASTO - 100 && t[i].x < P.MIASTO + 760)) return true; return false; } // miasto i dolinę za tunelem dzielą skały
    /* nowe auta wjeżdżają na ulice w okolicy graczy, ale poza ich wzrokiem */
    function nowyRuch(typ, min, max) {
      for (var k = 0; k < 14; k++) { var e = losUlica(), p = pas(e[0], e[1]), m = wJezdni(e[0], e[1], los(0, p.dl)), d = najDal(m.x, m.y); if (d > min && d < (max || 1700) && tuPatrza(m.x) && wolne(m.x, m.y, 50) && !wKadrze(m.x, m.y, 1500)) return auto(typ || losTyp(), m.x, m.y, m.a, { ai: nowaJazda(e) }); } return null;
    }
    function losTyp() { var s = 0, k, r; for (k in TYPY) s += TYPY[k].ile; r = Math.random() * s; for (k in TYPY) { r -= TYPY[k].ile; if (r < 0) return k; } return 'sedan'; }
    function doPasa(c) { // po stłuczce albo pościgu: wróć na najbliższą ulicę
      var naj = null, d0 = 1e9; P.krawedzie.forEach(function (e) { for (var q = 0; q < 2; q++) { var f = q ? [e[1], e[0]] : e, p = pas(f[0], f[1]), s = ogr((c.x - p.x) * p.dx + (c.y - p.y) * p.dy, 0, p.dl), d = Math.hypot(c.x - p.x - p.dx * s, c.y - p.y - p.dy * s) + 60 * Math.abs(kat(c.a - Math.atan2(p.dy, p.dx))); if (d < d0) { d0 = d; naj = f; } } }); return nowaJazda(naj);
    }
    function przeszkoda(c, dal) { // jak blisko jest ktoś przed maską (1 = tuż)
      var ca = Math.cos(c.a), sa = Math.sin(c.a), naj = 0, zas = c.R + dal, i, o, dx, dy, f, b;
      for (i = 0; i < W.auta.length; i++) { o = W.auta[i]; if (o === c || o.tonie || o.z > 20) continue; dx = o.x - c.x; dy = o.y - c.y; if (dx > 260 || dx < -260 || dy > 260 || dy < -260) continue; f = dx * ca + dy * sa; if (f < 0 || f > zas + o.R) continue; b = Math.abs(-dx * sa + dy * ca); var os = Math.abs(Math.cos(o.a - c.a)); if (b < c.r + (os * o.r + (1 - os) * o.R) * 0.92) naj = Math.max(naj, 1 - (f - c.R - o.r) / dal); }
      function czlek(l) { dx = l.x - c.x; dy = l.y - c.y; if (dx > 160 || dx < -160 || dy > 160 || dy < -160) return; f = dx * ca + dy * sa; if (f > 0 && f < zas && Math.abs(-dx * sa + dy * ca) < c.r + (l.piel ? 26 : 9)) { naj = Math.max(naj, 1 - (f - c.R) / dal); if (l.piel && c.ai) c.ai.piel = W.t; } }
      for (i = 0; i < W.ludzie.length; i++) czlek(W.ludzie[i]); for (i = 0; i < W.gracze.length; i++) if (!W.gracze[i].auto && W.gracze[i].stan !== 'nie') czlek(W.gracze[i]); return naj;
    }
    function kierowca(c, dt) {
      var ai = c.ai; if (ai.szok > W.t) { c.kx = c.ky = 0; ai.lim = 200; c.vx *= Math.exp(-3 * dt); c.vy *= Math.exp(-3 * dt); return; }
      if (ai.typ === 'poscig') return goni(c, dt); if (ai.typ === 'trasa') return poTrasie(c, dt); if (ai.typ === 'stoi') { c.kx = c.ky = 0; c.vx *= Math.exp(-4 * dt); c.vy *= Math.exp(-4 * dt); return; }
      var p = pas(ai.a, ai.b), s = (c.x - p.x) * p.dx + (c.y - p.y) * p.dy, bok = Math.abs(-(c.x - p.x) * p.dy + (c.y - p.y) * p.dx), stop = false, cel_ = ai.tempo * (ai.panika > W.t ? 2.1 : 1), sw = ai.panika > W.t ? 'z' : swiatlo(ai.b, p.dx);
      if (s > p.dl - 6) { // skrzyżowanie: wybór dalszej drogi
        if (sw === 'z' || s > p.dl + 26) { var w = P.wezly[ai.b].s.filter(function (n) { return n !== ai.a; }), n = w.length ? jeden(w) : ai.a; ai.a = ai.b; ai.b = n; p = pas(ai.a, ai.b); s = (c.x - p.x) * p.dx + (c.y - p.y) * p.dy; } else stop = true;
      } else if (s > p.dl - 70 && sw !== 'z') stop = true;
      var ap = Math.max(0, s + 46 + jazda(c) * 0.22); if (s < -20) { ap = 8; cel_ = Math.min(cel_, 115); } var tx = p.x + p.dx * ap - c.x, ty = p.y + p.dy * ap - c.y, h = Math.hypot(tx, ty) || 1; c.kx = tx / h; c.ky = ty / h;
      if (((ai.nr = (ai.nr || c.id) + 1) & 3) === 0) ai.pr = przeszkoda(c, 34 + jazda(c) * 0.42);
      var blok = (ai.pr || 0) > 0.12 && (ai.blok < 3.2 || W.t - (ai.piel || -9) < 0.3); // pielgrzymkę auta przepuszczają do końca
      ai.lim = stop || blok ? 1 : cel_ * (1 - 0.6 * (ai.pr || 0));
      if (ai.pr > 0.12 && !stop) { ai.blok += dt; if (ai.blok > 1.4 && !ai.trab) { ai.trab = 1; if (Math.random() < 0.5) zd('klakson', c.x, c.y, { cicho: 1, typ: c.typ }); } if (ai.blok > 5) ai.blok = 0; } else { ai.blok = Math.max(0, ai.blok - dt * 2); ai.trab = 0; }
      if (stop || blok) { var hm = Math.exp(-6 * dt); c.vx *= hm; c.vy *= hm; c.kx = c.ky = 0; }
      utkniecie(c, dt, !stop && !blok); if (bok > 330) c.ai = doPasa(c);
    }
    /* przejazd po kolejnych skrzyżowaniach: uciekinierzy, rywale w wyścigu, konwoje */
    function poTrasie(c, dt) {
      var ai = c.ai, z = ai.pkt[ai.k]; if (!z) { if (ai.wkolo) { var o = P.wezly[ai.w], n = o.s.filter(function (q) { return q !== ai.z; }), m = jeden(n.length ? n : o.s); ai.z = ai.w; ai.w = m; ai.pkt.push({ x: P.wezly[m].x, y: P.wezly[m].y }); z = ai.pkt[ai.k]; } else { ai.koniec = true; ai.typ = 'stoi'; return; } }
      var pop = ai.k ? ai.pkt[ai.k - 1] : c, px = Math.sign(Math.round((z.x - pop.x) / 60)), py = Math.sign(Math.round((z.y - pop.y) / 60)), tx = z.x - py * 26 * (px ? 0 : 1), ty = z.y + px * 26 * (py ? 0 : 1), d = Math.hypot(tx - c.x, ty - c.y); if (d < (ai.prom || 85)) { ai.k++; return; }
      var nast = ai.pkt[ai.k + 1], zakret = 1; if (nast && d < 340) { var a1 = Math.atan2(z.y - c.y, z.x - c.x), a2 = Math.atan2(nast.y - z.y, nast.x - z.x); if (Math.abs(kat(a2 - a1)) > 0.6) zakret = ogr(d / 420 + 0.32, 0.42, 1); }
      if (((ai.nr = (ai.nr || c.id) + 1) & 7) === 0) { ai.om = 0; var pr = przeszkoda(c, 90); if (pr > 0.1) ai.om = c.id % 2 ? 0.5 : -0.5; } var a = Math.atan2(ty - c.y, tx - c.x) + (ai.om || 0); c.kx = Math.cos(a); c.ky = Math.sin(a); ai.lim = ai.tempo * zakret * (ai.guma || 1); if (W.t - (ai.piel || -9) < 0.4) { c.kx = c.ky = 0; c.vx *= Math.exp(-6 * dt); c.vy *= Math.exp(-6 * dt); return; } utkniecie(c, dt, true);
    }
    function utkniecie(c, dt, chce) {
      var ai = c.ai; if (ai.cof > 0) { ai.cof -= dt; c.kx = -Math.cos(c.a + ai.bok); c.ky = -Math.sin(c.a + ai.bok); ai.lim = 170; return; }
      if (chce && jazda(c) < 14) { ai.zly += dt; if (ai.zly > 1.3) { ai.zly = 0; ai.cof = los(0.7, 1.3); ai.bok = los(-0.7, 0.7); ai.razy = (ai.razy || 0) + 1; } } else { ai.zly = Math.max(0, ai.zly - dt * 0.5); if (jazda(c) > 90) ai.razy = 0; }
      if (ai.razy > 4 && !c.mis && daleko(c.x, c.y, 900)) c.zgas = true;
    }
    function halas(x, y, r) { // strzały i wybuchy płoszą ludzi i kierowców
      W.ludzie.forEach(function (l) { if (l.rola || l.stan !== 'idzie') return; var d = Math.hypot(l.x - x, l.y - y); if (d < r) { l.strach = W.t + los(2.5, 5); l.sx = (l.x - x) / (d || 1); l.sy = (l.y - y) / (d || 1); } });
      W.auta.forEach(function (c) { if (c.ai && c.ai.typ === 'ruch' && !c.T.pol && Math.hypot(c.x - x, c.y - y) < r) c.ai.panika = W.t + 5; });
    }

    /* ---------- policja ---------- */
    function podpadl(g, ile) {
      if (W.spokoj || g.stan === 'nie' || (W.bezPolicji && W.t < W.bezPolicji)) return; g.sc += ile * (g.fory || g.komp ? 0.5 : 1); if (g.sc > 5) g.sc = 5; g.czysto = -8; /* policja ma czas dojechać */ g.widX = g.x; g.widY = g.y; var n = Math.floor(g.sc); if (n > g.gw) { g.gw = n; info(g, n === 1 ? 'Policja cię szuka!' : n === 3 ? 'Blokady na drogach!' : n === 4 ? 'Śmigłowiec w powietrzu!' : n === 5 ? 'Rzucili wszystko, co mają!' : 'Poziom poszukiwań: ' + n, 'zle'); zd('gwiazdka', g.x, g.y, { pid: g.pid, n: n }); }
    }
    function azyl(o) { return o.x > P.MIASTO && P.azyl(o.x, o.y); } // policja zostaje przed bramą, gwiazdki gasną
    function czysty(g) { g.gw = 0; g.sc = 0; g.lapie = 0; g.szukaja = false; g.radaT = 0; }
    /* Dokąd jedzie policja: póki ktoś widzi gracza albo świadkowie jeszcze mówią, prosto na niego. Potem tam, gdzie był ostatnio, i dalej po okolicy tego miejsca. */
    function trop(o, x, y, g, pieszo) {
      if (g.czysto < 1.2 || g.widX === undefined) { o.szX = undefined; return g; } if (o.szX === undefined) { o.szX = g.widX; o.szY = g.widY; }
      if (Math.hypot(o.szX - x, o.szY - y) < (pieszo ? 26 : 130)) { if (pieszo) { for (var i = 0; i < 12; i++) { var px = g.widX + los(-190, 190), py = g.widY + los(-190, 190); if (wolne(px, py, 8)) { o.szX = px; o.szY = py; break; } } } else { var t = P.wezly.filter(function (w) { return w.s.length && Math.hypot(w.x - g.widX, w.y - g.widY) < 950 && Math.hypot(w.x - x, w.y - y) > 130; }); if (t.length) { t = jeden(t); o.szX = t.x; o.szY = t.y; } } }
      return { x: o.szX, y: o.szY, szuka: 1 };
    }
    function goni(c, dt) {
      var ai = c.ai, g = gracz(ai.cel); if (!g || g.gw < 1 || g.stan === 'nie' || azyl(g)) { c.ai = doPasa(c); c.ai.wraca = 1; return; }
      var s = trop(ai, c.x, c.y, g); if (s.szuka !== ai.szuka) { ai.szuka = s.szuka; ai.wez = -1; ai.prosto = undefined; }
      ai.licz = (ai.licz || c.id % 20) + 1; var d = odl(c, g), lot = g.auto && g.auto.z > 40; if (ai.licz % 18 === 0 || ai.prosto === undefined) { var ds = odl(c, s); ai.prosto = ds < 150 || (ds < 620 && P.widac(c.x, c.y, s.x, s.y)); }
      var tx, ty, v = !s.szuka && g.auto || { vx: 0, vy: 0 };
      if (ai.prosto) { var w = ogr(d / 500, 0, 0.7); tx = s.x + v.vx * w; ty = s.y + v.vy * w; ai.wez = -1; }
      else { if (ai.wez === undefined || ai.wez < 0) ai.wez = P.najblizszy(c.x, c.y); var z = P.wezly[ai.wez]; if (Math.hypot(z.x - c.x, z.y - c.y) < 115) { ai.wez = P.nastepny(ai.wez, P.najblizszy(s.x, s.y)); z = P.wezly[ai.wez]; } tx = z.x; ty = z.y; }
      var h = Math.hypot(tx - c.x, ty - c.y) || 1; c.kx = (tx - c.x) / h; c.ky = (ty - c.y) / h; ai.lim = s.szuka ? 210 : (320 + g.gw * 45) * (g.fory ? 0.8 : 1);
      // gdy cel jest pieszo albo stoi, policjanci wysiadają
      if (d < 210 && !s.szuka && (!g.auto || jazda(g.auto) < 40) && !lot) { ai.lim = 30; c.vx *= Math.exp(-3 * dt); c.vy *= Math.exp(-3 * dt); if (jazda(c) < 60 && !ai.wysiedli) { ai.wysiedli = 1; var n = c.typ === 'opanc' ? 3 : 2, k; for (k = 0; k < n; k++) { var l = czlowiek(c.x - Math.sin(c.a) * (c.r + 12) * (k % 2 ? 1 : -1), c.y + Math.cos(c.a) * (c.r + 12) * (k % 2 ? 1 : -1), { rola: 'glina', cel: g.pid, hp: c.typ === 'opanc' ? 90 : 55, bron: g.gw > 3 ? 'sikawka' : 'korek', woz: c.id }); l.a = c.a; } c.ai = { typ: 'stoi', wraca: 1, szok: 0, od: W.t }; return; } }
      utkniecie(c, dt, d > 90 && ai.lim > 40);
    }
    function pilnujPolicji() {
      W.gracze.forEach(function (g) {
        if (g.gw < 1 || g.stan === 'nie' || azyl(g)) return; var ma = 0, wsz = 0; W.auta.forEach(function (c) { if (c.T.pol && !c.wrak && c.ai) { wsz++; if ((c.ai.typ === 'poscig' && c.ai.cel === g.pid) || (c.ai.typ === 'stoi' && W.ludzie.some(function (l) { return l.woz === c.id && l.cel === g.pid && l.stan !== 'koniec' && odl(l, g) < 700; }))) ma++; } }); if (ma >= Math.min(5, g.gw + (g.gw > 2 ? 0 : 0)) || wsz >= 14) return;
        var wolny = W.auta.filter(function (c) { return c.T.pol && c.ai && c.ai.typ === 'ruch' && !c.wrak && odl(c, g) < 1100; })[0]; // najpierw wolny patrol z okolicy, potem nowy zza rogu
        if (!wolny) { var kand = P.wezly.filter(function (w) { if (!w.s.length) return false; var d = Math.hypot(w.x - g.x, w.y - g.y); return d > 620 && d < 1600 && daleko(w.x, w.y, 560) && wolne(w.x, w.y, 40); }); if (!kand.length) return; var w = jeden(kand), cel_ = P.wezly[P.nastepny(w.n, P.najblizszy(g.x, g.y))]; wolny = auto(g.gw > 4 && Math.random() < 0.5 ? 'opanc' : 'radio', w.x, w.y, Math.atan2(cel_.y - w.y, cel_.x - w.x || 1)); }
        wolny.ai = { typ: 'poscig', cel: g.pid, szok: 0, blok: 0, cof: 0, zly: 0 };
      });
      // blokada: dwa radiowozy w poprzek ulicy, którą gracz zaraz pojedzie
      W.gracze.forEach(function (g) {
        if (g.gw < 3 || !g.auto || g.auto.z > 40 || jazda(g.auto) < 170 || W.t < buch.blok) return; var a = Math.atan2(g.auto.vy, g.auto.vx), naj = null, d0 = 1e9;
        P.krawedzie.forEach(function (e) { var A = P.wezly[e[0]], B = P.wezly[e[1]], x = (A.x + B.x) / 2, y = (A.y + B.y) / 2, d = Math.hypot(x - g.x, y - g.y), r = Math.abs(kat(Math.atan2(y - g.y, x - g.x) - a)); if (d > 750 && d < 1500 && r < 0.4 && d < d0 && daleko(x, y, 650) && wolne(x, y, 60)) { d0 = d; naj = { x: x, y: y, p: A.y === B.y }; } });
        if (!naj) return; buch.blok = W.t + 16; for (var k = -1; k < 2; k += 2) { var c = auto('radio', naj.x + (naj.p ? 0 : k * 27), naj.y + (naj.p ? k * 27 : 0), (naj.p ? PI / 2 : 0) + los(-0.15, 0.15), { ai: { typ: 'stoi', wraca: 1, szok: 0, od: W.t } }); c.blokada = 1; czlowiek(naj.x + (naj.p ? 30 : k * 40), naj.y + (naj.p ? k * 40 : 30), { rola: 'glina', cel: g.pid, hp: 55, bron: 'korek', woz: c.id }); }
      });
      // śmigłowiec od czterech gwiazdek
      var na = W.gracze.filter(function (g) { return g.gw > 3 && g.stan !== 'nie'; })[0]; if (na && !W.heli) { var kk = los(0, 6); W.heli = { x: na.x + Math.cos(kk) * 1500, y: na.y + Math.sin(kk) * 1500, z: 260, a: 0, vx: 0, vy: 0, cel: na.pid, hp: 160, str: W.t + 5 }; }
    }
    function smiglowiec(dt) {
      var h = W.heli, g; if (!h) return; g = gracz(h.cel); if (!g || g.gw < 4 || g.stan === 'nie') { g = W.gracze.filter(function (q) { return q.gw > 3 && q.stan !== 'nie'; })[0]; if (g) h.cel = g.pid; }
      if (h.pada) { h.z -= dt * 120; h.a += dt * 6; h.x += h.vx * dt; h.y += h.vy * dt; if (h.z < 6) { wybuch(h.x, h.y, 130, 60, gracz(h.przez)); W.heli = null; } return; }
      var sz = g && g.szukaja, tx = g ? (sz ? g.widX : g.x) + Math.cos(W.t * 0.35) * (sz ? 380 : 170) : h.x * 2 - P.SZER / 2, ty = g ? (sz ? g.widY : g.y) + Math.sin(W.t * 0.35) * (sz ? 380 : 170) : -900, d = Math.hypot(tx - h.x, ty - h.y) || 1, v = Math.min(430, d * 1.2); h.vx += ((tx - h.x) / d * v - h.vx) * Math.min(1, 1.2 * dt); h.vy += ((ty - h.y) / d * v - h.vy) * Math.min(1, 1.2 * dt); h.x += h.vx * dt; h.y += h.vy * dt; if (d > 60) h.a = kat(h.a + kat(Math.atan2(h.vy, h.vx) - h.a) * Math.min(1, 2 * dt));
      if (!g) { if (daleko(h.x, h.y, 1900)) W.heli = null; return; } var dg = odl(h, g); h.widzi = dg < 480; if (h.widzi) g.czysto = Math.min(0, g.czysto);
      if (h.widzi && W.t > h.str) { h.str = W.t + (h.ser > 0 ? 0.16 : los(2, 3.2)); h.ser = h.ser > 0 ? h.ser - 1 : 5; strzel(h, Math.atan2(g.y - h.y, g.x - h.x) + los(-0.06, 0.06), { dm: 5, v: 1300, zas: Math.hypot(dg, h.z) + 60 }, null, 'heli', h.z, 0, 0, Math.atan2((g.auto ? g.auto.z : g.z) + 10 - h.z, Math.max(1, dg))); }
      if (h.hp <= 0) { h.pada = 1; zd('ogien', h.x, h.y); }
    }
    function sprawdzMandat(g, dt) {
      if (g.gw < 1 || g.stan === 'nie' || W.t < g.nietyk || W.scenka) { g.lapie = 0; if (g.gw < 1) g.sc = Math.max(0, g.sc - dt * 0.02); return; }
      var v = g.auto ? jazda(g.auto) : 0, blisko = 1e9, reka = 1e9, licz = W.t > (g.szukT || 0); if (licz) g.szukT = W.t + 0.25;
      function widzi(o, pusty) { var d = odl(o, g); if (licz && d < 640 && (d < 160 || (!pusty && P.widac(o.x, o.y, g.x, g.y)))) blisko = Math.min(blisko, d); return d; }
      W.auta.forEach(function (c) { if (c.ai && c.T.pol && !c.wrak) widzi(c, c.ai.typ === 'stoi'); }); W.ludzie.forEach(function (l) { if (l.rola === 'glina' && l.stan === 'idzie') reka = Math.min(reka, widzi(l)); }); if (licz) g.blisko = blisko; else blisko = g.blisko === undefined ? 1e9 : g.blisko;
      var az = azyl(g); if (az && !g.wAzylu) info(g, 'Azyl: policja zostaje za bramą', 'dobrze'); g.wAzylu = az;
      if (blisko < 640 && !az) g.czysto = Math.min(0, g.czysto + dt); else g.czysto = az ? Math.max(1.6, g.czysto) : g.czysto + dt; if (g.czysto < 1.2 || g.widX === undefined) { g.widX = g.x; g.widY = g.y; } g.szukaja = g.czysto > 1.2 && !az; var krag = g.szukaja && Math.hypot(g.x - g.widX, g.y - g.widY) < KRAG; if (krag && !g.radaT) { g.radaT = 1; info(g, 'Zgubili cię z oczu! Ukryj się albo wyjdź z okręgu', 'dobrze'); }
      if (g.czysto > 1.5) { g.sc -= dt * (0.26 - g.gw * 0.02) * (az ? 3 : krag ? 0.6 : 1); if (g.sc < g.gw) { g.gw = Math.max(0, Math.floor(g.sc + 0.02)); if (g.gw < 1) { czysty(g); info(g, 'Policja zgubiona!', 'dobrze'); zd('punkt', g.x, g.y, { pid: g.pid }); g.st.ucieczki = (g.st.ucieczki || 0) + 1; } } }
      if (!az && reka < (g.auto ? 46 : 26) && v < 40 && (g.auto ? g.auto.z < 6 : 1)) { g.lapie += dt / (g.stan === 'lezy' ? 0.9 : 1.5) * (g.fory ? 0.6 : 1); if (g.lapie >= 1) zgarnij(g); } else g.lapie = Math.max(0, g.lapie - dt * 1.4);
    }
    function zgarnij(g) {
      var ile = Math.round(Math.min(g.kasa, Math.max(60, g.kasa * (0.06 + 0.03 * g.gw)))); if (W.tryb !== 'rywal') ile = Math.min(ile, 400); g.kasa -= ile; g.st.mandaty = (g.st.mandaty || 0) + 1; g.lapie = 0; upusc(g, 'wszystko'); if (W.tryb !== 'rywal') { g.arsenal = { piesc: 1, kij: g.arsenal.kij }; g.bron = 'piesc'; }
      if (ile) info(g, 'Kaucja −' + ile + ' zł', 'zle'); zd('mandat', g.x, g.y, { pid: g.pid }); odroc(g, 'komenda', 3.6);
    }

    /* ---------- gracze ---------- */
    function gracz(pid) { for (var i = 0; i < W.gracze.length; i++) if (W.gracze[i].pid === pid) return W.gracze[i]; return null; }
    function dodaj(o) {
      var zaj = W.gracze.map(function (x) { return x.kolor; }), g = { pid: o.pid, komp: o.komp || null, nick: o.nick, postac: o.postac, stroj: o.stroj || 0, fory: !!o.fory, kasa: o.kasa || 0, st: o.st || {}, kolor: KOLORY.filter(function (k) { return zaj.indexOf(k) < 0; })[0] || '#fff', x: 0, y: 0, z: 0, zg: 0, vz: 0, a: 0, patrzy: 0, vx: 0, vy: 0, k: [0, 0], kier: 0, gaz: 0, ham: 0, reczny: 0, przod: 0, atak: 0, klakson: 0, auto: null, stan: 'ok', do: 0, hp: 100, kam: o.pancerz || 0, rana: -99, sc: 0, gw: 0, czysto: 0, lapie: 0, bron: 'piesc', arsenal: o.arsenal || { piesc: 1 }, zaladuje: 0, cios: -9, kawa: 0, nietyk: W.t + 3, zlec: null, cel: null, przy: null, krok: 0, klT: 0 };
      g.pancerz = o.pancerz || 0; if (W.tryb === 'rywal' && !o.arsenal) g.arsenal = { piesc: 1, korek: 25 }; if (g.arsenal.korek) g.bron = 'korek'; if (g.arsenal[o.bron]) g.bron = o.bron; if (o.mag) g.mag = o.mag; if (o.hp) g.hp = o.hp; if (W.tryb === 'rywal') (o.biznesy || []).forEach(function (n) { if (!W.biznes[n]) W.biznes[n] = g.pid; });
      var m = o.tu && !P.wBudynku(o.tu.x, o.tu.y, 9) && !P.mokro(o.tu.x, o.tu.y) ? o.tu : start(W.gracze.length); g.x = m.x; g.y = m.y; g.a = g.patrzy = m.a; W.gracze.push(g); return g;
    }
    /* co zapisać, żeby ktoś mógł wrócić w to samo miejsce, z tą samą bronią i biznesami */
    function slad(g) {
      var nr = g.auto && g.auto.pas ? g.auto.pas.indexOf(g) + 1 : 0, x = g.x - Math.sin(g.a) * 16 * nr, y = g.y + Math.cos(g.a) * 16 * nr; if (nr && (P.wBudynku(x, y, 9) || P.mokro(x, y))) { x = g.x; y = g.y; } // pasażer wraca obok auta
      return { arsenal: g.arsenal, mag: g.mag, bron: g.bron, stroj: g.stroj, pancerz: Math.round(g.pancerz || 0), hp: Math.round(Math.max(40, g.hp)), tu: { x: Math.round(x), y: Math.round(y), a: g.a }, biznesy: Object.keys(W.biznes).filter(function (n) { return W.biznes[n] === g.pid; }) };
    }
    /* rywalizacja: rząd na Rynku; fabuła: po obu stronach babci Haliny, twarzą do niej, na tyle daleko od siebie, żeby nikt nie zasłaniał cudzej kamery */
    function start(n) {
      var r = W.tryb === 'rywal', s = P.strefy.filter(function (q) { return q.typ === (r ? 'bank' : 'meta'); })[0], b = n % 2 ? 1 : -1, x, y, k;
      for (k = 0; k < 60; k++) { x = r ? s.x - 60 + (n % 6 === 5 ? -1 : n % 6) * 34 + los(-6, 6) : s.x - 90 + b * (72 + 64 * (n >> 1) + k * 4); y = r ? s.y - 10 + Math.floor(n / 6) * 26 + los(-6, 6) + k * 2 : s.kw.y2 + 18; if (!P.wBudynku(x, y, 9)) break; } return { x: x, y: y, a: r ? -PI / 2 : b > 0 ? PI : 0 };
    }
    function usunGracza(pid) { var g = gracz(pid); if (!g) return; upusc(g, 'wszystko'); wysadz(g); W.gracze = W.gracze.filter(function (x) { return x !== g; }); Object.keys(W.biznes).forEach(function (n) { if (W.tryb === 'rywal' && W.biznes[n] === pid) delete W.biznes[n]; }); }
    function zgub(g, ile) { ile = Math.floor(Math.min(ile, g.kasa)); if (ile < 1) return; g.kasa -= ile; var n = ogr(Math.ceil(ile / 25), 1, 8), k; for (k = 0; k < n; k++) moneta(g.x, g.y, Math.floor(ile / n) + (k < ile % n ? 1 : 0), 150, g.pid); }
    function moneta(x, y, v, s, czyja) { if (W.monety.length > 160) W.monety.shift(); var a = los(0, 7), q = los(0.4, 1) * (s || 90); W.monety.push({ x: x, y: y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, v: v, t: W.t, czyja: czyja || '' }); }
    function zarob(g, ile, za, st) { ile = Math.round(ile * mn()); g.kasa += ile; info(g, '+' + ile + ' zł' + (za ? '  ' + za : ''), 'kasa'); zd('kasa', g.x, g.y, { pid: g.pid, ile: ile }); if (st) g.st[st] = (g.st[st] || 0) + 1; }
    function rana(g, ile, kto) {
      if (W.t < g.nietyk || g.stan === 'nie' || W.spokoj || W.scenka || kto && kto !== g && azyl(g)) return; ile *= (g.fory ? 0.5 : 1) * (kto && kto.komp && !g.komp ? 0.5 : 1); if (g.pancerz > 0) { var p = Math.min(g.pancerz, ile * 0.8); g.pancerz -= p; ile -= p; } g.hp -= ile; g.rana = W.t; if (ile > 3) zd('trafiony', g.x, g.y, { pid: g.pid, ile: ile }); if (kto && kto !== g) { g.bil = kto.pid; g.bilT = W.t; }
      if (g.hp > 0) return; g.hp = 0; var s = g.bil && W.t - g.bilT < 7 ? gracz(g.bil) : null; g.st.szpital = (g.st.szpital || 0) + 1; if (s) nokaut(s, g); upusc(g, 'wszystko'); if (W.tryb === 'rywal') zgub(g, Math.min(300, g.kasa * 0.12)); else { var r = Math.min(100, Math.floor(g.kasa)); g.kasa -= r; if (r) info(g, 'Rachunek ze szpitala −' + r + ' zł', 'zle'); }
      wysadz(g); zd('nokaut', g.x, g.y, { pid: g.pid }); odroc(g, 'szpital', 3.8);
    }
    function nokaut(s, g) { s.st.nokauty = (s.st.nokauty || 0) + 1; podpadl(s, 0.4); var im = W.impreza; if (im && im.typ === 'list' && im.kogo === g.pid) { zarob(s, 300, 'nagroda za ' + g.nick); koniecImprezy(s.nick + ' zgarnia nagrodę!'); } else if (W.tryb === 'rywal') zarob(s, 80, 'nokaut: ' + g.nick); }
    function odroc(g, gdzie, ile) { g.pad = { ile: ile, lezy: g.stan === 'lezy' }; /* pad: przebieg sceny porażki dla obrazu i napisów */ wysadz(g); g.stan = 'nie'; g.do = W.t + ile; g.gdzie = gdzie; czysty(g); g.zlec = null; g.vx = g.vy = 0; }
    function strefa(typ, od) { return P.strefy.filter(function (s) { return s.typ === typ; }).sort(function (a, b) { return odl(a, od) - odl(b, od); })[0]; }
    function wroc(g) { var s = strefa(g.gdzie, g) || P.strefy[0]; g.x = s.x + los(-40, 40); g.y = s.y + los(-20, 20); g.stan = 'ok'; g.hp = 100; g.nietyk = W.t + 3.5; g.vx = g.vy = g.z = g.zg = 0; g.lapie = 0; g.plywa = false; g.a = PI / 2; g.nowaKam = 1; g.pad = null; g.wrocT = W.t; g.miga = W.t + 3.5; }
    function powal(g, a, sila, ile) { if (W.t < g.nietyk || g.plywa) return; g.stan = 'lezy'; g.do = W.t + ile; g.vx = Math.cos(a) * sila; g.vy = Math.sin(a) * sila; g.vz = 150; g.z += 1; g.obr = 0; upusc(g, 'walizka'); }
    /* Pasażer też ma g.auto, ale kierownicę trzyma ktoś inny (c.kto), a on siedzi w c.pas, w kolejności wsiadania.
       Póki w c.pas ktoś jest, auto ma kierowcę: gdy ten znika, kierownicę bierze pierwszy pasażer. */
    function pasazer(g) { return !!g.auto && g.auto.kto !== g; }
    function miejsc(c) { return c.T.moto || c.typ === 'traktor' ? 1 : c.typ === 'bus' ? 5 : 3; }
    function zaloga(c) { return (c.pas || []).slice().reverse().concat(c.kto || []); } // od ostatniego pasażera do kierowcy, w tej kolejności można wysadzać
    function oproznij(c, tonie) { zaloga(c).forEach(function (g) { wysadz(g, tonie); }); }
    function trzesie(c, v) { zaloga(c).forEach(function (g) { zd('wstrzas', c.x, c.y, { pid: g.pid, sila: v }); }); }
    function scigany(g) { return g.gw > 0; }
    function zAutem(g) { var c = g.auto; g.x = c.x; g.y = c.y; g.z = c.z; g.a = c.a; }
    function zaprasza(c) { return !!c.kto && !c.kto.komp && (W.tryb !== 'rywal' || jazda(c) <= 95); } // do auta, które prowadzi człowiek, wsiada się jako pasażer
    function dosiadz(g, c) {
      var p = c.pas || (c.pas = []); if (p.length >= miejsc(c)) { info(g, 'Nie ma wolnego miejsca', 'zle'); return; }
      p.push(g); g.auto = c; g.ws = g.zlec = null; g.plywa = false; g.vx = g.vy = 0; zAutem(g); if (!c.T.moto) zd('drzwi', c.x, c.y, { f: 0 }); zd('wsiadl', c.x, c.y, { pid: g.pid, typ: c.typ, id: c.id }); info(g, 'Jedziesz jako pasażer', 'auto'); info(c.kto, g.nick + ' jedzie z tobą', 'dobrze');
    }
    function zaKierownice(c, g) { // po kierowcy g
      var p = c.pas && c.pas.shift() || null; c.wsDo = 0; c.kto = p; c.ai = null; c.kx = c.ky = 0; c.park = false; c.opuszcz = W.t;
      if (p) { p.zlec = g.zlec; p.kier = p.gaz = p.ham = p.reczny = p.przod = 0; info(p, 'Teraz ty prowadzisz', 'auto'); }
    }
    function wysadz(g, tonie) {
      var c = g.auto; if (!c) return; var nr = c.pas ? c.pas.indexOf(g) + 1 : 0; if (nr) c.pas.splice(nr - 1, 1); else zaKierownice(c, g); g.ws = g.auto = g.zlec = null; g.vx = c.vx * 0.3; g.vy = c.vy * 0.3; g.a = c.a; g.z = Math.max(0, c.T.lata ? c.z : 0); g.zg = 0; g.vz = 0; g.przod = 0; if (tonie) { g.x = c.x + nr * 10; g.y = c.y; return; }
      var k, a, q = c.r + 11; for (k = nr; k < 40 + nr; k++) { a = c.a - PI / 2 + (k % 2 ? PI : 0) + (k > 1 ? los(-1.4, 1.4) : 0); g.x = c.x + Math.cos(a) * (q + k * 3); g.y = c.y + Math.sin(a) * (q + k * 3); if (!P.wBudynku(g.x, g.y, 9) && (!P.mokro(g.x, g.y) || (c.T.woda && k > 30))) return; } g.x = c.x; g.y = c.y;
    }
    function doBoku(g, c) { var ca = Math.cos(c.a), sa = Math.sin(c.a), dx = g.x - c.x, dy = g.y - c.y, f = ogr(dx * ca + dy * sa, -c.T.dl / 2, c.T.dl / 2); return Math.hypot(dx - ca * f, dy - sa * f) - c.T.sz / 2; }
    function najblAuto(g) { var b = null, d = 1e9, m = W.celMisji && W.celMisji(g); W.auta.forEach(function (c) { // auto, do którego prowadzi strzałka, wygrywa z tym, które tylko stoi bliżej
      if (c.wrak || c.tonie || c.kto === g || jazda(c) > 175 || Math.abs(c.z - g.z) > 20) return; var dx = g.x - c.x, dy = g.y - c.y; if (dx > 110 || dx < -110 || dy > 110 || dy < -110) return; var r = doBoku(g, c), q = r, z = c.T.woda ? 66 : 40; q -= c.cel || m && m.x === c.x && m.y === c.y ? 40 : 0; if (r < z && q < d) { d = q; b = c; }
    }); return b; }
    /* Lada, przy której stoi gracz. Ustępuje wolnemu autu, do którego każe wsiąść misja, a innym autom z misji wtedy, gdy są bliżej. Telefon pokazuje na guziku to samo. */
    function lada(g, n) { var s = g.przy; return s && !(n && !n.kto && (n.cel || n.mis === 'm' && doBoku(g, n) < Math.hypot(g.x - s.x, g.y - s.y))) ? s : null; }
    function akcja(g) {
      if (g.stan !== 'ok') return;
      if (g.auto) {
        if (W.t < g.auto.wsDo) return; var c = g.auto, v = jazda(c), a = Math.atan2(c.vy, c.vx); if (c.T.lata && c.z > c.zg + 12) { info(g, 'Najpierw wyląduj', 'zle'); return; } if (c.dach) { info(g, 'Z dachu nie ma zejścia', 'zle'); return; } wysadz(g); zd('drzwi', g.x, g.y); if (v > 170 && W.t > g.nietyk) { powal(g, a, v * 0.55, 0.9); rana(g, v * 0.04, null); } return;
      }
      var n = najblAuto(g), s = lada(g, n); if (s) return uSklepu(g, s); if (!n) return;
      var ws = drzwi(g, n); if (n.kto) { var o = n.kto; if (!g.komp && zaprasza(n)) return dosiadz(g, n); if (jazda(n) > 95 || W.t < o.nietyk || W.tryb !== 'rywal') return; zaloga(n).forEach(function (o) { wysadz(o); powal(o, Math.atan2(o.y - n.y, o.x - n.x), 120, 0.9); info(o, g.nick + ' zabiera ci auto!', 'zle'); }); kradnie(g, 0.2); }
      else if (n.ai && n.ai.typ !== 'stoi') { // kierowca wylatuje tymi drzwiami, którymi ktoś wsiada, ląduje obok i ma o tym zdanie
        var k = n.T.pol ? 'glina' : '', bz = ws.y < 0 ? -1 : 1, sn = -Math.sin(n.a) * bz, cs = Math.cos(n.a) * bz, l = czlowiek(n.x + sn * (n.r + 6), n.y + cs * (n.r + 6), k ? { rola: 'glina', cel: g.pid, hp: 55, bron: 'korek' } : {}); if (!k) l.wyg = n.id * 7 % 1000; l.a = n.a; l.stan = 'leci'; l.vx = sn * 80 - Math.cos(n.a) * 74 + n.vx * 0.4; l.vy = cs * 80 - Math.sin(n.a) * 74 + n.vy * 0.4; l.z = 3; l.vz = 95; zd('oj', n.x, n.y); if (!k && Math.random() < 0.25) l.mszcz = g.pid; kradnie(g, n.T.pol ? 1.3 : 0.34);
      } else if (n.park || n.blokada || n.T.pol) kradnie(g, n.T.pol ? 1.1 : 0.12);
      wsiadz(g, n, ws); noweZlecenie(g);
    }
    /* Wsiadanie trwa pół sekundy, w pościgu krócej: krok do bliższych drzwi i fotel. Miejsce startu liczymy względem auta (x do przodu, y w prawo). Auto rusza po n.wsDo, a gaz trzymany wcześniej działa wtedy od razu. */
    function drzwi(g, n) { var dx = g.x - n.x, dy = g.y - n.y, ca = Math.cos(n.a), sa = Math.sin(n.a); return { x: dx * ca + dy * sa, y: dy * ca - dx * sa, a: g.a, t: W.t, ile: g.gw > 0 ? 0.4 : 0.48 }; }
    function kradnie(g, ile) { podpadl(g, ile); g.st.kradzieze = (g.st.kradzieze || 0) + 1; }
    function wsiadz(g, n, ws) { if (!n.skad) n.skad = [n.x, n.y]; g.ws = ws || null; n.wsDo = ws ? W.t + ws.ile : 0; n.ai = null; n.park = false; n.blokada = 0; n.kto = g; g.auto = n; n.spi = false; n.kiedy = W.t; g.plywa = false; g.z = 0; if (!n.T.moto) zd('drzwi', n.x, n.y, { f: ws ? 1 : 0 }); zd('wsiadl', n.x, n.y, { pid: g.pid, typ: n.typ, id: n.id }); info(g, n.T.n + (n.T.cena && !n.mis ? ', w dziupli ' + cena(n) + ' zł' : ''), 'auto'); }
    function skok(g) { if (g.stan === 'ok' && !g.auto && g.z <= g.zg + 0.5 && !g.plywa) { g.vz = 175; g.z += 0.6; zd('hop', g.x, g.y); } }
    function zmienBron(g, k) { var m = KOLEJ.filter(function (b) { return g.arsenal[b] > 0; }), i = m.indexOf(g.bron); wezBron(g, m[(i + (k || 1) + m.length) % m.length] || 'piesc'); }
    function wezBron(g, b) { if (!BRON[b] || !(g.arsenal[b] > 0) || g.bron === b) return; g.bron = b; g.laduje = 0; g.zaladuje = Math.max(g.zaladuje, W.t + 0.18); zd('klik', g.x, g.y); }
    function wMag(g, b) { var B = BRON[b], m = g.mag || (g.mag = {}); if (!B.mag) return 0; if (m[b] === undefined) m[b] = B.mag; return Math.min(m[b], Math.ceil(g.arsenal[b] || 0)); }
    function przeladuj(g) { var b = g.bron, B = BRON[b]; if (!B.mag || g.laduje || g.stan !== 'ok' || wMag(g, b) >= Math.min(B.mag, g.arsenal[b] || 0)) return; g.laduje = W.t + B.prz * (g.fory ? 0.7 : 1); g.odLad = W.t; zd('przeladuj', g.x, g.y, { br: b, ile: g.laduje - W.t }); }
    function pilnujMag(g) { // koniec przeładowania i dopełnianie w spokojnej chwili
      var B = BRON[g.bron]; if (g.laduje && W.t >= g.laduje) { g.laduje = 0; if (B.mag) (g.mag || (g.mag = {}))[g.bron] = B.mag; } if (!g.laduje && B.mag && W.t - g.cios > 2.2 && !g.atak) przeladuj(g);
    }
    function dajBron(g, b, ile) { g.arsenal[b] = BRON[b].ile ? Math.min(BRON[b].ile * 6, (g.arsenal[b] || 0) + (ile || BRON[b].ile)) : 1; if (KOLEJ.indexOf(b) > KOLEJ.indexOf(g.bron)) { g.bron = b; g.laduje = 0; } }
    function cena(c) { return Math.round(c.T.cena * (0.4 + 0.6 * Math.max(0, c.hp) / c.T.hp) * (W.zamowienie === c.typ ? 2 : 1) / 5) * 5; }
    function pieszo(g, dt) {
      var kx = g.k[0], ky = g.k[1], m = Math.min(1, Math.hypot(kx, ky)), v = (g.plywa ? 74 : 142 * (BRON[g.bron].wolno && g.atak ? BRON[g.bron].wolno : 1)) * (g.kawa > W.t ? 1.45 : 1), wAk = W.t - g.cios < 0.28;
      if (g.stan === 'lezy') { fizykaLotu(g, dt); if (W.t > g.do && g.z <= g.zg) { g.stan = 'ok'; g.z = g.zg; g.nietyk = Math.max(g.nietyk, W.t + 0.7); } }
      else {
        var pw = Math.min(1, (g.z > g.zg + 2 ? 3 : 12) * dt); g.vx += (kx * v - g.vx) * pw; g.vy += (ky * v - g.vy) * pw; if (m > 0.12) { if (!wAk) g.a = kat(g.a + kat(Math.atan2(ky, kx) - g.a) * Math.min(1, 14 * dt)); g.krok += dt * (4 + 8 * m); } g.x += g.vx * dt; g.y += g.vy * dt;
        var n = P.najazd(g.x, g.y), zg = n && n.h - g.z < 14 ? n.h : 0; if (g.z > zg + 0.1) { g.vz -= GRAW * dt; g.z += g.vz * dt; if (g.z <= zg) { if (g.vz < -340) { rana(g, (-g.vz - 340) * 0.25, null); } g.z = zg; g.vz = 0; } } else { g.z = zg; } g.zg = zg;
      }
      odScian(g, 9); odAut(g); zMuru(g, dt); var mo = P.mokro(g.x, g.y) && g.z < 4; if (mo && !g.plywa) { zd('plusk', g.x, g.y); g.plywa = true; g.stan = 'ok'; upusc(g, 'wszystko'); } else if (!mo && g.plywa) { g.plywa = false; g.wspina = W.t + 0.9; } /* przełazi przez murek na brzeg */
    }
    /* Mur zamku składa się z wąskich brył. Kto wskoczy między nie i sam nie wyjdzie, po chwili stoi znowu tam, gdzie był przed skokiem. */
    function zMuru(g, dt) {
      if (!P.wBudynku(g.x, g.y, 2, g.z)) { g.wMurze = 0; if (g.z <= g.zg + 0.5) { g.dobX = g.x; g.dobY = g.y; } return; }
      if (g.plywa || g.wspina > W.t || g.z > g.zg + 0.5 || !((g.wMurze += dt) > 0.3)) return; var x = g.dobX, y = g.dobY, k; g.wMurze = 0; g.vx = g.vy = 0;
      if (!(Math.hypot(x - g.x, y - g.y) < 160)) for (k = 0; k < 200; k++) { x = g.x + Math.cos(k * 2.4) * (12 + k); y = g.y + Math.sin(k * 2.4) * (12 + k); if (!P.wBudynku(x, y, 9) && !P.mokro(x, y)) break; } g.x = x; g.y = y;
    }
    /* pieszy nie przechodzi przez stojące ani wolno jadące auta: wypycha go najbliższy bok, najwyżej o 5 na krok, a na koniec ściana, żeby nie wpadł w mur */
    function odAut(g) {
      if (g.stan !== 'ok' || g.plywa) return; var byl = 0; W.auta.forEach(function (c) {
        var dx = g.x - c.x, dy = g.y - c.y, R = c.R + 5; if (dx > R || dx < -R || dy > R || dy < -R || c.tonie || c.T.woda || Math.abs(c.z - g.z) > 12 || jazda(c) > 85) return;
        var ca = Math.cos(c.a), sa = Math.sin(c.a), u = dx * ca + dy * sa, w = dy * ca - dx * sa, pu = c.T.dl / 2 + 4 - Math.abs(u), pw = c.T.sz / 2 + 4 - Math.abs(w); if (pu <= 0 || pw <= 0) return;
        if (pu < pw) u += u < 0 ? -Math.min(pu, 5) : Math.min(pu, 5); else w += w < 0 ? -Math.min(pw, 5) : Math.min(pw, 5); g.x = c.x + u * ca - w * sa; g.y = c.y + u * sa + w * ca; byl = 1;
      }); if (byl) odScian(g, 9);
    }
    function fizykaLotu(o, dt) { o.x += o.vx * dt; o.y += o.vy * dt; if (o.z > 0) { o.vz -= GRAW * dt; o.z += o.vz * dt; o.obr = (o.obr || 0) + dt * 7; if (o.z <= 0) { o.z = 0; if (o.vz < -140) { o.vz *= -0.35; o.z = 0.5; } else o.vz = 0; } } else { o.vx *= Math.exp(-6 * dt); o.vy *= Math.exp(-6 * dt); } }
    function odScian(o, r) {
      var bl = P.blisko(o.x, o.y), k, b, br = P.brzeg(o.x, o.y, o.z || 0); o.x = ogr(o.x, br.x + 12, br.x2 - 12); o.y = ogr(o.y, br.y + 12, br.y2 - 24);
      for (k = 0; k < bl.b.length; k++) { b = bl.b[k]; if (o.z > b.z || (b.nis && (o.plywa || o.wspina > W.t)) || o.x <= b.x - r || o.x >= b.x + b.w + r || o.y <= b.y - r || o.y >= b.y + b.h + r) continue; var l = o.x - b.x + r, p = b.x + b.w + r - o.x, g = o.y - b.y + r, d = b.y + b.h + r - o.y, mm = Math.min(l, p, g, d); if (mm === l) o.x -= l; else if (mm === p) o.x += p; else if (mm === g) o.y -= g; else o.y += d; o.mur = 1; }
      for (k = 0; k < bl.d.length; k++) { b = bl.d[k]; var x = o.x - b.x, y = o.y - b.y, q = Math.hypot(x, y), rr = r + (b.cienkie ? 0 : 4); if (q < rr && q > 0.01) { o.x = b.x + x / q * rr; o.y = b.y + y / q * rr; } }
    }

    /* ---------- broń ---------- */
    function namierz(kto, a, zas, st) { // lekkie wspomaganie celowania
      var naj = 0, w = null; function kand(o, waga, r0) { var d = odl(o, kto); if (d > zas || d < 6) return; var r = Math.abs(kat(Math.atan2(o.y - kto.y, o.x - kto.x) - a)); if (r > st + r0 / d) return; var oc = waga * (1.3 - r) * (1.3 - d / zas); if (oc > naj && (d < 60 || P.widac(kto.x, kto.y, o.x, o.y))) { naj = oc; w = o; } }
      if (W.tryb === 'rywal') W.gracze.forEach(function (o) { if (o !== kto && o.stan === 'ok' && W.t > o.nietyk) kand(o, 3, 10); }); W.ludzie.forEach(function (l) { if (l.stan === 'idzie') kand(l, l.rola === 'glina' || l.rola === 'zbir' ? 3 : l.mszcz ? 2.4 : 1, 8); else if (l.rola && l.hp > 0 && l.stan !== 'koniec') kand(l, 2, 8); }); W.auta.forEach(function (c) { if (c !== kto.auto && !c.wrak && (c.cel === 1 || (c.ai && c.T.pol))) kand(c, c.cel ? 2.6 : 1.2, 20); }); return w;
    }
    function atakuj(g) {
      if (g.stan !== 'ok' || W.t < g.zaladuje || g.plywa) return; var B = BRON[g.bron]; if (azyl(g)) { g.zaladuje = W.t + 0.5; if (!(W.t < g.azylT)) { g.azylT = W.t + 5; info(g, 'Na Jasnej Górze się nie strzela', 'wazne'); } return; } if (g.auto && B.wrecz) { if (!(W.t < g.golaT)) { g.golaT = W.t + 6; info(g, 'Do strzelania z auta potrzebna broń'); } return; } if (g.auto && (g.auto.T.lata && !B.v)) return; if (g.laduje) return; if (B.mag && wMag(g, g.bron) <= 0) return przeladuj(g); g.zaladuje = W.t + B.co; g.cios = W.t;
      var a = g.bot && Math.hypot(g.k[0], g.k[1]) > 0.2 && !g.auto ? Math.atan2(g.k[1], g.k[0]) : g.auto && g.bot ? g.auto.a : g.patrzy, c = namierz(g, a, B.wrecz ? 60 : B.zas || 380, B.wrecz ? 1.4 : 0.42), o = c && (c.auto || c); if (c) { var t = B.v ? odl(c, g) / B.v : 0; a = Math.atan2(o.y + (o.vy || 0) * t - g.y, o.x + (o.vx || 0) * t - g.x); } if (!g.auto) g.a = a; if (g.komp) a += los(-0.15, 0.15);
      if (B.wrecz) { zd('rzut', g.x, g.y); ciosWrecz(g, a, B); return; } halas(g.x, g.y, 300); podpadl(g, B.co < 0.1 ? 0.006 : 0.03);
      if (B.rzut) { var d = c ? ogr(odl(c, g), 60, 340) : 220; W.pociski.push({ x: g.x, y: g.y, z: 16, vx: Math.cos(a) * d / 0.85 + (g.auto ? g.auto.vx * 0.6 : 0), vy: Math.sin(a) * d / 0.85 + (g.auto ? g.auto.vy * 0.6 : 0), vz: 210, t: W.t, co: B.plonie ? 'zupa' : 'petarda', kto: g, B: B }); zd('rzut', g.x, g.y); }
      else { for (var k = 0; k < (B.srut || 1); k++) strzel(g, a + (B.rozp ? los(-B.rozp, B.rozp) : 0), B, g, g.bron, (g.auto ? g.auto.z : g.z) + 12, 0, k, c ? pion(g, o) : 0); }
      if (B.mag) g.mag[g.bron] = wMag(g, g.bron) - 1; if (--g.arsenal[g.bron] <= 0) { delete g.arsenal[g.bron]; info(g, 'Koniec amunicji: ' + B.n, 'zle'); zmienBron(g, 1); }
    }
    function pion(od, o) { var dz = (o.auto ? o.auto.z : o.z || 0) - (od.auto ? od.auto.z : od.z || 0); return Math.abs(dz) > 8 ? Math.atan2(dz, Math.max(1, odl(od, o) - (od.auto ? od.auto.r + 8 : 1))) : 0; }
    function strzel(od, a, B, kto, co, z, dl, n, fi) { var q = od.auto ? od.auto.r + 8 : 1, cf = Math.cos(fi || 0); W.pociski.push({ x: od.x + Math.cos(a) * q, y: od.y + Math.sin(a) * q, z: z || 12, vx: Math.cos(a) * B.v * cf, vy: Math.sin(a) * B.v * cf, vz: dl ? -(z - 10) / (dl / B.v) : Math.sin(fi || 0) * B.v, t: W.t, do: W.t + (B.zas || 400) / B.v, co: B.rakieta ? 'rakieta' : 'kulka', br: co, kto: kto, npc: kto ? null : od, dm: B.dm, B: B }); if (!n) zd('strzal', od.x, od.y, { br: co, a: a, z: z || 12, pid: kto ? kto.pid : '', wa: od.auto ? 1 : 0 }); }
    function traf(g, o, co) { if (g) zd('traf', o.x, o.y, { pid: g.pid, w: co, z: (o.z || 0) + 12, pad: o.hp !== undefined && o.hp <= 0 ? 1 : 0 }); }
    function ciosWrecz(g, a, B) {
      var tr = false; W.gracze.forEach(function (o) { if (o === g || o.auto || o.stan !== 'ok' || W.tryb !== 'rywal' || !wLuku(g, o, a, B.zas)) return; tr = true; powal(o, a, 130, 0.8); zgub(o, Math.min(60, Math.max(8, o.kasa * 0.04))); rana(o, B.dm, g); });
      W.ludzie.forEach(function (l) { if (l.stan === 'leci' || !wLuku(g, l, a, B.zas)) return; tr = true; trafCzlowieka(l, B.dm, a, B.dm > 20 ? 130 : 60, g); });
      if (!tr) { var c = W.auta.filter(function (q) { return !q.wrak && Math.hypot(q.x - g.x - Math.cos(a) * 14, q.y - g.y - Math.sin(a) * 14) < q.r + 12 && q !== g.auto; })[0]; if (c) { tr = true; obrazenia(c, B.dm * 0.3, g, 0); zd('stuk', c.x, c.y, { sila: 90 }); podpadl(g, 0.04); } } if (tr) zd('klap', g.x, g.y);
    }
    function wLuku(g, o, a, zas) { return odl(g, o) < zas && Math.abs(kat(Math.atan2(o.y - g.y, o.x - g.x) - a)) < 0.9 && Math.abs((o.z || 0) - g.z) < 16; }
    function pocisk(p, dt) {
      var px = p.x, py = p.y; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; function tor(o) { var ax = p.x - px, ay = p.y - py, u = ogr(((o.x - px) * ax + (o.y - py) * ay) / (ax * ax + ay * ay || 1), 0, 1); return Math.hypot(o.x - px - ax * u, o.y - py - ay * u); } var g = p.kto, i, o, a = Math.atan2(p.vy, p.vx), bu;
      if (p.co === 'zupa') { p.vz -= GRAW * dt; if (p.z < 1.5 || P.wBudynku(p.x, p.y, 2, p.z)) { p.kon = 1; if (P.wBudynku(p.x, p.y, 2, p.z)) { p.x = px; p.y = py; } zd('rozlew', p.x, p.y, {}); if (!P.mokro(p.x, p.y)) { W.ogniska.push({ x: p.x, y: p.y, r: 52, t: W.t, do: W.t + 7, kto: g, B: p.B, n: 0 }); if (W.ogniska.length > 14) W.ogniska.shift(); } podpadl(g, 0.2); } return; }
      if (p.co === 'petarda') { p.vz -= GRAW * dt; if (p.z < 2) { p.z = 2; p.vz *= -0.35; p.vx *= 0.5; p.vy *= 0.5; } if (P.wBudynku(p.x, p.y, 2, p.z)) { p.vx *= -0.4; p.vy *= -0.4; p.x += p.vx * dt * 2; p.y += p.vy * dt * 2; } if (W.t - p.t > 1.5) { p.kon = 1; wybuch(p.x, p.y, 125, p.B.dm, g); podpadl(g, W.misje && W.misje.wTrakcie() ? 0.08 : 0.25); } return; }
      bu = P.wBudynku(p.x, p.y, 0, p.z); if (W.t > p.do || bu || p.z < 0) { p.kon = 1; if (p.co === 'rakieta') { wybuch(p.x, p.y, 135, p.dm, g, p.z); podpadl(g, 0.3); } else if (bu || p.z < 0) zd('iskra', p.x, p.y, { z: Math.max(1, p.z) }); return; }
      function koniec() { p.kon = 1; if (p.co === 'rakieta') { wybuch(p.x, p.y, 135, p.dm, g, p.z); podpadl(g, 0.3); return true; } return false; }
      if (W.heli && g && !W.heli.pada && Math.hypot(W.heli.x - p.x, W.heli.y - p.y) < 46 && (p.co === 'rakieta' || W.t - p.t > 0.04)) { W.heli.hp -= p.co === 'rakieta' ? 200 : p.dm * 0.6; W.heli.przez = g.pid; traf(g, W.heli, 'auto'); zd('iskra', p.x, p.y, { z: W.heli.z }); p.kon = 1; if (p.co === 'rakieta') zd('bum', p.x, p.y, { r: 80, z: W.heli.z }); return; }
      for (i = 0; i < W.gracze.length; i++) { o = W.gracze[i]; if (o === g || g && g.auto && o.auto === g.auto || o.stan === 'nie' || W.t < o.nietyk || (g && W.tryb !== 'rywal') || Math.abs((o.auto ? o.auto.z : o.z) + 9 - p.z) > 22) continue; if (tor(o) < (o.auto ? o.auto.r + 9 : 13)) { if (koniec()) return; if (o.auto) { obrazenia(o.auto, p.dm * 0.7, g, 0); if (Math.random() < 0.4) rana(jeden(zaloga(o.auto)), p.dm * 0.35, g); zd('iskra', p.x, p.y, { z: p.z }); } else { rana(o, p.dm, g); o.vx += Math.cos(a) * 30; o.vy += Math.sin(a) * 30; if (g && W.tryb === 'rywal' && Math.random() < 0.3) zgub(o, Math.min(30, o.kasa * 0.03)); } traf(g, o, 'cialo'); if (g) g.st.celne = (g.st.celne || 0) + 1; return; } }
      for (i = 0; i < W.ludzie.length; i++) { o = W.ludzie[i]; if (o === p.npc || (p.byli && p.byli.indexOf(o.id) >= 0) || o.stan === 'koniec' || (!g && (o.rola === 'glina' || o.rola === p.npc.rola)) || Math.abs(o.z + 9 - p.z) > 20 || tor(o) > 12) continue; if (koniec()) return; trafCzlowieka(o, p.dm, a, p.dm > 12 ? 90 : 40, g); traf(g, o, 'cialo'); if (p.br === 'wiatr' && g) { p.kon = 0; (p.byli = p.byli || []).push(o.id); p.dm *= 0.6; continue; } return; }
      for (i = 0; i < W.auta.length; i++) { o = W.auta[i]; if ((g && o === g.auto) || o.kto || o.tonie || Math.abs(o.z + o.T.wy / 2 - p.z) > o.T.wy + 6 || (!g && o.T.pol) || odl(o, p) > o.R) continue; var ca = Math.cos(o.a), sa = Math.sin(o.a), dx = p.x - o.x, dy = p.y - o.y; if (Math.abs(dx * ca + dy * sa) < o.T.dl / 2 && Math.abs(-dx * sa + dy * ca) < o.T.sz / 2 + 2) { if (koniec()) return; if (g) { obrazenia(o, p.dm * 0.55, g, 0); if (o.ai && !o.T.pol && o.ai.typ === 'ruch') o.ai.panika = W.t + 6; if (o.T.pol) podpadl(g, 0.05); traf(g, o, 'auto'); } zd('iskra', p.x, p.y, { z: p.z }); return; } }
    }

    /* płonąca kałuża po gorącej zupie */
    function ogniska(dt) {
      for (var i = 0; i < W.ogniska.length; i++) {
        var o = W.ogniska[i]; if (W.t > o.do) { o.kon = 1; continue; } if (W.t < o.n) continue; o.n = W.t + 0.35;
        W.ludzie.forEach(function (l) { if (l.stan === 'koniec' || l.stan === 'leci' || Math.hypot(l.x - o.x, l.y - o.y) > o.r) return; if (l.rola) trafCzlowieka(l, o.B.dm, Math.atan2(l.y - o.y, l.x - o.x), 70, o.kto); else { l.strach = W.t + 2; var h = Math.hypot(l.x - o.x, l.y - o.y) || 1; l.sx = (l.x - o.x) / h; l.sy = (l.y - o.y) / h; } });
        W.gracze.forEach(function (g) { if (g.auto || g.stan !== 'ok' || g.z > 12 || g.plywa || Math.hypot(g.x - o.x, g.y - o.y) > o.r || (W.tryb !== 'rywal' && g !== o.kto)) return; rana(g, g === o.kto ? 5 : 11, g === o.kto ? null : o.kto); });
        W.auta.forEach(function (c) { if (!c.wrak && !c.T.woda && c.z < 10 && !(c.kto && W.tryb !== 'rywal') && Math.hypot(c.x - o.x, c.y - o.y) < o.r + c.T.sz) obrazenia(c, 7, o.kto, 0); });
      }
      W.ogniska = zywe(W.ogniska);
    }

    /* ---------- ludzie: przechodnie, policjanci, zbiry ---------- */
    function czlowiek(x, y, o) { o = o || {}; var l = { id: ++id, x: x, y: y, vx: 0, vy: 0, z: 0, vz: 0, a: los(-3, 3), stan: 'idzie', kw: null, v: los(38, 58), wyg: Math.floor(los(0, 1000)), krok: los(0, 9), do: 0, obr: 0, strach: 0, ur: W.t, rola: o.rola || '', hp: o.hp || 30, bron: o.bron || '', cel: o.cel || '', woz: o.woz || 0, mis: o.mis || '', str: W.t + los(0.6, 1.6), stoi: o.stoi || 0, zas: o.zas || 460, ma: o.ma || 0, zaj: undefined, mowi: undefined, zeg: undefined, mysl: undefined, b: undefined, mur: undefined, plaza: undefined, zwr: undefined }; W.ludzie.push(l); return l; } // te pola są tu od początku, żeby wszyscy ludzie mieli jeden kształt (szybsze pętle)
    function nowyPrzechodzien(min, max) { if (Math.random() < 0.46 && zZajeciem(min, max)) return; for (var k = 0; k < 14; k++) { var g = jeden(widzowie()), q = P.kwartal(g ? g.x + los(-max, max) : los(0, P.SZER), g ? g.y + los(-max, max) : los(0, P.WYS)); if (!q || q.typ === 'W') continue; var b = Math.floor(los(0, 4)), s = Math.random(), m = 14, y2 = q.typ === 'E' ? P.LAD - 20 : q.y2, x = b < 2 ? q.x + s * (q.x2 - q.x) : b === 2 ? q.x - m : q.x2 + m, y = b > 1 ? q.y + s * (y2 - q.y) : b === 0 ? q.y - m : y2 + (q.typ === 'E' ? -m : m), d = najDal(x, y); if (d > min && d < max * 1.3 && tuPatrza(x) && !P.mokro(x, y) && !P.wBudynku(x, y, 8) && !wKadrze(x, y, 1100)) { var l = czlowiek(x, y); l.kw = q; l.zeg = Math.random() < 0.5 ? 1 : -1; if (q.typ === 'E') l.plaza = 1; return; } } }
    function trafCzlowieka(l, dm, a, sila, kto) {
      if (l.stan === 'koniec') return; if (l.kontakt && l.mis) { zd('oj', l.x, l.y); return; } l.hp -= dm; if (kto) { l.oprawca = kto.pid; if (l.rola === 'glina') podpadl(kto, 0.35); else if (!l.rola) { podpadl(kto, 0.16); if (!l.piel && Math.random() < 0.2) l.mszcz = kto.pid; } }
      if (dm > 12 || l.hp <= 0 || !l.rola) lec(l, a, sila, kto); else { l.vx += Math.cos(a) * 60; l.vy += Math.sin(a) * 60; zd('oj', l.x, l.y); }
    }
    function lec(l, a, sila, kto) {
      l.stan = 'leci'; l.vx = Math.cos(a) * sila; l.vy = Math.sin(a) * sila; l.vz = 90 + sila * 0.35; l.z = Math.max(1, l.z); zd('oj', l.x, l.y);
      if (kto && !l.oskub) { l.oskub = 1; var n = Math.floor(los(1, 4)); while (n--) moneta(l.x, l.y, Math.floor(los(4, 13)) * mn(), 90); if (!l.rola) kto.st.potraceni = (kto.st.potraceni || 0) + 1; }
    }
    function lecz(l) { l.stan = 'idzie'; l.obr = 0; l.oskub = 0; if (!l.rola) { l.strach = W.t + 2.5; l.hp = 30; } }
    /* ---------- życie ulicy: część przechodniów siedzi, czeka, gada, handluje, zamiata ---------- */
    /* Miejsca (W.miejsca) bierzemy z planu: ławki, przystanki, krzesła, leżaki, stragany, kosze, fontanny, bulwary. Jedno miejsce to jedna osoba:
       co, x, y, a = dokąd patrzy, sie = wysokość siedziska, q = przedmiot (rozbity = miejsca nie ma), dach, br = tuż przy chodniku, więc można tu przysiąść po drodze.
       Ludzi nie przybywa: zajęcie dostaje mniej więcej co drugi z tych, którzy i tak chodziliby w kółko. l.zaj.s mówi, jak bardzo ktoś już siedzi (0 idzie, 1 na miejscu). */
    var DZIEN = { opala: 1, sprzedaje: 1, kupuje: 1, zamiata: 1, zdjecie: 1 };
    function kierunekGratu(q) { // ławka patrzy na coś, a nie w losową stronę; w dolinie kąt jest zapisany w położeniu i tam zostaje, jak był
      if (q.kr !== undefined) return q.kr; var w, k; if (q.t === 'przystanek') { w = P.wjazd(q.x, q.y); return Math.atan2(w.y - q.y, w.x - q.x) || 0.01; }
      if (q.t !== 'lawka' && q.t !== 'krzeslo' && q.t !== 'lezak') return undefined; if (q.x > P.MIASTO) return (q.x * 7 + q.y) % 6 || 0.01; if (q.t === 'lezak') return -PI / 2 + (Math.abs(q.x) % 1 - 0.5) * 0.7; // głową do miasta, stopami do morza
      if (q.t === 'krzeslo') { w = null; P.ozdoby.forEach(function (o) { if (o.t === 'parasol' && (!w || odl(o, q) < odl(w, q))) w = o; }); return w ? Math.atan2(w.y - q.y, w.x - q.x) || 0.01 : undefined; }
      k = P.kwartal(q.x, q.y); if (!k) return undefined; if (k.typ === 'Y') return q.y < (k.y + k.y2) / 2 ? -PI / 2 : PI / 2; w = k.typ === 'P' ? { x: (k.x + k.x2) / 2 - 60, y: (k.y + k.y2) / 2 - 10 } : { x: (k.x + k.x2) / 2, y: (k.y + k.y2) / 2 }; return Math.atan2(w.y - q.y, w.x - q.x) || 0.01;
    }
    function spiszMiejsca() {
      var t = W.miejsca = []; function m(co, x, y, a, waga, o) { if (co !== 'spacer' && (P.mokro(x, y) || P.naJezdni(x, y) || co !== 'sprzedaje' && P.wBudynku(x, y, 2))) return null; var w = { co: co, x: x, y: y, a: a, waga: waga, sie: 0, q: null }, k; for (k in o) w[k] = o[k]; t.push(w); return w; }
      function przy(q, x, z) { var c = Math.cos(q.kr), s = Math.sin(q.kr); return [q.x + c * x - s * z, q.y + s * x + c * z]; }
      function dwa(q, x, z1, z2, sie, o) { var p = przy(q, x, z1), r = przy(q, x, z2), a = m('siedzi', p[0], p[1], q.kr, 1, o), b = m('siedzi', r[0], r[1], q.kr, 1, o); if (a) { a.par = b; a.sie = sie; a.q = q; } if (b) { b.par = a; b.sie = sie; b.q = q; b.nr = 1; } }
      W.graty.forEach(function (q) {
        var p; if (q.t === 'lawka') dwa(q, -0.3, -3.9, 3.9, 5.2, { br: 1 }); else if (q.t === 'krzeslo') m('siedzi', q.x, q.y, q.kr, 1.6, { q: q, sie: 4.6 });
        else if (q.t === 'przystanek') { dwa(q, -1.5, -7, 2.5, 6, { br: 1, dach: 1 }); p = przy(q, 9, 8); m('czeka', p[0], p[1], q.kr, 1, { q: q, br: 1, dach: 1 }); p = przy(q, 11, -8); m('czeka', p[0], p[1], q.kr, 0.7, { q: q, br: 1, dach: 1 }); }
        else if (q.t === 'lezak') { p = przy(q, -8.3, 0); m('opala', p[0], p[1], kat(q.kr + PI), 2, { q: q }); }
        else if (q.t === 'kosz') { p = P.wjazd(q.x, q.y); var a = Math.atan2(p.y - q.y, p.x - q.x); m('zamiata', q.x + Math.cos(a) * 5 - Math.sin(a) * 17, q.y + Math.sin(a) * 5 + Math.cos(a) * 17, a + PI / 2, 0.35, { q: q }); }
      });
      P.budynki.forEach(function (b) {
        var i, a, x, y, cx = b.x + b.w / 2, cy = b.y + b.h / 2; if (b.styl === 'stragan') { m('sprzedaje', cx, b.y + 1, PI / 2, 2.4, { dach: 1 }); m('kupuje', b.x + 13, b.y + b.h + 3, -PI / 2, 1.2, { dach: 1 }); m('kupuje', b.x + 43, b.y + b.h + 4, -PI / 2, 1, { dach: 1 }); }
        else if (b.styl === 'fontanna' || b.styl === 'bank' || b.styl === 'kosciol') for (i = 0; i < 4; i++) { a = PI / 2 + i * PI / 2 + 0.2; x = cx + Math.cos(a) * (b.w / 2 + 52); y = cy + Math.sin(a) * (b.h / 2 + 52); if (!P.wBudynku(x, y, 9) && !P.mokro(x, y) && P.kwartal(x, y) === P.kwartal(cx, cy)) m('zdjecie', x, y, Math.atan2(cy - y, cx - x), 0.9); }
      });
      P.kwartaly.forEach(function (k) { if (k.typ === 'W') [k.x - 20, k.x2 + 20].forEach(function (x) { for (var y = k.y + 70, n = 0; y < k.y2 - 60; y += 260, n++) m('spacer', x + (n % 2 ? 4 : -2), y, PI / 2, n % 3 === 2 ? 0.7 : 1.1, { y1: k.y + 30, y2: k.y2 - 30, v: n % 3 === 2 ? 104 : 0 }); }); });
    }
    function dzien(o) { return W.godz > 6.5 - o && W.godz < 20.5 + o; }
    function pustePrzy(x, y, d) { // miejsca w kwadracie wokół punktu, których nikt nie zajmuje i które mają teraz sens
      var dz = dzien(0), t = W.miejsca.filter(function (m) { return m.x - x < d && x - m.x < d && m.y - y < d && y - m.y < d && !(m.q && m.q.lot) && (dz || !DZIEN[m.co]) && (W.deszcz < 0.35 || m.dach); }), i;
      if (t.length) W.ludzie.forEach(function (l) { if (l.zaj && l.zaj.m && (i = t.indexOf(l.zaj.m)) >= 0) t.splice(i, 1); }); return t;
    }
    function przyScence(x, y, d) { return W.scenka && Math.hypot(W.scenka.x - x, W.scenka.y - y) < d; }
    function zajmij(l, m, od) { // od: od razu na miejscu (człowiek powstaje poza wzrokiem graczy)
      l.zaj = { m: m, co: m.co, x: m.x, y: m.y, a: m.a, sie: m.sie, nr: m.nr || 0, s: od ? 1 : 0, f: los(0, 9), do: m.br ? W.t + los(16, 55) : 1e9, x0: m.x, y0: m.y, a0: m.a, idzie: 0 };
      if (m.sie) { var c = Math.cos(m.a), s = Math.sin(m.a), z = m.nr ? 9 : -9; l.zaj.x0 += c * 8; l.zaj.y0 += s * 8; if (m.br && P.wBudynku(l.zaj.x0, l.zaj.y0, 8)) { l.zaj.x0 = m.x - s * z; l.zaj.y0 = m.y + c * z; } } /* siada od przodu, a gdy przed ławką jest murek, to z boku */ if (od) { l.x = m.x; l.y = m.y; l.a = m.a; } if (m.v) l.v = m.v; return l;
    }
    function wstan(l) { l.zaj = null; l.mowi = 0; l.b = undefined; l.mysl = W.t + los(9, 20); l.kw = P.kwartal(l.x, l.y) || l.kw; if (l.v > 60) l.v = los(38, 58); }
    function zZajeciem(min, max) {
      var g = jeden(widzowie()), k, m, t, s, i; if (!g) return false; if (Math.random() < 0.3) return przyMurze(g, min, max); t = pustePrzy(g.x, g.y, max * 1.1);
      for (k = 0; k < 6 && t.length; k++) { s = 0; for (i = 0; i < t.length; i++) s += t[i].waga; s *= Math.random(); i = 0; while (i < t.length - 1 && (s -= t[i].waga) > 0) i++; m = t.splice(i, 1)[0]; if (najDal(m.x, m.y) < min || !tuPatrza(m.x) || przyScence(m.x, m.y, 150) || W.t > 0.5 && wKadrze(m.x, m.y, 1100) || W.auta.some(function (c) { return Math.abs(c.x - m.x) < 26 && Math.abs(c.y - m.y) < 26; })) continue; zajmij(czlowiek(m.x, m.y), m, 1); return true; } return false;
    }
    function przyMurze(g, min, max) { // pod ścianą, twarzą do ulicy: ktoś z telefonem albo dwoje w rozmowie
      for (var k = 0; k < 8; k++) {
        var q = P.kwartal(g.x + los(-max, max), g.y + los(-max, max)); if (!q || q.typ === 'W' || q.typ === 'E') continue; var b = Math.floor(los(0, 4)), s = los(0.08, 0.92), x = b < 2 ? q.x + s * (q.x2 - q.x) : b === 2 ? q.x - 6 : q.x2 + 6, y = b > 1 ? q.y + s * (q.y2 - q.y) : b === 0 ? q.y - 6 : q.y2 + 6;
        if (najDal(x, y) < min || !tuPatrza(x) || P.mokro(x, y) || P.naJezdni(x, y) || P.wBudynku(x, y, 5) || przyScence(x, y, 150) || W.t > 0.5 && wKadrze(x, y, 1100)) continue;
        if (Math.random() < 0.36) { zajmij(czlowiek(x, y), { co: 'telefon', x: x, y: y, a: [-PI / 2, PI / 2, PI, 0][b] + los(-0.4, 0.4), sie: 0 }, 1).zaj.do = W.t + los(25, 80); return true; }
        var dx = b < 2 ? 5.2 : 0, dy = b < 2 ? 0 : 5.2, a = b < 2 ? 0 : PI / 2, o = zajmij(czlowiek(x, y), { co: 'gada', x: x - dx, y: y - dy, a: a, sie: 0 }, 1), r = zajmij(czlowiek(x, y), { co: 'gada', x: x + dx, y: y + dy, a: kat(a + PI), sie: 0, nr: 1 }, 1); o.zaj.z = r; r.zaj.z = o; r.zaj.f = o.zaj.f; return true;
      } return false;
    }
    function przysiadz(l) { var t = pustePrzy(l.x, l.y, 66).filter(function (m) { return m.br && (m.x > P.MIASTO) === (l.x > P.MIASTO) && !przyScence(m.x, m.y, 150) && !P.wBudynku((m.x + l.x) / 2, (m.y + l.y) / 2, 4) && !P.naJezdni((m.x + l.x) / 2, (m.y + l.y) / 2); }); if (t.length) zajmij(l, jeden(t)); }
    function zajecie(l, dt) { // ruch kogoś, kto ma zajęcie: dojście, siadanie, trwanie na miejscu, wstawanie
      var z = l.zaj, m = z.m, sie = z.sie > 0, px, py, d, u, dosc = W.t > z.do || W.deszcz > 0.35 + l.id % 10 * 0.05 && !m.dach || !dzien(l.id % 10 * 0.05) && DZIEN[z.co]; if (z.co === 'spacer') { if (l.y > m.y2) z.tyl = 1; if (l.y < m.y1) z.tyl = 0; if (z.tyl === undefined) z.tyl = l.id % 2; idz(l, m.x, l.y + (z.tyl ? -60 : 60), l.v, dt); return; }
      if (!sie && W.t > (z.spr || 0) && !m.par) { z.spr = W.t + 1.5; if ((W.punkty || []).some(function (p) { return Math.abs(p.x - l.x) < 62 && Math.abs(p.y - l.y) < 62; })) z.do = 0; } // nie zasłaniamy zleceniodawcy
      if (z.co === 'zamiata') { if (dosc) return wstan(l); u = Math.sin(W.t * 0.32 + z.f) * 15; px = z.x + Math.cos(z.a) * u; py = z.y + Math.sin(z.a) * u; idz(l, px, py, Math.min(8.6, Math.hypot(px - l.x, py - l.y) * 3), dt); return; }
      if (!z.s) { d = Math.hypot(z.x0 - l.x, z.y0 - l.y); if (d > 4) { z.idzie += dt; if (z.idzie > 9) return wstan(l); idz(l, z.x0, z.y0, Math.min(l.v, d * 4 + 14), dt); return; } z.s = 0.01; z.a1 = l.a; z.x1 = l.x; z.y1 = l.y; }
      if (dosc) { z.s -= dt * 1.6; if (z.s <= 0) return wstan(l); z.a1 = z.a; z.x1 = z.x0; z.y1 = z.y0; } else if (z.s < 1) z.s = Math.min(1, z.s + dt * 1.7);
      l.vx *= Math.exp(-9 * dt); l.vy *= Math.exp(-9 * dt); u = z.s * z.s * (3 - 2 * z.s); if (z.s < 1 && z.x1 !== undefined) { l.x = z.x1 + (z.x - z.x1) * u; l.y = z.y1 + (z.y - z.y1) * u; l.a = kat(z.a1 + kat(z.a - z.a1) * u); } else if (sie || z.co === 'opala') { l.x = z.x; l.y = z.y; l.a = z.a; } else { l.a = kat(l.a + kat(z.a - l.a) * Math.min(1, 5 * dt)); if (Math.hypot(l.x - z.x, l.y - z.y) > 4) { z.s = 0; z.x0 = z.x; z.y0 = z.y; z.idzie = 0; } } // potrącony barkiem wraca na swoje miejsce
      if (z.co === 'gada') { d = z.z; if (!d || !d.zaj || d.zaj.z !== l || d.zgas) { z.co = 'telefon'; z.do = W.t + los(4, 20); l.mowi = 0; return; } } else if (m.par) { if (W.t > (z.spr || 0)) { z.spr = W.t + 1.2; z.z = W.ludzie.filter(function (o) { return o.zaj && o.zaj.m === m.par && o.zaj.s >= 1; })[0] || null; } }
      l.mowi = z.s >= 1 && (z.z ? Math.floor((W.t + (m.par ? m.x + m.par.x : z.f)) / 2.7) % 2 === z.nr : z.co === 'sprzedaje' && Math.floor((W.t + z.f) / 2.3) % 3 === 0) ? 1 : 0;
    }
    function osoba(l, dt) {
      if (l.zaj && (l.stan !== 'idzie' || l.mszcz || l.strach > W.t || l.zaj.q && l.zaj.q.lot || l.zaj.m.q && l.zaj.m.q.lot)) wstan(l);
      if (l.stan === 'leci') { fizykaLotu(l, dt); odScian(l, 7); if (l.z <= 0 && Math.hypot(l.vx, l.vy) < 15) { if (l.rola && l.hp <= 0) { l.stan = 'koniec'; l.do = W.t + 9; zd('pokonany', l.x, l.y, { rola: l.rola, id: l.id, przez: l.oprawca || '', mis: l.mis }); var k = gracz(l.oprawca); if (k && l.bron && BRON[l.bron].ile && Math.random() < 0.6) W.skrzynki.push({ x: l.x, y: l.y, co: l.bron, ile: Math.ceil(BRON[l.bron].ile / 3), t: W.t, zn: W.t + 40 }); } else { l.stan = 'lezy'; l.do = W.t + los(1.6, 2.8); } } if (P.mokro(l.x, l.y) && l.z < 2) { zd('plusk', l.x, l.y); if (l.rola) zd('pokonany', l.x, l.y, { rola: l.rola, id: l.id, przez: l.oprawca || '', mis: l.mis }); l.zgas = true; } return; }
      if (l.stan === 'koniec') { if (W.t > l.do) l.zgas = true; return; } if (l.stan === 'lezy') { if (W.t > l.do) lecz(l); return; }
      if (l.rola || l.mszcz) return wojak(l, dt); if (l.stoi) { l.vx = l.vy = 0; if (l.strach < W.t) return; }
      if (l.piel && !(l.strach > W.t)) return wSzyku(l, dt);
      if (l.zaj) return zajecie(l, dt); if (W.scenka && !(l.strach > W.t) && W.t > (l.zwr || 0) && przyScence(l.x, l.y, 145) && (W.scenka.x - l.x) * l.vx + (W.scenka.y - l.y) * l.vy > 0) { l.zwr = W.t + 4; l.zeg = -(l.zeg || 1); } // rozmowa: przechodnie zawracają, zamiast wejść między ludzi
      if (W.t > (l.mysl || (l.mysl = W.t + los(1, 14)))) { l.mysl = W.t + los(4, 10); if (Math.random() < 0.4) { przysiadz(l); if (l.zaj) return; } }
      var q = l.kw || (l.kw = P.kwartal(l.x, l.y) || P.kwartaly[0]), m = 14, x1 = q.x - m, y1 = q.y - m, x2 = q.x2 + m, y2 = q.typ === 'E' ? P.LAD - 24 : q.y2 + m, v = l.v, cx, cy; if (!l.zeg) l.zeg = 1;
      if (l.strach > W.t) { cx = l.x + (l.sx || 1) * 50; cy = l.y + (l.sy || 1) * 50; v = 128; }
      else { // obchód kwartału chodnikiem
        var d = [Math.abs(l.y - y1), Math.abs(l.x - x2), Math.abs(l.y - y2), Math.abs(l.x - x1)], b = d.indexOf(Math.min.apply(null, d)); if (l.b === undefined || d[l.b] > 30) l.b = b; b = l.b; var zw = l.zeg > 0 ? [[x2, y1], [x2, y2], [x1, y2], [x1, y1]] : [[x1, y1], [x2, y1], [x2, y2], [x1, y2]], c = zw[b]; if (Math.hypot(c[0] - l.x, c[1] - l.y) < 12) { l.b = (b + (l.zeg > 0 ? 1 : 3)) % 4; c = zw[l.b]; } cx = c[0]; cy = c[1]; if (l.b === 0) cy = y1; if (l.b === 2) cy = y2;
      }
      idz(l, cx, cy, v, dt); if (l.mur && l.strach > W.t) { l.sx = los(-1, 1); l.sy = los(-1, 1); } if (P.mokro(l.x, l.y)) { l.x -= l.vx * dt * 3; l.y -= l.vy * dt * 3; l.strach = 0; l.zeg = -l.zeg; }
    }
    /* Pielgrzymki: sześć grup idzie bez końca w kółko, Alejami pod Jasną Górę, dookoła wałów i z powrotem chodnikiem przy kamienicach.
       Miejsce każdej grupy liczy się cały czas, dzień i noc; ludzie stają na trasie, gdy ktoś z graczy jest w pobliżu doliny. */
    var PT = 46, PIL = 16, PK = ['#f3c21a', '#2f7fc4', '#3f9a4a', '#d8452e', '#f4f1ea', '#f08a24'], PTR = [[9282, 2960], [10882, 2960], [10882, 3538], [11938, 3538], [11938, 2382], [10882, 2382], [10882, 2678], [9282, 2678]], PCA = 0, pielT = 0;
    var PDL = PTR.map(function (p, i) { var n = PTR[(i + 1) % PTR.length], d = Math.hypot(n[0] - p[0], n[1] - p[1]); PCA += d; return d; });
    W.piel = PK.map(function (kol, i) { return { s: 760 + i * PCA / PK.length, kol: kol, l: [], jest: 0 }; });
    function naTrasie(s, bok) { s = (s % PCA + PCA) % PCA; for (var i = 0; i < PDL.length - 1 && s > PDL[i]; i++) s -= PDL[i]; var a = PTR[i], b = PTR[(i + 1) % PTR.length], dx = (b[0] - a[0]) / PDL[i], dy = (b[1] - a[1]) / PDL[i]; return { x: a[0] + dx * s - dy * bok, y: a[1] + dy * s + dx * bok, a: Math.atan2(dy, dx) }; }
    function trasaPrzy(x, y) { var n = 0, naj = 1e9, s0 = 0, i, a, b, t, d; for (i = 0; i < PTR.length; i++) { a = PTR[i]; b = PTR[(i + 1) % PTR.length]; t = ogr(((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / (PDL[i] * PDL[i]), 0, 1); d = Math.hypot(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - y); if (d < naj) { naj = d; n = s0 + t * PDL[i]; } s0 += PDL[i]; } return n; }
    function wSzyku(l, dt) { // swoje miejsce w grupie; kto został w tyle, wraca na trasę i dogania, a gdy coś stoi na drodze, obchodzi to coraz szerzej
      var p = l.piel, c = naTrasie(p.q.s - p.za + 30, p.y), d = odl(l, c), v = ogr(PT * d / 30, 16, PT * 3.1), h; if (d > 130) c = naTrasie(trasaPrzy(l.x, l.y) + 50, p.y);
      if (l.bokT > W.t) idz(l, l.x + l.bx * 50, l.y + l.by * 50, PT * 2.2, dt); else idz(l, c.x, c.y, v, dt);
      if (d < 60) { l.prob = 0; l.sprT = 0; } else if (W.t > (l.sprT || 0) && !(l.bokT > W.t)) { if (l.sprT && W.t - l.sprT < 0.4 && Math.hypot(l.x - l.sprX, l.y - l.sprY) < 14) { l.prob = Math.min(6, (l.prob || 0) + 1); h = (odl(l, c) || 1) * (l.prob % 2 ? 1 : -1); l.bx = (l.y - c.y) / h; l.by = (c.x - l.x) / h; l.bokT = W.t + 0.3 + l.prob * 0.4; l.sprT = 0; } else { l.sprT = W.t + 0.5; l.sprX = l.x; l.sprY = l.y; } }
    }
    function pielgrzym(q, i, m) {
      var l = czlowiek(m.x, m.y); l.a = m.a; l.piel = { q: q, za: (i >> 1) * 25 + (i ? 12 : 0), y: i ? i % 2 ? 11 : -11 : 0 };
      l.ubior = { k: [i % 5 ? q.kol : '#f4f1ea', jeden(['#22304a', '#6b5a48', '#3a3d46', '#8a7f6a']), jeden(['#e8b48c', '#f0c4a0', '#d99a70']), jeden(['#5a3a22', '#2a1c14', '#8a8a8a', '#b98a4a'])], f: jeden(['krotkie', 'dlugie', 'czapka', 'kok', 'kapelusz', 'krotkie']), s: los(0.86, 1.06), rz: i === 0 ? 14 : i === 3 || i === 13 ? 12 : i === 8 ? 13 : i % 6 === 5 ? 8 : 0 }; return l;
    }
    function pielgrzymi(dt) {
      var spr = W.t > pielT, w; if (spr) { pielT = W.t + 0.5; w = widzowie().filter(function (g) { return g.x > 7900; }); }
      W.piel.forEach(function (q) {
        q.s += PT * dt; if (!spr) return; var c = naTrasie(q.s - 90, 0), d = w.reduce(function (n, g) { return Math.min(n, odl(g, c)); }, 1e9), i, l, m;
        if (d > (q.jest ? 2700 : 2400)) { if (q.jest) q.l.forEach(function (o) { o.zgas = true; }); q.l = []; q.jest = 0; return; }
        for (i = 0; i < PIL; i++) { l = q.l[i]; m = naTrasie(q.s - (i >> 1) * 25 - (i ? 12 : 0), i ? i % 2 ? 11 : -11 : 0); if (q.jest && !daleko(m.x, m.y, 380)) continue; // kogo brakuje albo kto się zgubił, wraca do szyku z dala od oczu
          if (!l || l.zgas) q.l[i] = pielgrzym(q, i, m); else if (l.stan === 'idzie' && odl(l, m) > 240 && daleko(l.x, l.y, 380)) { l.x = m.x; l.y = m.y; l.a = m.a; } }
        q.jest = 1; });
    }
    function idz(l, cx, cy, v, dt) { var h = Math.hypot(cx - l.x, cy - l.y) || 1, p = Math.min(1, 8 * dt); l.vx += ((cx - l.x) / h * v - l.vx) * p; l.vy += ((cy - l.y) / h * v - l.vy) * p; l.x += l.vx * dt; l.y += l.vy * dt; if (v > 5) { l.krok += dt * (3 + v * 0.065); l.a = kat(l.a + kat(Math.atan2(l.vy, l.vx) - l.a) * Math.min(1, 9 * dt)); } l.mur = 0; odScian(l, 7); }
    function wojak(l, dt) { // policjant, zbir albo zdenerwowany przechodzień
      var g = null, i, d0 = 1e9; if (l.rola === 'glina') { g = gracz(l.cel); if (!g || g.gw < 1 || g.stan === 'nie' || azyl(g)) g = W.gracze.filter(function (q) { return q.gw > 0 && q.stan !== 'nie' && odl(q, l) < 500 && !azyl(q); })[0] || null; if (g) l.cel = g.pid; }
      else if (l.mszcz) { g = gracz(l.mszcz); if (!g || g.stan === 'nie' || odl(g, l) > 260 || W.t - (l.mszT || (l.mszT = W.t)) > 14) { l.mszcz = ''; l.mszT = 0; return; } }
      else for (i = 0; i < W.gracze.length; i++) { var q = W.gracze[i], e = odl(q, l); if (q.stan !== 'nie' && e < d0 && (e < l.zas || l.zly)) { d0 = e; g = q; } }
      if (!g) { if (l.rola === 'glina') { l.nuda = (l.nuda || 0) + dt; if (l.nuda > 6 && daleko(l.x, l.y, 500)) l.zgas = true; } l.vx *= Math.exp(-6 * dt); l.vy *= Math.exp(-6 * dt); if (l.pil) idz(l, l.pil.x, l.pil.y, odl(l, l.pil) > 12 ? 60 : 0, dt); return; }
      l.nuda = 0; l.zly = 1; var tr = l.rola === 'glina' ? trop(l, l.x, l.y, g, 1) : g, d = odl(g, l), B = BRON[l.bron] || BRON.piesc, strz = B.v && (l.rola !== 'glina' || g.gw > 2); l.lic = (l.lic || l.id % 30) + 1; if (l.lic % 24 === 0 || l.wid === undefined) { l.wid = d < 60 || (d < 700 && P.widac(l.x, l.y, g.x, g.y)); if (!l.wid) { var t = P.droga(l.x, l.y, tr.x, tr.y); l.wp = t[1]; if (Math.hypot(t[1][0] - l.x, t[1][1] - l.y) < 40) l.wp = t[2]; } }
      var bl = strz ? 150 : g.auto ? 30 : 17, v = d > bl ? 116 : 0; if (l.wid) idz(l, g.x, g.y, v, dt); else idz(l, l.wp[0], l.wp[1], tr.szuka ? 72 : 116, dt); if (!v) l.a = Math.atan2(g.y - l.y, g.x - l.x);
      if (l.rola === 'glina' && d > 900) l.zgas = true; if (W.t < l.str || !l.wid) return;
      if (strz && d < Math.min(360, B.zas)) { var ser = l.bron === 'sikawka'; if (!l.ser) { if (W.t < (g.ostrzal || 0)) { l.str = W.t + los(0.1, 0.4); return; } g.ostrzal = W.t + (l.rola === 'glina' ? 0.4 : 0.8); l.ser = ser ? 6 : 1; } /* strzelają na zmianę, nie wszyscy naraz */ l.ser--; l.str = W.t + (l.ser > 0 ? 0.13 : los(1.1, 1.9)); l.a = Math.atan2(g.y - l.y, g.x - l.x); l.cios = W.t; strzel(l, l.a + los(-0.09, 0.09), { dm: ser ? 3.5 : B.srut ? 13 : 7, v: 1000, zas: 420 }, null, l.bron, 12, 0, 0, pion(l, g)); }
      else if (!strz && d < 26 && !g.auto && l.rola !== 'glina') { l.str = W.t + 0.9; l.cios = W.t; rana(g, l.bron === 'kij' ? 12 : 6, null); zd('klap', g.x, g.y); if (l.bron === 'kij' && Math.random() < 0.3) powal(g, l.a, 100, 0.7); }
    }
    function potracenia(c) {
      var v = jazda(c); if (v < 24 || c.tonie || c.z > 16) return; var ca = Math.cos(c.a), sa = Math.sin(c.a);
      function wAucie(o, m) { var dx = o.x - c.x, dy = o.y - c.y; if (dx > 70 || dx < -70 || dy > 70 || dy < -70) return false; return Math.abs(dx * ca + dy * sa) < c.T.dl / 2 + m && Math.abs(-dx * sa + dy * ca) < c.T.sz / 2 + m; }
      W.ludzie.forEach(function (l) {
        if (l.stan === 'idzie' && !l.rola && v > 150 && c.kto && l.strach < W.t && Math.abs(l.x - c.x) < 120 && Math.hypot(l.x - c.x, l.y - c.y) < (l.zaj ? 62 : 120)) { var bok = -(l.x - c.x) * sa + (l.y - c.y) * ca; l.strach = W.t + 1.2; l.sx = -sa * (bok > 0 ? 1 : -1); l.sy = ca * (bok > 0 ? 1 : -1); }
        if (l.z > 12 || l.stan === 'koniec' || !wAucie(l, 5)) return; if (v > 85) { if (l.stan !== 'leci') { trafCzlowieka(l, v * 0.22, Math.atan2(c.vy, c.vx) + los(-0.4, 0.4), v * 0.75, c.kto); zd('klap', l.x, l.y); } } else { l.x += c.vx * 0.03; l.y += c.vy * 0.03; } });
      W.gracze.forEach(function (g) { if (g.auto || g.stan !== 'ok' || g.z > 12 || W.t < g.nietyk || !wAucie(g, 6) || (c.kto && W.tryb !== 'rywal')) return; if (v > 90) { powal(g, Math.atan2(c.vy, c.vx) + los(-0.3, 0.3), v * 0.7, 1.3); zd('klap', g.x, g.y); if (c.kto) { zgub(g, Math.min(150, g.kasa * 0.1)); podpadl(c.kto, 0.2); c.kto.st.przejechani = (c.kto.st.przejechani || 0) + 1; } rana(g, v * 0.11, c.kto); } });
    }
    function rozwal(q, vx, vy, kto) { q.lot = W.t; q.vx = vx; q.vy = vy; q.vz = 90 + Math.hypot(vx, vy) * 0.3; q.z = 1; q.obr = 0; zd('brzek', q.x, q.y); if (q.t === 'dystrybutor' || (q.t === 'beczka' && Math.random() < 0.35)) { q.bum = W.t + 0.25; q.przez = kto; } if (kto) { kto.kasa += mn(); kto.st.graty = (kto.st.graty || 0) + 1; if (W.impreza && W.impreza.typ === 'demolka') wynik(kto, 12); if (kto.st.graty % 8 === 0) podpadl(kto, 0.1); if (Math.random() < 0.14) moneta(q.x, q.y, Math.floor(los(5, 16)), 100); } }

    /* ---------- lokale i praca ---------- */
    function punkt(od, min, max) { for (var k = 0; k < 60; k++) { var e = losUlica(), p = pas(e[0], e[1]), s = los(60, Math.max(61, p.dl - 60)), x = p.x + p.dx * s, y = p.y + p.dy * s, d = Math.hypot(x - od.x, y - od.y); if (d > min && d < max && (x > P.MIASTO) === (od.x > P.MIASTO)) return { x: x, y: y }; } return { x: P.wezly[40].x, y: P.wezly[40].y }; }
    var ZL = { taxi: ['Weź pasażera', 'Zawieź pasażera'], dostaw: ['Odbierz paczkę', 'Dowieź paczkę'], karetka: ['Zabierz chorego', 'Pędź do szpitala'], skuter: ['Odbierz pizzę', 'Dowieź pizzę'] };
    function noweZlecenie(g) { var c = g.auto; if (!c || !ZL[c.typ] || g.bezZlec) { g.zlec = null; return; } var p = punkt(g, 400, 1400); g.zlec = { typ: c.typ, f: 0, x: p.x, y: p.y, txt: ZL[c.typ][0], ser: 0 }; }
    function sprawdzZlecenie(g) {
      var z = g.zlec; if (!z || !g.auto || Math.hypot(z.x - g.x, z.y - g.y) > 72 || jazda(g.auto) > 85) return;
      if (z.f === 0) { var p = z.typ === 'karetka' ? strefa('szpital', g) : punkt(g, 900, 2800); z.dl = Math.hypot(p.x - g.x, p.y - g.y); z.x = p.x; z.y = p.y; z.f = 1; z.txt = ZL[z.typ][1]; info(g, z.txt, ''); zd('drzwi', g.x, g.y); }
      else { var s = z.ser + 1; zarob(g, (60 + z.dl * 0.07 + (z.typ === 'karetka' ? 60 : 0)) * (1 + 0.15 * Math.min(6, z.ser)), z.typ === 'taxi' ? 'za kurs' : z.typ === 'karetka' ? 'chory uratowany' : 'za dostawę', 'kursy'); noweZlecenie(g); if (g.zlec) g.zlec.ser = s; }
    }
    function przyMiejscu(g) {
      var c = g.auto, i, s; g.przy = null; if (g.stan !== 'ok') return;
      for (i = 0; i < P.strefy.length; i++) {
        s = P.strefy[i]; if (Math.abs(s.x - g.x) > 80 || Math.abs(s.y - g.y) > 80) continue; var d = Math.hypot(s.x - g.x, s.y - g.y);
        if (!s.plac) { if (!c && d < s.r + 8) g.przy = s; continue; } if (!c || c.kto !== g || d > s.r || jazda(c) > 120 || c.z > 10) continue;
        if (s.typ === 'dziupla') {
          if (c.pali || c.mis || !c.T.cena) continue; if (zaloga(c).some(scigany)) { if (W.t > (g.gada || 0)) { g.gada = W.t + 4; info(g, 'Najpierw zgub policję!', 'zle'); } continue; }
          var obok = c.skad && Math.hypot(c.skad[0] - s.x, c.skad[1] - s.y) < 620, ile = obok ? Math.round(cena(c) * 0.08) * 5 : cena(c), byl = !obok && W.zamowienie === c.typ; oproznij(c); c.zgas = true; zarob(g, ile, obok ? 'auto z tej samej ulicy, więc za grosze' : c.T.n + (byl ? ' na zamówienie' : ''), 'sprzedane'); zd('sprzedaz', s.x, s.y, { pid: g.pid, typ: c.typ }); g.x = s.x; g.y = s.y + 40; if (byl) noweZamowienie(); if (W.naSprzedaz) W.naSprzedaz(g); return;
        } else if (s.typ === 'lakiernia' && (zaloga(c).some(scigany) || c.hp < c.T.hp * 0.7) && W.t > (c.malowane || 0)) {
          c.malowane = W.t + 8; var pl = Math.min(g.kasa, 50); g.kasa -= pl; var byla = zaloga(c).some(scigany); zaloga(c).forEach(czysty); c.hp = Math.max(c.hp, c.T.hp); c.pali = 0; c.guma = 0; if (!c.T.pol) c.kol = jeden(TYPY.sedan.kol.concat(TYPY.fura.kol)); info(g, (byla ? 'Nowy lakier, policja nie poznaje. −' : 'Auto jak nowe. −') + pl + ' zł', 'dobrze'); zd('lakier', s.x, s.y, { pid: g.pid });
        }
      }
    }
    function cenaBiznesu(s) { return W.biznes[s.n] ? Math.round(s.cena * 1.5 / 10) * 10 : s.cena; }
    function uSklepu(g, s) {
      if (s.typ === 'biznes') {
        var wl = W.biznes[s.n], ile = cenaBiznesu(s); if (wl === g.pid) { info(g, s.nazwa + ' już należy do ciebie', ''); return; } if (wl && W.tryb !== 'rywal') { info(g, s.nazwa + ' należy do ekipy', ''); return; } if (g.kasa < ile) { info(g, 'Brakuje ' + (ile - Math.floor(g.kasa)) + ' zł', 'zle'); return; }
        g.kasa -= ile; var o = wl && gracz(wl); if (o) { o.kasa += s.cena; info(o, g.nick + ' przejmuje ' + s.nazwa + '! +' + s.cena + ' zł', 'zle'); } W.biznes[s.n] = g.pid; g.st.biznesy = (g.st.biznesy || 0) + 1; info(g, s.nazwa + ' jest twój! Zarabia sam', 'kasa'); zd('kasa', g.x, g.y, { pid: g.pid, ile: 0 }); zd('biznes', s.x, s.y, { pid: g.pid, n: s.n }); radio(g.nick + ' kupuje ' + s.nazwa + '.');
      } else zd('sklep', s.x, s.y, { pid: g.pid, typ: s.typ, n: s.n });
    }
    /* Napad: póki stoisz przy ladzie, kasjer pakuje. Kto wyjdzie wcześniej, ma mniej; po chwili jedzie policja. */
    function napad(g, s) {
      if (!/^(bron|jedzenie|ciuchy)$/.test(s.typ) || g.napad) return 'Nie teraz'; if (W.napady[s.n] > W.t) return 'Kasa jest jeszcze pusta'; var b = KOLEJ.filter(function (k) { return k !== 'piesc' && g.arsenal[k] > 0; }); if (!b.length) return 'Gołych rąk nikt się nie boi'; if (!(BRON[g.bron] || {}).v && g.bron !== 'kij') wezBron(g, b.filter(function (k) { return BRON[k].v; })[0] || b[0]);
      W.napady[s.n] = W.t + 240; g.napad = { s: s, do: W.t + 7.6, nt: W.t + 1, ile: 0, x: g.x, y: g.y }; g.a = g.patrzy = -PI / 2; info(g, 'To jest napad! Stój przy ladzie, aż zapakują', 'zle'); zd('alarm', s.x, s.y); W.ludzie.forEach(function (l) { if (!l.rola && !l.mis && !l.piel && odl(l, g) < 260) { l.strach = W.t + 6; var h = odl(l, g) || 1; l.sx = (l.x - g.x) / h; l.sy = (l.y - g.y) / h; } }); return '';
    }
    function napadaj(g) {
      var n = g.napad, u; if (!n) return; u = g.stan !== 'ok' || !!g.auto || Math.hypot(n.s.x - g.x, n.s.y - g.y) > n.s.r + 16; if (!u && W.t < n.do) { g.celuje = W.t; if (W.t > n.nt) { n.nt = W.t + 0.82; var k = Math.floor(los(18, 44)) * mn(); n.ile += k; g.kasa += k; info(g, 'Do worka: ' + n.ile + ' zł', 'kasa'); zd('cyk', g.x, g.y, { pid: g.pid }); zd('alarm', n.s.x, n.s.y); if (g.gw < 1 && W.t > n.do - 5) podpadl(g, 1.3 - g.sc); } return; }
      g.napad = null; g.celuje = 0; g.st.napady = (g.st.napady || 0) + 1; if (g.stan === 'ok') { podpadl(g, Math.max(0.3, 2.3 - g.sc)); radio('Napad na ' + n.s.nazwa + '. Zniknęło ' + n.ile + ' zł i pół tacy pączków.'); }
    }
    /* zakup z menu na telefonie; zwraca tekst błędu albo '' */
    function kup(g, co) {
      var s = g.przy, c = 0; if (!s) return 'Podejdź do lady'; if (co === 'napad') return napad(g, s); if (s.typ === 'bron') { if (co === 'pancerz') { c = 200; if (g.pancerz >= 100) return 'Masz już kamizelkę'; } else if (BRON[co] && BRON[co].cena) { c = BRON[co].cena; if (!BRON[co].ile && g.arsenal[co]) return 'Już to masz'; } else return 'Nie ma'; if (g.kasa < c) return 'Za mało kasy'; g.kasa -= c; if (co === 'pancerz') g.pancerz = 100; else dajBron(g, co); }
      else if (s.typ === 'jedzenie') { c = { mala: 10, duza: 25, kawa: 30 }[co]; if (!c) return 'Nie ma'; if (g.kasa < c) return 'Za mało kasy'; g.kasa -= c; g.hp = Math.min(100, g.hp + (co === 'mala' ? 35 : co === 'duza' ? 100 : 5)); if (co === 'kawa') g.kawa = W.t + 45; }
      else if (s.typ === 'ciuchy') { co = Math.floor(+co); if (!(co >= 0 && co < 8)) return 'Nie ma'; if (g.kasa < 50) return 'Za mało kasy'; g.kasa -= 50; g.stroj = co; if (g.gw === 1) czysty(g); } else if (s.typ === 'meta') { if (co === 'spij') { g.hp = 100; W.godz = (W.godz + 8) % 24; zd('sen', g.x, g.y, { pid: g.pid }); } } else return 'Nie ma';
      zd('kasa', g.x, g.y, { pid: g.pid, ile: -c }); return '';
    }
    function noweZamowienie() { var t = Object.keys(TYPY).filter(function (k) { return TYPY[k].ile > 0.5 && k !== W.zamowienie; }); W.zamowienie = jeden(t); buch.zam = W.t + 80; }

    /* ---------- wspólne wydarzenia w trybie rywalizacji ---------- */
    var IMPREZY = {
      walizka: { n: 'Walizka', op: 'Kto ją trzyma, zarabia co sekundę. Taranuj, żeby odebrać.', ile: 60 }, skok: { n: 'Skok na bank', op: 'Stań pod bankiem na Rynku, potem dowieź worek do dziupli.', ile: 95 },
      wyscig: { n: 'Wyścig', op: 'Zalicz cztery punkty. Pierwszy bierze najwięcej.', fab: 'Cztery punkty przez miasto na czas.', ile: 95 }, list: { n: 'List gończy', op: '300 zł za znokautowanie bogacza. Jeśli ucieknie, kasa jest jego.', ile: 50 },
      deszcz: { n: 'Deszcz monet', op: 'Bankowóz zgubił ładunek. Zbieraj, zanim inni zbiorą.', fab: 'Bankowóz zgubił ładunek. Zbieraj, zanim zwieje.', ile: 34 }, demolka: { n: 'Demolka', op: 'Rozbijaj auta i graty. Największy szkodnik bierze premię.', fab: 'Rozbijaj auta i graty, premia czeka.', ile: 45 }, konwoj: { n: 'Konwój', op: 'Rozbij opancerzony wóz z gotówką.', ile: 75 }
    };
    function wynik(g, ile) { var im = W.impreza; im.pkt[g.pid] = (im.pkt[g.pid] || 0) + ile; }
    function nowaImpreza(typ) {
      var gr = W.gracze.filter(function (g) { return g.stan !== 'nie'; }); if (!gr.length) return; var ryw = W.tryb === 'rywal'; if (!typ) { var t = Object.keys(IMPREZY).filter(function (k) { return ostatnie.indexOf(k) < 0 && (ryw || (k !== 'walizka' && k !== 'list' && (k !== 'skok' || W.misje.zrobione.indexOf('bank') >= 0))) && (k !== 'list' || (W.gracze.length > 1 && bogacz().kasa > 150)); }); typ = jeden(t); }
      ostatnie.push(typ); if (ostatnie.length > (ryw ? 4 : 2)) ostatnie.shift(); var I = IMPREZY[typ], op = !ryw && I.fab || I.op, im = W.impreza = { typ: typ, n: I.n, op: op, do: W.t + I.ile, ile: I.ile, pkt: {}, x: 0, y: 0, kto: null }, p, sr = { x: 0, y: 0 }, k; var bl = widzowie(); if (!bl.length) bl = gr; bl.forEach(function (g) { sr.x += g.x / bl.length; sr.y += g.y / bl.length; });
      if (typ === 'walizka') { p = punkt(sr, 300, 1200); im.x = p.x; im.y = p.y; } if (typ === 'skok') { p = strefa('bank', sr); im.x = p.x; im.y = p.y; im.sejf = 0; im.f = 0; } if (typ === 'wyscig') { im.trasa = []; var o = sr; for (k = 0; k < 4; k++) { p = punkt(o, 600, 1500); im.trasa.push(p); o = p; } im.meta = []; } if (typ === 'list') im.kogo = bogacz().pid;
      if (typ === 'deszcz') { p = punkt(sr, 300, 1100); im.x = p.x; im.y = p.y; for (k = 0; k < 36; k++) moneta(p.x + los(-120, 120), p.y + los(-120, 120), Math.floor(los(8, 19)), 160); }
      if (typ === 'konwoj') { p = punkt(sr, 700, 1300); p = P.wezly[P.najblizszy(p.x, p.y)]; var c = auto('opanc', p.x, p.y, 0, { kol: '#3f6b4a', ai: { typ: 'trasa', pkt: [], k: 0, w: p.n, z: -1, wkolo: 1, tempo: 210, szok: 0, cof: 0, zly: 0 } }); c.cel = 1; c.mis = 'konwoj'; im.woz = c.id; im.x = c.x; im.y = c.y; }
      radio(I.n + '! ' + (typ === 'list' ? 'Poszukiwany: ' + gracz(im.kogo).nick + '. ' : '') + op); zd('impreza', im.x, im.y);
    }
    function bogacz() { return W.gracze.slice().sort(function (a, b) { return b.kasa - a.kasa; })[0]; }
    function koniecImprezy(tekst) { if (tekst) radio(tekst); W.auta.forEach(function (c) { if (c.mis === 'konwoj') { c.mis = ''; c.cel = 0; if (c.ai) c.ai = doPasa(c); } }); W.impreza = null; buch.wydarz = W.t + (W.tryb === 'rywal' ? los(26, 38) : los(90, 150)); }
    function upusc(g, co) { var im = W.impreza; if (im && im.kto === g.pid) { im.kto = null; im.x = g.x; im.y = g.y; im.lez = W.t + 0.8; info(g, im.typ === 'skok' ? 'Worek ci wypadł!' : 'Walizka ci wypadła!', 'zle'); zd('brzek', g.x, g.y); } if (W.naUpusc) W.naUpusc(g, co); }
    function impreza(dt) {
      var im = W.impreza, g; if (W.tryb !== 'rywal') { if (!W.misje || W.scenka || W.misje.wTrakcie()) { if (im) koniecImprezy(''); buch.wydarz = Math.max(buch.wydarz, W.t + 50); return; } if (!im && (W.misje.zrobione.length < 3 || W.t < 50)) return; } if (!im) { if (W.t > buch.wydarz && W.gracze.length && W.zostalo > 30) nowaImpreza(); return; } if (im.kto) { g = gracz(im.kto); if (!g) im.kto = null; else { im.x = g.x; im.y = g.y; } }
      if (im.typ === 'walizka' || (im.typ === 'skok' && im.f === 1)) {
        if (!im.kto && W.t > (im.lez || 0)) { W.gracze.forEach(function (q) { if (!im.kto && q.stan === 'ok' && !pasazer(q) && (q.auto ? q.auto.z : q.z) < 20 && Math.hypot(q.x - im.x, q.y - im.y) < (q.auto ? 44 : 24)) { im.kto = q.pid; g = q; info(q, im.typ === 'skok' ? 'Masz worek! Do dziupli!' : 'Masz walizkę! Uciekaj!', 'dobrze'); zd('podnies', q.x, q.y); if (im.typ === 'skok') podpadl(q, q.gw < 3 ? 3 - q.sc : 0.3); } }); if (P.mokro(im.x, im.y)) { var b = punkt(im, 100, 900); im.x = b.x; im.y = b.y; } }
        if (im.kto && im.typ === 'walizka' && !azyl(g)) { im.licz = (im.licz || 0) + dt; if (im.licz > 1) { im.licz -= 1; g.kasa += 9 * mn(); wynik(g, 1); zd('cyk', g.x, g.y, { pid: g.pid }); } } if (im.kto && im.typ === 'skok') { var s = strefa('dziupla', g); if ((g.auto ? g.auto.z : g.z) < 20 && Math.hypot(s.x - g.x, s.y - g.y) < s.r + 10) { zarob(g, 600, 'za skok na bank', 'skokiB'); g.gw = Math.min(g.gw, 1); g.sc = Math.min(g.sc, 1.2); koniecImprezy(g.nick + ' opróżnia bank!'); return; } }
      }
      if (im.typ === 'skok' && im.f === 0) { var n = W.gracze.filter(function (q) { return q.stan === 'ok' && (q.auto ? q.auto.z : q.z) < 20 && Math.hypot(q.x - im.x, q.y - im.y) < 76; }).length; im.sejf += dt * n / 5; if (im.sejf >= 1) { im.f = 1; im.do = W.t + 75; zd('bum', im.x, im.y - 60, { r: 60 }); radio('Sejf otwarty! Łapcie worek.'); } }
      if (im.typ === 'wyscig') W.gracze.forEach(function (q) { var k = im.pkt[q.pid] || 0; if (k > 3 || q.stan !== 'ok' || W.tryb === 'rywal' && pasazer(q)) return; if (Math.hypot(im.trasa[k].x - q.x, im.trasa[k].y - q.y) < 82) { im.pkt[q.pid] = ++k; zd('punkt', q.x, q.y, { pid: q.pid }); if (k > 3) { im.meta.push(q.pid); zarob(q, [320, 200, 120][im.meta.length - 1] || 60, im.meta.length + '. na mecie', im.meta.length === 1 ? 'wyscigi' : ''); } } });
      if (im.typ === 'konwoj') { var c = W.auta.filter(function (q) { return q.id === im.woz; })[0]; if (!c || c.wrak || c.pali || c.tonie) { if (c) { for (var k = 0; k < 30; k++) moneta(c.x, c.y, Math.floor(los(14, 26)), 220); g = gracz(c.bil); if (g) zarob(g, 150, 'rozbity konwój', 'konwoje'); } koniecImprezy('Kasa z konwoju fruwa po ulicy!'); return; } im.x = c.x; im.y = c.y; }
      if (W.t > im.do || (im.typ === 'wyscig' && im.meta.length >= Math.min(3, W.gracze.length))) {
        var kon = ''; if (im.typ === 'demolka') { var kto = null; W.gracze.forEach(function (q) { if ((im.pkt[q.pid] || 0) > (kto ? im.pkt[kto.pid] : 20)) kto = q; }); if (kto) { zarob(kto, 220, 'premia za demolkę', 'demolki'); kon = 'Najgorszy szkodnik: ' + kto.nick + '!'; } } if (im.typ === 'list') { g = gracz(im.kogo); if (g) { zarob(g, 200, 'za ucieczkę'); kon = g.nick + ' ucieka przed wszystkimi!'; } } koniecImprezy(kon);
      }
    }

    /* ---------- skrzynki ---------- */
    var CO = ['korek', 'petarda', 'kawa', 'apteczka', 'sikawka', 'groch', 'kasa', 'pancerz', 'kij', 'fajer', 'korek', 'apteczka', 'zupa', 'wiatr', 'groch', 'mlynek'];
    function skrzynka() { var g = jeden(widzowie()); if (!g) return; for (var k = 0; k < 8; k++) { var e = losUlica(), p = pas(e[0], e[1]), s = los(20, p.dl - 20), bok = los(48, 56), x = p.x + p.dx * s - p.dy * bok, y = p.y + p.dy * s + p.dx * bok, d = najDal(x, y); if (d > 300 && d < 1500) { W.skrzynki.push({ x: x, y: y, co: jeden(CO), t: W.t }); return; } } }
    function wezSkrzynke(g, s) { s.zgas = true; zd('podnies', g.x, g.y, { pid: g.pid }); if (BRON[s.co]) { dajBron(g, s.co, s.ile || (BRON[s.co].ile ? Math.ceil(BRON[s.co].ile / 2) : 0)); info(g, BRON[s.co].n + (BRON[s.co].ile ? ' ×' + g.arsenal[s.co] : ''), 'dobrze'); } else if (s.co === 'kawa') { g.kawa = W.t + 12; info(g, 'Mocna kawa! Gaz do dechy', 'dobrze'); } else if (s.co === 'apteczka') { g.hp = 100; if (g.auto) { g.auto.hp = Math.max(g.auto.hp, g.auto.T.hp); g.auto.pali = 0; } info(g, 'Rosół babci! Zdrowie pełne', 'dobrze'); } else if (s.co === 'pancerz') { g.pancerz = 100; info(g, 'Kamizelka z waty szklanej', 'dobrze'); } else zarob(g, 40, 'ze skrzynki'); }

    /* ---------- krok ---------- */
    function krok(dt) {
      W.t += dt; W.godz = (W.godz + dt / 40) % 24; var i, g, c; W.deszcz += (W.deszczCel - W.deszcz) * Math.min(1, dt * 0.15);
      for (i = 0; i < W.gracze.length; i++) {
        g = W.gracze[i]; if (g.stan === 'nie') { if (W.t > g.do) wroc(g); continue; } if (g.auto) { c = g.auto; if (c.kto === g) { c.kx = g.k[0]; c.ky = g.k[1]; if (g.bot) g.patrzy = c.a; } } else pieszo(g, dt);
        if (!g.auto && g.stan === 'ok') W.ludzie.forEach(function (l) { if (l.stan !== 'idzie') return; var dx = l.x - g.x, dy = l.y - g.y, d = Math.hypot(dx, dy); if (d < 11) { if (d < 0.1) { dx = Math.cos(g.a); dy = Math.sin(g.a); d = 1; } if (l.zaj && (l.zaj.sie || l.zaj.co === 'opala' || l.zaj.co === 'sprzedaje') && l.zaj.s > 0.3) { g.x -= dx / d * (11 - d) * 0.5; g.y -= dy / d * (11 - d) * 0.5; return; } l.x += dx / d * (11 - d) * 0.4; l.y += dy / d * (11 - d) * 0.4; } });
        pilnujMag(g); if (g.atak) atakuj(g); if (g.klakson && W.t > g.klT) { g.klT = W.t + 0.45; zd('klakson', g.x, g.y, { typ: g.auto ? g.auto.typ : 'pieszo' }); W.ludzie.forEach(function (l) { if (l.stan === 'idzie' && !l.rola && odl(l, g) < 180) { l.strach = W.t + 1.4; var h = odl(l, g) || 1; l.sx = (l.x - g.x) / h; l.sy = (l.y - g.y) / h; } }); }
        if (W.t - g.rana > 7 && g.hp < 100 && g.hp > 0) g.hp = Math.min(100, g.hp + 3.5 * dt);
      }
      for (i = 0; i < W.auta.length; i++) {
        c = W.auta[i]; if (c.spi && !c.kto && !c.ai) continue; if (c.ai) kierowca(c, dt); fizykaAuta(c, dt); if (!c.tonie) { kolizjeMur(c); potracenia(c); }
        if (c.kto) { c.kto.x = c.x; c.kto.y = c.y; c.kto.z = c.z; c.kto.a = c.a; c.kto.st.droga = (c.kto.st.droga || 0) + jazda(c) * dt; if (c.pas) c.pas.forEach(zAutem); }
        if (!c.kto && !c.ai && !c.pali && !c.tonie && c.z <= (c.zg || 0) + 0.5 && jazda(c) < 2 && Math.abs(c.w) < 0.05 && !(c.obroty > 0)) { c.spi = true; c.vx = c.vy = c.w = 0; } if (c.pali || c.wrak) c.spi = false; if (c.wrak && W.t - c.wrak > 9) c.zgas = true;
      }
      kolizjeAut();
      for (i = 0; i < W.auta.length; i++) { c = W.auta[i]; if (!c.spi && c.z < 12 && jazda(c) > 40) { var bg = W.gratyS[Math.floor(c.y / 200) * 60 + Math.floor(c.x / 200)]; if (bg) for (var n = 0; n < bg.length; n++) { var q = bg[n]; if (!q.lot && Math.abs(q.x - c.x) < c.R && Math.abs(q.y - c.y) < c.R) { var ca = Math.cos(c.a), sa = Math.sin(c.a), dx = q.x - c.x, dy = q.y - c.y; if (Math.abs(dx * ca + dy * sa) < c.T.dl / 2 + 5 && Math.abs(-dx * sa + dy * ca) < c.T.sz / 2 + (q.t === 'zapora' ? 14 : 5)) { rozwal(q, c.vx * 1.1 + los(-60, 60), c.vy * 1.1 + los(-60, 60), c.kto); if (q.t === 'hydrant') zd('hydrant', q.x0, q.y0); c.vx *= 0.96; c.vy *= 0.96; } } } } }
      for (i = 0; i < W.graty.length; i++) { q = W.graty[i]; if (!q.lot) continue; if (W.t - q.lot < 1.6) { q.x += q.vx * dt; q.y += q.vy * dt; q.vz -= GRAW * dt; q.z = Math.max(0, q.z + q.vz * dt); if (q.z <= 0) { q.vz *= -0.3; q.vx *= 0.8; q.vy *= 0.8; } q.obr += dt * 9 * (q.z > 0 ? 1 : 0.2); } else if (W.t - q.lot > 45 && daleko(q.x0, q.y0, 900)) { q.x = q.x0; q.y = q.y0; q.z = 0; q.lot = 0; q.obr = 0; } if (q.bum && W.t > q.bum) { q.bum = 0; wybuch(q.x, q.y, q.t === 'dystrybutor' ? 170 : 110, 60, q.przez); if (q.przez) podpadl(q.przez, 0.2); } }
      for (i = 0; i < W.ludzie.length; i++) osoba(W.ludzie[i], dt); for (i = 0; i < W.pociski.length; i++) { var pc = W.pociski[i], np = pc.do ? Math.max(1, Math.ceil(Math.hypot(pc.vx, pc.vy, pc.vz) * dt / 12)) : 1, kp; for (kp = 0; kp < np && !pc.kon; kp++) pocisk(pc, dt / np); } ogniska(dt); smiglowiec(dt); pielgrzymi(dt);
      W.monety.forEach(function (m) { m.x += m.vx * dt; m.y += m.vy * dt; var h = Math.exp(-5 * dt); m.vx *= h; m.vy *= h; });
      for (i = 0; i < W.gracze.length; i++) {
        g = W.gracze[i]; if (g.napad) napadaj(g); if (g.stan === 'nie') continue; sprawdzMandat(g, dt); if (g.stan !== 'ok') continue; var zas = g.auto ? g.auto.R + 8 : 22;
        if (g.z < 14 && !pasazer(g)) { W.monety.forEach(function (m) { if (m.kon || W.t - m.t < (m.czyja === g.pid ? 1.6 : 0.35)) return; if (Math.abs(m.x - g.x) < zas && Math.abs(m.y - g.y) < zas) { m.kon = 1; g.kasa += m.v; zd('moneta', m.x, m.y, { pid: g.pid, ile: m.v }); } }); W.skrzynki.forEach(function (s) { if (!s.zgas && Math.hypot(s.x - g.x, s.y - g.y) < zas + 4) (g.auto ? zaloga(g.auto) : [g]).forEach(function (q) { wezSkrzynke(q, s); }); }); }
        if (!g.auto) P.krasnale.forEach(function (k) { if (!W.krasnale[k.n] && Math.abs(k.x - g.x) < 20 && Math.abs(k.y - g.y) < 20) { W.krasnale[k.n] = 1; var ile = Object.keys(W.krasnale).length; zarob(g, 100, 'krasnal ' + ile + ' z ' + P.krasnale.length, 'krasnale'); zd('krasnal', k.x, k.y, { pid: g.pid, ile: ile }); } });
        przyMiejscu(g); sprawdzZlecenie(g); cel(g); zwiedzanie(g);
      }
      impreza(dt); if (W.naKrok) W.naKrok(dt); sprzatnij(); uzupelnij();
      if (W.zostalo < 60 && !W.final) { W.final = true; radio('Ostatnia minuta! Wszystkie wypłaty razy dwa.'); zd('impreza', 0, 0); }
    }
    /* Częstochowa za tunelem: pierwsze wejście i pocztówki spod budowli (P.widoki). Klucze w W.odkryte zapisuje fabuła. */
    function zwiedzanie(g) {
      if (g.komp || g.x < P.DOL.W - 40) return; var o = W.odkryte; if (!o.dolina) { o.dolina = 1; zarob(g, 1000, 'za odkrycie', 'odkrycia'); zd('odkrycie', g.x, g.y, { pid: g.pid }); for (var i = 0; i < 26; i++) nowyPrzechodzien(160, 1500); for (i = 0; i < 7; i++) nowyRuch(null, 400); }
      P.widoki.forEach(function (v) { if (o[v.id] || Math.abs(v.x - g.x) > v.r || Math.abs(v.y - g.y) > v.r) return; o[v.id] = 1; var ile = P.widoki.filter(function (q) { return o[q.id]; }).length; zarob(g, 200, 'pocztówka ' + ile + ' z ' + P.widoki.length, 'pocztowki'); zd('pocztowka', v.x, v.y, { pid: g.pid, id: v.id, nazwa: v.nazwa, ile: ile, z: P.widoki.length });
        if (ile === P.widoki.length) { zarob(g, 3000, 'za komplet pocztówek', 'komplety'); radio('Radio Blok. Ktoś zebrał wszystkie pocztówki z Częstochowy. Redakcja prosi o jedną, z wieżą.'); } });
    }
    function zywe(t) { for (var i = 0; i < t.length; i++) if (t[i].zgas || t[i].kon) return t.filter(function (x) { return !x.zgas && !x.kon; }); return t; }
    function sprzatnij() { W.auta.forEach(function (c) { if (c.zgas && c.pas && c.pas.length) oproznij(c); }); W.auta = zywe(W.auta); W.ludzie = zywe(W.ludzie); W.pociski = zywe(W.pociski); W.skrzynki = zywe(W.skrzynki).filter(function (s) { return !s.zn || W.t < s.zn; }); W.monety = W.monety.filter(function (m) { return !m.kon && W.t - m.t < (W.impreza && W.impreza.typ === 'deszcz' ? 40 : 26); }); }
    function uzupelnij() {
      if (W.t > buch.straz) { buch.straz = W.t + 0.7; pilnujPolicji(); } if (W.t > buch.zam) noweZamowienie(); if (W.t > buch.pogoda) { buch.pogoda = W.t + los(120, 240); W.deszczCel = Math.random() < 0.3 ? los(0.5, 1) : 0; }
      if (W.t > buch.kasa) { buch.kasa = W.t + 2; Object.keys(W.biznes).forEach(function (n) { var g = gracz(W.biznes[n]) || (W.tryb !== 'rywal' ? W.gracze[0] : null); if (g) g.kasa += P.strefy[n].cena * (W.tryb === 'rywal' ? 2 / 190 : 2 / 1100); }); }
      if (W.t < buch.ruch || !W.gracze.length) return; buch.ruch = W.t + 0.3; var n = widzowie().length, noc = W.godz < 5 || W.godz > 23 ? 0.6 : 1, ruch = 0, kar = 0, pol = 0, park = 0, lud = 0; W.auta.forEach(function (x) { if (najDal(x.x, x.y) > 2000) return; if (x.ai && x.ai.typ === 'ruch') ruch++; if (x.typ === 'karetka') kar++; if (x.T.pol) pol++; if (x.park) park++; }); W.ludzie.forEach(function (l) { if (!l.rola && !l.piel) lud++; });
      // miasto żyje tylko w okolicy graczy: daleko znika, za rogiem się pojawia
      W.auta.forEach(function (x) { if (x.kto || x.mis || x.T.woda || x.T.lata) return; var d = najDal(x.x, x.y, 1); if (d > 2000 || (!x.ai && !x.park && !x.wrak && W.t - (x.opuszcz || x.ur) > 40 && d > 900) || (x.T.pol && x.ai && x.ai.wraca && d > 900 && W.t - (x.ai.od || 0) > 10)) x.zgas = true; }); W.ludzie.forEach(function (l) { if (!l.mis && !l.rola && !l.piel && najDal(l.x, l.y) > 1500) l.zgas = true; });
      var k, chce = Math.min(70, 22 + 12 * n) * noc; for (k = 0; k < 3 && ruch + k < chce; k++) nowyRuch(null, 760); if (kar < 1) nowyRuch('karetka', 760); if (pol < 1 + Math.min(2, n / 3)) nowyRuch('radio', 760); for (k = 0; k < 4 && lud + k < Math.min(100, 34 + 14 * n) * noc; k++) nowyPrzechodzien(520, 1000); if (W.zapewnij && !W.auta.some(function (x) { return x.typ === W.zapewnij && !x.wrak && najDal(x.x, x.y) < 1500; })) nowyRuch(W.zapewnij, 500, 1300); if (W.skrzynki.length < 7 + n) skrzynka();
      for (k = 0; k < 6; k++) { var m = jeden(P.parking), d = najDal(m.x, m.y); if (park < 46 && d > 800 && d < 1700 && tuPatrza(m.x) && wolne(m.x, m.y, 8) && !wKadrze(m.x, m.y, 1500)) { parkuj(m); park++; } }
    }
    /* Dokąd prowadzi strzałka gracza. Znacznik z mapy telefonu wygrywa ze wszystkim, a zwykły cel czeka wtedy w g.cel2 (żółta kropka).
       Znika po dojechaniu; gdy stoi w budynku albo na podwórku, wystarczy dojechać do niego ulicą. */
    function cel(g) {
      var z = g.znacznik; if (z && z.length < 3) { var u = P.wjazd(z[0], z[1]); z[2] = P.widac(u.x, u.y, z[0], z[1]) ? 0 : u; }
      if (z && (Math.hypot(z[0] - g.x, z[1] - g.y) < 60 || z[2] && Math.hypot(z[2].x - g.x, z[2].y - g.y) < 60)) z = g.znacznik = null;
      zwyklyCel(g); g.cel2 = z ? g.cel : null; if (z) g.cel = { x: z[0], y: z[1], t: 'Znacznik' };
    }
    function zwyklyCel(g) {
      var im = W.impreza, s, z = (g.auto && g.auto.kto || g).zlec; g.cel = null; if (W.celMisji) { g.cel = W.celMisji(g); if (g.cel) return; }
      if (im) {
        if (im.kto === g.pid) { if (im.typ === 'skok') { s = strefa('dziupla', g); g.cel = { x: s.x, y: s.y, t: 'Dziupla' }; } } else if (im.typ === 'walizka' || im.typ === 'skok' || im.typ === 'deszcz' || im.typ === 'konwoj') g.cel = { x: im.x, y: im.y, t: im.typ === 'skok' && !im.f ? 'Bank' : im.typ === 'deszcz' ? 'Monety' : im.typ === 'skok' ? 'Worek' : im.typ === 'konwoj' ? 'Konwój' : 'Walizka', ruch: 1 };
        else if (im.typ === 'wyscig') { var k = im.pkt[g.pid] || 0; if (k < 4) g.cel = { x: im.trasa[k].x, y: im.trasa[k].y, t: 'Punkt ' + (k + 1) + ' z 4' }; } else if (im.typ === 'list' && im.kogo !== g.pid) { var o = gracz(im.kogo); if (o && o.stan !== 'nie') g.cel = { x: o.x, y: o.y, t: o.nick, ruch: 1 }; } if (g.cel) return;
      }
      if (g.gw > 0 && g.auto) { s = strefa('lakiernia', g); g.cel = { x: s.x, y: s.y, t: 'Lakiernia' }; } else if (z) g.cel = { x: z.x, y: z.y, t: z.txt }; else if (g.auto && g.auto.T.cena && W.tryb === 'rywal') { s = strefa('dziupla', g); g.cel = { x: s.x, y: s.y, t: 'Dziupla' }; } if (!g.cel && W.celWolny) g.cel = W.celWolny(g);
    }
    function parkuj(m) { var r = Math.random(), k = P.kwartal(m.x, m.y), T = k ? k.typ : '', t = T === 'H' ? 'karetka' : T === 'C' ? 'radio' : T === 'D' ? 'traktor' : T === 'V' ? jeden(['fura', 'bmka', 'limo', 'teren']) : T === 'Y' ? jeden(['bmka', 'fura', 'kombi', 'taxi', 'limo', 'motor']) : T === 'Q' ? jeden(['malusz', 'sedan', 'dostaw']) : r < 0.24 ? 'malusz' : r < 0.44 ? 'sedan' : r < 0.6 ? 'kombi' : r < 0.68 ? 'dostaw' : r < 0.76 ? 'motor' : r < 0.84 ? 'skuter' : r < 0.92 ? 'bmka' : 'teren'; var c = auto(m.typ || t, m.x, m.y, m.a, { park: true }); c.spi = true; return c; }

    /* ---------- początek ---------- */
    W.graty = P.graty.map(function (q) { return { x: q.x, y: q.y, z: 0, x0: q.x, y0: q.y, t: q.t, kr: kierunekGratu(q), lot: 0, vx: 0, vy: 0, vz: 0, obr: 0 }; });
    W.gratyS = {}; W.graty.forEach(function (q) { for (var a = -1; a < 2; a++) for (var b = -1; b < 2; b++) { var k = Math.floor(q.y / 200 + b * 0.35) * 60 + Math.floor(q.x / 200 + a * 0.35), t = W.gratyS[k] || (W.gratyS[k] = []); if (t.indexOf(q) < 0) t.push(q); } });
    spiszMiejsca(); if (op.krasnale) W.krasnale = op.krasnale; if (op.odkryte) W.odkryte = op.odkryte; if (op.biznes) W.biznes = op.biznes; (op.gracze || []).forEach(dodaj);
    var sr = W.gracze[0] || { x: 2800, y: 2500 }, i; P.parking.forEach(function (m, n) { if (Math.hypot(m.x - sr.x, m.y - sr.y) < 1700 && n % 5 < 3) parkuj(m); });
    if (W.gracze.length) { for (i = 0; i < 26; i++) nowyRuch(null, 200); for (i = 0; i < 48; i++) if (i > 11 || !zZajeciem(60, 480)) nowyPrzechodzien(60, 1000); for (i = 0; i < 8; i++) skrzynka(); } noweZamowienie();
    [[4260, 3300], [4260, 1150], [4260, 5300], [2790, 6160], [5000, 5600], [1200, 6120], [7600, 6120]].forEach(function (p) { if (P.mokro(p[0], p[1])) auto('lodz', p[0], p[1], PI / 2, { park: true }).spi = true; }); [[6000, 420], [5150, 500]].forEach(function (p) { if (!P.wBudynku(p[0], p[1], 40)) auto('smig', p[0], p[1], 0, { park: true }).spi = true; });
    var api = { krok: krok, slad: slad, akcja: akcja, skok: skok, zmienBron: zmienBron, wezBron: wezBron, wMag: function (g) { return wMag(g, g.bron); }, namierz: function (g) { var B = BRON[g.bron]; return !B.v || g.stan !== 'ok' ? null : namierz(g, g.auto && g.bot ? g.auto.a : g.patrzy, B.zas, 0.42); }, dajBron: dajBron, kup: kup, dodaj: dodaj, usun: usunGracza, gracz: gracz, swiatlo: swiatlo, najblAuto: najblAuto, lada: lada, nowaImpreza: nowaImpreza, podpadl: podpadl, czysty: czysty, auto: auto, wsiadz: wsiadz, jazda: jazda, wysadz: wysadz, dosiadz: dosiadz, oproznij: oproznij, zaloga: zaloga, pasazer: pasazer, zaprasza: zaprasza, cena: cena, cenaBiznesu: cenaBiznesu, czlowiek: czlowiek, zarob: zarob, info: info, radio: radio, zdarz: zd, wybuch: wybuch, strefa: strefa, punkt: punkt, moneta: moneta, doPasa: doPasa, noweZlecenie: noweZlecenie, uSklepu: uSklepu, wolne: wolne, rana: rana, wroc: wroc, przeszkoda: przeszkoda, parkuj: parkuj, widzowie: widzowie }; Object.keys(api).forEach(function (k) { W[k] = api[k]; });
    return W;
  }
  return { nowy: nowy, TYPY: TYPY, BRON: BRON, KOLEJ: KOLEJ, KRAG: KRAG };
})();
if (typeof module !== 'undefined') module.exports = Swiat;
