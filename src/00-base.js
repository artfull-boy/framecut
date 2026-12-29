// Shared helpers and the parts that ship inside the file.
const $ = id => document.getElementById(id);
const bin = id => JSON.parse($('bin-' + id).textContent);
const ICONS = bin('icons'),
  EMOJI_LIST = bin('emoji'),
  EMOJI_HD = bin('emojihd'),
  EMOJI_SHEET = bin('emojisheet'), // small copies of the popular ones, to recognise them in a picture
  FLAG_SVG = bin('flags'),
  MAPNAMES = bin('mapnames'),
  PICS = bin('pics'),
  ABOUT = bin('about'); // version, and which emoji artwork this copy was built with
const icon = n => `<i style="--i:url('${ICONS[n]}')"></i>`;
const on = (id, f) => ($(id).onclick = f);
// Positions and sizes use a 1280 x 720 grid (720 x 1280 for tall covers), whatever size is exported.
const sizeFor = fmt => (fmt === 'tall' ? { w: 720, h: 1280 } : { w: 1280, h: 720 });
const h = (tag, p = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(p || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'html') e.innerHTML = v;
    else if (k === 'icon') e.insertAdjacentHTML('afterbegin', icon(v));
    else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
    else if (k in e && !['list', 'form', 'type'].includes(k) && typeof v !== 'string') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(9)) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c));
  return e;
};
const btn = (label, onclick, o = {}) =>
  h('button', { type: 'button', onclick, ...o, title: o.title || null, 'aria-label': label ? null : o.title }, label);

// Drawing a panel again while a button on it is held down would lose the click. This waits until the button is let go.
let held = false;
const afterClick = f => {
  if (!held) return setTimeout(f);
  const go = () => {
    for (const t of ['pointerup', 'pointercancel']) removeEventListener(t, go, true);
    setTimeout(f);
  };
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, go, true);
};
addEventListener('pointerdown', () => (held = true), true);
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => (held = false), true);

const loadImg = src =>
  new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => no(Error('This picture could not be opened'));
    i.src = src;
  });
const svgUrl = s => 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(s)));
// A flag is a drawing inside this file, or its address when Framecut runs as a website
const flagUrl = c => {
  const f = FLAG_SVG[c] || '';
  return f.startsWith('<') ? svgUrl(f.replace(/<svg /, '<svg width="1280" height="960" preserveAspectRatio="none" ')) : f;
};
const regionName = new Intl.DisplayNames(['en'], { type: 'region' });
const countryName = c => {
  try {
    return regionName.of(c.toUpperCase());
  } catch {
    return c;
  }
};

// Emoji artwork. Popular ones may have a second, larger picture, so they stay sharp when they are big on the canvas.
const plain = e => e.replaceAll('\ufe0f', '');
const EMO = new Map(EMOJI_LIST.map(([e, d]) => [plain(e), d])),
  EMO_IMG = new Map();
const isEmoji = e => EMO.has(plain(e));
// On a Mac, iPhone or iPad the device already has Apple's emoji, so the build with the free set draws those instead.
const DEVICE_EMOJI =
  ABOUT.emoji !== 'Apple' && (/Mac|iPhone|iPad/.test(navigator.platform) || location.search.includes('deviceemoji'));
const drawnEmoji = new Map();
function deviceEmoji(e) {
  if (drawnEmoji.has(e)) return drawnEmoji.get(e);
  const c = mk(320, 320),
    g = c.getContext('2d', { willReadFrequently: true });
  g.font = '256px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(e, 160, 172);
  const b = maskInfo(c); // trim to the drawing itself, so every emoji fills its square
  let out = null;
  if (b) {
    const s = Math.max(b.w, b.h) * 320,
      q = mk(s, s);
    q.getContext('2d').drawImage(c, (b.x + b.w / 2) * 320 - s / 2, (b.y + b.h / 2) * 320 - s / 2, s, s, 0, 0, s, s);
    out = q.toDataURL();
  }
  drawnEmoji.set(e, out);
  return out;
}
const emojiSrc = (e, big) => (DEVICE_EMOJI && deviceEmoji(e)) || (big && EMOJI_HD[plain(e)]) || EMO.get(plain(e));
let redraw = () => {};
function emojiImg(e) {
  const k = plain(e),
    im = EMO_IMG.get(k);
  if (im !== undefined) return im;
  EMO_IMG.set(k, null);
  if (EMO.has(k))
    loadImg(emojiSrc(k, true)).then(
      i => {
        EMO_IMG.set(k, i);
        layCache.clear();
        redraw();
      },
      () => EMO_IMG.delete(k), // the website without internet: try again next time
    );
  return null;
}
const FLAG_IMG = {};
// Flags are turned into pixels once. Browsers disagree about how to stretch an SVG that has no size of its own.
async function loadFlag(code) {
  const i = await loadImg(flagUrl(code)),
    c = mk(1280, 960);
  c.getContext('2d').drawImage(i, 0, 0, 1280, 960);
  return c;
}
function flagImg(code) {
  if (FLAG_IMG[code] !== undefined) return FLAG_IMG[code];
  FLAG_IMG[code] = null;
  if (FLAG_SVG[code])
    loadFlag(code).then(
      i => {
        FLAG_IMG[code] = i;
        flagCache.clear();
        redraw();
      },
      () => delete FLAG_IMG[code],
    );
  return null;
}
const emojiJob = e =>
  loadImg(emojiSrc(e, true))
    .then(i => EMO_IMG.set(plain(e), i))
    .catch(() => {});
// Everything a set of layers needs, ready before it is drawn once and for all (thumbnails and export).
async function ready(layers) {
  const jobs = [];
  for (const l of layers) {
    if (l.kind === 'emoji' && isEmoji(l.a) && !EMO_IMG.get(plain(l.a))) jobs.push(emojiJob(l.a));
    const c = l.kind === 'flag' ? l.code : l.kind === 'shape' && l.fill === 'flag' ? l.code : null;
    if (c && FLAG_SVG[c] && !FLAG_IMG[c])
      jobs.push(
        loadFlag(c)
          .then(i => (FLAG_IMG[c] = i))
          .catch(() => {}),
      );
    if (l.kind === 'text') {
      for (const r of runsOf((l.a || '') + (l.b || ''))) if (r.e && !EMO_IMG.get(plain(r.e))) jobs.push(emojiJob(r.e));
      jobs.push(document.fonts.load(fontOf(l.font), 'بA'), l.font2 && document.fonts.load(fontOf(l.font2), 'بA'));
    }
  }
  if (jobs.length) {
    await Promise.all(jobs);
    layCache.clear();
    flagCache.clear();
  }
}

let toastTimer;
const tell = (s, t = 3200) => {
  clearTimeout(toastTimer);
  $('toast').hidden = false;
  $('toast').textContent = s;
  toastTimer = setTimeout(() => ($('toast').hidden = true), t);
};
