/* Ikony broni, przycisków i gwiazdek: proste sylwetki w SVG, wspólne dla TV i telefonu. */
var Ikony = (function () {
  function s(vb, d) { return '<svg viewBox="0 0 ' + vb + '" fill="currentColor" aria-hidden="true">' + d + '</svg>'; }
  function l(d, w) { return '<path d="' + d + '" fill="none" stroke="currentColor" stroke-width="' + (w || 3) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function p(d) { return '<path d="' + d + '"/>'; }
  var B = {
    piesc: s('64 32', p('M14 9c0-3 5-4 7-1 1-4 7-4 8 0 2-3 7-3 8 1 3-2 7 0 7 3v9c0 5-4 8-9 8H23c-6 0-9-3-10-8l-2-6c0-3 1-5 3-6z')), kij: s('64 32', l('M4 26L34 13', 4) + p('M33 4c8-3 22-2 27 3 3 5-3 13-11 15-7 2-14 0-17-5-2-5-3-11 1-13z')), korek: s('64 32', p('M8 8h46v8H34l-2 4h-9l-4 9H8l4-13H8z')), sikawka: s('64 32', p('M12 4h22v7h22v5H40v13h-7V17h-6l-3 7h-8l3-8H4v-6h8z')), groch: s('64 32', p('M2 14l14-3h44v5H34v4H20l-4 2-10 6-3-2z')),
    petarda: s('64 32', '<rect x="22" y="10" width="26" height="12" rx="2" transform="rotate(-18 35 16)"/>' + l('M20 20c-6 3-9 0-13 4', 2.5) + p('M7 17l2 4 4-1-2 4 3 3-5-1-2 4-1-5-4-1 4-2z')), wiatr: s('64 32', p('M1 20l14-7h10V9h16v4h21v3H34v3H22l-6 1-12 7z') + '<rect x="23" y="6" width="19" height="4" rx="2"/>'), mlynek: s('64 32', p('M4 9h16l3 3h38v3H26v2h35v3H26v2h31v3H23l-3 2H15l-3 6H6l2-7H4z')), zupa: s('64 32', '<rect x="23" y="12" width="18" height="18" rx="4"/><rect x="25" y="8" width="14" height="3"/>' + p('M32 0c4 3 3 7 0 7s-4-3 0-7z')),
    fajer: s('64 32', p('M4 11h42v9H30l-2 8h-7l1-8H4zM46 7l15 8.500-15 8.500z')),
    pancerz: s('64 32', p('M21 2h7c1 4 7 4 8 0h7l3 9c-3 2-4 4-3 7v5H21v-5c1-3 0-5-3-7zM21 25h22v5H21z')) // kamizelka na półce w sklepie
  };
  var G = {
    gaz: s('48 48', '<rect x="15" y="6" width="19" height="36" rx="5"/>'), ham: s('48 48', '<rect x="6" y="13" width="36" height="22" rx="5"/>'), reczny: s('48 48', '<circle cx="24" cy="24" r="17" fill="none" stroke="currentColor" stroke-width="4"/><path d="M19 34V14h7c9 0 9 12 0 12h-3"  fill="none" stroke="currentColor" stroke-width="4"/>'),
    skok: s('48 48', p('M24 5l14 16h-8v11H18V21h-8zM10 37h28v6H10z')), wsiadz: s('48 48', p('M9 6h22v8h-5v-3H14v26h12v-3h5v8H9z') + p('M24 21h11v-7l10 10-10 10v-7H24z')), atak: s('48 48', '<circle cx="24" cy="24" r="13" fill="none" stroke="currentColor" stroke-width="4"/>' + l('M24 4v11M24 33v11M4 24h11M33 24h11', 4)), klakson: s('48 48', p('M6 18h9L31 8v32L15 30H6z') + l('M37 17c4 4 4 10 0 14', 4)),
    radio: s('48 48', p('M6 16h36v24H6z') + l('M12 15L34 5', 3.5) + '<circle cx="17" cy="28" r="6.500" fill="#14121c"/><path d="M28 22h9v3h-9zM28 29h9v3h-9z" fill="#14121c"/>'), widok: s('48 48', p('M4 13h9l4-5h14l4 5h9v26H4z') + '<circle cx="24" cy="25" r="8" fill="#14121c"/>'), gora: s('48 48', p('M24 6l17 20H30v16H18V26H7z')), dol: s('48 48', p('M24 42L7 22h11V6h12v16h11z')), iks: s('48 48', l('M12 12l24 24M36 12L12 36', 6)), cel: s('48 48', p('M24 3c9 0 16 7 16 16 0 11-16 26-16 26S8 30 8 19C8 10 15 3 24 3zm0 9a7 7 0 1 0 0 14 7 7 0 0 0 0-14z'))
  };
  var GW = s('24 24', p('M12 1.500l3.200 7 7.600.8-5.700 5.100 1.600 7.500L12 18.100l-6.700 3.800 1.600-7.500L1.200 9.300l7.600-.8z'));
  function gwiazdki(n, pusty) { var t = '', i; for (i = 0; i < 5; i++) if (i < n || pusty) t += '<i class="' + (i < n ? 'jest' : '') + '">' + GW + '</i>'; return t; }
  return { bron: function (b) { return B[b] || B.piesc; }, guzik: function (g) { return G[g] || ''; }, gwiazdki: gwiazdki };
})();
