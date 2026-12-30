// Builds the pages of framecut.art. build.mjs calls app() for the head of the editor and files() for everything else.
import crypto from 'node:crypto';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PAGES, PATHS, WORDS } from './words.mjs';

// Vercel sends framecut.art to www.framecut.art, so that is the address search engines should show
const HOST = 'https://www.framecut.art',
  REPO = 'https://github.com/artfull-boy/framecut',
  AUTHOR = { '@type': 'Person', name: 'Ilias Rais', url: 'https://iliasrais.com/' },
  FIRST = { size: '2026-12-25', travel: '2026-12-25', fonts: '2026-12-25', offline: '2026-12-29' }, // the day a guide went online
  CHANGED = '2026-12-30', // set this when the text changes, Google reads it in sitemap.xml
  here = fileURLToPath(new URL('.', import.meta.url)),
  read = f => fs.readFileSync(here + f),
  esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'),
  hash = b => crypto.createHash('sha256').update(b).digest('hex').slice(0, 8);

// === files with a fingerprint in the name
const fonts = Object.fromEntries(
    [
      ...['Lalezar', 'Changa', 'Inter400', 'Inter600'],
      ...['Alexandria', 'Cairo', 'Readex', 'Tajawal', 'Baloo', 'Rubik', 'Marhey', 'Kufi', 'Almarai', 'Naskh', 'Playpen'],
    ].map(n => [n, read(`../assets/fonts/${n}.woff2`)]),
  ),
  root = {};
for (const n of ['ReadexArabic400', 'ReadexArabic600']) fonts[n] = read(`fonts/${n}.woff2`);
const fontUrl = n => {
  const f = `fonts/${n}-${hash(fonts[n])}.woff2`;
  root[f] = fonts[n];
  return '/' + f;
};
const face = (name, file, more = '') =>
  `@font-face{font-family:${name};${more}font-display:swap;src:url(${fontUrl(file)}) format('woff2')}`;
const FACES = [
  face('Lalezar', 'Lalezar'),
  face('Changa', 'Changa'),
  face('Inter', 'Inter400', 'font-weight:400;'),
  face('Inter', 'Inter600', 'font-weight:600 700;'),
];
const ARABIC = 'unicode-range:U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFC;';
const TEXT_AR = [
  face('ReadexText', 'ReadexArabic400', 'font-weight:400;' + ARABIC),
  face('ReadexText', 'ReadexArabic600', 'font-weight:600 700;' + ARABIC),
];
const TITLES = { Changa: 'Changa', RubikAr: 'Rubik' },
  titleFaces = list => list.filter(n => !['Changa', 'Lalezar'].includes(n)).map(n => face(n, TITLES[n] || n));

