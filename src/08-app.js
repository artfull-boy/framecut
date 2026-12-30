// The project: photos and words (P), up to three versions for YouTube's A/B test (V), and the steps to undo.
document.querySelectorAll('[data-i]').forEach(b => b.insertAdjacentHTML('afterbegin', icon(b.dataset.i)));
const LETTERS = ['A', 'B', 'C'];
const savedLook = () => {
  try {
    return JSON.parse(localStorage.getItem('fc5-look') || '{}');
  } catch {
    return {};
  }
};
const newProject = (o = {}) => ({
  id: 'v' + Date.now().toString(36),
  name: 'New thumbnail',
  title: '',
  shot: null,
  me: null,
  place: null,
  thing: null,
  a: '',
  b: '',
  number: '',
  ep: '',
  country: '',
  from: '',
  names: null,
  copy: null, // the layout of a thumbnail you liked
  emoji: '😍',
  side: null,
  fmt: 'wide',
  look: savedLook(),
  ...o,
});
let P = newProject(),
  V = [],
  cur = 0,
  sel = null,
  extras = [],
  multi = false,
  view = 'start',
  busy = false,
  hist = [],
  redoS = [],
  last = '';
const ver = () => V[cur],
  doc = () => V[cur]?.doc,
  layers = () => doc()?.layers || [],
  selected = () => layers().find(l => l.id === sel),
  role = r => layers().find(l => l.role === r),
  touch = () => {
    if (ver()) ver().touched = true;
  };

const snap = () => JSON.stringify({ P, V, cur });
function remember() {
  const now = snap();
  if (last && now !== last) {
    hist.push(last);
    if (hist.length > 100) hist.shift();
    redoS = [];
  }
  last = now;
  buttons();
  saveSoon();
}
let soonT = 0;
const rememberSoon = () => {
  clearTimeout(soonT);
  soonT = setTimeout(remember, 400);
};
function travel(a, b) {
  clearTimeout(soonT);
  if (busy || view === 'work') return;
  const now = snap();
  if (now !== last) {
    hist.push(last);
    last = now;
    if (a === redoS) return;
  }
  if (!a.length) return;
  b.push(last);
  last = a.pop();
  ({ P, V, cur } = JSON.parse(last));
  if (!selected()) sel = null;
  extras = extras.filter(id => layers().some(l => l.id === id));
  brush = '';
  if (view !== 'start' && !V.length) view = 'start';
  show();
  saveSoon();
}
const buttons = () => {
  $('undo').disabled = view === 'work' || !hist.length;
  $('redo').disabled = view === 'work' || !redoS.length;
};
// Every edit goes through here: change it, mark the version as yours, keep a step to undo, redraw.
function change(f) {
  if (busy) return;
  f?.();
  brush = '';
  touch();
  remember();
  ui();
}

let saveT = 0,
  saveJob = Promise.resolve(),
  savedAs = '';
const saveSoon = () => {
  clearTimeout(saveT);
  saveT = setTimeout(saveNow, 1000);
};
const picsOf = ({ P, V }) => [
  ...new Set(
    [P.shot, P.me, P.place, P.thing, ...V.flatMap(v => usedPics(v.doc.layers))]
      .filter(Boolean)
      .flatMap(id => [id, pic(id)?.mask])
      .filter(Boolean),
  ),
];
const projectPics = () => picsOf({ P, V });
// Saves by itself after every change. Saves wait for each other, so opening another thumbnail never loses the last edit.
function saveNow() {
  clearTimeout(saveT);
  saveT = 0;
  if (!V.length && !isOwn()) return saveJob;
  if (projectPics().some(id => pic(id)?.live)) return (saveSoon(), saveJob); // in the middle of a brush stroke
  const now = snap();
  if (now === savedAs) return saveJob;
  savedAs = now;
  const state = JSON.parse(now),
    folder = newIn;
  return (saveJob = saveJob
    .then(() => alone(() => keepWork(state, folder)))
    .then(() => {
      if (P.id === state.P.id) localStorage.setItem('fc5-last', P.id);
      $('saved').textContent = 'Saved on this computer';
    })
    .catch(e => {
      console.warn('save', e);
      savedAs = '';
      $('saved').textContent =
        e.name === 'QuotaExceededError' ? 'Not saved. This browser is out of space' : 'Not saved. Use Save file';
    }));
}
const isOwn = () => [P.shot, P.me, P.place, P.thing].some(Boolean);
async function loadProject(d) {
  for (const f of d.fonts || []) await useFont(f).catch(() => {});
  for (const p of d.pics || []) {
    await unpackPic(p);
    if (p.mask && pic(p.id)) pic(p.id).mask = p.mask;
  }
  P = { ...newProject(), ...d.P };
  useMine();
  V = (d.V || []).map(v => ({ ...v, doc: { ...v.doc, layers: v.doc.layers.map(cleanLayer).filter(Boolean) } }));
  cur = Math.min(d.cur || 0, Math.max(0, V.length - 1));
  sel = role('title')?.id || null;
  extras = [];
  for (const v of V) await ready(v.doc.layers);
  hist = [];
  redoS = [];
  last = snap();
  savedAs = d.saved ? last : ''; // straight from the storage, so there is nothing to save yet
  dropUnused();
  view = V.length ? 'edit' : 'start';
  show();
}
// Big photos of the thumbnail that was open before do not stay in memory.
function dropUnused() {
  const keep = new Set(projectPics());
  for (const id of [...A.keys()]) if (!keep.has(id) && !pic(id).shipped) dropPic(id);
}

