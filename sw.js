const VER = "xmas-883b200349", FILES = ["./", "index.html", "lock.js", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "weather.html", "weather.enc", "budget.html", "budget.enc", "itin.html", "itin.enc", "check.html", "check.enc", "pick.html", "pick.enc", "plan/", "plan/index.html"];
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
      if (/\.(enc|html)$|\/$/.test(new URL(r.url).pathname)) {   // 화면 내용: 인터넷 되면 항상 최신, 안 되면 저장본
        const net = fetch(r, {cache: "no-cache"}).then(res => { if (res.ok) c.put(r, res.clone()); return res });
        try { const res = await (hit ? Promise.race([net, new Promise((_, no) => setTimeout(() => no(0), 1200))]) : net); if (res.ok) return res } catch (err) {}
        return hit || Response.error();
      }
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
