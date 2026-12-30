// Alleen voor meldingen: laat het bericht zien en opent de app als je erop tikt. Er wordt niets opgeslagen op het toestel.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('push', function (e) {
  var d = {}; try { d = e.data.json(); } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.title || 'RTV Purmerend', { body: d.body || '', tag: d.tag || 'programma', icon: '/img/lockscreen.png', lang: 'nl', data: { url: d.url || '/' } }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = new URL(e.notification.data.url, self.location.origin);
  if (url.origin !== self.location.origin) return;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) if (new URL(list[i].url).pathname === '/' && 'focus' in list[i]) { list[i].postMessage({ open: url.hash }); return list[i].focus(); }
    return self.clients.openWindow(url.href);
  }));
});
