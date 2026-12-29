// Runs the tests in real browsers against the built file.
//   npm test                                   every suite in Chromium
//   npm test firefox                           chromium, firefox or webkit (Safari's engine)
//   npm test webkit start editor               only these suites
//   npm test elements tall only=vlog,map       some templates, in the tall format
//   npm test verbose                           also prints what passed
// Set CHROME=/path/to/chrome to use a browser that is already installed.
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as playwright from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url));
const ALL = ['privacy', 'start', 'ideas', 'editor', 'projects', 'history', 'phone', 'elements'],
  words = process.argv.slice(2).flatMap(a => (a.includes('=') ? [a] : a.split(','))),
  opt = Object.fromEntries(words.filter(a => a.includes('=')).map(a => a.split('='))),
  browserName = words.find(a => ['chromium', 'firefox', 'webkit'].includes(a)) || 'chromium',
  picked = words.filter(a => ALL.includes(a)),
  suites = picked.length ? picked : ALL,
  file = root + 'dist/Framecut.html';
for (const w of words)
  if (![...ALL, browserName, 'tall', 'wide', 'verbose'].includes(w) && !/^only=./.test(w)) throw Error(`Unknown word "${w}"`);
if (words.includes('tall')) opt.format = 'tall';
if (words.includes('verbose')) opt.verbose = true;
if (!fs.existsSync(file)) throw Error('Build first: npm run build');

const browser = await playwright[browserName].launch({
  executablePath: process.env.CHROME || undefined,
  args: process.env.CHROME ? ['--no-sandbox'] : [],
});
let checks = 0;
const failed = [];

for (const name of suites) {
  const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      acceptDownloads: true,
      bypassCSP: name !== 'privacy', // the helpers below use eval, which the page forbids. The privacy suite runs with the lock on.
    }),
    page = await context.newPage(),
    problems = [],
    requests = [];
  page.on('pageerror', e => problems.push('page error: ' + e.message));
  page.on('console', m => m.type() === 'error' && problems.push('console: ' + m.text().slice(0, 200)));
  page.on('request', r => /^(https?|wss?):/.test(r.url()) && requests.push(r.url()));
  const t = {
    page,
    root,
    opt,
    ok(label, value, note = '') {
      checks++;
      if (!value) {
        failed.push(`${name}: ${label} ${note}`);
        console.log(`  FAIL ${label}`, note);
      } else if (opt.verbose) console.log(`  ok   ${label}`);
    },
    forgive() {
      problems.length = 0;
      requests.length = 0;
    },
    // Runs code inside the app. X holds its internals, only with ?dev in the address.
    app: code => page.evaluate(c => window.F.run(c), code),
    state: () => t.app('return JSON.parse(JSON.stringify({ P: X.s.P, V: X.s.V, cur: X.s.cur, sel: X.s.sel, view: X.s.view }))'),
    layers: async () => (s => s.V[s.cur]?.doc.layers || [])(await t.state()),
    async open(query = '?dev&fresh') {
      await page.goto(pathToFileURL(file).href + query);
      await page.waitForSelector('body[data-ready]', { timeout: 90000 });
    },
    // Waits for the cutout or another long step to end
    async idle() {
      await page.waitForTimeout(250);
      await page.waitForFunction(
        () => document.getElementById('progress').hidden && !document.querySelector('header[inert]'),
        null,
        { timeout: 240000 },
      );
      await page.waitForTimeout(250);
    },
    // Waits until the app has saved the open thumbnail by itself
    async saved() {
      const same = `const d = await X.DB.get('projects', X.s.P.id); return !!d && JSON.stringify([d.P, d.V]) === JSON.stringify([X.s.P, X.s.V])`;
      for (let i = 0; i < 60; i++) {
        await page.waitForTimeout(300);
        if (await t.app(same)) return;
      }
    },
    // True as soon as there are n of them, slow computers get some time
    async count(locator, n) {
      for (let i = 0; i < 50 && (await locator.count()) !== n; i++) await page.waitForTimeout(200);
      return (await locator.count()) === n;
    },
    async choose(click, files) {
      const [chooser] = await Promise.all([page.waitForEvent('filechooser'), click()]);
      await chooser.setFiles(files);
      await t.idle();
    },
    async download(click) {
      const [d] = await Promise.all([page.waitForEvent('download', { timeout: 120000 }), click()]),
        path = await d.path();
      return { path, name: d.suggestedFilename(), data: fs.readFileSync(path) };
    },
    button: (text, scope = '') => page.locator(`${scope} button`, { hasText: text }).first(),
    template: id => page.locator(`#cards figure[data-id="${id}"] .card`),
    tab: view => page.click(`#views [data-view=${view}]`),
  };
  const started = Date.now();
  console.log(`${browserName}: ${name}`);
  try {
    await t.open();
    await (await import(`./${name}.mjs`)).default(t);
  } catch (e) {
    failed.push(`${name}: stopped, ${e.message.split('\n')[0]}`);
    console.log('  STOPPED', e.stack.slice(0, 900));
    fs.mkdirSync(root + 'test-results', { recursive: true });
    await page.screenshot({ path: `${root}test-results/${browserName}-${name}.png` }).catch(() => {});
  }
  t.ok('no errors in the console', !problems.length, problems.slice(0, 4).join(' | '));
  t.ok('nothing is sent or fetched over the network', !requests.length, requests.slice(0, 3).join(' '));
  console.log(`  ${((Date.now() - started) / 1000).toFixed(0)} s`);
  await context.close();
}
await browser.close();
console.log(`${checks} checks, ${failed.length} failed`);
for (const f of failed) console.log('- ' + f);
process.exit(failed.length ? 1 : 0);
