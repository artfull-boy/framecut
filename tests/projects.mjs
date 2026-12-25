// Saving, opening, older project files, and exporting.
import fs from 'node:fs';

const pngSize = b => [b.readUInt32BE(16), b.readUInt32BE(20)];
const jpgSize = b => {
  for (let i = 2; i < b.length;) {
    const mark = b[i + 1];
    if (mark >= 0xc0 && mark <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + b.readUInt16BE(i + 2);
  }
};
export default async t => {
  const { page, ok } = t,
    openFile = f => t.choose(() => t.button('Open a file', '#work').click(), f),
    text = (name, data) => ({ name, mimeType: 'application/json', buffer: Buffer.from(data) });

  await t.template('vlog').click();
  await page.waitForTimeout(400);
  await page.fill('#name', 'Trip 1');
  await page.waitForTimeout(500);
  const before = JSON.stringify((await t.state()).V),
    saved = await t.download(() => page.click('#save'));
  ok('a project file', /\.framecut$/.test(saved.name) && JSON.parse(saved.data).framecut === 5, saved.name);

  await t.idle();
  await page.click('#open');
  await page.waitForSelector('.work');
  await t.button('Next episode', '#detail').click();
  await page.waitForTimeout(700);
  let s = await t.state();
  ok('next episode counts on', s.P.name === 'Trip 2' && s.P.ep === 'الجزء الثاني', `${s.P.name} ${s.P.ep}`);
  await page.waitForTimeout(1300);
  await page.click('#new');
  await page.waitForTimeout(600);
  ok('a new thumbnail starts empty', (await t.state()).V.length === 0);
  await page.click('#open');
  await page.waitForTimeout(500);
  ok('both are in the list', (await page.locator('.work').count()) === 2);
  await openFile(text('Trip 1.framecut', saved.data));
  ok('the file opens exactly as it was', JSON.stringify((await t.state()).V) === before);

  await page.click('#open');
  await openFile(t.root + 'tests/fixtures/v3.framecut');
  await page.waitForTimeout(800);
  const kinds = (await t.layers()).map(l => l.kind).join();
  ok('a Framecut V3 project opens in layers', kinds === 'image,shade,flag,image,text,text', kinds);

  const v4 = JSON.parse(fs.readFileSync(t.root + 'tests/fixtures/v4.framecut'));
  v4.assets[0].src = 'data:image/jpeg;base64,' + fs.readFileSync(t.root + 'sample/vlogger.jpg').toString('base64');
  await page.click('#open');
  await openFile(text('v4.framecut', JSON.stringify(v4)));
  await page.waitForTimeout(800);
  s = await t.state();
  ok('a Framecut V4 project brings its photo and words', !!s.P.me && s.P.b === 'بلجيكا', s.P.a + ' ' + s.P.b);
  await page.click('#open');
  await openFile(text('notes.json', '{"hello":1}'));
  ok('another file is refused politely', /not a Framecut file/.test(await page.textContent('#toast')));

  // export
  await t.tab('start');
  await t.template('arrive').click();
  await page.waitForTimeout(500);
  for (const [w, h, kind] of [
    [3840, 2160, 'PNG'],
    [1920, 1080, 'JPG'],
    [1280, 720, 'PNG'],
  ]) {
    await page.click('#formats');
    await page.locator('dialog button', { hasText: `${w} × ${h}` }).click();
    await page.locator('dialog button', { hasText: kind }).first().click();
    const f = await t.download(() => t.button('Export thumbnail', 'dialog').click()),
      size = kind === 'PNG' ? pngSize(f.data) : jpgSize(f.data);
    ok(`export ${w} × ${h} ${kind}`, size?.[0] === w && size[1] === h && f.data.length < 50 * 1048576, String(size));
    await t.idle();
  }
  await t.tab('check');
  await t.button('Add two different ideas').click();
  await page.waitForTimeout(800);
  await page.locator('#check input[aria-label="Title for version A"]').fill('One');
  await page.click('#export');
  const zip = await t.download(() => t.button('Export versions', 'dialog').click()),
    names = zip.data.toString('latin1');
  ok(
    'all versions in one zip, with their titles',
    /\.zip$/.test(zip.name) && [' A.png', ' B.png', ' C.png', 'titles.txt'].every(n => names.includes(n)),
  );

  // nothing is lost
  await page.waitForTimeout(2500);
  const was = JSON.stringify((await t.state()).V);
  await t.open('?dev');
  ok('everything is back after closing the page', JSON.stringify((await t.state()).V) === was);
};
