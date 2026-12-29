// Pickers and dialogs.
const RECENT = () => {
  try {
    return JSON.parse(localStorage.getItem('fc5-emoji') || '[]');
  } catch {
    return [];
  }
};
const POPULAR = [...'😍😱🔥😂🤯😳😭🤩😎🥶🥵😅🤔😡💀👀👇👉👈💯✨⭐🚀⚡📍🎒🧳📸🌍💰💸🍔🍟🏆❌✅🚨', '❤️', '✈️', '⚠️'];
function emojiPicker(l, given) {
  const search = h('input', {
      placeholder: 'Search, for example heart or plane',
      'aria-label': 'Search emoji',
      oninput: () => fill(),
    }),
    grid = h('div', { class: 'grid emo' }),
    tabs = h('div', { class: 'chips cats' }),
    groups = [...new Set(EMOJI_LIST.map(e => e[2]))];
  let cat = 'Popular';
  const use = e => {
    d.close();
    localStorage.setItem('fc5-emoji', JSON.stringify([e, ...RECENT().filter(x => x !== e)].slice(0, 18)));
    if (given) given(e);
    else if (l)
      change(() => {
        if (P.emoji === l.a) P.emoji = e;
        l.a = e;
      });
    else {
      const w = doc().w > doc().h ? 150 : 140;
      addLayer(layer('emoji', 'Emoji', { a: e, x: doc().w * 0.22, y: doc().h * 0.5, w, h: w, shadow: 9 }));
    }
  };
  const fill = () => {
    const q = search.value.trim().toLowerCase(),
      list = q
        ? EMOJI_LIST.filter(e => e[3].includes(q) || e[0] === q)
        : cat === 'Popular'
          ? [...new Set([...RECENT(), ...POPULAR])]
              .filter(isEmoji)
              .map(e => [e, EMO.get(plain(e)), '', EMOJI_LIST.find(x => plain(x[0]) === plain(e))?.[3] || ''])
          : EMOJI_LIST.filter(e => e[2] === cat);
    tabs.hidden = !!q;
    tabs.replaceChildren(
      ...['Popular', ...groups].map(g =>
        h(
          'button',
          {
            class: g === cat ? 'active' : '',
            onclick: () => {
              cat = g;
              fill();
            },
          },
          g,
        ),
      ),
    );
    grid.replaceChildren(
      ...list
        .slice(0, 400)
        .map(e =>
          h(
            'button',
            { title: e[3], 'aria-label': e[3] || e[0], onclick: () => use(e[0]) },
            DEVICE_EMOJI ? h('span', { class: 'glyph' }, e[0]) : h('img', { src: e[1], alt: '', loading: 'lazy' }),
          ),
        ),
      list.length ? '' : h('small', {}, 'No emoji with that name.'),
    );
  };
  const d = dialog(l ? 'Change emoji' : 'Choose an emoji', h('div', { class: 'stacked' }, search, tabs, grid));
  fill();
}
function creditsDialog() {
  const a = (t, u) => h('a', { href: u, target: '_blank', rel: 'noopener' }, t),
    line = (...x) => h('small', {}, ...x);
  dialog(
    'Credits',
    h(
      'div',
      { class: 'credits' },
      line(h('strong', {}, 'Framecut '), 'is made by ', a('Ilias Rais', 'https://iliasrais.com/'), '.'),
      line('The sample photos are only there to fill the templates. Replace them with yours before you publish.'),
      Object.values(PICS)
        .filter(p => p.credit)
        .reduce((all, p) => {
          const same = !p.link && all.find(q => q.credit === p.credit); // our own pictures share one line
          if (same) same.name += ', ' + p.name.toLowerCase();
          else all.push({ ...p });
          return all;
        }, [])
        .map(p =>
          line(
            h('strong', {}, p.name + ': '),
            p.link ? a(p.credit, p.link) : p.credit,
            p.link ? '. Resized, cropped and adjusted.' : '',
          ),
        ),
      line(h('strong', {}, 'Emoji: '), ABOUT.emojiCredit + (DEVICE_EMOJI ? ' On this device, its own emoji are used.' : '')),
      line(h('strong', {}, 'Fonts: '), 'from Google Fonts, SIL Open Font License 1.1. Permanent Marker is Apache 2.0.'),
      line(h('strong', {}, 'Map: '), 'Natural Earth, public domain.'),
      line(h('strong', {}, 'Flags: '), 'flag-icons, MIT.'),
      line(h('strong', {}, 'Icons: '), 'Lucide, ISC License.'),
      line(h('strong', {}, 'Cutout: '), 'IS-Net general use (DIS), Apache 2.0, run with ONNX Runtime Web, MIT.'),
      line(h('strong', {}, 'Framecut '), ABOUT.version, '. Your photos and projects stay in this browser. Nothing is uploaded.'),
      h('details', {}, h('summary', {}, 'Licence texts'), h('pre', {}, ABOUT.notices)),
    ),
    { cls: 'wide' },
  );
}
const COUNTRIES = Object.keys(FLAG_SVG)
  .map(c => [c, countryName(c)])
  .filter(([c, n]) => n && n.toLowerCase() !== c)
  .sort((a, b) => a[1].localeCompare(b[1]));