const css = read('style.css').toString(),
  script = read('demo.js').toString(),
  TOOLS = {
    preview: read('preview.js').toString(),
    resize: read('resize.js').toString(),
    backgrounds: read('backdrops.js').toString() + read('backgrounds.js').toString(),
  },
  squeeze = s =>
    s
      .replace(/\/\*[^]*?\*\//g, '')
      .replace(/\s*\n\s*/g, '')
      .replace(/([:,;{}]) +/g, '$1');

// "2160 × 3840" would turn around inside an Arabic sentence, so sizes are kept from left to right
const SIZE = /\d+ × \d+/g,
  sizes = html =>
    html.replace(
      /(<script[^]*?<\/script>|<[^>]*>)|(\d+ × \d+)/g,
      (_, tag, size) => tag || `<bdi class="n" dir="ltr">${size}</bdi>`,
    ),
  plain = (lang, s) => (lang === 'ar' ? s.replace(SIZE, '\u2066$&\u2069') : s);

// === addresses
const pathOf = (lang, page) => (lang === 'en' ? '/' : `/${lang}/`) + PATHS[page],
  img = (lang, name) => `/img/${lang}/youtube-thumbnail-${name}.webp`,
  card = (lang, page) => `/img/${lang}/framecut-${page}.jpg`;

const RULES = [
  "default-src 'none'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "manifest-src 'self'",
  "connect-src 'self'",
  "form-action 'self'",
  "base-uri 'none'",
].join('; ');
// Counts visits with Vercel Web Analytics and measures loading times with Speed Insights, without cookies. Words typed on
// the home page travel behind the # of the address into the editor. They are nobody's business, so both get the address without them.
export const COUNTER = `
<script>window.va = function () { (window.vaq = window.vaq || []).push(arguments); };
window.si = function () { (window.siq = window.siq || []).push(arguments); };
for (const f of [va, si]) f('beforeSend', e => ({ ...e, url: e.url.split('#')[0] }));</script>
<script defer src="/_vercel/insights/script.js"></script>
<script defer src="/_vercel/speed-insights/script.js"></script>`;
const ICONS = `<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48">
<link rel="icon" href="/favicon-96.png" sizes="96x96" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<meta name="theme-color" content="#101113">`;
const share = (t, url, title, desc, picture, alt) => `<meta property="og:type" content="website">
<meta property="og:site_name" content="Framecut">
<meta property="og:locale" content="${t.locale}">
<meta property="og:url" content="${HOST}${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${HOST}${picture}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(alt)}">
<meta name="twitter:card" content="summary_large_image">`;

// === the head of the editor, for build.mjs
export function app({ fonts }) {
  const t = WORDS.en,
    title = 'Framecut editor: make your thumbnail',
    desc =
      'The Framecut editor. Add your photo, write two lines and pick a design. It runs in your browser and nothing is uploaded.';
  return `<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${HOST}/app/">
${ICONS}
${fonts.map(f => `<link rel="preload" href="${f}" as="font" type="font/woff2" crossorigin>`).join('\n')}
${share(t, '/app/', title, desc, card('en', 'home'), t.home.alt)}`;
}

// === what Google reads about a page
function facts(lang, page) {
  const t = WORDS[lang],
    p = t[page],
    url = HOST + pathOf(lang, page),
    maker = {
      '@type': 'Organization',
      '@id': `${HOST}/#maker`,
      name: 'Framecut',
      url: `${HOST}/`,
      logo: `${HOST}/icon-512.png`,
      sameAs: [REPO],
      founder: AUTHOR,
    };
  const tool = {
    '@type': 'WebApplication',
    description: p.desc,
    applicationCategory: 'DesignApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Chrome, Edge, Firefox or Safari',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    image: HOST + card(lang, page),
    publisher: { '@id': maker['@id'] },
  };
  const path = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Framecut', item: HOST + pathOf(lang, 'home') },
      { '@type': 'ListItem', position: 2, name: t.names[page], item: url },
    ],
  };
  const list =
    page === 'home'
      ? [
          maker,
          {
            '@type': 'WebSite',
            '@id': `${HOST}/#site`,
            name: 'Framecut',
            alternateName: 'framecut.art',
            url: `${HOST}/`,
            inLanguage: Object.keys(WORDS),
            publisher: { '@id': maker['@id'] },
          },
          { ...tool, name: 'Framecut', url: `${HOST}/app/`, screenshot: `${HOST}/img/framecut-check.webp` },
        ]
      : page in TOOLS
        ? [maker, { ...tool, name: p.h1, url, inLanguage: lang }, path]
        : page === 'templates'
          ? [
              maker,
              {
                '@type': 'CollectionPage',
                name: p.h1,
                description: p.desc,
                url,
                inLanguage: lang,
                publisher: { '@id': maker['@id'] },
              },
              {
                '@type': 'ItemList',
                numberOfItems: Object.keys(t.home.designs).length,
                itemListElement: p.groups
                  .flatMap(g => Object.keys(g[2]))
                  .map((id, i) => ({
                    '@type': 'ListItem',
                    position: i + 1,
                    name: t.home.designs[id][0],
                    url: `${url}#${id}`,
                    image: HOST + img(lang, 'template-' + id),
                  })),
              },
              path,
            ]
          : page === 'shorts' || page === 'copy'
            ? [maker, { ...tool, name: p.h1, url: `${HOST}/app/`, inLanguage: lang }, path]
            : [
                {
                  '@type': 'Article',
                  headline: p.h1,
                  description: p.desc,
                  image: [HOST + card(lang, page)],
                  datePublished: FIRST[page],
                  dateModified: CHANGED,
                  inLanguage: lang,
                  mainEntityOfPage: url,
                  author: AUTHOR,
                  publisher: maker,
                },
                path,
              ];
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': list }).replace(/</g, '\\u003c');
}

