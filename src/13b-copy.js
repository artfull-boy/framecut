// Copy a layout: you show a thumbnail you like, Framecut reads where the person, the words and the emoji are and which colors
// and light it has, and builds the same arrangement with your own photo and words. Nothing of that picture goes into yours.
const COPY = {
  id: 'copy',
  name: 'Copied layout',
  needs: ['me', 'cut', 'place'],
  why: 'The arrangement of a thumbnail you liked, with your own photo and words.',
  build: k => {
    const { tall, W, H, P } = k,
      L = P.copy || { me: NEW_BOX.me(), title: NEW_BOX.title(), light: 0.4 },
      me = meOf(L),
      face = me && headOf(me),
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
        { zoom: 1.04, fx: me ? (me.x + me.w / 2 > 0.5 ? 0.38 : 0.62) : 0.5 },
        { light, contrast: 10, color: L.grey ? -100 : 10, pop: 14 },
      );
    }
    // the colored light of that place, from the left and from the right
    if (L.glow && !L.flat)
      for (const at of ['left', 'right'])
        if (L.glow[at])
          k.shade(at, L.glow.left === L.glow.right ? 1 : 0.72, {
            label: 'Colored light',
            blend: 'color',
            color: L.glow[at],
            power: L.glow.power,
          });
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
    const t = L.title && k.title(roomFor(L.title, face, k), { ...look(L.title), ...rowsFor(L.title, face, k) });
    if (me) {
      const hidden = L.title && overlap(L.title, face) > face.w * face.h * 0.25, // the words stood behind the head there
        q = standIn(P.me, cutMask(P.me), k.doc, me),
        l = k.person(q, { away: tall || hidden ? null : t, ...(L.flat ? {} : { on: P.place }), shadow: 24 });
      if (L.glow && !L.flat) Object.assign(l.adj, { rim: 45, rimColor: L.glow[q.cx < 0.5 ? 'left' : 'right'] || l.adj.rimColor });
      if (!hidden) k.under(l, t);
    }
    if (L.tag && P.ep) k.small(P.ep, box(L.tag), { ...look(L.tag), lk: L.tag.look });
    if (L.emoji) stick(k, L.emoji, t);
  },
};
// The person as a box from the hair to where they end. Layouts saved before that was read only know the face.
const meOf = L => {
  if (L.me || !L.face) return L.me || null;
  const f = L.face,
    y = Math.max(0, f.y - f.h * 0.42),
    h = 1 - y;
  return { x: f.x - f.w * 0.7, y, w: f.w * 2.4, h, fh: f.h / h, fx: 0.5, fy: (f.y + f.h / 2 - y) / h };
};
// About where the face is in that box
const headOf = m => {
  const h = (m.fh || 0.3) * m.h,
    w = (h * 9) / 16 / 1.25;
  return { x: m.x + m.w * (m.fx ?? 0.5) - w / 2, y: m.y + m.h * (m.fy ?? 0.27) - h / 2, w, h };
};
// The face height and place that make your cutout fill the box of the person there. A close-up stays a close-up: when the
// face there was bigger than that, your face gets its size and the rest of you goes out of the picture.
function standIn(src, mask, doc, m) {
  const a = pic(src),
    f = faceOf(src, mask),
    b = infoOf(mask) || { x: 0, y: 0, w: 1, h: 1 },
    top = Math.max(b.y, f.y - f.h * 0.45),
    fit = (m.h * doc.h) / ((b.y + b.h - top) * a.h),
    same = m.fh ? (m.fh * m.h * doc.h) / (f.h * a.h) : 0,
    ends = m.y + m.h < 0.97 && !b.cut?.bottom, // both of you are seen down to the feet
    k = ends ? fit : Math.max(fit, same),
    faceH = clamp((k * f.h * a.h) / doc.h, 0.05, 0.8),
    cx = clamp(m.x + m.w * (m.fx ?? 0.5), 0.06, 0.94),
    // a shoulder that ends at the border of your photo belongs to the outside of the picture
    { left, right } = b.cut || {};
  return {
    faceH,
    cx,
    flip: (cx < 0.47 && right != null && left == null) || (cx > 0.53 && left != null && right == null),
    cy: m.y + (faceH * (f.y + f.h / 2 - top)) / f.h,
  };
}
// The emoji, in the same place and size. Your words are not the same length, so it moves along the line when it would cover them.
function stick(k, q, t) {
  const { W, H, P } = k,
    s = Math.max(q.w * W, q.h * H),
    at = (x, y) => {
      const l = k.add(
        layer('emoji', 'Emoji', { a: q.e || P.emoji || '😍', x, y, w: s, h: s, r: q.r || 0, shadow: Math.round(s * 0.08) }),
      );
      return l;
    };
  let x = (q.x + q.w / 2) * W,
    y = (q.y + q.h / 2) * H;
  if (t) {
    const R = layText(t),
      z = scaleOf(t, R),
      rows = R.rows.map(r => ({ x: t.x - t.w / 2 + r.x * z, y: t.y - t.h / 2 + r.top * z, w: r.w * z, h: (r.bot - r.top) * z })),
      covers = (X, Y) =>
        rows.reduce((n, r) => n + overlap({ x: X - s * 0.44, y: Y - s * 0.44, w: s * 0.88, h: s * 0.88 }, r), 0) / (s * s),
      inside = X => clamp(X, s * 0.52, W - s * 0.52);
    if (covers(x, y) > 0.03) {
      const spots = rows
        .flatMap(r => [
          [inside(r.x - s * 0.58), Math.min(y, r.y + r.h / 2)],
          [inside(r.x + r.w + s * 0.58), Math.min(y, r.y + r.h / 2)],
          [inside(r.x - s * 0.58), r.y + r.h / 2],
          [inside(r.x + r.w + s * 0.58), r.y + r.h / 2],
          [x, r.y + r.h + s * 0.56],
          [x, r.y - s * 0.56],
        ])
        .filter(([, Y]) => Y > s * 0.5 && Y < H - s * 0.5)
        .map(([X, Y]) => ({ X, Y, v: covers(X, Y) * 6 + Math.hypot(X - x, Y - y) / W }))
        .sort((a, b) => a.v - b.v);
      if (spots[0]) [x, y] = [spots[0].X, spots[0].Y];
    }
  }
  return at(x, y);
}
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
    [smile] = await emojiOn(c).catch(() => []),
    emoji = smile && {
      x: smile.x - smile.w / 2,
      y: smile.y - smile.h / 2,
      w: smile.w,
      h: smile.h,
      e: smile.e,
      r: Math.abs(smile.turn) < 6 ? 0 : Math.round(smile.turn),
    },
    found = titlesOn(c, emoji ? [emoji] : []).filter(q => q.size > 0.0035),
    // a "title" as big as the picture with somebody's face in it is a wall of small things
    wall = q => q.h > 0.55 && faces.some(f => overlap(q, f) > f.w * f.h * 0.8),
    t = found.find(q => (q.size > 0.011 || q.lines.some(l => l.h > 0.085)) && !wall(q)),
    corner = badgeOn(c, t),
    // a second line somewhere else. Lit windows are darker than painted words.
    light_ = q => Math.max(...hexRgb(q.lines[0].color)) > 215 || q.lines[0].black,
    u = corner
      ? null
      : found.find(
          q => q !== t && !wall(q) && (!t || q.size < t.size * 0.6) && q.w * c.width > q.h * c.height * 1.6 && light_(q),
        ),
    face = faces.filter(f => f.h > 0.05).sort((a, b) => b.w * b.h - a.w * a.h)[0],
    body = await Cut.bodyOn(c, face).catch(() => null),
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
      ...faces.filter(f => f !== face || !body).map(f => ({ x: f.x - f.w * 1.1, y: f.y - f.h * 0.6, w: f.w * 3.2, h: 2 })),
      ...[t, u, corner, emoji].filter(Boolean).map(q => pad(q, 0.12)),
    ],
    free = [];
  for (let y = 0; y < 36; y++)
    for (let x = 0; x < 64; x++) {
      const X = (x + 0.5) / 64,
        Y = (y + 0.5) / 36;
      if (skip.some(q => X > q.x && X < q.x + q.w && Y > q.y && Y < q.y + q.h) || body?.on(X, Y)) continue;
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
    // walls are smooth: from one spot to the next hardly anything changes. A street in red light is one color too, but rough.
    steps = free.flatMap((q, i) => (free[i + 1]?.Y === q.Y && free[i + 1].X - q.X < 0.02 ? [Math.abs(q.l - free[i + 1].l)] : [])),
    rough = steps.reduce((n, v) => n + v, 0) / Math.max(1, steps.length),
    plain = free.length > 60 && same.length > free.length * 0.62 && rough < 0.032;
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
  const person = () => {
    // drawings and stones that look like a face have no body
    if (!body || (!face && (body.n < 0.02 || body.h < 0.25))) return face && face.h > 0.2 ? meOf({ face }) : null;
    const { x, y, w, h } = body,
      wide = face ? face.h * 2.7 * (c.height / c.width) : 1, // in a group the bodies hang together
      mid = face ? face.x + face.w / 2 : x + w / 2,
      l = Math.max(x, mid - wide),
      r = Math.min(x + w, mid + wide),
      top = face ? Math.min(face.y, Math.max(y, face.y - face.h * 0.6)) : y,
      end = y + h > 0.8 ? 1 : y + h; // the last bit is often lost in a dark fade
    return {
      x: l,
      y: top,
      w: r - l,
      h: end - top,
      ...(face ? { fh: face.h / (end - top), fx: (mid - l) / (r - l), fy: (face.y + face.h / 2 - top) / (end - top) } : {}),
    };
  };
  const words = q => {
    const s_ = style(q);
    // dark letters on a light wall need no box
    if (plain && light > 0.6 && s_.look === 'yellow') Object.assign(s_, { look: 'vlog', boxc: '', plain: true });
    return s_;
  };
  return {
    me: person(),
    title: t ? words(t) : null,
    tag: corner || (u ? words(u) : null),
    emoji: emoji || null,
    flat: plain ? [hex(sorted.slice(0, part_)), hex(sorted.slice(-part_))] : null,
    wall: [hex(sorted.slice(0, part_)), hex(sorted.slice(-part_))], // the color to use when you ask for a plain background
    grey: sat < 10 && free.length > 40,
    glow: plain ? null : glowOf(free),
    light,
    shades,
  };
}
// The light of a place: neon, a sunset, a colored lamp. One strong color on the left and one on the right, or nothing when the
// colors there are just the colors of things.
function glowOf(free) {
  const side = list => {
    // only vivid pixels: how many there are, and the color that most of them have about in common
    const vivid = [];
    for (const { rgb } of list) {
      const v = Math.max(...rgb),
        d = v - Math.min(...rgb);
      if (d < 85 || d < v * 0.5) continue;
      const [r, g, b] = rgb;
      vivid.push({ rgb, d, hue: (60 * (v === r ? (g - b) / d : v === g ? 2 + (b - r) / d : 4 + (r - g) / d) + 360) % 360 });
    }
    let best = { n: 0, list: [] };
    for (let h = 0; h < 360; h += 10) {
      const near = vivid.filter(q => Math.abs(((q.hue - h + 540) % 360) - 180) < 38),
        n = near.reduce((s, q) => s + q.d, 0);
      if (n > best.n) best = { n, list: near };
    }
    const sum = [0, 1, 2].map(j => best.list.reduce((s, q) => s + q.rgb[j] * q.d, 0)),
      v = Math.max(...sum),
      low = Math.min(...sum) * 0.85;
    return {
      much: vivid.length / Math.max(1, list.length),
      agree: best.list.length / Math.max(1, vivid.length),
      color: rgbHex(...sum.map(q => ((q - low) / Math.max(1, v - low)) * 255)),
    };
  };
  // the sky is blue by itself, so the lower part counts
  const low = free.filter(q => q.Y > 0.3 && q.l > 0.06),
    // a side that is hidden behind the person: the bit above them, and without that the light of the other side
    part_ = far => [low, free.filter(q => q.l > 0.06)].map(l => l.filter(far)).find(l => l.length > 24),
    west = part_(q => q.X < 0.42),
    east = part_(q => q.X > 0.58),
    a = side(west || east || []),
    b = side(east || west || []);
  const strong = (q, least) => q.agree > 0.6 && q.much > least;
  if (low.length < 200 || (!strong(a, 0.28) && !strong(b, 0.28))) return null;
  return {
    left: strong(a, 0.07) ? a.color : '',
    right: strong(b, 0.07) ? b.color : '',
    power: Math.round(clamp(Math.max(a.much, b.much) * 120 + 25, 70, 100)),
  };
}
// A small label in a corner is too small to be read with the title, so every corner is looked at from close by. The lower right
// one is left out: YouTube prints the length of the video there.
function badgeOn(c, title) {
  const w = 0.3,
    h = 0.24;
  for (const [x, y] of [
    [0, 0],
    [1 - w, 0],
    [0, 1 - h],
  ]) {
    if (title && overlap(title, { x, y, w, h }) > title.w * title.h * 0.05) continue;
    const o = mk(480, (480 * h * c.height) / (w * c.width));
    o.getContext('2d').drawImage(c, x * c.width, y * c.height, w * c.width, h * c.height, 0, 0, o.width, o.height);
    const boxed = q => q.lines[0].edge > 0.6 && !q.lines[0].black,
      q = titlesOn(o)
        .filter(q => q.lines.length === 1 && q.w * o.width > q.h * o.height * (boxed(q) ? 0.8 : 2.5) && q.h < 0.5 && q.w > 0.12)
        .filter(
          q => q.lines[0].black || Math.min(...hexRgb(q.lines[0].color)) > 200 || Math.max(...hexRgb(q.lines[0].color)) > 240,
        )
        .sort((a, b) => boxed(b) - boxed(a) || b.size - a.size)[0];
    if (!q) continue;
    const line = q.lines[0],
      d = o.getContext('2d').getImageData(0, 0, o.width, o.height).data,
      dark = (X, Y) => {
        const i = (clamp(Math.round(Y), 0, o.height - 1) * o.width + clamp(Math.round(X), 0, o.width - 1)) * 4;
        return Math.max(d[i], d[i + 1], d[i + 2]) < 74;
      };
    let [x0, x1, y0, y1] = [q.x * o.width, (q.x + q.w) * o.width, q.y * o.height, (q.y + q.h) * o.height];
    const tall = y1 - y0,
      over = y0 - tall * 0.12,
      box = boxed(q);
    // the whole dark label, also where a letter was missed. On a dark sky its border can't be seen.
    const text = [x0, x1, y0, y1];
    if (box) {
      const step = Math.round(tall * 0.5), // over the top of a letter
        next = (from, way) => {
          for (let i = 1; i <= step; i++)
            if (from + way * i > 0 && from + way * i < o.width && dark(from + way * i, over)) return i;
          return 0;
        };
      for (let i; (i = next(x0, -1)) && x1 - x0 < tall * 9;) x0 -= i;
      for (let i; (i = next(x1, 1)) && x1 - x0 < tall * 9;) x1 += i;
      const from = [y0, y1];
      while (y0 > 1 && from[0] - y0 < tall && dark(x0 + 4, y0 - 1) && dark(x1 - 4, y0 - 1)) y0--;
      while (y1 < o.height - 1 && y1 - from[1] < tall && dark(x0 + 4, y1 + 1) && dark(x1 - 4, y1 + 1)) y1++;
      if (dark(x0 - 3, over) && dark(x1 + 3, over) && x1 - x0 > (text[1] - text[0]) * 1.5)
        [x0, x1, y0, y1] = [text[0] - tall * 0.5, text[1] + tall * 0.5, text[2] - tall * 0.6, text[3] + tall * 0.6];
      if (y1 - y0 < tall * 1.6) [y0, y1] = [text[2] - tall * 0.6, text[3] + tall * 0.6];
    } else [x0, x1, y0, y1] = [x0 - tall * 0.2, x1 + tall * 0.2, y0 - tall * 0.2, y1 + tall * 0.2];
    if (x1 - x0 < tall * 1.6) continue;
    const X = clamp(x + (x0 / o.width) * w),
      Y = clamp(y + (y0 / o.height) * h);
    return {
      x: X,
      y: Y,
      w: ((x1 - x0) / o.width) * w,
      h: ((y1 - y0) / o.height) * h,
      rows: 1,
      hs: 1,
      color: line.color,
      gold: line.color,
      look: line.black ? 'yellow' : box ? 'badge' : 'soft',
      boxc: line.black ? line.near : '',
    };
  }
  return null;
}
const NEW_BOX = {
  me: () => ({ x: 0.6, y: 0.2, w: 0.3, h: 0.8 }),
  emoji: () => ({ x: 0.45, y: 0.4, w: 0.09, h: 0.16, e: '', r: 0 }),
  title: () => ({ x: 0.05, y: 0.55, w: 0.5, h: 0.36, rows: 2, hs: 1.5, color: '#ffffff', gold: GOLD, look: 'vlog', boxc: '' }),
  tag: () => ({ x: 0.04, y: 0.05, w: 0.2, h: 0.1, rows: 1, hs: 1, color: '#ffffff', gold: '#ffffff', look: 'thick', boxc: '' }),
};
let copyFrom = null; // the thumbnail you showed, only while this page is open
function copyDialog() {
  let L = P.copy && { ...structuredClone(P.copy), me: structuredClone(meOf(P.copy)), face: null },
    lights = null, // what was read, to switch it on again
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
        lights = null;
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
        put = () => {
          Object.assign(el.style, {
            left: q.x * 100 + '%',
            top: q.y * 100 + '%',
            width: q.w * 100 + '%',
            height: q.h * 100 + '%',
          });
          // the name of a small box stands beside it, so you still see what is in there
          el.classList.toggle('small', q.h < 0.2);
          el.classList.toggle('below', q.h < 0.2 && q.y < 0.12);
        },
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
    names = { me: 'You', title: 'Title', tag: 'Episode', emoji: 'Emoji' },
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
            'Framecut looks at where the person, the words and the emoji are, their size, their colors and the light. Then it builds the same arrangement with your photo and your words. The picture itself is not used and stays on this computer.',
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
      for (const k of ['me', 'title', 'tag', 'emoji']) if (L[k]) stage.append(box(k, names[k]));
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
          (L.glow || lights) && !L.flat
            ? h(
                'button',
                {
                  class: L.glow ? 'active' : '',
                  'aria-pressed': String(!!L.glow),
                  onclick: () => {
                    [L.glow, lights] = [L.glow ? null : lights, L.glow];
                    draw();
                  },
                },
                'Colored light',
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
