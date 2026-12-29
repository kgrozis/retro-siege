// Each active worker pins the whole shell to one release. Do not skipWaiting:
// old clients keep their complete cached release until every old game tab closes.
// On the next launch, the new worker and its entire verified shell activate together.
const RELEASE = '0.3.1';
const CACHE = 'retro-siege-v0.3.1';
const SCOPE = self.registration.scope;
const url = path => new URL(path, SCOPE).href;
const versioned = path => url(`${path}?v=${RELEASE}`);
const SHELL = url('./index.html');
const CORE = [SHELL, ...[
  './styles.css', './src/platform.js', './src/model.js', './src/render.js', './src/game.js',
  './manifest.webmanifest', './assets/icon.svg', './assets/icon-192.png',
  './assets/icon-512.png', './assets/icon-maskable.png'
].map(versioned)];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    try {
      // Reload bypasses stale HTTP caches. Cache the complete shell before installing.
      await cache.addAll(CORE.map(path => new Request(path, { cache: 'reload' })));
      const shell = await cache.match(SHELL);
      if (!(await shell.text()).includes(`name="retro-siege-release" content="${RELEASE}"`)) {
        throw new Error('Retro Siege release shell is not yet available');
      }
    } catch (error) {
      await caches.delete(CACHE);
      throw error;
    }
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await Promise.all((await caches.keys())
      .filter(key => key.startsWith('retro-siege-') && key !== CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(SCOPE)) return;
  const location = new URL(req.url);
  const home = location.pathname === new URL(SCOPE).pathname || location.pathname === new URL(SHELL).pathname;
  const cacheKey = req.mode === 'navigate' && home ? SHELL : req.url;

  // Cache-first and immutable for the known shell. Never update individual core files
  // from the network while an old worker is controlling a game.
  if (CORE.includes(cacheKey)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      return await cache.match(cacheKey) ||
        new Response('Retro Siege release unavailable. Reopen when online.', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
    })());
    return;
  }
  // Unrelated or future-release requests are not written into this release's cache.
});
