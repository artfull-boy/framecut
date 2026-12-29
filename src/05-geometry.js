// Where things are, and how a photo is placed.
const isStage = l => l.role === 'bg' || ['fill', 'shade', 'map'].includes(l.kind);
const infoOf = id => {
  const m = pic(id);
  return m ? (m.info ??= maskInfo(m.canvas)) : null;
};
const facesOf = src => pic(src)?.faces || [];
const faceOf = (src, mask) => {
  const f = facesOf(src)[0];
  if (f) return f;
  const b = infoOf(mask) || { x: 0.2, y: 0.1, w: 0.6, h: 0.9 };
  return { x: b.x + b.w * 0.34, y: b.y + b.h * 0.06, w: b.w * 0.32, h: b.h * 0.24, guess: true };
};
function toneOfPic(src, mask) {
  const a = pic(src);
  if (!a) return null;
  const k = 'tone' + (mask || '');
  return (a[k] ??= toneOf(mask ? levelOf(src, mask, 400) : a.canvas, !!mask));
}

// The box you see around a layer. A cutout uses the outline of the person, not the whole photo.
function frameOf(l) {
  if (l.kind !== 'image' || !l.mask) return { x: l.x, y: l.y, w: l.w, h: l.h, r: l.r || 0 };
  const b = infoOf(l.mask);
  if (!b) return { x: l.x, y: l.y, w: l.w, h: l.h, r: l.r || 0 };
  const a = ((l.r || 0) * Math.PI) / 180,
    dx = (b.x + b.w / 2 - 0.5) * l.w * (l.flip ? -1 : 1),
    dy = (b.y + b.h / 2 - 0.5) * l.h;
  return {
    x: l.x + dx * Math.cos(a) - dy * Math.sin(a),
    y: l.y + dx * Math.sin(a) + dy * Math.cos(a),
    w: l.w * b.w,
    h: l.h * b.h,
    r: l.r || 0,
  };
}
function bounds(l) {
  const f = frameOf(l),
    a = (f.r * Math.PI) / 180,
    c = Math.abs(Math.cos(a)),
    s = Math.abs(Math.sin(a)),
    X = (f.w * c + f.h * s) / 2,
    Y = (f.h * c + f.w * s) / 2;
  return [f.x - X, f.x, f.x + X, f.y - Y, f.y, f.y + Y];
} // left, middle, right, top, middle, bottom
const rectOf = l => {
  const b = bounds(l);
  return { x: b[0], y: b[3], w: b[2] - b[0], h: b[5] - b[3] };
};
const overlap = (a, b) =>
  Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) *
  Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
function faceRects(l) {
  if (l.kind !== 'image' || l.hide) return [];
  const [u, v, cw, ch] = l.crop || [0, 0, 1, 1];
  return facesOf(l.src).map(f => {
    const x = (f.x - u) / cw,
      y = (f.y - v) / ch,
      w = f.w / cw,
      q = f.h / ch,
      fx = l.flip ? 1 - x - w : x;
    return { x: l.x + (fx - 0.5) * l.w, y: l.y + (y - 0.5) * l.h, w: w * l.w, h: q * l.h };
  });
}

