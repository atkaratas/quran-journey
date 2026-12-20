/* service worker — v2 shell + on-demand audio cache */
const SHELL = 'ky-v2-shell-v71';
const AUDIO = 'ky-v2-audio-v1';
const SHELL_FILES = [
  './', './index.html', './app.css', './app.js', './quran-data.js', './cats.js', './manifest.json', './audio/bismillah.mp3', './audio/sadaqallah.mp3',
  './mascots/index.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon-180.png', './favicon.ico', './icon.svg',
  './fonts/amiri-quran-ar.woff2', './fonts/amiri-quran-latin.woff2',
  './translations/index.json', './translations/tr.json', './translations/en.json',
  './i18n/index.json'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(SHELL_FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== SHELL && k !== AUDIO).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname.endsWith('everyayah.com')) {
    e.respondWith((async () => {
      const cache = await caches.open(AUDIO);
      const hit = await cache.match(req);
      if (hit) return hit;
      try {
        const res = await fetch(req);
        if (res.ok) cache.put(req, res.clone());
        return res;
      } catch (err) { return new Response('', { status: 504 }); }
    })());
    return;
  }
  if (url.origin === location.origin) {
    if (url.pathname.endsWith('/mascots/index.json')) {
      e.respondWith((async () => {
        const cache = await caches.open(SHELL);
        try {
          const res = await fetch(req, { cache: 'no-store' });
          if (res.ok) cache.put(req, res.clone());
          return res;
        } catch (err) {
          return (await cache.match(req, { ignoreSearch: true })) || new Response('[]', { status: 200, headers: { 'Content-Type': 'application/json' } });
        }
      })());
      return;
    }
    e.respondWith((async () => {
      const cache = await caches.open(SHELL);
      const hit = await cache.match(req, { ignoreSearch: true });
      if (hit) return hit;
      try {
        const res = await fetch(req);
        if (res.ok) cache.put(req, res.clone());
        return res;
      } catch (err) {
        const idx = await cache.match('./index.html');
        return idx || new Response('offline', { status: 503 });
      }
    })());
  }
});
