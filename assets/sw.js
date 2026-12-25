// The website version without internet. Files with a fingerprint in their address never change, so they are kept.
// The page itself is always asked for first, so a new version arrives at once.
const PAGE = 'framecut-page',
  FILES = 'framecut-files',
  APP = new URL('app/', self.registration?.scope || location.href).href,
  START = START_LIST, // what the editor needs to open
  LATER = LATER_LIST, // the cutout engine, and one pack with all emoji and flags
  DIRS = DIR_LIST;
const kept = async (names, get) => {
  const c = await caches.open(FILES);
  await Promise.all(names.map(async n => (await c.match(APP + n)) || get(c, APP + n)));
};
const add = (c, url) => c.add(url);
// The pack: the length of the list, the list with names and sizes, then the files one after the other
async function unpack(c, url) {
  const r = await fetch(url);
  if (!r.ok) throw Error(url);
  const b = await r.arrayBuffer(),
    n = new DataView(b).getUint32(0, true),
    types = { webp: 'image/webp', svg: 'image/svg+xml' };
  let at = 4 + n;
  for (const [name, size] of JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)))) {
    await c.put(APP + name, new Response(b.slice(at, at + size), { headers: { 'content-type': types[name.split('.').pop()] } }));
    at += size;
  }
  await c.put(url, new Response('done'));
}
self.addEventListener('install', e =>
  e.waitUntil(
    Promise.all([kept(START, add), caches.open(PAGE).then(c => c.add(new Request(APP, { cache: 'no-cache' })))]).then(() =>
      self.skipWaiting(),
    ),
  ),
);
self.addEventListener('activate', e =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (k.startsWith('framecut-') && k !== PAGE && k !== FILES) await caches.delete(k);
      const c = await caches.open(FILES);
      for (const r of await c.keys()) if (!DIRS.some(d => r.url.startsWith(APP + d + '/'))) await c.delete(r);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener('fetch', e => {
  const url = e.request.url.split(/[?#]/)[0];
  if (e.request.method !== 'GET' || !url.startsWith(APP)) return;
  if (url === APP)
    e.respondWith(
      fetch(e.request)
        .then(r => {
          if (r.ok && !r.redirected) {
            const copy = r.clone();
            e.waitUntil(caches.open(PAGE).then(c => c.put(APP, copy)));
          }
          return r;
        })
        .catch(async () => (await caches.match(APP)) || Response.error()),
    );
  else if (DIRS.some(d => url.startsWith(APP + d + '/')))
    e.respondWith(
      caches.match(url).then(
        hit =>
          hit ||
          fetch(e.request).then(r => {
            if (r.ok) {
              const copy = r.clone();
              e.waitUntil(caches.open(FILES).then(c => c.put(url, copy)));
            }
            return r;
          }),
      ),
    );
});
// Somebody works with Framecut for real: keep the rest too, so everything also works on a plane
self.addEventListener('message', e => {
  if (e.data === 'keep') e.waitUntil(kept(LATER, (c, url) => (/pack-/.test(url) ? unpack(c, url) : add(c, url))).catch(() => {}));
});