const find = (grid, ph) =>
  h('input', {
    placeholder: ph,
    'aria-label': ph,
    oninput: e => {
      const q = e.target.value.trim().toLowerCase();
      for (const b of grid.children) b.hidden = !b.title.toLowerCase().includes(q);
    },
  });
function flagPicker(l) {
  const grid = h(
      'div',
      { class: 'grid flags' },
      COUNTRIES.map(([c, n]) =>
        h(
          'button',
          {
            title: n,
            'aria-label': n,
            onclick: () => {
              d.close();
              if (l)
                change(() => {
                  l.code = c;
                  l.label = n;
                });
              else
                addLayer(
                  layer('flag', n, { code: c, x: doc().w * 0.4, y: doc().h * 0.33, w: 236, h: 173, look: 'wave', shadow: 9 }),
                );
            },
          },
          h('img', { loading: 'lazy', src: flagUrl(c), alt: '' }),
          h('small', {}, n),
        ),
      ),
    ),
    d = dialog('Choose a country', h('div', { class: 'stacked' }, find(grid, 'Search countries'), grid));
}
function shapePicker() {
  const d0 = doc(),
    W = d0.w,
    H = d0.h,
    gold = '#ffcf00',
    add = l => {
      d.close();
      addLayer(l);
    },
    x = W * 0.45,
    y = H * 0.45,
    s =
      (shape, o = {}) =>
      () =>
        add(
          layer('shape', SHAPES[shape], {
            shape,
            x,
            y,
            w: 260,
            h: 260,
            color: gold,
            edge: '#111111',
            stroke: 5,
            shadow: 10,
            ...o,
          }),
        );
  const items = [
    [
      'Arrow',
      'arrow-up-right',
      () =>
        add(
          fitArrow(
            layer('shape', 'Arrow', {
              shape: 'arrow',
              x,
              y,
              pts: [-150, 90, 130, -60],
              bend: -0.25,
              t: 26,
              color: '#ff1f2d',
              edge: '#ffffff',
              stroke: 5,
              shadow: 10,
            }),
          ),
        ),
    ],
    ['Circle around', 'circle', s('ring', { t: 13, color: '#ff1f2d', edge: '#ffffff', stroke: 4 })],
    [
      'Hide something',
      'grid-2x2-x',
      () => add(layer('patch', 'Hidden area', { x, y, w: 300, h: 300, round: 1, look: 'pixel', power: 30 })),
    ],
    ['Speech bubble', 'message-square', s('bubble', { w: 460, h: 240, color: '#ffffff', stroke: 0, shadow: 22 })],
    ['Underline', 'minus', s('underline', { w: 420, h: 46, stroke: 0 })],
    [
      'Line',
      'minus',
      () =>
        add(
          fitArrow(
            layer('shape', 'Line', {
              shape: 'line',
              x,
              y,
              pts: [-200, 0, 200, 0],
              t: 12,
              color: '#ffffff',
              edge: '#111111',
              stroke: 0,
              shadow: 10,
            }),
          ),
        ),
    ],
    ['Box', 'square', s('rect', { w: 420, h: 160, round: 18, stroke: 0, color: '#e3101c' })],
    ['Dot', 'circle', s('circle', { stroke: 0 })],
    ['Star', 'star', s('star')],
    ['Burst', 'sun', s('burst', { color: '#e3101c' })],
    ['Cross out', 'x', s('cross', { color: '#ff1f2d', edge: '#ffffff' })],
    ['Not allowed', 'ban', s('ban', { t: 30, color: '#ff1f2d', edge: '#ffffff' })],
    ['Rating stars', 'stars', s('stars', { w: 520, h: 95, n: 1 })],
    ['Receipt', 'receipt', s('receipt', { w: 250, h: 340, color: '#fbfaf5', stroke: 0, shadow: 22 })],
    ['Magnifier', 'search', s('lens', { w: 160, h: 160, t: 20, color: '#ffffff' })],
    [
      'Country shape',
      'map',
      () => {
        d.close();
        mapDialog(null, 'shape');
      },
    ],
    [
      'Map background',
      'map',
      () => {
        d.close();
        mapDialog(null, 'map');
      },
    ],
    ['Shade', 'blend', () => add(shadeLayer({ x: W / 2, y: H * 0.79, w: W, h: H * 0.42 }))],
    [
      'Color background',
      'palette',
      () => {
        d.close();
        change(() => {
          const b = role('bg'),
            l = layer('fill', 'Color', {
              role: 'bg',
              lock: true,
              w: W,
              h: H,
              x: W / 2,
              y: H / 2,
              color: '#1f7bff',
              color2: '#0b3fb8',
              look: 'glow',
            });
          if (b) layers().splice(layers().indexOf(b), 1);
          layers().unshift(l);
          sel = l.id;
        });
      },
    ],
  ];
  const d = dialog(
    'Add a shape',
    h(
      'div',
      { class: 'grid shapes' },
      items.map(([n, ic, f]) =>
        h('button', { onclick: f }, h('i', { style: { '--i': `url("${ICONS[ic]}")` }, class: 'big' }), h('small', {}, n)),
      ),
    ),
  );
  for (const [i, b] of [...d.querySelectorAll('.shapes i')].entries()) b.style.setProperty('--i', `url("${ICONS[items[i][1]]}")`);
}
// Pick one country, or join several areas so they are drawn as one without a line between them.
function mapDialog(l, make) {
  const all = [...new Set(world().map(c => c.name))].sort(),
    on_ = new Set(l ? namesOf(l) : P.names?.length ? P.names : areasOf(full(P, 'map').country)),
    codeOf = n => Object.keys(MAPNAMES).find(c => MAPNAMES[c] === n) || '';
  const apply = () => {
    const names = [...on_];
    if (!names.length || !countryGeo(names)) return tell('Tick at least one area.');
    d.close();
    const c = countryGeo(names),
      code = codeOf(names[0]);
    keepAreas(code, names);
    if (make) {
      const W = doc().w,
        H = doc().h,
        z = Math.min((W * 0.4) / c.w, (H * 0.5) / c.h),
        o = {
          code,
          names,
          x: W * 0.4,
          y: H * 0.42,
          w: c.w * z,
          h: c.h * z,
          color: GOLD,
          fill: FLAG_SVG[code] ? 'flag' : '',
          edge: '#ffffff',
          stroke: 6,
        };
      if (make === 'shape')
        return addLayer(layer('shape', countryName(code) || names[0], { ...o, shape: 'country', shadow: 16 }));
      return change(() => {
        const b = role('bg'),
          m = layer('map', 'Map', { ...o, sea: '#12344f', land: '#2b5876', line: '#12344f', glow: 26, glowc: '#ffffff' });
        if (b) layers().splice(layers().indexOf(b), 1);
        layers().unshift(m);
        sel = m.id;
      });
    }
    if (!l) {
      P.names = names;
      if (code) P.country = code;
      rebuild();
      remember();
      show();
      return;
    }
    change(() => {
      const box = Math.max(l.w, l.h),
        z = box / Math.max(c.w, c.h),
        was = l.code;
      Object.assign(l, { names, code, w: c.w * z, h: c.h * z });
      if (!FLAG_SVG[code]) l.fill = '';
      if (l.shape === 'country') l.label = countryName(code) || names[0];
      if (l.role !== 'x' && filled().country === was) {
        P.country = code;
        P.names = names;
      }
    });
  };
  const grid = h(
      'div',
      { class: 'names' },
      all.map(n =>
        h(
          'label',
          { class: 'tick', title: n },
          h('input', { type: 'checkbox', checked: on_.has(n), onchange: e => (e.target.checked ? on_.add(n) : on_.delete(n)) }),
          n,
        ),
      ),
    ),
    d = dialog(
      'Choose the country or area',
      h(
        'div',
        { class: 'stacked' },
        h(
          'small',
          {},
          'Tick one, or several to join them. Joined areas are drawn without a line between them. Map data: Natural Earth.',
        ),
        find(grid, 'Search'),
        grid,
        cmd('Use it', 'check', apply, 'primary'),
      ),
    );
  d.querySelector('input:checked')?.closest('label').scrollIntoView({ block: 'center' });
}
function promptDialog() {
  const field = (t, e) => h('label', { class: 'fld' }, t, e),
    place = h('input', { value: P.country ? countryName(P.country) : '', placeholder: 'A busy market street in Marrakech' }),
    time = h(
      'select',
      {},
      ['Late afternoon sun', 'Overcast daylight', 'Blue hour, street lights on', 'Night', 'Hard midday sun'].map(x =>
        h('option', {}, x),
      ),
    ),
    out = h('textarea', { rows: 7, readonly: true, style: { fontSize: '13px' } });
  const make = () => {
    out.value = `Photograph of ${place.value || 'the place'}, ${time.value.toLowerCase()}. Taken at eye level on a full frame camera with a 35mm lens at f/4. ${P.fmt === 'tall' ? '9:16' : '16:9'}, high resolution. Leave the ${P.side || 'right'} half open and uncluttered, because a real person will be added there later. No people in the foreground, no text, no logos, no borders. Natural colour, real texture, slight lens softness in the corners. Not an illustration, no glow, no HDR look.`;
  };
  place.oninput = time.onchange = make;
  make();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(out.value);
    } catch {
      out.select();
      document.execCommand('copy');
    }
    tell('Prompt copied');
  };
  dialog(
    'No photo of the place?',
    h(
      'div',
      { class: 'stacked' },
      h(
        'small',
        {},
        'Paste this in any image generator to get an empty scene, then drop the result in “The place”. Your face never goes to the generator, so it cannot be changed.',
      ),
      field('Place', place),
      field('Light', time),
      out,
      cmd('Copy prompt', 'copy', copy, 'primary'),
      h('small', {}, 'A photo you took yourself still looks more real. A frame from your video works too.'),
    ),
  );
}

