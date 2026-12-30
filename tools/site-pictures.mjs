// Makes the pictures of the website with the app itself: npm run build && node tools/site-pictures.mjs
// The photos are in private/story: me.png, italy.jpg and village.jpg.
// With the word "cards" it only makes the pictures that show when somebody shares a link. They need the others to be there.
// With the word "features" it only makes the pictures that explain Copy a layout, Moods and the new ideas.
// With the word "layouts" it only makes the picture with two copied layouts.
// With the word "backgrounds" it only makes the pictures of the page with the backgrounds.
// With the word "stories" it leaves out the designs that are filled with these photos, and makes everything else.
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { KINDS } from '../site/pages.mjs';

const root = fileURLToPath(new URL('..', import.meta.url)),
  out = root + 'site/img/',
  browser = await chromium.launch({ executablePath: process.env.CHROME || undefined }),
  context = await browser.newContext({ viewport: { width: 1600, height: 900 }, bypassCSP: true }),
  page = await context.newPage(),
  run = code => page.evaluate(c => window.F.run(c), code);
fs.mkdirSync(out, { recursive: true });
const save = (name, url) => {
  fs.mkdirSync((out + name).split('/').slice(0, -1).join('/'), { recursive: true });
  fs.writeFileSync(out + name, Buffer.from(url.split(',')[1], 'base64'));
};

