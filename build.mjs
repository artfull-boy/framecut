// Packs everything into one offline HTML file in dist/.
//   node build.mjs        Framecut.html, the whole app
//   node build.mjs lite   without the cutout engine, quick to open while you work on the design
//   node build.mjs site   dist/site/, the website: the pages in site/, and the app in app/ as many small files that load when needed
//   node build.mjs mine   also uses the pictures in private/, like your portrait from V3. Never publish that file.
// Add the word free to any of them to use the free Fluent emoji in place of Apple's.
import crypto from 'node:crypto';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const R = fileURLToPath(new URL('.', import.meta.url));
const args = process.argv.slice(2),
  lite = args.includes('lite'),
  mine = args.includes('mine'),
  free = args.includes('free'),
  site = args.includes('site'),
  sitePages = site && (await import('./site/pages.mjs'));
const read = f => fs.readFileSync(R + f),
  has = f => fs.existsSync(R + f),
  text = f => read(f).toString(),
  json = f => JSON.parse(text(f)),
  b64 = f => read(f).toString('base64'),
  gzip = f => zlib.gzipSync(read(f), { level: 9 });
const version = json('package.json').version;

// On the website every group of files has a folder with a fingerprint in its name. Browsers may keep such files forever.
const folders = {};
const put = (group, files) => {
  const hash = crypto.createHash('sha256');
  for (const [name, bytes] of files) hash.update(name).update(bytes);
  const dir = `${group}-${hash.digest('hex').slice(0, 8)}`;
  folders[dir] = files;
  return dir;
};

