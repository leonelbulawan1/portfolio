// Service worker: makes the portfolio installable and usable offline.
const CACHE = 'kh-portfolio-4d8bcac45698899';
const PRECACHE = ["/", "/assets/0d9a717e497fcd55.svg", "/assets/4278a683117f428c.svg", "/assets/65e7b87950221de5.svg", "/assets/9bd9542de329fb8a.svg", "/assets/a7e1cad72673bf4b.svg", "/assets/b319e433f64c22c2.svg", "/assets/cert-spdrrmo-ojt.webp", "/assets/cf6bf0b648023fe8.svg", "/assets/d12fac33ae5337b8.svg", "/assets/eval-merit-rating.png", "/assets/eval-monitoring-sheet.png", "/assets/f3f92df50fd1e084.svg", "/assets/icon-facebook.svg", "/assets/icon-github.svg", "/assets/icon-tiktok.svg", "/assets/logo-kh.png", "/assets/portrait-kervie.webp", "/assets/skill-digitize.svg", "/assets/skill-encoding.svg", "/assets/skill-firstaid.svg", "/assets/skill-ict.svg", "/assets/skill-records.svg", "/cv.html", "/icons/apple-touch-icon.png", "/icons/favicon.png", "/icons/icon-192.png", "/icons/icon-512.png", "/icons/icon-maskable-512.png", "/index.html", "/manifest.webmanifest", "/thumb.jpg"];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('kh-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Pages: try the network first so updates show, fall back to the saved copy offline.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res; })
        .catch(() => caches.match(req).then(r => r || caches.match('/index.html')))
    );
    return;
  }

  // Own files and Google Fonts: serve the saved copy, refresh it in the background.
  if (url.origin === location.origin || url.host.endsWith('fonts.googleapis.com') || url.host.endsWith('fonts.gstatic.com')) {
    event.respondWith(
      caches.open(CACHE).then(cache =>
        cache.match(req).then(hit => {
          const net = fetch(req).then(res => { if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()); return res; }).catch(() => hit);
          return hit || net;
        })
      )
    );
  }
});
