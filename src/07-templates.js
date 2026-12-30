// Templates. Each one builds ordinary layers from your own photos and words, so everything in it can be moved, changed, hidden or deleted.
const sidesOf = s => {
  const m = (s || '').split(/\s*(?:\bvs\.?\b|ضد|→|\/|\|)\s*/i).filter(Boolean);
  return m.length >= 2 ? m.slice(0, 2) : null;
};
const LOOK0 = { look: 'vlog', color: '#ffffff', gold: GOLD, line: false }; // the channel look, kept for the next videos
const isShipped = id => !!pic(id)?.shipped || !!PICS[id];
const shotOf = P => P.shot || P.place || P.me;
// Every design is filled from the start, with a vlogger and a vlog that do not exist. Whatever you add takes the place of the sample.
const SAMPLE = { shot: 'vlogger', me: 'vloggercut', place: 'galata', thing: 'coffee', number: '5€ vs 500€', country: 'tr' };
let sampleTalk; // the language of the sample titles
const talk = l => {
  sampleTalk = l;
  Object.assign(
    SAMPLE,
    l === 'en'
      ? { a: 'FIRST DAY IN', b: 'ISTANBUL', ep: 'PART 1', title: 'My first day in Istanbul' }
      : l === 'fr'
        ? { a: 'PREMIER JOUR À', b: 'ISTANBUL', ep: 'PARTIE 1', title: 'Mon premier jour à Istanbul' }
        : { a: 'أول نهار ف', b: 'إسطنبول', ep: 'الجزء الأول', title: 'أول نهار ف إسطنبول' },
  );
};
talk('ar');
// The website shows the sample in the language of the page you came from, or else of your browser. The file always starts in Arabic.
if (ABOUT.site) {
  const from = document.referrer.startsWith(location.origin) ? document.referrer : '',
    speaks = l => (from ? from.includes(`/${l}/`) : navigator.languages.some(n => n.startsWith(l)));
  if (!speaks('ar')) talk(speaks('fr') ? 'fr' : 'en');
}
// Most templates bring their own person, place and story, so the page shows what each one is for.
const sampleOf = id => {
  const { ar, en, fr, ...own } = tplOf(id)?.sample || {},
    words = { ar, en, fr }[sampleTalk];
  return {
    ...SAMPLE,
    ...own,
    ...words,
    title: words?.title || (words ? `${words.a || ''} ${words.b || ''}`.trim() : SAMPLE.title),
  };
};
// The sample pictures of a template, loaded before it is drawn
const readySample = id => {
  const s = sampleOf(id);
  return Promise.all(PARTS.map(k => shipped(s[k])));
};
function full(P, id) {
  const needs = tplOf(id)?.needs || [],
    SAMPLE = sampleOf(id),
    own = (P.a || P.b || '').trim(),
    F = {
      ...P,
      me: P.me || SAMPLE.me,
      place: P.place || SAMPLE.place,
      thing: P.thing || SAMPLE.thing,
      // a photo that already has a title on it only lends the person, so two titles never sit on top of each other
      shot: P.written ? P.place || SAMPLE.place : P.shot || P.place || P.me || SAMPLE.shot,
      mix: P.written ? !!P.me : !P.shot && !!P.place && !!P.me,
      own: P, // what the creator really added, without the sample
      sample: SAMPLE,
    };
  if (!own) {
    F.a = SAMPLE.a;
    F.b = SAMPLE.b;
    F.ep = P.ep || SAMPLE.ep;
    F.country = P.country || SAMPLE.country;
    F.title = P.title || SAMPLE.title;
  }
  if (needs.includes('number')) F.number = P.number || SAMPLE.number;
  if (needs.includes('country')) F.country = P.country || SAMPLE.country;
  if (needs.includes('from')) F.from = P.from || (P.country === SAMPLE.from ? SAMPLE.country : SAMPLE.from);
  return F;
}
const cutMask = src => (src && pic(src)?.mask) || '';

