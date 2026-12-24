#!/usr/bin/env node
// Serwer lokalny gry „Krzywogród”: strona + przekaźnik na domowe Wi-Fi, bez internetu i bez paczek.
//   node gra/serwer.mjs [port]
// Przekaźnik mówi tym samym protokołem co Supabase Realtime (tylko broadcast).
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { fileURLToPath } from 'node:url';
import { normalize, extname, join, sep } from 'node:path';

const PORT = Number(process.argv[2] || process.env.PORT || 8080);
const KAT = fileURLToPath(new URL('.', import.meta.url));
const TYPY = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const ip = () => Object.values(networkInterfaces()).flat().filter(i => i.family === 'IPv4' && !i.internal).map(i => i.address)
  .sort((a, b) => b.startsWith('192.168.') - a.startsWith('192.168.'))[0] || 'localhost';

const http = createServer(async (q, r) => {
  let s; try { s = decodeURIComponent(new URL(q.url, 'http://x').pathname); } catch { r.writeHead(400).end(); return; }
  if (s === '/adres') { r.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ adres: `http://${ip()}:${PORT}/` })); return; }
  if (s.endsWith('/')) s += 'index.html';
  const plik = normalize(join(KAT, s));
  if (!plik.startsWith(KAT) || plik.slice(KAT.length).split(sep).some(c => c.startsWith('.'))) { r.writeHead(403).end(); return; }
  try { const d = await readFile(plik); r.writeHead(200, { 'content-type': TYPY[extname(plik)] || 'application/octet-stream', 'cache-control': 'no-cache' }).end(d); }
  catch { r.writeHead(404).end('Nie ma takiego pliku'); }
});

const kanaly = new Map(); // topic → Set gniazd
http.on('upgrade', (q, g) => {
  const k = q.headers['sec-websocket-key'];
  if (!k || !q.url.startsWith('/realtime/')) { g.destroy(); return; }
  g.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' +
    createHash('sha1').update(k + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64') + '\r\n\r\n');
  g.setNoDelay(true);
  const moje = new Set();
  const ramka = (op, d) => {
    if (g.destroyed) return;
    const n = d.length, h = n < 126 ? Buffer.from([0x80 | op, n]) : n < 65536 ? Buffer.from([0x80 | op, 126, n >> 8, n & 255]) : (() => { const b = Buffer.alloc(10); b[0] = 0x80 | op; b[1] = 127; b.writeBigUInt64BE(BigInt(n), 2); return b; })();
    g.write(Buffer.concat([h, d]));
  };
  g.poslij = o => ramka(1, Buffer.from(JSON.stringify(o)));
  const wyjdz = t => { moje.delete(t); const s = kanaly.get(t); if (s) { s.delete(g); if (!s.size) kanaly.delete(t); } };
  const naTekst = txt => {
    let m; try { m = JSON.parse(txt); } catch { return; } if (!m || typeof m !== 'object') return;
    const odp = () => g.poslij({ topic: m.topic, event: 'phx_reply', payload: { status: 'ok', response: {} }, ref: m.ref });
    if (m.event === 'heartbeat') odp();
    else if (m.event === 'phx_join') { if (!kanaly.has(m.topic)) kanaly.set(m.topic, new Set()); kanaly.get(m.topic).add(g); moje.add(m.topic); odp(); }
    else if (m.event === 'phx_leave') { wyjdz(m.topic); odp(); }
    else if (m.event === 'broadcast' && moje.has(m.topic)) for (const x of kanaly.get(m.topic)) if (x !== g) x.poslij({ topic: m.topic, event: 'broadcast', payload: m.payload, ref: null });
  };
  let b = Buffer.alloc(0), czesci = [];
  g.on('data', d => {
    b = Buffer.concat([b, d]);
    for (;;) {
      if (b.length < 2) return;
      const fin = b[0] & 0x80, op = b[0] & 15, mask = b[1] & 0x80; let n = b[1] & 127, o = 2;
      if (n === 126) { if (b.length < 4) return; n = b.readUInt16BE(2); o = 4; }
      else if (n === 127) { if (b.length < 10) return; n = Number(b.readBigUInt64BE(2)); o = 10; }
      if (!mask || n > 1e6) { g.destroy(); return; }
      if (b.length < o + 4 + n) return;
      const kl = b.subarray(o, o + 4), t = Buffer.from(b.subarray(o + 4, o + 4 + n));
      for (let i = 0; i < n; i++) t[i] ^= kl[i & 3];
      b = b.subarray(o + 4 + n);
      if (op === 8) { ramka(8, Buffer.alloc(0)); g.end(); return; }
      if (op === 9) { ramka(10, t); continue; }
      if (op === 10) continue;
      czesci.push(t);
      if (fin) { naTekst(Buffer.concat(czesci).toString('utf8')); czesci = []; }
    }
  });
  g.on('error', () => {});
  g.on('close', () => [...moje].forEach(wyjdz));
});
http.listen(PORT, () => console.log(`\n  KRZYWOGRÓD gotowy.\n\n  Na telewizorze otwórz:  http://${ip()}:${PORT}/\n  Telefony: to samo Wi-Fi, zeskanujcie kod z ekranu.\n\n  Ctrl+C kończy.\n`));