// The designs on the front page: all with the same photo and the same words
const WALL = 'vlog arrive behind point quiet map split number object line hidden message huge studio versus'.split(' ');
// Six of the designs with a story of their own. All of them are on the page with the templates.
const STORIES = 'day route bill news photos poster'.split(' ');

// The backgrounds and the color each of them starts with
export const KINDS = {
  rays: 'red',
  versus: 'red',
  spotlight: 'purple',
  speed: 'yellow',
  horizon: 'pink',
  dots: 'orange',
  tubes: 'pink',
  paper: 'blue',
  chart: 'green',
  stripes: 'teal',
  space: 'purple',
  lights: 'orange',
};
const COLORS = new Function(read('backdrops.js') + ';return COLORS')();
const backdropOf = id => `/img/backgrounds/youtube-thumbnail-background-${id}.webp`;

// === parts that several pages use
const picture = (src, alt, w, h, more = 'loading="lazy"') =>
  `<img src="${src}" alt="${esc(alt)}" width="${w}" height="${h}" decoding="async" ${more}>`;
const design = (t, id) => `${t.home.designs[id][0]}: ${t.home.designs[id][1]}`;
const goOn = (t, words = t.open) => `<a class="go" href="/app/" data-on="${esc(t.go_on)}">${words}</a>`;
const shot = (a, b, more = '', badge = '', eager = false) =>
  `<div class="shot"${more}>${eager ? `<img src="/img/hero.webp" srcset="/img/hero-800.webp 800w, /img/hero.webp 1280w" sizes="(max-width: 900px) 94vw, 700px" alt="${esc(eager)}" width="1280" height="720" fetchpriority="high">` : '<img src="/img/hero-800.webp" alt="" width="800" height="450" loading="lazy" decoding="async">'}<div class="words" dir="auto"><span class="a" dir="auto">${esc(a)}</span><span class="b" dir="auto">${esc(b)}</span></div>${badge && `<span class="badge">${esc(badge)}</span>`}</div>`;

