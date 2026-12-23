// Awarie z życia: odświeżony TV, telefon odświeżony w trakcie pytania, pauza, wyjście gospodarza,
// dołączenie w trakcie, zajęta postać, zły kod, czytelność QR.   node gra/narzedzia/test-awarie.mjs
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const PORT = Number(process.env.PORT) || 8950, U = `http://localhost:${PORT}/`, spij = ms => new Promise(r => setTimeout(r, ms));
const srv = spawn('node', [fileURLToPath(new URL('../serwer.mjs', import.meta.url)), PORT], { stdio: 'ignore' }); await spij(700);
const b = await chromium.launch(), bledy = []; const ok = t => console.log('  ok ', t);
const strona = async o => { const c = await b.newContext(o), p = await c.newPage(); p.on('pageerror', e => bledy.push(e.message)); return p; };
const TEL = { viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true };
try {
  const tv = await strona({ viewport: { width: 1280, height: 720 } }); await tv.goto(U + '?tv&test&plan=pytania,naoko,final'); await tv.waitForSelector('.kod b');
  const kod = (await tv.locator('.kod').innerText()).replace(/\s/g, '');
  const wejdz = async (nick, i) => { const p = await strona(TEL); await p.goto(`${U}?k=${kod}`); await p.waitForSelector('#nick'); await p.fill('#nick', nick); if (i !== undefined) await p.click(`#siatka button >> nth=${i}`); await p.click('.duzy'); return p; };
  const zly = await strona(TEL); await zly.goto(U + '?pilot'); await zly.fill('#kod', 'zzzz'); await zly.click('.duzy'); const zlyKod = zly.waitForSelector('text=Nie widzę telewizora', { timeout: 14000 });
  // uśpiony Supabase: przez pierwsze 11 s odrzuca wejścia na kanały
  const zimny = (async () => {
    const t0 = Date.now(), chlod = async p => { await p.routeWebSocket(/realtime/, ws => { const s = ws.connectToServer(); ws.onMessage(m => { const j = JSON.parse(m); if (j.event === 'phx_join' && Date.now() - t0 < 11000) ws.send(JSON.stringify({ topic: j.topic, event: 'phx_reply', ref: j.ref, payload: { status: 'error', response: {} } })); else s.send(m); }); }); return p; };
    const t = await chlod(await strona({ viewport: { width: 1280, height: 720 } })); await t.goto(U + '?tv&test'); await t.waitForSelector('text=Łączę z siecią'); const k = (await t.locator('.kod').innerText()).replace(/\s/g, '');
    const f = await chlod(await strona(TEL)); await f.goto(`${U}?k=${k}`); await f.waitForSelector('text=sieć się rozgrzewa', { timeout: 9000 }); await f.waitForSelector('#nick', { timeout: 12000 }); await t.waitForSelector('text=Czekam na pierwszego gracza');
  })();
  zimny.catch(() => {}); zlyKod.catch(() => {});
  const a = await wejdz('Ola', 0); await a.waitForSelector('#start'); const c = await wejdz('Robert', 3); await c.waitForSelector('.info');
  const d = await strona(TEL); await d.goto(`${U}?k=${kod}`); await d.waitForSelector('#siatka'); assert.ok(await d.locator('#siatka button >> nth=0').isDisabled()); ok('zajętej postaci nie da się wziąć');
  await tv.evaluate(() => 1); await a.click('#start'); await a.waitForSelector('.psota', { timeout: 20000 }); await a.click('[data-c=x2]'); await c.click('[data-c=nic]');
  await a.waitForSelector('.cztery', { timeout: 20000 }); await a.click('.cztery button >> nth=1'); await a.waitForSelector('.wyslane'); await spij(300);
  await a.reload(); await a.waitForSelector('.cztery'); assert.ok(await a.locator('body.wyslane').count()); ok('telefon odświeżony po odpowiedzi pamięta, że odpowiedział');
  await a.click('#menu'); await a.click('[data-c=pauza]'); await tv.waitForSelector('body.pauza'); const s1 = await tv.evaluate(() => TV.zostalo()); await spij(1500); const s2 = await tv.evaluate(() => TV.zostalo()); assert.equal(s1, s2); await c.waitForSelector('body.pauza'); ok('pauza zatrzymuje czas na TV i telefonach');
  await a.click('#wzn'); await tv.waitForSelector('body:not(.pauza)'); await spij(200); assert.ok(await tv.evaluate(() => TV.zostalo()) <= s1); await c.click('.cztery button >> nth=0'); ok('po wznowieniu da się odpowiadać');
  await d.fill('#nick', 'Późny'); await d.click('.duzy'); await tv.waitForSelector('.gracz >> text=Późny'); ok('można dołączyć w trakcie gry');
  await tv.waitForSelector('.tab.dobra', { timeout: 8000 }); const pkt = await tv.evaluate(() => TV.gracze().map(g => g.nick + g.pkt).join()); await spij(200);
  await tv.reload(); await tv.waitForSelector('text=Wracamy do gry'); assert.equal((await tv.locator('#kodMaly').innerText()).trim(), kod); assert.equal((await tv.evaluate(() => TV.gracze().map(g => g.nick).join())), 'Ola,Robert,Późny'); ok('odświeżony TV wraca do gry z tym samym kodem i graczami (' + pkt + ')');
  await a.waitForSelector('text=Zrobisz psotę?', { timeout: 25000 }).catch(() => a.waitForSelector('.cztery', { timeout: 15000 })); ok('telefony same wróciły do odświeżonego TV');
  await a.context().close(); await c.waitForSelector('#menu', { timeout: 22000 }); ok('po wyjściu gospodarza rządzi następny gracz');
  await c.click('#menu'); await c.click('[data-c=koniec]'); await c.click('[data-c=koniec]'); await tv.waitForSelector('#pocz', { timeout: 6000 }); ok('gospodarz kończy grę, TV wraca do poczekalni');
  await zlyKod; ok('zły kod daje jasny komunikat');
  await zimny; ok('powolny start sieci: TV i telefon czekają zamiast się poddać');
  const JS = process.env.JSQR; if (JS) { const r = createRequire(JS + '/'); const jsQR = r('jsqr'), { PNG } = r('pngjs'); const o = PNG.sync.read(await tv.locator('.qr').screenshot()); const q = jsQR(new Uint8ClampedArray(o.data), o.width, o.height); assert.equal(q && q.data, `${U}?k=${kod}`); ok('kod QR prowadzi do ' + q.data); }
} catch (e) { bledy.push(e.stack.split('\n').slice(0, 6).join('\n')); }
[...new Set(bledy)].forEach(e => console.log('BŁĄD', e)); await b.close(); srv.kill(); console.log(bledy.length ? 'NIE PRZESZŁO' : 'OK awarie'); process.exit(bledy.length ? 1 : 0);
