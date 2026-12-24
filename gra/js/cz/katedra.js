/* Archikatedra Świętej Rodziny (1901–27, hełmy wież z 1997 r.). Neogotyk z ciemnoczerwonej cegły z białym kamieniem: dwie wieże ze smukłymi
   grafitowymi hełmami, rozeta w wielkim białym łuku, zielony dach z sygnaturką, łuki przyporowe. Wymiary ze zdjęć, skala ok. 60 %.
   Układ kościoła: U na wschód od fasady, V w poprzek (plus = południe), h w górę; wszystko jest symetryczne względem V = 0.
   Ściana ma swój układ {x, y, nx, ny}: u w prawo (patrząc na ścianę), v na zewnątrz. */
(function () {
  var q = Czestochowa.kwartal('Katedra Świętej Rodziny'), PI = Math.PI, X0 = 11270, CY = 3985, m, T;
  var PR = 9, NB = [70.5, 113.8, 157.1, 200.4, 243.7, 287, 330], TR = [330, 421.5], TC = 375.75, CB = [421.5, 464.8, 508.1, 551.4], TS = 140; // próg, przęsła nawy, transept, przęsła prezbiterium, zasięg ramion
  /* wycinki pola 512×512: x, y, w, h w pikselach, s = pikseli na jednostkę (t = w pionie), d = wysokość dolnej krawędzi, o = położenie osi (bez o: połówka, druga strona to lustro) */
  var SR = { x: 2, y: 2, w: 136, h: 322, s: 3.5, d: 83 }, PO = { x: 142, y: 2, w: 84, h: 312, s: 4, d: 0 }, SZ = { x: 230, y: 2, w: 101, h: 204, s: 2.6, d: 196.5 }, WG = { x: 335, y: 2, w: 82, h: 208, s: 2.6, d: 233 }, O4 = { x: 421, y: 2, w: 84, h: 236, s: 4, d: 0, o: 10.5 };
  var BA = { x: 230, y: 212, w: 150, h: 48, s: 4, d: 0, o: 0 }, FR = { x: 230, y: 264, w: 130, h: 36, s: 3, d: 0, o: 0 }, GZ = { x: 230, y: 304, w: 130, h: 18, s: 3, d: 0, o: 0 }, BZ = { x: 384, y: 214, w: 33, h: 108, s: 4, d: 0, o: 4.12 }, WI = { x: 421, y: 242, w: 40, h: 82, s: 4, d: 0, o: 5 };
  var CE = { x: 2, y: 328, w: 128, h: 182, s: 2.9, d: 0, o: 0 }, CU = { x: 134, y: 328, w: 128, h: 130, s: 2.95, t: 1.36, d: 0, o: 0 }, TN = { x: 134, y: 460, w: 128, h: 50 }, SY = { x: 266, y: 328, w: 48, h: 182, s: 5.6, t: 2.32, d: 250, o: 4.28 }, HE = { x: 318, y: 328, w: 40, h: 182, s: 1.24, t: 0.96, d: 0, o: 16.1 };
  var NI = { x: 362, y: 328, w: 44, h: 182, s: 3.2, t: 3.4, d: 10, o: 6.87 }, O3 = { x: 410, y: 328, w: 40, h: 182, s: 3.75, d: 0 }, ST = { x: 454, y: 328, w: 28, h: 182, s: 2.9, d: 0, o: 0 };
  var ZY = { x: 484, y: 328, w: 27, h: 90, s: 2.55, d: 0, o: 0 }, MU = { x: 484, y: 420, w: 27, h: 90, s: 3.3, d: 0, o: 0 }, OK = { x: 463, y: 242, w: 48, h: 82, s: 4, d: 0, o: 0 }, TB = { x: 286, y: 3, w: 44, h: 98, s: 3.06, d: 0, o: 0 }, ZL = { x: 364, y: 264, w: 16, h: 16, s: 1, d: 0, o: 0 }; // TN: tablica przy ulicy; jałowiec, polny kamień, okno plebanii, gablota, złoto świecące nocą

  /* ---------- rysowanie na ścianach ---------- */
  function F(u, v, a) { return { x: X0 + u, y: CY + v, nx: Math.round(Math.cos(a) * 1e6) / 1e6, ny: Math.round(Math.sin(a) * 1e6) / 1e6 }; }
  function bok(s, v) { return F(0, s * v, s * PI / 2); } // ściana wzdłuż kościoła: u = s·U
  function bk(f, u, s) { return { x: f.x + u * f.ny, y: f.y - u * f.nx, nx: s * f.ny, ny: -s * f.nx }; } // bok bryły stojącej na ścianie f; tam u = -s·v
  function P(f, u, v, h) { return [f.x + u * f.ny + v * f.nx, h, f.y - u * f.nx + v * f.ny]; }
  function N(f, u, v, h) { return [u * f.ny + v * f.nx, h, -u * f.nx + v * f.ny]; }
  function mn(k, a) { return [k[0] * a, k[1] * a, k[2] * a]; }
  function uv(r, a, b) { var X = Math.max(1, Math.min(r.w - 1, (a + (r.o || 0)) * r.s)), Y = Math.max(1, Math.min(r.h - 1, (b - r.d) * (r.t || r.s))); return [(m.px + r.x + X) / 2048, 1 - (m.py + r.y + r.h - Y) / 2048]; }
  var SZF = 1.06, KSZ = 1, LUK = [27, 32.2, 36.4, 45]; // szerokość fasady względem pomiaru i jej bieżący mnożnik; wielki łuk: połowa szerokości i wysokość otworu, potem białej opaski
  var B0 = [0.25, 1 - 0.5 / 16], K1 = [1.12, 1.11, 1.08], CK = [1, 1, 1], GO = [1.08, 1, 1.02]; // punkt bieli w atlasie, biel, cegła, cegła górnych pięter wież
  function tr(a, b, c, n, A, B, C, ka, kb, kc) {
    var ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz) || 1, t;
    if (nx * n[0] + ny * n[1] + nz * n[2] < 0) { t = b; b = c; c = t; t = B; B = C; C = t; t = kb; kb = kc; kc = t; l = -l; } kb = kb || ka; kc = kc || ka;
    T.p.push(a[0], a[1], CY + (a[2] - CY) * KSZ, b[0], b[1], CY + (b[2] - CY) * KSZ, c[0], c[1], CY + (c[2] - CY) * KSZ); for (t = 0; t < 3; t++) T.n.push(nx / l, ny / l, nz / l); T.c.push(ka[0], ka[1], ka[2], kb[0], kb[1], kb[2], kc[0], kc[1], kc[2]); T.u.push(A[0], A[1], B[0], B[1], C[0], C[1]);
  }
  function cw(a, b, c, d, n, k, A, B, C, D, g) { tr(a, b, c, n, A || B0, B || B0, C || B0, k, k, g || k); tr(a, c, d, n, A || B0, C || B0, D || B0, k, g || k, g || k); }
  /* prostokąt na ścianie f: u0…u1, h0…h1, wysunięcie v albo [na dole, u góry]; r = wycinek, a, b = jego współrzędne; g = kolor górnej krawędzi */
  function pl(f, u0, u1, h0, h1, v, k, r, a0, a1, b0, b1, g) {
    var w0 = v.length ? v[0] : v, w1 = v.length ? v[1] : v; cw(P(f, u0, w0, h0), P(f, u1, w0, h0), P(f, u1, w1, h1), P(f, u0, w1, h1), N(f, 0, h1 - h0, w0 - w1), k, r && uv(r, a0, b0), r && uv(r, a1, b0), r && uv(r, a1, b1), r && uv(r, a0, b1), g);
  }
  /* cegła: j = 0 środek plamy światła, 1 brzeg; hb = wysokość, z której świeci reflektor */
  function ceg(f, u0, u1, h0, h1, v, k, j, hb) {
    var w = Math.abs(u1 - u0), W = 44, L = 62.6, a0 = j ? 0.4 : Math.max(0, W / 2 - w / 2), a1 = j ? Math.min(W, 0.4 + w) : Math.min(W, W / 2 + w / 2), b = h0 - (hb === undefined ? h0 : hb), d = h1 - h0; k = k || CK;
    if (b + d <= L * 1.2 || v.length) { b = Math.min(b, Math.max(0, L - d)); pl(f, u0, u1, h0, h1, v, k, CE, a0, a1, b, Math.min(L, b + d)); return; }
    if (b < L - 6) { var c = L - b; pl(f, u0, u1, h0, h0 + c, v, k, CE, a0, a1, b, L); ceg(f, u0, u1, h0 + c, h1, v, k, j, h0 + c - Math.max(0, L - (d - c))); return; }
    b = Math.max(0, L - d); pl(f, u0, u1, h0, h1, v, k, CE, a0, a1, b, L);
  }
  function kam(f, u0, u1, h0, h1, v, k, p) { var w = Math.abs(u1 - u0), d = Math.abs(h1 - h0) + (v.length ? Math.abs(v[0] - v[1]) : 0); p = p === undefined ? 6 : p; pl(f, u0, u1, h0, h1, v, k || K1, ST, 0, Math.min(9.4, w), p, Math.min(62, p + d)); } // kamień
  /* gzyms: wałek od spodu, profil, spadek od góry; kon = domknięte końce */
  function gzyms(f, u0, u1, h0, h1, v, kon) {
    var a = h0 + (h1 - h0) * 0.28, b = h1 - (h1 - h0) * 0.16, w = Math.abs(u1 - u0); pl(f, u0, u1, h0, a, [0, v], mn(K1, 1.15), GZ, 0, Math.min(43, w), 0.2, 2.2); pl(f, u0, u1, a, b, v, K1, GZ, 0, Math.min(43, w), 2.4, 5.8); kam(f, u0, u1, b, h1 + 0.4, [v, 0], mn(K1, 0.96), 40);
    if (kon) [Math.min(u0, u1), Math.max(u0, u1)].forEach(function (u, i) { var s = bk(f, u, i ? 1 : -1), z = i ? -1 : 1; pl(s, 0, z * v, a, b, 0, K1, GZ, 0, v, 2.4, 5.8); });
  }
  /* kamienna balustrada: n pól (wycinek ma ich 5, więc dłuższa składa się z odcinków); tyl = widać ją też od dachu */
  function balu(f, u0, u1, h0, h1, v, n, tyl) {
    var g = { x: f.x + (v - 1.6) * f.nx, y: f.y + (v - 1.6) * f.ny, nx: -f.nx, ny: -f.ny }, k = Math.ceil(n / 5), w = u1 - u0, i, a, b;
    for (i = 0; i < k; i++) { a = Math.round(n * i / k); b = Math.round(n * (i + 1) / k); pl(f, u0 + w * a / n, u0 + w * b / n, h0, h1, v, K1, BA, 0, (b - a) * 7.5, 0, 12); if (tyl) pl(g, -u0 - w * a / n, -u0 - w * b / n, h0, h1, 0, mn(K1, 0.8), BA, 0, (b - a) * 7.5, 0, 12); }
    kam(f, u0, u1, h1, h1, [v, v - 1.6], K1, 40);
  }
  function luk(a, g, n) { var R = (g * g + a * a) / (2 * a), t1 = Math.acos((R - a) / R), w = [], i; for (i = 0; i <= n; i++) w.push([a - R + R * Math.cos(t1 * i / n), R * Math.sin(t1 * i / n)]); return w; } // prawa połowa ostrołuku od nasady do wierzchołka
  /* okno z laskowaniem: u = oś, a = połowa szerokości kamiennej ramy, h0…h1; r = O4 (całe) albo O3 (połówka); parapet w kształcie skosu */
  function okno(f, u, a, h0, h1, v, r, bez) {
    var sk = a / 8.7, gora = r === O4 ? 57 : 46, A = 10.35 * sk, dol = gora - (h1 - h0), hs = h1 - 15.07 * sk, L = luk(A, 17.05 * sk, 3), s, i;
    function pt(s, x, h) { return [P(f, u + s * x, v, h), uv(r, r === O4 ? s * x / sk : x / sk, h >= hs ? gora - 15.07 + (h - hs) / sk : dol + (h - h0) * (gora - 15.07 - dol) / (hs - h0))]; }
    for (s = -1; s < 2; s += 2) { var a0 = pt(s, 0, h0), b0 = pt(s, A, h0), b1 = pt(s, A, hs), a1 = pt(s, 0, hs), n = N(f, 0, 1, 0), p = b1; cw(a0[0], b0[0], b1[0], a1[0], n, K1, a0[1], b0[1], b1[1], a1[1]); for (i = 1; i <= 3; i++) { var w = pt(s, L[i][0], hs + L[i][1]); tr(a1[0], p[0], w[0], n, a1[1], p[1], w[1], K1); p = w; } }
    if (!bez) { kam(f, u - a - 0.6, u + a + 0.6, h0 - 3.4, h0 + 1.6, [v + 2.6, v + 0.2], K1, 4); kam(f, u - a - 0.6, u + a + 0.6, h0 - 4.6, h0 - 3.4, v + 2.6, mn(K1, 0.9), 2); }
  }
  /* skarpa (przypora): stopnie [h0, h1, wysunięcie, wysokość białego skosu]; vb = lico ściany */
  function skarpa(f, u, w, st, vb, k) {
    var a = u - w / 2, b = u + w / 2, L = bk(f, a, -1), D = bk(f, b, 1); vb = vb || 0;
    st.forEach(function (s, i) {
      var d = s[2], n = st[i + 1], d2 = n ? n[2] : vb, g = s[3] || 0, hb = Math.min(s[0] < 90 ? PR : s[0] < 170 ? 83 : 170, s[0]), z0 = i ? st[i - 1][1] : s[0], kb = mn(k || CK, 0.94); ceg(f, a, b, s[0], s[1], d, k, 0, hb); ceg(L, vb, d, z0, s[1], 0, kb, 1, Math.min(hb, z0)); ceg(D, -vb, -d, z0, s[1], 0, kb, 1, Math.min(hb, z0)); // boki zaczynają się już pod czapą niższego stopnia
      if (!g) return; kam(f, a - 0.4, b + 0.4, s[1], s[1] + g, [d + 0.7, d2], mn(K1, 0.86), 10); kam(f, a - 0.4, b + 0.4, s[1] - 1.6, s[1], d + 0.7, mn(K1, 0.9), 6); [[L, 1, a], [D, -1, b]].forEach(function (q) { var z = q[1]; tr(P(q[0], z * d2, 0.4, s[1] - 1.6), P(q[0], z * (d + 0.7), 0.4, s[1] - 1.6), P(q[0], z * d2, 0.4, s[1] + g), N(q[0], 0, 1, 0), uv(ST, 0, 6), uv(ST, 8, 6), uv(ST, 0, 14), mn(K1, 0.95)); });
    });
  }
  function opaska(f, u, w, h0, h1, v) { var a = u - w / 2 - 0.8, b = u + w / 2 + 0.8, k = mn(K1, 0.94); kam(f, a, b, h0, h1, v, K1, 8); kam(bk(f, a, -1), 0, v, h0, h1, 0, k, 8); kam(bk(f, b, 1), 0, -v, h0, h1, 0, k, 8); kam(f, a, b, h1, h1, [v, v - 1.6], K1, 40); } // gzyms owinięty dookoła przypory
  /* kwiaton: spłaszczony ośmiościan i szpic */
  function kwiaton(x, y, h, r, H) { var i, a, b, c = [x, h + r * 0.8, y], d = [x, h - r * 0.7, y], q = uv(ST, 2, 40); for (i = 0; i < 4; i++) { a = [x + (i === 0 ? r : i === 2 ? -r : 0), h, y + (i === 1 ? r : i === 3 ? -r : 0)]; b = [x + (i === 3 ? r : i === 1 ? -r : 0), h, y + (i === 0 ? r : i === 2 ? -r : 0)]; var n = [a[0] + b[0] - 2 * x, r, a[2] + b[2] - 2 * y]; tr(a, b, c, n, q, q, q, mn(K1, 1.15)); tr(a, b, d, [n[0], -r, n[2]], q, q, q, mn(K1, 1.9)); } for (i = 0; i < 3; i++) { a = i * 2.094; b = a + 2.094; tr([x + Math.cos(a) * r * 0.3, h, y + Math.sin(a) * r * 0.3], [x + Math.cos(b) * r * 0.3, h, y + Math.sin(b) * r * 0.3], [x, h + H, y], [Math.cos(a + 1.047), 0.1, Math.sin(a + 1.047)], q, q, q, mn(K1, 1.35)); } }
  /* sterczyna: trzon z blendą, biała iglica, kwiaton */
  function pin(f, u, v, h0, H, w) {
    var a = w / 2, h1 = h0 + H * 0.33, h2 = h0 + H * 0.86, c = P(f, u, v, h2), i, g = [{ x: 0 }, 0, 0, 0]; g[0] = { x: f.x + (v + a) * f.nx + u * f.ny, y: f.y + (v + a) * f.ny - u * f.nx, nx: f.nx, ny: f.ny }; g[1] = bk({ x: f.x + v * f.nx, y: f.y + v * f.ny, nx: f.nx, ny: f.ny }, u + a, 1); g[2] = bk({ x: f.x + v * f.nx, y: f.y + v * f.ny, nx: f.nx, ny: f.ny }, u - a, -1); g[3] = { x: f.x + (v - a) * f.nx + u * f.ny, y: f.y + (v - a) * f.ny - u * f.nx, nx: -f.nx, ny: -f.ny };
    for (i = 0; i < 4; i++) { pl(g[i], -a, a, h0, h1, 0, K1, WI, -3.7, 3.7, 0, 15.6); var e = a * 1.35; tr(P(g[i], -e, e - a, h1), P(g[i], e, e - a, h1), c, N(g[i], 0, 1, 0.2), uv(ST, 0, 14), uv(ST, 6, 14), uv(ST, 3, 36), K1); } kwiaton(c[0], c[2], h2 + 0.4, w * 0.42, H * 0.14);
  }
  /* biały daszek z niszą na licu przypory */
  function nisza(f, u, w, h0, h1, v) { var a = w / 2 + 0.8, g = 6.5; pl(f, u - w / 2, u + w / 2, h0, h1 - g, v + 0.4, K1, WI, -5, 5, 0, 20.5 * (h1 - g - h0) / (h1 - h0)); tr(P(f, u - w / 2, v + 0.4, h1 - g), P(f, u + w / 2, v + 0.4, h1 - g), P(f, u, v + 0.4, h1), N(f, 0, 1, 0), uv(WI, -5, 14.4), uv(WI, 5, 14.4), uv(WI, 0, 20.4), K1); [-1, 1].forEach(function (s) { cw(P(f, u + s * a, v + 1.2, h1 - g - 0.6), P(f, u + s * a, 0, h1 - g - 0.6), P(f, u, 0, h1 + 0.8), P(f, u, v + 1.2, h1 + 0.8), N(f, s, 0, 0.7), K1, uv(ST, 0, 10), uv(ST, 8, 10), uv(ST, 8, 18), uv(ST, 0, 18)); }); }

  /* ---------- kościół ---------- */
  var FZ = F(0, 0, PI), TU = 29, TV = 69, CIE = [0.42, 0.4, 0.4], OLOW = [0.3, 0.33, 0.36], GRA = [0.2, 0.22, 0.27]; // fasada (u = V), środek wieży; cień, blacha, grafit
  var PRZ = [[PR, 13, 16.4, 1.4], [14.4, 63.5, 15, 9], [72.5, 104, 8.4, 0]], PRB = [[0, PR, 21.6, 0], [PR, 13, 21.6, 1.6], [14.6, 56, 20, 8], [64, 84, 13, 6], [90, 104, 8.4, 0]], PRW = [[104, 198, 4.4, 2], [200, 212, 3.4, 4.6], [216.6, 220.6, 2.2, 5], [225.6, 230, 0.6, 0]]; // przypory wież: dół z przodu, schodkowy dół z boku, góra
  function kwadrat(u, v, a, f) { for (var i = 0; i < 4; i++) f(F(u + Math.cos(i * PI / 2) * a, v + Math.sin(i * PI / 2) * a, i * PI / 2), i); }
  function plyta(u, v, a, h0, h1, k, r, kd) { kwadrat(u, v, a, function (f) { if (r) kam(f, -a, a, h0, h1, 0, k, 30); else pl(f, -a, a, h0, h1, 0, k); }); cw([X0 + u - a, h1, CY + v - a], [X0 + u + a, h1, CY + v - a], [X0 + u + a, h1, CY + v + a], [X0 + u - a, h1, CY + v + a], [0, 1, 0], kd || k); cw([X0 + u - a, h0, CY + v - a], [X0 + u + a, h0, CY + v - a], [X0 + u + a, h0, CY + v + a], [X0 + u - a, h0, CY + v + a], [0, -1, 0], mn(k, 0.6)); }
  function osmio(u, v, a, f, od) { for (var i = 0; i < 8; i++) { var b = (od || 0) + i * PI / 4; f(F(u + Math.cos(b) * a, v + Math.sin(b) * a, b), a * 0.41421, i, b); } }
  function kula(p, r, k) { for (var i = 0; i < 6; i++) { var a = i * PI / 3, b = a + PI / 3, A = [p[0] + Math.cos(a) * r, p[1], p[2] + Math.sin(a) * r], B = [p[0] + Math.cos(b) * r, p[1], p[2] + Math.sin(b) * r], n = [Math.cos(a + 0.52), 0.8, Math.sin(a + 0.52)]; tr(A, B, [p[0], p[1] + r, p[2]], n, B0, B0, B0, k); tr(A, B, [p[0], p[1] - r, p[2]], [n[0], -0.8, n[2]], B0, B0, B0, mn(k, 0.7)); } }
  function krzyz(f, u, v, h, H, w, g, k, r) { r = r ? kam : pl; [[-g, g, h, h + H], [-w, w, h + H * 0.6 - g, h + H * 0.6 + g]].forEach(function (c, i) { [f, { x: f.x, y: f.y, nx: -f.nx, ny: -f.ny }].forEach(function (z, j) { var s = j ? -1 : 1; pl(z, s * (u + c[0]), s * (u + c[1]), c[2], c[3], s * v + g, k, r === kam ? ST : null, 0, 3, 30, 36); }); if (i) pl(f, u - w, u + w, c[3], c[3], [v + g, v - g], k); else [1, -1].forEach(function (s) { pl(bk(f, u + s * g, s), -s * (v - g), -s * (v + g), c[2], c[3], 0, mn(k, 0.85)); }); }); }

  /* portal: kamienny ostrołuk w głębokich ościeżach, wimperga z krzyżem, dwa filary ze sterczynami; sk = 1 główny, 0,735 boczne */
  function portal(f, u, h, sk) {
    var L = luk(8.6, 15, 4), s, i, n = N(f, 0, 1, 0), up = [0, 1, 0], T1 = 57.4, Z = 6.6, KA = [uv(ST, 0, 30), uv(ST, 7, 30), uv(ST, 7, 36), uv(ST, 0, 36)]; // Z: lico portalu, KA: kamień na poziomych ławach
    function p(x, y, v) { return P(f, u + s * x * sk, v * sk, h + y * sk); } function t(x, y) { return uv(PO, x, y); } function trk(a, b, c, v) { tr(p(a[0], a[1], v), p(b[0], b[1], v), p(c[0], c[1], v), n, t(a[0], a[1]), t(b[0], b[1]), t(c[0], c[1]), K1); }
    for (s = -1; s < 2; s += 2) {
      var ob = L.map(function (q) { return [q[0], 33 + q[1]]; }), C = [14.7, T1], bz = N(f, -s, 0, 0); trk([8.6, 0], [14.7, 0], [14.7, 33], Z); trk([8.6, 0], [14.7, 33], [8.6, 33], Z); trk(C, [14.7, 33], ob[0], Z); for (i = 0; i < 4; i++) trk(C, ob[i], ob[i + 1], Z); trk(C, ob[4], [0, T1], Z); trk([0, T1], [7.4, T1], [0, 71.4], Z);
      trk([0, 0], [8.6, 0], [8.6, 33], 0.8); trk([0, 0], [8.6, 33], [0, 33], 0.8); for (i = 0; i < 4; i++) trk([0, 33], ob[i], ob[i + 1], 0.8); // drzwi i maswerk w głębi
      cw(p(8.6, 0, Z), p(8.6, 0, 0.8), p(8.6, 33, 0.8), p(8.6, 33, Z), bz, [1.02, 0.98, 0.92], uv(ST, 0, 6), uv(ST, 6, 6), uv(ST, 6, 38), uv(ST, 0, 38)); for (i = 0; i < 4; i++) cw(p(ob[i][0], ob[i][1], Z), p(ob[i][0], ob[i][1], 0.8), p(ob[i + 1][0], ob[i + 1][1], 0.8), p(ob[i + 1][0], ob[i + 1][1], Z), [bz[0], -1, bz[2]], [1.3, 1.24, 1.16], uv(ST, 0, 30), uv(ST, 6, 30), uv(ST, 6, 34), uv(ST, 0, 34));
      /* filar z cokołem i sterczyną */
      cw(p(14.7, 0, 10), p(20.7, 0, 10), p(20.7, 61, 10), p(14.7, 61, 10), n, K1, t(14.7, 0), t(20.7, 0), t(20.7, 61), t(14.7, 61)); cw(p(20.7, 0, 10), p(20.7, 0, 0), p(20.7, 61, 0), p(20.7, 61, 10), N(f, s, 0, 0), K1, t(14.7, 0), t(20.7, 0), t(20.7, 61), t(14.7, 61)); cw(p(14.7, 0, 10), p(14.7, 0, Z), p(14.7, 61, Z), p(14.7, 61, 10), bz, mn(K1, 0.9), t(14.7, 0), t(17, 0), t(17, 61), t(14.7, 61)); cw(p(14.2, 61, 10.4), p(21.2, 61, 10.4), p(21.2, 61, 0), p(14.2, 61, 0), up, K1, KA[0], KA[1], KA[2], KA[3]); cw(p(13.9, 0, 11), p(21.6, 0, 11), p(21.6, 5, 11), p(13.9, 5, 11), n, K1, t(14, 0), t(20.7, 0), t(20.7, 5), t(14, 5)); cw(p(21.6, 0, 11), p(21.6, 0, 0), p(21.6, 5, 0), p(21.6, 5, 11), N(f, s, 0, 0), K1, t(14, 0), t(20.7, 0), t(20.7, 5), t(14, 5)); cw(p(13.9, 5, 11), p(21.6, 5, 11), p(20.7, 6, 10), p(14.7, 6, 10), up, K1, KA[0], KA[1], KA[2], KA[3]);
      pin(f, u + s * 17.7 * sk, 6.2 * sk, h + 60 * sk, 31 * sk, 6.2 * sk); cw(p(7.4, T1, Z), p(14.7, T1, Z), p(14.7, T1, 0), p(7.4, T1, 0), up, K1, KA[0], KA[1], KA[2], KA[3]); trk([8.7, T1], [12.7, T1], [10.7, 66], 5.6);
      cw(p(15.6, 42.4, 8.2), p(14, 42.4, 8.2), p(0, 70.6, 8.2), p(0, 74, 8.2), n, K1, uv(ST, 0, 8), uv(ST, 3, 8), uv(ST, 3, 40), uv(ST, 0, 40)); cw(p(15.6, 42.4, 8.2), p(15.6, 42.4, 2), p(0, 74, 2), p(0, 74, 8.2), N(f, s, 0, 0.5), K1, uv(ST, 0, 8), uv(ST, 3, 8), uv(ST, 3, 40), uv(ST, 0, 40));
      for (i = 0; i < 5; i++) { var g = 13.6 - i * 2.6, y = 74 - g * 2.03; tr(p(g + 0.9, y - 1.6, 7), p(g - 0.8, y + 1.8, 7), p(g + 2, y + 1.9, 7), n, uv(ST, 0, 30), uv(ST, 3, 30), uv(ST, 3, 34), K1); }
    }
    var w = P(f, u, 5.4 * sk, h + 75 * sk); kwiaton(w[0], w[2], w[1] + 5 * sk, 3.4 * sk, 9 * sk); for (i = 0; i < 3; i++) { var a = i * 2.094, b = a + 2.094; tr([w[0] + Math.cos(a) * 1.6 * sk, w[1] - 3 * sk, w[2] + Math.sin(a) * 1.6 * sk], [w[0] + Math.cos(b) * 1.6 * sk, w[1] - 3 * sk, w[2] + Math.sin(b) * 1.6 * sk], [w[0], w[1] + 9 * sk, w[2]], [Math.cos(a + 1), 0, Math.sin(a + 1)], uv(ST, 0, 30), uv(ST, 3, 30), uv(ST, 3, 34), K1); }
  }

  /* szczyt z kamiennym grzebieniem: f = płaszczyzna szczytu, u = oś */
  function szczyt(f, u, h0, sk) {
    var s, i, n = N(f, 0, 1, 0); function p(x, y, v) { return P(f, u + s * x, v, h0 + y); } function t(x, y) { return uv(SZ, x, 196.5 + y); }
    for (s = -1; s < 2; s += 2) {
      tr(p(0, 0, 0), p(38.4, 0, 0), p(0, 78, 0), n, t(0, 0), t(38.4, 0), t(0, 78), K1); tr(p(0, 0, -4), p(38.4, 0, -4), p(0, 78, -4), N(f, 0, -1, 0), uv(CE, 2, 20), uv(CE, 40, 20), uv(CE, 2, 60), CK);
      cw(p(39.6, -1.5, 1.2), p(39.6, -1.5, -5), p(0, 79.6, -5), p(0, 79.6, 1.2), N(f, s, 0, 0.5), K1, uv(ST, 0, 12), uv(ST, 9, 12), uv(ST, 9, 60), uv(ST, 0, 60)); cw(p(39.6, -1.5, 1.2), p(35.4, -1.5, 1.2), p(0, 71.6, 1.2), p(0, 79.6, 1.2), n, K1, uv(ST, 0, 12), uv(ST, 3, 12), uv(ST, 3, 60), uv(ST, 0, 60)); cw(p(39.6, -1.5, -5), p(36.4, -1.5, -5), p(0, 74, -5), p(0, 79.6, -5), N(f, 0, -1, 0), mn(K1, 0.9), uv(ST, 0, 12), uv(ST, 3, 12), uv(ST, 3, 60), uv(ST, 0, 60));
      for (i = 0; i < 12; i++) { var g = 37 - i * 3.1, y = 79.6 - g * 2.05, q = uv(ST, 3, 30); [1, -1].forEach(function (z) { tr(p(g + 0.7, y - 1.8, -1.6), p(g - 1.4, y + 2.6, -1.6), p(g + 2.6, y + 3.3, -1.6), N(f, 0, z, 0), q, q, q, mn(K1, z < 0 ? 0.85 : 1)); }); }
    }
    s = 1; var w = p(0, 78, -2); for (i = 0; i < 4; i++) { var a = i * PI / 2 + PI / 4, b = a + PI / 2, q = uv(ST, 3, 30); tr([w[0] + Math.cos(a) * 2.4, w[1], w[2] + Math.sin(a) * 2.4], [w[0] + Math.cos(b) * 2.4, w[1], w[2] + Math.sin(b) * 2.4], [w[0], w[1] + 9, w[2]], [Math.cos(a + PI / 4), 0.2, Math.sin(a + PI / 4)], q, q, q, K1); } krzyz(f, u, -2, h0 + 80, 15, 4.8, 1.1, K1, 1);
  }

  /* górne piętro wieży i hełm z 1997 r. */
  function zwis(t) { return 320.6 + 8 * Math.pow(Math.abs(2 * t - 1), 2.2); }
  /* mała sterczyna korony: ceglany słupek i biały szpic; a = połowa grubości */
  function sterczynka(p, a, h, H) { kwadrat(p[0] - X0, p[2] - CY, a, function (f) { var b = a * 1.55, g = p[1] + h; pl(f, -a, a, p[1], g, 0, GO, CE, 10, 10 + a * 2, 40, 40 + h); tr(P(f, -b, b - a, g), P(f, b, b - a, g), [p[0], g + H, p[2]], N(f, 0, 0.4, 1), uv(ST, 0, 14), uv(ST, 5, 14), uv(ST, 2.5, 36), K1); }); }
  function helm(s) {
    var v = s * TV, i; plyta(TU, v, 32.6, 230, 233.4, K1, 1, OLOW); kwadrat(TU, v, 31, function (f) { [-1, 1].forEach(function (z) { pl(f, 0, z * 31, 233, 313.4, 0, GO, WG, 0, 31, 233, 313); }); }); plyta(TU, v, 33.6, 313, 317.2, [0.2, 0.21, 0.23], 0, OLOW);
    kwadrat(TU, v, 32, function (f) { // korona: na narożach wyższe sterczyny, między nimi po pięć mniejszych i zwisające łańcuchy
      for (var k = 0, d = 64 / 6; k < 6; k++) { var u = -32 + k * d; sterczynka(P(f, u, 0, 317.2), k ? 1.1 : 1.6, k ? 11 : 13.4, k ? 8 : 11); for (var j = 0; j < 4; j++) { var a = j / 4, b = a + 0.25; cw(P(f, u + a * d, 0, zwis(a) - 0.4), P(f, u + b * d, 0, zwis(b) - 0.4), P(f, u + b * d, 0, zwis(b) + 0.4), P(f, u + a * d, 0, zwis(a) + 0.4), N(f, 0, 1, 0), [0.5, 0.42, 0.32]); } } // łańcuchy tylko od zewnątrz: drugą stronę zasłania taras
    });
    /* hełm: ostrosłup kwadratowy przenikający się z drugim, obróconym o 45°, dlatego jego ścianki są na przemian jasne i ciemne */
    var a = 17.6, b = 23.9, H0 = 317.2, H1 = 487, H2 = 449, a2 = a * (H1 - H2) / (H1 - H0), K = [1, 1, 1];
    kwadrat(TU, v, 0, function (f) { [-1, 1].forEach(function (z) { tr(P(f, 0, a, H0), P(f, z * a, a, H0), P(f, 0, 0, H1), N(f, 0, 1, 0.1), uv(HE, 0, 0), uv(HE, z * 15.8, 0), uv(HE, 0, 188), K); tr(P(f, z * (b - a), a, H0), P(f, 0, b, H0), P(f, 0, a2 + 0.3, H2), N(f, z, 1, 0.1), uv(HE, z * 7, 0), uv(HE, 0, 0), uv(HE, 0, 149), K); }); });
    var x = X0 + TU, y = CY + v; for (i = 0; i < 4; i++) { var c = i * PI / 2 + PI / 4, d = c + PI / 2; cw([x + Math.cos(c) * 0.9, 482, y + Math.sin(c) * 0.9], [x + Math.cos(d) * 0.9, 482, y + Math.sin(d) * 0.9], [x + Math.cos(d) * 0.5, 516, y + Math.sin(d) * 0.5], [x + Math.cos(c) * 0.5, 516, y + Math.sin(c) * 0.5], [Math.cos(c + PI / 4), 0, Math.sin(c + PI / 4)], [0.35, 0.36, 0.4]); } kula([x, 494.6, y], 2.4, [0.3, 0.3, 0.33]); [1, -1].forEach(function (z) { pl(F(TU, v, z > 0 ? PI : 0), -5.8, 5.8, 507.6, 509, 0.4, [0.4, 0.41, 0.45]); });
  }
  /* bliźniacze okna dzwonnicy z białymi ramami i żaluzjami; u = oś */
  function blizniaki(f, u, v) { [-5.8, 5.8].forEach(function (d) { pl(f, u + d - 4.1, u + d + 4.1, 194.4, 221.4, v, K1, BZ, -4.1, 4.1, 0, 27); }); }
  /* pas gzymsu z balustradą między przyporami, ceglane końce */
  function pas(f, u0, u1, h, v, n, wys, tyl) { var a = Math.min(u0, u1), b = Math.max(u0, u1), g = Math.max(0, (b - a - n * 7.2) / 2); gzyms(f, a, b, h, h + (h > 100 ? 6.4 : 4), v + 1.8); h += h > 100 ? 6.4 : 4; if (g > 0.5) [[a, a + g], [b - g, b]].forEach(function (z) { ceg(f, z[0], z[1], h, h + wys - 1.4, v, CK, 1); kam(f, z[0], z[1], h + wys - 1.4, h + wys, v + 0.5, K1, 20); }); balu(f, a + g, b - g, h, h + wys, v + 0.3, n, tyl); }

  function wieza(s) {
    var f = bok(s, 97), g = F(60, 0, 0), w = F(0, s * 41, -s * PI / 2), c = s * TV, i, k, z;
    /* lico */
    ceg(FZ, s * 47, s * 91, PR, 79, 0); pas(FZ, s * 48, s * 90, 79, 1.4, 5, 9.5); ceg(FZ, s * 47, s * 91, 83, 162.6, 0); pl(FZ, s * 47, s * 91, 162.6, 175, 0, K1, FR, 0, 43.3, 0, 12); pas(FZ, s * 48, s * 90, 174.6, 1.4, 6, 12); okno(FZ, c, 8, 99, 155, 0.5, O4, 1); [[18, 92, 94.8], [13.4, 94.8, 97.4], [9.4, 97.4, 100]].forEach(function (t, n) { kam(FZ, c - t[0], c + t[0], t[1], t[2], 1.6 - n * 0.4, K1, 8); }); tr(P(FZ, c - 1.6, 1, 161.6), P(FZ, c + 1.6, 1, 161.6), P(FZ, c, 1, 157.6), N(FZ, 0, 1, 0), uv(ST, 0, 20), uv(ST, 3, 20), uv(ST, 2, 24), K1);
    portal(FZ, c, PR, 0.77);
    /* poziom dzwonów z czterech stron i podłoga za balustradą */
    ceg(FZ, s * 47, s * 91, 182, 230, -1.6, CK, 0, 182); blizniaki(FZ, c, -1.1); ceg(f, 0, s * 60, 182, 230, -1.6, CK, 0, 182); blizniaki(f, s * TU, -1.1); ceg(g, -s * 41, -s * 97, 178, 230, 0, CK, 0, 182); blizniaki(g, -c, 0.5); ceg(w, 0, -s * 60, 176, 230, 0, CK, 0, 182); blizniaki(w, -s * TU, 0.5); pl(FZ, s * 41, s * 97, 182.4, 182.4, [2, -2], CIE); pl(f, 0, s * 60, 182.4, 182.4, [2, -2], CIE);
    /* bok i tył nad dachem nawy bocznej */
    kam(f, 0, s * 64, 0, PR, 0.6, [0.86, 0.82, 0.78], 2); ceg(f, 0, s * 64, PR, 79, 0); ceg(f, 0, s * 64, 83, 162.6, 0); pl(f, s * 9, s * 24, 162.6, 175, 0, K1, FR, 0, 14.4, 0, 12); pas(f, s * 9.3, s * 23, 79, 1.4, 1, 9.5); pas(f, s * 9.3, s * 23, 174.6, 1.4, 1, 12); ceg(g, -s * 41, -s * 97, 96, 178, 0); pas(g, -s * 48, -s * 90, 174.6, 1.4, 6, 12, 1); gzyms(f, s * 52, s * 64, 79, 83, 3); var gd = F(64, 0, 0); kam(gd, -s * 79, -s * 97, 0, PR, 0.6, [0.86, 0.82, 0.78], 2); ceg(gd, -s * 79, -s * 97, PR, 95, 0, CK, 1); kam(gd, -s * 79, -s * 98, 95, 98, [1, -4.4], K1, 8);
    /* przypory: dwie na licu, jedna z boku, na górze przy każdym narożu */
    [43.4, 93.2].forEach(function (u) { skarpa(FZ, s * u, 9.2, PRZ); skarpa(FZ, s * u, 8.4, PRW); nisza(FZ, s * u, 9, 86, 112, 8.4); pin(FZ, s * u, 6.6, 110, 50, 6.2); opaska(FZ, s * u, 9, 78.8, 83.4, 9.4); opaska(FZ, s * u, 8.4, 174.6, 181.2, 5.8); }); skarpa(f, s * 4.5, 9.2, PRB); skarpa(f, s * 4.1, 8.4, PRW); nisza(f, s * 4.4, 9, 86, 112, 8.4); pin(f, s * 4.4, 6.6, 110, 50, 6.2); opaska(f, s * 4.1, 8.4, 174.6, 181.2, 5.8);
    [[f, s * 55.6], [g, -s * 45.6], [g, -s * 92.6], [w, -s * 4.6], [w, -s * 55.6]].forEach(function (t) { skarpa(t[0], t[1], 8.6, [[178, 212, 3.4, 4.6], [216.6, 220.6, 2.2, 5], [225.6, 230, 0.6, 0]]); });
    /* ośmioboczna wieżyczka schodów */
    osmio(38, s * 102, 18.6, function (e, a) { if (s * e.ny < -0.3) return; kam(e, -a, a, 0, PR, 0.6, [0.86, 0.82, 0.78], 2); ceg(e, -a, a, PR, 79, 0, CK, 0); gzyms(e, -a - 1, a + 1, 79, 83, 2.2); ceg(e, -a, a, 83, 92, 0.2, CK, 1); if (s * e.ny > 0.9) pl(e, -3.6, 3.6, 83.4, 91.6, 0.7, K1, BA, 0, 7.5, 0, 12); kam(e, -a - 0.5, a + 0.5, 92, 95, [1.2, -2], K1, 8); if (s * e.ny > 0.9) [18, 40, 61].forEach(function (h) { okienko(e, 0, h, 3.2, 9); }); });
    osmio(38, s * 102, 16.5, function (e, a) { if (s * e.ny < -0.3) return; ceg(e, -a, a, 94, 175, 0, CK, 0); gzyms(e, -a - 1, a + 1, 174.6, 181, 2.8); balu(e, -a, a, 181, 193.6, 0.4, 2); tr(P(e, -a - 0.6, 1.4, 193.6), P(e, a + 0.6, 1.4, 193.6), P(e, 0, -16.5, 209), N(e, 0, 0.5, 1), uv(CU, 0, 4), uv(CU, 14, 4), uv(CU, 7, 40), [0.94, 0.96, 0.95]); if (s * e.ny > 0.9) [104, 124, 144, 163].forEach(function (h) { okienko(e, 0, h, 2.4, 7.4); }); });
    helm(s);
  }
  function rura2(f, u, h0, h1, k) { pl(f, u - 0.6, u + 0.6, h0, h1, 1, k || [0.2, 0.17, 0.17]); } // rura spustowa
  function okienko(f, u, h, w, g) { pl(f, u - w / 2, u + w / 2, h, h + g, 0.5, [0.1, 0.08, 0.09]); kam(f, u - w / 2 - 0.7, u + w / 2 + 0.7, h - 1.2, h, [1.4, 0.4], K1, 20); }

  /* środek fasady: portal, balkon, wielki biały łuk z rozetą, szczyt */
  function srodek() {
    var s, i, L = luk(LUK[0], LUK[1], 6), Z = luk(LUK[2], LUK[3], 6).map(function (q) { return [q[0], 127 + q[1]]; }), A0 = LUK[0], WY = 2.2, n = N(FZ, 0, 1, 0); function t(x, h) { return uv(SR, x, h); }
    for (s = -1; s < 2; s += 2) {
      ceg(FZ, 0, s * 39.4, PR, 79, 0, CK, 1); pl(FZ, s * 18.2, s * 32, PR + 10, PR + 63.5, 0.6, K1, NI, -6.87, 6.87, 10, 63.5); gzyms(FZ, s * 27.6, s * 39.4, 79, 83, 2.6);
      var C = [39, 175], ob = L.map(function (q) { return [q[0], 127 + q[1]]; }), p = function (x, h, v) { return P(FZ, s * x, v, h); }; function tk(a, b, c, v) { tr(p(a[0], a[1], v), p(b[0], b[1], v), p(c[0], c[1], v), n, t(a[0], a[1]), t(b[0], b[1]), t(c[0], c[1]), K1); }
      tk([A0, 83], [39, 83], [39, 127], 0); tk([A0, 83], [39, 127], [A0, 127], 0); tk(C, [39, 127], ob[0], 0); for (i = 0; i < 6; i++) tk(C, ob[i], ob[i + 1], 0); tk(C, ob[6], [0, 175], 0); tk([0, 83], [29, 83], [29, 163], -3.4); tk([0, 83], [29, 163], [0, 163], -3.4);
      /* biała opaska wielkiego łuku: lico i zewnętrzny bok */
      tk([A0, 83], [LUK[2], 83], [LUK[2], 127], WY); tk([A0, 83], [LUK[2], 127], [A0, 127], WY); cw(p(LUK[2], 83, 0), p(LUK[2], 83, WY), p(LUK[2], 127, WY), p(LUK[2], 127, 0), N(FZ, s, 0, 0), mn(K1, 0.9), uv(ST, 0, 6), uv(ST, 2, 6), uv(ST, 2, 50), uv(ST, 0, 50)); for (i = 0; i < 6; i++) { tk(ob[i], Z[i], Z[i + 1], WY); tk(ob[i], Z[i + 1], ob[i + 1], WY); cw(p(Z[i][0], Z[i][1], 0), p(Z[i][0], Z[i][1], WY), p(Z[i + 1][0], Z[i + 1][1], WY), p(Z[i + 1][0], Z[i + 1][1], 0), N(FZ, s, 0, 0.7), mn(K1, 0.96), uv(ST, 0, 40), uv(ST, 2, 40), uv(ST, 2, 48), uv(ST, 0, 48)); }
      cw(p(A0, 83, WY), p(A0, 83, -3.4), p(A0, 127, -3.4), p(A0, 127, WY), N(FZ, -s, 0, 0), [1.12, 1.1, 1.06], uv(ST, 0, 6), uv(ST, 3, 6), uv(ST, 3, 50), uv(ST, 0, 50)); for (i = 0; i < 6; i++) cw(p(ob[i][0], ob[i][1], WY), p(ob[i][0], ob[i][1], -3.4), p(ob[i + 1][0], ob[i + 1][1], -3.4), p(ob[i + 1][0], ob[i + 1][1], WY), N(FZ, -s, 0, -0.7), [1.7, 1.55, 1.5], uv(CE, 8, 30), uv(CE, 14, 30), uv(CE, 14, 36), uv(CE, 8, 36));
      /* balkon na wspornikach */
      balu(FZ, 0, s * 23.2, 81.4, 90.7, 9.4, 4, 1); balu(bk(FZ, s * 26.4, s), 0, -s * 9, 81.4, 90.7, -0.6, 1); kam(FZ, s * 23.2, s * 26.6, 81, 94.6, 9.8, K1, 6); kam(bk(FZ, s * 26.6, s), -s * 6.4, -s * 9.8, 81, 94.6, 0, K1, 6); kam(bk(FZ, s * 23.2, -s), s * 6.4, s * 9.8, 81, 94.6, 0, K1, 6); kam(FZ, s * 23.2, s * 26.6, 94.6, 94.6, [9.8, 6.4], K1, 40); [25, 12.4].forEach(function (u) { kam(FZ, s * u - 1.6, s * u + 1.6, 70, 79, [1, 8], K1, 6); [-1, 1].forEach(function (z) { var e = bk(FZ, s * u + z * 1.6, z); tr(P(e, 0, 0, 70), P(e, 0, 0, 79), P(e, -z * 8, 0, 79), N(e, 0, 1, 0), uv(ST, 0, 6), uv(ST, 0, 14), uv(ST, 8, 14), mn(K1, 0.85)); }); });
    }
    [-39.6, 39.6].forEach(function (u) { rura2(FZ, u, PR, 174); }); gzyms(FZ, -28, 28, 78.4, 82, 11, 1); pl(FZ, -28, 28, 78.4, 78.4, [0, 9], CIE); portal(FZ, 0, PR, 1); pas(FZ, -39, 39, 174.6, 1.4, 8, 12); pl(FZ, -39, 39, 182.4, 182.4, [2, -7], CIE); ceg(FZ, -39, 39, 182, 197, -6, CK, 0, 182); szczyt({ x: FZ.x + 5.6, y: FZ.y, nx: -1, ny: 0 }, 0, 196.5);
  }

  /* nawa: niskie nawy boczne, okna, przypory z łukami, zielony dach */
  function dach(a, b, c, d, n, dl) { cw(a, b, c, d, n, K1, uv(CU, 0, 0), uv(CU, dl, 0), uv(CU, dl, 95), uv(CU, 0, 95)); }
  function pt(u, v, h) { return [X0 + u, h, CY + v]; }
  function odkos(ua, va, ub, vb) { // łuk przyporowy od ściany do filara: cegła, na wierzchu szeroka biała ława
    var L = Math.hypot(ub - ua, vb - va), dx = (ub - ua) / L, dy = (vb - va) / L, f = { x: X0 + ua, y: CY + va, nx: -dy, ny: dx }, g = { x: f.x, y: f.y, nx: dy, ny: -dx }, D = [[0, 140], [L * 0.34, 136], [L * 0.68, 124], [L, 104]], i; function t(u) { return 158 - 38 * u / L; }
    [[f, 1], [g, -1]].forEach(function (z) { var w = z[0], e = z[1]; for (i = 0; i < 3; i++) { var A = D[i], B = D[i + 1]; cw(P(w, e * A[0], 2.3, A[1]), P(w, e * B[0], 2.3, B[1]), P(w, e * B[0], 2.3, t(B[0])), P(w, e * A[0], 2.3, t(A[0])), N(w, 0, 1, 0), CK, uv(CE, A[0], A[1] - 100), uv(CE, B[0], B[1] - 100), uv(CE, B[0], t(B[0]) - 100), uv(CE, A[0], t(A[0]) - 100)); } cw(P(w, 0, 3.8, t(0) - 1.6), P(w, e * L, 3.8, t(L) - 1.6), P(w, e * L, 3.8, t(L) + 5), P(w, 0, 3.8, t(0) + 5), N(w, 0, 1, 0), K1, uv(ST, 0, 10), uv(ST, 0, 50), uv(ST, 4, 50), uv(ST, 4, 10)); });
    cw(P(f, 0, 3.8, t(0) + 5), P(f, L, 3.8, t(L) + 5), P(f, L, -3.8, t(L) + 5), P(f, 0, -3.8, t(0) + 5), [0, 1, 0], K1, uv(ST, 0, 10), uv(ST, 0, 50), uv(ST, 6, 50), uv(ST, 6, 10)); for (i = 0; i < 3; i++) cw(P(f, D[i][0], 2.3, D[i][1]), P(f, D[i + 1][0], 2.3, D[i + 1][1]), P(f, D[i + 1][0], -2.3, D[i + 1][1]), P(f, D[i][0], -2.3, D[i][1]), [0, -1, 0], [0.55, 0.52, 0.52], uv(CE, 1, 30), uv(CE, 14, 30), uv(CE, 14, 36), uv(CE, 1, 36));
  }
  function filar(f, u) { skarpa(f, u, 8.4, [[0, PR, 16, 1.2], [PR + 1.2, 61, 14.6, 9.5], [70.5, 84, 6.4, 0]]); skarpa(f, u, 8.4, [[84, 107, 6.4, 6]], -8); nisza(f, u, 8.4, 86, 111, 6.4); pin(f, u, 1.6, 111, 40, 4.8); }
  function lizena(g, u, h0) { skarpa(g, u, 7, [[h0, 199, 3.6, 0]]); nisza(g, u, 7, 181, 207, 3.6); var c = P(g, u, 1.4, 209); kwiaton(c[0], c[2], c[1], 1.9, 6); kam(g, u - 3.5, u + 3.5, 199, 199, [3.6, -3], K1, 40); }
  /* górna ściana nawy: mur, okno, fryz, gzyms, balustrada; u0 < u1 w osi ściany */
  function wysoka(g, u0, u1, h0, okna, n) { var w = u1 - u0; ceg(g, u0, u1, h0, 162.6, 0, CK, 0, h0 < 90 ? 83 : h0); pl(g, u0, u1, 162.6, 175, 0, K1, FR, 0, 43.3, 0, 12); gzyms(g, u0, u1, 174.6, 181, 3); balu(g, u0, u1, 181, 194, 1.8, n || Math.round(w / 7.3), 1); pl(g, u0, u1, 181.4, 181.4, [1, -3], CIE); if (okna) okna((u0 + u1) / 2); }
  function cokol(f, u0, u1, v) { kam(f, u0, u1, 0, PR, (v || 0) + 1.2, [0.84, 0.8, 0.77], 2); kam(f, u0, u1, PR, PR + 0.8, [(v || 0) + 1.2, v || 0], K1, 40); }
  function dol(f, u0, u1, okna) { cokol(f, u0, u1); ceg(f, u0, u1, PR, 79, 0); gzyms(f, u0, u1, 79, 83, 2.4); balu(f, u0, u1, 83, 96, 0.8, Math.round((u1 - u0) / 7.3)); if (okna) okna((u0 + u1) / 2); }
  function mi(a, b, f) { f(Math.min(a, b), Math.max(a, b)); }
  function nawa(s) {
    var f = bok(s, 85), g = bok(s, 42), i; mi(s * 62, s * 70.5, function (a, b) { cokol(f, a, b); ceg(f, a, b, PR, 79, 0, CK, 1); gzyms(f, a, b, 79, 83, 2.4); balu(f, a, b, 83, 96, 0.8, 1); wysoka(g, a, b, 112, null, 1); });
    for (i = 0; i < 6; i++) mi(s * NB[i], s * NB[i + 1], function (a, b) { dol(f, a, b, function (c) { okno(f, c, 7.5, 25, 68, 0.5, O3); }); wysoka(g, a, b, 112, function (c) { okno(g, c, 8.7, 118, 164, 0.5, O3); }); });
    for (i = 0; i < 6; i++) { filar(f, s * NB[i]); lizena(g, s * NB[i], 104); rura2(f, s * (NB[i] + 6), 0, 80); if (i) odkos(NB[i], s * 42, NB[i], s * 86); }
    for (i = -1; i < 6; i++) { var a = i < 0 ? 56 : NB[i], b = NB[i + 1]; cw(pt(a, s * 84.4, 89), pt(b, s * 84.4, 89), pt(b, s * 42, 118), pt(a, s * 42, 118), [0, 1, s], [0.62, 0.7, 0.66], uv(CU, 0, 0), uv(CU, b - a, 0), uv(CU, b - a, 50), uv(CU, 0, 50)); }
    var D = [8, 49].concat(NB.slice(1), [375.75, 421.5, 464.8, 508.1]); for (i = 0; i < D.length - 1; i++) dach(pt(D[i], s * 43, 176), pt(D[i + 1], s * 43, 176), pt(D[i + 1], 0, 262), pt(D[i], 0, 262), [0, 1, s], D[i + 1] - D[i]); dach(pt(508.1, s * 43, 176), pt(552, s * 43, 176), pt(540, 0, 262), pt(508.1, 0, 262), [0, 1, s], 43);
    tr(pt(552, s * 43, 176), pt(577, s * 17.8, 176), pt(540, 0, 262), [1, 1.4, s], uv(CU, 4, 0), uv(CU, 40, 0), uv(CU, 22, 95), [0.97, 0.98, 0.97]); tr(pt(577, 0, 176), pt(577, s * 17.8, 176), pt(540, 0, 262), [1, 1, 0], uv(CU, 22, 0), uv(CU, 40, 0), uv(CU, 22, 95), [0.93, 0.95, 0.94]);
    [[92, 0.3], [178, 0.62], [222, 0.3], [265, 0.62], [309, 0.3], [447, 0.3], [490, 0.62]].forEach(function (t) { var u = t[0], z = t[1], h = 176 + 86 * z, y = 43 * (1 - z), k = s; cw(pt(u - 1.8, k * (y + 0.3), h), pt(u + 1.8, k * (y + 0.3), h), pt(u + 1.8, k * (y + 0.3), h + 4), pt(u - 1.8, k * (y + 0.3), h + 4), [0, 0, k], [0.13, 0.16, 0.15]); cw(pt(u - 2.4, k * (y + 1), h + 3.6), pt(u + 2.4, k * (y + 1), h + 3.6), pt(u + 2.4, k * (y - 3), h + 6.4), pt(u - 2.4, k * (y - 3), h + 6.4), [0, 1, 0], [0.42, 0.55, 0.49]); }); // klapy w dachu
  }

  /* ramię transeptu: rozeta, portal, szczyt, narożne wieżyczki */
  function ramie(s) {
    var f = bok(s, TS), c = s * TC, W = 45.75, n = N(f, 0, 1, 0), z, i, j; function rz(a, r) { return [P(f, c + Math.cos(a) * r * 1.19, 0.6, 143 + Math.sin(a) * r * 1.19), uv(SR, Math.abs(Math.cos(a) * r) / SZF, 135.6 + Math.sin(a) * r)]; }
    cokol(f, c - W, c - 10.6); cokol(f, c + 10.6, c + W); [[c - W, c], [c, c + W]].forEach(function (t, k) { ceg(f, t[0], t[1], PR, 79, 0); ceg(f, t[0], t[1], 83, 167, 0); pl(f, k ? c : c - 37, k ? c + 37 : c, 165.6, 175, 0.2, K1, FR, 0, 37, 1, 10); });
    for (i = 0; i < 16; i++) { var A = rz(i * PI / 8, 18.8), B = rz((i + 1) * PI / 8, 18.8), O = rz(0, 0); tr(O[0], A[0], B[0], n, O[1], A[1], B[1], K1); }
    pas(f, c - 37, c + 37, 79, 1.4, 9, 13); pas(f, c - 37, c + 37, 174.6, 1.6, 9, 13); pl(f, c - 37, c + 37, 181.4, 181.4, [2, -4], CIE); ceg(f, c - 38, c + 38, 181, 197, -3, CK, 0, 181); szczyt({ x: f.x - 2.8 * f.nx, y: f.y - 2.8 * f.ny, nx: f.nx, ny: f.ny }, c, 196.5); portal(f, c, 1.6, 0.735); [-9, 0, 9].forEach(function (d) { pl(f, c + d - 2.7, c + d + 2.7, 101, 119, 0.5, K1, WI, -5, 5, 0, 20.5); });
    for (i = 0; i < 2; i++) kam(f, c - 17 - i * 2.4, c + 17 + i * 2.4, 0, 1.6 - i * 0.8, 9 + i * 3, [0.74, 0.71, 0.67], 30), pl(f, c - 17 - i * 2.4, c + 17 + i * 2.4, 1.6 - i * 0.8, 1.6 - i * 0.8, [9 + i * 3, 0], [0.7, 0.68, 0.64]);
    [-1, 1].forEach(function (d) {
      var u = c + d * 41; skarpa(f, u, 9.6, [[0, PR, 13.4, 1.2], [PR + 1.2, 61, 12, 9.5], [70.5, 108, 6.4, 6], [114, 196, 2.8, 0]]); nisza(f, u, 9, 88, 112, 6.4); pin(f, u, 4, 111, 44, 4.8); pin(f, u, -2, 196, 62, 9.4); skarpa(f, c + d * 26.4, 5.6, [[0, PR, 8.4, 1], [PR + 1, 56, 7.6, 6.5], [62.5, 98, 3.4, 5]]); pin(f, c + d * 26.4, 1.6, 101, 44, 4.2);
      /* boczne ściany ramienia; e = znak: u = e·V */
      z = d * s < 0 ? -1 : 1; var e = -z, w = F(z < 0 ? TR[0] : TR[1], 0, z < 0 ? PI : 0), q = e * s; mi(q * 85, q * 130, function (a, b) { dol(w, a, b); }); mi(q * 42, q * 85, function (a, b) { wysoka(w, a, b, 100, function (o) { okno(w, o, 8.7, 118, 164, 0.5, O3); }); }); mi(q * 85, q * 130, function (a, b) { wysoka(w, a, b, 83, function (o) { okno(w, o, 8.7, 118, 164, 0.5, O3); }); }); mi(q * 130, q * TS, function (a, b) { ceg(w, a, b, 0, 196, 0, CK, 1); });
      lizena(w, q * 85, 84); skarpa(w, q * 134.6, 9.6, [[0, PR, 13.4, 1.2], [PR + 1.2, 61, 12, 9.5], [70.5, 108, 6.4, 6], [114, 196, 2.8, 0]]); nisza(w, q * 134.6, 9, 88, 112, 6.4); pin(w, q * 134.6, 4, 111, 44, 4.8);
      odkos(z < 0 ? TR[0] : TR[1], s * 86, z < 0 ? 292 : 459.8, s * 86);
      [[0, 46], [46, 92], [92, TS - 1]].forEach(function (t) { dach(pt(TC + z * 44, s * t[0], 176), pt(TC + z * 44, s * t[1], 176), pt(TC, s * t[1], 262), pt(TC, s * t[0], 262), [z, 1, 0], t[1] - t[0]); });
    });
  }

  /* prezbiterium: kaplice przy narożach transeptu, trójboczna absyda, niska zakrystia dookoła */
  function wschod(s) {
    var g = bok(s, 42), KA = [[421.5, 96], [466, 96], [505, 60], [508.1, 42]], i, a, b;
    mi(s * CB[0], s * CB[1], function (p, r) { wysoka(g, p, r, 112, function (c) { okno(g, c, 8.7, 118, 164, 0.5, O3); }); }); mi(s * CB[1], s * CB[2], function (p, r) { wysoka(g, p, r, 112, function (c) { okno(g, c, 8.7, 118, 164, 0.5, O3); }); });
    function sciana(f, l, r, o) { cokol(f, l, r); ceg(f, l, r, PR, 79, 0); pas(f, l, r, 79, 0.4, Math.max(2, Math.round((r - l) / 7.6)), 13); wysoka(f, l, r, 83, o && function (c) { okno(f, c, 9.2, 100, 161, 0.5, O4); }); }
    mi(s * CB[2], s * CB[3], function (p, r) { sciana(g, p, r, 1); okno(g, (p + r) / 2, 8, 26, 70, 0.5, O3); }); sciana(F(563.7, s * 29.7, s * PI / 4), -17.4, 17.4, 1); if (s > 0) { var o = F(576, 0, 0); sciana(o, -17.4, 17.4, 0); pl(o, -7, 7, 101, 146, 0.5, [0.8, 0.8, 0.8], CE, 15, 29, 0, 45); }
    /* kaplice */
    for (i = 0; i < 2; i++) { a = KA[i]; b = KA[i + 1]; var L = Math.hypot(b[0] - a[0], b[1] - a[1]), f = F((a[0] + b[0]) / 2, s * (a[1] + b[1]) / 2, s * Math.atan2(b[0] - a[0], a[1] - b[1])); dol(f, -L / 2, L / 2, function (c) { okno(f, c + (i ? 0 : -s * 2), 7.5, 26, 70, 0.5, O3); }); } cw(pt(421.5, s * 95, 89), pt(466, s * 95, 89), pt(466, s * 42, 118), pt(421.5, s * 42, 118), [0, 1, s], [0.62, 0.7, 0.66], uv(CU, 0, 0), uv(CU, 43, 0), uv(CU, 43, 50), uv(CU, 0, 50)); cw(pt(466, s * 95, 89), pt(504, s * 60, 89), pt(508, s * 42, 100), pt(466, s * 42, 118), [0.5, 1, s], [0.58, 0.67, 0.63], uv(CU, 0, 0), uv(CU, 43, 0), uv(CU, 43, 50), uv(CU, 0, 50));
    filar(F(466, s * 96, s * PI * 0.37), 0); filar(bok(s, 96), s * 426); odkos(464.8, s * 42, 465.4, s * 90); lizena(g, s * CB[1], 104);
    [[508.1, 42, PI / 2], [551.4, 42, PI * 0.375], [576, 17.4, PI / 8]].forEach(function (t) { var w = F(t[0], s * t[1], s * t[2]); skarpa(w, 0, 8.8, [[0, PR, 21, 1.2], [PR + 1.2, 61, 19, 10], [71, 107, 9.4, 7]], -3); nisza(w, 0, 8.8, 86, 111, 9.4); pin(w, 0, 4.4, 111, 44, 5); lizena(w, 0, 104); });
    if (s > 0) aneks(), krzyz(F(541, 0, 0), 0, 0, 260, 17, 4, 0.6, [0.4, 0.5, 0.46]); // krzyżyk na końcu kalenicy
    /* zakrystia */
    var Z = [[549, 42], [556, 70], [572, 70], [601, 40], [601, 0]], Y = [[549, 42], [551.4, 42], [552, 42], [576, 17.4], [576, 0]], SK = [0, 0.94, 0.51, 0.48, 0]; /* SK: wysunięcie cokołu w narożach */ for (i = 0; i < 4; i++) { a = Z[i]; b = Z[i + 1]; var l = Math.hypot(b[0] - a[0], b[1] - a[1]), e = F((a[0] + b[0]) / 2, s * (a[1] + b[1]) / 2, s * Math.atan2(b[0] - a[0], a[1] - b[1])); var z0 = l / 2 + SK[s > 0 ? i : i + 1], z1 = l / 2 + SK[s > 0 ? i + 1 : i]; cokol(e, -z0, z1); ceg(e, -l / 2, l / 2, PR, 31, 0); pl(e, -z0, z1, 29, 31, 0.8, [0.6, 0.55, 0.52]); if (l > 25) { [-0.25, 0.25].forEach(function (d) { krata(e, d * l, 13.5, 5, 12); }); blenda(e, 0, 13, 4.4, 13); } cw(pt(a[0] + (i === 0 ? 0 : 2), s * (a[1] + (i > 2 ? 0 : 2)), 30.4), pt(b[0] + 2, s * (b[1] + (i > 1 ? 0 : 2)), 30.4), pt(Y[i + 1][0], s * Y[i + 1][1], 50), pt(Y[i][0], s * Y[i][1], 50), [i > 1 ? 1 : 0, 1.5, i < 3 ? s : 0], BL, uv(CU, 0, 0), uv(CU, l, 0), uv(CU, l, 34), uv(CU, 0, 34)); }
  }
  var BL = [0.55, 0.37, 0.355]; // ciemna, szarobrązowa blacha niskich dobudówek
  function blenda(f, u, h, w, g) { pl(f, u - w / 2, u + w / 2, h, h + g, 0.15, [0.66, 0.6, 0.6], CE, 8, 8 + w, 6, 6 + g); }
  function aneks() { // przybudówka w kącie między południowym ramieniem a kaplicą
    var f = bok(1, 126), e = F(458, 0, 0), ZN = [0.5, 0.49, 0.47]; cokol(f, 421.5, 459.2); ceg(f, 421.5, 458, PR, 24, 0); cokol(e, -127.2, -115); cokol(e, -106, -96); ceg(e, -126, -96, PR, 24, 0); pl(e, -115, -106, 0, 20, 0.4, [0.2, 0.13, 0.11]); pl(e, -110.7, -110.3, 0, 20, 0.6, [0.08, 0.06, 0.05]);
    krata(f, 441, 11.8, 4, 9.6); krata(f, 453.4, 11.8, 4, 9.6); blenda(f, 447.2, 11.8, 3.6, 9.6); pl(f, 421.5, 459.4, 22.2, 24, 1.4, [0.3, 0.26, 0.24]); pl(e, -127.4, -96, 22.2, 24, 1.4, [0.3, 0.26, 0.24]);
    cw(pt(421.5, 127.4, 24), pt(459.4, 127.4, 24), pt(459.4, 96, 26.6), pt(421.5, 96, 26.6), [0, 1, 0], BL, uv(CU, 0, 0), uv(CU, 38, 0), uv(CU, 38, 31), uv(CU, 0, 31)); tr(pt(459.4, 127.4, 24), pt(459.4, 96, 24), pt(459.4, 96, 26.6), [1, 0, 0], B0, B0, B0, [0.3, 0.26, 0.24]); rura2(f, 436.2, 0, 22.4, ZN); rura2(bok(1, 96), 460.6, 0, 80, ZN);
  }
  function krata(f, u, h, w, g) { pl(f, u - w / 2, u + w / 2, h, h + g, 0.4, [0.12, 0.11, 0.12]); for (var i = 1; i < 4; i++) pl(f, u - w / 2 + w * i / 4 - 0.2, u - w / 2 + w * i / 4 + 0.2, h, h + g, 0.7, [0.32, 0.3, 0.3]); kam(f, u - w / 2 - 0.6, u + w / 2 + 0.6, h - 1.2, h, 1, K1, 20); }

  /* sygnaturka na skrzyżowaniu dachów */
  function sygnaturka() {
    var x = X0 + TC; osmio(TC, 0, 10.2, function (f, a, i, b) {
      pl(f, -a, a, 250, 327, 0, K1, SY, -4.25, 4.25, 250, 327); [[279, 281, 1], [289.6, 291.4, 1.2], [311.6, 313.4, 1.2]].forEach(function (g) { pl(f, -a - 0.5, a + 0.5, g[0], g[1], g[2], [0.6, 0.76, 0.68]); pl(f, -a - 0.5, a + 0.5, g[1], g[1], [g[2], 0], [0.7, 0.88, 0.79]); pl(f, -a - 0.5, a + 0.5, g[0], g[0], [0, g[2]], [0.2, 0.26, 0.24]); });
      tr(P(f, -a - 0.4, 1, 326.6), P(f, a + 0.4, 1, 326.6), P(f, 0, -10.2, 435), N(f, 0, 1, 0.1), uv(CU, 11, 0), uv(CU, 22, 0), uv(CU, 16.5, 94), K1); pl(f, -a - 0.4, a + 0.4, 326.6, 326.6, [0, 1], [0.25, 0.33, 0.3]);
      var c = P(f, a, 1.6, 0), d; for (d = 0; d < 3; d++) { var p = d * 2.094 + b, r = p + 2.094; tr([c[0] + Math.cos(p) * 1.1, 290, c[2] + Math.sin(p) * 1.1], [c[0] + Math.cos(r) * 1.1, 290, c[2] + Math.sin(r) * 1.1], [c[0], 341, c[2]], [Math.cos(p + 1.047), 0, Math.sin(p + 1.047)], B0, B0, B0, [0.5, 0.68, 0.6]); }
    });
    kula([x, 435.6, CY], 2.7, [0.55, 0.74, 0.65]); krzyz(F(TC, 0, PI), 0, 0, 437, 19, 4.6, 0.55, [0.42, 0.56, 0.5]); [PI, 0].forEach(function (a) { var f = F(TC, 0, a), n = N(f, 0, 1, 0); [-1, 1].forEach(function (z) { cw(P(f, -3 - z * 0.35, 0.2, 448.4 - z * 3 + 0.35), P(f, -3 + z * 0.35, 0.2, 448.4 - z * 3 - 0.35), P(f, 3 + z * 0.35, 0.2, 448.4 + z * 3 - 0.35), P(f, 3 - z * 0.35, 0.2, 448.4 + z * 3 + 0.35), n, [0.42, 0.56, 0.5]); }); }); // krzyż z promieniami
  }

  function schody() { // granitowe stopnie na całą szerokość fasady, po bokach niskie murki
    var k = [0.74, 0.72, 0.69], i, W = 99; kam(FZ, -W, W, PR, PR, [22, 0], k, 44); for (i = 0; i < 10; i++) { var v = 22 + i * 3.8, h = PR - i * 0.9; kam(FZ, -W, W, h - 0.9, h, v, mn(k, 0.74), 50); if (i < 9) kam(FZ, -W, W, h - 0.9, h - 0.9, [v + 3.8, v], k, 46); }
    [-1, 1].forEach(function (s) { var a = s * W, b = s * (W + 5); mi(a, b, function (p, r) { kam(FZ, p, r, 0, 11, 60, k, 30); kam(FZ, p, r, 11, 11, [60, 16], K1, 40); }); kam(bk(FZ, b, s), -s * 16, -s * 60, 0, 11, 0, k, 30); kam(bk(FZ, a, -s), s * 16, s * 60, 0, 11, 0, mn(k, 0.9), 30); });
  }
  /* ---------- otoczenie: plac, trawniki z łańcuchami, bordowe latarnie, maszty, tablica, ogrodzenie, plebania i kuria ---------- */
  var LAM = [11043, 11123, 11560], LY = [3766, 4204], MASZT = [126, 142, 158], KRZ = [11246, 3838], TAB = [11240, 4142], TAN = [10903, 4144], TRA = [[3796, 3925], [4045, 4174]]; // latarnie, maszty (odległość od osi), krzyż misyjny, gablota, tablica przy ulicy, trawniki przy ulicy
  var PLOT = [[11200, 3722, 11620, 3722], [11670, 3722, 11919, 3722], [11917, 3724, 11917, 3958], [11917, 4012, 11917, 4312]], MURY = [[11230, 11640], [11692, 11919]], PY = 4317,
    PLB = { x: 11352, y: 4238, w: 150, h: 56, z: 33, n: 6, nb: 2, d: 2, pi: 1, ty: '#e6d5b2', da: '#8c4234', pas: 'dach', kom: [[45, 21], [95, 29]] }, KUR = { x: 11714, y: 4240, w: 186, h: 62, z: 56, n: 9, nb: 3, d: 4, pi: 2, ty: '#d9c08c', da: '#5c6068', pas: 'lupek', kom: [[38, 24], [128, 24]] }, DONICE = [[11198, 3870], [11198, 4100], [11148, 3856], [11148, 4114]]; // kute ogrodzenie [x, y, x2, y2] z bramami, ceglany mur od południa [x, x2]; plebania i kuria: n, nb = okna na bokach, d = które to drzwi, pi = piętra, kom = kominy
  var SLUPY = TRA.map(function (t, n) { var w = [], i; for (i = 0; i < 5; i++) w.push([10912, n ? t[1] - (t[1] - t[0]) * i / 4 : t[0] + (t[1] - t[0]) * i / 4]); for (i = 1; i < 4; i++) w.push([10912 + i * 27, t[n ? 0 : 1]]); return w; }); // słupki z łańcuchem: wzdłuż ulicy i przejścia na osi

  /* rura o trzech ściankach w pionowej płaszczyźnie latarni; o = kierunek w poprzek tej płaszczyzny */
  function rura(R, p, q, r, o, k) {
    var d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]), e = [(d[1] * o[2] - d[2] * o[1]) / l, (d[2] * o[0] - d[0] * o[2]) / l, (d[0] * o[1] - d[1] * o[0]) / l], i;
    function w(b, a) { return [b[0] + (e[0] * Math.cos(a) + o[0] * Math.sin(a)) * r, b[1] + (e[1] * Math.cos(a) + o[1] * Math.sin(a)) * r, b[2] + (e[2] * Math.cos(a) + o[2] * Math.sin(a)) * r]; }
    for (i = 0; i < 3; i++) { var a = i * 2.0944, b = a + 2.0944, c = a + 1.0472; R.quad(w(p, a), w(p, b), w(q, b), w(q, a), [e[0] * Math.cos(c) + o[0] * Math.sin(c), e[1] * Math.cos(c) + o[1] * Math.sin(c), e[2] * Math.cos(c) + o[2] * Math.sin(c)], k); }
  }
  /* latarnia z placu katedralnego: ciemnobordowy słup, ramię wygięte łagodnym łukiem, mleczna kula pod cienkim żaglem */
  function latarnia(R, x, y, a) {
    var c = Math.cos(a), s = Math.sin(a), o = [-s, 0, c], BO = '#4a1a2a', JB = '#63243a', i, t, r = [], g = []; R.cienkie(x, y); function w(d, h) { return [x + c * d, h, y + s * d]; } function lam(p, r, k) { for (var i = 1; i < p.length; i++) rura(R, w(p[i - 1][0], p[i - 1][1]), w(p[i][0], p[i][1]), r, o, k); }
    for (i = 0; i <= 5; i++) { t = i / 5 * PI / 2; r.push([12 * (1 - Math.cos(t)), 38 + 20 * Math.sin(t)]); } for (i = 0; i <= 6; i++) { t = i / 6; g.push([2 * t * (1 - t) * 0.4 + t * t * 12.8, (1 - t) * (1 - t) * 44 + 2 * t * (1 - t) * 68 + t * t * 77]); }
    lam([[0, 0], [0, 45]], 1.15, BO); lam([[0, 30], [0, 38]].concat(r.slice(1)), 1.55, JB); lam(g.concat([[13.6, 69], [12.6, 62]]), 0.7, JB); lam([[9.6, 58], [14, 58]], 2, '#2b2430'); R.profil(x + c * 11.8, y + s * 11.8, [[59, 2.2], [62, 4.1], [64.8, 3], [66.2, 0]], 6, R.swiec('#f6eedb')); R.wlasne();
  }
  function maszt(R, x, y) { R.cienkie(x, y); R.walec(x, y, 0, 1.7, 1.7, 3, 6, '#8f8b84'); R.walec(x, y, 3, 1, 0.55, 99, 5, '#e9e9e4'); R.profil(x, y, [[102, 0.6], [103, 1.1], [104, 0]], 4, '#cfcfca'); R.wlasne(); } // biały maszt: na co dzień flagi nie wiszą
  function zuv(a, b) { return uv(ZY, b, a); } // liście biegną w pionie tekstury
  function muv(a, b) { return uv(MU, b, a); } // tak samo murek
  function plot(R, p) { // murek z polnego kamienia i kute pręty
    var L = Math.hypot(p[2] - p[0], p[3] - p[1]), dx = (p[2] - p[0]) / L, dy = (p[3] - p[1]) / L, n = Math.ceil(L / 27), k = '#26272d', o = [-dy, 0, dx], i, z, l = L / n; function w(t, v, h) { return [p[0] + dx * t - dy * v, h, p[1] + dy * t + dx * v]; } function no(z) { return [o[0] * z, 0, o[2] * z]; }
    for (i = 0; i < n; i++) { var a = l * i, b = a + l, J = mn(K1, 0.9 + 0.07 * (i * 5 % 3)); for (z = -1; z < 2; z += 2) cw(w(a, z * 2.4, 0), w(b, z * 2.4, 0), w(b, z * 2, 8), w(a, z * 2, 8), no(z), J, muv(0, 0), muv(l, 0), muv(l, 8), muv(0, 8)); cw(w(a, -2, 8), w(b, -2, 8), w(b, 2, 8), w(a, 2, 8), [0, 1, 0], mn(J, 1.12), muv(l, 2.8), muv(0, 2.8), muv(0, 5.3), muv(l, 5.3)); }
    [0, L].forEach(function (t) { cw(w(t, -2.4, 0), w(t, 2.4, 0), w(t, 2, 8), w(t, -2, 8), [t ? dx : -dx, 0, t ? dy : -dy], K1, muv(3, 0), muv(7.8, 0), muv(7.8, 8), muv(3, 8)); });
    var c = Math.ceil(L / 220), s, g; for (s = 0; s < c; s++) { // pręty w odcinkach, żeby z daleka znikały osobno
      a = L * s / c; b = L * (s + 1) / c; z = w((a + b) / 2, 0, 0); R.cienkie(z[0], z[2]); g = Math.round((b - a) / 54); for (i = s ? 1 : 0; i <= g; i++) { z = w(a + (b - a) * i / g, 0, 0); rura(R, z, [z[0], 25, z[2]], 1.15, [dx, 0, dy], k); }
      g = Math.round((b - a) / 9.6); for (i = 0; i < g; i++) [1, -1].forEach(function (z) { var t = a + (i + 0.5) * (b - a) / g; R.quad(w(t - 0.4, z * 0.3, 8), w(t + 0.4, z * 0.3, 8), w(t + 0.4, z * 0.3, 23.6), w(t - 0.4, z * 0.3, 23.6), no(z), k); });
      [10, 21].forEach(function (h) { [1, -1].forEach(function (z) { R.quad(w(a, z * 0.6, h), w(b, z * 0.6, h), w(b, z * 0.6, h + 0.9), w(a, z * 0.6, h + 0.9), no(z), k); }); }); R.wlasne(); }
  }
  function mur(R, a, b) { // ceglany mur z białym daszkiem i słupkami, wzdłuż południowej ulicy
    var n = Math.ceil((b - a) / 44), l = (b - a) / n, i; [1, -1].forEach(function (z) { var f = { x: (a + b) / 2, y: PY + z * 1.9, nx: 0, ny: z }, W = (b - a) / 2; for (i = 0; i < n; i++) { ceg(f, i * l - W, i * l + l - W, 0, 21, 0, [0.96, 0.95, 0.94], 1, 0); ceg(f, i * l - W, i * l + 5 - W, 0, 20, 0.7, CK, 1, 0); } kam(f, -W, W, 21, 24, [1.4, -1.9], K1, 10); pl(f, -W, W, 20, 21, 1.4, mn(K1, 0.8)); });
    [[a, -1], [b, 1]].forEach(function (t) { ceg({ x: t[0], y: PY, nx: t[1], ny: 0 }, -2.6, 2.6, 0, 21, 0, CK, 1, 0); kam({ x: t[0], y: PY, nx: t[1], ny: 0 }, -3.3, 3.3, 21, 24, 0.4, K1, 10); });
  }
  function jalowiec(x, y, r, h, z0) { z0 = z0 || 1.6; for (var i = 0; i < 7; i++) { var a = i * 0.8976, b = a + 0.8976, c = a + 0.4488, z = i % 2 ? 0.84 : 1, z2 = i % 2 ? 1 : 0.84; function w(t, m, g) { return [x + Math.cos(t) * r * m, g, y + Math.sin(t) * r * m]; } cw(w(a, z, z0), w(b, z2, z0), w(b, z2 * 0.62, h * 0.72), w(a, z * 0.62, h * 0.72), [Math.cos(c), 0.6, Math.sin(c)], [0.6, 0.66, 0.6], zuv(c, 0), zuv(c + 8, 0), zuv(c + 8, 8), zuv(c, 8), [0.95, 1, 0.92]); tr(w(a, z * 0.62, h * 0.72), w(b, z2 * 0.62, h * 0.72), [x, h, y], [Math.cos(c), 1.6, Math.sin(c)], zuv(c, 2), zuv(c + 8, 2), zuv(c + 4, 9), [1, 1.04, 0.96]); } }

  function kwiat(x, y, h, k) { for (var i = 0; i < 4; i++) { var a = i * 1.5708 + x, b = a + 1.5708, A = [x + Math.cos(a) * 1.5, h, y + Math.sin(a) * 1.5], B = [x + Math.cos(b) * 1.5, h, y + Math.sin(b) * 1.5], n = [Math.cos(a + 0.7854), 1, Math.sin(a + 0.7854)]; tr(A, B, [x, h + 1.1, y], n, B0, B0, B0, k); tr(A, B, [x, h - 1.3, y], [n[0], -1, n[2]], B0, B0, B0, mn(k, 0.8)); } } // kwiatostan

  function otoczenie(R) {
    var K0 = R.KRAW + 0.3, KO = '#a2988a', JA = '#bcb3a4', TR = '#6d9a4c', i;
    /* nawierzchnie: kostka, jaśniejsza droga do portalu, ścieżka dookoła kościoła, asfalt parkingu */
    [[10894, 3772, 11270, 4198], [11270, 3776, 11912, 3830], [11878, 3830, 11912, 4142], [11270, 4142, 11912, 4198], [11640, 4198, 11692, 4324], [11419, 4198, 11460, 4238], [11787, 4198, 11828, 4240], [11620, 3716, 11670, 3776], [11912, 3958, 11924, 4012]].forEach(function (r) { R.ziemia(r[0], r[1], r[2], r[3], K0, KO, R.KOSTKA); });
    [[10894, 3963, 11212, 4007], [11146, 3866, 11212, 3963], [11146, 4007, 11212, 4104], [11056, 3772, 11064, 3963], [11056, 4007, 11064, 4198]].forEach(function (r) { R.ziemia(r[0], r[1], r[2], r[3], K0 + 0.2, JA, R.PLYTY); });
    for (i = 0; i < 5; i++) [3798, 4072].forEach(function (r) { R.linia(11005, r + i * 27, 50, 1.4, '#e4e1d8', K0 + 0.4); }); for (i = 0; i < 4; i++) R.linia(11082 + i * 27, 4148, 1.4, 48, '#e4e1d8', K0 + 0.4);
    TRA.forEach(function (t) { R.ziemia(10910, t[0] - 2, 10994, t[1] + 2, K0 + 0.4, '#c9c2b4', R.SZUM); R.ziemia(10911.6, t[0] - 0.4, 10992.4, t[1] + 0.4, K0 + 0.6, TR, R.SZUM); });
    /* trawniki: słupki z łańcuchem i jałowce */
    SLUPY.forEach(function (w) { w.forEach(function (p, n) { R.pud(p[0] - 1.2, p[1] - 1.2, 0, 2.4, 2.4, 12.5, '#4a4a48', '#6a6a66'); if (n) lancuch(R, w[n - 1], p); }); });
    [[10940, 3822, 17, 11], [10962, 3868, 20, 12], [10934, 3896, 13, 9], [10944, 4078, 19, 12], [10966, 4112, 14, 9], [10938, 4146, 20, 12], [11368, 4305, 8, 10], [11428, 4306, 7, 9], [11486, 4305, 8, 11]].forEach(function (j) { jalowiec(j[0], j[1], j[2], j[3]); });
    LAM.forEach(function (x) { latarnia(R, x, LY[0], PI / 2); latarnia(R, x, LY[1], -PI / 2); });
    MASZT.forEach(function (v) { maszt(R, 11196, CY - v); maszt(R, 11196, CY + v); });
    DONICE.forEach(function (d, n) { R.profil(d[0], d[1], [[0, 5], [7.5, 7], [7.5, 6]], 8, ['#b9b2a5', '#cdc6b8']); jalowiec(d[0], d[1], 6.4, 13, 7); for (i = 0; i < 7; i++) { var a = i * 2.4, r = 1.2 + i * 0.68, h = 13.3 - r * 0.86; kwiat(d[0] + Math.cos(a) * r, d[1] + Math.sin(a) * r, h, [[0.86, 0.2, 0.28], [0.97, 0.93, 0.86], [0.92, 0.48, 0.64]][(i + n) % 3]); } }); // donice z pelargoniami
    /* krzyż misyjny i gablota z ogłoszeniami */
    var x = KRZ[0], y = KRZ[1], DR = '#5b3a24'; R.pud(x - 7, y - 7, 0, 14, 14, 4, '#a9a297', '#beb7aa'); R.pud(x - 1.9, y - 2, 4, 3.8, 4, 52, DR); R.pud(x - 1.7, y - 14, 38, 3.4, 28, 3.8, DR);
    x = TAB[0]; y = TAB[1]; [-15, 15].forEach(function (d) { R.pud(x - 0.8, y + d - 0.8, 0, 1.6, 1.6, 34, '#3a2c26'); }); var g = { x: x, y: y, nx: -1, ny: 0 }; cw(P(g, -16.4, 1.4, 13), P(g, 16.4, 1.4, 13), P(g, 16.4, 1.4, 31), P(g, -16.4, 1.4, 31), N(g, 0, 1, 0), K1, uv(TB, 14.2, 0), uv(TB, 14.2, 32), uv(TB, 0, 32), uv(TB, 0, 0)); pl({ x: x, y: y, nx: 1, ny: 0 }, -16.4, 16.4, 13, 31, 1, [0.3, 0.22, 0.19]); R.pud(x - 2.6, y - 18, 31, 5.2, 36, 1.6, '#3a2c26');
    /* tablica przy ulicy, po prawej stronie placu: napis czytelny z chodnika */
    x = TAN[0]; y = TAN[1]; [-23, 23].forEach(function (d) { R.pud(x + 0.6, y + d - 1.1, 0, 2.2, 2.2, 42, '#43464c'); }); R.pud(x - 0.8, y - 32, 16, 1.6, 64, 25.8, '#9a9da3'); g = { x: x - 1.3, y: y, nx: -1, ny: 0 }; var t = R.tx(TN.x, TN.y, TN.w, TN.h); cw(P(g, -31.2, 0, 16.8), P(g, 31.2, 0, 16.8), P(g, 31.2, 0, 41), P(g, -31.2, 0, 41), N(g, 0, 1, 0), K1, [t[0], t[1]], [t[2], t[1]], [t[2], t[3]], [t[0], t[3]]);
    PLOT.forEach(function (p) { plot(R, p); }); MURY.forEach(function (p) { mur(R, p[0], p[1]); }); dom(R, PLB); dom(R, KUR);
  }
  function lancuch(R, a, b) { var c = [(a[0] + b[0]) / 2, 5.4, (a[1] + b[1]) / 2], n = [b[1] - a[1], 0, a[0] - b[0]], l = Math.hypot(n[0], n[2]); [[[a[0], 11, a[1]], c], [c, [b[0], 11, b[1]]]].forEach(function (t) { [1, -1].forEach(function (z) { var p = t[0], q = t[1]; R.quad([p[0], p[1] - 0.45, p[2]], [q[0], q[1] - 0.45, q[2]], [q[0], q[1] + 0.45, q[2]], [p[0], p[1] + 0.45, p[2]], [n[0] / l * z, 0, n[2] / l * z], '#3c3c3e'); }); }); }

  function dom(R, p) { // dom z czterospadowym dachem i gankiem od strony kościoła; wymiary w PLB i KUR
    var x = p.x, y = p.y, x2 = x + p.w, y2 = y + p.h, z = p.z, i, j, da = p.da, o = 5, g = 21, kd = R.PAS[p.pas], kb = R.pas(kd, p.h), a = [x - o, z - 1, y - o], b = [x2 + o, z - 1, y - o], c = [x2 + o, z - 1, y2 + o], d = [x - o, z - 1, y2 + o], e = [x + 34, z + g, (y + y2) / 2], f = [x2 - 34, z + g, (y + y2) / 2], GP = [0.95, 0.92, 0.84];
    R.sciana(x, y2, x2, y2, 7, z, p.ty, R.PAS.tynk, 0, 1); R.sciana(x2, y, x, y, 7, z, p.ty, R.PAS.tynk, 0, -1); R.sciana(x, y, x, y2, 7, z, p.ty, R.PAS.tynk, -1, 0); R.sciana(x2, y2, x2, y, 7, z, p.ty, R.PAS.tynk, 1, 0);
    R.polac(b, a, e, f, [0, 1, -1], da, kd); R.polac(d, c, f, e, [0, 1, 1], da, kd); tr(a, d, e, [-1, 1, 0], [kb[0], kb[1]], [kb[2], kb[1]], [(kb[0] + kb[2]) / 2, kb[3]], R.rgb(da)); tr(b, c, f, [1, 1, 0], [kb[0], kb[1]], [kb[2], kb[1]], [(kb[0] + kb[2]) / 2, kb[3]], R.rgb(da));
    var S = [{ x: (x + x2) / 2, y: y, nx: 0, ny: -1, w: p.w, n: p.n }, { x: (x + x2) / 2, y: y2, nx: 0, ny: 1, w: p.w, n: p.n }, { x: x, y: (y + y2) / 2, nx: -1, ny: 0, w: p.h, n: p.nb }, { x: x2, y: (y + y2) / 2, nx: 1, ny: 0, w: p.h, n: p.nb }];
    S.forEach(function (s, k) { var w = s.w / 2; ceg(s, -w, w, 0, 7, 0.8, CK, 1); pl(s, -w, w, 7, 7, [0.8, 0], [0.75, 0.6, 0.5]); pl(s, -w - 1, w + 1, z - 3.4, z - 1, 1.4, GP); pl(s, -w - o, w + o, z - 1, z - 1, [0, o], CIE); if (p.pi > 1) pl(s, -w, w, 29.4, 31, 0.7, GP); for (i = 0; i < s.n; i++) for (j = 0; j < p.pi; j++) { var u = (i + 0.5) * s.w / s.n - w, h = 10 + j * 23; if (k || j || i !== p.d) pl(s, u - 5.6, u + 5.6, h, h + 18, 0.5, K1, OK, 0, 12, 0, 20.4); } });
    /* ganek z drzwiami, kominy */
    var G = S[0], q = { x: G.x, y: y - 14, nx: 0, ny: -1 }, u = (p.d + 0.5) * p.w / p.n - p.w / 2; ceg(q, u - 11, u + 11, 0, 24.5, 0, CK, 0); [-1, 1].forEach(function (t) { ceg(bk(G, u + t * 11, t), 0, -t * 14, 0, 24.5, 0, CK, 1); }); pl(q, u - 6, u + 6, 0, 21.4, 0.5, [0.34, 0.2, 0.14]); pl(q, u - 4, u + 4, 12, 19.6, 0.8, K1, OK, 1.5, 10.5, 2, 18); pl(G, u - 13, u + 13, 24.5, 31, [16, 0], [0.55, 0.26, 0.2]); pl(q, u - 13, u + 13, 23, 24.5, 2, GP);
    p.kom.forEach(function (k) { R.sciany(x + k[0], y + k[1], 9, 7, z + 6, z + g + 8, '#a34a38', R.PAS.cegla); R.pud(x + k[0] - 1, y + k[1] - 1, z + g + 8, 11, 9, 1.8, '#d8d2c4'); });
  }

  /* ---------- malowanie pola 512×512: współrzędne w jednostkach, h w górę ---------- */
  var CEG = ['#a55448', '#9c4d40', '#ad5e4d', '#95473d', '#a25248', '#a75945'], CEN = ['#ac6354', '#a75c4e', '#b26b5a', '#a2594d'], BK = '#f3eee3', BL0 = '#fbf8f0', CI = '#5a2a1e'; // BL0: kamień świeżo po czyszczeniu, prawie biały
  function pole(c, r, f) { c.save(); c.beginPath(); c.rect(r.x - 1, r.y - 1, r.w + 2, r.h + 2); c.clip(); c.translate(r.x + (r.o || 0) * r.s, r.y + r.h + r.d * (r.t || r.s)); c.scale(r.s, -(r.t || r.s)); f(c); c.restore(); }
  function oba(x, e, r, f) { pole(x, r, function () { pole(e, r, f); }); }
  /* reflektory: przygaszone odbicie malowidła, d = blask u dołu, g = u góry, boki = przyciemnione brzegi; biały kamień jest przycięty, żeby witraże zostały najjaśniejsze */
  function swiatlo(x, e, r, d, g, boki) {
    var X = r.x - 1, Y = r.y - 1, S = r.w + 2, H = r.h + 2, t; e.save(); e.beginPath(); e.rect(X, Y, S, H); e.clip(); e.fillStyle = '#000'; e.fillRect(X, Y, S, H); e.drawImage(x.canvas, m.px + X, m.py + Y, S, H, X, Y, S, H); e.globalCompositeOperation = 'darken'; e.fillStyle = '#b89c76'; e.fillRect(X, Y, S, H); e.globalCompositeOperation = 'multiply'; t = e.createLinearGradient(0, r.y, 0, r.y + r.h); t.addColorStop(0, g); t.addColorStop(1, d); e.fillStyle = t; e.fillRect(X, Y, S, H);
    if (boki) { t = e.createLinearGradient(r.x, 0, r.x + r.w, 0); t.addColorStop(0, boki); t.addColorStop(0.5, '#fff'); t.addColorStop(1, boki); e.fillStyle = t; e.fillRect(X, Y, S, H); } e.restore();
  }
  /* wątek: warstwa 1,05 jednostki, cegła 2,6; odcienie są bliskie, żeby z daleka mur był jednolity */
  function cegla(x, K, a, b, h0, h1, t, fuga) { var j = 0, h, u; t = t || CEG; x.fillStyle = fuga || '#875144'; x.fillRect(a, h0, b - a, h1 - h0); for (h = h0; h < h1; h += 1.05, j++) for (u = a - (j % 2) * 1.3; u < b; u += 2.6) { x.fillStyle = t[Math.floor(K.l() * t.length)]; x.fillRect(u + 0.14, h + 0.2, 2.34, 0.78); } }
  function ciosy(x, K, a, b, h0, h1, k, dl, wy) { var j = 0, h, u; x.fillStyle = k; x.fillRect(a, h0, b - a, h1 - h0); for (h = h0; h < h1; h += wy, j++) for (u = a - (j % 2) * dl / 2; u < b; u += dl) { x.fillStyle = K.ton(0.13); x.fillRect(u, h, dl, wy); x.fillStyle = 'rgba(70,62,54,.3)'; x.fillRect(u, h, dl, 0.22); x.fillRect(u, h, 0.22, wy); } }
  function ostry(c, u, a, h0, hs, g) { var R = (g * g + a * a) / (2 * a), t1 = Math.acos((R - a) / R), i, t; c.moveTo(u - a, h0); c.lineTo(u - a, hs); for (i = 1; i <= 9; i++) { t = t1 * i / 9; c.lineTo(u - a + R - R * Math.cos(t), hs + R * Math.sin(t)); } for (i = 8; i >= 0; i--) { t = t1 * i / 9; c.lineTo(u + a - R + R * Math.cos(t), hs + R * Math.sin(t)); } c.lineTo(u + a, h0); c.closePath(); }
  function luczek(x, u, a, h0, hs, g, k, l) { x.beginPath(); ostry(x, u, a, h0, hs, g); if (l) { x.strokeStyle = k; x.lineWidth = l; x.stroke(); } else { x.fillStyle = k; x.fill(); } }
  function kolo(x, u, h, r, k, l) { x.beginPath(); x.arc(u, h, r, 0, 6.3); if (l) { x.strokeStyle = k; x.lineWidth = l; x.stroke(); } else { x.fillStyle = k; x.fill(); } }
  function wielo(x, p, k) { x.beginPath(); p.forEach(function (q, i) { if (i) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); }); x.closePath(); x.fillStyle = k; x.fill(); }
  function lisc(c, u, h, r, w, a) { c.save(); c.translate(u, h); c.rotate(a); c.moveTo(-r, 0); c.quadraticCurveTo(0, w * 1.25, r, 0); c.quadraticCurveTo(0, -w * 1.25, -r, 0); c.restore(); }
  var WIT = ['#d8402a', '#2c5fd0', '#f0b030', '#2f9a5c', '#8a4ab8', '#e8782c', '#3aa0d8', '#c02848'];
  /* szkło: w dzień ciemne z ołowiem, w nocy kolorowe szybki; f dopisuje kształt do ścieżki */
  function szklo(x, e, K, b, f, kol, jas) {
    var i, j; x.save(); x.beginPath(); f(x); var g = x.createLinearGradient(0, b[3], 0, b[1]); (jas ? ['#8fa9ba', '#64839a', '#4d6a80'] : ['#657d90', '#465d70', '#33475a']).forEach(function (k, n) { g.addColorStop(n / 2, k); }); x.fillStyle = g; x.fill(); x.clip(); for (i = 0; i < (b[2] - b[0]) * (b[3] - b[1]) / 5; i++) { x.fillStyle = K.l() < 0.5 ? 'rgba(130,170,200,.2)' : 'rgba(10,20,30,.25)'; x.fillRect(K.z(b[0], b[2]), K.z(b[1], b[3]), 1.3, 1.8); } x.fillStyle = 'rgba(12,16,22,.55)'; for (i = b[1]; i < b[3]; i += 4.2) x.fillRect(b[0], i, b[2] - b[0], 0.28); x.restore();
    e.save(); e.beginPath(); f(e); e.fillStyle = kol || '#5a3818'; e.fill(); if (!kol) { e.clip(); for (i = b[0]; i < b[2]; i += 1.35) for (j = b[1]; j < b[3]; j += 1.9) { e.fillStyle = WIT[Math.floor(K.l() * K.l() * 8)]; e.globalAlpha = K.z(0.55, 1); e.fillRect(i + 0.12, j + 0.12, 1.15, 1.65); } } e.restore();
  }

  function rozeta(x, e, K) { // środek (0, 135,6), promień 15,4: osiem szprych, osiem płatków
    var H = 135.6, i; function zw(c) { c.scale(1 / SZF, 1); } pole(x, SR, function () { zw(x); kolo(x, 0, H, 18.8, '#7a3b2a'); kolo(x, 0, H, 18.2, '#a65a42'); for (i = 0; i < 64; i++) { x.save(); x.translate(0, H); x.rotate(i / 64 * 6.2832); x.fillStyle = i % 2 ? '#974d37' : '#b0664f'; x.fillRect(16.4, -0.7, 1.8, 1.3); x.restore(); } kolo(x, 0, H, 16.9, 'rgba(60,20,14,.55)', 0.45); kolo(x, 0, H, 16.4, BL0); });
    function na(r, a) { return [Math.cos(a) * r, H + Math.sin(a) * r]; }
    function grupa(kol, f) { oba(x, e, SR, function () { zw(x); zw(e); szklo(x, e, K, [0, H - 16, 16, H + 16], function (c) { for (i = 0; i < 8; i++) f(c, i * PI / 4); }, kol, 1); }); }
    grupa('#e8b23a', function (c, a) { var b = a + PI / 8, p = na(2.1, b), q = na(5.2, b - 0.2), r = na(5.2, b + 0.2); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.lineTo(r[0], r[1]); c.closePath(); [-0.2, 0, 0.2].forEach(function (d) { var s = na(d ? 5.4 : 5.9, b + d); c.moveTo(s[0] + 0.85, s[1]); c.arc(s[0], s[1], 0.85, 0, 6.3); }); });
    grupa('#3f7ae0', function (c, a) { [-0.215, 0.215].forEach(function (d) { var p = na(11.1, a + d); lisc(c, p[0], p[1], 2.7, 1.5, a - d * 0.6); }); });
    grupa('#d83a2c', function (c, a) { var p = na(9.1, a); lisc(c, p[0], p[1], 1.5, 0.85, a); var b = a + PI / 8, s = na(12.5, b), t = na(14.3, b - 0.1), u = na(14.3, b + 0.1); c.moveTo(s[0], s[1]); c.lineTo(t[0], t[1]); c.lineTo(u[0], u[1]); c.closePath(); });
    pole(x, SR, function () { zw(x); for (i = 0; i < 8; i++) { x.save(); x.translate(0, H); x.rotate(i * PI / 4); x.strokeStyle = 'rgba(110,98,84,.55)'; x.lineWidth = 0.28; x.beginPath(); x.moveTo(1, 0.5); x.lineTo(6.6, 0.5); x.moveTo(1, -0.5); x.lineTo(6.6, -0.5); x.stroke(); x.restore(); } kolo(x, 0, H, 0.6, '#33424f'); });
  }

  function maluj(x, e, K) {
    var i, j, k; x.fillStyle = '#a05039'; x.fillRect(0, 0, 512, 512); e.fillStyle = '#000'; e.fillRect(0, 0, 512, 512);
    var D = '#e0b880', G = '#b08657';

    /* środek fasady: wielki łuk z wycinanymi ząbkami, rozeta, cztery okienka */
    pole(x, SR, function () {
      cegla(x, K, -1, 40, 82, 176); x.fillStyle = 'rgba(48,20,15,.35)'; x.fillRect(38, 82, 2, 94); wielo(x, [[13.6, 169.6], [34.4, 169.6], [34.4, 149.6]], CI); wielo(x, [[15, 168.9], [33.7, 168.9], [33.7, 151]], BL0); x.beginPath(); lisc(x, 25.4, 165.6, 2.4, 1.2, 0.1); lisc(x, 30.4, 160.6, 2.4, 1.2, 1.45); lisc(x, 30, 165, 2, 1.1, 0.8); x.fillStyle = '#87412f'; x.fill();
      luczek(x, 0, LUK[2] + 0.8, 80, 127, LUK[3] + 0.8, CI); luczek(x, 0, LUK[2] + 0.1, 80, 127, LUK[3] + 0.1, BL0); luczek(x, 0, LUK[2] - 1.6, 80, 127, LUK[3] - 2.2, 'rgba(110,104,100,.3)', 0.4); luczek(x, 0, LUK[0] + 1.2, 80, 127, LUK[1] + 1.6, 'rgba(110,104,100,.24)', 0.35); x.strokeStyle = 'rgba(110,98,84,.3)'; x.lineWidth = 0.25; for (i = 0; i < 9; i++) { x.beginPath(); x.moveTo(LUK[0], 84 + i * 5); x.lineTo(LUK[2], 84 + i * 5); x.stroke(); } for (i = 0; i < 12; i++) { var t = i * 0.115, c = Math.cos(t), s = Math.sin(t); x.beginPath(); x.moveTo(-10 + 37 * c, 127 + 37 * s); x.lineTo(-10 + 46.4 * c, 127 + 48 * s); x.stroke(); }
      x.save(); x.beginPath(); ostry(x, 0, LUK[0], 80, 127, LUK[1]); x.clip(); cegla(x, K, -1, 30, 82, 162); luczek(x, 0, LUK[0], 80, 127, LUK[1], 'rgba(38,14,11,.4)', 2.4);
      x.fillStyle = 'rgba(38,14,11,.22)'; x.fillRect(25, 82, 3, 40); luczek(x, 0, 23.4, 80, 127, 27.6, 'rgba(66,28,21,.7)', 0.5); luczek(x, 0, 21.6, 80, 127, 25.2, 'rgba(66,28,21,.45)', 0.4);
      [14.4, 18.8].forEach(function (u) { luczek(x, u, 1.7, 80, 109, 2.6, '#7b3e2e'); }); [2.8, 8.5].forEach(function (u) { luczek(x, u, 2.6, 96, 112.5, 5, 'rgba(66,28,21,.8)', 0.45); x.fillStyle = '#d9d6cc'; x.fillRect(u - 1.3, 97.6, 2.6, 2.6); kolo(x, u, 111.8, 0.5, BK); }); [[2.8, 118.2], [8.5, 120], [13.8, 114.2], [19.2, 114.2]].forEach(function (p) { kolo(x, p[0], p[1], 0.55, BK); });
      kolo(x, 16.6, 118, 4.2, '#783a2a'); kolo(x, 16.6, 118, 3.6, BL0); x.strokeStyle = '#3d5064'; x.lineWidth = 0.75; for (i = 0; i < 3; i++) { x.beginPath(); x.arc(16.6, 118, 1.7, i * 2.1, i * 2.1 + 1.35); x.stroke(); } kolo(x, 16.6, 118, 0.5, '#33424f'); x.restore();
      /* ząbki: ceglane wcięcia w wewnętrznej krawędzi białej opaski, między nimi białe noski */
      var A = LUK[0] + 0.5, B = LUK[1] + 0.6, R = (A * A + B * B) / (2 * A), t1 = Math.acos((R - A) / R); for (i = 0; i <= 9; i++) { var q = (i + 0.5) / 9.6 * t1, w = i / 9.6 * t1; kolo(x, A - R + (R - 0.9) * Math.cos(w), 127 + (R - 0.9) * Math.sin(w), 1.05, BL0); if (i < 9) { kolo(x, A - R + R * Math.cos(q), 127 + R * Math.sin(q), 2.25, '#6f3425'); kolo(x, A - R - 0.3 + R * Math.cos(q), 126.6 + R * Math.sin(q), 1.75, '#97503b'); } }
    });
    /* noc: najpierw odbicie światła, potem szkło jeszcze raz na wierzch */
    rozeta(x, e, K); swiatlo(x, e, SR, D, '#d2a878'); rozeta(x, e, K);
    oba(x, e, SR, function () { [2.8, 8.5].forEach(function (u, i) { szklo(x, e, K, [u - 1.3, 100, u + 1.3, 111], function (c) { ostry(c, u, 1.25, 100.2, 108.6, 1.9); }); szklo(x, e, K, [u - 1, 112, u + 1, 115], function (c) { c.moveTo(u + 1.05, 114); c.arc(u, 114, 1.05, 0, 6.3); }, i ? '#2c5fd0' : '#d8402a'); }); });

    /* portal */
    pole(x, PO, function () {
      ciosy(x, K, -1, 22, -1, 79, '#f4f0e5', 5.2, 4.2); x.fillStyle = 'rgba(80,84,96,.14)'; x.fillRect(5, 40, 9.7, 18); x.strokeStyle = 'rgba(235,230,220,.7)'; x.lineWidth = 0.45; x.beginPath(); x.moveTo(9, 57.2); x.lineTo(9, 44); x.moveTo(11.8, 57.2); x.lineTo(11.8, 44); x.stroke(); x.fillStyle = BL0; x.fillRect(5, 55.4, 9.7, 2);
      wielo(x, [[-1, 72.4], [0, 72.4], [15.6, 42.4], [-1, 42.4]], BL0); x.strokeStyle = 'rgba(80,70,60,.4)'; x.lineWidth = 0.4; x.beginPath(); x.moveTo(-0.2, 69.6); x.lineTo(13.6, 42.6); x.stroke(); [5, 4.2, 2.9].forEach(function (r, n) { kolo(x, 0, 60, r, n % 2 ? 'rgba(245,240,230,.8)' : 'rgba(90,80,70,.55)', 0.45); }); x.beginPath(); for (i = 0; i < 4; i++) lisc(x, Math.cos(i * PI / 2 + PI / 4) * 1.6, 60 + Math.sin(i * PI / 2 + PI / 4) * 1.6, 1.5, 0.95, i * PI / 2 + PI / 4); x.fillStyle = 'rgba(80,72,66,.7)'; x.fill();
      [[14.3, 21.4, '#e2dbcd'], [13.4, 20.4, '#b3ab9c'], [13, 20, '#f8f5ec'], [11.7, 18.6, '#b3ab9c'], [11.3, 18.1, '#f5f1e7'], [10.1, 16.7, '#b3ab9c'], [9.7, 16.3, '#f8f5ec']].forEach(function (r) { luczek(x, 0, r[0], 33, 33, r[1], r[2]); });
      for (i = 0; i < 4; i++) { var u = 9.1 + i * 1.42; x.fillStyle = '#aaa193'; x.fillRect(u - 0.2, 5, 1.42, 24); x.fillStyle = '#f6f2e8'; x.fillRect(u + 0.05, 5, 0.98, 24); x.fillStyle = '#ddd6c8'; x.fillRect(u - 0.2, 0, 1.42, 5.6); x.fillStyle = 'rgba(70,62,54,.5)'; x.fillRect(u - 0.2, 5.2, 1.42, 0.4); x.fillRect(u - 0.2, 2.2, 1.42, 0.3); } x.fillStyle = '#f1ecdf'; x.fillRect(8.6, 29, 6.1, 4); x.fillStyle = 'rgba(70,62,54,.6)'; x.fillRect(8.6, 28.8, 6.1, 0.4); x.fillRect(8.6, 32.8, 6.1, 0.35); for (i = 0; i < 9; i++) kolo(x, 9 + i * 0.68, 30.8, 0.42, 'rgba(84,76,66,.75)', 0.25);
      /* filar */
      x.fillStyle = 'rgba(60,54,48,.4)'; x.fillRect(14.6, 0, 0.35, 62); x.fillStyle = '#dbd4c6'; x.fillRect(14.7, 0, 7, 5); x.fillStyle = 'rgba(90,98,114,.12)'; x.fillRect(14.7, 28, 7, 4); luczek(x, 17.7, 2, 34, 46, 3.2, 'rgba(92,84,76,.6)', 0.4); luczek(x, 17.7, 1.4, 34.5, 46, 2.2, 'rgba(120,112,102,.4)'); wielo(x, [[14.7, 48.6], [20.8, 48.6], [17.7, 55]], BL0); x.strokeStyle = 'rgba(80,72,64,.6)'; x.beginPath(); x.moveTo(14.7, 48.4); x.lineTo(17.7, 54.8); x.lineTo(20.8, 48.4); x.stroke(); x.fillStyle = BL0; x.fillRect(14.7, 58.6, 7, 1.6); x.fillStyle = 'rgba(70,62,54,.5)'; x.fillRect(14.7, 58.2, 7, 0.4);
      /* wnętrze: dębowe drzwi, kuta rozeta, kamienne ząbki */
      x.fillStyle = '#f1ecdf'; x.fillRect(-1, 31, 9.7, 18); x.fillStyle = '#1d1512'; x.fillRect(-1, 31, 9.2, 5); wielo(x, [[-1, 34], [7.6, 34], [5.2, 41], [2.4, 44.6], [-1, 46]], '#1d1512'); [[0, 46, 1.9], [3.5, 43.2, 2], [6, 38.6, 2], [7, 34.2, 1.6]].forEach(function (p) { kolo(x, p[0], p[1], p[2], '#1d1512'); });
      x.fillStyle = '#4a2f20'; x.fillRect(-1, -1, 9.7, 31); for (i = 0; i < 6; i++) { x.fillStyle = 'rgba(20,10,6,.55)'; x.fillRect(0.2 + i * 1.45, 0, 0.22, 30); x.fillStyle = 'rgba(150,104,70,.18)'; x.fillRect(0.5 + i * 1.45, 0, 0.3, 30); } x.fillStyle = 'rgba(14,8,6,.9)'; x.fillRect(-0.2, 0, 0.45, 30); [[1.2, 3, 5.8, 11], [1.2, 16.5, 5.8, 10]].forEach(function (p) { x.strokeStyle = 'rgba(18,10,6,.8)'; x.lineWidth = 0.4; x.strokeRect(p[0], p[1], p[2], p[3]); }); luczek(x, 4.1, 2.3, 17.5, 23, 3, 'rgba(160,116,80,.35)', 0.35); x.fillStyle = '#17110e'; [5, 14.6, 27.4].forEach(function (h) { x.fillRect(3, h, 5.6, 0.7); }); kolo(x, 1, 14, 0.45, '#b99a52'); x.fillStyle = '#2b1d15'; x.fillRect(-1, 29.4, 9.7, 1.6);
      x.strokeStyle = '#a8925a'; x.lineWidth = 0.34; for (i = 0; i < 12; i++) { x.save(); x.translate(0, 37.4); x.rotate(i / 12 * 6.2832); x.beginPath(); x.moveTo(1, 0); x.quadraticCurveTo(3, 1.4, 5.6, 0); x.quadraticCurveTo(3, -1.4, 1, 0); x.stroke(); x.restore(); } kolo(x, 0, 37.4, 0.9, '#a8925a', 0.35); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(7.8, 0, 0.9, 34);
    }); swiatlo(x, e, PO, D, G); oba(x, e, PO, function () { var g = e.createRadialGradient(0, 37, 0.5, 0, 37, 8); g.addColorStop(0, 'rgba(255,190,90,.75)'); g.addColorStop(1, 'rgba(190,96,30,.25)'); e.beginPath(); e.moveTo(0, 31); e.lineTo(7.4, 31); e.lineTo(6.6, 39); e.lineTo(3.4, 44.8); e.lineTo(0, 47.4); e.closePath(); e.fillStyle = g; e.fill(); });

    /* szczyt: schodkowe blendy, białe trójliście, maswerk pod wierzchołkiem */
    pole(x, SZ, function () {
      cegla(x, K, -1, 40, 196, 276); [[3, 238, 1.9], [9.4, 243, 2.5], [15.4, 233, 2.4], [21.4, 223, 2.4], [27.3, 212, 2.2]].forEach(function (p, n) { luczek(x, p[0], p[2], 198, p[1], 3, 'rgba(80,33,24,.4)'); if (n < 4) luczek(x, p[0], n ? 0.6 : 0.95, n ? 203 : 200, n ? 208 + (n === 1 ? 14 : 0) : 236, 1.6, n ? 'rgba(44,18,13,.75)' : '#24110d'); });
      [0, 6.1, 12.4, 18.4, 24.4, 30].forEach(function (u, n) { var g = [246, 250, 240, 230, 219, 209][n]; x.fillStyle = '#be6c52'; x.fillRect(u - 0.55, 198, 1.1, g - 198); x.fillStyle = 'rgba(60,18,12,.5)'; x.fillRect(u + 0.55, 198, 0.35, g - 198); }); [[9.4, 247.8], [15.4, 237.6], [21.4, 227.4]].forEach(function (p) { trojlist(x, p[0], p[1], 1.8); });
      x.strokeStyle = BL0; x.lineWidth = 2; x.beginPath(); x.moveTo(24.6, 214.6); x.quadraticCurveTo(25.6, 219, 27.6, 220.4); x.quadraticCurveTo(29.6, 219, 30.6, 214.6); x.stroke(); x.fillStyle = BK; x.fillRect(23.7, 209.8, 2, 2.6); luczek(x, 0, 6.4, 250, 254.6, 11, BL0); luczek(x, 0, 4.5, 249, 253.8, 7.8, '#89432f'); x.fillStyle = BK; x.fillRect(-0.8, 249.6, 1.6, 7); x.lineWidth = 1.5; x.strokeStyle = BL0; x.beginPath(); x.moveTo(0, 254.6); x.lineTo(4.6, 260); x.moveTo(5.3, 251); x.lineTo(5.3, 254); x.stroke(); kolo(x, 0, 261, 1.9, BK); trojlistK(x, 0, 261.2, 1.25, '#6b3223'); for (i = 0; i < 7; i++) kolo(x, 3 + i * 6.05 - (i ? 0.4 : 0), 199.4, 0.5, BK);
    }); swiatlo(x, e, SZ, '#f0c48c', '#b0845a');

    /* górne piętro wieży */
    pole(x, WG, function () {
      cegla(x, K, -1, 32, 232, 315, CEN, '#a8705f'); x.fillStyle = 'rgba(60,20,16,.45)'; x.fillRect(17.2, 233, 0.6, 81); x.fillStyle = 'rgba(255,220,200,.12)'; x.fillRect(17.8, 233, 0.6, 81); luczek(x, 0, 11.3, 233, 270, 22.6, 'rgba(90,32,24,.6)'); luczek(x, 0, 10.3, 233, 270, 21.4, '#8a4c3d');
      luczek(x, 24.4, 3.3, 235, 291, 4.6, 'rgba(70,30,24,.6)'); luczek(x, 24.4, 3.1, 235, 291, 4.3, BL0); luczek(x, 24.4, 1.7, 234, 290.4, 2.6, '#9e5a49'); x.fillStyle = 'rgba(70,60,54,.4)'; for (i = 0; i < 14; i++) x.fillRect(21.4, 238 + i * 4, 6, 0.25);
      x.fillStyle = 'rgba(80,28,20,.7)'; x.fillRect(-1, 298, 33, 0.9); x.fillStyle = 'rgba(255,225,205,.25)'; x.fillRect(-1, 299, 33, 0.7); [0, 10, 24.4].forEach(function (u, n) { [[0.5, 'rgba(70,26,18,.7)'], [0, n ? '#f5efdc' : '#dcd9d0']].forEach(function (p) { var g = p[0]; x.beginPath(); x.moveTo(u - 3.5 - g, 309.4 + g); x.lineTo(u + 3.5 + g, 309.4 + g); x.lineTo(u + 3.4 + g, 306); x.quadraticCurveTo(u + 3 + g, 303, u, 301.6 - g); x.quadraticCurveTo(u - 3 - g, 303, u - 3.4 - g, 306); x.closePath(); x.fillStyle = p[1]; x.fill(); }); x.strokeStyle = 'rgba(120,110,90,.5)'; x.lineWidth = 0.3; x.beginPath(); x.moveTo(u - 2.6, 308.6); x.lineTo(u + 2.6, 308.6); x.lineTo(u + 2.4, 305.6); x.quadraticCurveTo(u + 1.8, 303.6, u, 302.6); x.quadraticCurveTo(u - 1.8, 303.6, u - 2.4, 305.6); x.closePath(); x.stroke(); }); x.fillStyle = 'rgba(40,14,12,.5)'; x.fillRect(-1, 311.4, 33, 3);
      x.save(); x.beginPath(); ostry(x, 0, 9.1, 235, 270, 20); x.clip(); var g = x.createLinearGradient(0, 290, 0, 235); g.addColorStop(0, '#16283c'); g.addColorStop(0.55, '#1c3650'); g.addColorStop(1, '#27435e'); x.fillStyle = g; x.fillRect(-1, 234, 12, 58); luczek(x, 0.6, 6.6, 234, 256, 13.6, '#b4d2ea'); x.fillStyle = 'rgba(14,22,32,.9)'; [0, 3.1, 6.2].forEach(function (u) { x.fillRect(u - 0.18, 234, u ? 0.36 : 0.6, 57); }); for (i = 0; i < 16; i++) x.fillRect(-1, 236 + i * 3.6, 11, i % 4 === 3 ? 0.6 : 0.3); x.restore(); luczek(x, 0, 9.1, 235, 270, 20, '#1a1c22', 0.5); x.fillStyle = '#c9c4b8'; x.fillRect(-1, 233, 11, 2);
    }); swiatlo(x, e, WG, '#d6a274', '#80603f'); oba(x, e, WG, function () { var g = e.createLinearGradient(0, 290, 0, 235); g.addColorStop(0, '#20160c'); g.addColorStop(1, '#a86a28'); luczek(e, 0, 8.9, 235, 270, 19.6, g); e.fillStyle = 'rgba(10,6,4,.8)'; [0, 3.1, 6.2].forEach(function (u) { e.fillRect(u - 0.2, 234, 0.5, 57); }); for (i = 0; i < 16; i++) e.fillRect(-1, 236 + i * 3.6, 11, 0.5); });

    okna(x, e, K, D, G); drobne(x, e, K, D, G);
  }
  function trojlistK(x, u, h, r, k) { [PI / 2, PI * 1.17, PI * 1.83].forEach(function (a) { kolo(x, u + Math.cos(a) * r * 0.8, h + Math.sin(a) * r * 0.8, r * 0.7, k); }); }
  function trojlist(x, u, h, r) { kolo(x, u, h, r * 1.25, '#793828'); [[PI / 2, 0], [PI * 1.17, 0], [PI * 1.83, 0]].forEach(function (a) { x.beginPath(); lisc(x, u + Math.cos(a[0]) * r * 0.95, h + Math.sin(a[0]) * r * 0.95, r * 0.75, r * 0.42, a[0]); x.fillStyle = '#f2ecdf'; x.fill(); }); }

  function okna(x, e, K, D, G) {
    var i;
    /* cztery światła, wirująca rozetka w ostrołuku */
    function rama4() { cegla(x, K, -11, 11, -1, 60); luczek(x, 0, 10.4, -2, 41.93, 17.1, '#8a4634'); luczek(x, 0, 9.8, -2, 41.93, 16.4, CI); luczek(x, 0, 9.5, -2, 41.93, 16, BL0); luczek(x, 0, 8.3, -2, 41.93, 14.4, 'rgba(110,98,84,.3)', 0.3); }
    function szyby4() {
      [-6, -2, 2, 6].forEach(function (u) { szklo(x, e, K, [u - 1.45, 0, u + 1.45, 34], function (c) { ostry(c, u, 1.18, -1, 30.4, 2); }); }); [-6, -2, 2, 6].forEach(function (u) { szklo(x, e, K, [u - 1, 33, u + 1, 37], function (c) { lisc(c, u, 34.8, 1.3, 0.8, PI / 2); lisc(c, u, 34.4, 1, 0.55, 0); }, '#e0a02c'); });
      szklo(x, e, K, [-8, 34, 8, 44], function (c) { [[-4, 38.4, 1.5, 0.9, PI / 2], [4, 38.4, 1.5, 0.9, PI / 2], [-6.4, 39.4, 2.4, 0.9, 1.1], [6.4, 39.4, 2.4, 0.9, 2.04], [-1.7, 39.4, 2.4, 0.9, 2.1], [1.7, 39.4, 2.4, 0.9, 1.04]].forEach(function (p) { lisc(c, p[0], p[1], p[2], p[3], p[4]); }); }, '#3468d8'); szklo(x, e, K, [-8, 38, 8, 56], function (c) { [-1, 1].forEach(function (s) { c.moveTo(s * 6.2 + 0.9, 43); c.arc(s * 6.2, 43, 0.9, 0, 6.3); }); c.moveTo(0.9, 53.8); lisc(c, 0, 54, 0.9, 0.7, PI / 2); }, '#d8402a');
      szklo(x, e, K, [-6, 41, 6, 53], function (c) { for (i = 0; i < 6; i++) { var a = i * PI / 3 + 0.3; c.save(); c.translate(0, 46.8); c.scale(0.92, 0.92); c.rotate(a); c.moveTo(4.6, -0.6); c.quadraticCurveTo(4.6, 2.6, 1.6, 2.8); c.quadraticCurveTo(3.2, 1.6, 2.9, -0.4); c.quadraticCurveTo(3.8, -1.6, 4.6, -0.6); c.restore(); } c.moveTo(0.9, 46.8); c.arc(0, 46.8, 0.9, 0, 6.3); }, '#f0a828');
      pole(x, O4, function () { x.strokeStyle = 'rgba(110,98,84,.6)'; x.lineWidth = 0.28; [-4, 0, 4].forEach(function (u) { x.beginPath(); x.moveTo(u + 0.45, 0); x.lineTo(u + 0.45, 34); x.stroke(); }); kolo(x, 0, 46.8, 5.3, 'rgba(110,98,84,.5)', 0.3); });
    }
    pole(x, O4, rama4); oba(x, e, O4, szyby4); swiatlo(x, e, O4, D, G); oba(x, e, O4, szyby4);
    /* trzy światła (połowa okna), koło z trójliściem */
    function rama3() { cegla(x, K, -1, 11, -1, 49); luczek(x, 0, 10.4, -2, 30.93, 17.1, '#8a4634'); luczek(x, 0, 9.8, -2, 30.93, 16.4, CI); luczek(x, 0, 9.5, -2, 30.93, 16, BL0); luczek(x, 0, 8.3, -2, 30.93, 14.4, 'rgba(110,98,84,.3)', 0.3); }
    function szyby3() {
      [[0, 1.85], [5.3, 1.8]].forEach(function (p) { szklo(x, e, K, [p[0] - 2.1, 0, p[0] + 2.1, 31], function (c) { ostry(c, p[0], p[1], -1, 27, 2.8); }); }); szklo(x, e, K, [-3, 34, 3, 42], function (c) { for (i = 0; i < 3; i++) { var a = PI / 2 + i * 2.094; c.moveTo(Math.cos(a) * 1.7 + 1.45, 37.4 + Math.sin(a) * 1.7); c.arc(Math.cos(a) * 1.7, 37.4 + Math.sin(a) * 1.7, 1.45, 0, 6.3); } }, '#f0a828'); szklo(x, e, K, [2, 29, 8, 40], function (c) { lisc(c, 5.2, 33.2, 2, 1.1, 1.9); lisc(c, 2.7, 31.8, 1.4, 0.7, 1.1); }, '#3468d8'); szklo(x, e, K, [-1, 41, 3, 45], function (c) { lisc(c, 0, 42.6, 1.2, 0.8, PI / 2); }, '#d8402a');
      pole(x, O3, function () { kolo(x, 0, 37.4, 3.9, 'rgba(110,98,84,.55)', 0.3); });
    }
    pole(x, O3, rama3); oba(x, e, O3, szyby3); swiatlo(x, e, O3, D, G); oba(x, e, O3, szyby3);
    /* okno dzwonnicy z żaluzjami */
    pole(x, BZ, function () { cegla(x, K, -5, 5, -1, 28); luczek(x, 0, 4, -2, 19.4, 6.9, '#7a3b2a', 0.5); luczek(x, 0, 3.7, -2, 19.2, 6.4, BL0); luczek(x, 0, 2.5, -2, 19.2, 4.5, '#17161a'); x.save(); x.beginPath(); ostry(x, 0, 2.6, -2, 19.2, 4.7); x.clip(); for (i = 0; i < 14; i++) { x.fillStyle = '#3b3a41'; x.fillRect(-3, i * 1.75 + 0.4, 6, 0.5); } x.restore(); x.fillStyle = BK; x.fillRect(-4.2, -1, 8.4, 1.8); }); swiatlo(x, e, BZ, D, G);
  }

  function drobne(x, e, K, D, G) {
    var i, j;
    pole(x, BA, function () { // balustrada z krzyżowymi czteroliśćmi
      x.fillStyle = BL0; x.fillRect(-1, -1, 40, 14); for (i = 0; i < 5; i++) { var c = i * 7.5 + 3.75; x.fillStyle = 'rgba(90,80,70,.3)'; x.fillRect(i * 7.5 - 0.2, 1.6, 0.4, 8.2); x.beginPath(); [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (d) { lisc(x, c + d[0] * 1.4, 5.7 + d[1] * 1.7, 1.75, 1.15, Math.atan2(d[1] * 1.7, d[0] * 1.4)); }); x.fillStyle = '#6a2c20'; x.fill(); }
      x.fillStyle = '#ffffff'; x.fillRect(-1, 10.2, 40, 2); x.fillStyle = 'rgba(80,70,60,.4)'; x.fillRect(-1, 9.9, 40, 0.35); x.fillRect(-1, 1.2, 40, 0.35); for (i = 0; i < 40; i++) { x.fillStyle = K.ton(0.07); x.fillRect(K.z(0, 37), K.z(0, 11), K.z(0.6, 3), K.z(0.4, 1.4)); }
    }); swiatlo(x, e, BA, D, '#e8c08a');
    pole(x, FR, function () { // fryz arkadkowy
      cegla(x, K, -1, 45, -1, 13); for (i = 0; i < 6; i++) { var c = (i + 0.5) * 7.22; luczek(x, c, 2.7, -1, 6, 3.4, 'rgba(78,31,22,.6)'); trojlist(x, c, 8.3, 1.75); x.fillStyle = '#bb684e'; x.fillRect(c - 3.61 - 0.55, 3.2, 1.1, 5.4); x.fillStyle = BK; x.fillRect(c - 3.61 - 0.55, 2.2, 1.1, 1.1); } x.fillStyle = 'rgba(38,14,11,.45)'; x.fillRect(-1, 11.4, 45, 1.6);
    }); swiatlo(x, e, FR, G, D);
    pole(x, GZ, function () { ciosy(x, K, -1, 45, -1, 7, '#f8f5ec', 7.2, 9); x.fillStyle = 'rgba(60,54,48,.5)'; x.fillRect(-1, 2, 45, 0.5); x.fillRect(-1, 4.1, 45, 0.35); x.fillStyle = 'rgba(255,252,244,.6)'; x.fillRect(-1, 5, 45, 0.7); x.fillStyle = 'rgba(60,54,48,.35)'; x.fillRect(-1, 0, 45, 1.2); }); swiatlo(x, e, GZ, D, D);
    pole(x, WI, function () { cegla(x, K, -6, 6, -1, 21); luczek(x, 0, 3.5, 0, 11.6, 4.6, 'rgba(66,28,21,.7)'); luczek(x, 0, 3.1, 0.4, 11.4, 4.2, BL0); luczek(x, 0, 1.7, 1.4, 10.8, 2.6, '#ddd7ca'); wielo(x, [[-6, 9.6], [-6, 15.2], [0, 21], [6, 15.2], [6, 9.6], [0, 15.6]], CI); wielo(x, [[-6, 10.4], [-6, 15.4], [0, 21], [6, 15.4], [6, 10.4], [0, 16.2]], BL0); }); swiatlo(x, e, WI, D, D);
    pole(x, CE, function () { cegla(x, K, -1, 45, -1, 64); for (i = 0; i < 26; i++) { x.fillStyle = K.l() < 0.6 ? 'rgba(50,16,12,.1)' : 'rgba(255,214,190,.07)'; x.fillRect(K.z(-4, 40), K.z(0, 60), K.z(4, 16), K.z(1.4, 6)); } }); swiatlo(x, e, CE, '#ffcf94', '#5a4030', '#8a8078');
    pole(x, ST, function () { ciosy(x, K, -1, 11, -1, 64, '#f7f3ea', 6.4, 5.4); }); swiatlo(x, e, ST, D, '#8a6a48');
    /* jałowiec i murek: długość biegnie w pionie wycinka */
    x.fillStyle = '#35602c'; x.fillRect(483, 327, 29, 92); for (i = 0; i < 310; i++) { x.fillStyle = ['rgba(24,50,22,.55)', 'rgba(110,158,66,.6)', 'rgba(150,190,88,.45)', 'rgba(70,116,48,.6)'][i % 4]; x.beginPath(); x.ellipse(K.z(484, 511), K.z(329, 416), K.z(1, 2.2), K.z(0.6, 1.2), K.z(0, 3), 0, 6.3); x.fill(); }
    pole(x, MU, function () { x.fillStyle = '#5d5040'; x.fillRect(-1, -1, 11, 30); for (i = 0; i < 3; i++) for (j = -K.z(0, 3); j < 28;) { var d = K.z(2.6, 5.6); x.fillStyle = ['#a8947a', '#97836a', '#b3a28a', '#8a765f', '#9f8c75', '#7f7060'][Math.floor(K.l() * 6)]; x.fillRect(i * 2.72 + 0.2, j, 2.36 + K.z(-0.15, 0.1), d - 0.42); x.fillStyle = 'rgba(255,240,214,.16)'; x.fillRect(i * 2.72 + 1.7, j + 0.2, 0.7, d - 0.9); x.fillStyle = 'rgba(30,22,14,.18)'; x.fillRect(i * 2.72 + 0.2, j, 0.6, d - 0.42); j += d; } });
    /* okno plebanii: białe ramy, w nocy ciepłe światło */
    pole(x, OK, function () { x.fillStyle = '#e9e2d0'; x.fillRect(-1, -1, 14, 23); x.fillStyle = 'rgba(80,66,50,.35)'; x.fillRect(0.9, 1.5, 10.2, 18.2); x.fillStyle = '#f7f5ee'; x.fillRect(1.3, 1.9, 9.4, 17.4); [[2, 2.7], [6.5, 2.7]].forEach(function (p) { [[0, 9.4], [10.2, 5.6]].forEach(function (q) { var g = x.createLinearGradient(0, p[1] + q[0] + q[1], 0, p[1] + q[0]); g.addColorStop(0, '#5f7f98'); g.addColorStop(1, '#2c4256'); x.fillStyle = g; x.fillRect(p[0], p[1] + q[0], 3.6, q[1]); x.fillStyle = 'rgba(244,240,230,.35)'; x.fillRect(p[0], p[1] + q[0], 1.1, q[1]); }); }); x.fillStyle = '#d2c8b2'; x.fillRect(0, 0, 12, 1.5); });
    oba(x, e, OK, function () { [[2, 2.7], [6.5, 2.7]].forEach(function (p) { e.fillStyle = '#d89a48'; e.fillRect(p[0], p[1], 3.6, 9.4); e.fillRect(p[0], p[1] + 10.2, 3.6, 5.6); }); });
    /* gablota: napis biegnie w górę wycinka */
    x.save(); x.translate(TB.x, TB.y + TB.h); x.rotate(-PI / 2); x.fillStyle = '#4a342a'; x.fillRect(-1, -1, 100, 46); x.fillStyle = '#efe9da'; x.fillRect(2, 11, 94, 31); x.fillStyle = '#f4ead0'; x.font = 'bold 8px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('MSZE ŚWIĘTE', 49, 6.4); [[5, 14, 26, 25], [35, 14, 27, 12], [35, 28, 27, 11], [66, 14, 27, 25]].forEach(function (p, n) { x.fillStyle = ['#ffffff', '#f7e8b0', '#ffffff', '#dfeaf4'][n]; x.fillRect(p[0], p[1], p[2], p[3]); x.fillStyle = '#6a6a72'; for (i = 2; i < p[3] - 2; i += 2.6) x.fillRect(p[0] + 2, p[1] + i, p[2] * K.z(0.5, 0.85), 1); }); x.restore();
    e.drawImage(x.canvas, m.px + TB.x, m.py + TB.y, TB.w, TB.h, TB.x, TB.y, TB.w, TB.h); e.fillStyle = 'rgba(0,0,0,.45)'; e.fillRect(TB.x, TB.y, TB.w, TB.h);
    /* tablica przy ulicy (taka naprawdę stoi po prawej stronie placu) */
    x.save(); x.translate(TN.x, TN.y); x.fillStyle = '#6a1f2c'; x.fillRect(-1, -1, TN.w + 2, TN.h + 2); x.fillStyle = '#f6f4ee'; x.fillRect(2, 2, TN.w - 4, TN.h - 4); x.textAlign = 'center'; x.textBaseline = 'middle'; [['ARCHIKATEDRA', 11.5, 16, '#7a1c28', 114], ['ŚWIĘTEJ RODZINY', 26.5, 14, '#7a1c28', 118], ['· CZĘSTOCHOWA ·', 40, 11, '#33363d', 100]].forEach(function (t) { x.font = 'bold ' + t[2] + 'px Arial, sans-serif'; x.fillStyle = t[3]; x.fillText(t[0], TN.w / 2, t[1], t[4]); }); x.restore();
    e.drawImage(x.canvas, m.px + TN.x, m.py + TN.y, TN.w, TN.h, TN.x, TN.y, TN.w, TN.h); e.fillStyle = 'rgba(0,0,0,.62)'; e.fillRect(TN.x, TN.y, TN.w, TN.h);
    x.fillStyle = '#ffffff'; x.fillRect(ZL.x - 1, ZL.y - 1, 18, 18); e.fillStyle = '#c8923c'; e.fillRect(ZL.x - 1, ZL.y - 1, 18, 18);
    /* patyna: pionowe rąbki, zacieki */
    pole(x, CU, function () { x.fillStyle = '#93c9b1'; x.fillRect(-1, -1, 46, 98); for (i = 0; i < 90; i++) { x.fillStyle = K.l() < 0.55 ? 'rgba(52,110,88,' + K.z(0.03, 0.12).toFixed(2) + ')' : 'rgba(214,240,226,' + K.z(0.04, 0.14).toFixed(2) + ')'; x.fillRect(Math.floor(K.z(0, 8)) * 5.42, K.z(-4, 90), 5.42, K.z(6, 30)); } for (i = 0; i < 26; i++) { x.fillStyle = 'rgba(48,88,70,.16)'; x.fillRect(K.z(0, 43), K.z(0, 60), K.z(0.5, 1.4), K.z(10, 40)); } for (i = 0; i < 9; i++) { x.fillStyle = 'rgba(30,72,56,.6)'; x.fillRect(i * 5.42 - 0.3, -1, 0.5, 98); x.fillStyle = 'rgba(226,250,238,.6)'; x.fillRect(i * 5.42 + 0.2, -1, 0.45, 98); for (j = 0; j < 7; j++) { x.fillStyle = 'rgba(34,78,62,.38)'; x.fillRect(i * 5.42, j * 15 + (i % 3) * 5, 5.42, 0.4); } } }); swiatlo(x, e, CU, '#4a4030', '#120e0a');
    /* sygnaturka: okładzina, pas czteroliści, żaluzje, arkadki */
    pole(x, SY, function () {
      x.fillStyle = '#7fb39c'; x.fillRect(-5, 249, 10, 80); x.fillStyle = 'rgba(30,60,48,.4)'; for (i = 0; i < 7; i++) x.fillRect(-5, 252 + i * 4, 10, 0.5); x.fillStyle = '#98cbb3'; x.fillRect(-5, 280.5, 10, 9.6); x.beginPath(); [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (d) { lisc(x, d[0] * 1.2, 285.3 + d[1] * 1.6, 1.6, 1.2, Math.atan2(d[1] * 1.6, d[0] * 1.2)); }); x.fillStyle = '#26352f'; x.fill();
      x.fillStyle = '#1d2724'; x.fillRect(-5, 291, 10, 21.4); for (i = 0; i < 12; i++) { x.fillStyle = '#48675b'; x.fillRect(-3.1, 292 + i * 1.72, 6.2, 0.5); } x.fillStyle = '#5d8474'; x.fillRect(-4.4, 291, 1.2, 37); x.fillRect(3.2, 291, 1.2, 37); x.fillRect(-5, 311.4, 10, 2.2); x.fillStyle = '#8fc5ad'; x.fillRect(-5, 313.4, 10, 15); x.fillStyle = '#16211d'; x.fillRect(-2.5, 313.8, 5, 5.4); [[-1.3, 319.4], [1.3, 319.4], [0, 321.8]].forEach(function (p) { kolo(x, p[0], p[1], 1.55, '#16211d'); });
    }); swiatlo(x, e, SY, '#6a4a2a', '#c08a4c'); oba(x, e, SY, function () { e.fillStyle = 'rgba(255,190,100,.8)'; e.fillRect(-2.2, 314, 4.4, 5); kolo(e, 0, 321, 1.5, 'rgba(255,190,100,.6)'); });
    /* hełm: grafitowa blacha w poziomych pasach */
    pole(x, HE, function () { x.fillStyle = '#2b3138'; x.fillRect(-17, -1, 34, 192); for (i = 0; i < 48; i++) { x.fillStyle = 'rgba(' + (K.l() < 0.5 ? '10,13,17,' : '118,132,140,') + K.z(0.03, 0.12).toFixed(2) + ')'; x.fillRect(-17, i * 4, 34, 4); x.fillStyle = 'rgba(12,14,22,.4)'; x.fillRect(-17, i * 4, 34, 0.9); x.fillStyle = 'rgba(150,166,176,.14)'; x.fillRect(-17, i * 4 + 1, 34, 0.7); } }); swiatlo(x, e, HE, '#c89c6c', '#1c1814');
    /* nisze przy głównym portalu: blenda, medalion, szczycik */
    pole(x, NI, function () { cegla(x, K, -8, 8, 9, 64); luczek(x, 0, 3.4, 15, 31.6, 5.4, 'rgba(66,28,21,.7)'); luczek(x, 0, 3, 15.6, 31.6, 4.9, BL0); luczek(x, 0, 1.9, 16.4, 31.4, 3.4, '#904d39'); kolo(x, 0, 31.4, 0.8, '#5b7896'); wielo(x, [[-3.8, 13], [3.8, 13], [3, 16.8], [-3, 16.8]], BL0); trojlistK(x, 0, 38.8, 0.8, BK); kolo(x, 0, 43.6, 2.7, '#783a2a'); kolo(x, 0, 43.6, 2.1, '#e8e4da'); kolo(x, 0, 43.6, 1.1, '#5f86ad'); x.strokeStyle = BL0; x.lineWidth = 1.9; x.beginPath(); x.moveTo(-5.8, 41.6); x.lineTo(0, 56.6); x.lineTo(5.8, 41.6); x.stroke(); for (i = 0; i < 5; i++) [-1, 1].forEach(function (s) { kolo(x, s * (6.2 - i * 1.15), 43 + i * 2.9, 0.7, BL0); }); x.fillStyle = BL0; x.fillRect(-0.6, 56, 1.2, 7); kolo(x, 0, 59.4, 1.4, BL0); }); swiatlo(x, e, NI, '#fdce92', '#6f533d');
  }

  /* ---------- kolizje: bryły równoległe do osi, skosy z kilku kawałków ---------- */
  function plan(B) {
    function mu(a, b, c, d, h) { B.mur(X0 + a, CY + c, b - a, d - c, h); } function dwa(a, b, c, d, h) { mu(a, b, c, d, h); mu(a, b, -d, -c, h); } function fas(a, b, c, d, h) { dwa(a, b, c * SZF, d * SZF, h); } // c, d = odległości od osi kościoła, po obu stronach
    mu(-60, 0, -104 * SZF, 104 * SZF, PR); mu(0, 62, -38.7 * SZF, 38.7 * SZF, 192); mu(62, 552, -42, 42, 236); // schody, środek fasady, nawa z prezbiterium
    fas(0, 62, 38.7, 97, 316); fas(14, 44, 54, 84, 430); fas(0, 9.3, 97, 118, 60); fas(19.4, 56.6, 97, 110, 193); fas(24.5, 51.5, 110, 116, 193); fas(29, 47, 116, 120.6, 193); // wieże, hełmy, wieżyczki schodów
    dwa(62, 330, 42, 85, 96); NB.slice(0, 6).forEach(function (u) { dwa(u - 4.2, u + 4.2, 85, 101, 80); }); // nawy boczne z filarami
    dwa(330, 421.5, 42, 140, 200); [-41, 41].forEach(function (d) { dwa(TC + d - 4.8, TC + d + 4.8, 140, 153.4, 70); }); [-26.4, 26.4].forEach(function (d) { dwa(TC + d - 2.8, TC + d + 2.8, 140, 148.4, 60); }); dwa(316.6, 330, 129.8, 139.4, 70); dwa(421.5, 434.9, 129.8, 139.4, 70); dwa(TC - 15.9, TC + 15.9, 140, 148.4, 60); // transept
    dwa(421.5, 466, 42, 96, 96); dwa(421.8, 430.2, 96, 112, 80); dwa(462, 474, 96, 104, 80); dwa(465.5, 477, 104, 111, 80); [[466, 476, 91], [476, 486, 82], [486, 496, 73], [496, 507, 63]].forEach(function (k) { dwa(k[0], k[1], 42, k[2], 96); }); dwa(507, 512.5, 42, 63, 70); // kaplice
    mu(552, 562, -34, 34, 215); mu(562, 576, -22, 22, 215); mu(421.5, 459, 96, 127, 27); mu(576, 601, -40, 40, 40); dwa(552, 576, 22, 70, 34); dwa(576, 584, 40, 62, 34); dwa(584, 593, 40, 53, 34); // absyda, przybudówka, zakrystia
    /* teren */
    [PLB, KUR].forEach(function (p) { B.mur(p.x, p.y, p.w, p.h, p.z + 15); B.mur(p.x + p.w - (p.d + 0.5) * p.w / p.n - 11, p.y - 14, 22, 14, 28); }); MURY.forEach(function (p) { B.mur(p[0], PY - 2.6, p[1] - p[0], 5.2, 24); }); PLOT.forEach(function (z) { B.mur(z[0] - (z[0] === z[2] ? 2.4 : 0), z[1] - (z[0] === z[2] ? 0 : 2.4), z[2] - z[0] || 4.8, z[3] - z[1] || 4.8, 24); });
    [[10896, 3772, 11912, 4198], [11640, 4198, 11692, 4324]].forEach(function (r) { B.bruk(r[0], r[1], r[2], r[3]); });
    B.bezLamp(10870, 3980, 10890, 4020); LAM.forEach(function (x) { B.lampa(x, LY[0], PI / 2, 10.8); B.lampa(x, LY[1], -PI / 2, 10.8); }); // uliczna latarnia zasłaniałaby fasadę
    SLUPY.forEach(function (w) { w.forEach(function (s) { B.slup(s[0], s[1]); }); }); MASZT.forEach(function (v) { B.slup(11196, CY - v); B.slup(11196, CY + v); }); B.pien(KRZ[0], KRZ[1]); B.mur(TAB[0] - 1.5, TAB[1] - 17, 3, 34, 32); B.mur(TAN[0] - 1.6, TAN[1] - 32, 4.4, 64, 42);
    /* wysokie drzewa po obu stronach placu i wzdłuż nawy, niższe przy domach */
    [[10926, 3748, 29, 112], [11004, 3745, 27, 104], [11082, 3748, 30, 120], [11164, 3746, 28, 110], [11256, 3748, 27, 102], [11342, 3748, 27, 108], [11430, 3749, 29, 114], [11514, 3748, 26, 102], [11600, 3747, 24, 94], [11712, 3748, 27, 104], [11798, 3750, 29, 114], [11880, 3753, 24, 92],
      [10930, 4256, 28, 108], [11006, 4262, 30, 118], [11086, 4254, 27, 106], [11166, 4262, 30, 120], [11250, 4256, 28, 110], [11312, 4290, 20, 82], [11548, 4266, 26, 100], [11608, 4254, 22, 86]].forEach(function (d) { B.drzewo(d[0], d[1], d[2], 'lisc', d[3]); });
    for (var i = 0; i < 4; i++) { B.auto(11030, 3811.5 + i * 27, i === 2 ? PI : 0); B.auto(11030, 4085.5 + i * 27, i === 1 ? PI : 0); if (i < 3) B.auto(11096 + i * 27, 4172, i === 1 ? PI / 2 : -PI / 2); }
    function lawka(x, y, a) { B.grat(x + (a - (7 * x + y) % 6 + 6) % 6 / 7, y, 'lawka'); } // kąt ławki wynika z jej miejsca
    [11000, 11083].forEach(function (x) { lawka(x, 3764, PI / 2); lawka(x, 4208, 1.5 * PI); }); lawka(11268, 4210, 1.5 * PI); lawka(11720, 3768, PI / 2); lawka(11164, 3782, PI / 2); [[11140, 3764], [11144, 4210], [11700, 4204]].forEach(function (k) { B.grat(k[0], k[1], 'kosz'); }); DONICE.forEach(function (d) { B.pien(d[0], d[1]); });
  }
  function rysuj(R) {
    T = m.T; KSZ = SZF; [-1, 1].forEach(wieza); srodek(); schody(); KSZ = 1; [-1, 1].forEach(function (s) { nawa(s); ramie(s); wschod(s); }); sygnaturka(); otoczenie(R);
  }

  m = Czestochowa.dodaj({ id: 'katedra', nazwa: 'Archikatedra Świętej Rodziny', pola: 1, widok: { x: X0 - 190, y: CY, r: 80 }, plan: plan, maluj: maluj, rysuj: rysuj });
})();
