// More templates. Each one is an idea that keeps coming back on big channels, built from ordinary layers.
const partsOf = s =>
  (s || '')
    .split(/\s*(?:\bvs\.?\b|ضد|→|\/|\||,\s)\s*/i)
    .map(q => q.trim())
    .filter(Boolean);
// Two prices for three pictures: the one in the middle is worked out, so 5€ and 500€ get 50€ between them
const between = ([a, b]) => {
  const num = /\d[\d.,]*/,
    of = q => +(q.match(num)?.[0] || '').replace(/[.,](?=\d{3})/g, '').replace(',', '.'),
    mid = Math.sqrt(of(a) * of(b)),
    p = 10 ** Math.floor(Math.log10(mid)),
    m = Math.round(mid / p) * p;
  return m > Math.min(of(a), of(b)) && m < Math.max(of(a), of(b)) && m >= 1 ? [a, b.replace(num, m), b] : [a, b];
};
const lastPart = s => partsOf(s).at(-1) || s || '';
// Names of countries in the language of the title
const countryIn = (code, rtl) => {
  try {
    return new Intl.DisplayNames([rtl ? 'ar' : 'en'], { type: 'region' }).of(code.toUpperCase());
  } catch {
    return countryName(code);
  }
};
// Turns a point around the middle of a card that hangs at an angle
const turned = (cx, cy, r, x, y) => {
  const a = (r * Math.PI) / 180;
  return { x: cx + x * Math.cos(a) - y * Math.sin(a), y: cy + x * Math.sin(a) + y * Math.cos(a), r };
};
const oneOf = (P, own) => (P.emoji && P.emoji !== '😍' ? P.emoji : own); // the emoji you picked, or the one that fits the design
// A square of a photo around the face, or around the middle
function faceCrop(src, w, h, zoom = 2.6) {
  const a = pic(src),
    f = facesOf(src)[0];
  if (!f) return cropTo(src, w, h);
  const ch = Math.min(1, f.h * zoom, (a.w / a.h) * (h / w)),
    cw = (ch * a.h * w) / (h * a.w);
  return [clamp(f.x + f.w / 2 - cw / 2, 0, 1 - cw), clamp(f.y + f.h * 0.52 - ch / 2, 0, 1 - ch), cw, ch];
}

