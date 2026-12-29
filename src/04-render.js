// Pictures live here once; layers only point at them. So undo steps and copies cost nothing.
const A = new Map(),
  procCache = new Map(),
  flagCache = new Map(),
  missing = mk(2, 2);
let picId = 0;
const hasAlpha = c => {
  const s = mk(64, 64),
    g = s.getContext('2d');
  g.drawImage(c, 0, 0, 64, 64);
  const d = g.getImageData(0, 0, 64, 64).data;
  let n = 0;
  for (let i = 3; i < d.length; i += 4) if (d[i] < 20) n++;
  return n > 120;
};
function addPic(canvas, o = {}) {
  const id = o.id || 'p' + Date.now().toString(36) + (picId++).toString(36);
  A.set(id, { id, canvas, w: canvas.width, h: canvas.height, ...o });
  return id;
}
const pic = id => A.get(id);
function dropPic(id) {
  A.delete(id);
  for (const k of [...procCache.keys()]) if (k.includes(id)) procCache.delete(k);
}
function limits(m) {
  const b = maskInfo(m);
  return b ? [b.x, b.y, b.w, b.h] : [0, 0, 1, 1];
}

function levelOf(src, mask, px) {
  // the picture with its mask, at a size that fits what is being drawn
  const a = pic(src);
  if (!a) return missing;
  const big = Math.max(a.w, a.h),
    m = mask && pic(mask),
    want = px > 2100 ? 1e9 : px > 1000 ? 2100 : px > 420 ? 1000 : 420,
    key = `${src}|${mask || ''}|${m ? m.rev || 0 : ''}|${want >= big ? 'full' : want}`;
  let c = procCache.get(key);
  if (c) return c;
  if (want < big) {
    const k = want / big;
    c = mk(a.w * k, a.h * k);
    const g = c.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingQuality = 'high';
    g.drawImage(a.canvas, 0, 0, c.width, c.height);
  } else c = a.canvas;
  if (m) {
    const q = mk(c.width, c.height),
      h = q.getContext('2d');
    h.imageSmoothingQuality = 'high';
    h.drawImage(m.canvas, 0, 0, q.width, q.height);
    if (m.live) {
      const v = mk(c.width, c.height),
        g = v.getContext('2d');
      g.drawImage(c, 0, 0);
      g.globalCompositeOperation = 'destination-in';
      g.drawImage(q, 0, 0);
      return v;
    }
    c = applyMask(c, q);
  }
  keep(key, c);
  return c;
}
function keep(key, c) {
  if (procCache.size > 60) for (const k of [...procCache.keys()].slice(0, 25)) procCache.delete(k);
  procCache.set(key, c);
  return c;
}
const adjKey = l =>
  ['light', 'contrast', 'color', 'warmth', 'pop', 'face', 'rim', 'tone', 'tint'].map(k => l.adj?.[k] || 0).join() +
  (l.adj?.rim ? l.adj.rimColor || '' : '') +
  (l.adj?.tint ? l.adj.tintColor || '#e3101c' : '');