// === photos
let picker; // stays in the page while the file dialog is open, or the browser may throw it away before a file is chosen
const pickFile = (accept, multiple) =>
  new Promise(ok => {
    picker?.remove();
    const f = (picker = h('input', { type: 'file', accept, multiple, hidden: true }));
    f.onchange = () => ok([...f.files]);
    document.body.append(f);
    f.click();
  });
let cancelled = false;
const setBusy = (t, sub) => {
  busy = !!t;
  $('progress').hidden = !t;
  for (const e of document.querySelectorAll('header,main')) e.inert = !!t;
  if (t) {
    $('step').textContent = t;
    $('stepsub').textContent = sub || 'This runs on your computer. Your photo is not uploaded.';
  }
};
on('stop', () => {
  cancelled = true;
  Cut.stop();
  setBusy('');
});
async function readPhoto(file) {
  // returns a picture id, or null when the person must do something else first
  if (file.type?.startsWith('video/')) return videoDialog(file);
  let c;
  setBusy('Opening your photo…');
  try {
    c = await canvasFrom(file);
  } catch {
    tell(
      /hei[cf]/i.test(file.type + file.name)
        ? 'This browser cannot open HEIC photos. Export it as JPG first.'
        : 'That file could not be opened. Use a JPG, PNG or WebP photo.',
      5000,
    );
    return null;
  } finally {
    setBusy('');
  }
  return addPic(c, { name: (file.name || 'Photo').replace(/\.\w+$/, ''), alpha: hasAlpha(c), rev: 0 });
}
// Finds the person and makes a mask. The photo itself is never repainted.
async function cutOut(src, box) {
  const a = pic(src);
  if (!box && a.mask) return a.mask;
  cancelled = false;
  setBusy('Finding the subject…');
  try {
    if (a.alpha && !box) {
      const m = mk(a.w, a.h);
      m.getContext('2d').drawImage(a.canvas, 0, 0);
      a.faces ??= await Cut.faces(a.canvas).catch(() => []);
      a.mask = addPic(m, { isMask: true, rev: 0 });
    } else {
      a.faces ??= await Cut.faces(a.canvas);
      const m = await Cut.mask(a.canvas, a.faces, box, (i, n) => {
        if (!cancelled) setBusy(i < n ? (n > 1 ? `Cutting out, pass ${i + 1} of ${n}…` : 'Cutting out…') : 'Refining edges…');
      });
      if (cancelled) return null;
      if (!maskInfo(m)) {
        setBusy('');
        tell('No clear subject found. Use Select subject and draw a box around it.', 5000);
        return null;
      }
      a.mask = addPic(m, { isMask: true, rev: 0 });
    }
    setBusy('');
    keepPhoto(src);
    return a.mask;
  } catch (e) {
    setBusy('');
    if (e.message !== 'stopped') {
      console.error(e);
      tell('The cutout did not finish: ' + e.message, 6000);
    }
    return null;
  }
}
async function facesFor(src) {
  const a = pic(src);
  if (a.faces) return a.faces;
  const quiet = busy;
  if (!quiet) setBusy('Looking at the photo…');
  try {
    a.faces = await Cut.faces(a.canvas);
  } catch (e) {
    a.faces = [];
  }
  if (!quiet) setBusy('');
  return a.faces;
}
// Your photos stay on this computer, so the same cutout can go into the next video in one click.
async function keepPhoto(src) {
  const a = pic(src);
  if (!a || a.shipped || a.isMask) return;
  try {
    const m = a.mask && pic(a.mask),
      t = mk(240, 135),
      g = t.getContext('2d');
    drawThumb(g, src, a.mask, 240, 135);
    await DB.put('photos', {
      id: src,
      name: a.name,
      at: Date.now(),
      cut: !!m,
      thumb: await toBlob(t, 'image/webp', 0.85),
      pic: { ...(await packPic(src)), mask: a.mask },
      maskPic: m ? await packPic(a.mask) : null,
    });
    if (strip === 'photos' || strip === 'backdrops') drawStrip();
  } catch (e) {
    console.warn('library', e);
  }
}
async function usePhoto(id) {
  if (pic(id)) return id;
  const d = await DB.get('photos', id);
  if (!d) return null;
  await unpackPic(d.pic);
  if (d.maskPic) {
    await unpackPic(d.maskPic);
    pic(id).mask = d.maskPic.id;
  }
  return id;
}
function drawThumb(g, src, mask, w, q) {
  const a = pic(src);
  if (!a) return;
  g.imageSmoothingQuality = 'high';
  const im = levelOf(src, mask || '', 420);
  if (mask) {
    const b = infoOf(mask) || { x: 0, y: 0, w: 1, h: 1 },
      k = Math.min((w * 0.96) / (b.w * a.w), (q * 0.96) / (b.h * a.h));
    g.fillStyle = '#3b3e46';
    g.fillRect(0, 0, w, q);
    g.drawImage(im, w / 2 - (b.x + b.w / 2) * a.w * k, q - (b.y + b.h) * a.h * k, a.w * k, a.h * k);
  } else {
    const k = Math.max(w / a.w, q / a.h);
    g.drawImage(im, (w - a.w * k) / 2, (q - a.h * k) * 0.4, a.w * k, a.h * k);
  }
}