function buildTemplate(id, P) {
  const T = tplOf(id);
  if (T.mine) return buildMine(T, P);
  const size = sizeFor(P.fmt),
    tall = P.fmt === 'tall',
    doc = { ...size, layers: [] },
    W = doc.w,
    H = doc.h,
    look = { ...LOOK0, ...P.look },
    a = (P.a || '').trim(),
    b = (P.b || '').trim(),
    rtl = dirOf({ a, b }) === 'rtl';
  const add = l => {
      doc.layers.push(l);
      return l;
    },
    mask = cutMask(P.me),
    cut = infoOf(mask)?.cut || {};
  let side = cut.left != null && cut.left < 0.62 && cut.right == null ? 'left' : 'right'; // an arm that leaves the photo high up has to leave the thumbnail on the same side
  if (P.side) side = P.side;
  const S = side === 'right' ? 1 : -1,
    px = f => (S > 0 ? f : 1 - f),
    area = (x0, x1, y0, y1) => (S > 0 ? [x0, y0, x1, y1] : [1 - x1, y0, 1 - x0, y1]);
  const bg = (src, o = {}, adj = {}, blur = 0, label = 'Background') =>
    add(layer('image', label, { role: 'bg', lock: true, src, ...cover(src, doc, o), adj, blur }));
  const shade = (sd, h_, o = {}) =>
    add(
      sd === 'edges'
        ? shadeLayer({ label: 'Dark edges', x: W / 2, y: H / 2, w: W, h: H, side: 'edges', power: 70, lock: true, ...o })
        : sd === 'bottom'
          ? shadeLayer({ x: W / 2, y: H - (H * h_) / 2, w: W, h: H * h_, lock: true, ...o })
          : sd === 'top'
            ? shadeLayer({
                label: 'Top shade',
                side: 'top',
                x: W / 2,
                y: (H * h_) / 2,
                w: W,
                h: H * h_,
                lock: true,
                power: 75,
                ...o,
              })
            : shadeLayer({
                label: 'Side shade',
                side: sd,
                x: sd === 'left' ? (W * h_) / 2 : W - (W * h_) / 2,
                y: H / 2,
                w: W * h_,
                h: H,
                lock: true,
                power: 80,
                ...o,
              }),
    );
  const person = (o, extra = {}, src = P.me, label = 'Portrait') => {
    const m = cutMask(src),
      place = extra.on,
      away = extra.away;
    delete extra.on;
    delete extra.away;
    const q = !m || extra.free ? placePerson(src, m, doc, o) : settle(src, m, doc, o, away && rectOf(away), S);
    delete extra.free;
    return add(
      layer('image', label, {
        role: src === P.me ? 'portrait' : '',
        src,
        mask: m,
        ...q,
        shadow: 16,
        adj: {
          contrast: 10,
          pop: 22,
          face: 14,
          color: 6,
          ...(place ? { ...seat(src, m, place), rim: 26, rimColor: rimFrom(place) } : {}),
        },
        ...(look.line ? { stroke: 7, edge: '#ffffff' } : {}),
        ...extra,
      }),
    );
  };
  // Put a finished layer under another one
  const under = (l, top) => {
    const ls = doc.layers;
    if (!l || !top) return;
    ls.splice(ls.indexOf(l), 1);
    ls.splice(ls.indexOf(top), 0, l);
  };
  const styled = (name, o) => {
    const L = LOOKS[name] || LOOKS.vlog,
      own = {
        font: L.font,
        font2: L.font2 || '',
        arr: L.arr,
        hs: L.hs,
        lead: L.lead ?? 12,
        color: L.color || look.color,
        gold: L.gold || look.gold,
        ...PLAIN,
        ...L.p,
        look: name,
      };
    return { ...own, ...o };
  };
  const title = (ar, o = {}) => {
    const { lk, ...r } = o;
    if (!a && !b && !r.a && !r.b) return null;
    const l = textIn(doc, ar, { label: 'Title', role: 'title', a, b, align: 'center', ...styled(lk || look.look, r) });
    clearStamp(l, doc);
    return add(l);
  };
  const small = (t, ar, o = {}) => t && add(textIn(doc, ar, { label: t, a: t, b: '', ...styled(o.lk || 'thick', o) }));
  const badge = (x = 91, y = 61) => {
    if (!P.ep) return null;
    const l = textLayer({
      label: 'Episode',
      role: 'ep',
      a: P.ep,
      b: '',
      ...styled('badge', {}),
      fs: tall ? 34 : 29,
      mw: W * 0.4,
    });
    l.x = x < W / 2 ? 19 + l.w / 2 : W - 19 - l.w / 2;
    l.y = y;
    return add(l);
  };
  const emoji = (x, y, s, o = {}) => P.emoji && add(layer('emoji', 'Emoji', { a: P.emoji, x, y, w: s, h: s, shadow: 9, ...o }));
  const flag = (x, y, w, o = {}) =>
    P.country &&
    FLAG_SVG[P.country] &&
    add(layer('flag', countryName(P.country), { code: P.country, x, y, w, h: w * 0.734, look: 'wave', shadow: 9, ...o }));
  // An emoji at the free end of a line, like a sticker added by hand. It never covers the words or a face.
  const emojiBy = (t, k = 1) => {
    if (!t || !P.emoji) return null;
    const R = layText(t),
      z = scaleOf(t, R),
      rows = R.rows.map(r => ({ x: t.x - t.w / 2 + r.x * z, y: t.y - t.h / 2 + r.top * z, w: r.w * z, h: (r.bot - r.top) * z })),
      end = R.dir === 'rtl' ? -1 : 1,
      s0 = clamp(rows[0].h * 1.14, Math.min(W, H) * 0.112, Math.min(W, H) * 0.17) * k,
      faces = doc.layers.flatMap(l => faceRects(l)).filter(f => f.h > H * 0.05),
      people = doc.layers.filter(l => l.kind === 'image' && l.mask),
      last = rows.at(-1),
      tip = r => (end > 0 ? r.x + r.w : r.x);
    let best = 1e9,
      out = null;
    for (const s of [s0, s0 * 0.85, s0 * 0.7]) {
      const places = [
        ...rows.map(r => [tip(r) + end * s * 0.62, r.y + r.h / 2 - H * 0.005]),
        // beside a short first line, just above the longer one under it
        [tip(rows[0]) + end * s * 0.62, Math.min(rows[0].y + rows[0].h / 2, (rows[1]?.y ?? H) - s * 0.47)],
        [tip(rows[0]) - end * s * 0.45, rows[0].y - s * 0.56],
        [tip(last) - end * s * 0.45, last.y + last.h + s * 0.62],
        [t.x, rows[0].y - s * 0.6],
      ];
      places.forEach(([x, y], i) => {
        const box = { x: x - s / 2, y: y - s / 2, w: s, h: s },
          outside = overlap(box, { x: W * 0.012, y: H * 0.012, w: W * 0.976, h: H * 0.976 }) < s * s * 0.999 ? 9 : 0,
          hit = q => overlap(box, q) / (s * s),
          v =
            outside +
            rows.reduce((n, r) => n + hit(r) * 6, 0) +
            faces.reduce((n, f) => n + hit(f) * 12, 0) +
            people.reduce((n, l) => n + bodyIn(l, box) * 2.5, 0) +
            (tall ? 0 : hit(STAMP) * 4) +
            (1 - s / s0) * 1.2 +
            i * 0.06;
        if (v < best) {
          best = v;
          out = [x, y, s];
        }
      });
    }
    return best < 3 ? emoji(...out) : null;
  };
  // The calmest free area for a title: away from faces, away from busy detail
  const spot = (src, areas) => {
    const l = doc.layers.find(q => q.src === src),
      fr = l ? faceRects(l) : [],
      c = mk(320, (320 * H) / W);
    render(c, { ...doc, layers: [l] });
    const m = busyMap(c, 16, tall ? 28 : 9);
    return areas
      .map((q, i) => {
        const r = { x: q[0] * W, y: q[1] * H, w: (q[2] - q[0]) * W, h: (q[3] - q[1]) * H },
          hit = fr.reduce(
            (s, f) => s + overlap(r, { x: f.x - f.w * 0.3, y: f.y - f.h * 0.5, w: f.w * 1.6, h: f.h * 2.2 }) / (f.w * f.h),
            0,
          );
        return { q, v: m.at(...q) + hit * 3 + i * 0.035 };
      })
      .sort((x, y) => x.v - y.v)[0].q;
  };
  // Slide a title away from the faces in the picture, and make it a little smaller if that is not enough
  const clearFace = (t, lo = 0.02, hi = 0.98) => {
    const fr = doc.layers
      .filter(l => l.kind === 'image')
      .flatMap(l => faceRects(l))
      .filter(f => f.h > H * 0.08)
      .map(f => ({ x: f.x - f.w * 0.16, y: f.y - f.h * 0.3, w: f.w * 1.32, h: f.h * 1.36 }));
    for (let i = 0; i < 14; i++) {
      const r = rectOf(t),
        f = fr.find(q => overlap(r, q) > 0);
      if (!f) return;
      const dx = r.x + r.w / 2 < f.x + f.w / 2 ? f.x - r.x - r.w : f.x + f.w - r.x,
        to = clamp(t.x + dx, W * lo + r.w / 2, W * hi - r.w / 2);
      if (Math.abs(to - t.x) > 1) t.x = to;
      else scaleText(t, 0.94);
    }
  };
  T.build({
    under,
    clearFace,
    P,
    W,
    H,
    tall,
    doc,
    add,
    look,
    a,
    b,
    rtl,
    S,
    side,
    px,
    area,
    bg,
    shade,
    person,
    title,
    small,
    badge,
    emoji,
    emojiBy,
    flag,
    spot,
    styled,
    mask,
  });
  return doc;
}