const bodies = {
  home(t, lang) {
    const p = t.home,
      wall = WALL.map((id, i) => {
        const [name, why] = p.designs[id];
        return `<li${i ? '' : ' class="first"'}>${picture(img(lang, id), design(t, id), 640, 360)}<h3>${name}</h3><p>${why}</p></li>`;
      }).join('');
    return `<div class="wrap hero">
<div><h1>${p.h1}</h1><p class="lead">${p.lead}</p>${goOn(t)}</div>
<form action="/app/">${shot(p.a, p.b, '', p.ep, p.alt)}
<div class="try"><label>${p.small}<input type="text" name="a" value="${esc(p.a)}" maxlength="40" autocomplete="off" dir="auto"></label><label>${p.big}<input type="text" name="b" value="${esc(p.b)}" maxlength="24" autocomplete="off" dir="auto"></label><button class="go">${p.make}</button></div></form>
</div>
<section class="wrap"><h2>${p.wall}</h2><p class="lead">${p.wall_text}</p><ul class="wall">${wall}</ul></section>
<section class="wrap"><h2>${p.stories}</h2><p class="lead">${p.stories_text}</p><ul class="wall three">${STORIES.map(id => `<li>${picture(img(lang, 'template-' + id), design(t, id), 640, 360)}<h3>${p.designs[id][0]}</h3><p>${p.designs[id][1]}</p></li>`).join('')}</ul><p class="on"><a href="${pathOf(lang, 'templates')}">${p.all}</a></p></section>
<section class="wrap shorts"><div><h2>${p.shorts}</h2><p class="lead">${p.shorts_text}</p><p class="on"><a href="${pathOf(lang, 'shorts')}">${p.shorts_link}</a></p></div><ul>${[
      'arrive',
      'point',
      'behind',
      'number',
    ]
      .map(id => `<li>${picture(img(lang, 'short-' + id), `Shorts, ${design(t, id)}`, 360, 640)}</li>`)
      .join('')}</ul></section>
<section class="wrap look"><div><h2>${p.copy}</h2><p>${p.copy_text}</p><p><a href="${pathOf(lang, 'copy')}">${p.copy_link}</a></p></div>${picture(img(lang, 'feature-copy'), p.copy_alt, 1200, 675)}</section>
<section class="wrap look"><div><h2>${p.moods}</h2><p>${p.moods_text}</p></div>${picture(img(lang, 'feature-moods'), p.moods_alt, 1200, 675)}</section>
<section class="wrap real"><h2>${p.real}</h2><div>${p.real_text.map(x => `<p>${x}</p>`).join('')}</div></section>
<section class="stretch"><div class="wrap"><h2>${p.arabic}</h2><p class="lead">${p.arabic_text}</p>
<div class="pull" lang="ar" dir="rtl" data-at="المغ|رب">المغرب</div>
<label>${p.stretch}<input type="range" min="0" max="9" value="3"></label>
<p><a href="${pathOf(lang, 'fonts')}">${p.arabic_link}</a></p></div></section>
<section class="wrap look"><div><h2>${p.check}</h2><p>${p.check_text}</p><p><a href="${pathOf(lang, 'preview')}">${p.check_link}</a></p></div>${picture('/img/framecut-check.webp', p.check_alt, 1200, 675)}</section>
<section class="wrap look"><div><h2>${p.save}</h2><p>${p.save_text}</p></div>${picture('/img/framecut-my-thumbnails.webp', p.save_alt, 1200, 675)}</section>
<section class="wrap"><h2>${p.how}</h2><ol class="steps">${p.steps.map(([a, b]) => `<li><strong>${a}</strong> ${b}</li>`).join('')}</ol></section>
<section class="wrap"><h2>${p.faq}</h2><div class="answers">${p.questions.map(([q, a]) => `<div><h3>${q}</h3><p>${a}</p></div>`).join('')}</div></section>
<section class="wrap"><h2>${p.more}</h2><ul class="more">${Object.entries(p.more_text)
      .map(([k, why]) => `<li><h3><a href="${pathOf(lang, k)}">${t.names[k]}</a></h3><p>${why}</p></li>`)
      .join('')}</ul></section>
<section class="wrap last"><h2>${p.last}</h2>${goOn(t)}</section>`;
  },
  templates(t, lang) {
    const p = t.templates;
    return `<div class="wrap"><div class="guide first"><h1>${p.h1}</h1><p class="lead">${p.lead}</p></div>
${p.groups
  .map(
    ([name, why, list]) =>
      `<section class="group"><h2>${name}</h2><p class="lead">${why}</p><ul class="wall ${Object.keys(list).length === 4 ? 'two' : 'three'}">${Object.entries(
        list,
      )
        .map(
          ([id, good]) =>
            `<li id="${id}"><a class="pick" href="/app/#t=${id}">${picture(img(lang, 'template-' + id), `${t.names.templates}: ${t.home.designs[id][0]}`, 640, 360)}<h3>${t.home.designs[id][0]}</h3><span>${p.use}</span></a><p>${good}</p></li>`,
        )
        .join('')}</ul></section>`,
  )
  .join('')}
<article class="guide">${p.body}<p>${goOn(t)}</p></article></div>`;
  },
  shorts(t, lang) {
    const p = t.shorts;
    return `<div class="wrap"><div class="guide first"><h1>${p.h1}</h1><p class="lead">${p.lead}</p><p><a class="go" href="/app/#f=tall">${p.go}</a></p></div>
<h2>${p.pick}</h2>
<ul class="covers">${p.ids
      .map(
        id =>
          `<li><a class="pick" href="/app/#f=tall&amp;t=${id}">${picture(img(lang, 'short-' + id), `${p.alt}: ${t.home.designs[id][0]}`, 360, 640)}<h3>${t.home.designs[id][0]}</h3><span>${t.templates.use}</span></a></li>`,
      )
      .join('')}</ul>
<article class="guide">${p.body}<p><a class="go" href="/app/#f=tall">${p.go}</a></p></article></div>`;
  },
  preview(t, lang) {
    const p = t.preview,
      radio = (name, all) =>
        `<div class="switch" role="group" aria-label="${p[name]}">${Object.entries(all)
          .map(([k, v], i) => `<button type="button" data-${name}="${k}" aria-pressed="${!i}">${v}</button>`)
          .join('')}</div>`,
      data = { mine: img(lang, 'vlog'), channel: p.channel, others: p.others, say: p.say, near: p.near, alt: p.mine };
    return `<div class="wrap"><div class="guide first"><h1>${p.h1}</h1><p class="lead">${p.lead}</p></div>
<div class="tool"><label class="drop"><input type="file" accept="image/*"><span class="go" data-again="${esc(p.again)}">${p.choose}</span> <span>${p.drop}</span></label>
<label>${p.name}<input type="text" name="title" value="${esc(p.sample)}" maxlength="100" autocomplete="off" dir="auto"></label>
${radio('screen', p.screens)}${radio('theme', p.themes)}</div>
<div class="verdict" role="status" hidden></div>
<div class="feed" data-screen="phone" data-theme="dark"></div>
<script type="application/json" id="preview">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
<article class="guide">${p.body}<p><a class="go" href="/app/">${p.fix}</a></p></article></div>`;
  },
  resize(t) {
    const p = t.resize,
      keys = (name, kind, all, on) =>
        `<div class="pickone"><span>${name}</span><div class="switch" role="group" aria-label="${name}">${Object.entries(all)
          .map(([k, v]) => `<button type="button" data-${kind}="${k}" aria-pressed="${k === on}">${v}</button>`)
          .join('')}</div></div>`,
      size = list => Object.fromEntries(list.map(s => [s.replace(' × ', 'x'), s]));
    return `<div class="wrap"><div class="guide first"><h1>${p.h1}</h1><p class="lead">${p.lead}</p></div>
<div class="cut"><canvas width="960" height="540" tabindex="0" role="img" aria-label="${esc(p.hint)}" hidden></canvas><label class="drop"><input type="file" accept="image/*"><span class="go">${p.choose}</span> <span>${p.drop}</span></label></div>
<div class="tool">${keys(p.video, 'size', size(['3840 × 2160', '1920 × 1080', '1280 × 720']), '3840x2160')}${keys(p.shorts, 'size', size(['2160 × 3840', '1080 × 1920']))}${keys(p.fit, 'fit', p.fits, 'fill')}${keys(p.file, 'file', p.files, 'jpg')}</div>
<div class="verdict" role="status" hidden></div>
<p class="out"><a class="go save" href="#main" hidden>${p.save}</a><button type="button" class="another" hidden>${p.again}</button></p>
<script type="application/json" id="resize">${JSON.stringify({ say: p.say }).replace(/</g, '\\u003c')}</script>
<article class="guide">${p.body}<p>${goOn(t)}</p></article></div>`;
  },
  backgrounds(t, lang) {
    const p = t.backgrounds,
      keys = (name, kind, all, on, more = '') =>
        `<div class="pickone"><span>${name}</span><div class="switch${more}" role="group" aria-label="${name}">${Object.entries(
          all,
        )
          .map(([k, v]) =>
            kind === 'color'
              ? `<button type="button" data-color="${k}" aria-pressed="${k === on}" aria-label="${v}" title="${v}" style="--from:${COLORS[k][1]};--to:${COLORS[k][2]}"></button>`
              : `<button type="button" data-${kind}="${k}" aria-pressed="${k === on}">${v}</button>`,
          )
          .join('')}</div></div>`,
      sizes = Object.fromEntries(
        ['3840 × 2160', '1920 × 1080', '1280 × 720', '2160 × 3840'].map(s => [s.replace(' × ', 'x'), s]),
      ),
      names = Object.fromEntries(Object.entries(p.styles).map(([k, v]) => [k, v[0]])),
      data = { first: KINDS, styles: names, colors: p.colors, alt: p.alt };
    return `<div class="wrap"><div class="guide first"><h1>${p.h1}</h1><p class="lead">${p.lead}</p></div>
<div class="cut still"><canvas width="1280" height="720" tabindex="-1" role="img" aria-label="${esc(p.alt)}"></canvas></div>
<div class="tool">${keys(p.color, 'color', p.colors, 'red', ' colors')}${keys(p.spot, 'spot', p.spots, 'right')}${keys(p.size, 'size', { ...sizes, '2160x3840': 'Shorts' }, '3840x2160')}${keys(p.file, 'file', { jpg: 'JPG', png: 'PNG' }, 'jpg')}</div>
<p class="out"><a class="go use-it" href="/app/">${p.use}</a><button type="button" class="go save quiet">${p.save}</button><button type="button" class="another">${p.again}</button></p>
<script type="application/json" id="backgrounds">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
<section class="group"><h2>${p.pick}</h2><p class="lead">${p.pick_text}</p><ul class="wall three kinds">${Object.keys(KINDS)
      .map(
        id =>
          `<li id="${id}"><a class="pick" href="#${id}" data-style="${id}">${picture(backdropOf(id), `${p.alt}: ${names[id]}, ${p.colors[KINDS[id]]}`, 640, 360)}<h3>${names[id]}</h3></a><p>${p.styles[id][1]}</p></li>`,
      )
      .join('')}</ul></section>
<article class="guide">${p.body.replace('{two}', `<figure>${picture(img(lang, 'feature-backgrounds'), p.two_alt, 1200, 675)}<figcaption>${p.two}</figcaption></figure>`)}<p>${goOn(t)}</p></article></div>`;
  },
  copy(t, lang) {
    const p = t.copy,
      go = `<p><a class="go" href="/app/#do=copy">${p.go}</a></p>`;
    return `<div class="wrap"><div class="guide first"><h1>${p.h1}</h1><p class="lead">${p.lead}</p>${go}</div>
${picture(img(lang, 'feature-copy'), t.home.copy_alt, 1200, 675, 'class="wide" fetchpriority="high"')}
<article class="guide">${p.body.replace('{two}', `<figure>${picture(img(lang, 'feature-layouts'), p.two_alt, 1200, 675)}<figcaption>${p.two}</figcaption></figure>`)}${go}</article></div>`;
  },
  offline(t) {
    const p = t.offline;
    return guide(
      t,
      p,
      p.body.replace('{saved}', `<figure>${picture('/img/framecut-my-thumbnails.webp', t.home.save_alt, 1200, 675)}</figure>`),
    );
  },
  size(t, lang) {
    const p = t.size,
      vlog = img(lang, 'line');
    return guide(
      t,
      p,
      p.body
        .replace('<table>', '<div class="scroll"><table>')
        .replace('</table>', '</table></div>')
        .replace(
          '{corner}',
          `<figure><div class="keep" dir="ltr">${picture(vlog, p.corner_alt, 640, 360)}<i></i><b>14:36</b></div><figcaption>${p.corner}</figcaption></figure>`,
        )
        .replace(
          '{small}',
          `<div class="sizes"><figure>${picture(vlog, p.small_alt, 360, 203)}<figcaption>${p.phone}</figcaption></figure><figure>${picture(vlog, p.tiny_alt, 168, 95)}<figcaption>${p.side}</figcaption></figure></div>`,
        ),
    );
  },
  travel(t, lang) {
    const p = t.travel;
    return guide(
      t,
      p,
      p.body.replace(
        '{ideas}',
        `<ol class="ideas">${p.ideas.map(([id, name, why]) => `<li>${picture(img(lang, id), design(t, id), 640, 360)}<div><h3>${name}</h3><p>${why}</p></div></li>`).join('')}</ol>`,
      ),
    );
  },
  fonts(t) {
    const p = t.fonts;
    return `<div class="wrap"><div class="guide first"><h1>${p.h1}</h1><p class="lead">${p.lead}</p></div>
<form action="/app/"><div class="type"><label>${t.home.small}<input type="text" name="a" value="${esc(p.line)}" maxlength="40" autocomplete="off" dir="auto"></label><label>${t.home.big}<input type="text" name="b" value="${esc(p.word)}" maxlength="24" autocomplete="off" dir="auto"></label></div>
<ul class="faces">${Object.entries(p.list)
      .sort(([a], [b]) => (b === 'Lalezar') - (a === 'Lalezar'))
      .map(
        ([id, [name, why]], i) =>
          `<li${i ? '' : ' class="big"'}>${shot(p.line, p.word, ` style="--word:${id}" lang="ar"`)}<h2>${name}</h2><p>${why}</p></li>`,
      )
      .join('')}<li class="use"><button class="go">${p.use}</button></li></ul></form>
<article class="guide">${p.body.replaceAll('{app}', '/app/')}</article></div>`;
  },
};
const guide = (t, p, body) =>
  `<article class="wrap guide"><h1>${p.h1}</h1><p class="lead">${p.lead}</p><p class="when"><time datetime="${CHANGED}">${t.checked}</time></p>${body.replaceAll('{app}', '/app/')}<p>${goOn(t)}</p></article>`;