function processed(l, S) {
  const [, , cw] = l.crop || [0, 0, 1, 1],
    a = pic(l.src);
  if (!a) return missing;
  let px = Math.max(l.w / cw, ((l.w / cw) * a.h) / a.w) * S;
  if (quick) px = Math.min(px, 1000);
  const base = levelOf(l.src, l.mask, px),
    keepMe = !l.mask && l.adj?.mine && pic(a.mask) ? a.mask : '',
    ak = adjKey(l) + (keepMe ? '|' + keepMe + adjKey({ adj: l.adj.mine }) : ''),
    blur = l.blur || 0;
  if (base === missing || (/^[0,]+$/.test(ak.replace(/#.*/, '')) && !blur)) return base;
  const key = `${l.src}|${l.mask || ''}|${pic(l.mask)?.rev || 0}|${base.width}|${ak}|${blur}`;
  let c = procCache.get(key);
  if (c) return c;
  c = base;
  if (!/^[0,]+$/.test(ak.replace(/#.*/, ''))) c = adjustCanvas(c, { ...l.adj, rimSide: 'both' }, a.faces?.[0]);
  // a mood can change the world and leave the person in it as they are
  if (keepMe) {
    const o = mk(c.width, c.height),
      g = o.getContext('2d');
    g.drawImage(c, 0, 0);
    g.drawImage(
      adjustCanvas(levelOf(l.src, keepMe, Math.max(base.width, base.height)), l.adj.mine, a.faces?.[0]),
      0,
      0,
      o.width,
      o.height,
    );
    c = o;
  }
  if (blur) c = blurSame(c, (blur * base.width) / (l.w / cw), !!l.mask);
  return keep(key, c);
}
let quick = false; // while a slider moves, work on a smaller copy
function blurSame(c, r, alpha) {
  if (alpha) return blurCanvas(c, r);
  const p = Math.ceil(r * 2),
    t = mk(c.width + 2 * p, c.height + 2 * p),
    g = t.getContext('2d');
  g.drawImage(c, 0, 0, t.width, t.height);
  g.drawImage(c, p, p);
  const b = blurCanvas(t, r),
    o = mk(c.width, c.height);
  o.getContext('2d').drawImage(b, -p, -p);
  return o;
}

function framePath(g, l) {
  // the visible window of a picture or a box: square, rounded, or with slanted sides
  const w = l.w / 2,
    h = l.h / 2,
    [a, b] = [l.sl || 0, l.sr || 0];
  g.beginPath();
  if (a || b) {
    g.moveTo(-w + Math.max(0, a), -h);
    g.lineTo(w - Math.max(0, -b), -h);
    g.lineTo(w - Math.max(0, b), h);
    g.lineTo(-w + Math.max(0, -a), h);
    g.closePath();
  } else g.roundRect(-w, -h, l.w, l.h, Math.min(l.round || 0, w, h));
}
function ringOf(draw, l, n, color, S, soft) {
  // a clean even outline around any silhouette; soft irons out stray hairs and fur first
  const p = n * (soft ? 3 : 1.2) + 4,
    k = Math.min(S, 3),
    c = mk((l.w + 2 * p) * k, (l.h + 2 * p) * k),
    g = c.getContext('2d');
  g.scale(k, k);
  g.translate(l.w / 2 + p, l.h / 2 + p);
  draw(g);
  g.setTransform(1, 0, 0, 1, 0, 0);
  let q;
  const o = mk(c.width, c.height);
  q = o.getContext('2d');
  const N = Math.max(28, Math.round(n * k * 1.6)),
    stamp = (s, r) => {
      for (let i = 0; i < N; i++) q.drawImage(s, Math.cos((i / N) * 6.2832) * r, Math.sin((i / N) * 6.2832) * r);
      q.drawImage(s, 0, 0);
    };
  if (soft) {
    // grow wide, then shrink back, so gaps between hairs close and the line runs smooth
    const f = Math.max(1, (n * k) / 7),
      w = Math.ceil(o.width / f),
      t = Math.ceil(o.height / f),
      small = mk(w, t),
      wide = mk(w, t),
      inv = mk(w, t),
      out = mk(w, t),
      sg = small.getContext('2d'),
      ring = (to, from, r) => {
        const g2 = to.getContext('2d'),
          M = Math.max(32, Math.round(r * 2.4));
        for (const v of [r, r * 0.5])
          for (let i = 0; i < M; i++) g2.drawImage(from, Math.cos((i / M) * 6.2832) * v, Math.sin((i / M) * 6.2832) * v);
        g2.drawImage(from, 0, 0);
      },
      not = (to, from) => {
        const g2 = to.getContext('2d');
        g2.fillStyle = '#000';
        g2.fillRect(0, 0, w, t);
        g2.globalCompositeOperation = 'destination-out';
        g2.drawImage(from, 0, 0);
        g2.globalCompositeOperation = 'source-over';
      };
    sg.imageSmoothingQuality = 'high';
    sg.drawImage(c, 0, 0, w, t);
    const big = mk(w, t),
      R = (n * k) / f;
    ring(wide, small, R * 2.9);
    not(inv, wide);
    ring(big, inv, R * 1.9);
    not(out, big);
    q.imageSmoothingQuality = 'high';
    q.drawImage(out, 0, 0, o.width, o.height);
  } else {
    stamp(c, n * k);
    if (n * k > 9) stamp(c, n * k * 0.5);
  }
  q.globalCompositeOperation = 'source-in';
  q.fillStyle = color;
  q.fillRect(0, 0, o.width, o.height);
  return { c: o, x: -l.w / 2 - p, y: -l.h / 2 - p, w: l.w + 2 * p, h: l.h + 2 * p };
}
const ringCache = new Map();

function paint(g, l, S, scene) {
  if (l.hide) return;
  if (l.kind === 'text') fitText(l);
  g.save();
  g.translate(l.x, l.y);
  g.rotate(((l.r || 0) * Math.PI) / 180);
  g.globalAlpha = (l.opacity ?? 100) / 100;
  g.imageSmoothingQuality = 'high';
  if (l.flip && l.kind !== 'text') g.scale(-1, 1);
  const sh = l.shadow || 0,
    cast = (c = '#000c', b = sh, y = sh * 0.45) => {
      g.shadowColor = c;
      g.shadowBlur = b * S;
      g.shadowOffsetY = y * S;
    },
    none = () => {
      g.shadowColor = 'transparent';
      g.shadowBlur = g.shadowOffsetY = 0;
    };
  switch (l.kind) {
    case 'image': {
      const im = processed(l, S * zoomK),
        [u, v, cw, ch] = l.crop || [0, 0, 1, 1],
        put = q => {
          q.imageSmoothingQuality = 'high';
          q.drawImage(im, u * im.width, v * im.height, cw * im.width, ch * im.height, -l.w / 2, -l.h / 2, l.w, l.h);
        },
        framed = !l.mask && !pic(l.src)?.alpha,
        shaped = framed && (l.round || l.sl || l.sr);
      if (l.glow) {
        const o = g.globalAlpha;
        for (let i = 0; i < 2; i++) {
          cast(l.glowc || '#ffffff', l.glow * (1.2 + i), 0);
          if (framed) {
            framePath(g, l);
            g.fillStyle = l.glowc || '#fff';
            g.fill();
          } else put(g);
        }
        none();
        g.globalAlpha = o;
      }
      if (l.stroke && !framed) {
        const key = `${l.src}|${l.mask}|${pic(l.mask)?.rev || 0}|${Math.round(l.w)}|${Math.round(l.h)}|${l.stroke}|${l.edge}|${Math.round(S * 10)}|${(l.crop || []).join()}`;
        let r = ringCache.get(key);
        if (!r || pic(l.mask)?.live) {
          r = ringOf(put, l, l.stroke, l.edge || '#ffffff', S, l.stroke > 2);
          if (ringCache.size > 16) ringCache.clear();
          ringCache.set(key, r);
        }
        if (sh) cast();
        g.drawImage(r.c, r.x, r.y, r.w, r.h);
        none();
        put(g);
        break;
      }
      if (framed && (shaped || l.stroke)) {
        if (sh || l.stroke) {
          framePath(g, l);
          if (sh) cast();
          if (l.stroke) {
            g.strokeStyle = l.edge || '#ffffff';
            g.lineWidth = l.stroke * 2;
            g.lineJoin = l.round ? 'round' : 'miter';
            g.stroke();
          } else {
            g.fillStyle = '#000';
            g.fill();
          }
          none();
        }
        framePath(g, l);
        g.clip();
        put(g);
        break;
      }
      if (sh) cast();
      put(g);
      none();
      break;
    }
    case 'text':
      drawText(g, l, S);
      break;
    case 'emoji': {
      const im = emojiImg(l.a),
        s = Math.min(l.w, l.h);
      if (!im) break;
      const put = q => q.drawImage(im, -s / 2, -s / 2, s, s);
      if (l.stroke) {
        const r = ringOf(put, l, l.stroke, l.edge || '#ffffff', S);
        if (sh) cast('#000c', sh, sh * 0.65);
        g.drawImage(r.c, r.x, r.y, r.w, r.h);
        none();
      } else if (sh) cast('#000c', sh, sh * 0.65);
      put(g);
      none();
      break;
    }
    case 'flag': {
      const c = flagArt(l);
      if (!c) break;
      if (sh) cast();
      g.drawImage(c.c, (-l.w / 2) * c.k, (-l.h / 2) * c.k2, l.w * c.k, l.h * c.k2);
      none();
      break;
    }
    case 'shade': {
      if (l.blend) g.globalCompositeOperation = l.blend; // colored light: it colors what is below and leaves the shapes alone
      const w = l.w,
        h = l.h,
        c = l.color || '#000000',
        o = v =>
          c +
          Math.round(clamp(v) * 255)
            .toString(16)
            .padStart(2, '0'),
        k = (l.power ?? 93) / 100;
      let gr;
      if (l.side === 'edges') {
        gr = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        gr.addColorStop(0.45, o(0));
        gr.addColorStop(1, o(k));
        g.scale(w * 0.72, h * 0.72);
        g.fillStyle = gr;
        g.fillRect(-0.6945, -0.6945, 1.389, 1.389);
        break;
      }
      gr =
        l.side === 'top'
          ? g.createLinearGradient(0, h / 2, 0, -h / 2)
          : l.side === 'left'
            ? g.createLinearGradient(w / 2, 0, -w / 2, 0)
            : l.side === 'right'
              ? g.createLinearGradient(-w / 2, 0, w / 2, 0)
              : g.createLinearGradient(0, -h / 2, 0, h / 2);
      gr.addColorStop(0, o(0));
      gr.addColorStop(1, o(k));
      g.fillStyle = gr;
      g.fillRect(-w / 2, -h / 2, w, h);
      break;
    }
    case 'fill':
      drawFill(g, l);
      break;
    case 'map':
      drawMap(g, l, S, scene);
      break;
    case 'patch':
      drawPatch(g, l, S, scene);
      break;
    case 'shape':
      if (sh) cast('#000b');
      drawShape(g, l, S, none);
      none();
      break;
  }
  g.restore();
}
let zoomK = 1;
function drawFill(g, l) {
  const w = l.w,
    h = l.h,
    a = l.color,
    b = l.color2 || a;
  g.fillStyle = a;
  if (l.look === 'down') {
    const q = g.createLinearGradient(0, -h / 2, 0, h / 2);
    q.addColorStop(0, a);
    q.addColorStop(1, b);
    g.fillStyle = q;
  } else if (l.look === 'glow') {
    const q = g.createRadialGradient(0, 0, 0, 0, 0, Math.hypot(w, h) * 0.55);
    q.addColorStop(0, a);
    q.addColorStop(1, b);
    g.fillStyle = q;
  }
  g.fillRect(-w / 2, -h / 2, w, h);
  if (l.look !== 'rays') return;
  g.save();
  g.beginPath();
  g.rect(-w / 2, -h / 2, w, h);
  g.clip();
  g.fillStyle = b;
  const n = 18,
    R = Math.hypot(w, h);
  for (let i = 0; i < n; i++) {
    const t = (i / n) * 6.2832,
      d = 6.2832 / n / 4;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(Math.cos(t - d) * R, Math.sin(t - d) * R);
    g.lineTo(Math.cos(t + d) * R, Math.sin(t + d) * R);
    g.closePath();
    g.fill();
  }
  g.restore();
}
function drawPatch(g, l, S, scene) {
  // hides what is underneath: a face, a price, a spoiler
  if (!scene) return;
  const n = Math.max(4, l.power || 26),
    w = Math.max(1, Math.round(l.w / n)),
    h = Math.max(1, Math.round(l.h / n)),
    fine = l.look === 'blur' ? 1 : 4, // pixels are averaged from a finer copy, so every browser gives the same blocks
    q = mk(l.look === 'blur' ? l.w / 6 : w * fine, l.look === 'blur' ? l.h / 6 : h * fine),
    c = q.getContext('2d', { willReadFrequently: true });
  c.imageSmoothingQuality = 'high';
  c.scale(q.width / l.w, q.height / l.h);
  c.translate(l.w / 2, l.h / 2);
  c.rotate((-(l.r || 0) * Math.PI) / 180);
  c.translate(-l.x, -l.y);
  c.drawImage(scene.c, 0, 0, scene.w, scene.h);
  let o = q;
  if (l.look === 'blur') o = blurSame(q, n / 6);
  else {
    o = mk(w, h);
    const from = c.getImageData(0, 0, w * fine, h * fine).data,
      g2 = o.getContext('2d'),
      to = g2.createImageData(w, h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        for (let k = 0; k < 4; k++) {
          let s = 0;
          for (let j = 0; j < fine; j++)
            for (let i = 0; i < fine; i++) s += from[((y * fine + j) * w * fine + x * fine + i) * 4 + k];
          to.data[(y * w + x) * 4 + k] = s / (fine * fine);
        }
    g2.putImageData(to, 0, 0);
  }
  g.save();
  g.beginPath();
  if (l.round) g.ellipse(0, 0, l.w / 2, l.h / 2, 0, 0, 7);
  else g.rect(-l.w / 2, -l.h / 2, l.w, l.h);
  g.clip();
  g.imageSmoothingEnabled = l.look === 'blur';
  g.drawImage(o, -l.w / 2, -l.h / 2, l.w, l.h);
  g.restore();
}
// Flags: waving on a pole as in V3 (now drawn without the thin vertical lines), flat, or round.
function flagArt(l) {
  const im = flagImg(l.code);
  if (!im) return null;
  const look = l.look || 'wave',
    key = l.code + look + (['flat', 'cloth'].includes(look) ? Math.round((l.w / l.h) * 20) : '');
  let r = flagCache.get(key);
  if (r) return r;
  if (look === 'wave') {
    const w = 1000,
      h = (w * l.h) / l.w || 734,
      P = 0.06,
      c = mk(w * (1 + 2 * P), h * 1.3),
      g = c.getContext('2d'),
      v = mk(w, h),
      q = v.getContext('2d');
    q.imageSmoothingQuality = 'high';
    q.drawImage(im, 0, 0, w, h);
    g.translate(w * P, h * 0.65);
    for (let x = 0; x < w; x++) {
      const p = x / w,
        y = -h * 0.45 + Math.sin(p * 5) * h * 0.073 + p * h * 0.12;
      g.drawImage(v, x, 0, 1, h, x, y, x < w - 1 ? 2 : 1, h * 0.86);
    }
    g.globalCompositeOperation = 'source-atop';
    const s = g.createLinearGradient(0, 0, w, 0);
    for (let i = 0; i <= 40; i++) {
      const t = 0.15 + 0.14 * Math.cos((i / 40) * 12);
      s.addColorStop(i / 40, `rgba(0,0,0,${t})`);
    }
    g.fillStyle = s;
    g.fillRect(0, -h, w, h * 2);
    g.globalCompositeOperation = 'source-over';
    const pw = w * 0.02,
      pg = g.createLinearGradient(-pw, 0, 0, 0);
    pg.addColorStop(0, '#8f9196');
    pg.addColorStop(0.45, '#f1f2f4');
    pg.addColorStop(1, '#a4a6ab');
    g.fillStyle = pg;
    g.beginPath();
    g.roundRect(-pw, -h * 0.56, pw, h * 1.2, pw / 2);
    g.fill();
    r = { c, k: 1 + 2 * P, k2: 1.3 };
  } else if (look === 'cloth') {
    // a big piece of fabric that fills its box, with soft folds
    const w = 1000,
      h = (w * l.h) / l.w,
      c = mk(w, h),
      g = c.getContext('2d'),
      iw = im.width || 640,
      ih = im.height || 480,
      k = Math.max(w / iw, h / ih) * 1.05,
      fold = (u, v) =>
        Math.sin((u + v * 0.34) * 9.5 + Math.sin(v * 2.6 + u * 1.7) * 1.1) + 0.4 * Math.sin((u * 1.6 - v * 0.5) * 11 + 1.3),
      v = mk(iw * k, ih * k),
      s = mk(180, Math.max(20, Math.round((180 * h) / w))),
      q = s.getContext('2d'),
      d = q.createImageData(s.width, s.height);
    const vg = v.getContext('2d');
    vg.imageSmoothingQuality = 'high';
    vg.drawImage(im, 0, 0, v.width, v.height);
    for (let x = 0; x < w; x += 2)
      g.drawImage(v, x + (v.width - w) / 2, 0, 2, v.height, x, (h - v.height) / 2 + fold(x / w, 0.5) * h * 0.012, 3, v.height);
    for (let y = 0; y < s.height; y++)
      for (let x = 0; x < s.width; x++) {
        const a = fold(x / s.width, ((y / s.height) * h) / w),
          i = (y * s.width + x) * 4,
          light = a > 0.55;
        d.data[i] = d.data[i + 1] = d.data[i + 2] = light ? 255 : 0;
        d.data[i + 3] = light ? (a - 0.55) * 62 : (0.55 - a) * 58;
      }
    q.putImageData(d, 0, 0);
    g.imageSmoothingQuality = 'high';
    g.drawImage(s, 0, 0, w, h);
    r = { c, k: 1, k2: 1 };
  } else {
    const round = look === 'round',
      w = 900,
      h = round ? w : (w * l.h) / l.w,
      c = mk(w, h),
      g = c.getContext('2d'),
      b = w * 0.035;
    g.fillStyle = '#fff';
    g.beginPath();
    round ? g.arc(w / 2, h / 2, w / 2, 0, 7) : g.roundRect(0, 0, w, h, w * 0.05);
    g.fill();
    g.beginPath();
    round ? g.arc(w / 2, h / 2, w / 2 - b, 0, 7) : g.roundRect(b, b, w - 2 * b, h - 2 * b, w * 0.03);
    g.clip();
    const iw = im.width || 640,
      ih = im.height || 480,
      k = Math.max(w / iw, h / ih);
    g.imageSmoothingQuality = 'high';
    g.drawImage(im, (w - iw * k) / 2, (h - ih * k) / 2, iw * k, ih * k);
    r = { c, k: 1, k2: 1 };
  }
  flagCache.set(key, r);
  return r;
}

// Shapes. An arrow is stored as two ends and a bend around its centre, so it can be re-aimed at any time.
const SHAPES = {
  arrow: 'Arrow',
  ring: 'Circle around',
  underline: 'Underline',
  rect: 'Box',
  circle: 'Dot',
  burst: 'Burst',
  star: 'Star',
  bubble: 'Speech bubble',
  cross: 'Cross out',
  ban: 'Not allowed',
  stars: 'Stars',
  receipt: 'Receipt',
  lens: 'Magnifying glass',
  line: 'Line',
};
const lineLike = l => l.kind === 'shape' && (l.shape === 'arrow' || l.shape === 'line');
function arrowGeo(l) {
  const [x1, y1, x2, y2] = l.pts,
    dx = x2 - x1,
    dy = y2 - y1,
    b = l.shape === 'line' ? 0 : l.bend || 0;
  return { x1, y1, x2, y2, len: Math.hypot(dx, dy) || 1, mx: (x1 + x2) / 2 - dy * b, my: (y1 + y2) / 2 + dx * b };
}
function fitArrow(l) {
  const q = arrowGeo(l),
    t = l.t * 1.2,
    xs = [],
    ys = [];
  for (let i = 0; i <= 12; i++) {
    const u = i / 12,
      v = 1 - u;
    xs.push(v * v * q.x1 + 2 * v * u * q.mx + u * u * q.x2);
    ys.push(v * v * q.y1 + 2 * v * u * q.my + u * u * q.y2);
  }
  const L = Math.min(...xs) - t,
    R = Math.max(...xs) + t,
    T = Math.min(...ys) - t,
    B = Math.max(...ys) + t,
    cx = (L + R) / 2,
    cy = (T + B) / 2;
  l.pts = [q.x1 - cx, q.y1 - cy, q.x2 - cx, q.y2 - cy];
  l.x += cx;
  l.y += cy;
  l.w = R - L;
  l.h = B - T;
  return l;
}
function shapePath(g, l) {
  const w = l.w / 2,
    h = l.h / 2;
  g.beginPath();
  switch (l.shape) {
    case 'rect':
      framePath(g, l);
      break;
    case 'circle':
    case 'ring':
      g.ellipse(0, 0, w, h, 0, 0, 7);
      break;
    case 'burst':
    case 'star': {
      const n = l.shape === 'star' ? 5 : 14,
        q = l.shape === 'star' ? 0.45 : 0.8;
      for (let i = 0; i < n * 2; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / n,
          r = i % 2 ? q : 1;
        g.lineTo(Math.cos(a) * w * r, Math.sin(a) * h * r);
      }
      g.closePath();
      break;
    }
    case 'bubble': {
      const b = h * 0.62,
        r = Math.min(w, h) * 0.38;
      g.moveTo(-w + r, -h);
      g.arcTo(w, -h, w, b, r);
      g.arcTo(w, b, -w, b, r);
      g.lineTo(-w * 0.2, b);
      g.lineTo(-w * 0.62, h);
      g.lineTo(-w * 0.55, b);
      g.arcTo(-w, b, -w, -h, r);
      g.arcTo(-w, -h, w, -h, r);
      g.closePath();
      break;
    }
    case 'underline': {
      const k = h;
      g.moveTo(-w, k * 0.35);
      g.quadraticCurveTo(-w * 0.1, -k * 1.25, w, -k * 0.35);
      g.quadraticCurveTo(w * 0.1, -k * 0.35, -w * 0.72, k);
      g.quadraticCurveTo(-w * 0.5, k * 0.2, -w, k * 0.35);
      g.closePath();
      break;
    }
    case 'cross': {
      const t = Math.min(w, h) * 0.3;
      for (const s of [1, -1]) {
        const a = Math.atan2(h * s, w),
          nx = -Math.sin(a) * t,
          ny = Math.cos(a) * t,
          ex = w - Math.abs(nx),
          ey = (h - Math.abs(ny)) * s;
        g.moveTo(-ex + nx, -ey + ny);
        g.lineTo(ex + nx * 0.8, ey + ny * 0.8);
        g.lineTo(ex - nx * 0.8, ey - ny * 0.8);
        g.lineTo(-ex - nx, -ey - ny);
        g.closePath();
      }
      break;
    }
    case 'receipt': {
      // paper torn off a roll: small teeth at the top and at the bottom
      const n = Math.max(6, Math.round(l.w / 26)),
        t = Math.min(h * 0.2, (l.w / n) * 0.55);
      for (let i = 0; i <= n; i++) g.lineTo(-w + (l.w * i) / n, -h + (i % 2 ? 0 : t));
      for (let i = n; i >= 0; i--) g.lineTo(-w + (l.w * i) / n, h - (i % 2 ? 0 : t));
      g.closePath();
      break;
    }
    case 'country':
      countryPath(g, l);
      break;
  }
}
// Five stars with some of them filled. Halves are possible.
function drawStars(g, l, none) {
  const n = 5,
    s = Math.min(l.w / (n + 0.12 * (n - 1)), l.h),
    gap = (l.w - s * n) / (n - 1),
    one = i => {
      g.beginPath();
      const x = -l.w / 2 + s / 2 + i * (s + gap);
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + (k * Math.PI) / 5,
          r = (s / 2) * (k % 2 ? 0.47 : 1);
        g.lineTo(x + Math.cos(a) * r, s * 0.045 + Math.sin(a) * r);
      }
      g.closePath();
      return x;
    };
  g.lineJoin = 'round';
  const line = l.stroke * 2 + s * 0.06;
  for (let i = 0; i < n; i++) {
    one(i);
    g.strokeStyle = l.edge;
    g.lineWidth = line;
    if (l.stroke) g.stroke();
  }
  none();
  for (let i = 0; i < n; i++) {
    const x = one(i),
      full = clamp((l.n ?? 5) - i);
    for (const [c, on] of [
      [l.off || '#8b8d94', 1],
      [l.color, full],
    ]) {
      if (!on) continue;
      g.save();
      if (on < 1) {
        const half = new Path2D();
        half.rect(x - s, -s, s, s * 2);
        g.clip(half);
      }
      one(i);
      g.fillStyle = g.strokeStyle = c;
      g.lineWidth = s * 0.06;
      g.fill();
      g.stroke();
      g.restore();
    }
  }
}
function drawShape(g, l, S, none) {
  if (lineLike(l)) {
    const q = arrowGeo(l),
      t = l.t,
      P = u => {
        const v = 1 - u;
        return [v * v * q.x1 + 2 * v * u * q.mx + u * u * q.x2, v * v * q.y1 + 2 * v * u * q.my + u * u * q.y2];
      },
      arrow = l.shape === 'arrow',
      hd = t * 2.7,
      cut = arrow ? 1 - Math.min(0.6, (hd * 0.86) / q.len) : 1,
      up = [],
      dn = [];
    for (let i = 0; i <= 28; i++) {
      const u = (i / 28) * cut,
        [x, y] = P(u),
        [x1, y1] = P(Math.min(1, u + 0.01)),
        [x0, y0] = P(Math.max(0, u - 0.01)),
        a = Math.atan2(y1 - y0, x1 - x0),
        w = arrow ? t * (0.2 + (0.34 * u) / cut) : t / 2;
      up.push([x - Math.sin(a) * w, y + Math.cos(a) * w]);
      dn.push([x + Math.sin(a) * w, y - Math.cos(a) * w]);
    }
    g.beginPath();
    for (const p of up) g.lineTo(...p);
    if (arrow) {
      const [cx, cy] = P(cut),
        a = Math.atan2(q.y2 - cy, q.x2 - cx),
        s = hd * 0.66;
      g.lineTo(cx - Math.sin(a) * s - Math.cos(a) * hd * 0.12, cy + Math.cos(a) * s - Math.sin(a) * hd * 0.12);
      g.lineTo(q.x2, q.y2);
      g.lineTo(cx + Math.sin(a) * s - Math.cos(a) * hd * 0.12, cy - Math.cos(a) * s - Math.sin(a) * hd * 0.12);
    }
    for (const p of dn.reverse()) g.lineTo(...p);
    g.closePath();
    g.lineJoin = 'round';
    g.lineCap = 'round';
    if (l.stroke) {
      g.strokeStyle = l.edge;
      g.lineWidth = l.stroke * 2;
      g.stroke();
      none();
    }
    g.fillStyle = l.color;
    g.fill();
    none();
    g.strokeStyle = l.color;
    g.lineWidth = Math.min(4, t * 0.2);
    g.stroke();
    return;
  }
  if (l.shape === 'ring') {
    const t = l.t || 12;
    g.beginPath();
    g.ellipse(0, 0, Math.max(1, l.w / 2 - t / 2), Math.max(1, l.h / 2 - t / 2), 0, 0, 7);
    if (l.stroke) {
      g.strokeStyle = l.edge;
      g.lineWidth = t + l.stroke * 2;
      g.stroke();
      none();
    }
    g.strokeStyle = l.color;
    g.lineWidth = t;
    g.stroke();
    return;
  }
  if (l.shape === 'stars') return drawStars(g, l, none);
  if (l.shape === 'ban' || l.shape === 'lens') {
    // drawn with one thick pen, first a little wider for the outline
    const ban = l.shape === 'ban',
      t = l.t || 12,
      r = Math.max(1, (Math.min(l.w, l.h) - t) / 2) * (ban ? 1 : 0.68),
      c = ban ? 0 : -Math.min(l.w, l.h) * 0.13;
    g.beginPath();
    g.arc(c, c, r, 0, 7);
    if (ban) {
      g.moveTo(-r * 0.7071, -r * 0.7071);
      g.lineTo(r * 0.7071, r * 0.7071);
    } else {
      const e = Math.min(l.w, l.h) / 2 - t * 0.6;
      g.moveTo(c + r * 0.7071, c + r * 0.7071);
      g.lineTo(e, e);
    }
    g.lineCap = ban ? 'butt' : 'round';
    if (l.stroke) {
      g.strokeStyle = l.edge;
      g.lineWidth = t + l.stroke * 2;
      g.stroke();
      none();
    }
    g.strokeStyle = l.color;
    g.lineWidth = t;
    g.stroke();
    return;
  }
  shapePath(g, l);
  g.lineJoin = 'round';
  if (l.stroke) {
    g.strokeStyle = l.edge;
    g.lineWidth = l.stroke * 2;
    g.stroke();
    none();
  }
  if (l.fill === 'flag' && l.shape === 'country') {
    const im = flagImg(l.code);
    g.fillStyle = '#d8d8dc';
    g.fill();
    none();
    if (im) {
      g.save();
      g.clip();
      const iw = im.width || 640,
        ih = im.height || 480,
        k = Math.max(l.w / iw, l.h / ih);
      g.drawImage(im, (-iw * k) / 2, (-ih * k) / 2, iw * k, ih * k);
      g.restore();
    }
  } else {
    g.fillStyle = l.color;
    g.fill();
  }
  if (l.shape === 'receipt') {
    // the shop's print: too small to read, like on a real receipt from a step away
    none();
    const ink = mixHex(l.color, '#000000', 0.34),
      u = l.w / 100,
      bar = (x, y, w, q = 2.2) => g.fillRect(x * u, y, w * u, q * u);
    g.fillStyle = ink;
    const rows = [
        [34, 14],
        [22, 9],
        [40, 17],
        [28, 12],
        [36, 14],
      ],
      top = -l.h / 2 + 15 * u,
      gap = Math.min(9 * u, (l.h * 0.4) / rows.length);
    bar(-18, top - 1 * u, 36, 3.4);
    rows.forEach(([a, b], i) => {
      bar(-39, top + 9 * u + i * gap, a);
      bar(39 - b, top + 9 * u + i * gap, b);
    });
  }
}
// Countries. `names` holds one or more areas; a country and the areas joined to it are drawn as one shape.
let WORLD, worldData;
// The website keeps the map in a file of its own
async function loadWorld() {
  const src = $('bin-world').dataset.src;
  if (src) worldData = await (await fetch(src)).json();
}
function world() {
  if (WORLD) return WORLD;
  const t = worldData || bin('world'),
    {
      scale: [sx, sy],
      translate: [tx, ty],
    } = t.transform,
    arcs = t.arcs.map(a => {
      let x = 0,
        y = 0;
      return a.map(p => [(x += p[0]) * sx + tx, (y += p[1]) * sy + ty]);
    });
  const ring = r => {
    const o = [];
    for (const i of r) {
      const a = i < 0 ? [...arcs[~i]].reverse() : arcs[i];
      o.push(...(o.length ? a.slice(1) : a));
    }
    return o;
  };
  return (WORLD = t.objects.countries.geometries.map(g => ({
    name: g.properties.name,
    polys: (g.type === 'Polygon' ? [g.arcs] : g.arcs || []).map(p => p.map(ring)),
  })));
}
const geoCache = new Map(),
  mercator = y => (-Math.log(Math.tan(Math.PI / 4 + (clamp(y, -84, 84) * Math.PI) / 360)) * 180) / Math.PI;
// Areas you joined for a country once are joined for that country in the next videos too.
const savedAreas = () => {
  try {
    return JSON.parse(localStorage.getItem('fc6-areas')) || {};
  } catch {
    return {};
  }
};
const areasOf = code => savedAreas()[code] || [MAPNAMES[code]].filter(Boolean);
const keepAreas = (code, names) => {
  if (!code) return;
  const all = savedAreas();
  if (names.length > 1) all[code] = names;
  else delete all[code];
  localStorage.setItem('fc6-areas', JSON.stringify(all));
};
const namesOf = l => (l.names?.length ? l.names : [MAPNAMES[l.code]].filter(Boolean));
const boxOfRing = r => {
  let a = 1e9,
    b = 1e9,
    c = -1e9,
    d = -1e9;
  for (const [x, y] of r) {
    if (x < a) a = x;
    if (x > c) c = x;
    if (y < b) b = y;
    if (y > d) d = y;
  }
  return [a, b, c, d];
};
function countryGeo(names) {
  // outline in map units; far-away islands are left out
  const key = names.join('|');
  if (geoCache.has(key)) return geoCache.get(key);
  const cs = world().filter(x => names.includes(x.name));
  if (!cs.length) {
    geoCache.set(key, null);
    return null;
  }
  const ar = b => (b[2] - b[0]) * (b[3] - b[1]),
    all = cs.flatMap(c =>
      c.polys.map(p => {
        const q = p.map(r => r.map(z => [z[0], mercator(z[1])]));
        return { p: q, b: boxOfRing(q[0]) };
      }),
    ),
    main = all.reduce((m, x) => (ar(x.b) > ar(m.b) ? x : m)),
    size = Math.max(main.b[2] - main.b[0], main.b[3] - main.b[1]);
  const kept = all.filter(
      x =>
        x === main ||
        (ar(x.b) > ar(main.b) * 0.0015 &&
          x.b[0] > main.b[0] - size * 0.8 &&
          x.b[2] < main.b[2] + size * 0.8 &&
          x.b[1] > main.b[1] - size * 0.8 &&
          x.b[3] < main.b[3] + size * 0.8),
    ),
    B = kept.reduce(
      (b, x) => [Math.min(b[0], x.b[0]), Math.min(b[1], x.b[1]), Math.max(b[2], x.b[2]), Math.max(b[3], x.b[3])],
      [1e9, 1e9, -1e9, -1e9],
    ),
    R = { B, w: B[2] - B[0], h: B[3] - B[1], main: main.b, rings: kept.flatMap(x => x.p) }; // main: the box without the islands
  R.ratio = R.w / R.h;
  geoCache.set(key, R);
  return R;
}
function ringPath(g, rings, X, Y) {
  for (const r of rings) {
    let prev = null,
      start = true;
    for (const q of r) {
      if (prev !== null && Math.abs(q[0] - prev) > 180) start = true;
      start ? g.moveTo(X(q[0]), Y(q[1])) : g.lineTo(X(q[0]), Y(q[1]));
      start = false;
      prev = q[0];
    }
    g.closePath();
  }
}
function countryPath(g, l) {
  const c = countryGeo(namesOf(l));
  if (!c) {
    g.rect(-l.w / 2, -l.h / 2, l.w, l.h);
    return;
  }
  ringPath(
    g,
    c.rings,
    x => ((x - c.B[0]) / c.w - 0.5) * l.w,
    y => ((y - c.B[1]) / c.h - 0.5) * l.h,
  );
}
let worldProj;
function drawMap(g, l, S, scene) {
  // the box of the layer is the highlighted country; the rest of the map follows it
  const names = namesOf(l),
    c = countryGeo(names);
  if (!c || !scene) return;
  const k = l.w / c.w,
    X = x => (x - c.B[0]) * k - l.w / 2,
    Y = y => (y - c.B[1]) * k - (c.h * k) / 2;
  worldProj ||= world()
    .map(w => ({ name: w.name, rings: w.polys.flatMap(p => p.map(r => r.map(z => [z[0], mercator(z[1])]))) }))
    .map(w => ({ ...w, b: w.rings.map(boxOfRing) }));
  g.save();
  g.setTransform(S, 0, 0, S, 0, 0);
  g.fillStyle = l.sea;
  g.fillRect(0, 0, scene.w, scene.h);
  g.restore();
  g.lineJoin = 'round';
  const L = -l.x,
    T = -l.y,
    R = scene.w - l.x,
    B = scene.h - l.y;
  g.fillStyle = l.land;
  g.strokeStyle = l.line;
  g.lineWidth = 1.8;
  for (const w of worldProj) {
    if (names.includes(w.name)) continue;
    const vis = w.rings.filter((_, i) => {
      const b = w.b[i];
      return X(b[2]) > L && X(b[0]) < R && Y(b[3]) > T && Y(b[1]) < B;
    });
    if (!vis.length) continue;
    g.beginPath();
    ringPath(g, vis, X, Y);
    g.fill();
    g.stroke();
  }
  const shape = () => {
    g.beginPath();
    ringPath(g, c.rings, X, Y);
  };
  if (l.glow) {
    g.shadowColor = l.glowc || l.color;
    g.shadowBlur = l.glow * S;
  }
  shape();
  g.fillStyle = l.color;
  g.fill();
  if (l.glow) g.fill();
  g.shadowColor = 'transparent';
  g.shadowBlur = 0;
  if (l.fill === 'flag') {
    const im = flagImg(l.code);
    if (im) {
      g.save();
      shape();
      g.clip();
      const iw = im.width || 640,
        ih = im.height || 480,
        hh = c.h * k,
        z = Math.max(l.w / iw, hh / ih);
      g.drawImage(im, (-iw * z) / 2, (-ih * z) / 2, iw * z, ih * z);
      g.restore();
    }
  }
  const border = () => {
    if (!l.stroke) return;
    shape();
    g.strokeStyle = l.edge || '#fff';
    g.lineWidth = l.stroke;
    g.stroke();
  };
  border();
  const start = l.from && l.from !== l.code && countryGeo(areasOf(l.from));
  if (start) drawWay(g, l, start, c, X, Y, S);
}
// The journey on a map: the first country in its own flag, and a dashed line from there to the pin
function drawWay(g, l, from, to, X, Y, S) {
  const path = () => {
      g.beginPath();
      ringPath(g, from.rings, X, Y);
    },
    im = l.fill === 'flag' && flagImg(l.from),
    mid = c => [X((c.main[0] + c.main[2]) / 2), Y((c.main[1] + c.main[3]) / 2)],
    [x0, y0] = mid(from),
    [x1, y1] = mid(to),
    n = Math.hypot(x1 - x0, y1 - y0);
  path();
  g.fillStyle = l.color;
  g.fill();
  if (im) {
    const w = (from.main[2] - from.main[0]) * (X(1) - X(0)),
      h_ = (from.main[3] - from.main[1]) * (Y(1) - Y(0)),
      iw = im.width || 640,
      ih = im.height || 480,
      z = Math.max(w / iw, h_ / ih);
    g.save();
    path();
    g.clip();
    g.drawImage(im, x0 - (iw * z) / 2, y0 - (ih * z) / 2, iw * z, ih * z);
    g.restore();
  }
  path();
  g.strokeStyle = l.edge || '#fff';
  g.lineWidth = l.stroke || 2;
  g.stroke();
  const cx = (x0 + x1) / 2 + ((y1 - y0) / n) * n * 0.2 * (x1 < x0 ? -1 : 1),
    cy = (y0 + y1) / 2 - (Math.abs(x1 - x0) / n) * n * 0.24,
    line = () => {
      g.beginPath();
      g.moveTo(x0, y0);
      g.quadraticCurveTo(cx, cy, x1, y1 - 8);
    };
  g.save();
  g.lineCap = 'round';
  g.shadowColor = '#0009';
  g.shadowBlur = 10 * S;
  g.setLineDash([24, 20]);
  line();
  g.strokeStyle = '#ffffff';
  g.lineWidth = 17;
  g.stroke();
  g.shadowColor = 'transparent';
  line();
  g.strokeStyle = l.way || '#ff1f2d';
  g.lineWidth = 9;
  g.stroke();
  g.setLineDash([]);
  // the start is a dot, the end is a pin
  const ball = (x, y, r, out, inn) => {
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fillStyle = out;
    g.fill();
    g.beginPath();
    g.arc(x, y, r * 0.55, 0, 7);
    g.fillStyle = inn;
    g.fill();
  };
  ball(x0, y0, 17, '#ffffff', l.way || '#ff1f2d');
  const R = 34,
    top = y1 - R * 2.15;
  g.shadowColor = '#000a';
  g.shadowBlur = 14 * S;
  g.shadowOffsetY = 5 * S;
  g.beginPath();
  g.moveTo(x1, y1);
  g.bezierCurveTo(x1 - R * 0.35, y1 - R * 0.8, x1 - R, y1 - R * 1.2, x1 - R, top);
  g.arc(x1, top, R, Math.PI, 0);
  g.bezierCurveTo(x1 + R, y1 - R * 1.2, x1 + R * 0.35, y1 - R * 0.8, x1, y1);
  g.closePath();
  g.fillStyle = l.way || '#ff1f2d';
  g.fill();
  g.shadowColor = 'transparent';
  g.lineWidth = 5;
  g.strokeStyle = '#ffffff';
  g.stroke();
  g.beginPath();
  g.arc(x1, top, R * 0.4, 0, 7);
  g.fillStyle = '#ffffff';
  g.fill();
  g.restore();
}
function render(c, doc, skip) {
  // skip: draw only part of the stack, used by the checks
  const g = c.getContext('2d'),
    S = c.width / doc.w,
    scene = { c, w: doc.w, h: doc.h };
  g.setTransform(S, 0, 0, S, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#121315';
  g.fillRect(0, 0, doc.w, doc.h);
  doc.layers.forEach((l, i) => {
    if (!skip || skip(l, i)) paint(g, l, S, scene);
  });
  return c;
}
const picture = (doc, width) => render(mk(width, (width * doc.h) / doc.w), doc);
