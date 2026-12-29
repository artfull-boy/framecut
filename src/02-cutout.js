// Person cutout. The model only decides which pixels are you; the pixels themselves are never regenerated.
const b64bytes = s => {
  const x = atob(s.trim()),
    n = x.length,
    a = new Uint8Array(n);
  for (let i = 0; i < n; i++) a[i] = x.charCodeAt(i);
  return a;
};
// A part of the engine: inside this file, or next to it when Framecut runs as a website
const enginePart = async id => {
  const el = document.getElementById('bin-' + id);
  if (el) return b64bytes(el.textContent);
  const r = await fetch(`${ABOUT.engine}/${id}.bin`);
  if (!r.ok) throw Error('Missing part: ' + id);
  return new Uint8Array(await r.arrayBuffer());
};
const gunzip = async u8 =>
  new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());

const cutWorkerSrc = `
let seg, det, people;
async function boot(d){
  ort.env.wasm.numThreads=1; ort.env.wasm.simd=true; ort.env.logLevel='error';
  // Safari does not let a file opened from disk fetch its own blobs, so the engine is handed over directly.
  const fetch0=self.fetch;self.fetch=(u,o)=>/ort-wasm/.test(String(u&&u.url||u))?Promise.resolve(new Response(d.wasm,{headers:{'content-type':'application/wasm'}})):fetch0(u,o);
  ort.env.wasm.wasmPaths={'ort-wasm-simd.wasm':'https://localhost/ort-wasm-simd.wasm'};
  det=await ort.InferenceSession.create(d.face,{executionProviders:['wasm'],logSeverityLevel:3});
}
onmessage=async e=>{const d=e.data;try{
  if(d.op==='boot'){await boot(d);postMessage({id:d.id,ok:1});return}
  if(d.op==='model'){seg=await ort.InferenceSession.create(d.model,{executionProviders:['wasm'],logSeverityLevel:3});postMessage({id:d.id,ok:1});return}
  if(d.op==='people-model'){people=await ort.InferenceSession.create(d.model,{executionProviders:['wasm'],logSeverityLevel:3});postMessage({id:d.id,ok:1});return}
  if(d.op==='people'){const r=await people.run({[people.inputNames[0]]:new ort.Tensor('float32',d.x,[1,256,256,3])});postMessage({id:d.id,y:r[people.outputNames[0]].data.slice()});return}
  if(d.op==='face'){const r=await det.run({input:new ort.Tensor('float32',d.x,[1,3,240,320])});postMessage({id:d.id,scores:r.scores.data.slice(),boxes:r.boxes.data.slice()});return}
  if(d.op==='seg'){const r=await seg.run({[seg.inputNames[0]]:new ort.Tensor('float32',d.x,[1,3,1024,1024])});const m=r[seg.outputNames[0]].data.slice();postMessage({id:d.id,m},[m.buffer])}
}catch(err){postMessage({id:d.id,error:String(err&&err.message||err)})}}`;

