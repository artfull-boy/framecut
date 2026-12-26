# Changelog

## Next

- The website [framecut.art](https://www.framecut.art/) has real pages now, in English and Arabic: a home page where you try your title, all thumbnail sizes, ideas for travel vlogs, and eleven Arabic fonts to compare. The editor is at framecut.art/app/, with everything you saved.
- The editor on the website loads in small pieces, about 3 MB in place of 25 MB on the first visit.
- Three more pages on the website: all templates with a link that opens each one in the editor, covers for Shorts, and a tool that shows any thumbnail on a phone, a computer and a TV.
- On the website the sample title is in the language of the page you came from, English or Arabic.
- Links to the website show a picture when they are shared.
- A clearer icon in the browser tab, also for Safari and for Google.
- "Point at it" puts the circle on the detail in Shorts, also when the detail is low in the photo. Before, it could land on your face.
- An emoji no longer covers the end of the title when the line has no room beside it.
- The website counts visits with Vercel Web Analytics and measures loading times with Vercel Speed Insights. Neither one sees the words you type. The downloaded file has neither.
- Click the logo to go back to the Templates page. Your thumbnail is kept and saved.
- A release takes its version from the tag you write on GitHub.
- Words typed right after "New" on a slow computer could end up in the thumbnail before. Fixed.

## 6.1.0

New
- "My thumbnails": a history of everything you made, by day, with search.
- Projects, to keep the thumbnails of one trip or series together, and "Next episode" to go on with a series.
- Earlier versions of every thumbnail. Framecut keeps one when you export and while you work, and you can go back at any time.
- A backup file with all your thumbnails, projects, photos, templates and fonts.
- Deleted thumbnails stay in a bin for 30 days.
- A photo that already has a title on it is recognised, so a template does not put a second title on top of it.
- The Check page shows your thumbnail between real looking videos.
- Areas you join on the map stay joined for that country in your next videos.
- Apple's emoji in every copy. `npm run build:free` makes one with Microsoft's Fluent emoji.
- Settings for Vercel, to put the website version online.

Better
- "Point at it" moves the photo in Shorts covers, so the circled detail is not hidden behind you.
- The samples under "Your look" follow the words while you type.
- Changes are no longer lost when you open another thumbnail at the moment one is being saved.

## 6.0.0

New
- Save any design as your own template. It comes back filled with the photo and words of your next video.
- Add your own fonts (TTF, OTF, WOFF, WOFF2). They are saved inside your projects.
- "Stretch the letters" makes Arabic words longer with the joining stroke, the way hand-made titles do it.
- "Add two different ideas" builds two more versions that really differ, for YouTube's dynamic thumbnails and A/B tests. Each version can have its own title, and the titles are saved with the pictures.
- A free edition with Microsoft's Fluent emoji, which may be shared. Mac, iPhone and iPad show their own emoji.
- The page now forbids itself any connection to the internet, so photos cannot leave it.
- A much better cutout. A second model brings back dark hair at night, the arm that holds the camera, hands and clothes that were lost before.
- On phones, your photos and words come first and the thumbnail stays in sight while you edit.
- The same app can be built as a website that also works offline.

Fixed
- Firefox: flags had the wrong shape.
- Safari's engine: the cutout did not start, and photos were not saved in private windows.
- Words typed in "Text" were lost when you went straight on to "Highlight text".

## 5.0.0

- 15 templates filled with a sample vlogger, wide and tall, made of ordinary layers.
- Measured checks and a preview inside a YouTube page.
