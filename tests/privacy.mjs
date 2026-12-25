// The page's own lock: no photo can leave, and everything, the cutout included, still works with the lock on.
export default async t => {
  const { page, ok } = t;
  const sent = await page.evaluate(async () => {
    const blocked = [];
    document.addEventListener('securitypolicyviolation', e => blocked.push(e.effectiveDirective));
    const tries = [
      () => fetch('https://example.com/', { method: 'POST', body: 'photo' }),
      () =>
        new Promise((yes, no) =>
          Object.assign(new Image(), { onload: yes, onerror: no, src: 'https://example.com/a.png?photo' }),
        ),
      () =>
        new Promise((yes, no) => {
          const s = new WebSocket('wss://example.com/');
          s.onopen = yes;
          s.onerror = no;
        }),
    ];
    let out = 0;
    for (const go of tries)
      await go().then(
        () => out++,
        () => {},
      );
    await new Promise(r => setTimeout(r, 200));
    return { out, blocked: blocked.length };
  });
  ok('sending to a server is blocked by the browser', sent.out === 0 && sent.blocked === 3, JSON.stringify(sent));
  t.forgive(); // the three attempts above are reported in the console, as they should be

  await t.choose(
    () => page.locator('#start .slot').first().locator('button', { hasText: 'Add yours' }).click(),
    t.root + 'sample/vlogger.jpg',
  );
  ok(
    'the cutout works with the lock on',
    await page.evaluate(() => {
      const { X } = window.F,
        me = X.s.P.me;
      return !!me && !!X.pic(me).mask;
    }),
  );
  // The first model alone cuts this person's dark hair off, because the street behind it is dark too.
  const hair = await page.evaluate(() => {
    const { X } = window.F,
      m = X.pic(X.pic(X.s.P.me).mask),
      d = m.canvas.getContext('2d').getImageData(m.w * 0.6, m.h * 0.145, m.w * 0.08, m.h * 0.04).data;
    let sum = 0;
    for (let i = 3; i < d.length; i += 4) sum += d[i];
    return sum / (d.length / 4) / 255;
  });
  ok('dark hair at night is kept', hair > 0.95, hair.toFixed(2));
  await t.template('arrive').click();
  await page.waitForTimeout(600);
  const f = await t.download(() => page.click('#export'));
  ok('so does the export', f.data.length > 500000, String(f.data.length));
  await t.idle();

  // A finished thumbnail as the photo: its title must not end up behind the new title.
  await page.click('#new');
  await t.choose(() => page.locator('#start .slot').first().locator('button', { hasText: 'Add yours' }).click(), {
    name: 'finished.png',
    mimeType: 'image/png',
    buffer: f.data,
  });
  const used = await page.evaluate(() => {
    const { X } = window.F,
      clean = X.wordsOn(X.pic('vlogger').canvas),
      { P } = X.s,
      d = X.buildTemplate('vlog', X.full(P, 'vlog'));
    return {
      written: P.written,
      clean,
      back: d.layers.find(l => l.role === 'bg').src !== P.shot,
      me: d.layers.some(l => l.src === P.me && l.mask),
    };
  });
  ok(
    'a photo with a title on it only lends the person',
    used.written && used.back && used.me && used.clean < 1,
    JSON.stringify(used),
  );
};
