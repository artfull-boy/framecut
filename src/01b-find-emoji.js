// Finds the emoji on a thumbnail and says which one it is. First it looks for round spots in the yellow of a face or the red of
// a heart, then it compares each one with small copies of the emoji people use the most.
const TINY_E = 24; // one emoji on the sheet
let sheetReady = null;
const emojiSheet = () =>
  (sheetReady ??= (async () => {
    const im = await loadImg(EMOJI_SHEET.src),
      c = mk(im.naturalWidth, im.naturalHeight),
      g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(im, 0, 0);
    const across = c.width / TINY_E,
      cut = (i, N) => {
        const o = mk(N, N),
          q = o.getContext('2d', { willReadFrequently: true });
        q.imageSmoothingQuality = 'high';
        q.drawImage(c, (i % across) * TINY_E, Math.floor(i / across) * TINY_E, TINY_E, TINY_E, 0, 0, N, N);
        return q.getImageData(0, 0, N, N).data;
      };
    return EMOJI_SHEET.list
      .map((e, i) => ({ e, small: cut(i, 12), full: cut(i, TINY_E) }))
      .map(t => ({ ...t, ...shapeOf(t.full) }))
      .filter(t => t.fill > 0.42 && t.spread > 21);
  })().catch(err => {
    sheetReady = null;
    throw err;
  }));
