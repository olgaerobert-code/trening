/* Rozmowy telefoniczne bez obrazu: kto i kiedy dzwoni, odstępy, scenki, Rywalizacja, umowy, zapis i odczyt.
   node narzedzia/test-rozmowy.mjs */
import { createRequire } from 'module';
const req = createRequire(import.meta.url), P = globalThis.Plan = req('../js/plan.js'), S = globalThis.Swiat = req('../js/swiat.js'), M = globalThis.Misje = req('../js/misje.js'), R = req('../js/rozmowy.js');
const KROK = 0.05, zle = [], spr = (w, t) => { if (!w) zle.push(t); return w; };

/* Świat bez fizyki: czas płynie, gracze krążą w miejscu z dala od zleceniodawców, a my sprawdzamy, co robi telefon. */
function gra(o = {}) {
  const W = S.nowy({ tryb: o.tryb || 'fabula', spokoj: true, gracze: (o.g || ['a']).map(p => ({ pid: p, nick: 'Gracz ' + p, postac: 'x' })) });
  const F = o.tryb === 'rywal' ? null : M.start(W, (o.zrobione || []).slice()), s = { W, F, g: W.gracze[0], kw: [], inf: [], dzw: [] };
  s.T = R.start(W, F, o.zapis, o.op); if (s.T && !o.kasia) s.T.kasia = Infinity; /* telefony Kasi mają własny przypadek, w innych tylko by przeszkadzały */ W.gracze.forEach((g, i) => { g.x = 5000 + i * 30; g.y = 3300; g.nr = i; });
  let bylo = 0;
  s.krok = (sek, f) => {
    for (let i = 0; i < sek / KROK; i++) {
      W.t += KROK; W.gracze.forEach(g => { g.vx = o.stoi ? 0 : 60; g.cel = W.celMisji && W.celMisji(g) || (g.znacznik ? { x: g.znacznik[0], y: g.znacznik[1], t: 'Znacznik' } : W.celWolny ? W.celWolny(g) : null); });
      if (W.naKrok) W.naKrok(KROK); for (const z of W.zd) { if (z.co === 'kwestia') s.kw.push({ ...z, t: W.t }); if (z.co === 'info') s.inf.push(z.tekst); } W.zd.length = 0;
      const p = s.T && s.T.p; if (p && p.nr !== bylo) { bylo = p.nr; s.dzw.push({ id: p.id, kto: p.kto, pid: p.pid, t: W.t, stan: p.stan }); } if (f && f(p) === false) return true;
    } return false;
  };
  /* czeka na dzwonek; zwraca połączenie albo null */
  s.czekaj = (sek, id) => { s.krok(sek, p => !(p && p.stan === 1 && (!id || p.id.startsWith(id)))); const p = s.T.p; return p && p.stan === 1 ? p : null; };
  s.odbierz = () => { const p = s.T.p; s.T.tel(p.pid, { co: 'odbierz', n: p.nr }); s.krok(40, q => !!q); return p; };
  return s;
}
const testy = {
  teksty() {
    const l = [], T = R.TEKSTY; for (const g of ['zapro', 'poscig', 'raz']) for (const k in T[g]) T[g][k].forEach(q => l.push([g + ' ' + k, q[0], q[1]])); for (const k in T.wrzask) T.wrzask[k].forEach((r, i) => { r.forEach(q => l.push([k + ' ' + i, q[0], q[1].replace('{ja}', 'Maksymilian!!')])); spr(r.some(q => q[0] === 'kasia' && /!/.test(q[1])), 'Kasia nie krzyczy: ' + k + ' ' + i); }); for (const m of M.lista()) for (const q of m.dial.concat(...m.kroki.filter(x => x[1].l).map(x => x[1].l))) if (m.id === 'pranie' || m.id === 'zupa') l.push(['misja ' + m.id, q[0], q[1]]); for (const k in T.propo) { T.propo[k].l.forEach(q => l.push([k, q[0], q[1].replace('{m}', 'PIEROGARNIA')])); if (T.propo[k].ok) l.push([k, T.propo[k].kto, T.propo[k].ok]); } T.poPoscigu.forEach(q => l.push(['po pościgu', q[0], q[1]])); T.inne.forEach(q => l.push(['inne', '', q]));
    for (const [g, kto, t] of l) { spr(t.length <= 90, `${g}: za długa kwestia (${t.length}): ${t}`); spr(kto === '' || M.KTO[kto], g + ': nieznana osoba ' + kto); spr(!/(łeś|łaś)(?![a-ząćęłńóśźż])/i.test(t), g + ': forma zgadująca płeć: ' + t); if (kto === 'ty') spr(!/(łem|łam)(?![a-ząćęłńóśźż])|(^|[^a-ząćęłńóśźż])((gotow|zajęt|pewn|głodn|zmęczon|chor|sprytn)[ya]|sama?)(?![a-ząćęłńóśźż])/i.test(t), g + ': forma zgadująca płeć gracza: ' + t); }
    for (const m of M.lista()) { const z = R.dane('z:' + m.id); if (spr(z, 'brak zaproszenia do misji ' + m.id)) { spr(z.kto === m.kto, m.id + ': zaprasza nie ta osoba'); spr(z.l.every(q => q[0] === m.kto || q[0] === 'ty'), m.id + ': w rozmowie odzywa się ktoś trzeci'); } }
    spr(!/częstochow|jasn[aą] gór|klasztor|wież|dolin|pielgrzym/i.test(JSON.stringify(T)), 'rozmowy zdradzają, co jest za tunelem'); return l.length + ' kwestii, najdłuższa ' + Math.max(...l.map(q => q[2].length)) + ' znaków';
  },
  'po misji'() {
    const s = gra({ zrobione: ['pranie', 'zupa'] }), t0 = s.W.t, p = s.czekaj(90); if (!spr(p, 'po misji nikt nie dzwoni')) return; spr(p.id === 'z:taxi' && p.kto === 'zdzich', 'dzwoni nie ta osoba: ' + p.id); const po = s.W.t - t0; spr(po > 17 && po < 45, 'dzwoni po ' + po.toFixed(0) + ' s');
    spr(s.T.hud(s.g)[1] === 'zdzich' && s.T.hud(s.g)[3] === 1, 'telefon nie wie, kto dzwoni'); s.g.znacznik = [100, 100]; s.odbierz(); spr(s.kw.length === 3 && s.kw[1].kto === 'ty' && s.kw[1].nick === 'Gracz a', 'rozmowa poszła nie tak: ' + s.kw.length); spr(s.kw.every((k, i) => !i || k.t - s.kw[i - 1].t > 1.6), 'kwestie nachodzą na siebie');
    s.krok(1); const z = M.miejsce('zdzich'); spr(s.g.cel && s.g.cel.x === z.x && s.g.cel.t === 'Zdzich', 'GPS nie prowadzi do rozmówcy: ' + JSON.stringify(s.g.cel)); spr(!s.g.rozmawia, 'telefon został przy uchu');
    s.F.zrobione.push('taxi'); s.F.odswiez(); const t1 = s.W.t, q = s.czekaj(90); spr(q && q.id === 'z:kebab' && s.W.t - t1 > 11, 'po drugiej misji: ' + (q && q.id)); s.odbierz(); s.F.rusz('kebab'); s.krok(1); spr(s.T.cel === '', 'cel z rozmowy nie znika, gdy rusza misja'); return 'dzwoni po ' + po.toFixed(0) + ' s swobodnej jazdy';
  },
  'stoi w miejscu'() { const s = gra({ zrobione: ['pranie', 'zupa'], stoi: 1 }); spr(!s.czekaj(200), 'dzwonią do kogoś, kto odłożył telefon'); return 'cisza'; },
  nieodebrane() {
    const s = gra({ zrobione: ['pranie', 'zupa'] }), p = s.czekaj(90), t0 = s.W.t; s.krok(30, q => !!q); const ile = s.W.t - t0; spr(Math.abs(ile - 12) < 0.3, 'dzwoni ' + ile.toFixed(1) + ' s'); spr(JSON.stringify(s.T.nieodebrane(s.g)) === '[["zdzich","Zdzich"]]', 'lista nieodebranych: ' + JSON.stringify(s.T.nieodebrane(s.g)));
    s.T.tel('a', { co: 'odbierz', n: p.nr }); spr(!s.T.p, 'odebrane po fakcie'); s.krok(2); s.T.tel('a', { co: 'oddzwon', kto: 'zdzich' }); spr(s.T.hud(s.g)[3] === 3, 'oddzwanianie nie rusza'); s.krok(40, q => !!q); spr(s.kw.length === 3 && s.T.cel === 'zdzich' && !s.T.nieodebrane(s.g).length, 'oddzwonione zaproszenie nie działa');
    const o = gra({ zrobione: ['pranie', 'zupa'] }), q = o.czekaj(90); o.T.tel('a', { co: 'odrzuc', n: q.nr + 1 }); spr(o.T.p, 'odrzucone cudze połączenie'); o.T.tel('a', { co: 'odrzuc', n: q.nr }); spr(!o.T.p && o.T.nieodebrane(o.g).length === 1, 'odrzucenie'); o.F.zrobione.push('taxi'); o.F.odswiez(); o.krok(1); spr(!o.T.nieodebrane(o.g).length, 'zaproszenie do skończonej misji zostaje na liście'); return 'znika po ' + ile.toFixed(0) + ' s, oddzwanianie działa';
  },
  pościg() {
    const s = gra({ zrobione: ['pranie', 'zupa'], zapis: { byly: ['z:taxi', 'z:kebab'] } }), id = [], t = []; s.krok(75); s.g.gw = 1; spr(!s.czekaj(60), 'babcia dzwoni przy jednej gwiazdce'); s.g.gw = 3;
    for (let i = 0; i < 6; i++) { const p = s.czekaj(400); if (!spr(p && p.kto === 'halina' && p.id[0] === 'p', 'w pościgu nie dzwoni babcia (' + i + ')')) return; id.push(p.id); t.push(s.W.t); s.odbierz(); } spr(new Set(id).size === 6, 'powtórzona rozmowa: ' + id); spr(t.every((x, i) => !i || x - t[i - 1] > 149), 'babcia dzwoni za często'); spr(!s.czekaj(600), 'siódmy telefon w pościgu');
    const o = gra({ zrobione: ['pranie', 'zupa'], zapis: { byly: ['z:taxi', 'z:kebab'] } }); o.krok(75); o.g.gw = 2; o.czekaj(200); o.krok(13); o.g.gw = 0; o.krok(2); o.kw.length = 0; o.T.tel('a', { co: 'oddzwon', kto: 'halina' }); o.krok(40, q => !!q); spr(o.kw[0] && o.kw[0].tekst === R.TEKSTY.poPoscigu[0][1], 'po pościgu babcia mówi nie to'); return 'sześć różnych rozmów, co najmniej ' + Math.round(Math.min(...t.slice(1).map((x, i) => x - t[i]))) + ' s między nimi';
  },
  scenka() {
    const s = gra({ zrobione: ['pranie', 'zupa'] }), sc = () => { s.W.scenka = { l: [{ kto: 'halina', txt: 'Cicho!' }], i: 0, od: s.W.t, kon: s.W.t + 1e6, A: { x: 0, y: 0 }, B: null, kto: '' }; }; sc(); s.g.gw = 3; spr(!s.czekaj(300), 'telefon dzwoni w trakcie scenki'); s.W.scenka = null; s.g.gw = 0;
    spr(s.czekaj(120), 'po scence nikt nie dzwoni'); sc(); s.krok(0.2); spr(!s.T.p, 'scenka nie ucisza dzwonka'); s.W.scenka = null; s.T.tel('a', { co: 'oddzwon', kto: 'zdzich' }); s.krok(4); spr(s.g.rozmawia, 'rozmowa się nie zaczęła'); sc(); s.krok(0.2); spr(!s.T.p && !s.g.rozmawia, 'scenka nie kończy rozmowy');
    s.W.scenka = null; const c = gra({ zrobione: ['pranie', 'zupa'], op: { cicho: () => true } }); spr(!c.czekaj(200), 'telefon dzwoni w trakcie otwarcia'); const n = gra({ zrobione: ['pranie', 'zupa'], op: { jest: () => false } }); spr(!n.czekaj(200), 'dzwonią do telefonu, który śpi'); return 'cisza w scence i w otwarciu';
  },
  rywalizacja() { const s = gra({ tryb: 'rywal' }); spr(s.T === null && !s.W.celWolny && !s.W.naKrok, 'w Rywalizacji działają rozmowy'); const m = M.start(S.nowy({ tryb: 'rywal', gracze: [] }), []); spr(R.start({ tryb: 'rywal' }, m, {}) === null, 'w Rywalizacji działają rozmowy (2)'); return 'nikt nie dzwoni'; },
  'szpital i odsiadka'() {
    const s = gra({ zrobione: ['pranie', 'zupa'], zapis: { byly: ['z:taxi', 'z:kebab'] } }), raz = gdzie => { s.g.stan = 'nie'; s.g.gdzie = gdzie; s.krok(4); s.g.stan = 'ok'; const p = s.czekaj(60, 'r:'); if (p) s.odbierz(); return p; }; s.krok(25); s.g.znacznik = [100, 100];
    const a = raz('szpital'), b = raz('komenda'); spr(a && a.id === 'r:szpital' && a.kto === 'halina', 'po szpitalu: ' + (a && a.id)); spr(b && b.id === 'r:komenda' && b.kto === 'siwy', 'po odsiadce: ' + (b && b.id)); spr(!raz('szpital') && !raz('komenda'), 'komentarz drugi raz'); return 'po jednym komentarzu';
  },
  'bez celu'() {
    const byly = ['z:taxi', 'z:kebab', 'z:bazar'], bez = k => ['rampa', 'szpieg', 'krasnal', 'bokiem', 'tunel'].filter(x => x !== k).map(x => 'k:' + x), widz = {};
    { const s = gra(); spr(!s.czekaj(400), 'przed pierwszą misją dzwoni ktoś poza Kasią'); }
    for (const k of ['rampa', 'szpieg', 'krasnal', 'bokiem', 'tunel']) {
      const s = gra({ zrobione: ['pranie', 'zupa', 'taxi'], zapis: { byly: byly.concat(bez(k)) } }), g = s.g, kasa = g.kasa; if (k === 'rampa' || k === 'bokiem') g.auto = { T: S.TYPY.sedan, vx: 100, vy: 0, kto: g }; const p = s.czekaj(300); if (!spr(p && p.id === 'k:' + k, k + ': dzwoni ' + (p && p.id))) continue; spr(s.W.t > 100, k + ': za wcześnie'); s.odbierz(); s.krok(0.5); const u = s.T.umowa; if (!spr(u, k + ': brak umowy')) continue; widz[k] = u.t || '-';
      if (u.x !== undefined) spr(g.cel && g.cel.x === u.x && g.cel.t.startsWith(u.t), k + ': GPS nie prowadzi do umówionego miejsca'); if (u.stat) g.st[u.stat] = (g.st[u.stat] || 0) + u.ile; else if (u.kras !== undefined) s.W.krasnale[u.kras] = 1; else { g.x = u.x; g.y = u.y; } s.krok(0.3); spr(!s.T.umowa && g.kasa === kasa + (u.nag || 0), k + ': wypłata ' + (g.kasa - kasa));
      if (u.nag) { const n = gra({ zrobione: ['pranie', 'zupa', 'taxi'], zapis: { byly: byly.concat(bez(k)) } }); if (k !== 'szpieg') n.g.auto = { T: S.TYPY.sedan, vx: 100, vy: 0, kto: n.g }; n.czekaj(300); n.odbierz(); n.krok(u.czas + 2); spr(!n.T.umowa && n.g.kasa === 0 && n.inf.some(t => /przepadła/.test(t)), k + ': po czasie'); }
    }
    const s = gra({ zrobione: ['pranie', 'zupa', 'taxi'], zapis: { byly: byly } }); s.W.odkryte.dolina = 1; for (let i = 0; i < 6; i++) { const p = s.czekaj(400); if (p) { spr(p.id !== 'k:tunel', 'plotka o tunelu po odkryciu doliny'); s.T.tel('a', { co: 'odrzuc', n: p.nr }); } } const z = gra({ zrobione: ['pranie', 'zupa', 'taxi'], zapis: { byly: byly } }); z.g.znacznik = [100, 100]; spr(!z.czekaj(300), 'przeszkadzają komuś, kto jedzie do znacznika'); return Object.keys(widz).join(', ');
  },
  'kilka osób'() {
    const kto = {}; for (let i = 0; i < 24; i++) { const s = gra({ g: ['a', 'b', 'c', 'd'], zrobione: ['pranie', 'zupa'] }), p = s.czekaj(90); if (!p) { zle.push('nikt nie dzwoni przy czterech osobach'); break; } kto[p.pid] = 1; spr(s.W.gracze.filter(g => s.T.hud(g)).length === 1, 'dzwoni do kilku osób naraz'); if (!i) { const obcy = s.W.gracze.find(g => g.pid !== p.pid); s.T.tel(obcy.pid, { co: 'odbierz', n: p.nr }); spr(s.T.p.stan === 1, 'odebrała nie ta osoba'); s.odbierz(); s.krok(0.2); const z = M.miejsce('zdzich'); spr(s.W.gracze.every(g => g.cel && g.cel.x === z.x), 'GPS do wspólnej misji ma tylko część osób'); s.W.usun(p.pid); s.krok(1); } }
    spr(Object.keys(kto).length > 2, 'zawsze ta sama osoba: ' + Object.keys(kto)); return 'dzwoni do: ' + Object.keys(kto).sort().join(', ');
  },
  odstępy() { // pół godziny z gwiazdkami, wypadkami i krążeniem naraz; po każdym telefonie musi być spokój
    let min = 1e9, naj = 0; for (let n = 0; n < 6; n++) { const s = gra({ g: ['a', 'b'], zrobione: ['pranie', 'zupa', 'taxi'] }); let kon = -1e9, byl = null; s.krok(1800, p => { const t = s.W.t; if (p && !byl) { min = Math.min(min, t - kon); } if (!p && byl) kon = t; byl = p; for (const g of s.W.gracze) { if (Math.random() < 0.0004) g.gw = g.gw ? 0 : 3; if (Math.random() < 0.0002) { g.stan = 'nie'; g.gdzie = Math.random() < 0.5 ? 'szpital' : 'komenda'; g.gw = 0; g.do = t + 4; } if (g.stan === 'nie' && t > g.do) g.stan = 'ok'; } if (p && p.stan === 1 && Math.random() < 0.01) s.T.tel(p.pid, { co: Math.random() < 0.6 ? 'odbierz' : 'odrzuc', n: p.nr }); }); naj = Math.max(naj, s.dzw.length); }
    spr(min > 19.9, 'telefon po telefonie: ' + min.toFixed(1) + ' s'); spr(naj < 20, 'za dużo telefonów w pół godziny: ' + naj); return `najkrótsza przerwa ${min.toFixed(0)} s, najwyżej ${naj} telefonów w pół godziny`;
  },
  zapis() {
    const s = gra({ zrobione: ['pranie', 'zupa'] }); s.czekaj(90); const w = JSON.parse(JSON.stringify(s.T.zapis())); spr(w.nie.a[0] === 'z:taxi' && w.byly.includes('z:taxi'), 'dzwoniący telefon ginie w zapisie'); s.krok(14); const z = JSON.parse(JSON.stringify(s.T.zapis())), d = gra({ zrobione: ['pranie', 'zupa'], zapis: z }); spr(d.T.nieodebrane(d.g).length === 1, 'nieodebrane nie wczytują się'); spr((d.czekaj(90) || {}).id === 'z:kebab', 'to samo zaproszenie drugi raz po wczytaniu');
    d.T.tel('a', { co: 'odbierz' }); d.krok(20); const y = JSON.parse(JSON.stringify(d.T.zapis())), e = gra({ zrobione: ['pranie', 'zupa'], zapis: y }); e.krok(0.2); spr(e.g.cel && e.g.cel.t === 'Wujek Mietek', 'umówiony cel nie przeżywa zapisu');
    for (const smiec of [undefined, null, {}, { byly: 5, nie: 7, cel: 3 }, { byly: ['z:nic', 'constructor', null, 'k:toString', 'z:taxi'], nie: { a: 'x', b: [1, null, 'z:nic', 'p:obiad'] }, cel: 'constructor' }]) { const q = gra({ zrobione: ['pranie', 'zupa'], g: ['a', 'b'], zapis: smiec }); q.krok(1); q.W.gracze.forEach(g => q.T.nieodebrane(g)); spr(!!q.czekaj(120), 'stary albo zepsuty zapis psuje rozmowy: ' + JSON.stringify(smiec)); } return 'stare i zepsute zapisy wczytują się';
  },
  kasia() { // dzwoni co chwilę, słychać ją sama z siebie, a rozłączona oddzwania; nikomu nie blokuje linii
    const licz = (o, sek) => { const s = gra({ kasia: 1, ...o }); if (o.misja) { s.F.rusz(o.misja); for (let i = 0; i < 60 && s.W.scenka; i++) { s.W.scenka.kon = 0; s.krok(0.1); } } s.kw.length = 0; s.krok(sek); return s; }, w = s => s.dzw.filter(q => q.kto === 'kasia'), opis = [];
    for (const [n, o, od, dol, gora] of [['przed misją', {}, 300, 5, 12], ['w praniu', { misja: 'pranie' }, 180, 6, 13], ['po praniu', { zrobione: ['pranie'] }, 600, 8, 18], ['w innej misji', { zrobione: ['pranie'], misja: 'zupa' }, 600, 5, 12]]) { const s = licz(o, od), t = w(s); spr(t.length >= dol && t.length <= gora, `${n}: ${t.length} telefonów w ${od} s`); spr(t[0] && t[0].t < 90, n + ': pierwszy telefon za późno'); spr(s.kw.filter(q => q.kto === 'kasia').length >= t.length - 1, n + ': dzwoni, ale nie krzyczy'); const br = t.filter(q => q.id.startsWith('w:brzuch')).length; spr(br >= Math.floor(t.length / 3), `${n}: o brzuchu ${br} z ${t.length}`); spr(s.kw.every((k, i) => !i || k.t - s.kw[i - 1].t > 1), n + ': kwestie nachodzą na siebie'); spr(!s.T.nieodebrane(s.g).some(q => q[0] === 'kasia'), n + ': Kasia zapycha listę nieodebranych'); opis.push(`${n} co ${Math.round(od / t.length)} s`); }
    const s = gra({ kasia: 1, zrobione: ['pranie'] }), nast = () => { s.krok(300, q => !(q && q.typ === 'w' && q.stan === 1)); return s.T.p; }, t = []; for (let i = 0; i < 3; i++) { const p = nast(); if (!spr(p, 'Kasia nie oddzwania')) return; t.push(s.W.t); if (i) spr(p.id.startsWith('w:gniew'), 'po rozłączeniu mówi nie to: ' + p.id); s.T.tel('a', { co: i === 1 ? 'odbierz' : 'odrzuc', n: p.nr }); if (i === 1) { s.krok(1); s.T.tel('a', { co: 'rozlacz' }); } } spr(t[1] - t[0] < 6 && t[2] - t[1] < 8, 'oddzwania za wolno: ' + t.map(Math.round)); const t0 = s.W.t; nast(); spr(s.W.t - t0 > 85, 'po trzech rozłączeniach nie ma spokoju: ' + (s.W.t - t0).toFixed(0)); s.T.tel('a', { co: 'odbierz' }); const z = JSON.stringify(s.T.zapis()); spr(!/w:/.test(z), 'krzyki Kasi trafiają do zapisu: ' + z);
    const n = gra({ kasia: 1, zrobione: ['pranie', 'zupa'] }); n.krok(150); spr(n.dzw.some(q => q.id === 'z:taxi'), 'przez Kasię nikt nie zaprasza do misji: ' + n.dzw.map(q => q.id)); const st = gra({ kasia: 1, zapis: { byly: ['w:po:1'], nie: { a: ['w:po:1', 'w:nic:9', 'w:po:99'] } } }); spr(!st.T.nieodebrane(st.g).length, 'śmieci w zapisie'); const sz = gra({ kasia: 1, zrobione: ['zupa', 'taxi'], zapis: { byly: ['z:taxi', 'z:kebab', 'z:bazar'] } }); sz.krok(400, () => sz.T.cel !== 'kasia'); spr(sz.T.cel === 'kasia' && !sz.T.nieodebrane(sz.g).length, 'stary zapis bez prania: zaproszenie Kasi nie odbiera się samo'); return opis.join(', ');
  },
  'prawdziwy świat'() { // z fizyką: gracz idzie ulicą, telefon dzwoni, rozmowa leci
        const W = S.nowy({ tryb: 'fabula', gracze: [{ pid: 'a', nick: 'Ala', postac: 'x' }] }), F = M.start(W, ['pranie', 'zupa']), T = R.start(W, F, null), g = W.gracze[0], kw = []; T.kasia = Infinity; let p = null, i, od = 0; g.x = 4560; g.y = 3680;
    for (i = 0; i < 90 * 30; i++) { const a = i / 90; g.k = [Math.cos(a), Math.sin(a)]; g.nietyk = W.t + 5; g.hp = 100; W.krok(1 / 30); for (const z of W.zd) if (z.co === 'kwestia') kw.push(z.tekst); W.zd.length = 0; if (T.p && T.p.stan === 1 && !p) { p = T.p; od = W.t; } if (p && T.p && T.p.stan === 1 && W.t - od > 2) T.tel('a', { co: 'odbierz', n: p.nr }); if (p && !T.p) break; }
    spr(p && p.id === 'z:taxi', 'w prawdziwym świecie nikt nie dzwoni'); spr(kw.length === 3, 'kwestii: ' + kw.length); W.krok(1 / 30); spr(g.cel && g.cel.t === 'Zdzich', 'GPS: ' + JSON.stringify(g.cel)); return 'dzwoni po ' + od.toFixed(0) + ' s';
  }
};
let ile = 0; for (const [n, f] of Object.entries(testy)) { const przed = zle.length; let w = ''; try { w = f() || ''; } catch (e) { zle.push(n + ': ' + e.stack.split('\n').slice(0, 3).join(' ')); } console.log((zle.length > przed ? 'ŹLE ' : 'ok  ') + n + '  ' + w); ile++; }
if (zle.length) { console.log('\n' + zle.join('\n')); process.exit(1); } console.log(ile + ' przypadków, wszystko gra');
