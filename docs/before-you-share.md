# Before you share or sell it

The repository and [framecut.art](https://www.framecut.art/) are public since 25 December 2026. These points are still open. None of this is legal advice. How the website works is in [website.md](website.md).

## Still open now that it is public

- [ ] **Settle the Apple emoji.** Apple's pictures are in this repository, in every copy of the app and in the website. They belong to Apple, a licence has not been bought yet, and Apple is not known to sell one for this. Git also keeps them in its history. If Apple objects, use the word `free` in the build (`npm run build:free`, or `node build.mjs site free` for the website) and take `assets/emoji/apple` out of the repository.
- [ ] **The man in the screenshots.** The pictures in `docs/images` and `site/img` show the man with the straw hat, from a picture made with ChatGPT. Make sure you may show him, or put other photos in `private/story` and run `node tools/screenshots.mjs` and `node tools/site-pictures.mjs`.
- [ ] **Choose the licence for good.** It is AGPL 3.0 now: everybody may use and improve it, and nobody can sell a closed copy. You own the code, so you can also sell a separate licence to companies. MIT would let anyone do anything with it, also sell it.
- [ ] **Check the name.** A quick search found no other thumbnail tool called Framecut. That is not a trademark search.
- [ ] **Keep the sample vlogger marked as AI.** The pictures were made with Canva's AI. Under [Canva's terms](https://www.canva.com/policies/ai-product-terms/) the account owner owns such pictures and may use them for any lawful purpose, but nobody may pretend that they are real, and the AI label must stay. The label is in the files, in the app and in THIRD-PARTY.md. A friend who agrees would be even better: replace `sample/vlogger.jpg`, `sample/vloggercut.jpg` and `sample/vloggermask.png`.

## Must do before you earn money with it

- [ ] **Cutout model.** The code of IS-Net is Apache 2.0, but its training photos (DIS5K) were released for research that is not commercial. Whether that limits the model is an open question, so ask a lawyer or change the model. [MODNet](https://github.com/ZHKKKe/MODNet) (Apache 2.0 for code and models) and [BiRefNet lite](https://github.com/ZhengPeng7/BiRefNet) (MIT) are candidates, and their training photos need the same look. BiRefNet cuts hair better but needs far more memory than most computers can give a browser.

## Already taken care of

- No private photos are in the repository. `private/` is ignored by Git and only used by `npm run build:mine`. Never publish a file made that way.
- The licence texts of all fonts, icons, flags and engines ship with the app, in `licenses/NOTICES.txt` and under "Photo credits".

## Releases

Open Releases, "Draft a new release", write a new tag with a number in it such as `v6.2`, and publish. After about five minutes the tested app is attached as `Framecut.html`. Do not attach a file yourself, and never the one from `npm run build:mine`, because it holds private pictures.

## Known limits

- Safari was tested with its engine on Linux, not on a real Mac or iPhone.
- The cutout takes 10 to 25 seconds on a normal laptop, and longer on a phone.
- 45 of the newest emoji are missing from the free Fluent set.