const flickr = 'https://www.flickr.com/photos/';
function shell(lang, page) {
  const t = WORDS[lang],
    p = t[page],
    desc = plain(lang, p.desc),
    url = pathOf(lang, page),
    tongues = Object.entries(WORDS).filter(([l]) => l !== lang),
    ahead = [
      ...(lang === 'ar' ? ['Lalezar', 'ReadexArabic400'] : ['Lalezar', 'Inter400']),
      ...(page === 'home' || page === 'fonts' ? ['Changa'] : []),
    ],
    faces = [...FACES, ...(lang === 'ar' ? TEXT_AR : []), ...(page === 'fonts' ? titleFaces(Object.keys(p.list)) : [])],
    link = (k, name) => `<a href="${pathOf(lang, k)}"${k === page ? ' aria-current="page"' : ''}>${name}</a>`,
    menu = Object.entries(t.menu).map(([k, name]) => link(k, name)),
    places = html => html.replace(/\{(\w+)\}/g, (all, k) => (k in PATHS ? pathOf(lang, k) : all));
  return `<!doctype html>
<html lang="${t.lang}" dir="${t.dir}"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${RULES}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="max-image-preview:large">
<link rel="canonical" href="${HOST}${url}">
${Object.keys(WORDS)
  .map(l => `<link rel="alternate" hreflang="${l}" href="${HOST}${pathOf(l, page)}">`)
  .join('\n')}
<link rel="alternate" hreflang="x-default" href="${HOST}${pathOf('en', page)}">
${ICONS}
${ahead.map(n => `<link rel="preload" href="${fontUrl(n)}" as="font" type="font/woff2" crossorigin>`).join('\n')}
${share(t, url, p.title.replace(' | Framecut', ''), desc, card(lang, page), p.h1)}
<script type="application/ld+json">${facts(lang, page)}</script>
<style>${faces.join('')}${squeeze(css)}</style></head>
<body><a class="skip" href="#main">${t.skip}</a>
<header class="wrap top"><a class="brand" href="${pathOf(lang, 'home')}"><img src="/icon.svg" alt="" width="30" height="30">Framecut</a>
<nav aria-label="Framecut">${menu.join('')}</nav>
<div class="end"><span class="tongues">${tongues.map(([l, w]) => `<a href="${pathOf(l, page)}" hreflang="${l}" lang="${l}">${w.self}</a>`).join('')}</span><a class="go" href="/app/" data-on="${esc(t.go_on)}">${t.open}</a></div></header>
<main id="main">${sizes(places(bodies[page](t, lang)))}</main>
<footer><div class="wrap"><nav aria-label="${t.guides}">${PAGES.map(k => link(k, t.names[k])).join('')}<a href="${REPO}">${t.source}</a></nav>
<p>${t.by} ${t.about}</p>
<p>${t.credits}<bdi><a href="${flickr}jayneandd/4849192961">Burano</a> (jayneandd)</bdi>, <bdi><a href="${flickr}kate_williams/3036989813">Vernazza</a> (Kate Williams)</bdi>, <a href="${REPO}/blob/main/THIRD-PARTY.md">${t.credits_more}</a>${t.credits_end}</p></div></footer>
<script type="module">${TOOLS[page] || script}</script>${COUNTER}</body></html>`;
}