const Cut = {
  w: null,
  n: 0,
  wait: new Map(),
  hasModel: false,
  hasPeople: false,
  call(msg, tr = []) {
    return new Promise((ok, no) => {
      const id = ++this.n;
      this.wait.set(id, { ok, no });
      this.w.postMessage({ ...msg, id }, tr);
    });
  },
  async boot() {
    if (!this.ready)
      this.ready = (async () => {
        const lib = await enginePart('ort');
        this.w = new Worker(
          URL.createObjectURL(new Blob([new TextDecoder().decode(lib), '\n;', cutWorkerSrc], { type: 'text/javascript' })),
        );
        this.w.onmessage = e => {
          const p = this.wait.get(e.data.id);
          if (!p) return;
          this.wait.delete(e.data.id);
          e.data.error ? p.no(Error(e.data.error)) : p.ok(e.data);
        };
        this.w.onerror = e => {
          for (const p of this.wait.values()) p.no(Error(e.message || 'The cutout engine stopped'));
          this.wait.clear();
          this.stop();
        };
        const wasm = await gunzip(await enginePart('wasm')),
          face = await enginePart('face');
        await this.call({ op: 'boot', wasm, face }, [wasm.buffer, face.buffer]);
      })();
    return this.ready;
  },
  stop() {
    this.w?.terminate();
    this.w = null;
    this.ready = null;
    this.hasModel = false;
    this.hasPeople = false;
    for (const p of this.wait.values()) p.no(Error('stopped'));
    this.wait.clear();
  },

  async faces(c) {
    await this.boot();
    const run = async (sx, sy, sw, sh) => {
      const t = mk(320, 240),
        g = t.getContext('2d', { willReadFrequently: true }),
        k = Math.min(320 / sw, 240 / sh),
        dw = sw * k,
        dh = sh * k;
      g.fillStyle = '#7f7f7f';
      g.fillRect(0, 0, 320, 240);
      g.imageSmoothingQuality = 'high';
      g.drawImage(c, sx, sy, sw, sh, 0, 0, dw, dh);
      const d = g.getImageData(0, 0, 320, 240).data,
        N = 320 * 240,
        x = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) x[i + j * N] = (d[i * 4 + j] - 127) / 128;
      const r = await this.call({ op: 'face', x }, [x.buffer]),
        out = [];
      for (let i = 0; i < r.scores.length / 2; i++) {
        const s = r.scores[i * 2 + 1];
        if (s < 0.72) continue;
        const b = r.boxes,
          o = i * 4;
        out.push({
          s,
          x: sx + (b[o] * 320) / k,
          y: sy + (b[o + 1] * 240) / k,
          w: ((b[o + 2] - b[o]) * 320) / k,
          h: ((b[o + 3] - b[o + 1]) * 240) / k,
        });
      }
      return out;
    };
    const W = c.width,
      H = c.height;
    let all = await run(0, 0, W, H);
    if (!all.length) {
      // small faces in wide shots: look again in overlapping tiles
      const tw = W * 0.55,
        th = H * 0.6;
      for (const fx of [0, 0.5, 1]) for (const fy of [0, 1]) all.push(...(await run((W - tw) * fx, (H - th) * fy, tw, th)));
    }
    all.sort((a, b) => b.s - a.s);
    const keep = [];
    for (const a of all)
      if (
        !keep.some(b => {
          const x = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)),
            y = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y)),
            i = x * y;
          return i / (a.w * a.h + b.w * b.h - i) > 0.3 || i / Math.min(a.w * a.h, b.w * b.h) > 0.7;
        })
      )
        keep.push(a);
    return keep
      .filter(f => f.w > W * 0.012)
      .sort((a, b) => b.w * b.h * b.s - a.w * a.h * a.s)
      .map(f => ({ x: f.x / W, y: f.y / H, w: f.w / W, h: f.h / H }));
  },

  async alpha(c, box) {
    // box in pixels, returns a float plane at 1024 x 1024
    await this.boot();
    if (!this.hasModel) {
      const model = await gunzip(await enginePart('model'));
      await this.call({ op: 'model', model }, [model.buffer]);
      this.hasModel = true;
    }
    const N = 1024,
      t = mk(N, N),
      g = t.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingQuality = 'high';
    g.drawImage(c, ...box, 0, 0, N, N);
    const d = g.getImageData(0, 0, N, N).data,
      x = new Float32Array(N * N * 3);
    for (let i = 0; i < N * N; i++) for (let j = 0; j < 3; j++) x[i + j * N * N] = d[i * 4 + j] / 255 - 0.5;
    return (await this.call({ op: 'seg', x }, [x.buffer])).m;
  },

  // Whole picture first, then a closer look around each person, merged. Keeps hoods, hair and hands that one pass misses.
  async mask(c, faces, box, step = () => {}) {
    const W = c.width,
      H = c.height,
      k = Math.min(1, 1600 / Math.max(W, H)),
      w = Math.round(W * k),
      h = Math.round(H * k),
      out = new Float32Array(w * h);
    const views = [];
    if (box) views.push(box);
    else {
      views.push([0, 0, W, H]);
      for (const f of (faces || []).slice(0, 2)) {
        const fw = f.w * W,
          fh = f.h * H,
          cx = (f.x + f.w / 2) * W,
          x0 = Math.max(0, cx - fw * 2.6),
          y0 = Math.max(0, f.y * H - fh * 0.8),
          x1 = Math.min(W, cx + fw * 2.6),
          y1 = Math.min(H, f.y * H + fh * 5);
        if ((x1 - x0) * (y1 - y0) < W * H * 0.7) views.push([x0, y0, x1 - x0, y1 - y0]);
      }
    }
    for (let v = 0; v < views.length; v++) {
      step(v, views.length);
      const b = views[v],
        m = await this.alpha(c, b),
        s = mk(1024, 1024),
        g = s.getContext('2d'),
        im = g.createImageData(1024, 1024);
      let mx = 0;
      for (let i = 0; i < m.length; i++) if (m[i] > mx) mx = m[i];
      if (mx < 0.3) continue;
      for (let i = 0; i < m.length; i++) {
        im.data[i * 4 + 3] = 255 * clamp((m[i] - 0.06) / 0.88);
      }
      g.putImageData(im, 0, 0);
      const t = mk(w, h),
        q = t.getContext('2d', { willReadFrequently: true });
      q.imageSmoothingQuality = 'high';
      q.drawImage(s, b[0] * k, b[1] * k, b[2] * k, b[3] * k);
      const d = q.getImageData(0, 0, w, h).data;
      for (let i = 0; i < out.length; i++) {
        const a = d[i * 4 + 3] / 255;
        if (a > out[i]) out[i] = a;
      }
    }
    step(views.length, views.length);
    if (!box)
      for (const f of (faces || []).slice(0, 2)) {
        const found = out[Math.round((f.y + f.h / 2) * h) * w + Math.round((f.x + f.w / 2) * w)] > 0.5;
        if (found || f === faces[0]) await this.complete(c, out, w, h, f);
      }
    keepMain(out, w, h, faces);
    trimHair(c, out, w, h, faces);
    return refineMask(c, out, w, h);
  },

  // A second, small model knows hair, skin and clothes. It sees dark hair at night and an arm that holds the camera, which the
  // first one sometimes drops. Its edges are coarse, so it only adds what is missing and leaves a good cutout alone.
  async complete(c, a, w, h, f) {
    if (f.h * c.height < 40) return;
    if (!this.hasPeople) {
      const model = await gunzip(await enginePart('people'));
      await this.call({ op: 'people-model', model }, [model.buffer]);
      this.hasPeople = true;
    }
    await this.addMissing(c, a, w, h, f, { reach: 1.3, head: true });
    const goesOn = await this.addMissing(c, a, w, h, f, { reach: 2.3 });
    if (goesOn) await this.addMissing(c, a, w, h, f, { reach: 4, from: 2.3 });
  },

  // Where a person is in a picture, from the hair to where they end: { x, y, w, h } from 0 to 1. With a face, the person it
  // belongs to. Without one, the biggest person, also when they look away. `on` says whether a point is on them.
  async bodyOn(c, f) {
    await this.boot();
    if (!this.hasPeople) {
      const model = await gunzip(await enginePart('people'));
      await this.call({ op: 'people-model', model }, [model.buffer]);
      this.hasPeople = true;
    }
    const N = 256,
      W = c.width,
      H = c.height;
    let out = null;
    for (const reach of f ? [2.2, 4.2] : [0]) {
      const side = f ? Math.min(f.h * H * reach * 2, Math.max(W, H)) : Math.max(W, H),
        x0 = f ? (f.x + f.w / 2) * W - side / 2 : (W - side) / 2,
        y0 = f ? Math.max(f.y * H - f.h * H * 0.9, Math.min(0, H - side)) : (H - side) / 2,
        t = mk(N, N),
        g = t.getContext('2d', { willReadFrequently: true }),
        z = N / side;
      g.imageSmoothingQuality = 'high';
      g.drawImage(c, -x0 * z, -y0 * z, W * z, H * z);
      const d = g.getImageData(0, 0, N, N).data,
        x = new Float32Array(N * N * 3);
      for (let i = 0; i < N * N; i++) for (let j = 0; j < 3; j++) x[i * 3 + j] = d[i * 4 + j] / 255;
      const { y } = await this.call({ op: 'people', x }, [x.buffer]),
        sure = new Float32Array(N * N);
      for (let i = 0; i < N * N; i++) {
        let top = -Infinity,
          sum = 0;
        for (let j = 0; j < 6; j++) top = Math.max(top, y[i * 6 + j]);
        const p = [0, 1, 2, 3, 4, 5].map(j => Math.exp(y[i * 6 + j] - top));
        for (const v of p) sum += v;
        sure[i] = d[i * 4 + 3] ? (p[1] + p[2] + p[3] + p[4]) / sum : 0;
      }
      const bounds = piece => {
        const b = { x0: N, y0: N, x1: 0, y1: 0, n: 0, piece };
        for (let i = 0; i < N * N; i++)
          if (piece[i]) {
            b.n++;
            b.x0 = Math.min(b.x0, i % N);
            b.x1 = Math.max(b.x1, i % N);
            b.y0 = Math.min(b.y0, (i / N) | 0);
            b.y1 = Math.max(b.y1, (i / N) | 0);
          }
        return b;
      };
      let best = null;
      if (f) {
        const seeds = [];
        for (const a of [0.35, 0.5, 0.65])
          for (const b of [0.35, 0.5, 0.65])
            seeds.push(Math.round(((f.y + f.h * a) * H - y0) * z) * N + Math.round(((f.x + f.w * b) * W - x0) * z));
        best = bounds(flood(sure, seeds, N, 0.5));
      } else {
        const seen = new Uint8Array(N * N);
        for (let i = 0; i < N * N; i++) {
          if (seen[i] || sure[i] < 0.75) continue;
          const piece = flood(sure, [i], N, 0.5);
          for (let k = 0; k < N * N; k++) if (piece[k]) seen[k] = 1;
          const b = bounds(piece);
          if (!best || b.n > best.n) best = b;
        }
      }
      if (!best || best.n < N * N * 0.006) return out;
      const box = [best.x0, best.y0, best.x1 + 1, best.y1 + 1],
        [a, b, r, q] = [(box[0] / z + x0) / W, (box[1] / z + y0) / H, (box[2] / z + x0) / W, (box[3] / z + y0) / H].map(v =>
          clamp(v),
        );
      const wide = grow(best.piece, N, 4);
      out = {
        x: a,
        y: b,
        w: r - a,
        h: q - b,
        n: best.n / N / N,
        on: (X, Y) => {
          const i = Math.round((X * W - x0) * z),
            j = Math.round((Y * H - y0) * z);
          return i >= 0 && j >= 0 && i < N && j < N && !!wide[j * N + i];
        },
      };
      // seen to the end, or does the person go on below this look?
      if (best.y1 < N - 3 || (y0 + side) / H > 0.99) break;
    }
    return out;
  },

  // Looks at a square around one face. reach is half its side, in face heights. Returns true if the person goes on beyond the left or
  // right border. The next, wider look then only adds what crosses that border (from).
  async addMissing(c, a, w, h, f, { reach, head, from }) {
    const N = 256,
      n = N * N,
      fh = f.h * c.height,
      side = fh * reach * 2,
      x0 = (f.x + f.w / 2) * c.width - side / 2,
      y0 = f.y * c.height - (head ? fh * 0.95 : fh * (0.7 + (reach - 2.3) * 0.6)),
      z = N / side,
      look = src => {
        const t = mk(N, N),
          g = t.getContext('2d', { willReadFrequently: true });
        g.imageSmoothingQuality = 'high';
        g.drawImage(src, -x0 * z, -y0 * z, c.width * z, c.height * z);
        return g.getImageData(0, 0, N, N).data;
      },
      d = look(c),
      x = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) x[i * 3 + j] = d[i * 4 + j] / 255;
    const { y } = await this.call({ op: 'people', x }, [x.buffer]);
    const have = look(maskCanvas(a, w, h)),
      sure = new Float32Array(n), // how sure it is that this is the person
      heads = new Float32Array(n), // hair or face, of anybody
      extras = new Float32Array(n); // hats, rings, headphones, things in a hand
    for (let i = 0; i < n; i++) {
      let top = -Infinity,
        sum = 0;
      for (let j = 0; j < 6; j++) top = Math.max(top, y[i * 6 + j]);
      const p = [0, 0, 0, 0, 0, 0]; // background, hair, body, face, clothes, other
      for (let j = 0; j < 6; j++) sum += p[j] = Math.exp(y[i * 6 + j] - top);
      heads[i] = (p[1] + p[3]) / sum;
      sure[i] = head ? heads[i] : (p[1] + p[2] + p[3] + p[4]) / sum;
      extras[i] = p[5] / sum;
    }
    // only what hangs together with this face
    const fx = Math.round((f.x * c.width - x0) * z),
      fy = Math.round((f.y * c.height - y0) * z),
      fw = f.w * c.width * z,
      ft = fh * z,
      seeds = [];
    for (let j = 0.35; j < 0.66; j += 0.1)
      for (let i = 0.35; i < 0.66; i += 0.1) seeds.push(Math.round(fy + ft * j) * N + Math.round(fx + fw * i));
    const least = head ? 0.5 : 0.55;
    if (!from) {
      const touching = grow(flood(sure, seeds, N, least), N, 5);
      for (let i = 0; i < n; i++) if (touching[i]) sure[i] += extras[i];
    }
    const mine = grow(flood(sure, seeds, N, least), N, 1),
      lo = head ? 0.35 : 0.45,
      hi = head ? 0.6 : 0.7,
      miss = new Float32Array(n);
    let all = 0,
      border = 0;
    for (let i = 0; i < n; i++) {
      sure[i] = mine[i] ? clamp((sure[i] - lo) / 0.4) : 0;
      if (sure[i] <= hi) continue;
      all++;
      if (i % N < 2 || i % N > N - 3) border++;
      if (have[i * 4 + 3] < 0.35 * 255) miss[i] = 1;
    }
    // a missing piece with a head of its own is somebody else
    let count = 0;
    const seen = new Uint8Array(n),
      wide = grow(miss, N, 1);
    for (let i = 0; i < n; i++) {
      if (!wide[i] || seen[i]) continue;
      const piece = flood(wide, [i], N, 0.5);
      let other = 0,
        size = 0,
        crosses = !from;
      for (let k = 0; k < n; k++) {
        if (!piece[k]) continue;
        seen[k] = 1;
        size += miss[k];
        const px = k % N,
          py = (k / N) | 0,
          own = px > fx - fw * 0.7 && px < fx + fw * 1.7 && py > fy - ft * 0.7 && py < fy + ft * 1.25;
        if (miss[k] && !own && heads[k] > 0.45) other++;
        if (from && Math.abs(Math.abs(px - N / 2) - (N / 2) * (from / reach)) < 3) crosses = true;
      }
      if (!crosses || (!head && other > 0.06 * fw * ft)) for (let k = 0; k < n; k++) miss[k] *= piece[k] ? 0 : 1;
      else count += size;
    }
    if (count < all * (head ? 0.04 : from ? 0.005 : 0.05)) return border > 4;
    const near = blurPlane(miss, N, N, Math.max(1, Math.round(4 / reach)), 2);
    for (let i = 0; i < n; i++) sure[i] *= clamp(near[i] * 3);
    const t = mk(w, h),
      q = t.getContext('2d', { willReadFrequently: true }),
      k = w / c.width;
    q.imageSmoothingQuality = 'high';
    q.drawImage(maskCanvas(sure, N, N), x0 * k, y0 * k, side * k, side * k);
    const add = q.getImageData(0, 0, w, h).data;
    for (let i = 0; i < a.length; i++) a[i] = Math.max(a[i], add[i * 4 + 3] / 255);
    return border > 4;
  },
};

