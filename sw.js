/* Service worker – Sistem e-RPH KAFA (GitHub Pages)
 *
 * Strategi:
 *  - Halaman (index.html) dan config.js : RANGKAIAN DAHULU. Versi terbaharu di GitHub terus dimuat
 *    setiap kali ada internet; salinan simpanan hanya digunakan ketika luar talian.
 *    Jadi, selepas mengemas kini index.html, TIDAK perlu menukar nombor versi di bawah.
 *  - Logo, ikon & manifest            : SIMPANAN DAHULU (jarang berubah, dimuat pantas).
 *  - Fon Google                       : simpanan, dikemas kini di latar belakang.
 *  - Permintaan ke Apps Script (data) : TIDAK disentuh langsung – sentiasa terus ke pelayan.
 *
 * Tukar VERSI hanya jika anda menukar logo / ikon / manifest dan mahu ia dimuat semula serta-merta.
 */
const VERSI = 'erph-v4';
const ASET = ['./', './index.html', './config.js', './manifest.webmanifest', './logo-192.png', './logo-180.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSI).then(c => Promise.all(ASET.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})))) // fail yang tiada tidak menggagalkan pemasangan
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSI).map(k => caches.delete(k)))) // buang simpanan versi lama
    .then(() => self.clients.claim()));
});

const simpan = (req, res) => { if (res && res.ok && res.type !== 'opaque') { const salin = res.clone(); caches.open(VERSI).then(c => c.put(req, salin)); } return res; };

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return; // POST ke Apps Script: biar terus ke rangkaian
  const url = new URL(req.url);

  // Fon Google: guna simpanan, kemas kini di latar belakang
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(VERSI).then(c => c.match(req).then(ada => {
      const baru = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; }).catch(() => ada);
      return ada || baru;
    })));
    return;
  }
  if (url.origin !== self.location.origin) return; // domain lain (cth. script.google.com): tidak disentuh

  const halaman = req.mode === 'navigate' || /\/$|\.html$|config\.js$/.test(url.pathname);
  if (halaman) { // rangkaian dahulu; luar talian -> salinan simpanan
    e.respondWith(fetch(req, { cache: 'no-store' }).then(r => simpan(req, r))
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
    return;
  }
  // aset statik: simpanan dahulu
  e.respondWith(caches.match(req).then(r => r || fetch(req).then(x => simpan(req, x))));
});
