/* Zawodnicy i prowadzący, rysowani w SVG (viewBox 100×100, stopy na y≈96). */
var Postacie = (function () {
  var K = '#1b1330';
  function oczy(x1, x2, y, r) {
    return '<g class="oczy"><circle cx="' + x1 + '" cy="' + y + '" r="' + r + '" fill="#fff" stroke="' + K + '" stroke-width="2"/><circle cx="' + x2 + '" cy="' + y + '" r="' + r + '" fill="#fff" stroke="' + K + '" stroke-width="2"/>' +
      '<g class="zrenice"><circle cx="' + (x1 + 1) + '" cy="' + (y + 1) + '" r="' + r * 0.5 + '" fill="' + K + '"/><circle cx="' + (x2 + 1) + '" cy="' + (y + 1) + '" r="' + r * 0.5 + '" fill="' + K + '"/></g></g>';
  }
  function buzia(x, y, w, mina) {
    if (mina === 'radosc') return '<path d="M' + (x - w) + ' ' + y + 'q' + w + ' ' + w * 1.9 + ' ' + 2 * w + ' 0z" fill="#8c1d2f" stroke="' + K + '" stroke-width="2.5" stroke-linejoin="round"/><path d="M' + (x - w * 0.45) + ' ' + (y + w * 0.72) + 'q' + w * 0.45 + ' ' + -w * 0.35 + ' ' + w * 0.9 + ' 0" stroke="#ff8d8d" stroke-width="3" fill="none"/>';
    if (mina === 'smutek') return '<path d="M' + (x - w) + ' ' + (y + w * 0.7) + 'q' + w + ' ' + -w * 1.1 + ' ' + 2 * w + ' 0" fill="none" stroke="' + K + '" stroke-width="3" stroke-linecap="round"/>';
    return '<path d="M' + (x - w) + ' ' + y + 'q' + w + ' ' + w * 0.95 + ' ' + 2 * w + ' 0" fill="none" stroke="' + K + '" stroke-width="3" stroke-linecap="round"/>';
  }
  function nogi(x1, x2, y) { return '<path d="M' + x1 + ' ' + y + 'V94h-6M' + x2 + ' ' + y + 'V94h6" fill="none" stroke="' + K + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function o(d, f, x) { return '<path d="' + d + '" fill="' + f + '" stroke="' + K + '" stroke-width="3" stroke-linejoin="round"' + (x || '') + '/>'; }
  function kr(d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + (w || 3) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  var P = {
    pierog: ['Pieróg', function (m) { return nogi(38, 62, 78) + o('M6 66C8 30 32 18 50 18s42 12 44 48c-3 8-9 4-12 10-5 6-10 1-15 6-5 4-11 0-17 3-6-3-12 1-17-3-5-5-10 0-15-6-3-6-9-2-12-10z', '#f7e3b5') + kr('M20 67c10 6 50 6 60 0', '#d9b56c') + kr('M24 38c4-6 9-9 14-11', '#fff', 4) + oczy(39, 61, 45, 8) + buzia(50, 57, 7, m); }],
    ogorek: ['Ogórek', function (m) { return nogi(42, 58, 84) + o('M30 34C30 12 40 6 51 6s20 8 20 28v32c0 15-9 22-20 22S30 81 30 66z', '#5fa845') + '<g fill="#2f6b2a"><circle cx="38" cy="20" r="2"/><circle cx="62" cy="17" r="2"/><circle cx="37" cy="70" r="2"/><circle cx="64" cy="72" r="2"/><circle cx="51" cy="79" r="2"/><circle cx="50" cy="13" r="2"/></g>' + kr('M37 30v22', '#a4d67c', 4) + oczy(43, 60, 38, 8) + buzia(51, 53, 7, m); }],
    burak: ['Burak', function (m) { return nogi(40, 60, 78) + kr('M50 26C48 12 40 8 32 6M50 26c0-12 2-18 4-22M50 26c4-12 12-14 20-15', '#8d1846', 5) + o('M32 6c-9-2-14 4-11 9 5 3 11-2 11-9zM54 4c-3-6 4-7 7-2 1 5-3 8-7 2zM70 11c6-6 14-2 13 4-4 5-11 2-13-4z', '#3f8f3a') + o('M50 25c24 0 34 12 34 28 0 18-18 26-26 30-4 2-6 7-8 7s-4-5-8-7c-8-4-26-12-26-30 0-16 10-28 34-28z', '#a3225a') + kr('M26 42c3-5 7-7 11-9', '#d9669a', 4) + oczy(40, 60, 48, 8) + buzia(50, 61, 8, m); }],
    paczek: ['Pączek', function (m) { return nogi(38, 62, 80) + o('M10 56c0-22 18-32 40-32s40 10 40 32-18 30-40 30S10 78 10 56z', '#d98a3a') + kr('M12 62c20 8 56 8 76 0', '#f7d79b', 5) + o('M13 48c4-18 20-26 37-26s33 8 37 26c-4 8-9 2-13 6s-7 9-12 4-7-2-12 1-7-4-12-3-7 6-12 1-9 0-13-9z', '#fff3ee') + '<g stroke="#e58a2b" stroke-width="3" stroke-linecap="round"><path d="M30 34l4-2M50 28h4M69 36l3 3M42 33l1 3M60 31l-3 3"/></g>' + oczy(40, 60, 48, 8) + buzia(50, 66, 8, m); }],
    jajko: ['Jajko', function (m) { return nogi(41, 59, 82) + o('M50 10c18 0 30 26 30 46 0 18-13 30-30 30S20 74 20 56c0-20 12-46 30-46z', '#fff7ea') + o('M21 60c9 5 13-4 20 2s10 5 17 0 13 3 21-3c1 17-12 27-29 27S20 76 21 60z', '#d8402c') + '<g fill="#fff"><circle cx="34" cy="73" r="3"/><circle cx="50" cy="77" r="3"/><circle cx="66" cy="73" r="3"/></g>' + oczy(41, 59, 38, 8) + buzia(50, 51, 6, m); }],
    grzyb: ['Borowik', function (m) { return nogi(42, 58, 86) + o('M34 46h32c0 14 6 20 6 30 0 9-10 13-22 13s-22-4-22-13c0-10 6-16 6-30z', '#f3e2c4') + o('M8 48C8 22 28 8 50 8s42 14 42 40c0 5-20 7-42 7S8 53 8 48z', '#8b4a22') + kr('M20 34c4-9 11-14 18-16', '#c98a55', 5) + oczy(42, 58, 62, 7) + buzia(50, 74, 6, m); }],
    karp: ['Karp', function (m) { return nogi(40, 58, 74) + o('M80 50l16-17c2 10 0 24 0 34z', '#c9862b') + o('M40 28c6-14 22-14 28-6l-2 12z', '#c9862b') + o('M6 52c8-20 26-26 42-26 20 0 34 14 38 25-6 14-20 27-40 27C28 78 14 70 6 52z', '#e0a33e') + kr('M48 40c4 3 4 7 0 10M60 40c4 3 4 7 0 10M54 52c4 3 4 7 0 10M66 52c4 3 4 7 0 10', '#a66a1d', 2.5) + oczy(22, 39, 45, 7.5) + buzia(27, 60, 7, m); }],
    marchew: ['Marchewka', function (m) { return nogi(44, 56, 84) + kr('M50 24C46 14 40 8 34 6M50 24V4M50 24c4-10 10-16 16-18', '#3f8f3a', 6) + o('M26 34c0-10 10-13 24-13s24 3 24 13c0 20-12 56-24 56S26 54 26 34z', '#f08a24') + kr('M31 62h9M60 70h7M34 34l3-4', '#b85f10') + oczy(41, 59, 40, 8) + buzia(50, 54, 7, m); }],
    cebula: ['Cebula', function (m) { return nogi(40, 60, 82) + kr('M46 20C44 12 40 8 38 4M52 20c0-8 2-12 5-16', '#6ea33a', 5) + o('M50 16c4 12 34 18 34 42 0 18-16 28-34 28S16 76 16 58c0-24 30-30 34-42z', '#e3a857') + kr('M50 20c-14 12-22 24-20 46M50 20c14 12 22 24 20 46', '#b5762c', 2.5) + oczy(40, 60, 52, 8) + buzia(50, 66, 7, m); }],
    oscypek: ['Oscypek', function (m) { return nogi(40, 60, 78) + o('M50 12c8 0 10 6 14 12 14 4 22 14 22 28s-10 22-22 26c-4 5-8 8-14 8s-10-3-14-8c-12-4-22-12-22-26s8-24 22-28c4-6 6-12 14-12z', '#dd9a3c') + kr('M36 25h28M36 78h28', '#a5661b', 4) + kr('M22 40l5 6-5 6 5 6M78 40l-5 6 5 6-5 6', '#a5661b') + oczy(41, 59, 45, 8) + buzia(50, 59, 7, m); }],
    pomidor: ['Pomidor', function (m) { return nogi(38, 62, 80) + o('M50 26c22-8 40 6 40 28S72 88 50 88 10 76 10 54s18-36 40-28z', '#e23b2a') + o('M50 27c-8-8-18-6-24-2 8 1 12 4 15 9 2-3 5-5 9-5s7 2 9 5c3-5 7-8 15-9-6-4-16-6-24 2V12', '#3f8f3a') + kr('M20 48c1-5 4-9 7-11', '#ff9a86', 4) + oczy(39, 61, 51, 9) + buzia(50, 66, 8, m); }],
    kielbasa: ['Kiełbasa', function (m) { return nogi(36, 58, 80) + o('M22 18c-6-4-8-10-4-12 5 0 6 6 7 10z', '#a5482f') + o('M88 66c7-1 12 4 10 8-4 3-9-1-12-4z', '#a5482f') + o('M20 14c14-4 20 8 22 20 2 14 10 18 24 18 14-1 26 4 25 16-2 14-20 18-38 18C28 86 12 66 10 40c-1-12 2-23 10-26z', '#b9512f') + kr('M22 26c-2 10-1 18 2 26M56 70c6 1 12 0 18-1', '#e58a62', 4) + oczy(30, 47, 57, 7.5) + buzia(41, 71, 6, m); }]
  };
  var lista = Object.keys(P);
  function rysuj(id, mina, klasa) {
    if (!P[id]) id = 'pierog';
    return '<svg class="postac ' + (klasa || '') + '" viewBox="0 0 100 100" aria-hidden="true">' + P[id][1](mina || '') + '</svg>';
  }
  /* Czajnik Zbyszek: prowadzący i zegar w jednym. --zar (0..1) grzeje, .gwizd gwiżdże. */
  function czajnik() {
    return '<svg class="czajnik" viewBox="0 0 220 200" aria-hidden="true">' +
      '<g class="para"><path d="M196 62c10-8-6-14 4-24s-4-14 4-24" /><path d="M208 66c10-6 0-14 8-22"/></g>' +
      '<path d="M52 62C50 18 146 18 146 62" fill="none" stroke="#1b1330" stroke-width="15" stroke-linecap="round"/><path d="M52 62C50 18 146 18 146 62" fill="none" stroke="#f3b229" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M158 118c18-4 20-34 34-48l12 9c-10 16-14 52-44 66z" fill="#fff" stroke="#1b1330" stroke-width="5" stroke-linejoin="round"/><path d="M189 66l18 13" stroke="#1d3f9b" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M22 132c0-46 34-72 77-72s77 26 77 72c0 36-22 52-77 52s-77-16-77-52z" fill="#fff" stroke="#1b1330" stroke-width="5"/>' +
      '<path class="zar" d="M22 132c0-46 34-72 77-72s77 26 77 72c0 36-22 52-77 52s-77-16-77-52z" fill="#e23b2a"/>' +
      '<path d="M27 158c12 18 36 23 72 23s60-5 72-23c-20 7-124 7-144 0z" fill="#1d3f9b"/>' +
      '<path d="M66 66c4-9 62-9 66 0z" fill="#1d3f9b" stroke="#1b1330" stroke-width="5" stroke-linejoin="round"/><circle cx="99" cy="52" r="8" fill="#e23b2a" stroke="#1b1330" stroke-width="4"/>' +
      '<path d="M38 116c3-14 10-24 20-30" stroke="#dfe6fb" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<g class="oczy"><circle cx="82" cy="104" r="12" fill="#fff" stroke="#1b1330" stroke-width="4"/><circle cx="118" cy="104" r="12" fill="#fff" stroke="#1b1330" stroke-width="4"/><g class="zrenice"><circle cx="84" cy="106" r="5.5" fill="#1b1330"/><circle cx="120" cy="106" r="5.5" fill="#1b1330"/></g></g>' +
      '<path d="M66 128c8-8 24-9 34-1 10-8 26-7 34 1-8 8-26 9-34 3-8 6-26 5-34-3z" fill="#1b1330"/>' +
      '<path class="usta" d="M86 142q14 10 28 0" fill="none" stroke="#1b1330" stroke-width="5" stroke-linecap="round"/></svg>';
  }
  return { lista: lista, nazwa: function (id) { return P[id] ? P[id][0] : ''; }, rysuj: rysuj, czajnik: czajnik };
})();
