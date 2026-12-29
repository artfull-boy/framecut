// The panels around the canvas: layers, title styles, alignment, settings, the strip and the small previews.
const cmd = (label, ic, onclick, cls = '', title) =>
  h('button', { type: 'button', class: cls, icon: ic, title: title || label, onclick }, label);
// A slider in V3's style. It redraws while you drag and becomes one undo step when you let go.
function range(label, get, set, min, max, unit = '', step = 1, after) {
  const f = v => Math.round(v * 10) / 10 + unit,
    out = h('output', {}, f(get())),
    i = h('input', {
      type: 'range',
      min: String(Math.min(min, get())),
      max: String(Math.max(max, get())),
      step: String(step),
      'aria-label': label,
    });
  i.value = get();
  i.oninput = () => {
    quick = true;
    set(+i.value);
    out.textContent = f(+i.value);
    draw();
  };
  i.onchange = () => {
    quick = false;
    touch();
    remember();
    draw();
    after?.();
  };
  return [h('label', {}, label, out), i];
}
const colour = (label, get, set) =>
  h(
    'label',
    { class: 'col' },
    label,
    h('input', {
      type: 'color',
      value: (get() || '#000000').slice(0, 7),
      'aria-label': label,
      oninput: e => {
        set(e.target.value);
        draw();
      },
      onchange: () => {
        touch();
        remember();
        ui();
      },
    }),
  );
const pick = (label, opts, val, set) =>
  h(
    'select',
    { 'aria-label': label, title: label, onchange: e => change(() => set(e.target.value)) },
    opts.map(([v, t]) => h('option', { value: v, selected: v === val }, t)),
  );
const tick = (label, val, set) =>
  h(
    'label',
    { class: 'tick' },
    label,
    h('input', { type: 'checkbox', checked: !!val, onchange: e => change(() => set(e.target.checked)) }),
  );
const openParts = new Set(); // which extra sections you left open
const part = (title, ...kids) => {
  const d = h(
    'details',
    { open: openParts.has(title) },
    h('summary', {}, title, h('i', { style: { mask: `url("${ICONS['chevron-down']}") center/contain no-repeat` } })),
    h('div', { class: 'part' }, kids),
  );
  d.ontoggle = () => (d.open ? openParts.add(title) : openParts.delete(title));
  return d;
};

function ui() {
  if (view !== 'edit' || !doc()) return;
  extras = group()
    .filter(l => l.id !== sel)
    .map(l => l.id);
  drawNow();
  stack();
  buttons();
  alignUI();
  styles();
  props();
  versionTabs();
  $('dims').textContent = doc().w > doc().h ? '1280 × 720' : '720 × 1280';
  $('status').textContent = brush
    ? brush === 'polygon'
      ? 'Click around the area to remove'
      : 'Paint on the canvas'
    : 'Shift-click to select · Double-click text to edit';
  overlay.style.cursor = brush ? 'crosshair' : 'default';
  $('stampBtn').hidden = doc().w < doc().h;
  $('stampBtn').classList.toggle('active', stampOn);
  const e = $('empty');
  e.hidden = layers().length > 0;
  if (!e.hidden)
    e.replaceChildren(
      h('strong', {}, 'Blank canvas'),
      h('span', {}, 'Add a photo, then put text on top.'),
      h(
        'div',
        { class: 'row' },
        cmd('Add a photo', 'image', () => addBackground(), 'primary'),
        cmd('Add text', 'type', addText),
      ),
    );
}

// === layers
const KIND_ICON = {
  text: 'type',
  shade: 'blend',
  fill: 'palette',
  patch: 'grid-2x2-x',
  shape: 'shapes',
  map: 'map',
  image: 'image',
};
function tileOf(l) {
  if (l.kind === 'image') {
    const c = h('canvas', { class: 'tile', width: 66, height: 66 });
    drawThumb(c.getContext('2d'), l.src, l.mask, 66, 66);
    return c;
  }
  if (l.kind === 'emoji') return h('img', { class: 'tile pad', src: emojiSrc(l.a) || '', alt: '' });
  if (l.kind === 'flag') return h('img', { class: 'tile', src: flagUrl(l.code), alt: '' });
  if (l.kind === 'fill')
    return h('div', { class: 'tile', style: { background: `linear-gradient(${l.color},${l.color2 || l.color})` } });
  return h('div', {
    class: 'tile',
    icon:
      l.shape === 'arrow'
        ? 'arrow-up-right'
        : l.shape === 'ring'
          ? 'circle'
          : l.shape === 'bubble'
            ? 'message-square'
            : KIND_ICON[l.kind],
  });
}
let dragLayer = null;
function stack() {
  const ls = layers(),
    box = $('stack'),
    top = box.scrollTop;
  $('count').textContent = ls.length;
  $('multi').classList.toggle('active', multi);
  box.replaceChildren(
    ...ls
      .map((l, i) => {
        const row = h(
          'div',
          {
            class: 'layer' + (l.id === sel || extras.includes(l.id) ? ' active' : '') + (l.hide ? ' off' : ''),
            draggable: true,
            tabindex: '0',
            role: 'button',
            'aria-label': l.label,
            onkeydown: e => {
              if (e.target === row && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                choose(l.id);
              }
            },
            onclick: e => {
              if (e.target.closest('button,input')) return;
              if (e.detail === 2) return rename(row, l);
              multi || e.shiftKey || e.metaKey || e.ctrlKey ? toggle(l) : choose(l.id);
            },
          },
          tileOf(l),
          h(
            'span',
            { class: 'grow', dir: 'auto' },
            l.label || 'Text',
            l.kind === 'text' && l.label !== l.a
              ? h('small', { dir: 'auto' }, [l.a, l.b].filter(Boolean).join(' ').replace(/\n/g, ' '))
              : null,
          ),
          h('button', {
            class: 'flat' + (l.lock ? ' set' : ''),
            icon: l.lock ? 'lock' : 'lock-open',
            title: l.lock ? 'Unlock' : 'Lock',
            onclick: () => change(() => (l.lock = !l.lock)),
          }),
          h('button', {
            class: 'flat' + (l.hide ? ' set' : ''),
            icon: l.hide ? 'eye-off' : 'eye',
            title: l.hide ? 'Show' : 'Hide',
            onclick: () => change(() => (l.hide = !l.hide)),
          }),
        );
        row.ondragstart = e => {
          dragLayer = l.id;
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', l.label);
        };
        row.ondragover = e => {
          if (!dragLayer) return;
          e.preventDefault();
          e.stopPropagation();
          const b = row.getBoundingClientRect(),
            up = e.clientY < b.y + b.height / 2;
          row.classList.toggle('above', up);
          row.classList.toggle('below', !up);
        };
        row.ondragleave = () => row.classList.remove('above', 'below');
        row.ondragend = () => {
          dragLayer = null;
          row.classList.remove('above', 'below');
        };
        row.ondrop = e => {
          if (!dragLayer) return;
          e.preventDefault();
          e.stopPropagation();
          const b = row.getBoundingClientRect(),
            up = e.clientY < b.y + b.height / 2,
            id = dragLayer;
          dragLayer = null;
          if (id === l.id) return ui();
          change(() => {
            const m = ls.splice(
              ls.findIndex(x => x.id === id),
              1,
            )[0];
            ls.splice(ls.indexOf(l) + (up ? 1 : 0), 0, m);
          });
        };
        return row;
      })
      .reverse(),
    h(
      'div',
      { class: 'row' },
      [
        ['arrow-up', 'Move up', () => order(1)],
        ['arrow-down', 'Move down', () => order(-1)],
        ['copy', 'Duplicate', duplicate],
        ['trash-2', 'Delete', removeSel],
      ].map(([ic, t, f]) =>
        h('button', { class: 'flat', icon: ic, title: t, 'aria-label': t, onclick: f, disabled: !selected() }),
      ),
    ),
  );
  box.scrollTop = top;
}
function rename(row, l) {
  const s = row.querySelector('span'),
    i = h('input', { value: l.label, 'aria-label': 'Layer name', dir: 'auto' });
  row.draggable = false;
  s.replaceWith(i);
  i.focus();
  i.select();
  let done = false;
  const end = ok => {
    if (done) return;
    done = true;
    const v = i.value.trim();
    if (ok && v && v !== l.label) change(() => (l.label = v));
    else ui();
  };
  i.onblur = () => end(true);
  i.onkeydown = e => {
    e.stopPropagation();
    if (e.key === 'Enter') end(true);
    if (e.key === 'Escape') end(false);
  };
}
function order(n) {
  const l = selected(),
    ls = layers(),
    i = ls.indexOf(l),
    j = i + n;
  if (!l || !ls[j]) return;
  change(() => {
    ls.splice(i, 1);
    ls.splice(j, 0, l);
  });
}
function duplicate() {
  const g = group().length ? group() : [selected()].filter(Boolean);
  if (!g.length) return;
  change(() => {
    const ls = layers(),
      c = g.map(l => ({
        ...JSON.parse(JSON.stringify(l)),
        id: nid(),
        x: l.x + 25,
        y: l.y + 25,
        role: '',
        label: l.label.replace(/ copy$/, '') + ' copy',
      }));
    ls.splice(Math.max(...g.map(l => ls.indexOf(l))) + 1, 0, ...c);
    sel = c.at(-1).id;
    extras = c.slice(0, -1).map(l => l.id);
  });
}
function removeSel() {
  const g = group().length ? group() : [selected()].filter(Boolean);
  if (!g.length) return;
  if (g.some(l => l.lock)) return tell('Unlock the layer before deleting it.');
  change(() => {
    const ls = layers(),
      i = Math.min(...g.map(l => ls.indexOf(l)));
    doc().layers = ls.filter(l => !g.includes(l));
    sel = doc().layers[Math.max(0, i - 1)]?.id || null;
    extras = [];
  });
}
const addLayer = l =>
  change(() => {
    doc().layers.push(l);
    sel = l.id;
    extras = [];
  });
