// Packs everything into one offline HTML file in dist/.
//   node build.mjs          Framecut.html, the free edition
//   node build.mjs --lite   without the cutout engine, quick to open while you work on the design
//   node build.mjs --site   dist/site/, the same app as a website: a smaller page that fetches the cutout engine when it is needed
//   node build.mjs --mine   also uses what is in private/ (your own emoji artwork and V3 pictures). Never publish that file.
import fs from 'node:fs';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const R = fileURLToPath(new URL('.', import.meta.url));
const args = process.argv.slice(2),
  lite = args.includes('--lite'),
  mine = args.includes('--mine'),
  site = args.includes('--site');
const read = f => fs.readFileSync(R + f),
  has = f => fs.existsSync(R + f),
  text = f => read(f).toString(),
  json = f => JSON.parse(text(f)),
  b64 = f => read(f).toString('base64'),
  gzip = f => zlib.gzipSync(read(f), { level: 9 });
const version = json('package.json').version;

// ---------- parts of the page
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
  Montserrat: 'Montserrat',
  Anton: 'Anton',
  Poppins: 'Poppins',
  Bangers: 'Bangers',
  Lilita: 'Lilita',
  Marker: 'Marker',
  DMSerif: 'DMSerif',
};
const face = (name, file, weight) =>
  `@font-face{font-family:${name};${weight ? `font-weight:${weight};` : ''}src:url(data:font/woff2;base64,${b64(`assets/fonts/${file}.woff2`)}) format('woff2')}`;
const fonts = [
  ...Object.entries(FONTS).map(([n, f]) => face(n, f)),
  ...[400, 500, 600, 700, 800].map(w => face('Inter', 'Inter' + w, w)),
].join('\n');

const icons = Object.fromEntries(
  fs.readdirSync(R + 'assets/icons').map(f => [f.slice(0, -4), 'data:image/svg+xml;base64,' + b64('assets/icons/' + f)]),
);

// Emoji: one WebP per emoji, named by its code points. An optional hd folder holds larger ones.
const pack = mine && has('private/emoji/std') ? 'private/emoji' : 'assets/emoji',
  std = pack === 'assets/emoji' ? pack : pack + '/std',
  about = mine && has('private/emoji/about.json') ? json('private/emoji/about.json') : json('assets/emoji.json');
const webp = f => 'data:image/webp;base64,' + b64(f);
const list = json('assets/emolist.json').filter(([, file]) => has(`${std}/${file}.webp`));
const emoji = list.map(([char, file, group, words]) => [char, webp(`${std}/${file}.webp`), group, words]),
  hd = Object.fromEntries(
    list
      .filter(([, f]) => has(`${pack}/hd/${f}.webp`))
      .map(([c, f]) => [c.replaceAll('\ufe0f', ''), webp(`${pack}/hd/${f}.webp`)]),
  );

const notCountries = ['eu', 'un', 'xx', 'ac', 'cp', 'dg', 'ea', 'ic', 'pc', 'ta'];
const flags = Object.fromEntries(
  fs
    .readdirSync(R + 'assets/flags')
    .filter(f => /^[a-z]{2}\.svg$/.test(f) && !notCountries.includes(f.slice(0, 2)))
    .map(f => [f.slice(0, 2), text('assets/flags/' + f).replace(/\n\s*/g, ' ')]),
);

const picsIn = dir =>
  Object.fromEntries(
    Object.entries(json(dir + '/pics.json')).map(([id, { file, ...rest }]) => [
      id,
      { ...rest, data: `data:image/${file.endsWith('png') ? 'png' : 'jpeg'};base64,${b64(`${dir}/${file}`)}` },
    ]),
  );
const pics = { ...picsIn('sample'), ...(mine && has('private/v3/pics.json') ? picsIn('private/v3') : {}) };

const parts = {
  ort: () => read('vendor/ort.wasm.min.js'),
  wasm: () => gzip('vendor/ort-wasm-simd.wasm'),
  face: () => read('models/face.onnx'),
  model: () => gzip('models/isnet.onnx'),
  people: () => gzip('models/people.onnx'),
};
const engine =
  lite || site
    ? ''
    : Object.entries(parts)
        .map(([id, get]) => blob(id, get().toString('base64')))
        .join('');

// The browser itself makes sure that no photo can leave the page: there is no address it may talk to.
const rules = [
  "default-src 'none'",
  "script-src 'unsafe-inline' 'wasm-unsafe-eval' blob:",
  "style-src 'unsafe-inline'",
  'img-src data: blob:',
  'font-src data:',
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

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${rules}"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Framecut</title>
<meta name="description" content="YouTube thumbnails from your own photos, in your browser. Nothing is uploaded.">
${site ? '<link rel="manifest" href="manifest.webmanifest">' : ''}<link rel="icon" href="data:image/svg+xml;base64,${b64('assets/icon.svg')}">
<style>${fonts}\n${text('src/style.css')}</style></head><body>${text('src/index.html')}
${data('about', { version, ...about, notices: text('licenses/NOTICES.txt') })}${data('icons', icons)}${data('emoji', emoji)}${data('emojihd', hd)}${data('flags', flags)}${data('mapnames', json('assets/mapnames.json'))}${data('pics', pics)}<script type="application/json" id="bin-world">${text('assets/world.json')}</script>
${engine}
<script type="module">\n${code}\n</script></body></html>`;

const write = (f, data) => {
  fs.mkdirSync(R + 'dist/' + f.split('/').slice(0, -1).join('/'), { recursive: true });
  fs.writeFileSync(R + 'dist/' + f, data);
  console.log('dist/' + f, (Buffer.byteLength(data) / 1048576).toFixed(1) + ' MB');
};
if (site) {
  if (mine) throw Error('The website is always the free edition.');
  write('site/index.html', html);
  for (const [id, get] of Object.entries(parts)) write(`site/engine/${id}.bin`, get());
  write('site/icon.svg', read('assets/icon.svg'));
  write(
    'site/manifest.webmanifest',
    JSON.stringify({
      name: 'Framecut',
      short_name: 'Framecut',
      description: 'YouTube thumbnails from your own photos',
      start_url: './',
      display: 'standalone',
      background_color: '#101113',
      theme_color: '#101113',
      icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml' }],
    }),
  );
  write('site/sw.js', text('assets/sw.js').replace('VERSION', `${version}-${Date.now().toString(36)}`));
} else write(`${lite ? 'lite' : 'Framecut'}${mine ? '-mine' : ''}.html`, html);