// A plane of numbers from 0 to 1 as the transparency of a picture
function maskCanvas(a, w, h) {
  const m = mk(w, h),
    g = m.getContext('2d'),
    im = g.createImageData(w, h);
  for (let i = 0; i < a.length; i++) im.data[i * 4 + 3] = 255 * a[i];
  g.putImageData(im, 0, 0);
  return m;
}
// Everything above a limit that is connected to the starting points, on an n x n grid
function flood(a, from, n, limit) {
  const out = new Uint8Array(n * n),
    todo = from.filter(i => i >= 0 && i < n * n && a[i] > limit);
  for (const i of todo) out[i] = 1;
  while (todo.length) {
    const i = todo.pop(),
      x = i % n;
    for (const k of [x ? i - 1 : -1, x < n - 1 ? i + 1 : -1, i - n, i + n])
      if (k >= 0 && k < n * n && !out[k] && a[k] > limit) {
        out[k] = 1;
        todo.push(k);
      }
  }
  return out;
}
// Makes the marked area r cells larger on every side
function grow(a, n, r) {
  const out = new Uint8Array(n * n);
  for (let i = 0; i < n * n; i++)
    if (a[i])
      for (let y = Math.max(0, ((i / n) | 0) - r); y <= Math.min(n - 1, ((i / n) | 0) + r); y++)
        for (let x = Math.max(0, (i % n) - r); x <= Math.min(n - 1, (i % n) + r); x++) out[y * n + x] = 1;
  return out;
}

