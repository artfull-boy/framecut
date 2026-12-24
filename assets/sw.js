// Keeps the website version working without internet after the first visit.
const CACHE = 'framecut-VERSION',
  FILES = [
    './',
    'icon.svg',
    'manifest.webmanifest',
    'engine/ort.bin',
    'engine/wasm.bin',
    'engine/face.bin',
    'engine/model.bin',
    'engine/people.bin',
  ];
self.addEventListener('install', e =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then(c => c.addAll(FILES))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener('activate', e =>
  e.waitUntil(
    caches
      .keys()
      .then(all => Promise.all(all.filter(k => k.startsWith('framecut-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener('fetch', e => {
  if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin)
    e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request)));
});
