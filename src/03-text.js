// Text. Sizes of outlines, depth and so on are in units of a 100 px font, so a look keeps its proportions at any size.
const FONTS = [
  ['Changa', 'Changa', 'ar'],
  ['Alexandria', 'Alexandria', 'ar'],
  ['Lalezar', 'Lalezar', 'ar'],
  ['Readex', 'Readex', 'ar'],
  ['Cairo', 'Cairo', 'ar'],
  ['Tajawal', 'Tajawal', 'ar'],
  ['Baloo', 'Baloo', 'ar'],
  ['RubikAr', 'Rubik', 'ar'],
  ['Marhey', 'Marhey', 'ar'],
  ['Kufi', 'Kufi', 'ar'],
  ['Almarai', 'Almarai', 'ar'],
  ['Naskh', 'Naskh', 'ar'],
  ['Playpen', 'Playpen, by hand', 'ar'],
  ['Montserrat', 'Montserrat', 'la'],
  ['Anton', 'Anton', 'la'],
  ['Wide', 'Archivo wide', 'la'],
  ['Poppins', 'Poppins', 'la'],
  ['Bangers', 'Bangers', 'la'],
  ['Lilita', 'Lilita', 'la'],
  ['Marker', 'Marker', 'la'],
  ['DMSerif', 'Serif', 'la'],
  ['Inter', 'Inter', 'la'],
];
const GOLD = '#ffcf00';
const PLAIN = {
  grad: 0,
  fat: 0,
  out: 0,
  outc: '#17100a',
  outy: 0,
  out2: 0,
  out2c: '#ffffff',
  depth: 0,
  depthc: '',
  bevel: 0,
  glow: 0,
  glowc: '#ffcf00',
  box: '',
  boxc: '#000000',
  boxo: 100,
  boxr: 12,
  padx: 22,
  pady: 16,
  slant: 0,
  soft: 0,
  under: 0,
  strike: 0,
  linec: '#e3101c',
};
// The first two are V3's own title looks, drawn with the same recipe.
const LOOKS = {
  stacked: {
    name: 'Stacked',
    font: 'Changa',
    arr: 'under',
    hs: 1.9,
    p: { grad: 1, fat: 2.8, out: 3, outy: 1, outc: '#17100a', shadow: 14 },
  },
  vlog: {
    name: 'Vlog title',
    font: 'Changa',
    font2: 'Lalezar',
    arr: 'under',
    hs: 2.4,
    lead: 0,
    p: { grad: 1, fat: 2.8, soft: 1, shadow: 14 },
  },
  outlined: {
    name: 'Outlined',
    font: 'Alexandria',
    arr: 'beside',
    hs: 1,
    p: { grad: 1, fat: 1.5, out: 13, outc: '#501705', depth: 9, bevel: 1, shadow: 14 },
  },
  thick: {
    name: 'Thick black',
    font: 'Alexandria',
    arr: 'under',
    hs: 1.35,
    p: { fat: 2, out: 22, outc: '#000000', depth: 7, shadow: 10 },
  },
  block: {
    name: '3D block',
    font: 'Lalezar',
    arr: 'under',
    hs: 1.4,
    p: { grad: 1, fat: 1.5, out: 9, outc: '#111111', depth: 15, depthc: '#111111', shadow: 12 },
  },
  sticker: {
    name: 'Sticker',
    font: 'Baloo',
    arr: 'under',
    hs: 1.3,
    color: '#e3101c',
    gold: '#111111',
    p: { fat: 1, out: 20, outc: '#ffffff', depth: 5, depthc: '#ffffff', shadow: 22 },
  },
  label: {
    name: 'Label',
    font: 'Cairo',
    arr: 'under',
    hs: 1,
    color: '#ffffff',
    gold: '#ffffff',
    p: { box: 'line', boxc: '#e3101c', boxr: 10, padx: 20, pady: 15, shadow: 12 },
  },
  yellow: {
    name: 'Yellow label',
    font: 'Cairo',
    arr: 'under',
    hs: 1,
    color: '#111111',
    gold: '#111111',
    p: { box: 'line', boxc: '#ffd400', boxr: 10, padx: 20, pady: 15, shadow: 12 },
  },
  glow: { name: 'Glow', font: 'Changa', arr: 'under', hs: 1.5, p: { fat: 1, glow: 26, glowc: '#ff2d2d', shadow: 0 } },
  soft: { name: 'Soft shadow', font: 'Tajawal', arr: 'under', hs: 1.3, p: { shadow: 24 } },
  marker: {
    name: 'Marker',
    font: 'Cairo',
    arr: 'under',
    hs: 1.12,
    lead: 16,
    color: '#ffffff',
    gold: '#111111',
    p: { box: 'word', boxc: '#ffe600', boxr: 5, padx: 15, pady: 12, shadow: 9 },
  },
  serif: {
    name: 'Book title',
    font: 'Naskh',
    arr: 'under',
    hs: 1.35,
    lead: 16,
    color: '#ffffff',
    gold: '#ffffff',
    p: { fat: 0.8, under: 1, linec: '#ff2b36', shadow: 14 },
  },
  hand: {
    name: 'By hand',
    font: 'Playpen',
    arr: 'under',
    hs: 1.3,
    lead: 14,
    color: '#ffffff',
    gold: GOLD,
    p: { out: 7, outc: '#17100a', shadow: 10 },
  },
  wide: {
    name: 'Wide',
    font: 'Wide',
    arr: 'under',
    hs: 1.6,
    color: '#ffffff',
    gold: '#ff1f2d',
    p: { fat: 0.6, upper: true, shadow: 12 },
  },
  badge: {
    name: 'Dark badge',
    font: 'Cairo',
    arr: 'under',
    hs: 1,
    color: '#ffffff',
    p: { box: 'all', boxc: '#000000', boxo: 80, boxr: 36, padx: 18, pady: 34, shadow: 0 },
  },
};

