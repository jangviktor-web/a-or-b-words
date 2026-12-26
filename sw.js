// sw.js — A or B Service Worker（0.2.4：页面 network-first 防旧版卡缓存，资源 stale-while-revalidate）
const CACHE = 'aorb-v0.2.4';
const ASSETS = [
  './',
  'index.html',
  'manifest.webmanifest',
  'assets/styles.css?v=0.2.4',
  'assets/app.js?v=0.2.4',
  'assets/themes.js?v=0.2.4',
  'assets/reading.js?v=0.2.4',
  'assets/music.js?v=0.2.4',
  'assets/icon-192.png',
  'assets/icon-512.png',
  'data/words.js?v=0.2.4'
];

self.addEventListener('install', (ev) => {
  ev.waitUntil(
    caches.open(CACHE).then((c) =>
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
  const url = new URL(req.url);
  const isPage = req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('index.html');
  if (isPage) {
    // 页面永远先拿最新版，离线才用缓存
    ev.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put('index.html', copy)).catch(() => {});
        return res;
      }).catch(() => caches.match('index.html').then((r) => r || Response.error()))
    );
    return;
  }
  // 资源：先给缓存秒开，后台更新
  ev.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req).then((res) => {
        if (res && res.status === 200 && url.origin === location.origin) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