// Swap one photo for another everywhere, keeping the face where it was.
function swapPhoto(l, to, d = doc()) {
  const a = pic(to),
    m = l.mask ? a.mask : '',
    old = l.mask ? frameOf(l) : null;
  if (l.role === 'bg') {
    Object.assign(l, { src: to, mask: '', crop: undefined, ...cover(to, d) });
    return;
  }
  if (l.mask && m) {
    const f = faceRects(l)[0],
      nf = facesOf(to)[0];
    if (f && nf) {
      const fc = { faceH: f.h / d.h, cx: (f.x + f.w / 2) / d.w, cy: (f.y + f.h / 2) / d.h, flip: l.flip };
      Object.assign(l, { src: to, mask: m, ...placePerson(to, m, d, fc) });
    } else {
      const b = infoOf(m),
        k = Math.min(old.w / (b.w * a.w), old.h / (b.h * a.h));
      Object.assign(l, { src: to, mask: m, w: a.w * k, h: a.h * k });
      const n = frameOf(l);
      l.x += old.x - n.x;
      l.y += old.y + old.h / 2 - n.y - n.h / 2;
    }
    return;
  }
  if (l.mask) {
    const k = Math.min(old.w / a.w, old.h / a.h);
    Object.assign(l, { src: to, mask: '', x: old.x, y: old.y, w: a.w * k, h: a.h * k });
    return;
  }
  l.src = to;
  l.crop = cropTo(to, l.w, l.h);
}
// What fills each version now, and putting something else in its place in the versions you already edited
const filled = (v = ver()) => full(P, v?.layout);
const fills = () => V.map(filled);
function swapFilled(was) {
  V.forEach((v, i) => {
    if (!v.touched && v.layout !== 'blank') return;
    const now = filled(v);
    for (const k of PARTS)
      if (was[i][k] && was[i][k] !== now[k]) for (const l of v.doc.layers) if (l.src === was[i][k]) swapPhoto(l, now[k], v.doc);
  });
}
// Is the photo that fills the picture a finished thumbnail, with a title on it?
const hasTitle = id => id && !isShipped(id) && (pic(id).words ??= wordsOn(pic(id).canvas)) >= 2;
const seeTitle = () => (P.written = !!P.me && !!hasTitle(P.shot || (P.place ? null : P.me)));
async function fillSlot(slot, src) {
  // used by the Templates page and by Cut out portrait
  if (!src) return false;
  const was = fills();
  if (slot === 'me' || slot === 'thing') {
    const m = await cutOut(src);
    if (slot === 'me' && !m && cancelled) return false;
  } else await facesFor(src);
  P[slot] = src;
  if (slot === 'shot' && !P.me) {
    const f = facesOf(src)[0];
    if (f && f.h > 0.09 && (await cutOut(src))) P.me = src;
  }
  const told = P.written;
  if (slot !== 'thing' && seeTitle() && !told)
    tell('This picture already has a title on it, so only you were cut out of it. You can change that under your photo.', 8000);
  swapFilled(was);
  keepPhoto(src);
  rebuild();
  remember();
  show();
  return true;
}