const url = (f, type) => `data:${type};base64,` + fs.readFileSync(root + f).toString('base64');
async function cards() {
  const face = n => `@font-face{font-family:${n};src:url(${url(`assets/fonts/${n}.woff2`, 'font/woff2')})}`,
    photo = url('site/img/hero.webp', 'image/webp'),
    pic = (lang, id) => `<img src="${url(`site/img/${lang}/${id}.webp`, 'image/webp')}">`,
    big = (text, font = 'Lalezar') => `<p class="b" style="font-family:${font}" dir="auto">${text}</p>`,
    say = {
      en: {
        home: ['THUMBNAILS WITH', big('YOUR FACE')],
        size: ['YOUTUBE THUMBNAIL SIZE', big('3840 × 2160')],
        travel: ['TRAVEL VLOG THUMBNAILS', big('8 IDEAS')],
        templates: ['FREE YOUTUBE THUMBNAILS', big('32 TEMPLATES')],
        shorts: ['SHORTS THUMBNAIL', big('MAKER')],
        preview: ['YOUR THUMBNAIL', big('PREVIEW IT')],
        resize: ['THUMBNAIL RESIZER', big('1280 × 720')],
        backgrounds: ['FREE YOUTUBE THUMBNAIL', big('BACKGROUNDS')],
        copy: ['SAW ONE YOU LIKE?', big('COPY THE LAYOUT')],
        offline: ['OPEN SOURCE, NO LOGIN', big('OFFLINE')],
        fonts: ['13 ARABIC FONTS', big('إيطاليا') + big('إيطاليا', 'Marhey')],
      },
      ar: {
        home: ['ثمنيل يوتيوب', big('بوجهك أنت')],
        size: ['مقاس ثمنيل يوتيوب', big('3840 × 2160')],
        travel: ['صور مصغرة لفلوقات السفر', big('8 أفكار')],
        templates: ['قوالب ثمنيل يوتيوب', big('32 قالبًا')],
        shorts: ['صور مصغرة لفيديوهات', big('Shorts')],
        preview: ['معاينة الصورة المصغرة', big('قبل النشر')],
        resize: ['تغيير حجم الثمنيل', big('1280 × 720')],
        backgrounds: ['خلفيات ثمنيل يوتيوب', big('مجانًا')],
        copy: ['أعجبك ثمنيل؟', big('انسخ ترتيبه')],
        offline: ['مجاني ومفتوح المصدر', big('بدون إنترنت')],
        fonts: ['13 خطًا عربيًا', big('إيطاليا') + big('إيطاليا', 'Marhey')],
      },
      fr: {
        home: ['MINIATURE YOUTUBE AVEC', big('VOTRE VISAGE')],
        size: ['TAILLE MINIATURE YOUTUBE', big('3840 × 2160')],
        travel: ['MINIATURES DE VLOG VOYAGE', big('8 IDÉES')],
        templates: ['MINIATURES YOUTUBE GRATUITES', big('32 MODÈLES')],
        shorts: ['MINIATURE', big('SHORTS')],
        preview: ['VOTRE MINIATURE', big('TESTEZ-LA')],
        resize: ['REDIMENSIONNER', big('1280 × 720')],
        backgrounds: ['MINIATURE YOUTUBE', big('FONDS 4K')],
        copy: ['UNE MINIATURE VOUS PLAÎT ?', big('COPIEZ-LA')],
        offline: ['OPEN SOURCE, SANS COMPTE', big('HORS LIGNE')],
        fonts: ['13 POLICES ARABES', big('إيطاليا') + big('إيطاليا', 'Marhey')],
      },
    },
    view = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const [lang, all] of Object.entries(say))
    for (const [name, [a, b]] of Object.entries(all)) {
      const wall =
          name === 'backgrounds'
            ? ['rays', 'space', 'versus', 'horizon', 'dots', 'tubes', 'chart', 'speed', 'paper']
            : name === 'templates'
              ? ['day', 'route', 'review', 'levels', 'dark', 'change', 'search', 'photos', 'note']
              : ['arrive', 'point', 'map', 'behind', 'line', 'split', 'quiet', 'number', 'object'],
        full = ['travel', 'templates', 'backgrounds'].includes(name),
        side = { shorts: ['short-arrive', 'short-behind', 'short-number'], preview: ['../near/spice', 'vlog', '../near/oia'] }[
          name
        ];
      await view.setContent(`<style>${['Lalezar', 'Changa', 'Marhey', 'Inter700'].map(face).join('')}
        *{margin:0;box-sizing:border-box} body{width:1200px;height:630px;overflow:hidden;position:relative;background:#101113;color:#fff}
        .photo{position:absolute;inset:0;background:url(${photo}) 50% 40%/cover}
        .wall{position:absolute;inset:-26px -40px;display:grid;grid-template-columns:repeat(3,1fr);gap:14px;rotate:-3deg;scale:1.06} .wall img{width:100%;display:block}
        .wall+.shade{position:absolute;inset:0;background:radial-gradient(#101113f2 30%,#10111366)}
        .words{position:absolute;left:36px;width:640px;top:0;bottom:96px;display:flex;flex-direction:column;justify-content:center;align-items:center;white-space:nowrap}
        .full .words{left:80px;width:1040px}
        .side{position:absolute;right:36px;top:0;bottom:0;display:flex;gap:14px;align-items:center} .side img{display:block;border-radius:10px}
        .shorts img{width:196px} .shorts img:nth-child(2){margin-top:-60px} .shorts img:nth-child(3){margin-top:60px}
        .preview{flex-direction:column;justify-content:center;right:44px} .preview img{width:440px} .preview img:nth-child(2){width:520px;border:7px solid #c1fa65;margin:0 -40px}
        .part .words{width:480px} .part{background:#1d3f73}
        .a{font:74px/1.3 Changa;text-shadow:0 6px 14px #000c} .b{font-size:300px;line-height:1.05;padding:.16em .05em .28em;margin:-.14em 0 -.26em;background:linear-gradient(#ffe45c 8%,#ffcf00 60%,#f5a800 96%);background-clip:text;color:transparent;filter:drop-shadow(0 7px 9px #000b)}
        .brand{position:absolute;left:36px;bottom:32px;display:flex;align-items:center;gap:16px;padding:12px 24px 12px 14px;border-radius:16px;background:#101113;font:38px/1 Inter700}
        .brand img{width:52px;display:block} .frame{position:absolute;inset:16px;border:7px solid #c1fa65}</style>
        <body class="${full ? 'full' : side ? 'part' : ''}">${
          full
            ? `<div class="wall">${wall.map(id => pic(name === 'backgrounds' ? name : lang, name === 'templates' ? 'template-' + id : id)).join('')}</div><div class="shade"></div>`
            : side
              ? `<div class="side ${name}">${side.map(id => pic(lang, id)).join('')}</div>`
              : '<div class="photo"></div>'
        }
        ${['size', 'resize'].includes(name) ? '<div class="frame"></div>' : ''}<div class="words"><p class="a" dir="auto">${a}</p>${b}</div>
        <div class="brand"><img src="${url('assets/icon.svg', 'image/svg+xml')}">framecut.art</div>`);
      await view.evaluate(async () => {
        await document.fonts.ready;
        const box = document.querySelector('.words');
        for (const p of box.children) {
          const size = parseFloat(getComputedStyle(p).fontSize),
            most = p.className === 'a' ? size : box.children.length > 2 ? 160 : 260;
          p.style.fontSize = Math.min(most, (size * box.clientWidth) / p.offsetWidth) + 'px';
        }
      });
      await view.waitForTimeout(100);
      await view.screenshot({ path: `${out}${lang}/framecut-${name}.jpg`, type: 'jpeg', quality: 84 });
    }
}
if (process.argv.includes('cards')) {
  await cards();
  await browser.close();
  process.exit();
}

