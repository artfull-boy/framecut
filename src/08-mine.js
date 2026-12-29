// What a creator brings along from video to video: their own fonts and their own templates.
// They live in a small database of their own, so older Framecut files on the same computer keep working.
const KIT = database('framecut-kit', ['fonts', 'templates']);
async function loadKit() {
  for (const f of await KIT.all('fonts')) await useFont(f).catch(() => {});
  OWN_TPL = (await KIT.all('templates')).sort((a, b) => b.at - a.at);
}

// === fonts
const MY_FONTS = new Map(); // family name in the page → { id, name, data }
async function useFont(f) {
  if (MY_FONTS.has(f.id)) return;
  const face = new FontFace(f.id, f.data);
  await face.load();
  document.fonts.add(face);
  MY_FONTS.set(f.id, f);
  FONTS.push([f.id, f.name, 'mine']);
}
const fontsIn = V => [...new Set(V.flatMap(v => v.doc.layers.flatMap(l => [l.font, l.font2])))].filter(f => MY_FONTS.has(f));
async function addFont() {
  const [file] = await pickFile('.ttf,.otf,.woff,.woff2');
  if (!file) return null;
  const data = await file.arrayBuffer(),
    hash = [...new Uint8Array(data)].reduce((n, b) => (Math.imul(n, 31) + b) | 0, 7) >>> 0,
    f = {
      id: 'My' + hash.toString(36),
      name: file.name
        .replace(/\.\w+$/, '')
        .replace(/[-_]+/g, ' ')
        .slice(0, 40),
      data,
    };
  try {
    await useFont(f);
  } catch {
    tell('That font could not be opened. Use a TTF, OTF or WOFF file.', 5000);
    return null;
  }
  await KIT.put('fonts', f).catch(() => tell('The font works now, but this browser could not keep it for next time.', 5000));
  return f.id;
}
async function dropFont(id) {
  await KIT.del('fonts', id);
  const i = FONTS.findIndex(f => f[0] === id);
  if (i >= 0) FONTS.splice(i, 1);
  MY_FONTS.delete(id);
  change(() => {
    for (const v of V)
      for (const l of v.doc.layers)
        if (l.kind === 'text' && (l.font === id || l.font2 === id))
          retext(l, () => {
            if (l.font === id) l.font = 'Changa';
            if (l.font2 === id) l.font2 = '';
          });
  });
  tell('Font removed. Titles that used it are in Changa now.');
}

// === templates
// A saved design is a template like the others: it remembers which photo was you, which was the place, and where the words go.
let OWN_TPL = [];
const tplOf = id => TEMPLATES.find(t => t.id === id) || (id === 'copy' ? COPY : null) || OWN_TPL.find(t => t.id === id);
const mineFor = fmt => OWN_TPL.filter(t => t.fmt === fmt);
const PARTS = ['shot', 'me', 'place', 'thing'];
async function saveAsTemplate(name) {
  const d = doc(),
    F = filled(),
    layers = JSON.parse(JSON.stringify(d.layers));
  for (const l of layers)
    if (l.kind === 'image') l.slot = PARTS.find(k => F[k] === l.src) || (l.mask && l.role === 'portrait' ? 'me' : '');
  const pics = [];
  for (const id of usedPics(layers)) {
    const p = await packPic(id);
    if (p) pics.push({ ...p, mask: pic(id).mask });
  }
  const fonts = fontsIn([ver()]).map(id => MY_FONTS.get(id)),
    t = {
      id: 'my-' + nid(),
      name,
      why: 'Your own template.',
      needs: [],
      mine: true,
      at: Date.now(),
      fmt: P.fmt,
      layers,
      pics,
      fonts,
    };
  await KIT.put('templates', t);
  OWN_TPL.unshift(t);
  return t;
}
async function dropTemplate(id) {
  OWN_TPL = OWN_TPL.filter(t => t.id !== id); // gone from the page at once, also while the page is busy drawing
  await KIT.del('templates', id);
}
// Its pictures are only unpacked while they are needed, so many saved designs do not fill the memory.
async function loadMine(id) {
  const t = OWN_TPL.find(x => x.id === id);
  if (!t) return;
  for (const f of t.fonts || []) await useFont(f).catch(() => {});
  for (const p of t.pics) {
    await unpackPic(p);
    if (p.mask && pic(p.id)) pic(p.id).mask = p.mask;
  }
}
function unloadMine(id) {
  const t = OWN_TPL.find(x => x.id === id),
    keep = new Set(projectPics());
  for (const p of t?.pics || []) if (!p.shipped && !keep.has(p.id)) dropPic(p.id);
}
function buildMine(t, F) {
  const d = { ...sizeFor(t.fmt), layers: JSON.parse(JSON.stringify(t.layers)).map(cleanLayer).filter(Boolean) },
    own = F.own || {},
    words = (own.a || own.b || '').trim();
  for (const l of d.layers) {
    l.id = nid();
    const to = l.slot && F[l.slot];
    if (l.kind === 'image' && to && !isShipped(to) && to !== l.src) swapPhoto(l, to, d);
    if (l.kind === 'text' && l.role === 'title' && words) {
      const h = l.h;
      retext(l, () => Object.assign(l, { a: own.a || '', b: own.b || '' }));
      if (l.h > h * 1.12) scaleText(l, (h * 1.12) / l.h); // shorter words may grow a little, not out of the picture
      keepInside(l, d);
      if (d.w > d.h) clearStamp(l, d);
    }
    if (l.kind === 'text' && l.role === 'ep' && own.ep) retext(l, () => (l.a = own.ep));
    if (l.kind === 'flag' && own.country) Object.assign(l, { code: own.country, label: countryName(own.country) });
    delete l.slot;
  }
  return d;
}
function templateDialog() {
  if (OWN_TPL.length >= 30) return tell('You have 30 templates. Remove one first.');
  const name = h('input', {
      value: P.name === 'New thumbnail' ? '' : P.name,
      placeholder: 'For example: Morocco series',
      'aria-label': 'Template name',
      dir: 'auto',
    }),
    save = async () => {
      d.close();
      try {
        await saveAsTemplate(name.value.trim() || 'My template');
        tell('Saved. It is the first template next time.', 4000);
        if (view === 'edit') {
          strip = 'templates';
          drawStrip();
        }
      } catch (e) {
        console.error(e);
        tell('The template could not be saved on this computer.', 5000);
      }
    },
    d = dialog(
      'Save as my template',
      h(
        'form',
        {
          class: 'stacked',
          onsubmit: e => {
            e.preventDefault();
            save();
          },
        },
        h(
          'small',
          {},
          'The next video starts from this exact design. Your new photos, title and episode take the place of these.',
        ),
        h('label', { class: 'fld' }, 'Name', name),
        h('button', { class: 'primary', icon: 'check' }, 'Save template'),
      ),
    );
  name.focus();
}

