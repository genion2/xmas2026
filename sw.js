const VER = "xmas-07639090d1", FILES = ["./", "index.html", "lock.js", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "weather.html", "weather.enc", "budget.html", "budget.enc", "plan/", "plan/index.html", "plan/index.enc", "plan/img/flo-boboli.jpg", "plan/img/flo-duomo.jpg", "plan/img/flo-fiesole.jpg", "plan/img/flo-leather.jpg", "plan/img/flo-michelangelo.jpg", "plan/img/flo-sanminiato.jpg", "plan/img/flo-santacroce.jpg", "plan/img/flo-sartoria.jpg", "plan/img/flo-smn.jpg", "plan/img/flo-vecchio.jpg", "plan/img/gri-bachalpsee.jpg", "plan/img/gri-first.jpg", "plan/img/gri-jungfrau.jpg", "plan/img/gri-lauterbrunnen.jpg", "plan/img/gri-maennlichen.jpg", "plan/img/gri-nye.jpg", "plan/img/gri-sledge.jpg", "plan/img/gri-sportzentrum.jpg", "plan/img/gri-village.jpg", "plan/img/outlet-barberino.jpg", "plan/img/outlet-castelromano.jpg", "plan/img/outlet-landquart.jpg", "plan/img/outlet-noventa.jpg", "plan/img/outlet-parndorf.jpg", "plan/img/rome-borghese.jpg", "plan/img/rome-forum.jpg", "plan/img/rome-gianicolo.jpg", "plan/img/rome-naples.jpg", "plan/img/rome-navona.jpg", "plan/img/rome-pantheon-venezia.jpg", "plan/img/rome-pincio.jpg", "plan/img/rome-trastevere.jpg", "plan/img/rome-trefontane.jpg", "plan/img/rome-trevi-spagna.jpg", "plan/img/rome-vatican.jpg", "plan/img/sal-concert.jpg", "plan/img/sal-fortress.jpg", "plan/img/sal-getreide.jpg", "plan/img/sal-hallstatt.jpg", "plan/img/sal-hellbrunn.jpg", "plan/img/sal-market.jpg", "plan/img/sal-mette.jpg", "plan/img/sal-mirabell.jpg", "plan/img/sal-moenchsberg.jpg", "plan/img/sal-oberndorf.jpg", "plan/img/sal-stgilgen.jpg", "plan/img/sal-untersberg.jpg", "plan/img/ven-acquaalta.jpg", "plan/img/ven-bacaro.jpg", "plan/img/ven-basilica.jpg", "plan/img/ven-bridges.jpg", "plan/img/ven-burano.jpg", "plan/img/ven-campanile.jpg", "plan/img/ven-ducale.jpg", "plan/img/ven-florian.jpg", "plan/img/ven-gondola.jpg", "plan/img/ven-guggenheim.jpg", "plan/img/ven-lido.jpg", "plan/img/ven-murano.jpg", "plan/img/ven-sangiorgio.jpg", "plan/img/ven-torcello.jpg", "plan/img/ven-vaporetto.jpg", "plan/img/ven-vivaldi.jpg", "plan/img/ven-zattere.jpg", "plan/img/vie-belvedere.jpg", "plan/img/vie-cafes.jpg", "plan/img/vie-dining.jpg", "plan/img/vie-eistraum.jpg", "plan/img/vie-kahlenberg.jpg", "plan/img/vie-khm.jpg", "plan/img/vie-mtplatz.jpg", "plan/img/vie-opera.jpg", "plan/img/vie-prunksaal.jpg", "plan/img/vie-rathaus.jpg", "plan/img/vie-riesenrad.jpg", "plan/img/vie-schoenbrunn-market.jpg", "plan/img/vie-schoenbrunn.jpg", "plan/img/vie-wachau.jpg", "plan/img/zer-bahnhofstrasse.jpg", "plan/img/zer-gornergrat.jpg", "plan/img/zer-hinterdorf.jpg", "plan/img/zer-kirchbruecke.jpg", "plan/img/zer-leisee.jpg", "plan/img/zer-museum.jpg", "plan/img/zer-paradise.jpg", "plan/img/zer-rothorn.jpg", "plan/img/zer-sledge.jpg"];
const LIVE = /open-meteo\.com|geosphere\.at|weather\.gov\.hk|hko\.gov\.hk|script\.google|googleusercontent/;
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VER).then(c => Promise.all(FILES.map(f => c.add(new Request(f, {cache: "reload"})).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("xmas-") && k !== VER && k !== "xmas-rt").map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || LIVE.test(r.url)) return;            // 예보·동기화는 항상 인터넷으로
  const same = new URL(r.url).origin === location.origin;
  if (same) {
    // 앱 파일: 저장본을 바로 보여주고, 연결되면 뒤에서 새 버전 확인
    e.respondWith(caches.open(VER).then(async c => {
      const hit = await c.match(r, {ignoreSearch: true});
      const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res }).catch(() => hit);
      return hit || net;
    }));
  } else {
    // 지도 타일·글꼴·라이브러리: 한 번 본 건 오프라인에서도
    e.respondWith(caches.open("xmas-rt").then(async c => {
      const hit = await c.match(r);
      if (hit) return hit;
      try { const res = await fetch(r); if (res.ok || res.type === "opaque") c.put(r, res.clone()); return res } catch (err) { return Response.error() }
    }));
  }
});
