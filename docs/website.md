# The website

[framecut.art](https://www.framecut.art/) has a few pages that people and search engines can read, and the editor.

| Address | What it is for |
|:-|:-|
| `/` | What Framecut does. You type two lines, see them on a thumbnail, and go on in the editor. |
| `/youtube-thumbnail-templates/` | All thirty-two templates and what they are good for. Each one opens in the editor. |
| `/youtube-thumbnail-backgrounds/` | A tool: twelve kinds of background in nine colors, saved in 4K or taken into the editor. `site/backdrops.js` draws them, `site/backgrounds.js` is the page. |
| `/shorts-thumbnail-maker/` | Tall covers for Shorts, their size, and how to upload them. |
| `/youtube-thumbnail-preview/` | A tool: any thumbnail on a phone, a computer and a TV. The code is `site/preview.js`. |
| `/youtube-thumbnail-resizer/` | A tool: cuts any picture to the right size and saves it. The code is `site/resize.js`. |
| `/youtube-thumbnail-size/` | All sizes, from YouTube Help, and the parts YouTube covers. |
| `/copy-thumbnail-layout/` | What Copy a layout takes from a thumbnail and what it leaves. Opens it in the editor. |
| `/offline-thumbnail-maker/` | Working without internet, the one file from GitHub, the licence. |
| `/travel-vlog-thumbnails/` | Eight ideas, and what we counted on 252 thumbnails. |
| `/arabic-thumbnail-fonts/` | Type a title and see it in thirteen Arabic fonts. |
| `/ar/`, `/fr/` | The same eleven pages in Arabic and in French. |
| `/app/` | The editor. |

## Change it

- The English and Arabic texts are in `site/words.mjs`, the French ones in `site/words-fr.mjs`. When you change it, also change the day in `CHANGED` in `site/pages.mjs`. Google reads that day in the site map.
- `site/pages.mjs` builds the pages, the titles for search results, the links between the languages, the facts for search engines, `sitemap.xml`, `robots.txt` and the page for wrong addresses.
- The thumbnails on the pages are made with Framecut: `npm run build`, then `node tools/site-pictures.mjs`. The word `cards` only makes the pictures that show when somebody shares a link, `features` the ones that explain Copy a layout and the moods, `layouts` the one with two copied layouts, `backgrounds` the ones of the page with the backgrounds, and `stories` leaves out the designs that are filled with the photos in `private/story`.
- A link can open the editor with words, a template and the tall format: `/app/#a=FIRST DAY IN&b=ROME&t=map&f=tall`. All four are optional. `/app/#do=copy` opens Copy a layout. `/app/#do=place` takes the picture that the backgrounds page left in the browser.
- The icons in `site/static` are drawn by `node tools/icons.mjs`. Keep their names. Google asks for an address that does not change, and it takes days or weeks to show a new icon.
- In Arabic, people search for ثمنيل (the English word) as well as for صورة مصغرة. Use both, the way a person would write them.
- One page answers one question. Do not add pages that only repeat another page with a different keyword: Google calls them doorway pages and hides them.
- Look at it: `npm run build:site`, then `npx serve dist/site`. Test it: `npm run test:site`.
- Every push to `main` goes online through Vercel. The settings are in `vercel.json`.

Only write what is true. No invented reviews, ratings or numbers of users: Google punishes them, and people notice.

## Help Google find it

Do this once. It is free.

1. Open [Google Search Console](https://search.google.com/search-console). The domain is confirmed there with a DNS record, so there is no tag on the pages. The record has to stay.
2. Open "Sitemaps", enter `https://www.framecut.art/sitemap.xml` and submit. "Couldn't fetch" on a new site often goes away after some days. If it stays, paste the address of the site map into the field at the top and press "Test live URL" to see what Google sees.
3. Paste `https://www.framecut.art/` into the field at the top, and press "Request indexing". Do the same with `https://www.framecut.art/ar/`, `https://www.framecut.art/fr/` and the other pages. Google has a daily limit for this, so continue the next day if it refuses.
4. Bing, Yandex and a few others use [IndexNow](https://www.indexnow.org/documentation). `.github/workflows/indexnow.yml` tells them about every change of the website. The file with the long name in `site/static` is the key for it and has to stay. Google does not take part.
5. [Bing Webmaster Tools](https://www.bing.com/webmasters) can import all of this from Search Console.

After that, look at "Performance" once a month. It shows the words people searched and the place of the site. Nobody can promise a place, and a new domain usually needs weeks or months. What helps most are links from real pages, first of all from your own YouTube channel and video descriptions.

## Count visitors and measure speed

- Vercel Web Analytics counts visits: which page, from where, on what kind of device. Look at it in Vercel, Analytics.
- [Speed Insights](https://vercel.com/docs/speed-insights) measures how fast the pages load for real visitors. Look at it in Vercel, Speed Insights. The free tier takes [10,000 events in 30 days](https://vercel.com/docs/speed-insights/limits-and-pricing). Above that it pauses, and the site keeps running.

The code of both is `COUNTER` in `site/pages.mjs`. It is only on the website, never in the downloaded file, and it cuts off the words that travel from the home page into the editor. No package from npm is needed for a site like this one.

## Speed and cost

- The home page is about 0.6 MB with the pictures near the top. The editor loads about 3.5 MB on the first visit, because it takes the lighter copies of the sample photos in `sample/small`, and the cutout another 37 MB when somebody adds the first photo. Everything stays in the browser after that.
- The editor also works without internet after the first export.
- Vercel's free plan includes [100 GB a month](https://vercel.com/docs/limits/fair-use-guidelines) and is for [personal use that is not commercial](https://vercel.com/terms). If you earn money with the website, take the Pro plan.
- Vercel sends `framecut.art` to `www.framecut.art`, so the pages name the second one as their address. If you turn that around in Vercel, change `HOST` in `site/pages.mjs` too, and save a backup file first.
- A browser keeps saved work per address. The work people saved when the editor was at `/` is still there at `/app/`. On another domain the list would start empty.
