// Copies plain data and lets f replace what it wants on the way.
async function deep(v, f) {
  const r = await f(v);
  if (r !== undefined) return r;
  if (Array.isArray(v)) return Promise.all(v.map(x => deep(x, f)));
  if (v && Object.getPrototypeOf(v) === Object.prototype) {
    const o = {};
    for (const k in v) o[k] = await deep(v[k], f);
    return o;
  }
  return v;
}
const filed = async x => (x?.bytes instanceof ArrayBuffer && 'mime' in x ? new Blob([x.bytes], { type: x.mime }) : undefined);
// Everything stays on this computer, in the browser's own storage. Each database is a few lists of records with an id.
const database = (name, stores) => ({
  open() {
    return (this.p ||= new Promise((ok, no) => {
      const r = indexedDB.open(name, 1);
      r.onupgradeneeded = () => {
        for (const s of stores) r.result.createObjectStore(s, { keyPath: 'id' });
      };
      r.onsuccess = () => ok(r.result);
      r.onerror = () => no(r.error);
    }));
  },
  async run(store, mode, f) {
    const db = await this.open();
    return new Promise((ok, no) => {
      const t = db.transaction(store, mode),
        q = f(t.objectStore(store));
      t.oncomplete = () => ok(q?.result);
      t.onerror = t.onabort = () => no(t.error || Error('storage'));
    });
  },
  async put(s, v) {
    try {
      return await this.run(s, 'readwrite', o => o.put(v));
    } catch (e) {
      if (e.name === 'QuotaExceededError') throw e;
      // Safari refuses to keep files in a private window. Plain bytes are fine there.
      const plain = await deep(v, async x => (x instanceof Blob ? { bytes: await x.arrayBuffer(), mime: x.type } : undefined));
      return this.run(s, 'readwrite', o => o.put(plain));
    }
  },
  async get(s, id) {
    return deep(await this.run(s, 'readonly', o => o.get(id)), filed);
  },
  async all(s, range) {
    return deep(await this.run(s, 'readonly', o => o.getAll(range)), filed);
  },
  keys(s, range) {
    return this.run(s, 'readonly', o => o.getAllKeys(range));
  },
  del(s, id) {
    return this.run(s, 'readwrite', o => o.delete(id));
  },
});
const DB = database('framecut5', ['projects', 'recent', 'photos']);
const toBlob = (c, type = 'image/png', q) =>
  new Promise((ok, no) => c.toBlob(b => (b ? ok(b) : no(Error('The picture could not be saved'))), type, q));
const blobUrl = b =>
  new Promise((ok, no) => {
    const r = new FileReader();
    r.onload = () => ok(r.result);
    r.onerror = no;
    r.readAsDataURL(b);
  });
