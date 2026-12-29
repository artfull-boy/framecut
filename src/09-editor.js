// The canvas: drawing, selecting, moving, resizing, turning, cropping and brushing.
const overlay = $('overlay'),
  o = overlay.getContext('2d');
let zoom = 1,
  brush = '',
  radius = 26,
  poly = [],
  drag = null,
  guides = [],
  stampOn = localStorage.getItem('fc5-stamp') === '1',
  alignScope = 'selection';
const group = () =>
  [...new Set([selected(), ...extras.map(id => layers().find(l => l.id === id))])].filter(l => l && !l.lock && !l.hide);
function choose(id) {
  closeInline();
  sel = id;
  extras = [];
  brush = '';
  poly = [];
  ui();
}
function toggle(l) {
  if (l.lock || l.hide) return tell('Unlock and show the layer before selecting it.');
  let g = group();
  if (g.includes(l)) {
    if (g.length === 1) return;
    g = g.filter(x => x !== l);
  } else g.push(l);
  sel = g.pop().id;
  extras = g.map(x => x.id);
  brush = '';
  ui();
}

let raf = 0;
const draw = () => {
  if (raf) return;
  raf = requestAnimationFrame(() => {
    raf = 0;
    drawNow();
  });
};
let miniT = 0;
function drawNow() {
  if (view !== 'edit' || !doc()) return;
  render($('art'), doc());
  outline();
  clearTimeout(miniT);
  miniT = setTimeout(mini, drag ? 300 : 120);
}
redraw = () => {
  if (view === 'edit') {
    draw();
  } else if (view === 'start') cards();
  else if (view === 'check') drawFeed();
};
function outline() {
  const d = doc(),
    s = overlay.width / d.w,
    u = d.w / Math.max(1, overlay.clientWidth || d.w);
  o.setTransform(1, 0, 0, 1, 0, 0);
  o.clearRect(0, 0, overlay.width, overlay.height);
  o.setTransform(s, 0, 0, s, 0, 0);
  if (stampOn && d.w > d.h) {
    o.fillStyle = 'rgba(0,0,0,.72)';
    o.beginPath();
    o.roundRect(STAMP.x, STAMP.y, STAMP.w, STAMP.h, 20);
    o.fill();
    o.fillStyle = '#fff';
    o.font = '600 74px Inter';
    o.textAlign = 'center';
    o.textBaseline = 'middle';
    o.fillText('12:47', STAMP.x + STAMP.w / 2, STAMP.y + STAMP.h / 2 + 4);
  }
  if (brush === 'polygon') {
    o.beginPath();
    for (const p of poly) o.lineTo(...p);
    o.fillStyle = '#fb475552';
    o.fill();
    o.strokeStyle = '#fff';
    o.lineWidth = 2 * u;
    o.stroke();
    o.fillStyle = '#c1fa65';
    for (const [x, y] of poly) o.fillRect(x - 5 * u, y - 5 * u, 10 * u, 10 * u);
    return;
  }
  if (brush) return;
  o.strokeStyle = '#c1fa65';
  o.lineWidth = 2 * u;
  for (const [ax, v] of guides) {
    o.beginPath();
    ax ? (o.moveTo(0, v), o.lineTo(d.w, v)) : (o.moveTo(v, 0), o.lineTo(v, d.h));
    o.stroke();
  }
  const g = group(),
    l = selected();
  if (g.length > 1) {
    for (const a of g) {
      const r = rectOf(a);
      o.strokeRect(r.x, r.y, r.w, r.h);
    }
    return;
  }
  if (!l || l.hide) return;
  const box = (x, y) => {
      o.fillStyle = '#fff';
      o.fillRect(x - 6 * u, y - 6 * u, 12 * u, 12 * u);
      o.strokeRect(x - 6 * u, y - 6 * u, 12 * u, 12 * u);
    },
    dot = (x, y) => {
      o.fillStyle = '#fff';
      o.beginPath();
      o.arc(x, y, 6.5 * u, 0, 7);
      o.fill();
      o.stroke();
    };
  if (l.lock) {
    if (l.role === 'bg') return;
    const r = rectOf(l);
    o.setLineDash([7 * u, 6 * u]);
    o.strokeRect(r.x, r.y, r.w, r.h);
    o.setLineDash([]);
    return;
  }
  if (lineLike(l)) {
    const q = arrowGeo(l);
    o.save();
    o.translate(l.x, l.y);
    dot(q.x1, q.y1);
    dot(q.x2, q.y2);
    if (l.shape === 'arrow') dot((q.x1 + 2 * q.mx + q.x2) / 4, (q.y1 + 2 * q.my + q.y2) / 4);
    o.restore();
    return;
  }
  const f = frameOf(l);
  o.save();
  o.translate(f.x, f.y);
  o.rotate((f.r * Math.PI) / 180);
  o.strokeRect(-f.w / 2, -f.h / 2, f.w, f.h);
  for (const a of [-1, 1]) for (const b of [-1, 1]) box((a * f.w) / 2, (b * f.h) / 2);
  if (sides(l))
    for (const [a, b] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ]) {
      o.fillStyle = '#fff';
      const w = a ? 6 : 20,
        q = a ? 20 : 6;
      o.beginPath();
      o.roundRect((a * f.w) / 2 - (w / 2) * u, (b * f.h) / 2 - (q / 2) * u, w * u, q * u, 3 * u);
      o.fill();
      o.stroke();
    }
  if (l.kind !== 'map') {
    const up = f.y - f.h / 2 < 40 * u ? 1 : -1;
    o.beginPath();
    o.moveTo(0, (up * f.h) / 2);
    o.lineTo(0, up * (f.h / 2 + 26 * u));
    o.stroke();
    dot(0, up * (f.h / 2 + 26 * u));
  }
  o.restore();
}
const sides = l =>
  (l.kind === 'image' && !l.mask && l.role !== 'bg') ||
  l.kind === 'patch' ||
  l.kind === 'fill' ||
  l.kind === 'shade' ||
  (l.kind === 'shape' && !lineLike(l) && l.shape !== 'country');

