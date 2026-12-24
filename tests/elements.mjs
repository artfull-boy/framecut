// Opens every template and works on every element in it: select, hide, unlock, resize, move, each setting in the panel, delete, undo.
export default async t => {
  const { page, ok, opt } = t,
    current = 'X.s.V[X.s.cur].doc',
    json = () => t.app(`return JSON.stringify(${current}.layers)`),
    find = id => t.app(`return ${current}.layers.find(l => l.id === '${id}')`),
    undo = () => page.keyboard.press('Control+z');
  // a small copy of the canvas, to see whether the picture really changed
  const pixels = () =>
    page.evaluate(() => {
      const s = document.createElement('canvas');
      s.width = 160;
      s.height = 90;
      const g = s.getContext('2d');
      g.drawImage(document.getElementById('art'), 0, 0, 160, 90);
      return [...g.getImageData(0, 0, 160, 90).data];
    });
  const change = i =>
    page.evaluate(i => {
      const e = document.querySelectorAll('#props input,#props select')[i],
        fire = () => ['input', 'change'].forEach(n => e.dispatchEvent(new Event(n)));
      if (!e || e.disabled) return false;
      if (e.type === 'range') {
        const step = (e.max - e.min) * 0.3;
        e.value = +e.value + step > +e.max ? +e.value - step : +e.value + step;
        fire();
      } else if (e.type === 'checkbox') e.click();
      else if (e.type === 'color') {
        e.value = e.value === '#12ab34' ? '#ab1234' : '#12ab34';
        fire();
      } else if (e.tagName === 'SELECT') {
        e.selectedIndex = [...e.options].findIndex(o => o.value !== e.value && o.value && o.value !== '+');
        e.dispatchEvent(new Event('change'));
      } else return false;
      return true;
    }, i);
  const openAll = () => page.evaluate(() => document.querySelectorAll('#props details').forEach(d => (d.open = true)));

  if (opt.format === 'tall') await page.locator('#start nav button', { hasText: 'Short 9:16' }).click();
  await page.waitForTimeout(1000);
  const ids = (await t.app('return X.TEMPLATES.map(q => q.id)')).filter(id => !opt.only || opt.only.split(',').includes(id));
  for (const id of ids) {
    await t.tab('start');
    await t.template(id).click();
    await page.waitForTimeout(350);
    const all = JSON.parse(await json());
    ok(`${id} opens`, all.length > 1);
    for (const l of all) {
      const tag = `${id} / ${l.label}`,
        row = page.locator('#stack .layer').nth(all.length - 1 - all.indexOf(l)),
        start = await json();
      await row.locator('span').first().click();
      ok(`${tag}: select`, (await t.state()).sel === l.id);
      if (l.lock) {
        await page.locator('#props button', { hasText: 'Unlock layer' }).click();
        ok(`${tag}: unlock`, !(await find(l.id)).lock);
      }
      const shown = await pixels();
      await row.locator('button[title=Hide]').click();
      await page.waitForTimeout(60);
      const hidden = await pixels();
      ok(`${tag}: hiding it changes the picture`, shown.reduce((s, v, i) => s + Math.abs(v - hidden[i]), 0) > 30);
      await row.locator('button[title=Show]').click();

      await page.locator('#overlay').focus();
      const was = await find(l.id);
      await page.keyboard.press('Shift+ArrowRight');
      await page.keyboard.press('ArrowDown');
      const now = await find(l.id);
      ok(`${tag}: move with the keys`, Math.abs(now.x - was.x - 10) < 0.01 && Math.abs(now.y - was.y - 1) < 0.01);
      await page.waitForTimeout(450);
      await undo();

      await openAll();
      const names = await page.evaluate(() =>
        [...document.querySelectorAll('#props input,#props select')].map(
          e => e.getAttribute('aria-label') || e.closest('label')?.textContent || '',
        ),
      );
      for (let i = 0; i < names.length; i++) {
        const a = await json();
        if (!(await change(i))) continue;
        await page.waitForTimeout(10);
        ok(`${tag}: “${names[i]}” does something`, (await json()) !== a);
        await page.evaluate(() => document.activeElement?.blur?.());
        await undo();
        await page.waitForTimeout(15);
        ok(`${tag}: undo “${names[i]}”`, (await json()) === a);
        await openAll();
      }
      await row.locator('span').first().click();
      await page.locator('#stack button[title=Delete]').click();
      ok(`${tag}: delete`, JSON.parse(await json()).length === all.length - 1);
      for (let i = 0; i < 12 && (await json()) !== start; i++) await undo();
      ok(`${tag}: undo back to the start`, (await json()) === start);
    }
  }
};
