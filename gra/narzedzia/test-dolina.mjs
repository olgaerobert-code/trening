/* Częstochowa za tunelem, bez obrazu: odkrycie, pocztówki, dojścia do budowli, przejezdność ulic, azyl.
   node narzedzia/test-dolina.mjs        (budowle spoza spisu: CZ=js/cz/nowa.js) */
import { createRequire } from 'module';
const req = createRequire(import.meta.url), P = globalThis.Plan = req('../js/plan.js'), Cz = globalThis.Czestochowa, S = globalThis.Swiat = req('../js/swiat.js'), zle = [], spr = (w, t) => { if (!w) zle.push(t); };
const nowy = (o = {}) => S.nowy({ tryb: 'fabula', gracze: [{ pid: 'a', nick: 'A', postac: 'x' }], ...o }), G = (W, n) => { for (let i = 0; i < n; i++) W.krok(1 / 60); }, dol = P.budynki.filter(b => b.styl === 'cz');

/* wjazd: autem z miasta przez zaporę i tunel */
{
  const W = nowy(), g = W.gracze[0], c = W.auto('bmka', 8300, 2978, 0, {}); W.wsiadz(g, c); W.auta.forEach(q => { if (q !== c && Math.hypot(q.x - 8300, q.y - 2978) < 700) q.zgas = true; }); let zd = {}, max = 0, pusto = 0;
  for (let i = 0; i < 60 * 9 && !W.odkryte.dolina; i++) { g.gaz = 1; g.kier = 0; g.bot = false; c.a = 0; c.vy = 0; W.krok(1 / 60); max = Math.max(max, Math.abs(c.vx)); if (c.x < 9000) pusto = W.odkryte.dolina ? 1 : 0; W.zd.forEach(z => { zd[z.co] = (zd[z.co] || 0) + 1; }); W.zd = []; }
  spr(W.odkryte.dolina, 'auto nie przejechało tunelu, stoi na x=' + Math.round(c.x)); spr(!pusto, 'dolina odkryta za wcześnie'); spr(zd.odkrycie === 1, 'zdarzeń odkrycia: ' + zd.odkrycie); spr(g.kasa >= 1000 && g.kasa < 1020 && g.st.odkrycia === 1, 'premia za odkrycie: ' + g.kasa); spr(W.graty.some(q => q.t === 'zapora' && q.lot), 'zapora nie ustąpiła'); console.log('tunel przejechany, prędkość do ' + Math.round(max));
}
/* pocztówki: każda budowla ma swoją, miejsce jest wolne i da się do niego dojść z ulicy */
{
  const bok = 12, k = (x, y) => Math.round(x / bok) + ':' + Math.round(y / bok), byl = new Set([k(9200, 2960)]), kol = [[9200, 2960]]; for (let i = 0; i < kol.length; i++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = kol[i][0] + a * bok, y = kol[i][1] + b * bok; if (x < 9110 || x > 12110 || y < 1410 || y > 4510 || byl.has(k(x, y))) continue; if (P.wBudynku(x, y, 7, 5)) continue; byl.add(k(x, y)); kol.push([x, y]); }
  Cz.KARTKI.forEach(q => {
    const v = P.widoki.find(w => w.id === q.id); if (!v) return spr(0, q.id + ': brak budowli'); spr(v.x === q.x && v.y === q.y, `${q.id}: na mapie (${q.x}, ${q.y}), a w budowli (${v.x}, ${v.y})`); spr(q.fakt && q.fakt.length < 95, q.id + ': opis ' + (q.fakt ? 'za długi: ' + q.fakt.length : 'pusty')); spr(!P.wBudynku(q.foto[0], q.foto[1], 4, q.foto[2]), q.id + ': aparat w ścianie');
    let da = 0; for (let x = -v.r; x <= v.r; x += 6) for (let y = -v.r; y <= v.r; y += 6) if (byl.has(k(v.x + x, v.y + y))) da++; spr(da > 3, q.id + ': nie ma dojścia'); const t = P.droga(2600, 1700, v.x, v.y); spr(t.length > 3, q.id + ': GPS bez trasy');
    const W = nowy({ odkryte: { dolina: 1 } }), g = W.gracze[0]; g.x = v.x; g.y = v.y; G(W, 3); spr(W.odkryte[q.id] && g.kasa === 200, q.id + ': pocztówka nie wpadła'); spr(W.zd.filter(z => z.co === 'pocztowka').length === 1, q.id + ': zdarzenia pocztówki');
  });
  const W = nowy({ odkryte: { dolina: 1 } }), g = W.gracze[0]; P.widoki.forEach(v => { g.x = v.x; g.y = v.y; G(W, 2); }); spr(g.kasa === P.widoki.length * 200 + 3000, 'komplet: ' + g.kasa + ' zł'); console.log('pocztówki: ' + P.widoki.length + ' z ' + Cz.KARTKI.length);
}
/* nic nie stoi na jezdni, wszystko w swoim kwartale */
{
  const na = {}; dol.forEach(b => { for (let x = b.x; x <= b.x + b.w; x += Math.max(4, b.w / 6)) for (let y = b.y; y <= b.y + b.h; y += Math.max(4, b.h / 6)) if (P.naJezdni(x, y) && !(b.zd > 60)) na[b.cz] = (na[b.cz] || 0) + 1; }); spr(!Object.keys(na).length, 'ściany na jezdni: ' + JSON.stringify(na));
  P.parking.filter(m => m.x > P.MIASTO).forEach(m => { if (P.wBudynku(m.x, m.y, 10)) spr(0, `auto w ścianie: ${Math.round(m.x)}, ${Math.round(m.y)}`); }); P.graty.filter(m => m.x > 9104).forEach(m => { if (P.wBudynku(m.x, m.y, 1)) spr(0, `${m.t} w ścianie: ${Math.round(m.x)}, ${Math.round(m.y)}`); });
}
/* każdą ulicę doliny da się przejechać w obie strony */
{
  const W = nowy({ odkryte: { dolina: 1 }, spokoj: true }), g = W.gracze[0], stoi = []; let ile = 0; W.krok = W.krok; Cz.UL.forEach(u => [0, 1].forEach(z => {
    let a = [Cz.X[u[0]], Cz.Y[u[1]]], b = [Cz.X[u[2]], Cz.Y[u[3]]]; if (z) [a, b] = [b, a]; const dl = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / dl, dy = (b[1] - a[1]) / dl; W.auta.length = W.ludzie.length = 0; g.auto = null; g.stan = 'ok'; const x = a[0] - dy * 27, y = a[1] + dx * 27, c = W.auto('bus', x, y, Math.atan2(dy, dx), {}); W.wsiadz(g, c); let s = 0, n = 0;
    while (s < dl && n++ < 60 * 25) { W.auta.length = 0; W.auta.push(c); W.ludzie.length = 0; g.bot = true; const px = x + dx * (s + 140), py = y + dy * (s + 140), h = Math.hypot(px - c.x, py - c.y); g.k = [(px - c.x) / h, (py - c.y) / h]; W.krok(1 / 60); s = (c.x - x) * dx + (c.y - y) * dy; } ile++; if (s < dl) stoi.push(u[4] + ' ' + a + ' → ' + b + ' (stoi po ' + Math.round(s) + ')'); }));
  spr(!stoi.length, 'nieprzejezdne: ' + stoi.join('; ')); console.log('ulice doliny przejechane: ' + ile);
}
/* azyl: na Jasnej Górze nikt nie strzela, a gwiazdki gasną */
{
  const W = nowy({ odkryte: { dolina: 1 } }), g = W.gracze[0]; W.dajBron(g, 'groch'); W.wezBron(g, 'groch'); const st = P.widoki.find(v => v.id === 'klasztor') || { x: 11000, y: 2960 }; g.x = st.x; g.y = st.y; g.atak = 1; G(W, 90); spr(!W.pociski.length && !W.zd.some(z => z.co === 'strzal'), 'strzał na Jasnej Górze'); spr(W.zd.filter(z => z.co === 'info' && /nie strzela/.test(z.tekst)).length === 1, 'brak jednej uwagi o strzelaniu');
  g.atak = 0; W.podpadl(g, 3); spr(g.gw === 3, 'gwiazdki nie przyszły'); let t = 0; while (g.gw && t++ < 60 * 30) W.krok(1 / 60); spr(!g.gw && t < 60 * 14, 'gwiazdki gasły ' + Math.round(t / 60) + ' s'); g.x = 10560; g.y = 2960; W.zd = []; g.atak = 1; G(W, 60); spr(W.zd.some(z => z.co === 'strzal'), 'poza Jasną Górą broń nie działa'); console.log('azyl: gwiazdki gasną po ' + Math.round(t / 60) + ' s');
}
/* pościg i ruch w dolinie: nic nie wchodzi w ściany, żadnych NaN */
{
  const W = nowy({ odkryte: { dolina: 1 } }), g = W.gracze[0]; g.x = 9800; g.y = 2760; g.nietyk = 1e9; let mur = 0; for (let i = 0; i < 60 * 40; i++) { if (i % 300 === 0) W.podpadl(g, 2); W.krok(1 / 60); W.zd.length = 0; if (i % 60 === 0) W.auta.forEach(c => { if (!Number.isFinite(c.x + c.y + c.vx)) throw Error('NaN ' + c.typ); if (c.x > P.MIASTO && !c.T.lata && P.wBudynku(c.x, c.y, -8, c.z)) mur++; }); } spr(mur < 3, 'auta w ścianach: ' + mur); spr(W.auta.some(c => c.ai && c.x > P.MIASTO), 'w dolinie nie ma ruchu'); console.log('ruch w dolinie: ' + W.auta.filter(c => c.x > P.MIASTO).length + ' aut, ' + W.ludzie.filter(c => c.x > P.MIASTO).length + ' osób');
}
/* pielgrzymi: są zawsze i zawsze idą, w dzień i w nocy, w obu trybach; po rozpędzeniu wracają do szyku */
for (const [tryb, godz] of [['fabula', 14], ['rywal', 2]]) {
  const W = nowy({ tryb }), g = W.gracze[0], n = tryb + ' ' + godz + ':00: '; W.godz = godz; g.x = 9560; g.y = 2700; g.nietyk = 1e9; let min = 99, stoi = 0, ile = 0, lez = 0; const Aleje = q => q.l.length && q.l[0].x > 9290 && q.l[0].x < 10900 && Math.abs(q.l[0].y - 2960) < 100; // cała szerokość deptaka: prowadzący czasem obchodzi auto bokiem
  for (let i = 0; i < 60 * 100; i++) { W.zostalo = 999; W.krok(1 / 60); W.zd.length = 0; if (i > 60 && i % 20 === 0) { min = Math.min(min, W.piel.filter(Aleje).length); W.ludzie.forEach(l => { if (!l.piel) return; ile++; if (l.stan !== 'idzie') lez++; else if (Math.hypot(l.vx, l.vy) < 12) stoi++; }); } }
  spr(min > 0, n + 'bywa, że na Alejach nie ma pielgrzymów'); spr(W.ludzie.filter(l => l.piel).length === W.piel.length * 16, n + 'niepełne grupy'); spr(stoi < ile * 0.01, n + 'pielgrzymi stoją: ' + (stoi / ile * 100).toFixed(1) + '%'); spr(lez < ile * 0.005, n + 'potrąceni przez auta: ' + lez);
  const q = W.piel.filter(Aleje)[0]; W.wybuch(q.l[7].x, q.l[7].y, 130, 60, null); q.l.forEach((l, i) => { if (l.stan === 'idzie') { l.strach = W.t + 4; l.sx = i % 2 ? 1 : -1; l.sy = i % 3 - 1; } }); G(W, 60 * 24); spr(q.l.every(l => !l.zgas && Math.hypot(l.x - q.l[0].x, l.y - q.l[0].y) < 330), n + 'po rozpędzeniu nie wrócili do szyku'); console.log('pielgrzymi, ' + n + 'na Alejach zawsze co najmniej ' + min + ' z ' + W.piel.length + ' grup');
}
if (zle.length) { console.log('BŁĘDY:\n  ' + zle.join('\n  ')); process.exit(1); } console.log('dolina w porządku');