const RTL = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/,
  STRONG = /[A-Za-z\u00c0-\u024f\u0370-\u1fff\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc\u3040-\uffef]/;
const dirOf = l => {
  if (l.dir) return l.dir;
  const m = ((l.a || '') + ' ' + (l.b || '')).match(STRONG);
  return !m || RTL.test(m[0]) ? 'rtl' : 'ltr';
};
const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' }),
  PICTO = /\p{Extended_Pictographic}|\p{Regional_Indicator}|\u20e3/u;
const runCache = new Map();
function runsOf(t) {
  // words and emoji, in reading order
  let r = runCache.get(t);
  if (r) return r;
  r = [];
  if (!PICTO.test(t)) {
    if (t) r.push({ t });
  } else
    for (const { segment: c } of seg.segment(t)) {
      if (PICTO.test(c) && isEmoji(c)) r.push({ e: c });
      else if (r.at(-1)?.t !== undefined) r.at(-1).t += c;
      else r.push({ t: c });
    }
  if (runCache.size > 400) runCache.clear();
  runCache.set(t, r);
  return r;
}

const measure = mk(8, 8).getContext('2d'),
  layCache = new Map();
const PAIR = { Wide: 'Kufi' }, // the Arabic letters of a font that has none
  fontOf = f => `100px ${f},${PAIR[f] || 'Changa'},Inter,sans-serif`;
const LAYKEYS = [
  'a',
  'b',
  'font',
  'font2',
  'hs',
  'arr',
  'align',
  'lead',
  'dir',
  'upper',
  'box',
  'padx',
  'pady',
  'gap',
  'color',
  'gold',
  'hi',
  'stretch',
  'under',
  'strike',
];
// Kashida: Arabic words get wider by stretching the line between two letters, not by squeezing the shapes.
const JOINS = /[\u0628\u062a-\u062e\u0633-\u063a\u0641-\u0647\u0649\u064a\u0626\u067e\u0686\u06a9\u06af\u06cc]/, // letters that connect to the next one
  TAKES = /[\u0621-\u064a\u067e\u0686\u06a9\u06af\u06cc]/,
  MARK = /[\u064b-\u065f\u0670]/;