on('multi', () => {
  multi = !multi;
  if (!multi) extras = [];
  ui();
});

// === align
const envelope = g => {
  const b = g.map(bounds),
    L = Math.min(...b.map(a => a[0])),
    R = Math.max(...b.map(a => a[2])),
    T = Math.min(...b.map(a => a[3])),
    B = Math.max(...b.map(a => a[5]));
  return [L, (L + R) / 2, R, T, (T + B) / 2, B];
};
const ALIGN = [
  ['align-start-vertical', 'Left'],
  ['align-center-vertical', 'Center horizontally'],
  ['align-end-vertical', 'Right'],
  ['align-start-horizontal', 'Top'],
  ['align-center-horizontal', 'Center vertically'],
  ['align-end-horizontal', 'Bottom'],
  ['align-horizontal-space-between', 'Distribute across'],
  ['align-vertical-space-between', 'Distribute down'],
];
function align(i) {
  const g = group();
  if (!g.length) return;
  const outer = envelope(g),
    d = doc(),
    target =
      g.length === 1 || alignScope === 'canvas'
        ? [0, d.w / 2, d.w, 0, d.h / 2, d.h]
        : alignScope === 'first'
          ? bounds(layers().find(l => l.id === extras[0]) || g[0])
          : outer,
    keep = [sel, extras];
  change(() => {
    if (i < 6) {
      const k = i < 3 ? 'x' : 'y';
      for (const a of g) a[k] += target[i] - bounds(a)[i];
    } else if (g.length >= 3) {
      const k = i === 6 ? 'x' : 'y',
        j = i === 6 ? 0 : 3;
      g.sort((a, b) => bounds(a)[j + 1] - bounds(b)[j + 1]);
      const space = (outer[j + 2] - outer[j] - g.reduce((v, l) => v + bounds(l)[j + 2] - bounds(l)[j], 0)) / (g.length - 1);
      let pos = outer[j];
      for (const a of g) {
        const b = bounds(a);
        a[k] += pos - b[j];
        pos += b[j + 2] - b[j] + space;
      }
    }
    [sel, extras] = keep;
  });
}
function alignUI() {
  const n = group().length;
  $('alignment').hidden = !n;
  if (!n) return;
  $('alignment').replaceChildren(
    h(
      'div',
      { class: 'row' },
      h('h3', {}, 'Align'),
      h('span', { class: 'grow' }),
      n < 2
        ? h('small', {}, 'Canvas')
        : h(
            'select',
            { id: 'scope', 'aria-label': 'Align relative to', onchange: e => (alignScope = e.target.value) },
            [
              ['selection', 'Selection'],
              ['first', 'First selected'],
              ['canvas', 'Canvas'],
            ].map(([v, t]) => h('option', { value: v, selected: v === alignScope }, t)),
          ),
    ),
    h(
      'div',
      { id: 'alignrow' },
      ALIGN.map(([ic, t], i) =>
        h('button', { class: 'flat', icon: ic, title: t, 'aria-label': t, disabled: i > 5 && n < 3, onclick: () => align(i) }),
      ),
    ),
  );
}

// === title styles: the tiles are drawn by the same engine as the canvas
let allStyles = false;
const styleTile = (id, words, w = 238, q = 134) => {
  const c = h('canvas', { width: w, height: q }),
    d = { w: 640, h: 360 },
    L = LOOKS[id],
    g = c.getContext('2d'),
    gr = g.createLinearGradient(0, 0, 0, q);
  gr.addColorStop(0, id === 'outlined' ? '#387fba' : '#486289');
  gr.addColorStop(1, id === 'outlined' ? '#193257' : '#15151a');
  g.fillStyle = gr;
  g.fillRect(0, 0, w, q);
  const l = textIn(d, [0.07, 0.12, 0.93, 0.88], {
      ...PLAIN,
      ...L.p,
      font: L.font,
      font2: L.font2 || '',
      arr: L.arr === 'beside' ? 'under' : L.arr,
      hs: L.arr === 'beside' ? 1.15 : L.hs,
      lead: L.lead ?? 12,
      color: L.color || '#ffffff',
      gold: L.gold || GOLD,
      a: words.a,
      b: words.b,
    }),
    S = w / d.w;
  g.save();
  g.scale(S, S);
  g.translate(l.x, l.y);
  drawText(g, l, S);
  g.restore();
  return c;
};
const lookList = () => Object.entries(LOOKS).filter(([k]) => k !== 'badge');
function styles() {
  const l = selected()?.kind === 'text' ? selected() : role('title') || layers().findLast(x => x.kind === 'text'),
    F = filled(),
    words = l && l.role !== 'ep' && (l.a || l.b) ? l : F,
    list = lookList(),
    show_ = allStyles
      ? list
      : list.filter(([k], i) => ['vlog', 'stacked', 'outlined', 'thick', 'mine'].includes(k) || k === l?.look);
  const sig = JSON.stringify([words.a, words.b, l?.look, allStyles, l?.id, LOOKS.mine]);
  if (styles.sig === sig) return;
  styles.sig = sig;
  $('moreStyles').textContent = allStyles ? 'Fewer' : `All ${list.length}`;
  $('styles').replaceChildren(
    ...show_.map(([k, L]) =>
      h(
        'button',
        {
          class: 'style' + (l?.look === k ? ' active' : ''),
          title: L.name,
          'aria-label': L.name,
          'aria-pressed': String(l?.look === k),
          onclick: () => setStyle(k),
        },
        styleTile(k, { a: words.a, b: words.b }),
      ),
    ),
  );
}
on('moreStyles', () => {
  allStyles = !allStyles;
  styles();
});
function setStyle(k) {
  let l = selected()?.kind === 'text' ? selected() : role('title') || layers().findLast(x => x.kind === 'text');
  change(() => {
    if (!l) {
      const F = filled();
      l = textIn(doc(), [0.2, 0.5, 0.8, 0.93], { label: 'Title', role: 'title', a: F.a, b: F.b });
      doc().layers.push(l);
    }
    l.hide = false;
    l.lock = false;
    const w = l.w;
    applyLook(l, k);
    if (l.w > w * 1.6) scaleText(l, (w * 1.35) / l.w);
    keepInside(l, doc());
    sel = l.id;
    extras = [];
  });
}
// Keep your own mix of font, colours and outline, and use it on every template.
const MINE = ['font', 'font2', 'arr', 'hs', 'lead', 'color', 'gold'];
function useMine() {
  const m = P.look.mine;
  if (m) LOOKS.mine = { ...m, name: 'My style' };
  else delete LOOKS.mine;
}
function saveMine(l) {
  const m = { p: {} };
  for (const k of MINE) m[k] = l[k];
  for (const k of [...Object.keys(PLAIN), 'shadow']) m.p[k] = l[k];
  change(() => {
    P.look = { ...P.look, look: 'mine', mine: m };
    useMine();
    l.look = 'mine';
    localStorage.setItem('fc5-look', JSON.stringify(P.look));
    styles.sig = '';
  });
  tell('Saved. Every template now uses this title style.');
}