const TEMPLATES = [
  {
    id: 'vlog',
    name: 'Vlog title',
    group: 'vlog',
    needs: ['shot'],
    why: 'Your whole photo, a small white line and one big yellow word. The classic travel vlog look.',
    build: k => {
      const { tall, W, H, P, rtl } = k,
        src = shotOf(P),
        a_ = pic(src),
        f = facesOf(src)[0];
      let fx = 0.5;
      if (f && tall) {
        const vis = Math.min(1, W / H / (a_.w / a_.h)),
          pad = f.w * 0.28;
        fx = clamp(0.5, f.x + f.w + pad - vis / 2, f.x - pad + vis / 2);
        if (f.w + pad * 2 > vis) fx = f.x + f.w / 2;
      }
      k.bg(src, { fy: 0.4, fx });
      if (P.mix && k.mask)
        k.person(tall ? { faceH: 0.25, cx: 0.5, cy: 0.46 } : { faceH: 0.42, cx: k.px(0.76), cy: 0.42 }, { on: P.place });
      k.shade('bottom', 0.41, { power: 93 });
      const al = rtl ? 'right' : 'left',
        q =
          P.mix && k.mask
            ? tall
              ? [0.06, 0.62, 0.94, 0.84]
              : k.S > 0
                ? [0.03, 0.16, 0.5, 0.6]
                : [0.5, 0.16, 0.97, 0.6]
            : k.spot(
                src,
                tall
                  ? [
                      [0.06, 0.085, 0.94, 0.33],
                      [0.06, 0.62, 0.94, 0.84],
                    ]
                  : [
                      [0.53, 0.1, 0.985, 0.455],
                      [0.015, 0.16, 0.47, 0.515],
                      [0.3, 0.06, 0.755, 0.4],
                      [0.03, 0.52, 0.485, 0.9],
                    ],
              ),
        t = k.title(q, { align: al, v: 'top' });
      if (t) k.clearFace(t);
      k.emojiBy(t);
      k.badge(q[0] < 0.3 && q[1] < 0.2 && !tall ? W : 0);
    },
  },
  {
    id: 'arrive',
    name: 'You in front',
    group: 'vlog',
    needs: ['me', 'cut', 'place'],
    why: 'You on one side, the place behind you, the flag for the country and the title at the bottom.',
    build: k => {
      const { tall, W, H, P, px } = k;
      k.bg(P.place, { zoom: 1.02, fx: px(0.42) }, { color: 10, contrast: 8, pop: 12 });
      const sh = k.shade('bottom', 0.5, { power: 95 });
      k.flag((tall ? 0.5 : px(0.29)) * W, (tall ? 0.16 : k.S > 0 ? 0.3 : 0.22) * H, tall ? 270 : k.S > 0 ? 236 : 208);
      const t = k.title(tall ? [0.06, 0.68, 0.94, 0.9] : k.S > 0 ? [0.035, 0.55, 0.57, 0.955] : [0.43, 0.4, 0.97, 0.785]);
      k.under(
        k.person(tall ? { faceH: 0.24, cx: 0.5, cy: 0.5 } : { faceH: 0.44, cx: px(0.8), cy: 0.43 }, {
          on: P.place,
          away: tall ? null : t,
        }),
        tall ? sh : t,
      );
      k.badge(tall || k.S > 0 ? 0 : W);
    },
  },
  {
    id: 'line',
    name: 'One line',
    group: 'vlog',
    needs: ['me', 'cut', 'place'],
    why: 'The outlined title across the bottom, on one line, with the emoji beside it.',
    build: k => {
      const { tall, W, P, px } = k;
      k.bg(P.place, { zoom: 1.02, fx: px(0.42) }, { color: 10, contrast: 8, pop: 12 });
      const sh = tall && k.shade('bottom', 0.5, { power: 90 }),
        t = k.title(tall ? [0.05, 0.72, 0.95, 0.84] : k.area(P.emoji ? 0.125 : 0.03, 0.765, 0.765, 0.955), {
          lk: 'outlined',
          align: tall ? 'center' : k.S > 0 ? 'left' : 'right',
        });
      k.under(
        k.person(tall ? { faceH: 0.25, cx: 0.5, cy: 0.46 } : { faceH: 0.45, cx: px(0.76), cy: 0.42 }, {
          on: P.place,
          away: tall ? null : t,
        }),
        sh || t,
      );
      if (t && !tall && k.S < 0) k.clearFace(t, 0.02, P.emoji ? 0.875 : 0.98);
      if (t && !tall)
        k.emoji(k.S > 0 ? t.x - t.w / 2 - 66 : t.x + t.w / 2 + 66, t.y, 122, { stroke: 1.5, edge: '#491700', shadow: 12 });
      k.badge(tall || k.S > 0 ? 0 : W);
    },
  },
  {
    id: 'quiet',
    name: 'No words',
    group: 'vlog',
    needs: ['me', 'cut', 'place'],
    why: 'You, the place and the flag. The video title does the talking, as most big travel channels do.',
    build: k => {
      const { tall, W, H, P, px } = k;
      k.bg(P.place, { zoom: 1.03, fx: px(0.36) }, { color: 14, contrast: 12, pop: 20 });
      k.shade('bottom', 0.3, { power: 70 });
      k.person(tall ? { faceH: 0.27, cx: 0.5, cy: 0.55 } : { faceH: 0.43, cx: px(0.7), cy: 0.39 }, { on: P.place });
      k.flag((tall ? 0.17 : px(0.095)) * W, (tall ? 0.09 : 0.16) * H, tall ? 150 : 148, {
        look: 'round',
        h: tall ? 150 : 148,
        shadow: 14,
      });
    },
  },
  {
    id: 'behind',
    name: 'Word behind you',
    group: 'vlog',
    needs: ['me', 'cut', 'place', 'word'],
    why: 'One huge word between you and the scene. The overlap gives real depth.',
    build: k => {
      const { tall, P, a, b } = k;
      k.bg(P.place, { zoom: 1.08 }, { light: -16, color: 8, contrast: 8 }, 3);
      k.shade('top', 0.75, { power: 72 });
      k.shade('bottom', 0.35, { power: 80 });
      const t = k.title(tall ? [0.03, 0.1, 0.97, 0.36] : [0.02, 0.05, 0.98, 0.67], {
        a: b ? '' : a,
        b,
        font: 'Lalezar',
        hs: 1,
        align: 'center',
        v: 'top',
        shadow: 20,
      });
      if (t) t.label = 'Word behind you';
      k.person(tall ? { faceH: 0.28, cx: 0.5, cy: 0.415 } : { faceH: 0.42, cx: 0.5, cy: 0.6 }, { on: P.place, shadow: 26 });
    },
  },
  {
    id: 'point',
    name: 'Point at it',
    group: 'story',
    needs: ['me', 'cut', 'place'],
    why: 'Circle the odd detail and point at it. Drag the circle and the arrow onto the thing people should notice.',
    build: k => {
      const { tall, W, H, P, px, S } = k;
      const at = pic(P.place)?.spot;
      const back = k.bg(
        P.place,
        // in a Short a detail low in the photo needs more zoom to get above your head
        { zoom: at ? (tall ? clamp(0.82 / (1 - at[1]), 1.6, 2.6) : 1.45) : 1.04, fx: px(0.4) },
        { color: 12, contrast: 12, pop: 18 },
      );
      const sh = k.shade('bottom', 0.5, { power: 90 }),
        c = render(mk(320, (320 * H) / W), { ...k.doc, layers: [back] }),
        m = busyMap(c, 32, 18),
        r = tall ? 125 : 128;
      let best = null; // ring the most detailed spot on the free side
      for (let u = 0.14; u < 0.39; u += 0.03)
        for (let v = 0.2; v < 0.36; v += 0.03) {
          const x = tall ? u + 0.22 : px(u),
            z = m.at(x - 0.05, v - 0.09, x + 0.05, v + 0.09);
          if (!best || z > best.z) best = { z, x, v };
        }
      if (at) {
        // Move the photo so the detail sits in the free part: beside you, or above your head in a Short
        back.x = clamp((tall ? 0.42 : px(0.3)) * W - (at[0] - 0.5) * back.w, W - back.w / 2, back.w / 2);
        back.y = clamp((tall ? 0.18 : 0.33) * H - (at[1] - 0.5) * back.h, H - back.h / 2, back.h / 2);
      }
      const rx = at ? back.x + (at[0] - 0.5) * back.w : best.x * W,
        ry = at ? back.y + (at[1] - 0.5) * back.h : tall ? best.v * 0.62 * H : Math.max(best.v * H, r + 30);
      const t = k.title(
        tall ? [0.06, 0.7, 0.94, 0.9] : S > 0 ? [0.035, 0.6, 0.58, 0.955] : [0.5, 0.56, 0.975, 0.79],
        S > 0 || tall ? {} : { arr: 'beside', hs: 1.25 },
      );
      k.under(
        k.person(tall ? { faceH: 0.23, cx: 0.5, cy: 0.55 } : { faceH: 0.46, cx: px(0.8), cy: 0.44 }, {
          on: P.place,
          away: tall ? null : t,
        }),
        tall ? sh : t,
      );
      k.add(
        layer('shape', 'Circle around', {
          shape: 'ring',
          x: rx,
          y: ry,
          w: r * 2,
          h: r * 2,
          t: 13,
          color: '#ff1f2d',
          edge: '#ffffff',
          stroke: 4,
          shadow: 10,
        }),
      );
      const x0 = tall ? Math.min(W * 0.9, rx + 290) : px(0.53) * W,
        y0 = tall ? ry + 215 : t && overlap(rectOf(t), { x: x0 - 40, y: 0, w: 80, h: 0.68 * H }) ? rectOf(t).y - 12 : 0.68 * H,
        n = Math.hypot(x0 - rx, y0 - ry);
      k.add(
        fitArrow(
          layer('shape', 'Arrow', {
            shape: 'arrow',
            x: 0,
            y: 0,
            pts: [x0, y0, rx + ((x0 - rx) / n) * (r + 14), ry + ((y0 - ry) / n) * (r + 14)],
            bend: tall ? -0.2 : S * 0.2,
            t: 25,
            color: '#ff1f2d',
            edge: '#ffffff',
            stroke: 5,
            shadow: 10,
          }),
        ),
      );
    },
  },
  {
    id: 'split',
    name: 'This or that',
    group: 'challenge',
    needs: ['place', 'thing', 'number'],
    sample: { place: 'lamps', thing: 'ferry' },
    why: 'Two places or two prices side by side. Viewers want to know which one wins.',
    build: k => {
      const { tall, W, H, P } = k,
        sd = sidesOf(P.number),
        half = (src, i) => {
          const l = k.add(
            layer('image', i ? 'Second picture' : 'First picture', {
              src,
              adj: i ? { color: 16, contrast: 12, light: 4 } : { color: -10, contrast: 10, light: -6 },
            }),
          );
          if (tall) Object.assign(l, { w: W, h: H / 2 + 4, x: W / 2, y: i ? H * 0.75 : H * 0.25 });
          else {
            const w = W * 0.5 + 50;
            Object.assign(l, { w, h: H, x: i ? W - w / 2 : w / 2, y: H / 2, ...(i ? { sl: 100 } : { sr: 100 }) });
          }
          l.crop = cropTo(src, l.w, l.h);
          return l;
        };
      half(P.place, 0);
      half(P.thing, 1);
      k.add(
        fitArrow(
          layer('shape', 'Dividing line', {
            shape: 'line',
            x: 0,
            y: 0,
            t: 14,
            color: '#ffffff',
            stroke: 0,
            edge: '#111111',
            shadow: 14,
            pts: tall ? [-20, H / 2, W + 20, H / 2] : [W / 2 + 53, -12, W / 2 - 53, H + 12],
          }),
        ),
      );
      k.shade('bottom', 0.4, { power: 80 });
      if (P.me && k.mask)
        k.person(tall ? { faceH: 0.18, cx: 0.5, cy: 0.47 } : { faceH: 0.38, cx: 0.5, cy: 0.55 }, {
          stroke: 7,
          edge: '#ffffff',
          shadow: 22,
        });
      if (sd) {
        const o = { lk: 'thick', shadow: 12 },
          p = k.small(sd[0], tall ? [0.05, 0.05, 0.5, 0.14] : [0.03, 0.05, 0.33, 0.25], { ...o, align: 'left' }),
          q = k.small(sd[1], tall ? [0.5, 0.87, 0.95, 0.95] : [0.67, 0.05, 0.97, 0.25], {
            ...o,
            align: 'right',
            color: k.look.gold,
          }),
          f = Math.min(p.fs, q.fs);
        for (const l of [p, q]) {
          const w = l.w;
          l.fs = f;
          fitText(l);
          l.x += ((l === p ? -1 : 1) * (w - l.w)) / 2;
        }
      }
    },
  },
  {
    id: 'number',
    name: 'The number',
    group: 'challenge',
    needs: ['number'],
    why: 'A price, a day count or a time limit, bigger than everything else.',
    build: k => {
      const { tall, W, H, P, px, a, b } = k,
        n = sidesOf(P.number)?.[1] || P.number,
        src = P.place || P.shot;
      if (src) {
        k.bg(src, { zoom: 1.08, fx: px(0.42) }, { light: -12, color: 6, contrast: 6 }, 5);
        if (tall) k.shade('top', 0.6, { power: 80 });
        else k.shade(k.S > 0 ? 'left' : 'right', 0.75, { power: 78 });
      } else
        k.add(
          layer('fill', 'Colour', {
            role: 'bg',
            lock: true,
            w: W,
            h: H,
            x: W / 2,
            y: H / 2,
            color: '#3a3f4a',
            color2: '#0f1013',
            look: 'glow',
          }),
        );
      const me =
        k.mask && k.person(tall ? { faceH: 0.25, cx: 0.5, cy: 0.58 } : { faceH: 0.44, cx: px(0.76), cy: 0.4 }, { on: src });
      const line = [a, b].filter(Boolean).join(' '),
        y0 = tall ? 0.06 : k.S > 0 ? 0.16 : 0.1,
        y1 = tall ? 0.26 : k.S > 0 ? 0.64 : 0.55,
        t = k.title(tall ? [0.06, y0, 0.94, y1] : k.area(0.035, 0.55, y0, y1), {
          a: '',
          b: n,
          font: 'Lalezar',
          hs: 1,
          v: 'bottom',
        });
      if (t) t.label = 'Number';
      if (line) {
        const l = k.add(
          textIn(k.doc, tall ? [0.06, y1 + 0.015, 0.94, y1 + 0.09] : k.area(0.035, 0.55, y1 + 0.035, y1 + 0.19), {
            label: line,
            a: line,
            b: '',
            align: 'center',
            ...k.styled('vlog', {}),
            v: 'top',
          }),
        );
        clearStamp(l, k.doc);
        if (me && !tall) Object.assign(me, settle(P.me, k.mask, k.doc, { faceH: 0.44, cx: px(0.76), cy: 0.4 }, rectOf(l), k.S));
      }
    },
  },
  {
    id: 'huge',
    name: 'Tiny you, huge place',
    group: 'vlog',
    needs: ['me', 'cut', 'place'],
    why: 'A small person makes the place feel enormous. Best with a photo of your whole body.',
    build: k => {
      const { tall, P, px } = k;
      k.bg(P.place, { zoom: 1 }, { color: 14, contrast: 12, pop: 18 });
      k.shade('top', 0.55, { power: 62 });
      k.shade('bottom', 0.3, { power: 85 });
      const b0 = infoOf(k.mask),
        whole = b0 && (b0.h * pic(P.me).h) / (b0.w * pic(P.me).w) > 1.75;
      k.person(
        tall
          ? { faceH: whole ? 0.06 : 0.12, cx: whole ? 0.5 : 0.72, cy: whole ? 0.72 : 0.85 }
          : { faceH: whole ? 0.09 : 0.2, cx: px(whole ? 0.7 : 0.88), cy: whole ? 0.58 : 0.7 },
        { on: P.place, free: true, shadow: 10 },
      );
      const t = k.title(tall ? [0.05, 0.06, 0.95, 0.28] : [0.2, 0.05, 0.8, 0.43], { v: 'top' });
      k.emojiBy(t, 0.9);
    },
  },
  {
    id: 'hidden',
    name: 'The hidden thing',
    group: 'story',
    needs: ['me', 'cut', 'place'],
    why: 'Something is covered and you are pointing at it. The video is the only way to see it.',
    build: k => {
      const { tall, W, H, P, px, S } = k;
      k.bg(P.place, { zoom: 1.05, fx: px(0.4) }, { color: 10, contrast: 10 });
      k.shade('edges', 1, { power: 60 });
      const x = (tall ? 0.5 : px(0.31)) * W,
        y = (tall ? 0.215 : 0.43) * H,
        w = tall ? 390 : 400;
      k.add(layer('patch', 'Hidden area', { x, y, w, h: w, round: 1, look: 'pixel', power: 34 }));
      k.add(
        layer('shape', 'Circle around', {
          shape: 'ring',
          x,
          y,
          w: w + 18,
          h: w + 18,
          t: 15,
          color: k.look.gold,
          edge: '#111111',
          stroke: 4,
          shadow: 12,
        }),
      );
      const q = k.small(k.rtl ? '؟' : '?', [(x - 130) / W, (y - 150) / H, (x + 130) / W, (y + 150) / H], {
        lk: 'vlog',
        font: 'Lalezar',
        color: '#ffffff',
        out: 9,
        outc: '#141414',
      });
      if (q) q.label = 'Question mark';
      k.person(tall ? { faceH: 0.23, cx: 0.5, cy: 0.63 } : { faceH: 0.43, cx: px(0.79), cy: 0.39 }, { on: P.place });
      if (!tall)
        k.add(
          fitArrow(
            layer('shape', 'Arrow', {
              shape: 'arrow',
              x: 0,
              y: 0,
              pts: [px(0.6) * W, 0.93 * H, x + S * 158, y + 178],
              bend: S * 0.3,
              t: 24,
              color: k.look.gold,
              edge: '#111111',
              stroke: 5,
              shadow: 10,
            }),
          ),
        );
    },
  },
  {
    id: 'map',
    name: 'On the map',
    group: 'vlog',
    needs: ['country'],
    why: 'Shows where the story happens at a glance. Drag the map, pull a corner to zoom, click it to change the country.',
    build: k => {
      const { tall, W, H, P, px } = k,
        names = P.names?.length ? P.names : areasOf(P.country),
        c = countryGeo(names);
      if (!c) {
        k.add(
          layer('fill', 'Colour', { role: 'bg', lock: true, w: W, h: H, x: W / 2, y: H / 2, color: '#16324a', look: 'solid' }),
        );
      } else {
        const bw = (tall ? 0.6 : 0.34) * W,
          bh = (tall ? 0.22 : k.S > 0 ? 0.5 : 0.43) * H,
          z = Math.min(bw / c.w, bh / c.h);
        k.add(
          layer('map', 'Map', {
            code: P.country,
            names,
            fill: FLAG_SVG[P.country] ? 'flag' : '',
            x: (tall ? 0.5 : px(0.27)) * W,
            y: (tall ? 0.24 : k.S > 0 ? 0.31 : 0.27) * H,
            w: c.w * z,
            h: c.h * z,
            color: k.look.gold,
            sea: '#12344f',
            land: '#2b5876',
            line: '#12344f',
            glow: 26,
            glowc: '#ffffff',
            edge: '#ffffff',
            stroke: 6,
          }),
        );
      }
      k.shade('edges', 1, { power: 55 });
      const sh = k.shade('bottom', 0.5, { power: 92 }),
        t = k.title(tall ? [0.06, 0.74, 0.94, 0.92] : k.S > 0 ? [0.035, 0.58, 0.575, 0.955] : [0.43, 0.49, 0.97, 0.79]);
      if (k.mask)
        k.under(
          k.person(tall ? { faceH: 0.24, cx: 0.5, cy: 0.6 } : { faceH: 0.47, cx: px(0.79), cy: 0.44 }, {
            stroke: 6,
            edge: '#ffffff',
            away: tall ? null : t,
          }),
          tall ? sh : t,
        );
    },
  },
  {
    id: 'object',
    name: 'The thing',
    group: 'story',
    needs: ['me', 'cut', 'thing'],
    why: 'One picture with a story next to your reaction. Strong when the object is strange enough.',
    build: k => {
      const { tall, W, H, P, px, S } = k,
        t = pic(P.thing),
        m = cutMask(P.thing),
        src = P.place || P.thing;
      k.bg(src, { zoom: 1.12 }, { light: -22, color: -6 }, 16);
      k.shade('edges', 1, { power: 60 });
      if (m) {
        const b = infoOf(m),
          z = Math.min(((tall ? 0.74 : 0.46) * W) / (b.w * t.w), ((tall ? 0.34 : 0.74) * H) / (b.h * t.h));
        k.add(
          layer('image', 'The thing', {
            src: P.thing,
            mask: m,
            w: t.w * z,
            h: t.h * z,
            x: (tall ? 0.5 : px(0.29)) * W - (b.x + b.w / 2 - 0.5) * t.w * z,
            y: (tall ? 0.24 : 0.46) * H - (b.y + b.h / 2 - 0.5) * t.h * z,
            stroke: 7,
            edge: '#ffffff',
            shadow: 24,
            adj: { contrast: 10, pop: 20, color: 8 },
          }),
        );
      } else {
        const w = (tall ? 0.8 : S > 0 ? 0.48 : 0.42) * W,
          q = w * (tall ? 0.66 : 0.6);
        k.add(
          layer('image', 'The thing', {
            src: P.thing,
            w,
            h: q,
            x: (tall ? 0.5 : px(0.3)) * W,
            y: (tall ? 0.22 : S > 0 ? 0.315 : 0.27) * H,
            r: -4 * S,
            crop: cropTo(P.thing, w, q),
            stroke: 9,
            edge: '#ffffff',
            round: 6,
            shadow: 30,
            adj: { contrast: 10, pop: 20, color: 10 },
          }),
        );
      }
      const sh = tall && k.shade('bottom', 0.5, { power: 92 }),
        u = k.title(tall ? [0.06, 0.76, 0.94, 0.93] : k.S > 0 ? [0.04, 0.63, 0.56, 0.965] : [0.47, 0.535, 0.97, 0.795]);
      k.under(
        k.person(tall ? { faceH: 0.24, cx: 0.5, cy: 0.6 } : { faceH: 0.48, cx: px(0.79), cy: 0.45 }, {
          on: P.place,
          away: tall ? null : u,
        }),
        sh || u,
      );
    },
  },
  {
    id: 'message',
    name: 'The message',
    group: 'talk',
    needs: ['me', 'cut'],
    why: 'Your words in a chat bubble. Good for a surprise, a bill or a bad review.',
    build: k => {
      const { tall, W, H, P, px, S, a, b } = k,
        src = P.place || P.shot;
      if (src) k.bg(src, { zoom: 1.08, fx: px(0.4) }, { light: -10, contrast: 6 }, 7);
      else
        k.add(
          layer('fill', 'Colour', {
            role: 'bg',
            lock: true,
            w: W,
            h: H,
            x: W / 2,
            y: H / 2,
            color: '#2f6df6',
            color2: '#0b1c4a',
            look: 'glow',
          }),
        );
      k.shade('edges', 1, { power: 45 });
      k.person(tall ? { faceH: 0.25, cx: 0.5, cy: 0.58 } : { faceH: 0.44, cx: px(0.77), cy: 0.4 }, { on: src });
      const w = tall ? 600 : 610,
        q = 300,
        x = (tall ? 0.5 : px(0.275)) * W,
        y = (tall ? 0.19 : 0.35) * H;
      k.add(
        layer('shape', 'Speech bubble', {
          shape: 'bubble',
          x,
          y,
          w,
          h: q,
          color: '#ffffff',
          stroke: 0,
          edge: '#111111',
          shadow: 26,
          flip: S > 0,
        }),
      );
      const u = y - q * 0.095;
      k.add(
        textIn(k.doc, [(x - w * 0.45) / W, (u - q * 0.355) / H, (x + w * 0.45) / W, (u + q * 0.355) / H], {
          label: 'Message',
          role: 'title',
          a,
          b,
          align: 'center',
          ...k.styled('vlog', {
            ...PLAIN,
            look: '',
            font: 'Changa',
            font2: 'Lalezar',
            color: '#111111',
            gold: '#e3101c',
            hs: 1.7,
            shadow: 0,
          }),
        }),
      );
    },
  },
  {
    id: 'studio',
    name: 'Bright colour',
    group: 'talk',
    needs: ['me', 'cut'],
    why: 'Plain colour, you with a white line around you, and the title. Reads at any size and works for any subject.',
    build: k => {
      const { tall, W, H, px } = k;
      k.add(
        layer('fill', 'Colour', {
          role: 'bg',
          lock: true,
          w: W,
          h: H,
          x: W / 2,
          y: H / 2,
          color: '#1f7bff',
          color2: '#0b3fb8',
          look: 'glow',
        }),
      );
      k.person(tall ? { faceH: 0.28, cx: 0.5, cy: 0.56 } : { faceH: 0.46, cx: px(0.75), cy: 0.4 }, {
        stroke: 8,
        edge: '#ffffff',
        shadow: 26,
      });
      const t = k.title(tall ? [0.05, 0.05, 0.95, 0.31] : k.area(0.035, 0.515, 0.16, 0.8), {});
      if (!tall) k.emojiBy(t, 0.95);
    },
  },
  {
    id: 'versus',
    name: 'You against it',
    group: 'challenge',
    needs: ['me', 'cut', 'thing'],
    why: 'A side each and a line between them. Works for challenges, reviews and debates.',
    build: k => {
      const { tall, W, H, P, S } = k,
        m = cutMask(P.thing),
        t = pic(P.thing);
      k.add(
        layer('fill', 'Your side', {
          role: 'bg',
          lock: true,
          w: W,
          h: H,
          x: W / 2,
          y: H / 2,
          color: '#ff3b30',
          color2: '#7d0b0b',
          look: 'glow',
        }),
      );
      const hw = W * 0.5 + 50;
      if (!m) {
        const l = k.add(
          layer(
            'image',
            'The other side',
            tall
              ? { src: P.thing, w: W, h: H / 2, x: W / 2, y: H / 4 }
              : { src: P.thing, w: hw, h: H, x: S > 0 ? hw / 2 : W - hw / 2, y: H / 2, ...(S > 0 ? { sr: 100 } : { sl: 100 }) },
          ),
        );
        l.crop = cropTo(P.thing, l.w, l.h);
        l.adj = { contrast: 12, color: 12, pop: 14 };
      } else {
        k.add(
          layer('shape', 'Other side', {
            shape: 'rect',
            color: '#0f63ff',
            stroke: 0,
            edge: '#fff',
            ...(tall
              ? { w: W, h: H / 2, x: W / 2, y: H / 4 }
              : { w: hw, h: H, x: S > 0 ? hw / 2 : W - hw / 2, y: H / 2, ...(S > 0 ? { sr: 100 } : { sl: 100 }) }),
          }),
        );
        const f = facesOf(P.thing)[0];
        if (f)
          k.person(
            tall ? { faceH: 0.2, cx: 0.5, cy: 0.24 } : { faceH: 0.44, cx: k.px(0.25), cy: 0.46 },
            { stroke: 7, edge: '#ffffff' },
            P.thing,
            'The other one',
          );
        else {
          const b = infoOf(m),
            z = Math.min((W * (tall ? 0.7 : 0.4)) / (b.w * t.w), (H * (tall ? 0.36 : 0.74)) / (b.h * t.h));
          k.add(
            layer('image', 'The other one', {
              src: P.thing,
              mask: m,
              w: t.w * z,
              h: t.h * z,
              x: (tall ? 0.5 : k.px(0.25)) * W - (b.x + b.w / 2 - 0.5) * t.w * z,
              y: (tall ? 0.25 : 0.5) * H - (b.y + b.h / 2 - 0.5) * t.h * z,
              stroke: 7,
              edge: '#ffffff',
              shadow: 24,
              adj: {},
            }),
          );
        }
      }
      k.add(
        fitArrow(
          layer('shape', 'Dividing line', {
            shape: 'line',
            x: 0,
            y: 0,
            t: 14,
            color: '#ffffff',
            stroke: 0,
            edge: '#111111',
            shadow: 14,
            pts: tall ? [-20, H / 2, W + 20, H / 2] : [W / 2 + 53, -12, W / 2 - 53, H + 12],
          }),
        ),
      );
      k.person(tall ? { faceH: 0.2, cx: 0.5, cy: 0.74 } : { faceH: 0.43, cx: k.px(0.77), cy: 0.4 }, {
        stroke: 7,
        edge: '#ffffff',
      });
      const v = k.small('VS', tall ? [0.36, 0.455, 0.64, 0.545] : [0.4, 0.36, 0.6, 0.64], {
        lk: 'thick',
        font: 'Anton',
        color: k.look.gold,
        slant: 8,
      });
      if (v) v.label = 'VS';
    },
  },
];
