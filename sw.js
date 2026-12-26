// sw.js — A or B v2 Service Worker（cache-first，版本 aorb-v0.2.3）
const CACHE = 'aorb-v0.2.3';
const ASSETS = [
  './',
  'index.html',
  'manifest.webmanifest',
  'assets/styles.css',
  'assets/app.js',
  'assets/themes.js',
  'assets/reading.js',
  'assets/music.js',
  'assets/icon-192.png',
  'assets/icon-512.png',
  'data/words.js'
];

self.addEventListener('install', (ev) => {
  ev.waitUntil(
    caches.open(CACHE).then((c) =>
      // 逐个 add，单个文件缺失不至于让整个 install 失败
      Promise.all(ASSETS.map((u) => c.add(u).catch(() => null)))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (ev) => {
  ev.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (ev) => {
  const req = ev.request;
  if (req.method !== 'GET') return;
  ev.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        // 同源 GET 响应顺手入缓存（含未来新增的 data/*.json）
        try {
          if (res && res.status === 200 && new URL(req.url).origin === location.origin) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
        } catch (e) { /* ignore */ }
        return res;
      }).catch(() => caches.match('index.html').then((r) => r || Response.error()));
    })
  );
});