const missing = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found | Framecut</title><meta name="robots" content="noindex">
${ICONS}
<style>${FACES.join('')}${squeeze(css)}</style></head><body><main class="wrap last" style="padding-block:18vh"><h1>This page does not exist</h1><p class="lead">Your thumbnails are safe. They are saved in your browser, not at this address.</p><a class="go" href="/app/">Open the editor</a><p><a href="/">Framecut</a> &nbsp; <a href="/ar/" lang="ar" hreflang="ar">العربية</a> &nbsp; <a href="/fr/" lang="fr" hreflang="fr">Français</a></p></main>${COUNTER}</body></html>`;

function sitemap() {
  const urls = [];
  for (const page of PAGES)
    for (const [lang, t] of Object.entries(WORDS)) {
      const pictures =
        page === 'home'
          ? [
              card(lang, page),
              ...WALL.map(id => img(lang, id)),
              ...STORIES.map(id => img(lang, 'template-' + id)),
              img(lang, 'feature-copy'),
              img(lang, 'feature-moods'),
              '/img/framecut-check.webp',
              '/img/framecut-my-thumbnails.webp',
            ]
          : page === 'templates'
            ? [card(lang, page), ...Object.keys(t.home.designs).map(id => img(lang, 'template-' + id))]
            : page === 'shorts'
              ? [card(lang, page), ...t.shorts.ids.map(id => img(lang, 'short-' + id))]
              : page === 'backgrounds'
                ? [card(lang, page), ...Object.keys(KINDS).map(backdropOf), img(lang, 'feature-backgrounds')]
                : page === 'copy'
                  ? [card(lang, page), img(lang, 'feature-copy'), img(lang, 'feature-layouts')]
                  : [card(lang, page)];
      urls.push(
        `<url><loc>${HOST}${pathOf(lang, page)}</loc><lastmod>${CHANGED}</lastmod>${[
          ...Object.keys(WORDS).map(l => [l, l]),
          ['x-default', 'en'],
        ]
          .map(([code, l]) => `<xhtml:link rel="alternate" hreflang="${code}" href="${HOST}${pathOf(l, page)}"/>`)
          .join('')}${pictures.map(f => `<image:image><image:loc>${HOST}${f}</image:loc></image:image>`).join('')}</url>`,
      );
    }
  urls.push(`<url><loc>${HOST}/app/</loc></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.join('\n')}