// How much of its square an emoji fills, how colorful it is inside, and the cells right around it with the color next to them.
function shapeOf(d) {
  const N = TINY_E,
    solid = (x, y) => x >= 0 && y >= 0 && x < N && y < N && d[(y * N + x) * 4 + 3] > 127,
    mean = [0, 0, 0],
    sq = [0, 0, 0],
    rim = [];
  let n = 0;
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++)
      if (solid(x, y)) {
        n++;
        for (let j = 0; j < 3; j++) {
          const v = d[(y * N + x) * 4 + j];
          mean[j] += v;
          sq[j] += v * v;
        }
      }
  const spread = Math.sqrt(sq.reduce((s, v, j) => s + Math.max(0, v / n - (mean[j] / n) ** 2), 0) / 3);
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * 2 * Math.PI;
    for (let r = N * 0.62; r > 2; r -= 0.5) {
      const x = Math.round(N / 2 - 0.5 + Math.cos(a) * r),
        y = Math.round(N / 2 - 0.5 + Math.sin(a) * r);
      if (!solid(x, y)) continue;
      const k = r - 1.5,
        o = (Math.round(N / 2 - 0.5 + Math.sin(a) * k) * N + Math.round(N / 2 - 0.5 + Math.cos(a) * k)) * 4;
      rim.push([(Math.cos(a) * (r + 2)) / N, (Math.sin(a) * (r + 2)) / N, d[o], d[o + 1], d[o + 2]]);
      break;
    }
  }
  return { fill: n / N / N, spread, rim, mean: mean.map(v => v / n) };
}
// How far of the picture is from an emoji, as the usual difference per color, where the emoji is not see-through.
function farFrom(d, t, most) {
  let sum = 0,
    all = 0;
  for (let i = 0; i < d.length; i += 4) {
    const a = t[i + 3];
    if (a < 128) continue;
    const r = d[i] - t[i],
      g = d[i + 1] - t[i + 1],
      b = d[i + 2] - t[i + 2];
    sum += r * r + g * g + b * b;
    all += 3;
    if (!(i & 127) && all > 90 && sum / all > most * most * 2.5) return 999;
  }
  return Math.sqrt(sum / Math.max(1, all));
}
async function emojiOn(canvas, free = () => true) {
  const sheet = await emojiSheet(),
    W = 240,
    H = Math.round((canvas.height / canvas.width) * W),
    c = mk(W * 2, H * 2),
    g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high';
  let from = canvas;
  while (from.width > W * 4) {
    const half = mk(from.width / 2, from.height / 2),
      q = half.getContext('2d');
    q.imageSmoothingQuality = 'high';
    q.drawImage(from, 0, 0, half.width, half.height);
    from = half;
  }
  g.drawImage(from, 0, 0, W * 2, H * 2);
  // The picture at full, half, quarter size and so on, so that a look at any size reads only a few pixels.
  const levels = [{ w: W * 2, h: H * 2, d: g.getImageData(0, 0, W * 2, H * 2).data }];
  while (levels.at(-1).w > 40) {
    const a = levels.at(-1),
      w = a.w >> 1,
      q = a.h >> 1,
      d = new Uint8ClampedArray(w * q * 4);
    for (let y = 0; y < q; y++)
      for (let x = 0; x < w; x++)
        for (let j = 0; j < 3; j++) {
          const o = (y * 2 * a.w + x * 2) * 4 + j;
          d[(y * w + x) * 4 + j] = (a.d[o] + a.d[o + 4] + a.d[o + a.w * 4] + a.d[o + a.w * 4 + 4]) / 4;
        }
    levels.push({ w, h: q, d });
  }
  // Round spots first: places where the color changes nearly everywhere along a circle.
  const ring = (r, n) =>
      [...Array(n).keys()].map(i => [Math.cos((i / n) * 2 * Math.PI) * r, Math.sin((i / n) * 2 * Math.PI) * r]),
    inner = ring(0.41, 20),
    outer = ring(0.6, 20),
    spots = [];
  for (let s = H * 0.07; s < H * 0.46; s *= 1.16) {
    const n = clamp(Math.round(Math.log2(s / 8)), 0, levels.length - 1),
      { w, h, d } = levels[n],
      k = 2 / 2 ** n,
      at = l => l.map(q => q.map(v => Math.round(v * s * k))),
      a = at(inner),
      b = at(outer),
      step = Math.max(1, s / 9);
    for (let y = s * 0.45; y < H - s * 0.45; y += step)
      for (let x = s * 0.45; x < W - s * 0.45; x += step) {
        if (!free(x / W, y / H, s / W, s / H)) continue;
        const X = Math.round(x * k),
          Y = Math.round(y * k);
        let on = 0;
        for (let i = 0; i < 20; i++) {
          const p = (clamp(Y + a[i][1], 0, h - 1) * w + clamp(X + a[i][0], 0, w - 1)) * 4,
            q = (clamp(Y + b[i][1], 0, h - 1) * w + clamp(X + b[i][0], 0, w - 1)) * 4;
          if (Math.abs(d[p] - d[q]) + Math.abs(d[p + 1] - d[q + 1]) + Math.abs(d[p + 2] - d[q + 2]) > 90) on++;
          else if (i - on > 9) break;
        }
        if (on > 10) spots.push({ x, y, s, on });
      }
  }
  spots.sort((a, b) => b.on - a.on);
  const look = (q, N, dx, dy, z, turn) => {
      const s = q.s * 2 * z,
        cell = s / N,
        n = clamp(Math.round(Math.log2(cell)), 0, levels.length - 1),
        { w, h, d } = levels[n],
        k = 1 / 2 ** n,
        cos = Math.cos((turn * Math.PI) / 180),
        sin = Math.sin((turn * Math.PI) / 180),
        X = q.x * 2 + dx * s,
        Y = q.y * 2 + dy * s,
        o = new Uint8ClampedArray(N * N * 4);
      for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
          const a = (x + 0.5 - N / 2) * cell,
            b = (y + 0.5 - N / 2) * cell,
            px_ = clamp((X + a * cos - b * sin) * k - 0.5, 0, w - 1.001),
            py = clamp((Y + a * sin + b * cos) * k - 0.5, 0, h - 1.001),
            x0 = px_ | 0,
            y0 = py | 0,
            fx = px_ - x0,
            fy = py - y0,
            i = (y0 * w + x0) * 4,
            t = (y * N + x) * 4;
          for (let j = 0; j < 3; j++)
            o[t + j] =
              (d[i + j] * (1 - fx) + d[i + 4 + j] * fx) * (1 - fy) +
              (d[i + w * 4 + j] * (1 - fx) + d[i + w * 4 + 4 + j] * fx) * fy;
        }
      return o;
    },
    fit = (far, t) => far / Math.max(30, t.spread),
    // the best emoji for one way of looking
    nearest = (q, a, most) => {
      const d = look(q, 12, a.dx, a.dy, a.z, a.turn),
        mean = [0, 0, 0];
      for (let y = 2; y < 10; y++)
        for (let x = 2; x < 10; x++) for (let j = 0; j < 3; j++) mean[j] += d[(y * 12 + x) * 4 + j] / 64;
      let best = null;
      for (const t of a.t ? [a.t] : sheet) {
        if (Math.hypot(...mean.map((v, j) => v - t.mean[j])) > 95) continue;
        const v = fit(farFrom(d, t.small, 75), t);
        if (v < most && (!best || v < best.v)) best = { ...a, t, v };
      }
      return best;
    },
    found = [];
  // every spot once, then the promising ones with care
  const some = [];
  for (const o of spots
    .slice(0, 2600)
    .map(q => ({ q, v: nearest(q, { dx: 0, dy: 0, z: 1.06, turn: 0 }, 1.4)?.v ?? 9 }))
    .sort((a, b) => a.v - b.v))
    if (!some.some(({ q }) => Math.hypot(q.x - o.q.x, q.y - o.q.y) < q.s * 0.3 && Math.abs(Math.log(o.q.s / q.s)) < 0.3))
      if (o.v > 1.4 || some.push(o) > 29) break;
  for (const { q } of some) {
    if (found.some(o => o.fit < 0.6 && o.edge > 0.7 && Math.hypot((o.x * W - q.x) / q.s, (o.y * H - q.y) / q.s) < 0.6)) continue;
    let top = [];
    for (const turn of [0, -15, 15])
      for (const z of [0.88, 1, 1.13, 1.28, 1.45])
        for (const [dx, dy] of [
          [0, 0],
          [0.09, 0],
          [-0.09, 0],
          [0, 0.09],
          [0, -0.09],
        ]) {
          const a = nearest(q, { dx, dy, z, turn }, 1.5);
          if (a) top.push(a);
        }
    top = top.sort((a, b) => a.v - b.v).filter((a, i, all) => all.findIndex(b => b.t === a.t) === i || i < 2);
    let best = null;
    for (let a of top.slice(0, 4)) {
      // walk to the place, size and tilt that fit best
      for (let step = 1; step > 0.3;) {
        let better = null;
        for (const [dx, dy, dz, turn] of [
          [0.05, 0, 0, 0],
          [-0.05, 0, 0, 0],
          [0, 0.05, 0, 0],
          [0, -0.05, 0, 0],
          [0, 0, 0.08, 0],
          [0, 0, -0.08, 0],
          [0, 0, 0, 7],
          [0, 0, 0, -7],
        ]) {
          const o = nearest(
            q,
            { t: a.t, dx: a.dx + dx * step, dy: a.dy + dy * step, z: a.z * (1 + dz * step), turn: a.turn + turn * step },
            (better || a).v,
          );
          if (o) better = o;
        }
        if (better) a = better;
        else step /= 2;
      }
      const far = farFrom(look(q, TINY_E, a.dx, a.dy, a.z, a.turn), a.t.full, 75);
      if (!best || fit(far, a.t) < fit(best.far, best.t)) best = { ...a, far };
    }
    if (!best) continue;
    // around it the picture has other colors
    const big = look(q, TINY_E * 2, best.dx, best.dy, best.z * 2, best.turn),
      edge =
        best.t.rim.filter(([a, b, ...rgb]) => {
          const o = (Math.round(TINY_E * (1 + b) - 0.5) * TINY_E * 2 + Math.round(TINY_E * (1 + a) - 0.5)) * 4;
          return Math.hypot(big[o] - rgb[0], big[o + 1] - rgb[1], big[o + 2] - rgb[2]) > 75;
        }).length / best.t.rim.length;
    const s = q.s * best.z,
      x = q.x + best.dx * q.s * best.z,
      y = q.y + best.dy * q.s * best.z;
    found.push({
      e: best.t.e,
      fit: fit(best.far, best.t),
      far: best.far,
      spread: best.t.spread,
      edge,
      turn: best.turn,
      x: x / W,
      y: y / H,
      w: s / W,
      h: s / H,
    });
  }
  return found
    .filter(q => q.h > 0.055 && q.fit + (1 - q.edge) * 0.5 < (q.spread < 40 ? 0.6 : 0.74))
    .sort((a, b) => a.fit - b.fit);
}
