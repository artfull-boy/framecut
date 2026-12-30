// Checks the finished website in dist/site over a small local server: npm run build:site && npm run test:site
// Words: chromium, firefox or webkit, and verbose.
import fs from 'node:fs';
import http from 'node:http';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import * as playwright from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url)),
  dir = root + 'dist/site/',
  HOST = 'https://www.framecut.art',
  words = process.argv.slice(2),
  browserName = words.find(w => ['chromium', 'firefox', 'webkit'].includes(w)) || 'chromium',
  TYPES = {
    html: 'text/html; charset=utf-8',
    js: 'text/javascript',
    json: 'application/json',
    svg: 'image/svg+xml',
    webp: 'image/webp',
    jpg: 'image/jpeg',
    png: 'image/png',
    woff2: 'font/woff2',
    xml: 'application/xml',
    txt: 'text/plain',
    webmanifest: 'application/manifest+json',
  };
if (!fs.existsSync(dir + 'index.html')) throw Error('Build first: npm run build:site');

let checks = 0;
const failed = [],
  ok = (label, value, note = '') => {
    checks++;
    if (!value) {
      failed.push(label);
      console.log(`  FAIL ${label}`, note);
    } else if (words.includes('verbose')) console.log(`  ok   ${label}`);
  };
const has = path =>
  fs.existsSync(
    dir +
      decodeURI(path.split(/[?#]/)[0])
        .slice(1)
        .replace(/\/$|^$/, '$&index.html'),
  );

// Stands in for the two scripts of Vercel, the visitor counter and Speed Insights: they report the address the way the real ones do
const counted = [],
  timed = [],
  COUNT = (queue, to) =>
    `{let f=e=>e;for(const [k,v] of window.${queue}||[])if(k==='beforeSend')f=v;fetch('/_vercel/${to}',{method:'POST',body:f({url:location.href}).url})}`;

let sent = 0; // bytes over the wire, packed the way a real server does it
// How long the browser may keep a file, by the same rules as on the real website
const RULES = JSON.parse(fs.readFileSync(root + 'vercel.json', 'utf8')).headers.map(r => [
    new RegExp('^' + r.source + '$'),
    r.headers.find(h => h.key === 'Cache-Control')?.value,
  ]),
  keep = path => RULES.filter(([re, v]) => v && re.test(path)).at(-1)?.[1] || 'no-cache';
const server = http.createServer((req, res) => {
  const path = req.url.split('?')[0];
  for (const [name, queue, to, list] of [
    ['insights', 'vaq', 'insights/view', counted],
    ['speed-insights', 'siq', 'speed-insights/vitals', timed],
  ]) {
    if (path === `/_vercel/${name}/script.js`)
      return res.writeHead(200, { 'content-type': 'text/javascript' }).end(COUNT(queue, to));
    if (path === '/_vercel/' + to) {
      req.on('data', d => list.push(String(d)));
      return res.writeHead(200).end();
    }
  }
  const file = dir + path.slice(1) + (path.endsWith('/') ? 'index.html' : '');
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) return res.writeHead(404).end();
  const type = TYPES[file.split('.').pop()] || 'application/octet-stream',
    text = /text|json|xml|svg|javascript/.test(type),
    body = text ? zlib.gzipSync(fs.readFileSync(file)) : fs.readFileSync(file);
  sent += body.length;
  res
    .writeHead(200, { 'content-type': type, 'cache-control': keep(path), ...(text ? { 'content-encoding': 'gzip' } : {}) })
    .end(body);
});
await new Promise(r => server.listen(0, r));
const base = `http://localhost:${server.address().port}`;

// === what search engines read, without a browser
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1],
  all = (html, re) => [...html.matchAll(re)].map(m => m[0]),
  html = path => fs.readFileSync(dir + path.slice(1) + 'index.html', 'utf8'),
  map = fs.readFileSync(dir + 'sitemap.xml', 'utf8'),
  pages = all(map, /<loc>[^<]*/g).map(l => l.replace('<loc>' + HOST, ''));
ok('the site map lists 33 pages and the editor', pages.length === 34 && pages.includes('/app/'), pages.join(' '));
ok('robots.txt names the site map', fs.readFileSync(dir + 'robots.txt', 'utf8').includes(`Sitemap: ${HOST}/sitemap.xml`));
for (const u of all(map, /<image:loc>[^<]*/g))
  ok(`a picture in the site map exists: ${u}`, has(u.replace('<image:loc>' + HOST, '')));
const seen = { title: new Set(), description: new Set() };
for (const path of pages) {
  const h = html(path),
    head = h.split('</head>')[0],
    title = head.match(/<title>([^<]*)/)[1],
    meta = name => head.match(new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`))?.[1] || '',
    link = (rel, more = '') => all(head, /<link [^>]*>/g).filter(l => attr(l, 'rel') === rel && l.includes(more));
  ok(`${path} title fits a search result`, title.length > 20 && title.length <= 65, `${title.length} ${title}`);
  ok(
    `${path} description fits a search result`,
    meta('description').length > 70 && meta('description').length <= 165,
    meta('description').length,
  );
  for (const [k, v] of [
    ['title', title],
    ['description', meta('description')],
  ]) {
    ok(`${path} has its own ${k}`, !seen[k].has(v));
    seen[k].add(v);
  }
  ok(`${path} names its own address`, link('canonical').length === 1 && attr(link('canonical')[0], 'href') === HOST + path);
  ok(
    `${path} has a share picture`,
    has(meta('og:image').replace(HOST, '')) && meta('og:image').startsWith(HOST) && meta('og:image:alt'),
  );
  const icons = link('icon').map(l => attr(l, 'href'));
  ok(
    `${path} has an icon for Google and for the browser`,
    ['/favicon.ico', '/favicon-96.png'].every(i => icons.includes(i) && has(i)) && link('apple-touch-icon').length === 1,
    icons.join(' '),
  );
  ok(
    `${path} has no long dashes`,
    !/[\u2013\u2014]|--/.test(
      head.replace(/<style[^]*<\/style>/, '') + h.split('<body')[1].replace(/<(style|script)[^]*?<\/\1>|<[^>]*>/g, ''),
    ),
  );
  if (path === '/app/') continue;
  const tongues = link('alternate', 'hreflang').map(l => [attr(l, 'hreflang'), attr(l, 'href')]);
  ok(`${path} names its languages`, tongues.map(t => t[0]).join() === 'en,ar,fr,x-default');
  for (const [, to] of tongues)
    ok(`${path} and ${to} name each other`, html(to.replace(HOST, '')).includes(`href="${HOST}${path}"`));
  ok(
    `${path} is marked with its language`,
    h.includes(
      { ar: '<html lang="ar" dir="rtl">', fr: '<html lang="fr" dir="ltr">' }[path.split('/')[1]] || '<html lang="en" dir="ltr">',
    ),
  );
  ok(`${path} credits the maker`, /href="https:\/\/iliasrais\.com\/(fr\/)?"/.test(h));
  ok(`${path} has one main heading`, all(h, /<h1[ >]/g).length === 1);
  ok(`${path} is light`, h.length < 80000, h.length);
  const facts = JSON.parse(h.match(/<script type="application\/ld\+json">([^]*?)<\/script>/)[1]);
  ok(
    `${path} makes no claims about ratings`,
    facts['@graph'].length > 1 && !/aggregateRating|"review/i.test(JSON.stringify(facts)),
  );
  for (const i of all(h, /<img [^>]*>/g))
    ok(
      `${path} picture ${attr(i, 'src')}`,
      has(attr(i, 'src')) && attr(i, 'alt') !== undefined && attr(i, 'width') && attr(i, 'height'),
    );
  for (const a of all(h, /<a [^>]*>/g)) {
    const to = attr(a, 'href');
    if (to.startsWith('/')) ok(`${path} link ${to}`, has(to));
    else ok(`${path} link ${to}`, to.startsWith('https://') || (to.startsWith('#') && h.includes(`id="${to.slice(1)}"`)));
  }
}

const designs = ['07-templates.js', '07b-more-templates.js'].flatMap(f =>
    [...fs.readFileSync(root + 'src/' + f, 'utf8').matchAll(/^ {4}id: '(\w+)',/gm)].map(m => m[1]),
  ),
  offered = path => all(html(path), /href="\/app\/#[^"]*t=\w+/g).map(l => l.split('t=')[1]);
for (const path of ['', '/ar', '/fr'].map(l => l + '/youtube-thumbnail-templates/'))
  ok(
    `${path} opens every template`,
    designs.length === 32 && designs.every(id => offered(path).includes(id)),
    offered(path).join(' '),
  );
for (const path of ['', '/ar', '/fr'].map(l => l + '/shorts-thumbnail-maker/'))
  ok(`${path} opens real templates`, offered(path).length === 8 && offered(path).every(id => designs.includes(id)));

// === in a browser
const browser = await playwright[browserName].launch({
    executablePath: process.env.CHROME || undefined,
    args: process.env.CHROME ? ['--no-sandbox'] : [],
  }),
  context = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true }),
  page = await context.newPage(),
  problems = [],
  away = [];
page.on('pageerror', e => problems.push(e.message));
page.on('console', m => m.type() === 'error' && problems.push(m.text().slice(0, 200)));
page.on('request', r => /^https?:/.test(r.url()) && !r.url().startsWith(base) && away.push(r.url()));

for (const [width, name] of [
  [1440, 'computer'],
  [360, 'small phone'],
]) {
  await page.setViewportSize({ width, height: 800 });
  for (const path of pages.filter(p => p !== '/app/')) {
    await page.goto(base + path, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    ok(`${path} fits a ${name}`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    // Pictures further down are left out: the browser decides when it loads them
    const kb = await page.evaluate(() => {
      const later = new Set([...document.querySelectorAll('img[loading=lazy]')].map(i => i.currentSrc || i.src));
      return [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')]
        .filter(r => !later.has(r.name))
        .reduce((n, r) => n + r.encodedBodySize / 1024, 0);
    });
    ok(`${path} opens fast on a ${name}`, kb > 20 && kb < (path.includes('fonts') ? 600 : 350), `${Math.round(kb)} KB`);
  }
}
await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(base + '/');
await page.fill('[name=a]', 'TWO NIGHTS IN');
await page.fill('[name=b]', 'VENICE AND ROME');
await page.waitForTimeout(200);
const word = await page.evaluate(() => {
  const w = document.querySelector('.words .b');
  return { text: w.textContent, fits: w.offsetWidth <= w.parentNode.clientWidth + 2 };
});
ok(
  'the thumbnail on the home page follows the typing, and long words fit',
  word.text === 'VENICE AND ROME' && word.fits,
  JSON.stringify(word),
);

await page.goto(base + '/youtube-thumbnail-preview/');
await page.fill('[name=title]', 'Two nights in Venice');
await page.setInputFiles('.drop input', root + 'site/img/en/framecut-home.jpg');
await page.waitForFunction(() => document.querySelector('.own img').src.startsWith('blob:'));
await page.click('[data-theme=light]:not(.feed)');
for (const [screen, wide] of [
  ['phone', 360],
  ['desktop', 310],
  ['side', 168],
  ['tv', 400],
]) {
  await page.click(`[data-screen=${screen}]:not(.feed)`);
  const own = await page.evaluate(() => ({
    w: Math.round(document.querySelector('.own .frame').getBoundingClientRect().width),
    all: document.querySelectorAll('.video').length,
    name: document.querySelector('.own .name').textContent,
    theme: document.querySelector('.feed').dataset.theme,
  }));
  ok(
    `the preview shows the picture on: ${screen}`,
    own.w === wide && own.all > 2 && own.name === 'Two nights in Venice' && own.theme === 'light',
    JSON.stringify(own),
  );
}
const said = await page.textContent('.verdict');
ok('the preview says what is wrong with a file', said.includes('1200 × 630') && said.includes('not 16:9'), said);

// the resizer: every size and file type, and the picture can be moved under the frame
await page.goto(base + '/youtube-thumbnail-resizer/');
await page.setInputFiles('.drop input', root + 'sample/vlogger.jpg');
const saved = async () => {
  await page.waitForFunction(() => document.querySelector('.save[href^=blob]:not([aria-disabled])'), null, { timeout: 60000 });
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.save')]),
    file = fs.readFileSync(await d.path());
  return {
    name: d.suggestedFilename(),
    mb: file.length / 1e6,
    size: await page.evaluate(async () => {
      const i = new Image();
      i.src = document.querySelector('.save').href;
      await i.decode();
      return i.naturalWidth + 'x' + i.naturalHeight;
    }),
    sum: zlib.crc32(file),
  };
};
for (const [size, file, end] of [
  ['1280x720', 'jpg', 'jpg'],
  ['3840x2160', 'small', 'jpg'],
  ['1080x1920', 'png', 'png'],
]) {
  await page.click(`[data-size="${size}"]`);
  await page.click(`[data-file=${file}]`);
  const got = await saved();
  ok(
    `the resizer saves ${size} as ${file}`,
    got.size === size && got.name === `vlogger-${size}.${end}` && (file !== 'small' || got.mb < 2),
    JSON.stringify(got),
  );
}
const before = (await saved()).sum;
await page.focus('.cut canvas');
for (let i = 0; i < 9; i++) await page.keyboard.press('ArrowRight');
ok('the arrow keys move the picture under the frame', (await saved()).sum !== before);
await page.click('[data-fit=all]');
ok('the resizer can show the whole picture', (await saved()).size === '1080x1920');

// the backgrounds: another kind, color and size, saved as a file, and then taken into the editor
await page.goto(base + '/youtube-thumbnail-backgrounds/');
const look = () =>
  page.evaluate(
    () =>
      document.querySelector('.cut canvas').toDataURL().length + document.querySelector('.cut canvas').getAttribute('aria-label'),
  );
const looks = [await look()];
for (const click of ['[data-style=chart]', '[data-color=red]', '[data-spot=left]', '.another']) {
  await page.click(click);
  looks.push(await look());
}
ok('kind, color, side and arrangement change the background', new Set(looks).size === looks.length, looks.join(' | '));
for (const [size, type] of [
  ['2160x3840', 'png'],
  ['3840x2160', 'jpg'],
]) {
  await page.click(`[data-size="${size}"]`);
  await page.click(`[data-file=${type}]`);
  const [d] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.click('.save')]);
  ok(
    `a background is saved as ${size} ${type}`,
    d.suggestedFilename() === `youtube-thumbnail-background-chart-red-${size}.${type}` && fs.statSync(await d.path()).size > 3e5,
    d.suggestedFilename(),
  );
}
await page.click('.use-it');
await page.waitForSelector('body[data-ready]', { timeout: 60000 });
ok(
  'the background waits in the editor, as the place',
  (await page.locator('#start .slot').nth(2).getAttribute('class')).includes('own') &&
    !(await page.evaluate(() => caches.has('framecut-handed'))),
);

sent = 0;
await page.goto(base + '/');
await page.fill('[name=a]', 'TWO NIGHTS IN');
await page.fill('[name=b]', 'VENICE AND ROME');
await page.click('.try .go');
await page.waitForSelector('body[data-ready]', { timeout: 60000 });
await page.waitForLoadState('networkidle');
await page.waitForTimeout(3000); // the last sample photos
ok('the first visit to the editor stays under 5 MB', sent < 5e6, `${(sent / 1048576).toFixed(1)} MB`);
ok('the address is clean again', new URL(page.url()).hash === '' && new URL(page.url()).pathname === '/app/');
const typed = await page.evaluate(() =>
  [...document.querySelectorAll('#start input, #start textarea')].map(i => i.value).join('|'),
);
ok('the words from the home page are in the editor', typed.includes('TWO NIGHTS IN') && typed.includes('VENICE AND ROME'), typed);

for (const [what, list] of [
  ['visits are counted', counted],
  ['loading times are measured', timed],
]) {
  ok(what, list.includes(base + '/') && list.includes(base + '/app/'), list.join(' '));
  ok(`${what}, without the typed words`, !list.some(u => /#|NIGHTS|VENICE/.test(u)), list.join(' '));
}

for (const [path, word] of [
  ['/youtube-thumbnail-templates/', 'ISTANBUL'],
  ['/fr/youtube-thumbnail-templates/', 'PREMIER JOUR'],
  ['/ar/shorts-thumbnail-maker/', 'إسطنبول'],
]) {
  await page.goto(base + path);
  await page.locator('a[href*="t=map"]').first().click();
  await page.waitForSelector('body[data-ready]', { timeout: 60000 });
  await page.waitForTimeout(1000);
  const layers = await page.textContent('body');
  ok(`the sample speaks the language of ${path}`, layers.includes(word), word);
}
ok(
  'a link from the website opens its template, ready to edit',
  await page.evaluate(
    () => document.body.dataset.view === 'edit' && document.body.innerText.includes('720 × 1280') && location.hash === '',
  ),
  await page.evaluate(() => document.body.dataset.view + ' ' + location.hash),
);
await page.goto(base + '/copy-thumbnail-layout/');
await page.locator('a.go[href="/app/#do=copy"]').first().click();
await page.waitForSelector('body[data-ready]', { timeout: 60000 });
ok(
  'a link from the website opens Copy a layout',
  (await page.locator('dialog[open] .copy .zone').count()) === 1 && new URL(page.url()).hash === '',
);
await page.goto(base + '/');
await page.goto(base + '/app/#a=ONE&b=TWO');
await page.waitForSelector('body[data-ready]', { timeout: 60000 });
await page.waitForTimeout(800);

const [chooser] = await Promise.all([
  page.waitForEvent('filechooser'),
  page.locator('#start .slot').first().locator('button', { hasText: 'Add yours' }).click(),
]);
await chooser.setFiles(root + 'sample/vlogger.jpg');
await page.waitForTimeout(500);
await page.waitForFunction(() => document.getElementById('progress').hidden, null, { timeout: 240000 });
await page.locator('#cards figure[data-id="arrive"] .card').click();
await page.waitForTimeout(1200);
const [file] = await Promise.all([page.waitForEvent('download', { timeout: 120000 }), page.click('#export')]);
ok('cutout and export work on the website', fs.statSync(await file.path()).size > 500000);

await page.waitForTimeout(3000);
await page.goto(base + '/');
ok('the home page offers to continue', (await page.locator('.hero .go').first().textContent()) === 'Continue your thumbnail');
if (browserName === 'chromium') {
  const parts = JSON.parse(fs.readFileSync(dir + 'sw.js', 'utf8').match(/LATER = (\[[^\]]*\])/)[1]);
  let left = parts;
  for (let i = 0; i < 60 && left.length; i++) {
    await page.waitForTimeout(500);
    left = await page.evaluate(async p => {
      const c = await caches.open('framecut-files'),
        r = await Promise.all(p.map(async n => ((await c.match('/app/' + n)) ? null : n)));
      return r.filter(Boolean);
    }, parts);
  }
  ok('after an export everything is kept for later', !left.length, left.join(' '));
  problems.length = 0;
  await context.setOffline(true);
  await new Promise(r => server.close(r) || server.closeAllConnections());
  await page.goto(base + '/app/').catch(() => {});
  await page.waitForSelector('body[data-ready]', { timeout: 30000 }).catch(() => {});
  ok('the editor opens without internet', await page.evaluate(() => document.body.dataset.ready === '1'));
  const lost = await page.evaluate(async () => {
    const files = [...document.querySelectorAll('#bin-emoji, #bin-flags')].flatMap(d =>
      d.textContent.match(/(emoji|flags)-[^"]*/g),
    );
    let n = 0;
    for (const f of files.filter((_, i) => i % 40 === 0))
      n += !(await fetch(f)
        .then(r => r.ok)
        .catch(() => false));
    return [files.length, n];
  });
  ok('emoji and flags are there without internet', lost[0] > 1500 && !lost[1], lost.join(' '));
  for (let i = problems.length; i--;) if (problems[i].includes('ERR_INTERNET_DISCONNECTED')) problems.splice(i, 1); // the page asks for news first
}
ok('no errors in the console', !problems.length, problems.slice(0, 4).join(' | '));
ok('nothing is asked from another website', !away.length, away.slice(0, 3).join(' '));
await browser.close();
server.close();
console.log(`${browserName}: website, ${checks} checks, ${failed.length} failed`);
process.exit(failed.length ? 1 : 0);
