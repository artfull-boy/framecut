// Moods: one click changes the light and the color of every photo. The place and the person get different treatment, so skin stays skin.
const MOODS = [
  {
    id: 'golden',
    name: 'Golden hour',
    world: { warmth: 46, light: 4, contrast: 14, color: 12, tint: 20, tintColor: '#ff9a2e' },
    me: { warmth: 20, light: 3, contrast: 6, rim: 55, rimColor: '#ffb648' },
  },
  {
    id: 'cinema',
    name: 'Cinema',
    world: { tone: 88, contrast: 18, color: 6, light: -4, pop: 10 },
    me: { tone: 34, contrast: 12, pop: 8 },
  },
  {
    id: 'loud',
    name: 'Loud',
    world: { contrast: 28, color: 48, pop: 46, light: 4 },
    me: { contrast: 16, color: 20, pop: 34, face: 10 },
  },
  {
    id: 'alone',
    name: 'Only you in color',
    world: { color: -200, contrast: 18, light: -8 },
    me: { color: 14, contrast: 8, pop: 16 },
  },
  {
    id: 'night',
    name: 'Night',
    world: { light: -34, warmth: -40, contrast: 14, color: -20, tint: 34, tintColor: '#3a6dff' },
    me: { light: -5, warmth: -14, contrast: 8, rim: 62, rimColor: '#6aa8ff' },
  },
  { id: 'fresh', name: 'Fresh', world: { light: 18, contrast: 8, color: 20, warmth: -6, pop: 12 }, me: { light: 8, color: 6 } },
  {
    id: 'cold',
    name: 'Cold',
    world: { warmth: -62, color: -26, contrast: 14, light: 4, tint: 16, tintColor: '#7fc4ff' },
    me: { warmth: -16, color: -12, contrast: 8 },
  },
  {
    id: 'neon',
    name: 'Neon',
    world: { light: -14, contrast: 26, tint: 80, tintColor: '#a02bff', pop: 14 },
    me: { contrast: 12, pop: 14, rim: 66, rimColor: '#ff3fd8' },
  },
  {
    id: 'alarm',
    name: 'Red alert',
    world: { light: -6, contrast: 26, tint: 94, tintColor: '#e1121f', pop: 20 },
    me: { contrast: 14, pop: 14, rim: 52, rimColor: '#ff5a50' },
  },
  {
    id: 'dark',
    name: 'Dark story',
    world: { light: -26, contrast: 32, color: -58, pop: 30 },
    me: { light: -8, contrast: 22, color: -34, pop: 34 },
  },
  {
    id: 'film',
    name: 'Old film',
    world: { contrast: -16, color: -24, warmth: 34, light: 8, tint: 26, tintColor: '#d8b079' },
    me: { contrast: -8, color: -20, warmth: 22, light: 4, tint: 14, tintColor: '#d8b079' },
  },
];
const mixAdj = (base, m) => {
  const o = { ...base };
  for (const [k, v] of Object.entries(m)) o[k] = typeof v === 'number' ? clamp((o[k] || 0) + v, -100, 100) : v;
  return o;
};
// Every photo remembers how it was, so moods never pile up and "As it was" always works.
function moodOn(layers, id) {
  const m = MOODS.find(q => q.id === id);
  for (const l of layers) {
    if (l.kind !== 'image') continue;
    const base = l.adj0 || l.adj || {};
    if (!m) {
      l.adj = { ...base };
      delete l.adj0;
      continue;
    }
    l.adj0 = { ...base };
    if (l.mask) l.adj = mixAdj(base, m.me);
    else {
      l.adj = mixAdj(base, m.world);
      if (pic(l.src)?.mask) l.adj.mine = mixAdj(base, m.me); // a photo with you in it: only the world around you changes
    }
  }
  return layers;
}
function setMood(id) {
  if (!layers().some(l => l.kind === 'image')) return tell('Moods change photos, and there is no photo here yet.');
  change(() => {
    moodOn(layers(), id);
    doc().mood = id;
  });
}
let moodJob = 0;
function drawMoods(box, tile) {
  const job = ++moodJob,
    d = doc(),
    w = d.w > d.h ? 344 : 194,
    list = [{ id: '', name: 'As it was' }, ...MOODS],
    art = list.map(() => mk(w, (w * d.h) / d.w)),
    tiles = list.map((m, i) =>
      tile(
        m.name,
        art[i],
        () => {
          setMood(m.id);
          for (const [j, t] of tiles.entries()) t.classList.toggle('active', (doc().mood || '') === list[j].id);
        },
        (d.mood || '') === m.id,
      ),
    ),
    step = i => {
      if (job !== moodJob || i >= list.length) return;
      const q = { w: d.w, h: d.h, layers: moodOn(JSON.parse(JSON.stringify(d.layers)), list[i].id) };
      render(art[i], q);
      setTimeout(step, 0, i + 1);
    };
  box.replaceChildren(...tiles);
  step(0);
}
