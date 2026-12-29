// Keeps a copy so it works at 2am with no internet.
const NAME = 'callnow-1', FILES = ['./', 'index.html', 'check.html', 'about.html', 'css/style.css', 'js/fever.js', 'js/scene.js', 'js/night.js', 'js/check.js', 'icon.svg', 'app.webmanifest'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(clients.claim()));
self.addEventListener('fetch', e => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return; e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(NAME).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }))); });