const point = e => {
    const b = overlay.getBoundingClientRect(),
      d = doc();
    return [((e.clientX - b.left) * d.w) / b.width, ((e.clientY - b.top) * d.h) / b.height];
  },
  unit = () => doc().w / overlay.getBoundingClientRect().width;
const local = (l, [x, y]) => {
  const a = (-(l.r || 0) * Math.PI) / 180;
  return [(x - l.x) * Math.cos(a) - (y - l.y) * Math.sin(a), (x - l.x) * Math.sin(a) + (y - l.y) * Math.cos(a)];
};
function inside(l, p) {
  if (lineLike(l)) {
    const q = arrowGeo(l);
    for (let i = 0; i <= 24; i++) {
      const u = i / 24,
        v = 1 - u;
      if (
        Math.hypot(
          v * v * q.x1 + 2 * v * u * q.mx + u * u * q.x2 + l.x - p[0],
          v * v * q.y1 + 2 * v * u * q.my + u * u * q.y2 + l.y - p[1],
        ) < Math.max(14, l.t * 1.1)
      )
        return true;
    }
    return false;
  }
  let [x, y] = local(l, p);
  if (l.flip) x = -x;
  if (Math.abs(x) > l.w / 2 || Math.abs(y) > l.h / 2) return false;
  if (l.kind === 'shape' && l.shape === 'ring') {
    const a = x / (l.w / 2),
      b = y / (l.h / 2),
      r = Math.hypot(a, b);
    return r <= 1 && r > 1 - ((l.t * 2 + 14) / Math.min(l.w, l.h)) * 2;
  }
  if (l.mask) {
    const m = pic(l.mask);
    if (!m) return true;
    const px = (m.hit ??= m.canvas.getContext('2d', { willReadFrequently: true }));
    return (
      px.getImageData(
        clamp(Math.floor((x / l.w + 0.5) * m.w), 0, m.w - 1),
        clamp(Math.floor((y / l.h + 0.5) * m.h), 0, m.h - 1),
        1,
        1,
      ).data[3] > 24
    );
  }
  return true;
}
const hit = p => layers().findLast(l => !l.hide && !l.lock && inside(l, p));
function snap9(g, off) {
  // line up with the canvas and with other layers
  guides = [];
  if (off || !g.length) return;
  const d = doc(),
    bs = g.map(bounds),
    b = [
      Math.min(...bs.map(a => a[0])),
      0,
      Math.max(...bs.map(a => a[2])),
      Math.min(...bs.map(a => a[3])),
      0,
      Math.max(...bs.map(a => a[5])),
    ];
  b[1] = (b[0] + b[2]) / 2;
  b[4] = (b[3] + b[5]) / 2;
  const dest = [
    [0, d.w / 2, d.w, 0, d.h / 2, d.h],
    ...layers()
      .filter(l => !l.hide && !g.includes(l) && !isStage(l))
      .map(bounds),
  ];
  for (const j of [0, 3]) {
    let best = 7,
      line;
    for (const q of dest)
      for (let i = j; i < j + 3; i++)
        for (let k = j; k < j + 3; k++) {
          const e = q[k] - b[i];
          if (Math.abs(e) < Math.abs(best)) {
            best = e;
            line = q[k];
          }
        }
    if (line !== undefined) {
      for (const a of g) a[j ? 'y' : 'x'] += best;
      guides.push([j, line]);
    }
  }
}
function handleAt(l, p) {
  if (!l || l.lock || l.hide || brush || group().length !== 1) return '';
  const u = unit(),
    t = 13 * u;
  if (lineLike(l)) {
    const q = arrowGeo(l),
      [x, y] = [p[0] - l.x, p[1] - l.y];
    if (Math.hypot(x - q.x2, y - q.y2) < t) return 'end';
    if (Math.hypot(x - q.x1, y - q.y1) < t) return 'begin';
    if (l.shape === 'arrow' && Math.hypot(x - (q.x1 + 2 * q.mx + q.x2) / 4, y - (q.y1 + 2 * q.my + q.y2) / 4) < t) return 'bend';
    return '';
  }
  const f = frameOf(l),
    [x, y] = local(f, p),
    up = f.y - f.h / 2 < 40 * u ? 1 : -1;
  if (l.kind !== 'map' && Math.hypot(x, y - up * (f.h / 2 + 26 * u)) < t) return 'turn';
  const nx = Math.abs(Math.abs(x) - f.w / 2) < t,
    ny = Math.abs(Math.abs(y) - f.h / 2) < t;
  if (nx && ny) return 'size';
  if (sides(l)) {
    if (nx && Math.abs(y) < Math.max(16 * u, f.h / 2 - 18 * u)) return x < 0 ? 'left' : 'right';
    if (ny && Math.abs(x) < Math.max(16 * u, f.w / 2 - 18 * u)) return y < 0 ? 'top' : 'bottom';
  }
  return '';
}
function resize(l, s, k) {
  // from the state it had when the drag began
  if (l.kind === 'text') {
    Object.assign(l, { fs: s.fs, mw: s.mw, mh: s.mh, w: s.w, h: s.h });
    scaleText(l, k);
  } else {
    l.w = s.w * k;
    l.h = s.h * k;
    if (s.t && l.shape !== 'ring') l.t = s.t * k;
    if (l.shape === 'ring') l.t = Math.max(4, s.t * Math.sqrt(k));
    if (l.kind === 'emoji' || l.kind === 'shape' || l.kind === 'image') {
    }
  }
}
function pullSide(l, s, side, p) {
  // crop a picture, stretch a shape
  const [x, y] = local(s, p),
    a = ((s.r || 0) * Math.PI) / 180,
    hz = side === 'left' || side === 'right',
    sg = side === 'left' || side === 'top' ? -1 : 1,
    full = hz ? s.w : s.h,
    to = clamp(sg * (hz ? x : y) + full / 2, 16, 5000),
    dlt = to - full,
    mvx = hz ? (sg * dlt) / 2 : 0,
    mvy = hz ? 0 : (sg * dlt) / 2;
  if (l.kind === 'image') {
    const c = s.crop || [0, 0, 1, 1],
      i = hz ? 0 : 1,
      k = c[i + 2] / full,
      flip = hz && l.flip ? -1 : 1,
      atStart = sg * flip < 0,
      room = (atStart ? c[i] : 1 - c[i] - c[i + 2]) / k,
      grow = Math.min(dlt, room),
      n = full + grow,
      mv = (sg * grow) / 2,
      crop = [...c];
    crop[i + 2] = n * k;
    if (atStart) crop[i] = c[i] - grow * k;
    l.crop = crop;
    l[hz ? 'w' : 'h'] = n;
    l.x = s.x + (hz ? mv * Math.cos(a) : -mv * Math.sin(a));
    l.y = s.y + (hz ? mv * Math.sin(a) : mv * Math.cos(a));
    return;
  }
  l[hz ? 'w' : 'h'] = to;
  l.x = s.x + mvx * Math.cos(a) - mvy * Math.sin(a);
  l.y = s.y + mvx * Math.sin(a) + mvy * Math.cos(a);
}
overlay.onpointerdown = e => {
  if (busy || drag || !doc() || e.button) return;
  closeInline();
  overlay.focus({ preventScroll: true });
  const p = point(e);
  if (brush === 'polygon') {
    poly.push(p);
    outline();
    return;
  }
  let l = selected();
  if (brush) {
    overlay.setPointerCapture(e.pointerId);
    const a = pic(l.src),
      m = mk(a.w, a.h),
      g = m.getContext('2d');
    l.mask ? g.drawImage(pic(l.mask).canvas, 0, 0, a.w, a.h) : g.fillRect(0, 0, a.w, a.h);
    const id = addPic(m, { isMask: true, live: true, rev: 0 });
    drag = { l, m, g, id, last: null };
    l.mask = id;
    dab(p);
    return;
  }
  const mode = handleAt(l, p);
  if (!mode) {
    const t = hit(p);
    if (e.shiftKey || e.ctrlKey || e.metaKey || multi) {
      if (t) toggle(t);
      return;
    }
    if (!t) {
      const bg = layers().findLast(x => x.role === 'bg' && !x.hide && inside(x, p));
      if (sel !== (bg?.id || null) || extras.length) choose(bg?.id || null);
      return;
    }
    if (!group().includes(t) || group().length < 2) {
      if (sel !== t.id || extras.length) choose(t.id);
    }
    l = selected();
  }
  overlay.setPointerCapture(e.pointerId);
  drag = {
    mode: mode || 'move',
    l,
    p,
    s: JSON.parse(JSON.stringify(l)),
    f: { ...frameOf(l) },
    starts: group().map(a => [a, a.x, a.y]),
  };
};
const CURSORS = {
  size: 'nwse-resize',
  turn: 'grab',
  left: 'ew-resize',
  right: 'ew-resize',
  top: 'ns-resize',
  bottom: 'ns-resize',
  end: 'crosshair',
  begin: 'crosshair',
  bend: 'crosshair',
};
overlay.onpointermove = e => {
  if (!doc()) return;
  const p = point(e);
  if (brush === 'polygon') return;
  if (brush) {
    if (drag) dab(p);
    outline();
    const u = unit();
    o.beginPath();
    o.arc(...p, radius, 0, 7);
    o.strokeStyle = '#000';
    o.lineWidth = 3.5 * u;
    o.stroke();
    o.strokeStyle = '#fff';
    o.lineWidth = 1.8 * u;
    o.stroke();
    return;
  }
  if (!drag) {
    const m = handleAt(selected(), p);
    overlay.style.cursor = CURSORS[m] || (hit(p) ? 'move' : 'default');
    return;
  }
  if (!drag.moved) {
    if (Math.hypot(p[0] - drag.p[0], p[1] - drag.p[1]) < 3 * unit()) return;
    drag.moved = true;
  }
  const { l, s, f, mode } = drag;
  if (mode === 'move') {
    for (const [a, x, y] of drag.starts) {
      a.x = x + p[0] - drag.p[0];
      a.y = y + p[1] - drag.p[1];
    }
    if (e.shiftKey) {
      const dx = Math.abs(p[0] - drag.p[0]) > Math.abs(p[1] - drag.p[1]);
      for (const [a, x, y] of drag.starts) dx ? (a.y = y) : (a.x = x);
    }
    snap9(group(), e.altKey);
  } else if (mode === 'size') {
    const k = Math.max(
      16 / Math.max(f.w, f.h),
      Math.hypot(p[0] - f.x, p[1] - f.y) / Math.max(1, Math.hypot(drag.p[0] - f.x, drag.p[1] - f.y)),
    );
    resize(l, s, k);
    l.x = f.x + (s.x - f.x) * k;
    l.y = f.y + (s.y - f.y) * k;
  } else if (mode === 'turn') {
    const up = f.y - f.h / 2 < 40 * unit() ? -90 : 90;
    let a = (Math.atan2(p[1] - f.y, p[0] - f.x) * 180) / Math.PI + up;
    a = ((a + 540) % 360) - 180;
    if (e.shiftKey) a = Math.round(a / 15) * 15;
    else if (Math.abs(a) < 2) a = 0;
    const t = ((a - (s.r || 0)) * Math.PI) / 180,
      dx = s.x - f.x,
      dy = s.y - f.y;
    l.r = Math.round(a * 10) / 10;
    l.x = f.x + dx * Math.cos(t) - dy * Math.sin(t);
    l.y = f.y + dx * Math.sin(t) + dy * Math.cos(t);
  } else if (mode === 'end' || mode === 'begin' || mode === 'bend') {
    const pt = [...s.pts],
      x = p[0] - s.x,
      y = p[1] - s.y;
    l.x = s.x;
    l.y = s.y;
    if (mode === 'end') {
      pt[2] = x;
      pt[3] = y;
    } else if (mode === 'begin') {
      pt[0] = x;
      pt[1] = y;
    } else {
      const dx = pt[2] - pt[0],
        dy = pt[3] - pt[1],
        n = Math.hypot(dx, dy) || 1;
      l.bend = clamp((((x - (pt[0] + pt[2]) / 2) * -dy + (y - (pt[1] + pt[3]) / 2) * dx) / n / n) * 2, -1.2, 1.2);
    }
    l.pts = pt;
    fitArrow(l);
  } else pullSide(l, s, mode, p);
  draw();
};
overlay.onlostpointercapture = () => {
  if (!drag) return;
  const d = drag;
  drag = null;
  guides = [];
  if (d.m) {
    const m = pic(d.id);
    m.live = false;
    m.rev++;
    m.info = undefined;
    const src = d.l.src;
    for (const v of V) for (const l of v.doc.layers) if (l.src === src && l !== d.l && l.mask && l.mask === d.was) l.mask = d.id;
    pic(src).mask = d.id;
    touch();
    remember();
    keepPhoto(src);
    ui(true);
    return;
  }
  if (d.moved) {
    touch();
    remember();
    ui();
  } else draw();
};
function dab(p) {
  // brush on the canvas, as in V3
  const { l, m, g } = drag;
  let [x, y] = local(l, p);
  if (l.flip) x = -x;
  const [cu, cv, cw, ch] = l.crop || [0, 0, 1, 1],
    X = ((x / l.w + 0.5) * cw + cu) * m.width,
    Y = ((y / l.h + 0.5) * ch + cv) * m.height,
    r = (radius / l.w) * cw * m.width;
  g.globalCompositeOperation = brush === 'erase' ? 'destination-out' : 'source-over';
  g.lineCap = 'round';
  g.lineWidth = r * 2;
  g.strokeStyle = '#000';
  g.beginPath();
  g.moveTo(...(drag.last || [X, Y]));
  g.lineTo(X + 0.01, Y);
  g.stroke();
  drag.last = [X, Y];
  draw();
}
function finishPoly() {
  if (poly.length < 3) return tell('Click at least three points around the area to remove.');
  const l = selected(),
    a = pic(l.src),
    m = mk(a.w, a.h),
    g = m.getContext('2d'),
    [cu, cv, cw, ch] = l.crop || [0, 0, 1, 1];
  l.mask ? g.drawImage(pic(l.mask).canvas, 0, 0, a.w, a.h) : g.fillRect(0, 0, a.w, a.h);
  g.globalCompositeOperation = 'destination-out';
  g.beginPath();
  for (const q of poly) {
    let [x, y] = local(l, q);
    if (l.flip) x = -x;
    g.lineTo(((x / l.w + 0.5) * cw + cu) * a.w, ((y / l.h + 0.5) * ch + cv) * a.h);
  }
  g.fill();
  const id = addPic(m, { isMask: true, rev: 0 });
  poly = [];
  change(() => {
    l.mask = id;
    pic(l.src).mask = id;
  });
  keepPhoto(l.src);
}
overlay.ondblclick = e => {
  if (busy || brush || !doc()) return;
  const l = hit(point(e));
  if (l?.kind === 'text') {
    multi = false;
    choose(l.id);
    inlineEdit(l);
  } else if (l?.kind === 'image') {
    choose(l.id);
    replacePhoto(l);
  } else if (l?.kind === 'emoji') {
    choose(l.id);
    emojiPicker(l);
  } else if (l?.kind === 'flag') {
    choose(l.id);
    flagPicker(l);
  } else if (l?.kind === 'map' || l?.shape === 'country') {
    choose(l.id);
    mapDialog(l);
  }
};

