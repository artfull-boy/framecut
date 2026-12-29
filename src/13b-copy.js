// Copy a layout: you show a thumbnail you like, Framecut reads where the face and the words are and which colors they have,
// and builds the same arrangement with your own photo and words. Nothing of that picture goes into yours.
const COPY = {
  id: 'copy',
  name: 'Copied layout',
  needs: ['me', 'cut', 'place'],
  why: 'The arrangement of a thumbnail you liked, with your own photo and words.',
  build: k => {
    const { tall, W, H, P } = k,
      L = P.copy || { face: NEW_BOX.face(), title: NEW_BOX.title(), light: 0.4 },
      box = q => [q.x, q.y, q.x + q.w, q.y + q.h],
      side = q => (Math.abs(q.x + q.w / 2 - 0.5) < 0.09 || q.w > 0.72 ? 'center' : q.x + q.w / 2 < 0.5 ? 'left' : 'right');
    if (L.flat)
      k.add(
        layer('fill', 'Color', {
          role: 'bg',
          lock: true,
          w: W,
          h: H,
          x: W / 2,
          y: H / 2,
          color: L.flat[0],
          color2: L.flat[1],
          look: 'glow',
        }),
      );
    else {
      const t = toneOfPic(P.place),
        light = clamp(Math.round((L.light - (t?.light ?? 0.45)) * 110), -42, 22);
      k.bg(
        P.place,
        { zoom: 1.04, fx: L.face ? (L.face.x + L.face.w / 2 > 0.5 ? 0.38 : 0.62) : 0.5 },
        { light, contrast: 10, color: L.grey ? -100 : 10, pop: 14 },
      );
    }
    for (const [at, power] of Object.entries(L.shades || {}))
      k.shade(at, at === 'top' || at === 'bottom' ? 0.45 : 0.55, { power });
    const look = q => ({
      lk: q.look,
      color: q.color,
      gold: q.gold,
      ...(q.boxc ? { boxc: q.boxc } : {}),
      ...(q.plain ? { shadow: 0, box: '' } : {}),
      arr: q.rows > 1 ? 'under' : 'beside',
      hs: q.rows > 1 ? q.hs : 1,
      align: side(q),
    });
    const t = L.title && k.title(roomFor(L.title, L.face, k), { ...look(L.title), ...rowsFor(L.title, L.face, k) });
    if (L.face) {
      const f = L.face,
        hidden = L.title && overlap(L.title, f) > f.w * f.h * 0.25, // the words stood behind the head there
        me = k.person(
          { faceH: clamp(f.h, 0.06, 0.8), cx: f.x + f.w / 2, cy: f.y + f.h / 2 },
          { away: tall || hidden ? null : t, ...(L.flat ? {} : { on: P.place }), shadow: 24 },
        );
      if (!hidden) k.under(me, t);
    }
    if (L.tag && P.ep) k.small(P.ep, box(L.tag), { ...look(L.tag), lk: L.tag.look });
  },
};
// Your words are not as long as the words there. Look for the box and the number of lines that keep them as big.
const roomFor = (q, face, k) => fitWords(q, face, k).box,
  rowsFor = (q, face, k) => fitWords(q, face, k).rows;
