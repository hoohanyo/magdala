// Magdala service worker – hálózat először, ha nincs net, a tárolt változat
var VERZIO = 'magdala-2.5.0';
var ALAP = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'ikonok/ikon-192.png', 'ikonok/ikon-512.png', 'ikonok/embl.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERZIO).then(function (c) { return c.addAll(ALAP); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERZIO; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // a Google Apps Script hívásokat soha nem tároljuk
  if (u.hostname.indexOf('script.google') >= 0 || u.hostname.indexOf('googleusercontent') >= 0 && u.pathname.indexOf('/macros/') >= 0) return;
  var sajat = u.origin === self.location.origin, betu = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (!sajat && !betu) return;
  e.respondWith(fetch(e.request).then(function (r) {
    if (r && (r.ok || r.type === 'opaque')) { var m = r.clone(); caches.open(VERZIO).then(function (c) { c.put(e.request, m); }); }
    return r;
  }).catch(function () {
    return caches.match(e.request, { ignoreSearch: sajat }).then(function (r) { return r || (e.request.mode === 'navigate' ? caches.match('index.html') : undefined); });
  }));
});
