// Keep the canvas backing-store and its CSS display bounds in the same ratio.
// The actual content box fills the maximum available area even on iOS rotation.
const surface = document.querySelector('.canvas-viewport');
const canvas = document.getElementById('battlefield');
function fit() {
  if (!surface || !canvas) return;
  const ratio = canvas.width / canvas.height;
  const width = Math.floor(Math.min(surface.clientWidth, surface.clientHeight * ratio));
  if (width < 1) return;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${Math.round(width / ratio)}px`;
}
if ('ResizeObserver' in window && surface) new ResizeObserver(fit).observe(surface);
window.addEventListener('resize', fit, { passive: true });
window.addEventListener('orientationchange', fit, { passive: true });
window.visualViewport?.addEventListener('resize', fit, { passive: true });
fit();

// The in-memory battle is not a saved game. Activate/reload only after the
// player presses Update and explicitly confirms if a planning/battle run is live.
export function wireUpdates({ serviceWorker: sw, doc, host, pageLocation }) {
  const banner = doc.getElementById('updateBanner');
  const status = doc.getElementById('updateStatus');
  const apply = doc.getElementById('applyUpdate');
  const later = doc.getElementById('dismissUpdate');
  if (!banner || !status || !apply || !later) return null;
  const shell = doc.querySelector('.game-shell');
  const pageRelease = doc.querySelector('meta[name="retro-siege-release"]')?.content;
  let registration = null, reloadRequested = false, updateTimer = null;
  let refreshAvailable = false, activated = false, lastCheck = 0, checkInFlight = null;
  let previousController = sw.controller;
  const seenWorkers = new WeakSet();

  function show(message, action = 'Update') {
    status.textContent = message;
    apply.textContent = action;
    apply.disabled = later.disabled = false;
    banner.hidden = false;
    shell?.classList.add('update-available');
  }
  function hide() {
    banner.hidden = true;
    shell?.classList.remove('update-available');
  }
  function showWaiting() {
    if (!reloadRequested && registration?.waiting && sw.controller) {
      show('Game update ready.', 'Update');
    }
  }
  function canDiscardRun() {
    const phase = doc.getElementById('phase')?.textContent?.trim();
    if (phase === 'READY' || phase === 'GAME OVER' || phase === 'VICTORY') return true;
    return host.confirm('Updating restarts your current siege. Finish later, or update and start over now?');
  }
  function workerRelease(worker) {
    if (!worker || !host.MessageChannel) return Promise.resolve(null);
    return new Promise(resolve => {
      const channel = new host.MessageChannel();
      let timer;
      function done(release) {
        if (timer != null) host.clearTimeout(timer);
        channel.port1.close?.();
        resolve(release);
      }
      channel.port1.onmessage = event => done(event.data?.release || null);
      timer = host.setTimeout(() => done(null), 1400);
      try { worker.postMessage({ type: 'GET_RELEASE' }, [channel.port2]); }
      catch { done(null); }
    });
  }
  function watch(worker) {
    if (!worker || seenWorkers.has(worker)) return;
    seenWorkers.add(worker);
    worker.addEventListener('statechange', () => {
      if (worker.state === 'installed') showWaiting();
    });
  }
  async function check(force = false) {
    if (!registration) return;
    if (checkInFlight) return checkInFlight;
    if (!force && Date.now() - lastCheck < 4000) { showWaiting(); return; }
    lastCheck = Date.now();
    showWaiting();
    checkInFlight = (async () => {
      try { await registration.update(); } catch { /* offline or no new release */ }
      watch(registration.installing);
      showWaiting();
    })().finally(() => { checkInFlight = null; });
    return checkInFlight;
  }
  function activationTimedOut() {
    reloadRequested = false;
    updateTimer = null;
    show('Still waiting. Close other game tabs, then reopen or try again online.', refreshAvailable ? 'Reload' : 'Update');
  }

  sw.addEventListener('controllerchange', async () => {
    const controller = sw.controller;
    if (!controller) return;
    const prior = previousController;
    previousController = controller;
    if (reloadRequested) {
      reloadRequested = false;
      if (updateTimer != null) host.clearTimeout(updateTimer);
      // Reload just the tab that opted in; never reload a second live battle.
      activated = true;
      pageLocation.reload();
      return;
    }
    if (!prior || prior === controller) return; // ordinary first install
    const release = await workerRelease(controller);
    if (activated || controller !== sw.controller) return;
    if (release === pageRelease) {
      refreshAvailable = false;
      if (!registration?.waiting) hide();
    } else {
      refreshAvailable = true;
      show('Game cache updated. Reload when safe.', 'Reload');
    }
  });
  apply.addEventListener('click', () => {
    if (reloadRequested || !canDiscardRun()) return;
    const waiting = registration?.waiting;
    if (!waiting && !refreshAvailable) { check(true); return; }
    if (!waiting && refreshAvailable) {
      activated = true;
      pageLocation.reload();
      return;
    }
    reloadRequested = true;
    status.textContent = 'Activating update…';
    apply.disabled = later.disabled = true;
    updateTimer = host.setTimeout(activationTimedOut, 12000);
    try { waiting.postMessage({ type: 'ACTIVATE_UPDATE' }); }
    catch {
      host.clearTimeout(updateTimer);
      activationTimedOut();
    }
  });
  later.addEventListener('click', () => { if (!reloadRequested) hide(); });
  host.addEventListener('focus', () => { check(); });
  doc.addEventListener('visibilitychange', () => { if (doc.visibilityState === 'visible') check(); });

  const ready = sw.register('./sw.js', { updateViaCache: 'none' }).then(async reg => {
    registration = reg;
    registration.addEventListener('updatefound', () => watch(registration.installing));
    watch(registration.installing);
    showWaiting();
    await check(true);
    return registration;
  }).catch(() => null);
  return { check, ready };
}

// Safari can add the game to the home screen using Share > Add to Home Screen.
// Registration is nonblocking: play works even when service workers are absent.
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  const startUpdates = () => wireUpdates({serviceWorker:navigator.serviceWorker,doc:document,host:window,pageLocation:location});
  if (document.readyState === 'complete') startUpdates();
  else window.addEventListener('load', startUpdates, { once:true });
}
