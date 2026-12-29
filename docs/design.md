# Why it looks the way it does

Notes on the decisions behind Framecut, and where they come from. Checked in December 2026.

## What thumbnails of big channels look like

We looked at the 252 newest thumbnails of 21 large channels and counted by eye.

- 39% have words on them. On the nine travel and vlog channels it is only 15%. That is why "No words" is one of the templates and why a check never asks you to add text.
- The biggest face is about 35% of the height of the picture. Templates start close to that.
- The common pattern is one subject, one place and at most one short line. Templates hold two short lines, and the big word gets most of the room.

This is a count, not proof that these things bring views. Framecut never predicts clicks, because nobody outside YouTube can measure that before publishing.

## What creators complain about in AI tools

Reviews of AI thumbnail makers repeat the same three points: the face becomes somebody else's, every result looks alike, and credits are used up on results nobody wants. So:

- The face is only cut out and lit. Its pixels stay yours.
- The background is your photo. The sample pictures are only there until you add yours.
- There is nothing to pay per try, because everything runs on your computer.

## What YouTube allows

| Rule | In Framecut |
|:-|:-|
| Thumbnails up to 3840 × 2160, JPG or PNG, up to 50 MB. Shorts covers up to 2160 × 3840. ([YouTube Help](https://support.google.com/youtube/answer/72431)) | Export offers these sizes and shows the file size. |
| A test compares up to three thumbnails. If one is smaller than 1280 × 720, all are shown at 480p. ([YouTube Help](https://support.google.com/youtube/answer/13861714)) | All versions are exported at the same size, never below 1280 × 720. |
| Dynamic thumbnails show each viewer the one of your two or three thumbnails that suits them, with a title for each if you like. Thumbnail 1 is shown where YouTube cannot choose. ([YouTube Help](https://support.google.com/youtube/answer/18997321)) | "Add two different ideas", one title per version, "Make this the main one", and a check that warns when two versions look alike. |
| The video length covers the bottom right corner. | Titles stay out of that corner, and a check warns when something important is under it. |

## Text comes first

The title is the most important part of a thumbnail with words. The looks were made by hand: solid outlines, real depth, a gradient that follows the letters, soft shadows. Arabic is measured by its drawn shape, not by its font size, because the same size looks very different from font to font. Lines break where a person would break them, and a long word is stretched with the joining stroke, not squeezed.

## Emoji

Viewers know Apple's emoji from their phones and from most thumbnails, so Framecut uses them on every device. The pictures belong to Apple, see [before you share](before-you-share.md). `npm run build:free` uses Microsoft's Fluent emoji, which may be shared freely. `tools/emoji.py` makes the files for both sets, and `tools/emoji_sheet.py` the small copies that Copy a layout compares a thumbnail with.
