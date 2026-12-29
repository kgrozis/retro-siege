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

// Safari can add the game to the home screen using Share > Add to Home Screen.
// Registration is nonblocking: the game also runs when service workers are disabled.
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(error => console.warn('Offline cache is unavailable.', error));
  }, { once: true });
}
