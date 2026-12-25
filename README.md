<p align="center"><img src="assets/icon.svg" width="72" alt=""></p>
<h1 align="center">Framecut</h1>
<p align="center">YouTube thumbnails from your own photos. In your browser, also without internet.</p>

![Templates page: one photo and two lines of text in fifteen designs](docs/images/templates.jpg)

Framecut is a thumbnail editor for people who film themselves: travel, food, daily vlogs. You bring a photo and two short lines of text. It fills fifteen designs with them, you pick one, and you change whatever you want.

AI is used for one thing only, deciding which pixels are you. **Your face is never redrawn.**

## Try it

1. Download `Framecut.html` from the [releases](../../releases), or [build it yourself](#build-it).
2. Open it in Chrome, Edge, Firefox or Safari. There is nothing to install and no account.
3. Click "Add yours" under "Your photo", write your two lines, and click the design you like.

## A tour

### Edit everything

![Editor with the layers on the left and the text settings on the right](docs/images/editor.jpg)

Every design is made of normal layers. Move, change, hide, lock or delete any part, or start from a blank canvas. The title comes first: hand made looks, eleven Arabic fonts, Latin fonts, your own fonts, and a slider that stretches the joining stroke of Arabic letters (kashida) without breaking them.

### Real maps, flags and emoji

![Editor with Turkey as a flag on a map](docs/images/map.jpg)

Every country is there as a flag and on a real map. Click the map to change its colors, zoom, or join areas so they are drawn as one.

### Find every thumbnail again

![My thumbnails: a history by day, projects on the left, earlier versions on the right](docs/images/history.jpg)

- **History.** Every thumbnail you make is kept, sorted by day. Open one and go on where you stopped, or go back to an earlier version of it.
- **Projects.** Put the thumbnails of one trip or one series together. "Next episode" copies the last one with a new number.
- **Backup.** One file holds everything: thumbnails, projects, photos, templates and fonts. Open it on another computer and your work is there.

### See it the way viewers do

![Check page: the thumbnail between other videos on a YouTube page](docs/images/check.jpg)

Your thumbnail inside a YouTube page, on a phone, a computer and a TV. Framecut measures what can be measured: text size, contrast, faces, and the corner where YouTube prints the video length. It does not invent a click score.

### Shorts too

![The same photo and words as covers for Shorts](docs/images/shorts.jpg)

All designs also exist for tall covers, with the same photo and words.

## And also

- **Cutout in one click.** It runs on your computer, and it keeps dark hair at night and the arm that holds the camera. Fix the edge with a brush, or draw the outline by hand.
- **Your look stays.** Pick your title style and colors once. Save any design as your own template for the next video.
- **Several versions.** YouTube accepts up to three thumbnails for one video. Framecut builds different ideas, tells you when two of them look too much alike, and saves all of them with their titles.
- **Full quality.** Export at 1280 × 720 or 3840 × 2160, PNG or JPG. Shorts covers up to 2160 × 3840.

## Where your work is saved

Framecut has no server and no accounts. Your photos and thumbnails are saved by your own browser, on your own computer. That has three consequences:

- Another browser, another computer, or the downloaded file and the website, each have their own list. Move your work with "Save a backup" and "Open a backup".
- Clearing the data of the browser also deletes the list, so save a backup now and then.
- Safari deletes the data of websites that were not opened for a week. Add Framecut to your Home Screen or Dock, and Safari keeps it.

The page also carries a rule (a [Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)) that makes the browser refuse every connection to other places on the internet, so even a mistake in the code could not send a photo away. A [test](tests/privacy.mjs) checks this on every change.

## Build it

You need [Node.js](https://nodejs.org) 20 or newer. The build itself has no dependencies.

```sh
git clone https://github.com/artfull-boy/framecut.git
cd framecut
npm run build        # dist/Framecut.html, the whole app in one 74 MB file
npm run build:lite   # dist/lite.html, 25 MB, without the cutout. Quick to reload while you work on it
npm run build:site   # dist/site/, the same app as a website that also works offline
npm run build:free   # dist/Framecut-free-emoji.html, with Microsoft's free emoji in place of Apple's
```

Most of the size is the cutout model and the emoji.

## Put it online

`vercel.json` holds all settings, so [Vercel](https://vercel.com) can build this repository as it is: import it, press Deploy, and add your own domain later under Domains. [Before you share it](docs/before-you-share.md) explains the steps, how to keep the site closed while you try it, and what has to be settled before other people use it.

## Test it

```sh
npm install
npx playwright install chromium firefox webkit
npm run build
npm test                # everything, in Chromium
npm test webkit start   # one part, in Safari's engine
npm run lint
```

The tests use the real file in a real browser: they click, type, drag, cut out a photo, export and open old projects.

## Find your way around

| Folder | What is in it |
|:-|:-|
| `src/` | The app. Plain JavaScript, no framework. The files run in the order of their numbers. |
| `assets/`, `sample/`, `models/`, `vendor/` | Fonts, icons, flags, emoji, sample photos, the cutout model and the engine that runs it. |
| `tests/` | The tests and the small runner they use. |
| `tools/` | Scripts that made the font and emoji files and the pictures on this page. |
| `docs/` | [How it works](docs/how-it-works.md), [why it looks the way it does](docs/design.md), and [what to check before you share or sell it](docs/before-you-share.md). |

Want to help? Read [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

The code of Framecut is free software under the [GNU AGPL 3.0](LICENSE). You may use it for anything, also for thumbnails you earn money with. If you change Framecut and give it to others, or run it as a website, you must share your changed code under the same licence.

It contains fonts, emoji, flags and other parts made by others, see [THIRD-PARTY.md](THIRD-PARTY.md). **The Apple emoji pictures belong to Apple Inc. and are not covered by this licence.** Framecut is not connected to Apple, YouTube or Google.
