/* D&D for One service worker: makes the app installable and loads it fast.
   Network-first for the app's own files (so updates arrive), cache as fallback.
   Never touches requests to Anthropic or anything outside /dnd/. */
const CACHE = 'dnd-v1';
const SHELL = ['./', './index.html', './css/app.css?v=1', './js/app.js?v=1', './js/rules.js', './js/dice.js', './js/chargen.js',
  './js/world.js', './js/game.js', './js/store.js', './js/dm.js', './js/schema.js', './vendor/anthropic-sdk.mjs', './manifest.webmanifest', './icons/icon-192.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()).catch(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith('/dnd/')) return;
  e.respondWith(
    fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {}); }
      return res;
    }).catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
  );
});
