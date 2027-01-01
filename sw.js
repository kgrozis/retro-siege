// Cache each complete release together. The root/index remain pinned to the active
// worker; play.html is deliberately network-first so a user can escape an old shell.
const RELEASE = '0.5.2';
const CACHE = 'retro-siege-v0.5.2';
const SCOPE = self.registration.scope;
const url = path => new URL(path, SCOPE).href;
const versioned = path => url(`${path}?v=${RELEASE}`);
const SHELL = url('./index.html');
const PLAY = url('./play.html');
const CORE = [SHELL, PLAY, ...[
  './styles.css', './src/platform.js', './src/model.js', './src/render.js', './src/campaign.js', './src/campaign-ui.js', './src/game.js',
  './manifest.webmanifest', './assets/icon.svg', './assets/icon-192.png',
  './assets/icon-512.png', './assets/icon-maskable.png'
].map(versioned)];

// The recovery URL may serve a newer shell, but never regress to a stale old
// document or accept one whose entrypoint URLs mix release identifiers.
function coherentRelease(markup) {
  const candidate = markup?.match(/name="retro-siege-release"\s+content="(\d+\.\d+\.\d+)"/)?.[1];
  if (!candidate) return null;
  const required = ['./src/game.js', './src/platform.js', './styles.css', './manifest.webmanifest',
    './assets/icon.svg', './assets/icon-192.png'];
  if (!required.every(path => markup.includes(`${path}?v=${candidate}`))) return null;
  const assetRefs = [...markup.matchAll(/(?:href|src)="(\.\/[^"]+\.(?:js|css|png|svg|webmanifest)(?:\?[^"]+)?)"/g)];
  if (!assetRefs.every(match => new URL(match[1], SCOPE).searchParams.get('v') === candidate)) return null;
  const current = RELEASE.split('.').map(Number), next = candidate.split('.').map(Number);
  if (!next.every(part=>Number.isSafeInteger(part)&&part>=0)) return null;
  for (let i = 0; i < 3; i++) {
    if (next[i] < current[i]) return null;
    if (next[i] > current[i]) return candidate;
  }
  return candidate;
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    try {
      await cache.addAll(CORE.map(path => new Request(path, { cache: 'reload' })));
      const shell = await cache.match(SHELL);
      const play = await cache.match(PLAY);
      const markup = await shell?.text();
      if (coherentRelease(markup) !== RELEASE || markup !== await play?.text()) {
        throw new Error('Retro Siege release shell is not yet available or inconsistent');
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
self.addEventListener('message', event => {
  if (event.data?.type === 'ACTIVATE_UPDATE') {
    // Explicitly requested after the player accepts the reload; never at install.
    event.waitUntil(self.skipWaiting());
  } else if (event.data?.type === 'GET_RELEASE') {
    event.ports?.[0]?.postMessage({ release: RELEASE });
  }
});

const unavailable = () => new Response('Retro Siege release unavailable. Reopen when online.', {
  status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
});
const fromCache = async key => (await (await caches.open(CACHE)).match(key)) || unavailable();

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(SCOPE)) return;
  const location = new URL(req.url);
  const home = location.pathname === new URL(SCOPE).pathname || location.pathname === new URL(SHELL).pathname;
  const play = location.pathname === new URL(PLAY).pathname;
  if (req.mode === 'navigate' && play) {
    // New online shell uses release-qualified assets; do not rewrite our pinned
    // cache. If the network is absent, the verified complete play copy remains.
    event.respondWith((async () => {
      try {
        const fresh = await fetch(req, { cache: 'reload' });
        if (fresh.ok) {
          const markup = await fresh.clone().text();
          const release = coherentRelease(markup);
          if (release && release !== RELEASE) return fresh;
          // Same-version bytes stay pinned to the installed copy. A redeploy
          // must bump its release to avoid a fresh HTML/old-script mixture.
          if (release === RELEASE) {
            const pinned = await fromCache(PLAY);
            if (pinned.ok) return pinned;
          }
        }
      } catch {}
      return fromCache(PLAY);
    })());
    return;
  }
  const cacheKey = req.mode === 'navigate' && home ? SHELL : req.url;
  if (CORE.includes(cacheKey)) {
    // Never replace one file in an active release with another release's network bytes.
    event.respondWith(fromCache(cacheKey));
  }
  // Unrelated and other-version requests are not written into this release's cache.
});
