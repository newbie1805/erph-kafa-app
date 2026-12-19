// Service worker ringkas: cache cangkerang aplikasi supaya dibuka pantas; data sentiasa dari pelayan.
const V = 'erph-v4', SHELL = ['./', 'index.html', 'manifest.webmanifest?v=3', 'logo-180.png?v=3', 'logo-192.png?v=3', 'logo-512.png?v=3', 'logo-maskable.png?v=3'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; })
    .catch(() => caches.match(r).then(m => m || caches.match('index.html'))));
});
