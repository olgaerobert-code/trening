// Symulacja miasta bez grafiki: boty rozgrywają rundę, a test pilnuje zasad.   node gra/narzedzia/test-miasto.mjs [ile graczy] [sekundy]
import { createRequire } from 'node:module'; import assert from 'node:assert/strict';
const r = createRequire(import.meta.url); const P = globalThis.Plan = r('../js/plan.js'), S = r('../js/swiat.js');
const N = Number(process.argv[2]) || 5, SEK = Number(process.argv[3]) || 420, los = (a, b) => a + Math.random() * (b - a), ok = t => console.log('  ok ', t);
const gracze = n => Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, nick: 'G' + i, postac: 'pierog', fory: i === 1 }));
const krok = (W, s) => { for (let i = 0; i < s * 60; i++) W.krok(1 / 60); };
const pusty = n => { const W = S.nowy({ gracze: gracze(n) }); W.auta = []; W.ludzie = []; W.skrzynki = []; W.monety = []; return W; };
const strefa = t => P.strefy.find(s => s.typ === t), wsadz = (W, g, typ, x, y) => { const c = W.auto(typ, x, y, 0); g.x = x; g.y = y + 28; g.stan = 'ok'; W.akcja(g); assert.equal(g.auto, c, 'nie wsiadł do ' + typ); return c; };

// plan miasta
for (const s of P.strefy) assert.ok(!P.wBudynku(s.x, s.y, 40) && !P.mokro(s.x, s.y), 'strefa zablokowana: ' + s.typ);
for (const a of P.wezly) for (const b of P.wezly) { let n = a.n, k = 0; while (n !== b.n && k++ < 40) n = P.nastepny(n, b.n); assert.equal(n, b.n, 'brak drogi'); }
for (const b of P.budynki) assert.ok(!P.krawedzie.some(([i, j]) => { const u = P.wezly[i], v = P.wezly[j]; return b.x < v.x + P.POL && b.x + b.w > u.x - P.POL && b.y < v.y + P.POL && b.y + b.h > u.y - P.POL; }), 'budynek na jezdni'); ok('plan: strefy wolne, wszędzie da się dojechać, ulice puste');

{ const W = pusty(1), g = W.gracze[0], d = strefa('dziupla'); W.zamowienie = 'kombi'; wsadz(W, g, 'kombi', d.x - 30, d.y); krok(W, 0.3); assert.equal(g.auto, null); assert.equal(g.kasa, 280); ok('dziupla kupuje auto, zamówione za podwójną cenę'); }
{ const W = pusty(1), g = W.gracze[0], d = strefa('dziupla'); g.gw = 2; g.sc = 2.5; wsadz(W, g, 'kombi', d.x - 30, d.y); krok(W, 0.3); assert.ok(g.auto && !g.kasa); ok('ze strażą na karku dziupla nie kupuje'); const l = strefa('lakiernia'); g.auto.x = l.x; g.auto.y = l.y; krok(W, 0.2); assert.equal(g.gw, 0); ok('lakiernia gubi straż'); }
{ const W = pusty(1), g = W.gracze[0], n = P.wezly[27]; g.nietyk = 0; g.kasa = 500; g.x = n.x + 200; g.y = n.y; W.podpadl(g, 1.2); let t = 0; while (g.stan !== 'nie' && t++ < 60) { g.nietyk = 0; krok(W, 1); } assert.ok(g.kasa < 500 && g.st.mandaty === 1, 'straż nie dojechała'); ok('straż dojeżdża i wlepia mandat po ' + t + ' s'); krok(W, 3); assert.equal(g.stan, 'ok'); assert.ok(Math.hypot(g.x - strefa('komenda').x, g.y - strefa('komenda').y) < 120); ok('po mandacie gracz wychodzi z komendy'); }
{ const W = pusty(2), [a, b] = W.gracze; krok(W, 3.2); b.fory = false; b.kasa = 1000; const n = P.wezly[27]; b.x = n.x + 260; b.y = n.y; const c = wsadz(W, a, 'fura', n.x - 60, n.y); W.auta = [c]; W.ludzie = []; a.k = [1, 0]; for (let i = 0; i < 120 && b.stan === 'ok'; i++) { W.auta = [c]; b.k = [0, 0]; W.krok(1 / 60); } assert.notEqual(b.stan, 'ok'); assert.ok(b.kasa < 1000 && b.hp < 100); ok('potrącony gracz gubi kasę'); }
{ const W = pusty(2), [a, b] = W.gracze; krok(W, 3.2); W.auta = []; W.ludzie = []; a.x = 2500; a.y = 2020; b.x = 2640; b.y = 2020; b.kasa = 400; a.k = [0.3, 0]; a.rzut = 1; krok(W, 0.4); assert.equal(b.stan, 'lezy'); assert.ok(b.kasa < 400); ok('kapeć celuje i przewraca'); }
{ const W = pusty(1), g = W.gracze[0]; wsadz(W, g, 'kombi', 4700, 500); krok(W, 0.2); assert.equal(g.stan, 'nie'); krok(W, 2.2); assert.equal(g.stan, 'ok'); assert.ok(!P.mokro(g.x, g.y)); ok('z wody wraca się na brzeg'); }
{ const W = pusty(1), g = W.gracze[0], c = wsadz(W, g, 'taxi', 2250, 1700); assert.ok(g.zlec); for (let i = 0; i < 2; i++) { c.x = g.zlec.x; c.y = g.zlec.y; c.vx = c.vy = 0; krok(W, 0.05); } assert.ok(g.kasa > 100 && g.st.kursy === 1); ok('kurs taksówką płaci'); }
for (const typ of ['walizka', 'skok', 'wyscig', 'list', 'deszcz', 'demolka']) { // każde wydarzenie rozegrane do końca
  const W = pusty(3), [a, b] = W.gracze; a.kasa = 300; W.nowaImpreza(typ); const im = W.impreza, przed = a.kasa; assert.equal(im.typ, typ); krok(W, 0.1); const tam = q => { a.x = q.x; a.y = q.y; if (a.auto) { a.auto.x = q.x; a.auto.y = q.y; } };
  if (typ === 'walizka') { tam(im); krok(W, 0.1); assert.equal(im.kto, 'p0'); krok(W, 3); } if (typ === 'skok') { for (let i = 0; i < 80 && !im.f; i++) { tam(im); krok(W, 0.1); } for (let i = 0; i < 20 && !im.kto; i++) { tam(im); krok(W, 0.1); } assert.equal(im.kto, 'p0'); tam(P.strefy.filter(s => s.typ === 'dziupla').sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0]); krok(W, 0.05); }
  if (typ === 'wyscig') for (const p of im.trasa) { tam(p); krok(W, 0.03); } if (typ === 'deszcz') for (let i = 0; i < 30; i++) { tam({ x: im.x + los(-120, 120), y: im.y + los(-120, 120) }); krok(W, 0.06); } if (typ === 'demolka') im.pkt.p0 = 100; if (typ !== 'skok') { im.do = W.t; krok(W, 0.05); }
  if (typ !== 'wyscig') assert.equal(W.impreza, null, typ + ' się nie kończy'); assert.ok(a.kasa > przed, typ + ' nic nie dało'); }