// Resolves with the id of the chosen frame, or null.
// What makes a frame good: how sharp it is, measured on the face when there is one, and how big that face is.
function frameNotes(t, c, f) {
  const big = f ? clamp((f.h - 0.12) / 0.28) : 0, // a tiny face is a stranger or a poster
    tiny = mk(16, 9);
  let part = c;
  if (big) {
    part = mk(f.w * c.width, f.h * c.height);
    part.getContext('2d').drawImage(c, -f.x * c.width, -f.y * c.height);
  }
  const g = tiny.getContext('2d', { willReadFrequently: true });
  g.drawImage(c, 0, 0, 16, 9);
  return { t, c, big, sharp: sharpness(part), look: g.getImageData(0, 0, 16, 9).data };
}
// The best ten, and after each one something that looks different goes before a near copy
function bestFrames(all) {
  const top = q => Math.max(1e-6, ...all.filter(x => !!x.big === q).map(x => x.sharp)),
    face = top(true),
    none = top(false),
    same = (a, b) => {
      let d = 0;
      for (let i = 0; i < a.look.length; i++) if (i % 4 < 3) d += Math.abs(a.look[i] - b.look[i]);
      return clamp(1 - d / 432 / 26); // 432 numbers, and 26 steps apart is another scene
    },
    left = all.map(x => ({ ...x, v: x.big ? x.sharp / face + 0.3 + x.big * 1.4 : x.sharp / none })),
    out = [];
  while (left.length && out.length < 10) {
    left.sort((a, b) => b.v - a.v);
    const x = left.shift();
    out.push(x);
    for (const y of left) y.v *= 1 - same(x, y) * 0.75;
  }
  return out;
}
function videoDialog(file) {
  return new Promise(done => {
    const url = URL.createObjectURL(file),
      v = h('video', { src: url, muted: true, playsinline: true, preload: 'auto' }),
      shots = h('div', { class: 'shots' }),
      bar = h('input', { type: 'range', min: '0', max: '1000', value: '0', 'aria-label': 'Position in the video' }),
      note = h('small', {}, 'Looking for sharp frames');
    let stop = false,
      id = null;
    v.muted = true;
    const seek = t =>
        new Promise((ok, no) => {
          const to = setTimeout(() => no(Error('slow')), 8000);
          v.onseeked = () => {
            clearTimeout(to);
            ok();
          };
          v.currentTime = t;
        }),
      grab = max => {
        const k = Math.min(1, max / Math.max(v.videoWidth, v.videoHeight)),
          c = mk(v.videoWidth * k, v.videoHeight * k);
        c.getContext('2d', { willReadFrequently: true }).drawImage(v, 0, 0, c.width, c.height);
        return c;
      };
    const use = cmd(
        'Use this frame',
        'check',
        async () => {
          stop = true;
          await new Promise(r => setTimeout(r, 60));
          id = addPic(grab(4096), { name: file.name.replace(/\.\w+$/, ''), rev: 0 });
          d.close();
        },
        'primary',
      ),
      stepBy = s =>
        btn(s < 0 ? 'One frame back' : 'One frame on', () => {
          stop = true;
          v.currentTime = clamp(v.currentTime + s / 25, 0, v.duration);
        });
    const d = dialog(
      'Pick a frame from your video',
      h(
        'div',
        { class: 'stacked video' },
        v,
        bar,
        h('div', { class: 'row' }, stepBy(-1), stepBy(1), h('div', { class: 'grow' }), use),
        note,
        shots,
      ),
      {
        cls: 'wide',
        onclose: () => {
          stop = true;
          URL.revokeObjectURL(url);
          done(id);
        },
      },
    );
    bar.oninput = () => {
      stop = true;
      v.currentTime = (bar.value / 1000) * v.duration;
    };
    v.ontimeupdate = () => {
      if (v.duration) bar.value = (v.currentTime / v.duration) * 1000;
    };
    (async () => {
      try {
        await new Promise((ok, no) => {
          if (v.readyState >= 2) ok();
          v.onloadeddata = ok;
          v.onerror = () => no(Error('format'));
        });
        const n = 30,
          found = [];
        for (let i = 0; i < n && !stop; i++) {
          const t = ((i + 0.5) / n) * v.duration;
          await seek(t);
          const c = grab(640),
            f = (await Cut.faces(c).catch(() => []))[0] || null;
          found.push(frameNotes(t, c, f));
          note.textContent = `Looking for sharp frames, ${i + 1} of ${n}`;
          const rank = bestFrames(found);
          shots.replaceChildren(
            ...rank.map(x =>
              h(
                'button',
                {
                  title: new Date(x.t * 1000).toISOString().slice(14, 19),
                  onclick: () => {
                    stop = true;
                    v.currentTime = x.t;
                  },
                },
                x.c,
              ),
            ),
          );
        }
        note.textContent = 'Best first: sharp frames with a clear face. Click one, then use it.';
        if (!stop && shots.firstChild) shots.firstChild.click();
      } catch (e) {
        note.textContent =
          e.message === 'format'
            ? 'This browser cannot play that video format. An MP4 (H.264) file works everywhere.'
            : 'Move the slider to choose a frame.';
      }
    })();
  });
}

