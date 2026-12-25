// A phone: nothing is cut off at the sides, photos come first, and the thumbnail stays in sight while editing.
export default async t => {
  const { page, ok } = t;
  await page.setViewportSize({ width: 390, height: 800 });
  await t.tab('start');
  const width = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    top = sel => page.evaluate(s => document.querySelector(s).getBoundingClientRect().top, sel);
  ok('templates page fits the width', (await width()) <= 0, String(await width()));
  ok('photos come before the templates', (await top('#start .slot')) < (await top('#cards')));

  await t.template('arrive').scrollIntoViewIfNeeded();
  await t.template('arrive').click();
  await page.waitForTimeout(500);
  ok('the editor opens at the top', (await page.evaluate(() => scrollY)) === 0);
  ok('editor fits the width', (await width()) <= 0, String(await width()));
  await page.evaluate(() => scrollTo(0, document.querySelector('#props').getBoundingClientRect().top - 260));
  await page.waitForTimeout(200);
  const y = await top('#desk');
  ok('the thumbnail stays in sight', y >= -1 && y < 60, String(y));

  await t.tab('check');
  await page.waitForTimeout(500);
  ok('check page fits the width', (await width()) <= 0, String(await width()));

  await page.waitForTimeout(1200);
  await page.click('#open');
  await page.waitForSelector('.work');
  ok('my thumbnails fits the width', (await width()) <= 0, String(await width()));
  await page.locator('.work .pick').first().click();
  await page.waitForTimeout(300);
  const d = await top('#detail section');
  ok('the details come into view', d > -5 && d < 500, String(d));
};
