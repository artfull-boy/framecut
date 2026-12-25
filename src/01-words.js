// Does a photo already have a title on it? Looks for big flat shapes in white or a strong color, drawn with an even pen
// width and a sharp edge, which is what letters are. Returns the share of the picture they cover, in percent.
function wordsOn(canvas) {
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
    kind = new Uint8Array(N), // 1 white, 2 to 13 a strong color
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
    if (v > 225 && s < 40) kind[i] = 1;
    else if (v > 200 && s > 150) {
      const hue = 60 * (v === R ? (G - B) / d : v === G ? 2 + (B - R) / d : 4 + (R - G) / d);
      kind[i] = 2 + (Math.floor((hue < 0 ? hue + 360 : hue) / 30) % 12);
    }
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
  const seen = new Uint8Array(N),
    todo = new Int32Array(N);
  let total = 0;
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
    if (n < 90 || t < H * 0.05 || t > H * 0.6 || w > W * 0.85 || !x0 || !y0 || x1 === W - 1 || y1 === H - 1) continue;
    if (fill > 0.85 || fill < 0.15 || !isLetter(todo.subarray(0, n), x0, y0, w, t, lab, W, H)) continue;
    total += n;
  }
  return (total / N) * 100;
}
function isLetter(points, x0, y0, w, t, lab, W, H) {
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
  if (sq.reduce((s, v, k) => s + Math.sqrt(Math.max(0, v - mean[k] ** 2)), 0) > 30) return false;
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
  if (!(out[(out.length * 0.15) | 0] >= 45)) return false;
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
  return m >= 8 && pen >= 3 && m >= 1.6 * pen && Math.sqrt(Math.max(0, sum2 / m - depth ** 2)) / depth <= 0.42;
}
