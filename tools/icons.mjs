// Draws the website's icons from assets/icon.svg into site/static: node tools/icons.mjs
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url)),
  out = root + 'site/static/',
  mark = fs.readFileSync(root + 'assets/icon.svg', 'utf8').match(/<path.*\/>/)[0],
  browser = await chromium.launch({ executablePath: process.env.CHROME || undefined }),
  page = await browser.newPage();
// zoom: how large the F is. round: the corners, 0 for icons that a phone rounds by itself.
const draw = (size, zoom, round) =>
  page.evaluate(
    async ([size, svg]) => {
      const i = new Image();
      i.src = 'data:image/svg+xml,' + encodeURIComponent(svg);
      await i.decode();
      const c = Object.assign(document.createElement('canvas'), { width: size, height: size }),
        g = c.getContext('2d');
      g.drawImage(i, 0, 0, size, size);
      return { png: c.toDataURL().split(',')[1], dots: [...g.getImageData(0, 0, size, size).data] };
    },
    [
      size,
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 36 36"><rect width="36" height="36" rx="${round}" fill="#c1fa65"/><g transform="translate(18 18) scale(${zoom}) translate(-19 -18.5)">${mark}</g></svg>`,
    ],
  );
const png = async (name, ...how) => fs.writeFileSync(out + name, Buffer.from((await draw(...how)).png, 'base64'));
await png('favicon-96.png', 96, 1.24, 8);
await png('icon-192.png', 192, 1.1, 9);
await png('icon-512.png', 512, 0.86, 0);
await png('apple-touch-icon.png', 180, 1, 0);

// favicon.ico with plain bitmaps inside, the kind every browser has understood for thirty years
const parts = [];
for (const n of [16, 32, 48]) {
  const { dots } = await draw(n, n === 16 ? 1.34 : 1.24, n === 16 ? 6 : 8),
    b = Buffer.alloc(40 + n * n * 4 + n * Math.ceil(n / 32) * 4);
  b.writeUInt32LE(40, 0);
  b.writeInt32LE(n, 4);
  b.writeInt32LE(n * 2, 8); // the picture and its mask
  b.writeUInt16LE(1, 12);
  b.writeUInt16LE(32, 14);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const from = (y * n + x) * 4,
        to = 40 + ((n - 1 - y) * n + x) * 4;
      b[to] = dots[from + 2];
      b[to + 1] = dots[from + 1];
      b[to + 2] = dots[from];
      b[to + 3] = dots[from + 3];
    }
  parts.push([n, b]);
}
const head = Buffer.alloc(6 + 16 * parts.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(parts.length, 4);
let at = head.length;
parts.forEach(([n, b], i) => {
  const o = 6 + 16 * i;
  head[o] = head[o + 1] = n;
  head.writeUInt16LE(1, o + 4);
  head.writeUInt16LE(32, o + 6);
  head.writeUInt32LE(b.length, o + 8);
  head.writeUInt32LE(at, o + 12);
  at += b.length;
});
fs.writeFileSync(out + 'favicon.ico', Buffer.concat([head, ...parts.map(p => p[1])]));
await browser.close();
