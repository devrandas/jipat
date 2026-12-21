const CACHE_NAME = 'jipat-pwa-v3';
const APP_SHELL = ['/', '/site.webmanifest', '/brand/favicon.svg', '/brand/jipat-mark.svg', '/brand/icon-192.svg', '/brand/icon-512.svg', '/brand/icon-192.png', '/brand/icon-512.png', '/brand/splash-screen.svg'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('jipat-pwa-') && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req = event.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).then(res => {
      if (res && res.ok) caches.open(CACHE_NAME).then(cache => cache.put('/', res.clone()));
      return res;
    }).catch(() => caches.match(req).then(hit => hit || caches.match('/'))));
    return;
  }
  if (url.pathname.startsWith('/brand/') || url.pathname === '/site.webmanifest') {
    event.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res && res.ok) caches.open(CACHE_NAME).then(cache => cache.put(req, res.clone()));
      return res;
    })));
  }
});