// Repairs a cutout by hand. "Follow edges" only touches colours like the one under the brush, which keeps hair clean.
const subjectDialog = l => refineDialog(l.src, 'box', l.id);
function refineDialog(src, start, lid) {
  const a = pic(src),
    W = a.w,
    H = a.h,
    k = Math.min(1, 1600 / Math.max(W, H)),
    w = Math.round(W * k),
    ht = Math.round(H * k),
    view_ = h('canvas', { width: w, height: ht }),
    ring = h('div', { class: 'brush' }),
    m = mk(w, ht),
    mg = m.getContext('2d', { willReadFrequently: true }),
    photo = mk(w, ht);
  photo.getContext('2d').drawImage(a.canvas, 0, 0, w, ht);
  const px = photo.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, ht).data;
  if (a.mask) mg.drawImage(pic(a.mask).canvas, 0, 0, w, ht);
  else mg.fillRect(0, 0, w, ht);
  let mode_ = start || 'keep',
    smart = true,
    size = 46,
    back = 'grey',
    undo = [],
    lastP = null,
    box = null,
    down = false;
  const cut = mk(w, ht),
    cg = cut.getContext('2d');
  const show_ = () => {
    const g = view_.getContext('2d');
    g.fillStyle = { grey: '#77787b', white: '#ffffff', black: '#0b0b0c', green: '#16c060' }[back];
    g.fillRect(0, 0, w, ht);
    g.globalAlpha = mode_ === 'box' ? 1 : 0.22;
    g.drawImage(photo, 0, 0);
    g.globalAlpha = 1;
    if (mode_ !== 'box') {
      cg.globalCompositeOperation = 'copy';
      cg.drawImage(photo, 0, 0);
      cg.globalCompositeOperation = 'destination-in';
      cg.drawImage(m, 0, 0);
      g.drawImage(cut, 0, 0);
    }
    if (box) {
      g.fillStyle = '#0008';
      g.beginPath();
      g.rect(0, 0, w, ht);
      g.rect(...box);
      g.fill('evenodd');
      g.strokeStyle = '#c1fa65';
      g.lineWidth = 3 / k;
      g.strokeRect(...box);
    }
  };
  const at = e => {
    const r = view_.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * w, y: ((e.clientY - r.top) / r.height) * ht, s: w / r.width };
  };
  const dab_ = (p, r) => {
    const x0 = Math.max(0, Math.floor(p.x - r)),
      y0 = Math.max(0, Math.floor(p.y - r)),
      x1 = Math.min(w, Math.ceil(p.x + r)),
      y1 = Math.min(ht, Math.ceil(p.y + r));
    if (x1 <= x0 || y1 <= y0) return;
    const im = mg.getImageData(x0, y0, x1 - x0, y1 - y0),
      d = im.data;
    let R = 0,
      G = 0,
      B = 0,
      n = 0;
    for (let y = -2; y <= 2; y++)
      for (let x = -2; x <= 2; x++) {
        const i = (clamp(Math.round(p.y) + y, 0, ht - 1) * w + clamp(Math.round(p.x) + x, 0, w - 1)) * 4;
        R += px[i];
        G += px[i + 1];
        B += px[i + 2];
        n++;
      }
    R /= n;
    G /= n;
    B /= n;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const q = Math.hypot(x - p.x, y - p.y) / r;
        if (q >= 1) continue;
        let t = clamp((1 - q) * 3.2);
        if (smart) {
          const i = (y * w + x) * 4,
            z = Math.hypot(px[i] - R, px[i + 1] - G, px[i + 2] - B);
          t *= clamp(1.35 - z / 62);
        }
        const o = ((y - y0) * (x1 - x0) + x - x0) * 4 + 3;
        d[o] = lerp(d[o], mode_ === 'keep' ? 255 : 0, t);
      }
    mg.putImageData(im, x0, y0);
  };
  view_.onpointerdown = e => {
    down = true;
    view_.setPointerCapture(e.pointerId);
    const p = at(e);
    lastP = p;
    if (mode_ === 'box') {
      box = [p.x, p.y, 1, 1];
      return;
    }
    undo.push(mg.getImageData(0, 0, w, ht));
    if (undo.length > 12) undo.shift();
    dab_(p, (size * p.s) / 2);
    show_();
  };
  view_.onpointermove = e => {
    const r = view_.getBoundingClientRect();
    ring.style.cssText = `left:${e.clientX - r.left + view_.offsetLeft}px;top:${e.clientY - r.top + view_.offsetTop}px;width:${size}px;height:${size}px;display:${mode_ === 'box' ? 'none' : 'block'}`;
    if (!down) return;
    const p = at(e);
    if (mode_ === 'box') {
      box = [Math.min(p.x, lastP.x), Math.min(p.y, lastP.y), Math.abs(p.x - lastP.x), Math.abs(p.y - lastP.y)];
      show_();
      return;
    }
    const dist = Math.hypot(p.x - lastP.x, p.y - lastP.y),
      n = Math.max(1, Math.ceil(dist / ((size * p.s) / 6)));
    for (let i = 1; i <= n; i++) dab_({ x: lerp(lastP.x, p.x, i / n), y: lerp(lastP.y, p.y, i / n) }, (size * p.s) / 2);
    lastP = p;
    show_();
  };
  view_.onpointerup = () => {
    down = false;
    if (mode_ === 'box' && box && (box[2] < 20 || box[3] < 20)) {
      box = null;
      show_();
    }
  };
  view_.onpointerleave = () => (ring.style.display = 'none');
  const setMask = id => {
    const old = a.mask;
    a.mask = id;
    for (const v of V) for (const l of v.doc.layers) if (l.src === src && ((l.mask === old && old) || l.id === lid)) l.mask = id;
    if (V.length) touch();
    remember();
    keepPhoto(src);
    show();
  };
  const cutBox = async () => {
    const b = box,
      pad = 0.04,
      r = b && [
        Math.max(0, b[0] - b[2] * pad) / k,
        Math.max(0, b[1] - b[3] * pad) / k,
        Math.min(w - b[0], b[2] * (1 + 2 * pad)) / k,
        Math.min(ht - b[1], b[3] * (1 + 2 * pad)) / k,
      ];
    d.close();
    const was = a.mask;
    a.mask = '';
    const id = await cutOut(src, r || [0, 0, W, H]);
    a.mask = was;
    if (id) setMask(id);
  };
  const tools = h('div', { class: 'row wrap' }),
    bar = () => {
      tools.replaceChildren(
        groupBtns(
          [
            ['keep', 'Keep'],
            ['drop', 'Remove'],
            ['box', 'Select subject'],
          ],
          mode_,
          v => {
            mode_ = v;
            box = null;
            bar();
            show_();
          },
          'Tool',
        ),
        ...(mode_ === 'box'
          ? [
              h('small', { class: 'grow' }, 'Draw a box around the person, with a little space around the hair and sleeves.'),
              cmd('Cut out selection', 'scissors', cutBox, 'primary'),
            ]
          : [
              groupBtns(
                [
                  [true, 'Follow edges'],
                  [false, 'Free brush'],
                ],
                smart,
                v => {
                  smart = v;
                  bar();
                },
                'Brush',
              ),
              h(
                'label',
                { class: 'size' },
                'Size',
                h('input', {
                  type: 'range',
                  min: '8',
                  max: '160',
                  value: String(size),
                  'aria-label': 'Brush size',
                  oninput: e => (size = +e.target.value),
                }),
              ),
              groupBtns(
                [
                  ['grey', 'Grey'],
                  ['white', 'White'],
                  ['black', 'Black'],
                  ['green', 'Green'],
                ],
                back,
                v => {
                  back = v;
                  bar();
                  show_();
                },
                'Backdrop',
              ),
              h('div', { class: 'grow' }),
              cmd('Undo', 'undo-2', () => {
                const u = undo.pop();
                if (u) {
                  mg.putImageData(u, 0, 0);
                  show_();
                }
              }),
              cmd(
                'Save cutout',
                'check',
                () => {
                  const f = mk(W, H),
                    g = f.getContext('2d');
                  g.imageSmoothingQuality = 'high';
                  g.drawImage(m, 0, 0, W, H);
                  d.close();
                  setMask(addPic(f, { isMask: true, rev: 0 }));
                  tell('Cutout saved');
                },
                'primary',
              ),
            ]),
      );
    };
  bar();
  const d = dialog(
    start === 'box' ? 'Select subject' : 'Fix cutout',
    h(
      'div',
      { class: 'stacked' },
      tools,
      h('div', { class: 'refine' }, view_, ring),
      h('small', {}, 'Paint Keep over hair, hands or props that went missing. Paint Remove over leftovers.'),
    ),
    { cls: 'wide' },
  );
  show_();
}