// Put a person so the face has a chosen height and centre, and never leaves a cropped chest or arm floating in the picture.
function placePerson(src, mask, doc, { faceH, cx, cy, flip = false }) {
  const a = pic(src),
    f = faceOf(src, mask),
    W = doc.w,
    H = doc.h,
    b = infoOf(mask) || { x: 0, y: 0, w: 1, h: 1, cut: {} };
  let k = (faceH * H) / (f.h * a.h);
  const fx = f.x + f.w / 2,
    fcx = flip ? 1 - fx : fx,
    fcy = f.y + f.h / 2;
  let X = cx * W,
    Y = cy * H;
  const at = () => ({ w: a.w * k, h: a.h * k, x: X - (fcx - 0.5) * a.w * k, y: Y - (fcy - 0.5) * a.h * k });
  const need = () => H + 4 - (Y + (b.y + b.h - fcy) * a.h * k);
  if (need() > 0) {
    Y += Math.min(need(), H * 0.07);
    if (need() > 0) k *= Math.min(1.45, 1 + need() / Math.max(1, (b.y + b.h - fcy) * a.h * k));
    if (need() > 0) Y += need();
  }
  const top = Y + (b.y - fcy) * a.h * k;
  if (top < H * 0.02 && !b.cut?.top) Y += Math.min(H * 0.02 - top, Math.max(0, -need()));
  const L = flip ? b.cut?.right : b.cut?.left,
    R = flip ? b.cut?.left : b.cut?.right,
    r = at(),
    visL = L != null && r.y - r.h / 2 + L * r.h < H - 6 && r.x - r.w / 2 > 2,
    visR = R != null && r.y - r.h / 2 + R * r.h < H - 6 && r.x + r.w / 2 < W - 2;
  if (visL && !visR) X -= Math.min(r.x - r.w / 2, W * 0.1);
  else if (visR && !visL) X += Math.min(W - r.x - r.w / 2, W * 0.1);
  // still a straight cut in the middle of the picture: go lower and a little bigger until it drops below the edge
  for (let i = 0; i < 12 && (visL || visR); i++) {
    const q = at(),
      y = q.y - q.h / 2,
      a = visL && q.x - q.w / 2 > 2 && y + L * q.h < H - 4,
      z = visR && q.x + q.w / 2 < W - 2 && y + R * q.h < H - 4;
    if (!a && !z) break;
    if (i < 7) Y += H * 0.02;
    else k *= 1.05;
  }
  return { ...at(), flip };
}
// A small map of a cutout, to look at where the body is without drawing it.
const TINY = 72;
function tinyOf(m) {
  if (m.tinyRev !== (m.rev || 0)) {
    m.tiny = null;
    m.tinyRev = m.rev || 0;
  }
  return (m.tiny ??= (() => {
    const c = mk(TINY, TINY),
      g = c.getContext('2d');
    g.drawImage(m.canvas, 0, 0, TINY, TINY);
    const d = g.getImageData(0, 0, TINY, TINY).data,
      o = new Uint8Array(TINY * TINY);
    for (let i = 0; i < o.length; i++) o[i] = d[i * 4 + 3] > 90;
    return o;
  })());
}
// How much of a cutout lies inside a box, from 0 to 1 of that box.
function bodyIn(l, r) {
  const m = pic(l.mask);
  if (!m) return 0;
  const N = TINY,
    t = tinyOf(m);
  let n = 0;
  for (let i = 0; i < 24; i++)
    for (let j = 0; j < 12; j++) {
      let u = (r.x + ((i + 0.5) / 24) * r.w - l.x) / l.w + 0.5;
      const v = (r.y + ((j + 0.5) / 12) * r.h - l.y) / l.h + 0.5;
      if (l.flip) u = 1 - u;
      if (u >= 0 && u < 1 && v >= 0 && v < 1 && t[Math.floor(v * N) * N + Math.floor(u * N)]) n++;
    }
  return n / 288;
}
// Loose bits: a fingertip or an elbow that shows at the edge with nothing joining it to the person. Returns how many cells of the small map they take.
function looseBits(l, W, H) {
  const m = pic(l.mask);
  if (!m) return 0;
  const N = TINY,
    t = tinyOf(m),
    on = new Uint8Array(N * N),
    x0 = l.x - l.w / 2,
    y0 = l.y - l.h / 2;
  let all = 0,
    big = 0;
  for (let j = 0; j < N; j++) {
    const y = y0 + ((j + 0.5) / N) * l.h;
    if (y < 0 || y > H * 1.025) continue;
    for (let i = 0; i < N; i++) {
      if (!t[j * N + i]) continue;
      const x = x0 + (((l.flip ? N - 1 - i : i) + 0.5) / N) * l.w;
      if (x < 0 || x > W) continue;
      on[j * N + i] = 1;
      all++;
    }
  }
  const st = [];
  for (let s = 0; s < on.length; s++) {
    if (on[s] !== 1) continue;
    let n = 0;
    st.push(s);
    on[s] = 2;
    while (st.length) {
      const q = st.pop(),
        i = q % N,
        j = (q - i) / N;
      n++;
      for (let b = -1; b <= 1; b++)
        for (let a = -1; a <= 1; a++) {
          const u = i + a,
            v = j + b;
          if (u < 0 || v < 0 || u >= N || v >= N) continue;
          if (on[v * N + u] === 1) {
            on[v * N + u] = 2;
            st.push(v * N + u);
          }
        }
    }
    if (n > big) big = n;
  }
  return all - big;
}
// Size and height that keep hands off the title and leave no loose fingertip at the edge. The asked place wins when it is already clean.
function settle(src, mask, doc, o, box, S = 1) {
  const W = doc.w,
    H = doc.h;
  let best = 1e9,
    out = null;
  if (box) box = { x: box.x - W * 0.012, y: box.y - H * 0.01, w: box.w + W * 0.024, h: box.h + H * 0.02 };
  for (const z of [1, 1.07, 1.14, 0.93, 1.21, 0.86, 1.28])
    for (const dy of [0, 0.03, 0.06, 0.09, 0.12, 0.15, -0.03])
      for (const dx of [0, 0.03, 0.06]) {
        const q = placePerson(src, mask, doc, { ...o, faceH: o.faceH * z, cy: o.cy + dy, cx: o.cx + dx * S }),
          f = faceRects({ kind: 'image', src, mask, ...q })[0],
          w = { ...q, mask },
          bits = looseBits(w, W, H),
          hit = box ? bodyIn(w, box) : 0;
        const v =
          hit * 45 +
          (bits ? 0.8 + bits * 0.02 : 0) +
          Math.abs(z - 1) * 1.1 +
          Math.abs(dy) * 2.2 +
          dx * 3 +
          (f && (f.x < 0 || f.x + f.w > W || f.y < H * 0.02 || f.y + f.h > H * 0.92) ? 5 : 0);
        if (v < best - 1e-6) {
          best = v;
          out = q;
        }
        if (z === 1 && !dy && !dx && !hit && !bits) return q;
      }
  return out;
}
function cover(src, doc, { zoom = 1, fx = 0.5, fy = 0.5 } = {}) {
  const a = pic(src),
    k = Math.max(doc.w / a.w, doc.h / a.h) * zoom,
    w = a.w * k,
    q = a.h * k;
  return {
    w,
    h: q,
    x: clamp(doc.w / 2 + (0.5 - fx) * w, doc.w - w / 2, w / 2),
    y: clamp(doc.h / 2 + (0.5 - fy) * q, doc.h - q / 2, q / 2),
  };
}
function cropTo(src, w, q, { zoom = 1, fx = 0.5, fy = 0.5 } = {}) {
  const a = pic(src),
    k = Math.max(w / a.w, q / a.h) * zoom,
    cw = w / (a.w * k),
    ch = q / (a.h * k);
  return [clamp(fx - cw / 2, 0, 1 - cw), clamp(fy - ch / 2, 0, 1 - ch), cw, ch];
}
// Borrow a little of the scene's light and warmth. Never enough to change skin.
function seat(src, mask, bg, strength = 1) {
  const m = toneOfPic(src, mask),
    b = bg && toneOfPic(bg);
  if (!m || !b) return {};
  return {
    warmth: Math.round(clamp(b.warm - m.warm, -0.4, 0.4) * 42 * strength),
    light: Math.round(clamp(clamp(b.light - m.light, -0.4, 0.4) * 22 + 8, -4, 16) * strength),
  };
}
const rimFrom = bg => {
  const t = bg && toneOfPic(bg);
  return t ? mixHex(rgbHex(t.r, t.g, t.b), '#ffffff', 0.62) : '#ffffff';
};
const STAMP = { x: 1280 * 0.775, y: 720 * 0.8, w: 1280 * 0.215, h: 720 * 0.185 }; // where YouTube prints the video length, at its largest
// Keep words out of that corner.
function clearStamp(l, doc) {
  if (doc.h > doc.w) return;
  for (let i = 0; i < 2; i++) {
    const r = rectOf(l);
    if (!overlap(r, STAMP)) return;
    const up = r.y + r.h - STAMP.y + 8;
    if (r.y - up > doc.h * 0.05) {
      l.y -= up;
      return;
    }
    const k = (STAMP.y - 8 - doc.h * 0.06) / r.h;
    if (k < 1) scaleText(l, k);
    l.y = doc.h * 0.06 + (STAMP.y - 8 - doc.h * 0.06) / 2;
  }
}