ok('sześć wydarzeń: każde płaci i się kończy');

// cała runda z botami
const W = S.nowy({ gracze: gracze(N) }), ile = {}; let stoi = 0, prob = 0, t0 = performance.now();
for (let i = 0; i < SEK * 60; i++) {
  W.zostalo = SEK - i / 60;
  if (i % 6 === 0) for (const g of W.gracze) {
    const b = g.b = g.b || {}; let tx, ty; if (!g.auto) { let n = null, d = 1e9; for (const c of W.auta) { if (c.wrak || c.tonie || c.kto) continue; const q = Math.hypot(c.x - g.x, c.y - g.y); if (q < d) { d = q; n = c; } } if (n) { g.k = [(n.x - g.x) / d, (n.y - g.y) / d]; if (d < 60) W.akcja(g); } }
    else { [tx, ty] = g.cel ? [g.cel.x, g.cel.y] : [2600, 1700]; if (!P.widac(g.x, g.y, tx, ty)) { if (b.w === undefined) b.w = P.najblizszy(g.x, g.y); let z = P.wezly[b.w]; if (Math.hypot(z.x - g.x, z.y - g.y) < 110) z = P.wezly[b.w = P.nastepny(b.w, P.najblizszy(tx, ty))]; tx = z.x; ty = z.y; } else b.w = undefined; const h = Math.hypot(tx - g.x, ty - g.y) || 1, m = h < 120 ? 0.4 : 1; g.k = [(tx - g.x) / h * m, (ty - g.y) / h * m]; if (W.jazda(g.auto) < 12) { if (++b.s > 12) { b.c = 8; b.s = 0; b.w = undefined; } } else b.s = 0; if (b.c > 0) { b.c--; g.k = [-g.k[0] + los(-0.5, 0.5), -g.k[1] + los(-0.5, 0.5)]; } }
    g.rzut = Math.random() < 0.1 ? 1 : 0;
  }
  W.krok(1 / 60); for (const z of W.zd) ile[z.co] = (ile[z.co] || 0) + 1; W.zd.length = 0;
  if (i % 60 === 0) {
    for (const c of W.auta) { assert.ok(Number.isFinite(c.x + c.y + c.a + c.vx + c.vy + c.hp), 'NaN: ' + c.typ); assert.ok(c.x > -5 && c.y > -5 && c.x < P.SZER + 5 && c.y < P.WYS + 5, 'auto poza miastem'); assert.ok(!P.wBudynku(c.x, c.y, -8), 'auto w budynku: ' + c.typ); }
    for (const g of W.gracze) { assert.ok(Number.isFinite(g.x + g.y + g.kasa) && g.kasa >= 0, 'kasa ' + g.kasa); if (g.stan === 'ok') assert.ok(!P.wBudynku(g.x, g.y, -6), 'gracz w budynku'); }
    const ruch = W.auta.filter(c => c.ai && c.ai.typ === 'ruch'); prob += ruch.length; stoi += ruch.filter(c => W.jazda(c) < 8).length; assert.ok(W.auta.length < 140 && W.ludzie.length < 220 && W.monety.length < 200, 'za dużo rzeczy na mapie');
  }
}
assert.ok(stoi / prob < 0.5, 'korek w całym mieście'); ok(`runda ${SEK} s, ${N} graczy: krok ${((performance.now() - t0) / SEK / 60).toFixed(2)} ms, w ruchu ${Math.round(100 - 100 * stoi / prob)}% aut`);
console.log('      kasa:', W.gracze.map(g => Math.round(g.kasa)).join(', '), '| sprzedaże', ile.sprzedaz || 0, 'mandaty', ile.mandat || 0, 'szpital', ile.nokaut || 0, 'wybuchy', ile.bum || 0); console.log('OK miasto');