function fitWords(q, face, k) {
  const two = k.a && k.b,
    x0 = q.x,
    x1 = q.x + q.w,
    f = face && { x: face.x - face.w * 0.2, y: face.y - face.h * 0.3, w: face.w * 1.4, h: face.h * 1.5 },
    on = f ? overlap(q, f) : 0;
  let best = null;
  for (const rows of two ? [1, 2] : [1])
    for (const wide of [0, 0.12, 0.25, 0.4, 0.55])
      for (const to of [0, 0.5, 1]) {
        const b = { x: clamp(x0 - wide * to, 0.025), y: q.y };
        b.w = Math.min(0.975, x1 + wide * (1 - to)) - b.x;
        const more = rows > q.rows ? 1.9 : 1;
        b.h = Math.min(q.h * more, 0.6);
        b.y = clamp(q.y - (q.y > 0.4 ? q.h * (more - 1) : 0), 0.03, 0.97 - b.h);
        if (f && overlap(b, f) > on + 0.002) continue;
        const o = rows > 1 ? { arr: 'under', hs: q.rows > 1 ? q.hs : 1.25 } : { arr: 'beside', hs: 1 },
          t = textIn(k.doc, [b.x, b.y, b.x + b.w, b.y + b.h], {
            a: k.a,
            b: k.b,
            align: 'center',
            lines: 1,
            ...k.styled(q.look, o),
          }),
          tall = t.h / k.H / rows, // about how high one line became
          v = Math.min(1, tall / (q.h / q.rows)) - wide * 0.45 - (rows === Math.min(2, q.rows) ? 0 : 0.12);
        if (!best || v > best.v) best = { v, box: [b.x, b.y, b.x + b.w, b.y + b.h], rows: o };
      }
  return best || { box: [q.x, q.y, q.x + q.w, q.y + q.h], rows: {} };
}
// Screenshots and old thumbnails often have black bars around them
function trimBars(c) {
  const s = mk(96, 96),
    g = s.getContext('2d', { willReadFrequently: true });
  g.drawImage(c, 0, 0, 96, 96);
  const d = g.getImageData(0, 0, 96, 96).data,
    dark = (x, y) => Math.max(...[0, 1, 2].map(k => d[(y * 96 + x) * 4 + k])) < 14,
    row = y => [...Array(96).keys()].every(x => dark(x, y)),
    col = x => [...Array(96).keys()].every(y => dark(x, y));
  let [a, b, l, r] = [0, 95, 0, 95];
  while (a < 24 && row(a)) a++;
  while (b > 71 && row(b)) b--;
  while (l < 24 && col(l)) l++;
  while (r > 71 && col(r)) r--;
  if (b - a > 94 && r - l > 94) return c;
  const x = (l / 96) * c.width,
    y = (a / 96) * c.height,
    w = ((r - l + 1) / 96) * c.width,
    q = ((b - a + 1) / 96) * c.height,
    o = mk(w, q);
  o.getContext('2d', { willReadFrequently: true }).drawImage(c, x, y, w, q, 0, 0, w, q);
  return o;
}
async function readLayout(c) {
  const faces = await Cut.faces(c).catch(() => []),
    found = titlesOn(c).filter(q => q.size > 0.0035),
    t = found.find(q => q.size > 0.011 || q.lines.some(l => l.h > 0.085)),
    u = found.find(q => q !== t),
    face = faces.filter(f => f.h > 0.085).sort((a, b) => b.w * b.h - a.w * a.h)[0],
    pad = (q, k) => {
      const x = clamp(q.x - q.w * k),
        y = clamp(q.y - q.h * k);
      return { x, y, w: Math.min(1, q.x + q.w * (1 + k)) - x, h: Math.min(1, q.y + q.h * (1 + k)) - y };
    },
    style = q => {
      const first = q.lines[0],
        last = q.lines.at(-1),
        black = q.lines.every(l => l.black),
        big = Math.max(...q.lines.map(l => l.h));
      return {
        ...pad(q, 0.04),
        rows: q.lines.length,
        hs: clamp(last.h / first.h, 1, 2.2),
        color: first.color,
        gold: last.color,
        look: black
          ? 'yellow'
          : last.black
            ? 'marker'
            : q.lines.some(l => l.edge > 0.5)
              ? 'thick'
              : big < 0.075
                ? 'soft'
                : 'vlog',
        boxc: black ? first.near : last.black ? last.near : '',
      };
    };
  // the background: what is left without the person and the words
  const s = mk(64, 36),
    g = s.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high';
  g.drawImage(c, 0, 0, 64, 36);
  const d = g.getImageData(0, 0, 64, 36).data,
    skip = [
      ...faces.map(f => ({ x: f.x - f.w * 1.1, y: f.y - f.h * 0.6, w: f.w * 3.2, h: 2 })),
      ...[t, u].filter(Boolean).map(q => pad(q, 0.12)),
    ],
    free = [];
  for (let y = 0; y < 36; y++)
    for (let x = 0; x < 64; x++) {
      const X = (x + 0.5) / 64,
        Y = (y + 0.5) / 36;
      if (skip.some(q => X > q.x && X < q.x + q.w && Y > q.y && Y < q.y + q.h)) continue;
      const i = (y * 64 + x) * 4,
        rgb = [d[i], d[i + 1], d[i + 2]];
      free.push({ X, Y, rgb, l: (0.3 * rgb[0] + 0.59 * rgb[1] + 0.11 * rgb[2]) / 255 });
    }
  // one color nearly everywhere: a studio wall, or a plain background
  const tally = {};
  for (const q of free) {
    const key = q.rgb.map(v => Math.round(v / 40)).join();
    (tally[key] ||= []).push(q);
  }
  const top = Object.values(tally).sort((a, b) => b.length - a.length)[0] || [],
    one = top.length ? [0, 1, 2].map(k => top.reduce((n, q) => n + q.rgb[k], 0) / top.length) : [0, 0, 0],
    near = Math.max(...one) < 60 ? 24 : 50, // dark scenes are all close to black, which does not make them a plain wall
    same = free.filter(q => Math.hypot(...q.rgb.map((v, k) => v - one[k])) < near),
    plain = free.length > 60 && same.length > free.length * 0.62;
  const mean = (list, f) => list.reduce((n, q) => n + f(q), 0) / Math.max(1, list.length),
    light = free.length > 40 ? mean(free, q => q.l) : 0.4,
    sat = mean(free, q => Math.max(...q.rgb) - Math.min(...q.rgb)),
    hex = list =>
      '#' +
      [0, 1, 2]
        .map(k =>
          Math.round(mean(list, q => q.rgb[k]))
            .toString(16)
            .padStart(2, '0'),
        )
        .join(''),
    sorted = same.sort((a, b) => b.l - a.l),
    part_ = Math.max(1, Math.round(same.length / 5)),
    shades = {};
  if (t && !plain) {
    const cy = t.y + t.h / 2,
      cx = t.x + t.w / 2;
    if (cy > 0.6) shades.bottom = 88;
    else if (cy < 0.32) shades.top = 74;
    else if (t.w < 0.6) shades[cx < 0.5 ? 'left' : 'right'] = 70;
  }
  const words = q => {
    const s_ = style(q);
    // dark letters on a light wall need no box
    if (plain && light > 0.6 && s_.look === 'yellow') Object.assign(s_, { look: 'vlog', boxc: '', plain: true });
    return s_;
  };
  return {
    face: face ? { x: face.x, y: face.y, w: face.w, h: face.h } : null,
    title: t ? words(t) : null,
    tag: u ? words(u) : null,
    flat: plain ? [hex(sorted.slice(0, part_)), hex(sorted.slice(-part_))] : null,
    wall: [hex(sorted.slice(0, part_)), hex(sorted.slice(-part_))], // the color to use when you ask for a plain background
    grey: sat < 10,
    light,
    shades,
  };
}
const NEW_BOX = {
  face: () => ({ x: 0.62, y: 0.2, w: 0.2, h: 0.45 }),
  title: () => ({ x: 0.05, y: 0.55, w: 0.5, h: 0.36, rows: 2, hs: 1.5, color: '#ffffff', gold: GOLD, look: 'vlog', boxc: '' }),
  tag: () => ({ x: 0.04, y: 0.05, w: 0.2, h: 0.1, rows: 1, hs: 1, color: '#ffffff', gold: '#ffffff', look: 'thick', boxc: '' }),
};
let copyFrom = null; // the thumbnail you showed, only while this page is open
function copyDialog() {
  let L = P.copy && structuredClone(P.copy),
    job = 0;
  const mine = h('canvas', { width: 640, height: 360 }),
    body = h('div', { class: 'copy' }),
    take = async f => {
      if (!f?.type?.startsWith('image/')) return tell('Use a picture of a thumbnail: JPG, PNG or WebP.');
      let c;
      try {
        c = await canvasFrom(f);
      } catch {
        return tell('That picture could not be opened.');
      }
      setBusy('Reading the layout…');
      try {
        copyFrom = trimBars(c);
        L = await readLayout(copyFrom);
      } finally {
        setBusy('');
      }
      draw();
    },
    choose_ = async () => take((await pickFile('image/*'))[0]),
    result = () => {
      const id = ++job;
      requestAnimationFrame(async () => {
        if (id !== job) return;
        const Q = { ...P, copy: L };
        await readySample('copy');
        const d_ = buildTemplate('copy', full(Q, 'copy'));
        await ready(d_.layers);
        if (id !== job) return;
        mine.width = d_.w > d_.h ? 640 : 360;
        mine.height = (mine.width * d_.h) / d_.w;
        render(mine, d_);
      });
    },
    box = (k, name) => {
      const q = L[k],
        el = h(
          'div',
          {
            class: 'mark ' + k,
            tabindex: '0',
            role: 'group',
            'aria-label': `${name}. Move it with the arrow keys, with Shift to change the size.`,
          },
          h('span', {}, name),
          h('i', { class: 'grip' }),
        ),
        put = () =>
          Object.assign(el.style, {
            left: q.x * 100 + '%',
            top: q.y * 100 + '%',
            width: q.w * 100 + '%',
            height: q.h * 100 + '%',
          }),
        move = (dx, dy, grow) => {
          if (grow) {
            q.w = clamp(q.w + dx, 0.04, 1 - q.x);
            q.h = clamp(q.h + dy, 0.04, 1 - q.y);
          } else {
            q.x = clamp(q.x + dx, 0, 1 - q.w);
            q.y = clamp(q.y + dy, 0, 1 - q.h);
          }
          put();
          result();
        };
      let from = null;
      el.onpointerdown = e => {
        from = { x: e.clientX, y: e.clientY, grow: e.target.className === 'grip' };
        el.setPointerCapture(e.pointerId);
        e.preventDefault();
        el.focus();
      };
      el.onpointermove = e => {
        if (!from) return;
        const r = el.parentElement.getBoundingClientRect();
        move((e.clientX - from.x) / r.width, (e.clientY - from.y) / r.height, from.grow);
        Object.assign(from, { x: e.clientX, y: e.clientY });
      };
      el.onpointerup = el.onpointercancel = () => (from = null);
      el.onkeydown = e => {
        const s = { ArrowLeft: [-0.01, 0], ArrowRight: [0.01, 0], ArrowUp: [0, -0.01], ArrowDown: [0, 0.01] }[e.key];
        if (!s) return;
        e.preventDefault();
        e.stopPropagation();
        move(...s, e.shiftKey);
      };
      put();
      return el;
    },
    names = { face: 'You', title: 'Title', tag: 'Episode' },
    draw = () => {
      if (!L) {
        body.replaceChildren(
          h(
            'button',
            { class: 'zone', onclick: choose_ },
            h('i', { style: { mask: `url("${ICONS['scan-search']}") center/contain no-repeat` } }),
            h('strong', {}, 'Drop a thumbnail you like'),
            h('small', {}, 'A screenshot is fine. You can also paste it, or click to choose a file.'),
          ),
          h(
            'small',
            {},
            'Framecut looks at where the face and the words are, their size and their colors. Then it builds the same arrangement with your photo and your words. The picture itself is not used and stays on this computer.',
          ),
        );
        return;
      }
      const stage = h('div', { class: 'stage' });
      if (copyFrom) {
        const c = h('canvas', { width: copyFrom.width, height: copyFrom.height });
        c.getContext('2d').drawImage(copyFrom, 0, 0);
        stage.append(c);
      } else stage.append(h('div', { class: 'gone' }, 'The picture is not kept, only its layout.'));
      for (const k of ['title', 'tag', 'face']) if (L[k]) stage.append(box(k, names[k]));
      body.replaceChildren(
        h(
          'div',
          { class: 'pair' },
          h('section', {}, h('span', { class: 'lbl' }, 'What was found'), stage),
          h('section', {}, h('span', { class: 'lbl' }, 'With your photo and words'), mine),
        ),
        h(
          'div',
          { class: 'row wrap' },
          ...Object.entries(names).map(([k, n]) =>
            h(
              'button',
              {
                class: L[k] ? 'active' : '',
                'aria-pressed': String(!!L[k]),
                onclick: () => {
                  L[k] = L[k] ? null : NEW_BOX[k]();
                  draw();
                },
              },
              n,
            ),
          ),
          L.wall
            ? h(
                'button',
                {
                  class: L.flat ? 'active' : '',
                  'aria-pressed': String(!!L.flat),
                  onclick: () => {
                    L.flat = L.flat ? null : L.wall;
                    draw();
                  },
                },
                'Plain background',
              )
            : null,
          h(
            'small',
            { class: 'grow' },
            L.title
              ? 'Drag a box, or pull its corner, if something was read wrong.'
              : 'No title was found. Click “Title” and put the box where it is, or leave it out.',
          ),
          cmd('Another picture', 'upload', choose_),
          cmd(
            'Use this layout',
            'check',
            () => {
              d.close();
              P.copy = L;
              const i = V.findIndex(v => v.layout === 'copy');
              if (i >= 0) V[i] = { ...V[i], doc: buildTemplate('copy', full(P, 'copy')), touched: false };
              open_('copy');
            },
            'primary',
          ),
        ),
      );
      result();
    };
  const d = dialog('Copy a layout', body, { cls: 'wide' });
  d.addEventListener('paste', e => {
    const f = [...(e.clipboardData?.files || [])].find(q => q.type.startsWith('image/'));
    if (!f) return;
    e.preventDefault();
    e.stopPropagation();
    take(f);
  });
  d.addEventListener('dragover', e => e.preventDefault());
  d.addEventListener('drop', e => {
    e.preventDefault();
    e.stopPropagation();
    take(e.dataTransfer?.files[0]);
  });
  draw();
}
