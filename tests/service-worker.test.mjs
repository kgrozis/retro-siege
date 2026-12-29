import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const script = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const release = pkg.version;
const scope = 'https://example.test/retro-siege/';
const current = `retro-siege-v${release}`;
const shellUrl = scope + 'index.html';

function harness(shellRelease = release) {
  const handlers = new Map();
  const stores = new Map();
  const downloaded = [];
  let claimed = false;
  const fakeCache = name => {
    if (!stores.has(name)) stores.set(name,new Map());
    const store = stores.get(name);
    return {
      async addAll(requests) {
        for (const request of requests) {
          downloaded.push(request);
          const body = request.url === shellUrl
            ? `<meta name="retro-siege-release" content="${shellRelease}">`
            : `cached ${request.url}`;
          store.set(request.url, new Response(body));
        }
      },
      async match(key) {
        return store.get(typeof key === 'string' ? key : key.url)?.clone();
      }
    };
  };
  const caches = {
    open: async name => fakeCache(name),
    keys: async () => [...stores.keys()],
    delete: async name => stores.delete(name)
  };
  const self = {
    registration: { scope },
    clients: { claim: async () => { claimed = true; } },
    addEventListener: (name,action) => handlers.set(name,action)
  };
  runInNewContext(script, { self, caches, URL, Request, Response });
  const dispatch = (name) => {
    let pending;
    handlers.get(name)({ waitUntil: promise => { pending = promise; } });
    return pending;
  };
  const fetch = (url,mode='same-origin',method='GET') => {
    let response;
    handlers.get('fetch')({
      request:{ url, mode, method },
      respondWith: promise => { response = promise; }
    });
    return response;
  };
  return { dispatch, fetch, stores, downloaded, claimed: () => claimed };
}

test('installs all versioned core files atomically using HTTP cache reload', async () => {
  const app = harness();
  await app.dispatch('install');
  const filePaths = app.downloaded.map(request => request.url);
  assert.ok(filePaths.includes(shellUrl));
  for (const resource of ['styles.css','src/platform.js','src/model.js','src/render.js','src/game.js','manifest.webmanifest','assets/icon.svg','assets/icon-192.png','assets/icon-512.png','assets/icon-maskable.png']) {
    assert.ok(filePaths.includes(`${scope}${resource}?v=${release}`),`Missing precache ${resource}`);
  }
  assert.ok(app.downloaded.every(request => request.cache === 'reload'));
  assert.equal(app.stores.get(current).size,11);
});

test('refuses installation and drops partial cache on mismatched shell release', async () => {
  const app = harness('0.2.0');
  app.stores.set('retro-siege-v0.2.0',new Map());
  await assert.rejects(app.dispatch('install'),/release shell is not yet available/);
  assert.equal(app.stores.has(current),false);
  assert.equal(app.stores.has('retro-siege-v0.2.0'),true);
});

test('activation drops prior Retro Siege caches but preserves unrelated cache', async () => {
  const app = harness();
  await app.dispatch('install');
  app.stores.set('retro-siege-v0.1.0',new Map());
  app.stores.set('retro-siege-v0.2.0',new Map());
  app.stores.set('retro-flag-v1.0.0',new Map());
  await app.dispatch('activate');
  assert.equal(app.stores.has(current),true);
  assert.equal(app.stores.has('retro-siege-v0.1.0'),false);
  assert.equal(app.stores.has('retro-siege-v0.2.0'),false);
  assert.equal(app.stores.has('retro-flag-v1.0.0'),true);
  assert.equal(app.claimed(),true);
});

test('navigation and same-release assets always use complete cached release', async () => {
  const app = harness();
  await app.dispatch('install');
  const navigate = await app.fetch(scope + '?install=1','navigate');
  assert.equal(navigate.status,200);
  assert.match(await navigate.text(),new RegExp(release.replaceAll('.','\\.')));
  const directShell = await app.fetch(shellUrl,'navigate');
  assert.equal(directShell.status,200);
  const asset = await app.fetch(`${scope}src/game.js?v=${release}`);
  assert.equal(await asset.text(),`cached ${scope}src/game.js?v=${release}`);
  app.stores.get(current).delete(`${scope}src/game.js?v=${release}`);
  const missing = await app.fetch(`${scope}src/game.js?v=${release}`);
  assert.equal(missing.status,503,'Missing core file cannot mix a newer network asset into active release.');
});

test('future-version, external, unknown and non-GET requests are not intercepted', async () => {
  const app = harness();
  await app.dispatch('install');
  assert.equal(app.fetch(scope + 'src/game.js?v=99.0.0'),undefined);
  assert.equal(app.fetch('https://example.test/retro-flag/index.html','navigate'),undefined);
  assert.equal(app.fetch('https://elsewhere.test/style.css'),undefined);
  assert.equal(app.fetch(scope + 'unrelated.json'),undefined);
  assert.equal(app.fetch(scope + 'index.html','same-origin','POST'),undefined);
});
