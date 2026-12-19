const VER = "xmas-b52850b249", FILES = ["./", "index.html", "lock.js", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "weather.html", "weather.enc", "budget.html", "budget.enc", "itin.html", "itin.enc", "check.html", "check.enc", "plan/", "plan/index.html"];
const LIVE = /open-meteo\.com|geosphere\.at|weather\.gov\.hk|hko\.gov\.hk|script\.google|googleusercontent/;
// 일정 데이터(itin.enc, 약 55MB)는 버전과 상관없이 따로 보관: 앱 업데이트 때 다시 받지 않고, 일정 탭을 한 번 더 눌렀을 때만 새로 받음
const IT = "xmas-itin", ITF = "itin.enc";
self.addEventListener("install", e => {
  e.waitUntil(Promise.all([
    caches.open(VER).then(c => Promise.all(FILES.filter(f => f !== ITF).map(f => c.add(new Request(f, {cache: "reload"})).catch(() => {})))),
    caches.open(IT).then(async c => { if (await c.match(ITF)) return; const old = await caches.match(ITF, {ignoreSearch: true}); if (old) await c.put(ITF, old) }).catch(() => {})
  ]).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("xmas-") && k !== VER && k !== "xmas-rt" && k !== IT).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// 일정 데이터: 평소엔 저장본만 (인터넷 확인 안 함). ?xfresh=… 로 부를 때만 인터넷에서 새로 받아 저장본 교체
async function itin(e) {
  const u = new URL(e.request.url), fresh = u.searchParams.has("xfresh"); u.search = "";
  const c = await caches.open(IT), key = u.href;
  if (!fresh) { const hit = (await c.match(key)) || (await caches.match(key, {ignoreSearch: true})); if (hit) return hit }
  const res = await fetch(key, {cache: fresh ? "no-store" : "default"});
  if (res.ok) e.waitUntil(c.put(key, res.clone()).catch(() => {}));
  return res;
}
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || LIVE.test(r.url)) return;            // 예보·동기화는 항상 인터넷으로
  const same = new URL(r.url).origin === location.origin;
  if (same) {
    const path = new URL(r.url).pathname;
    if (/\/itin\.enc$/.test(path)) { e.respondWith(itin(e)); return }
    // 앱 파일: 저장본을 바로 보여주고, 연결되면 뒤에서 새 버전 확인
    e.respondWith(caches.open(VER).then(async c => {
      const hit = await c.match(r, {ignoreSearch: true});
      if (hit && /\/itin\.html$/.test(path)) return hit;            // 일정 탭 껍데기: 저장본 바로 (새 버전은 앱 업데이트 때 받음)
      if (/\.(enc|html)$|\/$/.test(path)) {   // 화면 내용: 인터넷 되면 항상 최신, 안 되면 저장본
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
