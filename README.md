<p align="center"><img src="assets/icon.svg" width="72" alt=""></p>
<h1 align="center">Framecut</h1>
<p align="center">YouTube thumbnails from your own photos. One file, in your browser, offline.</p>

![Templates page with fifteen thumbnail designs](docs/images/templates.jpg)

Framecut is a thumbnail editor for people who film themselves: travel, food, daily vlogs. You bring a photo and two short lines of text. It fills fifteen designs with them, you pick one, and you change whatever you want.

AI is used for one thing only, deciding which pixels are you. **Your face is never redrawn.**

## Try it

1. Download `Framecut.html` from the [releases](../../releases), or [build it yourself](#build-it).
2. Open it in Chrome, Edge, Firefox or Safari. There is nothing to install and no account.
3. Click "Add yours" under "Your photo", write your two lines, and click the design you like.

## What it does

![Editor with the layers on the left and the text settings on the right](docs/images/editor.jpg)

- **Fifteen designs, wide and tall.** Every one is made of normal layers. Move, change, hide, lock or delete any part, or start from a blank canvas.
- **Arabic done properly.** Eleven Arabic fonts, right to left text, and a slider that stretches the joining stroke (kashida) without breaking the letters. Latin fonts are there too, and you can add your own.
- **Cutout in one click.** It runs on your computer, and it keeps dark hair at night and the arm that holds the camera. Fix the edge with a brush, or draw the outline by hand.
- **Your look stays.** Pick your title style and colors once. Save any design as your own template for the next video.
- **Flags, maps, emoji, shapes.** Every country as a flag and on a real map you can edit.
- **Several versions.** YouTube accepts up to three thumbnails for one video. Framecut builds different ideas, tells you when two of them look too much alike, and saves all of them with their titles.
- **Honest checks.** It shows your thumbnail inside a YouTube page, on a phone and on a TV, and measures what can be measured: text size, contrast, faces, and the corner where YouTube prints the video length. It does not invent a click score.
- **Full quality.** Export at 1280 × 720 or 3840 × 2160, PNG or JPG. Shorts covers up to 2160 × 3840.

![Check page showing the thumbnail between other videos](docs/images/check.jpg)

## Your photos stay with you

Framecut has no server. The page also carries a rule (a [Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)) that makes the browser refuse every connection to the internet, so even a mistake in the code could not send a photo away. A [test](tests/privacy.mjs) checks this on every change. Your projects are saved in your browser, or as `.framecut` files where you want them.

## Build it

You need [Node.js](https://nodejs.org) 20 or newer. The build itself has no dependencies.

```sh
git clone <this repository>
cd framecut
npm run build        # dist/Framecut.html, the whole app in one 65 MB file
npm run build:lite   # dist/lite.html, 16 MB, without the cutout. Quick to reload while you work on it
npm run build:site   # dist/site/, the same app as a website that also works offline
```

Most of the size is the cutout model and the emoji.

## Test it

```sh
npm install
npx playwright install chromium firefox webkit
npm run build
npm test                                   # everything, in Chromium
npm test -- --browser=webkit --suite=start # one part, in Safari's engine
npm run lint
```

The tests use the real file in a real browser: they click, type, drag, cut out a photo, export and open old projects.

## Find your way around

| Folder | What is in it |
|---|---|
| `src/` | The app. Plain JavaScript, no framework. The files run in the order of their numbers. |
| `assets/`, `sample/`, `models/`, `vendor/` | Fonts, icons, flags, emoji, sample photos, the cutout model and the engine that runs it. |
| `tests/` | The tests and the small runner they use. |
| `tools/` | Scripts that made the font and emoji files. |
| `docs/` | [How it works](docs/how-it-works.md), [why it looks the way it does](docs/design.md), and [what to check before you share or sell it](docs/before-you-share.md). |

Want to help? Read [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

Framecut is free software under the [GNU AGPL 3.0](LICENSE). You may use it for anything, also for thumbnails you earn money with. If you change Framecut and give it to others, or run it as a website, you must share your changed code under the same licence.

It contains fonts, emoji, flags and other parts made by others, see [THIRD-PARTY.md](THIRD-PARTY.md). Framecut is not connected to YouTube or Google.