</urlset>
`;
}

const manifest = {
  id: '/app/',
  name: 'Framecut',
  short_name: 'Framecut',
  description: WORDS.en.home.desc,
  start_url: '/app/',
  scope: '/',
  display: 'standalone',
  background_color: '#101113',
  theme_color: '#101113',
  icons: [
    { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
};

// Every file of the website apart from the editor, as [path, content]
export function files() {
  const out = [];
  for (const page of PAGES)
    for (const lang of Object.keys(WORDS)) out.push([`${pathOf(lang, page).slice(1)}index.html`, shell(lang, page)]);
  for (const [f, b] of Object.entries(root)) out.push([f, b]);
  for (const f of fs.readdirSync(here + 'img', { recursive: true })) {
    if (!/\.(webp|jpg)$/.test(f)) continue;
    const parts = f.replaceAll('\\', '/').split('/'),
      name = parts.pop();
    out.push([
      [
        'img',
        ...parts,
        (!name.endsWith('.webp')
          ? ''
          : parts[0] === 'backgrounds'
            ? 'youtube-thumbnail-background-'
            : parts[0] in WORDS
              ? 'youtube-thumbnail-'
              : '') + name,
      ].join('/'),
      read('img/' + f),
    ]);
  }
  for (const f of fs.readdirSync(here + 'static')) out.push([f, read('static/' + f)]);
  out.push(['icon.svg', read('../assets/icon.svg')]);
  out.push(['404.html', missing]);
  out.push(['manifest.webmanifest', JSON.stringify(manifest)]);
  out.push(['robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${HOST}/sitemap.xml\n`]);
  out.push(['sitemap.xml', sitemap()]);
  return out;
}
