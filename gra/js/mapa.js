/* Mapy z planu miasta: minimapa na TV (obrócona w stronę jazdy), mapka i pełna mapa na telefonie. */
var Mapa = (function () {
  var P = Plan, TER = { L: '#3f5a3a', D: '#4f6b41', O: '#5c6b4a', B: '#4d5648', K: '#5a5248', R: '#6b6152', Y: '#4a4f5c', F: '#544c48', G: '#4c4a4c', Q: '#574f44', S: '#4f6b41', M: '#54525a', A: '#526048', H: '#5a5f66', C: '#4c5566', P: '#4f7a45', N: '#524f52' };
  var IK = { dziupla: ['$', '#6fdc6a'], lakiernia: ['L', '#ff8ad1'], bron: ['!', '#ff6a4a'], jedzenie: ['J', '#ffb02e'], ciuchy: ['U', '#c79bff'], szpital: ['+', '#ff5a5a'], komenda: ['K', '#6fa8ff'], biznes: ['B', '#8fe0d4'], meta: ['M', '#ffffff'], bank: ['Zł', '#ffd23a'] };
  var bufor = {}, znana = false; TER.c1 = '#6b6152'; TER.c2 = '#526b41'; TER.c3 = '#54565c'; TER.c4 = '#5f6b48';
  /* dolina za tunelem jest na mapie dopiero po odkryciu */
  function odkryj(b) { if (znana !== !!b) { znana = !!b; bufor = {}; } }
  function tlo(szer) { // wspólny obrazek miasta
    if (bufor[szer]) return bufor[szer]; var c = document.createElement('canvas'), s = szer / P.MIASTO, x; c.sz = znana ? P.SZER : P.MIASTO + 180; c.width = Math.round(c.sz * s); c.height = Math.round(P.WYS * s); x = c.getContext('2d'); x.scale(c.width / c.sz, s);
    x.fillStyle = '#3a4238'; x.fillRect(0, 0, P.SZER, P.WYS); P.kwartaly.forEach(function (k) { if (k.dol && !znana) return; x.fillStyle = k.y > P.LAD - 400 ? '#b59f6c' : TER[k.typ] || '#50524c'; x.fillRect(k.x - 40, k.y - 40, k.x2 - k.x + 80, k.y2 - k.y + 80); });
    x.fillStyle = '#b59f6c'; x.fillRect(0, P.LAD - 260, P.SZER, 280); x.fillStyle = '#2c5f7d'; x.fillRect(0, P.LAD, P.SZER, P.WYS - P.LAD); P.woda.forEach(function (w) { if (w.r) { x.beginPath(); x.arc(w.x, w.y, w.r, 0, 7); x.fill(); } else x.fillRect(w.x, w.y, w.x2 - w.x, w.y2 - w.y); });
    if (P.MOLO) { x.fillStyle = '#8a6a48'; x.fillRect(P.MOLO.x, P.MOLO.y, P.MOLO.w, P.MOLO.h); }
    x.fillStyle = '#2b2d35'; P.budynki.forEach(function (b) { if (b.styl === 'skala') { x.fillStyle = znana ? '#4a663a' : '#33402f'; x.fillRect(b.x, b.y, b.w, b.h); x.fillStyle = '#2b2d35'; } else if ((b.z === undefined || b.z > 14) && (znana || b.x < P.MIASTO)) x.fillRect(b.x, b.y, b.w, b.h); });
    x.lineCap = 'round'; [[P.POL * 2 + 26, '#23252c'], [P.POL * 2 - 6, '#b9bcc4']].forEach(function (q) { x.strokeStyle = q[1]; x.lineWidth = q[0]; x.beginPath(); P.krawedzie.forEach(function (e) { var a = P.wezly[e[0]], b = P.wezly[e[1]]; if (a.x > P.MIASTO && !znana) return; x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); }); x.moveTo(P.X[11], P.DOL.T); x.lineTo(znana ? Czestochowa.X[0] : P.DOL.x + 10, P.DOL.T); x.stroke(); });
    return (bufor[szer] = c);
  }
  function znak(x, px, py, r, t, k) { x.fillStyle = '#14121c'; x.beginPath(); x.arc(px, py, r * 1.25, 0, 7); x.fill(); x.fillStyle = k; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); if (t) { x.fillStyle = '#14121c'; x.font = '800 ' + Math.round(r * (t.length > 1 ? 1.15 : 1.5)) + 'px Barlow, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, px, py + r * 0.08); } }
  function strzalka(x, r, k) { x.fillStyle = k; x.strokeStyle = '#14121c'; x.lineWidth = r * 0.35; x.beginPath(); x.moveTo(r * 1.3, 0); x.lineTo(-r * 0.9, r * 0.95); x.lineTo(-r * 0.4, 0); x.lineTo(-r * 0.9, -r * 0.95); x.closePath(); x.stroke(); x.fill(); }
  /* o: { x, y, a (w górę mapy), kurs (gracza), zas (promień świata), kol, cele: [{x,y,t,k,kraw}], sklepy: bool, droga: [[x,y]], krag: okrąg poszukiwań { x, y, r, k } } */
  function rysuj(c, X, Y, W, H, o) {
    var t = tlo(o.szer || 1400), sk = Math.max(W, H) / 2 / o.zas, cx = X + W / 2, cy = Y + H * (o.nisko || 0.5), a = -PI2 - o.a, ca = Math.cos(a), sa = Math.sin(a), r = Math.max(5, H * (o.ik || 0.052));
    function p(x, y) { var dx = (x - o.x) * sk, dy = (y - o.y) * sk; return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca]; }
    c.save(); c.beginPath(); c.rect(X, Y, W, H); c.clip(); c.fillStyle = '#2c5f7d'; c.fillRect(X, Y, W, H); c.save(); c.translate(cx, cy); c.rotate(a); c.scale(sk, sk); c.translate(-o.x, -o.y); c.drawImage(t, 0, 0, t.sz, P.WYS);
    if (o.droga && o.droga.length > 1) { c.strokeStyle = o.kolDrogi || '#ffd23a'; c.lineWidth = Math.max(62, 4 / sk); c.lineJoin = c.lineCap = 'round'; c.globalAlpha = 0.9; c.beginPath(); o.droga.forEach(function (q, i) { if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); c.stroke(); c.globalAlpha = 1; }
    if (o.krag) { c.fillStyle = o.krag.k; c.strokeStyle = o.krag.k; c.lineWidth = 3 / sk; c.beginPath(); c.arc(o.krag.x, o.krag.y, o.krag.r, 0, 7); c.globalAlpha = 0.26; c.fill(); c.globalAlpha = 0.95; c.stroke(); c.globalAlpha = 1; } c.restore();
    if (o.sklepy) P.strefy.forEach(function (s) { var i = IK[s.typ]; if (!i) return; var q = p(s.x, s.y); if (q[0] < X - r || q[0] > X + W + r || q[1] < Y - r || q[1] > Y + H + r) return; znak(c, q[0], q[1], r * 0.82, i[0], o.moje && o.moje[s.n] ? '#ffd23a' : i[1]); });
    (o.cele || []).forEach(function (z) { var q = p(z.x, z.y), w = r * (z.r || 1); if (z.kraw) { q[0] = Math.max(X + w * 1.2, Math.min(X + W - w * 1.2, q[0])); q[1] = Math.max(Y + w * 1.2, Math.min(Y + H - w * 1.2, q[1])); } else if (q[0] < X - w || q[0] > X + W + w || q[1] < Y - w || q[1] > Y + H + w) return; znak(c, q[0], q[1], w, z.t || '', z.k); });
    if (o.bezStrzalki) { c.restore(); return p; } c.save(); c.translate(cx, cy); c.rotate(o.kurs + a); strzalka(c, r * 1.05, o.kol || '#fff'); c.restore(); c.restore(); return p;
  }
  var PI2 = Math.PI / 2;
  return { tlo: tlo, rysuj: rysuj, strzalka: strzalka, IK: IK, odkryj: odkryj, znana: function () { return znana; }, szer: function () { return znana ? P.SZER : P.MIASTO; } };
})();
