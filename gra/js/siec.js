/* Połączenie TV ↔ telefony. Mówi protokołem Supabase Realtime (Phoenix, vsn 1.0.0),
   więc działa tak samo z Supabase i z serwerem lokalnym (serwer.mjs).
   Używa wyłącznie kanałów broadcast: niczego nie zapisuje w bazie.
   Składnia zachowawcza: ma działać w przeglądarkach telewizorów (Chromium 68+). */
var Siec = (function () {
  var SB_HOST = 'jvbdodnoxzowviqwhzfr.supabase.co';
  var SB_KLUCZ = 'sb_publishable_RYMFMP8_vAaRy6vfgUFhjQ_qqhkOdr8'; // jawny z założenia

  function lokalnie() {
    if (/[?&]siec=supabase/.test(location.search)) return false;
    return /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)|\.local$/.test(location.hostname);
  }
  function adres() {
    if (lokalnie()) return (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/realtime/v1/websocket?vsn=1.0.0';
    return 'wss://' + SB_HOST + '/realtime/v1/websocket?apikey=' + encodeURIComponent(SB_KLUCZ) + '&vsn=1.0.0';
  }

  function Polaczenie(naStan) {
    this.naStan = naStan || function () {};
    this.kanaly = {};
    this.nr = 0;
    this.proba = 0;
    this.zywe = false;   // gniazdo otwarte
    this.gotowe = false; // kanały przyjęte, można rozmawiać
    var ja = this;
    this.bicie = setInterval(function () { ja._bicie(); }, 20000);
    this._otworz();
  }
  Polaczenie.prototype = {
    _ref: function () { return String(++this.nr); },
    _wyslij: function (topic, event, payload, joinRef) {
      if (!this.ws || this.ws.readyState !== 1) return false;
      var m = { topic: topic, event: event, payload: payload, ref: this._ref() };
      if (joinRef) m.join_ref = joinRef;
      this.ws.send(JSON.stringify(m));
      return true;
    },
    _otworz: function () {
      var ja = this, ws;
      if (this.zamkniete) return;
      clearTimeout(this.budzik);
      try { ws = new WebSocket(adres()); } catch (e) { return this._ponow(); }
      this.ws = ws;
      var limit = setTimeout(function () { if (ws.readyState !== 1) ws.close(); }, 9000);
      ws.onopen = function () {
        clearTimeout(limit);
        ja.proba = 0; ja.zywe = true; ja.czekaBicie = null;
        Object.keys(ja.kanaly).forEach(function (t) { ja._dolacz(t); });
      };
      ws.onmessage = function (e) {
        var m; try { m = JSON.parse(e.data); } catch (b) { return; }
        if (m.topic === 'phoenix') { ja.czekaBicie = null; return; }
        var k = ja.kanaly[m.topic];
        if (!k) return;
        if (m.event === 'broadcast') { if (m.payload && m.payload.event === 'g') k.cb(m.payload.payload); }
        else if (m.event === 'phx_reply' && m.ref === k.joinRef) {
          if (m.payload.status === 'ok') { k.gotowy = true; k.kolejka.splice(0).forEach(function (d) { ja.nadaj(k.nazwa, d); }); if (k.naWejscie) k.naWejscie(); ja._komplet(); }
          else { k.gotowy = false; ja._pozniej(m.topic); }
        } else if (m.event === 'phx_error' || (m.event === 'phx_close' && k.gotowy)) { k.gotowy = false; ja._pozniej(m.topic); }
      };
      ws.onclose = function () { clearTimeout(limit); if (ja.ws !== ws) return; ja._padlo(); };
      ws.onerror = function () {};
    },
    /* „Połączone” dopiero, gdy serwer przyjął kanały: uśpiony Supabase budzi się kilka sekund i odrzuca pierwsze wejścia. */
    _komplet: function () {
      var k = this.kanaly;
      if (this.gotowe || !Object.keys(k).every(function (t) { return k[t].gotowy; })) return;
      this.gotowe = true; this.naStan(true);
    },
    _padlo: function () {
      var ja = this;
      Object.keys(this.kanaly).forEach(function (t) { ja.kanaly[t].gotowy = false; });
      this.zywe = false;
      if (this.gotowe) { this.gotowe = false; this.naStan(false); }
      this._ponow();
    },
    _ponow: function () {
      var ja = this;
      if (this.zamkniete) return;
      clearTimeout(this.budzik);
      this.budzik = setTimeout(function () { ja._otworz(); }, Math.min(6000, 400 * Math.pow(1.8, this.proba++)));
    },
    _pozniej: function (t) { var ja = this; setTimeout(function () { if (ja.kanaly[t]) ja._dolacz(t); }, 700); },
    _dolacz: function (t) {
      var k = this.kanaly[t];
      k.gotowy = false; k.joinRef = String(this.nr + 1);
      this._wyslij(t, 'phx_join', { config: { broadcast: { ack: false, self: false }, presence: { key: '', enabled: false }, postgres_changes: [], private: false } }, k.joinRef);
    },
    _bicie: function () {
      if (!this.ws || this.ws.readyState !== 1) return;
      if (this.czekaBicie) { this.czekaBicie = null; this.ws.close(); return; }
      this.czekaBicie = 1;
      this._wyslij('phoenix', 'heartbeat', {});
    },
    /* Telefon wrócił z kieszeni: gniazdo mogło umrzeć po cichu, więc stawiamy nowe. */
    odswiez: function () {
      var s = this.ws; this.proba = 0; this.ws = null;
      if (s) { try { s.close(); } catch (e) {} }
      this._padlo(); clearTimeout(this.budzik); this._otworz();
    },
    wejdz: function (nazwa, cb, naWejscie) {
      var t = 'realtime:' + nazwa;
      this.kanaly[t] = { nazwa: nazwa, cb: cb, naWejscie: naWejscie, gotowy: false, kolejka: [] };
      if (this.zywe) this._dolacz(t);
    },
    wyjdz: function (nazwa) {
      var t = 'realtime:' + nazwa;
      if (this.kanaly[t]) { this._wyslij(t, 'phx_leave', {}, this.kanaly[t].joinRef); delete this.kanaly[t]; }
    },
    nadaj: function (nazwa, dane) {
      var t = 'realtime:' + nazwa, k = this.kanaly[t];
      if (!k) return;
      if (!k.gotowy) { if (k.kolejka.length < 20) k.kolejka.push(dane); return; }
      this._wyslij(t, 'broadcast', { type: 'broadcast', event: 'g', payload: dane }, k.joinRef);
    },
    zamknij: function () { this.zamkniete = true; clearInterval(this.bicie); clearTimeout(this.budzik); if (this.ws) this.ws.close(); }
  };
  return { Polaczenie: Polaczenie, lokalnie: lokalnie };
})();
