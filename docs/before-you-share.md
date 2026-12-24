# Before you share or sell it

The repository is built so that it can be made public. These points are still open. None of this is legal advice.

## Must do before it is public

- [ ] **Choose the licence for good.** It is AGPL 3.0 now: everybody may use and improve it, and nobody can sell a closed copy. You own the code, so you can also sell a separate licence to companies. MIT would let anyone do anything with it, also sell it.
- [ ] **Check the name.** A quick search found no other thumbnail tool called Framecut. That is not a trademark search.
- [ ] **Keep the sample vlogger marked as AI.** The pictures were made with Canva's AI. Under [Canva's terms](https://www.canva.com/policies/ai-product-terms/) the account owner owns such pictures and may use them for any lawful purpose, but nobody may pretend that they are real, and the AI label must stay. The label is in the files, in the app and in THIRD-PARTY.md. A friend who agrees would be even better: replace `sample/vlogger.jpg`, `sample/vloggercut.jpg` and `sample/vloggermask.png`.

## Must do before you earn money with it

- [ ] **Cutout model.** The code of IS-Net is Apache 2.0, but its training photos (DIS5K) were released for research that is not commercial. Whether that limits the model is an open question, so ask a lawyer or change the model. [MODNet](https://github.com/ZHKKKe/MODNet) (Apache 2.0 for code and models) and [BiRefNet lite](https://github.com/ZhengPeng7/BiRefNet) (MIT) are candidates, and their training photos need the same look. BiRefNet cuts hair better but needs far more memory than most computers can give a browser.

## Already taken care of

- Apple's emoji pictures are not in the repository. The free edition uses Fluent Emoji (MIT).
- No private photos are in the repository. `private/` is ignored by Git and only used by `npm run build:mine`. Never publish a file made that way.
- The licence texts of all fonts, icons, flags and engines ship with the app, in `licenses/NOTICES.txt` and under "Photo credits".

## Making it public

1. GitHub, Settings, General, "Change repository visibility".
2. Push a tag such as `v6.0.0`. The Release workflow tests the app and attaches `Framecut.html`.
3. For a website, choose "GitHub Actions" under Settings, Pages, and start the "Website" workflow in the Actions tab. On a free account, GitHub Pages needs a public repository. The website is about 52 MB for a first visit with a cutout and then works offline. GitHub's soft limit is 100 GB a month, which is about 2,000 first visits.

## Known limits

- Safari was tested with its engine on Linux, not on a real Mac or iPhone.
- The cutout takes 10 to 25 seconds on a normal laptop, and longer on a phone.
- 45 of the newest emoji are missing from the Fluent set.