// === projects
function startNew(folder = '') {
  newIn = folder;
  P = newProject();
  useMine();
  V = [];
  cur = 0;
  sel = null;
  extras = [];
  hist = [];
  redoS = [];
  last = snap();
  dropUnused();
  view = 'start';
  show();
}
const ORDINALS = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر'];
function bump(s) {
  const o = ORDINALS.findIndex(w => (s || '').includes(w));
  if (o >= 0 && o < 9) return s.replace(ORDINALS[o], ORDINALS[o + 1]);
  return (s || '').replace(/(\d+|[٠-٩]+)(?!.*(\d|[٠-٩]))/, n =>
    /[٠-٩]/.test(n)
      ? String(+[...n].map(c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).join('') + 1).replace(/\d/g, x => '٠١٢٣٤٥٦٧٨٩'[x])
      : String(+n + 1),
  );
}
function nextEpisode() {
  const F = filled(),
    from = P.id,
    old = F.ep || V.flatMap(v => v.doc.layers).find(l => l.role === 'ep')?.a || '';
  P = {
    ...structuredClone(P),
    id: 'v' + Date.now().toString(36),
    ep: bump(old),
    name: bump(P.name) === P.name ? P.name + ' 2' : bump(P.name),
    title: bump(P.title),
  };
  for (const v of V)
    for (const l of v.doc.layers)
      if (l.kind === 'text' && (l.role === 'ep' || (old && l.a === old))) retext(l, () => (l.a = bump(l.a)));
  hist = [];
  redoS = [];
  last = snap();
  show();
  DB.get('recent', from)
    .then(r => (newIn = r?.folder || '')) // the same project as the episode before
    .catch(() => {})
    .then(saveSoon);
  tell('Next episode ready. Replace the photo and the words.', 4500);
}
// A file with one thumbnail and its photos, to open anywhere. Without a record it takes the thumbnail that is open.
async function saveFile(d) {
  setBusy('Packing your thumbnail', 'The file holds your photos, so you can open it on another computer.');
  try {
    if (!d) {
      const list = [];
      for (const id of projectPics()) {
        const p = await packPic(id);
        if (p) list.push({ ...p, mask: pic(id).mask });
      }
      d = { P, V, cur, pics: list, fonts: fontsIn(V).map(id => MY_FONTS.get(id)) };
    }
    const pics = [],
      fonts = [];
    for (const { blob, ...p } of d.pics) pics.push(p.shipped ? p : { ...p, data: await blobUrl(blob) });
    for (const f of d.fonts)
      fonts.push({ id: f.id, name: f.name, data: await blobUrl(new Blob([f.data], { type: 'font/ttf' })) });
    download(
      new Blob([JSON.stringify({ framecut: 5, P: d.P, V: d.V, cur: d.cur, pics, fonts })], { type: 'application/json' }),
      safeName(d.P.name) + '.framecut',
    );
  } catch (e) {
    tell('The file could not be saved: ' + e.message, 5000);
  }
  setBusy('');
}
const okData = u => /^data:image\/(png|jpeg|webp);base64,/.test(u || '');
async function openFile() {
  const [f] = await pickFile('.framecut,.json');
  if (!f) return;
  document.querySelector('dialog[open]')?.close();
  await openProject(f);
}
async function openProject(f) {
  setBusy('Opening ' + f.name);
  let ok = true;
  try {
    if (await isBackup(f)) {
      setBusy('');
      return openBackup(f);
    }
    const d = JSON.parse(await f.text());
    if (d.framecut === 5) {
      if (!d.pics.every(p => p.shipped || okData(p.data))) throw Error('data');
      d.fonts = (d.fonts || [])
        .filter(f => /^My[a-z0-9]+$/.test(f.id) && /^data:font\/ttf;base64,/.test(f.data))
        .map(f => ({
          id: f.id,
          name: String(f.name).slice(0, 40),
          data: Uint8Array.from(atob(f.data.split(',')[1]), c => c.charCodeAt(0)).buffer,
        }));
      await saveNow();
      await loadProject(d);
    } else if (d.version === 1 && Array.isArray(d.layers)) {
      if (
        !d.layers.every(l =>
          [l.src, l.mask].every(s => !s || okData(s) || /^(flags\/[a-z]{2}\.svg|b[0-3]\.jpg|source\.png|mask\.png)$/.test(s)),
        )
      )
        throw Error('data');
      await saveNow();
      const r = await fromV3(d);
      P = newProject({ name: r.name || 'Opened from V3' });
      for (const l of r.layers) {
        if (l.kind === 'flag') P.country = l.code;
        if (l.role === 'title') {
          P.a = l.a;
          P.b = l.b;
        }
        if (l.kind === 'image' && l.role === 'bg') P.place = l.src;
        else if (l.kind === 'image' && l.mask) {
          P.me ||= l.src;
          pic(l.src).mask ||= l.mask;
          await facesFor(l.src);
        }
      }
      V = [{ id: nid(), layout: 'opened', doc: { w: 1280, h: 720, layers: r.layers }, touched: true }];
      cur = 0;
      sel = role('title')?.id || null;
      await ready(r.layers);
      hist = [];
      redoS = [];
      last = '';
      remember();
      view = 'edit';
    } else if (d.framecut === 4) {
      await saveNow();
      const id = {};
      for (const a of d.assets) {
        if (!okData(a.src) || (a.mask && !okData(a.mask))) throw Error('data');
        id[a.id] = addPic(await canvasFrom(a.src), { name: a.name, faces: a.faces || undefined, rev: 0 });
        if (a.mask) {
          const c = await canvasFrom(a.mask),
            m = mk(pic(id[a.id]).w, pic(id[a.id]).h);
          m.getContext('2d').drawImage(c, 0, 0, m.width, m.height);
          pic(id[a.id]).mask = addPic(m, { isMask: true, rev: 0 });
        }
        await facesFor(id[a.id]);
      }
      const q = d.P,
        w = splitWords(q.words),
        hi = q.hi || [];
      P = newProject({
        name: q.name,
        title: q.title,
        number: q.number,
        ep: q.ep,
        country: q.country,
        names: q.mapNames,
        fmt: q.fmt,
        side: q.side,
        me: id[q.me] || null,
        place: id[q.place] || null,
        thing: id[q.thing] || null,
        a: w.filter((_, i) => !hi.includes(i)).join(' '),
        b: w.filter((_, i) => hi.includes(i)).join(' '),
      });
      V = [];
      hist = [];
      redoS = [];
      last = snap();
      view = 'start';
      tell('Photos and words from V4 are in. Pick a template.', 5000);
    } else throw Error('kind');
  } catch (e) {
    if (!['kind', 'data'].includes(e.message) && !(e instanceof SyntaxError)) console.error(e);
    ok = false;
    tell('That is not a Framecut file.', 5000);
  }
  setBusy('');
  if (ok) show();
  return ok;
}

