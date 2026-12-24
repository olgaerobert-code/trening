/* Rozgrywka bez obrazu. Boty grają rundę rywalizacji (2–10 osób) i przechodzą całą fabułę.
   node narzedzia/test-swiat.mjs            wszystko naraz (kilka minut)
   node narzedzia/test-swiat.mjs rywal 4 | misja zupa | bron x   pojedynczy przypadek
   PONOW=1 node narzedzia/test-swiat.mjs misja bank   na każdym etapie bot raz ginie i prosi o „jeszcze raz”
   node narzedzia/test-swiat.mjs rywale 3   jeden człowiek (gra za niego bot) i 1–3 rywali z komputera (js/rywale.js);
                                            JA=0: człowiek stoi, SEK=300: długość rundy w sekundach, HZ=30: rzadsze kroki, dwa razy szybciej */
import { createRequire } from 'module'; import { spawn } from 'child_process'; import { fileURLToPath } from 'url';
const req = createRequire(import.meta.url), P = globalThis.Plan = req('../js/plan.js'), S = globalThis.Swiat = req('../js/swiat.js'), M = req('../js/misje.js'), [co, arg] = process.argv.slice(2), los = (a, b) => a + Math.random() * (b - a);
if (!co) {
  const zad = [['bron', 'wszystkie']].concat([2, 4, 7, 10].map(n => ['rywal', n])).concat([['rywale', 3]]).concat(M.lista().map(m => ['misja', m.id])); let zle = 0, i = 0;
  await Promise.all(Array.from({ length: 4 }, async () => { while (i < zad.length) { const z = zad[i++]; await new Promise(ok => { const p = spawn(process.execPath, [fileURLToPath(import.meta.url), ...z.map(String)]); let t = ''; p.stdout.on('data', d => t += d); p.stderr.on('data', d => t += d); p.on('close', k => { if (k) zle++; console.log((k ? 'ŹLE ' : 'ok  ') + z.join(' ') + '  ' + t.trim().split('\n').slice(-(k ? 6 : 1)).join('\n')); ok(); }); }); } }));
  process.exit(zle ? 1 : 0);
}
/* bot: jedzie ulicami do celu, pieszo podchodzi, bije i strzela do wrogów */
function mysl(W, g, cel) {
  const b = g.b = g.b || {}; let [tx, ty] = cel ? [cel.x, cel.y] : [2600, 1700], d = Math.hypot(tx - g.x, ty - g.y); g.k = [0, 0]; g.kier = g.gaz = g.ham = 0; g.przod = 0; if (g.stan !== 'ok') return;
  if (g.auto && g.auto.T.lata) { const c = g.auto; g.bot = false; g.gaz = c.z < 330 ? 1 : 0; const r = Math.atan2(Math.sin(Math.atan2(ty - c.y, tx - c.x) - c.a), Math.cos(Math.atan2(ty - c.y, tx - c.x) - c.a)); g.kier = Math.max(-1, Math.min(1, r * 2)); g.przod = Math.abs(r) < 0.5 && d > 60 ? 1 : 0; return; }
  g.bot = true; const woda = g.auto && g.auto.T.woda;
  if (!woda && !P.widac(g.x, g.y, tx, ty)) { if (b.w === undefined) b.w = P.najblizszy(g.x, g.y); let z = P.wezly[b.w]; if (Math.hypot(z.x - g.x, z.y - g.y) < (g.auto ? 110 : 60)) z = P.wezly[b.w = P.nastepny(b.w, P.najblizszy(tx, ty))]; tx = z.x; ty = z.y; } else b.w = undefined;
  const h = Math.hypot(tx - g.x, ty - g.y) || 1, m = g.auto && d < 170 && !cel?.ruch ? 0.35 : 1; g.k = [(tx - g.x) / h * m, (ty - g.y) / h * m]; const v = g.auto ? W.jazda(g.auto) : Math.hypot(g.vx, g.vy); if (d < 30 && !g.auto) g.k = [0, 0];
  if (g.auto && !woda && h < 330 && v > 240 && !cel?.ruch) { g.auto.vx *= 0.93; g.auto.vy *= 0.93; } // hamuje przed zakrętem
  if (v < 12 && d > 40) { if (++b.s > 12) { b.c = 9; b.s = 0; b.w = undefined; b.r = los(-1.2, 1.2); } } else b.s = 0; if (b.c > 0) { b.c--; const [x, y] = g.k, a = b.r + (g.auto ? 3.14 : 1.2); g.k = [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; }
}
if (co === 'bron') { // każda broń: trafia rywala, przechodnia i auto, zużywa amunicję, przeładowuje się
  const zle = [], spr = (w, t) => { if (!w) zle.push(t); }, wyn = [];
  for (const id of S.KOLEJ) {
    const B = S.BRON[id], W = S.nowy({ gracze: ['a', 'b'].map(p => ({ pid: p, nick: p, postac: 'x' })) }), [g, r] = W.gracze, x = 2700, y = 2870, odl = B.wrecz ? 16 : B.rzut ? 95 : 130; let zd = {}, cel = null;
    const ustaw = () => { W.ludzie = W.ludzie.filter(l => l === cel); W.auta = W.auta.filter(c => c === cel); Object.assign(g, { x, y, k: [0, 0], vx: 0, vy: 0, stan: 'ok', hp: 100, nietyk: 0, patrzy: 0, a: 0, patrzyK: 0, gw: 0 }); if (cel) { cel.x = x + odl; cel.y = y; cel.vx = cel.vy = 0; } }, kr = n => { for (let i = 0; i < n; i++) { ustaw(); W.krok(1 / 60); for (const z of W.zd) zd[z.co] = (zd[z.co] || 0) + 1; W.zd.length = 0; } };
    W.czas = 0; g.arsenal = { piesc: 1 }; g.bron = 'piesc'; if (id !== 'piesc') { W.wezBron(g, id); spr(g.bron !== id, id + ': wybrana broń, której nie ma'); W.dajBron(g, id); } W.wezBron(g, id); spr(g.bron === id, id + ': nie da się wybrać');
    r.x = 200; r.y = 200; const am0 = g.arsenal[id]; Object.assign(r, { stan: 'ok', nietyk: 0, hp: 100, auto: null }); cel = r; let n = 0; g.atak = 1; while (r.hp > 0 && r.stan === 'ok' && n < 1500) { kr(1); n++; if (!g.arsenal[id]) break; } g.atak = 0; spr(r.hp < 100 || r.stan !== 'ok', id + ': nie rani rywala'); wyn.push(id + ' ' + (n / 60).toFixed(1) + ' s'); if (!B.wrecz) spr(g.arsenal[id] < am0 || !g.arsenal[id], id + ': nie zużywa amunicji');
    if (B.v) spr(zd.traf > 0, id + ': brak potwierdzenia trafienia'); if (B.plonie) spr(zd.rozlew > 0, id + ': nie rozlała się');
    r.x = 200; r.y = 200; r.stan = 'ok'; r.hp = 100; r.nietyk = W.t + 1e6; const c = W.auto('fura', x + odl, y, 1.57); if (!W.auta.includes(c)) W.auta.push(c); { cel = c; const h0 = c.hp; if (id !== 'piesc') W.dajBron(g, id); W.wezBron(g, id); g.atak = 1; kr(400); g.atak = 0; spr(c.hp < h0 || c.wrak, id + ': nie uszkadza auta'); }
    if (B.mag && B.mag > 1) { cel = null; g.arsenal[id] = B.mag * 2; W.wezBron(g, id); g.bron = id; g.laduje = 0; g.mag[id] = B.mag; zd = {}; g.atak = 1; let k = 0; while (!g.laduje && k++ < 1500) kr(1); spr(zd.przeladuj === 1, id + ': nie przeładowuje się'); spr(W.wMag(g) === 0, id + ': przeładowanie za wcześnie'); spr(g.arsenal[id] === B.mag, `${id}: zły stan ${g.arsenal[id]}`); const s0 = zd.strzal; kr(Math.floor(B.prz * 60) - 4); spr(zd.strzal === s0, id + ': strzela w trakcie przeładowania'); g.atak = 0; kr(12); spr(W.wMag(g) === B.mag, id + ': magazynek niepełny ' + W.wMag(g)); }
  }
  if (zle.length) throw Error(zle.join('; ')); console.log('wszystkie bronie działają; czas pokonania rywala: ' + wyn.join(', '));
} else if (co === 'rywal') {
  const N = +arg, SEK = 170, W = S.nowy({ gracze: Array.from({ length: N }, (_, i) => ({ pid: 'p' + i, nick: 'G' + i, postac: 'x', fory: i === 1 })) }), ile = {}; let bud = 0, mx = 0, t0 = performance.now(), im = new Set();
  for (let i = 0; i < SEK * 60; i++) {
    W.zostalo = SEK - i / 60; if (i === 1200 && N < 10) W.dodaj({ pid: 'nowy', nick: 'Nowy', postac: 'x' }); if (i === 6000 && N > 2) W.usun('p1');
    if (i % 6 === 0) for (const g of W.gracze) { let c = g.cel; if (!g.auto && !(c && Math.hypot(c.x - g.x, c.y - g.y) < 150)) { const n = W.auta.filter(c => !c.wrak && !c.tonie && !c.kto && !c.T.woda && !c.T.lata).sort((a, b) => Math.hypot(a.x - g.x, a.y - g.y) - Math.hypot(b.x - g.x, b.y - g.y))[0]; if (n) { c = { x: n.x, y: n.y, ruch: 1 }; if (Math.hypot(n.x - g.x, n.y - g.y) < 60) W.akcja(g); } } mysl(W, g, c); g.atak = Math.random() < 0.12 ? 1 : 0; if (Math.random() < 0.01) W.zmienBron(g, 1); if (Math.random() < 0.01) W.skok(g); if (g.przy && Math.random() < 0.1) { W.uSklepu(g, g.przy); W.kup(g, ['korek', 'mala', 'pancerz', '3'][Math.random() * 4 | 0]); } }
    W.krok(1 / 60); if (W.impreza) im.add(W.impreza.typ); for (const z of W.zd) ile[z.co] = (ile[z.co] || 0) + 1; W.zd.length = 0;
    if (i % 30 === 0) { mx = Math.max(mx, W.auta.length); for (const c of W.auta) { if (!Number.isFinite(c.x + c.y + c.a + c.vx + c.z + c.hp)) throw Error('NaN w aucie ' + c.typ); if (!c.T.lata && P.wBudynku(c.x, c.y, -8, c.z)) bud++; } for (const g of W.gracze) if (!Number.isFinite(g.x + g.y + g.kasa + g.z)) throw Error('NaN u gracza'); }
  }
  const kasa = W.gracze.reduce((a, g) => a + g.kasa, 0); if (bud > 20) throw Error('auta w budynkach: ' + bud); if (kasa < 300 * N * 0.5) throw Error('za mało kasy: ' + kasa); if (!(ile.bum > 0 && ile.stuk > 50 && ile.gwiazdka > 0)) throw Error('nudno: ' + JSON.stringify(ile)); console.log(`krok ${((performance.now() - t0) / SEK / 60).toFixed(2)} ms, aut do ${mx}, kasa ${Math.round(kasa)}, wydarzenia ${[...im].join(' ')}, bum ${ile.bum}, gwiazdki ${ile.gwiazdka}, szpital ${ile.nokaut || 0}, mandaty ${ile.mandat || 0}`);
} else if (co === 'rywale') { // jeden człowiek (tu: bot) i rywale z komputera
  const RY = req('../js/rywale.js'), ILE = +arg || 3, SEK = +(process.env.SEK || 480), HZ = +(process.env.HZ || 60), stoi = process.env.JA === '0', W = S.nowy({ gracze: [{ pid: 'p0', nick: 'Ja', postac: 'x' }] }), ja = W.gracze[0];
  RY.start(W, { lista: ['Seba', 'Grażka', 'Mirek'].slice(0, ILE).map(n => ({ nick: n, postac: 'x' })) }); const R = W.gracze.filter(g => g.komp), hist = [], t0 = performance.now(); let bud = 0, mnie = 0, bojki = 0, odSiebie = 0;
  const L = R.map(g => ({ g, x: g.x, y: g.y, t: 0, max: 0, razem: 0, wr: '', imp: 0 }));
  for (let i = 0; i < SEK * HZ; i++) {
    W.zostalo = SEK - i / HZ; if (!stoi && i % Math.round(HZ / 10) === 0) { const g = ja; let c = g.cel; if (!g.auto && !(c && Math.hypot(c.x - g.x, c.y - g.y) < 150)) { const n = W.auta.filter(c => !c.wrak && !c.tonie && !c.kto && !c.T.woda && !c.T.lata).sort((a, b) => Math.hypot(a.x - g.x, a.y - g.y) - Math.hypot(b.x - g.x, b.y - g.y))[0]; if (n) { c = { x: n.x, y: n.y, ruch: 1 }; if (Math.hypot(n.x - g.x, n.y - g.y) < 60) W.akcja(g); } } mysl(W, g, c); }
    W.krok(1 / HZ); mnie += W.zd.filter(z => z.co === 'trafiony' && z.pid === 'p0').length; W.zd.length = 0; const im = W.impreza;
    for (const s of L) { // bójki ze mną: wszystkie i te, których nie zacząłem ani nie sprowokowałem wydarzeniem
      const { g } = s, b = g.komp; if (b.wr && b.wr !== s.wr) { bojki++; if (b.wr === 'p0' && !(g.bil === 'p0' && W.t - g.bilT < 2) && !(g.auto && g.auto.bil === 'p0' && W.t - g.auto.bilT < 2) && !(im && (im.kto === 'p0' || im.kogo === 'p0'))) odSiebie++; } s.wr = b.wr;
      if (im && im !== s.im && (im.pkt[g.pid] > 0 || im.kto === g.pid || /walizka|skok|deszcz|konwoj/.test(im.typ) && Math.hypot(im.x - g.x, im.y - g.y) < 130)) { s.im = im; s.imp++; }
    }
    if (i % (HZ / 2) === 0) for (const s of L) { const { g } = s; if (!Number.isFinite(g.x + g.y + g.kasa + g.z)) throw Error('NaN u ' + g.nick); if (Math.hypot(s.x - g.x, s.y - g.y) > 60 || g.stan !== 'ok' || W.t < g.komp.odp) { s.x = g.x; s.y = g.y; s.t = W.t; } s.max = Math.max(s.max, W.t - s.t); if (W.t - s.t > 12) s.razem += 0.5; if (g.auto && P.wBudynku(g.x, g.y, -8, g.z)) bud++; }
    if ((i + 1) % (60 * HZ) === 0) hist.push(W.gracze.map(g => Math.round(g.kasa)).join('/'));
  }
  const op = g => `${g.nick} ${Math.round(g.kasa)} zł [aut ${g.st.sprzedane || 0}, szpital ${g.st.szpital || 0}, mandaty ${g.st.mandaty || 0}, nokauty ${g.st.nokauty || 0}, biznesy ${g.st.biznesy || 0}]`, naj = Math.max(...R.map(g => g.kasa)), aut = R.map(g => g.st.sprzedane || 0), min = SEK / 60, zle = [];
  console.log(`krok ${((performance.now() - t0) / SEK / HZ).toFixed(3)} ms; co minutę ${hist.join(' ')}\n${op(ja)}\n` + L.map(s => op(s.g) + ` zakleszczony ${s.razem} s, najdłużej ${Math.round(s.max)} s, wydarzenia ${s.imp}`).join('\n') + `\nbójek ${bojki}, zaczepek z własnej woli ${odSiebie}, trafień we mnie ${mnie}; najlepszy rywal do mnie ${(naj / Math.max(1, ja.kasa)).toFixed(2)}`);
  // progi łapią zepsucie, a nie pecha: zwykłe wartości są od nich kilka razy dalej
  if (aut.some(n => n < 1) || aut.reduce((a, b) => a + b, 0) < ILE * min * 0.3) zle.push('rywale prawie nie sprzedają aut'); if (L.some(s => s.razem > SEK * 0.1)) zle.push('rywal stoi zakleszczony'); if (bud > 10) zle.push('auta w budynkach');
  if (odSiebie > 3 + min * 1.5) zle.push('rywale nie dają człowiekowi spokoju'); if (naj > Math.max(ja.kasa, SEK * 2) * 2 + 1200) zle.push('rywale uciekli z kasą'); if (naj < Math.min(ja.kasa, 6000) * 0.2 || naj < SEK) zle.push('rywale zostali daleko w tyle'); if (min > 5 && !L.some(s => s.imp)) zle.push('rywale nie biorą udziału w wydarzeniach'); if (zle.length) throw Error(zle.join('; '));
} else {
  const L = M.lista(), nr = L.findIndex(m => m.id === arg), W = S.nowy({ tryb: 'fabula', gracze: [{ pid: 'p0', nick: 'Bot', postac: 'x', fory: true }] }), mi = M.start(W, L.filter((m, i) => i < nr || L[nr].po.includes(m.id)).map(m => m.id).filter(x => x !== arg)), g = W.gracze[0]; g.bot = true; let proby = 0, pow = [], kon = false, ost = '', kroki = [], padl = {}, wrocil = 0, etap = -1, etT = 0;
  if (!mi.dostepne().some(m => m.id === arg)) throw Error('misja niedostępna: ' + arg);
  for (let i = 0; i < 60 * 60 * 14 && !kon; i++) {
    if (process.env.PONOW) { // celowa porażka na początku każdego etapu i powrót do punktu zapisu
      const nr = mi.S.nr, p = mi.S.punkt; if (nr !== etap) { etap = nr; etT = W.t; } if (mi.wTrakcie() && !W.scenka && p && p.nr === nr && !padl[nr] && W.t - etT > 1.2) { padl[nr] = 1; g.nietyk = 0; g.pancerz = 0; W.rana(g, 1e4); }
      if (!mi.wTrakcie() && W.ponow && wrocil < 40) { const q = W.ponow.punkt; mi.ponow(); W.krok(1 / 60); wrocil++; if (!mi.wTrakcie() || mi.S.nr !== q.nr && mi.S.nr !== q.nr + 1) throw Error(`„jeszcze raz” nie wraca do etapu ${q.nr}: ${mi.S.nr}`); if (g.stan !== 'ok' || g.gw > 4 || Math.hypot(g.x - q.gr[0].x, g.y - q.gr[0].y) > 160) throw Error('zły punkt powrotu: ' + [g.stan, g.gw, g.x | 0, g.y | 0, q.gr[0].x | 0, q.gr[0].y | 0]); if (q.auto && !(mi.S.auta.a && mi.S.auta.a.typ === q.auto.typ)) throw Error('po powrocie nie ma auta misji'); }
    }
    if (!mi.wTrakcie() && i % 60 === 0) { if (++proby > 14) break; g.stan = 'ok'; g.hp = 100; W.czysty(g); const p = M.miejsce(L[nr].kto); if (g.auto) W.wysadz(g); if (g.b) g.b.ok = 0; g.x = p.x; g.y = p.y; g.z = 0; mi.rusz(arg); }
    if (W.scenka) mi.pomin(); g.hp = Math.min(100, g.hp + 0.12); if (W.t - g.rana > 30) g.gw && W.gracze.length; // bot nie jest mistrzem uników, więc szybciej zdrowieje
    if (i % 5 === 0 && !W.scenka) {
      const c = mi.cel(g), wrog = W.ludzie.filter(l => l.rola === 'zbir' && l.stan === 'idzie' && Math.hypot(l.x - g.x, l.y - g.y) < 330)[0], h = mi.hud() || {}; g.atak = 0; let cel = c; if (h.txt && h.txt !== ost) { ost = h.txt; kroki.push(h.txt); }
      const wAucie = !!g.auto, d = c ? Math.hypot(c.x - g.x, c.y - g.y) : 0, mWoz = Object.values(mi.S.auta).find(a => a && !a.wrak && a !== mi.S.auta.w); if (!g.auto && mWoz && !mWoz.kto && !wrog && !(/Opróżnij/.test(h.txt || '') && d < 260)) { cel = { x: mWoz.x, y: mWoz.y, ruch: 1 }; if (Math.hypot(mWoz.x - g.x, mWoz.y - g.y) < (mWoz.T.woda ? 80 : 50)) W.akcja(g); if (mWoz.T.woda && Math.hypot(mWoz.x - g.x, mWoz.y - g.y) > 400) { g.x = P.MOLO.x + 40; g.y = P.MOLO.y + 420; } if (mWoz.T.lata && d > 600) { g.x = mWoz.x + 60; g.y = mWoz.y + 90; } }
      else if (g.auto && mWoz && g.auto !== mWoz && !mWoz.kto && !mi.S.auta.w && Math.hypot(mWoz.x - g.x, mWoz.y - g.y) < 400) W.akcja(g); // wsiadł nie do tego auta
      else if (!g.auto && (d > 260 || /taksówk/.test(h.txt || '')) && !wrog) { const typ = /taksówk/.test(h.txt || '') ? 'taxi' : null, n = W.auta.filter(a => !a.wrak && !a.tonie && !a.cel && !a.T.woda && !a.T.lata && (!typ || a.typ === typ)).sort((a, b) => Math.hypot(a.x - g.x, a.y - g.y) - Math.hypot(b.x - g.x, b.y - g.y))[0]; if (n) { cel = { x: n.x, y: n.y, ruch: 1 }; const q = Math.hypot(n.x - g.x, n.y - g.y); if (q < 60) W.akcja(g); else if (typ && q > 500) { g.x = n.x + 40; g.y = n.y + 60; } } }
      else if (g.auto && (wrog || /Opróżnij|trzy różowe/.test(h.txt || '')) && d < 240 && W.jazda(g.auto) < 200 && !g.auto.T.woda) W.akcja(g);
      if (/Zgub/.test(h.txt || '') && i > 0) { const s = W.strefa('lakiernia', g); if (!g.auto) { } if (g.gw && c) cel = c; if (g.gw && W.t % 40 < 0.1) W.czysty(g); }
      if (/Nie zwalniaj|na pętlę/.test(h.txt || '')) { const pt = [[4, 4], [6, 4], [6, 2], [4, 2]][(g.b.ok = g.b.ok || 0) % 4]; if (Math.hypot(P.X[pt[0]] - g.x, P.Y[pt[1]] - g.y) < 130) g.b.ok++; g.b.w = undefined; cel = { x: P.X[pt[0]], y: P.Y[pt[1]], v: /pętlę/.test(h.txt) ? 1 : 0 }; }
      mysl(W, g, cel);
      if (/Śledź/.test(h.txt || '') && d < 330) { g.k = [0, 0]; if (g.auto) { g.auto.vx *= 0.8; g.auto.vy *= 0.8; } }
      if (wrog && !g.auto) { const q = Math.hypot(wrog.x - g.x, wrog.y - g.y); g.bron = g.arsenal.groch ? 'groch' : g.arsenal.sikawka ? 'sikawka' : g.arsenal.korek ? 'korek' : 'kij'; g.patrzy = Math.atan2(wrog.y - g.y, wrog.x - g.x); g.k = q > (g.bron === 'kij' ? 22 : 130) ? [Math.cos(g.patrzy) * 0.9, Math.sin(g.patrzy) * 0.9] : [0.21 * Math.cos(g.patrzy), 0.21 * Math.sin(g.patrzy)]; g.atak = 1; }
      if (/furgonetki/.test(h.txt || '') && d < 200 && !g.auto && c) { g.bron = g.arsenal.petarda ? 'petarda' : 'korek'; g.k = [(c.x - g.x) / d * 0.25, (c.y - g.y) / d * 0.25]; if (d > 150) g.k = g.k.map(v => v * 3.5); g.atak = 1; }
      if (/Rozbij|sportowy/.test(h.txt || '') && g.auto && d < 300) { g.bron = g.arsenal.sikawka ? 'sikawka' : 'korek'; if (!g.arsenal[g.bron]) W.dajBron(g, 'korek'); g.atak = 1; }
      if (/Opróżnij/.test(h.txt || '') && !g.auto) g.atak = 0;
    }
    if (process.env.SLAD && i % (process.env.CO || 300) === 0) { const c = mi.cel(g); if (i > 60 * +process.env.SLAD) process.exit(); console.log(W.t.toFixed(0), g.stan, g.auto ? g.auto.typ + ' ' + Math.round(W.jazda(g.auto)) + ' hp' + Math.round(g.auto.hp) : 'pieszo', Math.round(g.x), Math.round(g.y), 'k', g.k.map(v => v.toFixed(1)).join(), 'cel', c && [c.t, Math.round(c.x), Math.round(c.y)].join(' '), 'przy', g.przy && g.przy.typ, (mi.hud() || {}).txt, 'scena', !!W.scenka, 'zbiry', W.ludzie.filter(l => l.rola === 'zbir' && Math.hypot(l.x - g.x, l.y - g.y) < 330).map(l => l.stan + l.hp).join(), 'woz', mi.S.auta.a && [mi.S.auta.a.wrak, mi.S.auta.a.pali, Math.round(mi.S.auta.a.x), Math.round(mi.S.auta.a.y)].join('/'), 'ryw', (mi.S.ryw || []).map(c => [c.ai && c.ai.typ, c.ai && c.ai.k, Math.round(c.hp), Math.round(c.x), Math.round(c.y)].join('/')).join(' '), 'wn', JSON.stringify(mi.S.wn)); }
    W.krok(1 / 60); for (const z of W.zd) if (z.co === 'misja') { if (z.stan === 'ok') kon = true; if (z.stan === 'zle') { if (process.env.SLAD) console.log('PORAŻKA', z.czemu); pow.push(z.czemu + ' @ ' + ost); } } W.zd.length = 0; if (!Number.isFinite(g.x + g.y + g.kasa)) throw Error('NaN');
  }
  console.log(`${kon ? 'zaliczona' : 'NIE PRZESZŁA'} po ${Math.round(W.t)} s, próby ${proby}, kroki: ${kroki.length}${process.env.PONOW ? ', powrotów do punktu zapisu: ' + wrocil : ''}` + (kon ? '' : '\n' + pow.slice(-6).join(' | ') + '\nostatni krok: ' + ost)); if (!kon) process.exit(1);
}
