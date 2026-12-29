// Finds the words in a picture. Looks for big flat shapes in white or a strong color, drawn with an even pen width and
// a sharp edge, which is what letters are. With `wide`, also darker colors, smaller letters, and black ones on something light.
// `maybe` then holds shapes that only count when they stand in line with letters. `turn` moves the borders between the colors,
// because a yellow that gets darker towards the bottom can lie on both sides of one.
function lettersOn(canvas, wide, turn = 0, skip = []) {
  const W = 480,
    H = Math.round((canvas.height / canvas.width) * W),
    c = mk(W, H),
    g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high';
  let from = canvas;
  while (from.width > W * 2) {
    const half = mk(from.width / 2, from.height / 2),
      q = half.getContext('2d');
    q.imageSmoothingQuality = 'high';
    q.drawImage(from, 0, 0, half.width, half.height);
    from = half;
  }
  g.drawImage(from, 0, 0, W, H);
  const px = g.getImageData(0, 0, W, H).data,
    N = W * H,
    kind = new Uint8Array(N), // 1 white, 2 to 13 a strong color, 14 black
    lab = new Float32Array(N * 3),
    lin = v => ((v /= 255) > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92),
    f = t => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  for (let i = 0; i < N; i++) {
    const R = px[i * 4],
      G = px[i * 4 + 1],
      B = px[i * 4 + 2],
      v = Math.max(R, G, B),
      d = v - Math.min(R, G, B),
      s = v ? (d / v) * 255 : 0;
    if (v > (wide ? 205 : 225) && s < (wide ? 48 : 40)) kind[i] = 1;
    else if (v > (wide ? 135 : 200) && s > (wide ? 140 : 150)) {
      const hue = 60 * (v === R ? (G - B) / d : v === G ? 2 + (B - R) / d : 4 + (R - G) / d);
      kind[i] = 2 + (Math.floor(((hue < 0 ? hue + 360 : hue) + turn) / 30) % 12);
    }
    if (wide && v < 72) kind[i] = 14;
    const r = lin(R),
      gr = lin(G),
      b = lin(B),
      x = f((0.4125 * r + 0.3576 * gr + 0.1804 * b) / 0.9505),
      y = f(0.2127 * r + 0.7152 * gr + 0.0722 * b),
      z = f((0.0193 * r + 0.1192 * gr + 0.9502 * b) / 1.089);
    lab[i * 3] = (116 * y - 16) * 2.55;
    lab[i * 3 + 1] = 500 * (x - y);
    lab[i * 3 + 2] = 200 * (y - z);
  }
  for (const q of skip)
    for (let y = Math.max(0, Math.floor(q.y * H)); y < Math.min(H, (q.y + q.h) * H); y++)
      for (let x = Math.max(0, Math.floor(q.x * W)); x < Math.min(W, (q.x + q.w) * W); x++) kind[y * W + x] = 0;
  const seen = new Uint8Array(N),
    todo = new Int32Array(N);
  const letters = [],
    maybe = [],
    low = wide ? 0.034 : 0.05,
    // black letters only count on something light
    boxed = (x0, x1, y0, y1) => {
      let on = 0,
        off = 0;
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const k = kind[y * W + x];
          if (k === 14) continue;
          if (k || px[(y * W + x) * 4 + 1] > 165) on++;
          else off++;
        }
      return on > off * 1.6;
    };
  for (let start = 0; start < N; start++) {
    if (!kind[start] || seen[start]) continue;
    let n = 1,
      x0 = W,
      x1 = 0,
      y0 = H,
      y1 = 0;
    todo[0] = start;
    seen[start] = 1;
    for (let k = 0; k < n; k++) {
      const p = todo[k],
        x = p % W,
        y = (p / W) | 0;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
      for (const q of [x && p - 1, x < W - 1 && p + 1, p - W, p + W])
        if (q > 0 && q < N && !seen[q] && kind[q] === kind[start]) {
          seen[q] = 1;
          todo[n++] = q;
        }
    }
    const w = x1 - x0 + 1,
      t = y1 - y0 + 1,
      fill = n / (w * t);
    if (n < (wide ? 34 : 90) || t < H * low || t > H * 0.6 || w > W * 0.85 || !x0 || !y0 || x1 === W - 1 || y1 === H - 1)
      continue;
    if (kind[start] === 14 && !boxed(Math.max(0, x0 - 4), Math.min(W - 1, x1 + 4), Math.max(0, y0 - 4), Math.min(H - 1, y1 + 4)))
      continue;
    const sure = fill <= 0.85 && fill >= 0.15 && isLetter(todo.subarray(0, n), x0, y0, w, t, lab, W, H, wide ? 44 : 30);
    if (!sure && !wide) continue;
    const rgb = [0, 0, 0];
    for (let k = 0; k < n; k++) for (let j = 0; j < 3; j++) rgb[j] += px[todo[k] * 4 + j] / n;
    (sure ? letters : maybe).push({ x: x0, y: y0, w, h: t, n, kind: kind[start], rgb, word: sure?.word, edge: sure?.edge ?? 99 });
  }
  return { letters, maybe, W, H, px };
}
// Does a photo already have a title on it? The share of the picture that letters cover, in percent.
const wordsOn = canvas => {
  const { letters, W, H } = lettersOn(canvas);
  return (letters.reduce((s, l) => s + l.n, 0) / (W * H)) * 100;
};
// The letters put together: first to lines, then to titles. Everything in parts of the picture, from 0 to 1.
function titlesOn(canvas, skip) {
  const { letters, maybe, W, H, px } = lettersOn(canvas, true, 15, skip),
    lines = [];
  for (const l of lettersOn(canvas, true, 0, skip).letters) {
    const twin = letters.findIndex(
      q => Math.min(q.x + q.w, l.x + l.w) - Math.max(q.x, l.x) > 0 && Math.min(q.y + q.h, l.y + l.h) - Math.max(q.y, l.y) > 0,
    );
    if (twin < 0) letters.push(l);
    else if (l.n > letters[twin].n * 1.3) letters[twin] = l;
  }
  for (const l of letters.sort((a, b) => b.h - a.h)) {
    const cy = l.y + l.h / 2,
      row = lines.find(
        r =>
          (l.kind === 14) === (r.kind === 14) &&
          cy > r.y - r.h * 0.12 &&
          cy < r.y + r.h * 1.12 &&
          l.h > r.h * 0.3 &&
          l.x < r.x + r.w + r.h * 1.1 &&
          l.x + l.w > r.x - r.h * 1.1,
      );
    if (!row) {
      lines.push({ ...l, letters: [l] });
      continue;
    }
    row.letters.push(l);
    const x = Math.min(row.x, l.x),
      y = Math.min(row.y, l.y);
    row.w = Math.max(row.x + row.w, l.x + l.w) - x;
    row.h = Math.max(row.y + row.h, l.y + l.h) - y;
    Object.assign(row, { x, y });
  }
  // letters that did not look like one alone, but stand in line with others
  for (let go = true; go;) {
    go = false;
    for (const l of [...maybe]) {
      const row = lines.find(
        r =>
          l.kind === r.kind &&
          Math.abs(l.y + l.h - r.y - r.h) < r.h * 0.22 &&
          l.h > r.h * 0.5 &&
          l.h < r.h * 1.3 &&
          l.w < r.h * 6 &&
          l.x < r.x + r.w + r.h * 0.6 &&
          l.x + l.w > r.x - r.h * 0.6,
      );
      if (!row) continue;
      maybe.splice(maybe.indexOf(l), 1);
      row.letters.push(l);
      const x = Math.min(row.x, l.x),
        y = Math.min(row.y, l.y);
      row.w = Math.max(row.x + row.w, l.x + l.w) - x;
      row.h = Math.max(row.y + row.h, l.y + l.h) - y;
      Object.assign(row, { x, y });
      go = true;
    }
  }
  // two halves of one line that found each other late, also with a word in between that was not seen
  for (let i = 0; i < lines.length; i++)
    for (let j = lines.length - 1; j > i; j--) {
      const a = lines[i],
        b = lines[j],
        over = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y),
        gap = Math.max(a.x, b.x) - Math.min(a.x + a.w, b.x + b.w),
        big = Math.max(a.h, b.h),
        twins =
          Math.abs(a.h - b.h) < big * 0.14 &&
          Math.abs(a.y + a.h - b.y - b.h) < big * 0.12 &&
          a.letters.length + b.letters.length > 4;
      if ((a.kind === 14) !== (b.kind === 14) || over < Math.min(a.h, b.h) * 0.55 || gap > big * (twins ? 5 : 1.1)) continue;
      const x = Math.min(a.x, b.x),
        y = Math.min(a.y, b.y);
      a.w = Math.max(a.x + a.w, b.x + b.w) - x;
      a.h = Math.max(a.y + a.h, b.y + b.h) - y;
      Object.assign(a, { x, y, letters: [...a.letters, ...b.letters] });
      lines.splice(j, 1);
    }
  // the usual color of some letters
  const inkOf = ls => {
    const by = {};
    for (const l of ls) (by[l.kind] ||= { n: 0, c: [0, 0, 0] }).n += l.n;
    const [kind] = Object.entries(by).sort((a, b) => b[1].n - a[1].n)[0];
    const c = [0, 0, 0];
    for (const l of ls) if (l.kind === +kind) for (let j = 0; j < 3; j++) c[j] += (l.rgb[j] * l.n) / by[kind].n;
    return { kind: +kind, c };
  };
  // a line needs letters that stand on it. Arabic letters hang together, so two big pieces are enough there.
  const isLine = l => {
      const foot = l.letters.map(q => q.y + q.h).sort((a, b) => a - b)[l.letters.length >> 1],
        firm = l.letters.filter(q => Math.abs(q.y + q.h - foot) < l.h * 0.2 && q.h > l.h * 0.45).length;
      // a whole Arabic word can be one single piece
      if (l.letters.length < 4 && l.letters.some(q => q.word && q.h > H * 0.1 && q.w > l.w * 0.6)) return true;
      return firm >= (l.kind === 14 ? 4 : 3) || (l.kind !== 14 && l.letters.length > 1 && l.h > H * 0.085 && l.w > l.h * 1.2);
    },
    // Titles are painted in light, vivid or black colors. A dull line is a lit shelf or a window, unless there is nothing else.
    dull = l => {
      const { c } = inkOf(l.letters),
        most = Math.max(...c) / 255;
      return most > 0.25 && most < 0.78 && 1 - Math.min(...c) / 255 / most < 0.82;
    },
    sure = lines.filter(isLine),
    // one short white word right above or under a big line, such as "خليت", has too few pieces to be a line on its own
    found = lines.filter(
      l =>
        sure.includes(l) ||
        (l.kind === 1 &&
          l.h > H * 0.045 &&
          l.w > l.h * 1.2 &&
          l.letters.every(q => q.edge > 90) &&
          sure.some(
            q =>
              q.h > l.h * 1.25 &&
              q.w > W * 0.2 &&
              l.x > q.x - q.h * 0.3 &&
              l.x + l.w < q.x + q.w + q.h * 0.3 &&
              Math.max(q.y - l.y - l.h, l.y - q.y - q.h) < q.h * 0.4,
          )),
    ),
    // Painted words have a hard edge all around. Next to a big line like that, a soft or dark one is a carpet or a window in
    // colored light.
    most = l => Math.max(...inkOf(l.letters).c),
    crisp = l => l.letters.map(q => q.edge).sort((a, b) => a - b)[l.letters.length >> 1],
    bright = found.some(l => most(l) > 225 && crisp(l) > 85 && l.h > H * 0.09 && l.w > W * 0.25),
    vivid = found.filter(
      l => !dull(l) && !(bright && l.kind !== 14 && (most(l) < 195 || crisp(l) < (l.kind === 1 && l.h < H * 0.14 ? 50 : 72))),
    ),
    real = (vivid.length ? vivid : found).sort((a, b) => a.y - b.y),
    blocks = [];
  for (const l of real) {
    const b = blocks.find(q => {
      const last = q.lines.at(-1),
        side = Math.min(q.x + q.w, l.x + l.w) - Math.max(q.x, l.x);
      return side > Math.min(q.w, l.w) * 0.4 && l.y - last.y - last.h < Math.max(l.h, last.h) * 0.75;
    });
    if (!b) {
      blocks.push({ x: l.x, y: l.y, w: l.w, h: l.h, lines: [l] });
      continue;
    }
    const x = Math.min(b.x, l.x),
      y = Math.min(b.y, l.y);
    b.w = Math.max(b.x + b.w, l.x + l.w) - x;
    b.h = Math.max(b.y + b.h, l.y + l.h) - y;
    Object.assign(b, { x, y });
    b.lines.push(l);
  }
  // the pixels right around them
  const around = ls => {
      const c = [0, 0, 0];
      let n = 0,
        dark = 0;
      for (const l of ls)
        for (const [x, y] of [
          [l.x - 3, l.y + l.h / 2],
          [l.x + l.w + 2, l.y + l.h / 2],
          [l.x + l.w / 2, l.y - 3],
          [l.x + l.w / 2, l.y + l.h + 2],
        ]) {
          const i = (clamp(Math.round(y), 0, H - 1) * W + clamp(Math.round(x), 0, W - 1)) * 4;
          for (let j = 0; j < 3; j++) c[j] += px[i + j];
          if (Math.max(px[i], px[i + 1], px[i + 2]) < 62) dark++;
          n++;
        }
      return { c: c.map(v => v / n), dark: dark / n };
    },
    hex = c =>
      '#' +
      c
        .map(v =>
          Math.round(clamp(v, 0, 255))
            .toString(16)
            .padStart(2, '0'),
        )
        .join('');
  return blocks
    .map(b => ({
      x: b.x / W,
      y: b.y / H,
      w: b.w / W,
      h: b.h / H,
      lines: b.lines.map(l => {
        const ink = inkOf(l.letters),
          near = around(l.letters);
        return { h: l.h / H, w: l.w / W, color: hex(ink.c), black: ink.kind === 14, near: hex(near.c), edge: near.dark };
      }),
      size: b.lines.reduce((s, l) => s + l.w * l.h, 0) / (W * H),
    }))
    .sort((a, b) => b.size - a.size);
}
function isLetter(points, x0, y0, w, t, lab, W, H, even) {
  // the shape with two empty pixels around it, and how deep inside the shape every pixel lies
  const pw = w + 4,
    ph = t + 4,
    deep = new Float32Array(pw * ph),
    mean = [0, 0, 0],
    sq = [0, 0, 0],
    n = points.length;
  for (const p of points) {
    deep[(((p / W) | 0) - y0 + 2) * pw + (p % W) - x0 + 2] = 1e6;
    for (let k = 0; k < 3; k++) {
      mean[k] += lab[p * 3 + k] / n;
      sq[k] += lab[p * 3 + k] ** 2 / n;
    }
  }
  if (sq.reduce((s, v, k) => s + Math.sqrt(Math.max(0, v - mean[k] ** 2)), 0) > even) return false;
  // a sharp edge all around: just outside, the color is something else
  const out = [];
  for (let y = 0; y < ph; y++)
    for (let x = 0; x < pw; x++) {
      const X = x + x0 - 2,
        Y = y + y0 - 2;
      if (deep[y * pw + x] || X < 0 || Y < 0 || X >= W || Y >= H) continue;
      let near = 9;
      for (let b = Math.max(0, y - 2); b <= Math.min(ph - 1, y + 2); b++)
        for (let a = Math.max(0, x - 2); a <= Math.min(pw - 1, x + 2); a++)
          if (deep[b * pw + a]) near = Math.min(near, Math.max(Math.abs(a - x), Math.abs(b - y)));
      if (near !== 2) continue;
      const i = (Y * W + X) * 3;
      out.push(Math.hypot(lab[i] - mean[0], lab[i + 1] - mean[1], lab[i + 2] - mean[2]));
    }
  out.sort((a, b) => a - b);
  const edge = out[(out.length * 0.15) | 0];
  if (!(edge >= 45)) return false;
  // an even pen width: the middle line of the strokes lies at about the same depth everywhere
  const A = 0.955,
    D = 1.3693;
  for (let y = 1; y < ph - 1; y++)
    for (let x = 1; x < pw - 1; x++) {
      const i = y * pw + x;
      if (deep[i]) deep[i] = Math.min(deep[i], deep[i - 1] + A, deep[i - pw] + A, deep[i - pw - 1] + D, deep[i - pw + 1] + D);
    }
  for (let y = ph - 2; y > 0; y--)
    for (let x = pw - 2; x > 0; x--) {
      const i = y * pw + x;
      if (deep[i]) deep[i] = Math.min(deep[i], deep[i + 1] + A, deep[i + pw] + A, deep[i + pw + 1] + D, deep[i + pw - 1] + D);
    }
  let m = 0,
    sum = 0,
    sum2 = 0;
  for (let y = 1; y < ph - 1; y++)
    for (let x = 1; x < pw - 1; x++) {
      const i = y * pw + x,
        v = deep[i];
      if (v <= 1) continue;
      if ([-1, 1, -pw, pw, -pw - 1, -pw + 1, pw - 1, pw + 1].some(o => deep[i + o] > v + 0.001)) continue;
      m++;
      sum += v;
      sum2 += v * v;
    }
  const depth = sum / m,
    pen = 2 * depth;
  const uneven = Math.sqrt(Math.max(0, sum2 / m - depth ** 2)) / depth;
  if (m < 8 || pen < 3 || m < 1.6 * pen || uneven > 0.42) return false;
  return { edge, word: uneven < 0.24 && w > t * 1.7 && m > 6 * pen }; // word: long enough to be one on its own
}
