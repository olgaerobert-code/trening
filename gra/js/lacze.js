/* Skrót telefon → TV z pominięciem serwera (WebRTC w domowej sieci), żeby gałka reagowała od razu.
   Bez serwerów STUN: gdy urządzenia się nie widzą, gra po prostu zostaje przy zwykłym kanale. */
var Lacze = (function () {
  function komplet(pc) { return new Promise(function (ok) { if (pc.iceGatheringState === 'complete') return ok(); var t = setTimeout(ok, 1500); pc.addEventListener('icegatheringstatechange', function () { if (pc.iceGatheringState === 'complete') { clearTimeout(t); ok(); } }); }); }
  function nowe(naM) {
    var L = { zywe: false, pc: null, k: null }; L.pc = new RTCPeerConnection({ iceServers: [] });
    L.podepnij = function (k) { L.k = k; k.onopen = function () { L.zywe = true; }; k.onclose = function () { L.zywe = false; }; k.onmessage = function (e) { var m; try { m = JSON.parse(e.data); } catch (z) { return; } naM(m); }; };
    L.pc.onconnectionstatechange = L.pc.oniceconnectionstatechange = function () { L.zywe = /^(connected|completed)$/.test(L.pc.connectionState || L.pc.iceConnectionState) && !!L.k && L.k.readyState === 'open'; }; // connectionState jest dopiero od Chromium 72
    L.wyslij = function (m) { if (!L.zywe || L.k.readyState !== 'open') return false; try { L.k.send(JSON.stringify(m)); return true; } catch (e) { return false; } };
    L.zamknij = function () { L.zywe = false; try { L.pc.close(); } catch (e) {} };
    return L;
  }
  /* Telefon: dzwoni i oddaje ofertę do wysłania zwykłym kanałem. */
  function zadzwon(nadaj, naM) {
    if (typeof RTCPeerConnection !== 'function') return null; var L;
    try { L = nowe(naM); L.podepnij(L.pc.createDataChannel('pad', { ordered: false, maxRetransmits: 0 })); } catch (e) { return null; }
    L.pc.createOffer().then(function (o) { return L.pc.setLocalDescription(o); }).then(function () { return komplet(L.pc); }).then(function () { nadaj({ t: 'p2p', sdp: L.pc.localDescription.sdp }); }).catch(function () {});
    L.odebrano = function (sdp) { if (L.pc.signalingState === 'have-local-offer') L.pc.setRemoteDescription({ type: 'answer', sdp: sdp }).catch(function () {}); };
    return L;
  }
  /* TV: odbiera ofertę i odsyła odpowiedź. */
  function odbierz(sdp, nadaj, naM) {
    if (typeof RTCPeerConnection !== 'function') return null; var L;
    try { L = nowe(naM); } catch (e) { return null; } L.pc.ondatachannel = function (e) { L.podepnij(e.channel); if (e.channel.readyState === 'open') L.zywe = true; };
    L.pc.setRemoteDescription({ type: 'offer', sdp: sdp }).then(function () { return L.pc.createAnswer(); }).then(function (o) { return L.pc.setLocalDescription(o); }).then(function () { return komplet(L.pc); }).then(function () { nadaj({ t: 'p2p', sdp: L.pc.localDescription.sdp }); }).catch(function () {});
    return L;
  }
  return { zadzwon: zadzwon, odbierz: odbierz };
})();
