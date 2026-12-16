// FaceT's service worker. This is what lets the app open and work offline.
// Bump VERSION whenever the app files change so phones grab the new copy.
// the same file runs the real app and the test copy (/Facet/test/). each one keeps its own cache and only looks after its own pages
const TEST = self.location.pathname.includes('/test/');
const VERSION = (TEST ? 'test-' : 'cs-') + 'v65';
const SHELL = ['./', 'index.html', 'app-shim.js', 'smartcube.js', 'replay-export.js', 'manifest.webmanifest',
  'icon-192.png', 'icon-512.png', 'maskable-512.png'];
const CDN = [];   // nothing from other sites any more, the Bluetooth library is in smartcube.js now

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(TEST ? 'test-' : 'cs-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.pathname.endsWith('casespotter-data.json')) return;          // first run import: always from the network
  if (url.pathname.endsWith('CHANGELOG.md')) return;                   // patch notes pop up: always the latest from the network

  if (CDN.some(p => req.url.startsWith(p))) {                           // library: cache first
    e.respondWith(caches.open(VERSION).then(async c => {
      const hit = await c.match(req); if (hit) return hit;
      const res = await fetch(req); if (res.ok) c.put(req, res.clone()); return res;
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  if (!TEST && url.pathname.includes('/test/')) return;               // the real app leaves the test copy alone

  // the page itself: always try the network first so updates show on the next open; cached copy when offline
  if (req.mode === 'navigate') {
    e.respondWith(caches.open(VERSION).then(async c => {
      try {
        const res = await fetch(req, { cache: 'no-cache' });
        if (res.ok) c.put('index.html', res.clone());
        return res;
      } catch (err) {
        return (await c.match('index.html')) || new Response('Offline', { status: 503 });
      }
    }));
    return;
  }

  // other app files: serve the cached copy straight away, refresh it in the background
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(req);
    const net = fetch(req, { cache: 'no-cache' }).then(res => { if (res.ok) c.put(req, res.clone()); return res; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || new Response('Offline', { status: 503 });
  }));
});
