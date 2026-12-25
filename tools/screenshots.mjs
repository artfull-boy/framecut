// Takes the pictures for the readme: npm run build && node tools/screenshots.mjs
// It fills the app with a small story first. The photos for it are in private/story: me.png, blue.jpg, square.jpg and fes.jpg.
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url)),
  story = f => root + 'private/story/' + f,
  size = { width: 1600, height: 900 },
  browser = await chromium.launch({ executablePath: process.env.CHROME || undefined }),
  context = await browser.newContext({ viewport: size, deviceScaleFactor: 1.5, bypassCSP: true }),
  page = await context.newPage(),
  run = code => page.evaluate(c => window.F.run(c), code),
  rest = ms => page.waitForTimeout(ms),
  shot = async name => {
    await page.evaluate(() => (document.getElementById('toast').hidden = true));
    await page.evaluate(() => document.activeElement?.blur());
    await page.mouse.move(0, 0);
    await rest(300);
    await page.screenshot({ path: `${root}docs/images/${name}.jpg`, type: 'jpeg', quality: 84 });
  },
  ready = async () => {
    await rest(300);
    await page.waitForFunction(() => document.getElementById('progress').hidden, null, { timeout: 240000 });
    await rest(600);
  },
  photo = async (slot, file) => {
    const [chooser] = await Promise.all([
      page.waitForEvent('filechooser'),
      page.locator('#start .slot').nth(slot).locator('.drop').click(),
    ]);
    await chooser.setFiles(story(file));
    await ready();
  },
  words = async o => {
    for (const [k, v] of Object.entries(o)) await page.fill('#w-' + k, v);
    await rest(500);
  };
fs.mkdirSync(root + 'docs/images', { recursive: true });
await page.goto(pathToFileURL(root + 'dist/Framecut.html') + '?dev&fresh');
await page.waitForSelector('body[data-ready]', { timeout: 90000 });

await photo(0, 'me.png');
const me = await run('return X.s.P.me');
// One thumbnail after the other, each with its own place, words and design
const make = async (name, template, o = {}) => {
  await page.click('#new');
  await rest(300);
  await run(
    `const p = X.s.P; p.me = '${me}'; p.shot = null; p.written = ${!o.place}; X.s.P.emoji = '${o.emoji ?? '😍'}'; X.s.P.country = '${o.country || ''}';`,
  );
  await run(`await X.usePhoto('${me}'); X.show()`);
  if (o.place) await photo(2, o.place);
  if (o.spot) await run(`X.pic(X.s.P.place).spot = ${JSON.stringify(o.spot)}`);
  if (o.tall) await page.locator('#start nav button', { hasText: 'Short 9:16' }).click();
  await words(o.words || {});
  await page.fill('#name', name);
  await rest(500);
  if (o.before) await o.before();
  await page.locator(`#cards figure[data-id="${template}"] .card`).click();
  await rest(2200);
};
const istanbul = { a: 'أول نهار ف', b: 'إسطنبول', ep: 'الجزء الأول' },
  tr = { country: 'tr' };
await make('Istanbul 1', 'arrive', { ...tr, words: istanbul });
await make('Istanbul 2, 5€ or 500€', 'split', { ...tr, words: { ...istanbul, ep: '', number: '5€ vs 500€' } });
await make('Istanbul 3, coffee', 'object', { ...tr, words: { a: 'أحسن', b: 'قهوة تركية', ep: '' } });
await make('Istanbul short', 'point', { ...tr, tall: true, words: { ...istanbul, ep: '' } });
await make('Marrakech', 'line', { place: 'square.jpg', country: 'ma', words: { a: 'نهار كامل ف', b: 'مراكش' }, emoji: '🔥' });
await make('Fes', 'behind', { place: 'fes.jpg', country: 'ma', words: { a: 'المدينة القديمة', b: 'فاس' } });
await make('Turkey on the map', 'map', { ...tr, words: { a: 'أول نهار ف', b: 'تركيا', ep: '' }, emoji: '' });
await shot('map');
await make('Chefchaouen', 'vlog', {
  place: 'blue.jpg',
  spot: [0.7, 0.47],
  country: 'ma',
  emoji: '💙',
  words: { a: 'المدينة', b: 'الزرقاء', ep: 'الجزء الأول', title: 'المدينة الزرقاء، أجمل مدينة ف المغرب' },
  before: () => shot('templates'),
});
await shot('editor');
await page.click('#views [data-view=check]');
await page.locator('#check button', { hasText: 'Computer' }).click();
await rest(700);
await shot('check');

// Projects, a few days of history, and one export with an earlier version
await page.click('#views [data-view=edit]');
await page.click('#export');
await ready();
await run(`X.change(() => (X.s.V[0].doc.layers.find(l => l.role === 'title').x -= 6))`);
await rest(1500);
await run(`
  const day = 86400000, now = Date.now(), list = await X.DB.all('recent');
  await X.WORK.put('folders', { id: 'dmorocco', name: 'Morocco', made: now });
  await X.WORK.put('folders', { id: 'distanbul', name: 'Turkey', made: now });
  for (const r of list) {
    if (!r.count) { await X.DB.del('recent', r.id); continue; }
    const trip = /^(Istanbul|Turkey)/.test(r.name), ago = !trip ? 0 : r.name === 'Istanbul 1' ? 3 * day + 7e6 : r.name === 'Istanbul 2, 5€ or 500€' ? 2 * day + 7e6 : day + 5e6;
    await X.DB.put('recent', { ...r, folder: trip ? 'distanbul' : 'dmorocco', updated: r.updated - ago, made: r.made - ago, exported: trip || r.exported ? r.updated - ago : 0 });
  }
`);
await page.click('#open');
await page.waitForSelector('.work');
await rest(900);
await shot('history');

// Covers for Shorts, with the same photos
await page.click('#views [data-view=start]');
await rest(300);
await page.click('#new');
await rest(300);
await run(`X.s.P.me = '${me}'; X.s.P.country = 'ma'; X.s.P.emoji = '💙'; await X.usePhoto('${me}'); X.show()`);
await photo(2, 'blue.jpg');
await run(`X.pic(X.s.P.place).spot = [0.7, 0.47]`);
await words({ a: 'المدينة', b: 'الزرقاء', ep: 'الجزء الأول' });
await page.locator('#start nav button', { hasText: 'Short 9:16' }).click();
await page.fill('#name', 'Chefchaouen short');
await rest(1500);
await shot('shorts');
await browser.close();