// === three different ideas
// YouTube asks for clearly different concepts, so each idea comes from another family.
const FAMILY = {
  vlog: 'title',
  arrive: 'title',
  line: 'title',
  studio: 'title',
  behind: 'word',
  quiet: 'picture',
  huge: 'picture',
  point: 'question',
  hidden: 'question',
  object: 'object',
  split: 'choice',
  versus: 'choice',
  number: 'number',
  map: 'map',
  message: 'message',
  day: 'number',
  change: 'choice',
  note: 'question',
  quote: 'words',
  idea: 'object',
  review: 'number',
  alert: 'message',
  search: 'question',
  news: 'news',
  poster: 'poster',
  levels: 'choice',
  photos: 'photos',
  dark: 'mood',
  flags: 'choice',
  route: 'map',
  bill: 'number',
  ban: 'object',
};
function nextIdea(skip = []) {
  const used = new Set([
      ...V.filter((_, i) => !skip.includes(i)).map(v => FAMILY[v.layout] || 'title'),
      ...skip.map(i => FAMILY[V[i]?.layout]),
    ]),
    order = [
      P.number && 'number',
      P.number && sidesOf(P.number) && 'split',
      P.thing && 'object',
      P.shot && 'note',
      'dark',
      'hidden',
      'behind',
      'quiet',
      P.country && P.from && 'route',
      P.country && 'map',
      'quote',
      'point',
      'huge',
      'message',
      'arrive',
      'vlog',
    ].filter(Boolean);
  return order.find(id => !used.has(FAMILY[id])) || order.find(id => !V.some(v => v.layout === id));
}
async function addIdeas() {
  while (V.length < 3) {
    const id = nextIdea();
    await readySample(id);
    if (V.length < 3) V.push({ id: nid(), layout: id, doc: buildTemplate(id, full(P, id)), touched: false });
  }
  remember();
  show();
  tell('Three different ideas. Change any of them, or remove one.', 4500);
}
// How different two versions look, from 0 (the same picture) to about 100
function apart(a, b) {
  const px = v => {
      const c = mk(48, 27),
        g = c.getContext('2d', { willReadFrequently: true });
      g.imageSmoothingQuality = 'high';
      g.drawImage(picture(v.doc, 192), 0, 0, 48, 27);
      return g.getImageData(0, 0, 48, 27).data;
    },
    A = px(a),
    B = px(b);
  let s = 0;
  for (let i = 0; i < A.length; i += 4)
    s += Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]);
  return s / (A.length / 4) / 7.65;
}
function versionChecks() {
  if (V.length < 2) return [];
  for (let i = 0; i < V.length; i++)
    for (let j = i + 1; j < V.length; j++)
      if (apart(V[i], V[j]) < 9)
        return [
          {
            level: 'warn',
            title: `${LETTERS[i]} and ${LETTERS[j]} look almost the same`,
            detail:
              'YouTube asks for clearly different ideas, not small tweaks. With versions this close a test often ends without a winner.',
            fix: {
              label: `Give ${LETTERS[j]} a different idea`,
              act: async () => {
                const id = nextIdea([j]);
                await readySample(id);
                V[j] = { ...V[j], id: nid(), layout: id, doc: buildTemplate(id, full(P, id)), touched: false };
                remember();
                show();
                tell('Changed. Undo brings the last one back.');
              },
            },
          },
        ];
  return [
    {
      level: 'ok',
      title: 'Your versions are clearly different',
      detail: 'That is what YouTube needs to find out what your viewers prefer.',
    },
  ];
}
function makeDefault(i) {
  const [v] = V.splice(i, 1);
  V.unshift(v);
  cur = 0;
  remember();
  show();
}