// === parts of the page
const data = (id, o) => `<script type="application/json" id="bin-${id}">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const blob = (id, s) => `<script type="text/plain" id="bin-${id}">${s}</script>`;

// The name used in the app, then the file in assets/fonts
const FONTS = {
  Changa: 'Changa',
  Alexandria: 'Alexandria',
  Lalezar: 'Lalezar',
  Readex: 'Readex',
  Cairo: 'Cairo',
  Tajawal: 'Tajawal',
  Baloo: 'Baloo',
  RubikAr: 'Rubik',
  Marhey: 'Marhey',
  Kufi: 'Kufi',
  Almarai: 'Almarai',
  Naskh: 'Naskh',
  Playpen: 'Playpen',
  Montserrat: 'Montserrat',
  Anton: 'Anton',
  Wide: 'Wide',
  Poppins: 'Poppins',
  Bangers: 'Bangers',
  Lilita: 'Lilita',
  Marker: 'Marker',
  DMSerif: 'DMSerif',
};
const fontFiles = [...new Set(Object.values(FONTS)), ...[400, 500, 600, 700, 800].map(w => 'Inter' + w)].map(f => f + '.woff2'),
  fontDir =
    site &&
    put(
      'fonts',
      fontFiles.map(f => [f, read('assets/fonts/' + f)]),
    ),
  fontSrc = f => (site ? `${fontDir}/${f}.woff2` : `data:font/woff2;base64,${b64(`assets/fonts/${f}.woff2`)}`);
const face = (name, file, weight) =>
  `@font-face{font-family:${name};${weight ? `font-weight:${weight};` : ''}src:url(${fontSrc(file)}) format('woff2')}`;
const fonts = [
  ...Object.entries(FONTS).map(([n, f]) => face(n, f)),
  ...[400, 500, 600, 700, 800].map(w => face('Inter', 'Inter' + w, w)),
].join('\n');

const icons = Object.fromEntries(
  fs.readdirSync(R + 'assets/icons').map(f => [f.slice(0, -4), 'data:image/svg+xml;base64,' + b64('assets/icons/' + f)]),
);

// Emoji: one WebP per emoji, named by its code points. An optional hd folder holds larger ones.
const pack = 'assets/emoji/' + (free ? 'fluent' : 'apple'),
  about = json(pack + '/about.json');
const list = json('assets/emolist.json').filter(([, file]) => has(`${pack}/${file}.webp`)),
  large = list.filter(([, f]) => has(`${pack}/hd/${f}.webp`)).map(([, f]) => `hd/${f}`),
  emojiDir =
    site &&
    put(
      'emoji',
      ['sheet', ...list.map(([, f]) => f), ...large].map(f => [f.replace('/', '-') + '.webp', read(`${pack}/${f}.webp`)]),
    ),
  webp = f => (site ? `${emojiDir}/${f.replace('/', '-')}.webp` : 'data:image/webp;base64,' + b64(`${pack}/${f}.webp`));
const emoji = list.map(([char, file, group, words]) => [char, webp(file), group, words]),
  hd = Object.fromEntries(
    list.filter(([, f]) => large.includes(`hd/${f}`)).map(([c, f]) => [c.replaceAll('\ufe0f', ''), webp(`hd/${f}`)]),
  );

const notCountries = ['eu', 'un', 'xx', 'ac', 'cp', 'dg', 'ea', 'ic', 'pc', 'ta'];
const drawings = fs
  .readdirSync(R + 'assets/flags')
  .filter(f => /^[a-z]{2}\.svg$/.test(f) && !notCountries.includes(f.slice(0, 2)))
  .map(f => [f, text('assets/flags/' + f).replace(/\n\s*/g, ' ')]);
const flagDir =
  site &&
  put(
    'flags',
    drawings.map(([f, s]) => [f, Buffer.from(s.replace('<svg ', '<svg width="1280" height="960" preserveAspectRatio="none" '))]),
  );
const flags = Object.fromEntries(drawings.map(([f, s]) => [f.slice(0, 2), site ? `${flagDir}/${f}` : s]));

const picsIn = dir => {
  const all = Object.entries(json(dir + '/pics.json')),
    small = f => (has(`${dir}/small/${f.split('.')[0]}.webp`) ? `small/${f.split('.')[0]}.webp` : f), // lighter copies for the website
    picDir =
      site &&
      put(
        'photos',
        all.map(([, { file }]) => [small(file).split('/').pop(), read(`${dir}/${small(file)}`)]),
      );
  return Object.fromEntries(
    all.map(([id, { file, ...rest }]) => [
      id,
      {
        ...rest,
        data: site
          ? `${picDir}/${small(file).split('/').pop()}`
          : `data:image/${{ png: 'png', webp: 'webp' }[file.split('.').pop()] || 'jpeg'};base64,${b64(`${dir}/${file}`)}`,
      },
    ]),
  );
};
const pics = { ...picsIn('sample'), ...(mine && has('private/v3/pics.json') ? picsIn('private/v3') : {}) };

const parts = {
  ort: () => read('vendor/ort.wasm.min.js'),
  wasm: () => gzip('vendor/ort-wasm-simd.wasm'),
  face: () => read('models/face.onnx'),
  model: () => gzip('models/isnet.onnx'),
  people: () => gzip('models/people.onnx'),
};
const engineDir =
    site &&
    put(
      'engine',
      Object.entries(parts).map(([id, get]) => [id + '.bin', get()]),
    ),
  mapDir = site && put('map', [['world.json', read('assets/world.json')]]);
const engine =
  lite || site
    ? ''
    : Object.entries(parts)
        .map(([id, get]) => blob(id, get().toString('base64')))
        .join('');

// The browser itself makes sure that no photo can leave the page: there is no address it may talk to.
const rules = [
  "default-src 'none'",
  `script-src 'unsafe-inline' 'wasm-unsafe-eval' blob:${site ? " 'self'" : ''}`,
  "style-src 'unsafe-inline'",
  `img-src data: blob:${site ? " 'self'" : ''}`,
  site ? "font-src 'self' data:" : 'font-src data:',
  'media-src blob:',
  `worker-src blob:${site ? " 'self'" : ''}`,
  `connect-src data: blob:${site ? " 'self'" : ''}`,
  ...(site ? ["manifest-src 'self'"] : []),
  "form-action 'none'",
  "base-uri 'none'",
].join('; ');

// The numbered files in src/ share one scope and run in name order.
const code = fs
  .readdirSync(R + 'src')
  .filter(f => f.endsWith('.js'))
  .sort()
  .map(f => `// ${f}\n${text('src/' + f)}`)
  .join('\n');

