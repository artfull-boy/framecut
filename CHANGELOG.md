# Changelog

## 7.1.0

"Copy a layout" comes much closer to the thumbnail you liked
- The emoji comes along, in the same place, size and tilt. Framecut knows the 200 that people use the most, and picking another one in the panel still works.
- The person is read from the hair down to where they end, so yours has the same size. Before, only the face was measured, and a small person came out far too big.
- Neon, a sunset or any other strong light is copied as "Colored light" from the left and the right. It is a layer of its own that you can change, and you can add one to any thumbnail: choose a shade, then "Colored light".
- The small label in a corner is found, with its dark box.
- Titles made of one long Arabic word are found, also in front of a lit building.
- When your shoulder is cut off at one side of your photo, that side goes to the border of the picture.

Fixed
- Now and then "Open a file" or adding a photo did nothing, because the browser had cleaned up the file dialog too early.

The sample thumbnails speak French
- When your browser is set to French, the sample titles are French too: PREMIER JOUR EN ITALIE. English and Arabic stay as they were.

Website
- Free thumbnail backgrounds: twelve kinds in nine colors, drawn on your own device in 4K, for videos and Shorts. Say where you stand, and the light moves behind you. One click takes the background into the editor.
- The whole website in French.
- Three more pages on the website, in English and Arabic: a resizer that cuts any picture to the right size for YouTube, Copy a layout, and the offline and open source version.
- The Arabic pages use the word people really search for, ثمنيل. Titles and texts for search engines are sharper in both languages.
- A link can open Copy a layout: `/app/#do=copy`.
- Bing and other search engines that use IndexNow hear about a changed website at once.
- A credit for the maker on the website, in the app and in the readme.

## 7.0.0

New
- Seventeen more templates, thirty-two in all: Day counter, Before and after, Little note, The interview, One calm thought, Star rating, Phone message, The question, Breaking news, Wanted, Three levels, Photo album, The documentary, Two countries, The journey, The bill, and Without it.
- Every new template comes with its own sample story, in Arabic and in English, with people who do not exist. Buttons above the page show only the templates for vlogs, challenges, stories or talks.
- "Copy a layout": drop in a thumbnail you like, and Framecut builds the same arrangement with your own photo and words. You see what it found and can correct it.
- Moods: golden hour, cinema, night, neon, red alert and six more. One click changes the light and the color of the whole thumbnail, and skin stays skin.
- A journey on the map: choose the country you come from, and a line runs to the country you go to.
- "From a video" stands next to your first photo now. It finds sharp frames with a clear face.
- Two Arabic fonts, Noto Naskh Arabic for serious titles and Playpen Sans Arabic for handwriting, and a very wide Latin one. Title looks for a marker, a quiet book title, handwriting and wide letters. Lines under words and through words.
- Shapes: stars you can fill, a receipt, "not allowed" and a magnifying glass. Flags can look like cloth.

Better
- A long title no longer shrinks to one tiny line. Every template breaks it into two or three big lines, and in the editor "Break into big lines" does the same with one click.
- Cleaner cutouts in front of a light wall: the pale rim around dark hair is gone.
- The emoji looks for a free place: never on the words, never on a face.
- The Check page counts the way people look: a picture with its price on it is one thing, and a small line above a big word is fine when the big word can be read. Every template passes it on both sides and as a Short.
- Your own photo goes first. While it is being opened, the page stops drawing the other templates.
- On a phone the first templates are in sight sooner, and "Copy a layout" fits the screen.
- The first click on a button right after typing was lost when you clicked slowly. Fixed.
- The templates that show a country, a number or a second photo tell you what to add.
- Ideas for a second and third version come from the new templates too.
- Sample photos load only when a template needs them, so the page opens as fast as before.

Website and smaller things
- The website [framecut.art](https://www.framecut.art/) has real pages now, in English and Arabic: a home page where you try your title, all thumbnail sizes, ideas for travel vlogs, and thirteen Arabic fonts to compare. The editor is at framecut.art/app/, with everything you saved.
- The editor on the website loads in small pieces, about 3 MB in place of 25 MB on the first visit.
- Three more pages on the website: all templates with a link that opens each one in the editor, covers for Shorts, and a tool that shows any thumbnail on a phone, a computer and a TV.
- On the website the sample title is in the language of the page you came from, English or Arabic.
- The home page shows the new templates, Copy a layout and the moods, with Arabic pictures on the Arabic page.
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
