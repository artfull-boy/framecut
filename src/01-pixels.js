// Pixel work. Everything here changes light, colour or edges of a real photo.
// Nothing in this file invents or moves pixels inside a face.
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const mk = (w, h) => {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
};
const hexRgb = h => {
  const n = parseInt(h.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};
const rgbHex = (r, g, b) =>
  '#' +
  [r, g, b]
    .map(v =>
      Math.round(clamp(v, 0, 255))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
const lumOf = h => {
  const [r, g, b] = hexRgb(h).map(v => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const mixHex = (a, b, t) => {
  const x = hexRgb(a),
    y = hexRgb(b);
  return rgbHex(lerp(x[0], y[0], t), lerp(x[1], y[1], t), lerp(x[2], y[2], t));
};

// Three box passes, close to a gaussian. One float plane.
function blurPlane(src, w, h, r, passes = 3) {
  r = Math.max(0, Math.round(r));
  if (!r) return src;
  let a = src,
    b = new Float32Array(w * h),
    n = 1 / (2 * r + 1);
  let t = new Float32Array(w * h);
  for (let p = 0; p < passes; p++) {
    for (let y = 0; y < h; y++) {
      let o = y * w,
        s = a[o] * (r + 1);
      for (let i = 1; i <= r; i++) s += a[o + Math.min(i, w - 1)];
      for (let x = 0; x < w; x++) {
        b[o + x] = s * n;
        s += a[o + Math.min(x + r + 1, w - 1)] - a[o + Math.max(x - r, 0)];
      }
    }
    for (let x = 0; x < w; x++) {
      let s = b[x] * (r + 1);
      for (let i = 1; i <= r; i++) s += b[Math.min(i, h - 1) * w + x];
      for (let y = 0; y < h; y++) {
        t[y * w + x] = s * n;
        s += b[Math.min(y + r + 1, h - 1) * w + x] - b[Math.max(y - r, 0) * w + x];
      }
    }
    if (a === src) a = new Float32Array(w * h);
    [a, t] = [t, a];
  }
  return a;
}

// Blur a whole canvas. Works at reduced size, so wide blurs stay fast, and needs no ctx.filter (Safari).
function blurCanvas(c, radius) {
  if (radius < 0.6) return c;
  const f = Math.max(1, radius / 5),
    w = Math.max(8, Math.round(c.width / f)),
    h = Math.max(8, Math.round(c.height / f));
  const s = mk(w, h),
    g = s.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high';
  g.drawImage(c, 0, 0, w, h);
  const im = g.getImageData(0, 0, w, h),
    d = im.data,
    n = w * h,
    r = Math.max(1, radius / f / 1.6);
  const A = new Float32Array(n);
  for (let i = 0; i < n; i++) A[i] = d[i * 4 + 3] / 255;
  const Ab = blurPlane(A, w, h, r);
  for (let k = 0; k < 3; k++) {
    const P = new Float32Array(n);
    for (let i = 0; i < n; i++) P[i] = d[i * 4 + k] * A[i];
    const B = blurPlane(P, w, h, r);
    for (let i = 0; i < n; i++) d[i * 4 + k] = Ab[i] > 0.002 ? B[i] / Ab[i] : 0;
  }
  for (let i = 0; i < n; i++) d[i * 4 + 3] = Ab[i] * 255;
  g.putImageData(im, 0, 0);
  const out = mk(c.width, c.height),
    q = out.getContext('2d');
  q.imageSmoothingQuality = 'high';
  q.drawImage(s, 0, 0, out.width, out.height);
  return out;
}

const adjIsNeutral = a => !a || ['light', 'contrast', 'warmth', 'color', 'pop', 'face', 'rim', 'tone', 'tint'].every(k => !a[k]);

// Light and colour. Curves roll off instead of clipping, so skin never burns out or goes flat.
function adjustCanvas(c, a, face) {
  if (adjIsNeutral(a)) return c;
  const w = c.width,
    h = c.height,
    g0 = c.getContext('2d', { willReadFrequently: true }),
    im = g0.getImageData(0, 0, w, h),
    d = im.data,
    n = w * h;
  const L = (a.light || 0) / 100,
    K = (a.contrast || 0) / 100,
    T = (a.warmth || 0) / 100,
    S = (a.color || 0) / 100;
  const lut = [0, 1, 2].map(ch => {
    const t = new Float32Array(256),
      gain = ch === 0 ? 1 + 0.16 * T : ch === 2 ? 1 - 0.2 * T : 1 + 0.02 * T;
    for (let i = 0; i < 256; i++) {
      let v = i / 255;
      v = L >= 0 ? 1 - Math.pow(1 - v, 1 + L * 1.1) : Math.pow(v, 1 - L * 1.1);
      if (K > 0) v = lerp(v, v * v * (3 - 2 * v), K * 0.95);
      else if (K < 0) v = lerp(v, 0.5, -K * 0.6);
      v *= gain;
      t[i] = 255 * (v > 0.9 ? 0.9 + (1 - Math.exp(-(v - 0.9) * 10)) / 10 : v);
    }
    return t;
  });
  let detail = null;
  if (a.pop) {
    const f = Math.max(1, Math.max(w, h) / 420),
      sw = Math.round(w / f),
      sh = Math.round(h / f),
      s = mk(sw, sh),
      q = s.getContext('2d', { willReadFrequently: true });
    q.imageSmoothingQuality = 'high';
    q.drawImage(c, 0, 0, sw, sh);
    const sd = q.getImageData(0, 0, sw, sh).data,
      P = new Float32Array(sw * sh),
      Al = new Float32Array(sw * sh);
    for (let i = 0; i < P.length; i++) {
      Al[i] = sd[i * 4 + 3] / 255;
      P[i] = (0.3 * sd[i * 4] + 0.59 * sd[i * 4 + 1] + 0.11 * sd[i * 4 + 2]) * Al[i];
    }
    const B = blurPlane(P, sw, sh, 7),
      Ab = blurPlane(Al, sw, sh, 7);
    detail = (x, y) => {
      const u = clamp(x / f - 0.5, 0, sw - 1.001),
        v = clamp(y / f - 0.5, 0, sh - 1.001),
        x0 = u | 0,
        y0 = v | 0,
        fx = u - x0,
        fy = v - y0,
        o = y0 * sw + x0;
      const q1 = (B[o] * (1 - fx) + B[o + 1] * fx) * (1 - fy) + (B[o + sw] * (1 - fx) + B[o + sw + 1] * fx) * fy;
      const q2 = (Ab[o] * (1 - fx) + Ab[o + 1] * fx) * (1 - fy) + (Ab[o + sw] * (1 - fx) + Ab[o + sw + 1] * fx) * fy;
      return q2 > 0.02 ? q1 / q2 : -1;
    };
  }
  const fl =
    a.face && face
      ? {
          x: (face.x + face.w / 2) * w,
          y: (face.y + face.h * 0.5) * h,
          s: 1 / (2 * (face.w * w * 0.62) ** 2),
          t: 1 / (2 * (face.h * h * 0.62) ** 2),
          k: a.face / 100,
        }
      : null;
  const pop = (a.pop || 0) / 100,
    tone = (a.tone || 0) / 100,
    tint = (a.tint || 0) / 100,
    ink = hexRgb(a.tintColor || '#e3101c');
  for (let y = 0, i = 0; y < h; y++)
    for (let x = 0; x < w; x++, i += 4) {
      if (!d[i + 3]) continue;
      const l0 = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
      let r = lut[0][d[i]],
        g = lut[1][d[i + 1]],
        b = lut[2][d[i + 2]];
      if (detail) {
        const m = detail(x, y);
        if (m >= 0) {
          const k = (l0 - m) * pop * 0.85 * (1 - Math.abs(l0 - 128) / 190);
          r += k;
          g += k;
          b += k;
        }
      }
      if (fl) {
        const e = Math.exp(-((x - fl.x) ** 2 * fl.s + (y - fl.y) ** 2 * fl.t)) * fl.k * 0.55;
        r = 255 - (255 - r) * (1 - e * (r / 255) * (1.5 - r / 255));
        g = 255 - (255 - g) * (1 - e * (g / 255) * (1.5 - g / 255));
        b = 255 - (255 - b) * (1 - e * (b / 255) * (1.5 - b / 255));
      }
      if (S) {
        const l = 0.3 * r + 0.59 * g + 0.11 * b,
          mx = Math.max(r, g, b),
          mn = Math.min(r, g, b),
          sat = mx > 1 ? (mx - mn) / mx : 0;
        const k = S > 0 ? 1 + S * (1.15 - sat) * (r > g && g > b ? 0.55 : 1) : 1 + S;
        r = l + (r - l) * k;
        g = l + (g - l) * k;
        b = l + (b - l) * k;
      }
      if (tone) {
        // the cinema look: dark parts go to teal, bright parts to orange. Black and white stay where they are.
        const l = (0.3 * r + 0.59 * g + 0.11 * b) / 255,
          k = (l - 0.46) * 4 * l * (1 - l) * 150 * tone,
          up = Math.max(0, k),
          low = Math.max(0, -k);
        r += up * 0.75 - low * 1.1;
        g += up * 0.18 + low * 0.18;
        b += low * 0.75 - up * 1.05;
      }
      if (tint) {
        // one ink on black paper: the color comes in with the light, and only the brightest parts turn pale
        const l = (0.3 * r + 0.59 * g + 0.11 * b) / 255,
          p = Math.min(1, l * 1.45),
          q = Math.max(0, l - 0.62) * 1.5;
        r = lerp(r, lerp(ink[0] * p, 255, q), tint);
        g = lerp(g, lerp(ink[1] * p, 255, q), tint);
        b = lerp(b, lerp(ink[2] * p, 255, q), tint);
      }
      d[i] = r;
      d[i + 1] = g;
      d[i + 2] = b;
    }
  if (a.rim) {
    const A = new Float32Array(n);
    for (let i = 0; i < n; i++) A[i] = d[i * 4 + 3] / 255;
    const width = Math.max(1.5, Math.max(w, h) * 0.011),
      B = blurPlane(A, w, h, width, 2),
      col = hexRgb(a.rimColor || '#ffffff'),
      k = a.rim / 100;
    const off = Math.round(width * 1.1),
      side = a.rimSide === 'left' ? 1 : a.rimSide === 'right' ? -1 : 0;
    for (let y = 0, i = 0; y < h; y++)
      for (let x = 0; x < w; x++, i++) {
        if (A[i] < 0.05) continue;
        const yy = Math.min(h - 1, y + (off >> 1)),
          xx = side ? clamp(x + side * off, 0, w - 1) : x,
          edgeX = x < width * 2 || x > w - width * 2 || y > h - width * 2;
        if (edgeX) continue;
        const m = clamp((A[i] - B[yy * w + xx]) * 2.1) * k * A[i];
        if (m < 0.01) continue;
        const o = i * 4;
        for (let q = 0; q < 3; q++) d[o + q] = 255 - (255 - d[o + q]) * (1 - (m * col[q]) / 255);
      }
  }
  const out = mk(w, h);
  out.getContext('2d').putImageData(im, 0, 0);
  return out;
}

// Average light and warmth, to seat a person in a scene.
function toneOf(c, useAlpha) {
  const s = mk(48, 48),
    g = s.getContext('2d', { willReadFrequently: true });
  g.drawImage(c, 0, 0, 48, 48);
  const d = g.getImageData(0, 0, 48, 48).data;
  let r = 0,
    gg = 0,
    b = 0,
    n = 0;
  for (let i = 0; i < d.length; i += 4) {
    const a = useAlpha ? d[i + 3] / 255 : 1;
    r += d[i] * a;
    gg += d[i + 1] * a;
    b += d[i + 2] * a;
    n += a;
  }
  n = n || 1;
  r /= n;
  gg /= n;
  b /= n;
  return { r, g: gg, b, light: (0.3 * r + 0.59 * gg + 0.11 * b) / 255, warm: (r - b) / 255 };
}

// How busy each part of a picture is (0 calm, 1 busy). Used to find a quiet place for words.
function busyMap(c, gx = 16, gy = 9) {
  const w = gx * 12,
    h = gy * 12,
    s = mk(w, h),
    g = s.getContext('2d', { willReadFrequently: true });
  g.drawImage(c, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data,
    out = new Float32Array(gx * gy),
    l = i => 0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2];
  for (let y = 1; y < h; y++)
    for (let x = 1; x < w; x++) {
      const i = y * w + x;
      out[((y / 12) | 0) * gx + ((x / 12) | 0)] += Math.abs(l(i) - l(i - 1)) + Math.abs(l(i) - l(i - w));
    }
  for (let i = 0; i < out.length; i++) out[i] = clamp(out[i] / (144 * 40));
  return {
    gx,
    gy,
    at: (x0, y0, x1, y1) => {
      let s = 0,
        n = 0;
      for (let y = Math.floor(y0 * gy); y < Math.ceil(y1 * gy); y++)
        for (let x = Math.floor(x0 * gx); x < Math.ceil(x1 * gx); x++) {
          s += out[clamp(y, 0, gy - 1) * gx + clamp(x, 0, gx - 1)];
          n++;
        }
      return s / (n || 1);
    },
  };
}

// Variance of the laplacian: higher means sharper. Used to rank video frames.
function sharpness(c) {
  const w = 240,
    h = Math.round((240 * c.height) / c.width),
    s = mk(w, h),
    g = s.getContext('2d', { willReadFrequently: true });
  g.drawImage(c, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data,
    L = new Float32Array(w * h);
  for (let i = 0; i < L.length; i++) L[i] = 0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2];
  let s1 = 0,
    s2 = 0,
    n = 0;
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x,
        v = 4 * L[i] - L[i - 1] - L[i + 1] - L[i - w] - L[i + w];
      s1 += v;
      s2 += v * v;
      n++;
    }
  return s2 / n - (s1 / n) ** 2;
}
