// The preview tool: puts a picture from this device between other videos, the way YouTube shows them. Nothing leaves the page.
const data = JSON.parse(document.getElementById('preview').textContent),
  feed = document.querySelector('.feed'),
  pick = document.querySelector('.drop input'),
  title = document.querySelector('[name=title]'),
  verdict = document.querySelector('.verdict'),
  COUNT = { phone: 3, desktop: 6, side: 7, tv: 6 },
  make = (tag, cls, text = '') => Object.assign(document.createElement(tag), { className: cls, textContent: text });
let mine = data.mine;

function item(src, name, who, time, own) {
  const box = make('div', own ? 'video own' : 'video'),
    frame = make('div', 'frame'),
    pic = Object.assign(new Image(), { src, alt: own ? data.alt : '' }),
    words = make('div', 'about'),
    h = make('p', 'name', name);
  h.dir = 'auto';
  frame.append(pic, make('span', 'time', time));
  words.append(h, make('p', 'who', who));
  box.append(frame, words);
  return box;
}
function draw() {
  const at = feed.dataset.screen === 'phone' ? 1 : 2,
    all = data.near
      .slice(0, COUNT[feed.dataset.screen] - 1)
      .map(([id, name, time]) => item(`/img/near/${id}.webp`, name, data.others, time));
  all.splice(at, 0, item(mine, title.value, data.channel, '12:47', true));
  feed.replaceChildren(...all);
}
for (const kind of ['screen', 'theme'])
  for (const b of document.querySelectorAll(`[data-${kind}]:not(.feed)`))
    b.addEventListener('click', () => {
      for (const o of b.parentNode.children) o.setAttribute('aria-pressed', o === b);
      feed.dataset[kind] = b.dataset[kind];
      draw();
    });
title.addEventListener('input', () => {
  const own = feed.querySelector('.own .name');
  if (own) own.textContent = title.value;
});

async function show(file) {
  if (!file) return;
  const url = URL.createObjectURL(file),
    pic = new Image(),
    say = data.say,
    list = [];
  pic.src = url;
  verdict.hidden = false;
  try {
    await pic.decode();
  } catch {
    URL.revokeObjectURL(url);
    return verdict.replaceChildren(make('strong', '', say.bad));
  }
  const w = pic.naturalWidth,
    h = pic.naturalHeight,
    mb = file.size / 1048576,
    type = file.type.split('/').pop().replace('jpeg', 'jpg').toUpperCase();
  if (h > w) list.push(say.tall);
  else if (Math.abs(w / h - 16 / 9) > 0.02) list.push(say.shape);
  if (w < 640) list.push(say.small);
  else if (w < 1280 && w >= h) list.push(say.soft);
  if (mb > 50) list.push(say.heavy);
  if (!['JPG', 'PNG'].includes(type)) list.push(say.type);
  const facts = say.size
      .replace('{w}', w)
      .replace('{h}', h)
      .replace('{mb}', mb < 0.1 ? mb.toFixed(2) : mb.toFixed(1))
      .replace('{type}', type),
    ul = make('ul', '');
  ul.append(...list.map(x => make('li', '', x)));
  verdict.replaceChildren(
    make('strong', list.length ? 'look' : 'good', list.length ? say.look : say.ready),
    make('p', '', facts),
    ...(list.length ? [ul] : []),
  );
  if (mine.startsWith('blob:')) URL.revokeObjectURL(mine);
  mine = url;
  const b = document.querySelector('.drop .go');
  b.textContent = b.dataset.again;
  draw();
}
pick.addEventListener('change', () => show(pick.files[0]));
addEventListener('dragover', e => e.preventDefault());
addEventListener('drop', e => {
  e.preventDefault();
  show(e.dataTransfer?.files[0]);
});
addEventListener('paste', e => show([...(e.clipboardData?.files || [])][0]));
if (innerWidth > 1100) document.querySelector('[data-screen=desktop]').click();
else draw();
// Somebody who already works here gets a button that says so
try {
  if (localStorage.getItem('fc5-last')) for (const el of document.querySelectorAll('[data-on]')) el.textContent = el.dataset.on;
} catch {
  // storage is closed, so there is nothing to continue
}