// === edit text in place
let editing = null,
  closeInline = () => {};
function inlineEdit(l) {
  if (l.lock || l.hide) return;
  editing = l;
  const first = { a: l.a, b: l.b, x: l.x, y: l.y, fs: l.fs },
    f = $('inline'),
    r = $('wrap').getBoundingClientRect(),
    d = doc(),
    w = Math.min(420, innerWidth - 24),
    yy = r.y + (r.height * l.y) / d.h;
  f.style.width = w + 'px';
  f.style.left = clamp(r.x + (r.width * l.x) / d.w - w / 2, 10, innerWidth - w - 10) + 'px';
  f.style.top =
    clamp(
      yy > innerHeight / 2 ? yy - (r.height * l.h) / d.h / 2 - 230 : yy + (r.height * l.h) / d.h / 2 + 24,
      8,
      innerHeight - 235,
    ) + 'px';
  f.hidden = false;
  const a = $('mainText'),
    b = $('accentText');
  a.value = l.a;
  b.value = l.b;
  b.hidden = l.look === 'badge';
  a.rows = l.a.split('\n').length;
  b.rows = l.b.split('\n').length;
  a.oninput = b.oninput = () => {
    typed(l, 'a', a.value);
    typed(l, 'b', b.value);
    a.rows = a.value.split('\n').length;
    b.rows = b.value.split('\n').length;
    draw();
  };
  const finish = cancel => {
      if (!editing) return;
      editing = null;
      f.hidden = true;
      document.removeEventListener('pointerdown', away, true);
      if (cancel) retext(l, () => Object.assign(l, first));
      else {
        touch();
        remember();
      }
      ui();
    },
    away = e => {
      if (!f.contains(e.target)) finish();
    };
  closeInline = () => finish();
  document.addEventListener('pointerdown', away, true);
  f.onkeydown = e => {
    e.stopPropagation();
    if (e.isComposing) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      finish(true);
    } else if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      finish();
    }
  };
  on('doneText', () => finish());
  on('cancelText', () => finish(true));
  a.focus();
  a.select();
}
// Typing in a title also fills the words used by the other templates, as long as they were still the same.
function typed(l, k, val) {
  if (l[k] === val) return;
  const F = filled(),
    title = l.role === 'title' && oneLine(l.a) === oneLine(F.a) && oneLine(l.b) === oneLine(F.b),
    ep = l.role === 'ep' && k === 'a' && l.a === F.ep;
  retext(l, () => (l[k] = val));
  if (title) {
    P.a = l.parted ? oneLine(l.a) : l.a;
    P.b = l.parted ? oneLine(l.b) : l.b;
  }
  if (ep) P.ep = val;
  if (l.hi?.length) {
    const n = splitWords(l.a).length;
    l.hi = l.hi.filter(i => i < n);
  }
}

