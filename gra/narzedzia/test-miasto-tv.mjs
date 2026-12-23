// Miasto w prawdziwej przeglądarce: TV + telefony z padem, przez serwer lokalny.
//   node gra/narzedzia/test-miasto-tv.mjs [ile graczy] [sekundy rundy] [katalog na zrzuty]
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import { mkdirSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const N = Number(process.argv[2]) || 3, SEK = Number(process.argv[3]) || 60, KAT = process.argv[4], PORT = Number(process.env.PORT) || 8960, U = `http://localhost:${PORT}/`, SB = process.env.SIEC ? '&siec=supabase' : '', spij = ms => new Promise(r => setTimeout(r, ms)); if (KAT) mkdirSync(KAT, { recursive: true });
const srv = spawn('node', [fileURLToPath(new URL('../serwer.mjs', import.meta.url)), PORT], { stdio: 'ignore' }); await spij(700);
// SIEC=1 łączy przez prawdziwe Supabase; bez mDNS, bo w kontenerze nie ma kto rozgłaszać nazw .local; P2P=0 wyłącza skrót i sprawdza zwykły kanał
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--disable-features=WebRtcHideLocalIpsWithMdns'] }), bledy = [], ok = t => console.log('  ok ', t);
const strona = async (o, kto) => { const p = await (await b.newContext(o)).newPage(); p.on('pageerror', e => bledy.push(`${kto}: ${e.message}`)); p.on('console', m => m.type() === 'error' && bledy.push(`${kto} konsola: ${m.text()}`)); if (process.env.P2P === '0') await p.addInitScript(() => { delete window.RTCPeerConnection; }); return p; };
const zdj = async (p, n) => { if (KAT) await p.screenshot({ path: `${KAT}/${n}.png` }); }, NICKI = ['Ola', 'Robert', 'Babcia Zosia', 'Kuba', 'Hania', 'Wujek Staś', 'Marta', 'Tomek', 'Ania', 'Leon'];
try {
  const tv = await strona({ viewport: { width: 1280, height: 720 } }, 'TV'); await tv.goto(`${U}?tv&test&sek=${SEK}${SB}`); await tv.keyboard.press('Enter'); await tv.waitForSelector('.kod b'); const kod = (await tv.locator('.kod').innerText()).replace(/\s/g, '');
  const TEL = i => ({ viewport: i % 2 ? { width: 390, height: 760 } : { width: 780, height: 360 }, hasTouch: true, isMobile: true }), tel = [];
  const wejdz = async i => { const p = await strona(TEL(i), NICKI[i]); await p.goto(`${U}?k=${kod}${SB}`); await p.waitForSelector('#nick'); await p.fill('#nick', NICKI[i]); await p.click('.duzy'); tel.push(p); return p; };
  for (let i = 0; i < Math.max(1, N - 1); i++) { const p = await wejdz(i); await p.waitForSelector(i ? '.info' : '#start'); }
  await tel[0].click('[data-tryb=miasto]'); await tv.waitForSelector('text=Wybrane: Chryja'); await zdj(tel[0], 'tel-wybor'); await tel[0].click('#start'); await tv.waitForSelector('.miastoZ'); await spij(700); await zdj(tv, '0-zapowiedz'); ok('gospodarz wybiera miasto i startuje');
  await tel[0].waitForSelector('.pad', { timeout: 15000 }); await tv.waitForSelector('#miasto canvas'); await spij(900);
  // gałka: palec na polu, przesunięcie w prawo
  const cdp = await Promise.all(tel.map(p => p.context().newCDPSession(p))), dotyk = async (i, typ, pkt) => cdp[i].send('Input.dispatchTouchEvent', { type: typ, touchPoints: pkt });
  const g = await tel[0].locator('#gal').boundingBox(), sx = g.x + g.width / 2, sy = g.y + g.height / 2, poz = () => tv.evaluate(() => { const g = Miasto.swiat().gracze[0]; return [g.x, g.y]; });
  const p0 = await poz(); await dotyk(0, 'touchStart', [{ x: sx, y: sy, id: 1 }]); await dotyk(0, 'touchMove', [{ x: sx, y: sy + 50, id: 1 }]); await spij(700); const p1 = await poz(); assert.ok(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) > 40, 'gałka nie rusza postacią ' + p0 + ' → ' + p1); ok('gałka prowadzi postać (' + Math.round(p1[1] - p0[1]) + ' j. w dół)');
  // dwa palce naraz: gałka i rzut
  const bb = await tel[0].locator('#bB').boundingBox(); await dotyk(0, 'touchStart', [{ x: sx, y: sy + 50, id: 1 }, { x: bb.x + 40, y: bb.y + 40, id: 2 }]); await tv.waitForFunction(() => Miasto.swiat().pociski.length || Miasto.swiat().gracze[0].zaladuje > 0, null, { timeout: 3000 }); ok('rzut drugim palcem bez puszczania gałki');
  await dotyk(0, 'touchEnd', []); await spij(400); assert.deepEqual(await tv.evaluate(() => Miasto.swiat().gracze[0].k), [0, 0]); ok('puszczona gałka zatrzymuje');
  // wsiadanie: podstawiamy auto obok
  await tv.evaluate(() => { const W = Miasto.swiat(), g = W.gracze[0]; g.x = 2250; g.y = 1760; W.auta.forEach(c => { if (Math.hypot(c.x - 2250, c.y - 1760) < 200) c.zgas = true; }); }); await spij(150); await tv.evaluate(() => { const W = Miasto.swiat(); W.auto('fura', 2284, 1760, -Math.PI / 2); W.gracze[0].x = 2250; W.gracze[0].y = 1760; });
  await tel[0].waitForSelector('#bA.jest', { timeout: 4000 }); await tel[0].tap('#bA'); await tel[0].waitForSelector('text=Wysiądź', { timeout: 4000 }); assert.equal(await tv.evaluate(() => Miasto.swiat().gracze[0].auto.typ), 'fura'); ok('przycisk wsiada, telefon pokazuje auto');
  if (N > 1) { const p = await wejdz(N - 1); await p.waitForSelector('.pad', { timeout: 8000 }); await tv.waitForFunction(n => document.querySelectorAll('.okno[data-i]').length === n, N, { timeout: 4000 }); ok('spóźniony gracz dostaje pad i własny kadr'); cdp.push(await p.context().newCDPSession(p)); }
  const p2p = (await tv.evaluate(() => Miasto.stan())).p2p; if (process.env.P2P === '0') assert.equal(p2p, 0); else assert.ok(p2p >= 1, 'brak łącza bezpośredniego'); ok('łącze bezpośrednie: ' + p2p + ' z ' + tel.length);
  // jazda botów
  let koniec = false; const bot = async (p, i) => { const q = await p.locator('#gal').boundingBox(); if (!q) return; const cx = q.x + q.width / 2, cy = q.y + q.height / 2; let a = -1.57; await dotyk(i, 'touchStart', [{ x: cx, y: cy, id: 1 }]); while (!koniec) { a += (Math.random() - 0.5) * 1.3; await dotyk(i, 'touchMove', [{ x: cx + Math.cos(a) * 52, y: cy + Math.sin(a) * 52, id: 1 }]).catch(() => {}); if (i && Math.random() < 0.3) await p.evaluate(() => { const e = document.querySelector('#bA:not(.x)'); if (e && e.textContent.indexOf('Wsiądź') >= 0) e.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 9 })); }).catch(() => {}); await spij(330); } };
  tel.forEach((p, i) => bot(p, i).catch(() => {})); await spij(1500); await zdj(tv, '1-gra'); await zdj(tel[0], 'tel-pad'); if (tel[1]) await zdj(tel[1], 'tel-pad2');
  await tv.evaluate(() => { const W = Miasto.swiat(); W.podpadl(W.gracze[0], 2.2); W.nowaImpreza('walizka'); }); await spij(2600); await zdj(tv, '2-poscig'); await zdj(tel[0], 'tel-poscig');
  // pauza i odświeżenie telewizora w środku rundy
  await tel[0].click('#menu'); await tel[0].click('[data-c=pauza]'); await tv.waitForSelector('body.pauza'); const t1 = await tv.evaluate(() => Miasto.swiat().t); await spij(500); assert.equal(await tv.evaluate(() => Miasto.swiat().t), t1); await tel[0].click('#wzn'); await tv.waitForSelector('body:not(.pauza)'); ok('pauza zatrzymuje miasto');
  const st = await tv.evaluate(() => { const W = Miasto.swiat(); W.gracze[0].kasa = 777; return Miasto.stan(); }); console.log('      klatka śr.', st.sr.toFixed(1), 'ms, praca', st.koszt.toFixed(1), 'ms, skala', st.skala); await spij(800);
  if (!process.env.BEZODSW) { await tv.waitForTimeout(4200); await tv.reload(); await tv.waitForSelector('#miasto canvas', { timeout: 12000 }); assert.ok(await tv.evaluate(() => Miasto.swiat().gracze[0].kasa) >= 100); await tel[0].waitForSelector('.pad'); ok('odświeżony TV wraca do miasta z kasą graczy'); }
  await zdj(tv, '3-koniec'); await tel[0].click('#menu'); await tel[0].click('[data-c=pomin]'); koniec = true; await tv.waitForSelector('.podium', { timeout: 20000 }); await tel[0].waitForSelector('text=/\\d zł/'); await spij(700); await zdj(tv, '4-podium'); await zdj(tel[0], 'tel-koniec'); ok('po rundzie jest podium, kasa liczy się jako wynik');
  await tel[0].click('#ok'); await tv.waitForSelector('#pocz'); ok('powrót do poczekalni');
} catch (e) { bledy.push(e.stack.split('\n').slice(0, 7).join('\n')); }
[...new Set(bledy)].forEach(e => console.log('BŁĄD', e)); await b.close(); srv.kill(); console.log(bledy.length ? 'NIE PRZESZŁO' : 'OK miasto na TV'); process.exit(bledy.length ? 1 : 0);
