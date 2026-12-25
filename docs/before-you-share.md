# Before you share or sell it

The repository is built so that it can be made public. These points are still open. None of this is legal advice.

## Must do before it is public

- [ ] **Settle the Apple emoji.** Apple's pictures are in this repository, in every copy of the app and in the website. They belong to Apple, a licence has not been bought yet, and Apple is not known to sell one for this. Making the repository or the website public also publishes these pictures, and Git keeps them in its history. If it is not settled in time, use the word `free` in the build (`npm run build:free`, or `node build.mjs site free` for the website) and start the public repository without `assets/emoji/apple`.
- [ ] **The man in the screenshots.** The six pictures in `docs/images` show the man with the straw hat, from a picture made with ChatGPT. Make sure you may show him, or put other photos in `private/story` and run `node tools/screenshots.mjs`.
- [ ] **Choose the licence for good.** It is AGPL 3.0 now: everybody may use and improve it, and nobody can sell a closed copy. You own the code, so you can also sell a separate licence to companies. MIT would let anyone do anything with it, also sell it.
- [ ] **Check the name.** A quick search found no other thumbnail tool called Framecut. That is not a trademark search.
- [ ] **Keep the sample vlogger marked as AI.** The pictures were made with Canva's AI. Under [Canva's terms](https://www.canva.com/policies/ai-product-terms/) the account owner owns such pictures and may use them for any lawful purpose, but nobody may pretend that they are real, and the AI label must stay. The label is in the files, in the app and in THIRD-PARTY.md. A friend who agrees would be even better: replace `sample/vlogger.jpg`, `sample/vloggercut.jpg` and `sample/vloggermask.png`.

## Must do before you earn money with it

- [ ] **Cutout model.** The code of IS-Net is Apache 2.0, but its training photos (DIS5K) were released for research that is not commercial. Whether that limits the model is an open question, so ask a lawyer or change the model. [MODNet](https://github.com/ZHKKKe/MODNet) (Apache 2.0 for code and models) and [BiRefNet lite](https://github.com/ZhengPeng7/BiRefNet) (MIT) are candidates, and their training photos need the same look. BiRefNet cuts hair better but needs far more memory than most computers can give a browser.

## Already taken care of

- No private photos are in the repository. `private/` is ignored by Git and only used by `npm run build:mine`. Never publish a file made that way.
- The licence texts of all fonts, icons, flags and engines ship with the app, in `licenses/NOTICES.txt` and under "Photo credits".

## Making it public

1. GitHub, Settings, General, "Change repository visibility".
2. Open Releases, "Draft a new release", write a new tag with a number in it such as `v6.2`, and publish. After about five minutes the tested app is attached as `Framecut.html`. Do not attach a file yourself, and never the one from `npm run build:mine`, because it holds private pictures.

## The website on Vercel

The repository can stay private for this. Checked in December 2026.

1. Sign in on [vercel.com](https://vercel.com/new) with GitHub and import `framecut`. All settings are in `vercel.json`, so change nothing and press Deploy.
2. **The address is open to everybody from that moment.** To try it alone first, open Settings, Deployment Protection, and choose [All Deployments](https://vercel.com/changelog/protect-production-deployments-for-free-on-every-plan). Then only people with access to your Vercel account can open it. This is free.
3. Your own domain: Settings, Domains. Vercel shows what to enter where you bought it.
4. From then on, every push to `main` updates the website.

Good to know:

- A first visit loads up to 62 MB, and after that the site works from the visitor's own computer. The free plan includes [100 GB a month](https://vercel.com/docs/limits/fair-use-guidelines), about 1,600 first visits, and Vercel can pause the site above that.
- The free plan is for [personal use that is not commercial](https://vercel.com/terms). If you earn money with the website, take the Pro plan.
- Choose the domain before you make a lot of thumbnails on the site. A browser keeps saved work per address, so a new address starts with an empty list. A backup file moves everything.
- People save their work in their own browser. If they should sign in and find it on every device, Framecut needs accounts and a server with storage. That is a separate project, and it means you become responsible for other people's photos.

GitHub Pages works too: choose "GitHub Actions" under Settings, Pages, and start the "Website" workflow in the Actions tab. On a free account that needs a public repository.

## Known limits

- Safari was tested with its engine on Linux, not on a real Mac or iPhone.
- The cutout takes 10 to 25 seconds on a normal laptop, and longer on a phone.
- 45 of the newest emoji are missing from the free Fluent set.
