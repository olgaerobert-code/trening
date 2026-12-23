/* Symulacja miasta: auta, przechodnie, straż, zlecenia, kasa. Bez DOM-u i bez rysowania,
   więc całą rundę można rozegrać w teście (narzedzia/test-miasto.mjs).
   Sterowanie gracza: g.k = [x, y] z gałki (-1..1), g.rzut, g.klakson oraz akcja(g). */
var Swiat = (function () {
  var P = Plan, PI = Math.PI;
  /* dl, sz: wymiary; v: prędkość; a: przyspieszenie; s: skręt; m: masa; cena w dziupli; ile: jak często jeździ po mieście */
  var TYPY = {
    malusz: { n: 'Maluszek', dl: 44, sz: 23, v: 340, a: 320, s: 3.7, m: 0.6, hp: 80, cena: 90, ile: 7, kol: ['#e23b2a', '#f3b229', '#8fbf6a', '#e8dcc0', '#6fa8c9'] },
    kombi: { n: 'Kombi', dl: 57, sz: 26, v: 395, a: 340, s: 3.1, m: 1, hp: 110, cena: 140, ile: 9, kol: ['#9aa3b5', '#2f5f8f', '#7a2f3a', '#3d6b4a', '#d9d5cb', '#c9652b'] },
    taxi: { n: 'Taksówka', dl: 57, sz: 26, v: 410, a: 360, s: 3.2, m: 1, hp: 110, cena: 170, ile: 4, kol: ['#ffd23a'] },
    fura: { n: 'Fura', dl: 57, sz: 26, v: 560, a: 560, s: 3.5, m: 0.95, hp: 95, cena: 420, ile: 1.6, kol: ['#c2185b', '#14141c', '#1fb5a8', '#ff6a1a'] },
    dostaw: { n: 'Dostawczak', dl: 68, sz: 31, v: 345, a: 270, s: 2.6, m: 1.6, hp: 150, cena: 210, ile: 3, kol: ['#f4f1ea', '#d6a02a', '#7f9f86'] },
    bus: { n: 'Autobus', dl: 108, sz: 33, v: 310, a: 210, s: 1.9, m: 3.2, hp: 240, cena: 390, ile: 1.5, kol: ['#d93324'] },
    smiec: { n: 'Śmieciarka', dl: 86, sz: 33, v: 290, a: 210, s: 2, m: 3, hp: 280, cena: 330, ile: 1.2, kol: ['#ef7d22'] },
    karetka: { n: 'Karetka', dl: 68, sz: 31, v: 450, a: 370, s: 2.8, m: 1.5, hp: 150, cena: 430, ile: 0, kol: ['#ffffff'] },
    traktor: { n: 'Traktor', dl: 48, sz: 32, v: 225, a: 280, s: 2.9, m: 1.9, hp: 220, cena: 290, ile: 0.8, kol: ['#2f8a3a'] },
    straz: { n: 'Radiowóz', dl: 57, sz: 26, v: 440, a: 430, s: 3.4, m: 1.15, hp: 130, cena: 520, ile: 0, kol: ['#1d3f9b'] }
  };
  var BRON = { kapec: { n: 'Kapeć', co: 0.5 }, pomidor: { n: 'Pomidory', co: 0.35, ile: 10 }, petarda: { n: 'Petardy', co: 0.8, ile: 4 } };
  var KOLORY = ['#ff5a47', '#4fa3ff', '#ffd23a', '#6fdc6a', '#ff8ad1', '#ff9a3a', '#9d8cff', '#4fe0d0', '#f4f1ea', '#c98a5a'];

  function los(a, b) { return a + Math.random() * (b - a); }
  function jeden(t) { return t[Math.floor(Math.random() * t.length)]; }
  function kat(a) { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; }
  function ogr(x, a, b) { return x < a ? a : x > b ? b : x; }
  function odl(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

  function nowy(op) {
    var W = { t: 0, gracze: [], auta: [], ludzie: [], pociski: [], monety: [], skrzynki: [], petardy: [], graty: [], zd: [], impreza: null, zamowienie: null, final: false, zostalo: 999, spokoj: !!(op && op.spokoj) };
    var id = 0, buch = { straz: 0, ruch: 0, wydarz: 24, zam: 0 }, ostatnie = [];
    function zd(co, x, y, o) { var e = o || {}; e.co = co; e.x = x; e.y = y; if (W.zd.length < 400) W.zd.push(e); }
    function info(g, tekst, rodzaj) { zd('info', g.x, g.y, { pid: g.pid, tekst: tekst, rodzaj: rodzaj || '' }); }
    function radio(tekst) { zd('radio', 0, 0, { tekst: tekst }); }
    function mn() { return W.final ? 2 : 1; }

    /* ---------- auta ---------- */
    function auto(typ, x, y, a, o) {
      var T = TYPY[typ], c = { id: ++id, typ: typ, T: T, x: x, y: y, a: a, vx: 0, vy: 0, w: 0, hp: T.hp, kol: (o && o.kol) || jeden(T.kol), kto: null, ai: null, pali: 0, kx: 0, ky: 0, gaz: 0, slizg: 0, stuk: 0, bil: null, bilT: -99, tonie: 0, stoi: 0, park: !!(o && o.park) };
      var n = T.dl > 80 ? 3 : 2, r = T.sz / 2 + 2, k; c.ko = []; c.r = r; c.R = T.dl / 2 + 3;
      for (k = 0; k < n; k++) c.ko.push((T.dl / 2 - r) * (n === 2 ? (k ? -1 : 1) : 1 - k));
      if (o && o.ai) c.ai = o.ai;
      W.auta.push(c); return c;
    }
    function jazda(c) { return Math.hypot(c.vx, c.vy); }
    function fizykaAuta(c, dt) {
      var T = c.T, ca = Math.cos(c.a), sa = Math.sin(c.a), vf = c.vx * ca + c.vy * sa, vb = -c.vx * sa + c.vy * ca, moc = Math.min(1, Math.hypot(c.kx, c.ky)), g = c.kto, vm = T.v, przysp = T.a, wsteczny = false;
      if (c.tonie || c.wrak) { moc = 0; }
      if (g && g.kawa > W.t) { vm *= 1.35; przysp *= 1.7; }
      if (c.ai && c.ai.lim) vm = c.ai.lim;
      var mk = P.trawa(c.x, c.y) && c.typ !== 'traktor'; if (mk) vm *= 0.62;
      if (moc > 0.12) {
        var d = kat(Math.atan2(c.ky, c.kx) - c.a);
        if (Math.abs(d) > 2.1 && vf < 70) { wsteczny = true; vf -= przysp * 0.75 * moc * dt; if (vf < -170) vf = -170; }
        else if (Math.abs(d) > 1.9 && vf > 70) vf -= 640 * dt; // zawracanie na hamulcu
        else vf += przysp * moc * (Math.abs(d) < 1.2 ? 1 : 0.55) * dt * ogr(1.25 - vf / vm, 0, 1) * (vf < 0 ? 2 : 1);
        var szyb = ogr(Math.abs(vf) / 130, 0.16, 1), cel = ogr(d * 7, -1, 1) * T.s * 1.3 * szyb;
        if (Math.abs(d) > 0.45 && vf > 210) vf -= Math.min(1.4, Math.abs(d)) * (vf - 170) * 2.6 * dt; // w zakręcie auto samo przyhamuje
        c.w += (cel - c.w) * Math.min(1, 11 * dt);
        c.slizg = Math.abs(d) > 0.75 && vf > 190 ? 1 : Math.max(0, c.slizg - dt * 3);
      } else { vf *= Math.exp(-1.5 * dt); c.w *= Math.exp(-7 * dt); c.slizg = Math.max(0, c.slizg - dt * 3); }
      if (vf > vm * moc + 30 && !wsteczny) vf -= (vf - vm * moc) * 1.6 * dt;
      if (c.wrak) { vf *= Math.exp(-2.5 * dt); }
      vb *= Math.exp(-(c.slizg > 0.2 ? 4.2 : 8) * dt * (mk ? 0.7 : 1));
      c.a = kat(c.a + c.w * dt); ca = Math.cos(c.a); sa = Math.sin(c.a);
      c.vx = vf * ca - vb * sa; c.vy = vf * sa + vb * ca; c.vf = vf;
      c.x += c.vx * dt; c.y += c.vy * dt;
      if (c.slizg > 0.2 && Math.abs(vb) > 45) c.slad = true; else c.slad = false;
      if (c.pali) { c.pali -= dt; if (c.pali <= 0) wybuchAuta(c); }
      if (c.stuk > 0) c.stuk -= dt;
      if (!c.tonie && P.mokro(c.x, c.y)) { c.tonie = W.t; zd('plusk', c.x, c.y); if (c.kto) { var u = c.kto; wysadz(u); topi(u); } c.ai = null; }
      if (c.tonie) { c.vx *= Math.exp(-4 * dt); c.vy *= Math.exp(-4 * dt); if (W.t - c.tonie > 1.6) c.zgas = true; }
    }
    function kolizjeMur(c) {
      var i, k, b, dx, dy, d, nx, ny, px, py, ca = Math.cos(c.a), sa = Math.sin(c.a), r = c.r;
      for (i = 0; i < c.ko.length; i++) {
        px = c.x + ca * c.ko[i]; py = c.y + sa * c.ko[i]; var bl = P.blisko(px, py);
        for (k = 0; k < bl.b.length; k++) {
          b = bl.b[k]; var qx = ogr(px, b.x, b.x + b.w), qy = ogr(py, b.y, b.y + b.h); dx = px - qx; dy = py - qy; d = dx * dx + dy * dy;
          if (d >= r * r) continue;
          if (d > 0.01) { d = Math.sqrt(d); nx = dx / d; ny = dy / d; d = r - d; }
          else { var l = px - b.x, p = b.x + b.w - px, g = py - b.y, o = b.y + b.h - py, mm = Math.min(l, p, g, o); nx = mm === l ? -1 : mm === p ? 1 : 0; ny = nx ? 0 : mm === g ? -1 : 1; d = mm + r; }
          odbij(c, nx, ny, d, c.ko[i], 0.28); px = c.x + ca * c.ko[i]; py = c.y + sa * c.ko[i];
        }
        for (k = 0; k < bl.d.length; k++) { b = bl.d[k]; dx = px - b.x; dy = py - b.y; d = Math.hypot(dx, dy); if (d < r + 8 && d > 0.01) odbij(c, dx / d, dy / d, r + 8 - d, c.ko[i], 0.2); }
        if (px < 14) odbij(c, 1, 0, 14 - px, c.ko[i], 0.3); if (py < 14) odbij(c, 0, 1, 14 - py, c.ko[i], 0.3);
        if (px > P.SZER - 14) odbij(c, -1, 0, px - P.SZER + 14, c.ko[i], 0.3); if (py > P.WYS - 14) odbij(c, 0, -1, py - P.WYS + 14, c.ko[i], 0.3);
      }
    }
    function odbij(c, nx, ny, gl, ram, spr) {
      c.x += nx * gl; c.y += ny * gl; var v = c.vx * nx + c.vy * ny; if (v >= 0) return;
      c.vx -= (1 + spr) * v * nx; c.vy -= (1 + spr) * v * ny; c.w += (Math.cos(c.a) * ny - Math.sin(c.a) * nx) * -v * ram * 0.0007;
      uszkodz(c, -v, null);
    }
    function uszkodz(c, v, kto) {
      if (v < 60) return;
      if (c.stuk <= 0) { zd('stuk', c.x, c.y, { sila: v }); c.stuk = 0.12; }
      if (kto) { c.bil = kto.pid; c.bilT = W.t; }
      if (v > 110 && !c.wrak) {
        var ile = (v - 110) * 0.13; c.hp -= ile * (c.kto && c.kto.fory ? 0.5 : 1); if (kto && kto !== c.kto) { kto.st.rozwalki = (kto.st.rozwalki || 0) + ile; if (W.impreza && W.impreza.typ === 'demolka') wynik(kto, ile); }
        if (c.kto && v > 300) rana(c.kto, (v - 300) * 0.05, kto);
        if (c.kto && v > 210) zd('wstrzas', c.x, c.y, { pid: c.kto.pid, sila: v });
        if (c.hp <= 0 && !c.pali) { c.pali = 2.6; if (c.kto) info(c.kto, 'Auto się pali! Wyskakuj!', 'zle'); zd('ogien', c.x, c.y); }
      }
    }
    function kolizjeAut() {
      var A = W.auta, i, j, a, b, p, q;
      for (i = 0; i < A.length; i++) { a = A[i]; if (a.tonie) continue; for (j = i + 1; j < A.length; j++) {
        b = A[j]; if (b.tonie || (a.spi && b.spi)) continue; var dx = b.x - a.x, dy = b.y - a.y, rr = a.R + b.R; if (dx > rr || dx < -rr || dy > rr || dy < -rr) continue;
        var naj = 0, nx = 0, ny = 0, ra = 0, rb = 0, caa = Math.cos(a.a), saa = Math.sin(a.a), cab = Math.cos(b.a), sab = Math.sin(b.a), r = a.r + b.r;
        for (p = 0; p < a.ko.length; p++) for (q = 0; q < b.ko.length; q++) {
          var ex = b.x + cab * b.ko[q] - a.x - caa * a.ko[p], ey = b.y + sab * b.ko[q] - a.y - saa * a.ko[p], d = Math.hypot(ex, ey);
          if (r - d > naj) { naj = r - d; if (d < 0.01) { ex = 1; ey = 0; d = 1; } nx = ex / d; ny = ey / d; ra = a.ko[p]; rb = b.ko[q]; }
        }
        if (!naj) continue;
        var ma = a.T.m, mb = b.T.m, su = ma + mb; a.x -= nx * naj * mb / su; a.y -= ny * naj * mb / su; b.x += nx * naj * ma / su; b.y += ny * naj * ma / su;
        var v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (v <= 0) continue;
        var va = a.vx * nx + a.vy * ny, vb = -(b.vx * nx + b.vy * ny), J = 1.3 * v / (1 / ma + 1 / mb);
        a.vx -= J / ma * nx; a.vy -= J / ma * ny; b.vx += J / mb * nx; b.vy += J / mb * ny; a.spi = b.spi = false;
        a.w -= (caa * ny - saa * nx) * J / ma * ra * 0.0014; b.w += (cab * ny - sab * nx) * J / mb * rb * 0.0014;
        uszkodz(a, v * 2 * mb / su * 0.8, b.kto); uszkodz(b, v * 2 * ma / su * 0.8, a.kto);
        if (v > 90) { if (a.ai) a.ai.szok = W.t + 1.1; if (b.ai) b.ai.szok = W.t + 1.1; }
        stluczka(a, b, v, va >= vb); stluczka(b, a, v, vb > va);
      } }
    }
    /* sprawca = ten, kto wjechał */
    function stluczka(a, b, v, sprawca) {
      var g = a.kto; if (!g || v < 130 || !sprawca) return;
      if (b.typ === 'straz' && b.ai) podpadl(g, 0.45); else if (b.ai) podpadl(g, 0.12);
      if (b.kto && v > 170) { upusc(b.kto, 'walizka'); if (v > 230 && b.kto.kasa > 0) zgub(b.kto, Math.min(60, b.kto.kasa * 0.06)); }
    }
    function wybuch(x, y, r, moc, kto) {
      zd('bum', x, y, { r: r });
      W.auta.forEach(function (c) { var d = Math.hypot(c.x - x, c.y - y); if (d > r + 20 || c.wrak || c.tonie) return; var s = 1 - d / (r + 30), a = Math.atan2(c.y - y, c.x - x); c.spi = false; c.vx += Math.cos(a) * 420 * s / c.T.m; c.vy += Math.sin(a) * 420 * s / c.T.m; c.w += los(-6, 6) * s; if (c.ai) c.ai.szok = W.t + 1.5; uszkodz(c, 120 + moc * 9 * s, kto); });
      W.ludzie.forEach(function (l) { var d = Math.hypot(l.x - x, l.y - y); if (d < r && l.stan !== 'leci') lec(l, Math.atan2(l.y - y, l.x - x), 300 * (1 - d / r) + 120, kto); });
      W.gracze.forEach(function (g) { var d = odl(g, { x: x, y: y }); if (d < r && !g.auto && g.stan === 'ok') { powal(g, Math.atan2(g.y - y, g.x - x), 260, 1.2); rana(g, moc * (1 - d / r), kto); } });
      W.graty.forEach(function (q) { if (!q.lot && Math.hypot(q.x - x, q.y - y) < r) rozwal(q, (q.x - x) * 4, (q.y - y) * 4, kto); });
    }
    function wybuchAuta(c) {
      c.pali = 0; c.wrak = W.t; c.ai = null; c.hp = 0; var spr = W.t - c.bilT < 8 ? gracz(c.bil) : null, g = c.kto;
      if (g) { wysadz(g); if (W.t > g.nietyk) { powal(g, los(0, 6), 240, 1.6); rana(g, 45, spr && spr !== g ? spr : null); } }
      wybuch(c.x, c.y, 120, 40, spr);
      if (spr) { podpadl(spr, 0.5); spr.st.bum = (spr.st.bum || 0) + 1; }
    }

    /* ---------- kierowcy z miasta ---------- */
    function pas(a, b) { var A = P.wezly[a], B = P.wezly[b], dx = Math.sign(B.x - A.x), dy = Math.sign(B.y - A.y); return { dx: dx, dy: dy, x: A.x + dx * 104 - dy * 34, y: A.y + dy * 104 + dx * 34, dl: Math.abs(B.x - A.x) + Math.abs(B.y - A.y) - 208 }; }
    function swiatlo(n, dx) { var f = (W.t + n * 1.7) % 13; return P.wezly[n].s.length < 3 ? 'z' : dx ? (f < 5.6 ? 'z' : 'c') : (f > 6.5 && f < 12.1 ? 'z' : 'c'); }
    function wJezdni(a, b, s) { var p = pas(a, b); return { x: p.x + p.dx * s, y: p.y + p.dy * s, a: Math.atan2(p.dy, p.dx) }; }
    function losUlica() { var e = jeden(P.krawedzie); return Math.random() < 0.5 ? e : [e[1], e[0]]; }
    function daleko(x, y, d) { return W.gracze.every(function (g) { return Math.hypot(g.x - x, g.y - y) > d; }); }
    function wolne(x, y, r) { return W.auta.every(function (c) { return Math.hypot(c.x - x, c.y - y) > r + c.R; }); }
    function nowyRuch(typ, min) {
      for (var k = 0; k < 12; k++) { var e = losUlica(), p = pas(e[0], e[1]), m = wJezdni(e[0], e[1], los(0, p.dl)); if (daleko(m.x, m.y, min) && wolne(m.x, m.y, 50)) return auto(typ || losTyp(), m.x, m.y, m.a, { ai: { typ: 'ruch', a: e[0], b: e[1], tempo: los(135, 185), szok: 0, blok: 0, cof: 0, zly: 0 } }); }
      return null;
    }
    function losTyp() { var s = 0, k, r; for (k in TYPY) s += TYPY[k].ile; r = Math.random() * s; for (k in TYPY) { r -= TYPY[k].ile; if (r < 0) return k; } return 'kombi'; }
    function doPasa(c) { // po stłuczce albo pościgu: wróć na najbliższą ulicę
      var naj = null, d0 = 1e9; P.krawedzie.forEach(function (e) { [e, [e[1], e[0]]].forEach(function (f) { var p = pas(f[0], f[1]), s = ogr((c.x - p.x) * p.dx + (c.y - p.y) * p.dy, 0, p.dl), d = Math.hypot(c.x - p.x - p.dx * s, c.y - p.y - p.dy * s) + 60 * Math.abs(kat(c.a - Math.atan2(p.dy, p.dx))); if (d < d0) { d0 = d; naj = f; } }); });
      return { typ: 'ruch', a: naj[0], b: naj[1], tempo: los(135, 185), szok: 0, blok: 0, cof: 0, zly: 0 };
    }
    function przeszkoda(c, dal) { // jak blisko jest ktoś przed maską (1 = tuż)
      var ca = Math.cos(c.a), sa = Math.sin(c.a), naj = 0, zas = c.R + dal, i, o, dx, dy, f, b;
      for (i = 0; i < W.auta.length; i++) { o = W.auta[i]; if (o === c || o.tonie) continue; dx = o.x - c.x; dy = o.y - c.y; if (Math.abs(dx) > 260 || Math.abs(dy) > 260) continue; f = dx * ca + dy * sa; if (f < 0 || f > zas + o.R) continue; b = Math.abs(-dx * sa + dy * ca); var os = Math.abs(Math.cos(o.a - c.a)); if (b < c.r + (os * o.r + (1 - os) * o.R) * 0.92) naj = Math.max(naj, 1 - (f - c.R - o.r) / dal); }
      function czlek(l) { dx = l.x - c.x; dy = l.y - c.y; if (Math.abs(dx) > 160 || Math.abs(dy) > 160) return; f = dx * ca + dy * sa; if (f > 0 && f < zas && Math.abs(-dx * sa + dy * ca) < c.r + 9) naj = Math.max(naj, 1 - (f - c.R) / dal); }
      for (i = 0; i < W.ludzie.length; i++) czlek(W.ludzie[i]);
      for (i = 0; i < W.gracze.length; i++) if (!W.gracze[i].auto && W.gracze[i].stan !== 'nie') czlek(W.gracze[i]);
      return naj;
    }
    function kierowca(c, dt) {
      var ai = c.ai; if (ai.szok > W.t) { c.kx = c.ky = 0; ai.lim = 200; return; }
      if (ai.typ === 'poscig') return goni(c, dt);
      var p = pas(ai.a, ai.b), s = (c.x - p.x) * p.dx + (c.y - p.y) * p.dy, bok = Math.abs(-(c.x - p.x) * p.dy + (c.y - p.y) * p.dx), stop = false, cel = ai.tempo;
      if (s > p.dl - 6) { // skrzyżowanie: wybór dalszej drogi
        if (swiatlo(ai.b, p.dx) === 'z' || s > p.dl + 26) { var w = P.wezly[ai.b].s.filter(function (n) { return n !== ai.a; }), n = w.length ? jeden(w) : ai.a; ai.a = ai.b; ai.b = n; p = pas(ai.a, ai.b); s = (c.x - p.x) * p.dx + (c.y - p.y) * p.dy; } else stop = true;
      } else if (s > p.dl - 70 && swiatlo(ai.b, p.dx) === 'c') stop = true;
      var ap = Math.max(0, s + 46 + jazda(c) * 0.22); if (s < -20) { ap = 8; cel = 105; }
      var tx = p.x + p.dx * ap - c.x, ty = p.y + p.dy * ap - c.y, h = Math.hypot(tx, ty) || 1; c.kx = tx / h; c.ky = ty / h;
      if (((ai.nr = (ai.nr || c.id) + 1) & 3) === 0) ai.pr = przeszkoda(c, 34 + jazda(c) * 0.42);
      var blok = (ai.pr || 0) > 0.12 && ai.blok < 3.2; ai.lim = stop || blok ? 1 : cel * (1 - 0.6 * (ai.pr || 0));
      if (ai.pr > 0.12 && !stop) { ai.blok += dt; if (ai.blok > 1.4 && !ai.trab) { ai.trab = 1; if (Math.random() < 0.5) zd('klakson', c.x, c.y, { cicho: 1 }); } if (ai.blok > 5) ai.blok = 0; } else { ai.blok = Math.max(0, ai.blok - dt * 2); ai.trab = 0; }
      if (stop || blok) { var hm = Math.exp(-6 * dt); c.vx *= hm; c.vy *= hm; c.kx = c.ky = 0; }
      utkniecie(c, dt, !stop && !blok); if (bok > 330) c.ai = doPasa(c);
    }
    function utkniecie(c, dt, chce) {
      var ai = c.ai; if (ai.cof > 0) { ai.cof -= dt; c.kx = -Math.cos(c.a + ai.bok); c.ky = -Math.sin(c.a + ai.bok); ai.lim = 170; return; }
      if (chce && jazda(c) < 14) { ai.zly += dt; if (ai.zly > 1.3) { ai.zly = 0; ai.cof = los(0.6, 1.1); ai.bok = los(-0.7, 0.7); ai.razy = (ai.razy || 0) + 1; } } else { ai.zly = Math.max(0, ai.zly - dt * 0.5); if (jazda(c) > 90) ai.razy = 0; }
      if (ai.razy > 4 && daleko(c.x, c.y, 650)) c.zgas = true;
    }

    /* ---------- straż miejska ---------- */
    function podpadl(g, ile) { if (W.spokoj) return; g.sc += ile * (g.fory ? 0.5 : 1); if (g.sc > 5) g.sc = 5; g.czysto = -8; /* straż ma czas dojechać */ var n = Math.floor(g.sc); if (n > g.gw) { g.gw = n; info(g, n === 1 ? 'Straż cię szuka!' : 'Gwiazdki: ' + n, 'zle'); zd('gwiazdka', g.x, g.y, { pid: g.pid }); } }
    function goni(c, dt) {
      var ai = c.ai, g = gracz(ai.cel); if (!g || g.gw < 1 || g.stan === 'nie') { c.ai = doPasa(c); c.ai.wraca = 1; return; }
      ai.licz = (ai.licz || c.id % 20) + 1; var d = odl(c, g);
      if (ai.licz % 18 === 0 || ai.prosto === undefined) ai.prosto = d < 150 || (d < 620 && P.widac(c.x, c.y, g.x, g.y));
      var tx, ty, v = g.auto ? g.auto : { vx: 0, vy: 0 };
      if (ai.prosto) { var w = ogr(d / 500, 0, 0.7); tx = g.x + v.vx * w; ty = g.y + v.vy * w; ai.wez = -1; }
      else { if (ai.wez === undefined || ai.wez < 0) ai.wez = P.najblizszy(c.x, c.y); var z = P.wezly[ai.wez]; if (Math.hypot(z.x - c.x, z.y - c.y) < 105) { ai.wez = P.nastepny(ai.wez, P.najblizszy(g.x, g.y)); z = P.wezly[ai.wez]; } tx = z.x; ty = z.y; }
      var h = Math.hypot(tx - c.x, ty - c.y) || 1; c.kx = (tx - c.x) / h; c.ky = (ty - c.y) / h; ai.lim = (270 + g.gw * 45) * (g.fory ? 0.8 : 1);
      if (!g.auto && d < 95) { ai.lim = 40; if (jazda(c) > 60) { c.vx *= 0.9; c.vy *= 0.9; } }
      utkniecie(c, dt, d > 90);
    }
    function pilnujStrazy() {
      W.gracze.forEach(function (g) {
        var ma = W.auta.filter(function (c) { return c.ai && c.ai.typ === 'poscig' && c.ai.cel === g.pid; }).length, wsz = W.auta.filter(function (c) { return c.typ === 'straz' && c.ai && !c.wrak; }).length;
        if (g.gw < 1 || g.stan === 'nie' || ma >= Math.min(4, g.gw) || wsz >= 9) return;
        // najpierw wolny patrol z okolicy, potem nowy zza rogu
        var wolny = W.auta.filter(function (c) { return c.typ === 'straz' && c.ai && c.ai.typ === 'ruch' && !c.wrak && odl(c, g) < 1100; })[0];
        if (!wolny) { var kand = P.wezly.filter(function (w) { var d = Math.hypot(w.x - g.x, w.y - g.y); return d > 560 && d < 1500 && daleko(w.x, w.y, 520) && wolne(w.x, w.y, 40); }); if (!kand.length) return; var w = jeden(kand); wolny = auto('straz', w.x, w.y, Math.atan2(g.y - w.y, g.x - w.x)); }
        wolny.ai = { typ: 'poscig', cel: g.pid, szok: 0, blok: 0, cof: 0, zly: 0 };
      });
    }
    function sprawdzMandat(g, dt) {
      if (g.gw < 1 || g.stan !== 'ok' || W.t < g.nietyk) { g.lapie = 0; if (g.gw < 1) g.sc = Math.max(0, g.sc - dt * 0.02); return; }
      var v = g.auto ? jazda(g.auto) : 0, blisko = 1e9; W.auta.forEach(function (c) { if (c.ai && c.typ === 'straz' && !c.wrak && c.ai.typ === 'poscig') blisko = Math.min(blisko, odl(c, g) - (g.auto ? g.auto.R : 10) - 30); });
      if (blisko < 700) g.czysto = Math.min(0, g.czysto + dt); else g.czysto += dt;
      if (g.czysto > 1.5) { g.sc -= dt * 0.24; if (g.sc < g.gw) { g.gw = Math.max(0, Math.floor(g.sc + 0.02)); if (g.gw < 1) { g.gw = 0; g.sc = 0; info(g, 'Zgubiłeś straż!', 'dobrze'); } } }
      if (blisko < (g.auto ? 26 : 44) && v < 62) { g.lapie += dt / (g.auto ? 1.7 : 1.2) * (g.fory ? 0.6 : 1); if (g.lapie >= 1) mandat(g); } else g.lapie = Math.max(0, g.lapie - dt * 1.4);
    }
    function mandat(g) {
      var ile = Math.round(Math.min(g.kasa, Math.max(60, g.kasa * (0.08 + 0.03 * g.gw)))); g.kasa -= ile; g.st.mandaty = (g.st.mandaty || 0) + 1; g.lapie = 0; upusc(g, 'wszystko');
      info(g, 'Mandat! −' + ile + ' zł', 'zle'); zd('mandat', g.x, g.y, { pid: g.pid }); odroc(g, 'komenda', 2.6);
    }

    /* ---------- gracze ---------- */
    function gracz(pid) { for (var i = 0; i < W.gracze.length; i++) if (W.gracze[i].pid === pid) return W.gracze[i]; return null; }
    function dodaj(o) {
      var zaj = W.gracze.map(function (x) { return x.kolor; }), g = { pid: o.pid, nick: o.nick, postac: o.postac, fory: !!o.fory, kasa: o.kasa || 0, st: o.st || {}, kolor: KOLORY.filter(function (k) { return zaj.indexOf(k) < 0; })[0] || '#fff', x: 0, y: 0, a: 0, vx: 0, vy: 0, z: 0, vz: 0, k: [0, 0], rzut: 0, klakson: 0, auto: null, stan: 'ok', do: 0, hp: 100, rana: -99, sc: 0, gw: 0, czysto: 0, lapie: 0, bron: 'kapec', am: 0, zaladuje: 0, kawa: 0, nietyk: 3, zlec: null, cel: null, krok: 0, klT: 0 };
      var m = start(W.gracze.length); g.x = m.x; g.y = m.y; W.gracze.push(g); return g;
    }
    function start(n) { var r = P.strefy.filter(function (s) { return s.typ === 'bank'; })[0], x, y, k; for (k = 0; k < 40; k++) { x = r.x - 200 + (n % 6) * 80 + los(-10, 10); y = r.y - 60 + Math.floor(n / 6) * 40 + los(-20, 40) + k; if (!P.wBudynku(x, y, 16)) break; } return { x: x, y: y }; }
    function usunGracza(pid) { var g = gracz(pid); if (!g) return; upusc(g, 'wszystko'); wysadz(g); W.gracze = W.gracze.filter(function (x) { return x !== g; }); }
    function zgub(g, ile) { ile = Math.floor(Math.min(ile, g.kasa)); if (ile < 1) return; g.kasa -= ile; var n = ogr(Math.ceil(ile / 25), 1, 8), k; for (k = 0; k < n; k++) moneta(g.x, g.y, Math.floor(ile / n) + (k < ile % n ? 1 : 0), 150, g.pid); }
    function moneta(x, y, v, s, czyja) { if (W.monety.length > 160) W.monety.shift(); var a = los(0, 7), q = los(0.4, 1) * (s || 90); W.monety.push({ x: x, y: y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, v: v, t: W.t, czyja: czyja || '' }); }
    function zarob(g, ile, za, st) { ile = Math.round(ile * mn()); g.kasa += ile; info(g, '+' + ile + ' zł' + (za ? '  ' + za : ''), 'kasa'); zd('kasa', g.x, g.y, { pid: g.pid, ile: ile }); if (st) g.st[st] = (g.st[st] || 0) + 1; }
    function rana(g, ile, kto) {
      if (W.t < g.nietyk || g.stan === 'nie') return; g.hp -= ile * (g.fory ? 0.55 : 1); g.rana = W.t; if (kto && kto !== g) { g.bil = kto.pid; g.bilT = W.t; }
      if (g.hp > 0) return; var s = g.bil && W.t - g.bilT < 7 ? gracz(g.bil) : null;
      g.st.szpital = (g.st.szpital || 0) + 1; if (s) nokaut(s, g); upusc(g, 'wszystko'); zgub(g, Math.min(300, g.kasa * 0.12)); wysadz(g); info(g, 'Do szpitala na herbatę z cytryną', 'zle'); zd('nokaut', g.x, g.y, { pid: g.pid }); odroc(g, 'szpital', 3);
    }
    function nokaut(s, g) { s.st.nokauty = (s.st.nokauty || 0) + 1; podpadl(s, 0.4); var im = W.impreza; if (im && im.typ === 'list' && im.kogo === g.pid) { zarob(s, 300, 'nagroda za ' + g.nick); koniecImprezy(s.nick + ' zgarnia nagrodę!'); } else zarob(s, 80, 'nokaut: ' + g.nick); }
    function odroc(g, gdzie, ile) { wysadz(g); g.stan = 'nie'; g.do = W.t + ile; g.gdzie = gdzie; g.gw = 0; g.sc = 0; g.zlec = null; }
    function wroc(g) { var s = P.strefy.filter(function (x) { return x.typ === g.gdzie; })[0] || P.strefy[0]; g.x = s.x + los(-40, 40); g.y = s.y + los(-20, 20); g.stan = 'ok'; g.hp = 100; g.nietyk = W.t + 3.5; g.vx = g.vy = g.z = 0; g.lapie = 0; }
    function topi(g) { rana(g, 22, null); if (g.stan === 'nie') return; info(g, 'Kąpiel w rosole! −20 zł', 'zle'); g.kasa = Math.max(0, g.kasa - 20); upusc(g, 'wszystko'); g.stan = 'nie'; g.do = W.t + 1.8; g.gdzie = 'brzeg'; }
    function naBrzeg(g) { var b = null, d = 1e9; P.krawedzie.forEach(function (e) { var p = pas(e[0], e[1]), s = ogr((g.x - p.x) * p.dx + (g.y - p.y) * p.dy, 0, p.dl), x = p.x + p.dx * s, y = p.y + p.dy * s, q = Math.hypot(x - g.x, y - g.y); if (q < d) { d = q; b = [x, y]; } }); g.x = b[0]; g.y = b[1]; g.stan = 'ok'; g.nietyk = W.t + 2.5; g.vx = g.vy = g.z = 0; }
    function powal(g, a, sila, ile) { if (W.t < g.nietyk) return; g.stan = 'lezy'; g.do = W.t + ile; g.vx = Math.cos(a) * sila; g.vy = Math.sin(a) * sila; g.vz = 190; g.z = 1; g.obr = 0; upusc(g, 'walizka'); }
    function wysadz(g) {
      var c = g.auto; if (!c) return; g.auto = null; c.kto = null; c.ai = null; c.kx = c.ky = 0; c.park = false; c.opuszcz = W.t; g.zlec = null;
      var k, a, q = c.r + 15; for (k = 0; k < 10; k++) { a = c.a - PI / 2 + (k % 2 ? PI : 0) + (k > 1 ? los(-1, 1) : 0); g.x = c.x + Math.cos(a) * (q + k * 3); g.y = c.y + Math.sin(a) * (q + k * 3); if (!P.wBudynku(g.x, g.y, 11) && !P.mokro(g.x, g.y)) return; } g.x = c.x; g.y = c.y;
    }
    function najblAuto(g) { var b = null, d = 1e9; W.auta.forEach(function (c) { if (c.wrak || c.tonie || c.kto === g || jazda(c) > 175) return; var ca = Math.cos(c.a), sa = Math.sin(c.a), dx = g.x - c.x, dy = g.y - c.y, f = ogr(dx * ca + dy * sa, -c.T.dl / 2, c.T.dl / 2), q = Math.hypot(dx - ca * f, dy - sa * f) - c.T.sz / 2; if (q < 52 && q < d) { d = q; b = c; } }); return b; }
    function akcja(g) {
      if (g.stan !== 'ok') return;
      if (g.auto) {
        var v = jazda(g.auto), c = g.auto, a = c.a; wysadz(g); zd('drzwi', g.x, g.y); g.a = a;
        if (v > 150 && W.t > g.nietyk) { powal(g, Math.atan2(c.vy, c.vx), v * 0.55, 0.7); rana(g, v * 0.03, null); } return;
      }
      var n = najblAuto(g); if (!n) return;
      if (n.kto) { var o = n.kto; if (jazda(n) > 95 || W.t < o.nietyk) return; wysadz(o); powal(o, Math.atan2(o.y - n.y, o.x - n.x), 120, 0.9); info(o, g.nick + ' zabiera ci auto!', 'zle'); g.st.kradzieze = (g.st.kradzieze || 0) + 1; }
      else if (n.ai) { // kierowca wylatuje na chodnik i jest zły
        var l = ziemniak(n.x - Math.cos(n.a + PI / 2) * (n.r + 16) * -1, n.y - Math.sin(n.a + PI / 2) * (n.r + 16) * -1); l.stan = 'leci'; l.vx = -Math.sin(n.a) * -90; l.vy = Math.cos(n.a) * -90; l.z = 1; l.vz = 110; l.zly = 1; zd('oj', n.x, n.y);
        podpadl(g, n.typ === 'straz' ? 1.05 : 0.34); g.st.kradzieze = (g.st.kradzieze || 0) + 1;
      } else if (n.park) { podpadl(g, 0.12); g.st.kradzieze = (g.st.kradzieze || 0) + 1; }
      n.ai = null; n.park = false; n.kto = g; g.auto = n; n.spi = false; n.kiedy = W.t; zd('drzwi', n.x, n.y); info(g, n.T.n + ', wart ' + cena(n) + ' zł', '');
      noweZlecenie(g);
    }
    function cena(c) { return Math.round(c.T.cena * (0.4 + 0.6 * Math.max(0, c.hp) / c.T.hp) * (W.zamowienie === c.typ ? 2 : 1) / 5) * 5; }
    function pieszo(g, dt) {
      var kx = g.k[0], ky = g.k[1], m = Math.min(1, Math.hypot(kx, ky)), v = 172 * (g.kawa > W.t ? 1.5 : 1);
      if (g.stan === 'lezy') { fizykaLotu(g, dt); if (W.t > g.do && g.z <= 0) { g.stan = 'ok'; g.z = 0; g.nietyk = Math.max(g.nietyk, W.t + 0.7); } }
      else { g.vx += (kx * v - g.vx) * Math.min(1, 14 * dt); g.vy += (ky * v - g.vy) * Math.min(1, 14 * dt); if (m > 0.15) { g.a = Math.atan2(ky, kx); g.krok += dt * 11 * m; } else g.krok = 0; g.x += g.vx * dt; g.y += g.vy * dt; }
      odScian(g, 11); if (P.mokro(g.x, g.y) && g.z <= 0) { zd('plusk', g.x, g.y); topi(g); }
    }
    function fizykaLotu(o, dt) { o.x += o.vx * dt; o.y += o.vy * dt; if (o.z > 0) { o.vz -= 620 * dt; o.z += o.vz * dt; o.obr = (o.obr || 0) + dt * 9; if (o.z <= 0) { o.z = 0; if (o.vz < -120) { o.vz *= -0.4; o.z = 0.5; } else { o.vz = 0; } } } else { o.vx *= Math.exp(-7 * dt); o.vy *= Math.exp(-7 * dt); } }
    function odScian(o, r) {
      var bl = P.blisko(o.x, o.y), k, b; o.x = ogr(o.x, 12, P.SZER - 12); o.y = ogr(o.y, 12, P.WYS - 12);
      for (k = 0; k < bl.b.length; k++) { b = bl.b[k]; if (o.x <= b.x - r || o.x >= b.x + b.w + r || o.y <= b.y - r || o.y >= b.y + b.h + r) continue; var l = o.x - b.x + r, p = b.x + b.w + r - o.x, g = o.y - b.y + r, d = b.y + b.h + r - o.y, mm = Math.min(l, p, g, d); if (mm === l) o.x -= l; else if (mm === p) o.x += p; else if (mm === g) o.y -= g; else o.y += d; o.mur = 1; }
      for (k = 0; k < bl.d.length; k++) { b = bl.d[k]; var x = o.x - b.x, y = o.y - b.y, q = Math.hypot(x, y); if (q < r + 7 && q > 0.01) { o.x = b.x + x / q * (r + 7); o.y = b.y + y / q * (r + 7); } }
    }

    /* ---------- rzucanie ---------- */
    function rzuc(g) {
      if (g.stan !== 'ok' || W.t < g.zaladuje) return; var B = BRON[g.bron]; g.zaladuje = W.t + B.co;
      var a = g.auto && Math.hypot(g.k[0], g.k[1]) < 0.2 ? g.auto.a : Math.hypot(g.k[0], g.k[1]) > 0.2 ? Math.atan2(g.k[1], g.k[0]) : g.a, naj = 0, cx = 0, cy = 0;
      function kand(o, waga) { var d = odl(o, g); if (d > 360 || d < 12) return; var r = Math.abs(kat(Math.atan2(o.y - g.y, o.x - g.x) - a)); if (r > 0.75) return; var oc = waga * (1.2 - r) * (1.3 - d / 360); if (oc > naj) { naj = oc; var c = o.auto || o, t = d / 640; cx = o.x + (c.vx || 0) * t; cy = o.y + (c.vy || 0) * t; } }
      W.gracze.forEach(function (o) { if (o !== g && o.stan === 'ok' && W.t > o.nietyk) kand(o, 3); }); W.auta.forEach(function (c) { if (c.ai && c.typ === 'straz') kand(c, 1.6); }); W.ludzie.forEach(function (l) { if (l.stan === 'idzie') kand(l, 1); });
      if (naj) a = Math.atan2(cy - g.y, cx - g.x);
      W.pociski.push({ x: g.x + Math.cos(a) * 16, y: g.y + Math.sin(a) * 16, vx: Math.cos(a) * (g.bron === 'petarda' ? 380 : 640) + (g.auto ? g.auto.vx * 0.5 : 0), vy: Math.sin(a) * (g.bron === 'petarda' ? 380 : 640) + (g.auto ? g.auto.vy * 0.5 : 0), t: W.t, co: g.bron, kto: g }); zd('rzut', g.x, g.y);
      if (g.bron !== 'kapec' && --g.am <= 0) g.bron = 'kapec';
    }
    function pocisk(p, dt) {
      p.x += p.vx * dt; p.y += p.vy * dt; var wiek = W.t - p.t, g = p.kto, i, o;
      if (p.co === 'petarda') { p.vx *= Math.exp(-3 * dt); p.vy *= Math.exp(-3 * dt); if (P.wBudynku(p.x, p.y, 3)) { p.vx *= -0.5; p.vy *= -0.5; p.x += p.vx * dt * 2; p.y += p.vy * dt * 2; } if (wiek > 1.15) { p.kon = 1; wybuch(p.x, p.y, 125, 34, g); podpadl(g, 0.2); } return; }
      if (wiek > 0.62 || P.wBudynku(p.x, p.y, 0)) { p.kon = 1; zd(p.co === 'pomidor' ? 'plask' : 'klap', p.x, p.y); return; }
      for (i = 0; i < W.gracze.length; i++) { o = W.gracze[i]; if (o === g || o.stan !== 'ok' || W.t < o.nietyk) continue; if (odl(o, p) < (o.auto ? o.auto.r + 14 : 19)) {
        p.kon = 1; zd(p.co === 'pomidor' ? 'plask' : 'klap', p.x, p.y); zd('trafiony', o.x, o.y, { pid: o.pid, czym: p.co }); g.st.celne = (g.st.celne || 0) + 1;
        if (!o.auto) { powal(o, Math.atan2(p.vy, p.vx), 170, 0.95); zgub(o, Math.min(70, Math.max(10, o.kasa * 0.05))); rana(o, 14, g); } else { o.auto.w += los(-3, 3); o.bil = g.pid; o.bilT = W.t; } return; } }
      for (i = 0; i < W.auta.length; i++) { o = W.auta[i]; if (o === g.auto || o.kto || o.tonie) continue; if (odl(o, p) < o.r + 9) { p.kon = 1; zd(p.co === 'pomidor' ? 'plask' : 'klap', p.x, p.y); if (o.ai) { o.ai.szok = W.t + (p.co === 'pomidor' ? 1.6 : 0.6); if (p.co === 'pomidor') o.w += los(-4, 4); if (o.typ === 'straz') podpadl(g, 0.25); } return; } }
      for (i = 0; i < W.ludzie.length; i++) { o = W.ludzie[i]; if (o.stan === 'idzie' && odl(o, p) < 18) { p.kon = 1; zd(p.co === 'pomidor' ? 'plask' : 'klap', p.x, p.y); lec(o, Math.atan2(p.vy, p.vx), 110, g); return; } }
    }

    /* ---------- przechodnie: ziemniaki w kapeluszach ---------- */
    function ziemniak(x, y) { var l = { x: x, y: y, vx: 0, vy: 0, z: 0, vz: 0, a: 0, stan: 'idzie', kw: null, bok: 0, v: los(42, 66), czapka: Math.floor(los(0, 6)), odc: Math.floor(los(0, 3)), krok: los(0, 9), do: 0, obr: 0, strach: 0 }; W.ludzie.push(l); return l; }
    function nowyZiemniak(min) { for (var k = 0; k < 10; k++) { var q = jeden(P.kwartaly), b = Math.floor(los(0, 4)), s = Math.random(), m = 13, x = b < 2 ? q.x + s * (q.x2 - q.x) : b === 2 ? q.x - m : q.x2 + m, y = b > 1 ? q.y + s * (q.y2 - q.y) : b === 0 ? q.y - m : q.y2 + m; if (daleko(x, y, min)) { var l = ziemniak(x, y); l.kw = q; l.zeg = Math.random() < 0.5 ? 1 : -1; return; } } }
    function lec(l, a, sila, kto) {
      l.stan = 'leci'; l.vx = Math.cos(a) * sila; l.vy = Math.sin(a) * sila; l.vz = 120 + sila * 0.35; l.z = 1; zd('oj', l.x, l.y);
      if (kto && !l.oskub) { l.oskub = 1; var n = Math.floor(los(1, 4)); while (n--) moneta(l.x, l.y, Math.floor(los(4, 13)) * mn(), 110); kto.st.potraceni = (kto.st.potraceni || 0) + 1; podpadl(kto, 0.2); }
    }
    function przechodzien(l, dt) {
      if (l.stan === 'leci') { fizykaLotu(l, dt); odScian(l, 9); if (l.z <= 0 && Math.hypot(l.vx, l.vy) < 15) { l.stan = 'lezy'; l.do = W.t + los(1.4, 2.6); } if (P.mokro(l.x, l.y)) l.zgas = true; return; }
      if (l.stan === 'lezy') { if (W.t > l.do) { l.stan = 'idzie'; l.obr = 0; l.oskub = 0; l.strach = W.t + 2.5; l.sx = -l.vx; } return; }
      var q = l.kw || (l.kw = P.kwartal(l.x, l.y) || P.kwartaly[0]), m = 13, x1 = q.x - m, y1 = q.y - m, x2 = q.x2 + m, y2 = q.y2 + m, v = l.v, cx, cy; if (!l.zeg) l.zeg = 1;
      if (l.strach > W.t) { cx = l.x + (l.sx || 1) * 50; cy = l.y + (l.sy || 1) * 50; v = 150; }
      else { // obchód kwartału chodnikiem
        var d = [Math.abs(l.y - y1), Math.abs(l.x - x2), Math.abs(l.y - y2), Math.abs(l.x - x1)], b = d.indexOf(Math.min.apply(null, d)); if (l.b === undefined || d[l.b] > 30) l.b = b; b = l.b;
        var zw = l.zeg > 0 ? [[x2, y1], [x2, y2], [x1, y2], [x1, y1]] : [[x1, y1], [x2, y1], [x2, y2], [x1, y2]], c = zw[b]; if (Math.hypot(c[0] - l.x, c[1] - l.y) < 12) { l.b = (b + (l.zeg > 0 ? 1 : 3)) % 4; c = zw[l.b]; }
        cx = c[0]; cy = c[1]; if (l.b === 0) cy = y1; if (l.b === 2) cy = y2;
      }
      var h = Math.hypot(cx - l.x, cy - l.y) || 1; l.vx += ((cx - l.x) / h * v - l.vx) * Math.min(1, 8 * dt); l.vy += ((cy - l.y) / h * v - l.vy) * Math.min(1, 8 * dt); l.x += l.vx * dt; l.y += l.vy * dt; l.krok += dt * v * 0.09; l.mur = 0; odScian(l, 9); if (l.mur && l.strach > W.t) { l.sx = los(-1, 1); l.sy = los(-1, 1); }
      if (P.mokro(l.x, l.y)) { l.x -= l.vx * dt * 3; l.y -= l.vy * dt * 3; l.strach = 0; }
    }
    function potracenia(c) {
      var v = jazda(c); if (v < 24 || c.tonie) return; var ca = Math.cos(c.a), sa = Math.sin(c.a);
      function wAucie(o, m) { var dx = o.x - c.x, dy = o.y - c.y; if (dx > 70 || dx < -70 || dy > 70 || dy < -70) return false; return Math.abs(dx * ca + dy * sa) < c.T.dl / 2 + m && Math.abs(-dx * sa + dy * ca) < c.T.sz / 2 + m; }
      W.ludzie.forEach(function (l) {
        if (l.stan === 'idzie' && v > 150 && c.kto && l.strach < W.t && Math.hypot(l.x - c.x, l.y - c.y) < 120) { var bok = -(l.x - c.x) * sa + (l.y - c.y) * ca; l.strach = W.t + 1.2; l.sx = -sa * (bok > 0 ? 1 : -1); l.sy = ca * (bok > 0 ? 1 : -1); }
        if (l.z > 12 || !wAucie(l, 7)) return; if (v > 85) { if (l.stan !== 'leci') { lec(l, Math.atan2(c.vy, c.vx) + los(-0.4, 0.4), v * 0.85, c.kto); if (!c.kto) l.oskub = 0; zd('klap', l.x, l.y); } } else { l.x += c.vx * 0.03; l.y += c.vy * 0.03; } });
      W.gracze.forEach(function (g) { if (g.auto || g.stan === 'nie' || g.z > 12 || W.t < g.nietyk || (g.stan === 'lezy') || !wAucie(g, 8)) return; if (v > 90) { powal(g, Math.atan2(c.vy, c.vx) + los(-0.3, 0.3), v * 0.8, 1.3); zd('klap', g.x, g.y); if (c.kto) { zgub(g, Math.min(150, g.kasa * 0.1)); podpadl(c.kto, 0.2); c.kto.st.przejechani = (c.kto.st.przejechani || 0) + 1; } rana(g, v * 0.1, c.kto); } });
    }
    function rozwal(q, vx, vy, kto) { q.lot = W.t; q.vx = vx; q.vy = vy; q.obr = 0; zd('brzek', q.x, q.y); if (kto) { kto.kasa += 2 * mn(); kto.st.graty = (kto.st.graty || 0) + 1; if (W.impreza && W.impreza.typ === 'demolka') wynik(kto, 12); if (kto.st.graty % 6 === 0) podpadl(kto, 0.1); if (Math.random() < 0.18) moneta(q.x, q.y, Math.floor(los(5, 16)), 100); } }

    /* ---------- zlecenia dla aut służbowych ---------- */
    function punkt(od, min, max) { for (var k = 0; k < 40; k++) { var e = losUlica(), p = pas(e[0], e[1]), s = los(60, Math.max(61, p.dl - 60)), x = p.x + p.dx * s, y = p.y + p.dy * s, d = Math.hypot(x - od.x, y - od.y); if (d > min && d < max) return { x: x, y: y }; } return { x: P.wezly[20].x, y: P.wezly[20].y }; }
    function strefa(typ, od) { return P.strefy.filter(function (s) { return s.typ === typ; }).sort(function (a, b) { return odl(a, od) - odl(b, od); })[0]; }
    var ZL = { taxi: ['Weź pasażera', 'Zawieź pasażera'], dostaw: ['Odbierz paczkę', 'Dowieź paczkę'], karetka: ['Zabierz chorego', 'Pędź do szpitala'] };
    function noweZlecenie(g) { var c = g.auto; if (!c || !ZL[c.typ]) { g.zlec = null; return; } var p = punkt(g, 400, 1300); g.zlec = { typ: c.typ, f: 0, x: p.x, y: p.y, txt: ZL[c.typ][0] }; }
    function sprawdzZlecenie(g) {
      var z = g.zlec; if (!z || !g.auto || Math.hypot(z.x - g.x, z.y - g.y) > 72 || jazda(g.auto) > 85) return;
      if (z.f === 0) { var p = z.typ === 'karetka' ? strefa('szpital', g) : punkt(g, 800, 2400); z.dl = Math.hypot(p.x - g.x, p.y - g.y); z.x = p.x; z.y = p.y; z.f = 1; z.txt = ZL[z.typ][1]; info(g, z.txt, ''); zd('drzwi', g.x, g.y); }
      else { zarob(g, 70 + z.dl * 0.085 + (z.typ === 'karetka' ? 60 : 0), z.typ === 'taxi' ? 'za kurs' : z.typ === 'karetka' ? 'chory uratowany' : 'za dostawę', 'kursy'); noweZlecenie(g); }
    }
    function strefy(g) {
      var c = g.auto; if (!c || g.stan !== 'ok' || jazda(c) > 120) return;
      P.strefy.forEach(function (s) {
        if (Math.hypot(s.x - g.x, s.y - g.y) > s.r) return;
        if (s.typ === 'dziupla') {
          if (c.pali) return; if (g.gw > 0) { if (W.t > (g.gada || 0)) { g.gada = W.t + 4; info(g, 'Najpierw zgub straż!', 'zle'); } return; }
          var ile = cena(c), byl = W.zamowienie === c.typ; wysadz(g); c.zgas = true; zarob(g, ile, c.T.n + (byl ? ' na zamówienie' : ''), 'sprzedane'); zd('sprzedaz', s.x, s.y); g.y = s.y + 30; if (byl) noweZamowienie();
        } else if (s.typ === 'lakiernia' && (g.gw > 0 || c.hp < c.T.hp * 0.7) && W.t > (c.malowane || 0)) {
          c.malowane = W.t + 8; var pl = Math.min(g.kasa, 40); g.kasa -= pl; g.gw = 0; g.sc = 0; c.hp = c.T.hp; c.pali = 0; c.kol = jeden(TYPY.kombi.kol.concat(TYPY.fura.kol)); c.nowyLakier = 1; info(g, 'Nowy lakier, straż nie poznaje. −' + pl + ' zł', 'dobrze'); zd('lakier', s.x, s.y);
        } });
    }
    function noweZamowienie() { var t = Object.keys(TYPY).filter(function (k) { return k !== 'straz' && k !== W.zamowienie && W.auta.some(function (c) { return c.typ === k && !c.wrak && !c.kto; }); }); W.zamowienie = jeden(t); buch.zam = W.t + 60; }

    /* ---------- wspólne wydarzenia ---------- */
    var IMPREZY = {
      walizka: { n: 'Walizka', op: 'Kto ją trzyma, zarabia co sekundę. Taranuj, żeby odebrać.', ile: 50 },
      skok: { n: 'Skok na bank', op: 'Stań pod bankiem na Rynku, potem dowieź worek do dziupli.', ile: 80 },
      wyscig: { n: 'Wyścig', op: 'Zalicz cztery punkty. Pierwszy bierze najwięcej.', ile: 75 },
      list: { n: 'List gończy', op: '300 zł za znokautowanie bogacza. Jeśli ucieknie, kasa jest jego.', ile: 45 },
      deszcz: { n: 'Deszcz monet', op: 'Bankowóz zgubił ładunek. Zbieraj, zanim inni zbiorą.', ile: 28 },
      demolka: { n: 'Demolka', op: 'Rozbijaj auta i graty. Największy szkodnik bierze premię.', ile: 40 }
    };
    function wynik(g, ile) { var im = W.impreza; im.pkt[g.pid] = (im.pkt[g.pid] || 0) + ile; }
    function nowaImpreza(typ) {
      var gr = W.gracze.filter(function (g) { return g.stan !== 'nie'; }); if (!gr.length) return;
      if (!typ) { var t = Object.keys(IMPREZY).filter(function (k) { return ostatnie.indexOf(k) < 0 && (k !== 'list' || (W.gracze.length > 1 && bogacz().kasa > 150)); }); typ = jeden(t); }
      ostatnie.push(typ); if (ostatnie.length > 3) ostatnie.shift(); var I = IMPREZY[typ], im = W.impreza = { typ: typ, n: I.n, op: I.op, do: W.t + I.ile, pkt: {}, x: 0, y: 0, kto: null }, p, sr = { x: 0, y: 0 };
      gr.forEach(function (g) { sr.x += g.x / gr.length; sr.y += g.y / gr.length; });
      if (typ === 'walizka') { p = punkt(sr, 300, 1100); im.x = p.x; im.y = p.y; }
      if (typ === 'skok') { p = strefa('bank', sr); im.x = p.x; im.y = p.y; im.sejf = 0; im.f = 0; }
      if (typ === 'wyscig') { im.trasa = []; var o = sr; for (var k = 0; k < 4; k++) { p = punkt(o, 550, 1300); im.trasa.push(p); o = p; } im.meta = []; }
      if (typ === 'list') { im.kogo = bogacz().pid; }
      if (typ === 'deszcz') { p = punkt(sr, 300, 1000); im.x = p.x; im.y = p.y; for (k = 0; k < 34; k++) moneta(p.x + los(-120, 120), p.y + los(-120, 120), Math.floor(los(8, 19)), 160); }
      radio(I.n + '! ' + (typ === 'list' ? 'Poszukiwany: ' + gracz(im.kogo).nick + '. ' : '') + I.op); zd('impreza', im.x, im.y);
    }
    function bogacz() { return W.gracze.slice().sort(function (a, b) { return b.kasa - a.kasa; })[0]; }
    function koniecImprezy(tekst) { if (tekst) radio(tekst); W.impreza = null; buch.wydarz = W.t + los(26, 38); }
    function upusc(g, co) { var im = W.impreza; if (im && im.kto === g.pid) { im.kto = null; im.x = g.x; im.y = g.y; im.lez = W.t + 0.8; if (co !== 'cicho') { info(g, im.typ === 'skok' ? 'Worek ci wypadł!' : 'Walizka ci wypadła!', 'zle'); zd('brzek', g.x, g.y); } } }
    function impreza(dt) {
      var im = W.impreza, g; if (!im) { if (W.t > buch.wydarz && W.gracze.length && W.zostalo > 25) nowaImpreza(); return; }
      if (im.kto) { g = gracz(im.kto); if (!g) im.kto = null; else { im.x = g.x; im.y = g.y; } }
      if (im.typ === 'walizka' || (im.typ === 'skok' && im.f === 1)) {
        if (!im.kto && W.t > (im.lez || 0)) { W.gracze.forEach(function (q) { if (!im.kto && q.stan === 'ok' && Math.hypot(q.x - im.x, q.y - im.y) < (q.auto ? 44 : 28)) { im.kto = q.pid; g = q; info(q, im.typ === 'skok' ? 'Masz worek! Do dziupli!' : 'Masz walizkę! Uciekaj!', 'dobrze'); zd('podnies', q.x, q.y); if (im.typ === 'skok') podpadl(q, q.gw < 2 ? 2 : 0.3); } }); if (P.mokro(im.x, im.y)) { var b = punkt(im, 100, 900); im.x = b.x; im.y = b.y; } }
        if (im.kto && im.typ === 'walizka') { im.licz = (im.licz || 0) + dt; if (im.licz > 1) { im.licz -= 1; g.kasa += 9 * mn(); wynik(g, 1); zd('cyk', g.x, g.y, { pid: g.pid }); } }
        if (im.kto && im.typ === 'skok') { var s = strefa('dziupla', g); if (Math.hypot(s.x - g.x, s.y - g.y) < s.r + 10) { zarob(g, 500, 'za skok na bank', 'skoki'); g.gw = Math.min(g.gw, 1); koniecImprezy(g.nick + ' opróżnia bank!'); return; } }
      }
      if (im.typ === 'skok' && im.f === 0) { var n = W.gracze.filter(function (q) { return q.stan === 'ok' && Math.hypot(q.x - im.x, q.y - im.y) < 76; }).length; im.sejf += dt * n / 5; if (im.sejf >= 1) { im.f = 1; im.do = W.t + 60; zd('bum', im.x, im.y - 60, { r: 60 }); radio('Sejf otwarty! Łapcie worek.'); } }
      if (im.typ === 'wyscig') W.gracze.forEach(function (q) { var k = im.pkt[q.pid] || 0; if (k > 3 || q.stan !== 'ok') return; if (Math.hypot(im.trasa[k].x - q.x, im.trasa[k].y - q.y) < 82) { im.pkt[q.pid] = ++k; zd('punkt', q.x, q.y, { pid: q.pid }); if (k > 3) { im.meta.push(q.pid); zarob(q, [320, 200, 120][im.meta.length - 1] || 60, im.meta.length + '. na mecie', im.meta.length === 1 ? 'wyscigi' : ''); } } });
      if (W.t > im.do || (im.typ === 'wyscig' && im.meta.length >= Math.min(3, W.gracze.length))) {
        var kon = '';
        if (im.typ === 'demolka') { var kto = null; W.gracze.forEach(function (q) { if ((im.pkt[q.pid] || 0) > (kto ? im.pkt[kto.pid] : 20)) kto = q; }); if (kto) { zarob(kto, 220, 'premia za demolkę', 'demolki'); kon = 'Najgorszy szkodnik: ' + kto.nick + '!'; } }
        if (im.typ === 'list') { g = gracz(im.kogo); if (g) { zarob(g, 200, 'za ucieczkę'); kon = g.nick + ' ucieka przed wszystkimi!'; } }
        koniecImprezy(kon);
      }
    }

    /* ---------- skrzynki ---------- */
    var CO = ['pomidor', 'petarda', 'kawa', 'pierogi', 'pomidor', 'petarda', 'kasa'];
    function skrzynka() { var e = losUlica(), p = pas(e[0], e[1]), s = los(20, p.dl - 20), bok = los(44, 52); W.skrzynki.push({ x: p.x + p.dx * s - p.dy * bok, y: p.y + p.dy * s + p.dx * bok, co: jeden(CO), t: W.t }); }
    function wezSkrzynke(g, s) { s.zgas = true; zd('podnies', g.x, g.y); if (BRON[s.co]) { if (g.bron !== s.co) g.am = 0; g.bron = s.co; g.am += BRON[s.co].ile; info(g, BRON[s.co].n + ' ×' + g.am, 'dobrze'); } else if (s.co === 'kawa') { g.kawa = W.t + 9; info(g, 'Mocna kawa! Gaz do dechy', 'dobrze'); } else if (s.co === 'pierogi') { g.hp = 100; if (g.auto) { g.auto.hp = g.auto.T.hp; g.auto.pali = 0; } info(g, 'Pierogi! Zdrowie pełne', 'dobrze'); } else zarob(g, 40, 'ze skrzynki'); }

    /* ---------- krok ---------- */
    function krok(dt) {
      W.t += dt; var i, g, c;
      for (i = 0; i < W.gracze.length; i++) {
        g = W.gracze[i]; if (g.stan === 'nie') { if (W.t > g.do) { if (g.gdzie === 'brzeg') naBrzeg(g); else wroc(g); } continue; }
        if (g.auto) { c = g.auto; c.kx = g.k[0]; c.ky = g.k[1]; } else pieszo(g, dt);
        if (g.stan === 'nie') continue;
        if (g.rzut) rzuc(g); if (g.klakson && W.t > g.klT) { g.klT = W.t + 0.45; zd('klakson', g.x, g.y, { typ: g.auto ? g.auto.typ : 'pieszo' }); W.ludzie.forEach(function (l) { if (l.stan === 'idzie' && odl(l, g) < 210) { l.strach = W.t + 1.6; var h = odl(l, g) || 1; l.sx = (l.x - g.x) / h; l.sy = (l.y - g.y) / h; } }); }
        if (W.t - g.rana > 6 && g.hp < 100) g.hp = Math.min(100, g.hp + 5 * dt);
      }
      for (i = 0; i < W.auta.length; i++) {
        c = W.auta[i]; if (c.spi && !c.kto && !c.ai) continue;
        if (c.ai) kierowca(c, dt); fizykaAuta(c, dt); if (!c.tonie) { kolizjeMur(c); potracenia(c); }
        if (c.kto) { c.kto.x = c.x; c.kto.y = c.y; c.kto.a = c.a; c.kto.st.droga = (c.kto.st.droga || 0) + jazda(c) * dt; }
        if (!c.kto && !c.ai && !c.pali && !c.tonie && jazda(c) < 2 && Math.abs(c.w) < 0.05) { c.spi = true; c.vx = c.vy = c.w = 0; } if (c.pali || c.wrak) c.spi = false;
        if (c.wrak && W.t - c.wrak > 7) c.zgas = true;
      }
      kolizjeAut();
      for (i = 0; i < W.auta.length; i++) { c = W.auta[i]; if (!c.spi && jazda(c) > 40) { var bg = W.gratyS[Math.floor(c.y / 200) * 40 + Math.floor(c.x / 200)]; if (bg) for (var n = 0; n < bg.length; n++) { var q = bg[n]; if (!q.lot && Math.abs(q.x - c.x) < c.R && Math.abs(q.y - c.y) < c.R) { var ca = Math.cos(c.a), sa = Math.sin(c.a), dx = q.x - c.x, dy = q.y - c.y; if (Math.abs(dx * ca + dy * sa) < c.T.dl / 2 + 7 && Math.abs(-dx * sa + dy * ca) < c.T.sz / 2 + 7) { rozwal(q, c.vx * 1.2 + los(-60, 60), c.vy * 1.2 + los(-60, 60), c.kto); if (q.t === 'hydrant') zd('hydrant', q.x, q.y); c.vx *= 0.96; c.vy *= 0.96; } } } } }
      W.graty.forEach(function (q) { if (!q.lot) return; if (W.t - q.lot < 1.2) { q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= Math.exp(-2 * dt); q.vy *= Math.exp(-2 * dt); q.obr += dt * 12; } else if (W.t - q.lot > 45 && daleko(q.x0, q.y0, 700)) { q.x = q.x0; q.y = q.y0; q.lot = 0; q.obr = 0; } });
      for (i = 0; i < W.ludzie.length; i++) przechodzien(W.ludzie[i], dt);
      for (i = 0; i < W.pociski.length; i++) pocisk(W.pociski[i], dt);
      W.monety.forEach(function (m) { m.x += m.vx * dt; m.y += m.vy * dt; var h = Math.exp(-5 * dt); m.vx *= h; m.vy *= h; });
      for (i = 0; i < W.gracze.length; i++) {
        g = W.gracze[i]; if (g.stan !== 'ok') continue; var zas = g.auto ? g.auto.R + 8 : 26;
        W.monety.forEach(function (m) { if (m.kon || W.t - m.t < (m.czyja === g.pid ? 1.6 : 0.35)) return; if (Math.hypot(m.x - g.x, m.y - g.y) < zas) { m.kon = 1; g.kasa += m.v; zd('moneta', m.x, m.y, { pid: g.pid, ile: m.v }); } });
        W.skrzynki.forEach(function (s) { if (!s.zgas && Math.hypot(s.x - g.x, s.y - g.y) < zas + 6) wezSkrzynke(g, s); });
        strefy(g); sprawdzZlecenie(g); sprawdzMandat(g, dt); cel(g);
      }
      impreza(dt);
      function zywe(t) { return t.filter(function (x) { return !x.zgas && !x.kon; }); }
      W.auta = zywe(W.auta); W.ludzie = zywe(W.ludzie); W.pociski = zywe(W.pociski); W.skrzynki = zywe(W.skrzynki); W.monety = W.monety.filter(function (m) { return !m.kon && W.t - m.t < 26; });
      if (W.t > buch.straz) { buch.straz = W.t + 0.7; pilnujStrazy(); }
      if (W.t > buch.zam) { noweZamowienie(); }
      if (W.t > buch.ruch) { // miasto uzupełnia się poza kadrem
        buch.ruch = W.t + 0.5; var ruch = W.auta.filter(function (x) { return x.ai && x.typ !== 'straz'; }).length, cel_ = 30 + Math.min(8, W.gracze.length); if (ruch < cel_) nowyRuch(null, 720);
        if (W.auta.filter(function (x) { return x.typ === 'karetka'; }).length < 2) nowyRuch('karetka', 720); if (W.auta.filter(function (x) { return x.typ === 'straz'; }).length < 2) nowyRuch('straz', 720);
        if (W.ludzie.length < 78) nowyZiemniak(620); if (W.skrzynki.length < 9 + W.gracze.length) skrzynka();
        W.auta.forEach(function (x) { if (!x.kto && !x.ai && !x.park && !x.wrak && W.t - (x.opuszcz || 0) > 30 && daleko(x.x, x.y, 720)) x.zgas = true; if (x.typ === 'straz' && x.ai && x.ai.wraca && daleko(x.x, x.y, 800) && W.auta.filter(function (y) { return y.typ === 'straz'; }).length > 2) x.zgas = true; });
        var pm = jeden(P.parking); if (W.auta.filter(function (x) { return x.park; }).length < 58 && daleko(pm.x, pm.y, 720) && wolne(pm.x, pm.y, 8)) parkuj(pm);
      }
      if (W.zostalo < 60 && !W.final) { W.final = true; radio('Ostatnia minuta! Wszystkie wypłaty razy dwa.'); zd('impreza', 0, 0); }
    }
    /* dokąd prowadzi strzałka gracza */
    function cel(g) {
      var im = W.impreza, s; g.cel = null;
      if (im) {
        if (im.kto === g.pid) { if (im.typ === 'skok') { s = strefa('dziupla', g); g.cel = { x: s.x, y: s.y, t: 'Dziupla' }; } }
        else if (im.typ === 'walizka' || im.typ === 'skok' || im.typ === 'deszcz') g.cel = { x: im.x, y: im.y, t: im.typ === 'skok' && !im.f ? 'Bank' : im.typ === 'deszcz' ? 'Monety' : im.typ === 'skok' ? 'Worek' : 'Walizka' };
        else if (im.typ === 'wyscig') { var k = im.pkt[g.pid] || 0; if (k < 4) g.cel = { x: im.trasa[k].x, y: im.trasa[k].y, t: 'Punkt ' + (k + 1) + ' z 4' }; }
        else if (im.typ === 'list' && im.kogo !== g.pid) { var o = gracz(im.kogo); if (o && o.stan !== 'nie') g.cel = { x: o.x, y: o.y, t: o.nick }; }
      }
      if (g.cel) return;
      if (g.gw > 0 && g.auto) { s = strefa('lakiernia', g); g.cel = { x: s.x, y: s.y, t: 'Lakiernia' }; }
      else if (g.zlec) g.cel = { x: g.zlec.x, y: g.zlec.y, t: g.zlec.txt };
      else if (g.auto) { s = strefa('dziupla', g); g.cel = { x: s.x, y: s.y, t: 'Dziupla' }; }
    }
    function parkuj(m) { var r = Math.random(), k = P.kwartal(m.x, m.y), t = k && k.typ === 'H' ? 'karetka' : k && k.typ === 'C' ? 'straz' : k && k.typ === 'D' ? 'traktor' : r < 0.36 ? 'malusz' : r < 0.74 ? 'kombi' : r < 0.84 ? 'dostaw' : r < 0.92 ? 'taxi' : 'fura'; var c = auto(t, m.x, m.y, m.a, { park: true }); c.spi = true; }

    /* ---------- początek ---------- */
    W.graty = P.graty.map(function (q) { return { x: q.x, y: q.y, x0: q.x, y0: q.y, t: q.t, lot: 0, vx: 0, vy: 0, obr: 0 }; });
    W.gratyS = {}; W.graty.forEach(function (q) { for (var a = -1; a < 2; a++) for (var b = -1; b < 2; b++) { var k = Math.floor(q.y / 200 + b * 0.35) * 40 + Math.floor(q.x / 200 + a * 0.35); var t = W.gratyS[k] || (W.gratyS[k] = []); if (t.indexOf(q) < 0) t.push(q); } });
    P.parking.forEach(function (m, n) { if (n % 5 < 3) parkuj(m); });
    ((op && op.gracze) || []).forEach(dodaj);
    var i; for (i = 0; i < 31; i++) nowyRuch(null, 160); nowyRuch('karetka', 300); nowyRuch('straz', 600); nowyRuch('straz', 600); for (i = 0; i < 78; i++) nowyZiemniak(60); for (i = 0; i < 12; i++) skrzynka(); noweZamowienie();
    W.krok = krok; W.akcja = akcja; W.dodaj = dodaj; W.usun = usunGracza; W.gracz = gracz; W.swiatlo = swiatlo; W.najblAuto = najblAuto; W.nowaImpreza = nowaImpreza; W.podpadl = podpadl; W.auto = auto; W.jazda = jazda; W.wysadz = wysadz; W.cena = cena;
    return W;
  }
  return { nowy: nowy, TYPY: TYPY, BRON: BRON };
})();
if (typeof module !== 'undefined') module.exports = Swiat;
