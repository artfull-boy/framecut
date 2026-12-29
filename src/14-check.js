// The Check page: measured checks, and the thumbnail inside a YouTube page next to others.
let feed = { where: 'phone', dark: true },
  rivals = [];
function stamp(c, r, text = '12:47') {
  const g = c.getContext('2d'),
    fs = 12 * r;
  g.font = `600 ${fs}px Inter, sans-serif`;
  const w = g.measureText(text).width + 8 * r,
    x = c.width - w - 6 * r,
    y = c.height - 24 * r;
  g.fillStyle = 'rgba(0,0,0,.78)';
  g.beginPath();
  g.roundRect(x, y, w, 18 * r, 4 * r);
  g.fill();
  g.fillStyle = '#fff';
  g.textBaseline = 'middle';
  g.textAlign = 'left';
  g.direction = 'ltr';
  g.fillText(text, x + 4 * r, y + 9.5 * r);
}
function applyFix(r) {
  if (r.fix.act) return r.fix.act();
  r.fix.run();
  touch();
  remember();
  show();
  tell('Fixed. Undo brings it back.');
}
function checkView() {
  const res = [...versionChecks(), ...runChecks(doc(), P)].sort(
      (a, b) => 'bad warn ok'.indexOf(a.level) - 'bad warn ok'.indexOf(b.level),
    ),
    bad = res.filter(r => r.level !== 'ok').length,
    tall = doc().h > doc().w;
  $('check').replaceChildren(
    h(
      'aside',
      {},
      h(
        'section',
        {},
        h('h3', { icon: 'scan-eye' }, bad ? `${bad} thing${bad > 1 ? 's' : ''} to look at` : 'Ready to upload'),
        h(
          'ul',
          { class: 'checks' },
          res.map(r =>
            h(
              'li',
              { class: r.level },
              h('strong', {}, r.title),
              h('small', {}, r.detail),
              r.fix ? btn(r.fix.label, () => applyFix(r)) : null,
            ),
          ),
        ),
      ),
      h(
        'section',
        {},
        h(
          'small',
          {},
          'These are measurements of your picture. No tool can tell you the click rate in advance. Let YouTube show your versions to real viewers for that.',
        ),
      ),
    ),
    h(
      'div',
      { class: 'board' },
      h(
        'nav',
        {},
        tall
          ? null
          : groupBtns(
              [
                ['phone', 'Phone'],
                ['desktop', 'Computer'],
                ['side', 'Suggested'],
                ['tv', 'TV'],
              ],
              feed.where,
              v => {
                feed.where = v;
                checkView();
              },
              'Screen',
            ),
        groupBtns(
          [
            [true, 'Dark'],
            [false, 'Light'],
          ],
          feed.dark,
          v => {
            feed.dark = v;
            checkView();
          },
          'Theme',
        ),
        h('span', { class: 'grow' }),
        cmd('Compare with other channels', 'images', addRivals, '', 'Add screenshots or thumbnails from your niche'),
        rivals.length
          ? h('button', {
              class: 'flat',
              icon: 'x',
              title: 'Remove the other thumbnails',
              'aria-label': 'Remove the other thumbnails',
              onclick: () => {
                rivals = [];
                checkView();
              },
            })
          : null,
        cmd('One second test', 'eye', glanceTest),
      ),
      h('div', { id: 'feed', class: `${tall ? 'shorts' : feed.where} ${feed.dark ? 'dark' : 'light'}` }),
    ),
    h(
      'aside',
      {},
      h(
        'section',
        {},
        h('h3', { icon: 'columns-2' }, 'Your versions'),
        V.map((v, i) =>
          h(
            'div',
            { class: 'scene' + (i === cur ? ' active' : '') },
            h(
              'button',
              {
                'aria-label': `Version ${LETTERS[i]}`,
                onclick: () => {
                  cur = i;
                  checkView();
                },
              },
              picture(v.doc, tall ? 180 : 480),
              h('span', {}, `${LETTERS[i]}  ${templateName(v.layout)}`),
            ),
            V.length > 1 && !tall
              ? h('input', {
                  value: v.title || '',
                  placeholder: filled(v).title || 'Same title',
                  dir: 'auto',
                  'aria-label': `Title for version ${LETTERS[i]}`,
                  title: 'YouTube can pair every thumbnail with its own title',
                  oninput: e => {
                    v.title = e.target.value;
                    rememberSoon();
                    if (i === cur) drawFeed();
                  },
                })
              : null,
            V.length > 1 && !tall
              ? i
                ? h('button', { class: 'flat small', onclick: () => makeDefault(i) }, 'Make this the main one')
                : h('small', {}, 'Main one: also shown in search, on TV and on your channel page.')
              : null,
          ),
        ),
        V.length < 3
          ? [
              h(
                'small',
                {},
                V.length === 1
                  ? 'YouTube takes up to three thumbnails for one video and shows viewers the one that works for them. Give it clearly different ideas.'
                  : 'You can add one more version.',
              ),
              cmd(V.length === 1 ? 'Add two different ideas' : 'Add a different idea', 'sparkles', addIdeas, 'primary'),
              cmd('Copy this version', 'copy', () => {
                copyVersion();
                view = 'edit';
                show();
              }),
              cmd('Pick another template', 'layout-template', () => {
                view = 'start';
                show();
              }),
            ]
          : null,
      ),
      V.length > 1
        ? h(
            'section',
            {},
            h('h3', {}, 'Use them on YouTube'),
            tall
              ? h('small', {}, 'YouTube cannot test covers of Shorts yet. Export them and pick the best one yourself.')
              : [
                  h(
                    'small',
                    {},
                    'In YouTube Studio on a computer, open the video’s details and its thumbnail options. You can run one of these at a time:',
                  ),
                  h(
                    'small',
                    {},
                    h('strong', {}, 'Dynamic thumbnails. '),
                    'Each viewer sees the version YouTube expects them to watch longest. Let it run at least 7 days.',
                  ),
                  h(
                    'small',
                    {},
                    h('strong', {}, 'A/B testing. '),
                    'One winner for everybody, by watch time and not by clicks. It can take up to two weeks.',
                  ),
                  h(
                    'small',
                    {},
                    'Both work on long videos. Shorts, videos made for kids and age-restricted videos are left out.',
                  ),
                ],
            cmd('Export all versions', 'download', exportDialog, 'primary'),
          )
        : h(
            'section',
            {},
            cmd('Export PNG', 'download', () => exportNow(), 'primary'),
          ),
    ),
  );
  drawFeed();
}
// The videos next to yours. They are made here from sample photos: title of the video, photo, small line, big word, look.
const NEAR = [
  ['24 ساعة ف بروكسيل', 'nplace', '24 ساعة ف', 'بروكسيل', 'vlog'],
  ['Street food nobody talks about', 'nspice', 'STREET FOOD', 'UNDER 1€', 'outlined'],
  ['نعسنا ليلة ف وسط الصحراء', 'ndunes', 'ليلة ف', 'الصحراء', 'stacked'],
  ['Rome at five in the morning', 'nrome', '', '', 'vlog'],
  ['Is Santorini worth it?', 'noia', 'IS IT', 'WORTH IT?', 'yellow'],
  ['نهار كامل ف كازا', 'ncasa', 'نهار ف', 'كازا', 'block'],
  ['My biggest travel mistake', 'ncamel', 'MY BIGGEST', 'MISTAKE', 'sticker'],
];
const nearDone = new Map();
function nearThumb(i, tall) {
  const [, shot, a, b, look] = NEAR[i % NEAR.length],
    key = shot + tall;
  if (!nearDone.has(key)) {
    const d = buildTemplate('vlog', {
      ...newProject({ fmt: tall ? 'tall' : 'wide' }),
      ...{ shot, me: null, place: shot, thing: shot, a, b, ep: '', emoji: '', look: { look } },
    });
    nearDone.set(key, picture(d, tall ? 400 : 800));
  }
  return nearDone.get(key);
}
function drawFeed() {
  const f = $('feed');
  if (!f) return;
  const late = NEAR.filter(n => !pic(n[1]));
  if (late.length) return Promise.all(late.map(n => shipped(n[1]))).then(drawFeed, () => {}); // photos only this page needs
  const d = doc(),
    tall = d.h > d.w,
    r = Math.min(2, devicePixelRatio || 1),
    W = tall ? 200 : { phone: 360, desktop: 310, side: 168, tv: 400 }[feed.where],
    n = tall ? 4 : { phone: 3, desktop: 6, side: 8, tv: 6 }[feed.where],
    at = tall ? 1 : { phone: 1, desktop: 1, side: 2, tv: 1 }[feed.where],
    F = filled(),
    big = picture(d, tall ? 720 : 1280);
  let k = 0;
  const items = [];
  for (let i = 0; i < n; i++) {
    const c = h('canvas', { width: W * r, height: Math.round(W * (tall ? 16 / 9 : 9 / 16) * r), style: { width: W + 'px' } }),
      mine = i === at,
      g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    if (mine) {
      const mid = mk(big.width / 2, big.height / 2);
      const q = mid.getContext('2d');
      q.imageSmoothingQuality = 'high';
      q.drawImage(big, 0, 0, mid.width, mid.height);
      g.drawImage(c.width > mid.width ? big : mid, 0, 0, c.width, c.height);
    } else {
      const rv = rivals[k++] || nearThumb(i, tall),
        s = Math.max(c.width / rv.width, c.height / rv.height);
      g.drawImage(rv, (c.width - rv.width * s) / 2, (c.height - rv.height * s) / 2, rv.width * s, rv.height * s);
    }
    if (!tall) stamp(c, r, mine ? '12:47' : ['8:03', '21:15', '14:30', '6:48', '10:22', '17:09', '33:41', '9:55'][i]);
    const av = h('canvas', { width: 72, height: 72, class: 'av' }),
      q = av.getContext('2d'),
      a = pic(F.me);
    q.fillStyle = '#c1fa65';
    q.fillRect(0, 0, 72, 72);
    if (!mine) drawThumb(q, NEAR[(i + 3) % NEAR.length][1], '', 72, 72);
    if (mine && a) {
      const z = faceOf(F.me, a.mask),
        s = 72 / (z.h * a.h * 1.7);
      q.drawImage(levelOf(F.me, a.mask, 420), 36 - (z.x + z.w / 2) * a.w * s, 34 - (z.y + z.h / 2) * a.h * s, a.w * s, a.h * s);
    }
    items.push(
      h(
        'div',
        { class: 'item' + (mine ? ' mine' : '') },
        c,
        h(
          'div',
          { class: 'meta' },
          av,
          h(
            'div',
            {},
            h(
              'div',
              { class: 'vt', dir: 'auto' },
              mine ? ver().title?.trim() || F.title || 'Your video title goes here' : NEAR[i % NEAR.length][0],
            ),
            h('div', { class: 'vs' }, mine ? 'Your channel, 2 hours ago' : 'Another channel, 1 day ago'),
          ),
        ),
      ),
    );
  }
  f.replaceChildren(...items);
}
async function addRivals() {
  const fs = await pickFile('image/*', true);
  for (const f of fs) {
    const c = await canvasFrom(f, 1280).catch(() => null);
    if (c) rivals.push(c);
  }
  if (fs.length) {
    rivals = rivals.slice(-7);
    checkView();
  }
}
function glanceTest() {
  const c = picture(doc(), doc().w > doc().h ? 720 : 400),
    box = h('div', { class: 'glance' }),
    d = dialog('One second test', box, { cls: 'wide' });
  c.style.width = doc().w > doc().h ? '360px' : '200px';
  const run = () => {
    box.replaceChildren(h('strong', {}, 'Look here'));
    setTimeout(() => {
      box.replaceChildren(c);
      setTimeout(
        () =>
          box.replaceChildren(
            h('strong', {}, 'What was the video about?'),
            h(
              'small',
              {},
              'Say it out loud in one sentence. If you cannot, a stranger cannot either: take something away or make the main thing bigger.',
            ),
            h(
              'div',
              { class: 'row' },
              btn('Show it again', run),
              btn('It was clear', () => d.close(), { class: 'primary' }),
            ),
          ),
        900,
      );
    }, 1100);
  };
  run();
}