let uid = 1;
const nid = () => 'l' + Date.now().toString(36) + (uid++).toString(36);
const layer = (kind, label, o = {}) => ({
  id: nid(),
  kind,
  label,
  x: 640,
  y: 360,
  w: 200,
  h: 200,
  r: 0,
  opacity: 100,
  shadow: 0,
  ...o,
});
const shadeLayer = (o = {}) =>
  layer('shade', 'Bottom shade', { y: 572.5, w: 1280, h: 295, side: 'bottom', color: '#000000', power: 93, ...o });
// Text sized to fill an area, in canvas fractions. It keeps that area as its limit, so longer words never run off the picture.
function textIn(doc, [x0, y0, x1, y1], o) {
  const w = (x1 - x0) * doc.w,
    q = (y1 - y0) * doc.h,
    l = textLayer({ fs: o.max || 900, ...o, mw: w, mh: q });
  if (o.lines !== 1) breakLines(l, o.want || Math.min(doc.w, doc.h) * 0.1);
  delete l.lines;
  delete l.want;
  const k = scaleOf(l);
  l.fs = Math.min(l.fs, k * 100);
  fitText(l);
  const v = o.v || 'middle';
  delete l.v;
  delete l.max;
  l.x = l.align === 'left' ? x0 * doc.w + l.w / 2 : l.align === 'right' ? x1 * doc.w - l.w / 2 : ((x0 + x1) / 2) * doc.w;
  l.y = v === 'top' ? y0 * doc.h + l.h / 2 : v === 'bottom' ? y1 * doc.h - l.h / 2 : ((y0 + y1) / 2) * doc.h;
  return l;
}