function fit() {
  const d = doc();
  if (!d || view !== 'edit') return;
  const k = $('desk'),
    w = Math.max(60, Math.min(k.clientWidth - (innerWidth < 900 ? 24 : 65), ((k.clientHeight - 24) * d.w) / d.h) * zoom),
    hh = (w * d.h) / d.w,
    dpr = Math.min(2, devicePixelRatio || 1);
  $('wrap').style.width = w + 'px';
  k.style.justifyContent = w > k.clientWidth ? 'start' : 'center';
  k.style.alignItems = hh > k.clientHeight ? 'start' : 'center';
  $('zoom').textContent = zoom === 1 ? 'Fit' : Math.round(zoom * 100) + '%';
  const W = Math.round(clamp(w * dpr, 320, 2560));
  for (const c of [$('art'), overlay])
    if (c.width !== W) {
      c.width = W;
      c.height = Math.round((W * d.h) / d.w);
    }
  drawNow();
}
new ResizeObserver(() => fit()).observe($('desk'));
on('fit', () => {
  zoom = 1;
  fit();
});
on('plus', () => {
  zoom = Math.min(4, zoom + 0.25);
  fit();
});
on('minus', () => {
  zoom = Math.max(0.5, zoom - 0.25);
  fit();
});
$('desk').addEventListener(
  'wheel',
  e => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    zoom = clamp(zoom * Math.exp(-e.deltaY / 400), 0.5, 4);
    fit();
  },
  { passive: false },
);
on('stampBtn', () => {
  stampOn = !stampOn;
  localStorage.setItem('fc5-stamp', stampOn ? '1' : '0');
  $('stampBtn').classList.toggle('active', stampOn);
  outline();
});