function stretchWord(w, n) {
  const c = [...w];
  let best = -1,
    score = -1;
  for (let i = 0; i < c.length - 1; i++) {
    if (!JOINS.test(c[i])) continue;
    let j = i + 1;
    while (j < c.length && MARK.test(c[j])) j++;
    if (j >= c.length || !TAKES.test(c[j]) || c[j] === 'ء') continue;
    if (c[i] === 'ل' && /[اأإآ]/.test(c[j])) continue; // lam and alef are one shape
    // where a calligrapher would stretch: after seen and sad, before a final letter, later in the word
    const s =
      (/[سشصض]/.test(c[i]) ? 6 : 0) +
      (/[دذةه]/.test(c[j]) ? 4 : /[اأإآلك]/.test(c[j]) ? 3 : /[رزيىونم]/.test(c[j]) ? 2 : 1) +
      (2 * i) / c.length;
    if (s >= score) {
      score = s;
      best = j;
    }
  }
  return best < 0 ? w : c.slice(0, best).join('') + 'ـ'.repeat(n) + c.slice(best).join('');
}
const canStretch = s => splitWords(s).some(w => stretchWord(w, 1) !== w);
const stretched = (s, n) => (n > 0 ? s.replace(/[^\s]+/g, w => stretchWord(w, n)) : s);
const splitWords = s => (s || '').split(/\s+/).filter(Boolean);
const oneLine = s => splitWords(s).join(' ');
// Places every run. Returns ink-tight rows, so lines sit close together the way thumbnail titles do.
function layText(l) {
  const key = LAYKEYS.map(k => l[k]).join('\u0001');
  let R = layCache.get(key);
  if (R) return R;
  const dir = dirOf(l),
    up = s => (l.upper ? s.toLocaleUpperCase() : s),
    g = measure,
    rtl = dir === 'rtl',
    hs = l.hs || 1;
  const A = stretched(up(l.a || ''), (l.b || '').trim() ? 0 : l.stretch) // only the highlight is stretched when there is one
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean)
      .map(t => ({ t, sc: 1, col: l.color, f: l.font })),
    B = stretched(up(l.b || ''), l.stretch)
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean)
      .map(t => ({ t, sc: hs, col: l.gold, f: l.font2 || l.font, hot: true }));
  if (l.hi?.length) {
    let n = 0;
    for (const x of A) {
      x.first = n;
      n += splitWords(x.t).length;
    }
  }
  let rows;
  if (l.arr === 'beside' && A.length && B.length) {
    rows = [];
    for (let i = 0; i < Math.max(A.length, B.length); i++) rows.push([A[i], B[i]].filter(Boolean));
  } else rows = (l.arr === 'above' ? [...B, ...A] : [...A, ...B]).map(x => [x]);
  g.textAlign = 'left';
  g.direction = dir;
  const out = [],
    gap = l.gap ?? 22,
    lead = l.lead ?? 12,
    perLine = l.box === 'line',
    px = l.box ? l.padx : 0,
    py = l.box ? l.pady : 0;
  for (const parts of rows) {
    const items = [];
    let asc = 0,
      desc = -1e3;
    parts.forEach((p, i) => {
      if (i) items.push({ w: gap });
      g.font = fontOf(p.f);
      const words =
        l.hi?.length && p.first !== undefined
          ? p.t
              .split(/\s+/)
              .map((t, j, all) => ({
                t: t + (j < all.length - 1 ? ' ' : ''),
                col: l.hi.includes(p.first + j) ? l.gold : p.col,
                hot: l.hi.includes(p.first + j),
                gap: j < all.length - 1 ? g.measureText(' ').width * p.sc : 0,
              }))
          : [p];
      for (const q of words)
        for (const r of runsOf(q.t)) {
          if (r.e) {
            const s = 92 * p.sc;
            items.push({
              e: r.e,
              w: s + 8 * p.sc,
              s,
              col: q.col || p.col,
              asc: 78 * p.sc,
              desc: 14 * p.sc,
              hot: q.hot,
              gap: q.gap,
            });
          } else {
            const m = g.measureText(r.t);
            items.push({
              t: r.t,
              f: p.f,
              sc: p.sc,
              col: q.col || p.col,
              hot: q.hot,
              gap: q.gap,
              w: m.width * p.sc,
              asc: m.actualBoundingBoxAscent * p.sc,
              desc: m.actualBoundingBoxDescent * p.sc,
            });
          }
        }
    });
    for (const it of items)
      if (it.asc !== undefined) {
        asc = Math.max(asc, it.asc);
        desc = Math.max(desc, it.desc);
      }
    if (desc < -500) {
      asc = 72;
      desc = 0;
    }
    const row = { items, asc, desc, w: items.reduce((s, i) => s + i.w, 0), hot: items.some(i => i.hot), sc: parts.at(-1).sc };
    if (l.under && (row.hot || !B.length)) {
      row.line = Math.max(desc, 3) + 8 * row.sc; // the line runs below the tails of the letters
      row.desc = row.line + 7 * row.sc;
    }
    out.push(row);
  }
  if (!out.length) out.push({ items: [], asc: 72, desc: 0, w: 60 });
  const inner = Math.max(...out.map(r => r.w)),
    al = l.align || 'center';
  let y = 0;
  out.forEach((r, i) => {
    // capitals fill their whole line, so Latin titles get a little more room between the lines than Arabic ones
    if (i) y += lead + (rtl || perLine ? 0 : 9);
    const pad = perLine || (l.box === 'word' && r.hot) ? py : 0;
    y += pad;
    r.top = y;
    r.y = y + r.asc;
    y = r.y + r.desc;
    r.bot = y;
    y += pad;
    r.x = al === 'left' ? 0 : al === 'right' ? inner - r.w : (inner - r.w) / 2;
    let x = rtl ? r.x + r.w : r.x;
    for (const it of r.items) {
      if (rtl) x -= it.w;
      it.x = x;
      if (!rtl) x += it.w;
    }
  });
  const box = l.box === 'all';
  R = { rows: out, w: inner + 2 * px, h: y + (box ? 2 * py : 0), ox: px, oy: box ? py : 0, dir };
  if (layCache.size > 300) layCache.clear();
  layCache.set(key, R);
  return R;
}
// How big the text really is: the wanted size, held back only when it would grow past its limits.
const scaleOf = (l, R = layText(l)) => Math.min(l.fs / 100, (l.mw || 1e5) / R.w, (l.mh || 1e5) / R.h);
function fitText(l) {
  const R = layText(l),
    k = scaleOf(l, R);
  l.w = R.w * k;
  l.h = R.h * k;
  return l;
}
// Change words or font but keep the edge the text is aligned to.
function retext(l, f) {
  const w = l.w,
    h = l.h;
  f();
  fitText(l);
  const d = (l.w - w) / 2,
    s = l.align === 'left' ? 1 : l.align === 'right' ? -1 : 0,
    a = ((l.r || 0) * Math.PI) / 180,
    v = l.vfix ? ((l.h - h) / 2) * l.vfix : 0;
  l.x += s * d * Math.cos(a) - v * Math.sin(a);
  l.y += s * d * Math.sin(a) + v * Math.cos(a);
}
// Every way to put these words on n lines is tried, and the one with the shortest longest line wins.
// Small words like “the” or “ف” stay with the word after them.
const GLUE = /^(.{1,2}|the|and|for|my|your|les|des|une|dans|los|las|der|die|das|von|من|على|ديال)$/i;
function onLines(s, n, font) {
  const words = splitWords(s),
    width = {};
  if (words.length < n) return null;
  if (n === 1) return words.join(' ');
  measure.font = fontOf(font);
  let best = 1e9,
    out = null;
  const go = (from, left, lines, worst) => {
    if (worst >= best) return;
    if (!left) {
      if (from === words.length) {
        best = worst;
        out = lines.join('\n');
      }
      return;
    }
    for (let to = left === 1 ? words.length : from + 1; to <= words.length - left + 1; to++) {
      const t = words.slice(from, to).join(' '),
        w = (width[t] ??= measure.measureText(t).width) * (left > 1 && GLUE.test(words[to - 1]) ? 1.25 : 1);
      go(to, left - 1, [...lines, t], Math.max(worst, w));
    }
  };
  go(0, n, [], 0);
  return out;
}
// A long title on one line turns out tiny. Break it into two or three lines when that makes it clearly bigger.
// Returns true when it did. Lines somebody made by hand stay as they are.
function breakLines(l, want = 72) {
  if (/\n/.test((l.a || '') + (l.b || '')) || splitWords(l.a + ' ' + l.b).length > 24) return false;
  const was = { a: l.a || '', b: l.b || '', arr: l.arr },
    size = () => scaleOf(l) * 100 * (was.b.trim() ? l.hs || 1 : 1),
    first = size(),
    arr = l.arr === 'beside' ? 'under' : l.arr;
  if (first >= want) return false;
  let best = first * 1.18,
    out = null;
  for (const n of [1, 2, 3])
    for (const m of [1, 2, 3]) {
      const a = was.a.trim() ? onLines(was.a, n, l.font) : n === 1 ? '' : null,
        b = was.b.trim() ? onLines(was.b, m, l.font2 || l.font) : m === 1 ? '' : null;
      if (a === null || b === null) continue;
      Object.assign(l, { a, b, arr });
      const v = Math.min(size(), want * 1.15) * 0.94 ** (n + m - 2);
      if (v > best) {
        best = v;
        out = { a, b, arr };
      }
    }
  Object.assign(l, out || was);
  l.parted = !!out; // so the other templates still get the title as it was typed
  return !!out;
}
function scaleText(l, k) {
  const w = l.w;
  l.fs *= k;
  l.mw = Math.max(Math.min((l.mw || 1240) * k, 1240), w * k);
  if (l.mh) l.mh *= k;
  fitText(l);
}