// Drop stray islands, keep every person that has a face plus anything sizeable they hold.
function keepMain(a, w, h, faces) {
  const id = new Int32Array(w * h),
    q = new Int32Array(w * h),
    size = [0];
  let n = 0;
  for (let s = 0; s < a.length; s++) {
    if (id[s] || a[s] < 0.4) continue;
    id[s] = ++n;
    let e = 1;
    q[0] = s;
    for (let j = 0; j < e; j++) {
      const k = q[j],
        x = k % w;
      if (x && !id[k - 1] && a[k - 1] >= 0.4) {
        id[k - 1] = n;
        q[e++] = k - 1;
      }
      if (x < w - 1 && !id[k + 1] && a[k + 1] >= 0.4) {
        id[k + 1] = n;
        q[e++] = k + 1;
      }
      if (k >= w && !id[k - w] && a[k - w] >= 0.4) {
        id[k - w] = n;
        q[e++] = k - w;
      }
      if (k < a.length - w && !id[k + w] && a[k + w] >= 0.4) {
        id[k + w] = n;
        q[e++] = k + w;
      }
    }
    size[n] = e;
  }
  if (!n) return;
  const best = Math.max(...size.slice(1)),
    keep = new Set(size.map((s, i) => (i && s > best * 0.18 ? i : 0)));
  for (const f of faces || []) {
    const i = id[Math.round((f.y + f.h / 2) * h) * w + Math.round((f.x + f.w / 2) * w)];
    if (i) keep.add(i);
  }
  keep.delete(0);
  const solid = new Float32Array(a.length);
  for (let i = 0; i < a.length; i++) solid[i] = keep.has(id[i]) ? 1 : 0;
  const near = blurPlane(solid, w, h, Math.max(3, Math.round(w / 160)), 2);
  for (let i = 0; i < a.length; i++) if (!solid[i]) a[i] *= clamp(near[i] * 3);
}

