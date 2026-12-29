# How it works

`build.mjs` puts everything into one HTML file: the styles, the code, the fonts, the pictures and the cutout model. There is no bundler. The files in `src/` share one scope and run in the order of their numbers, so a name defined in `03-text.js` can be used in `07-templates.js`. `npm run lint` checks that every name exists and is used.

## The data

| Name | What it is |
|:-|:-|
| `P` | The project: your photos (`shot`, `me`, `place`, `thing`), your words (`a` the small line, `b` the big word, `ep`, `number`, `title`), `country` and the country you come `from`, emoji, format, look, and `copy`, a layout read from another thumbnail. |
| `V` | One to three versions. Each has a template, a list of layers and, if you like, its own title. |
| A layer | A plain object: `kind` (`text`, `image`, `emoji`, `flag`, `map`, `shape`, `shade` and so on), position `x` and `y` of its middle, size `w` and `h`, and its settings. |
| `PICS` | The photos. Layers only hold the id of a photo, so undo steps cost almost nothing. |

Positions use a grid of 1280 × 720, or 720 × 1280 for tall covers, whatever size is exported.

## What is saved

Everything is in the browser, in three IndexedDB databases:

| Database | What is in it |
|:-|:-|
| `framecut5` | `projects` holds every thumbnail with all its layers, `recent` its name, date and small picture for the lists, `photos` the ones under "My photos" (`06-store.js`) |
| `framecut-work` | `folders` holds the projects a person made, `moments` the earlier versions, `files` the photos they need (`06-work.js`) |
| `framecut-kit` | Own fonts and templates (`08-mine.js`) |

A photo is stored once, however many versions use it. Saving waits in a queue, so opening another thumbnail never loses the last change. Deleted thumbnails stay in the bin for 30 days, and photos that nothing uses any more are removed after a day. A backup is a zip file with all of this (`packBackup` and `unpackBackup`).

## The files

| File | Job |
|:-|:-|
| `00-base.js` | Helpers, and reading the parts packed into the page |
| `01-pixels.js`, `01-words.js` | Light, colour and edges, and finding a title that is already on a photo |
| `02-cutout.js` | The person cutout, in a worker. One model finds the outline, a second adds hair, arms and clothes that the first one missed, a third finds faces |
| `03-text.js` | Title looks, line breaks, stretching Arabic letters |
| `04-render.js` | Draws a layer |
| `05-geometry.js` | Where things are |
| `06-store.js`, `06-work.js` | Saving, loading, project files, V3 and V4 projects, history, projects, backups |
| `07-templates.js` | The first fifteen templates, and the samples that fill them |
| `07b-more-templates.js` | Seventeen more, the order on the page, and the kinds (vlog, challenge, story, talk) |
| `08-app.js` | The state, undo, versions |
| `08-mine.js` | Your fonts and templates, ideas for more versions |
| `08-moods.js` | Moods: light and color for every photo at once |
| `09-editor.js` | Mouse, touch and brush on the canvas |
| `10-panels.js` | Layers, settings, the strip |
| `11-dialogs.js` | Pickers, export, project files |
| `12-checks.js`, `14-check.js` | The checks and the Check page |
| `13-start.js` | The Templates page |
| `13b-copy.js` | Reads the layout of a thumbnail and builds the same one with your photo and words |
| `14-work.js` | The page "My thumbnails" |
| `99-boot.js` | Keyboard, paste, start |

## The cutout

1. The face finder looks for faces.
2. IS-Net draws the outline, once for the whole picture and once closer around each of the two biggest faces.
3. MediaPipe's model looks at a square around the face. It knows hair, skin and clothes, but its edges are coarse. So it only adds pieces that are clearly missing, that hang together with this face, and that have no head of their own (that would be somebody else). In a check with 72 real thumbnails it changed about one in five and left the others exactly as they were.
4. Loose bits are dropped and the edge is moved onto the real edge in the photo.

## Copying a layout

`readLayout` looks at a picture and keeps only numbers: where the person is from the hair to where they end (`Cut.bodyOn`) and how big the face is, where the title, a second line and a small label in a corner are, how high the letters are, their colors, whether they stand in a box or have an outline, which emoji there is and where (`emojiOn`), how light the background is, and whether a strong colored light comes from the left or the right (`glowOf`). The picture is thrown away after that. `COPY` is a template that builds layers from those numbers. `fitWords` looks for the box and the number of lines that keep your words as big as the ones there, because yours have another length.

The title finder in `01-words.js` looks for rows of strong edges of the same height, which works for Arabic and Latin letters. It does not read the words.

## Add a template

Add an object to `TEMPLATES` in `07b-more-templates.js`, and its `id` to `ORDER` at the end of that file:

```js
{
  id: 'corner',
  name: 'Corner title',
  group: 'vlog',
  needs: ['me', 'cut', 'place'],
  why: 'You on the right, the title in the top corner.',
  sample: { me: 'think', place: 'medina', ar: { a: 'أول مرة ف', b: 'فاس' }, en: { a: 'FIRST TIME IN', b: 'FES' } }, // photos from sample/pics.json. Without it, the vlogger in Istanbul
  build: k => {
    k.bg(k.P.place, {}, { color: 8 }); // the place fills the picture
    k.shade('top', 0.5); // a dark fade so the words can be read
    k.person({ faceH: 0.45, cx: 0.78, cy: 0.45 }, { on: k.P.place }); // face height and middle, as parts of the picture
    k.title([0.04, 0.06, 0.55, 0.5]); // left, top, right, bottom
    k.badge(); // the episode tag, if there is one
  },
},
```

`k` holds the helpers and what you may need to decide: `k.tall`, `k.rtl`, `k.W`, `k.H`, `k.mask` (the cutout) and `k.S` (1 when the person stands on the right, -1 on the left). `k.px(x)` and `k.area(...)` turn a position around when the person changes sides.

Words that would get small on one line are broken into two or three lines by `breakLines` in `03-text.js`, which `k.title` and `textIn` use. Pass `lines: 1` to keep a text on one line.

Then look at it with a long word and a short word, in Arabic and in English, wide and tall, with the person on both sides, and run

```sh
npm run build
npm test elements only=corner
npm test elements tall only=corner
```

That test selects every part, moves it, changes it, hides it, locks it and deletes it.

## Test hooks

Open the file with `?dev` to get `window.F.X`, which holds the inner functions the tests use. `?fresh` starts without the saved project. `?deviceemoji` shows the emoji of your device in the free edition, as Mac, iPhone and iPad do.