// === export
async function exportNow({ which = 'one', type = 'png', width = 3840 } = {}) {
  closeInline();
  setBusy('Drawing at full size', 'Text, emoji and flags are drawn again at the size you export.');
  await new Promise(r => setTimeout(r, 40));
  let out = null;
  try {
    const files = [];
    for (const [i, v] of V.entries()) {
      if (which === 'one' && i !== cur) continue;
      await ready(v.doc.layers);
      const d = v.doc,
        c = render(d.w > d.h ? mk(width, (width * 9) / 16) : mk((width * 9) / 16, width), d);
      files.push({
        name: `${safeName(P.name)}${V.length > 1 ? ' ' + LETTERS[i] : ''}.${type === 'png' ? 'png' : 'jpg'}`,
        blob: await toBlob(c, 'image/' + type, 0.93),
      });
    }
    procCache.clear();
    if (files.length > 1 && V.some(v => v.title?.trim()))
      files.push({
        name: 'titles.txt',
        blob: new Blob([V.map((v, i) => `${LETTERS[i]}: ${v.title?.trim() || filled(v).title || ''}`).join('\r\n')], {
          type: 'text/plain',
        }),
      });
    files.length === 1 ? download(files[0].blob, files[0].name) : download(await zip(files), safeName(P.name) + ' versions.zip');
    keepOffline();
    const mb = Math.max(...files.map(f => f.blob.size)) / 1048576;
    tell(
      mb > 50
        ? 'Over 50 MB. Export as JPG for YouTube.'
        : `Exported, ${mb.toFixed(1)} MB${files.length > 1 ? ' at most each' : ''}`,
      4500,
    );
    out = files;
    const d = doc();
    keepNow(
      'export',
      `${type === 'png' ? 'PNG' : 'JPG'}, ${d.w > d.h ? width : (width * 9) / 16} × ${d.w > d.h ? (width * 9) / 16 : width}`,
    ).catch(e => console.warn('history', e));
  } catch (e) {
    console.error(e);
    tell('Export failed: ' + e.message, 6000);
  }
  setBusy('');
  return out;
}
function exportDialog() {
  let which = V.length > 1 ? 'all' : 'one',
    type = 'png',
    width = 3840;
  const body = h('div', { class: 'stacked' }),
    d = dialog('Export', body),
    tall = doc().h > doc().w,
    dim = w => (tall ? `${(w * 9) / 16} × ${w}` : `${w} × ${(w * 9) / 16}`);
  const show_ = () =>
    body.replaceChildren(
      ...[
        V.length > 1
          ? groupBtns(
              [
                ['all', `All ${V.length} versions`],
                ['one', `Only ${LETTERS[cur]}`],
              ],
              which,
              v => {
                which = v;
                show_();
              },
              'Which',
            )
          : null,
        groupBtns(
          [
            [3840, dim(3840)],
            [2560, dim(2560)],
            [1920, dim(1920)],
            [1280, dim(1280)],
          ],
          width,
          v => {
            width = v;
            show_();
          },
          'Size',
        ),
        groupBtns(
          [
            ['png', 'PNG'],
            ['jpeg', 'JPG, smaller file'],
          ],
          type,
          v => {
            type = v;
            show_();
          },
          'Type',
        ),
        h('small', {}, 'YouTube recommends 3840 × 2160 and accepts files up to 50 MB.'),
        cmd(
          which === 'all' ? 'Export versions' : 'Export thumbnail',
          'download',
          () => {
            d.close();
            exportNow({ which, type, width });
          },
          'primary',
        ),
      ].filter(Boolean),
    );
  show_();
}
on('open', () => {
  closeInline();
  view = 'work';
  show();
});
on('save', () => saveFile());
on('formats', exportDialog);
on('export', () => (V.length > 1 ? exportDialog() : exportNow()));
on('new', async () => {
  // Nothing can be typed until the old thumbnail is saved, or it would end up in the wrong one
  for (const e of document.querySelectorAll('header,main')) e.inert = true;
  const slow = setTimeout(() => setBusy('Saving your thumbnail'), 400);
  await saveNow();
  clearTimeout(slow);
  setBusy('');
  startNew(view === 'work' ? W.folder : '');
});