// The wall between two locks of hair often stays in the outline as a pale rim. It is easy to recognise when hair and wall have
// different colors: near the outline, a pixel that looks like the wall next to it, and not at all like the hair beside it, goes.
// Only where the background is calm and lighter than the hair: a street says nothing, and a shadow on a cheek looks like a dark wall.
function trimHair(c, a, w, h, faces) {
  const big = (faces || []).filter(f => f.h > 0.07);
  if (!big.length) return;
  const s = mk(w, h),
    g = s.getContext('2d', { willReadFrequently: true }),
    n = w * h;
  g.imageSmoothingQuality = 'high';
  g.drawImage(c, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data,
    r = Math.max(4, Math.round((Math.max(...big.map(f => f.h)) * h) / 14)), // how deep the rim can be
    solid = Float32Array.from(a, v => +(v > 0.5)),
    deep = blurPlane(solid, w, h, r, 1),
    wall = new Float32Array(n),
    hair = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    wall[i] = +(a[i] < 0.04 && deep[i] < 0.5);
    hair[i] = +(deep[i] > 0.97);
  }
  const far = p => blurPlane(p, w, h, r * 2, 2),
    light = i => (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3,
    W = far(wall),
    I = far(hair),
    mean = (on, sum) =>
      [0, 1, 2].map(k => {
        const p = new Float32Array(n);
        for (let i = 0; i < n; i++) p[i] = on[i] * d[i * 4 + k];
        const o = far(p);
        for (let i = 0; i < n; i++) o[i] /= sum[i] + 1e-5;
        return o;
      }),
    B = mean(wall, W),
    F = mean(hair, I),
    busy = far(wall.map((v, i) => v * light(i) ** 2));
  for (let i = 0; i < n; i++) {
    if (a[i] < 0.02 || deep[i] > 0.97 || W[i] < 0.02 || I[i] < 0.02) continue;
    const x = (i % w) / w,
      y = i / w / h;
    if (!big.some(f => x > f.x - f.w * 0.9 && x < f.x + f.w * 1.9 && y > f.y - f.h && y < f.y + f.h * 1.15)) continue;
    const calm =
      1 - clamp((Math.sqrt(Math.max(0, busy[i] / (W[i] + 1e-5) - ((B[0][i] + B[1][i] + B[2][i]) / 3) ** 2)) - 14) / 14);
    if (!calm) continue;
    let fb = 0,
      dot = 0;
    for (let k = 0; k < 3; k++) {
      const u = F[k][i] - B[k][i],
        v = d[i * 4 + k] - B[k][i];
      fb += u * u;
      dot += u * v;
    }
    if (fb < 75 * 75 || F[0][i] + F[1][i] + F[2][i] > B[0][i] + B[1][i] + B[2][i]) continue; // too much alike to tell
    // what is left when the best mix of the two is taken away. Another shade of the wall is fine, another color is skin or clothes.
    const m = dot / fb,
      e = [0, 1, 2].map(k => d[i * 4 + k] - B[k][i] - m * (F[k][i] - B[k][i])),
      grey = (e[0] + e[1] + e[2]) / 3,
      off = Math.hypot(grey, 2 * (e[0] - grey), 2 * (e[1] - grey), 2 * (e[2] - grey));
    if (off < 34) a[i] = Math.min(a[i], lerp(1, clamp((m - 0.1) / 0.5), calm * (1 - clamp((off - 18) / 16))));
  }
}

// Guided filter in a narrow band around the outline: the mask edge follows the real edge in the photo.
function refineMask(c, a, w, h) {
  const s = mk(w, h),
    g = s.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high';
  g.drawImage(c, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data,
    n = w * h,
    I = new Float32Array(n);
  for (let i = 0; i < n; i++) I[i] = (0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2]) / 255;
  const r = Math.max(2, Math.round(Math.max(w, h) / 260)),
    eps = 6e-4,
    bx = p => blurPlane(p, w, h, r, 1);
  const mul = (x, y) => {
    const o = new Float32Array(n);
    for (let i = 0; i < n; i++) o[i] = x[i] * y[i];
    return o;
  };
  const mI = bx(I),
    mP = bx(a),
    cIP = bx(mul(I, a)),
    cII = bx(mul(I, I)),
    A = new Float32Array(n),
    B = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const v = cII[i] - mI[i] * mI[i];
    A[i] = (cIP[i] - mI[i] * mP[i]) / (v + eps);
    B[i] = mP[i] - A[i] * mI[i];
  }
  const mA = bx(A),
    mB = bx(B),
    wide = blurPlane(a, w, h, r * 2, 1),
    out = mk(w, h),
    q = out.getContext('2d'),
    im = q.createImageData(w, h);
  for (let i = 0; i < n; i++) {
    const band = clamp(Math.min(wide[i], 1 - wide[i]) * 12),
      v = clamp((mA[i] * I[i] + mB[i] - 0.08) / 0.84);
    let m = lerp(a[i], 0.5 * v + 0.5 * Math.min(v, a[i] * 1.4), band);
    m = clamp((m - 0.1) / 0.82);
    im.data[i * 4 + 3] = 255 * m;
  }
  q.putImageData(im, 0, 0);
  const full = mk(c.width, c.height),
    f = full.getContext('2d');
  f.imageSmoothingQuality = 'high';
  f.drawImage(out, 0, 0, full.width, full.height);
  return full;
}

