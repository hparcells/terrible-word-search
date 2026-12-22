// This site used to install a service worker that served a cached copy of the
// app. Browsers which still have it check this URL for updates, so this worker
// replaces it, deletes the cached files, and removes itself.
//
// Don't delete this file, or those visitors will be stuck on the old version.

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((key) => caches.delete(key)));

    await self.registration.unregister();

    // Reload open tabs so they get the current version.
    const tabs = await self.clients.matchAll({ type: 'window' });
    await Promise.all(tabs.map((tab) => tab.navigate(tab.url).catch(() => undefined)));
  })());
});