const near = (a, b) => a.toLowerCase() === b.toLowerCase();
function shadesOf(col, l) {
  // light top, true colour, darker bottom
  if (near(col, GOLD)) return ['#ffef36', GOLD, '#ffb400'];
  if (near(col, '#ffffff')) return ['#ffffff', '#ffffff', l.out >= 8 ? '#fff1e9' : '#c6c4c1'];
  return [mixHex(col, '#ffffff', 0.22), col, mixHex(col, '#000000', 0.2)];
}
const bevelOf = (col, l) =>
  near(l.outc, '#501705') && near(col, '#ffffff')
    ? '#d99c91'
    : near(l.outc, '#501705') && near(col, GOLD)
      ? '#d98102'
      : mixHex(col, l.outc, 0.32);

// The parts of a line that belong to the big word, or to the rest: where each part starts and how wide it is.
function hotRuns(r, rtl, hot = true) {
  const out = [];
  let run = null;
  for (const i of [...r.items].sort((a, b) => a.x - b.x)) {
    if (i.asc === undefined || !!i.hot !== hot) run = null;
    else {
      const space = i.gap || 0; // the empty space after a word is not part of it
      if (!run) out.push((run = { x: i.x + (rtl ? space : 0) }));
      run.end = i.x + i.w - (rtl ? 0 : space);
    }
  }
  return out.map(q => [q.x, q.end - q.x]);
}
// A line drawn with a marker: thin where it starts, full in the middle, and a little uneven.
function penLine(g, c, x, w, y, t, tilt = 0) {
  const d = w * tilt;
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(x, y - d + t * 0.25);
  g.bezierCurveTo(x + w * 0.2, y - d * 0.6 - t * 0.75, x + w * 0.65, y + d * 0.3 - t * 0.55, x + w, y + d - t * 0.3);
  g.quadraticCurveTo(x + w + t * 0.35, y + d, x + w, y + d + t * 0.3);
  g.bezierCurveTo(x + w * 0.7, y + d * 0.4 + t * 0.45, x + w * 0.25, y - d * 0.5 + t * 0.35, x, y - d + t * 0.75);
  g.quadraticCurveTo(x - t * 0.3, y - d + t * 0.5, x, y - d + t * 0.25);
  g.closePath();
  g.fill();
}

