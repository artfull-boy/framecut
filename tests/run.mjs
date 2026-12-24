// Runs the tests in real browsers against the built file.
//   node tests/run.mjs                          every suite in Chromium
//   node tests/run.mjs --browser=firefox        chromium, firefox or webkit (Safari's engine)
//   node tests/run.mjs --suite=elements --format=tall --only=vlog,map
// Set CHROME=/path/to/chrome to use a browser that is already installed.
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as playwright from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url));
const opt = Object.fromEntries(process.argv.slice(2).map(a => a.replace(/^--/, '').split('=')));
const browserName = opt.browser || 'chromium',
  suites = (opt.suite || 'privacy,start,editor,projects,phone,elements').split(','),
  file = root + 'dist/Framecut.html';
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
      } else if (opt.verbose !== undefined) console.log(`  ok   ${label}`);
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
      await page.waitForFunction(() => document.getElementById('progress').hidden, null, { timeout: 240000 });
      await page.waitForTimeout(250);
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
