import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const script = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
const markup = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const release = pkg.version;
const scope = 'https://example.test/retro-siege/';
const current = `retro-siege-v${release}`;
const shellUrl = scope + 'index.html';
const playUrl = scope + 'play.html';
const markupFor = version => markup.replaceAll(release,version);

function harness({ shellRelease = release, playMarkup, networkMarkup, networkError = false } = {}) {
  const handlers = new Map();
  const stores = new Map();
  const downloaded = [], networkRequests = [];
  let claimed = false, skipped = 0;
  const fakeCache = name => {
    if (!stores.has(name)) stores.set(name,new Map());
    const store = stores.get(name);
    return {
      async addAll(requests) {
        for (const request of requests) {
          downloaded.push(request);
          const body = request.url === shellUrl ? markupFor(shellRelease)
            : request.url === playUrl ? (playMarkup ?? markupFor(shellRelease))
            : `cached ${request.url}`;
          store.set(request.url, new Response(body));
        }
      },
      async match(key) { return store.get(typeof key === 'string' ? key : key.url)?.clone(); }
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
    skipWaiting: async () => { skipped++; },
    addEventListener: (name,action) => handlers.set(name,action)
  };
  const fetchNetwork = async (req,options) => {
    networkRequests.push({req,options});
    if (networkError) throw new Error('offline');
    return new Response(networkMarkup ?? markup, {status:200});
  };
  runInNewContext(script, { self, caches, URL, Request, Response, fetch:fetchNetwork });
  const dispatch = (name,extra={}) => {
    let pending;
    handlers.get(name)({ waitUntil: promise => { pending = promise; }, ...extra });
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
  return { dispatch, fetch, stores, downloaded, networkRequests, claimed: () => claimed, skipped:()=>skipped };
}

test('installs both identical shells and versioned core files atomically; no auto skipWaiting', async () => {
  const app = harness();
  await app.dispatch('install');
  const filePaths = app.downloaded.map(request => request.url);
  assert.ok(filePaths.includes(shellUrl));
  assert.ok(filePaths.includes(playUrl));
  for (const resource of ['styles.css','src/platform.js','src/model.js','src/render.js','src/campaign.js','src/campaign-ui.js','src/game.js','manifest.webmanifest','assets/icon.svg','assets/icon-192.png','assets/icon-512.png','assets/icon-maskable.png']) {
    assert.ok(filePaths.includes(`${scope}${resource}?v=${release}`),`Missing precache ${resource}`);
  }
  assert.ok(app.downloaded.every(request => request.cache === 'reload'));
  assert.equal(app.stores.get(current).size,14);
  assert.equal(app.skipped(),0);
});
test('refuses mismatched releases or divergent index/play shells without deleting active predecessor', async () => {
  for (const options of [{shellRelease:'0.5.0'},{playMarkup:markup+'<!-- different bytes -->'},{playMarkup:markup.replace(`game.js?v=${release}`,'game.js?v=0.3.0')}]) {
    const app = harness(options);
    app.stores.set('retro-siege-v0.5.0',new Map());
    await assert.rejects(app.dispatch('install'),/release shell is not yet available or inconsistent/);
    assert.equal(app.stores.has(current),false);
    assert.equal(app.stores.has('retro-siege-v0.5.0'),true);
  }
});
test('only explicit activation message invokes skipWaiting; release query replies', async () => {
  const app = harness();
  await app.dispatch('install');
  let answer;
  app.dispatch('message',{data:{type:'GET_RELEASE'},ports:[{postMessage:data=>{answer=data;}}]});
  assert.equal(answer.release,release);
  app.dispatch('message',{data:{type:'NOT_ACTIVATION'}});
  assert.equal(app.skipped(),0);
  await app.dispatch('message',{data:{type:'ACTIVATE_UPDATE'}});
  assert.equal(app.skipped(),1);
});
test('activation drops prior Retro Siege caches but preserves unrelated cache', async () => {
  const app = harness();
  await app.dispatch('install');
  for(const version of ['0.1.0','0.2.0','0.3.0','0.3.2','0.4.0','0.5.0','0.5.1']) app.stores.set('retro-siege-v'+version,new Map());
  app.stores.set('retro-flag-v1.0.0',new Map());
  await app.dispatch('activate');
  assert.equal(app.stores.has(current),true);
  for(const version of ['0.1.0','0.2.0','0.3.0','0.3.2','0.4.0','0.5.0','0.5.1']) assert.equal(app.stores.has('retro-siege-v'+version),false);
  assert.equal(app.stores.has('retro-flag-v1.0.0'),true);
  assert.equal(app.claimed(),true);
});
test('root/index navigation and same-release assets stay on complete cached release', async () => {
  const app = harness({networkMarkup:markupFor('9.0.0')});
  await app.dispatch('install');
  const navigate = await app.fetch(scope + '?install=1','navigate');
  assert.equal(await navigate.text(),markup);
  assert.equal(await (await app.fetch(shellUrl,'navigate')).text(),markup);
  const asset = await app.fetch(`${scope}src/game.js?v=${release}`);
  assert.equal(await asset.text(),`cached ${scope}src/game.js?v=${release}`);
  app.stores.get(current).delete(`${scope}src/game.js?v=${release}`);
  for(const path of ['src/campaign.js','src/campaign-ui.js']) {
    const spec=scope+path+'?v='+release;
    assert.equal(await (await app.fetch(spec)).text(),'cached '+spec);
    app.stores.get(current).delete(spec);
    assert.equal((await app.fetch(spec)).status,503, 'A missing campaign module must not mix network releases');
  }
  const missing = await app.fetch(`${scope}src/game.js?v=${release}`);
  assert.equal(missing.status,503);
  assert.equal(app.networkRequests.length,0,'Root assets never refresh independently.');
});
test('play recovery fetches a coherent newer release online without modifying pinned cache', async () => {
  const nextMarkup = markupFor('9.0.0');
  const app = harness({networkMarkup:nextMarkup});
  await app.dispatch('install');
  assert.equal(await (await app.fetch(playUrl+'?launch=1','navigate')).text(), nextMarkup);
  assert.equal(app.networkRequests.length,1);
  assert.equal(app.networkRequests[0].options.cache,'reload');
  assert.equal(await (await app.fetch(scope,'navigate')).text(),markup);
  assert.equal(await (await app.stores.get(current).get(playUrl).clone()).text(),markup);
});
test('play recovery falls back to verified pinned shell when offline, stale, malformed, or mixed', async () => {
  for(const options of [
    {networkError:true},
    {networkMarkup:'<html>Not a release</html>'},
    {networkMarkup:markupFor('0.3.2')},
    {networkMarkup:markupFor('0.5.1')},
    {networkMarkup:markupFor('9.0.0').replace('game.js?v=9.0.0','game.js?v=0.3.0')},
    {networkMarkup:markup+'<!-- changed same-release markup -->'}
  ]) {
    const app = harness(options);
    await app.dispatch('install');
    const page = await app.fetch(playUrl,'navigate');
    assert.equal(page.status,200);
    assert.equal(await page.text(),markup);
  }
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