// === settings of the selected layer
function props() {
  const box = $('props'),
    l = selected(),
    g = group(),
    d = doc(),
    top = box.parentElement.scrollTop,
    out = [],
    S = (label, k, min, max, unit, step) =>
      range(
        label,
        () => l[k] || 0,
        v => (l[k] = v),
        min,
        max,
        unit,
        step,
      ),
    R = (label, k, min, max, unit, step) =>
      range(
        label,
        () => l[k] ?? 0,
        v => retext(l, () => (l[k] = v)),
        min,
        max,
        unit,
        step,
      );
  if (g.length > 1) {
    box.replaceChildren(
      h(
        'section',
        {},
        h('h3', {}, `${g.length} layers selected`),
        h('small', {}, 'Drag to move them together. Align above, or nudge with the arrow keys. Hold Shift for larger steps.'),
        range(
          'Size of all',
          () => 100,
          (() => {
            const st = JSON.parse(JSON.stringify(g)),
              e = envelope(g);
            return v =>
              g.forEach((a, i) => {
                resize(a, st[i], v / 100);
                if (a.pts) {
                  a.pts = st[i].pts.map(z => (z * v) / 100);
                  fitArrow(a);
                }
                a.x = e[1] + ((st[i].x - e[1]) * v) / 100;
                a.y = e[4] + ((st[i].y - e[4]) * v) / 100;
              });
          })(),
          20,
          250,
          '%',
          1,
          ui,
        ),
        btn('Exit selection', () => {
          multi = false;
          choose(sel);
        }),
      ),
    );
    return;
  }
  if (!l) {
    box.replaceChildren(
      h(
        'section',
        {},
        h('h3', {}, 'Nothing selected'),
        h(
          'small',
          {},
          'Click any part of the thumbnail to change it. Drag to move it, pull a corner to resize it, use the round handle to turn it.',
        ),
      ),
    );
    return;
  }
  const head = [h('h3', { dir: 'auto' }, l.label || 'Text')],
    stage = isStage(l);
  if (l.lock) head.push(cmd('Unlock layer', 'lock', () => change(() => (l.lock = false))));
  if (l.lock && !stage) {
    box.replaceChildren(h('section', {}, head));
    return;
  }

  if (l.kind === 'text') {
    const badge = l.look === 'badge',
      area = (k, ph) => {
        const t = h('textarea', {
          rows: Math.max(1, l[k].split('\n').length),
          dir: 'auto',
          placeholder: ph,
          'aria-label': ph,
          id: 'p' + k,
          oninput: e => {
            typed(l, k, e.target.value);
            chips();
            draw();
            touch();
            rememberSoon();
            stackSoon();
          },
          onchange: () => afterClick(ui), // the click that ended the typing has to reach its target first
        });
        t.value = l[k];
        return t;
      },
      chipBox = h('div', { class: 'chips' }),
      want = Math.min(doc().w, doc().h) * 0.1,
      lines = cmd('Break into big lines', 'a-large-small', () => change(() => bigLines(l, doc()))),
      chips = () => {
        const w = splitWords(l.a);
        lines.hidden = badge || !breakLines({ ...l }, want); // only there when it makes the words clearly bigger
        chipBox.hidden = w.length < 2;
        chipBox.dir = dirOf(l);
        chipBox.replaceChildren(
          ...w.map((t, i) =>
            h(
              'button',
              {
                type: 'button',
                class: l.hi?.includes(i) ? 'active' : '',
                'aria-pressed': String(!!l.hi?.includes(i)),
                title: 'Use the accent colour',
                onclick: () => change(() => (l.hi = l.hi?.includes(i) ? l.hi.filter(x => x !== i) : [...(l.hi || []), i])),
              },
              t,
            ),
          ),
        );
      };
    chips();
    const fonts = o => [
        h(
          'optgroup',
          { label: 'Arabic and Latin' },
          FONTS.filter(f => f[2] === 'ar').map(([v, t]) => h('option', { value: v, selected: v === o }, t)),
        ),
        h(
          'optgroup',
          { label: 'Latin only' },
          FONTS.filter(f => f[2] === 'la').map(([v, t]) => h('option', { value: v, selected: v === o }, t)),
        ),
        MY_FONTS.size
          ? h(
              'optgroup',
              { label: 'Your fonts' },
              FONTS.filter(f => f[2] === 'mine').map(([v, t]) => h('option', { value: v, selected: v === o }, t)),
            )
          : null,
        h('option', { value: '+' }, 'Add your own font…'),
      ],
      setFont = async (k, v) => {
        const id = l.id;
        if (v === '+') v = await addFont();
        const q = layers().find(x => x.id === id);
        if (v == null || !q) return ui();
        change(() => retext(q, () => (q[k] = v)));
      };
    head.push(
      area('a', 'Text'),
      badge ? null : area('b', 'Highlight text'),
      lines,
      chipBox,
      h(
        'label',
        { class: 'fld' },
        badge ? 'Font' : 'Text font',
        h('select', { 'aria-label': 'Text font', onchange: e => setFont('font', e.target.value) }, fonts(l.font)),
      ),
      badge
        ? null
        : h(
            'label',
            { class: 'fld' },
            'Highlight font',
            h(
              'select',
              { 'aria-label': 'Highlight font', onchange: e => setFont('font2', e.target.value) },
              h('option', { value: '', selected: !l.font2 }, 'Same font'),
              fonts(l.font2),
            ),
          ),
      [...new Set([l.font, l.font2])]
        .filter(f => MY_FONTS.has(f))
        .map(f => h('button', { class: 'flat small', onclick: () => dropFont(f) }, `Remove the font ${MY_FONTS.get(f).name}`)),
      h(
        'div',
        { class: 'row' },
        colour(
          'Text',
          () => l.color,
          v => (l.color = v),
        ),
        badge
          ? null
          : colour(
              'Accent',
              () => l.gold,
              v => (l.gold = v),
            ),
      ),
    );
    if (l.b?.trim() && l.a?.trim())
      head.push(
        groupBtns(
          [
            ['under', 'Under'],
            ['above', 'Above'],
            ['beside', 'Beside'],
          ],
          l.arr,
          v => change(() => retext(l, () => (l.arr = v))),
          'Where the highlight goes',
        ),
        R('Highlight size', 'hs', 0.4, 4, '×', 0.05),
      );
    if (canStretch(l.b?.trim() || l.a || ''))
      head.push(
        range(
          'Stretch the letters',
          () => l.stretch || 0,
          v =>
            retext(l, () => {
              l.fs = scaleOf(l) * 100; // the word gets wider, the letters keep their size
              l.mw = Math.max(l.mw || 0, d.w * 0.96);
              l.stretch = v;
            }),
          0,
          12,
        ),
      );
    head.push(R('Space between lines', 'lead', -60, 90));
    if (l.role !== 'ep')
      head.push(
        h(
          'div',
          { class: 'seg' },
          ['left', 'center', 'right'].map(v =>
            h('button', {
              type: 'button',
              icon: 'align-' + v,
              class: (l.align || 'center') === v ? 'active' : '',
              title: 'Align ' + v,
              'aria-label': 'Align ' + v,
              onclick: () => change(() => (l.align = v)),
            }),
          ),
        ),
      );
    out.push(
      part(
        'Outline and depth',
        S('Outline', 'out', 0, 40),
        colour(
          'Outline color',
          () => l.outc,
          v => (l.outc = v),
        ),
        S('Second outline', 'out2', 0, 30),
        l.out2
          ? colour(
              'Second color',
              () => l.out2c,
              v => (l.out2c = v),
            )
          : null,
        S('Depth', 'depth', 0, 40),
        l.depth
          ? colour(
              'Depth color',
              () => l.depthc || mixHex(l.outc, '#000000', 0.6),
              v => (l.depthc = v),
            )
          : null,
        S('Glow', 'glow', 0, 60),
        l.glow
          ? colour(
              'Glow color',
              () => l.glowc,
              v => (l.glowc = v),
            )
          : null,
        S('Letter weight', 'fat', 0, 14, '', 0.1),
        S('Slant', 'slant', -25, 25, '°'),
        tick('Light to dark letters', l.grad, v => (l.grad = +v)),
        tick('Soft inner shade', l.soft, v => (l.soft = +v)),
        tick('Capital letters', l.upper, v => retext(l, () => (l.upper = v))),
      ),
      l.role === 'ep'
        ? null
        : part(
            'Marker lines',
            tick(l.a?.trim() && l.b?.trim() ? 'Underline the big word' : 'Underline', l.under, v =>
              retext(l, () => (l.under = +v)),
            ),
            tick(l.a?.trim() && l.b?.trim() ? 'Cross out the small line' : 'Cross out', l.strike, v =>
              retext(l, () => (l.strike = +v)),
            ),
            l.under || l.strike
              ? colour(
                  'Line color',
                  () => l.linec || '#e3101c',
                  v => (l.linec = v),
                )
              : null,
          ),
      part(
        'Box behind the text',
        groupBtns(
          [
            ['', 'None'],
            ['word', 'Big word'],
            ['line', 'Each line'],
            ['all', 'One box'],
          ],
          l.box || '',
          v => change(() => retext(l, () => (l.box = v))),
          'Box',
        ),
        l.box
          ? [
              colour(
                'Box color',
                () => l.boxc,
                v => (l.boxc = v),
              ),
              S('Box opacity', 'boxo', 0, 100, '%'),
              S('Round corners', 'boxr', 0, 100),
              R('Space at the sides', 'padx', 0, 100),
              R('Space above and below', 'pady', 0, 80),
            ]
          : null,
      ),
    );
    if (l.role !== 'ep')
      out.push(
        h(
          'section',
          {},
          cmd('Use this style on every template', 'sparkles', () => saveMine(l)),
        ),
      );
  }
  if (l.kind === 'emoji')
    head.push(
      cmd('Change emoji', 'smile', () => emojiPicker(l)),
      S('Outline', 'stroke', 0, 24, '', 0.5),
      colour(
        'Outline color',
        () => l.edge || '#ffffff',
        v => (l.edge = v),
      ),
    );
  if (l.kind === 'flag')
    head.push(
      cmd('Change country', 'flag', () => flagPicker(l)),
      groupBtns(
        [
          ['wave', 'Waving'],
          ['flat', 'Flat'],
          ['round', 'Round'],
          ['cloth', 'Fabric'],
        ],
        l.look || 'wave',
        v =>
          change(() => {
            l.look = v;
            if (v === 'round') l.h = l.w;
            else if (l.h === l.w) l.h = l.w * 0.734;
          }),
        'Flag style',
      ),
    );
  if (l.kind === 'shade')
    head.push(
      pick(
        'Where',
        [
          ['bottom', 'From the bottom'],
          ['top', 'From the top'],
          ['left', 'From the left'],
          ['right', 'From the right'],
          ['edges', 'All edges'],
        ],
        l.side,
        v => placeShade(l, v),
      ),
      pick(
        'Kind',
        [
          ['', 'Shade'],
          ['color', 'Colored light'],
        ],
        l.blend || '',
        v =>
          change(() => {
            l.blend = v;
            // black light would only take the colors away
            if (v && /^#(000000|000)$/.test(l.color || '#000000')) Object.assign(l, { color: '#ff3b1f', power: 60 });
          }),
      ),
      S(l.blend ? 'Strength' : 'Darkness', 'power', 0, 100, '%'),
      l.side === 'edges'
        ? null
        : range(
            'Reach',
            () => Math.round((['left', 'right'].includes(l.side) ? l.w / d.w : l.h / d.h) * 100),
            v => placeShade(l, l.side, v / 100),
            10,
            100,
            '%',
          ),
      colour(
        'Color',
        () => l.color,
        v => (l.color = v),
      ),
    );
  if (l.kind === 'fill')
    head.push(
      pick(
        'Pattern',
        [
          ['solid', 'One color'],
          ['down', 'Top to bottom'],
          ['glow', 'Glow from the middle'],
          ['rays', 'Sun rays'],
        ],
        l.look || 'solid',
        v => {
          l.look = v;
          l.color2 ||= mixHex(l.color, '#000000', 0.5);
        },
      ),
      h(
        'div',
        { class: 'row' },
        colour(
          'Color',
          () => l.color,
          v => (l.color = v),
        ),
        l.look && l.look !== 'solid'
          ? colour(
              'Second',
              () => l.color2 || l.color,
              v => (l.color2 = v),
            )
          : null,
      ),
      h(
        'div',
        { class: 'swatches' },
        [
          ['#1f7bff', '#0b3fb8'],
          ['#ffcf00', '#ff8a00'],
          ['#ff3b30', '#7d0b0b'],
          ['#18b45b', '#07552a'],
          ['#7a3cff', '#2c0b78'],
          ['#3a3f4a', '#0f1013'],
        ].map(([a, b]) =>
          h('button', {
            type: 'button',
            style: { background: `linear-gradient(${a},${b})` },
            title: 'Use these colors',
            'aria-label': 'Use these colors',
            onclick: () => change(() => Object.assign(l, { color: a, color2: b })),
          }),
        ),
      ),
    );
  if (l.kind === 'patch')
    head.push(
      groupBtns(
        [
          ['pixel', 'Pixels'],
          ['blur', 'Blur'],
        ],
        l.look || 'pixel',
        v => change(() => (l.look = v)),
        'Kind',
      ),
      S('Strength', 'power', 6, 90),
      groupBtns(
        [
          [1, 'Round'],
          [0, 'Square'],
        ],
        l.round ? 1 : 0,
        v => change(() => (l.round = v)),
        'Form',
      ),
    );
  if (l.kind === 'map' || l.shape === 'country') {
    head.push(
      cmd('Change country or area', 'map', () => mapDialog(l)),
      FLAG_SVG[l.code] ? tick('Fill with the flag', l.fill === 'flag', v => (l.fill = v ? 'flag' : '')) : null,
      h(
        'div',
        { class: 'row' },
        colour(
          'Country',
          () => l.color,
          v => (l.color = v),
        ),
        colour(
          'Border',
          () => l.edge || '#ffffff',
          v => (l.edge = v),
        ),
      ),
      S('Border', 'stroke', 0, 20),
    );
    if (l.kind === 'map')
      head.push(
        h(
          'div',
          { class: 'row' },
          colour(
            'Land',
            () => l.land,
            v => {
              l.land = v;
            },
          ),
          colour(
            'Sea',
            () => l.sea,
            v => {
              l.sea = v;
              l.line = v;
            },
          ),
        ),
        h(
          'label',
          { class: 'fld' },
          'Coming from',
          h(
            'select',
            { 'aria-label': 'Coming from', onchange: e => change(() => (l.from = e.target.value)) },
            h('option', { value: '' }, 'No journey'),
            COUNTRIES.map(([c, n]) => h('option', { value: c, selected: c === l.from }, n)),
          ),
        ),
        l.from
          ? h(
              'div',
              { class: 'row' },
              colour(
                'Journey line',
                () => l.way || '#ff1f2d',
                v => (l.way = v),
              ),
            )
          : null,
        S('Glow', 'glow', 0, 80),
        range(
          'Zoom',
          () => Math.round((l.w / d.w) * 100),
          v => {
            const k = ((v / 100) * d.w) / l.w;
            l.w *= k;
            l.h *= k;
          },
          4,
          200,
          '%',
        ),
      );
  } else if (l.kind === 'shape') {
    if (!lineLike(l))
      head.push(
        pick(
          'Shape',
          Object.entries(SHAPES).filter(([k]) => !['arrow', 'line'].includes(k)),
          l.shape,
          v => {
            l.shape = v;
            if (['ring', 'ban', 'lens'].includes(v)) {
              l.t ||= v === 'ring' ? 13 : Math.round(l.w * 0.11);
              l.h = l.w;
            }
            if (v === 'stars') l.h = l.w / 5.48;
          },
        ),
      );
    head.push(
      h(
        'div',
        { class: 'row' },
        colour(
          'Color',
          () => l.color,
          v => (l.color = v),
        ),
        colour(
          'Outline',
          () => l.edge || '#ffffff',
          v => (l.edge = v),
        ),
      ),
      S('Outline', 'stroke', 0, 24),
    );
    if (l.shape === 'stars')
      head.push(
        range(
          'Filled stars',
          () => l.n ?? 5,
          v => (l.n = v),
          0,
          5,
          '',
          0.5,
        ),
        colour(
          'Empty stars',
          () => l.off || '#8b8d94',
          v => (l.off = v),
        ),
      );
    if (lineLike(l) || ['ring', 'ban', 'lens'].includes(l.shape))
      head.push(
        range(
          'Thickness',
          () => l.t || 12,
          v => {
            l.t = v;
            if (l.pts) fitArrow(l);
          },
          4,
          80,
        ),
      );
    if (l.shape === 'arrow')
      head.push(
        range(
          'Bend',
          () => l.bend || 0,
          v => {
            l.bend = v;
            fitArrow(l);
          },
          -1,
          1,
          '',
          0.02,
        ),
        cmd('Point the other way', 'flip-horizontal', () =>
          change(() => {
            const [a, b, c, e] = l.pts;
            l.pts = [c, e, a, b];
            l.bend = -(l.bend || 0);
            fitArrow(l);
          }),
        ),
      );
    if (l.shape === 'rect') head.push(S('Round corners', 'round', 0, 200));
    if (l.shape === 'bubble') head.push(cmd('Flip horizontal', 'flip-horizontal', () => change(() => (l.flip = !l.flip))));
  }
  if (l.kind === 'image') {
    head.push(...imageTools(l));
    if (!brush) out.push(...lightPart(l));
  }

  if (!stage || (l.kind === 'image' && !l.lock))
    out.push(
      h(
        'section',
        {},
        h('h3', {}, 'Transform'),
        l.kind === 'text' || (l.kind === 'shape' && l.pts)
          ? null
          : range(
              'Width',
              () => Math.round(l.w),
              v => {
                const k = v / l.w;
                l.w = v;
                l.h *= k;
              },
              20,
              2800,
              ' px',
            ),
        l.kind === 'text'
          ? range(
              'Size',
              () => Math.round(scaleOf(l) * 100),
              v => scaleText(l, v / (scaleOf(l) * 100)),
              12,
              500,
              ' px',
            )
          : null,
        l.pts ? null : S('Rotation', 'r', -180, 180, '°'),
        range(
          'Opacity',
          () => l.opacity ?? 100,
          v => (l.opacity = v),
          0,
          100,
          '%',
        ),
        S('Shadow', 'shadow', 0, 50),
        l.kind === 'image'
          ? [
              S('Outline', 'stroke', 0, 24),
              colour(
                'Outline color',
                () => l.edge || '#ffffff',
                v => (l.edge = v),
              ),
              S('Glow', 'glow', 0, 60),
              l.glow
                ? colour(
                    'Glow color',
                    () => l.glowc || '#ffffff',
                    v => (l.glowc = v),
                  )
                : null,
            ]
          : null,
      ),
    );
  else if (!l.lock && l.kind !== 'map' && l.kind !== 'shade')
    out.push(
      h(
        'section',
        {},
        h('h3', {}, 'Transform'),
        range(
          'Width',
          () => Math.round(l.w),
          v => (l.w = v),
          20,
          2800,
          ' px',
        ),
        range(
          'Height',
          () => Math.round(l.h),
          v => (l.h = v),
          20,
          2800,
          ' px',
        ),
      ),
    );
  const me = layers().find(x => x.role === 'portrait' && !x.hide);
  if (me && l !== me && !stage) {
    const i = layers().indexOf(l),
      j = layers().indexOf(me);
    out.push(
      h(
        'section',
        {},
        groupBtns(
          [
            [true, 'In front of me'],
            [false, 'Behind me'],
          ],
          i > j,
          v =>
            change(() => {
              const ls = layers();
              ls.splice(ls.indexOf(l), 1);
              ls.splice(ls.indexOf(me) + (v ? 1 : 0), 0, l);
            }),
          'Order',
        ),
      ),
    );
  }
  // the panel is built again after a change; whoever is typing or using the keyboard stays where they were
  const at = box.contains(document.activeElement) ? document.activeElement : null,
    name = at?.getAttribute('aria-label'),
    caret = at?.tagName === 'TEXTAREA' ? [at.selectionStart, at.selectionEnd] : null;
  box.replaceChildren(h('section', {}, head), ...out);
  if (name) {
    const same = [...box.querySelectorAll('[aria-label]')].find(e => e.getAttribute('aria-label') === name);
    same?.focus({ preventScroll: true });
    if (caret && same?.tagName === 'TEXTAREA') same.setSelectionRange(...caret);
  }
  box.parentElement.scrollTop = top;
}
let stackT = 0;
const stackSoon = () => {
  clearTimeout(stackT);
  stackT = setTimeout(() => {
    stack();
    styles();
  }, 250);
};
function placeShade(l, side, k) {
  const d = doc();
  k ??= ['left', 'right'].includes(l.side) ? l.w / d.w : l.h / d.h;
  if (side === 'edges') k = 1;
  else if (l.side === 'edges' && k === 1) k = 0.45;
  l.side = side;
  const hz = side === 'left' || side === 'right';
  l.w = hz ? d.w * k : d.w;
  l.h = hz ? d.h : d.h * k;
  l.x = side === 'left' ? l.w / 2 : side === 'right' ? d.w - l.w / 2 : d.w / 2;
  l.y = side === 'top' ? l.h / 2 : side === 'bottom' ? d.h - l.h / 2 : d.h / 2;
}
const mode = s => {
  poly = [];
  brush = brush === s ? '' : s;
  if (brush && extras.length) extras = [];
  ui();
};
function imageTools(l) {
  const bg = l.role === 'bg',
    d = doc(),
    t = [cmd('Replace photo', 'replace', () => replacePhoto(l))];
  if (isShipped(l.src) && SAMPLE_PIC(l.src)) t.push(h('small', { class: 'note' }, 'This is a sample. Put your own photo here.'));
  if (bg) {
    const a = pic(l.src),
      base = Math.max(d.w / a.w, d.h / a.h),
      k0 = () => l.w / (a.w * base),
      set = z => {
        const k = z / k0();
        l.w *= k;
        l.h *= k;
        l.x = clamp(d.w / 2 + (l.x - d.w / 2) * k, d.w - l.w / 2, l.w / 2);
        l.y = clamp(d.h / 2 + (l.y - d.h / 2) * k, d.h - l.h / 2, l.h / 2);
      },
      rx = () => l.w / 2 - d.w / 2,
      ry = () => l.h / 2 - d.h / 2;
    t.push(
      range(
        'Zoom',
        () => Math.round(k0() * 100),
        v => set(v / 100),
        100,
        300,
        '%',
        1,
        () => props(),
      ),
      rx() > 1
        ? range(
            'Move sideways',
            () => Math.round(((l.x - d.w / 2) / rx()) * 100),
            v => (l.x = d.w / 2 + (rx() * v) / 100),
            -100,
            100,
          )
        : null,
      ry() > 1
        ? range(
            'Move up or down',
            () => Math.round(((l.y - d.h / 2) / ry()) * 100),
            v => (l.y = d.h / 2 + (ry() * v) / 100),
            -100,
            100,
          )
        : null,
      range(
        'Blur',
        () => l.blur || 0,
        v => (l.blur = v),
        0,
        30,
      ),
      cmd('Flip horizontal', 'flip-horizontal', () => change(() => (l.flip = !l.flip))),
      cmd('Cut the person out as a layer', 'scissors', () => liftPerson(l)),
    );
    return t;
  }
  t.push(
    cmd('Auto cutout', 'scissors', () => autoCut(l)),
    cmd('Select subject', 'focus', () => subjectDialog(l)),
    h(
      'div',
      { class: 'row two' },
      cmd('Erase', 'eraser', () => mode('erase'), brush === 'erase' ? 'active' : ''),
      cmd('Restore', 'brush', () => mode('restore'), brush === 'restore' ? 'active' : ''),
    ),
    cmd('Polygon erase', 'eraser', () => mode('polygon'), brush === 'polygon' ? 'active' : ''),
  );
  if (brush === 'polygon')
    t.push(
      h('small', {}, 'Click around the unwanted area, then apply.'),
      cmd('Apply erase', 'check', finishPoly, 'primary'),
      cmd('Undo point', 'undo-2', () => {
        poly.pop();
        outline();
      }),
      cmd('Cancel', 'x', () => mode('')),
    );
  else if (brush) {
    const i = h('input', {
      type: 'range',
      min: '3',
      max: '110',
      value: String(radius),
      'aria-label': 'Brush size',
      oninput: e => {
        radius = +e.target.value;
      },
    });
    t.push(
      h('label', {}, 'Brush size'),
      i,
      cmd('Done', 'check', () => mode(''), 'primary'),
    );
  }
  if (l.mask)
    t.push(
      cmd('Fix cutout up close', 'wand-sparkles', () => refineDialog(l.src)),
      cmd('Save cutout PNG', 'download', async () =>
        download(await toBlob(levelOf(l.src, l.mask, 1e6)), safeName(P.name) + ' cutout.png'),
      ),
      cmd('Remove mask', 'rotate-ccw', () => change(() => (l.mask = ''))),
    );
  t.push(cmd('Flip horizontal', 'flip-horizontal', () => change(() => (l.flip = !l.flip))));
  if (!l.mask)
    t.push(
      range(
        'Round corners',
        () => l.round || 0,
        v => (l.round = v),
        0,
        360,
      ),
      range(
        'Slanted left side',
        () => l.sl || 0,
        v => (l.sl = v),
        -300,
        300,
      ),
      range(
        'Slanted right side',
        () => l.sr || 0,
        v => (l.sr = v),
        -300,
        300,
      ),
      cmd('Use as background', 'images', () =>
        change(() => {
          const old = role('bg'),
            ls = layers();
          ls.splice(ls.indexOf(l), 1);
          if (old) ls.splice(ls.indexOf(old), 1);
          ls.unshift(l);
          Object.assign(l, {
            role: 'bg',
            lock: true,
            label: 'Background',
            crop: undefined,
            r: 0,
            stroke: 0,
            round: 0,
            sl: 0,
            sr: 0,
            shadow: 0,
            ...cover(l.src, d),
          });
        }),
      ),
    );
  return t;
}
// The people in the samples do not exist, so nobody should publish them as themselves
const SAMPLE_PIC = id => !!(PICS[id]?.person || PICS[id]?.faces?.length);
function lightPart(l) {
  const a = (l.adj ||= {}),
    A_ = (label, k, min = -100, max = 100) =>
      range(
        label,
        () => a[k] || 0,
        v => (a[k] = v),
        min,
        max,
      ),
    bg = role('bg');
  return [
    part(
      'Light and color',
      l.mask && bg?.src
        ? cmd('Match the background', 'sun', () =>
            change(() =>
              Object.assign(a, seat(l.src, l.mask, bg.src, 1.6), { rim: Math.max(a.rim || 0, 30), rimColor: rimFrom(bg.src) }),
            ),
          )
        : null,
      A_('Brightness', 'light'),
      A_('Contrast', 'contrast'),
      A_('Color', 'color'),
      A_('Warmth', 'warmth'),
      A_('Crispness', 'pop', 0, 100),
      A_('Teal and orange', 'tone', 0, 100),
      A_('One color', 'tint', 0, 100),
      a.tint
        ? colour(
            'The color',
            () => a.tintColor || '#e3101c',
            v => (a.tintColor = v),
          )
        : null,
      facesOf(l.src).length ? A_('Light on the face', 'face', 0, 100) : null,
      l.mask
        ? [
            A_('Light on the edges', 'rim', 0, 100),
            a.rim
              ? colour(
                  'Edge light color',
                  () => a.rimColor || '#fff2d6',
                  v => (a.rimColor = v),
                )
              : null,
          ]
        : null,
      cmd('Reset', 'rotate-ccw', () => change(() => (l.adj = {}))),
    ),
  ];
}

// === adding things
const addText = () =>
  addLayer(textIn(doc(), [0.25, 0.38, 0.75, 0.62], { label: 'Text', a: 'عنوان جديد', b: '', max: 110, ...lookOf('vlog') }));
const lookOf = id => {
  const L = LOOKS[id];
  return {
    ...PLAIN,
    ...L.p,
    look: id,
    font: L.font,
    font2: L.font2 || '',
    arr: L.arr,
    hs: L.hs,
    lead: L.lead ?? 12,
    color: L.color || '#ffffff',
    gold: L.gold || GOLD,
  };
};
on('text', addText);
on('emoji', () => emojiPicker());
on('flag', () => flagPicker());
on('shape', () => shapePicker());
async function addPhotoLayer(file) {
  const f = file || (await pickFile('image/*,video/*'))[0];
  if (!f) return;
  const id = await readPhoto(f);
  if (id) {
    keepPhoto(id);
    placePhoto(id);
  }
}
function placePhoto(id, cut) {
  const a = pic(id),
    d = doc();
  if (cut && a.mask)
    return addLayer(
      layer('image', 'Portrait', {
        src: id,
        mask: a.mask,
        ...placePerson(id, a.mask, d, { faceH: d.w > d.h ? 0.44 : 0.24, cx: d.w > d.h ? 0.78 : 0.5, cy: d.w > d.h ? 0.44 : 0.5 }),
        shadow: 16,
        adj: {},
        role: role('portrait') ? '' : 'portrait',
      }),
    );
  const m = a.alpha ? '' : '',
    k = Math.min((d.w * 0.5) / a.w, (d.h * 0.62) / a.h);
  addLayer(layer('image', a.name || 'Photo', { src: id, mask: m, x: d.w / 2, y: d.h / 2, w: a.w * k, h: a.h * k, adj: {} }));
}
on('add', () => addPhotoLayer());
async function addBackground(file) {
  const f = file || (await pickFile('image/*,video/*'))[0];
  if (!f) return;
  const id = await readPhoto(f);
  if (!id) return;
  await facesFor(id);
  keepPhoto(id);
  setBackground(id);
}
on('bg', () => addBackground());
on('upload', () => (strip === 'photos' ? addPhotoLayer() : addBackground()));
function setBackground(id) {
  const b = role('bg'),
    was = b?.kind === 'image' && b.src,
    slot = was && ['shot', 'place'].find(k => filled()[k] === was),
    own = !isShipped(id);
  if (own && slot && (!P[slot] || P[slot] === was))
    return fillSlot(slot, id).then(() => {
      if (role('bg')?.src !== id) setBg(id);
    });
  setBg(id);
}
function setBg(id) {
  change(() => {
    const d = doc(),
      b = role('bg'),
      l = layer('image', 'Background', {
        role: 'bg',
        lock: true,
        src: id,
        ...cover(id, d),
        adj: b?.adj ? { ...b.adj } : {},
        blur: b?.blur || 0,
      });
    if (b) doc().layers.splice(layers().indexOf(b), 1, l);
    else doc().layers.unshift(l);
    sel = l.id;
    extras = [];
  });
  drawStrip();
}
async function replacePhoto(l) {
  const [f] = await pickFile('image/*,video/*');
  if (!f) return;
  const id = await readPhoto(f);
  if (id) await putPhoto(l.id, id);
}
// A new photo takes the place of the old one: same spot, same face size. If it filled a slot of the project, the other templates get it too.
async function putPhoto(lid, id) {
  const l = layers().find(x => x.id === lid);
  if (!l) return;
  if (l.role === 'bg') return setBackground(id);
  const F = filled(),
    slot = l.mask
      ? F.me === l.src
        ? 'me'
        : F.thing === l.src
          ? 'thing'
          : ''
      : F.thing === l.src
        ? 'thing'
        : F.place === l.src
          ? 'place'
          : '';
  if (l.mask) {
    const m = await cutOut(id);
    if (!m && cancelled) return;
  } else await facesFor(id);
  if (slot && !P[slot]) {
    touch();
    await fillSlot(slot, id);
    return;
  }
  keepPhoto(id);
  change(() => swapPhoto(l, id));
}
async function autoCut(l) {
  const id = l.id,
    src = l.src;
  if (pic(src).mask && l.mask !== pic(src).mask) return change(() => (layers().find(x => x.id === id).mask = pic(src).mask));
  pic(src).mask = '';
  const m = await cutOut(src);
  if (m)
    change(() => {
      const x = layers().find(y => y.id === id);
      if (x) {
        x.mask = m;
        x.crop = undefined;
      }
    });
}
async function liftPerson(l) {
  const m = await cutOut(l.src);
  if (!m) return;
  change(() => {
    const c = { ...JSON.parse(JSON.stringify(l)), id: nid(), label: 'Portrait', role: 'portrait', mask: m, lock: false, blur: 0 };
    doc().layers.splice(layers().findLastIndex(x => isStage(x)) + 1, 0, c);
    sel = c.id;
  });
  tell('You are now a layer above the background. Text can go behind you.');
}
on('portrait', async () => {
  const [f] = await pickFile('image/*,video/*');
  if (!f) return;
  const id = await readPhoto(f);
  if (!id) return;
  const l = role('portrait') || layers().find(x => x.kind === 'image' && x.mask);
  if (l) return putPhoto(l.id, id);
  if (await cutOut(id)) {
    P.me ||= id;
    keepPhoto(id);
    placePhoto(id, true);
  }
});

// === versions for the A/B test
function versionTabs() {
  $('versions').replaceChildren(
    ...V.map((v, i) =>
      h(
        'button',
        {
          class: i === cur ? 'active' : '',
          title: `Version ${LETTERS[i]}, ${templateName(v.layout)}`,
          onclick: () => {
            cur = i;
            sel = role('title')?.id || null;
            extras = [];
            ui();
            fit();
          },
        },
        LETTERS[i],
      ),
    ),
    V.length < 3
      ? h('button', {
          class: 'flat',
          icon: 'plus',
          title: 'Add a version. YouTube takes up to three',
          'aria-label': 'Add a version',
          onclick: copyVersion,
        })
      : '',
  );
}
function copyVersion() {
  if (V.length >= 3) return tell('YouTube takes three versions at most. Remove one first.');
  V.push({ ...JSON.parse(JSON.stringify(ver())), id: nid(), touched: true });
  cur = V.length - 1;
  sel = role('title')?.id || null;
  remember();
  ui();
  fit();
  if (strip === 'versions') drawStrip();
  tell(`Version ${LETTERS[cur]} is a copy. Make it clearly different, for example another photo or other words.`, 4500);
}
function removeVersion(i) {
  if (V.length < 2) return;
  V.splice(i, 1);
  cur = Math.min(cur, V.length - 1);
  sel = null;
  remember();
  show();
}

// === the strip
let strip = 'templates';
const STRIPS = [
  ['templates', 'Templates'],
  ['moods', 'Moods'],
  ['backdrops', 'Backdrops'],
  ['photos', 'My photos'],
  ['versions', 'Versions'],
];
async function drawStrip() {
  if (view !== 'edit') return;
  $('striptabs').replaceChildren(
    ...STRIPS.map(([k, t]) =>
      h(
        'button',
        {
          role: 'tab',
          'aria-selected': String(k === strip),
          class: k === strip ? 'active' : 'flat',
          onclick: () => {
            strip = k;
            drawStrip();
          },
        },
        t,
      ),
    ),
  );
  const under = ['templates', 'moods', 'versions'].includes(strip);
  $('upload').hidden = under;
  $('keepTpl').hidden = strip !== 'templates';
  const box = $('scenes'),
    tall = doc().h > doc().w;
  box.className = (tall && strip !== 'backdrops' ? 'tall ' : '') + (under ? 'under' : '');
  const tile = (name, art, onclick, active, del) =>
    h(
      'div',
      { class: 'scene' + (active ? ' active' : '') },
      h('button', { onclick, title: name, 'aria-label': name }, art, under ? null : h('span', {}, name)),
      under ? h('span', {}, name) : null,
      del,
    );
  if (strip === 'templates') {
    const all = [...mineFor(P.fmt), ...TEMPLATES],
      art = Object.fromEntries(all.map(t => [t.id, h('div', { class: 'art' })]));
    box.replaceChildren(
      tile('Blank canvas', h('div', { class: 'blank', icon: 'plus' }), () => applyTemplate('blank'), ver().layout === 'blank'),
      ...all.map(t =>
        tile(
          t.name,
          art[t.id],
          () => applyTemplate(t.id),
          ver()?.layout === t.id,
          t.mine
            ? h('button', {
                class: 'del',
                icon: 'x',
                title: 'Delete this template',
                'aria-label': `Delete the template ${t.name}`,
                onclick: () => deleteTemplate(t),
              })
            : null,
        ),
      ),
    );
    drawCards(all, 240, t => art[t.id]);
    return;
  }
  if (strip === 'moods') return drawMoods(box, tile);
  if (strip === 'versions') {
    box.replaceChildren(
      ...V.map((v, i) =>
        tile(
          `${LETTERS[i]}  ${templateName(v.layout)}`,
          picture(v.doc, tall ? 135 : 320),
          () => {
            cur = i;
            sel = null;
            ui();
            fit();
            drawStrip();
          },
          i === cur,
          V.length > 1
            ? h('button', {
                class: 'del',
                icon: 'x',
                title: 'Remove this version',
                'aria-label': 'Remove this version',
                onclick: () => removeVersion(i),
              })
            : null,
        ),
      ),
      V.length < 3 ? tile('Copy this version', h('div', { class: 'blank', icon: 'plus' }), copyVersion) : '',
    );
    return;
  }
  const own = (await DB.all('photos').catch(() => [])).sort((a, b) => b.at - a.at),
    thumb = p => h('img', { src: (p.url ||= URL.createObjectURL(p.thumb)), alt: '' }),
    del = p =>
      h('button', {
        class: 'del',
        icon: 'x',
        title: 'Remove from my photos',
        'aria-label': 'Remove from my photos',
        onclick: async () => {
          await DB.del('photos', p.id);
          drawStrip();
        },
      });
  if (strip === 'backdrops') {
    const bg = role('bg')?.src;
    box.replaceChildren(
      ...BACKDROPS.map(id => {
        const c = h('canvas', { width: 320, height: 180 });
        shipped(id).then(() => drawThumb(c.getContext('2d'), id, '', 320, 180));
        return tile(PICS[id].name, c, async () => setBackground(await shipped(id)), bg === id);
      }),
      ...own
        .filter(p => !p.cut)
        .map(p =>
          tile(
            p.name,
            thumb(p),
            async () => {
              await usePhoto(p.id);
              setBackground(p.id);
            },
            bg === p.id,
            del(p),
          ),
        ),
    );
    return;
  }
  box.replaceChildren(
    ...own.map(p =>
      tile(
        p.name,
        thumb(p),
        async () => {
          await usePhoto(p.id);
          const l = selected();
          if (l?.kind === 'image' && !l.lock) await putPhoto(l.id, p.id);
          else placePhoto(p.id, p.cut);
        },
        false,
        del(p),
      ),
    ),
  );
  if (!own.length)
    box.replaceChildren(
      h('small', {}, 'Photos you add are kept here on this computer with their cutout, ready for the next thumbnail.'),
    );
}
const BACKDROPS = 'galata camp medina tokyo fuji dubai storm lamps ferry coffee wood b0 b1 b2 b3'
  .split(' ')
  .filter(id => PICS[id]);
async function applyTemplate(id) {
  await loadMine(id);
  await readySample(id);
  if (startWith(id)) {
    ui();
    fit();
    drawStrip();
  }
}
on('keepTpl', templateDialog);
function deleteTemplate(t) {
  const d = dialog(
    'Delete this template?',
    h(
      'div',
      { class: 'stacked' },
      h('small', { dir: 'auto' }, `“${t.name}” is removed from your templates. Thumbnails you made with it stay.`),
      cmd(
        'Delete template',
        'trash-2',
        async () => {
          d.close();
          await dropTemplate(t.id);
          drawStrip();
        },
        'primary',
      ),
    ),
  );
}
// Draws the cards you can see first. On the website the others wait until you scroll to them, so their photos are not loaded for nothing.
let cardJob = 0,
  moreCards = () => {};
document.addEventListener('scroll', () => moreCards(), { capture: true, passive: true });
addEventListener('resize', () => moreCards());
function drawCards(list, w, slot) {
  const job = ++cardJob,
    todo = [...list],
    near = t => {
      const r = slot(t)?.getBoundingClientRect();
      return r?.width && r.bottom > -300 && r.top < innerHeight + 500 && r.right > -300 && r.left < innerWidth + 500;
    };
  let drawing = false;
  const step = async () => {
    if (job !== cardJob || drawing || !todo.length) return;
    if (busy) return setTimeout(step, 200); // your own photo goes first
    let i = todo.findIndex(near);
    if (i < 0) {
      if (ABOUT.site) return slot(todo[0])?.getBoundingClientRect().width ? 0 : setTimeout(step, 300);
      i = 0;
    }
    const [t] = todo.splice(i, 1);
    drawing = true;
    try {
      if (t.mine) await loadMine(t.id);
      else await readySample(t.id);
      const d = buildTemplate(t.id, full(P, t.id));
      await ready(d.layers);
      if (job !== cardJob) return;
      slot(t)?.replaceChildren(picture(d, d.w > d.h ? w : w * 0.5625));
      if (t.mine) unloadMine(t.id);
    } catch (e) {
      console.error(t.id, e);
    } finally {
      drawing = false;
    }
    setTimeout(step, 0);
  };
  moreCards = step;
  step();
}

// === how it looks at the size people see it
function mini() {
  const d = doc();
  if (!d || view !== 'edit') return;
  const c = $('m1'),
    dpr = Math.min(2, devicePixelRatio || 1),
    W = d.w > d.h ? 168 : 100;
  c.width = W * dpr;
  c.height = ((W * d.h) / d.w) * dpr;
  c.style.width = W + 'px';
  const full_ = mk(d.w / 2, d.h / 2);
  full_.getContext('2d').drawImage($('art'), 0, 0, full_.width, full_.height);
  const g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(full_, 0, 0, c.width, c.height);
  if (d.w > d.h) stamp(c, dpr);
  if (drag) return;
  clearTimeout(mini.t);
  mini.t = setTimeout(() => {
    if (view !== 'edit' || !doc()) return;
    const n = runChecks(doc(), P).filter(r => r.level !== 'ok').length;
    $('quick').textContent = n ? `${n} thing${n > 1 ? 's' : ''} to look at` : 'Nothing to fix';
    $('quick').classList.toggle('good', !n);
  }, 500);
}
on('quick', () => {
  view = 'check';
  show();
});