await page.goto(pathToFileURL(root + 'dist/Framecut.html') + '?dev&fresh');
await page.waitForSelector('body[data-ready]', { timeout: 90000 });
const add = async (slot, file) => {
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.locator('#start .slot').nth(slot).locator('.drop').click(),
  ]);
  await chooser.setFiles(root + 'private/story/' + file);
  await page.waitForTimeout(400);
  await page.waitForFunction(() => document.getElementById('progress').hidden, null, { timeout: 240000 });
  await page.waitForTimeout(500);
};
await add(0, 'me.png');
await run(`X.s.P.me ||= X.s.P.shot; X.s.P.shot = null; X.s.P.written = false; X.show()`);
await add(2, 'village.jpg');
await run(`X.s.P.thing = X.s.P.place`);
await add(2, 'italy.jpg');
await run(`X.pic(X.s.P.place).spot = [0.52, 0.66]; X.pic(X.s.P.thing).spot = [0.37, 0.57]; X.s.P.country = 'it'`);

const words = {
  en: { a: 'FIRST DAY IN', b: 'ITALY', ep: 'PART 1', number: '5€ vs 500€' },
  ar: { a: 'أول نهار ف', b: 'إيطاليا', ep: 'الجزء الأول', number: '5€ vs 500€' },
  fr: { a: 'PREMIER JOUR EN', b: 'ITALIE', ep: 'PARTIE 1', number: '5€ vs 500€' },
};
// One language alone: node tools/site-pictures.mjs fr
const only = Object.keys(words).find(l => process.argv.includes(l));
if (only) for (const l of Object.keys(words)) if (l !== only) delete words[l];
// A template as a WebP picture. change is code that may alter the layers in d first.
const draw = (id, p, width, change = '', raw = false) =>
  run(`
    const P = { ...X.s.P, emoji: '😍', ...${JSON.stringify(p)} }, d = (await X.readySample('${id}'), X.buildTemplate('${id}', ${raw ? 'P' : `X.full(P, '${id}')`}));
    ${change}
    await X.ready(d.layers);
    await new Promise(r => setTimeout(r, 60));
    return X.picture(d, ${width}).toDataURL('image/webp', 0.84);`);
