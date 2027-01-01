// FaceT's service worker. This is what lets the app open and work offline.
// Bump VERSION whenever the app files change so phones grab the new copy.
// the same file runs the real app and the test copy (/Facet/test/). each one keeps its own cache and only looks after its own pages
const TEST = self.location.pathname.includes('/test/');
const VERSION = (TEST ? 'test-' : 'cs-') + 'v91';
const SHELL = ['./', 'index.html', 'layout.css', 'app-shim.js', 'smartcube.js', 'replay-export.js', 'studio.js', 'ink.js', 'howto.js', 'two.js', 'lines.js', 'coach.js', 'manifest.webmanifest',
  'inter.woff2', 'space-grotesk.woff2',
  'icon-192.png', 'icon-512.png', 'maskable-512.png',
  // the guides
  'guide/app.js',
  // only the theme you start with. the others get saved the first time you use them
  'guide/ardfern.webp',
  'guide/ardfern-phone.webp',
  'guide/ardfern-view.webp',
  'guide/cfop.js',
  'guide/beginner3.js',
  'guide/coach.js',
  'guide/cube2.js',
  'guide/dusk.webp',
  'guide/engine.js',
  'guide/fto.js', 'guide/ftocases.js', 'guide/play.js', 'guide/goals.js', 'guide/everygoal.js',
  'guide/f2l.js', 'guide/titles.js', 'guide/megacases.js', 'guide/megaminx.js', 'guide/megaui.js',
  'guide/geometry.js',
  'guide/guides.js',
  'guide/index.html',
  'guide/lessons.js',
  'guide/fast.js',
  'guide/letters.js',
  'guide/light.css',
  'guide/live.js',
  'guide/meet.js',
  'guide/parts.js', 'guide/pieces.js',
  'guide/pll.js',
  'guide/pyramorphix.js',
  'guide/render.js',
  'guide/sets.js',
  'guide/square1.js', 'guide/shapes.js',
  'guide/steps3.js','guide/stages.js',
  'guide/triggers.js',
  'guide/style.css',
  'guide/wording.js',
  'guide/workshop.js',
  // the other puzzles (scrambles and pictures), about 2 MB, so they work offline too
  'events/big-puzzle-orientation-KJL4OFV2-L7MLCZL6.js',
  'events/chunk-24QG2HEX.js',
  'events/chunk-6C3IN4OW.js',
  'events/chunk-EVSY3ZUV.js',
  'events/chunk-MFA6LYYD.js',
  'events/chunk-REJGHR4C.js',
  'events/chunk-S6E5BKDP.js',
  'events/chunk-TXQOSQ6R.js',
  'events/chunk-VDCKGL6U.js',
  'events/chunk-WKPUUPZ7.js',
  'events/chunk-YX7YCG5T.js',
  'events/inside-UWSZBO4Y-YONOGXU7.js',
  'events/public-events.js',
  'events/puzzle-geometry-HF6B2FD6.js',
  'events/puzzles-dynamic-3x3x3-CMH2HHH5-UPUKISFR.js',
  'events/puzzles-dynamic-4x4x4-UFAQS3QG-QD4EZNWE.js',
  'events/puzzles-dynamic-megaminx-EFR4GQFA-XOMA7MSQ.js',
  'events/puzzles-dynamic-side-events-KF3PEOJN-Z6IW4ZRB.js',
  'events/puzzles-dynamic-unofficial-6BF3EWTI-ANNRDJP2.js',
  'events/search-dynamic-sgs-side-events-5GQDHSJR-DAWWJK4W.js',
  'events/search-dynamic-sgs-unofficial-YM23KVCN-RISRRDEK.js',
  'events/search-dynamic-solve-3x3x3-6UMZH4WB-BKQ55H7G.js',
  'events/search-dynamic-solve-4x4x4-KNSBAM7Q-5RO36T4R.js',
  'events/search-dynamic-solve-fto-CSXJYISF-FVZULSH3.js',
  'events/search-dynamic-solve-kilominx-EHAUQJXS-6PLGL5D4.js',
  'events/search-dynamic-solve-master_tetraminx-ZQ25QK7E-CJKZR6YA.js',
  'events/search-worker-entry.js',
  'events/twips-IMF5RNH5-DBAOXMWT.js',
  'events/twips_wasm_bg-TJNYGA2C-4JIZWC6Q-DLTH7URR.js',
  'events/twisty-dynamic-3d-HSYJR5CM-T463FHJY.js',
];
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

  // the guides are their own page inside the Guides tab. they get kept under their own name, or they'd replace the app itself offline
  const guide = url.pathname.includes('/guide/');
  if (guide && (req.mode === 'navigate' || /\.(js|css|html)$/.test(url.pathname))) {
    const name = req.mode === 'navigate' ? 'guide/index.html' : req;
    e.respondWith(caches.open(VERSION).then(async c => {
      try {
        const res = await fetch(req, { cache: 'no-cache' });
        if (res.ok) { c.put(name, res.clone()); return res; }
      } catch (err) {}
      return (await c.match(name)) || new Response('Offline', { status: 503 });
    }));
    return;
  }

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

  // the code that goes with the page: network first too, or a new page could end up with last week's howto.js
  if (/\/(layout\.css|app-shim\.js|studio\.js|ink\.js|howto\.js|two\.js|lines\.js|coach\.js|notes\.js|replay-export\.js)$/.test(url.pathname)) {
    e.respondWith(caches.open(VERSION).then(async c => {
      try {
        const res = await fetch(req, { cache: 'no-cache' });
        if (res.ok) { c.put(req, res.clone()); return res; }
      } catch (err) {}
      return (await c.match(req)) || new Response('Offline', { status: 503 });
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
