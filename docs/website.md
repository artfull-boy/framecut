# The website

[framecut.art](https://www.framecut.art/) has a few pages that people and search engines can read, and the editor.

| Address | What it is for |
|:-|:-|
| `/` | What Framecut does. You type two lines, see them on a thumbnail, and go on in the editor. |
| `/youtube-thumbnail-size/` | All sizes, from YouTube Help, and the parts YouTube covers. |
| `/travel-vlog-thumbnails/` | Eight ideas, and what we counted on 252 thumbnails. |
| `/arabic-thumbnail-fonts/` | Type a title and see it in eleven Arabic fonts. |
| `/ar/` | The same four pages in Arabic. |
| `/app/` | The editor. |

## Change it

- The text of both languages is in `site/words.mjs`. When you change it, also change the day in `CHANGED` in `site/pages.mjs`. Google reads that day in the site map.
- `site/pages.mjs` builds the pages, the titles for search results, the links between the languages, the facts for search engines, `sitemap.xml`, `robots.txt` and the page for wrong addresses.
- The thumbnails on the pages are made with Framecut: `npm run build`, then `node tools/site-pictures.mjs`. The word `cards` only makes the pictures that show when somebody shares a link.
- Look at it: `npm run build:site`, then `npx serve dist/site`. Test it: `npm run test:site`.
- Every push to `main` goes online through Vercel. The settings are in `vercel.json`.

Only write what is true. No invented reviews, ratings or numbers of users: Google punishes them, and people notice.

## Help Google find it

Do this once. It is free.

1. Open [Google Search Console](https://search.google.com/search-console), "Add property", choose "Domain", and enter `framecut.art`.
2. Google shows a text that begins with `google-site-verification=`. Add it as a TXT record with the name `@` where the DNS of the domain is managed. If the domain uses Vercel's name servers, that is [Vercel, Domains](https://vercel.com/dashboard/domains), framecut.art, Add record. If not, it is the shop where the domain was bought. Then press Verify. It can take some minutes.
3. Open "Sitemaps", enter `https://www.framecut.art/sitemap.xml` and submit.
4. Paste `https://www.framecut.art/` into the field at the top, and press "Request indexing". Do the same with `https://www.framecut.art/ar/` and the guides.
5. [Bing Webmaster Tools](https://www.bing.com/webmasters) can import all of this from Search Console.

After that, look at "Performance" once a month. It shows the words people searched and the place of the site. Nobody can promise a place, and a new domain usually needs weeks or months. What helps most are links from real pages, first of all from your own YouTube channel and video descriptions.

## Speed and cost

- The home page is about 0.6 MB with the pictures near the top. The editor loads about 3 MB on the first visit, and the cutout another 37 MB when somebody adds the first photo. Everything stays in the browser after that.
- The editor also works without internet after the first export.
- Vercel's free plan includes [100 GB a month](https://vercel.com/docs/limits/fair-use-guidelines) and is for [personal use that is not commercial](https://vercel.com/terms). If you earn money with the website, take the Pro plan.
- Vercel sends `framecut.art` to `www.framecut.art`, so the pages name the second one as their address. If you turn that around in Vercel, change `HOST` in `site/pages.mjs` too, and save a backup file first.
- A browser keeps saved work per address. The work people saved when the editor was at `/` is still there at `/app/`. On another domain the list would start empty.