const EMPTY = { me: null, shot: null, place: null, thing: null, a: '', b: '', ep: '', number: '', country: '', written: false };
const ids = await run('return X.TEMPLATES.map(t => t.id)'),
  own = await run('return X.TEMPLATES.filter(t => t.sample?.ar).map(t => t.id)'), // these tell their own story
  layouts = process.argv.includes('layouts'),
  backgrounds = process.argv.includes('backgrounds'),
  features = layouts || backgrounds || process.argv.includes('features'),
  stories = features || process.argv.includes('stories'),
  mine = stories ? [] : ids.filter(id => !own.includes(id)),
  tall = ['arrive', 'behind', 'vlog', 'point', 'map', 'number', 'studio', 'quiet'],
  trip = {
    en: { a: '5 VILLAGES IN', b: 'ONE DAY' },
    ar: { a: '5 قرى ف', b: 'نهار واحد' },
    fr: { a: '5 VILLAGES EN', b: 'UN JOUR' },
  },
  { place, thing } = await run('return X.s.P');
for (const [lang, w] of Object.entries(words)) {
  for (const id of mine) save(`${lang}/${id}.webp`, await draw(id, w, 640));
  for (const id of stories ? [] : tall) save(`${lang}/short-${id}.webp`, await draw(id, { ...w, fmt: 'tall' }, 360));
  // the page with the templates shows another place and another story
  for (const id of mine)
    save(`${lang}/template-${id}.webp`, await draw(id, { ...w, ...trip[lang], place: thing, thing: place }, 640));
  await run(`X.talk('${lang}')`);
  for (const id of features ? [] : own) save(`${lang}/template-${id}.webp`, await draw(id, EMPTY, 640));
}
await run(`X.talk('ar')`);

// Pictures that explain two features: the same page is photographed for the website and for the readme
const explain = await browser.newPage({ viewport: { width: 1200, height: 675 }, deviceScaleFactor: 1.5 }),
  photograph = async (name, html, lang = 'en') => {
    await explain.setContent(`<style>${['Inter700'].map(n => `@font-face{font-family:${n};src:url(${url(`assets/fonts/${n}.woff2`, 'font/woff2')})}`).join('')}
      *{margin:0;box-sizing:border-box} body{width:1200px;height:675px;overflow:hidden;position:relative;background:#101113;color:#fff;font:24px Inter700}
      img{display:block;width:100%} .pic{position:absolute;border-radius:10px;overflow:hidden;box-shadow:0 24px 60px #000a}
      .box{position:absolute;border:4px solid #c1fa65;border-radius:8px} .box.b{border-color:#ffcf00} .box.c{border-color:#ff8bd8}
      .grid{position:absolute;inset:0;display:grid;gap:8px} .grid img{height:100%;object-fit:cover}</style>${html}`);
    await explain.waitForTimeout(150);
    const png = await explain.screenshot(),
      as = (type, q) =>
        explain.evaluate(
          async ([u, type, q]) => {
            const i = new Image();
            i.src = u;
            await i.decode();
            const c = document.createElement('canvas');
            c.width = 1200;
            c.height = 675;
            const g = c.getContext('2d');
            g.imageSmoothingQuality = 'high';
            g.drawImage(i, 0, 0, 1200, 675);
            return c.toDataURL(type, q);
          },
          ['data:image/png;base64,' + png.toString('base64'), type, q],
        );
    if (name !== 'ideas') save(`${lang}/feature-${name}.webp`, await as('image/webp', 0.84));
    if (lang === 'en' && !['layouts', 'backgrounds'].includes(name))
      save(`../../docs/images/${name}.jpg`, await as('image/jpeg', 0.86));
  };
// a thumbnail somebody else could have made, and what Framecut reads in it
// (extra: code that changes the finished layers)
const example = (id, p, extra = '') =>
  run(`
      for (const t of X.TEMPLATES) await X.readySample(t.id);
      const P = { ...X.s.P, ...${JSON.stringify({ ...EMPTY, emoji: '', ...p })} },
        d = X.buildTemplate('${id}', X.full(P, '${id}'));
      await X.ready(d.layers);
      ${extra}
      X.picture(d, 320); // asks for the emoji
      await new Promise(r => setTimeout(r, 500));
      const c = X.picture(d, 1280), L = await X.readLayout(c);
      return { url: c.toDataURL('image/webp', 0.9), L }`);
