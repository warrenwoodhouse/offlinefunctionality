/* Register Offline Functionality. Add <script src="register-offline.js" defer></script> */
(function () {
  if (!('serviceWorker' in navigator)) return;
  window.addEventListener('load', async () => {
    try {
      const registration = await navigator.serviceWorker.register('serviceworker.js');
      registration.addEventListener('updatefound', () => {
        const worker = registration.installing;
        if (!worker) return;
        worker.addEventListener('statechange', () => {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) {
            window.dispatchEvent(new CustomEvent('offline-update-available', { detail: { registration } }));
          }
        });
      });
      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (refreshing) return; refreshing = true; window.location.reload();
      });
      window.OfflineFunctionality = {
        registration,
        update: () => registration.update(),
        applyUpdate: () => registration.waiting && registration.waiting.postMessage({ type: 'SKIP_WAITING' }),
        clearCaches: () => navigator.serviceWorker.controller && navigator.serviceWorker.controller.postMessage({ type: 'CLEAR_CACHES' })
      };
    } catch (error) { console.warn('Offline Functionality registration failed', error); }
  });
  window.addEventListener('online', () => document.documentElement.classList.remove('is-offline'));
  window.addEventListener('offline', () => document.documentElement.classList.add('is-offline'));
  if (!navigator.onLine) document.documentElement.classList.add('is-offline');
})();
