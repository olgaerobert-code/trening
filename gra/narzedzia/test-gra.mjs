// Pełna partia z botami: TV + telefony, przez serwer lokalny.
//   node gra/narzedzia/test-gra.mjs [ile graczy] [tempo] [plan] [katalog na zrzuty]
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import { mkdirSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const [N = 4, TEMPO = 3, PLAN = 'pytania,pinezka,naoko,kolejka,sciema,ktoznas,trzepak,refleks,kalambury,melodia,tasma,byk,pytania,final', KAT] = process.argv.slice(2);
const PORT = Number(process.env.PORT) || 8100 + process.pid % 800, URL0 = `http://localhost:${PORT}/`; if (KAT) mkdirSync(KAT, { recursive: true });
const srv = spawn('node', [fileURLToPath(new URL('../serwer.mjs', import.meta.url)), PORT], { stdio: 'ignore' }); await new Promise(r => setTimeout(r, 700));
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const bledy = [];
const pilnuj = (p, kto) => { p.on('pageerror', e => bledy.push(`${kto}: ${e.message}`)); p.on('console', m => m.type() === 'error' && bledy.push(`${kto} konsola: ${m.text()}`)); };
const tv = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); pilnuj(tv, 'TV');
await tv.goto(`${URL0}?tv&test&tempo=${TEMPO}&plan=${PLAN}`); await tv.keyboard.press('Enter'); await tv.waitForSelector('.kod b');
const kod = (await tv.locator('.kod').innerText()).replace(/\s/g, ''); const NICKI = ['Ola', 'Robert', 'Babcia Zosia', 'Kuba', 'Hania', 'Wujek Staś', 'Marta', 'Tomek', 'Ania', 'Leon'];
const zdj = async (p, n) => { if (KAT) await p.screenshot({ path: `${KAT}/${n}.png` }); };
const tel = []; for (let i = 0; i < N; i++) {
  const p = await (await b.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true })).newPage(); pilnuj(p, NICKI[i]); tel.push(p);
  await p.goto(`${URL0}?k=${kod}`); await p.waitForSelector('#nick'); if (!i) await zdj(p, 'tel-postac'); await p.fill('#nick', NICKI[i]); if (i === 2) await p.check('#fory'); await p.click('.duzy'); await p.waitForSelector(i ? '.info' : '.szef');
}
await tv.waitForTimeout(700); await zdj(tv, '00-poczekalnia'); await zdj(tel[0], 'tel-szef'); await zdj(tel[1], 'tel-czeka'); await tel[0].click('#start');
const los = n => Math.floor(Math.random() * n), widziane = new Set(), spij = ms => new Promise(r => setTimeout(r, ms));
let koniec = false;
const bot = async (p, i) => {
  let ostatni = '';
  while (!koniec) {
    await spij(120); let typ; try { typ = await p.evaluate(() => document.body.getAttribute('data-typ')); } catch { continue; }
    const slad = typ + await p.evaluate(() => (document.querySelector('.pyt,#karta,h1') || {}).textContent || '').catch(() => ''); if (typ !== 'tasma' && typ !== 'trzepak' && slad === ostatni) continue;
    const kl = (s, o) => p.click(s, { timeout: 700, ...o }).catch(() => {});
    if (KAT && !widziane.has(typ) && typ !== 'refleks') { widziane.add(typ); await spij(60); await zdj(p, 'tel-' + typ); }
    ostatni = slad; await spij(150 + los(500));
    if (typ === 'abcd') { for (let k = 0; k < 8; k++) if (await p.locator('.mroz').count()) await kl('.mroz'); if (await p.locator('.zupa').count()) { if (KAT) await zdj(p, 'tel-zupa'); await p.evaluate(() => document.querySelectorAll('.zupa').forEach(e => e.remove())); } await kl(`.cztery button:not(:disabled) >> nth=${los(3)}`); }
    else if (typ === 'psota') { if (i < 3) { await kl(`.kto3 button >> nth=${i}`); if (i < 2) await kl(`#komu button >> nth=${los(N - 1)}`); } else await kl('[data-c=nic]'); }
    else if (typ === 'lista') await kl(`.lista button:not(:disabled) >> nth=${los(3)}`);
    else if (typ === 'slowa') await kl(`.slowa button >> nth=${los(5)}`);
    else if (typ === 'tekst') { await p.fill('#txt', ['zielone kapcie', 'Trzy śledzie', 'stara ciotka', '<b>hak</b>'][i % 4]).catch(() => {}); await kl('.duzy'); }
    else if (typ === 'liczba') { for (const c of String(10 + los(3000))) await kl(`.klaw [data-x="${c}"]`); await kl('.klaw .ok'); }
    else if (typ === 'kolejka') { for (const k of [0, 1, 2]) await kl(`.opcje button >> nth=${k}`); await kl('#ok'); }
    else if (typ === 'mapa') { if (!i) { await kl('[data-z="1.6"]'); } await kl('#okno svg', { position: { x: 120 + los(150), y: 120 + los(200) } }); if (KAT && !widziane.has('mapa2')) { widziane.add('mapa2'); await zdj(p, 'tel-mapa-pin'); } await kl('#ok'); }
    else if (typ === 'trzepak') await kl('#trz');
    else if (typ === 'refleks') { if (i === 3) await kl('#trz'); else { await tv.waitForSelector('.refleks.teraz', { timeout: 9000 }).catch(() => {}); await kl('#trz'); } }
    else if (typ === 'tasma') await kl(`.dwa button >> nth=${los(2)}`);
    else if (typ === 'kalambury') { if (await p.locator('#cv').count()) { const q = await p.locator('#cv').boundingBox(); await p.mouse.move(q.x + 60, q.y + 60); await p.mouse.down(); for (let a = 0; a < 40; a++) await p.mouse.move(q.x + 180 + 90 * Math.cos(a / 5), q.y + 130 + 70 * Math.sin(a / 6)); await p.mouse.up(); if (KAT) await zdj(p, 'tel-rysuje'); } else { await p.fill('#txt', 'kaktus').catch(() => {}); await kl('.duzy'); const h = await Promise.all(tel.map(t => t.locator('.rys .pyt b').textContent({ timeout: 100 }).catch(() => ''))); await spij(1500); if (h.join('')) { await p.fill('#txt', h.join('')).catch(() => {}); await kl('.duzy'); } } }
    else if (typ === 'stawka') { await kl(`.szybkie button >> nth=${1 + los(3)}`); await kl('#ok'); }
    else if (typ === 'info') await kl(`.rzuty button >> nth=${los(4)}`);
  }
};
const boty = tel.map(bot); let nr = 1, bylo = '', t0 = Date.now(), wyszlo = '';
while (Date.now() - t0 < 900000) {
  await spij(250); const s = await tv.evaluate(() => { const e = document.querySelector('#scena > *'); return e ? e.className + '|' + document.querySelectorAll('.dobra,.jest,.naj,.cel,.zla,#wyn li,.wybrana,.teraz').length : ''; });
  if (KAT && s !== bylo && nr < 260) { bylo = s; await spij(350); await zdj(tv, String(nr++).padStart(3, '0') + '-' + s.replace(/[^a-z0-9]+/g, '_')); }
  if (/^podium/.test(s)) { wyszlo = 'podium'; await spij(900); await zdj(tv, 'zz-podium'); await zdj(tel[0], 'tel-koniec'); break; } if (await tv.locator('text=Coś się przypaliło').count()) { wyszlo = 'AWARIA'; break; }
}
const pkt = await tv.evaluate(() => TV.gracze().map(g => g.nick + ' ' + g.pkt)); koniec = true; await Promise.all(boty);
if (wyszlo === 'podium') { await tel[0].click('#ok', { timeout: 3000 }).catch(e => bledy.push('brak „Jeszcze raz”: ' + e.message)); await tv.waitForSelector('#pocz', { timeout: 5000 }).catch(() => bledy.push('nie wrócił do poczekalni')); }
console.log(`${wyszlo || 'LIMIT CZASU'} po ${Math.round((Date.now() - t0) / 1000)} s; ${pkt.join(', ')}`); [...new Set(bledy)].forEach(e => console.log('BŁĄD', e));
await b.close(); srv.kill(); process.exit(wyszlo === 'podium' && !bledy.length ? 0 : 1);