// The backgrounds: twelve plain ones, and two of them with a person and a title
await page.addScriptTag({ content: fs.readFileSync(root + 'site/backdrops.js', 'utf8') + ';window.backdrop = backdrop;' });
const plain = (style, color, spot, seed = 1) =>
  `const c = Object.assign(document.createElement('canvas'), { width: 1920, height: 1080 });
    window.backdrop(c.getContext('2d'), 1920, 1080, ${JSON.stringify({ style, color, spot, seed })});`;
if (!layouts) {
  for (const [id, color] of Object.entries(KINDS))
    save(
      `backgrounds/${id}.webp`,
      await run(`${plain(id, color, 0.5)}
        const d = Object.assign(document.createElement('canvas'), { width: 640, height: 360 }), g = d.getContext('2d');
        g.imageSmoothingQuality = 'high';
        g.drawImage(c, 0, 0, 640, 360);
        return d.toDataURL('image/webp', 0.86);`),
    );
  for (const lang of Object.keys(words)) {
    const top = [],
      done = [];
    for (const [style, color, seed, id, me, all] of [
      ['rays', 'blue', 1, 'arrive', 'gamer', { en: ['I WON', '$5,000'], ar: ['ربحت', '5000€'], fr: ['J’AI GAGNÉ', '5000€'] }],
      ['chart', 'red', 4, 'arrive', 'broke', { en: ['I LOST', 'IT ALL'], ar: ['خسرت', 'كلشي'], fr: ['J’AI TOUT', 'PERDU'] }],
    ]) {
      const [a, b] = all[lang],
        spot = 0.7;
      top.push(await run(`${plain(style, color, spot, seed)} return c.toDataURL('image/webp', 0.9);`));
      const place = await run(`${plain(style, color, spot, seed)} return X.addPic(c, { name: 'Background', rev: 0 });`);
      done.push(
        await draw(id, { ...EMPTY, me, place, a, b, emoji: '' }, 1280, `d.layers = d.layers.filter(l => l.kind !== 'flag');`),
      );
    }
    await photograph(
      'backgrounds',
      `<div class="grid" style="grid-template:repeat(2,1fr)/repeat(2,1fr);gap:12px">${[...top, ...done].map(u => `<img src="${u}">`).join('')}</div>`,
      lang,
    );
  }
}
if (backgrounds) {
  await cards();
  await browser.close();
  process.exit();
}
for (const [lang, w] of Object.entries(words)) {
  await run(`X.talk('${lang}')`);
  const pairs = [],
    short = { a: { en: 'A WEEK IN', ar: 'أسبوع ف', fr: 'UNE SEMAINE EN' }[lang] };
  for (const [id, p, all] of [
    ['studio', { me: 'podcast' }, { en: ['I QUIT MY', 'JOB'], ar: ['خليت', 'الخدمة'], fr: ['J’AI QUITTÉ MON', 'JOB'] }],
    ['line', { me: 'think', place: 'tokyo' }, { en: ['LOST IN', 'TOKYO'], ar: ['تلفت ف', 'طوكيو'], fr: ['PERDU À', 'TOKYO'] }],
  ]) {
    const [a, b] = all[lang],
      seen = await example(id, { ...p, a, b });
    pairs.push([seen.url, await draw('copy', { ...w, ...short, ep: '', emoji: '', copy: seen.L }, 1280)]);
  }
  await photograph(
    'layouts',
    `<div class="grid" style="grid-template:repeat(2,1fr)/repeat(2,1fr);gap:12px">${[0, 1]
      .flatMap(k => pairs.map(p => `<img src="${p[k]}">`))
      .join('')}</div>`,
    lang,
  );
  if (layouts) continue;
  const liked = await example(
    'arrive',
    {
      me: 'gamer',
      place: 'medina',
      ...{ en: { a: 'I GOT LOST', b: 'IN FES' }, ar: { a: 'تلفت ف', b: 'فاس' }, fr: { a: 'PERDU', b: 'À FÈS' } }[lang],
    },
    // an emoji and a light of two colors, to show that they come along
    `d.layers.push(X.layer('emoji', 'Emoji', { a: '😱', x: 610, y: 330, w: 120, h: 120, shadow: 10 }));
      d.layers.splice(1, 0, ...[['left', '#ff2a10'], ['right', '#2a50ff']].map(([side, color]) =>
        X.shadeLayer({ side, color, blend: 'color', power: 95, x: side === 'left' ? 460 : 820, y: 360, w: 920, h: 720 })));`,
  );
  const yours = await draw('copy', { ...w, ep: '', copy: liked.L }, 1280),
    mark = (q, cls) =>
      `<i class="box ${cls}" style="left:${q.x * 100}%;top:${q.y * 100}%;width:${q.w * 100}%;height:${q.h * 100}%"></i>`;
  await photograph(
    'copy',
    `<div class="pic" style="left:36px;top:52px;width:556px"><img src="${liked.url}">${mark(liked.L.title, 'b')}${mark(liked.L.me, '')}${liked.L.emoji ? mark(liked.L.emoji, 'c') : ''}</div>
     <svg style="position:absolute;left:660px;top:92px" width="260" height="170" viewBox="0 0 260 170" fill="none" stroke="#c1fa65" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"><path d="M8 34C110 6 206 34 214 142M176 112l39 38 33-44"/></svg>
     <div class="pic" style="right:36px;bottom:52px;width:640px"><img src="${yours}"></div>`,
    lang,
  );
  const feel = [];
  for (const id of ['golden', 'alone', 'night', 'alarm']) feel.push(await draw('vlog', w, 800, `X.moodOn(d.layers, '${id}');`));
  await photograph(
    'moods',
    `<div class="grid" style="grid-template:repeat(2,1fr)/repeat(2,1fr)">${feel.map(u => `<img src="${u}">`).join('')}</div>`,
    lang,
  );
  if (lang !== 'en') continue;
  await photograph(
    'ideas',
    `<div class="grid" style="grid-template:repeat(3,1fr)/repeat(3,1fr)">${[
      'day',
      'route',
      'alert',
      'review',
      'search',
      'change',
      'dark',
      'levels',
      'note',
    ]
      .map(id => `<img src="${url(`site/img/en/template-${id}.webp`, 'image/webp')}">`)
      .join('')}</div>`,
  );
  await run(`X.talk('ar')`);
}
if (stories || only) {
  await cards();
  await browser.close();
  process.exit();
}
save(
  'hero.webp',
  await draw('vlog', words.ar, 1280, `d.layers = d.layers.filter(l => l.kind === 'image' || l.kind === 'shade');`),
);
// the videos of others on the preview page, the same as on the Check page of the app, which loads their photos
await page.locator('#cards figure[data-id="vlog"] .card').click();
await page.click('#views [data-view=check]');
for (let i = 0; i < 50 && !(await run(`return !!X.pic('ncamel')`)); i++) await page.waitForTimeout(200);
for (const [name, a, b, look] of [
  ['nplace', '24 ساعة ف', 'بروكسيل', 'vlog'],
  ['nspice', 'STREET FOOD', 'UNDER 1€', 'outlined'],
  ['ndunes', 'ليلة ف', 'الصحراء', 'stacked'],
  ['nrome', '', '', 'vlog'],
  ['noia', 'IS IT', 'WORTH IT?', 'yellow'],
  ['ncasa', 'نهار ف', 'كازا', 'block'],
  ['ncamel', 'MY BIGGEST', 'MISTAKE', 'sticker'],
]) {
  const p = { shot: name, me: null, place: name, thing: name, written: false, a, b, ep: '', emoji: '', look: { look } };
  save(`near/${name.slice(1)}.webp`, await draw('vlog', p, 640, '', true));
}
await cards();
await browser.close();
