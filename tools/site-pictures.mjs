// Makes the pictures of the website with the app itself: npm run build && node tools/site-pictures.mjs
// The photos are in private/story: me.png, italy.jpg and village.jpg.
// With the word "cards" it only makes the pictures that show when somebody shares a link. They need the others to be there.
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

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
        fonts: ['11 ARABIC FONTS', big('إيطاليا') + big('إيطاليا', 'Marhey')],
      },
      ar: {
        home: ['صور مصغرة ليوتيوب', big('بوجهك أنت')],
        size: ['مقاس الصورة المصغرة', big('3840 × 2160')],
        travel: ['صور مصغرة لفلوقات السفر', big('8 أفكار')],
        fonts: ['11 خطًا عربيًا', big('إيطاليا') + big('إيطاليا', 'Marhey')],
      },
    },
    view = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const [lang, all] of Object.entries(say))
    for (const [name, [a, b]] of Object.entries(all)) {
      const wall = ['arrive', 'point', 'map', 'behind', 'line', 'split', 'quiet', 'number', 'object'];
      await view.setContent(`<style>${['Lalezar', 'Changa', 'Marhey', 'Inter700'].map(face).join('')}
        *{margin:0;box-sizing:border-box} body{width:1200px;height:630px;overflow:hidden;position:relative;background:#101113;color:#fff}
        .photo{position:absolute;inset:0;background:url(${photo}) 50% 40%/cover}
        .wall{position:absolute;inset:-26px -40px;display:grid;grid-template-columns:repeat(3,1fr);gap:14px;rotate:-3deg;scale:1.06} .wall img{width:100%;display:block}
        .wall+.shade{position:absolute;inset:0;background:radial-gradient(#101113f2 30%,#10111366)}
        .words{position:absolute;left:36px;width:640px;top:0;bottom:96px;display:flex;flex-direction:column;justify-content:center;align-items:center;white-space:nowrap}
        .full .words{left:80px;width:1040px}
        .a{font:74px/1.3 Changa;text-shadow:0 6px 14px #000c} .b{font-size:300px;line-height:1.05;padding:.16em .05em .28em;margin:-.14em 0 -.26em;background:linear-gradient(#ffe45c 8%,#ffcf00 60%,#f5a800 96%);background-clip:text;color:transparent;filter:drop-shadow(0 7px 9px #000b)}
        .brand{position:absolute;left:36px;bottom:32px;display:flex;align-items:center;gap:16px;padding:12px 24px 12px 14px;border-radius:16px;background:#101113;font:38px/1 Inter700}
        .brand img{width:52px;display:block} .frame{position:absolute;inset:16px;border:7px solid #c1fa65}</style>
        <body class="${name === 'travel' ? 'full' : ''}">${name === 'travel' ? `<div class="wall">${wall.map(id => pic(lang, id)).join('')}</div><div class="shade"></div>` : '<div class="photo"></div>'}
        ${name === 'size' ? '<div class="frame"></div>' : ''}<div class="words"><p class="a" dir="auto">${a}</p>${b}</div>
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
await run(`X.pic(X.s.P.place).spot = [0.52, 0.66]; X.s.P.country = 'it'`);

const words = {
  en: { a: 'FIRST DAY IN', b: 'ITALY', ep: 'PART 1', number: '5€ vs 500€' },
  ar: { a: 'أول نهار ف', b: 'إيطاليا', ep: 'الجزء الأول', number: '5€ vs 500€' },
};
// A template as a WebP picture. change is code that may alter the layers in d first.
const draw = (id, p, width, change = '') =>
  run(`
    const P = { ...X.s.P, emoji: '😍', ...${JSON.stringify(p)} }, d = X.buildTemplate('${id}', X.full(P));
    ${change}
    await X.ready(d.layers);
    await new Promise(r => setTimeout(r, 60));
    return X.picture(d, ${width}).toDataURL('image/webp', 0.84);`);
const ids = await run('return X.TEMPLATES.map(t => t.id)');
for (const [lang, w] of Object.entries(words)) {
  for (const id of ids) save(`${lang}/${id}.webp`, await draw(id, w, 640));
  for (const id of ['arrive', 'point', 'behind', 'number'])
    save(`${lang}/short-${id}.webp`, await draw(id, { ...w, fmt: 'tall' }, 360));
}
save(
  'hero.webp',
  await draw('vlog', words.ar, 1280, `d.layers = d.layers.filter(l => l.kind === 'image' || l.kind === 'shade');`),
);
await cards();
await browser.close();
