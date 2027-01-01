/* 18 · çevrimdışı açılış: uygulamanın kendisi ve kütüphaneler telefonda saklanır.
   Veriler (GitHub API) asla önbelleğe alınmaz; onlar zaten uygulamanın kendi cihaz deposunda durur. */
const AD = "18-v31";
const SES_AD = "18-ses-kalici";   /* S1148: çevrimdışı ses paketleri (lib/vosk, lib/piper; ~130 MB) sürüm değişince silinmez */
const KOD_AD = "18-kod-kalici", KOD_YOL = new URL("18-kod/", self.registration.scope).href;   /* S1411: uygulama kodunun bu telefonda saklanan parçaları; açılış sayfası yazar, sürüm değişince eskisini siler */
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(AD).then(c => c.addAll(["./", "./manifest.webmanifest", "./icon-m18-192.png", "./kisayol2-soru.png", "./kisayol2-antk.png", "./fonts/LiberationSerif-Regular.ttf", "./fonts/LiberationSerif-Bold.ttf", "./fonts/LiberationSans-Regular.ttf", "./fonts/LiberationSans-Bold.ttf"])).catch(() => {})); });
self.addEventListener("activate", e => e.waitUntil((async () => { for(const k of await caches.keys()) if(/^18-/.test(k) && k !== AD && k !== SES_AD && k !== KOD_AD) await caches.delete(k);   /* S1336: github.io önbelleği Mizan ve Masal ile ortak; yalnız 18'in eskileri silinir */ await (await caches.open(KOD_AD)).put(KOD_YOL + "hazir", new Response("1")); await self.clients.claim(); })()));
self.addEventListener("fetch", e => {
  const r = e.request; if(r.method !== "GET") return; const u = new URL(r.url);
  if(u.hostname === "api.github.com") return;
  if(u.href.startsWith(KOD_YOL)){ e.respondWith(caches.open(KOD_AD).then(c => c.match(u.href)).then(m => m || new Response("", { status: 404 })).catch(() => new Response("", { status: 404 }))); return; }   /* yalnız telefondaki kopya, internete sorulmaz */
  if(u.origin === location.origin && /\/lib\/(vosk|piper)\//.test(u.pathname)){   // ses paketleri: önce saklanan, kalıcı önbellekte
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { if(res.ok){ const c = res.clone(); caches.open(SES_AD).then(x => x.put(r, c)); } return res; }))); return; }
  if(u.origin === location.origin && /\/((fonts|yazi)\/[^/]+\.(ttf|woff2)|lib\/.+)$/.test(u.pathname)){   // yazı tipleri ve kendi kütüphanelerimiz (lib/) değişmez: önce saklanan (S1035)
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { if(res.ok){ const c = res.clone(); caches.open(AD).then(x => x.put(r, c)); } return res; }))); return; }
  /* S1000: yalnız uygulamanın kendi sayfası (kapsamın kökü) saklanan kopyadan açılır; alt yollar (ör. gizli/) doğrudan internetten gelir ve saklanan kopyaya karışmaz */
  const KOK = new URL(self.registration.scope).pathname;
  if(u.origin === location.origin && r.mode === "navigate" && u.pathname !== KOK && u.pathname !== KOK + "index.html") return;
  if(u.origin === location.origin && r.mode === "navigate"){   /* sayfa: telefonda saklanan kopya HEMEN açılır; yeni sürüm arka planda iner.
       İnince açık sayfaya "yeni-surum" haberi gider (sayfa "Yeni sürüm hazır · Yenile" gösterir). Saklanan yoksa internetten gelir. */
    e.respondWith((async () => {
      /* S793: telefon depolaması 2,5 sn içinde yanıt vermezse saklanan kopya beklenmez, sayfa internetten açılır */
      const bekle = (p, ms) => Promise.race([p, new Promise(z => setTimeout(() => z(null), ms))]);
      const c = await bekle(caches.open(AD), 2500), m = c ? await bekle(c.match("./"), 2500) : null;
      const eK = m ? m.clone() : null;   /* saklanan kopyanın sürümü, sayfa onu okumadan önce ayrılır */
      if(!c) return fetch(r, { cache: "no-cache" }).catch(() => new Response("Bağlantı yok", { status: 503 }));
      /* S794: yeni sürüm kararı sayfadaki sürüm numarasıyla verilir (ETag her sunucuda farklı olabildiği için yanlış "Yeni sürüm" uyarısı çıkıyordu) */
      const surum = async x => { try { const t = await x.text(); const k = t.slice(0, 20000).match(/SURUM\s*=\s*"(\d+)"/); return k ? +k[1] : 0; } catch(e){ return 0; } };
      const ag = fetch(r, { cache: "no-cache" }).then(async res => {
        if(res.ok && res.type === "basic"){
          const kopya = res.clone(), yK = res.clone();   /* kopyalar hemen alınır; saklama arka planda, depolama yavaşsa sayfa onu beklemez */
          e.waitUntil((async () => { const [eS, yS] = eK ? await Promise.all([surum(eK), surum(yK)]) : [0, 0]; await c.put("./", kopya);
            if(m && eS && yS > eS){ for(const k of await self.clients.matchAll({ type: "window" })) k.postMessage({ tip: "yeni-surum" }); } })().catch(() => {})); }
        return res; });
      if(m){ e.waitUntil(ag.catch(() => {})); return m; }
      return ag.catch(() => caches.match("./"));
    })()); return; }
  if(u.origin === location.origin){   // önce internet, yoksa saklanan
    e.respondWith(fetch(r, { cache: "no-cache" }).then(res =>   /* tarayıcı önbelleğindeki eski sürümü değil, sunucudakini al */ { if(res.ok && !u.search){ const c = res.clone(); caches.open(AD).then(x => x.put(r, c)); } return res; })
      .catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match("./"))));
    return; }
  if(/(^|\.)(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname)){   // kütüphaneler: önce saklanan
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { if(res.ok || res.type === "opaque"){ const c = res.clone(); caches.open(AD).then(x => x.put(r, c)); } return res; }))); }
});

