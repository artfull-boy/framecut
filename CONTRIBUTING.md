# Helping with Framecut

Thank you. Bug reports with a screenshot, new templates and better Arabic typography are all very welcome.

## Before you write code

Open an issue first if the change is bigger than a small fix, so nobody works for nothing.

These things are decided, and a change should respect them:

1. **The face is never generated or redrawn.** Light and colour, yes. New pixels, no.
2. **Nothing is sent anywhere.** No analytics, no web fonts, no online service.
3. **Every template is made of normal layers.** If a part cannot be selected, moved and hidden, it does not belong in a template.
4. **No invented scores.** A check must measure something real and say what to do about it.
5. **Words are short and plain.** Buttons say what happens.

## Work on it

```sh
npm install
npm run build:lite    # then open dist/lite.html
npm run format        # before you commit
npm run lint
npm run build && npm test
```

Add a test when you fix a bug. `tests/editor.mjs` is a good place to see how they are written.

[How it works](docs/how-it-works.md) explains the code and has a small template you can copy.

## Pictures and fonts

Only add files whose licence allows sharing, and add them to [THIRD-PARTY.md](THIRD-PARTY.md) and [licenses/NOTICES.txt](licenses/NOTICES.txt). Apple's emoji pictures are the one exception, by decision of the owner of the project. They stay in `assets/emoji/apple` and are not covered by the licence of Framecut. Keep your own photos in `private/`, which Git ignores.