// === versions
function rebuild() {
  for (const v of V)
    if (!v.touched && v.layout !== 'blank' && tplOf(v.layout)) v.doc = buildTemplate(v.layout, full(P, v.layout));
}
// Words typed on the Templates page also go into versions you already edited.
function setWords(k, val) {
  const before = fills();
  P[k] = val;
  V.forEach((v, i) => {
    if (!v.touched) return;
    const was = before[i],
      now = filled(v);
    for (const l of v.doc.layers)
      if (l.kind === 'text') {
        const next =
          l.role === 'ep' && l.a === was.ep
            ? { a: now.ep }
            : l.role === 'title' && oneLine(l.a) === oneLine(was.a) && oneLine(l.b) === oneLine(was.b)
              ? { a: now.a, b: now.b }
              : null;
        if (next)
          retext(l, () => {
            Object.assign(l, next);
            if (l.role === 'title') breakLines(l, Math.min(v.doc.w, v.doc.h) * 0.1);
          });
      }
  });
  rebuild();
}
const templateName = id => tplOf(id)?.name || (id === 'blank' ? 'Blank canvas' : 'Opened project');
function startWith(id, asNew) {
  const d = id === 'blank' ? { ...sizeFor(P.fmt), layers: [] } : buildTemplate(id, full(P, id)),
    v = { id: nid(), layout: id, doc: d, touched: false };
  if (asNew) {
    if (V.length >= 3) return tell('YouTube takes three versions at most. Remove one first.');
    V.push(v);
    cur = V.length - 1;
  } else if (V.length) {
    const had = ver().touched;
    V[cur] = v;
    if (had) tell('Template changed. Undo brings your last design back.');
  } else {
    V = [v];
    cur = 0;
  }
  sel = d.layers.find(l => l.role === 'title')?.id || null;
  extras = [];
  remember();
  return true;
}

// === views
function show() {
  for (const id of ['start', 'edit', 'check', 'work']) $(id).hidden = id !== view;
  $('open').classList.toggle('active', view === 'work');
  for (const b of $('views').children) {
    b.classList.toggle('active', b.dataset.view === view);
    b.disabled = b.dataset.view !== 'start' && !V.length;
  }
  if (document.activeElement !== $('name')) $('name').value = P.name;
  for (const id of ['export', 'formats', 'save']) $(id).disabled = !V.length;
  buttons();
  const moved = document.body.dataset.view !== view;
  document.body.dataset.view = view;
  if (view === 'start') startView();
  else if (view === 'edit') {
    ui();
    drawStrip();
    fit();
  } else if (view === 'work') workView();
  else checkView();
  if (moved) scrollTo(0, 0); // on a phone the whole page scrolls
}
for (const b of $('views').children)
  b.onclick = () => {
    closeInline();
    view = b.dataset.view;
    show();
  };
// The logo leads home: the top of the Templates page. The open thumbnail is kept and saved.
on('home', () => {
  closeInline();
  view = 'start';
  show();
  for (const e of $('start').querySelectorAll('aside,.board')) e.scrollTop = 0;
  scrollTo(0, 0);
  saveNow();
});
$('name').oninput = e => {
  P.name = e.target.value;
  rememberSoon();
};
on('undo', () => travel(hist, redoS));
on('redo', () => travel(redoS, hist));

const groupBtns = (opts, val, set, label, cls = '') =>
  h(
    'div',
    { class: 'seg ' + cls, role: 'group', 'aria-label': label },
    opts.map(([v, t, title]) =>
      h(
        'button',
        {
          type: 'button',
          class: v === val ? 'active' : '',
          'aria-pressed': String(v === val),
          title: title || null,
          onclick: () => set(v),
        },
        t,
      ),
    ),
  );
function dialog(title, body, o = {}) {
  const d = h(
    'dialog',
    { class: o.cls || '' },
    h(
      'div',
      { class: 'row dhead' },
      h('h3', { class: 'grow' }, title),
      h('button', { class: 'flat', title: 'Close', 'aria-label': 'Close', icon: 'x', onclick: () => d.close() }),
    ),
    body,
  );
  d.onclose = () => {
    d.remove();
    o.onclose?.();
  };
  document.body.append(d);
  d.showModal();
  return d;
}
