// Ways to get a new idea: the story templates, moods, the journey on the map, and copying a layout.
export default async t => {
  const { page, ok } = t;
  await page.waitForFunction(() => document.querySelectorAll('#cards .card canvas').length === 32, null, { timeout: 90000 });

  // every template tells its own story, in both languages
  const samples = await t.app(`const all = [], bad = [];
    for (const talk of ['ar', 'en']) {
      X.talk(talk);
      for (const q of X.TEMPLATES) {
        await X.readySample(q.id);
        const F = X.full({ ...X.s.P }, q.id), seen = JSON.stringify(X.buildTemplate(q.id, F).layers);
        if (!F.title) bad.push(talk + ' ' + q.id + ' has no title');
        if (talk === 'en' && /[\\u0600-\\u06ff]/.test(seen + F.title)) bad.push(q.id + ' has Arabic words in English');
        all.push(q.id);
      }
    }
    X.talk('ar');
    return bad`);
  ok('every template has a sample story in Arabic and in English', !samples.length, samples.join(', '));

  // the Check page has nothing to complain about on a fresh template, only that it is still a sample
  const complaints = await t.app(`const bad = [], known = /is a sample|repeats the title/;
    for (const talk of ['ar', 'en']) {
      X.talk(talk);
      for (const way of [{}, { side: 'left' }, { side: 'right' }, { fmt: 'tall' }])
        for (const q of X.TEMPLATES) {
          await X.readySample(q.id);
          const F = X.full({ ...X.s.P, ...way }, q.id), d = X.buildTemplate(q.id, F);
          await X.ready(d.layers);
          for (const r of X.runChecks(d, F))
            if (r.level !== 'ok' && !known.test(r.title) && !(q.id === 'huge' && /face is very small/.test(r.title)))
              bad.push([talk, JSON.stringify(way), q.id, r.title].join(' '));
        }
    }
    X.talk('ar');
    return bad`);
  ok('a fresh template passes the Check page', !complaints.length, complaints.join('; '));

  // the kinds above the cards
  const chip = name => page.locator('#start .kinds button', { hasText: name }).first();
  await chip('Challenge').click();
  await page.waitForTimeout(300);
  const some = await page.locator('#cards figure[data-id]:visible').count();
  ok('a kind shows fewer templates', some > 3 && some < 20, String(some));
  await chip('All').click();
  await page.waitForTimeout(300);
  ok('and all of them come back', (await page.locator('#cards figure:visible').count()) === 34);

  // long titles and the emoji
  const long = await t.app(`const small = [], covered = [], hit = (a, b) =>
      Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
    X.talk('en');
    for (const fmt of ['wide', 'tall'])
      for (const [a, b] of [['I SPENT A WHOLE WEEK IN THE', 'MOST BEAUTIFUL VILLAGE'], ['', 'ITALY'], ['FIRST DAY IN', 'ROME']])
        for (const q of X.TEMPLATES) {
          await X.readySample(q.id);
          const d = X.buildTemplate(q.id, X.full({ ...X.s.P, fmt, a, b, written: true }, q.id)),
            T = d.layers.find(l => l.role === 'title'), E = d.layers.find(l => l.kind === 'emoji');
          if (!T) continue;
          const R = X.layText(T), size = Math.max(...R.rows.map(r => r.asc)) * X.scaleOf(T, R);
          if (a.length > 20 && size < 25) small.push(fmt + ' ' + q.id + ' ' + size.toFixed(0));
          if (!E || !['vlog', 'huge', 'studio'].includes(q.id)) continue;
          const box = X.rectOf(E), k = X.scaleOf(T, R),
            rows = R.rows.map(r => ({ x: T.x - T.w / 2 + r.x * k, y: T.y - T.h / 2 + r.top * k, w: r.w * k, h: (r.bot - r.top) * k })),
            faces = d.layers.flatMap(l => X.faceRects(l));
          if ([...rows, ...faces].some(r => hit(box, r) > box.w * box.h * 0.15)) covered.push([fmt, q.id, b].join(' '));
        }
    X.talk('ar');
    return { small, covered }`);
  ok('a long title stays big in every template', !long.small.length, long.small.join(', '));
  ok('the emoji covers no words and no face', !long.covered.length, long.covered.join(', '));

  // frames from a video: a clear face first, and not the same picture twice in a row
  const frames = await t.app(`for (const id of ['day', 'alert', 'search', 'photos', 'levels']) await X.readySample(id);
    const film = ['medina', 'medina', 'tokyo', 'host', 'host', 'host', 'gamer', 'gamer', 'fuji', 'fuji'].map((id, i) => {
      const a = X.pic(id) || X.pic('broke'), c = X.mk(640, 360), k = Math.max(640 / a.w, 360 / a.h);
      c.getContext('2d').drawImage(a.canvas, (640 - a.w * k) / 2, 0, a.w * k, a.h * k);
      const f = a.faces?.[0];
      return { id, ...X.frameNotes(i, c, f && { x: f.x, y: (f.y * a.h * k) / 360, w: f.w, h: (f.h * a.h * k) / 360 }) };
    });
    const best = X.bestFrames(film);
    return { ids: best.map(x => x.id), faces: best.map(x => x.big > 0) }`);
  ok('video frames with a face come first', frames.faces[0] && frames.faces[1], frames.ids.join());
  ok('and near copies come last', new Set(frames.ids.slice(0, 4)).size === 4, frames.ids.join());

  // moods
  await t.template('arrive').click();
  await page.waitForSelector('#edit:not([hidden])');
  await page.waitForTimeout(400);
  const photos = async () => (await t.layers()).filter(l => l.kind === 'image').map(l => JSON.stringify(l.adj || {}));
  const plain = await photos();
  await t.button('Moods', '#edit').click();
  const mood = name => page.locator(`#strip button[title="${name}"]`);
  await mood('Night').waitFor();
  await mood('Night').click();
  const night = await photos();
  ok(
    'a mood changes the place and the person in different ways',
    night.every((a, i) => a !== plain[i]) && new Set(night).size === night.length,
  );
  await mood('Loud').click();
  await mood('Night').click();
  ok('moods do not pile up', (await photos()).join() === night.join());
  await mood('As it was').click();
  ok('the photos come back as they were', (await photos()).join() === plain.join());
  await mood('Night').click();
  await page.keyboard.press('Control+z');
  await page.waitForTimeout(200);
  ok('a mood can be undone', (await photos()).join() === plain.join());

  // a long title written in the editor
  await t.app(`X.set({ sel: X.s.V[X.s.cur].doc.layers.find(l => l.role === 'title').id }); X.show()`);
  await page.locator('#pa').fill('I SPENT A WHOLE WEEK IN THE');
  await page.locator('#pb').fill('');
  await page.locator('#pb').click();
  await page.keyboard.type('MOST BEAUTIFUL VILLAGE');
  const words = async () => (await t.layers()).find(l => l.role === 'title'),
    before = await words();
  await t.button('Break into big lines', '#edit').click({ delay: 150 }); // as slow as a person, right after typing
  await page.waitForTimeout(200);
  const after = await words();
  ok(
    'one click breaks a long title into big lines',
    /\n/.test(after.a + after.b) && after.h > before.h * 1.7,
    JSON.stringify(after.b),
  );
  ok('and the title for the other templates has no breaks in it', !/\n/.test((await t.state()).P.a + (await t.state()).P.b));

  // a line from one country to another
  await t.tab('start');
  await t.template('route').click();
  await page.waitForTimeout(400);
  const way = (await t.layers()).find(l => l.kind === 'map');
  ok('the journey starts in another country', !!way.from && way.from !== way.code, JSON.stringify([way.from, way.code]));

  // copying the layout of a thumbnail
  await t.tab('start');
  const made = await t.app(`
    const d = X.buildTemplate('vlog', X.full({ ...X.s.P, emoji: '😱' }, 'vlog')); await X.ready(d.layers);
    d.layers = d.layers.filter(l => l.kind !== 'flag');
    // a red light from the left and a blue one from the right
    d.layers.splice(d.layers.findIndex(l => l.role === 'bg') + 1, 0,
      ...[['left', '#ff2010'], ['right', '#1040ff']].map(([side, color]) =>
        X.shadeLayer({ side, color, blend: 'color', power: 100, x: side === 'left' ? 460 : 820, y: 360, w: 920, h: 720 })));
    const T = d.layers.find(l => l.role === 'title'), E = d.layers.find(l => l.kind === 'emoji');
    return { url: X.picture(d, 1280).toDataURL('image/jpeg', 0.92), title: [T.x / d.w, T.y / d.h], emoji: [E.x / d.w, E.y / d.h, E.w / d.w] }`);
  await page.locator('#cards figure', { hasText: 'Copy a layout' }).locator('.card').click();
  await t.choose(() => page.locator('dialog .zone').click(), {
    name: 'liked.jpg',
    mimeType: 'image/jpeg',
    buffer: Buffer.from(made.url.split(',')[1], 'base64'),
  });
  await page.locator('dialog .mark.me').waitFor({ timeout: 60000 });
  ok('the person and the title are found', (await page.locator('dialog .mark.title').count()) === 1);
  ok('the emoji is found', (await page.locator('dialog .mark.emoji').count()) === 1);
  const mark = page.locator('dialog .mark.title');
  await mark.focus();
  const left = await mark.evaluate(e => parseFloat(e.style.left));
  await page.keyboard.press('ArrowRight');
  ok('a box can be moved with the keyboard', (await mark.evaluate(e => parseFloat(e.style.left))) > left);
  await page.keyboard.press('ArrowLeft');
  await t.button('Use this layout', 'dialog').click();
  await page.waitForSelector('#edit:not([hidden])');
  await page.waitForTimeout(600);
  const s = await t.state(),
    v = s.V[s.cur],
    T = v.doc.layers.find(l => l.role === 'title');
  ok('it becomes a normal thumbnail with layers', v.layout === 'copy' && v.doc.layers.some(l => l.role === 'portrait'));
  ok(
    'the title is where it was',
    Math.abs(T.x / v.doc.w - made.title[0]) < 0.12 && Math.abs(T.y / v.doc.h - made.title[1]) < 0.12,
    JSON.stringify([T.x / v.doc.w, T.y / v.doc.h, made.title]),
  );
  const E = v.doc.layers.find(l => l.kind === 'emoji');
  ok('it is the same emoji', E?.a === '😱', E?.a);
  ok(
    'the emoji has the same size and is close to its place',
    !!E &&
      Math.abs(E.w / v.doc.w - made.emoji[2]) < 0.02 &&
      Math.hypot(E.x / v.doc.w - made.emoji[0], E.y / v.doc.h - made.emoji[1]) < 0.2,
    JSON.stringify([E && [E.x / v.doc.w, E.y / v.doc.h, E.w / v.doc.w], made.emoji]),
  );
  const lights = v.doc.layers.filter(l => l.blend === 'color'),
    red = c => parseInt(c.slice(1, 3), 16) - parseInt(c.slice(5, 7), 16);
  ok(
    'the colored light comes along',
    lights.length === 2 && red(lights[0].color) > 100 && red(lights[1].color) < -100,
    JSON.stringify(lights.map(l => [l.side, l.color])),
  );
  // layouts saved before the whole person was read only know the face
  const older = await t.app(`
    const d = X.buildTemplate('copy', X.full({ ...X.s.P, copy: { face: { x: 0.6, y: 0.2, w: 0.14, h: 0.36 }, title: null, light: 0.4 } }, 'copy'));
    const l = d.layers.find(l => l.role === 'portrait'), f = X.faceRects(l)[0];
    return [f.h / d.h, (f.x + f.w / 2) / d.w]`);
  ok('an older layout still works', Math.abs(older[0] - 0.36) < 0.1 && Math.abs(older[1] - 0.67) < 0.12, JSON.stringify(older));
  ok('nothing of the other picture is kept', !JSON.stringify(s).includes('data:image'));
  await t.saved();
  await t.open('?dev');
  ok('the layout is still there after a restart', !!(await t.state()).P.copy);
};