// S is how many real pixels one canvas unit takes. Canvas shadows ignore transforms, so they are scaled by hand.
function drawText(g, l, S) {
  const R = layText(l),
    k = scaleOf(l, R),
    rtl = R.dir === 'rtl';
  g.scale(k, k);
  g.translate(-R.w / 2 + R.ox, -R.h / 2 + R.oy);
  if (l.slant) {
    g.translate(0, R.h / 2);
    g.transform(1, 0, -Math.tan((l.slant * Math.PI) / 180), 1, 0, 0);
    g.translate(0, -R.h / 2);
  }
  g.lineJoin = 'round';
  g.miterLimit = 2;
  g.textAlign = 'left';
  g.direction = R.dir;
  const sh = l.shadow || 0,
    wide = l.out >= 8;
  const shadow = (b, y, c = '#000e') => {
      g.shadowColor = c;
      g.shadowBlur = b * S;
      g.shadowOffsetY = y * S;
      g.shadowOffsetX = 0;
    },
    none = () => {
      g.shadowColor = 'transparent';
      g.shadowBlur = g.shadowOffsetY = 0;
    };
  const words = f => {
    for (const r of R.rows)
      for (const it of r.items)
        if (it.t !== undefined) {
          g.save();
          g.font = fontOf(it.f);
          g.translate(it.x, r.y);
          g.scale(it.sc, it.sc);
          f(it, r);
          g.restore();
        }
  };
  const stroke = (it, c, n, y) => {
      g.strokeStyle = c;
      g.lineWidth = n;
      g.strokeText(it.t, 0, y);
    },
    solid = (it, c, y) => {
      g.fillStyle = c;
      g.fillText(it.t, 0, y);
    };
  if (l.box) {
    const o = g.globalAlpha;
    g.globalAlpha = (o * (l.boxo ?? 100)) / 100;
    g.fillStyle = l.boxc;
    if (sh) shadow(sh, sh * 0.45, '#0009');
    if (l.box === 'all') {
      g.beginPath();
      g.roundRect(-l.padx, -l.pady, R.w, R.h, Math.min(l.boxr, R.h / 2));
      g.fill();
    } else if (l.box === 'word')
      for (const r of R.rows)
        for (const [x, w] of hotRuns(r, rtl)) {
          const h = r.bot - r.top + 2 * l.pady;
          g.beginPath();
          g.roundRect(x - l.padx, r.top - l.pady, w + 2 * l.padx, h, Math.min(l.boxr, h / 2));
          g.fill();
        }
    else
      for (const r of R.rows) {
        const h = r.bot - r.top + 2 * l.pady;
        g.beginPath();
        g.roundRect(r.x - l.padx, r.top - l.pady, r.w + 2 * l.padx, h, Math.min(l.boxr, h / 2));
        g.fill();
      }
    none();
    g.globalAlpha = o;
  }
  if (l.glow)
    for (let i = 0; i < 3; i++) {
      shadow(l.glow * (1 + i * 0.5), 0, l.glowc);
      words(it => solid(it, l.glowc, 0));
    }
  none();
  const ink = !l.box && sh > 0 && !l.soft,
    steps = l.depth ? Math.max(1, Math.ceil(l.depth / 4.5)) : 0,
    dc = i => l.depthc || mixHex(l.outc, '#000000', steps < 2 ? 0.7 : lerp(0.4, 0.8, (i - 1) / (steps - 1))),
    body = l.out ? l.out + 1 : 0;
  // 1. shadow, cast by the outermost shape
  if (ink) {
    if (wide || l.depth || l.out2) {
      shadow(sh, sh * 0.65);
      words(it => {
        const c = l.out2 ? l.out2c : steps ? dc(steps) : l.outc;
        if (body || l.out2) stroke(it, c, body + l.out2 * 2, l.depth);
        solid(it, c, l.depth);
      });
    } else {
      shadow(sh * 1.6, sh * 0.45);
      words(it => {
        stroke(it, l.outc, Math.max(1, l.out || l.fat), l.outy || 0);
      });
      words(it => solid(it, '#000000', 0));
    }
    none();
  }
  // 2. second outline, depth, outline
  if (l.out2)
    for (let i = steps; i >= 0; i--) words(it => stroke(it, l.out2c, l.out + l.out2 * 2, steps ? (l.depth * i) / steps : 0));
  for (let i = steps; i >= 1; i--)
    words(it => {
      const y = (l.depth * i) / steps;
      if (body) stroke(it, dc(i), body, y);
      solid(it, dc(i), y);
    });
  if (l.out) words(it => stroke(it, l.outc, l.out, l.outy || 0));
  if (l.bevel) words(it => stroke(it, bevelOf(it.col, l), 2.5, 3));
  // 3. the letters
  words((it, r) => {
    let c = it.col;
    if (l.grad) {
      const [a, b, d] = shadesOf(it.col, l),
        t = -it.asc / it.sc,
        m = it.desc / it.sc,
        gr = g.createLinearGradient(0, t, 0, m);
      gr.addColorStop(0, a);
      gr.addColorStop(0.58, b);
      gr.addColorStop(1, d);
      c = gr;
    }
    if (l.soft && sh && !l.box) shadow(sh, sh * 0.45);
    if (l.fat) stroke(it, c, l.fat, 0);
    solid(it, c, 0); // with a soft edge the letter shades its own rim, as V3's added text does
  });
  none();
  for (const r of R.rows)
    for (const it of r.items)
      if (it.e) {
        const im = emojiImg(it.e);
        if (!im) continue;
        if (sh) shadow(sh * 0.8, sh * 0.4, '#000a');
        g.imageSmoothingQuality = 'high';
        g.drawImage(im, it.x + 4 * (it.s / 92), r.y - it.asc, it.s, it.s);
        none();
      }
  // 4. a line under the big word, a line through the small one
  const two = R.rows.some(r => r.hot);
  for (const r of R.rows) {
    if (sh) shadow(sh * 0.7, sh * 0.3, '#0009');
    if (r.line)
      for (const [x, w] of two ? hotRuns(r, rtl) : [[r.x, r.w]]) penLine(g, l.linec, x - 4, w + 8, r.y + r.line, 7 * r.sc, 0.006);
    if (l.strike && (!two || r.items.some(i => !i.hot && i.t))) {
      const s = r.items.find(i => i.sc && !(two && i.hot)).sc;
      for (const [x, w] of two ? hotRuns(r, rtl, false) : [[r.x, r.w]])
        penLine(g, l.linec, x - 12 * s, w + 24 * s, r.y - r.asc * 0.4, 9 * s, -0.025);
    }
    none();
  }
}
function applyLook(l, id, words) {
  const L = LOOKS[id],
    full = { ...PLAIN, ...L.p },
    keepArr = words === 'keep';
  retext(l, () => {
    const pw = l.w;
    Object.assign(l, full, {
      look: id,
      font: L.font,
      font2: L.font2 || '',
      lead: L.lead ?? 12,
      color: L.color || '#ffffff',
      gold: L.gold || GOLD,
    });
    if (!keepArr) {
      l.arr = L.arr;
      l.hs = L.hs;
    }
    l.w = pw;
  });
}
const textLayer = (o = {}) =>
  fitText({
    id: nid(),
    kind: 'text',
    label: '',
    x: 640,
    y: 360,
    r: 0,
    opacity: 100,
    a: '',
    b: '',
    font: 'Changa',
    font2: '',
    fs: 100,
    hs: 1.9,
    arr: 'under',
    align: 'center',
    lead: 12,
    color: '#ffffff',
    gold: GOLD,
    mw: 1200,
    ...PLAIN,
    ...LOOKS.stacked.p,
    look: 'stacked',
    ...o,
  });
