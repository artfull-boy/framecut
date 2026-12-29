// Checks measure the real picture. They never invent a click prediction.
const nameOf = l =>
  '\u2068' + (l.kind === 'text' ? [l.a, l.b].filter(Boolean).join(' ').replace(/\n/g, ' ') : l.label || l.kind) + '\u2069';
// Contrast of the letters against what is really behind them, at the worst tenth of the area.
function textContrast(d, t) {
  const W = 480,
    q = W / d.w,
    H = Math.round(d.h * q),
    n = d.layers.indexOf(t),
    r = rectOf(t),
    x = clamp(Math.floor(r.x * q), 0, W - 2),
    y = clamp(Math.floor(r.y * q), 0, H - 2),
    w = clamp(Math.ceil(r.w * q), 1, W - x),
    ht = clamp(Math.ceil(r.h * q), 1, H - y),
    px = render(mk(W, H), d, (l, i) => i < n)
      .getContext('2d')
      .getImageData(x, y, w, ht).data,
    ls = [];
  for (let i = 0; i < px.length; i += 16) ls.push(lumOf(rgbHex(px[i], px[i + 1], px[i + 2])));
  ls.sort((a, b) => a - b);
  const lt = lumOf(t.b?.trim() ? t.gold : t.color),
    worst = lt > 0.4 ? ls[Math.floor(ls.length * 0.9)] : ls[Math.floor(ls.length * 0.1)];
  return (Math.max(lt, worst) + 0.05) / (Math.min(lt, worst) + 0.05);
}
function runChecks(d, P) {
  const out = [],
    tall = d.h > d.w,
    W = d.w,
    H = d.h,
    vis = d.layers.filter(l => !l.hide),
    texts = vis.filter(l => l.kind === 'text' && (l.a + l.b).trim()),
    focal = vis.filter(l => !isStage(l)),
    faces = vis
      .filter(l => l.kind === 'image')
      .flatMap(l =>
        faceRects(l)
          .slice(0, 1)
          .map(f => ({ l, f })),
      );
  const push = (level, title, detail, fix) => out.push({ level, title, detail, fix });
  if (!vis.length) {
    push('warn', 'The canvas is empty', 'Add a photo or pick a template to start.');
    return out;
  }
  if (vis.some(l => l.kind === 'image' && SAMPLE_PIC(l.src)))
    push('warn', 'The person is a sample', 'This person does not exist. Put your own photo in before you publish.', {
      label: 'Replace the photo',
      run: null,
      act: async () => {
        const l = layers().find(x => x.kind === 'image' && SAMPLE_PIC(x.src));
        view = 'edit';
        sel = l.id;
        show();
        await replacePhoto(l);
      },
    });

  // Paper, bars and pictures carry other things. An empty corner of them may sit under the time, and what lies on them is one thing.
  const area = r => r.w * r.h,
    isPanel = l => (l.kind === 'shape' && ['rect', 'receipt', 'bubble'].includes(l.shape)) || (l.kind === 'image' && !l.mask),
    panels = focal.filter(isPanel).map(l => ({ l, r: rectOf(l) })),
    // the height of every line in the smallest place on YouTube, the list beside a video
    lines = new Map(texts.map(t => [t, layText(t).rows.map(r => (r.asc * scaleOf(t) * (tall ? 110 : 168)) / W)])),
    biggest = Math.max(0, ...texts.filter(t => t.role !== 'ep').flatMap(t => lines.get(t))),
    isLabel = t => t.role === 'ep' || (t.role !== 'title' && biggest >= 7 && Math.max(...lines.get(t)) < 7);

  if (!tall) {
    const hit_ = focal
      .filter(l => l.kind !== 'image' && l.kind !== 'patch')
      .map(l => ({ l, a: overlap(rectOf(l), STAMP) }))
      .filter(
        x => x.a > area(STAMP) * 0.06 && !(isPanel(x.l) && x.a < area(rectOf(x.l)) * 0.2) && area(rectOf(x.l)) < W * H * 0.4,
      );
    hit_.length
      ? push(
          'bad',
          `The video length covers “${nameOf(hit_[0].l)}”`,
          'YouTube prints the length in the bottom right corner on every screen.',
          {
            label: 'Move it clear',
            run: () => {
              for (const { l } of hit_) {
                const r = rectOf(l),
                  up = r.y + r.h - STAMP.y + 9,
                  left = r.x + r.w - STAMP.x + 9,
                  over = Math.max(0, r.x + r.w - W * 0.98),
                  fr = d.layers.filter(q => !q.hide && q.kind === 'image').flatMap(q => faceRects(q)); // the shorter way out that does not land on a face
                const best = [
                  [over, up],
                  [left, 0],
                ]
                  .map(([dx, dy]) => {
                    const q = { x: r.x - dx, y: r.y - dy, w: r.w, h: r.h };
                    return {
                      dx,
                      dy,
                      v:
                        fr.reduce((n, f) => n + overlap(q, f) / (f.w * f.h), 0) * 6 +
                        (q.x < W * 0.01 || q.y < 0 ? 4 : 0) +
                        (dx + dy) / W,
                    };
                  })
                  .sort((a, b) => a.v - b.v)[0];
                l.x -= best.dx;
                l.y -= best.dy;
              }
            },
          },
        )
      : push('ok', 'Clear of the video length', 'Nothing important sits under the time.');
  }

  const outside = focal
    .filter(l => ['text', 'emoji', 'flag'].includes(l.kind))
    .map(l => ({ l, r: rectOf(l) }))
    .filter(({ r }) => r.x < -r.w * 0.03 || r.y < -r.h * 0.03 || r.x + r.w > W + r.w * 0.03 || r.y + r.h > H + r.h * 0.03);
  if (outside.length)
    push('bad', `“${nameOf(outside[0].l)}” is cut off by the edge`, 'Part of it is outside the picture.', {
      label: 'Bring it back in',
      run: () => {
        for (const { l } of outside) {
          keepInside(l, d);
          if (!tall && l.kind === 'text') clearStamp(l, d);
        }
      },
    });

  const n = texts.filter(t => !isLabel(t)).reduce((s, t) => s + splitWords(t.a + ' ' + t.b).length, 0);
  if (n > 6)
    push(
      'warn',
      `${n} words is a lot to read`,
      'Among videos that broke out, half of those with text used five words or fewer. Move detail to the title.',
    );
  else
    push(
      'ok',
      n ? `${n} word${n > 1 ? 's' : ''} on the picture` : 'No words on the picture',
      n
        ? 'Short enough to read while scrolling.'
        : 'Fine when the picture tells the story. Most big travel channels work this way.',
    );

  const tiny = texts
    .filter(t => t.role !== 'ep')
    .map(t => ({ t, px: Math.min(...lines.get(t)) }))
    .sort((a, b) => a.px - b.px)[0];
  if (tiny)
    tiny.px < 4 || (tiny.px < 7 && biggest < 7)
      ? push(
          'bad',
          `“${nameOf(tiny.t)}” is too small`,
          `Its smallest line is only ${tiny.px.toFixed(1)} px tall in the suggested list on a computer.`,
          {
            label: 'Make it bigger',
            run: () => {
              const was = scaleOf(tiny.t);
              bigLines(tiny.t, d);
              const px = (tiny.px * scaleOf(tiny.t)) / was;
              if (px < 9) scaleText(tiny.t, 9 / px);
              keepInside(tiny.t, d);
              if (!tall) clearStamp(tiny.t, d);
            },
          },
        )
      : push(
          'ok',
          tiny.px < 7 ? 'The big words are readable at the smallest size' : 'Words readable at the smallest size',
          `The smallest line is ${tiny.px.toFixed(0)} px tall in the suggested list${tiny.px < 7 ? ', so keep the message in the big words' : ''}.`,
        );

  for (const t of texts) {
    if (t.box || t.out >= 6 || t.out2 || t.depth) continue;
    const cr = textContrast(d, t),
      min = t.shadow >= 8 ? 1.45 : 2.4;
    if (cr < min) {
      push(
        'bad',
        `“${nameOf(t)}” fades into the picture`,
        `Contrast is ${cr.toFixed(1)} to 1 at the worst spot. Aim for at least ${min}.`,
        {
          label: 'Add an outline',
          run: () =>
            Object.assign(t, {
              out: 14,
              outc: lumOf(t.color) > 0.4 ? '#17100a' : '#ffffff',
              depth: Math.max(t.depth || 0, 6),
              soft: 0,
            }),
        },
      );
      break;
    }
  }

  const main = faces.sort((a, b) => b.f.h - a.f.h)[0];
  if (main) {
    const s = main.f.h / H,
      i = d.layers.indexOf(main.l);
    s < 0.13
      ? push('warn', 'The face is very small', 'Good for scale shots. For a reaction or a story about you, go bigger.')
      : push('ok', `The face fills ${Math.round(s * 100)}% of the height`, 'The expression stays readable on a phone.');
    const over = focal
      .filter(l => d.layers.indexOf(l) > i && l !== main.l && l.kind !== 'image' && l.shape !== 'ring')
      .map(l => ({
        l,
        a:
          overlap(rectOf(l), {
            x: main.f.x + main.f.w * 0.08,
            y: main.f.y + main.f.h * 0.1,
            w: main.f.w * 0.84,
            h: main.f.h * 0.85,
          }) /
          (main.f.w * main.f.h),
      }))
      .filter(x => x.a > 0.06);
    if (over.length)
      push(
        'bad',
        `“${nameOf(over[0].l)}” covers the face`,
        'Keep the eyes and mouth clear.',
        main.l.mask
          ? {
              label: 'Send it behind',
              run: () => {
                const ls = d.layers,
                  l = over[0].l;
                ls.splice(ls.indexOf(l), 1);
                ls.splice(ls.indexOf(main.l), 0, l);
              },
            }
          : null,
      );
    if (main.f.x < 0 || main.f.x + main.f.w > W || main.f.y < -main.f.h * 0.05)
      push('warn', 'The face runs out of the frame', 'Pull it back in unless you meant to crop it.');
  }

  const me = vis.find(l => l.role === 'portrait' && l.mask) || vis.find(l => l.kind === 'image' && l.mask && faceRects(l).length);
  if (me) {
    const c = infoOf(me.mask)?.cut || {},
      r = { l: me.x - me.w / 2, r: me.x + me.w / 2, t: me.y - me.h / 2 },
      bottom = rectOf(me),
      L = me.flip ? c.right : c.left,
      R = me.flip ? c.left : c.right,
      end = bottom.y + bottom.h;
    if (c.bottom && end < H - 4 && !me.r)
      push('bad', 'The person is floating', 'The photo ends above the bottom of the frame.', {
        label: 'Bring down',
        run: () => (me.y += H - end + 6),
      });
    else if (
      !me.r &&
      ((L != null && r.l > 4 && r.t + L * me.h < H - 20) || (R != null && r.r < W - 4 && r.t + R * me.h < H - 20))
    )
      push(
        'warn',
        'An arm stops in mid air',
        'It was cut by the edge of the photo. Move the person toward that side, or go bigger.',
        {
          label: 'Push to the edge',
          run: () => {
            if (L != null && r.l > 4) me.x -= r.l + 4;
            else me.x += W - r.r + 4;
          },
        },
      );
    const sep = me.stroke ? null : edgeContrast(d, me);
    if (sep != null)
      sep < 11
        ? push('warn', 'The person blends into the background', 'Light and dark are nearly the same along the outline.', {
            label: 'Separate them',
            run: () => {
              me.adj = { ...me.adj, rim: 70, light: (me.adj?.light || 0) + 8 };
              const bg = vis.find(l => l.role === 'bg' && l.kind === 'image');
              if (bg) {
                bg.adj = { ...bg.adj, light: (bg.adj?.light || 0) - 18 };
                bg.blur = Math.max(bg.blur || 0, 5);
              }
            },
          })
        : push('ok', 'The person stands out from the background', 'There is clear separation along the outline.');
  }
  const soft = vis
    .filter(l => l.kind === 'image' && pic(l.src) && !l.blur && !isShipped(l.src))
    .map(l => ({ l, k: ((l.w / (l.crop?.[2] || 1)) * 1.5) / pic(l.src).w }))
    .filter(x => x.k > 1.6)
    .sort((a, b) => b.k - a.k)[0];
  if (soft)
    push(
      'warn',
      `“${nameOf(soft.l)}” is a small photo`,
      `It is ${pic(soft.l.src).w} px wide and stretched ${soft.k.toFixed(1)} times, so it will look soft on a TV. Use the original file from your camera or phone.`,
    );
  const things = focal.filter(l => {
    const r = rectOf(l);
    return l.shape !== 'line' && !panels.some(p => p.l !== l && area(p.r) > area(r) && overlap(p.r, r) > area(r) * 0.7);
  }).length;
  if (things > 6)
    push(
      'warn',
      `${things} separate things to look at`,
      'Three or four are easier to take in. Try hiding one and see if the idea still works.',
    );
  const emo = focal.filter(l => l.kind === 'emoji').length;
  if (emo > 1) push('warn', `${emo} emoji`, 'One can help. Several look like a template.');
  const clean = s => splitWords((s || '').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, '')),
    tw = new Set(clean(P.title)),
    rep = texts.flatMap(t => clean(t.a + ' ' + t.b)),
    same = rep.filter(w => w.length > 2 && tw.has(w));
  if (P.title && rep.length > 1 && same.length / rep.length > 0.6)
    push(
      'warn',
      'The picture repeats the title',
      'They always appear together. Let the picture add something the title does not say.',
    );
  const rank = { bad: 0, warn: 1, ok: 2 };
  return out.sort((a, b) => rank[a.level] - rank[b.level]);
}
// Breaks one long line into big ones and keeps the block where it was
function bigLines(l, d) {
  retext(l, () => breakLines(l, Math.min(d.w, d.h) * 0.1));
  keepInside(l, d);
  if (d.w > d.h) clearStamp(l, d);
}
function keepInside(l, d) {
  let r = rectOf(l);
  const m = d.w * 0.02,
    k = Math.min(1, (d.w - 2 * m) / r.w, (d.h - 2 * m) / r.h);
  if (k < 1) {
    if (l.kind === 'text') scaleText(l, k);
    else {
      l.w *= k;
      l.h *= k;
    }
    r = rectOf(l);
  }
  l.x += Math.max(0, m - r.x) - Math.max(0, r.x + r.w - (d.w - m));
  l.y += Math.max(0, m - r.y) - Math.max(0, r.y + r.h - (d.h - m));
}
function edgeContrast(d, me) {
  // mean lightness step across the outline
  const w = 480,
    ht = Math.round((w * d.h) / d.w),
    i = d.layers.indexOf(me),
    full_ = render(mk(w, ht), d, (l, j) => j <= i)
      .getContext('2d')
      .getImageData(0, 0, w, ht).data,
    m = mk(w, ht),
    g = m.getContext('2d', { willReadFrequently: true }),
    s = w / d.w,
    [u, v, cw, ch] = me.crop || [0, 0, 1, 1],
    im = levelOf(me.src, me.mask, 1000);
  g.setTransform(s, 0, 0, s, 0, 0);
  g.translate(me.x, me.y);
  g.rotate(((me.r || 0) * Math.PI) / 180);
  if (me.flip) g.scale(-1, 1);
  g.drawImage(im, u * im.width, v * im.height, cw * im.width, ch * im.height, -me.w / 2, -me.h / 2, me.w, me.h);
  const A = g.getImageData(0, 0, w, ht).data,
    L = o => {
      const y = 0.3 * full_[o] + 0.59 * full_[o + 1] + 0.11 * full_[o + 2];
      return 116 * Math.cbrt(Math.max(0.0089, (y / 255) ** 2.2)) - 16;
    };
  let sum = 0,
    n = 0;
  for (let y = 4; y < ht - 4; y += 2)
    for (let x = 4; x < w - 4; x++) {
      const o = (y * w + x) * 4;
      if (A[o + 3] > 127 && A[o - 1] <= 127) {
        if (A[o - 13] < 30) {
          sum += Math.abs(L(o + 16) - L(o - 16));
          n++;
        }
      } else if (A[o + 3] > 127 && A[o + 7] <= 127) {
        if (A[o + 19] < 30) {
          sum += Math.abs(L(o - 16) - L(o + 16));
          n++;
        }
      }
    }
  return n > 20 ? sum / n : null;
}
