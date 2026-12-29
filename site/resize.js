// The resizer: cuts a picture from this device to a size YouTube likes and saves it. Nothing leaves the page.
const data = JSON.parse(document.getElementById('resize').textContent),
  canvas = document.querySelector('.cut canvas'),
  drop = document.querySelector('.cut .drop'),
  pick = document.querySelector('.drop input'),
  another = document.querySelector('.another'),
  save = document.querySelector('.save'),
  note = document.querySelector('.verdict'),
  want = { size: '3840x2160', fit: 'fill', file: 'jpg' },
  at = { x: 0.5, y: 0.5 }; // which part stays when the picture is cut
let pic = null,
  name = '',
  job = 0,
  link = '';

const target = () => want.size.split('x').map(Number);
function paint(c, W, H) {
  c.width = W;
  c.height = H;
  const g = c.getContext('2d'),
    w = pic.width,
    h = pic.height,
    put = (k, x, y) => g.drawImage(pic, (W - w * k) * x, (H - h * k) * y, w * k, h * k);
  g.imageSmoothingQuality = 'high';
  g.fillStyle = '#000';
  g.fillRect(0, 0, W, H);
  const fill = Math.max(W / w, H / h);
  if (want.fit === 'fill') return put(fill, at.x, at.y);
  // the whole picture, and behind it the same picture very soft: drawn tiny and pulled large, which every browser can do
  const tiny = document.createElement('canvas'),
    t = tiny.getContext('2d');
  tiny.width = 24;
  tiny.height = Math.max(1, Math.round((24 * H) / W));
  const k = Math.max(tiny.width / w, tiny.height / h);
  t.imageSmoothingQuality = 'high';
  t.drawImage(pic, (tiny.width - w * k) / 2, (tiny.height - h * k) / 2, w * k, h * k);
  g.drawImage(tiny, 1, 1, tiny.width - 2, tiny.height - 2, 0, 0, W, H);
  g.fillStyle = '#0005';
  g.fillRect(0, 0, W, H);
  put(Math.min(W / w, H / h), 0.5, 0.5);
}
const blobOf = (c, type, q) => new Promise(r => c.toBlob(r, type, q));
async function make() {
  const id = ++job,
    [W, H] = target(),
    c = document.createElement('canvas');
  save.setAttribute('aria-disabled', 'true');
  await new Promise(r => setTimeout(r, 350)); // while somebody drags, only the picture on the page moves
  if (id !== job) return;
  paint(c, W, H);
  let blob = null;
  if (want.file === 'png') blob = await blobOf(c, 'image/png');
  else
    for (let q = 0.92; q > 0.2 && (!blob || (want.file === 'small' && blob.size > 2e6)); q -= 0.08)
      blob = await blobOf(c, 'image/jpeg', q);
  if (id !== job) return;
  if (!blob) return note.replaceChildren(data.say.bad);
  if (link) URL.revokeObjectURL(link);
  link = URL.createObjectURL(blob);
  save.href = link;
  save.download = `${name || 'youtube-thumbnail'}-${W}x${H}.${want.file === 'png' ? 'png' : 'jpg'}`;
  save.removeAttribute('aria-disabled');
  const k = want.fit === 'fill' ? Math.max(W / pic.width, H / pic.height) : Math.min(W / pic.width, H / pic.height),
    mb = blob.size / 1e6,
    line = (cls, text) => Object.assign(document.createElement('p'), { className: cls, textContent: text }),
    fill = s =>
      s
        .replace('{W}', W)
        .replace('{H}', H)
        .replace('{w}', pic.width)
        .replace('{h}', pic.height)
        .replace('{mb}', mb < 0.1 ? mb.toFixed(2) : mb.toFixed(1));
  note.replaceChildren(
    line('good', fill(data.say.ready)),
    ...(k > 1.05 ? [line('warn', fill(data.say.soft))] : []),
    ...(blob.size > 50e6 ? [line('warn', data.say.heavy)] : []),
  );
}
function draw() {
  if (!pic) return;
  const [W, H] = target(),
    k = 960 / Math.max(W, H);
  paint(canvas, Math.round(W * k), Math.round(H * k));
  canvas.classList.toggle('still', want.fit !== 'fill');
  make();
}
async function take(file) {
  if (!file) return;
  const url = URL.createObjectURL(file),
    i = new Image();
  i.src = url;
  note.hidden = false;
  try {
    await i.decode();
  } catch {
    return note.replaceChildren(data.say.bad);
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
  pic = document.createElement('canvas');
  pic.width = i.naturalWidth;
  pic.height = i.naturalHeight;
  pic.getContext('2d').drawImage(i, 0, 0);
  name = file.name
    .replace(/\.\w+$/, '')
    .replace(/[\\/:*?"<>|]+/g, ' ')
    .trim()
    .slice(0, 60);
  at.x = at.y = 0.5;
  // a tall picture is most likely for a Short
  if (pic.height > pic.width !== want.size.startsWith('2160') && !want.touched)
    press('size', pic.height > pic.width ? '2160x3840' : '3840x2160');
  drop.hidden = true;
  canvas.hidden = another.hidden = save.hidden = false;
  draw();
}
function press(kind, value) {
  want[kind] = value;
  for (const b of document.querySelectorAll(`[data-${kind}]`)) b.setAttribute('aria-pressed', b.dataset[kind] === value);
}
for (const kind of ['size', 'fit', 'file'])
  for (const b of document.querySelectorAll(`[data-${kind}]`))
    b.addEventListener('click', () => {
      if (kind === 'size') want.touched = true;
      press(kind, b.dataset[kind]);
      draw();
    });

// Move the picture under the frame with a finger, the mouse or the arrow keys
const move = (dx, dy) => {
  const { width: W, height: H } = canvas,
    k = Math.max(W / pic.width, H / pic.height),
    room = { x: W - pic.width * k, y: H - pic.height * k };
  if (want.fit !== 'fill') return;
  if (room.x < -0.5) at.x = Math.min(1, Math.max(0, at.x + dx / room.x));
  if (room.y < -0.5) at.y = Math.min(1, Math.max(0, at.y + dy / room.y));
  draw();
};
let from = null;
canvas.addEventListener('pointerdown', e => {
  from = [e.clientX, e.clientY];
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', e => {
  if (!from) return;
  const k = canvas.width / canvas.getBoundingClientRect().width;
  move((e.clientX - from[0]) * k, (e.clientY - from[1]) * k);
  from = [e.clientX, e.clientY];
});
for (const end of ['pointerup', 'pointercancel']) canvas.addEventListener(end, () => (from = null));
canvas.addEventListener('keydown', e => {
  const to = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key];
  if (!to) return;
  e.preventDefault();
  move(...to);
});
save.addEventListener('click', e => save.getAttribute('aria-disabled') && e.preventDefault());
another.addEventListener('click', () => pick.click());
pick.addEventListener('change', () => {
  take(pick.files[0]);
  pick.value = '';
});
addEventListener('dragover', e => e.preventDefault());
addEventListener('drop', e => {
  e.preventDefault();
  take(e.dataTransfer?.files[0]);
});
addEventListener('paste', e => take([...(e.clipboardData?.files || [])][0]));
// Somebody who already works here gets a button that says so
try {
  if (localStorage.getItem('fc5-last')) for (const el of document.querySelectorAll('[data-on]')) el.textContent = el.dataset.on;
} catch {
  // storage is closed, so there is nothing to continue
}
