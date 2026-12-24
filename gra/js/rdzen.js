/* Wspólne drobiazgi. Bez DOM-u. */
var Rdzen = (function () {
  function los(n) { return Math.floor(Math.random() * n); }
  function miks(t) { var a = t.slice(), i, j, x; for (i = a.length - 1; i > 0; i--) { j = los(i + 1); x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function liczba(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0'); }
  function odmiana(n, j, k, w) { if (n === 1) return j; var d = n % 10, s = n % 100; return d >= 2 && d <= 4 && (s < 12 || s > 14) ? k : w; }
  function mmss(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  return { los: los, miks: miks, esc: esc, liczba: liczba, odmiana: odmiana, mmss: mmss };
})();
if (typeof module !== 'undefined') module.exports = Rdzen;
