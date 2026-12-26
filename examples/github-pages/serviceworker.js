/* Offline Functionality by Warren Woodhouse
   Reusable service worker for static websites, games, generators, blogs.
   Edit CONFIG, bump version whenever files change. */
const CONFIG = {
  appName: 'my-project',
  version: 'v1',
  offlinePage: 'offline.html',
  precache: ['./', 'index.html', 'offline.html', 'manifest.json'],
  runtimeCacheLimit: 120,
  navigationNetworkFirst: true
};
const STATIC_CACHE = `${CONFIG.appName}-static-${CONFIG.version}`;
const RUNTIME_CACHE = `${CONFIG.appName}-runtime-${CONFIG.version}`;
self.addEventListener('install', event => {
  event.waitUntil(caches.open(STATIC_CACHE).then(cache => cache.addAll(CONFIG.precache)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => ![STATIC_CACHE, RUNTIME_CACHE].includes(key)).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
  if (event.data && event.data.type === 'CLEAR_CACHES') event.waitUntil(caches.keys().then(keys => Promise.all(keys.map(key => caches.delete(key)))));
});
async function trimCache(name, limit) {
  const cache = await caches.open(name); const keys = await cache.keys();
  if (keys.length > limit) await Promise.all(keys.slice(0, keys.length - limit).map(key => cache.delete(key)));
}
async function networkFirst(request) {
  const cache = await caches.open(RUNTIME_CACHE);
  try { const response = await fetch(request); if (response.ok) cache.put(request, response.clone()); return response; }
  catch (error) { return (await caches.match(request)) || (await caches.match(CONFIG.offlinePage)) || Response.error(); }
}
async function cacheFirst(request) {
  const cached = await caches.match(request); if (cached) return cached;
  const response = await fetch(request);
  if (response.ok && new URL(request.url).origin === self.location.origin) {
    const cache = await caches.open(RUNTIME_CACHE); cache.put(request, response.clone()); trimCache(RUNTIME_CACHE, CONFIG.runtimeCacheLimit);
  }
  return response;
}
self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') { event.respondWith(CONFIG.navigationNetworkFirst ? networkFirst(request) : cacheFirst(request)); return; }
  event.respondWith(cacheFirst(request));
});