/* bulut bildirimi (S766): özel depodaki zamanlanmış görev gönderir; uygulama kapalıyken de gelir */
self.addEventListener("push", e => { let d = {}; try { d = e.data ? e.data.json() : {}; } catch(x){ d = { b: "18", m: e.data ? e.data.text() : "" }; }
  e.waitUntil((async () => {
    /* S1185 · arama bildirimi: uygulama ekrandaysa bildirim yerine uygulamaya haber verilir (gelen arama kartı kendisi çıkar) */
    if(d.ara || d.msj){ const L = (await self.clients.matchAll({ type: "window", includeUncontrolled: true })).filter(c => c.visibilityState === "visible"); if(L.length){ L.forEach(c => c.postMessage(d.msj ? { tip: "msj", kim: d.kim } : { tip: "ara", oda: d.oda })); return; } }
    /* S1189: internet kapalıyken gelen arama sonradan ulaşırsa çalmaz, cevapsız arama olarak düşer */
    if(d.ara && d.t && Date.now() - d.t > 95000){ const s = new Date(d.t); return self.registration.showNotification(d.kad || "18", { body: `Cevapsız ${d.tur === "ses" ? "sesli" : "görüntülü"} arama · ${String(s.getHours()).padStart(2, "0")}:${String(s.getMinutes()).padStart(2, "0")}`, tag: "ara-" + d.oda, icon: "icon-m18-192.png", badge: "icon-m18-192.png", data: { url: "./" } }); }
    return self.registration.showNotification(d.b || "18", { body: d.m || "", tag: d.tag || "18", icon: "icon-m18-192.png", badge: "icon-m18-192.png", data: { url: d.url || "./", ara: d.ara ? d.oda : "", msj: d.msj ? d.kim : "" },
      ...(d.ara ? { requireInteraction: true, renotify: true, vibrate: [500, 250, 500, 250, 500, 250, 500], actions: [{ action: "cevap", title: "Cevapla" }] } : {}) }); })()); });
self.addEventListener("notificationclick", e => { e.notification.close(); const D = e.notification.data || {}; let u = D.url || "./"; if(D.ara && e.action === "cevap") u += "-c";
  const hedef = new URL(u, self.registration.scope).href;
  e.waitUntil((async () => { const L = await self.clients.matchAll({ type: "window", includeUncontrolled: true }); for(const c of L){ if(D.msj){ c.postMessage({ tip: "msj", kim: D.msj, ac: 1 }); if("focus" in c) return c.focus(); } if(D.ara){ c.postMessage({ tip: "ara", oda: D.ara, c: e.action === "cevap" }); if("focus" in c) return c.focus(); } if("navigate" in c){ try { await c.navigate(hedef); } catch(x){} } if("focus" in c) return c.focus(); } return self.clients.openWindow(hedef); })()); });
