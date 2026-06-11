/* CalcVerse service worker - offline-first PWA */
var CACHE = 'calcverse-v3';
var CORE = [
  'index.html', 'css/calcverse.css',
  'js/core.js', 'js/calculators-financial.js', 'js/calculators-math.js', 'js/calculators-health.js',
  'js/calculators-datetime.js', 'js/calculators-extra.js', 'js/seo-data.js', 'js/seo-data-extra.js',
  'js/tools-300.js', 'js/tools-mega.js', 'js/tools-families.js', 'js/tools-web.js', 'js/tools-interactive.js',
  'js/tools-build.js', 'js/firebase-config.js', 'js/calcverse.js', 'js/firebase.js', 'js/rates.js',
  'js/page.js', 'offline.html', 'favicon.svg', 'manifest.webmanifest'
];
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) { return Promise.all(CORE.map(function (u) { return c.add(u).catch(function () {}); })); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) { return Promise.all(keys.map(function (k) { if (k !== CACHE) return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = e.request.url;
  // never cache cross-origin (Firebase, fonts, rate APIs): go to network
  if (url.indexOf(self.location.origin) !== 0) return;
  e.respondWith(
    caches.match(e.request).then(function (hit) {
      if (hit) return hit;
      return fetch(e.request).then(function (res) {
        if (res && res.status === 200 && res.type === 'basic') { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); }
        return res;
      }).catch(function () { return caches.match(e.request.mode === 'navigate' ? 'offline.html' : 'index.html').then(function (m) { return m || caches.match('index.html'); }); });
    })
  );
});
