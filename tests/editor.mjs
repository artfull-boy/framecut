// Building a thumbnail from an empty canvas, and the tools around it.
export default async t => {
  const { page, ok } = t,
    row = name => page.locator('#stack .layer', { hasText: name }).first(),
    layer = async f => (await t.layers()).find(f),
    slide = (label, value) =>
      page.evaluate(
        ([l, v]) => {
          const e = document.querySelector(`#props input[aria-label="${l}"]`);
          e.closest('details')?.setAttribute('open', '');
          e.value = v;
          e.dispatchEvent(new Event('input'));
          e.dispatchEvent(new Event('change'));
        },
        [label, value],
      );
  await page.locator('#cards .card.blank').click();
  await page.waitForTimeout(400);
  ok('the canvas starts empty', (await t.layers()).length === 0);

  await page.click('#bg');
  await page.waitForTimeout(400);
  if (await page.locator('dialog[open]').count()) await page.keyboard.press('Escape');
  await t.button('Backdrops', '#striptabs').click();
  await page.waitForTimeout(500);
  await page.locator('#scenes .scene button').first().click();
  await page.waitForTimeout(400);
  ok('a background', !!(await layer(l => l.role === 'bg')));

  await page.click('#text');
  await page.waitForTimeout(400);
  if (await page.locator('#inline').isVisible()) await page.click('#doneText');
  await page.waitForTimeout(200);
  ok('text', !!(await layer(l => l.kind === 'text')));
  // like a person: type, click the next box, type on. The panel is rebuilt in between and must not lose the place.
  await page.click('#pa');
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('سلام');
  await page.click('#pb');
  await page.keyboard.type('إسطنبول');
  await page.waitForTimeout(600);
  let l = await layer(l => l.kind === 'text');
  ok('typing changes it', l.a === 'سلام' && l.b === 'إسطنبول');
  const narrow = l.w;
  await slide('Stretch the letters', 8);
  await page.waitForTimeout(300);
  l = await layer(l => l.kind === 'text');
  ok('Arabic letters stretch', l.stretch === 8 && l.w > narrow * 1.02, `${narrow} to ${l.w}`);
  ok('the words themselves are not changed', l.b === 'إسطنبول');
  ok(
    'lam and alef are never pulled apart',
    await t.app(
      `return X.stretchWord('لا', 3) === 'لا' && X.stretchWord('دار', 3) === 'دار' && X.stretchWord('سلام', 2) === 'ســلام'`,
    ),
  );

  await t.choose(() => page.locator('select[aria-label="Text font"]').selectOption('+'), t.root + 'assets/fonts/Marhey.woff2');
  await page.waitForTimeout(400);
  l = await layer(l => l.kind === 'text');
  ok('your own font', /^My/.test(l.font) && (await t.app(`return document.fonts.check('40px ${l.font}')`)));

  await page.click('#emoji');
  await page.waitForSelector('dialog .emo button');
  await page.fill('dialog input', 'fire');
  await page.waitForTimeout(200);
  await page.locator('dialog .emo button').first().click();
  await page.click('#flag');
  await page.locator('dialog button[title="Morocco"]').click();
  await page.click('#shape');
  await page.locator('dialog .grid button').first().click();
  await page.waitForTimeout(400);
  const kinds = (await t.layers()).map(l => l.kind);
  ok(
    'emoji, flag and shape',
    ['emoji', 'flag', 'shape'].every(k => kinds.includes(k)),
    kinds.join(),
  );

  await t.choose(() => page.click('#add'), t.root + 'sample/coffee.jpg');
  ok('a photo as a layer', (await t.layers()).filter(l => l.kind === 'image').length === 2);

  // layers panel
  const count = (await t.layers()).length;
  await row('Morocco').locator('span').first().click();
  await page.keyboard.press('Control+d');
  await page.waitForTimeout(200);
  ok('duplicate', (await t.layers()).length === count + 1);
  await page.keyboard.press('Delete');
  await page.waitForTimeout(200);
  ok('delete', (await t.layers()).length === count);
  await page.keyboard.press('Control+z');
  await page.keyboard.press('Control+z');
  await page.waitForTimeout(200);
  ok('undo twice', (await t.layers()).length === count);
  await row('Morocco').locator('button[title=Hide]').click();
  ok('hide', (await layer(l => l.kind === 'flag')).hide === true);
  await row('Morocco').locator('button[title=Show]').click();

  // flags must keep their proportions: a browser once drew them squashed
  const flat = await t.app(`
    const d = { w: 1280, h: 720, layers: [X.layer('flag', 'Türkiye', { code: 'tr', look: 'flat', x: 640, y: 360, w: 800, h: 600 })] };
    await X.ready(d.layers);
    const c = X.picture(d, 1280), g = c.getContext('2d'), at = (x, y) => [...g.getImageData(x, y, 1, 1).data].slice(0, 3);
    return [at(290, 360), at(990, 360), at(300, 120)];`);
  ok(
    'a flag fills its frame to the edges',
    flat.every(([r, g, b]) => r > 180 && g < 60 && b < 60),
    JSON.stringify(flat),
  );

  // the logo leads home in the middle of an edit, and nothing is lost
  await page.click('#new');
  await page.waitForTimeout(500);
  await t.template('vlog').click();
  await page.waitForTimeout(500);
  const before = (await t.layers()).length,
    at = await t.app(`
      const l = X.s.V[0].doc.layers.find(l => l.role === 'title'), r = document.getElementById('art').getBoundingClientRect();
      return [r.x + (l.x / 1280) * r.width, r.y + (l.y / 720) * r.height];`);
  await page.mouse.dblclick(...at);
  await page.waitForSelector('#inline:not([hidden])');
  await page.locator('#mainText').fill('مراكش');
  await page.click('#home');
  await page.waitForTimeout(300);
  ok('the logo leads to the Templates page', (await t.state()).view === 'start' && (await page.locator('#start').isVisible()));
  await page.waitForTimeout(1200);
  await t.open('?dev');
  const words = JSON.stringify(await t.layers());
  ok('words you were typing are kept', words.includes('مراكش'));
  ok('and so is every layer', (await t.layers()).length === before, String((await t.layers()).length));
};
