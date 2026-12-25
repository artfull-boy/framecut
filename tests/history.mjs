// My thumbnails: history, projects, earlier versions, deleting, backups, and work saved by Framecut 6.
import fs from 'node:fs';

export default async t => {
  const { page, ok } = t,
    work = name => page.locator('.work', { hasText: name }),
    folder = name => page.locator('.folder', { hasText: name }),
    open = async () => {
      await page.click('#open');
      await page.waitForSelector('#work:not([hidden]) #works > *');
      await page.waitForTimeout(400);
    },
    title = () => t.app(`return X.s.V[X.s.cur].doc.layers.find(l => l.role === 'title').b`),
    write = async (word, wait = 1700) => {
      await t.app(`X.change(() => (X.s.V[X.s.cur].doc.layers.find(l => l.role === 'title').b = '${word}'))`);
      await page.waitForTimeout(wait);
    },
    make = async (template, name) => {
      await page.click('#new');
      await page.fill('#name', name);
      await t.template(template).click();
      await page.waitForSelector('#edit:not([hidden])');
      await page.waitForTimeout(1700);
    };

  await open();
  ok('an empty history says what will come', /Nothing here yet/.test(await page.textContent('#works')));
  for (const [template, name] of [
    ['vlog', 'Fes'],
    ['arrive', 'Rabat 1'],
    ['map', 'Agadir'],
  ])
    await make(template, name);
  await open();
  ok(
    'every thumbnail is in the history, newest first',
    /^AgadirRabat 1Fes$/.test((await page.locator('.work figcaption strong').allTextContents()).join('')),
  );
  ok('under the day it was made', (await page.textContent('#works h4')) === 'Today');

  // projects
  await t.button('New project').click();
  await page.fill('dialog input', 'Morocco');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(500);
  ok('a new project is empty', /This project is empty/.test(await page.textContent('#works')));
  await folder('All thumbnails').click();
  await work('Fes').locator('.pick').click();
  await page.selectOption('#detail select', { label: 'Morocco' });
  await page.waitForTimeout(500);
  await work('Rabat 1').locator('.card').dragTo(folder('Morocco'));
  await page.waitForTimeout(500);
  await folder('Morocco').click();
  ok('thumbnails can be moved into it, also by dragging', (await page.locator('.work').count()) === 2);
  await work('Rabat 1').locator('.pick').click();
  await t.button('Next episode', '#detail').click();
  await page.waitForTimeout(2500);
  await open();
  ok(
    'the next episode goes into the same project',
    (await page.locator('.work figcaption strong').allTextContents()).join() === 'Rabat 2,Rabat 1,Fes',
  );
  await page.fill('#work input[type=search]', 'fes');
  ok('search', (await page.locator('.work').count()) === 1);
  await page.fill('#work input[type=search]', '');

  // earlier versions
  await work('Fes').locator('.card').click();
  await page.waitForSelector('#edit:not([hidden])');
  await write('طنجة');
  await t.download(() => page.click('#export'));
  await t.idle();
  await write('فاس');
  await open();
  ok(
    'an export is marked',
    /Exported/.test(await work('Fes').textContent()) && /Exported as PNG, 3840 × 2160/.test(await page.textContent('.moment')),
  );
  await page.locator('.moment').first().click();
  await page.waitForSelector('#edit:not([hidden])');
  await t.idle();
  ok('an earlier version comes back', (await title()) === 'طنجة', await title());
  await page.click('#undo');
  ok('and Undo brings the newer one back', (await title()) === 'فاس', await title());
  await page.waitForTimeout(1700);
  await open();
  ok('nothing was thrown away', (await page.locator('.moment').count()) === 2, String(await page.locator('.moment').count()));

  // a backup, opened in a browser that knows nothing
  const backup = await t.download(() => t.button('Save a backup').click());
  // WebKit on Linux writes spaces in a file name as underscores
  ok('a backup file', /^Framecut[ _]backup[ _]\d{4}-\d\d-\d\d\.framecut$/.test(backup.name), backup.name);
  const other = await page.context().browser().newContext({ bypassCSP: true }),
    page2 = await other.newPage();
  await page2.goto(page.url());
  await page2.waitForSelector('body[data-ready]', { timeout: 90000 });
  await page2.click('#open');
  const [chooser] = await Promise.all([
    page2.waitForEvent('filechooser'),
    page2.locator('button', { hasText: 'Open a backup' }).click(),
  ]);
  await chooser.setFiles({ name: backup.name, mimeType: '', buffer: fs.readFileSync(backup.path) });
  await page2.waitForSelector('.work');
  ok(
    'brings thumbnails, projects and versions to another computer',
    (await page2.locator('.work').count()) === 4 &&
      (await page2.locator('.folder', { hasText: 'Morocco' }).textContent()) === 'Morocco3',
    await page2.textContent('#folders'),
  );
  await page2.locator('.work', { hasText: 'Fes' }).locator('.card').click();
  await page2.waitForSelector('#edit:not([hidden])');
  ok('and they can be edited', (await page2.evaluate(() => window.F.run('return X.s.V[0].doc.layers.length'))) > 2);
  await other.close();
  await t.choose(() => t.button('Open a backup').click(), backup.path);
  ok(
    'opening it twice adds nothing twice',
    /4 thumbnails already here/.test(await page.textContent('#toast')),
    await page.textContent('#toast'),
  );

  // deleting
  await work('Agadir').locator('.pick').click();
  await t.button('Delete', '#detail').click();
  await page.waitForTimeout(600);
  ok('a deleted thumbnail leaves the history', (await work('Agadir').count()) === 0);
  await folder('Deleted').click();
  await t.button('Put it back', '#detail').click();
  await page.waitForTimeout(600);
  ok('and can be put back', (await work('Agadir').count()) === 1);

  // Framecut 6 kept the photos inside every project, and knew no history
  await t.app(`
    const blob = async (w, h) => X.toBlob(X.mk(w, h), 'image/jpeg'), id = 'vold6';
    const P = { ...JSON.parse(JSON.stringify(X.s.P)), id, name: 'From V6', place: 'pold', shot: null, me: null },
      doc = { w: 1280, h: 720, layers: [{ id: 'x1', kind: 'image', role: 'bg', label: 'Background', src: 'pold', mask: '', x: 640, y: 360, w: 1280, h: 720, r: 0, opacity: 100, adj: {} }] };
    await X.DB.put('projects', { id, P, cur: 0, V: [{ id: 'v1', layout: 'blank', doc, touched: true }], pics: [{ id: 'pold', name: 'Old photo', blob: await blob(800, 450) }], fonts: [] });
    await X.DB.put('recent', { id, name: 'From V6', updated: Date.now() - 86400000, thumb: await blob(320, 180) });
  `);
  await open();
  await work('From V6').locator('.card').click();
  await page.waitForSelector('#edit:not([hidden])');
  await t.app(`X.change(() => (X.s.V[0].doc.layers[0].opacity = 50))`);
  await page.waitForTimeout(1700);
  await t.open('?dev');
  ok(
    'work from Framecut 6 opens, saves and opens again',
    await t.app(`return X.s.P.name === 'From V6' && X.pic('pold')?.w === 800 && X.s.V[0].doc.layers[0].opacity === 50`),
  );
  await open();
  ok('with its last state as an earlier version', (await page.locator('.moment').count()) === 1);
};
