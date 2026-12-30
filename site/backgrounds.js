/* global STYLES, backdrop */
// The page with the backgrounds: choose a kind, a color, a side and a size, save it, or take it into the editor.
// The drawing itself is in backdrops.js, which the page loads together with this file.
const data = JSON.parse(document.getElementById('backgrounds').textContent),
  canvas = document.querySelector('.cut canvas'),
  save = document.querySelector('.save'),
  use = document.querySelector('.use-it'),
  want = { style: 'rays', color: 'red', spot: 'right', size: '3840x2160', file: 'jpg', seed: 1 },
  SPOT = { left: 0.29, middle: 0.5, right: 0.71 };
// #neon horizon or a link from another page may ask for one of them
if (STYLES.includes(location.hash.slice(1))) want.style = location.hash.slice(1);
want.color = data.first[want.style];

const picture = (W, H, c = document.createElement('canvas')) => {
  c.width = W;
  c.height = H;
  backdrop(c.getContext('2d'), W, H, { ...want, spot: SPOT[want.spot] });
  return c;
};
const sides = () => want.size.split('x').map(Number);
function show() {
  const [W, H] = sides(),
    k = 1280 / Math.max(W, H);
  picture(Math.round(W * k), Math.round(H * k), canvas);
  canvas.setAttribute('aria-label', `${data.alt}: ${data.styles[want.style]}, ${data.colors[want.color]}`);
  for (const kind of ['style', 'color', 'spot', 'size', 'file'])
    for (const b of document.querySelectorAll(`[data-${kind}]`))
      b.setAttribute(b.tagName === 'A' ? 'aria-current' : 'aria-pressed', b.dataset[kind] === want[kind]);
}
for (const b of document.querySelectorAll('.tool button, .kinds a'))
  b.addEventListener('click', e => {
    const [kind, value] = Object.entries(b.dataset)[0];
    if (kind === 'style') {
      e.preventDefault();
      // each kind starts in the color it looks best in, until somebody chooses one
      if (!want.chosen) want.color = data.first[value];
      canvas.scrollIntoView({
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'center',
      });
      canvas.focus({ preventScroll: true });
    }
    if (kind === 'color') want.chosen = true;
    want[kind] = value;
    show();
  });
document.querySelector('.another').addEventListener('click', () => {
  want.seed = 1 + Math.floor(Math.random() * 1e6);
  show();
});
const blobOf = (c, type) => new Promise(r => c.toBlob(r, type, 0.93));
async function busy(button, job) {
  if (button.getAttribute('aria-disabled')) return;
  button.setAttribute('aria-disabled', 'true');
  await new Promise(r => setTimeout(r, 40)); // lets the button change before the large picture is drawn
  try {
    await job();
  } finally {
    button.removeAttribute('aria-disabled');
  }
}
save.addEventListener('click', () =>
  busy(save, async () => {
    const [W, H] = sides(),
      png = want.file === 'png',
      blob = await blobOf(picture(W, H), png ? 'image/png' : 'image/jpeg'),
      a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `youtube-thumbnail-background-${want.style}-${want.color}-${W}x${H}.${png ? 'png' : 'jpg'}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }),
);
// The editor lives at the same address, so the picture waits for it in this browser and goes nowhere else
use.addEventListener('click', e => {
  if (!window.caches) return; // the link still opens the editor
  e.preventDefault();
  busy(use, async () => {
    const [W, H] = sides();
    try {
      const shelf = await caches.open('framecut-handed');
      await shelf.put(
        '/app/handed',
        new Response(await blobOf(picture(W, H), 'image/jpeg'), { headers: { 'content-type': 'image/jpeg' } }),
      );
    } catch {
      // storage is closed: the editor opens without the background
    }
    location.href = '/app/#do=place' + (H > W ? '&f=tall' : '');
  });
});
show();
// Somebody who already works here gets a button that says so
try {
  if (localStorage.getItem('fc5-last')) for (const el of document.querySelectorAll('[data-on]')) el.textContent = el.dataset.on;
} catch {
  // storage is closed, so there is nothing to continue
}