TEMPLATES.push(
  {
    id: 'day',
    name: 'Day counter',
    group: 'challenge',
    needs: ['me', 'cut', 'place', 'number'],
    why: 'A challenge with a clock: the day in the corner and you in the middle of it. Only the number changes in the next episode.',
    sample: {
      me: 'day30',
      place: 'camp',
      ar: { number: 'اليوم 30', title: '30 يوم بوحدي فالثلج' },
      en: { number: 'DAY 30', title: 'I spent 30 days alone in the snow' },
      fr: { number: 'JOUR 30', title: '30 jours seul dans la neige' },
    },
    build: k => {
      const { tall, P, px, a, b } = k,
        own = P.own?.number ? lastPart(P.own.number) : b || a;
      k.bg(P.place, { zoom: 1.04, fx: px(0.4) }, { color: 14, contrast: 12, pop: 20 });
      k.shade('bottom', 0.34, { power: 55 });
      k.person(tall ? { faceH: 0.27, cx: 0.5, cy: 0.52 } : { faceH: 0.47, cx: px(0.67), cy: 0.46 }, { on: P.place });
      k.small(
        P.own?.a || P.own?.b || P.own?.number ? own : lastPart(P.number),
        tall ? [0.06, 0.06, 0.94, 0.19] : k.area(0.03, 0.42, 0.05, 0.27),
        { lk: 'thick', align: tall ? 'center' : k.S > 0 ? 'left' : 'right', v: 'top', out: 18, depth: 9, shadow: 14 },
      );
    },
  },
  {
    id: 'change',
    name: 'Before and after',
    group: 'challenge',
    needs: ['me', 'cut', 'place', 'number'],
    why: 'You at the start and you at the end. Put the first picture of yourself under “Second photo”.',
    sample: {
      me: 'day30',
      thing: 'day1',
      place: 'camp',
      ar: { number: 'اليوم 1 vs اليوم 30', title: 'شنو وقع ليا من بعد 30 يوم فالجبل' },
      en: { number: 'DAY 1 vs DAY 30', title: 'What 30 days in the mountains did to me' },
      fr: { number: 'JOUR 1 vs JOUR 30', title: 'Ce que 30 jours en montagne m’ont fait' },
    },
    build: k => {
      const { tall, W, H, P, rtl } = k,
        sd = partsOf(P.number),
        first = cutMask(P.thing) && facesOf(P.thing).length && !(isShipped(P.thing) && !isShipped(P.me)) ? P.thing : P.me,
        // Arabic is read from the right, so the story starts there
        lead = rtl && !tall ? 1 : -1,
        half = (i, adj) => {
          const l = k.add(layer('image', i ? 'The place, after' : 'The place, before', { src: P.place, adj })),
            at = i ? -lead : lead;
          if (tall) Object.assign(l, { w: W, h: H / 2 + 4, x: W / 2, y: i ? H * 0.75 : H * 0.25 });
          else Object.assign(l, { w: W / 2 + 2, h: H, x: W / 2 + (at * W) / 4, y: H / 2 });
          l.crop = cropTo(P.place, l.w, l.h, { zoom: 1.1, fx: i ? 0.62 : 0.38 });
          return l;
        };
      half(0, { color: -100, contrast: 6, light: 10 });
      half(1, { color: 20, contrast: 16, warmth: 14, pop: 16 });
      k.shade('bottom', 0.34, { power: 55 });
      const who = (src, i) => {
        const at = i ? -lead : lead,
          l = k.person(
            tall ? { faceH: 0.17, cx: 0.5, cy: i ? 0.72 : 0.225 } : { faceH: 0.4, cx: 0.5 + at * 0.255, cy: 0.5 },
            { free: true, stroke: 7, edge: '#ffffff', shadow: 20 },
            src,
            i ? 'You, after' : 'You, before',
          );
        if (!i && src === P.me) l.adj = { ...l.adj, color: -100 };
        // Each half is a small picture of its own, so a hat never pushes the face over the line in the middle
        if (tall) {
          Object.assign(l, placePerson(src, l.mask, { w: W, h: H / 2 }, { faceH: 0.34, cx: 0.5, cy: 0.5 }));
          if (i) l.y += H / 2;
        }
        if (tall && !i) {
          // the upper person ends where the lower half begins
          const b = infoOf(l.mask) || { y: 0, h: 1 },
            a = pic(src),
            end = (H / 2 - (l.y - l.h / 2)) / l.h;
          if (end < b.y + b.h) {
            l.crop = [0, 0, 1, clamp(end, 0.2, 1)];
            l.y += (l.h * end - l.h) / 2;
            l.h = l.w * ((a.h * end) / a.w);
          }
        }
        return l;
      };
      who(first, 0);
      who(P.me, 1);
      k.add(
        fitArrow(
          layer('shape', 'Dividing line', {
            shape: 'line',
            x: 0,
            y: 0,
            t: 12,
            color: '#ffffff',
            stroke: 0,
            edge: '#111111',
            shadow: 12,
            pts: tall ? [-20, H / 2, W + 20, H / 2] : [W / 2, -12, W / 2, H + 12],
          }),
        ),
      );
      const tag = (s, i) => {
        if (!s) return;
        const at = i ? -lead : lead;
        const l = k.small(
          s,
          tall
            ? i
              ? [0.05, 0.53, 0.5, 0.61]
              : [0.05, 0.05, 0.5, 0.13]
            : at < 0
              ? [0.025, 0.045, 0.27, 0.2]
              : [0.73, 0.045, 0.975, 0.2],
          { lk: 'thick', align: tall || at < 0 ? 'left' : 'right', v: 'top', out: 18, color: i ? k.look.gold : '#ffffff' },
        );
        return l;
      };
      const [p, q] = [tag(sd[0], 0), tag(sd[1], 1)];
      if (p && q) {
        const f = Math.min(p.fs, q.fs);
        for (const l of [p, q]) retext(l, () => (l.fs = f));
      }
      if (!tall)
        k.add(
          fitArrow(
            layer('shape', 'Arrow', {
              shape: 'arrow',
              x: 0,
              y: 0,
              pts: [W / 2 + lead * 92, H * 0.3, W / 2 - lead * 98, H * 0.3],
              bend: 0,
              t: 40,
              color: '#ff1f2d',
              edge: '#ffffff',
              stroke: 7,
              shadow: 14,
            }),
          ),
        );
    },
  },
  {
    id: 'note',
    name: 'Little note',
    group: 'story',
    needs: ['shot'],
    why: 'A normal photo with one strange detail, one word and an arrow. The word raises the question, the video answers it.',
    sample: {
      shot: 'crowd',
      ar: { a: '', b: 'أنا', title: 'لبست الأصفر وسط ألف واحد' },
      en: { a: '', b: 'me', title: 'I wore yellow in a crowd of 1,000' },
      fr: { a: '', b: 'moi', title: 'En jaune au milieu de 1000 personnes' },
    },
    build: k => {
      const { tall, W, H, P, a, b } = k,
        src = shotOf(P),
        q = pic(src),
        f = facesOf(src)[0],
        spot = q.spot || (f ? [f.x + f.w / 2, f.y + f.h / 2] : null),
        back = k.bg(
          src,
          { zoom: q.spot ? 1.12 : 1.02, fx: spot ? spot[0] : 0.5, fy: spot ? spot[1] : 0.4 },
          { color: 10, contrast: 12, pop: 16 },
        ),
        size = f && !q.spot ? f.h * back.h * 0.62 : H * 0.13;
      k.shade('edges', 1, { power: 42 });
      const T = spot
          ? { x: back.x + (spot[0] - 0.5) * back.w, y: back.y + (spot[1] - 0.5) * back.h }
          : { x: W * 0.62, y: H * 0.45 },
        map = busyMap(render(mk(320, (320 * H) / W), { ...k.doc, layers: [back] }), 16, tall ? 28 : 9),
        few = splitWords(a + ' ' + b).length <= 3,
        words = few ? { a: [a, b].filter(Boolean).join(' '), b: '' } : { a, b },
        w = W * (tall ? (few ? 0.6 : 0.78) : few ? 0.34 : 0.42), // a whole sentence needs more room than one word
        t0 = H * (tall ? (few ? 0.11 : 0.17) : few ? 0.2 : 0.3);
      let best = null;
      for (const [dx, dy] of [
        [-1, -0.75],
        [1, -0.75],
        [-1, 0.6],
        [1, 0.6],
        [0, -1.25],
        [-1.15, 0],
        [1.15, 0],
        [0, 1.25],
      ]) {
        const x = T.x + dx * (size + w * 0.62),
          y = T.y + dy * (size + t0 * 0.95),
          r = { x: x - w / 2, y: y - t0 / 2, w, h: t0 };
        const out =
            Math.max(0, W * 0.02 - r.x) +
            Math.max(0, r.x + w - W * 0.98) +
            Math.max(0, H * 0.03 - r.y) +
            Math.max(0, r.y + t0 - H * 0.95),
          v =
            map.at(clamp(r.x / W), clamp(r.y / H), clamp((r.x + w) / W), clamp((r.y + t0) / H)) +
            out / 60 +
            (tall ? 0 : overlap(r, STAMP) / 9000);
        if (!best || v < best.v) best = { v, r };
      }
      const r = best.r;
      r.x = clamp(r.x, W * 0.02, W * 0.98 - w);
      r.y = clamp(r.y, H * 0.03, H * 0.95 - t0);
      const t = k.small(words.a || words.b, [r.x / W, r.y / H, (r.x + w) / W, (r.y + t0) / H], {
        lk: 'hand',
        ...words,
        label: 'Note',
        role: 'title',
      });
      const c = t ? rectOf(t) : r,
        mx = c.x + c.w / 2,
        my = c.y + c.h / 2,
        ang = Math.atan2(T.y - my, T.x - mx),
        // the arrow starts just outside the word and stops just before the detail
        reach = Math.min(
          (c.w / 2 + 14) / Math.max(0.01, Math.abs(Math.cos(ang))),
          (c.h / 2 + 12) / Math.max(0.01, Math.abs(Math.sin(ang))),
        );
      k.add(
        fitArrow(
          layer('shape', 'Arrow', {
            shape: 'arrow',
            x: 0,
            y: 0,
            pts: [mx + Math.cos(ang) * reach, my + Math.sin(ang) * reach, T.x - Math.cos(ang) * size, T.y - Math.sin(ang) * size],
            bend: T.x > mx ? 0.22 : -0.22,
            t: 24,
            color: '#ff1f2d',
            edge: '#ffffff',
            stroke: 4,
            shadow: 10,
          }),
        ),
      );
    },
  },
  {
    id: 'quote',
    name: 'The interview',
    group: 'talk',
    needs: ['me', 'cut'],
    why: 'A dark studio, a face and one sentence with the key words marked. For podcasts, advice and honest talk.',
    sample: {
      me: 'podcast',
      ar: { a: 'علاش خليت', b: 'الخدمة ديالي' },
      en: { a: 'Why I quit', b: 'my dream job' },
      fr: { a: 'Pourquoi j’ai quitté', b: 'mon job de rêve' },
    },
    build: k => {
      const { tall, W, H, px, rtl } = k;
      k.add(
        layer('fill', 'Dark studio', {
          role: 'bg',
          lock: true,
          w: W,
          h: H,
          x: W / 2,
          y: H / 2,
          color: '#343842',
          color2: '#07080a',
          look: 'glow',
        }),
      );
      k.person(tall ? { faceH: 0.27, cx: 0.5, cy: 0.52 } : { faceH: 0.5, cx: px(0.76), cy: 0.42 }, {
        shadow: 30,
        adj: { contrast: 16, pop: 24, face: 12, rim: 40, rimColor: '#ffdcae' },
      });
      k.shade('bottom', 0.3, { power: 60 });
      k.title(tall ? [0.06, 0.07, 0.94, 0.3] : k.area(0.045, 0.53, 0.2, 0.8), {
        lk: 'marker',
        align: tall ? 'center' : rtl ? 'right' : 'left',
      });
    },
  },
  {
    id: 'idea',
    name: 'One calm thought',
    group: 'talk',
    needs: ['thing'],
    why: 'One object in the dark and a quiet line of text with a red stroke. Science and essay channels live from this.',
    sample: {
      thing: 'sand',
      ar: { a: 'فين كيمشي', b: 'الوقت؟' },
      en: { a: 'Where does all', b: 'the time go?' },
      fr: { a: 'Mais où passe', b: 'le temps ?' },
    },
    build: k => {
      const { tall, W, H, P, rtl } = k,
        s = pic(P.thing).spot,
        adj = { light: s ? 0 : -14, contrast: 18, color: -6 };
      if (tall) {
        // The photo starts under the words and fades up into black, so nothing in it fights with them.
        const top = 0.25;
        k.add(
          layer('fill', 'Black', { role: 'bg', lock: true, w: W, h: H, x: W / 2, y: H / 2, color: '#000000', look: 'solid' }),
        );
        const part = { w: W, h: H * (1 - top) },
          at = cover(P.thing, part, { fx: s ? s[0] : 0.5 });
        k.add(layer('image', 'Background', { role: 'bg', lock: true, src: P.thing, ...at, y: at.y + H * top, adj }));
        k.shade('top', 0.3, { power: 100, y: H * (top + 0.14), h: H * 0.3 });
        k.shade('bottom', 0.3, { power: 70 });
      } else {
        k.bg(P.thing, { zoom: 1.02, fx: k.S > 0 ? 0.42 : 0.58 }, adj);
        const side = s ? (s[0] > 0.5 ? 'left' : 'right') : k.S > 0 ? 'left' : 'right';
        k.shade(side, 0.78, { power: 94 });
        k.shade('edges', 1, { power: 60 });
        return k.title(side === 'left' ? [0.055, 0.24, 0.55, 0.76] : [0.45, 0.2, 0.945, 0.72], {
          lk: 'serif',
          align: rtl ? 'right' : 'left',
        });
      }
      k.title([0.07, 0.07, 0.93, 0.275], { lk: 'serif', align: 'center' });
    },
  },
  {
    id: 'review',
    name: 'Star rating',
    group: 'story',
    needs: ['me', 'cut', 'place'],
    why: 'One star out of five and your face. For hotels, food and places. Click the stars to change how many are filled.',
    sample: {
      me: 'hotel',
      place: 'room',
      ar: { a: 'أسوأ أوتيل ف', b: 'المدينة', number: '1/5' },
      en: { a: 'WORST HOTEL', b: 'IN TOWN', number: '1/5' },
      fr: { a: 'LE PIRE HÔTEL', b: 'DE LA VILLE', number: '1/5' },
    },
    build: k => {
      const { tall, W, H, P, px } = k,
        m = (P.own?.number || '').match(/^\s*([0-5](?:[.,]5)?)\s*(?:\/\s*5|⭐|★|stars?|نجوم|نجمة|étoiles?)/i),
        n = m ? +m[1].replace(',', '.') : 1,
        w = tall ? 600 : 560;
      k.bg(P.place, { zoom: 1.04, fx: px(0.4) }, { contrast: 10, pop: 16, light: -4 });
      k.shade('top', 0.4, { power: 60 });
      const sh = k.shade('bottom', 0.5, { power: 88 }),
        t = k.title(tall ? [0.06, 0.7, 0.94, 0.91] : k.S > 0 ? [0.035, 0.53, 0.57, 0.95] : [0.43, 0.36, 0.97, 0.77]);
      k.under(
        k.person(tall ? { faceH: 0.25, cx: 0.5, cy: 0.46 } : { faceH: 0.46, cx: px(0.79), cy: 0.44 }, {
          on: P.place,
          away: tall ? null : t,
        }),
        tall ? sh : t,
      );
      k.add(
        layer('shape', 'Stars', {
          shape: 'stars',
          n,
          x: (tall ? 0.5 : px(0.255)) * W,
          y: (tall ? 0.11 : 0.15) * H,
          w,
          h: w / 5.48,
          color: '#ffcf00',
          off: '#8b8d94',
          edge: '#111111',
          stroke: 5,
          shadow: 14,
        }),
      );
    },
  },
  {
    id: 'alert',
    name: 'Phone message',
    group: 'story',
    needs: ['me', 'cut', 'place'],
    why: 'A message lands on the screen and your face reacts. For money, bad news and big surprises.',
    sample: {
      me: 'broke',
      place: 'tokyo',
      ar: { a: 'رصيدك البنكي', b: '0,00 €' },
      en: { a: 'Your balance', b: '€0.00' },
      fr: { a: 'Votre solde', b: '0,00 €' },
    },
    build: k => {
      const { tall, W, H, P, px, a, b, rtl } = k;
      k.bg(P.place, { zoom: 1.1, fx: px(0.4) }, { light: -14, contrast: 8 }, 10);
      k.shade('edges', 1, { power: 60 });
      k.person(tall ? { faceH: 0.27, cx: 0.5, cy: 0.58 } : { faceH: 0.47, cx: px(0.77), cy: 0.45 }, { on: P.place });
      const w = tall ? 640 : 650,
        h_ = tall ? 210 : 214,
        x = (tall ? 0.5 : px(0.29)) * W,
        y = (tall ? 0.17 : 0.4) * H,
        e = rtl ? 1 : -1, // the picture of the app sits where reading starts
        card = (o, label) =>
          k.add(layer('shape', label, { shape: 'rect', x, y, w, h: h_, round: 46, stroke: 0, edge: '#111111', ...o }));
      card({ w: w * 0.9, y: y + 40, color: '#cfd3da', opacity: 75, shadow: 18 }, 'Card behind');
      card({ color: '#ffffff', shadow: 30 }, 'Message card');
      k.add(
        layer('shape', 'App picture', {
          shape: 'rect',
          x: x + e * (w / 2 - 92),
          y,
          w: 124,
          h: 124,
          round: 30,
          color: '#ff3b30',
          stroke: 0,
          edge: '#ffffff',
        }),
      );
      k.add(layer('emoji', 'Emoji', { a: oneOf(P, '💸'), x: x + e * (w / 2 - 92), y, w: 88, h: 88, shadow: 4 }));
      const from = e < 0 ? x - w / 2 + 178 : x - w / 2 + 34,
        to = e < 0 ? x + w / 2 - 34 : x + w / 2 - 178;
      k.add(
        textIn(k.doc, [from / W, (y - h_ * 0.36) / H, to / W, (y + h_ * 0.36) / H], {
          label: 'Message',
          role: 'title',
          a,
          b,
          align: rtl ? 'right' : 'left',
          ...k.styled('vlog', {
            ...PLAIN,
            look: '',
            font: 'Readex',
            font2: 'Readex',
            color: '#5b5f69',
            gold: '#111216',
            hs: 1.75,
            lead: 18,
            shadow: 0,
          }),
        }),
      );
    },
  },
  {
    id: 'search',
    name: 'The question',
    group: 'story',
    needs: ['me', 'cut', 'place'],
    why: 'The question your viewers type themselves, in a search bar over your head.',
    sample: {
      me: 'think',
      place: 'medina',
      ar: { a: 'واش المغرب', b: 'غالي؟' },
      en: { a: 'is Morocco', b: 'expensive?' },
      fr: { a: 'le Maroc,', b: 'c’est cher ?' },
    },
    build: k => {
      const { tall, W, H, P, a, b, rtl } = k;
      k.bg(P.place, { zoom: 1.05 }, { color: 12, contrast: 8, light: -4 }, 4);
      k.shade('edges', 1, { power: 45 });
      k.person(tall ? { faceH: 0.27, cx: 0.5, cy: 0.52 } : { faceH: 0.44, cx: 0.5, cy: 0.585 }, { on: P.place, shadow: 24 });
      const w = tall ? 660 : 1130,
        long = splitWords(a + ' ' + b).join(' ').length > 12,
        h_ = tall ? (long ? 236 : 150) : 168, // a long question gets a second line in a Short
        x = W / 2,
        y = (tall ? 0.15 : 0.165) * H,
        e = rtl ? 1 : -1;
      k.add(
        layer('shape', 'Search bar', {
          shape: 'rect',
          x,
          y,
          w,
          h: h_,
          round: h_ / 2,
          color: '#ffffff',
          stroke: 0,
          edge: '#111111',
          shadow: 30,
        }),
      );
      const s = tall ? 75 : h_ * 0.5;
      k.add(
        layer('shape', 'Magnifier', {
          shape: 'lens',
          x: x + e * (w / 2 - (tall ? 78 : h_ * 0.52)),
          y,
          w: s,
          h: s,
          t: s * 0.17,
          color: '#4285f4',
          stroke: 0,
          edge: '#111111',
        }),
      );
      const near = tall ? 142 : h_,
        from = x - w / 2 + near * (e < 0 ? 0.98 : 0.42),
        to = x + w / 2 - near * (e < 0 ? 0.42 : 0.98);
      k.add(
        textIn(k.doc, [from / W, (y - h_ * 0.33) / H, to / W, (y + h_ * 0.33) / H], {
          label: 'Question',
          role: 'title',
          a,
          b,
          align: rtl ? 'right' : 'left',
          ...k.styled('vlog', {
            ...PLAIN,
            look: '',
            font: 'Readex',
            font2: 'Readex',
            color: '#17181c',
            gold: '#17181c',
            hs: 1,
            arr: 'beside',
            gap: 26,
            shadow: 0,
          }),
          ...(tall && { want: 100 }),
        }),
      );
    },
  },
  {
    id: 'news',
    name: 'Breaking news',
    group: 'story',
    needs: ['shot'],
    why: 'Your photo as a live report, with a red tag and the headline underneath. Makes a small thing sound big.',
    sample: {
      shot: 'storm',
      ar: { a: 'مباشرة من', b: 'قلب العاصفة' },
      en: { a: 'Live from', b: 'inside the storm' },
      fr: { a: 'En direct', b: 'de la tempête' },
    },
    build: k => {
      const { tall, W, H, P, a, b, rtl } = k,
        src = shotOf(P),
        f = facesOf(src)[0];
      k.bg(src, { zoom: 1.02, fx: f ? f.x + f.w / 2 : 0.5, fy: 0.3 }, { contrast: 12, pop: 18, color: 8 });
      if (P.mix && k.mask)
        k.person(tall ? { faceH: 0.24, cx: 0.5, cy: 0.42 } : { faceH: 0.4, cx: k.px(0.72), cy: 0.36 }, { on: P.place });
      k.shade('bottom', 0.45, { power: 70 });
      const w = tall ? W : W * 0.765,
        y0 = tall ? 0.72 * H : 0.715 * H,
        h_ = tall ? 190 : 152,
        tag = tall ? 84 : 72;
      k.add(
        layer('shape', 'White bar', {
          shape: 'rect',
          x: w / 2,
          y: y0 + h_ / 2,
          w,
          h: h_,
          color: '#ffffff',
          stroke: 0,
          edge: '#111111',
          shadow: 20,
        }),
      );
      const word = rtl ? 'عاجل' : 'BREAKING NEWS',
        tw = tall ? (rtl ? 230 : 420) : rtl ? 210 : 390,
        tx = rtl ? w - tw / 2 : tw / 2;
      k.add(
        layer('shape', 'Red tag', {
          shape: 'rect',
          x: tx,
          y: y0 - tag / 2,
          w: tw,
          h: tag,
          color: '#d90f1c',
          stroke: 0,
          edge: '#ffffff',
        }),
      );
      const plainText = (label, s, ar, o) =>
        k.add(
          textIn(k.doc, ar, {
            label,
            a: s,
            b: '',
            ...k.styled('vlog', { ...PLAIN, look: '', font: 'Cairo', font2: '', shadow: 0, ...o }),
          }),
        );
      plainText('Tag', word, [(tx - tw * 0.43) / W, (y0 - tag * 0.8) / H, (tx + tw * 0.43) / W, (y0 - tag * 0.2) / H], {
        color: '#ffffff',
      });
      k.add(
        textIn(k.doc, [0.03, (y0 + h_ * 0.14) / H, (w - W * 0.03) / W, (y0 + h_ * 0.86) / H], {
          label: 'Headline',
          role: 'title',
          a,
          b,
          align: rtl ? 'right' : 'left',
          ...k.styled('vlog', {
            ...PLAIN,
            look: '',
            font: 'Cairo',
            font2: '',
            color: '#111216',
            gold: '#111216',
            hs: 1,
            arr: tall ? 'under' : 'beside',
            gap: 24,
            lead: 14,
            shadow: 0,
          }),
        }),
      );
      // live, top corner
      const lw = 178,
        lx = rtl ? W - 34 - lw / 2 : 34 + lw / 2,
        ly = tall ? 74 : 62;
      k.add(
        layer('shape', 'Live tag', {
          shape: 'rect',
          x: lx,
          y: ly,
          w: lw,
          h: 66,
          round: 12,
          color: '#d90f1c',
          stroke: 0,
          edge: '#ffffff',
          shadow: 10,
        }),
      );
      k.add(
        layer('shape', 'Live dot', {
          shape: 'circle',
          x: lx + (rtl ? 1 : -1) * (lw / 2 - 31),
          y: ly,
          w: 22,
          h: 22,
          color: '#ffffff',
          stroke: 0,
          edge: '#ffffff',
        }),
      );
      const s = rtl ? -1 : 1;
      plainText('Live', rtl ? 'مباشر' : 'LIVE', [(lx + s * 18 - 56) / W, (ly - 20) / H, (lx + s * 18 + 56) / W, (ly + 20) / H], {
        color: '#ffffff',
      });
    },
  },
  {
    id: 'poster',
    name: 'Wanted',
    group: 'story',
    needs: ['me', 'cut', 'place', 'number'],
    why: 'You on an old poster with a price on your head. For pranks, challenges and stories about yourself.',
    sample: {
      me: 'gamer',
      place: 'wood',
      ar: { a: 'كلا آخر', b: 'طاجين', number: '5000€' },
      en: { a: 'HE ATE MY', b: 'PIZZA', number: '$5,000' },
      fr: { a: 'IL A MANGÉ MA', b: 'PIZZA', number: '5000 €' },
    },
    build: k => {
      const { tall, W, H, P, rtl } = k,
        right = P.side === 'right'; // on the left the price is far from the time YouTube prints on the picture
      k.bg(P.place, { zoom: 1.06 }, { light: -16, contrast: 10, warmth: 10 }, 3);
      k.shade('edges', 1, { power: 78 });
      if (tall) k.shade('bottom', 0.45, { power: 80 });
      else k.shade(right ? 'left' : 'right', 0.62, { power: 72 });
      const w = tall ? 520 : 456,
        h_ = tall ? 730 : 654,
        cx = (tall ? 0.5 : right ? 0.645 : 0.235) * W,
        cy = (tall ? 0.36 : 0.5) * H,
        r = tall ? -2.5 : right ? 3.5 : -3.5,
        at = (x, y) => turned(cx, cy, r, x, y),
        brown = '#3a2413';
      k.add(
        layer('shape', 'Poster', {
          shape: 'rect',
          ...at(0, 0),
          w,
          h: h_,
          round: 4,
          color: '#ead7ab',
          stroke: 0,
          edge: '#5b3b1f',
          shadow: 40,
        }),
      );
      k.add(
        layer('shape', 'Poster frame', {
          shape: 'rect',
          ...at(0, 0),
          w: w - 42,
          h: h_ - 42,
          color: '#e6d1a0',
          stroke: 3,
          edge: brown,
        }),
      );
      const line = (label, s, y, hh, o = {}) => {
        const l = textIn(k.doc, [0, 0, (w * 0.8) / W, hh / H], {
          label,
          a: s,
          b: '',
          ...k.styled('serif', { ...PLAIN, look: '', color: brown, shadow: 0, ...o }),
          align: 'center',
        });
        Object.assign(l, at(0, y));
        return k.add(l);
      };
      line('Wanted', rtl ? 'مطلوب' : 'WANTED', -h_ * 0.355, h_ * 0.135, { font: rtl ? 'Lalezar' : 'Naskh', fat: rtl ? 0 : 2.4 });
      const s = w * 0.7,
        q = s * 0.92,
        p = at(0, -h_ * 0.015);
      k.add(layer('shape', 'Photo paper', { shape: 'rect', ...p, w: s, h: q, color: '#c9ab72', stroke: 4, edge: brown }));
      const c = faceCrop(P.me, s, q, 1.9);
      k.add(
        layer('image', 'Your photo', {
          src: P.me,
          mask: k.mask,
          ...p,
          w: s,
          h: q,
          crop: c,
          adj: { tint: 92, tintColor: '#d8b079', contrast: 16, light: 12, pop: 26 },
          role: 'portrait',
        }),
      );
      line('Reward', lastPart(P.number), h_ * 0.365, h_ * 0.13, {
        font: rtl ? 'Lalezar' : 'Naskh',
        color: '#a3150f',
        fat: rtl ? 0 : 1.6,
      });
      k.title(tall ? [0.06, 0.7, 0.94, 0.93] : right ? [0.03, 0.27, 0.43, 0.76] : [0.47, 0.22, 0.96, 0.74]);
    },
  },
  {
    id: 'levels',
    name: 'Three levels',
    group: 'challenge',
    needs: ['shot', 'place', 'thing', 'number'],
    why: 'Cheap, normal, crazy. Three photos, three prices, and nobody can scroll past without comparing.',
    sample: {
      shot: 'capsule',
      place: 'normal',
      thing: 'suite',
      me: 'host',
      number: '10€ vs 100€ vs 1000€',
      ar: { title: 'أوتيل ب 10€ ولا ب 1000€؟' },
      en: { title: 'I slept in a €10, €100 and €1,000 hotel' },
      fr: { title: 'Hôtel à 10€, 100€ ou 1000€ ?' },
    },
    build: k => {
      const { tall, W, H, P } = k,
        parts = partsOf(P.number),
        tags = parts.length === 2 ? between(parts) : parts.length ? parts : ['1', '2', '3'],
        shots = [P.own?.shot || P.sample?.shot || P.shot, P.place, P.thing],
        colors = ['#ff3b30', '#ffcf00', '#34d15b'],
        cut = 54;
      const order = k.rtl && !tall ? [2, 1, 0] : [0, 1, 2]; // Arabic starts on the right
      order.forEach((i, j) => {
        const src = shots[i],
          l = k.add(
            layer('image', ['First', 'Second', 'Third'][i] + ' picture', {
              src,
              adj: { contrast: 10, color: [-14, 4, 18][i], pop: 14 },
            }),
          );
        if (tall) Object.assign(l, { w: W, h: H / 3 + 3, x: W / 2, y: (H * (i + 0.5)) / 3 });
        else {
          const w = W / 3,
            x0 = j ? w * j - cut / 2 : 0,
            x1 = j < 2 ? w * (j + 1) + cut / 2 : W;
          Object.assign(l, {
            w: x1 - x0,
            h: H,
            x: (x0 + x1) / 2,
            y: H / 2,
            ...(j < 2 ? { sr: cut } : {}),
            ...(j ? { sl: cut } : {}),
          });
        }
        l.crop = cropTo(src, l.w, l.h, { zoom: 1.02 });
      });
      for (const i of [1, 2])
        k.add(
          fitArrow(
            layer('shape', 'Dividing line', {
              shape: 'line',
              x: 0,
              y: 0,
              t: 12,
              color: '#ffffff',
              stroke: 0,
              edge: '#111111',
              shadow: 12,
              pts: tall ? [-20, (H * i) / 3, W + 20, (H * i) / 3] : [(W * i) / 3 + cut / 2, -12, (W * i) / 3 - cut / 2, H + 12],
            }),
          ),
        );
      k.shade('bottom', 0.4, { power: 72 });
      if (!tall) k.shade('top', 0.34, { power: 58 });
      if (P.me && k.mask && !tall) k.person({ faceH: 0.36, cx: 0.5, cy: 0.56 }, { stroke: 7, edge: '#ffffff', shadow: 24 });
      const out = [];
      order.forEach((i, j) => {
        const s = tags[i];
        if (!s) return;
        const l = k.small(
          s,
          tall ? [0.05, (i + 0.09) / 3, 0.62, (i + 0.36) / 3] : [j / 3 + 0.035, 0.05, (j + 1) / 3 - 0.025, 0.215],
          { lk: 'thick', align: tall ? 'left' : 'center', v: 'top', color: colors[i], out: 18 },
        );
        out.push(l);
      });
      const f = Math.min(...out.map(l => l.fs));
      for (const l of out) retext(l, () => (l.fs = Math.min(l.fs, f * 1.25)));
    },
  },
  {
    id: 'photos',
    name: 'Photo album',
    group: 'vlog',
    needs: ['shot', 'place', 'thing'],
    why: 'Three photos on the table and a title by hand. For weekly vlogs and trips with many places.',
    sample: {
      shot: 'tokyo',
      place: 'fuji',
      thing: 'sushi',
      country: 'jp',
      ar: { a: 'سيمانة ف', b: 'اليابان' },
      en: { a: 'ONE WEEK IN', b: 'JAPAN' },
      fr: { a: 'UNE SEMAINE AU', b: 'JAPON' },
    },
    build: k => {
      const { tall, W, H, P } = k,
        all = [P.own?.shot || P.own?.me || P.sample?.shot || P.shot, P.place, P.thing],
        from = all[1];
      k.bg(from, { zoom: 1.15 }, { light: -8, color: 6 }, 18);
      k.shade('edges', 1, { power: 50 });
      const spots = tall
        ? [
            [0.33, 0.185, -6, 390],
            [0.68, 0.36, 5, 400],
            [0.34, 0.545, -4, 400],
          ]
        : [
            [0.19, 0.4, -6, 372],
            [0.81, 0.39, 6, 372],
            [0.5, 0.345, 1.5, 392],
          ];
      spots.forEach(([x, y, r, s], i) => {
        const src = all[[0, 2, 1][i]],
          q = s * 0.98;
        k.add(
          layer('image', `Photo ${i + 1}`, {
            src,
            x: x * W,
            y: y * H,
            w: s,
            h: q,
            r,
            crop: facesOf(src).length ? faceCrop(src, s, q, 3) : cropTo(src, s, q),
            stroke: 15,
            edge: '#ffffff',
            round: 3,
            shadow: 34,
            adj: { contrast: 8, color: 12, pop: 14 },
          }),
        );
      });
      k.shade('bottom', 0.46, { power: 82 });
      k.title(tall ? [0.06, 0.73, 0.94, 0.92] : [0.12, 0.655, 0.765, 0.965], {
        lk: 'hand',
        arr: tall ? 'under' : 'beside',
        hs: 1.25,
        gap: 30,
      });
      k.flag((tall ? 0.86 : 0.665) * W, (tall ? 0.09 : 0.12) * H, 118, { look: 'round', h: 118, shadow: 14 });
    },
  },
  {
    id: 'dark',
    name: 'The documentary',
    group: 'story',
    needs: ['me', 'cut', 'place'],
    why: 'The place in one dark color and you in front of it, as you are. Serious, and it stands out between bright pictures.',
    sample: {
      me: 'serious',
      place: 'dubai',
      ar: { a: 'الوجه الآخر ل', b: 'دبي' },
      en: { a: 'THE OTHER SIDE OF', b: 'DUBAI' },
      fr: { a: 'L’AUTRE VISAGE DE', b: 'DUBAÏ' },
    },
    build: k => {
      const { tall, P, px } = k;
      k.bg(P.place, { zoom: 1.05, fx: px(0.42) }, { tint: 94, tintColor: '#e1121f', contrast: 26, light: -6, pop: 24 });
      k.shade('edges', 1, { power: 74 });
      const sh = k.shade('bottom', 0.45, { power: 84 }),
        t = k.title(tall ? [0.06, 0.7, 0.94, 0.91] : k.S > 0 ? [0.04, 0.5, 0.56, 0.945] : [0.44, 0.36, 0.96, 0.785], {
          color: '#ffffff',
          gold: '#ffffff',
        });
      const me = k.person(tall ? { faceH: 0.26, cx: 0.5, cy: 0.42 } : { faceH: 0.5, cx: px(0.78), cy: 0.43 }, {
        away: tall ? null : t,
        shadow: 40,
        adj: { contrast: 18, pop: 26, face: 10, color: -8, light: 2, rim: 46, rimColor: '#ff5a50' },
      });
      k.under(me, tall ? sh : t);
    },
  },
  {
    id: 'flags',
    name: 'Two countries',
    group: 'challenge',
    needs: ['me', 'cut', 'country', 'from'],
    why: 'Two flags and you between them. Prices, food, people: which one is better?',
    sample: {
      me: 'gamer',
      country: 'it',
      from: 'fr',
      ar: { title: 'إيطاليا ولا فرنسا، شكون يربح؟' },
      en: { title: 'Italy or France: which one is better?' },
      fr: { title: 'Italie ou France, qui gagne ?' },
    },
    build: k => {
      const { tall, W, H, P, rtl } = k,
        codes = [P.from, P.country],
        side = rtl && !tall ? [1, 0] : [0, 1];
      side.forEach((i, j) => {
        const c = codes[i];
        k.add(
          layer('flag', countryName(c), {
            code: c,
            look: 'cloth',
            lock: true,
            ...(tall
              ? { w: W, h: H / 2, x: W / 2, y: H * (0.25 + 0.5 * i) }
              : { w: W / 2, h: H, x: W * (0.25 + 0.5 * j), y: H / 2 }),
          }),
        );
      });
      k.shade('edges', 1, { power: 55 });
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
            shadow: 16,
            pts: tall ? [-20, H / 2, W + 20, H / 2] : [W / 2, -12, W / 2, H + 12],
          }),
        ),
      );
      k.shade('bottom', 0.4, { power: 66 });
      k.person(tall ? { faceH: 0.24, cx: 0.5, cy: 0.52 } : { faceH: 0.46, cx: 0.5, cy: 0.44 }, {
        stroke: 8,
        edge: '#ffffff',
        shadow: 30,
      });
      const out = side.map((i, j) =>
        k.small(
          countryIn(codes[i], rtl).toUpperCase(),
          tall ? [0.05, i ? 0.87 : 0.04, 0.95, i ? 0.95 : 0.12] : j ? [0.68, 0.045, 0.975, 0.2] : [0.025, 0.045, 0.32, 0.2],
          { lk: 'thick', align: tall ? 'center' : j ? 'right' : 'left', v: 'top', color: i ? k.look.gold : '#ffffff', out: 18 },
        ),
      );
      const f = Math.min(...out.filter(Boolean).map(l => l.fs));
      for (const l of out) if (l) retext(l, () => (l.fs = Math.min(l.fs, f * 1.3)));
    },
  },
  {
    id: 'route',
    name: 'The journey',
    group: 'vlog',
    needs: ['country', 'from'],
    why: 'Where you started, where you are going, and the line between them. Choose both countries on the right.',
    sample: {
      me: 'vloggercut',
      country: 'tr',
      from: 'es',
      ar: { a: 'بالطوموبيل ل', b: 'تركيا' },
      en: { a: 'DRIVING TO', b: 'TURKEY' },
      fr: { a: 'EN VOITURE EN', b: 'TURQUIE' },
    },
    build: k => {
      const { tall, W, H, P, px } = k,
        to = countryGeo(P.names?.length ? P.names : areasOf(P.country)),
        from = countryGeo(areasOf(P.from));
      if (!to || !from) return tplOf('map').build(k);
      const B = [
          Math.min(to.B[0], from.B[0]),
          Math.min(to.B[1], from.B[1]),
          Math.max(to.B[2], from.B[2]),
          Math.max(to.B[3], from.B[3]),
        ],
        box = tall ? [0.07, 0.07, 0.93, 0.36] : k.S > 0 ? [0.035, 0.06, 0.6, 0.55] : [0.4, 0.05, 0.965, 0.5],
        z = Math.min(((box[2] - box[0]) * W) / (B[2] - B[0]), ((box[3] - box[1]) * H) / (B[3] - B[1])),
        ox = ((box[0] + box[2]) / 2) * W - ((B[0] + B[2]) / 2) * z,
        oy = ((box[1] + box[3]) / 2) * H - ((B[1] + B[3]) / 2) * z;
      k.add(
        layer('map', 'Map', {
          code: P.country,
          names: P.names?.length ? P.names : areasOf(P.country),
          from: P.from,
          way: '#ff1f2d',
          fill: 'flag',
          x: ox + ((to.B[0] + to.B[2]) / 2) * z,
          y: oy + ((to.B[1] + to.B[3]) / 2) * z,
          w: to.w * z,
          h: to.h * z,
          color: k.look.gold,
          sea: '#12344f',
          land: '#2b5876',
          line: '#12344f',
          glow: 20,
          glowc: '#ffffff',
          edge: '#ffffff',
          stroke: 5,
        }),
      );
      k.shade('edges', 1, { power: 50 });
      const sh = k.shade('bottom', 0.48, { power: 92 }),
        t = k.title(tall ? [0.06, 0.74, 0.94, 0.92] : k.S > 0 ? [0.035, 0.6, 0.575, 0.955] : [0.43, 0.52, 0.97, 0.79]);
      if (k.mask)
        k.under(
          k.person(tall ? { faceH: 0.23, cx: 0.5, cy: 0.6 } : { faceH: 0.46, cx: px(0.8), cy: 0.45 }, {
            stroke: 6,
            edge: '#ffffff',
            away: tall ? null : t,
          }),
          tall ? sh : t,
        );
    },
  },
  {
    id: 'bill',
    name: 'The bill',
    group: 'story',
    needs: ['me', 'cut', 'place', 'number'],
    why: 'The receipt with the total, and your face when you saw it. Put the price under “Number or price”.',
    sample: {
      me: 'broke',
      place: 'table',
      number: '847€',
      ar: { title: 'عشاء واحد ب 847€' },
      en: { title: 'One dinner cost me €847' },
      fr: { title: 'Un dîner à 847€' },
    },
    build: k => {
      const { tall, W, H, P, px, rtl } = k;
      k.bg(P.place, { zoom: 1.06, fx: px(0.4) }, { light: -8, contrast: 10, color: 8 }, 5);
      k.shade('edges', 1, { power: 60 });
      k.person(tall ? { faceH: 0.25, cx: 0.5, cy: 0.63 } : { faceH: 0.47, cx: px(0.74), cy: 0.45 }, { on: P.place });
      const w = tall ? 470 : 440,
        h_ = tall ? 560 : 640,
        cx = (tall ? 0.5 : px(0.25)) * W,
        cy = (tall ? 0.235 : k.S > 0 ? 0.485 : 0.42) * H, // on the right the price stays above the video length
        r = -5 * k.S,
        at = (x, y) => turned(cx, cy, r, x, y);
      k.add(
        layer('shape', 'Receipt', {
          shape: 'receipt',
          ...at(0, 0),
          w,
          h: h_,
          color: '#fbfaf5',
          stroke: 0,
          edge: '#111111',
          shadow: 40,
        }),
      );
      const line = (label, s, y, ww, hh, o) => {
        const l = textIn(k.doc, [0, 0, ww / W, hh / H], {
          label,
          a: s,
          b: '',
          ...k.styled('vlog', { ...PLAIN, look: '', font2: '', shadow: 0, ...o }),
          align: 'center',
        });
        Object.assign(l, at(0, y));
        return k.add(l);
      };
      line('Total', (P.own?.a || P.own?.b || '').trim() || (rtl ? 'المجموع' : 'TOTAL'), h_ * 0.1, w * 0.7, h_ * 0.095, {
        font: 'Readex',
        color: '#17181c',
      });
      line('Price', lastPart(P.number), h_ * 0.285, w * 0.88, h_ * 0.2, { font: 'Lalezar', color: '#e3101c' });
    },
  },
  {
    id: 'ban',
    name: 'Without it',
    group: 'challenge',
    needs: ['me', 'cut', 'place', 'thing'],
    why: 'The thing you gave up, crossed out. For “30 days without” and every other habit you break.',
    sample: {
      me: 'host',
      thing: 'phone',
      place: 'medina',
      ar: { a: '30 يوم بلا', b: 'تيليفون' },
      en: { a: '30 DAYS WITHOUT', b: 'A PHONE' },
      fr: { a: '30 JOURS SANS', b: 'TÉLÉPHONE' },
    },
    build: k => {
      const { tall, W, H, P, px } = k,
        t = pic(P.thing),
        m = cutMask(P.thing),
        cx = (tall ? 0.5 : px(0.27)) * W,
        cy = (tall ? 0.215 : 0.295) * H,
        r = tall ? 420 : 372;
      k.bg(P.place, { zoom: 1.12 }, { light: -18, color: 4 }, 14);
      k.shade('edges', 1, { power: 60 });
      const sh = k.shade('bottom', 0.48, { power: 88 });
      if (m) {
        const b = infoOf(m),
          z = Math.min((r * 0.86) / (b.w * t.w), (r * 0.9) / (b.h * t.h));
        k.add(
          layer('image', 'The thing', {
            src: P.thing,
            mask: m,
            w: t.w * z,
            h: t.h * z,
            x: cx - (b.x + b.w / 2 - 0.5) * t.w * z,
            y: cy - (b.y + b.h / 2 - 0.5) * t.h * z,
            stroke: 6,
            edge: '#ffffff',
            shadow: 24,
            adj: { contrast: 10, pop: 18, light: 8 },
          }),
        );
      } else
        k.add(
          layer('image', 'The thing', {
            src: P.thing,
            x: cx,
            y: cy,
            w: r * 0.92,
            h: r * 0.92,
            round: r / 2,
            crop: cropTo(P.thing, r, r),
            shadow: 24,
            adj: { contrast: 10, pop: 18, color: 8 },
          }),
        );
      k.add(
        layer('shape', 'Not allowed', {
          shape: 'ban',
          x: cx,
          y: cy,
          w: r,
          h: r,
          t: r * 0.1,
          color: '#ff1f2d',
          edge: '#ffffff',
          stroke: 6,
          shadow: 16,
        }),
      );
      const u = k.title(tall ? [0.06, 0.74, 0.94, 0.92] : k.S > 0 ? [0.035, 0.6, 0.57, 0.955] : [0.43, 0.57, 0.97, 0.79]);
      k.under(
        k.person(tall ? { faceH: 0.23, cx: 0.5, cy: 0.58 } : { faceH: 0.46, cx: px(0.78), cy: 0.44 }, {
          on: P.place,
          away: tall ? null : u,
        }),
        tall ? sh : u,
      );
    },
  },
);
// The order on the Templates page: every row shows different ideas.
const ORDER =
  'vlog note day arrive photos route change search review dark levels line alert behind quote news huge ban point poster quiet map bill split idea object hidden number message versus flags studio'.split(
    ' ',
  );
TEMPLATES.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
const GROUPS = [
  ['', 'All'],
  ['vlog', 'Vlog'],
  ['challenge', 'Challenge'],
  ['story', 'Story'],
  ['talk', 'Talk'],
];
