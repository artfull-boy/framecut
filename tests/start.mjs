// The Templates page: sample designs, your own photos and words, three versions, your own templates.
import fs from 'node:fs';

export default async t => {
  const { page, ok } = t,
    slot = n => page.locator('#start .slot').nth(n),
    put = (n, f) =>
      t.choose(
        () =>
          slot(n)
            .locator('button', { hasText: /Add yours|Replace/ })
            .click(),
        t.root + f,
      );

  await page.waitForFunction(() => document.querySelectorAll('#cards .card canvas').length === 32, null, { timeout: 90000 });
  ok('a blank canvas, a copied layout and 32 filled templates', (await page.locator('#cards figure').count()) === 34);
  ok('the four sample photos are marked as samples', (await page.locator('#start .slot em').count()) === 4);
  await t.button('Photo credits').click();
  const borrowed = Object.values(JSON.parse(fs.readFileSync(t.root + 'sample/pics.json', 'utf8'))).filter(q => q.link).length;
  ok(
    'every borrowed photo is credited with a link',
    (await page.locator('dialog .credits a:not([href*="iliasrais.com"])').count()) === borrowed,
  );
  ok(
    'the maker is credited',
    (await page.locator('#start .by a, dialog .credits a[href="https://iliasrais.com/"]').count()) === 2,
  );
  await page.keyboard.press('Escape');

  // one photo is enough: the person is cut out without asking
  await put(0, 'sample/vlogger.jpg');
  let s = await t.state();
  ok('your photo takes the place of the sample', s.P.shot && s.P.me === s.P.shot);
  ok('the person was cut out', await t.app('return !!X.pic(X.s.P.me).mask && X.pic(X.s.P.me).faces.length === 1'));
  const cover = await t.app('const m = X.maskInfo(X.pic(X.pic(X.s.P.me).mask).canvas); return m.w * m.h');
  ok('the cutout is a person, not the whole photo', cover > 0.15 && cover < 0.75, String(cover));
  await put(2, 'sample/ferry.jpg');
  s = await t.state();
  ok('a photo of the place', !!s.P.place);

  // words
  await page.fill('#w-a', 'أول مرة ف');
  await page.fill('#w-b', 'مراكش');
  await page.fill('#w-ep', 'الجزء الثاني');
  await page.selectOption('select[aria-label=Country]', 'ma');
  await page.waitForTimeout(500);
  const leftOver = await t.app(`const bad = [];
    for (const q of X.TEMPLATES) {
      await X.readySample(q.id);
      const words = JSON.stringify(X.buildTemplate(q.id, X.full(X.s.P, q.id)).layers), { ar = {}, me, shot, place } = q.sample || {};
      for (const own of [ar.a, ar.b, 'إسطنبول', me, shot, place, 'galata', 'vloggercut'])
        if (own && words.includes(JSON.stringify(own).slice(1, -1))) bad.push(q.id + ' ' + own);
    }
    return bad`);
  ok('every template has your words and photos, not the sample ones', !leftOver.length, leftOver.join(', '));

  // versions
  const pick = async id => {
    await page.locator(`#cards figure[data-id=${id}]`).hover();
    await page.locator(`#cards figure[data-id=${id}] .pick`).click();
    await page.waitForTimeout(300);
  };
  for (const id of ['vlog', 'arrive', 'map']) await pick(id);
  ok('three versions', (await t.state()).V.length === 3);
  await pick('huge');
  ok('a fourth is refused with a reason', (await t.state()).V.length === 3 && (await page.locator('#toast').isVisible()));

  // tall covers and back
  await page.locator('#start nav button', { hasText: 'Short 9:16' }).click();
  await page.waitForTimeout(500);
  ok(
    'tall covers',
    (await t.state()).V.every(v => v.doc.w === 720 && v.doc.h === 1280),
  );
  await page.locator('#start nav button', { hasText: 'Video 16:9' }).click();
  await page.waitForTimeout(500);
  ok(
    'wide again',
    (await t.state()).V.every(v => v.doc.w === 1280),
  );

  // your own template
  await t.template('arrive').click();
  await page.waitForTimeout(500);
  await t.app(
    `const l = X.s.V[X.s.cur].doc.layers.find(l => l.role === 'title'); l.x = 400; l.y = 200; l.gold = '#33ddff'; X.change()`,
  );
  await page.click('#keepTpl');
  await page.fill('dialog input', 'Morocco series');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1500);
  ok('a design is saved as a template', await t.app('return X.OWN_TPL.length === 1'));
  await page.click('#new');
  await t.idle();
  await page.fill('#w-a', 'نهار ف');
  await page.fill('#w-b', 'طنجة');
  await page.waitForTimeout(1200);
  await page.locator('#cards figure[data-id^=my-] .card').click();
  await page.waitForSelector('#edit:not([hidden])');
  await page.waitForTimeout(300);
  const title = (await t.layers()).find(l => l.role === 'title');
  ok(
    'it keeps the design and takes the new words',
    title.b === 'طنجة' && title.gold === '#33ddff' && Math.abs(title.x - 400) < 60,
    JSON.stringify([title.x, title.b]),
  );
  ok(
    'it keeps your photo until you add a new one',
    (await t.layers()).some(l => l.role === 'portrait' && !/^vlogger/.test(l.src)),
  );
  await page.waitForTimeout(1500);
  await t.open('?dev');
  ok('it is still there after a restart', await t.app('return X.OWN_TPL.length === 1'));
  await t.tab('start');
  await page.waitForTimeout(1500);
  await page.locator('#cards figure[data-id^=my-] .link').click();
  await page.locator('#cards figure[data-id^=my-] .link').click();
  await page.waitForTimeout(500);
  ok('it can be deleted', await t.app('return X.OWN_TPL.length === 0'));

  // areas joined for a country stay joined in the next video
  await page.locator('#start select').first().selectOption('fr');
  await t.button('Choose the map area').click();
  await page.locator('dialog .names label', { hasText: /^Belgium$/ }).click();
  await t.button('Use it', 'dialog').click();
  await page.click('#new');
  await t.idle();
  await page.locator('#start select').first().selectOption('fr');
  await t.template('map').click();
  await page.waitForTimeout(500);
  const areas = await t.app(`return X.s.V[0].doc.layers.find(l => l.kind === 'map').names.join()`);
  ok('areas joined for a country stay joined in the next video', areas === 'France,Belgium', areas);
  await t.tab('start');

  // the Check page and different ideas
  await t.template('vlog').click();
  await page.waitForTimeout(400);
  await t.tab('check');
  await t.button('Add two different ideas').click();
  await page.waitForTimeout(1000);
  s = await t.state();
  ok('three different templates', new Set(s.V.map(v => v.layout)).size === 3, s.V.map(v => v.layout).join());
  ok(
    'they are reported as clearly different',
    (await page.locator('.checks li.ok', { hasText: 'clearly different' }).count()) === 1,
  );
  await t.app(`X.s.V[1] = { ...JSON.parse(JSON.stringify(X.s.V[0])), id: 'copy' }; X.show()`);
  await page.waitForTimeout(400);
  await page.locator('.checks li button', { hasText: 'different idea' }).click();
  await page.waitForTimeout(600);
  ok('a copy is noticed and replaced', (await t.state()).V[1].layout !== (await t.state()).V[0].layout);
  await page.locator('#check input[aria-label="Title for version B"]').fill('Second title');
  await page.locator('#check .scene button', { hasText: 'Make this the main one' }).first().click();
  await page.waitForTimeout(500);
  ok('the main version can be changed and keeps its title', (await t.state()).V[0].title === 'Second title');
};
