/* היומן שלי — עובד בלי אינטרנט. כל שינוי בקבצים: להעלות את VERSION. */
const VERSION = 'j-2026-12-28-b13';
const SHELL = ['./', 'index.html', 'styles.css', 'config.js', 'shims.js', 'app.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' }))))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== 'j-fonts').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin === location.origin && u.pathname.endsWith('/config.js')) {
    // settings: fresh from the network when online, the saved copy offline
    e.respondWith(fetch(e.request, { cache: 'no-store' }).then(res => { const c = res.clone(); caches.open(VERSION).then(ca => ca.put(e.request, c)); return res; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
    return;
  }
  if (u.origin === location.origin) {
    // the app itself: from the phone first (works offline), the network refreshes it through updates
    e.respondWith(caches.match(e.request, { ignoreSearch: u.pathname.endsWith('/') || u.pathname.endsWith('index.html') }).then(r => r || fetch(e.request)));
    return;
  }
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open('j-fonts').then(c => c.match(e.request).then(r => r || fetch(e.request).then(res => { c.put(e.request, res.clone()); return res; }))));
  }
  // everything else (Google Drive, location names, AI) goes straight to the network
});
