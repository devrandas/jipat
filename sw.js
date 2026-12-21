const CACHE_NAME = 'jipat-pwa-v5';
const APP_SHELL = [
  '/',
  '/site.webmanifest',
  '/public/brand/jipat-logo-icon.png',
  '/public/brand/jipat-logo-icon.png',
  '/public/brand/jipat-logo-icon.png',
  '/public/brand/jipat-logo-icon.png',
  '/public/brand/jipat-splash-screen.png'
];

// Cache each asset independently. A missing optional image must not block
// service-worker installation for the whole application.
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.allSettled(APP_SHELL.map(async path => {
      try {
        const response = await fetch(path, { cache: 'reload' });
        if (response && response.ok && response.type !== 'opaque') {
          await cache.put(path, response);
        }
      } catch (error) {
        // Keep installation alive; the asset can be fetched on demand later.
      }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith('jipat-pwa-') && key !== CACHE_NAME)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response && response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put('/', response.clone());
        }
        return response;
      } catch (error) {
        return (await caches.match(request)) ||
          (await caches.match('/')) ||
          Response.error();
      }
    })());
    return;
  }

  if (url.pathname.startsWith('/public/brand/') || url.pathname === '/site.webmanifest') {
    event.respondWith((async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      const response = await fetch(request);
      if (response && response.ok) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, response.clone());
      }
      return response;
    })());
  }
});