// Cut the person out and remove the old background's colour from soft edges, so there is no halo.
function applyMask(c, m) {
  const w = c.width,
    h = c.height,
    out = mk(w, h),
    g = out.getContext('2d', { willReadFrequently: true });
  g.drawImage(c, 0, 0);
  const im = g.getImageData(0, 0, w, h),
    d = im.data,
    md = m.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data;
  const f = Math.max(1, Math.max(w, h) / 700),
    sw = Math.round(w / f),
    sh = Math.round(h / f),
    s = mk(sw, sh),
    q = s.getContext('2d', { willReadFrequently: true });
  q.imageSmoothingQuality = 'high';
  q.drawImage(c, 0, 0, sw, sh);
  const sd = q.getImageData(0, 0, sw, sh).data;
  q.clearRect(0, 0, sw, sh);
  q.drawImage(m, 0, 0, sw, sh);
  const sm = q.getImageData(0, 0, sw, sh).data;
  const W = new Float32Array(sw * sh);
  for (let i = 0; i < W.length; i++) {
    const a = sm[i * 4 + 3] / 255;
    W[i] = a > 0.96 ? 1 : 0;
  }
  const bw = blurPlane(W, sw, sh, 4, 2),
    F = [0, 1, 2].map(k => {
      const p = new Float32Array(sw * sh);
      for (let i = 0; i < p.length; i++) p[i] = sd[i * 4 + k] * W[i];
      return blurPlane(p, sw, sh, 4, 2);
    });
  for (let y = 0, i = 0; y < h; y++)
    for (let x = 0; x < w; x++, i++) {
      const a = md[i * 4 + 3];
      d[i * 4 + 3] = a;
      if (a === 0 || a > 247) continue;
      const j = Math.min(sh - 1, (y / f) | 0) * sw + Math.min(sw - 1, (x / f) | 0);
      if (bw[j] < 0.02) continue;
      const t = 1 - (a / 255) ** 1.6;
      for (let k = 0; k < 3; k++) d[i * 4 + k] = lerp(d[i * 4 + k], F[k][j] / bw[j], t);
    }
  g.putImageData(im, 0, 0);
  return out;
}

function maskInfo(m) {
  const k = Math.min(1, 400 / Math.max(m.width, m.height)),
    w = Math.round(m.width * k),
    h = Math.round(m.height * k),
    s = mk(w, h),
    g = s.getContext('2d', { willReadFrequently: true });
  g.drawImage(m, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data,
    A = (x, y) => d[(y * w + x) * 4 + 3] > 110;
  let l = w,
    r = -1,
    t = h,
    b = -1;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (A(x, y)) {
        if (x < l) l = x;
        if (x > r) r = x;
        if (y < t) t = y;
        if (y > b) b = y;
      }
  if (r < 0) return null;
  const touch = (len, f) => {
    let from = -1,
      c = 0;
    for (let i = 0; i < len; i++)
      if (f(i)) {
        c++;
        if (from < 0) from = i;
      }
    return c > len * 0.03 ? from / len : null;
  };
  return {
    x: l / w,
    y: t / h,
    w: (r - l + 1) / w,
    h: (b - t + 1) / h,
    cut: {
      left: touch(h, y => A(1, y)),
      right: touch(h, y => A(w - 2, y)),
      bottom: touch(w, x => A(x, h - 2)) !== null,
      top: touch(w, x => A(x, 1)) !== null,
    },
  };
}
