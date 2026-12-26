const CACHE_NAME = 'hris-alqalam-pwa-v21';
const STATIC_ASSETS = ['./', './index.html', './manifest.json', './logo.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = req.url || '';
  if (url.includes('script.google.com') || url.includes('googleusercontent.com')) return;
  event.respondWith(
    fetch(req).catch(() => caches.match(req))
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = (event.notification && event.notification.data) || {};
  const tab = data.tab || 'approval';
  const sub = data.sub || '';
  const tipe = data.tipe || 'approval';
  const idNotif = data.idNotif || '';
  const refId = data.refId || '';
  const targetUrl = './?notifTab=' + encodeURIComponent(tab) +
    (sub ? '&notifSub=' + encodeURIComponent(sub) : '') +
    (idNotif ? '&notifId=' + encodeURIComponent(idNotif) : '');

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      if (clients && clients.length > 0) {
        const c = clients[0];
        try {
          c.postMessage({ type: 'HRIS_NOTIF_CLICK', tab, sub, tipe, idNotif, refId });
        } catch (e) {}
        return c.focus();
      }
      return self.clients.openWindow(targetUrl);
    })
  );
});

