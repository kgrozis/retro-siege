// Version each release to invalidate previous shells; all URLs are scope-relative.
const CACHE = 'retro-siege-v0.1.0';
const CORE = ['./', './index.html', './styles.css', './src/platform.js', './src/game.js', './manifest.webmanifest', './assets/icon.svg', './assets/icon-192.png', './assets/icon-512.png', './assets/icon-maskable.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)));
});
self.addEventListener('activate', event => {
  event.waitUntil(Promise.all([
    caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('retro-siege-') && key !== CACHE).map(key => caches.delete(key)))),
    self.clients.claim()
  ]));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  // Network-first avoids serving stale game builds after online updates.
  // Cache successful same-origin resources as well as the pre-cached shell.
  event.respondWith(fetch(req).then(response => {
    if (response.ok && new URL(req.url).href.startsWith(self.registration.scope)) {
      const clone = response.clone();
      event.waitUntil(caches.open(CACHE).then(cache => cache.put(req, clone)));
    }
    return response;
  }).catch(async () => {
    const cached = await caches.match(req);
    if (cached) return cached;
    if (req.mode === 'navigate') {
      const fallback = await caches.match('./index.html');
      if (fallback) return fallback;
    }
    return new Response('Offline resource unavailable', { status: 503 });
  }));
});
