// The Templates page: your photos on the left, every template filled in the middle, the words and your look on the right.
const thumbUrl = id => {
  const a = pic(id);
  if (!a) return '';
  const key = `${a.mask || ''}|${a.rev || 0}`;
  if (a.tkey !== key) {
    const c = mk(396, 224);
    drawThumb(c.getContext('2d'), id, a.mask, 396, 224);
    a.turl = c.toDataURL('image/jpeg', 0.85);
    a.tkey = key;
  }
  return a.turl;
};
function slotBox(k, title, hint) {
  const own = P[k],
    id = own || full(P)[k],
    a = pic(id),
    take = async f => {
      const n = f && (await readPhoto(f));
      if (n) await fillSlot(k, n);
    },
    choose_ = async () => take((await pickFile('image/*,video/*'))[0]);
  const box = h(
    'div',
    { class: 'slot' + (own ? ' own' : '') },
    h(
      'button',
      { class: 'drop', onclick: choose_, 'aria-label': (own ? 'Replace: ' : 'Add: ') + title },
      h('img', { src: k === 'me' || k === 'thing' ? thumbUrl(id) : thumbPlain(id), alt: '' }),
      own || !isShipped(id) ? null : h('em', {}, 'Sample'),
    ),
    h(
      'div',
      { class: 'row' },
      h('strong', { class: 'grow' }, title),
      own
        ? h('button', {
            class: 'flat',
            icon: 'x',
            title: 'Remove and show the sample again',
            'aria-label': 'Remove ' + title,
            onclick: () => {
              const was = fills();
              P[k] = null;
              seeTitle();
              swapFilled(was);
              rebuild();
              remember();
              show();
            },
          })
        : null,
    ),
    h(
      'small',
      {},
      own ? `${a.w} × ${a.h}${a.w < 1200 && k !== 'thing' ? '. Small, use the original file if you can' : ''}` : hint,
    ),
    own && P.me && (k === 'shot' || (k === 'me' && !P.shot && !P.place))
      ? h(
          'label',
          { class: 'tick', title: 'Only you are cut out of the picture, and another place goes behind you' },
          'It has a title on it',
          h('input', {
            type: 'checkbox',
            checked: !!P.written,
            onchange: e => {
              const was = fills();
              P.written = e.target.checked;
              swapFilled(was);
              rebuild();
              remember();
              show();
            },
          }),
        )
      : null,
    h(
      'div',
      { class: 'row links' },
      cmd(own ? 'Replace' : 'Add yours', 'upload', choose_),
      own && k !== 'shot' && k !== 'place'
        ? cmd(a.mask ? 'Fix cutout' : 'Cut it out', 'scissors', () => refineDialog(id, a.mask ? 'keep' : 'box'))
        : null,
      k === 'place' && !own ? cmd('No photo?', 'wand-sparkles', promptDialog) : null,
      k === 'shot' && !own
        ? cmd(
            'From a video',
            'clapperboard',
            async () => take((await pickFile('video/*'))[0]),
            '',
            'Finds sharp frames with a clear face',
          )
        : null,
    ),
  );
  box.ondragover = e => {
    e.preventDefault();
    e.stopPropagation();
    box.classList.add('over');
  };
  box.ondragleave = () => box.classList.remove('over');
  box.ondrop = e => {
    e.preventDefault();
    e.stopPropagation();
    box.classList.remove('over');
    take(e.dataTransfer.files[0]);
  };
  return box;
}
const thumbPlain = id => {
  const a = pic(id);
  if (!a) return '';
  if (!a.plain) {
    const c = mk(396, 224);
    drawThumb(c.getContext('2d'), id, '', 396, 224);
    a.plain = c.toDataURL('image/jpeg', 0.85);
  }
  return a.plain;
};
let drawLooks = () => {};
function startView() {
  const old = $('start').querySelector('aside'),
    top = [...$('start').querySelectorAll('aside,.board')].map(e => e.scrollTop),
    F = full(P),
    set = (k, v) => {
      P.look = { ...P.look, [k]: v };
      localStorage.setItem('fc5-look', JSON.stringify(P.look));
      rebuild();
      remember();
      show();
    },
    L = { ...LOOK0, ...P.look };
  const word = (k, label, ph, note) => {
    const i = h('input', {
      value: P[k] || '',
      placeholder: ph || '',
      dir: 'auto',
      'aria-label': label,
      id: 'w-' + k,
      oninput: e => {
        if (k === 'title') P.title = e.target.value;
        else setWords(k, e.target.value);
        cardsSoon();
        rememberSoon();
      },
    });
    return h('label', { class: 'fld' }, label, i, note ? h('small', {}, note) : null);
  };
  const own = (P.a || P.b).trim(),
    country = (k, label, none) =>
      h(
        'select',
        {
          'aria-label': label,
          onchange: e => {
            P[k] = e.target.value;
            if (k === 'country') P.names = null;
            rebuild();
            remember();
            show();
          },
        },
        h('option', { value: '' }, none),
        COUNTRIES.map(([c, n]) => h('option', { value: c, selected: c === P[k] }, n)),
      );
  // The small samples of each look follow the words while you type.
  const styles_ = h('div', { class: 'styles' });
  drawLooks = () => {
    const { a, b } = full(P);
    styles_.replaceChildren(
      ...lookList()
        .filter(([k]) => k !== 'glow' && k !== 'soft')
        .map(([k, q]) =>
          h(
            'button',
            {
              class: 'style' + (L.look === k ? ' active' : ''),
              title: q.name,
              'aria-label': q.name,
              'aria-pressed': String(L.look === k),
              onclick: () => set('look', k),
            },
            styleTile(k, { a, b }),
          ),
        ),
    );
  };
  drawLooks();
  $('start').replaceChildren(
    h(
      'aside',
      {},
      h(
        'section',
        {},
        h('h3', { icon: 'image' }, 'Your photos'),
        h(
          'small',
          {},
          'The templates are filled with sample people who do not exist. Add your own photos and they take the place of the samples.',
        ),
        h(
          'div',
          { class: 'slots' },
          slotBox('shot', 'Your photo', 'You in the place. Fills the whole picture'),
          slotBox('me', 'You, cut out', 'Chest up. The background is removed for you'),
          slotBox('place', 'The place', 'Where the story happens'),
          slotBox('thing', 'Second photo', 'A dish, an object or a second place'),
        ),
        h('button', { class: 'flat small', onclick: creditsDialog }, 'Photo credits'),
        h(
          'small',
          { class: 'by' },
          'Made by ',
          h('a', { href: 'https://iliasrais.com/', target: '_blank', rel: 'noopener' }, 'Ilias Rais'),
        ),
      ),
    ),
    h(
      'div',
      { class: 'board' },
      h(
        'nav',
        {},
        groupBtns(
          [
            ['wide', 'Video 16:9'],
            ['tall', 'Short 9:16'],
          ],
          P.fmt,
          v => {
            if (v === P.fmt) return;
            if (V.some(x => x.touched) && !confirmFmt(v)) return;
            setFmt(v);
          },
          'Format',
        ),
        groupBtns(
          [
            [null, 'Best side'],
            ['left', 'Me left'],
            ['right', 'Me right'],
          ],
          P.side,
          v => {
            P.side = v;
            rebuild();
            remember();
            show();
          },
          'Which side you stand on',
        ),
        groupBtns(
          GROUPS,
          kindOf,
          v => {
            kindOf = v;
            show();
          },
          'Kind of video',
          'kinds',
        ),
        h('span', { class: 'grow' }),
        h('small', { id: 'picked' }),
        V.length
          ? cmd(
              V.length > 1 ? `Edit these ${V.length}` : 'Keep editing',
              'pencil',
              () => {
                view = 'edit';
                show();
              },
              'primary',
            )
          : null,
      ),
      h('div', { id: 'cards', class: P.fmt }),
    ),
    h(
      'aside',
      {},
      h(
        'section',
        {},
        h('h3', { icon: 'type' }, 'What it says'),
        word('a', 'Small line', SAMPLE.a),
        word('b', 'Big word', SAMPLE.b),
        word('ep', 'Episode tag', own ? '' : SAMPLE.ep),
        word('number', 'Number or price', SAMPLE.number, 'A day, a price, stars, or two with vs in between'),
        word('title', 'Video title', F.title || SAMPLE.title, 'Shown under the thumbnail in the preview'),
      ),
      h(
        'section',
        {},
        h(
          'div',
          { class: 'row' },
          h('span', { class: 'lbl grow' }, 'Emoji'),
          h(
            'button',
            { class: 'emoji1', title: 'Change emoji', 'aria-label': 'Change emoji', onclick: () => emojiFor() },
            P.emoji ? h('img', { src: emojiSrc(P.emoji), alt: P.emoji }) : 'None',
          ),
          P.emoji
            ? h('button', {
                class: 'flat',
                icon: 'x',
                title: 'No emoji',
                'aria-label': 'No emoji',
                onclick: () => {
                  P.emoji = '';
                  rebuild();
                  remember();
                  show();
                },
              })
            : null,
        ),
        h('label', { class: 'fld' }, 'Country', country('country', 'Country', own ? 'None' : 'Sample')),
        h(
          'label',
          { class: 'fld' },
          'Coming from, or second country',
          country('from', 'Second country', 'Sample'),
          h('small', {}, 'For “The journey” and “Two countries”'),
        ),
        cmd('Choose the map area', 'map', () => mapDialog(null)),
      ),
      h(
        'section',
        {},
        h('h3', { icon: 'palette' }, 'Your look'),
        h('small', {}, 'Used by every template and kept for your next videos.'),
        styles_,
        h(
          'div',
          { class: 'row' },
          h(
            'label',
            { class: 'col' },
            'Text',
            h('input', {
              type: 'color',
              value: L.color,
              'aria-label': 'Text color',
              onchange: e => set('color', e.target.value),
            }),
          ),
          h(
            'label',
            { class: 'col' },
            'Accent',
            h('input', {
              type: 'color',
              value: L.gold,
              'aria-label': 'Accent color',
              onchange: e => set('gold', e.target.value),
            }),
          ),
        ),
        h(
          'label',
          { class: 'tick' },
          'White line around me',
          h('input', { type: 'checkbox', checked: L.line, onchange: e => set('line', e.target.checked) }),
        ),
      ),
    ),
  );
  if (old) [...$('start').querySelectorAll('aside,.board')].forEach((e, i) => (e.scrollTop = top[i] || 0));
  cards();
}
const confirmFmt = v => {
  const d = dialog(
    'Change the format?',
    h(
      'div',
      { class: 'stacked' },
      h(
        'small',
        {},
        `Your ${V.length > 1 ? V.length + ' versions are' : 'thumbnail is'} built again as ${v === 'tall' ? 'a tall Shorts cover' : 'a wide video thumbnail'} from its template. Changes you made by hand are lost, but Undo brings them back.`,
      ),
      cmd(
        'Change the format',
        'check',
        () => {
          d.close();
          setFmt(v);
        },
        'primary',
      ),
    ),
  );
  return false;
};
function setFmt(v) {
  P.fmt = v;
  for (const x of V) {
    x.touched = false;
    if (!tplOf(x.layout) || tplOf(x.layout).mine) Object.assign(x, { layout: 'blank', doc: { ...sizeFor(v), layers: [] } });
  }
  rebuild();
  remember();
  show();
}
function emojiFor() {
  const old = P.emoji;
  emojiPicker(null, e => {
    P.emoji = e;
    if (P.copy?.emoji) P.copy = { ...P.copy, emoji: { ...P.copy.emoji, e: '' } };
    for (const v of V) if (v.touched) for (const q of v.doc.layers) if (q.kind === 'emoji' && q.a === old) q.a = e;
    rebuild();
    remember();
    show();
  });
}
let kindOf = ''; // which kind of templates the page shows
let cardT = 0;
const cardsSoon = () => {
  clearTimeout(cardT);
  cardT = setTimeout(() => {
    cards();
    drawLooks();
  }, 220);
};
function cards() {
  const box = $('cards');
  if (!box || view !== 'start') return;
  const all = [
      ...(P.copy && !kindOf ? [COPY] : []),
      ...(kindOf ? [] : mineFor(P.fmt)),
      ...TEMPLATES.filter(t => !kindOf || t.group === kindOf),
    ],
    names = all.map(t => t.id).join();
  const tall = P.fmt === 'tall',
    ratio = tall ? '9/16' : '16/9';
  $('picked').textContent = V.length > 1 ? `${V.length} versions for YouTube` : '';
  if (box.dataset.names !== names || box.dataset.fmt !== P.fmt) {
    box.dataset.names = names;
    box.dataset.fmt = P.fmt;
    box.replaceChildren(
      h(
        'figure',
        {},
        h('button', { class: 'card blank', style: { aspectRatio: ratio }, icon: 'plus', onclick: () => open_('blank') }),
        h(
          'figcaption',
          {},
          h('strong', {}, 'Blank canvas'),
          h('small', {}, 'Start from scratch with your own photo, text and emoji.'),
        ),
      ),
      h(
        'figure',
        {},
        h('button', { class: 'card blank', style: { aspectRatio: ratio }, icon: 'scan-search', onclick: copyDialog }),
        h(
          'figcaption',
          {},
          h('strong', {}, 'Copy a layout'),
          h('small', {}, 'Show a thumbnail you like. Framecut builds the same arrangement with your photo and words.'),
        ),
      ),
      ...all.map(t =>
        h(
          'figure',
          { 'data-id': t.id },
          h('button', {
            class: 'card',
            style: { aspectRatio: ratio },
            'aria-label': `Edit ${t.name}`,
            onclick: () => open_(t.id),
          }),
          h('button', { class: 'pick', onclick: () => mark(t.id) }),
          h(
            'figcaption',
            {},
            h('strong', { dir: 'auto' }, t.name),
            h(
              'small',
              {},
              t.why,
              t.mine ? h('button', { class: 'link', onclick: e => forget(t, e.currentTarget) }, 'Delete') : null,
            ),
          ),
        ),
      ),
    );
  }
  for (const f of box.querySelectorAll('figure[data-id]')) {
    const i = V.findIndex(v => v.layout === f.dataset.id),
      b = f.querySelector('.pick');
    f.classList.toggle('on', i >= 0);
    b.textContent = i >= 0 ? `Version ${LETTERS[i]}` : 'Add as a version';
    b.classList.toggle('active', i >= 0);
    b.title = i >= 0 ? 'Remove this version' : 'YouTube takes up to three thumbnails for one video';
    b.setAttribute('aria-pressed', String(i >= 0));
  }
  drawCards(all, 640, t => box.querySelector(`[data-id="${t.id}"] .card`));
}
async function mark(id) {
  await loadMine(id);
  await readySample(id);
  const i = V.findIndex(v => v.layout === id);
  if (i >= 0) {
    if (V[i].touched) tell('Removed. Undo brings your changes back.');
    V.splice(i, 1);
    cur = Math.min(cur, Math.max(0, V.length - 1));
  } else if (!startWith(id, true)) return;
  remember();
  show();
}
async function forget(t, b) {
  if (!b.dataset.sure) {
    b.dataset.sure = 1;
    b.textContent = 'Click again to delete';
    return;
  }
  await dropTemplate(t.id);
  view === 'start' ? cards() : drawStrip();
  tell('Template deleted.');
}
async function open_(id) {
  await loadMine(id);
  await readySample(id);
  const i = V.findIndex(v => v.layout === id);
  if (i >= 0) {
    cur = i;
    sel = role('title')?.id || null;
  } else if (!startWith(id)) return;
  view = 'edit';
  show();
}
