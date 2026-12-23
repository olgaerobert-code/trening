// node gra/narzedzia/test-rdzen.mjs
import { readFileSync } from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const c = vm.createContext({}); for (const p of ['js/rdzen', 'dane/mapy']) vm.runInContext(readFileSync(new URL(`../${p}.js`, import.meta.url), 'utf8'), c);
const R = c.Rdzen;
assert.equal(R.trafienie('Pierog', 'pieróg'), 2); assert.equal(R.trafienie('pierug', 'pieróg'), 2); assert.equal(R.trafienie('kot', 'kos'), 0);
assert.equal(R.trafienie('latarnia morka', 'latarnia morska'), 2); assert.equal(R.trafienie('', 'karp'), 0); assert.equal(R.trafienie('ŻÓŁW', 'żółw'), 2);
assert.ok(Math.abs(R.km(52.23, 21.01, 50.06, 19.94) - 252) < 3);
for (const [m, la, lo] of [['polska', 52.2, 21], ['europa', 64.1, -21.9], ['swiat', -27.1, -109.3], ['swiat', 21.3, -157.9]]) {
  const [x, y] = R.naMape(c.MAPY[m], la, lo), [a, b] = R.zMapy(c.MAPY[m], x, y); assert.ok(Math.abs(a - la) < 1e-6 && Math.abs(b - lo) < 1e-6);
}
assert.equal(R.pkt.quiz(0, 1e4), 1000); assert.equal(R.pkt.quiz(1e4, 1e4), 500);
assert.equal(R.pkt.kolejka([0, 1, 2, 3]), 1000); assert.equal(R.pkt.kolejka([3, 2, 1, 0]), 0); assert.ok(R.pkt.kolejka([1, 0, 2, 3]) === 500);
assert.deepEqual([...R.miejsca([5, 1, 5, 9])], [1, 0, 1, 3]);
assert.equal(R.pkt.pinezka(0, 'polska'), 1000); assert.ok(R.pkt.pinezka(300, 'polska') < 150);
assert.deepEqual([1, 2, 5, 12, 22, 25].map(n => R.odmiana(n, 'j', 'k', 'w')).join(''), 'jkwwkw');
for (let i = 0; i < 300; i++) { const p = R.program('dluga', ['a', 'b', 'c']); assert.equal(p.length, 13); assert.equal(p.at(-1), 'final'); const m = p.filter(x => 'abc'.includes(x)); m.forEach((x, j) => assert.notEqual(x, m[j + 1])); }
assert.equal(R.esc('<b a="1">'), '&lt;b a=&quot;1&quot;&gt;'); assert.equal(R.liczba(1234567), '1\u00a0234\u00a0567');
console.log('OK rdzeń');