async function canvasFrom(src, max = 4096) {
  const own = src instanceof Blob,
    u = own ? URL.createObjectURL(src) : src;
  try {
    const i = await loadImg(u),
      iw = i.naturalWidth || 1200,
      ih = i.naturalHeight || 1200,
      k = Math.min(1, max / Math.max(iw, ih)),
      c = mk(iw * k, ih * k),
      g = c.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingQuality = 'high';
    g.drawImage(i, 0, 0, c.width, c.height);
    return c;
  } finally {
    if (own) URL.revokeObjectURL(u);
  }
}
const download = (blob, name) => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
};
// Minimal zip writer (stored, no compression) for exporting several versions at once.
async function zip(files) {
  const T = (zip.t ||= (() => {
      const t = new Uint32Array(256);
      for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        t[n] = c >>> 0;
      }
      return t;
    })()),
    crc = u => {
      let c = ~0;
      for (let i = 0; i < u.length; i++) c = T[(c ^ u[i]) & 255] ^ (c >>> 8);
      return ~c >>> 0;
    },
    enc = new TextEncoder(),
    parts = [],
    dir = [];
  let off = 0;
  for (const f of files) {
    const u = new Uint8Array(await f.blob.arrayBuffer()),
      n = enc.encode(f.name),
      c = crc(u),
      h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true);
    h.setUint16(4, 20, true);
    h.setUint16(6, 0x800, true);
    h.setUint16(12, 0x5021, true);
    h.setUint32(14, c, true);
    h.setUint32(18, u.length, true);
    h.setUint32(22, u.length, true);
    h.setUint16(26, n.length, true);
    parts.push(h.buffer, n, f.blob);
    const d = new DataView(new ArrayBuffer(46));
    d.setUint32(0, 0x02014b50, true);
    d.setUint16(4, 20, true);
    d.setUint16(6, 20, true);
    d.setUint16(8, 0x800, true);
    d.setUint16(14, 0x5021, true);
    d.setUint32(16, c, true);
    d.setUint32(20, u.length, true);
    d.setUint32(24, u.length, true);
    d.setUint16(28, n.length, true);
    d.setUint32(42, off, true);
    dir.push(d.buffer, n);
    off += 30 + n.length + u.length;
  }
  const size = dir.reduce((s, x) => s + x.byteLength, 0),
    e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true);
  e.setUint16(8, files.length, true);
  e.setUint16(10, files.length, true);
  e.setUint32(12, size, true);
  e.setUint32(16, off, true);
  return new Blob([...parts, ...dir, e.buffer], { type: 'application/zip' });
}
// Reads a zip made by the writer above. The files stay on the disk until someone asks for them.
async function unzip(blob) {
  const tail = new DataView(await blob.slice(-22).arrayBuffer());
  if (tail.byteLength < 22 || tail.getUint32(0, true) !== 0x06054b50) throw Error('data');
  const size = tail.getUint32(12, true),
    start = tail.getUint32(16, true),
    d = new DataView(await blob.slice(start, start + size).arrayBuffer()),
    out = new Map();
  for (let p = 0, n = tail.getUint16(10, true); n--;) {
    if (d.getUint32(p, true) !== 0x02014b50 || d.getUint16(p + 10, true)) throw Error('data');
    const bytes = d.getUint32(p + 24, true),
      long = d.getUint16(p + 28, true),
      at = d.getUint32(p + 42, true) + 30 + long;
    out.set(new TextDecoder().decode(new Uint8Array(d.buffer, p + 46, long)), blob.slice(at, at + bytes));
    p += 46 + long;
  }
  return out;
}
const safeName = s =>
  (s || 'Thumbnail')
    .replace(/[\\/:*?"<>|\n]+/g, ' ')
    .trim()
    .slice(0, 80) || 'Thumbnail';

const usedPics = layers => [...new Set(layers.flatMap(l => [l.src, l.mask]).filter(Boolean))];
async function packPic(id) {
  const a = pic(id);
  if (!a) return null;
  if (a.shipped) return { id, shipped: true };
  if (!a.blob || a.blobRev !== (a.rev || 0)) {
    a.blob = await toBlob(a.canvas, a.isMask || a.alpha ? 'image/png' : 'image/jpeg', 0.95);
    a.blobRev = a.rev || 0;
  }
  return { id, name: a.name, isMask: a.isMask, alpha: a.alpha, faces: a.faces, blob: a.blob };
}
async function unpackPic(d) {
  if (!d || pic(d.id)) return;
  if (d.shipped) return shipped(d.id);
  const c = await canvasFrom(d.blob || d.data);
  addPic(c, {
    id: d.id,
    name: d.name,
    isMask: d.isMask,
    alpha: d.alpha,
    faces: d.faces,
    blob: d.blob,
    blobRev: d.blob ? 0 : undefined,
    rev: 0,
  });
}
// Pictures that only came with Framecut V3 are not in every edition. A project that used one opens with one of ours instead.
const STAND_IN = { sample: 'vloggercut', samplemask: 'vloggermask', b0: 'galata', b1: 'galata', b2: 'galata', b3: 'galata' };
const coming = new Map(); // two templates can ask for the same picture at once
async function shipped(id) {
  if (!pic(id) && !PICS[id] && STAND_IN[id]) PICS[id] = { ...PICS[STAND_IN[id]], credit: '' };
  const p = PICS[id];
  if (pic(id) || !p) return id;
  if (!coming.has(id))
    coming.set(
      id,
      (async () => {
        const [c] = await Promise.all([canvasFrom(p.data), p.mask && shipped(p.mask)]);
        if (!pic(id)) addPic(c, { id, shipped: true, name: p.name, faces: p.faces, isMask: p.isMask, mask: p.mask, rev: 0 });
        if (p.spot) pic(id).spot = p.spot;
      })().finally(() => coming.delete(id)),
    );
  await coming.get(id);
  return id;
}

const KINDS = ['image', 'text', 'emoji', 'flag', 'shade', 'fill', 'patch', 'shape', 'map'];
const cleanLayer = l => {
  if (!l || !KINDS.includes(l.kind)) return null;
  for (const k of ['color', 'color2', 'gold', 'edge', 'outc', 'out2c', 'depthc', 'boxc', 'glowc', 'linec', 'off', 'way'])
    if (l[k] && !/^#[0-9a-f]{3,8}$/i.test(l[k])) delete l[k];
  for (const k of ['x', 'y', 'w', 'h']) if (!Number.isFinite(l[k])) l[k] = 100;
  if (l.blend && l.blend !== 'color') delete l.blend;
  if (l.font && !FONTS.some(f => f[0] === l.font)) l.font = 'Changa';
  if (l.font2 && !FONTS.some(f => f[0] === l.font2)) l.font2 = '';
  l.id ||= nid();
  return l;
};

// Projects saved by V3 open with every layer in the same place and the same look.
async function fromV3(p) {
  const out = [],
    seen = new Map(),
    v3pic = async (s, o) => {
      if (!s) return '';
      if (seen.has(s)) return seen.get(s);
      let id = '';
      const m = { 'source.png': 'sample', 'mask.png': 'samplemask' }[s] || (/^b[0-3]\.jpg$/.test(s) ? s.slice(0, 2) : '');
      if (m) id = await shipped(m);
      else if (/^data:image\/(png|jpeg|webp);base64,/.test(s)) id = addPic(await canvasFrom(s), { ...o, rev: 0 });
      seen.set(s, id);
      return id;
    };
  const g = measure,
    classic = p.layers.some(l => l.role === 'title' && l.style === 'classic' && !l.hide);
  for (const l of p.layers) {
    const b = {
      id: nid(),
      label: l.label,
      x: l.x,
      y: l.y,
      w: l.w,
      h: l.h,
      r: l.r || 0,
      opacity: l.opacity ?? 100,
      shadow: l.shadow || 0,
      hide: !!l.hide,
      lock: !!l.lock,
      role: l.role || '',
    };
    if (l.kind === 'image') {
      const src = await v3pic(l.src, { name: l.label });
      if (!src) continue;
      let mask = await v3pic(l.mask, { isMask: true });
      const a = pic(src);
      if (mask && (pic(mask).w !== a.w || pic(mask).h !== a.h)) {
        const m = mk(a.w, a.h);
        m.getContext('2d').drawImage(pic(mask).canvas, 0, 0, a.w, a.h);
        if (pic(mask).shipped) mask = addPic(m, { isMask: true, rev: 0 });
        else pic(mask).canvas = m;
      }
      const n = { ...b, kind: 'image', src, mask, flip: !!l.flip, stroke: l.stroke || 0, edge: l.edge || '#ffffff', adj: {} };
      if (mask) n.bounds = limits(pic(mask).canvas);
      out.push(n);
      if (l.role === 'bg' && classic) out.push(shadeLayer());
    } else if (l.kind === 'text') {
      const f = FONTS.some(q => q[0] === l.font) ? l.font : 'Changa';
      await document.fonts.load('100px ' + f, 'بA');
      const size = t => {
          g.font = fontOf(f);
          g.direction = 'rtl';
          g.textAlign = 'left';
          const m = g.measureText(t || ' ');
          return [m.width || 1, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent || 100];
        },
        [aw, ah] = size(l.a),
        [bw, bh] = size(l.b),
        two = l.a?.trim() && l.b?.trim();
      const o = {
        ...b,
        kind: 'text',
        a: l.a || '',
        b: l.b || '',
        font: f,
        color: l.color,
        gold: l.gold || GOLD,
        shadow: l.shadow || 0,
        mh: 0,
      };
      let n;
      if (l.style === 'badge') {
        const k = Math.min((l.w * 0.96) / aw, (l.h * 0.65) / ah),
          u = 100 * k;
        n = textLayer({
          ...o,
          ...PLAIN,
          ...LOOKS.badge.p,
          look: 'badge',
          fs: u,
          mw: 0,
          b: '',
          boxr: 13 / k,
          padx: (l.w / k - aw) / 2,
          pady: (l.h / k - ah) / 2,
        });
      } else {
        const pop = l.style === 'pop',
          look = pop ? LOOKS.outlined.p : l.style === 'classic' ? LOOKS.stacked.p : { grad: 1, fat: 2.8 };
        let fs,
          hs = 1,
          lead = 12,
          arr = 'under',
          y = l.y;
        if (pop && two) {
          arr = 'beside';
          fs = 100 * Math.min(l.w / (aw + bw + 22), (l.h * 0.82) / Math.max(ah, bh));
        } else if (two) {
          const ka = Math.min(l.w / aw, (l.h * 0.42) / ah),
            kb = Math.min((l.w * 0.95) / bw, (l.h * 0.49) / bh);
          fs = 100 * ka;
          hs = kb / ka;
          const top = -l.h * 0.265 - (ah * ka) / 2,
            bot = l.h * 0.245 + (bh * kb) / 2;
          lead = (l.h * 0.245 - (bh * kb) / 2 - (-l.h * 0.265 + (ah * ka) / 2)) / ka;
          y = l.y + (top + bot) / 2;
        } else {
          const [w, h] = l.a?.trim() ? [aw, ah] : [bw, bh];
          fs = 100 * Math.min((l.w * 0.96) / w, (l.h * 0.85) / h);
        }
        n = textLayer({
          ...o,
          ...PLAIN,
          ...look,
          shadow: l.shadow || 0,
          look: pop ? 'outlined' : 'stacked',
          fs,
          hs,
          lead,
          arr,
          y,
          mw: 0,
        });
      }
      n.mw = Math.max(1240, n.w);
      out.push(n);
    } else if (l.kind === 'flag') out.push({ ...b, kind: 'flag', code: (l.src || 'flags/be').slice(6, 8), look: 'wave' });
    else if (l.kind === 'emoji' && isEmoji(l.a)) {
      const s = Math.min(l.w, l.h);
      out.push({ ...b, kind: 'emoji', a: l.a, w: s, h: s, stroke: l.role === 'heart' ? s * 0.01 : 0, edge: '#491700' });
    }
  }
  return { name: p.name, layers: out };
}