const appHead = site && sitePages.app({ fonts: ['Inter600', 'Changa', 'Lalezar'].map(fontSrc) });
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${rules}"><meta name="viewport" content="width=device-width,initial-scale=1">${
  site
    ? appHead
    : `<title>Framecut</title>
<meta name="description" content="YouTube thumbnails from your own photos, in your browser. Nothing is uploaded.">
<link rel="icon" href="data:image/png;base64,${b64('site/static/favicon-96.png')}" sizes="96x96" type="image/png">`
}
<style>${fonts}\n${text('src/style.css')}</style></head><body>${text('src/index.html')}
${data('about', { version, ...about, ...(site ? { site, engine: engineDir } : {}), notices: text('licenses/NOTICES.txt') })}${data('icons', icons)}${data('emoji', emoji)}${data('emojihd', hd)}${data('emojisheet', { src: webp('sheet'), list: json(pack + '/sheet.json') })}${data('flags', flags)}${data('mapnames', json('assets/mapnames.json'))}${data('pics', pics)}${site ? `<script type="application/json" id="bin-world" data-src="${mapDir}/world.json"></script>` : `<script type="application/json" id="bin-world">${text('assets/world.json')}</script>`}
${engine}
<script type="module">\n${code}\n</script>${site ? sitePages.COUNTER : ''}</body></html>`;

const write = (f, data) => {
  fs.mkdirSync(R + 'dist/' + f.split('/').slice(0, -1).join('/'), { recursive: true });
  fs.writeFileSync(R + 'dist/' + f, data);
  console.log('dist/' + f, (Buffer.byteLength(data) / 1048576).toFixed(1) + ' MB');
};
if (site) {
  if (mine) throw Error('The website never uses the pictures in private/.');
  fs.rmSync(R + 'dist/site', { recursive: true, force: true });
  const quiet = (f, bytes) => {
    fs.mkdirSync(R + 'dist/site/' + f.split('/').slice(0, -1).join('/'), { recursive: true });
    fs.writeFileSync(R + 'dist/site/' + f, bytes);
  };
  write('site/app/index.html', html);
  for (const [dir, files] of Object.entries(folders)) {
    for (const [name, bytes] of files) quiet(`app/${dir}/${name}`, bytes);
    console.log(
      `dist/site/app/${dir}, ${files.length} files`,
      (files.reduce((n, f) => n + f[1].length, 0) / 1048576).toFixed(1) + ' MB',
    );
  }
  // All emoji and flags in one file, for people who use the website without internet
  const small = Object.entries(folders)
      .filter(([d]) => /^(emoji|flags)-/.test(d))
      .flatMap(([d, files]) => files.map(([n, bytes]) => [`${d}/${n}`, bytes])),
    names = Buffer.from(JSON.stringify(small.map(([n, bytes]) => [n, bytes.length]))),
    size = Buffer.alloc(4);
  size.writeUInt32LE(names.length);
  const packDir = put('pack', [['all.bin', Buffer.concat([size, names, ...small.map(f => f[1])])]]);
  write(`site/app/${packDir}/all.bin`, folders[packDir][0][1]);
  const lazy = Object.values(pics)
    .filter(p => p.later)
    .map(p => p.data);
  const inDir = (re, keep = () => true) =>
    Object.entries(folders)
      .filter(([d]) => re.test(d))
      .flatMap(([d, files]) => files.map(([n]) => `${d}/${n}`).filter(keep));
  const lists = {
    START_LIST: inDir(/^(fonts|photos|map)-/, n => !/\/n[a-z]+\.webp$/.test(n) && !lazy.some(p => p.endsWith(n))),
    LATER_LIST: [...inDir(/^(engine|pack)-/), ...inDir(/^photos-/)],
    DIR_LIST: Object.keys(folders),
  };
  write(
    'site/sw.js',
    text('assets/sw.js').replace(/[A-Z]+_LIST/g, k => JSON.stringify(lists[k])),
  );
  for (const [f, bytes] of sitePages.files(version)) quiet(f, bytes);
} else write(`${lite ? 'lite' : 'Framecut'}${mine ? '-mine' : ''}${free ? '-free-emoji' : ''}.html`, html);
