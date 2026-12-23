// Buduje gra/dane/mapy.js z Natural Earth (domena publiczna).
// node gra/narzedzia/mapy.mjs <katalog z plikami .geojson>
import { readFileSync, writeFileSync } from 'node:fs';
const kat = process.argv[2];
const czytaj = n => JSON.parse(readFileSync(`${kat}/${n}.geojson`, 'utf8')).features;
const my = la => Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360)) * 180 / Math.PI;

function mapa(ramka, szer) {
  const [lo0, la0, lo1, la1] = ramka;
  const k = szer / (lo1 - lo0), gora = my(la1), wys = Math.round((gora - my(la0)) * k);
  const p = ([lo, la]) => [Math.round((lo - lo0) * k), Math.round((gora - my(Math.max(-84, Math.min(84, la)))) * k)];
  const linia = (pts, zamknij, minPole = 0) => {
    const o = [];
    for (const q of pts) { const a = p(q), b = o[o.length - 1]; if (!b || a[0] !== b[0] || a[1] !== b[1]) o.push(a); }
    if (o.length < (zamknij ? 4 : 2)) return '';
    const xs = o.map(q => q[0]), ys = o.map(q => q[1]);
    if (Math.max(...xs) < 0 || Math.min(...xs) > szer || Math.max(...ys) < 0 || Math.min(...ys) > wys) return '';
    if (zamknij && (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys)) < minPole) return '';
    // punkty na prostej wypadają
    const s = [o[0]];
    for (let i = 1; i < o.length - 1; i++) {
      const [a, b, c] = [s[s.length - 1], o[i], o[i + 1]];
      if ((b[0] - a[0]) * (c[1] - a[1]) !== (b[1] - a[1]) * (c[0] - a[0])) s.push(b);
    }
    s.push(o[o.length - 1]);
    let d = `M${s[0]}`, w = s[0];
    for (const q of s.slice(1)) { d += `l${q[0] - w[0]},${q[1] - w[1]}`.replace(',-', '-'); w = q; }
    return d + (zamknij ? 'z' : '');
  };
  const ksztalt = (f, minPole) => {
    const g = f.geometry;
    if (g.type === 'LineString') return linia(g.coordinates);
    if (g.type === 'MultiLineString') return g.coordinates.map(c => linia(c)).join('');
    const pol = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
    return pol.map(q => q.map(r => linia(r, true, minPole)).join('')).join('');
  };
  return { ramka, szer, wys, ksztalt };
}

const wyj = {};
{
  const m = mapa([13.9, 48.85, 24.35, 55.0], 1500);
  const woj = czytaj('ne_10m_admin_1_states_provinces').filter(f => f.properties.adm0_a3 === 'POL');
  const rzeki = czytaj('ne_10m_rivers_lake_centerlines').filter(f => /^(Vistula|Wis|Oder|Odra|Warta|Bug|Narew|San|Noteć|Notec|Pilica)/.test(f.properties.name || ''));
  console.log('województw', woj.length, 'rzeki', [...new Set(rzeki.map(f => f.properties.name))].join());
  const sasiedzi = czytaj('ne_50m_admin_0_countries').filter(f => ['DEU', 'CZE', 'SVK', 'UKR', 'BLR', 'LTU', 'RUS', 'DNK', 'SWE', 'LVA', 'HUN', 'AUT'].includes(f.properties.ADM0_A3));
  wyj.polska = { ramka: m.ramka, szer: m.szer, wys: m.wys, tlo: sasiedzi.map(f => m.ksztalt(f, 30)).join(''), lad: woj.map(f => m.ksztalt(f, 30)), rzeki: rzeki.map(f => m.ksztalt(f)).join('') };
}
{
  const m = mapa([-24.5, 34.3, 45, 70.5], 1500);
  wyj.europa = { ramka: m.ramka, szer: m.szer, wys: m.wys, lad: czytaj('ne_50m_admin_0_countries').map(f => m.ksztalt(f, 20)).filter(Boolean) };
}
{
  const m = mapa([-170, -56, 190, 76], 1800);
  const kraje = czytaj('ne_110m_admin_0_countries').filter(f => f.properties.ADM0_A3 !== 'ATA');
  wyj.swiat = { ramka: m.ramka, szer: m.szer, wys: m.wys, lad: kraje.map(f => m.ksztalt(f, 6)).filter(Boolean) };
}
const plik = new URL('../dane/mapy.js', import.meta.url);
writeFileSync(plik, '/* Granice: Natural Earth (domena publiczna). Plik z gra/narzedzia/mapy.mjs — nie edytuj ręcznie. */\nvar MAPY = ' + JSON.stringify(wyj) + ';\n');
for (const k in wyj) console.log(k, wyj[k].szer, wyj[k].wys, JSON.stringify(wyj[k]).length);
